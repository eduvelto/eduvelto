// Eduvelto — Question Paper Generator taxonomy (stream → class/level
// → subject). Tiny module (class/subject NAMES only — listing a subject
// never implies verified questions exist for it; chaptersFor() in
// questionPaper.ts is the source of truth for coverage).
//
// Split out of questionPaper.ts (audit fix, 5 Dec 2026) so the eager
// SEO path (RouteSeo → seo.ts) does not drag the ~986 KB CQ/academic
// catalogue into the main bundle. questionPaper.ts re-exports this
// module, so existing questionPaper imports keep working.

/** Streams: General (NCTB Class 3–12 & BCS English), Madrasah, Job & Admission Coaching. */
export type QpgStream = 'general' | 'madrasah' | 'technical' | 'job_admission';

export interface QpgClassLevel {
  id: string;
  nameBn: string;
  nameEn: string;
}

export interface QpgSubject {
  id: string;
  nameBn: string;
  nameEn: string;
}

export const QPG_STREAMS: Array<{ id: QpgStream; nameBn: string; nameEn: string }> = [
  { id: 'general', nameBn: 'সাধারণ (NCTB)', nameEn: 'General (NCTB)' },
  { id: 'madrasah', nameBn: 'মাদ্রাসা', nameEn: 'Madrasah' },
  { id: 'technical', nameBn: 'কারিগরি', nameEn: 'Technical' },
  { id: 'job_admission', nameBn: 'চাকরি ও ভর্তি কোচিং', nameEn: 'Job & Admission Coaching' },
];

export const QPG_GENERAL_CLASSES: QpgClassLevel[] = [
  // Primary Classes 1–5 (batch 3, 11 Dec 2026): original practice
  // pools authored from NCTB primary syllabus themes (qpgPrimary).
  { id: 'class-1', nameBn: '১ম শ্রেণি', nameEn: 'Class 1' },
  { id: 'class-2', nameBn: '২য় শ্রেণি', nameEn: 'Class 2' },
  { id: 'class-3', nameBn: '৩য় শ্রেণি', nameEn: 'Class 3' },
  { id: 'class-4', nameBn: '৪র্থ শ্রেণি', nameEn: 'Class 4' },
  { id: 'class-5', nameBn: '৫ম শ্রেণি', nameEn: 'Class 5' },
  { id: 'class-6', nameBn: '৬ষ্ঠ শ্রেণি', nameEn: 'Class 6' },
  { id: 'class-7', nameBn: '৭ম শ্রেণি', nameEn: 'Class 7' },
  { id: 'class-8', nameBn: '৮ম শ্রেণি', nameEn: 'Class 8' },
  { id: 'class-9', nameBn: '৯ম শ্রেণি', nameEn: 'Class 9' },
  { id: 'class-10', nameBn: '১০ম শ্রেণি', nameEn: 'Class 10' },
  { id: 'class-11', nameBn: 'একাদশ শ্রেণি', nameEn: 'Class 11' },
  { id: 'class-12', nameBn: 'দ্বাদশ শ্রেণি', nameEn: 'Class 12' },
  // BCS English (renamed from 'honours' 30 Nov 2026 — the Honours
  // library content was deleted by owner order; the only questions
  // under this class are the 35 owner-verified BCS English Batch 1
  // questions, so the class is now named for what it actually holds).
  // Old saved drafts/prefills carrying classId 'honours' are mapped
  // to 'bcs-english' by normalizeQpgClassId() below.
  { id: 'bcs-english', nameBn: 'বিসিএস ইংরেজি', nameEn: 'BCS English' },
];

export const QPG_MADRASAH_LEVELS: QpgClassLevel[] = [
  // Ebtedayi 1–5 individually (batch 3, 11 Dec 2026) — the old
  // single 'ebtedayi' level held no questions; saved drafts carrying
  // it map to 'ebtedayi-5' in normalizeQpgClassId().
  { id: 'ebtedayi-1', nameBn: 'ইবতেদায়ী ১ম শ্রেণি', nameEn: 'Ebtedayi Class 1' },
  { id: 'ebtedayi-2', nameBn: 'ইবতেদায়ী ২য় শ্রেণি', nameEn: 'Ebtedayi Class 2' },
  { id: 'ebtedayi-3', nameBn: 'ইবতেদায়ী ৩য় শ্রেণি', nameEn: 'Ebtedayi Class 3' },
  { id: 'ebtedayi-4', nameBn: 'ইবতেদায়ী ৪র্থ শ্রেণি', nameEn: 'Ebtedayi Class 4' },
  { id: 'ebtedayi-5', nameBn: 'ইবতেদায়ী ৫ম শ্রেণি', nameEn: 'Ebtedayi Class 5' },
  { id: 'dakhil', nameBn: 'দাখিল', nameEn: 'Dakhil' },
  { id: 'alim', nameBn: 'আলিম', nameEn: 'Alim' },
  { id: 'fazil', nameBn: 'ফাজিল', nameEn: 'Fazil' },
  { id: 'kamil', nameBn: 'কামিল', nameEn: 'Kamil' },
];

export const QPG_TECHNICAL_LEVELS: QpgClassLevel[] = [
  { id: 'ssc-vocational', nameBn: 'SSC (ভোকেশনাল)', nameEn: 'SSC (Vocational)' },
  { id: 'hsc-vocational', nameBn: 'HSC (ভোকেশনাল)', nameEn: 'HSC (Vocational)' },
  { id: 'bmt', nameBn: 'HSC (বিএমটি)', nameEn: 'HSC (BMT)' },
];

/** Standard NCTB subject names per class band. These are subject
 *  NAMES only — listing a subject never implies verified questions
 *  exist for it; chaptersFor() is the source of truth for coverage. */
const GENERAL_SUBJECTS_BY_BAND: Record<string, QpgSubject[]> = {
  // NCTB primary subjects (batch 3, 11 Dec 2026): Classes 1–2 have
  // Bangla/English/Math; Classes 3–5 add Science, BGS and Religion.
  '1-2': [
    { id: 'bangla', nameBn: 'বাংলা', nameEn: 'Bangla' },
    { id: 'english', nameBn: 'English', nameEn: 'English' },
    { id: 'math', nameBn: 'গণিত', nameEn: 'Mathematics' },
  ],
  '3-5': [
    { id: 'bangla', nameBn: 'বাংলা', nameEn: 'Bangla' },
    { id: 'english', nameBn: 'English', nameEn: 'English' },
    { id: 'math', nameBn: 'গণিত', nameEn: 'Mathematics' },
    { id: 'science', nameBn: 'প্রাথমিক বিজ্ঞান', nameEn: 'Primary Science' },
    { id: 'bgs', nameBn: 'বাংলাদেশ ও বিশ্বপরিচয়', nameEn: 'Bangladesh & Global Studies' },
    { id: 'religion', nameBn: 'ধর্ম ও নৈতিক শিক্ষা', nameEn: 'Religion & Moral Education' },
  ],
  '6-8': [
    { id: 'bangla', nameBn: 'বাংলা', nameEn: 'Bangla' },
    { id: 'english', nameBn: 'English', nameEn: 'English' },
    { id: 'math', nameBn: 'গণিত', nameEn: 'Mathematics' },
    { id: 'science', nameBn: 'বিজ্ঞান', nameEn: 'Science' },
    { id: 'bgs', nameBn: 'বাংলাদেশ ও বিশ্বপরিচয়', nameEn: 'Bangladesh & Global Studies' },
    { id: 'ict', nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি', nameEn: 'ICT' },
    { id: 'religion', nameBn: 'ধর্ম ও নৈতিক শিক্ষা', nameEn: 'Religion & Moral Education' },
    // Classes 6–8 verified subjects (26 Nov 2026) — the pool holds
    // verified questions for these in Classes 6–8; the shared ones
    // (math, math-depth, bgs, ict, islam) also hold Class 9 questions
    // (see the '9-10' band). Listing a subject never implies coverage
    // for a class — chaptersFor() is the source of truth.
    { id: 'islam', nameBn: 'ইসলাম শিক্ষা', nameEn: 'Islam' },
    { id: 'bangla-grammar', nameBn: 'বাংলা ব্যাকরণ', nameEn: 'Bangla Grammar' },
    { id: 'math-depth', nameBn: 'গণিত (গভীর অনুশীলন)', nameEn: 'Mathematics (Depth)' },
    { id: 'science-depth', nameBn: 'বিজ্ঞান (গভীর অনুশীলন)', nameEn: 'Science (Depth)' },
    { id: 'agriculture', nameBn: 'কৃষিশিক্ষা', nameEn: 'Agriculture' },
    { id: 'home-science', nameBn: 'গার্হস্থ্য বিজ্ঞান', nameEn: 'Home Science' },
    { id: 'religion-hindu', nameBn: 'ধর্ম ও নৈতিক শিক্ষা (হিন্দু)', nameEn: 'Religion (Hindu)' },
    { id: 'religion-buddhist', nameBn: 'ধর্ম ও নৈতিক শিক্ষা (বৌদ্ধ)', nameEn: 'Religion (Buddhist)' },
    { id: 'religion-christian', nameBn: 'ধর্ম ও নৈতিক শিক্ষা (খ্রিস্টান)', nameEn: 'Religion (Christian)' },
  ],
  '9-10': [
    // Class 9 verified subjects (26 Nov 2026) — 557 questions, 323
    // chapters. Bangla and English are two papers each at SSC level,
    // so the band lists the papers, not the single subjects. 'science'
    // and 'religion' stay listed but hold no Class 9 questions (the
    // real subjects are physics/chemistry/biology and islam) — listing
    // a subject never implies coverage; chaptersFor() is the source
    // of truth. Class 10 shares the Class 9 pool (same combined
    // draft set — no separate Class 10 set).
    { id: 'bangla-1st', nameBn: 'বাংলা ১ম পত্র', nameEn: 'Bangla 1st Paper' },
    { id: 'bangla-2nd', nameBn: 'বাংলা ২য় পত্র', nameEn: 'Bangla 2nd Paper' },
    { id: 'english-1st', nameBn: 'English ১ম পত্র', nameEn: 'English 1st Paper' },
    { id: 'english-2nd', nameBn: 'English ২য় পত্র', nameEn: 'English 2nd Paper' },
    { id: 'math', nameBn: 'গণিত', nameEn: 'Mathematics' },
    { id: 'math-depth', nameBn: 'গণিত (গভীর অনুশীলন)', nameEn: 'Mathematics (Depth)' },
    { id: 'higher-math', nameBn: 'উচ্চতর গণিত', nameEn: 'Higher Mathematics' },
    { id: 'higher-math-depth', nameBn: 'উচ্চতর গণিত (গভীর অনুশীলন)', nameEn: 'Higher Mathematics (Depth)' },
    { id: 'physics', nameBn: 'পদার্থবিজ্ঞান', nameEn: 'Physics' },
    { id: 'physics-depth', nameBn: 'পদার্থবিজ্ঞান (গভীর অনুশীলন)', nameEn: 'Physics (Depth)' },
    { id: 'chemistry', nameBn: 'রসায়ন', nameEn: 'Chemistry' },
    { id: 'chemistry-depth', nameBn: 'রসায়ন (গভীর অনুশীলন)', nameEn: 'Chemistry (Depth)' },
    { id: 'biology', nameBn: 'জীববিজ্ঞান', nameEn: 'Biology' },
    { id: 'biology-depth', nameBn: 'জীববিজ্ঞান (গভীর অনুশীলন)', nameEn: 'Biology (Depth)' },
    { id: 'science', nameBn: 'বিজ্ঞান', nameEn: 'Science' },
    { id: 'bgs', nameBn: 'বাংলাদেশ ও বিশ্বপরিচয়', nameEn: 'Bangladesh & Global Studies' },
    { id: 'ict', nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি', nameEn: 'ICT' },
    { id: 'islam', nameBn: 'ইসলাম শিক্ষা', nameEn: 'Islam' },
    { id: 'religion', nameBn: 'ধর্ম ও নৈতিক শিক্ষা', nameEn: 'Religion & Moral Education' },
    { id: 'accounting', nameBn: 'হিসাববিজ্ঞান', nameEn: 'Accounting' },
    { id: 'business', nameBn: 'ব্যবসায় উদ্যোগ', nameEn: 'Business Entrepreneurship' },
    { id: 'finance', nameBn: 'ফিন্যান্স ও ব্যাংকিং', nameEn: 'Finance and Banking' },
    { id: 'civics', nameBn: 'পৌরনীতি ও নাগরিকতা', nameEn: 'Civics and Citizenship' },
    { id: 'history', nameBn: 'ইতিহাস', nameEn: 'History' },
    { id: 'economics', nameBn: 'অর্থনীতি', nameEn: 'Economics' },
    { id: 'geography', nameBn: 'ভূগোল ও পরিবেশ', nameEn: 'Geography and Environment' },
    { id: 'home-science', nameBn: 'গার্হস্থ্য বিজ্ঞান', nameEn: 'Home Science' },
    { id: 'religion-hindu', nameBn: 'ধর্ম ও নৈতিক শিক্ষা (হিন্দু)', nameEn: 'Religion (Hindu)' },
    { id: 'religion-buddhist', nameBn: 'ধর্ম ও নৈতিক শিক্ষা (বৌদ্ধ)', nameEn: 'Religion (Buddhist)' },
    { id: 'religion-christian', nameBn: 'ধর্ম ও নৈতিক শিক্ষা (খ্রিস্টান)', nameEn: 'Religion (Christian)' },
  ],
  '11-12': [
    // Class 11 verified subjects (26 Nov 2026) — 374 questions, 210
    // chapters. Bangla and English are single subjects covering both
    // papers at HSC level (unlike the SSC 1st/2nd-paper split). 'math'
    // stays listed but holds no Class 11 questions (the real subject
    // is higher-math) — listing a subject never implies coverage;
    // chaptersFor() is the source of truth. Class 12 shares the
    // Class 11 pool (same combined draft set — no separate Class 12 set).
    { id: 'bangla', nameBn: 'বাংলা', nameEn: 'Bangla' },
    { id: 'english', nameBn: 'English', nameEn: 'English' },
    { id: 'ict', nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি', nameEn: 'ICT' },
    { id: 'math', nameBn: 'গণিত', nameEn: 'Mathematics' },
    { id: 'higher-math', nameBn: 'উচ্চতর গণিত', nameEn: 'Higher Mathematics' },
    { id: 'physics', nameBn: 'পদার্থবিজ্ঞান', nameEn: 'Physics' },
    { id: 'chemistry', nameBn: 'রসায়ন', nameEn: 'Chemistry' },
    { id: 'biology', nameBn: 'জীববিজ্ঞান', nameEn: 'Biology' },
    { id: 'accounting', nameBn: 'হিসাববিজ্ঞান', nameEn: 'Accounting' },
    { id: 'economics', nameBn: 'অর্থনীতি', nameEn: 'Economics' },
    { id: 'geography', nameBn: 'ভূগোল ও পরিবেশ', nameEn: 'Geography and Environment' },
    { id: 'history', nameBn: 'ইতিহাস', nameEn: 'History' },
    { id: 'civics', nameBn: 'পৌরনীতি ও সুশাসন', nameEn: 'Civics and Good Governance' },
    { id: 'finance', nameBn: 'ফিন্যান্স, ব্যাংকিং ও বীমা', nameEn: 'Finance, Banking and Insurance' },
    { id: 'islamic-history', nameBn: 'ইসলামের ইতিহাস ও সংস্কৃতি', nameEn: 'Islamic History and Culture' },
    { id: 'logic', nameBn: 'যুক্তিবিদ্যা', nameEn: 'Logic' },
    { id: 'psychology', nameBn: 'মনোবিজ্ঞান', nameEn: 'Psychology' },
    { id: 'statistics', nameBn: 'পরিসংখ্যান', nameEn: 'Statistics' },
    { id: 'sociology', nameBn: 'সমাজবিজ্ঞান', nameEn: 'Sociology' },
    { id: 'business-org', nameBn: 'ব্যবসায় সংগঠন ও ব্যবস্থাপনা', nameEn: 'Business Organization and Management' },
    { id: 'production-mgmt', nameBn: 'উৎপাদন ব্যবস্থাপনা ও বিপণন', nameEn: 'Production Management and Marketing' },
  ],
  // BCS track subjects = the 10 verified 46th BCS PYQ subjects
  // (wired 11 Dec 2026) + Batch-1 English. 'math' is the legacy id
  // for Mathematical Reasoning (saved drafts keep working).
  'bcs-english': [
    { id: 'bangla', nameBn: 'বাংলা ভাষা ও সাহিত্য', nameEn: 'Bangla Language & Literature' },
    { id: 'english', nameBn: 'ইংরেজি ভাষা ও সাহিত্য', nameEn: 'English Language & Literature' },
    { id: 'bangladesh-affairs', nameBn: 'বাংলাদেশ বিষয়াবলি', nameEn: 'Bangladesh Affairs' },
    { id: 'international-affairs', nameBn: 'আন্তর্জাতিক বিষয়াবলি', nameEn: 'International Affairs' },
    { id: 'geography', nameBn: 'ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা', nameEn: 'Geography, Environment & Disaster Management' },
    { id: 'general-science', nameBn: 'সাধারণ বিজ্ঞান', nameEn: 'General Science' },
    { id: 'ict', nameBn: 'কম্পিউটার ও তথ্যপ্রযুক্তি', nameEn: 'Computer & ICT' },
    { id: 'math', nameBn: 'গাণিতিক যুক্তি', nameEn: 'Mathematical Reasoning' },
    { id: 'mental-ability', nameBn: 'মানসিক দক্ষতা', nameEn: 'Mental Ability' },
    { id: 'ethics', nameBn: 'নৈতিকতা, মূল্যবোধ ও সুশাসন', nameEn: 'Ethics, Values & Good Governance' },
  ],
};

// Library book subjects per level (11 Dec 2026 batch 1) — names from
// the library exam packs; chaptersFor() is the coverage truth.
const LIBRARY_SUBJECTS_BY_LEVEL: Record<string, QpgSubject[]> = {
  // Ebtedayi subjects (batch 3, 11 Dec 2026).
  "madrasah:ebtedayi-1": [
    { id: "quran", nameBn: "কুরআন মাজিদ ও তাজভিদ", nameEn: "Quran & Tajweed" },
    { id: "arabic", nameBn: "আরবি", nameEn: "Arabic" },
    { id: "aqaid-fiqh", nameBn: "আকাইদ ও ফিকহ", nameEn: "Aqaid & Fiqh" },
    { id: "bangla", nameBn: "বাংলা", nameEn: "Bangla" },
    { id: "english", nameBn: "English", nameEn: "English" },
    { id: "math", nameBn: "গণিত", nameEn: "Mathematics" },
  ],
  "madrasah:ebtedayi-2": [
    { id: "quran", nameBn: "কুরআন মাজিদ ও তাজভিদ", nameEn: "Quran & Tajweed" },
    { id: "arabic", nameBn: "আরবি", nameEn: "Arabic" },
    { id: "aqaid-fiqh", nameBn: "আকাইদ ও ফিকহ", nameEn: "Aqaid & Fiqh" },
    { id: "bangla", nameBn: "বাংলা", nameEn: "Bangla" },
    { id: "english", nameBn: "English", nameEn: "English" },
    { id: "math", nameBn: "গণিত", nameEn: "Mathematics" },
  ],
  "madrasah:ebtedayi-3": [
    { id: "quran", nameBn: "কুরআন মাজিদ ও তাজভিদ", nameEn: "Quran & Tajweed" },
    { id: "arabic", nameBn: "আরবি", nameEn: "Arabic" },
    { id: "aqaid-fiqh", nameBn: "আকাইদ ও ফিকহ", nameEn: "Aqaid & Fiqh" },
    { id: "bangla", nameBn: "বাংলা", nameEn: "Bangla" },
    { id: "english", nameBn: "English", nameEn: "English" },
    { id: "math", nameBn: "গণিত", nameEn: "Mathematics" },
    { id: "science", nameBn: "বিজ্ঞান", nameEn: "Science" },
    { id: "bgs", nameBn: "বাংলাদেশ ও বিশ্বপরিচয়", nameEn: "Bangladesh & Global Studies" },
  ],
  "madrasah:ebtedayi-4": [
    { id: "quran", nameBn: "কুরআন মাজিদ ও তাজভিদ", nameEn: "Quran & Tajweed" },
    { id: "arabic", nameBn: "আরবি", nameEn: "Arabic" },
    { id: "aqaid-fiqh", nameBn: "আকাইদ ও ফিকহ", nameEn: "Aqaid & Fiqh" },
    { id: "bangla", nameBn: "বাংলা", nameEn: "Bangla" },
    { id: "english", nameBn: "English", nameEn: "English" },
    { id: "math", nameBn: "গণিত", nameEn: "Mathematics" },
    { id: "science", nameBn: "বিজ্ঞান", nameEn: "Science" },
    { id: "bgs", nameBn: "বাংলাদেশ ও বিশ্বপরিচয়", nameEn: "Bangladesh & Global Studies" },
  ],
  "madrasah:ebtedayi-5": [
    { id: "quran", nameBn: "কুরআন মাজিদ ও তাজভিদ", nameEn: "Quran & Tajweed" },
    { id: "arabic", nameBn: "আরবি", nameEn: "Arabic" },
    { id: "aqaid-fiqh", nameBn: "আকাইদ ও ফিকহ", nameEn: "Aqaid & Fiqh" },
    { id: "bangla", nameBn: "বাংলা", nameEn: "Bangla" },
    { id: "english", nameBn: "English", nameEn: "English" },
    { id: "math", nameBn: "গণিত", nameEn: "Mathematics" },
    { id: "science", nameBn: "বিজ্ঞান", nameEn: "Science" },
    { id: "bgs", nameBn: "বাংলাদেশ ও বিশ্বপরিচয়", nameEn: "Bangladesh & Global Studies" },
  ],
  "madrasah:alim": [
    { id: "arabic-1st-paper", nameBn: "আরবি ১ম পত্র", nameEn: "আরবি ১ম পত্র" },
    { id: "arabic-2nd-paper", nameBn: "আরবি ২য় পত্র", nameEn: "আরবি ২য় পত্র" },
    { id: "balaghat-mantik", nameBn: "বালাগাত ও মানতিক", nameEn: "বালাগাত ও মানতিক" },
    { id: "bangla", nameBn: "বাংলা ১ম ও ২য় পত্র", nameEn: "বাংলা ১ম ও ২য় পত্র" },
    { id: "economics", nameBn: "অর্থনীতি (ঐচ্ছিক) (Economics (Optional))", nameEn: "অর্থনীতি (ঐচ্ছিক) (Economics (Optional))" },
    { id: "english", nameBn: "ইংরেজি ১ম ও ২য় পত্র", nameEn: "ইংরেজি ১ম ও ২য় পত্র" },
    { id: "fiqh-1st-paper", nameBn: "আল ফিকহ ১ম পত্র", nameEn: "আল ফিকহ ১ম পত্র" },
    { id: "fiqh-2nd-paper", nameBn: "আল ফিকহ ২য় পত্র", nameEn: "আল ফিকহ ২য় পত্র" },
    { id: "hadith-usulul-hadith", nameBn: "হাদিস ও উসুলুল হাদিস", nameEn: "হাদিস ও উসুলুল হাদিস" },
    { id: "ict", nameBn: "তথ্য ও যোগাযোগ প্রযুক্তি", nameEn: "তথ্য ও যোগাযোগ প্রযুক্তি" },
    { id: "islamic-history", nameBn: "ইসলামের ইতিহাস", nameEn: "ইসলামের ইতিহাস" },
    { id: "ulumul-quran", nameBn: "উলুমুল কুরআন", nameEn: "উলুমুল কুরআন" },
  ],
  "madrasah:dakhil": [
    { id: "aqaid-fiqh", nameBn: "আকাইদ ও ফিকহ", nameEn: "আকাইদ ও ফিকহ" },
    { id: "arabic-1st-paper", nameBn: "আরবি ১ম পত্র", nameEn: "আরবি ১ম পত্র" },
    { id: "arabic-2nd-paper", nameBn: "আরবি ২য় পত্র", nameEn: "আরবি ২য় পত্র" },
    { id: "bangla", nameBn: "বাংলা", nameEn: "বাংলা" },
    { id: "english", nameBn: "ইংরেজি", nameEn: "ইংরেজি" },
    { id: "hadith-sharif", nameBn: "হাদিস শরিফ", nameEn: "হাদিস শরিফ" },
    { id: "islamic-history", nameBn: "ইসলামের ইতিহাস", nameEn: "ইসলামের ইতিহাস" },
    { id: "mathematics", nameBn: "গণিত", nameEn: "গণিত" },
    { id: "quran-majid-tajweed", nameBn: "কুরআন মাজিদ ও তাজভিদ", nameEn: "কুরআন মাজিদ ও তাজভিদ" },
    { id: "science-ict", nameBn: "বিজ্ঞান ও তথ্য ও যোগাযোগ প্রযুক্তি", nameEn: "বিজ্ঞান ও তথ্য ও যোগাযোগ প্রযুক্তি" },
  ],
  "madrasah:fazil": [
    { id: "arabic-literature", nameBn: "আরবি সাহিত্য", nameEn: "আরবি সাহিত্য" },
    { id: "bangla", nameBn: "বাংলা", nameEn: "বাংলা" },
    { id: "fiqh-usulul-fiqh", nameBn: "ফিকহ ও উসুলুল ফিকহ", nameEn: "ফিকহ ও উসুলুল ফিকহ" },
    { id: "hadith-usulul-hadith", nameBn: "হাদিস ও উসুলুল হাদিস", nameEn: "হাদিস ও উসুলুল হাদিস" },
    { id: "islamic-creed-aqaid", nameBn: "ইসলামি আকিদা (Islamic Creed (Al-Aqaidatul Islamiyyah))", nameEn: "ইসলামি আকিদা (Islamic Creed (Al-Aqaidatul Islamiyyah))" },
    { id: "islamic-history-culture", nameBn: "ইসলামের ইতিহাস ও সংস্কৃতি", nameEn: "ইসলামের ইতিহাস ও সংস্কৃতি" },
    { id: "quranic-sciences-tafsir", nameBn: "কুরআনিক বিজ্ঞান ও তাফসির (Quranic Sciences & Tafsir (Ulumul Quran))", nameEn: "কুরআনিক বিজ্ঞান ও তাফসির (Quranic Sciences & Tafsir (Ulumul Quran))" },
  ],
  "madrasah:kamil": [
    { id: "arabic-literature", nameBn: "আরবি সাহিত্য", nameEn: "আরবি সাহিত্য" },
    { id: "dawah", nameBn: "দাওয়াহ", nameEn: "দাওয়াহ" },
    { id: "fiqh-islamic-studies", nameBn: "ফিকহ ও ইসলামি অধ্যয়ন", nameEn: "ফিকহ ও ইসলামি অধ্যয়ন" },
    { id: "hadith", nameBn: "হাদিস", nameEn: "হাদিস" },
    { id: "islamic-philosophy", nameBn: "ইসলামি দর্শন", nameEn: "ইসলামি দর্শন" },
    { id: "quranic-sciences", nameBn: "কুরআনিক বিজ্ঞান", nameEn: "কুরআনিক বিজ্ঞান" },
  ],
  "technical:bmt": [
    { id: "accounting", nameBn: "হিসাববিজ্ঞান", nameEn: "হিসাববিজ্ঞান" },
    { id: "bangla", nameBn: "বাংলা", nameEn: "বাংলা" },
    { id: "business-organization-and-management", nameBn: "ব্যবসায় সংগঠন ও ব্যবস্থাপনা", nameEn: "ব্যবসায় সংগঠন ও ব্যবস্থাপনা" },
    { id: "computer-applications", nameBn: "কম্পিউটার অ্যাপ্লিকেশন", nameEn: "কম্পিউটার অ্যাপ্লিকেশন" },
    { id: "english", nameBn: "English", nameEn: "English" },
    { id: "entrepreneurship-and-self-employment", nameBn: "উদ্যোক্তা ও আত্মকর্মসংস্থান", nameEn: "উদ্যোক্তা ও আত্মকর্মসংস্থান" },
    { id: "finance-banking-and-insurance", nameBn: "ফিন্যান্স, ব্যাংকিং ও বিমা", nameEn: "ফিন্যান্স, ব্যাংকিং ও বিমা" },
    { id: "production-management-and-marketing", nameBn: "উৎপাদন ব্যবস্থাপনা ও বিপণন", nameEn: "উৎপাদন ব্যবস্থাপনা ও বিপণন" },
  ],
  "technical:hsc-vocational": [
    { id: "bangla", nameBn: "বাংলা", nameEn: "বাংলা" },
    { id: "chemistry", nameBn: "রসায়ন", nameEn: "রসায়ন" },
    { id: "civil-construction", nameBn: "সিভিল কনস্ট্রাকশন", nameEn: "সিভিল কনস্ট্রাকশন" },
    { id: "computer-and-information-technology", nameBn: "কম্পিউটার ও তথ্যপ্রযুক্তি", nameEn: "কম্পিউটার ও তথ্যপ্রযুক্তি" },
    { id: "computer-application", nameBn: "কম্পিউটার অ্যাপ্লিকেশন", nameEn: "কম্পিউটার অ্যাপ্লিকেশন" },
    { id: "electrical-maintenance-works", nameBn: "ইলেকট্রিক্যাল মেইনটেন্যান্স ওয়ার্কস", nameEn: "ইলেকট্রিক্যাল মেইনটেন্যান্স ওয়ার্কস" },
    { id: "english", nameBn: "English", nameEn: "English" },
    { id: "general-mechanics", nameBn: "জেনারেল মেকানিক্স", nameEn: "জেনারেল মেকানিক্স" },
    { id: "mathematics", nameBn: "গণিত", nameEn: "গণিত" },
    { id: "physics", nameBn: "পদার্থবিজ্ঞান", nameEn: "পদার্থবিজ্ঞান" },
    { id: "refrigeration-and-air-conditioning", nameBn: "রেফ্রিজারেশন অ্যান্ড এয়ার কন্ডিশনিং", nameEn: "রেফ্রিজারেশন অ্যান্ড এয়ার কন্ডিশনিং" },
  ],
  "technical:ssc-vocational": [
    { id: "agro-based-food", nameBn: "এগ্রোবেইজড ফুড", nameEn: "এগ্রোবেইজড ফুড" },
    { id: "apparel-manufacturing-basics", nameBn: "এপারেল ম্যানুফেকচারিং বেসিকস", nameEn: "এপারেল ম্যানুফেকচারিং বেসিকস" },
    { id: "architectural-drafting-with-cad", nameBn: "আর্কিটেকচারাল ড্রাফটিং উইথ ক্যাড", nameEn: "আর্কিটেকচারাল ড্রাফটিং উইথ ক্যাড" },
    { id: "automobile-and-auto-electric-basics", nameBn: "অটোমোবাইল অ্যান্ড অটো-ইলেকট্রিক বেসিকস", nameEn: "অটোমোবাইল অ্যান্ড অটো-ইলেকট্রিক বেসিকস" },
    { id: "automotive", nameBn: "অটোমোটিভ", nameEn: "অটোমোটিভ" },
    { id: "bangla", nameBn: "বাংলা", nameEn: "বাংলা" },
    { id: "bangladesh-and-global-studies", nameBn: "বাংলাদেশ ও বিশ্বপরিচয়", nameEn: "বাংলাদেশ ও বিশ্বপরিচয়" },
    { id: "bee-keeping", nameBn: "বি কিপিং", nameEn: "বি কিপিং" },
    { id: "building-maintenance", nameBn: "বিল্ডিং মেইনটেন্যান্স", nameEn: "বিল্ডিং মেইনটেন্যান্স" },
    { id: "carpentry", nameBn: "কার্পেন্ট্রি", nameEn: "কার্পেন্ট্রি" },
    { id: "chemistry", nameBn: "রসায়ন", nameEn: "রসায়ন" },
    { id: "civil-construction", nameBn: "সিভিল কনস্ট্রাকশন", nameEn: "সিভিল কনস্ট্রাকশন" },
    { id: "civil-construction-and-safety", nameBn: "সিভিল কন্সট্রাকশন অ্যান্ড সেফটি", nameEn: "সিভিল কন্সট্রাকশন অ্যান্ড সেফটি" },
    { id: "civil-drafting-with-cad", nameBn: "সিভিল ড্রাফটিং উইথ ক্যাড", nameEn: "সিভিল ড্রাফটিং উইথ ক্যাড" },
    { id: "computer-and-information-technology", nameBn: "কম্পিউটার ও তথ্যপ্রযুক্তি", nameEn: "কম্পিউটার ও তথ্যপ্রযুক্তি" },
    { id: "computer-application", nameBn: "কম্পিউটার অ্যাপ্লিকেশন", nameEn: "কম্পিউটার অ্যাপ্লিকেশন" },
    { id: "dairy", nameBn: "ডেইরি", nameEn: "ডেইরি" },
    { id: "dress-making", nameBn: "ড্রেস মেকিং", nameEn: "ড্রেস মেকিং" },
    { id: "dyeing-printing-and-finishing", nameBn: "ডাইং, প্রিন্টিং অ্যান্ড ফিনিশিং", nameEn: "ডাইং, প্রিন্টিং অ্যান্ড ফিনিশিং" },
    { id: "electrical-maintenance-works", nameBn: "ইলেকট্রিক্যাল মেইনটেন্যান্স ওয়ার্কস", nameEn: "ইলেকট্রিক্যাল মেইনটেন্যান্স ওয়ার্কস" },
    { id: "english", nameBn: "English", nameEn: "English" },
    { id: "farm-machinery", nameBn: "ফার্ম মেশিনারি", nameEn: "ফার্ম মেশিনারি" },
    { id: "fish-culture-and-breeding", nameBn: "ফিস কালচার অ্যান্ড ব্রিডিং", nameEn: "ফিস কালচার অ্যান্ড ব্রিডিং" },
    { id: "food-processing-and-preservation", nameBn: "ফুড প্রসেসিং অ্যান্ড প্রিজারভেশন", nameEn: "ফুড প্রসেসিং অ্যান্ড প্রিজারভেশন" },
    { id: "fruit-and-vegetable-cultivation", nameBn: "ফুট অ্যান্ড ভেজিটেবল কাল্টিভেশন", nameEn: "ফুট অ্যান্ড ভেজিটেবল কাল্টিভেশন" },
    { id: "garment-finishing", nameBn: "গার্মেন্ট ফিনিশিং", nameEn: "গার্মেন্ট ফিনিশিং" },
    { id: "general-electrical-works", nameBn: "জেনারেল ইলেকট্রিক্যাল ওয়ার্কস", nameEn: "জেনারেল ইলেকট্রিক্যাল ওয়ার্কস" },
    { id: "general-electronics", nameBn: "জেনারেল ইলেকট্রনিক্স", nameEn: "জেনারেল ইলেকট্রনিক্স" },
    { id: "general-mechanics", nameBn: "জেনারেল মেকানিক্স", nameEn: "জেনারেল মেকানিক্স" },
    { id: "horticulture", nameBn: "হর্টিকালচার", nameEn: "হর্টিকালচার" },
    { id: "it-support-and-iot-basics", nameBn: "আইটি সাপোর্ট অ্যান্ড আইওটি বেসিকস", nameEn: "আইটি সাপোর্ট অ্যান্ড আইওটি বেসিকস" },
    { id: "knitting", nameBn: "নিটিং", nameEn: "নিটিং" },
    { id: "leather-goods", nameBn: "লেদার গুডস", nameEn: "লেদার গুডস" },
    { id: "livestock-rearing-and-farming", nameBn: "লাইভস্টক রিয়ারিং অ্যান্ড ফার্মিং", nameEn: "লাইভস্টক রিয়ারিং অ্যান্ড ফার্মিং" },
    { id: "machine-operation-basics", nameBn: "মেশিন অপারেশন বেসিকস", nameEn: "মেশিন অপারেশন বেসিকস" },
    { id: "machine-tools-operation", nameBn: "মেশিন টুলস অপারেশন", nameEn: "মেশিন টুলস অপারেশন" },
    { id: "masonry", nameBn: "মেসনরি", nameEn: "মেসনরি" },
    { id: "mathematics", nameBn: "গণিত", nameEn: "গণিত" },
    { id: "mechanical-drafting-with-cad", nameBn: "মেকানিক্যাল ড্রাফটিং উইথ ক্যাড", nameEn: "মেকানিক্যাল ড্রাফটিং উইথ ক্যাড" },
    { id: "painting", nameBn: "পেইন্টিং", nameEn: "পেইন্টিং" },
    { id: "patient-care-technique", nameBn: "পেশেন্ট কেয়ার টেকনিক", nameEn: "পেশেন্ট কেয়ার টেকনিক" },
    { id: "physics", nameBn: "পদার্থবিজ্ঞান", nameEn: "পদার্থবিজ্ঞান" },
    { id: "plumbing-and-pipe-fitting", nameBn: "প্লাম্বিং অ্যান্ড পাইপ ফিটিং", nameEn: "প্লাম্বিং অ্যান্ড পাইপ ফিটিং" },
    { id: "poultry-rearing-and-farming", nameBn: "পোল্ট্রি রিয়ারিং অ্যান্ড ফার্মিং", nameEn: "পোল্ট্রি রিয়ারিং অ্যান্ড ফার্মিং" },
    { id: "refrigeration-and-air-conditioning", nameBn: "রেফ্রিজারেশন অ্যান্ড এয়ার কন্ডিশনিং", nameEn: "রেফ্রিজারেশন অ্যান্ড এয়ার কন্ডিশনিং" },
    { id: "religion-and-moral-education", nameBn: "ধর্ম ও নৈতিক শিক্ষা — ইসলাম", nameEn: "ধর্ম ও নৈতিক শিক্ষা — ইসলাম" },
    { id: "secretarial-science", nameBn: "সেক্রেটারিয়াল সায়েন্স", nameEn: "সেক্রেটারিয়াল সায়েন্স" },
    { id: "self-employment-and-business-ventures", nameBn: "আত্মকর্মসংস্থান ও ব্যবসায় উদ্যোগ", nameEn: "আত্মকর্মসংস্থান ও ব্যবসায় উদ্যোগ" },
    { id: "shrimp-culture-and-breeding", nameBn: "শ্রীম্প কালচার অ্যান্ড ব্রিডিং", nameEn: "শ্রীম্প কালচার অ্যান্ড ব্রিডিং" },
    { id: "tourism-and-hospitality", nameBn: "ট্যুরিজম অ্যান্ড হসপিটালিটি", nameEn: "ট্যুরিজম অ্যান্ড হসপিটালিটি" },
    { id: "weaving", nameBn: "উইভিং", nameEn: "উইভিং" },
    { id: "welding-and-fabrication", nameBn: "ওয়েল্ডিং অ্যান্ড ফেব্রিকেশন", nameEn: "ওয়েল্ডিং অ্যান্ড ফেব্রিকেশন" },
    { id: "wood-working", nameBn: "উড ওয়ার্কিং", nameEn: "উড ওয়ার্কিং" },
  ],
};

/** Map a stored QPG classId to its current id. Only the pre-rename
 *  'honours' id maps anywhere (to 'bcs-english', 30 Nov 2026); every
 *  other id passes through unchanged. Applied by generalBand(),
 *  qpgLevelFor() and qpgChaptersFor() so old saved drafts, prefill
 *  links and Firestore-cached chapter keys keep working. */
export function normalizeQpgClassId(classId: string): string {
  if (classId === 'honours') return 'bcs-english';
  // Pre-batch-3 single Ebtedayi level (held no questions) → Class 5.
  if (classId === 'ebtedayi') return 'ebtedayi-5';
  return classId;
}

function generalBand(classId: string): string {
  if (normalizeQpgClassId(classId) === 'bcs-english') return 'bcs-english';
  const n = Number(classId.replace('class-', ''));
  if (n >= 1 && n <= 2) return '1-2';
  if (n >= 3 && n <= 5) return '3-5';
  if (n >= 6 && n <= 8) return '6-8';
  if (n >= 9 && n <= 10) return '9-10';
  return '11-12';
}

/** Level-aware step 2 (pattern 3, sprint 26 Nov 2026 — the
 *  competitor's /create step 2 differs by level):
 *  - primary (Ebtedayi only, since Class 3–5 were removed
 *    27 Nov 2026): term choice only — প্রথম / দ্বিতীয় / তৃতীয়
 *    প্রান্তিক; no question-type choice.
 *  - secondary (Class 6–12, Dakhil, Alim): exam kind (অর্ধবার্ষিক /
 *    বার্ষিক) + question kind (MCQ / সৃজনশীল / সমন্বিত).
 *  - tertiary (BCS English): question kind only — BCS English
 *    questions are neither প্রান্তিক nor অর্ধবার্ষিক/বার্ষিক, so no
 *    exam-kind or term choice is invented for them.
 *  - job: the Job & Admission track has its own exam-preset flow. */
export type QpgLevel = 'primary' | 'secondary' | 'tertiary' | 'job';

export function qpgLevelFor(stream: QpgStream, classId: string): QpgLevel {
  if (stream === 'job_admission') return 'job';
  if (stream === 'madrasah') {
    return classId.startsWith('ebtedayi') ? 'primary' : 'secondary';
  }
  if (stream === 'technical') return 'secondary';
  if (normalizeQpgClassId(classId) === 'bcs-english') return 'tertiary';
  const n = Number(classId.replace('class-', ''));
  if (n >= 1 && n <= 5) return 'primary';
  return 'secondary';
}

export function qpgClassesFor(stream: QpgStream): QpgClassLevel[] {
  if (stream === 'general') return QPG_GENERAL_CLASSES;
  if (stream === 'madrasah') return QPG_MADRASAH_LEVELS;
  if (stream === 'technical') return QPG_TECHNICAL_LEVELS;
  return []; // job_admission uses exam presets, not classes.
}

export function qpgSubjectsFor(stream: QpgStream, classId: string): QpgSubject[] {
  if (stream === 'general') return GENERAL_SUBJECTS_BY_BAND[generalBand(classId)] ?? [];
  if (stream === 'madrasah' || stream === 'technical') {
    return LIBRARY_SUBJECTS_BY_LEVEL[`${stream}:${classId}`] ?? [];
  }
  return [];
}
