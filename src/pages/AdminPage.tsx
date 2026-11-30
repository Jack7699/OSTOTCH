import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Plus,
  Settings,
  Shield,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { PORTAL_IMAGES } from '../assets/portalImages';
import { PortalImage } from '../components/PortalImage';
import { AdminAuthGate } from '../components/admin/AdminAuthGate';
import { AdminConfirmModal } from '../components/admin/AdminConfirmModal';
import { usePortal } from '../context/PortalContext';
import type {
  AdminRole,
  AdminUserPublic,
  ArticleCategory,
  AuthStatusResponse,
  ContactSubmission,
  DocumentCategory,
  DocumentScope,
  Institution,
  LeadershipProfile,
  LegalForceStatus,
  NewsArticle,
  OnhCategory,
  OnhParticipant,
  PortalDocument,
  SiteContent,
} from '../types/portal';

type AdminTab =
  | 'overview'
  | 'news'
  | 'documents'
  | 'institutions'
  | 'onh'
  | 'content'
  | 'inbox'
  | 'security';

interface AdminStateData {
  siteContent: SiteContent;
  institutions: Institution[];
  leadership: LeadershipProfile[];
  articles: NewsArticle[];
  documents: PortalDocument[];
  onhCategories: OnhCategory[];
  onhParticipants: OnhParticipant[];
  contactSubmissions: ContactSubmission[];
  adminUsers: AdminUserPublic[];
}

export const AdminPage: React.FC = () => {
  const { adminToken, adminUser, setAdminSession, navigate, refreshPortalData } =
    usePortal();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminStateData | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers || {});
      if (adminToken) headers.set('Authorization', `Bearer ${adminToken}`);
      if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...options, headers });
      if (res.status === 401) {
        setAdminSession(null, null);
        throw new Error('Session expired. Please sign in again.');
      }
      return res;
    },
    [adminToken, setAdminSession]
  );

  const loadAdminState = useCallback(async () => {
    if (!adminToken) return;
    setLoading(true);
    try {
      const [stateRes, statusRes] = await Promise.all([
        authFetch('/api/admin/state'),
        fetch('/api/admin/auth-status'),
      ]);
      if (!stateRes.ok) throw new Error('Failed to load administration records.');
      const stateJson = (await stateRes.json()) as AdminStateData;
      const statusJson = (await statusRes.json()) as AuthStatusResponse;
      setData(stateJson);
      setAuthStatus(statusJson);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Load error.');
    } finally {
      setLoading(false);
    }
  }, [adminToken, authFetch, showToast]);

  useEffect(() => {
    if (adminToken) {
      void loadAdminState();
    }
  }, [adminToken, loadAdminState]);

  // --- News Form State ---
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [artTitleEn, setArtTitleEn] = useState('');
  const [artTitleFr, setArtTitleFr] = useState('');
  const [artTitleAr, setArtTitleAr] = useState('');
  const [artDate, setArtDate] = useState('2026-11-30');
  const [artCategory, setArtCategory] = useState<ArticleCategory>('Official Notice');
  const [artRef, setArtRef] = useState('');
  const [artDescEn, setArtDescEn] = useState('');
  const [artBodyEn, setArtBodyEn] = useState('');
  const [artPublished, setArtPublished] = useState(true);
  const [artFeatured, setArtFeatured] = useState(false);
  const [artIsOnh, setArtIsOnh] = useState(false);

  // --- Document Form State ---
  const [docScope, setDocScope] = useState<DocumentScope>('legislation');
  const [docTitleEn, setDocTitleEn] = useState('');
  const [docTitleFr, setDocTitleFr] = useState('');
  const [docTitleAr, setDocTitleAr] = useState('');
  const [docRef, setDocRef] = useState('');
  const [docDate, setDocDate] = useState('2026-11-30');
  const [docCategory, setDocCategory] = useState<DocumentCategory>('Official Regulation');
  const [docLegalForce, setDocLegalForce] = useState<LegalForceStatus>('placeholder_informational');
  const [docDescEn, setDocDescEn] = useState('');
  const [docContentEn, setDocContentEn] = useState('');
  const [docPdfBase64, setDocPdfBase64] = useState<string>('');
  const [docFilename, setDocFilename] = useState<string>('');

  // --- Institution Form State ---
  const [instNameEn, setInstNameEn] = useState('');
  const [instNameFr, setInstNameFr] = useState('');
  const [instNameAr, setInstNameAr] = useState('');
  const [instShortEn, setInstShortEn] = useState('');
  const [instFullEn, setInstFullEn] = useState('');
  const [instEmail, setInstEmail] = useState('');

  // --- ONH Participant & Category Form State ---
  const [partName, setPartName] = useState('');
  const [partCode, setPartCode] = useState('');
  const [partCatId, setPartCatId] = useState('onh-cat-civic');
  const [partSector, setPartSector] = useState('');
  const [partStatus, setPartStatus] = useState<OnhParticipant['qualificationStatus']>('Qualified');
  const [partDate, setPartDate] = useState('2026-11-30');

  const [catCode, setCatCode] = useState('');
  const [catNameEn, setCatNameEn] = useState('');
  const [catDescEn, setCatDescEn] = useState('');

  // --- Site Content & Leadership State ---
  const [draftSite, setDraftSite] = useState<SiteContent | null>(null);
  const [draftLeadership, setDraftLeadership] = useState<LeadershipProfile[]>([]);

  useEffect(() => {
    if (data) {
      setDraftSite(data.siteContent);
      setDraftLeadership(data.leadership);
      if (data.onhCategories.length > 0 && !data.onhCategories.some((c) => c.id === partCatId)) {
        setPartCatId(data.onhCategories[0].id);
      }
    }
  }, [data, partCatId]);

  // --- New Admin User Form State ---
  const [newAdminUsername, setNewAdminUsername] = useState('');
  const [newAdminDisplay, setNewAdminDisplay] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<AdminRole>('communications');
  const [newAdminPassword, setNewAdminPassword] = useState('');

  if (!adminToken || !adminUser) {
    return <AdminAuthGate />;
  }

  const canManage = {
    news: ['super_admin', 'communications', 'honors_registrar'].includes(adminUser.role),
    documents: ['super_admin', 'communications', 'honors_registrar'].includes(adminUser.role),
    institutions: adminUser.role === 'super_admin',
    onh: ['super_admin', 'honors_registrar'].includes(adminUser.role),
    content: adminUser.role === 'super_admin',
    inbox: ['super_admin', 'communications'].includes(adminUser.role),
    security: adminUser.role === 'super_admin',
  };

  const resetArticleForm = () => {
    setEditingArticleId(null);
    setArtTitleEn('');
    setArtTitleFr('');
    setArtTitleAr('');
    setArtDate('2026-11-30');
    setArtCategory('Official Notice');
    setArtRef('');
    setArtDescEn('');
    setArtBodyEn('');
    setArtPublished(true);
    setArtFeatured(false);
    setArtIsOnh(false);
  };

  const startEditArticle = (art: NewsArticle) => {
    setEditingArticleId(art.id);
    setArtTitleEn(art.title.en);
    setArtTitleFr(art.title.fr);
    setArtTitleAr(art.title.ar);
    setArtDate(art.date);
    setArtCategory(art.category);
    setArtRef(art.referenceCode);
    setArtDescEn(art.description.en);
    setArtBodyEn(art.body.en);
    setArtPublished(art.published);
    setArtFeatured(art.featuredOnHome);
    setArtIsOnh(art.isOnhRelated);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artTitleEn.trim() || !artDescEn.trim()) {
      showToast('error', 'Title and description are required.');
      return;
    }
    try {
      const payload = {
        title: { en: artTitleEn, fr: artTitleFr || artTitleEn, ar: artTitleAr || artTitleEn },
        date: artDate,
        category: artCategory,
        referenceCode: artRef,
        description: { en: artDescEn, fr: artDescEn, ar: artDescEn },
        body: { en: artBodyEn || artDescEn, fr: artBodyEn || artDescEn, ar: artBodyEn || artDescEn },
        published: artPublished,
        featuredOnHome: artFeatured,
        isOnhRelated: artIsOnh,
      };
      const url = editingArticleId
        ? `/api/admin/articles/${editingArticleId}`
        : '/api/admin/articles';
      const method = editingArticleId ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || 'Failed to save article.');
      }
      resetArticleForm();
      await loadAdminState();
      await refreshPortalData();
      showToast(
        'success',
        editingArticleId ? 'Announcement updated.' : 'Announcement created.'
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const toggleArticlePublish = async (art: NewsArticle) => {
    try {
      const res = await authFetch(`/api/admin/articles/${art.id}`, {
        method: 'PUT',
        body: JSON.stringify({ published: !art.published }),
      });
      if (!res.ok) throw new Error('Unable to update publication status.');
      await loadAdminState();
      await refreshPortalData();
      showToast(
        'success',
        !art.published ? 'Announcement published.' : 'Announcement unpublished.'
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const toggleArticleFeatured = async (art: NewsArticle) => {
    try {
      const res = await authFetch(`/api/admin/articles/${art.id}`, {
        method: 'PUT',
        body: JSON.stringify({ featuredOnHome: !art.featuredOnHome }),
      });
      if (!res.ok) throw new Error('Unable to update homepage status.');
      await loadAdminState();
      await refreshPortalData();
      showToast('success', 'Homepage announcement placement updated.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handlePdfUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      showToast('error', 'Only PDF files (.pdf) are accepted.');
      return;
    }
    setDocFilename(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDocPdfBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitleEn.trim() || !docRef.trim()) {
      showToast('error', 'Document title and reference number are required.');
      return;
    }
    try {
      const res = await authFetch('/api/admin/documents', {
        method: 'POST',
        body: JSON.stringify({
          scope: docScope,
          title: { en: docTitleEn, fr: docTitleFr || docTitleEn, ar: docTitleAr || docTitleEn },
          referenceNumber: docRef,
          date: docDate,
          category: docCategory,
          legalForce: docLegalForce,
          description: { en: docDescEn, fr: docDescEn, ar: docDescEn },
          content: { en: docContentEn || docDescEn, fr: docContentEn || docDescEn, ar: docContentEn || docDescEn },
          attachmentFilename: docFilename || `${docRef}.pdf`,
          uploadedPdfBase64: docPdfBase64 || undefined,
          published: true,
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || 'Failed to upload document.');
      }
      setDocTitleEn('');
      setDocTitleFr('');
      setDocTitleAr('');
      setDocRef('');
      setDocDescEn('');
      setDocContentEn('');
      setDocPdfBase64('');
      setDocFilename('');
      await loadAdminState();
      await refreshPortalData();
      showToast('success', 'Official document added to archive.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const handleSaveInstitution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instNameEn.trim() || !instShortEn.trim()) {
      showToast('error', 'Institution name and summary are required.');
      return;
    }
    try {
      const res = await authFetch('/api/admin/institutions', {
        method: 'POST',
        body: JSON.stringify({
          name: { en: instNameEn, fr: instNameFr || instNameEn, ar: instNameAr || instNameEn },
          shortDescription: { en: instShortEn, fr: instShortEn, ar: instShortEn },
          fullDescription: { en: instFullEn || instShortEn, fr: instFullEn || instShortEn, ar: instFullEn || instShortEn },
          contactEmailPlaceholder: instEmail || 'department@ostotch.gov.example',
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || 'Failed to add institution.');
      }
      setInstNameEn('');
      setInstNameFr('');
      setInstNameAr('');
      setInstShortEn('');
      setInstFullEn('');
      setInstEmail('');
      await loadAdminState();
      await refreshPortalData();
      showToast('success', 'Government institution added.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleAddParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partName.trim()) {
      showToast('error', 'Participant name is required.');
      return;
    }
    try {
      const res = await authFetch('/api/admin/onh/participants', {
        method: 'POST',
        body: JSON.stringify({
          participantName: partName,
          registrationCode: partCode,
          categoryId: partCatId,
          regionOrSector: partSector || 'National Registry',
          qualificationStatus: partStatus,
          qualificationDate: partDate,
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || 'Failed to add participant.');
      }
      setPartName('');
      setPartCode('');
      setPartSector('');
      await loadAdminState();
      await refreshPortalData();
      showToast('success', 'ONH 2027 qualified participant recorded.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save.');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catCode.trim() || !catNameEn.trim()) {
      showToast('error', 'Category code and name are required.');
      return;
    }
    try {
      const res = await authFetch('/api/admin/onh/categories', {
        method: 'POST',
        body: JSON.stringify({
          code: catCode,
          name: { en: catNameEn, fr: catNameEn, ar: catNameEn },
          description: { en: catDescEn, fr: catDescEn, ar: catDescEn },
        }),
      });
      if (!res.ok) throw new Error('Failed to create ONH category.');
      setCatCode('');
      setCatNameEn('');
      setCatDescEn('');
      await loadAdminState();
      await refreshPortalData();
      showToast('success', 'ONH award category added.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed.');
    }
  };

  const handleSaveSiteContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftSite) return;
    try {
      const res = await authFetch('/api/admin/site-content', {
        method: 'PUT',
        body: JSON.stringify({
          siteContent: draftSite,
          leadership: draftLeadership,
        }),
      });
      if (!res.ok) throw new Error('Failed to update portal content.');
      await loadAdminState();
      await refreshPortalData();
      showToast('success', 'Website & leadership content saved.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleCreateAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          username: newAdminUsername,
          displayName: newAdminDisplay,
          role: newAdminRole,
          password: newAdminPassword,
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || 'Failed to create administrator.');
      }
      setNewAdminUsername('');
      setNewAdminDisplay('');
      setNewAdminPassword('');
      await loadAdminState();
      showToast('success', 'Role-based administrator account created.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Creation failed.');
    }
  };

  const navTabs: { id: AdminTab; label: string; icon: React.ReactNode; allowed: boolean }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, allowed: true },
    { id: 'news', label: 'News & Announcements', icon: <Newspaper className="w-4 h-4" />, allowed: canManage.news },
    { id: 'documents', label: 'Legislation & Publications', icon: <FileText className="w-4 h-4" />, allowed: canManage.documents },
    { id: 'institutions', label: 'Institutions', icon: <Building2 className="w-4 h-4" />, allowed: canManage.institutions },
    { id: 'onh', label: 'ONH 2027 Registry', icon: <Award className="w-4 h-4" />, allowed: canManage.onh },
    { id: 'content', label: 'Site & Leadership', icon: <Settings className="w-4 h-4" />, allowed: canManage.content },
    { id: 'inbox', label: 'Enquiries Inbox', icon: <Inbox className="w-4 h-4" />, allowed: canManage.inbox },
    { id: 'security', label: 'Roles & Security', icon: <Shield className="w-4 h-4" />, allowed: canManage.security },
  ];

  return (
    <div className="min-h-screen bg-[#F3F5F2] flex flex-col">
      {/* Admin Top Header */}
      <header className="bg-[#0B291B] text-white border-b-2 border-[#B48A3E] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white p-0.5 shrink-0">
            <PortalImage
              src={PORTAL_IMAGES.crestSeal}
              alt="Ostotch Seal"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="font-display text-base font-bold leading-tight">
              Ostotch Government — Portal Administration
            </p>
            <p className="text-xs text-[#D8BE87]">
              Signed in as {adminUser.displayName} ({adminUser.role})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-white/25 hover:bg-white/10 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Public Portal
          </button>
          <button
            type="button"
            onClick={() => setAdminSession(null, null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#991B1B] hover:bg-[#7F1D1D] text-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      {/* Notification Toast */}
      {toast && (
        <div
          role="status"
          className={`mx-4 sm:mx-6 mt-4 p-3.5 border flex items-center justify-between gap-3 text-sm font-medium ${
            toast.type === 'success'
              ? 'bg-[#ECFDF5] border-[#0D4A2E] text-[#0D4A2E]'
              : 'bg-[#FEF2F2] border-[#991B1B] text-[#991B1B]'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="bg-white border border-[#C9D0C8] divide-y divide-[#E5E8E4]">
            {navTabs
              .filter((item) => item.allowed)
              .map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-start transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#0D4A2E] text-white font-semibold'
                      : 'text-[#2B332D] hover:bg-[#FAFBF9]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
          </nav>
        </aside>

        {/* Main Admin Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {loading && !data ? (
            <div className="bg-white border border-[#C9D0C8] p-8 text-sm text-[#525B54]">
              Loading administration records...
            </div>
          ) : (
            data && (
              <>
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="bg-white border border-[#C9D0C8] p-4">
                        <p className="text-xs text-[#525B54]">News Articles</p>
                        <p className="font-mono-tabular text-2xl font-bold text-[#141A16] mt-1">
                          {data.articles.length}
                        </p>
                      </div>
                      <div className="bg-white border border-[#C9D0C8] p-4">
                        <p className="text-xs text-[#525B54]">Documents & Laws</p>
                        <p className="font-mono-tabular text-2xl font-bold text-[#141A16] mt-1">
                          {data.documents.length}
                        </p>
                      </div>
                      <div className="bg-white border border-[#C9D0C8] p-4">
                        <p className="text-xs text-[#525B54]">ONH 2027 Qualified</p>
                        <p className="font-mono-tabular text-2xl font-bold text-[#0D4A2E] mt-1">
                          {data.onhParticipants.length}
                        </p>
                      </div>
                      <div className="bg-white border border-[#C9D0C8] p-4">
                        <p className="text-xs text-[#525B54]">Public Enquiries</p>
                        <p className="font-mono-tabular text-2xl font-bold text-[#991B1B] mt-1">
                          {data.contactSubmissions.length}
                        </p>
                      </div>
                    </div>

                    <div className="bg-white border border-[#C9D0C8] p-6 space-y-3">
                      <h2 className="font-display text-xl font-bold text-[#141A16]">
                        Infrastructure & Security Configuration Summary
                      </h2>
                      <p className="text-sm text-[#3D463F]">
                        Storage Mode: <strong>{authStatus?.storageMode}</strong>
                      </p>
                      <p className="text-sm text-[#3D463F]">
                        Role Permissions Active: <strong>{adminUser.role}</strong>
                      </p>
                      {!authStatus?.supabaseConfigured && (
                        <p className="text-xs text-[#525B54] bg-[#FAFBF9] border border-[#D9DDD8] p-3">
                          To connect an external Supabase database for persistent multi-instance or Netlify hosting, configure{' '}
                          <code className="font-mono-tabular">SUPABASE_URL</code>,{' '}
                          <code className="font-mono-tabular">SUPABASE_SERVICE_ROLE_KEY</code>, and{' '}
                          <code className="font-mono-tabular">ADMIN_PASSWORD</code> in your server environment variables, and run{' '}
                          <code className="font-mono-tabular">
                            CREATE TABLE IF NOT EXISTS public.portal_state (id TEXT PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMPTZ DEFAULT NOW());
                          </code>{' '}
                          in Supabase SQL Editor.
                        </p>
                      )}
                      {authStatus?.supabaseConfigured && authStatus.supabaseTableReady === false && (
                        <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#991B1B]/30 p-3">
                          Supabase credentials are active, but table <code className="font-mono-tabular">public.portal_state</code> was not found. Run this in Supabase SQL Editor:{' '}
                          <code className="font-mono-tabular">
                            CREATE TABLE IF NOT EXISTS public.portal_state (id TEXT PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMPTZ DEFAULT NOW());
                          </code>
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'news' && canManage.news && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleSaveArticle}
                      className="bg-white border border-[#C9D0C8] p-6 space-y-4"
                    >
                      <div className="flex items-center justify-between pb-3 border-b border-[#E5E8E4]">
                        <h2 className="font-display text-lg font-bold text-[#141A16]">
                          {editingArticleId ? 'Edit Official Announcement' : 'Create Official Announcement'}
                        </h2>
                        {editingArticleId && (
                          <button
                            type="button"
                            onClick={resetArticleForm}
                            className="text-xs text-[#991B1B] underline cursor-pointer"
                          >
                            Cancel Edit
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Title (English) *</label>
                          <input
                            type="text"
                            required
                            value={artTitleEn}
                            onChange={(e) => setArtTitleEn(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Title (French)</label>
                          <input
                            type="text"
                            value={artTitleFr}
                            onChange={(e) => setArtTitleFr(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Title (Arabic)</label>
                          <input
                            type="text"
                            dir="rtl"
                            value={artTitleAr}
                            onChange={(e) => setArtTitleAr(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Publication Date *</label>
                          <input
                            type="date"
                            required
                            value={artDate}
                            onChange={(e) => setArtDate(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Category</label>
                          <select
                            value={artCategory}
                            onChange={(e) => setArtCategory(e.target.value as ArticleCategory)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm bg-white"
                          >
                            <option value="Official Notice">Official Notice</option>
                            <option value="Government Statement">Government Statement</option>
                            <option value="Press Release">Press Release</option>
                            <option value="Public Notice">Public Notice</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Reference Code</label>
                          <input
                            type="text"
                            value={artRef}
                            onChange={(e) => setArtRef(e.target.value)}
                            placeholder="NOTICE-2026-01"
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1">Short Description *</label>
                        <textarea
                          rows={2}
                          required
                          value={artDescEn}
                          onChange={(e) => setArtDescEn(e.target.value)}
                          className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1">Full Announcement Body</label>
                        <textarea
                          rows={4}
                          value={artBodyEn}
                          onChange={(e) => setArtBodyEn(e.target.value)}
                          className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-6 text-sm">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={artPublished}
                            onChange={(e) => setArtPublished(e.target.checked)}
                            className="accent-[#0D4A2E]"
                          />
                          Publish immediately
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={artFeatured}
                            onChange={(e) => setArtFeatured(e.target.checked)}
                            className="accent-[#0D4A2E]"
                          />
                          Feature on Homepage
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={artIsOnh}
                            onChange={(e) => setArtIsOnh(e.target.checked)}
                            className="accent-[#0D4A2E]"
                          />
                          Link to ONH 2027
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0D4A2E] hover:bg-[#093621] text-white text-sm font-semibold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        {editingArticleId ? 'Save Changes' : 'Create Announcement'}
                      </button>
                    </form>

                    <div className="bg-white border border-[#C9D0C8] divide-y divide-[#E5E8E4]">
                      <div className="p-4 bg-[#FAFBF9] flex items-center justify-between gap-4">
                        <span className="font-display font-bold text-sm text-[#141A16]">
                          All Announcements & Posts ({data.articles.length})
                        </span>
                        {data.articles.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmState({
                                open: true,
                                title: 'Delete All Posts',
                                message: `Permanently delete all ${data.articles.length} posts from the portal?`,
                                onConfirm: async () => {
                                  await authFetch('/api/admin/articles', {
                                    method: 'DELETE',
                                  });
                                  await loadAdminState();
                                  await refreshPortalData();
                                  showToast('success', 'All posts deleted.');
                                },
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#991B1B] hover:bg-[#7F1D1D] text-white cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete All Posts
                          </button>
                        )}
                      </div>
                      {data.articles.length === 0 ? (
                        <div className="p-6 text-sm text-[#525B54]">
                          No announcements or posts currently exist. Use the form above to publish a new official announcement.
                        </div>
                      ) : (
                        data.articles.map((art) => (
                          <div
                            key={art.id}
                            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div>
                              <p className="font-mono-tabular text-xs text-[#525B54]">
                                {art.referenceCode} · {art.date} · {art.category} ·{' '}
                                <span
                                  className={
                                    art.published
                                      ? 'text-[#0D4A2E] font-semibold'
                                      : 'text-[#991B1B] font-semibold'
                                  }
                                >
                                  {art.published ? 'Published' : 'Unpublished Draft'}
                                </span>
                                {art.featuredOnHome ? ' · Homepage Featured' : ''}
                              </p>
                              <h3 className="font-display text-base font-bold text-[#141A16] mt-0.5">
                                {art.title.en}
                              </h3>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEditArticle(art)}
                                className="px-3 py-1.5 text-xs font-medium border border-[#CFD5CE] hover:bg-[#F5F6F4] cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => void toggleArticlePublish(art)}
                                className="px-3 py-1.5 text-xs font-medium border border-[#CFD5CE] hover:bg-[#F5F6F4] cursor-pointer"
                              >
                                {art.published ? 'Unpublish' : 'Publish'}
                              </button>
                              <button
                                type="button"
                                onClick={() => void toggleArticleFeatured(art)}
                                className="px-3 py-1.5 text-xs font-medium border border-[#CFD5CE] hover:bg-[#F5F6F4] cursor-pointer"
                              >
                                {art.featuredOnHome ? 'Unfeature' : 'Feature Home'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmState({
                                    open: true,
                                    title: 'Delete Announcement',
                                    message: `Permanently delete "${art.title.en}"?`,
                                    onConfirm: async () => {
                                      await authFetch(`/api/admin/articles/${art.id}`, {
                                        method: 'DELETE',
                                      });
                                      await loadAdminState();
                                      await refreshPortalData();
                                      showToast('success', 'Announcement deleted.');
                                    },
                                  })
                                }
                                className="p-1.5 text-[#991B1B] border border-[#991B1B]/30 hover:bg-[#FEF2F2] cursor-pointer"
                                aria-label="Delete announcement"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'documents' && canManage.documents && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleSaveDocument}
                      className="bg-white border border-[#C9D0C8] p-6 space-y-4"
                    >
                      <h2 className="font-display text-lg font-bold text-[#141A16] pb-3 border-b border-[#E5E8E4]">
                        Upload Official Document or Regulation
                      </h2>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Archive Scope</label>
                          <select
                            value={docScope}
                            onChange={(e) => setDocScope(e.target.value as DocumentScope)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm bg-white"
                          >
                            <option value="legislation">Legislation & Regulations</option>
                            <option value="publication">Publications Library</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Document Category</label>
                          <select
                            value={docCategory}
                            onChange={(e) => setDocCategory(e.target.value as DocumentCategory)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm bg-white"
                          >
                            <option value="Official Regulation">Official Regulation</option>
                            <option value="Government Decision">Government Decision</option>
                            <option value="Institutional Notice">Institutional Notice</option>
                            <option value="Regulatory Publication">Regulatory Publication</option>
                            <option value="Annual Report">Annual Report</option>
                            <option value="Government Document">Government Document</option>
                            <option value="Institutional Report">Institutional Report</option>
                            <option value="Public Information">Public Information</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Legal Force Designation</label>
                          <select
                            value={docLegalForce}
                            onChange={(e) => setDocLegalForce(e.target.value as LegalForceStatus)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm bg-white"
                          >
                            <option value="placeholder_informational">Placeholder — No Legal Force</option>
                            <option value="administrative_notice">Administrative Publication</option>
                            <option value="official_designated">Official Regulation — Designated</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Title (English) *</label>
                          <input
                            type="text"
                            required
                            value={docTitleEn}
                            onChange={(e) => setDocTitleEn(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Reference Number *</label>
                          <input
                            type="text"
                            required
                            value={docRef}
                            onChange={(e) => setDocRef(e.target.value)}
                            placeholder="REG-2027-02"
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Publication Date *</label>
                          <input
                            type="date"
                            required
                            value={docDate}
                            onChange={(e) => setDocDate(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1">Summary Description *</label>
                        <textarea
                          rows={2}
                          required
                          value={docDescEn}
                          onChange={(e) => setDocDescEn(e.target.value)}
                          className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1">Document Text (used for preview & PDF generation if no file uploaded)</label>
                        <textarea
                          rows={4}
                          value={docContentEn}
                          onChange={(e) => setDocContentEn(e.target.value)}
                          className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1">Optional PDF Attachment (.pdf, max 8 MB)</label>
                        <label className="inline-flex items-center gap-2 px-4 py-2 border border-[#CFD5CE] bg-[#FAFBF9] hover:bg-[#F3F5F2] text-xs font-semibold cursor-pointer">
                          <Upload className="w-4 h-4 text-[#0D4A2E]" />
                          <span>{docFilename || 'Select PDF file to attach'}</span>
                          <input
                            type="file"
                            accept="application/pdf"
                            onChange={handlePdfUploadChange}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0D4A2E] hover:bg-[#093621] text-white text-sm font-semibold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Save Official Document
                      </button>
                    </form>

                    <div className="bg-white border border-[#C9D0C8] divide-y divide-[#E5E8E4]">
                      {data.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <p className="font-mono-tabular text-xs text-[#525B54]">
                              {doc.referenceNumber} · {doc.scope.toUpperCase()} · {doc.category} · {doc.date}
                            </p>
                            <h3 className="font-display text-base font-bold text-[#141A16] mt-0.5">
                              {doc.title.en}
                            </h3>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={`/api/documents/${encodeURIComponent(doc.id)}/pdf`}
                              download
                              className="px-3 py-1.5 text-xs font-medium border border-[#CFD5CE] hover:bg-[#F5F6F4]"
                            >
                              Download PDF
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  open: true,
                                  title: 'Delete Official Document',
                                  message: `Permanently remove "${doc.title.en}" (${doc.referenceNumber}) from the archive?`,
                                  onConfirm: async () => {
                                    await authFetch(`/api/admin/documents/${doc.id}`, {
                                      method: 'DELETE',
                                    });
                                    await loadAdminState();
                                    await refreshPortalData();
                                    showToast('success', 'Document removed.');
                                  },
                                })
                              }
                              className="p-1.5 text-[#991B1B] border border-[#991B1B]/30 hover:bg-[#FEF2F2] cursor-pointer"
                              aria-label="Delete document"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'institutions' && canManage.institutions && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleSaveInstitution}
                      className="bg-white border border-[#C9D0C8] p-6 space-y-4"
                    >
                      <h2 className="font-display text-lg font-bold text-[#141A16] pb-3 border-b border-[#E5E8E4]">
                        Add Government Institution / Department
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Name (English) *</label>
                          <input
                            type="text"
                            required
                            value={instNameEn}
                            onChange={(e) => setInstNameEn(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Name (French)</label>
                          <input
                            type="text"
                            value={instNameFr}
                            onChange={(e) => setInstNameFr(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Name (Arabic)</label>
                          <input
                            type="text"
                            dir="rtl"
                            value={instNameAr}
                            onChange={(e) => setInstNameAr(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Short Description *</label>
                          <input
                            type="text"
                            required
                            value={instShortEn}
                            onChange={(e) => setInstShortEn(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Contact Email Placeholder</label>
                          <input
                            type="email"
                            value={instEmail}
                            onChange={(e) => setInstEmail(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Full Mandate Description</label>
                        <textarea
                          rows={3}
                          value={instFullEn}
                          onChange={(e) => setInstFullEn(e.target.value)}
                          className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0D4A2E] hover:bg-[#093621] text-white text-sm font-semibold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Add Institution
                      </button>
                    </form>

                    <div className="bg-white border border-[#C9D0C8] divide-y divide-[#E5E8E4]">
                      {data.institutions.map((inst) => (
                        <div
                          key={inst.id}
                          className="p-4 flex items-center justify-between gap-4"
                        >
                          <div>
                            <h3 className="font-display text-base font-bold text-[#141A16]">
                              {inst.name.en}
                            </h3>
                            <p className="text-xs text-[#525B54] mt-0.5">
                              {inst.shortDescription.en}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmState({
                                open: true,
                                title: 'Delete Institution',
                                message: `Remove "${inst.name.en}" from the Government Institutions directory?`,
                                onConfirm: async () => {
                                  await authFetch(`/api/admin/institutions/${inst.id}`, {
                                    method: 'DELETE',
                                  });
                                  await loadAdminState();
                                  await refreshPortalData();
                                  showToast('success', 'Institution removed.');
                                },
                              })
                            }
                            className="p-1.5 text-[#991B1B] border border-[#991B1B]/30 hover:bg-[#FEF2F2] cursor-pointer"
                            aria-label="Delete institution"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'onh' && canManage.onh && (
                  <div className="space-y-6">
                    {/* Qualified Participants Manager */}
                    <form
                      onSubmit={handleAddParticipant}
                      className="bg-white border border-[#C9D0C8] p-6 space-y-4"
                    >
                      <h2 className="font-display text-lg font-bold text-[#141A16] pb-3 border-b border-[#E5E8E4]">
                        Register Qualified Participant — ONH 2027
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Participant / Nominee Name *</label>
                          <input
                            type="text"
                            required
                            value={partName}
                            onChange={(e) => setPartName(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Registration Code</label>
                          <input
                            type="text"
                            value={partCode}
                            onChange={(e) => setPartCode(e.target.value)}
                            placeholder="ONH-2027-0001"
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Award Category *</label>
                          <select
                            value={partCatId}
                            onChange={(e) => setPartCatId(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm bg-white"
                          >
                            {data.onhCategories.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.code} — {c.name.en}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Region / Sector</label>
                          <input
                            type="text"
                            value={partSector}
                            onChange={(e) => setPartSector(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Qualification Status</label>
                          <select
                            value={partStatus}
                            onChange={(e) =>
                              setPartStatus(
                                e.target.value as OnhParticipant['qualificationStatus']
                              )
                            }
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm bg-white"
                          >
                            <option value="Qualified">Qualified</option>
                            <option value="Verified">Verified</option>
                            <option value="Pending Review">Pending Review</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Qualification Date</label>
                          <input
                            type="date"
                            value={partDate}
                            onChange={(e) => setPartDate(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0D4A2E] hover:bg-[#093621] text-white text-sm font-semibold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Add Qualified Participant
                      </button>
                    </form>

                    <div className="bg-white border border-[#C9D0C8] divide-y divide-[#E5E8E4]">
                      <div className="p-4 bg-[#FAFBF9] font-display font-bold text-sm text-[#141A16]">
                        Published Qualified Participants ({data.onhParticipants.length})
                      </div>
                      {data.onhParticipants.length === 0 ? (
                        <div className="p-6 text-sm text-[#525B54]">
                          No participants recorded yet.
                        </div>
                      ) : (
                        data.onhParticipants.map((p) => (
                          <div
                            key={p.id}
                            className="p-4 flex items-center justify-between gap-4"
                          >
                            <div>
                              <p className="font-mono-tabular text-xs text-[#525B54]">
                                {p.registrationCode} · {p.qualificationStatus} · {p.qualificationDate}
                              </p>
                              <p className="font-semibold text-sm text-[#141A16]">
                                {p.participantName} ({p.regionOrSector})
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  open: true,
                                  title: 'Remove ONH Participant',
                                  message: `Delete participant record "${p.participantName}" (${p.registrationCode})?`,
                                  onConfirm: async () => {
                                    await authFetch(`/api/admin/onh/participants/${p.id}`, {
                                      method: 'DELETE',
                                    });
                                    await loadAdminState();
                                    await refreshPortalData();
                                    showToast('success', 'Participant record removed.');
                                  },
                                })
                              }
                              className="p-1.5 text-[#991B1B] border border-[#991B1B]/30 hover:bg-[#FEF2F2] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Award Categories Manager */}
                    <form
                      onSubmit={handleAddCategory}
                      className="bg-white border border-[#C9D0C8] p-6 space-y-4"
                    >
                      <h2 className="font-display text-lg font-bold text-[#141A16] pb-3 border-b border-[#E5E8E4]">
                        Manage ONH Award Categories
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Code *</label>
                          <input
                            type="text"
                            required
                            value={catCode}
                            onChange={(e) => setCatCode(e.target.value)}
                            placeholder="ONH-V"
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-semibold mb-1">Category Name (English) *</label>
                          <input
                            type="text"
                            required
                            value={catNameEn}
                            onChange={(e) => setCatNameEn(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Description</label>
                        <input
                          type="text"
                          value={catDescEn}
                          onChange={(e) => setCatDescEn(e.target.value)}
                          className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#0D4A2E] text-white text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Add Award Category
                      </button>

                      <div className="pt-4 border-t border-[#E5E8E4] divide-y divide-[#E5E8E4]">
                        {data.onhCategories.map((c) => (
                          <div key={c.id} className="py-3 flex items-center justify-between gap-4">
                            <div>
                              <span className="font-mono-tabular text-xs font-bold text-[#991B1B]">
                                {c.code}
                              </span>{' '}
                              <span className="text-sm font-semibold text-[#141A16]">
                                {c.name.en}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  open: true,
                                  title: 'Delete ONH Category',
                                  message: `Delete award category "${c.name.en}"?`,
                                  onConfirm: async () => {
                                    await authFetch(`/api/admin/onh/categories/${c.id}`, {
                                      method: 'DELETE',
                                    });
                                    await loadAdminState();
                                    await refreshPortalData();
                                    showToast('success', 'ONH category deleted.');
                                  },
                                })
                              }
                              className="p-1.5 text-[#991B1B] border border-[#991B1B]/30 hover:bg-[#FEF2F2] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </form>
                  </div>
                )}

                {activeTab === 'content' && canManage.content && draftSite && (
                  <form
                    onSubmit={handleSaveSiteContent}
                    className="bg-white border border-[#C9D0C8] p-6 space-y-6"
                  >
                    <h2 className="font-display text-lg font-bold text-[#141A16] pb-3 border-b border-[#E5E8E4]">
                      Portal Content & Leadership Profiles
                    </h2>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Homepage Hero Title (English)</label>
                        <input
                          type="text"
                          value={draftSite.heroTitle.en}
                          onChange={(e) =>
                            setDraftSite({
                              ...draftSite,
                              heroTitle: { ...draftSite.heroTitle, en: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Homepage Hero Subtitle (English)</label>
                        <input
                          type="text"
                          value={draftSite.heroSubtitle.en}
                          onChange={(e) =>
                            setDraftSite({
                              ...draftSite,
                              heroSubtitle: { ...draftSite.heroSubtitle, en: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Government Overview</label>
                        <textarea
                          rows={3}
                          value={draftSite.governmentOverview.en}
                          onChange={(e) =>
                            setDraftSite({
                              ...draftSite,
                              governmentOverview: {
                                ...draftSite.governmentOverview,
                                en: e.target.value,
                              },
                            })
                          }
                          className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Official Contact Seat Address</label>
                        <input
                          type="text"
                          value={draftSite.contactAddressPlaceholder.en}
                          onChange={(e) =>
                            setDraftSite({
                              ...draftSite,
                              contactAddressPlaceholder: {
                                ...draftSite.contactAddressPlaceholder,
                                en: e.target.value,
                              },
                            })
                          }
                          className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E5E8E4] space-y-4">
                      <h3 className="font-display text-base font-bold text-[#141A16]">
                        Editable Leadership Profiles
                      </h3>
                      {draftLeadership.map((prof, idx) => (
                        <div
                          key={prof.id}
                          className="p-4 border border-[#D9DDD8] bg-[#FAFBF9] grid grid-cols-1 md:grid-cols-2 gap-3"
                        >
                          <div>
                            <label className="block text-xs font-semibold mb-1">Role Title</label>
                            <input
                              type="text"
                              value={prof.roleTitle.en}
                              onChange={(e) => {
                                const next = [...draftLeadership];
                                next[idx] = {
                                  ...prof,
                                  roleTitle: { ...prof.roleTitle, en: e.target.value },
                                };
                                setDraftLeadership(next);
                              }}
                              className="w-full px-3 py-1.5 border border-[#CFD5CE] text-sm bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold mb-1">Official Holder Name</label>
                            <input
                              type="text"
                              value={prof.holderNamePlaceholder.en}
                              onChange={(e) => {
                                const next = [...draftLeadership];
                                next[idx] = {
                                  ...prof,
                                  holderNamePlaceholder: {
                                    ...prof.holderNamePlaceholder,
                                    en: e.target.value,
                                  },
                                };
                                setDraftLeadership(next);
                              }}
                              className="w-full px-3 py-1.5 border border-[#CFD5CE] text-sm bg-white"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-[#0D4A2E] hover:bg-[#093621] text-white text-sm font-semibold cursor-pointer"
                    >
                      Save Portal Content Changes
                    </button>
                  </form>
                )}

                {activeTab === 'inbox' && canManage.inbox && (
                  <div className="bg-white border border-[#C9D0C8] divide-y divide-[#E5E8E4]">
                    <div className="p-5 font-display text-lg font-bold text-[#141A16]">
                      Official Contact Submissions ({data.contactSubmissions.length})
                    </div>
                    {data.contactSubmissions.length === 0 ? (
                      <div className="p-8 text-sm text-[#525B54]">
                        No public or institutional enquiries submitted yet.
                      </div>
                    ) : (
                      data.contactSubmissions.map((sub) => (
                        <div key={sub.id} className="p-5 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="font-mono-tabular text-xs text-[#525B54]">
                              {sub.referenceId} · {sub.desk.toUpperCase()} · {sub.status}
                            </p>
                            <div className="flex items-center gap-2">
                              <select
                                value={sub.status}
                                onChange={async (e) => {
                                  await authFetch(`/api/admin/submissions/${sub.id}`, {
                                    method: 'PUT',
                                    body: JSON.stringify({ status: e.target.value }),
                                  });
                                  await loadAdminState();
                                  showToast('success', 'Enquiry status updated.');
                                }}
                                className="px-2 py-1 border border-[#CFD5CE] text-xs bg-white"
                              >
                                <option value="New">New</option>
                                <option value="Reviewed">Reviewed</option>
                                <option value="Archived">Archived</option>
                              </select>
                            </div>
                          </div>
                          <h3 className="font-display text-base font-bold text-[#141A16]">
                            {sub.subject}
                          </h3>
                          <p className="text-xs text-[#0D4A2E] font-medium">
                            From: {sub.fullName} ({sub.email})
                            {sub.organization ? ` · ${sub.organization}` : ''}
                          </p>
                          <p className="text-sm text-[#3D463F] bg-[#FAFBF9] border border-[#E5E8E4] p-3">
                            {sub.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === 'security' && canManage.security && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleCreateAdminUser}
                      className="bg-white border border-[#C9D0C8] p-6 space-y-4"
                    >
                      <h2 className="font-display text-lg font-bold text-[#141A16] pb-3 border-b border-[#E5E8E4]">
                        Create Role-Based Administrator Account
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Username / Email *</label>
                          <input
                            type="text"
                            required
                            value={newAdminUsername}
                            onChange={(e) => setNewAdminUsername(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Display Name *</label>
                          <input
                            type="text"
                            required
                            value={newAdminDisplay}
                            onChange={(e) => setNewAdminDisplay(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Assigned Role</label>
                          <select
                            value={newAdminRole}
                            onChange={(e) => setNewAdminRole(e.target.value as AdminRole)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm bg-white"
                          >
                            <option value="super_admin">Super Administrator (Full Access)</option>
                            <option value="communications">Communications Officer (News, Docs, Inbox)</option>
                            <option value="honors_registrar">Honors Registrar (ONH 2027)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Password (min 8 chars) *</label>
                          <input
                            type="password"
                            required
                            minLength={8}
                            value={newAdminPassword}
                            onChange={(e) => setNewAdminPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-[#CFD5CE] text-sm"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-[#0D4A2E] text-white text-sm font-semibold cursor-pointer"
                      >
                        Create Administrator Account
                      </button>
                    </form>

                    <div className="bg-white border border-[#C9D0C8] divide-y divide-[#E5E8E4]">
                      <div className="p-4 bg-[#FAFBF9] font-display font-bold text-sm">
                        Registered Portal Administrators
                      </div>
                      {data.adminUsers.map((u) => (
                        <div key={u.id} className="p-4 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-semibold text-[#141A16]">
                              {u.displayName} ({u.username})
                            </p>
                            <p className="font-mono-tabular text-xs text-[#0D4A2E]">
                              Role: {u.role}
                            </p>
                          </div>
                          {u.id !== adminUser.id && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  open: true,
                                  title: 'Remove Administrator',
                                  message: `Revoke portal access for "${u.username}"?`,
                                  onConfirm: async () => {
                                    await authFetch(`/api/admin/users/${u.id}`, {
                                      method: 'DELETE',
                                    });
                                    await loadAdminState();
                                    showToast('success', 'Administrator account removed.');
                                  },
                                })
                              }
                              className="p-1.5 text-[#991B1B] border border-[#991B1B]/30 hover:bg-[#FEF2F2] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )
          )}
        </main>
      </div>

      {confirmState && (
        <AdminConfirmModal
          open={confirmState.open}
          title={confirmState.title}
          message={confirmState.message}
          onCancel={() => setConfirmState(null)}
          onConfirm={async () => {
            const fn = confirmState.onConfirm;
            setConfirmState(null);
            await fn();
          }}
        />
      )}
    </div>
  );
};
