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
export type QpgStream = 'general' | 'madrasah' | 'job_admission';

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
  { id: 'job_admission', nameBn: 'চাকরি ও ভর্তি কোচিং', nameEn: 'Job & Admission Coaching' },
];

export const QPG_GENERAL_CLASSES: QpgClassLevel[] = [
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
  { id: 'ebtedayi', nameBn: 'ইবতেদায়ী', nameEn: 'Ebtedayi' },
  { id: 'dakhil', nameBn: 'দাখিল', nameEn: 'Dakhil' },
  { id: 'alim', nameBn: 'আলিম', nameEn: 'Alim' },
];

/** Standard NCTB subject names per class band. These are subject
 *  NAMES only — listing a subject never implies verified questions
 *  exist for it; chaptersFor() is the source of truth for coverage. */
const GENERAL_SUBJECTS_BY_BAND: Record<string, QpgSubject[]> = {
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

const MADRASAH_SUBJECTS: QpgSubject[] = [
  { id: 'quran', nameBn: 'কুরআন মাজিদ', nameEn: 'Quran Majid' },
  { id: 'arabic', nameBn: 'আরবি', nameEn: 'Arabic' },
  { id: 'bangla', nameBn: 'বাংলা', nameEn: 'Bangla' },
  { id: 'english', nameBn: 'English', nameEn: 'English' },
  { id: 'math', nameBn: 'গণিত', nameEn: 'Mathematics' },
  { id: 'fiqh', nameBn: 'ফিকহ', nameEn: 'Fiqh' },
];

/** Map a stored QPG classId to its current id. Only the pre-rename
 *  'honours' id maps anywhere (to 'bcs-english', 30 Nov 2026); every
 *  other id passes through unchanged. Applied by generalBand(),
 *  qpgLevelFor() and qpgChaptersFor() so old saved drafts, prefill
 *  links and Firestore-cached chapter keys keep working. */
export function normalizeQpgClassId(classId: string): string {
  return classId === 'honours' ? 'bcs-english' : classId;
}

function generalBand(classId: string): string {
  if (normalizeQpgClassId(classId) === 'bcs-english') return 'bcs-english';
  const n = Number(classId.replace('class-', ''));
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
    return classId === 'ebtedayi' ? 'primary' : 'secondary';
  }
  if (normalizeQpgClassId(classId) === 'bcs-english') return 'tertiary';
  return 'secondary'; // general stream is Class 6+ only now
}

export function qpgClassesFor(stream: QpgStream): QpgClassLevel[] {
  if (stream === 'general') return QPG_GENERAL_CLASSES;
  if (stream === 'madrasah') return QPG_MADRASAH_LEVELS;
  return []; // job_admission uses exam presets, not classes.
}

export function qpgSubjectsFor(stream: QpgStream, classId: string): QpgSubject[] {
  if (stream === 'general') return GENERAL_SUBJECTS_BY_BAND[generalBand(classId)] ?? [];
  if (stream === 'madrasah') return MADRASAH_SUBJECTS;
  return [];
}
