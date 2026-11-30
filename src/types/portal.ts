export type Language = 'en' | 'fr' | 'ar';

export interface LocalizedText {
  en: string;
  fr: string;
  ar: string;
}

export type ArticleCategory =
  | 'Official Notice'
  | 'Government Statement'
  | 'Press Release'
  | 'Public Notice';

export interface NewsArticle {
  id: string;
  title: LocalizedText;
  date: string; // YYYY-MM-DD
  category: ArticleCategory;
  description: LocalizedText;
  body: LocalizedText;
  issuingOffice: LocalizedText;
  referenceCode: string;
  published: boolean;
  featuredOnHome: boolean;
  isOnhRelated: boolean;
  updatedAt: string;
}

export type DocumentScope = 'legislation' | 'publication';

export type DocumentCategory =
  | 'Official Regulation'
  | 'Government Decision'
  | 'Institutional Notice'
  | 'Regulatory Publication'
  | 'Official Notice'
  | 'Annual Report'
  | 'Government Document'
  | 'Institutional Report'
  | 'Public Information';

export type LegalForceStatus =
  | 'official_designated'
  | 'placeholder_informational'
  | 'administrative_notice';

export interface PortalDocument {
  id: string;
  scope: DocumentScope;
  title: LocalizedText;
  referenceNumber: string;
  date: string; // YYYY-MM-DD
  category: DocumentCategory;
  issuingDepartment: LocalizedText;
  description: LocalizedText;
  content: LocalizedText;
  legalForce: LegalForceStatus;
  attachmentFilename?: string;
  uploadedStoredName?: string;
  fileSizeLabel?: string;
  published: boolean;
}

export interface Institution {
  id: string;
  slug: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  responsibilities: {
    en: string[];
    fr: string[];
    ar: string[];
  };
  contactEmailPlaceholder: string;
  officeLocationPlaceholder: LocalizedText;
  iconKey: 'landmark' | 'award' | 'users' | 'megaphone' | 'building';
  order: number;
}

export interface LeadershipProfile {
  id: string;
  roleTitle: LocalizedText;
  holderNamePlaceholder: LocalizedText;
  department: LocalizedText;
  mandateSummary: LocalizedText;
  isPlaceholder: boolean;
}

export interface OnhCategory {
  id: string;
  code: string;
  name: LocalizedText;
  description: LocalizedText;
  criteria: LocalizedText;
}

export interface OnhParticipant {
  id: string;
  registrationCode: string;
  participantName: string;
  categoryId: string;
  regionOrSector: string;
  qualificationStatus: 'Qualified' | 'Verified' | 'Pending Review';
  qualificationDate: string;
  notes: string;
}

export interface ContactEnquiryDesk {
  id: string;
  key: 'general' | 'institutional' | 'press' | 'onh';
  title: LocalizedText;
  description: LocalizedText;
  emailPlaceholder: string;
  phonePlaceholder: string;
  hoursPlaceholder: LocalizedText;
}

export interface ContactSubmission {
  id: string;
  desk: 'general' | 'institutional' | 'press' | 'onh';
  fullName: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
  submittedAt: string;
  referenceId: string;
  status: 'New' | 'Reviewed' | 'Archived';
}

export interface SiteContent {
  heroTitle: LocalizedText;
  heroSubtitle: LocalizedText;
  governmentOverview: LocalizedText;
  governmentResponsibilities: {
    en: string[];
    fr: string[];
    ar: string[];
  };
  institutionalOrganisation: LocalizedText;
  communicationsOfficeOverview: LocalizedText;
  onhIntroduction: LocalizedText;
  onhObjectives: LocalizedText;
  onhEligibilitySummary: LocalizedText;
  onhQualificationCriteria: {
    en: string[];
    fr: string[];
    ar: string[];
  };
  onhArchiveNote: LocalizedText;
  contactAddressPlaceholder: LocalizedText;
  privacyPolicy: LocalizedText;
  accessibilityStatement: LocalizedText;
}

export interface PublicPortalData {
  siteContent: SiteContent;
  institutions: Institution[];
  leadership: LeadershipProfile[];
  articles: NewsArticle[];
  documents: PortalDocument[];
  onhCategories: OnhCategory[];
  onhParticipants: OnhParticipant[];
  contactDesks: ContactEnquiryDesk[];
}

export type AdminRole = 'super_admin' | 'communications' | 'honors_registrar';

export interface AdminUserPublic {
  id: string;
  username: string;
  displayName: string;
  role: AdminRole;
  createdAt: string;
  active: boolean;
}

export interface AuthStatusResponse {
  authConfigured: boolean;
  needsBootstrap: boolean;
  envPassphraseActive: boolean;
  supabaseConfigured: boolean;
  supabaseTableReady?: boolean;
  storageMode: string;
}
