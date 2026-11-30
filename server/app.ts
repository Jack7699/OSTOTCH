import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { generateOfficialPdfBuffer } from './pdf.ts';
import {
  getStorageDiagnostics,
  getUploadsDir,
  hashPassword,
  loadStoreAsync,
  saveStoreAsync,
  toPublicData,
  verifyPassword,
} from './store.ts';
import type {
  AdminRole,
  ContactSubmission,
  Institution,
  NewsArticle,
  OnhCategory,
  OnhParticipant,
  PortalDocument,
} from '../src/types/portal.ts';

interface TokenPayload {
  sub: string;
  username: string;
  displayName: string;
  role: AdminRole;
  exp: number;
}

let cachedFallbackSecret: string | null = null;

async function resolveSessionSecret(forceRefresh = false): Promise<string> {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret) return envSecret;
  if (cachedFallbackSecret && !forceRefresh) return cachedFallbackSecret;
  const db = await loadStoreAsync();
  cachedFallbackSecret = db.sessionSecret || crypto.randomBytes(32).toString('hex');
  return cachedFallbackSecret;
}

function signToken(payload: TokenPayload, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyTokenWithSecret(token: string, secret: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function extractBearer(req: express.Request): Promise<TokenPayload | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  const secret = await resolveSessionSecret(false);
  const verified = verifyTokenWithSecret(token, secret);
  if (verified) return verified;
  if (!process.env.SESSION_SECRET?.trim()) {
    const refreshedSecret = await resolveSessionSecret(true);
    if (refreshedSecret !== secret) {
      return verifyTokenWithSecret(token, refreshedSecret);
    }
  }
  return null;
}

function requireAdmin(allowedRoles?: AdminRole[]): express.RequestHandler {
  return (req, res, next) => {
    void (async () => {
      try {
        const user = await extractBearer(req);
        if (!user) {
          res.status(401).json({ error: 'Authentication required. Please sign in.' });
          return;
        }
        if (allowedRoles && !allowedRoles.includes(user.role)) {
          res.status(403).json({ error: 'Insufficient role permissions for this action.' });
          return;
        }
        (req as express.Request & { adminUser?: TokenPayload }).adminUser = user;
        next();
      } catch (err) {
        next(err);
      }
    })();
  };
}

function cleanStr(val: unknown, maxLen = 5000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function asyncRoute(
  fn: (req: express.Request, res: express.Response, next: express.NextFunction) => Promise<void>
): express.RequestHandler {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
}

export function createApiApp(options: { normalizeNetlifyPaths?: boolean } = {}): express.Express {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  if (options.normalizeNetlifyPaths) {
    app.use((req, _res, next) => {
      if (req.url.startsWith('/.netlify/functions/api')) {
        const stripped = req.url.slice('/.netlify/functions/api'.length) || '/';
        req.url = stripped.startsWith('/api')
          ? stripped
          : `/api${stripped.startsWith('/') ? '' : '/'}${stripped}`;
      } else if (!req.url.startsWith('/api/') && req.url !== '/api') {
        req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
      }
      next();
    });
  }

  // Public portal data endpoint (never returns unpublished drafts, admin users, or contact inbox)
  app.get(
    '/api/portal',
    asyncRoute(async (_req, res) => {
      const db = await loadStoreAsync();
      res.json(toPublicData(db));
    })
  );

  // Public contact form submission
  app.post(
    '/api/contact',
    asyncRoute(async (req, res) => {
      const body = req.body as Record<string, unknown>;
      const desk = cleanStr(body.desk, 40) as ContactSubmission['desk'];
      const fullName = cleanStr(body.fullName, 160);
      const email = cleanStr(body.email, 200);
      const organization = cleanStr(body.organization, 200);
      const subject = cleanStr(body.subject, 240);
      const message = cleanStr(body.message, 4000);

      if (!['general', 'institutional', 'press', 'onh'].includes(desk)) {
        res.status(400).json({ error: 'Please select a valid enquiry desk.' });
        return;
      }
      if (fullName.length < 2) {
        res.status(400).json({ error: 'Please enter your full name.' });
        return;
      }
      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'Please provide a valid email address.' });
        return;
      }
      if (subject.length < 3 || message.length < 10) {
        res.status(400).json({ error: 'Please enter a subject and detailed enquiry message.' });
        return;
      }

      const db = await loadStoreAsync();
      const referenceId = `OST-${new Date().getFullYear()}-${crypto
        .randomBytes(3)
        .toString('hex')
        .toUpperCase()}`;
      const submission: ContactSubmission = {
        id: `sub-${crypto.randomUUID()}`,
        desk,
        fullName,
        email,
        organization,
        subject,
        message,
        submittedAt: new Date().toISOString(),
        referenceId,
        status: 'New',
      };
      db.contactSubmissions.unshift(submission);
      await saveStoreAsync(db);
      res.status(201).json({ referenceId, submittedAt: submission.submittedAt });
    })
  );

  // Download or preview official PDF document
  app.get(
    '/api/documents/:id/pdf',
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      const docId = cleanStr(req.params.id, 120);
      const langParam = cleanStr(req.query.lang, 5);
      const doc = db.documents.find((d) => d.id === docId);

      if (!doc) {
        res.status(404).json({ error: 'Document not found.' });
        return;
      }
      if (!doc.published) {
        const admin = await extractBearer(req);
        if (!admin) {
          res.status(404).json({ error: 'Document not found.' });
          return;
        }
      }

      const uploadsDir = getUploadsDir();
      if (doc.uploadedStoredName) {
        const safeName = path.basename(doc.uploadedStoredName);
        const resolvedPath = path.resolve(uploadsDir, safeName);
        if (
          resolvedPath.startsWith(uploadsDir + path.sep) &&
          fs.existsSync(resolvedPath)
        ) {
          const downloadName =
            (doc.attachmentFilename || `${doc.referenceNumber}.pdf`).replace(
              /[^a-zA-Z0-9._-]/g,
              '_'
            );
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader(
            'Content-Disposition',
            `attachment; filename="${downloadName}"`
          );
          fs.createReadStream(resolvedPath).pipe(res);
          return;
        }
      }

      const lang = langParam === 'fr' ? 'fr' : 'en';
      const legalStatusLabel =
        doc.legalForce === 'official_designated'
          ? 'Official Regulation (Designated by Authority)'
          : doc.legalForce === 'administrative_notice'
            ? 'Official Administrative Publication'
            : 'Informational Placeholder (No Legal Force Designated)';

      const pdfBuffer = generateOfficialPdfBuffer({
        title: doc.title[lang] || doc.title.en,
        referenceNumber: doc.referenceNumber,
        date: doc.date,
        category: doc.category,
        issuingDepartment: doc.issuingDepartment[lang] || doc.issuingDepartment.en,
        legalStatusLabel,
        description: doc.description[lang] || doc.description.en,
        body: doc.content[lang] || doc.content.en,
      });

      const filename = (doc.attachmentFilename || `${doc.referenceNumber}.pdf`).replace(
        /[^a-zA-Z0-9._-]/g,
        '_'
      );
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(pdfBuffer);
    })
  );

  // Auth status endpoint (safe public metadata, zero secrets)
  app.get(
    '/api/admin/auth-status',
    asyncRoute(async (_req, res) => {
      const db = await loadStoreAsync();
      const envPassphraseActive = Boolean(process.env.ADMIN_PASSWORD?.trim());
      const hasClaimedAdmins = db.adminUsers.length > 0;
      const diagnostics = getStorageDiagnostics();

      res.json({
        authConfigured: envPassphraseActive || hasClaimedAdmins,
        needsBootstrap: !envPassphraseActive && !hasClaimedAdmins,
        envPassphraseActive,
        supabaseConfigured: diagnostics.supabaseConfigured,
        supabaseTableReady: diagnostics.supabaseTableReady,
        storageMode: diagnostics.storageMode,
      });
    })
  );

  // One-time first-run administrator claim route
  app.post(
    '/api/admin/bootstrap',
    asyncRoute(async (req, res) => {
      const envPassphraseActive = Boolean(process.env.ADMIN_PASSWORD?.trim());
      const db = await loadStoreAsync();
      if (envPassphraseActive || db.adminUsers.length > 0) {
        res.status(409).json({
          error: 'Administrator credentials are already configured. Please sign in.',
        });
        return;
      }
      const body = req.body as Record<string, unknown>;
      const username = cleanStr(body.username, 120).toLowerCase();
      const displayName = cleanStr(body.displayName, 120) || 'Chief Portal Administrator';
      const password = typeof body.password === 'string' ? body.password : '';

      if (username.length < 3) {
        res.status(400).json({ error: 'Username or email must be at least 3 characters.' });
        return;
      }
      if (password.length < 8) {
        res.status(400).json({ error: 'Password must be at least 8 characters long.' });
        return;
      }

      const newUser = {
        id: `adm-${crypto.randomUUID()}`,
        username,
        displayName,
        role: 'super_admin' as AdminRole,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
        active: true,
      };
      db.adminUsers.push(newUser);
      await saveStoreAsync(db);

      const secret = await resolveSessionSecret();
      const token = signToken(
        {
          sub: newUser.id,
          username: newUser.username,
          displayName: newUser.displayName,
          role: newUser.role,
          exp: Date.now() + 8 * 60 * 60 * 1000,
        },
        secret
      );
      res.status(201).json({
        token,
        user: {
          id: newUser.id,
          username: newUser.username,
          displayName: newUser.displayName,
          role: newUser.role,
        },
      });
    })
  );

  // Admin login route
  app.post(
    '/api/admin/login',
    asyncRoute(async (req, res) => {
      const body = req.body as Record<string, unknown>;
      const username = cleanStr(body.username, 120).toLowerCase();
      const password = typeof body.password === 'string' ? body.password : '';

      if (!username || !password) {
        res.status(400).json({ error: 'Username and password are required.' });
        return;
      }

      const db = await loadStoreAsync();
      const secret = await resolveSessionSecret();
      const envPass = process.env.ADMIN_PASSWORD?.trim();

      if (envPass) {
        const configuredNames = [
          process.env.ADMIN_USERNAME?.trim().toLowerCase(),
          process.env.ADMIN_EMAIL?.trim().toLowerCase(),
        ].filter((val): val is string => Boolean(val));
        const allowedEnvLogins =
          configuredNames.length > 0
            ? configuredNames
            : ['admin@ostotch.gov', 'admin'];

        const envPassBuf = Buffer.from(envPass, 'utf8');
        const inputBuf = Buffer.from(password, 'utf8');
        const passMatches =
          envPassBuf.length === inputBuf.length &&
          crypto.timingSafeEqual(envPassBuf, inputBuf);
        if (passMatches && allowedEnvLogins.includes(username)) {
          const token = signToken(
            {
              sub: 'env-super-admin',
              username,
              displayName: 'System Administrator',
              role: 'super_admin',
              exp: Date.now() + 8 * 60 * 60 * 1000,
            },
            secret
          );
          res.json({
            token,
            user: {
              id: 'env-super-admin',
              username,
              displayName: 'System Administrator',
              role: 'super_admin',
            },
          });
          return;
        }
      }

      const user = db.adminUsers.find(
        (u) => u.username.toLowerCase() === username && u.active
      );
      if (!user || !verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ error: 'Invalid administrator credentials.' });
        return;
      }

      const token = signToken(
        {
          sub: user.id,
          username: user.username,
          displayName: user.displayName,
          role: user.role,
          exp: Date.now() + 8 * 60 * 60 * 1000,
        },
        secret
      );
      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          role: user.role,
        },
      });
    })
  );

  app.get('/api/admin/me', requireAdmin(), (req, res) => {
    const user = (req as express.Request & { adminUser: TokenPayload }).adminUser;
    res.json({ user });
  });

  // Full admin state endpoint (includes drafts, inbox, admin users without hashes)
  app.get(
    '/api/admin/state',
    requireAdmin(),
    asyncRoute(async (_req, res) => {
      const db = await loadStoreAsync();
      res.json({
        siteContent: db.siteContent,
        institutions: [...db.institutions].sort((a, b) => a.order - b.order),
        leadership: db.leadership,
        articles: [...db.articles].sort((a, b) => b.date.localeCompare(a.date)),
        documents: [...db.documents].sort((a, b) => b.date.localeCompare(a.date)),
        onhCategories: db.onhCategories,
        onhParticipants: db.onhParticipants,
        contactDesks: db.contactDesks,
        contactSubmissions: db.contactSubmissions,
        adminUsers: db.adminUsers.map(({ passwordHash: _omit, ...rest }) => rest),
      });
    })
  );

  // Articles CRUD
  app.post(
    '/api/admin/articles',
    requireAdmin(['super_admin', 'communications', 'honors_registrar']),
    asyncRoute(async (req, res) => {
      const body = req.body as Partial<NewsArticle>;
      if (!body.title?.en?.trim() || !body.date) {
        res.status(400).json({ error: 'English title and publication date are required.' });
        return;
      }
      const db = await loadStoreAsync();
      const article: NewsArticle = {
        id: `art-${crypto.randomUUID().slice(0, 8)}`,
        title: {
          en: cleanStr(body.title.en, 300),
          fr: cleanStr(body.title.fr, 300) || cleanStr(body.title.en, 300),
          ar: cleanStr(body.title.ar, 300) || cleanStr(body.title.en, 300),
        },
        date: cleanStr(body.date, 20),
        category: body.category || 'Official Notice',
        description: {
          en: cleanStr(body.description?.en, 1000),
          fr: cleanStr(body.description?.fr, 1000) || cleanStr(body.description?.en, 1000),
          ar: cleanStr(body.description?.ar, 1000) || cleanStr(body.description?.en, 1000),
        },
        body: {
          en: cleanStr(body.body?.en, 15000),
          fr: cleanStr(body.body?.fr, 15000) || cleanStr(body.body?.en, 15000),
          ar: cleanStr(body.body?.ar, 15000) || cleanStr(body.body?.en, 15000),
        },
        issuingOffice: {
          en: cleanStr(body.issuingOffice?.en, 200) || 'Office of the Government',
          fr: cleanStr(body.issuingOffice?.fr, 200) || 'Secrétariat Général du Gouvernement',
          ar: cleanStr(body.issuingOffice?.ar, 200) || 'ديوان رئاسة الحكومة',
        },
        referenceCode:
          cleanStr(body.referenceCode, 60) ||
          `NOTICE-${new Date().getFullYear()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
        published: Boolean(body.published),
        featuredOnHome: Boolean(body.featuredOnHome),
        isOnhRelated: Boolean(body.isOnhRelated),
        updatedAt: new Date().toISOString(),
      };
      db.articles.unshift(article);
      await saveStoreAsync(db);
      res.status(201).json(article);
    })
  );

  app.put(
    '/api/admin/articles/:id',
    requireAdmin(['super_admin', 'communications', 'honors_registrar']),
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      const idx = db.articles.findIndex((a) => a.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Article not found.' });
        return;
      }
      const existing = db.articles[idx];
      const body = req.body as Partial<NewsArticle>;
      const updated: NewsArticle = {
        ...existing,
        ...body,
        id: existing.id,
        updatedAt: new Date().toISOString(),
      };
      db.articles[idx] = updated;
      await saveStoreAsync(db);
      res.json(updated);
    })
  );

  app.delete(
    '/api/admin/articles/:id',
    requireAdmin(['super_admin', 'communications']),
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      const before = db.articles.length;
      db.articles = db.articles.filter((a) => a.id !== req.params.id);
      if (db.articles.length === before) {
        res.status(404).json({ error: 'Article not found.' });
        return;
      }
      await saveStoreAsync(db);
      res.json({ deleted: true });
    })
  );

  app.delete(
    '/api/admin/articles',
    requireAdmin(['super_admin', 'communications']),
    asyncRoute(async (_req, res) => {
      const db = await loadStoreAsync();
      db.articles = [];
      await saveStoreAsync(db);
      res.json({ deletedAll: true });
    })
  );

  // Documents CRUD
  app.post(
    '/api/admin/documents',
    requireAdmin(['super_admin', 'communications', 'honors_registrar']),
    asyncRoute(async (req, res) => {
      const body = req.body as Partial<PortalDocument> & {
        uploadedPdfBase64?: string;
      };
      if (!body.title?.en?.trim() || !body.date || !body.referenceNumber?.trim()) {
        res.status(400).json({
          error: 'Title, publication date, and reference number are required.',
        });
        return;
      }

      let uploadedStoredName: string | undefined;
      let fileSizeLabel = 'Official PDF';
      if (typeof body.uploadedPdfBase64 === 'string' && body.uploadedPdfBase64.length > 0) {
        const base64Clean = body.uploadedPdfBase64.replace(
          /^data:application\/pdf;base64,/,
          ''
        );
        const buf = Buffer.from(base64Clean, 'base64');
        if (buf.subarray(0, 4).toString('utf8') !== '%PDF') {
          res.status(400).json({ error: 'Uploaded file must be a valid PDF document.' });
          return;
        }
        if (buf.length > 8 * 1024 * 1024) {
          res.status(400).json({ error: 'PDF attachment must not exceed 8 MB.' });
          return;
        }
        const uploadsDir = getUploadsDir();
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
        const safeId = `doc-${crypto.randomUUID()}.pdf`;
        const destPath = path.resolve(uploadsDir, safeId);
        if (!destPath.startsWith(uploadsDir + path.sep)) {
          res.status(400).json({ error: 'Invalid upload path.' });
          return;
        }
        fs.writeFileSync(destPath, buf);
        uploadedStoredName = safeId;
        fileSizeLabel = `${Math.max(1, Math.round(buf.length / 1024))} KB PDF`;
      }

      const db = await loadStoreAsync();
      const doc: PortalDocument = {
        id: `doc-${crypto.randomUUID().slice(0, 8)}`,
        scope: body.scope === 'legislation' ? 'legislation' : 'publication',
        title: {
          en: cleanStr(body.title.en, 300),
          fr: cleanStr(body.title.fr, 300) || cleanStr(body.title.en, 300),
          ar: cleanStr(body.title.ar, 300) || cleanStr(body.title.en, 300),
        },
        referenceNumber: cleanStr(body.referenceNumber, 80),
        date: cleanStr(body.date, 20),
        category: body.category || 'Official Notice',
        issuingDepartment: {
          en: cleanStr(body.issuingDepartment?.en, 200) || 'Office of the Government',
          fr: cleanStr(body.issuingDepartment?.fr, 200) || 'Secrétariat Général du Gouvernement',
          ar: cleanStr(body.issuingDepartment?.ar, 200) || 'ديوان رئاسة الحكومة',
        },
        description: {
          en: cleanStr(body.description?.en, 1200),
          fr: cleanStr(body.description?.fr, 1200) || cleanStr(body.description?.en, 1200),
          ar: cleanStr(body.description?.ar, 1200) || cleanStr(body.description?.en, 1200),
        },
        content: {
          en: cleanStr(body.content?.en, 20000),
          fr: cleanStr(body.content?.fr, 20000) || cleanStr(body.content?.en, 20000),
          ar: cleanStr(body.content?.ar, 20000) || cleanStr(body.content?.en, 20000),
        },
        legalForce: body.legalForce || 'placeholder_informational',
        attachmentFilename:
          cleanStr(body.attachmentFilename, 120) || `${cleanStr(body.referenceNumber, 60)}.pdf`,
        uploadedStoredName,
        fileSizeLabel,
        published: body.published !== false,
      };
      db.documents.unshift(doc);
      await saveStoreAsync(db);
      res.status(201).json(doc);
    })
  );

  app.put(
    '/api/admin/documents/:id',
    requireAdmin(['super_admin', 'communications', 'honors_registrar']),
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      const idx = db.documents.findIndex((d) => d.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Document not found.' });
        return;
      }
      const existing = db.documents[idx];
      const body = req.body as Partial<PortalDocument>;
      db.documents[idx] = { ...existing, ...body, id: existing.id };
      await saveStoreAsync(db);
      res.json(db.documents[idx]);
    })
  );

  app.delete(
    '/api/admin/documents/:id',
    requireAdmin(['super_admin', 'communications']),
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      const target = db.documents.find((d) => d.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Document not found.' });
        return;
      }
      if (target.uploadedStoredName) {
        const uploadsDir = getUploadsDir();
        const safeName = path.basename(target.uploadedStoredName);
        const resolved = path.resolve(uploadsDir, safeName);
        if (resolved.startsWith(uploadsDir + path.sep) && fs.existsSync(resolved)) {
          fs.unlinkSync(resolved);
        }
      }
      db.documents = db.documents.filter((d) => d.id !== req.params.id);
      await saveStoreAsync(db);
      res.json({ deleted: true });
    })
  );

  // Institutions CRUD
  app.post(
    '/api/admin/institutions',
    requireAdmin(['super_admin']),
    asyncRoute(async (req, res) => {
      const body = req.body as Partial<Institution>;
      if (!body.name?.en?.trim()) {
        res.status(400).json({ error: 'Institution name is required.' });
        return;
      }
      const db = await loadStoreAsync();
      const slug =
        cleanStr(body.slug, 100) ||
        body.name.en
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
      const inst: Institution = {
        id: `inst-${crypto.randomUUID().slice(0, 8)}`,
        slug,
        name: {
          en: cleanStr(body.name.en, 200),
          fr: cleanStr(body.name.fr, 200) || cleanStr(body.name.en, 200),
          ar: cleanStr(body.name.ar, 200) || cleanStr(body.name.en, 200),
        },
        shortDescription: {
          en: cleanStr(body.shortDescription?.en, 500),
          fr: cleanStr(body.shortDescription?.fr, 500) || cleanStr(body.shortDescription?.en, 500),
          ar: cleanStr(body.shortDescription?.ar, 500) || cleanStr(body.shortDescription?.en, 500),
        },
        fullDescription: {
          en: cleanStr(body.fullDescription?.en, 3000),
          fr: cleanStr(body.fullDescription?.fr, 3000) || cleanStr(body.fullDescription?.en, 3000),
          ar: cleanStr(body.fullDescription?.ar, 3000) || cleanStr(body.fullDescription?.en, 3000),
        },
        responsibilities: body.responsibilities || { en: [], fr: [], ar: [] },
        contactEmailPlaceholder: cleanStr(body.contactEmailPlaceholder, 180) || 'office@ostotch.gov.example',
        officeLocationPlaceholder: body.officeLocationPlaceholder || {
          en: '[Placeholder Location]',
          fr: '[Emplacement réservé]',
          ar: '[موقع مؤقت]',
        },
        iconKey: body.iconKey || 'building',
        order: body.order ?? db.institutions.length + 1,
      };
      db.institutions.push(inst);
      await saveStoreAsync(db);
      res.status(201).json(inst);
    })
  );

  app.put(
    '/api/admin/institutions/:id',
    requireAdmin(['super_admin']),
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      const idx = db.institutions.findIndex((i) => i.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Institution not found.' });
        return;
      }
      db.institutions[idx] = {
        ...db.institutions[idx],
        ...(req.body as Partial<Institution>),
        id: db.institutions[idx].id,
      };
      await saveStoreAsync(db);
      res.json(db.institutions[idx]);
    })
  );

  app.delete(
    '/api/admin/institutions/:id',
    requireAdmin(['super_admin']),
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      const before = db.institutions.length;
      db.institutions = db.institutions.filter((i) => i.id !== req.params.id);
      if (db.institutions.length === before) {
        res.status(404).json({ error: 'Institution not found.' });
        return;
      }
      await saveStoreAsync(db);
      res.json({ deleted: true });
    })
  );

  // ONH 2027 Participants CRUD
  app.post(
    '/api/admin/onh/participants',
    requireAdmin(['super_admin', 'honors_registrar']),
    asyncRoute(async (req, res) => {
      const body = req.body as Partial<OnhParticipant>;
      if (!body.participantName?.trim() || !body.categoryId?.trim()) {
        res.status(400).json({ error: 'Participant name and award category are required.' });
        return;
      }
      const db = await loadStoreAsync();
      const participant: OnhParticipant = {
        id: `onh-p-${crypto.randomUUID().slice(0, 8)}`,
        registrationCode:
          cleanStr(body.registrationCode, 40) ||
          `ONH-2027-${String(db.onhParticipants.length + 1).padStart(4, '0')}`,
        participantName: cleanStr(body.participantName, 200),
        categoryId: cleanStr(body.categoryId, 80),
        regionOrSector: cleanStr(body.regionOrSector, 200) || 'National Registry',
        qualificationStatus: body.qualificationStatus || 'Qualified',
        qualificationDate: cleanStr(body.qualificationDate, 20) || '2026-11-30',
        notes: cleanStr(body.notes, 600),
      };
      db.onhParticipants.push(participant);
      await saveStoreAsync(db);
      res.status(201).json(participant);
    })
  );

  app.put(
    '/api/admin/onh/participants/:id',
    requireAdmin(['super_admin', 'honors_registrar']),
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      const idx = db.onhParticipants.findIndex((p) => p.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Participant not found.' });
        return;
      }
      db.onhParticipants[idx] = {
        ...db.onhParticipants[idx],
        ...(req.body as Partial<OnhParticipant>),
        id: db.onhParticipants[idx].id,
      };
      await saveStoreAsync(db);
      res.json(db.onhParticipants[idx]);
    })
  );

  app.delete(
    '/api/admin/onh/participants/:id',
    requireAdmin(['super_admin', 'honors_registrar']),
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      const before = db.onhParticipants.length;
      db.onhParticipants = db.onhParticipants.filter((p) => p.id !== req.params.id);
      if (db.onhParticipants.length === before) {
        res.status(404).json({ error: 'Participant not found.' });
        return;
      }
      await saveStoreAsync(db);
      res.json({ deleted: true });
    })
  );

  // ONH Categories CRUD
  app.post(
    '/api/admin/onh/categories',
    requireAdmin(['super_admin', 'honors_registrar']),
    asyncRoute(async (req, res) => {
      const body = req.body as Partial<OnhCategory>;
      if (!body.name?.en?.trim() || !body.code?.trim()) {
        res.status(400).json({ error: 'Category code and English name are required.' });
        return;
      }
      const db = await loadStoreAsync();
      const cat: OnhCategory = {
        id: `onh-cat-${crypto.randomUUID().slice(0, 6)}`,
        code: cleanStr(body.code, 20),
        name: {
          en: cleanStr(body.name.en, 200),
          fr: cleanStr(body.name.fr, 200) || cleanStr(body.name.en, 200),
          ar: cleanStr(body.name.ar, 200) || cleanStr(body.name.en, 200),
        },
        description: {
          en: cleanStr(body.description?.en, 600),
          fr: cleanStr(body.description?.fr, 600) || cleanStr(body.description?.en, 600),
          ar: cleanStr(body.description?.ar, 600) || cleanStr(body.description?.en, 600),
        },
        criteria: {
          en: cleanStr(body.criteria?.en, 600),
          fr: cleanStr(body.criteria?.fr, 600) || cleanStr(body.criteria?.en, 600),
          ar: cleanStr(body.criteria?.ar, 600) || cleanStr(body.criteria?.en, 600),
        },
      };
      db.onhCategories.push(cat);
      await saveStoreAsync(db);
      res.status(201).json(cat);
    })
  );

  app.put(
    '/api/admin/onh/categories/:id',
    requireAdmin(['super_admin', 'honors_registrar']),
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      const idx = db.onhCategories.findIndex((c) => c.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }
      db.onhCategories[idx] = {
        ...db.onhCategories[idx],
        ...(req.body as Partial<OnhCategory>),
        id: db.onhCategories[idx].id,
      };
      await saveStoreAsync(db);
      res.json(db.onhCategories[idx]);
    })
  );

  app.delete(
    '/api/admin/onh/categories/:id',
    requireAdmin(['super_admin', 'honors_registrar']),
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      const before = db.onhCategories.length;
      db.onhCategories = db.onhCategories.filter((c) => c.id !== req.params.id);
      if (db.onhCategories.length === before) {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }
      await saveStoreAsync(db);
      res.json({ deleted: true });
    })
  );

  // Site content, leadership, and contact desks update
  app.put(
    '/api/admin/site-content',
    requireAdmin(['super_admin']),
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      const body = req.body as {
        siteContent?: typeof db.siteContent;
        leadership?: typeof db.leadership;
        contactDesks?: typeof db.contactDesks;
      };
      if (body.siteContent) db.siteContent = body.siteContent;
      if (body.leadership) db.leadership = body.leadership;
      if (body.contactDesks) db.contactDesks = body.contactDesks;
      await saveStoreAsync(db);
      res.json({
        siteContent: db.siteContent,
        leadership: db.leadership,
        contactDesks: db.contactDesks,
      });
    })
  );

  // Contact submissions management
  app.put(
    '/api/admin/submissions/:id',
    requireAdmin(['super_admin', 'communications']),
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      const idx = db.contactSubmissions.findIndex((s) => s.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'Submission not found.' });
        return;
      }
      const status = (req.body as { status?: ContactSubmission['status'] }).status;
      if (status && ['New', 'Reviewed', 'Archived'].includes(status)) {
        db.contactSubmissions[idx].status = status;
        await saveStoreAsync(db);
      }
      res.json(db.contactSubmissions[idx]);
    })
  );

  app.delete(
    '/api/admin/submissions/:id',
    requireAdmin(['super_admin']),
    asyncRoute(async (req, res) => {
      const db = await loadStoreAsync();
      db.contactSubmissions = db.contactSubmissions.filter((s) => s.id !== req.params.id);
      await saveStoreAsync(db);
      res.json({ deleted: true });
    })
  );

  // Role-based Admin Users management
  app.post(
    '/api/admin/users',
    requireAdmin(['super_admin']),
    asyncRoute(async (req, res) => {
      const body = req.body as {
        username?: string;
        displayName?: string;
        role?: AdminRole;
        password?: string;
      };
      const username = cleanStr(body.username, 120).toLowerCase();
      const displayName = cleanStr(body.displayName, 120);
      const role = body.role;
      const password = body.password || '';

      if (username.length < 3 || !displayName) {
        res.status(400).json({ error: 'Username and display name are required.' });
        return;
      }
      if (!role || !['super_admin', 'communications', 'honors_registrar'].includes(role)) {
        res.status(400).json({ error: 'Valid administrator role is required.' });
        return;
      }
      if (password.length < 8) {
        res.status(400).json({ error: 'Password must be at least 8 characters.' });
        return;
      }

      const db = await loadStoreAsync();
      if (db.adminUsers.some((u) => u.username.toLowerCase() === username)) {
        res.status(409).json({ error: 'An administrator account with this username already exists.' });
        return;
      }
      const newUser = {
        id: `adm-${crypto.randomUUID().slice(0, 8)}`,
        username,
        displayName,
        role,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
        active: true,
      };
      db.adminUsers.push(newUser);
      await saveStoreAsync(db);
      const { passwordHash: _omit, ...publicUser } = newUser;
      res.status(201).json(publicUser);
    })
  );

  app.delete(
    '/api/admin/users/:id',
    requireAdmin(['super_admin']),
    asyncRoute(async (req, res) => {
      const current = (req as express.Request & { adminUser: TokenPayload }).adminUser;
      if (current.sub === req.params.id) {
        res.status(400).json({ error: 'You cannot delete your own active administrator session.' });
        return;
      }
      const db = await loadStoreAsync();
      db.adminUsers = db.adminUsers.filter((u) => u.id !== req.params.id);
      await saveStoreAsync(db);
      res.json({ deleted: true });
    })
  );

  // JSON error handler for API routes
  app.use(
    '/api',
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error('API error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Internal portal server error.' });
      }
    }
  );

  return app;
}
