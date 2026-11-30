import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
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
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'portal-store.json');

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
    siteContent: {
      heroTitle: {
        en: 'Welcome to the Ostotch Government',
        fr: 'Bienvenue sur le Portail du Gouvernement d’Ostotch',
        ar: 'مرحبًا بكم في البوابة الرسمية لحكومة أوستوتش',
      },
      heroSubtitle: {
        en: 'Official information, government announcements and institutional publications.',
        fr: 'Informations officielles, communiqués gouvernementaux et publications institutionnelles.',
        ar: 'المعلومات الرسمية والبلاغات الحكومية والمنشورات المؤسساتية.',
      },
      governmentOverview: {
        en: 'The Ostotch Government exercises executive and administrative authority through its central ministries and public departments. This portal provides citizens, institutions, and international partners with direct access to official decrees, regulatory texts, public notices, and national programmes.',
        fr: 'Le Gouvernement d’Ostotch exerce l’autorité exécutive et administrative à travers ses ministères centraux et directions publiques. Ce portail offre aux citoyens, aux institutions et aux partenaires un accès direct aux textes réglementaires, avis officiels et programmes nationaux.',
        ar: 'تمارس حكومة أوستوتش مهامها التنفيذية والإدارية عبر وزاراتها ومؤسساتها العمومية. وتوفر هذه البوابة الرسمية للمواطنين والمؤسسات والشركاء وصولاً مباشراً إلى البلاغات الرسمية والنصوص التنظيمية والمنشورات والبرامج الوطنية.',
      },
      governmentResponsibilities: {
        en: [
          'Formulating and implementing national public administration policy across all government departments.',
          'Publishing official government notices, regulatory frameworks, and institutional reports in transparent public archives.',
          'Coordinating the Ostotch National Honors (ONH) programme and preserving national civic recognition standards.',
          'Ensuring institutional communication, multilingual public access, and official record preservation.',
        ],
        fr: [
          'Élaborer et mettre en œuvre la politique nationale d’administration publique au sein des départements gouvernementaux.',
          'Publier les avis officiels, les cadres réglementaires et les rapports institutionnels dans des archives publiques transparentes.',
          'Coordonner le programme des Distinctions Nationales d’Ostotch (ONH) et préserver les normes de reconnaissance civique.',
          'Assurer la communication institutionnelle, l’accès multilingue et la conservation des actes officiels.',
        ],
        ar: [
          'إعداد وتنفيذ السياسات الوطنية للإدارة العمومية عبر مختلف القطاعات الحكومية.',
          'نشر البلاغات الرسمية والإطارات التنظيمية والتقارير المؤسساتية في أرشيف عمومي شفاف.',
          'تنسيق برنامج الأوسمة الوطنية لأوستوتش (ONH) وضمان معايير الاستحقاق والاعتراف الوطني.',
          'تأمين التواصل المؤسساتي والولوج متعدد اللغات وحفظ السجلات الرسمية.',
        ],
      },
      institutionalOrganisation: {
        en: 'The administrative architecture of the Ostotch Government comprises the Office of the Government and specialized functional departments responsible for national honors, public affairs, official communications, and institutional administration. Departmental mandates and leadership appointments are updated exclusively by authorized portal administrators.',
        fr: 'L’architecture administrative du Gouvernement d’Ostotch comprend le Secrétariat du Gouvernement ainsi que des départements spécialisés chargés des distinctions nationales, des affaires publiques, de la communication officielle et de l’administration institutionnelle.',
        ar: 'تتكوّن الهيكلة الإدارية لحكومة أوستوتش من ديوان الحكومة والإدارات المتخصصة المكلفة بالأوسمة الوطنية والشؤون العمومية والتواصل الرسمي والإدارة المؤسساتية، ويتم تحيين التعيينات والمهام حصرياً عبر الإدارة المخولة.',
      },
      communicationsOfficeOverview: {
        en: 'The Department of Communications serves as the sole official press and public notice clearinghouse of the Ostotch Government. Accredited press enquiries, official clarifications, and bulletin subscriptions are coordinated through the official communications desk.',
        fr: 'Le Département de la Communication constitue l’organe officiel unique de diffusion des communiqués de presse et avis publics du Gouvernement d’Ostotch.',
        ar: 'يُعد قطاع التواصل الجهة الرسمية المخولة لإصدار البلاغات الصحفية والإعلانات العمومية الصادرة عن حكومة أوستوتش وتنسيق طلبات الإعلام.',
      },
      onhIntroduction: {
        en: 'The Ostotch National Honors (ONH) is the premier national recognition programme administered directly by the Ostotch Government. Established to recognize distinguished merit, civic contribution, and institutional excellence, the inaugural 2027 edition operates under formal qualification regulations and transparent public records.',
        fr: 'Les Distinctions Nationales d’Ostotch (ONH) constituent le programme national de reconnaissance administré directement par le Gouvernement d’Ostotch. L’édition inaugurale 2027 est régie par un règlement officiel d’éligibilité et de qualification.',
        ar: 'تُعد الأوسمة الوطنية لأوستوتش (ONH) البرنامج الوطني الأرفع للاعتراف بالتميز والمساهمة المدنية والمؤسساتية، وتُشرف عليه حكومة أوستوتش مباشرة وفق أنظمة تأهيل رسمية لنسخة 2027 الافتتاحية.',
      },
      onhObjectives: {
        en: 'To establish an impartial, merit-based national honors framework; uphold rigorous documentation and verification of qualified nominees; and publish verified institutional records for public accountability.',
        fr: 'Instaurer un cadre national impartial fondé sur le mérite, garantir la vérification documentaire rigoureuse des candidats qualifiés et publier des registres officiels vérifiables.',
        ar: 'إرساء إطار وطني محايد قائم على الاستحقاق، وضمان التحقق الوثائقي الدقيق من المترشحين المؤهلين، ونشر السجلات الرسمية بشفافية.',
      },
      onhEligibilitySummary: {
        en: 'Eligibility and qualification for the Ostotch National Honors 2027 are governed strictly by Document REG-ONH-2027-01 (ONH 2027 Eligibility and Qualification Regulations). Only candidates verified by the Department of National Honors and formally recorded in the official registry are recognized as qualified participants.',
        fr: 'L’éligibilité et la qualification pour l’édition ONH 2027 sont régies par le règlement officiel REG-ONH-2027-01. Seuls les candidats validés et inscrits au registre officiel sont reconnus comme participants qualifiés.',
        ar: 'تخضع الأهلية والتأهيل للأوسمة الوطنية لأوستوتش 2027 حصرياً للنظام الرسمي رقم REG-ONH-2027-01، ولا يُعتمد إلا المشاركون المثبتون في السجل الرسمي.',
      },
      onhQualificationCriteria: {
        en: [
          'Demonstrated civic, scientific, cultural, public service, or institutional distinction aligned with national public interest.',
          'Complete dossier submission and independent documentary verification by the Department of National Honors.',
          'Compliance with all eligibility thresholds and ethical standing provisions under Regulation REG-ONH-2027-01.',
          'Formal ratification and publication in the Official Qualification Registry maintained by the Ostotch Government.',
        ],
        fr: [
          'Contribution avérée d’intérêt général dans les domaines civique, scientifique, culturel, public ou institutionnel.',
          'Dépôt d’un dossier complet et vérification documentaire par le Département des Distinctions Nationales.',
          'Conformité aux critères d’éligibilité et d’intégrité prévus par le règlement REG-ONH-2027-01.',
          'Ratification formelle et inscription au Registre Officiel de Qualification du Gouvernement d’Ostotch.',
        ],
        ar: [
          'إسهام متميز ومثبت في المجالات المدنية أو العلمية أو الثقافية أو الخدمة العمومية بما يخدم المصلحة الوطنية.',
          'تقديم ملف متكامل وإخضاعه للتحقق الوثائقي من قبل إدارة الأوسمة الوطنية.',
          'استيفاء كافة شروط الأهلية والنزاهة المنصوص عليها في النظام التنظيمي REG-ONH-2027-01.',
          'المصادقة الرسمية والنشر في سجل المؤهلين المعتمد لدى حكومة أوستوتش.',
        ],
      },
      onhArchiveNote: {
        en: 'The 2027 edition marks the inaugural cycle of the Ostotch National Honors. Historical laureate records and annual archival compendiums will be preserved in this section following the conclusion of the 2027 ceremonial cycle.',
        fr: 'L’édition 2027 marque le cycle inaugural des Distinctions Nationales d’Ostotch. Les archives historiques des éditions successives seront conservées dans cette rubrique à l’issue du cycle 2027.',
        ar: 'تمثل دورة 2027 النسخة الافتتاحية للأوسمة الوطنية لأوستوتش، وسيتم حفظ السجلات التاريخية والدورات السنوية في هذا الأرشيف عقب اختتام دورة 2027.',
      },
      contactAddressPlaceholder: {
        en: '[Official Government Seat Address — Placeholder Pending Administrator Configuration]',
        fr: '[Adresse officielle du Siège du Gouvernement — Espace réservé à configurer par l’administrateur]',
        ar: '[العنوان الرسمي لمقر الحكومة — نص مؤقت ريثما يتم تحديده من قبل المسؤول]',
      },
      privacyPolicy: {
        en: 'The Official Portal of the Ostotch Government processes enquiry form submissions solely to route public, institutional, press, and ONH correspondence to the relevant government desk. Public portal access does not track personal profiles or expose administrative records.',
        fr: 'Le Portail Officiel du Gouvernement d’Ostotch traite les demandes soumises via le formulaire de contact uniquement pour orienter la correspondance vers le service compétent.',
        ar: 'تعالج البوابة الرسمية لحكومة أوستوتش مراسلات نموذج الاتصال حصرياً لتوجيه الطلبات العمومية والمؤسساتية والصحفية وطلبات برنامج ONH إلى المصالح المختصة.',
      },
      accessibilityStatement: {
        en: 'The Ostotch Government is committed to digital accessibility across English, French, and Arabic (RTL). Built-in accessibility controls provide adjustable typography scale, high-contrast viewing, reduced-motion compliance, and full keyboard navigation.',
        fr: 'Le Gouvernement d’Ostotch s’engage pour l’accessibilité numérique en français, anglais et arabe (RTL), incluant le réglage de la taille du texte, le contraste élevé et la navigation au clavier.',
        ar: 'تلتزم حكومة أوستوتش بتيسير الولوج الرقمي باللغات العربية (مع دعم الاتجاه من اليمين إلى اليسار) والفرنسية والإنجليزية، مع خيارات تكبير الخط والتباين العالي وتقليل الحركة.',
      },
    },
    institutions: [
      {
        id: 'inst-office-gov',
        slug: 'office-of-the-government',
        name: {
          en: 'Office of the Government',
          fr: 'Secrétariat Général du Gouvernement',
          ar: 'ديوان رئاسة الحكومة',
        },
        shortDescription: {
          en: 'Central executive coordination, interdepartmental governance, and official state record keeping.',
          fr: 'Coordination exécutive centrale, gouvernance interministérielle et conservation des actes officiels.',
          ar: 'التنسيق التنفيذي المركزي والحكامة المشتركة وحفظ السجلات والوثائق الرسمية للدولة.',
        },
        fullDescription: {
          en: 'The Office of the Government coordinates executive policy execution across all public departments, oversees regulatory publication standards, and maintains the central institutional archive of the Ostotch Government.',
          fr: 'Le Secrétariat Général du Gouvernement coordonne l’exécution des politiques publiques entre les départements et veille à la publication des textes officiels.',
          ar: 'يتولى ديوان رئاسة الحكومة تنسيق السياسات العمومية بين مختلف الإدارات والإشراف على معايير النشر التنظيمي وحفظ الأرشيف المؤسساتي المركزي.',
        },
        responsibilities: {
          en: [
            'Interdepartmental executive coordination and agenda management',
            'Publication and verification of official government decrees and notices',
            'Custody of the Official Institutional Registry',
          ],
          fr: [
            'Coordination exécutive interdépartementale et suivi de l’agenda gouvernemental',
            'Publication et certification des avis et règlements officiels',
            'Conservation du Registre Institutionnel Officiel',
          ],
          ar: [
            'التنسيق التنفيذي بين الإدارات وتتبع جدول الأعمال الحكومي',
            'نشر وتوثيق المراسيم والبلاغات الحكومية الرسمية',
            'حفظ السجل المؤسساتي الرسمي',
          ],
        },
        contactEmailPlaceholder: 'office.government@ostotch.gov.example',
        officeLocationPlaceholder: {
          en: '[Central Pavilion — Placeholder Location]',
          fr: '[Pavillon Central — Emplacement réservé]',
          ar: '[الجناح المركزي — موقع مؤقت]',
        },
        iconKey: 'landmark',
        order: 1,
      },
      {
        id: 'inst-national-honors',
        slug: 'department-of-national-honors',
        name: {
          en: 'Department of National Honors',
          fr: 'Département des Distinctions Nationales',
          ar: 'إدارة الأوسمة الوطنية',
        },
        shortDescription: {
          en: 'Administration of the Ostotch National Honors (ONH) 2027, eligibility review, and laureate registry.',
          fr: 'Administration des Distinctions Nationales d’Ostotch (ONH) 2027, examen d’éligibilité et registre officiel.',
          ar: 'الإشراف على الأوسمة الوطنية لأوستوتش (ONH) 2027 ومراجعة الأهلية وإدارة سجل المؤهلين.',
        },
        fullDescription: {
          en: 'The Department of National Honors administers the Ostotch National Honors (ONH) 2027 cycle, establishes qualification standards under Regulation REG-ONH-2027-01, and publishes the verified roll of qualified participants.',
          fr: 'Le Département des Distinctions Nationales administre le cycle ONH 2027, applique les normes du règlement REG-ONH-2027-01 et publie la liste officielle des participants qualifiés.',
          ar: 'تتولى إدارة الأوسمة الوطنية تدبير دورة الأوسمة الوطنية 2027 وتطبيق ضوابط النظام REG-ONH-2027-01 ونشر القائمة الرسمية للمشاركين المؤهلين.',
        },
        responsibilities: {
          en: [
            'Managing ONH 2027 nominations, verification, and qualification records',
            'Drafting and updating ONH eligibility regulations and award categories',
            'Maintaining the historical archive of national honors editions',
          ],
          fr: [
            'Gestion des candidatures, vérifications et qualifications ONH 2027',
            'Élaboration des règlements d’éligibilité et des catégories de distinction',
            'Conservation des archives historiques des éditions nationales',
          ],
          ar: [
            'تدبير ملفات الترشيح والتحقق والتأهيل لدورة ONH 2027',
            'إعداد وتحيين أنظمة الأهلية وفئات الأوسمة الوطنية',
            'حفظ الأرشيف التاريخي لدورات الأوسمة الوطنية',
          ],
        },
        contactEmailPlaceholder: 'honors.onh@ostotch.gov.example',
        officeLocationPlaceholder: {
          en: '[Chancery of Honors — Placeholder Location]',
          fr: '[Chancellerie des Distinctions — Emplacement réservé]',
          ar: '[ديوان الأوسمة — موقع مؤقت]',
        },
        iconKey: 'award',
        order: 2,
      },
      {
        id: 'inst-public-affairs',
        slug: 'department-of-public-affairs',
        name: {
          en: 'Department of Public Affairs',
          fr: 'Département des Affaires Publiques',
          ar: 'إدارة الشؤون العمومية',
        },
        shortDescription: {
          en: 'Citizen relations, civic service standards, public consultations, and institutional accessibility.',
          fr: 'Relations avec les citoyens, qualité des services publics, consultations et accessibilité.',
          ar: 'العلاقات مع المواطنين ومعايير الخدمة العمومية والاستشارات العامة وتيسير الولوج.',
        },
        fullDescription: {
          en: 'The Department of Public Affairs oversees civic engagement channels, public enquiry routing, and administrative service transparency across the Ostotch Government.',
          fr: 'Le Département des Affaires Publiques supervise les canaux d’engagement civique, le traitement des requêtes publiques et la transparence des services.',
          ar: 'تشرف إدارة الشؤون العمومية على قنوات التفاعل المدني ومعالجة استفسارات المواطنين وتعزيز شفافية الخدمات الإدارية.',
        },
        responsibilities: {
          en: [
            'Coordinating public enquiries and citizen guidance services',
            'Monitoring administrative accessibility and multilingual compliance',
            'Supporting civic programmes and public information initiatives',
          ],
          fr: [
            'Coordination des demandes citoyennes et des services d’orientation',
            'Suivi de l’accessibilité administrative et de la conformité multilingue',
            'Appui aux programmes civiques et d’information publique',
          ],
          ar: [
            'تنسيق طلبات المواطنين وخدمات التوجيه العمومي',
            'تتبع معايير الولوج الإداري والالتزام بالتعدد اللغوي',
            'دعم البرامج المدنية ومبادرات الإعلام العمومي',
          ],
        },
        contactEmailPlaceholder: 'public.affairs@ostotch.gov.example',
        officeLocationPlaceholder: {
          en: '[Civic Wing — Placeholder Location]',
          fr: '[Aile Civique — Emplacement réservé]',
          ar: '[الجناح المدني — موقع مؤقت]',
        },
        iconKey: 'users',
        order: 3,
      },
      {
        id: 'inst-communications',
        slug: 'department-of-communications',
        name: {
          en: 'Department of Communications',
          fr: 'Département de la Communication',
          ar: 'إدارة التواصل الرسمي',
        },
        shortDescription: {
          en: 'Official government announcements, press briefings, media accreditation, and portal editorial governance.',
          fr: 'Communiqués officiels, relations presse, accréditation média et gouvernance éditoriale du portail.',
          ar: 'البلاغات الحكومية الرسمية والندوات الصحفية واعتماد الإعلام وتحرير البوابة الرسمية.',
        },
        fullDescription: {
          en: 'The Department of Communications manages official public statements, press releases, and institutional bulletins published through the Official Portal of the Ostotch Government.',
          fr: 'Le Département de la Communication assure la rédaction et la diffusion des déclarations officielles, communiqués de presse et bulletins institutionnels.',
          ar: 'تتولى إدارة التواصل الرسمي صياغة ونشر التصريحات الحكومية والبلاغات الصحفية والنشرات المؤسساتية عبر البوابة الرسمية.',
        },
        responsibilities: {
          en: [
            'Issuing verified government press releases and official announcements',
            'Managing press and media accreditation enquiries',
            'Maintaining editorial standards across English, French, and Arabic editions',
          ],
          fr: [
            'Diffusion des communiqués officiels et déclarations gouvernementales',
            'Gestion des demandes de presse et d’accréditation médiatique',
            'Maintien de la cohérence éditoriale en français, anglais et arabe',
          ],
          ar: [
            'إصدار البلاغات الصحفية والإعلانات الحكومية المعتمدة',
            'معالجة طلبات الصحافة والإعلام الرسمي',
            'ضمان الجودة التحريرية باللغات العربية والفرنسية والإنجليزية',
          ],
        },
        contactEmailPlaceholder: 'press@ostotch.gov.example',
        officeLocationPlaceholder: {
          en: '[Press Directorate — Placeholder Location]',
          fr: '[Direction de la Presse — Emplacement réservé]',
          ar: '[مديرية الصحافة — موقع مؤقت]',
        },
        iconKey: 'megaphone',
        order: 4,
      },
      {
        id: 'inst-admin',
        slug: 'department-of-institutional-administration',
        name: {
          en: 'Department of Institutional Administration',
          fr: 'Département de l’Administration Institutionnelle',
          ar: 'إدارة الشؤون الإدارية والمؤسساتية',
        },
        shortDescription: {
          en: 'Internal governance, regulatory archiving, document certification, and operational compliance.',
          fr: 'Gouvernance interne, archivage réglementaire, certification documentaire et conformité.',
          ar: 'الحكامة الداخلية وأرشفة النصوص التنظيمية وتوثيق المستندات والامتثال الإداري.',
        },
        fullDescription: {
          en: 'The Department of Institutional Administration supports the legal archiving, document lifecycle management, and operational integrity of all Ostotch Government bodies.',
          fr: 'Le Département de l’Administration Institutionnelle assure l’archivage juridique, la gestion documentaire et l’intégrité opérationnelle des organes publics.',
          ar: 'تدعم إدارة الشؤون الإدارية والمؤسساتية الأرشفة التنظيمية وتدبير الوثائق الرسمية وضمان السلامة التشغيلية لمؤسسات الحكومة.',
        },
        responsibilities: {
          en: [
            'Preserving legislative archives and official publication repositories',
            'Standardizing administrative procedures across government offices',
            'Ensuring record continuity and institutional compliance audits',
          ],
          fr: [
            'Conservation des archives réglementaires et des publications officielles',
            'Normalisation des procédures administratives interservices',
            'Suivi de la continuité documentaire et de la conformité institutionnelle',
          ],
          ar: [
            'حفظ الأرشيف التنظيمي ومستودع المنشورات الرسمية',
            'توحيد المساطر الإدارية بين مختلف المصالح الحكومية',
            'تتبع استمرارية السجلات وتدقيق الامتثال المؤسساتي',
          ],
        },
        contactEmailPlaceholder: 'administration@ostotch.gov.example',
        officeLocationPlaceholder: {
          en: '[Administrative Annex — Placeholder Location]',
          fr: '[Annexe Administrative — Emplacement réservé]',
          ar: '[الملحق الإداري — موقع مؤقت]',
        },
        iconKey: 'building',
        order: 5,
      },
    ],
    leadership: [
      {
        id: 'lead-1',
        roleTitle: {
          en: 'Head of Government',
          fr: 'Chef du Gouvernement',
          ar: 'رئيس الحكومة',
        },
        holderNamePlaceholder: {
          en: '[Official Appointment — Placeholder Profile]',
          fr: '[Nomination officielle — Profil réservé]',
          ar: '[تعيين رسمي — ملف مؤقت بانتظار التحديث]',
        },
        department: {
          en: 'Office of the Government',
          fr: 'Secrétariat Général du Gouvernement',
          ar: 'ديوان رئاسة الحكومة',
        },
        mandateSummary: {
          en: 'Exercises overall executive coordination and chairs interdepartmental councils. Profile details are maintained by the portal administrator.',
          fr: 'Assure la coordination exécutive générale et préside les conseils interministériels. Profil géré par l’administrateur.',
          ar: 'يتولى التنسيق التنفيذي العام ورئاسة المجالس الوزارية المشتركة. يتم تحيين البيانات من قبل مسؤول البوابة.',
        },
        isPlaceholder: true,
      },
      {
        id: 'lead-2',
        roleTitle: {
          en: 'Secretary-General of the Government',
          fr: 'Secrétaire Général du Gouvernement',
          ar: 'الأمين العام للحكومة',
        },
        holderNamePlaceholder: {
          en: '[Official Appointment — Placeholder Profile]',
          fr: '[Nomination officielle — Profil réservé]',
          ar: '[تعيين رسمي — ملف مؤقت بانتظار التحديث]',
        },
        department: {
          en: 'Department of Institutional Administration',
          fr: 'Département de l’Administration Institutionnelle',
          ar: 'إدارة الشؤون الإدارية والمؤسساتية',
        },
        mandateSummary: {
          en: 'Oversees official regulatory publication, archival certification, and administrative compliance across government departments.',
          fr: 'Supervise la publication réglementaire, la certification des archives et la conformité administrative.',
          ar: 'يشرف على النشر التنظيمي وتوثيق الأرشيف والامتثال الإداري عبر مختلف المصالح الحكومية.',
        },
        isPlaceholder: true,
      },
      {
        id: 'lead-3',
        roleTitle: {
          en: 'Commissioner for National Honors (ONH)',
          fr: 'Commissaire aux Distinctions Nationales (ONH)',
          ar: 'مندوب الأوسمة الوطنية (ONH)',
        },
        holderNamePlaceholder: {
          en: '[Official Appointment — Placeholder Profile]',
          fr: '[Nomination officielle — Profil réservé]',
          ar: '[تعيين رسمي — ملف مؤقت بانتظار التحديث]',
        },
        department: {
          en: 'Department of National Honors',
          fr: 'Département des Distinctions Nationales',
          ar: 'إدارة الأوسمة الوطنية',
        },
        mandateSummary: {
          en: 'Directs the Ostotch National Honors 2027 qualification review process and certifies the Official Qualification Registry.',
          fr: 'Dirige la procédure d’examen des qualifications ONH 2027 et certifie le Registre Officiel.',
          ar: 'يدير مسطرة التحقق والتأهيل للأوسمة الوطنية 2027 ويصادق على سجل المؤهلين الرسمي.',
        },
        isPlaceholder: true,
      },
    ],
    articles: [],
    documents: [
      {
        id: 'doc-onh-regulations-2027',
        scope: 'legislation',
        title: {
          en: 'ONH 2027 Eligibility and Qualification Regulations',
          fr: 'Règlement d’Éligibilité et de Qualification ONH 2027',
          ar: 'النظام التنظيمي للأهلية والتأهيل — الأوسمة الوطنية ONH 2027',
        },
        referenceNumber: 'REG-ONH-2027-01',
        date: '2026-11-30',
        category: 'Official Regulation',
        issuingDepartment: {
          en: 'Department of National Honors',
          fr: 'Département des Distinctions Nationales',
          ar: 'إدارة الأوسمة الوطنية',
        },
        description: {
          en: 'Foundational eligibility thresholds, documentation verification protocols, and qualification registry standards governing the Ostotch National Honors 2027.',
          fr: 'Dispositions fondamentales d’éligibilité, protocoles de vérification documentaire et règles du registre de qualification pour l’édition ONH 2027.',
          ar: 'الضوابط الأساسية للأهلية ومساطر التحقق الوثائقي ومعايير التسجيل في السجل الرسمي للأوسمة الوطنية 2027.',
        },
        content: {
          en: `ARTICLE 1 — PURPOSE AND SCOPE
These regulations govern eligibility, dossier verification, and official qualification listing for the inaugural Ostotch National Honors (ONH) 2027, administered by the Ostotch Government through the Department of National Honors.

ARTICLE 2 — ELIGIBILITY PRINCIPLES
Consideration for qualification is strictly merit-based and open to individuals or institutions meeting documented excellence criteria across designated award categories. No nominee may be listed without completed administrative verification.

ARTICLE 3 — QUALIFICATION VERIFICATION
The Department of National Honors conducts documentary verification of submitted credentials prior to assigning a unique registration code in the Official Qualification Registry.

ARTICLE 4 — PUBLICATION OF QUALIFIED PARTICIPANTS
Only participants formally entered and ratified in the portal registry by authorized honors registrars carry official ONH 2027 qualification status.

ARTICLE 5 — ARCHIVAL AND AMENDMENTS
Amendments to these regulations or award categories take effect only upon formal administrative designation and publication in the Official Legislation Archive.`,
          fr: `ARTICLE 1 — OBJET ET CHAMP D’APPLICATION
Le présent règlement régit l’éligibilité, la vérification des dossiers et l’inscription au registre officiel de qualification des Distinctions Nationales d’Ostotch (ONH) 2027.

ARTICLE 2 — PRINCIPES D’ÉLIGIBILITÉ
La qualification repose exclusivement sur le mérite documenté dans les catégories officielles. Aucune inscription ne peut intervenir sans validation administrative préalable.

ARTICLE 3 — VÉRIFICATION ET ENREGISTREMENT
Le Département des Distinctions Nationales procède au contrôle documentaire avant l’attribution d’un code d’enregistrement officiel.`,
          ar: `المادة 1 — الغرض ونطاق التطبيق
يحدد هذا النظام شروط الأهلية ومساطر التحقق من الملفات ومعايير التسجيل في السجل الرسمي للأوسمة الوطنية لأوستوتش (ONH) 2027.

المادة 2 — مبادئ الاستحقاق
يعتمد التأهيل حصرياً على معايير الاستحقاق الموثقة ضمن الفئات المعتمدة، ولا يُدرج أي اسم إلا بعد استكمال التحقق الإداري.

المادة 3 — المصادقة والنشر
لا تكتسب صفة المشارك المؤهل أي حجية رسمية إلا بعد المصادقة عليها ونشرها في السجل الرسمي من قبل الجهة المخولة.`,
        },
        legalForce: 'official_designated',
        attachmentFilename: 'REG-ONH-2027-01_Eligibility_Regulations.pdf',
        fileSizeLabel: 'Official PDF',
        published: true,
      },
      {
        id: 'doc-portal-governance-notice',
        scope: 'legislation',
        title: {
          en: 'Institutional Portal Publication Guidelines (Placeholder Notice)',
          fr: 'Lignes Directrices de Publication du Portail (Avis Provisoire)',
          ar: 'المبادئ التوجيهية للنشر عبر البوابة المؤسساتية (إشعار مؤقت)',
        },
        referenceNumber: 'NOTICE-ADMIN-2026-02',
        date: '2026-11-20',
        category: 'Institutional Notice',
        issuingDepartment: {
          en: 'Department of Institutional Administration',
          fr: 'Département de l’Administration Institutionnelle',
          ar: 'إدارة الشؤون الإدارية والمؤسساتية',
        },
        description: {
          en: 'Placeholder administrative guideline template outlining multilingual document formatting and archival verification. Informational only until formally designated.',
          fr: 'Modèle provisoire de directive administrative concernant le formatage multilingue et l’archivage documentaire. À titre informatif uniquement.',
          ar: 'نموذج إرشادي مؤقت يحدد قواعد التنسيق متعدد اللغات وأرشفة الوثائق، ذو طابع إخباري ريثما يتم اعتماده رسمياً.',
        },
        content: {
          en: `INFORMATIONAL PLACEHOLDER NOTICE — NO LEGAL FORCE DESIGNATED

This placeholder text outlines standard editorial conventions for official documents published on the Ostotch Government Portal:
1. Every official record must carry a unique institutional reference code and publication date.
2. Regulatory texts carry binding legal force only when explicitly designated by authorized government administrators.`,
          fr: `AVIS PROVISOIRE À TITRE INFORMATIF — SANS FORCE JURIDIQUE DÉSIGNÉE

Ce document provisoire présente les conventions éditoriales des publications officielles sur le portail.`,
          ar: `إشعار مؤقت ذو طابع إخباري — غير مصنف كوثيقة ملزمة قانونياً

يوضح هذا النص المؤقت القواعد التحريرية المعتمدة لنشر الوثائق الرسمية على البوابة الحكومية.`,
        },
        legalForce: 'placeholder_informational',
        attachmentFilename: 'NOTICE-ADMIN-2026-02_Publication_Guidelines.pdf',
        fileSizeLabel: 'Official PDF',
        published: true,
      },
      {
        id: 'doc-annual-transparency-report',
        scope: 'publication',
        title: {
          en: 'Institutional Governance & Public Information Framework 2026–2027',
          fr: 'Cadre de Gouvernance Institutionnelle et d’Information Publique 2026–2027',
          ar: 'إطار الحكامة المؤسساتية والإعلام العمومي 2026–2027',
        },
        referenceNumber: 'PUB-GOV-2026-01',
        date: '2026-11-26',
        category: 'Institutional Report',
        issuingDepartment: {
          en: 'Office of the Government',
          fr: 'Secrétariat Général du Gouvernement',
          ar: 'ديوان رئاسة الحكومة',
        },
        description: {
          en: 'Overview of departmental mandates, official portal publication cycles, and institutional transparency commitments for 2026–2027.',
          fr: 'Présentation des mandats départementaux, des cycles de publication officielle et des engagements de transparence pour 2026–2027.',
          ar: 'عرض شامل لمهام الإدارات الحكومية ودورات النشر الرسمي والتزامات الشفافية المؤسساتية لفترة 2026–2027.',
        },
        content: {
          en: `SECTION 1 — INSTITUTIONAL TRANSPARENCY MANDATE
The Ostotch Government publishes periodic institutional reports to inform citizens and public bodies of administrative operations and national programmes.

SECTION 2 — ARCHIVE ACCESSIBILITY
All official announcements, legislative notices, and ONH 2027 updates are archived chronologically with downloadable PDF editions.`,
          fr: `SECTION 1 — MANDAT DE TRANSPARENCE INSTITUTIONNELLE
Le Gouvernement d’Ostotch publie des rapports institutionnels périodiques afin d’informer le public de l’action administrative et des programmes nationaux.`,
          ar: `القسم 1 — ميثاق الشفافية المؤسساتية
تنشر حكومة أوستوتش تقارير مؤسساتية دورية لإطلاع العموم والمؤسسات على سير العمل الإداري والبرامج الوطنية.`,
        },
        legalForce: 'administrative_notice',
        attachmentFilename: 'PUB-GOV-2026-01_Institutional_Framework.pdf',
        fileSizeLabel: 'Official PDF',
        published: true,
      },
      {
        id: 'doc-onh-public-prospectus',
        scope: 'publication',
        title: {
          en: 'Ostotch National Honors (ONH) 2027 — Public Information Prospectus',
          fr: 'Distinctions Nationales d’Ostotch (ONH) 2027 — Dossier d’Information Publique',
          ar: 'الأوسمة الوطنية لأوستوتش (ONH) 2027 — الدليل الإعلامي العمومي',
        },
        referenceNumber: 'PUB-ONH-2027-00',
        date: '2026-11-30',
        category: 'Public Information',
        issuingDepartment: {
          en: 'Department of National Honors',
          fr: 'Département des Distinctions Nationales',
          ar: 'إدارة الأوسمة الوطنية',
        },
        description: {
          en: 'Official public guide summarizing ONH 2027 objectives, award categories, qualification review stages, and enquiry channels.',
          fr: 'Guide public officiel résumant les objectifs d’ONH 2027, les catégories de distinction et les étapes de qualification.',
          ar: 'دليل إعلامي رسمي يلخص أهداف برنامج ONH 2027 وفئات الجوائز ومراحل التحقق والتأهيل.',
        },
        content: {
          en: `OSTOTCH NATIONAL HONORS (ONH) — EDITION 2027
Organising Institution: The Ostotch Government (Department of National Honors)

1. PROGRAMME OVERVIEW
ONH 2027 recognizes extraordinary public, civic, scientific, and cultural service through a structured, transparent qualification framework.

2. OFFICIAL REGISTRY
Only records verified and published by the Department of National Honors appear in the official ONH 2027 qualification list.`,
          fr: `DISTINCTIONS NATIONALES D’OSTOTCH (ONH) — ÉDITION 2027
Institution organisatrice : Le Gouvernement d’Ostotch (Département des Distinctions Nationales)

Ce dossier présente la structure générale du programme, les catégories et les modalités de consultation du registre officiel.`,
          ar: `الأوسمة الوطنية لأوستوتش (ONH) — دورة 2027
الجهة المنظمة: حكومة أوستوتش (إدارة الأوسمة الوطنية)

يقدم هذا الدليل نظرة عامة على أهداف البرنامج وفئاته وآليات الاطلاع على السجل الرسمي للمؤهلين.`,
        },
        legalForce: 'administrative_notice',
        attachmentFilename: 'PUB-ONH-2027-00_Public_Prospectus.pdf',
        fileSizeLabel: 'Official PDF',
        published: true,
      },
    ],
    onhCategories: [
      {
        id: 'onh-cat-civic',
        code: 'ONH-I',
        name: {
          en: 'Civic & Public Service Distinction',
          fr: 'Distinction du Service Civique et Public',
          ar: 'وسام الخدمة المدنية والعمومية',
        },
        description: {
          en: 'Recognizing exemplary integrity, public stewardship, and measurable contributions to national civic institutions.',
          fr: 'Récompense l’intégrité exemplaire, la gestion publique et les contributions majeures aux institutions civiques.',
          ar: 'يُمنح تقديراً للنزاهة المثالية وخدمة الصالح العام والإسهام المتميز في المؤسسات المدنية الوطنية.',
        },
        criteria: {
          en: 'Documented multi-year civic impact and institutional verification under REG-ONH-2027-01.',
          fr: 'Impact civique avéré et vérification institutionnelle selon le règlement REG-ONH-2027-01.',
          ar: 'أثر مدني موثق وتحقق مؤسساتي وفق النظام REG-ONH-2027-01.',
        },
      },
      {
        id: 'onh-cat-science',
        code: 'ONH-II',
        name: {
          en: 'Scientific, Academic & Research Merit',
          fr: 'Mérite Scientifique, Académique et de Recherche',
          ar: 'وسام الاستحقاق العلمي والأكاديمي والبحثي',
        },
        description: {
          en: 'Honoring advancement in research, public knowledge, engineering, and higher education.',
          fr: 'Salue l’avancement de la recherche, des savoirs publics, de l’ingénierie et de l’enseignement supérieur.',
          ar: 'يكرّم الإسهامات الرائدة في البحث العلمي والمعرفة العمومية والهندسة والتعليم العالي.',
        },
        criteria: {
          en: 'Peer-substantiated scholarly or technical achievement verified by the Honors Review Panel.',
          fr: 'Réalisation scientifique ou technique attestée par le Comité d’Examen.',
          ar: 'إنجاز علمي أو تقني محكم ومصادق عليه من قبل لجنة مراجعة الأوسمة.',
        },
      },
      {
        id: 'onh-cat-culture',
        code: 'ONH-III',
        name: {
          en: 'Cultural Heritage & Arts Order',
          fr: 'Ordre du Patrimoine Culturel et des Arts',
          ar: 'وسام التراث الثقافي والفنون',
        },
        description: {
          en: 'Celebrating preservation of cultural heritage, literature, architecture, and national artistic expression.',
          fr: 'Célèbre la préservation du patrimoine culturel, la littérature, l’architecture et les arts nationaux.',
          ar: 'يحتفي بصون التراث الثقافي والأدب والعمارة والإبداع الفني الوطني.',
        },
        criteria: {
          en: 'Recognized national cultural preservation or creative distinction verified by official dossier.',
          fr: 'Contribution culturelle ou artistique nationale attestée par dossier officiel.',
          ar: 'إسهام ثقافي أو فني وطني معترف به وموثق رسمياً.',
        },
      },
      {
        id: 'onh-cat-community',
        code: 'ONH-IV',
        name: {
          en: 'Institutional & Community Leadership',
          fr: 'Leadership Institutionnel et Communautaire',
          ar: 'وسام القيادة المؤسساتية والمجتمعية',
        },
        description: {
          en: 'Awarded to organizations or civic leaders strengthening social cohesion and institutional resilience.',
          fr: 'Décerné aux organisations ou responsables renforçant la cohésion sociale et la résilience institutionnelle.',
          ar: 'يُمنح للمؤسسات أو القيادات المجتمعية التي عززت التماسك الاجتماعي والمرونة المؤسساتية.',
        },
        criteria: {
          en: 'Demonstrated organizational governance standards and community benefit.',
          fr: 'Normes de gouvernance démontrées et bénéfice communautaire vérifié.',
          ar: 'معايير حكامة مؤسساتية مثبتة ومنفعة مجتمعية موثقة.',
        },
      },
    ],
    // Intentionally empty by default: no invented participant names or results.
    onhParticipants: [],
    contactDesks: [
      {
        id: 'desk-general',
        key: 'general',
        title: {
          en: 'General Enquiries',
          fr: 'Renseignements Généraux',
          ar: 'الاستفسارات العامة',
        },
        description: {
          en: 'Public guidance, portal assistance, and citizen information requests routed by the Department of Public Affairs.',
          fr: 'Orientation du public, assistance sur le portail et demandes d’information générale.',
          ar: 'توجيه العموم ومساعدة مستعملي البوابة والرد على طلبات المعلومات العامة.',
        },
        emailPlaceholder: 'enquiries@ostotch.gov.example',
        phonePlaceholder: '[+000 00 000 0001 — Placeholder]',
        hoursPlaceholder: {
          en: 'Monday – Friday, 08:30 – 16:30 (Placeholder Schedule)',
          fr: 'Lundi – Vendredi, 08h30 – 16h30 (Horaire indicatif)',
          ar: 'الاثنين – الجمعة، 08:30 – 16:30 (توقيت مؤقت)',
        },
      },
      {
        id: 'desk-institutional',
        key: 'institutional',
        title: {
          en: 'Institutional Enquiries',
          fr: 'Relations Institutionnelles',
          ar: 'الشؤون المؤسساتية',
        },
        description: {
          en: 'Intergovernmental correspondence, diplomatic protocol, and official administrative coordination.',
          fr: 'Correspondance interinstitutionnelle, protocole et coordination administrative officielle.',
          ar: 'المراسلات بين المؤسسات والبروتوكول الرسمي والتنسيق الإداري.',
        },
        emailPlaceholder: 'institutions@ostotch.gov.example',
        phonePlaceholder: '[+000 00 000 0002 — Placeholder]',
        hoursPlaceholder: {
          en: 'Monday – Friday, 08:30 – 16:30 (Placeholder Schedule)',
          fr: 'Lundi – Vendredi, 08h30 – 16h30 (Horaire indicatif)',
          ar: 'الاثنين – الجمعة، 08:30 – 16:30 (توقيت مؤقت)',
        },
      },
      {
        id: 'desk-press',
        key: 'press',
        title: {
          en: 'Press & Media Enquiries',
          fr: 'Presse et Relations Médias',
          ar: 'الصحافة والإعلام',
        },
        description: {
          en: 'Accreditation, official statements, and press briefing coordination with the Department of Communications.',
          fr: 'Accréditation, déclarations officielles et coordination avec le Département de la Communication.',
          ar: 'الاعتماد الصحفي والتصريحات الرسمية وتنسيق الإحاطات مع إدارة التواصل.',
        },
        emailPlaceholder: 'press@ostotch.gov.example',
        phonePlaceholder: '[+000 00 000 0003 — Placeholder]',
        hoursPlaceholder: {
          en: 'Monday – Friday, 09:00 – 17:00 (Placeholder Schedule)',
          fr: 'Lundi – Vendredi, 09h00 – 17h00 (Horaire indicatif)',
          ar: 'الاثنين – الجمعة، 09:00 – 17:00 (توقيت مؤقت)',
        },
      },
      {
        id: 'desk-onh',
        key: 'onh',
        title: {
          en: 'ONH 2027 Enquiries',
          fr: 'Bureau ONH 2027',
          ar: 'مكتب الأوسمة الوطنية ONH 2027',
        },
        description: {
          en: 'Qualification regulations, dossier status enquiries, and registry verification for Ostotch National Honors 2027.',
          fr: 'Règlements de qualification, suivi des dossiers et vérification du registre ONH 2027.',
          ar: 'أنظمة التأهيل وتتبع الملفات والتحقق من السجل الرسمي للأوسمة الوطنية 2027.',
        },
        emailPlaceholder: 'onh2027@ostotch.gov.example',
        phonePlaceholder: '[+000 00 000 0004 — Placeholder]',
        hoursPlaceholder: {
          en: 'Monday – Friday, 08:30 – 16:30 (Placeholder Schedule)',
          fr: 'Lundi – Vendredi, 08h30 – 16h30 (Horaire indicatif)',
          ar: 'الاثنين – الجمعة، 08:30 – 16:30 (توقيت مؤقت)',
        },
      },
    ],
    contactSubmissions: [],
    adminUsers: [
      {
        id: 'adm-mohamed-super',
        username: 'mohamed',
        displayName: 'Mohamed — Chief Administrator',
        role: 'super_admin',
        passwordHash: hashPassword('ADMIN123'),
        createdAt: new Date().toISOString(),
        active: true,
      },
    ],
  };
}

function ensureDirectories(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function loadStore(): PortalDatabase {
  ensureDirectories();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialSeed();
    saveStore(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as PortalDatabase;
    return parsed;
  } catch {
    const initial = createInitialSeed();
    saveStore(initial);
    return initial;
  }
}

export function saveStore(db: PortalDatabase): void {
  ensureDirectories();
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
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
