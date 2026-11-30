import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { INITIAL_PORTAL_DATA } from '../src/data/initialPortalData.ts';
import type {
  AdminRole,
  ContactSubmission,
  PublicPortalData,
} from '../src/types/portal.ts';

export interface StoredAdminUser {
  id: string;
  username: string;
  displayName: string;
  role: AdminRole;
  passwordHash: string; // scrypt salt:hash
  createdAt: string;
  active: boolean;
}

export interface PortalDatabase extends PublicPortalData {
  contactSubmissions: ContactSubmission[];
  adminUsers: StoredAdminUser[];
  sessionSecret?: string;
}

const IS_SERVERLESS = Boolean(
  process.env.NETLIFY ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.LAMBDA_TASK_ROOT ||
    process.env.VERCEL
);

let activeDataDir = IS_SERVERLESS
  ? path.resolve('/tmp', 'ostotch-data')
  : path.resolve(process.cwd(), 'data');

export function getUploadsDir(): string {
  return path.resolve(activeDataDir, 'uploads');
}

export const UPLOADS_DIR = getUploadsDir();

function getStorePath(): string {
  return path.resolve(activeDataDir, 'portal-store.json');
}

let memoryFallbackStore: PortalDatabase | null = null;
let supabaseTableReadyState: boolean | undefined = undefined;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function createInitialSeed(): PortalDatabase {
  return {
    ...structuredClone(INITIAL_PORTAL_DATA),
    contactSubmissions: [],
    adminUsers: [],
    sessionSecret: crypto.randomBytes(32).toString('hex'),
  };
}

function ensureDirectories(): boolean {
  try {
    if (!fs.existsSync(activeDataDir)) {
      fs.mkdirSync(activeDataDir, { recursive: true });
    }
    const uploadsDir = getUploadsDir();
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    return true;
  } catch {
    if (activeDataDir !== path.resolve('/tmp', 'ostotch-data')) {
      activeDataDir = path.resolve('/tmp', 'ostotch-data');
      try {
        if (!fs.existsSync(activeDataDir)) {
          fs.mkdirSync(activeDataDir, { recursive: true });
        }
        const uploadsDir = getUploadsDir();
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

function ensureSessionSecret(db: PortalDatabase): PortalDatabase {
  if (!db.sessionSecret) {
    db.sessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return db;
}

export function loadStore(): PortalDatabase {
  if (ensureDirectories()) {
    const storePath = getStorePath();
    if (fs.existsSync(storePath)) {
      try {
        const raw = fs.readFileSync(storePath, 'utf8');
        const parsed = ensureSessionSecret(JSON.parse(raw) as PortalDatabase);
        memoryFallbackStore = parsed;
        return parsed;
      } catch {
        // Fall through to seed
      }
    }
  }
  if (memoryFallbackStore) {
    return ensureSessionSecret(memoryFallbackStore);
  }
  const initial = createInitialSeed();
  saveStore(initial);
  return initial;
}

export function saveStore(db: PortalDatabase): void {
  const normalized = ensureSessionSecret(db);
  memoryFallbackStore = normalized;
  if (!ensureDirectories()) return;
  try {
    const storePath = getStorePath();
    const tmpPath = `${storePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(normalized, null, 2), 'utf8');
    fs.renameSync(tmpPath, storePath);
  } catch {
    // Keep memoryFallbackStore active if disk is read-only
  }
}

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return { url, key };
}

export async function loadStoreAsync(): Promise<PortalDatabase> {
  const sb = getSupabaseConfig();
  if (sb) {
    try {
      const res = await fetch(
        `${sb.url}/rest/v1/portal_state?id=eq.main&select=data`,
        {
          headers: {
            apikey: sb.key,
            Authorization: `Bearer ${sb.key}`,
            Accept: 'application/json',
          },
        }
      );
      if (res.ok) {
        supabaseTableReadyState = true;
        const rows = (await res.json()) as Array<{ data: PortalDatabase }>;
        if (Array.isArray(rows) && rows.length > 0 && rows[0]?.data) {
          const loaded = ensureSessionSecret(rows[0].data);
          saveStore(loaded);
          return loaded;
        }
        // Table exists but row 'main' does not exist yet: seed from local/initial
        const initial = loadStore();
        await saveStoreAsync(initial);
        return initial;
      } else {
        supabaseTableReadyState = false;
      }
    } catch {
      supabaseTableReadyState = false;
    }
  }
  return loadStore();
}

export async function saveStoreAsync(db: PortalDatabase): Promise<void> {
  const normalized = ensureSessionSecret(db);
  saveStore(normalized);
  const sb = getSupabaseConfig();
  if (!sb) return;
  try {
    const res = await fetch(`${sb.url}/rest/v1/portal_state`, {
      method: 'POST',
      headers: {
        apikey: sb.key,
        Authorization: `Bearer ${sb.key}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        id: 'main',
        data: normalized,
        updated_at: new Date().toISOString(),
      }),
    });
    if (res.ok) {
      supabaseTableReadyState = true;
    } else if (res.status === 404) {
      supabaseTableReadyState = false;
    }
  } catch {
    // Local/memory fallback already updated
  }
}

export function getStorageDiagnostics(): {
  supabaseConfigured: boolean;
  supabaseTableReady: boolean | undefined;
  storageMode: string;
} {
  const sb = getSupabaseConfig();
  const supabaseConfigured = Boolean(sb);
  const storageMode = supabaseConfigured
    ? supabaseTableReadyState === false
      ? 'Supabase Connected (Setup Table Pending — Using Server Store)'
      : 'Supabase PostgreSQL (portal_state)'
    : IS_SERVERLESS
      ? 'Serverless Temporary Store (/tmp — Connect Supabase for Persistence)'
      : 'Server Persistent Store (Local JSON)';
  return {
    supabaseConfigured,
    supabaseTableReady: supabaseConfigured ? supabaseTableReadyState : undefined,
    storageMode,
  };
}

export function toPublicData(db: PortalDatabase): PublicPortalData {
  return {
    siteContent: db.siteContent,
    institutions: [...db.institutions].sort((a, b) => a.order - b.order),
    leadership: db.leadership,
    articles: db.articles
      .filter((a) => a.published)
      .sort((a, b) => b.date.localeCompare(a.date)),
    documents: db.documents
      .filter((d) => d.published)
      .sort((a, b) => b.date.localeCompare(a.date)),
    onhCategories: db.onhCategories,
    onhParticipants: db.onhParticipants,
    contactDesks: db.contactDesks,
  };
}
