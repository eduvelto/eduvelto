// Eduvelto — Nursing admission (BNMC) — VERIFIED pattern, owner order
// 29 Nov 2026, 22:50 ("নার্সিং ভর্তি পরীক্ষা ও যোগ করো").
//
// PATTERN SOURCE — BNMC Nursing & Midwifery Admission Circular
// 2025-26, published 7 Jan 2026 by the Directorate General of Nursing
// and Midwifery (DGNM) / Bangladesh Nursing & Midwifery Council (BNMC);
// exam held 27 Feb 2026, 10:00–11:15. Official sites: bnmc.gov.bd,
// dgnm.gov.bd, bnmc.teletalk.com.bd (application). The figures below
// were confirmed against FIVE independent secondary reports that all
// quote the same 7 Jan 2026 circular with identical numbers
// (admissionnotice.com, studentbarta.com, bdeducator.com,
// khaborwala.com, allresultbd.com — all accessed 29 Nov 2026).
//
// WHAT IS *NOT* IN THE CIRCULAR (so it is NOT shown as fact anywhere):
//  - Negative marking: no circular-based source mentions any deduction.
//    The −0.25 figure on some sites belongs to the OLD (pre-2025-26)
//    pattern, together with its old BSc GPA 7.00 / Biology 3.00 /
//    Science 30 / GK 20 / GPA SSC×4 + HSC×6 split. Those old figures
//    are NOT used here. negativeMarking is null, and the UI must say
//    "বিজ্ঞপ্তিতে উল্লেখ নেই" — never −0.25.
//  - Age limit: no age limit is stated in the 2025-26 circular.
//  - Exam language: not stated separately in the circular.
//  - Seat counts: sources conflict (BSc 1,280 vs 1,505), so no seat
//    count is published.
//  - The 2026-27 circular is NOT published yet (as of 29 Nov 2026) —
//    everything here is the 2025-26 cycle; passing years and GPA rules
//    move forward one year in the next circular.
//
// COURSES — three courses, TWO exam papers: the BSc paper, and one
// Diploma paper shared by Diploma in Nursing Science & Midwifery and
// Diploma in Midwifery (same marks table; Midwifery is female-only).

export const NURSING_SOURCES = {
  bnmc: 'https://www.bnmc.gov.bd/',
  dgnm: 'https://www.dgnm.gov.bd/',
  apply: 'http://bnmc.teletalk.com.bd/',
  circularDate: '2026-01-07',
  cycle: '2025-26',
} as const;

export interface NursingSubjectMarks {
  subjectBn: string;
  subjectEn: string;
  /** Practice-chunk subject slug (admission-nursing-<slug>). */
  chunkSubject: string;
  /** Official marks for this subject; null when the subject shares
   *  one official marks row with others (BSc Science 40 covers
   *  Biology + Physics + Chemistry together). */
  marks: number | null;
}

export interface NursingCourse {
  slug: 'bsc' | 'diploma';
  bn: string;
  en: string;
  durationYears: number;
  durationBn: string;
  eligibilityBn: string[];
  eligibilityEn: string[];
  subjects: NursingSubjectMarks[];
  /** Female candidates only (Diploma in Midwifery). */
  femaleOnlyNoteBn: string | null;
  feeBdt: number;
}

export const NURSING_COURSES: NursingCourse[] = [
  {
    slug: 'bsc',
    bn: 'বিএসসি ইন নার্সিং',
    en: 'BSc in Nursing',
    durationYears: 4,
    durationBn: '৪ বছর',
    eligibilityBn: [
      'এসএসসি ও এইচএসসি — উভয়ই বিজ্ঞান বিভাগ থেকে পাস',
      'এসএসসি + এইচএসসি মোট জিপিএ ন্যূনতম ৬.৫০',
      'কোনো পরীক্ষায় জিপিএ ৩.০০-এর কম নয়',
      'এইচএসসি জীববিজ্ঞানে জিপিএ ন্যূনতম ২.৫০',
      'এসএসসি ২০২১–২০২৩ ও এইচএসসি ২০২৩–২০২৫ সালে পাস (২০২৫-২৬ শিক্ষাবর্ষ)',
    ],
    eligibilityEn: [
      'SSC and HSC — both in the Science group',
      'Combined SSC + HSC GPA at least 6.50',
      'No single exam below GPA 3.00',
      'HSC Biology GPA at least 2.50',
      'SSC passed 2021–2023 and HSC passed 2023–2025 (2025-26 session)',
    ],
    subjects: [
      { subjectBn: 'বাংলা', subjectEn: 'Bangla', chunkSubject: 'bangla', marks: 15 },
      { subjectBn: 'ইংরেজি', subjectEn: 'English', chunkSubject: 'english', marks: 20 },
      { subjectBn: 'গণিত', subjectEn: 'Mathematics', chunkSubject: 'math', marks: 10 },
      { subjectBn: 'জীববিজ্ঞান', subjectEn: 'Biology', chunkSubject: 'biology', marks: null },
      { subjectBn: 'পদার্থবিজ্ঞান', subjectEn: 'Physics', chunkSubject: 'physics', marks: null },
      { subjectBn: 'রসায়ন', subjectEn: 'Chemistry', chunkSubject: 'chemistry', marks: null },
      { subjectBn: 'সাধারণ জ্ঞান', subjectEn: 'General Knowledge', chunkSubject: 'general-knowledge', marks: 15 },
    ],
    femaleOnlyNoteBn: null,
    feeBdt: 700,
  },
  {
    slug: 'diploma',
    bn: 'ডিপ্লোমা ইন নার্সিং সায়েন্স অ্যান্ড মিডওয়াইফারি',
    en: 'Diploma in Nursing Science & Midwifery',
    durationYears: 3,
    durationBn: '৩ বছর',
    eligibilityBn: [
      'এসএসসি ও এইচএসসি — যেকোনো বিভাগ থেকে পাস',
      'এসএসসি + এইচএসসি মোট জিপিএ ন্যূনতম ৬.০০',
      'কোনো পরীক্ষায় জিপিএ ২.৫০-এর কম নয়',
      'এসএসসি ২০২১–২০২৩ ও এইচএসসি ২০২৩–২০২৫ সালে পাস (২০২৫-২৬ শিক্ষাবর্ষ)',
    ],
    eligibilityEn: [
      'SSC and HSC — any group',
      'Combined SSC + HSC GPA at least 6.00',
      'No single exam below GPA 2.50',
      'SSC passed 2021–2023 and HSC passed 2023–2025 (2025-26 session)',
    ],
    subjects: [
      { subjectBn: 'বাংলা', subjectEn: 'Bangla', chunkSubject: 'bangla', marks: 20 },
      { subjectBn: 'ইংরেজি', subjectEn: 'English', chunkSubject: 'english', marks: 20 },
      { subjectBn: 'গণিত', subjectEn: 'Mathematics', chunkSubject: 'math', marks: 10 },
      { subjectBn: 'সাধারণ বিজ্ঞান', subjectEn: 'General Science', chunkSubject: 'general-science', marks: 30 },
      { subjectBn: 'সাধারণ জ্ঞান', subjectEn: 'General Knowledge', chunkSubject: 'general-knowledge', marks: 20 },
    ],
    femaleOnlyNoteBn: 'ডিপ্লোমা ইন মিডওয়াইফারি কোর্সে শুধু ছাত্রীরা আবেদন করতে পারেন।',
    feeBdt: 500,
  },
];

/** The official exam, shared by both papers. */
export const NURSING_EXAM = {
  /** 100 MCQ, 1 mark each. */
  questionCount: 100,
  totalMarks: 100,
  /** 10:00–11:15 on exam day = 75 minutes. */
  timeMinutes: 75,
  /** Seconds per question at the official pace (75 × 60 / 100). */
  secondsPerQuestion: 45,
  /** MCQ pass mark. */
  passMark: 40,
  /** null = the circular states NO negative marking. The UI must say
   *  "বিজ্ঞপ্তিতে উল্লেখ নেই" — never invent −0.25. */
  negativeMarking: null as number | null,
  negativeMarkingNoteBn: 'নেগেটিভ মার্কিং: বিজ্ঞপ্তিতে উল্লেখ নেই',
  negativeMarkingNoteEn: 'Negative marking: not stated in the circular',
  /** Merit list: SSC GPA × 5 (25) + HSC GPA × 5 (25) + MCQ (100). */
  meritTotal: 150,
  meritSscMarks: 25,
  meritHscMarks: 25,
  /** Government institutions: at most 15% of seats for male candidates
   *  (BSc + Diploma in Nursing Science & Midwifery); private: 20%. */
  maleSeatShareGovtPct: 15,
  maleSeatSharePrivatePct: 20,
  examDate: '2026-02-27',
  examTimeBn: 'সকাল ১০:০০ – ১১:১৫',
  applicationStart: '2026-01-12',
  applicationEnd: '2026-01-31',
  feeDeadline: '2026-02-01',
  admitCardStart: '2026-02-22',
  admitCardEnd: '2026-02-24',
  /** The dates above are the 2025-26 cycle — that exam was already
   *  held (27 Feb 2026). The 2026-27 circular is NOT published yet
   *  (as of 29 Nov 2026); the pattern below is the verified 2025-26
   *  pattern students prepare with, and passing years / GPA rules
   *  move forward one year in the next circular. */
  cycleNoteBn: 'উপরের তারিখগুলো ২০২৫-২৬ শিক্ষাবর্ষের — ওই পরীক্ষা ২৭ ফেব্রুয়ারি ২০২৬-এ হয়ে গেছে। ২০২৬-২৭ শিক্ষাবর্ষের বিজ্ঞপ্তি এখনো প্রকাশ হয়নি; নম্বর-বণ্টন, সময় ও পাশ নম্বর এখানে ২০২৫-২৬ সার্কুলার অনুযায়ী যাচাইকৃত।',
  cycleNoteEn: 'The dates above are the 2025-26 cycle — that exam was held on 27 Feb 2026. The 2026-27 circular is not published yet; the marks, timing and pass mark here are verified against the 2025-26 circular.',
} as const;

export function nursingCourseBySlug(slug: string): NursingCourse | null {
  return NURSING_COURSES.find((c) => c.slug === slug) ?? null;
}

/** Official subject marks for one course (Science 40 shown as one row
 *  on the page; the per-subject split above is only for the mock
 *  sampler). */
export function nursingOfficialMarks(course: NursingCourse): Array<{ bn: string; en: string; marks: number }> {
  if (course.slug === 'bsc') {
    return [
      { bn: 'বাংলা', en: 'Bangla', marks: 15 },
      { bn: 'ইংরেজি', en: 'English', marks: 20 },
      { bn: 'গণিত', en: 'Mathematics', marks: 10 },
      { bn: 'বিজ্ঞান (জীববিজ্ঞান, পদার্থবিজ্ঞান, রসায়ন)', en: 'Science (Biology, Physics, Chemistry)', marks: 40 },
      { bn: 'সাধারণ জ্ঞান', en: 'General Knowledge', marks: 15 },
    ];
  }
  return [
    { bn: 'বাংলা', en: 'Bangla', marks: 20 },
    { bn: 'ইংরেজি', en: 'English', marks: 20 },
    { bn: 'গণিত', en: 'Mathematics', marks: 10 },
    { bn: 'সাধারণ বিজ্ঞান', en: 'General Science', marks: 30 },
    { bn: 'সাধারণ জ্ঞান', en: 'General Knowledge', marks: 20 },
  ];
}

/* ------------------------------------------------------------------ */
/* Practice mock — 50 questions, official proportions, practice only   */
/* ------------------------------------------------------------------ */

/** One section of the practice mock: how many questions to sample
 *  from one practice chunk. The full official paper is 100 MCQ; the
 *  draft bank holds 15 per subject, so the practice mock serves 50
 *  questions in the official proportions and says so plainly. */
export interface NursingMockSection {
  chunkSlug: string;
  subjectBn: string;
  subjectEn: string;
  count: number;
}

export interface NursingMockPlan {
  courseSlug: 'bsc' | 'diploma';
  courseBn: string;
  courseEn: string;
  questionCount: number;
  /** Minutes at the official pace (45 s/question). */
  timeMinutes: number;
  /** Pass mark scaled to the served paper (40% of 50). */
  passMark: number;
  negativeMarking: number;
  sections: NursingMockSection[];
}

/** Practice-mock plan for a course, or null for an unknown slug. */
export function nursingMockPlan(courseSlug: string): NursingMockPlan | null {
  const course = nursingCourseBySlug(courseSlug);
  if (!course) return null;
  if (course.slug === 'bsc') {
    return {
      courseSlug: 'bsc',
      courseBn: course.bn,
      courseEn: course.en,
      questionCount: 50,
      timeMinutes: 38,
      passMark: 20,
      negativeMarking: 0,
      sections: [
        { chunkSlug: 'admission-nursing-bangla', subjectBn: 'বাংলা', subjectEn: 'Bangla', count: 8 },
        { chunkSlug: 'admission-nursing-english', subjectBn: 'ইংরেজি', subjectEn: 'English', count: 10 },
        { chunkSlug: 'admission-nursing-mathematics', subjectBn: 'গণিত', subjectEn: 'Mathematics', count: 5 },
        { chunkSlug: 'admission-nursing-biology', subjectBn: 'জীববিজ্ঞান', subjectEn: 'Biology', count: 7 },
        { chunkSlug: 'admission-nursing-physics', subjectBn: 'পদার্থবিজ্ঞান', subjectEn: 'Physics', count: 7 },
        { chunkSlug: 'admission-nursing-chemistry', subjectBn: 'রসায়ন', subjectEn: 'Chemistry', count: 6 },
        { chunkSlug: 'admission-nursing-general-knowledge', subjectBn: 'সাধারণ জ্ঞান', subjectEn: 'General Knowledge', count: 7 },
      ],
    };
  }
  return {
    courseSlug: 'diploma',
    courseBn: course.bn,
    courseEn: course.en,
    questionCount: 50,
    timeMinutes: 38,
    passMark: 20,
    negativeMarking: 0,
    sections: [
      { chunkSlug: 'admission-nursing-bangla', subjectBn: 'বাংলা', subjectEn: 'Bangla', count: 10 },
      { chunkSlug: 'admission-nursing-english', subjectBn: 'ইংরেজি', subjectEn: 'English', count: 10 },
      { chunkSlug: 'admission-nursing-mathematics', subjectBn: 'গণিত', subjectEn: 'Mathematics', count: 5 },
      { chunkSlug: 'admission-nursing-general-science', subjectBn: 'সাধারণ বিজ্ঞান', subjectEn: 'General Science', count: 15 },
      { chunkSlug: 'admission-nursing-general-knowledge', subjectBn: 'সাধারণ জ্ঞান', subjectEn: 'General Knowledge', count: 10 },
    ],
  };
}
