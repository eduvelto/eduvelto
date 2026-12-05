// Eduvelto — Admission unit profile data (5 Dec 2026, owner order).
//
// The NEW admission template (AdmissionUnitPage) reads one profile per
// unit key ('du/ka', 'medical/mbbs', ...). Every number here comes from
// a real source — an official circular, an admission bank SHOW-DOC, or
// an already-verified in-repo pattern — and carries its source string.
// A field that is NOT verified is simply absent: the template omits
// it and keeps the existing "not verified" notice for that field only.
// NOTHING is invented: no guessed seats, GPA rules, cut-marks or
// question counts. Cut-marks are approximate by the owner's explicit
// order and are labelled "আনুমানিক" with their year on the page.
//
// Verified so far:
// - du/ka: DU Science Unit circular 2025-26 (see DuKaPatternSection in
//   src/pages/AdmissionUnitPage.tsx and the DU bank SHOW-DOC).
// - nursing/bsc + nursing/diploma: BNMC circular 2025-26 (7 Jan 2026),
//   see src/lib/nursingAdmission.ts. NOTE from that file: seat counts
//   conflict across sources (BSc 1,280 vs 1,505), so NO seat count is
//   published for nursing; negative marking is NOT stated in the
//   circular, so negativeMarking is null (never −0.25).

export interface AdmissionSubjectExtra {
  /** NCTB chapter count for this subject — verified only. */
  chapters?: number;
  /** Typical questions from this subject in this unit's exam —
   *  verified only (from the official marks split). */
  typicalQuestions?: number;
  /**
   * Note shown on the subject card instead of (or under) the counts
   * — e.g. Nursing BSc: Biology/Physics/Chemistry are one shared
   * 40-mark Science block, not 40 each.
   */
  noteBn?: string;
  noteEn?: string;
}

export interface AdmissionMarksRow {
  bn: string;
  en: string;
  marks: number;
}

export interface AdmissionGpaRule {
  /** Minimum SSC GPA to apply (verified only). */
  minSsc?: number;
  /** Minimum HSC GPA to apply (verified only). */
  minHsc?: number;
  /** Minimum SSC + HSC total GPA to apply (verified only). */
  minTotal?: number;
  /**
   * GPA-marks multipliers, e.g. DU: SSC × 2, HSC × 2. Absent when
   * the circular gives minima but NO GPA-marks formula (GST,
   * Agriculture): the checker then gives a verdict only, no marks.
   * When multipliers are absent but minima are also absent (DU Kha/
   * Ga — group-dependent minima), the checker gives marks only.
   */
  sscMultiplier?: number;
  hscMultiplier?: number;
  /** Maximum marks obtainable from GPA. */
  maxGpaMarks?: number;
  formulaBn?: string;
  formulaEn?: string;
  /** Extra eligibility note (e.g. subject-specific GPA minimum). */
  noteBn?: string;
  noteEn?: string;
}

export interface AdmissionCutMark {
  year: number;
  /** Reported cut-mark value (approximate — labelled so on the page). */
  value: number;
  outOf: number;
  sourceBn: string;
  sourceEn: string;
}

export interface AdmissionUnitProfile {
  /** Route key: '<institution>/<unit>'. */
  key: string;
  /** Total seats — verified only, with the session it applies to. */
  seats?: number;
  seatsSession?: string;
  totalMarks?: number;
  timeMinutes?: number;
  /**
   * Negative marking per wrong MCQ. null = the circular does not
   * state any deduction (shown as "বিজ্ঞপ্তিতে উল্লেখ নেই");
   * undefined = unverified (field omitted).
   */
  negativeMarking?: number | null;
  /**
   * Rate-based negative marking that cannot be expressed as a flat
   * number (RUET 2025-26: 25% of the question's marks per wrong
   * answer). Shown in the FAQ and the pattern section instead of
   * the flat-number stat; never both at once.
   */
  negativeMarkingNoteBn?: string;
  negativeMarkingNoteEn?: string;
  passMark?: number;
  /** Second-time (2nd Time) candidates allowed. */
  secondTime?: boolean;
  /** Division-change (বিভাগ পরিবর্তন) candidates allowed. */
  divisionChange?: boolean;
  gpaRule?: AdmissionGpaRule;
  /**
   * Plain-text eligibility statement, used by the FAQ when the unit
   * has NO GPA-marks formula and no checker (BUET: eligibility is
   * per-exam/per-subject GPA minimums + shortlisting, not a formula).
   */
  eligibilityNoteBn?: string;
  eligibilityNoteEn?: string;
  /** Per-subject extras, keyed by the subject's English name from
   *  ADMISSION_STRUCTURE. Subjects without an entry show name only. */
  subjectExtras?: Record<string, AdmissionSubjectExtra>;
  mcqMarks?: AdmissionMarksRow[];
  writtenMarks?: AdmissionMarksRow[];
  /** Approximate cut-marks, last 3 years, real reported figures only. */
  cutMarks?: AdmissionCutMark[];
  /** ?exam= value for the practice-drafts question bank link. */
  examFilter?: string;
  /** Per-unit live model-test route (overrides /mock-exam). */
  mockPath?: string;
  /** Where the verified numbers come from (shown on the page). */
  sourceBn: string;
  sourceEn: string;
}

export const ADMISSION_UNIT_PROFILES: Record<string, AdmissionUnitProfile> = {
  // DU Ka — RECONCILED 5 Dec 2026 against the research pack
  // (render-check-2026-12-05-admission-template/admission-data-pack.json).
  // Confirmed: GPA minima 3.50/3.50/8.00 (duadmission.com + gradportalbd
  // 2026-27 eligibility table); secondTime NO; divisionChange YES —
  // Science Unit admits Humanities/Business HSC groups at 7.50 (each
  // 3.00) for LIMITED seats in selected departments. Physics chapters
  // are 21 (NCTB: 1st paper 10 + 2nd paper 11), NOT 20. Higher Math
  // chapter count is UNVERIFIED (no NCTB total confirmed) — omitted.
  // Seats: 1,851 vs ~1,891 conflict — omitted. Cut-marks: no real
  // reported figure — omitted.
  'du/ka': {
    key: 'du/ka',
    totalMarks: 100,
    timeMinutes: 90,
    negativeMarking: 0.25,
    passMark: 40,
    secondTime: false,
    divisionChange: true,
    gpaRule: {
      minSsc: 3.5,
      minHsc: 3.5,
      minTotal: 8,
      sscMultiplier: 2,
      hscMultiplier: 2,
      maxGpaMarks: 20,
      formulaBn: 'এসএসসি GPA × ২ + এইচএসসি GPA × ২ (সর্বোচ্চ ২০)',
      formulaEn: 'SSC GPA × 2 + HSC GPA × 2 (max 20)',
    },
    subjectExtras: {
      Physics: { chapters: 21, typicalQuestions: 15 },
      Chemistry: { chapters: 10, typicalQuestions: 15 },
      Mathematics: { typicalQuestions: 15 },
      Biology: { chapters: 24, typicalQuestions: 15 },
    },
    mcqMarks: [
      { bn: 'পদার্থবিজ্ঞান (আবশ্যিক)', en: 'Physics (compulsory)', marks: 15 },
      { bn: 'রসায়ন (আবশ্যিক)', en: 'Chemistry (compulsory)', marks: 15 },
      { bn: 'উচ্চতর গণিত / জীববিজ্ঞান / বাংলা / ইংরেজি (যেকোনো ২টি)', en: 'Higher Mathematics / Biology / Bangla / English (choose 2)', marks: 15 },
      { bn: 'উচ্চতর গণিত / জীববিজ্ঞান / বাংলা / ইংরেজি (যেকোনো ২টি)', en: 'Higher Mathematics / Biology / Bangla / English (choose 2)', marks: 15 },
    ],
    writtenMarks: [
      { bn: 'পদার্থবিজ্ঞান', en: 'Physics', marks: 10 },
      { bn: 'রসায়ন', en: 'Chemistry', marks: 10 },
      { bn: 'গণিত', en: 'Mathematics', marks: 10 },
      { bn: 'জীববিজ্ঞান / বাংলা / ইংরেজি', en: 'Biology / Bangla / English', marks: 10 },
    ],
    examFilter: 'DU',
    sourceBn: 'ঢাকা বিশ্ববিদ্যালয়, কেন্দ্রীয় ভর্তি অফিস — বিজ্ঞান ইউনিট ভর্তি পরীক্ষা ২০২৫–২৬ (পরীক্ষা ১২ ডিসেম্বর ২০২৬, ধরন অপরিবর্তিত)।',
    sourceEn: 'University of Dhaka, Central Admission Office — Science Unit admission test 2025–26 (test 12 December 2026, pattern unchanged).',
  },
  'nursing/bsc': {
    key: 'nursing/bsc',
    totalMarks: 100,
    timeMinutes: 75,
    negativeMarking: null,
    passMark: 40,
    secondTime: true,
    divisionChange: false,
    gpaRule: {
      minSsc: 3,
      minHsc: 3,
      minTotal: 6.5,
      sscMultiplier: 5,
      hscMultiplier: 5,
      maxGpaMarks: 50,
      formulaBn: 'এসএসসি GPA × ৫ + এইচএসসি GPA × ৫ (সর্বোচ্চ ৫০)',
      formulaEn: 'SSC GPA × 5 + HSC GPA × 5 (max 50)',
      noteBn: 'এইচএসসি জীববিজ্ঞানে GPA ন্যূনতম ২.৫০ লাগে।',
      noteEn: 'HSC Biology GPA must be at least 2.50.',
    },
    // Science block: Biology + Physics + Chemistry TOGETHER are
    // 40 marks — never 40 each. The note carries that on each card.
    subjectExtras: {
      Bangla: { typicalQuestions: 15 },
      English: { typicalQuestions: 20 },
      Mathematics: { typicalQuestions: 10 },
      Biology: {
        noteBn: 'বিজ্ঞান ব্লকের অংশ — জীববিজ্ঞান + পদার্থবিজ্ঞান + রসায়ন একসাথে ৪০ নম্বর।',
        noteEn: 'Part of the Science block — Biology + Physics + Chemistry together are 40 marks.',
      },
      Physics: {
        noteBn: 'বিজ্ঞান ব্লকের অংশ — জীববিজ্ঞান + পদার্থবিজ্ঞান + রসায়ন একসাথে ৪০ নম্বর।',
        noteEn: 'Part of the Science block — Biology + Physics + Chemistry together are 40 marks.',
      },
      Chemistry: {
        noteBn: 'বিজ্ঞান ব্লকের অংশ — জীববিজ্ঞান + পদার্থবিজ্ঞান + রসায়ন একসাথে ৪০ নম্বর।',
        noteEn: 'Part of the Science block — Biology + Physics + Chemistry together are 40 marks.',
      },
      'General Knowledge': { typicalQuestions: 15 },
    },
    examFilter: 'Nursing',
    mockPath: '/admissions/nursing/mock?course=bsc',
    mcqMarks: [
      { bn: 'বাংলা', en: 'Bangla', marks: 15 },
      { bn: 'ইংরেজি', en: 'English', marks: 20 },
      { bn: 'গণিত', en: 'Mathematics', marks: 10 },
      { bn: 'বিজ্ঞান (জীববিজ্ঞান + পদার্থবিজ্ঞান + রসায়ন)', en: 'Science (Biology + Physics + Chemistry)', marks: 40 },
      { bn: 'সাধারণ জ্ঞান', en: 'General Knowledge', marks: 15 },
    ],
    sourceBn: 'BNMC নার্সিং ও মিডওয়াইফারি ভর্তি বিজ্ঞপ্তি ২০২৫–২৬ (৭ জানুয়ারি ২০২৬)।',
    sourceEn: 'BNMC Nursing & Midwifery Admission Circular 2025–26 (7 January 2026).',
  },
  'nursing/diploma': {
    key: 'nursing/diploma',
    totalMarks: 100,
    timeMinutes: 75,
    negativeMarking: null,
    passMark: 40,
    secondTime: true,
    divisionChange: true,
    gpaRule: {
      minSsc: 2.5,
      minHsc: 2.5,
      minTotal: 6,
      sscMultiplier: 5,
      hscMultiplier: 5,
      maxGpaMarks: 50,
      formulaBn: 'এসএসসি GPA × ৫ + এইচএসসি GPA × ৫ (সর্বোচ্চ ৫০)',
      formulaEn: 'SSC GPA × 5 + HSC GPA × 5 (max 50)',
    },
    subjectExtras: {
      Bangla: { typicalQuestions: 20 },
      English: { typicalQuestions: 20 },
      Mathematics: { typicalQuestions: 10 },
      'General Science': { typicalQuestions: 30 },
      'General Knowledge': { typicalQuestions: 20 },
    },
    examFilter: 'Nursing',
    mockPath: '/admissions/nursing/mock?course=diploma',
    mcqMarks: [
      { bn: 'বাংলা', en: 'Bangla', marks: 20 },
      { bn: 'ইংরেজি', en: 'English', marks: 20 },
      { bn: 'গণিত', en: 'Mathematics', marks: 10 },
      { bn: 'সাধারণ বিজ্ঞান', en: 'General Science', marks: 30 },
      { bn: 'সাধারণ জ্ঞান', en: 'General Knowledge', marks: 20 },
    ],
    sourceBn: 'BNMC নার্সিং ও মিডওয়াইফারি ভর্তি বিজ্ঞপ্তি ২০২৫–২৬ (৭ জানুয়ারি ২০২৬)।',
    sourceEn: 'BNMC Nursing & Midwifery Admission Circular 2025–26 (7 January 2026).',
  },
  // DU Kha — research pack 5 Dec 2026. Core pattern from
  // gradportalbd.com + duadmission.com 2026-27 eligibility table
  // (official circular PDF could not be read directly in this
  // pass). Marks table is secondary-only AND the in-repo page
  // marks Kha UNVERIFIED — OMITTED. GPA formula is the DU-wide
  // rule; minima are group-dependent, so the checker gives GPA
  // marks only, no verdict.
  'du/kha': {
    key: 'du/kha',
    seats: 2934,
    seatsSession: '২০২৫–২৬',
    totalMarks: 100,
    timeMinutes: 90,
    negativeMarking: 0.25,
    passMark: 40,
    secondTime: false,
    divisionChange: true,
    gpaRule: {
      sscMultiplier: 2,
      hscMultiplier: 2,
      maxGpaMarks: 20,
      formulaBn: 'এসএসসি GPA × ২ + এইচএসসি GPA × ২ (সর্বোচ্চ ২০)',
      formulaEn: 'SSC GPA × 2 + HSC GPA × 2 (max 20)',
      noteBn: 'ন্যূনতম GPA HSC গ্রুপভেদে আলাদা — মানবিক/ব্যবসায় ৭.৫০ (প্রতিটিতে ৩.০০), বিজ্ঞান ৮.০০ (প্রতিটিতে ৩.৫০)। আবেদনের আগে সার্কুলার দেখুন।',
      noteEn: 'Minimum GPA depends on the HSC group — Humanities/Business 7.50 (3.00 each), Science 8.00 (3.50 each). See the circular before applying.',
    },
    examFilter: 'DU',
    sourceBn: 'gradportalbd.com ও duadmission.com-এর ২০২৬–২৭ সার্কুলার-ভিত্তিক তথ্য (অফিসিয়াল সার্কুলার PDF সরাসরি পড়া যায়নি); নম্বর-বণ্টন যাচাই হয়নি।',
    sourceEn: '2026–27 circular-based information from gradportalbd.com and duadmission.com (the official circular PDF could not be read directly); mark distribution not verified.',
  },
  // DU Ga — same sourcing as Kha. Science/Humanities streams sit
  // a SEPARATE paper (ICT + Maths/Statistics/Economics) — the
  // Business-stream marks table is secondary-only, so omitted.
  'du/ga': {
    key: 'du/ga',
    seats: 1050,
    seatsSession: '২০২৫–২৬',
    totalMarks: 100,
    timeMinutes: 90,
    negativeMarking: 0.25,
    passMark: 40,
    secondTime: false,
    divisionChange: true,
    gpaRule: {
      sscMultiplier: 2,
      hscMultiplier: 2,
      maxGpaMarks: 20,
      formulaBn: 'এসএসসি GPA × ২ + এইচএসসি GPA × ২ (সর্বোচ্চ ২০)',
      formulaEn: 'SSC GPA × 2 + HSC GPA × 2 (max 20)',
      noteBn: 'ন্যূনতম GPA HSC গ্রুপভেদে আলাদা — ব্যবসায়/মানবিক ৭.৫০ (প্রতিটিতে ৩.০০), বিজ্ঞান ৮.০০ (প্রতিটিতে ৩.৫০)। বিজ্ঞান ও মানবিক শাখার শিক্ষার্থীদের জন্য আলাদা প্রশ্নপত্র।',
      noteEn: 'Minimum GPA depends on the HSC group — Business/Humanities 7.50 (3.00 each), Science 8.00 (3.50 each). Science and Humanities candidates sit a separate question paper.',
    },
    examFilter: 'DU',
    sourceBn: 'gradportalbd.com, duadmission.com ও examresultbd.com-এর ২০২৬–২৭ সার্কুলার-ভিত্তিক তথ্য (অফিসিয়াল সার্কুলার PDF সরাসরি পড়া যায়নি); নম্বর-বণ্টন যাচাই হয়নি।',
    sourceEn: '2026–27 circular-based information from gradportalbd.com, duadmission.com and examresultbd.com (the official circular PDF could not be read directly); mark distribution not verified.',
  },
  // Medical MBBS — DGME circular 2026-27 (25 Nov 2026) + Medical
  // bank SHOW-DOC v2. CORRECTION from the pack: the old brief's
  // "SSC×10 + HSC×10" and the SHOW-DOC's "মেধা ৩০০" are BOTH
  // wrong — the circular says SSC×8 (max 40) + HSC×12 (max 60),
  // merit 200 (100 + 40 + 60).
  'medical/mbbs': {
    key: 'medical/mbbs',
    seats: 5270,
    seatsSession: '২০২৬–২৭ (সরকারি)',
    totalMarks: 100,
    timeMinutes: 75,
    negativeMarking: 0.25,
    passMark: 40,
    secondTime: true,
    divisionChange: false,
    gpaRule: {
      minTotal: 8.5,
      sscMultiplier: 8,
      hscMultiplier: 12,
      maxGpaMarks: 100,
      formulaBn: 'এসএসসি GPA × ৮ (সর্বোচ্চ ৪০) + এইচএসসি GPA × ১২ (সর্বোচ্চ ৬০)',
      formulaEn: 'SSC GPA × 8 (max 40) + HSC GPA × 12 (max 60)',
      noteBn: 'এইচএসসি জীববিজ্ঞানে GPA ন্যূনতম ৩.৫০ লাগে। দ্বিতীয়বার পরীক্ষার্থীদের মেধা থেকে ৩ নম্বর (সরকারি কলেজে ভর্তি থাকলে ৫ নম্বর) কাটা যায়।',
      noteEn: 'HSC Biology GPA must be at least 3.50. Second-time candidates lose 3 marks (5 if already admitted to a government college).',
    },
    subjectExtras: {
      Biology: { chapters: 24, typicalQuestions: 30 },
      Chemistry: { chapters: 10, typicalQuestions: 25 },
      Physics: { chapters: 21, typicalQuestions: 15 },
      English: { typicalQuestions: 15 },
      'General Knowledge': { typicalQuestions: 15 },
    },
    mcqMarks: [
      { bn: 'জীববিজ্ঞান', en: 'Biology', marks: 30 },
      { bn: 'রসায়ন', en: 'Chemistry', marks: 25 },
      { bn: 'পদার্থবিজ্ঞান', en: 'Physics', marks: 15 },
      { bn: 'ইংরেজি', en: 'English', marks: 15 },
      { bn: 'সাধারণ জ্ঞান', en: 'General Knowledge', marks: 15 },
    ],
    examFilter: 'Medical',
    sourceBn: 'DGME মেডিকেল ভর্তি বিজ্ঞপ্তি ২০২৬–২৭ (২৫ নভেম্বর ২০২৬) ও মেডিকেল ভর্তি প্রশ্নব্যাংক SHOW-DOC।',
    sourceEn: 'DGME Medical Admission Circular 2026–27 (25 November 2026) and the Medical admission question-bank SHOW-DOC.',
  },
  // Medical BDS — same paper, same pattern, same GPA rule as MBBS
  // (DGME circular 2026-27). Seats differ: 545 government.
  // BDS cut-marks must NEVER be copied from MBBS.
  'medical/bds': {
    key: 'medical/bds',
    seats: 545,
    seatsSession: '২০২৬–২৭ (সরকারি)',
    totalMarks: 100,
    timeMinutes: 75,
    negativeMarking: 0.25,
    passMark: 40,
    secondTime: true,
    divisionChange: false,
    gpaRule: {
      minTotal: 8.5,
      sscMultiplier: 8,
      hscMultiplier: 12,
      maxGpaMarks: 100,
      formulaBn: 'এসএসসি GPA × ৮ (সর্বোচ্চ ৪০) + এইচএসসি GPA × ১২ (সর্বোচ্চ ৬০)',
      formulaEn: 'SSC GPA × 8 (max 40) + HSC GPA × 12 (max 60)',
      noteBn: 'এইচএসসি জীববিজ্ঞানে GPA ন্যূনতম ৩.৫০ লাগে। MBBS-এর সঙ্গে একই প্রশ্নপত্র।',
      noteEn: 'HSC Biology GPA must be at least 3.50. Same question paper as MBBS.',
    },
    subjectExtras: {
      Biology: { chapters: 24, typicalQuestions: 30 },
      Chemistry: { chapters: 10, typicalQuestions: 25 },
      Physics: { chapters: 21, typicalQuestions: 15 },
      English: { typicalQuestions: 15 },
      'General Knowledge': { typicalQuestions: 15 },
    },
    mcqMarks: [
      { bn: 'জীববিজ্ঞান', en: 'Biology', marks: 30 },
      { bn: 'রসায়ন', en: 'Chemistry', marks: 25 },
      { bn: 'পদার্থবিজ্ঞান', en: 'Physics', marks: 15 },
      { bn: 'ইংরেজি', en: 'English', marks: 15 },
      { bn: 'সাধারণ জ্ঞান', en: 'General Knowledge', marks: 15 },
    ],
    examFilter: 'Medical',
    sourceBn: 'DGME মেডিকেল ভর্তি বিজ্ঞপ্তি ২০২৬–২৭ (২৫ নভেম্বর ২০২৬) — MBBS ও BDS একই প্রশ্নপত্র।',
    sourceEn: 'DGME Medical Admission Circular 2026–27 (25 November 2026) — MBBS and BDS share one question paper.',
  },
  // BUET — research pack 5 Dec 2026. Seats + eligibility verified;
  // total marks (400 vs 600) and time (120 vs 180 min) CONFLICT
  // across sources, and the Module A per-subject split is contested
  // — all three are OMITTED. No GPA marks in the merit score, so
  // NO GPA checker; eligibility lives in the FAQ note instead.
  'engineering/buet': {
    key: 'engineering/buet',
    seats: 1309,
    seatsSession: '২০২৫–২৬',
    negativeMarking: null,
    secondTime: false,
    divisionChange: false,
    eligibilityNoteBn: 'SSC GPA ন্যূনতম ৪.০০, HSC GPA ৫.০০ এবং গণিত, পদার্থবিজ্ঞান ও রসায়ন — প্রতিটিতে GP ৫.০০ লাগে। HSC নম্বরের ভিত্তিতে সেরা ~১০,০০০ জনকে লিখিত পরীক্ষার জন্য বাছাই করা হয়। মেধাতালিকা লিখিত পরীক্ষার নম্বরে হয় — GPA থেকে নম্বর যোগ হয় না।',
    eligibilityNoteEn: 'SSC GPA at least 4.00, HSC GPA 5.00, and GP 5.00 in each of Mathematics, Physics and Chemistry. About the top 10,000 applicants are shortlisted for the written test on HSC marks. The merit list is by written-test score — no GPA marks are added.',
    examFilter: 'Engineering',
    sourceBn: 'BUET ভর্তি তথ্য ২০২৫–২৬ (eduboardresults.com, universityadmissionbd.com, open-exam-prep.com) — মোট নম্বর ও সময় নিয়ে সূত্রগুলোতে মতভেদ আছে, তাই ওই দুটি ক্ষেত্র দেখানো হয়নি।',
    sourceEn: 'BUET admission information 2025–26 (eduboardresults.com, universityadmissionbd.com, open-exam-prep.com) — sources disagree on total marks and duration, so those two fields are not shown.',
  },
  // CKRUET — split 5 Dec 2026 (owner decision, option ক): no
  // combined CKRUET test ran in 2025-26 — RUET, CUET and KUET
  // each ran their own test. The old /admissions/engineering/
  // ckruet route stays as a short explainer page linking to the
  // three (see AdmissionUnitPage), NOT as a unit profile — so
  // admissionUnitProfile('engineering/ckruet') is still null.
  // RUET — circular 2025-26 (admission.ruet.ac.bd) + news
  // reports (digibanglatech.news, eduboardresults.com,
  // gstadmissions.com — all agreeing on dates, marks split and
  // the 25% rule). Ka 400 MCQ (Math/Physics/Chem 120 each,
  // English 40), 2h 30m, test 22 Jan 2026; Kha +200 drawing.
  // Seats 1,235 (1,230 general + 5 reserved). Pass mark: NOT
  // found in any circular summary — OMITTED. Cut-marks: none
  // verified — omitted. 2nd Time: not verified — omitted.
  'engineering/ruet': {
    key: 'engineering/ruet',
    seats: 1235,
    seatsSession: '২০২৫–২৬',
    totalMarks: 400,
    timeMinutes: 150,
    negativeMarkingNoteBn: 'ভুল উত্তরে প্রশ্নের নম্বরের ২৫% কাটা যায়।',
    negativeMarkingNoteEn: '25% of the question’s marks are deducted per wrong answer.',
    divisionChange: false,
    eligibilityNoteBn: 'এসএসসি GPA ন্যূনতম ৪.০০ (২০২২/২০২৩ সালে পাস) ও এইচএসসি ২০২৫ — গণিত, পদার্থবিজ্ঞান ও রসায়নে মোট GP ন্যূনতম ১৪.০০ লাগে।',
    eligibilityNoteEn: 'SSC GPA at least 4.00 (passed 2022/2023) and HSC 2025 — combined GP of at least 14.00 in Mathematics, Physics and Chemistry.',
    subjectExtras: {
      Physics: { typicalQuestions: 20 },
      Chemistry: { typicalQuestions: 20 },
      Mathematics: { typicalQuestions: 20 },
      English: { typicalQuestions: 20 },
    },
    mcqMarks: [
      { bn: 'গণিত', en: 'Mathematics', marks: 120 },
      { bn: 'পদার্থবিজ্ঞান', en: 'Physics', marks: 120 },
      { bn: 'রসায়ন', en: 'Chemistry', marks: 120 },
      { bn: 'ইংরেজি', en: 'English', marks: 40 },
    ],
    examFilter: 'Engineering',
    sourceBn: 'RUET ভর্তি বিজ্ঞপ্তি ২০২৫–২৬ (admission.ruet.ac.bd) ও সংবাদ প্রতিবেদন (digibanglatech.news, eduboardresults.com)।',
    sourceEn: 'RUET Admission Circular 2025–26 (admission.ruet.ac.bd) and news reports (digibanglatech.news, eduboardresults.com).',
  },
  // CUET — circular 2025-26 (admissioncuet.ac.bd) + circular
  // summaries (eduboardresults.com, admissionwar.com,
  // resultamar.com, resultbangladesh.com — all agreeing on
  // dates, the 500-mark MCQ split and the seat total). Group A
  // 500 MCQ (Math/Physics/Chem 150 each, English 50), test 17
  // Jan 2026; Group B +200 freehand drawing, total 700. Seats
  // 931 = 920 general + 11 reserved. Negative marking: NOT
  // found in any circular summary — OMITTED. Pass mark: NOT
  // found — OMITTED. Cut-marks: none verified — omitted.
  // 2nd Time: not verified — omitted. The tentative 23 Jan 2027
  // test date for 2026-27 is UNVERIFIED — never published.
  'engineering/cuet': {
    key: 'engineering/cuet',
    seats: 931,
    seatsSession: '২০২৫–২৬',
    totalMarks: 500,
    timeMinutes: 150,
    divisionChange: false,
    eligibilityNoteBn: 'এসএসসি GPA ন্যূনতম ৪.০০ (২০২২/২০২৩ সালে পাস) ও এইচএসসি ২০২৫ — গণিত, পদার্থবিজ্ঞান ও রসায়নে GPA ১৪ এবং ইংরেজিতে GPA ৩.৫০ লাগে।',
    eligibilityNoteEn: 'SSC GPA at least 4.00 (passed 2022/2023) and HSC 2025 — GPA 14 in Mathematics, Physics and Chemistry, and GPA 3.50 in English.',
    subjectExtras: {
      Mathematics: { typicalQuestions: 15 },
      Physics: { typicalQuestions: 15 },
      Chemistry: { typicalQuestions: 15 },
      English: { typicalQuestions: 5 },
    },
    mcqMarks: [
      { bn: 'গণিত', en: 'Mathematics', marks: 150 },
      { bn: 'পদার্থবিজ্ঞান', en: 'Physics', marks: 150 },
      { bn: 'রসায়ন', en: 'Chemistry', marks: 150 },
      { bn: 'ইংরেজি', en: 'English', marks: 50 },
    ],
    examFilter: 'Engineering',
    sourceBn: 'CUET ভর্তি বিজ্ঞপ্তি ২০২৫–২৬ (admissioncuet.ac.bd) ও সার্কুলার-ভিত্তিক তথ্য (eduboardresults.com, admissionwar.com, resultamar.com)।',
    sourceEn: 'CUET Admission Circular 2025–26 (admissioncuet.ac.bd) and circular-based information (eduboardresults.com, admissionwar.com, resultamar.com).',
  },
  // KUET — circular 2025-26 (admission.kuet.ac.bd) + circular
  // summaries (gstadmissions.com, allresultbd.com,
  // universityadmissionbd.com — all agreeing on dates, the
  // 500-mark MCQ split and the 0.25 flat deduction). Ka 500 MCQ
  // (Math/Physics/Chem 150 each, English 50), 3 hours, test 15
  // Jan 2026; Kha +100 freehand drawing, total 600. Seats
  // 1,065 (5 reserved). Eligibility rule: NOT verified from
  // the sources checked — OMITTED. Pass mark: NOT found —
  // OMITTED. Cut-marks: none verified — omitted. 2nd Time:
  // not verified — omitted.
  'engineering/kuet': {
    key: 'engineering/kuet',
    seats: 1065,
    seatsSession: '২০২৫–২৬',
    totalMarks: 500,
    timeMinutes: 180,
    negativeMarking: 0.25,
    divisionChange: false,
    subjectExtras: {
      Mathematics: { typicalQuestions: 25 },
      Physics: { typicalQuestions: 25 },
      Chemistry: { typicalQuestions: 25 },
      English: { typicalQuestions: 25 },
    },
    mcqMarks: [
      { bn: 'গণিত', en: 'Mathematics', marks: 150 },
      { bn: 'পদার্থবিজ্ঞান', en: 'Physics', marks: 150 },
      { bn: 'রসায়ন', en: 'Chemistry', marks: 150 },
      { bn: 'ইংরেজি', en: 'English', marks: 50 },
    ],
    examFilter: 'Engineering',
    sourceBn: 'KUET ভর্তি বিজ্ঞপ্তি ২০২৫–২৬ (admission.kuet.ac.bd) ও সার্কুলার-ভিত্তিক তথ্য (gstadmissions.com, allresultbd.com, universityadmissionbd.com)।',
    sourceEn: 'KUET Admission Circular 2025–26 (admission.kuet.ac.bd) and circular-based information (gstadmissions.com, allresultbd.com, universityadmissionbd.com).',
  },
  // GST A — GST cluster circular 2025-26 (admissionnotice.com copy)
  // + GST bank SHOW-DOC v2. GPA minima verified; the GPA-marks
  // formula is CONTESTED (SHOW-DOC claims GPA 20 / merit 120, but
  // no circular summary confirms central GPA marks — individual
  // universities apply GPA differently) — NO formula, verdict-only
  // checker. Seats conflict — omitted.
  'gst/a': {
    key: 'gst/a',
    totalMarks: 100,
    timeMinutes: 60,
    negativeMarking: 0.25,
    passMark: 30,
    secondTime: true,
    divisionChange: false,
    gpaRule: {
      minSsc: 3.25,
      minHsc: 3.25,
      minTotal: 7,
      noteBn: 'GST-তে কেন্দ্রীয়ভাবে GPA থেকে নম্বর যোগ হয় কি না — সার্কুলার থেকে যাচাই হয়নি; প্রতিটি বিশ্ববিদ্যালয় GPA আলাদাভাবে ব্যবহার করে।',
      noteEn: 'Whether GPA marks are added centrally in GST is not verified from the circular; each university applies GPA differently.',
    },
    subjectExtras: {
      Physics: { chapters: 21, typicalQuestions: 25 },
      Chemistry: { chapters: 10, typicalQuestions: 25 },
      Mathematics: { typicalQuestions: 25 },
      Biology: { chapters: 24, typicalQuestions: 25 },
      Bangla: { typicalQuestions: 25 },
      English: { typicalQuestions: 25 },
    },
    mcqMarks: [
      { bn: 'পদার্থবিজ্ঞান (আবশ্যিক)', en: 'Physics (compulsory)', marks: 25 },
      { bn: 'রসায়ন (আবশ্যিক)', en: 'Chemistry (compulsory)', marks: 25 },
      { bn: 'গণিত / জীববিজ্ঞান / বাংলা / ইংরেজি (যেকোনো ২টি)', en: 'Mathematics / Biology / Bangla / English (choose 2)', marks: 25 },
      { bn: 'গণিত / জীববিজ্ঞান / বাংলা / ইংরেজি (যেকোনো ২টি)', en: 'Mathematics / Biology / Bangla / English (choose 2)', marks: 25 },
    ],
    examFilter: 'GST',
    sourceBn: 'GST গুচ্ছ ভর্তি বিজ্ঞপ্তি ২০২৫–২৬ (admissionnotice.com-এর সার্কুলার কপি) ও GST ভর্তি প্রশ্নব্যাংক SHOW-DOC।',
    sourceEn: 'GST Cluster Admission Circular 2025–26 (admissionnotice.com circular copy) and the GST admission question-bank SHOW-DOC.',
  },
  'gst/b': {
    key: 'gst/b',
    totalMarks: 100,
    timeMinutes: 60,
    negativeMarking: 0.25,
    passMark: 30,
    secondTime: true,
    divisionChange: false,
    gpaRule: {
      minSsc: 3,
      minHsc: 3,
      minTotal: 6,
      noteBn: 'GST-তে কেন্দ্রীয়ভাবে GPA থেকে নম্বর যোগ হয় কি না — সার্কুলার থেকে যাচাই হয়নি; প্রতিটি বিশ্ববিদ্যালয় GPA আলাদাভাবে ব্যবহার করে।',
      noteEn: 'Whether GPA marks are added centrally in GST is not verified from the circular; each university applies GPA differently.',
    },
    subjectExtras: {
      Bangla: { typicalQuestions: 35 },
      English: { typicalQuestions: 35 },
      'General Knowledge': { typicalQuestions: 30 },
    },
    mcqMarks: [
      { bn: 'বাংলা', en: 'Bangla', marks: 35 },
      { bn: 'ইংরেজি', en: 'English', marks: 35 },
      { bn: 'সাধারণ জ্ঞান', en: 'General Knowledge', marks: 30 },
    ],
    examFilter: 'GST',
    sourceBn: 'GST গুচ্ছ ভর্তি বিজ্ঞপ্তি ২০২৫–২৬ (admissionnotice.com-এর সার্কুলার কপি) ও GST ভর্তি প্রশ্নব্যাংক SHOW-DOC।',
    sourceEn: 'GST Cluster Admission Circular 2025–26 (admissionnotice.com circular copy) and the GST admission question-bank SHOW-DOC.',
  },
  'gst/c': {
    key: 'gst/c',
    totalMarks: 100,
    timeMinutes: 60,
    negativeMarking: 0.25,
    passMark: 30,
    secondTime: true,
    divisionChange: false,
    gpaRule: {
      minSsc: 3,
      minHsc: 3,
      minTotal: 6.25,
      noteBn: 'GST-তে কেন্দ্রীয়ভাবে GPA থেকে নম্বর যোগ হয় কি না — সার্কুলার থেকে যাচাই হয়নি; প্রতিটি বিশ্ববিদ্যালয় GPA আলাদাভাবে ব্যবহার করে।',
      noteEn: 'Whether GPA marks are added centrally in GST is not verified from the circular; each university applies GPA differently.',
    },
    subjectExtras: {
      Accounting: { typicalQuestions: 35 },
      'Business Organisation & Management': { typicalQuestions: 35 },
      Bangla: { typicalQuestions: 15 },
      English: { typicalQuestions: 15 },
    },
    mcqMarks: [
      { bn: 'হিসাববিজ্ঞান', en: 'Accounting', marks: 35 },
      { bn: 'ব্যবসায় সংগঠন ও ব্যবস্থাপনা', en: 'Business Organisation & Management', marks: 35 },
      { bn: 'বাংলা', en: 'Bangla', marks: 15 },
      { bn: 'ইংরেজি', en: 'English', marks: 15 },
    ],
    examFilter: 'GST',
    sourceBn: 'GST গুচ্ছ ভর্তি বিজ্ঞপ্তি ২০২৫–২৬ (admissionnotice.com-এর সার্কুলার কপি) ও GST ভর্তি প্রশ্নব্যাংক SHOW-DOC।',
    sourceEn: 'GST Cluster Admission Circular 2025–26 (admissionnotice.com circular copy) and the GST admission question-bank SHOW-DOC.',
  },
  // Agriculture — ACAS circular 2025-26. Pass mark: NOT found in
  // any circular summary — OMITTED (GST's 30 must not be imported).
  // GPA→marks conversion (25+25) is not stated in the sources, so
  // the checker gives a verdict only; minima are excl. 4th subject.
  'agriculture/agriculture': {
    key: 'agriculture/agriculture',
    seats: 3701,
    seatsSession: '২০২৫–২৬',
    totalMarks: 100,
    timeMinutes: 60,
    negativeMarking: 0.25,
    secondTime: true,
    divisionChange: false,
    gpaRule: {
      minSsc: 4,
      minHsc: 4,
      minTotal: 8.5,
      noteBn: 'ন্যূনতম GPA ৪র্থ বিষয় ছাড়া হিসাব করা হয়। মেধাতালিকা ১৫০ নম্বরে (পরীক্ষা ১০০ + SSC ২৫ + HSC ২৫) — GPA থেকে নম্বরের সঠিক হিসাব সার্কুলারে দেওয়া নেই।',
      noteEn: 'Minimum GPA is calculated without the 4th subject. The merit list is out of 150 (test 100 + SSC 25 + HSC 25) — the exact GPA-to-marks conversion is not stated in the circular.',
    },
    subjectExtras: {
      Physics: { chapters: 21, typicalQuestions: 20 },
      Chemistry: { chapters: 10, typicalQuestions: 20 },
      Mathematics: { typicalQuestions: 20 },
      Biology: { chapters: 24, typicalQuestions: 30 },
      English: { typicalQuestions: 10 },
    },
    mcqMarks: [
      { bn: 'ইংরেজি', en: 'English', marks: 10 },
      { bn: 'প্রাণিবিজ্ঞান', en: 'Zoology', marks: 15 },
      { bn: 'উদ্ভিদবিজ্ঞান', en: 'Botany', marks: 15 },
      { bn: 'পদার্থবিজ্ঞান', en: 'Physics', marks: 20 },
      { bn: 'রসায়ন', en: 'Chemistry', marks: 20 },
      { bn: 'গণিত', en: 'Mathematics', marks: 20 },
    ],
    sourceBn: 'কৃষি গুচ্ছ (ACAS) ভর্তি বিজ্ঞপ্তি ২০২৫–২৬ (acas.admissions.com.bd)।',
    sourceEn: 'Agriculture Cluster (ACAS) Admission Circular 2025–26 (acas.admissions.com.bd).',
  },
};

/** The profile for a unit route, or null when no profile exists yet
 *  (the page then shows the existing "not verified" notice). */
export function admissionUnitProfile(key: string): AdmissionUnitProfile | null {
  return ADMISSION_UNIT_PROFILES[key] ?? null;
}

/**
 * GPA eligibility check — pure function, unit-tested.
 * Returns the verdict (when the profile states minimums) and the
 * GPA marks the student earns under the unit's official formula
 * (when the profile states one). Two honest shapes:
 *  - eligible === null: the rule states no minimums (DU Kha/Ga —
 *    minima are HSC-group-dependent), so no verdict is given; only
 *    the GPA marks are shown.
 *  - gpaMarks === null: the rule states no GPA-marks formula (GST,
 *    Agriculture), so only the verdict is shown.
 * GPAs outside 0–5 are rejected as invalid input.
 */
export function checkGpaEligibility(
  rule: AdmissionGpaRule,
  sscGpa: number,
  hscGpa: number,
): {
  valid: boolean;
  eligible: boolean | null;
  gpaMarks: number | null;
  hasMinimums: boolean;
  reasonsBn: string[];
  reasonsEn: string[];
} {
  const reasonsBn: string[] = [];
  const reasonsEn: string[] = [];
  if (
    !Number.isFinite(sscGpa) ||
    !Number.isFinite(hscGpa) ||
    sscGpa < 0 ||
    sscGpa > 5 ||
    hscGpa < 0 ||
    hscGpa > 5
  ) {
    return { valid: false, eligible: null, gpaMarks: null, hasMinimums: false, reasonsBn, reasonsEn };
  }
  if (rule.minSsc !== undefined && sscGpa < rule.minSsc) {
    reasonsBn.push(`এসএসসি GPA ন্যূনতম ${rule.minSsc} লাগে — আপনার ${sscGpa}।`);
    reasonsEn.push(`SSC GPA must be at least ${rule.minSsc} — yours is ${sscGpa}.`);
  }
  if (rule.minHsc !== undefined && hscGpa < rule.minHsc) {
    reasonsBn.push(`এইচএসসি GPA ন্যূনতম ${rule.minHsc} লাগে — আপনার ${hscGpa}।`);
    reasonsEn.push(`HSC GPA must be at least ${rule.minHsc} — yours is ${hscGpa}.`);
  }
  if (rule.minTotal !== undefined && sscGpa + hscGpa < rule.minTotal) {
    reasonsBn.push(`মোট GPA ন্যূনতম ${rule.minTotal} লাগে — আপনার ${sscGpa + hscGpa}।`);
    reasonsEn.push(`Total GPA must be at least ${rule.minTotal} — yours is ${sscGpa + hscGpa}.`);
  }
  const hasMinimums =
    rule.minSsc !== undefined || rule.minHsc !== undefined || rule.minTotal !== undefined;
  const hasFormula =
    rule.sscMultiplier !== undefined &&
    rule.hscMultiplier !== undefined &&
    rule.maxGpaMarks !== undefined;
  const gpaMarks = hasFormula
    ? Math.min(
        rule.maxGpaMarks!,
        Math.round((sscGpa * rule.sscMultiplier! + hscGpa * rule.hscMultiplier!) * 100) / 100,
      )
    : null;
  return {
    valid: true,
    eligible: hasMinimums ? reasonsBn.length === 0 : null,
    gpaMarks,
    hasMinimums,
    reasonsBn,
    reasonsEn,
  };
}
