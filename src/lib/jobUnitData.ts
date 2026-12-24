// Eduvelto — job exam profile data (5 Dec 2026).
//
// Mirrors admissionUnitData.ts for the NEW job template
// (JobTemplate.tsx). Every figure carries a source string; anything
// unverifiable is simply absent and the template renders the honest
// "যাচাই হয়নি" state instead of inventing a number.
//
// Sources: official circulars (BPSC 50th BCS, BSCS 194/2026, DPE
// 2025), the verified bank SHOW-DOCs (render-check-2026-12-03-
// digital-products-batch1), the National Pay Scale 2015 gazette, the
// 9th Pay Scale 2026 cabinet approval, and EXAM-ANALYSIS.md (4 Dec
// 2026). Research pack + reconciliation:
// ~/workspace/eduorbit/render-check-2026-12-05-job-template/
//
// Corrections baked in:
// - BSCS "Circular 348/2026" is Notice 348/2026 (MCQ schedule +
//   marks split); the recruitment circular is 194/2026.
// - 50th BCS: 1,755 cadre + 395 non-cadre = 2,150 (one source says
//   1,760 cadre — conflict noted on the card).
// - NTRCA 19th: publication unconfirmed (conflicting sources) — the
//   18th pattern is the last verified pattern.

export interface JobAgeRule {
  minAge: number;
  maxAge: number;
  /** e.g. the circular's cut-off date the age was reckoned from. */
  asOfBn?: string;
  asOfEn?: string;
  noteBn?: string;
  noteEn?: string;
  sourceBn: string;
  sourceEn: string;
}

export interface JobSalaryRow {
  postBn: string;
  postEn: string;
  grade: number;
  basic2015: number;
  maxBasic2015?: number;
  basic2026?: number;
  maxBasic2026?: number;
}

export interface JobSalary {
  rows: JobSalaryRow[];
  allowancesBn: string;
  allowancesEn: string;
  promotionBn: string[];
  promotionEn: string[];
  noteBn?: string;
  noteEn?: string;
  sourceBn: string;
  sourceEn: string;
}

export interface JobTrendRow {
  subjectBn: string;
  subjectEn: string;
  /** One value per year (kind 'yearly') or a single pattern value. */
  values: number[];
}

export interface JobTrend {
  kind: 'yearly' | 'pattern';
  years?: string[];
  rows: JobTrendRow[];
  /** Max bar value the ProgressBar scales against. */
  scale: number;
  titleBn?: string;
  titleEn?: string;
  sourceBn: string;
  sourceEn: string;
  caveatBn?: string;
  caveatEn?: string;
}

export interface JobPrep {
  preliBn: string[];
  preliEn: string[];
  writtenBn: string[];
  writtenEn: string[];
  vivaBn: string[];
  vivaEn: string[];
  vivaNoteBn?: string;
  vivaNoteEn?: string;
}

export interface JobProfile {
  slug: string;
  circularBn: string;
  circularEn: string;
  statusBn: string;
  statusEn: string;
  postsBn?: string;
  postsEn?: string;
  postsNoteBn?: string;
  postsNoteEn?: string;
  feeBn?: string;
  feeEn?: string;
  deadlineBn?: string;
  deadlineEn?: string;
  examDateBn?: string;
  examDateEn?: string;
  circularSourceBn: string;
  circularSourceEn: string;
  age?: JobAgeRule;
  salary?: JobSalary;
  trend?: JobTrend;
  prep?: JobPrep;
}

const GOVT_ALLOWANCES_BN =
  'বাড়ি ভাড়া মূল বেতনের ৪০–৫৫% (এলাকাভেদে) + চিকিৎসা ভাতা ৳১,৫০০/মাস + বছরে ২টি উৎসব ভাতা। আনুমানিক — এলাকা ও পদভেদে ভিন্ন হয়।';
const GOVT_ALLOWANCES_EN =
  'House rent 40–55% of basic (by area) + medical allowance ৳1,500/month + 2 festival bonuses per year. Approximate — varies by area and post.';

const SCALE_SOURCE_BN =
  'জাতীয় বেতন স্কেল ২০১৫ (গেজেট, ১৫ ডিসেম্বর ২০১৫) এবং ৯ম পে-স্কেল ২০২৬ (মন্ত্রিসভার অনুমোদন ৩১ আগস্ট ২০২৬, কার্যকর ১ জুলাই ২০২৬ — পর্যায়ক্রমে)।';
const SCALE_SOURCE_EN =
  'National Pay Scale 2015 (gazette, 15 Dec 2015) and the 9th Pay Scale 2026 (cabinet approval 31 Aug 2026, effective 1 Jul 2026 — phased).';

export const JOB_UNIT_PROFILES: Record<string, JobProfile> = {
  bcs: {
    slug: 'bcs',
    circularBn: '৫০তম বিসিএস বিজ্ঞপ্তি',
    circularEn: '50th BCS Circular',
    statusBn: 'আবেদন শেষ — ভাইভা শেষ, চূড়ান্ত ফলের অপেক্ষায়',
    statusEn: 'Applications closed — viva done, final result awaited',
    postsBn: '২,১৫০টি পদ (১,৭৫৫ ক্যাডার + ৩৯৫ নন-ক্যাডার)',
    postsEn: '2,150 posts (1,755 cadre + 395 non-cadre)',
    postsNoteBn: 'একটি উৎসে ক্যাডার ১,৭৬০ বলা হয়েছে — দুই উৎসের মিলের ভিত্তিতে ১,৭৫৫ ধরা হয়েছে।',
    postsNoteEn: 'One source says 1,760 cadre — 1,755 is used on the agreement of two sources.',
    feeBn: '৳২০০ (কোটা ৳৫০)',
    feeEn: '৳200 (quota ৳50)',
    deadlineBn: '৩১ ডিসেম্বর ২০২৫ (ফি জমা ৩ জানুয়ারি ২০২৬ পর্যন্ত)',
    deadlineEn: '31 Dec 2025 (fee payment until 3 Jan 2026)',
    examDateBn: 'প্রিলি ৩০ জানুয়ারি ২০২৬ — ১২,৩৮৫ জন পাস; লিখিত ৯ এপ্রিল–৭ মে ২০২৬; ভাইভা ১১ আগস্ট–২৯ সেপ্টেম্বর ২০২৬; চূড়ান্ত ফল ২৫ নভেম্বর ২০২৬-এর লক্ষ্যে — ১ ডিসেম্বর ২০২৬ পর্যন্ত প্রকাশিত হয়নি',
    examDateEn:
      'Preliminary 30 Jan 2026 — 12,385 passed; written 9 Apr–7 May 2026; viva 11 Aug–29 Sep 2026; final result targeted 25 Nov 2026 — not published as of 1 Dec 2026',
    circularSourceBn: 'বিপিএসসি ৫০তম বিসিএস বিজ্ঞপ্তি (২৬ নভেম্বর ২০২৫), ৫০তম বিসিএস প্রিলিমিনারি সিলেবাস (৯ ডিসেম্বর ২০২৫, bpsc.gov.bd) ও ফলাফলের খবর',
    circularSourceEn: 'BPSC 50th BCS circular (26 Nov 2025), 50th BCS preliminary syllabus (9 Dec 2025, bpsc.gov.bd) and result reports',
    age: {
      minAge: 21,
      maxAge: 32,
      asOfBn: '৫০তম বিজ্ঞপ্তিতে বয়স ধরা হয়েছিল ১ নভেম্বর ২০২৫ হিসাবে',
      asOfEn: 'The 50th circular reckoned age as of 1 Nov 2025',
      sourceBn: '৫০তম বিসিএস বিজ্ঞপ্তি ও সরকারি চাকরিতে প্রবেশের বয়স ৩২ সংক্রান্ত অধ্যাদেশ (১৮ নভেম্বর ২০২৪)',
      sourceEn: '50th BCS circular and the Ordinance raising the govt entry age to 32 (18 Nov 2024)',
    },
    salary: {
      rows: [
        {
          postBn: 'বিসিএস ক্যাডার (সহকারী সচিব / সহকারী কমিশনার ও সমমান)',
          postEn: 'BCS cadre (Assistant Secretary / Assistant Commissioner and equivalents)',
          grade: 9,
          basic2015: 22000,
          maxBasic2015: 53060,
          basic2026: 44000,
          maxBasic2026: 105900,
        },
      ],
      allowancesBn: GOVT_ALLOWANCES_BN,
      allowancesEn: GOVT_ALLOWANCES_EN,
      promotionBn: ['৯ম গ্রেড (প্রবেশ) — ৬ষ্ঠ গ্রেড', '৫ম গ্রেড — ৪র্থ গ্রেড', '৩য় গ্রেড — ১ম গ্রেড (সচিব)'],
      promotionEn: ['Grade 9 (entry) — Grade 6', 'Grade 5 — Grade 4', 'Grade 3 — Grade 1 (Secretary)'],
      noteBn: 'সাধারণ ধাপ — পদ ও ক্যাডারভেদে ভিন্ন হয়।',
      noteEn: 'Typical steps — vary by post and cadre.',
      sourceBn: SCALE_SOURCE_BN,
      sourceEn: SCALE_SOURCE_EN,
    },
    trend: {
      kind: 'yearly',
      years: ['৪৩তম', '৪৪তম', '৪৫তম', '৪৬তম', '৪৭তম'],
      rows: [
        { subjectBn: 'ইংরেজি', subjectEn: 'English', values: [35, 32, 34, 31, 35] },
        { subjectBn: 'বাংলা', subjectEn: 'Bangla', values: [34, 33, 35, 31, 35] },
        { subjectBn: 'বাংলাদেশ বিষয়াবলি', subjectEn: 'Bangladesh Affairs', values: [30, 30, 28, 29, 28] },
        { subjectBn: 'আন্তর্জাতিক বিষয়াবলি', subjectEn: 'International Affairs', values: [19, 19, 20, 19, 16] },
        { subjectBn: 'সাধারণ বিজ্ঞান', subjectEn: 'General Science', values: [15, 13, 15, 14, 13] },
        { subjectBn: 'তথ্য ও যোগাযোগ প্রযুক্তি', subjectEn: 'ICT', values: [15, 13, 14, 15, 14] },
        { subjectBn: 'গাণিতিক যুক্তি', subjectEn: 'Mathematical Reasoning', values: [13, 14, 13, 8, 15] },
        { subjectBn: 'মানসিক দক্ষতা', subjectEn: 'Mental Ability', values: [10, 10, 8, 7, 9] },
        { subjectBn: 'ভূগোল ও পরিবেশ', subjectEn: 'Geography & Environment', values: [9, 9, 10, 9, 10] },
        { subjectBn: 'নৈতিকতা ও মূল্যবোধ', subjectEn: 'Ethics & Values', values: [9, 10, 8, 10, 9] },
      ],
      scale: 35,
      titleBn: 'প্রিলিমিনারিতে বিষয়ভিত্তিক প্রশ্নসংখ্যা (প্রশ্নের সংখ্যা = নম্বর)',
      titleEn: 'Questions per subject in the Preliminary (1 question = 1 mark)',
      sourceBn: 'Eduvelto পরীক্ষা বিশ্লেষণ (৪ ডিসেম্বর ২০২৬) — ব্যাংকের বাস্তব বিগত প্রশ্নের ফাইল থেকে গণনা',
      sourceEn: 'Eduvelto exam analysis (4 Dec 2026) — counted from the bank’s real previous-question files',
      caveatBn: 'প্রতি পরীক্ষায় ২০০ প্রশ্নের মধ্যে ১৭৩–১৮৯টির ফাইল ছিল — সম্পূর্ণ প্রশ্নপত্র নয়, উপলব্ধ সেটের গণনা।',
      caveatEn: 'Each paper had 173–189 of 200 questions on file — a count of the available set, not the full paper.',
    },
    prep: {
      preliBn: [
        'অফিসিয়াল সিলেবাস (৫০তম বিসিএস, বিপিএসসি ৯ ডিসেম্বর ২০২৫): বাংলা ৩০, ইংরেজি ৩০, বাংলাদেশ বিষয়াবলি ২৫, আন্তর্জাতিক বিষয়াবলি ২৫, গাণিতিক যুক্তি ২০, সাধারণ বিজ্ঞান ১৫, কম্পিউটার ও তথ্যপ্রযুক্তি ১৫, মানসিক দক্ষতা ১৫, নৈতিকতা ও সুশাসন ১৫, ভূগোল ও পরিবেশ ১০ — মোট ২০০',
        'বাংলা ৩০-এর ভাগ (সিলেবাস): ভাষা ১৫ (প্রয়োগ-অপপ্রয়োগ, বানান ও বাক্য শুদ্ধি, পরিভাষা, সমার্থক-বিপরীতার্থক শব্দ, ধ্বনি-বর্ণ-শব্দ-পদ-বাক্য, প্রত্যয়, সন্ধি ও সমাস); সাহিত্য — প্রাচীন ও মধ্যযুগ ৫, আধুনিক যুগ (১৮০০–বর্তমান) ১০',
        'ইংরেজি ৩০-এর ভাগ (সিলেবাস): Language ১৫ (Parts of Speech, Idioms & Phrases, Clauses, Corrections, Sentences & Transformations, Words, Composition); Literature ১৫ (Elizabethan যুগ থেকে একবিংশ শতাব্দীর লেখক ও রচনা, উদ্ধৃতি)',
        'বাংলাদেশ বিষয়াবলি ২৫-এর ভাগ (সিলেবাস): জাতীয় বিষয়াবলি ও মুক্তিযুদ্ধের ইতিহাস ৬; সংবিধান ৩, রাজনৈতিক ব্যবস্থা ৩, সরকার ব্যবস্থা ৩; কৃষি, জনসংখ্যা, অর্থনীতি, শিল্প-বাণিজ্য ও জাতীয় অর্জন প্রতিটি ২',
        'গাণিতিক যুক্তি ২০-এর ভাগ (সিলেবাস): পাঁচটি ক্ষেত্রে প্রতিটি ৪ — পাটিগণিত (বাস্তব সংখ্যা, ল.সা.গু-গ.সা.গু, শতকরা, মুনাফা, অনুপাত, লাভ-ক্ষতি), বীজগণিত, সূচক-লগারিদম ও ধারা, জ্যামিতি, সেট-বিন্যাস-সমাবেশ-পরিসংখ্যান-সম্ভাব্যতা',
        'প্রিলি ২০০ MCQ, ১২০ মিনিট, ভুল উত্তরে −০.৫০ — পাস নম্বর বিজ্ঞপ্তি অনুযায়ী; উপরের ট্রেন্ড আগের পরীক্ষাগুলোর গণনা, সিলেবাসের মানবণ্টনই প্রস্তুতির ভিত্তি',
        'ঋণাত্মক নম্বর থাকায় অনুমানে উত্তর দেওয়ার আগে নিজের মডেল টেস্টের ভুলের হার দেখুন — যে বিষয়ে ভুল বেশি, সেখানে সতর্ক হোন; সাপ্তাহিক একটি পূর্ণ মডেল টেস্ট ও ভুলের খাতা ঝালাই প্রস্তুতিকে গোছানো রাখে',
      ],
      preliEn: [
        'Official syllabus (50th BCS, BPSC 9 Dec 2025): Bangla 30, English 30, Bangladesh Affairs 25, International Affairs 25, Mathematical Reasoning 20, General Science 15, Computer & ICT 15, Mental Ability 15, Ethics & Good Governance 15, Geography & Environment 10 — total 200',
        'Bangla 30 split (syllabus): Language 15 (usage, spelling and sentence correction, terminology, synonyms-antonyms, sound-letter-word-parts of speech-sentence, suffixes, sandhi and samas); Literature — ancient and medieval 5, modern period (1800–present) 10',
        'English 30 split (syllabus): Language 15 (Parts of Speech, Idioms & Phrases, Clauses, Corrections, Sentences & Transformations, Words, Composition); Literature 15 (writers and works from the Elizabethan period to the 21st century, quotations)',
        'Bangladesh Affairs 25 split (syllabus): national issues and Liberation War history 6; constitution 3, political system 3, government system 3; agriculture, population, economy, industry-trade and national achievements 2 each',
        'Mathematical Reasoning 20 split (syllabus): five areas of 4 each — arithmetic (real numbers, LCM-HCF, percentage, interest, ratio, profit-loss), algebra, indices-logarithms and series, geometry, sets-permutation-combination-statistics-probability',
        'Preliminary: 200 MCQ, 120 minutes, −0.50 per wrong answer; the trend above counts past papers — the syllabus marks split is the basis for preparation',
      ],
      writtenBn: [
        'লিখিত: সাধারণ ক্যাডার ৯০০ নম্বর, টেকনিক্যাল/পেশাগত ১,১০০ নম্বর',
        'বাংলা ২০০, English ২০০, বাংলাদেশ বিষয়াবলি ২০০, আন্তর্জাতিক ১০০, গণিত+মানসিক দক্ষতা ১০০, বিজ্ঞান ১০০',
        'প্রিলির নম্বর চূড়ান্ত নম্বরে যোগ হয় না',
      ],
      writtenEn: [
        'Written: general cadre 900 marks, technical/professional 1,100 marks',
        'Bangla 200, English 200, Bangladesh Affairs 200, International 100, Math + Mental Ability 100, Science 100',
        'Preliminary marks do not count towards the final score',
      ],
      vivaBn: [
        'ভাইভা সম্পর্কে নিজের পরিচয়, জেলা, শিক্ষা ও সাম্প্রতিক ঘটনাবলি আগে প্রস্তুত রাখুন',
        'নিচের ভাইভা নির্দেশনাগুলো পড়ুন — ভাইভা বোর্ডের বাস্তব চিত্র, সাধারণ প্রশ্ন ও বডি ল্যাঙ্গুয়েজ',
      ],
      vivaEn: [
        'Prepare your self-introduction, district, education and recent events first',
        'Read the viva guidance below — the real viva board, common questions and body language',
      ],
      vivaNoteBn: 'ভাইভার নম্বর নিয়ে সূত্রে দ্বন্দ্ব আছে (২০০ বনাম ১০০) — তাই এখানে ভাইভার নম্বর লেখা হয়নি।',
      vivaNoteEn: 'Sources disagree on the viva marks (200 vs 100), so no viva mark is shown here.',
    },
  },

  bank: {
    slug: 'bank',
    circularBn: 'সমন্বিত সিনিয়র অফিসার (জেনারেল) — বিজ্ঞপ্তি ১৯৪/২০২৬',
    circularEn: 'Combined Senior Officer (General) — Circular 194/2026',
    statusBn: 'লিখিত পরীক্ষা শেষ — ভাইভা পরবর্তী ধাপ',
    statusEn: 'Written test done — viva is the next stage',
    postsBn: '৯০৩টি পদ (৯টি ব্যাংক + ২টি আর্থিক প্রতিষ্ঠান)',
    postsEn: '903 posts (9 banks + 2 financial institutions)',
    postsNoteBn: 'রূপালী ৪৭১, অগ্রণী ২৪০, কৃষি ৮০, কর্মসংস্থান ৩৯, রাজশাহী কৃষি ৩২, বাকিগুলো অন্যান্য',
    postsNoteEn: 'Rupali 471, Agrani 240, BKB 80, Karmasangsthan 39, RAKUB 32, others remaining',
    feeBn: '৳২০০',
    feeEn: '৳200',
    deadlineBn: '২১ জুন ২০২৬',
    deadlineEn: '21 Jun 2026',
    examDateBn: 'MCQ ১৩ নভেম্বর ২০২৬ (১,২০,৫২৯ জন পরীক্ষার্থী) — ৮,৯৫৭ জন পাস; লিখিত ২৭ নভেম্বর ২০২৬ (২০০ নম্বর)',
    examDateEn: 'MCQ 13 Nov 2026 (120,529 candidates) — 8,957 passed; written 27 Nov 2026 (200 marks)',
    circularSourceBn: 'ব্যাংকার্স সিলেকশন কমিটি (BSCS) বিজ্ঞপ্তি ১৯৪/২০২৬ (২১ মে ২০২৬) ও নোটিশ ৩৪৮/২০২৬ (২৭ অক্টোবর ২০২৬)',
    circularSourceEn: 'Bankers Selection Committee (BSCS) Circular 194/2026 (21 May 2026) and Notice 348/2026 (27 Oct 2026)',
    age: {
      minAge: 21,
      maxAge: 32,
      sourceBn: 'বাংলাদেশ ব্যাংক BRPD সার্কুলার লেটার নং ৫৪ (১২ ডিসেম্বর ২০২৪) — ব্যাংকে প্রবেশের সর্বোচ্চ বয়স ৩২',
      sourceEn: 'Bangladesh Bank BRPD Circular Letter No. 54 (12 Dec 2024) — bank entry age max 32',
    },
    salary: {
      rows: [
        {
          postBn: 'সিনিয়র অফিসার (জেনারেল)',
          postEn: 'Senior Officer (General)',
          grade: 9,
          basic2015: 22000,
          maxBasic2015: 53060,
          basic2026: 44000,
          maxBasic2026: 105900,
        },
        {
          postBn: 'অফিসার (জেনারেল)',
          postEn: 'Officer (General)',
          grade: 10,
          basic2015: 16000,
          maxBasic2015: 38640,
          basic2026: 32000,
          maxBasic2026: 77300,
        },
      ],
      allowancesBn: GOVT_ALLOWANCES_BN + ' ব্যাংকভেদে অতিরিক্ত ভাতা থাকতে পারে।',
      allowancesEn: GOVT_ALLOWANCES_EN + ' Extra allowances may apply by bank.',
      promotionBn: ['৯ম গ্রেড (সিনিয়র অফিসার) — ৬ষ্ঠ গ্রেড (প্রিন্সিপাল অফিসার)', '৫ম গ্রেড — ৪র্থ গ্রেড', '৩য় গ্রেড — ২য় গ্রেড'],
      promotionEn: ['Grade 9 (Senior Officer) — Grade 6 (Principal Officer)', 'Grade 5 — Grade 4', 'Grade 3 — Grade 2'],
      noteBn: 'সাধারণ ধাপ — ব্যাংক ও পদভেদে ভিন্ন হয়।',
      noteEn: 'Typical steps — vary by bank and post.',
      sourceBn: SCALE_SOURCE_BN,
      sourceEn: SCALE_SOURCE_EN,
    },
    trend: {
      kind: 'pattern',
      rows: [
        { subjectBn: 'বাংলা', subjectEn: 'Bangla', values: [20] },
        { subjectBn: 'ইংরেজি', subjectEn: 'English', values: [20] },
        { subjectBn: 'গণিত', subjectEn: 'Mathematics', values: [20] },
        { subjectBn: 'অ্যানালিটিক্যাল অ্যাবিলিটি', subjectEn: 'Analytical Ability', values: [20] },
        { subjectBn: 'ব্যাংকিং জ্ঞান', subjectEn: 'Banking Knowledge', values: [10] },
        { subjectBn: 'তথ্য প্রযুক্তি', subjectEn: 'ICT', values: [10] },
      ],
      scale: 20,
      titleBn: 'সিনিয়র অফিসার (জেনারেল) প্রিলি — বর্তমান ধরন (১০০ MCQ, ৬০ মিনিট, ভুলে −০.২৫)',
      titleEn: 'Senior Officer (General) preliminary — current pattern (100 MCQ, 60 minutes, −0.25 per wrong answer)',
      sourceBn: 'BSCS নোটিশ ৩৪৮/২০২৬ (২৭ অক্টোবর ২০২৬) — MCQ নম্বর বিভাজন',
      sourceEn: 'BSCS Notice 348/2026 (27 Oct 2026) — MCQ marks split',
      caveatBn: 'এটি বছরভিত্তিক প্রবণতা নয় — সিনিয়র অফিসার (জেনারেল) পদের বর্তমান নম্বর বিভাজন। অফিসার (জেনারেল) পদের বিভাজন আলাদা (নিচে দেখুন)। বছরভিত্তিক গণনা যাচাই হয়নি।',
      caveatEn: 'This is not a year trend — it is the current Senior Officer (General) split. The Officer (General) split differs (see below). Year-wise counts are not verified.',
    },
    prep: {
      preliBn: [
        'পদভেদে ধরন আলাদা — সব ব্যাংক পদের একই মানবণ্টন নয়। সিনিয়র অফিসার (জেনারেল): বাংলা ২০, ইংরেজি ২০, গণিত ২০, অ্যানালিটিক্যাল ২০, ব্যাংকিং জ্ঞান ১০, তথ্যপ্রযুক্তি ১০ (BSCS নোটিশ ৩৪৮/২০২৬)',
        'অফিসার (জেনারেল): বাংলা ২৫, ইংরেজি ২৫, গণিত ও পরিমাণগত দক্ষতা ২০, সাধারণ জ্ঞান ২০, কম্পিউটারের মৌলিক জ্ঞান ১০ (BSCS সমন্বিত ১১ ব্যাংক বিজ্ঞপ্তি ১১৫/২০২৫) — এই পদে আলাদা ব্যাংকিং জ্ঞান/অ্যানালিটিক্যাল অংশ নেই',
        'বাংলাদেশ ব্যাংক সহকারী পরিচালক (AD) পদের বিভাজন সিনিয়র অফিসারের মতোই ছয় বিষয়ে (বাংলাদেশ ব্যাংক HRD-1 নোটিশ ৩৮/২০২৬, ৪ মে ২০২৬) — নিজের পদের বিজ্ঞপ্তি দিয়েই নিশ্চিত হোন',
        'গণিতই নির্ণায়ক — পাটিগণিত (শতকরা, অনুপাত, লাভ-ক্ষতি, সুদকষা, গড়, সময়-কাজ) আগে শেষ করুন',
        'ইংরেজি: শব্দভাণ্ডার (সমার্থক-বিপরীতার্থক, idiom) + ব্যাকরণ',
        'ব্যাংকিং জ্ঞান + সাধারণ জ্ঞান + কম্পিউটার — প্রতিদিনের খবর থেকে',
        'সময় ধরে MCQ অনুশীলনে গণিতে আটকে গেলে সেটি ছেড়ে পরের প্রশ্নে যান — শেষে সময় থাকলে ফিরে আসুন; ভুলে −০.২৫ যাচাইকৃত হলেও হারটি প্রতিটি বিজ্ঞপ্তি/প্রবেশপত্রেই ঠিক হয়, তাই নিজের পদের বিজ্ঞপ্তি থেকে নিশ্চিত হয়ে নিন',
      ],
      preliEn: [
        'The pattern differs by post — not every bank post shares one split. Senior Officer (General): Bangla 20, English 20, Mathematics 20, Analytical Ability 20, Banking Knowledge 10, ICT 10 (BSCS Notice 348/2026)',
        'Officer (General): Bangla 25, English 25, General Math & Quantitative Aptitude 20, General Knowledge 20, Basic Computer Knowledge 10 (BSCS Combined 11 Bank Circular 115/2025) — this post has no separate banking-knowledge or analytical section',
        'The Bangladesh Bank Assistant Director (AD) split follows the same six-subject shape as Senior Officer (Bangladesh Bank HRD-1 Notice 38/2026, 4 May 2026) — confirm against your own post’s circular',
        'Mathematics is the decider — finish arithmetic first (%, ratio, profit-loss, interest, averages, time-work)',
        'English: vocabulary (synonyms-antonyms, idioms) + grammar',
        'Banking knowledge + general knowledge + computer — from daily news',
        'The −0.25 rate is verified for recent circulars, but the rate is set in each circular/admit card — confirm it from your own post’s circular; negative marking differs by exam',
      ],
      writtenBn: [
        'সিনিয়র অফিসার লিখিত ২০০ নম্বর, ২ ঘণ্টা (BSCS নোটিশ ৩৪৮/২০২৬-এর লিখিত সিলেবাস) — ফোকাস রাইটিং English ৩০ + বাংলা ৩০, অ্যানালিটিক্যাল ৪০, অনুবাদ ২০, কম্প্রিহেনশন ২০, গণিত ৩০, সাধারণ জ্ঞান ১০, বাংলা ব্যাকরণ ১০, ব্যাংকিং জ্ঞান ১০',
        'অন্য পদের লিখিত বিভাজন একই হবে এমন ধরে নেবেন না — নিজের পদের নোটিশে দেওয়া লিখিত সিলেবাসই চূড়ান্ত',
        'ফোকাস রাইটিংয়ে সাম্প্রতিক অর্থনীতি ও ব্যাংকিং বিষয়গুলো আগে প্রস্তুত রাখুন',
      ],
      writtenEn: [
        'Senior Officer written: 200 marks, 2 hours (written syllabus in BSCS Notice 348/2026) — Focus Writing English 30 + Bangla 30, Analytical 40, translation 20, comprehension 20, mathematics 30, GK 10, Bangla grammar 10, banking knowledge 10',
        'Do not assume another post’s written split is the same — the written syllabus in your own post’s notice is final',
        'Prepare recent economy and banking topics for Focus Writing first',
      ],
      vivaBn: [
        'ব্যাংকিং ও অর্থনীতি সম্পর্কে মৌলিক ধারণা, নিজের শিক্ষা ও ব্যাংক পছন্দের কারণ প্রস্তুত রাখুন',
        'নিচের ভাইভা নির্দেশনাগুলো পড়ুন',
      ],
      vivaEn: [
        'Prepare basic banking and economics, your education and why you chose banking',
        'Read the viva guidance below',
      ],
      vivaNoteBn: 'ভাইভা সাধারণত ২৫ নম্বর — নিজের পদের বিজ্ঞপ্তি দিয়ে যাচাই করুন।',
      vivaNoteEn: 'Viva is usually 25 marks — verify against your post’s circular.',
    },
  },

  'primary-teacher': {
    slug: 'primary-teacher',
    circularBn: 'সরকারি প্রাথমিক বিদ্যালয় সহকারী শিক্ষক নিয়োগ ২০২৫',
    circularEn: 'Govt Primary School Assistant Teacher Recruitment 2025',
    statusBn: 'আবেদন শেষ — পরীক্ষার তারিখ প্রাথমিক শিক্ষা অধিদপ্তরের নোটিশে',
    statusEn: 'Applications closed — exam date per DPE notice',
    postsBn: '১৪,৩৮৫টি পদ (বিজ্ঞপ্তি ১: ১০,২১৯ + বিজ্ঞপ্তি ২: ৪,১৬৬)',
    postsEn: '14,385 posts (Circular 1: 10,219 + Circular 2: 4,166)',
    postsNoteBn: 'বিজ্ঞপ্তি ১ (৫ নভেম্বর ২০২৫): রাজশাহী, রংপুর, সিলেট, খুলনা, বরিশাল, ময়মনসিংহ। বিজ্ঞপ্তি ২ (১২ নভেম্বর ২০২৫): ঢাকা + চট্টগ্রাম (৩ পার্বত্য জেলা ছাড়া)।',
    postsNoteEn: 'Circular 1 (5 Nov 2025): Rajshahi, Rangpur, Sylhet, Khulna, Barisal, Mymensingh. Circular 2 (12 Nov 2025): Dhaka + Chattogram (except 3 hill districts).',
    feeBn: '৳১১২ (ফি ৳১০০ + টেলিটক চার্জ ৳১২)',
    feeEn: '৳112 (fee ৳100 + Teletalk charge ৳12)',
    deadlineBn: 'বিজ্ঞপ্তি ১: ২১ নভেম্বর ২০২৫ · বিজ্ঞপ্তি ২: ২৭ নভেম্বর ২০২৫',
    deadlineEn: 'Circular 1: 21 Nov 2025 · Circular 2: 27 Nov 2025',
    examDateBn: 'পরীক্ষার তারিখ বিজ্ঞপ্তি অনুযায়ী — অধিদপ্তরের নোটিশ দেখুন',
    examDateEn: 'Exam date per notice — see the DPE notice',
    circularSourceBn: 'প্রাথমিক শিক্ষা অধিদপ্তর — বিজ্ঞপ্তি ১ (৫ নভেম্বর ২০২৫) ও বিজ্ঞপ্তি ২ (১২ নভেম্বর ২০২৫, স্মারক ৩৮.০১.০০০০.১৪৩.১১.০২৪.২৫-২১৫)',
    circularSourceEn: 'Directorate of Primary Education — Circular 1 (5 Nov 2025) and Circular 2 (12 Nov 2025, memo 38.01.0000.143.11.024.25-215)',
    age: {
      minAge: 21,
      maxAge: 32,
      sourceBn: 'সরকারি চাকরিতে প্রবেশের বয়স ৩২ সংক্রান্ত অধ্যাদেশ (১৮ নভেম্বর ২০২৪); ন্যূনতম ২১ (স্নাতক আবশ্যক)',
      sourceEn: 'Ordinance raising the govt entry age to 32 (18 Nov 2024); minimum 21 (degree required)',
    },
    salary: {
      rows: [
        {
          postBn: 'সহকারী শিক্ষক (প্রাথমিক বিদ্যালয়)',
          postEn: 'Assistant Teacher (Primary School)',
          grade: 13,
          basic2015: 11000,
          maxBasic2015: 26590,
          basic2026: 24000,
          maxBasic2026: 58000,
        },
      ],
      allowancesBn: GOVT_ALLOWANCES_BN,
      allowancesEn: GOVT_ALLOWANCES_EN,
      promotionBn: ['সহকারী শিক্ষক (১৩তম গ্রেড)', 'প্রধান শিক্ষক (গ্রেড বিজ্ঞপ্তি অনুযায়ী)'],
      promotionEn: ['Assistant Teacher (Grade 13)', 'Head Teacher (grade per circular)'],
      noteBn: 'প্রধান শিক্ষকের গ্রেড যাচাই হয়নি — এখানে লেখা হয়নি।',
      noteEn: 'The head teacher’s grade is not verified — not shown here.',
      sourceBn: SCALE_SOURCE_BN,
      sourceEn: SCALE_SOURCE_EN,
    },
    trend: {
      kind: 'pattern',
      rows: [
        { subjectBn: 'বাংলা', subjectEn: 'Bangla', values: [25] },
        { subjectBn: 'ইংরেজি', subjectEn: 'English', values: [25] },
        { subjectBn: 'গণিত ও দৈনন্দিন বিজ্ঞান', subjectEn: 'Mathematics & Everyday Science', values: [20] },
        { subjectBn: 'সাধারণ জ্ঞান (বাংলাদেশ ও আন্তর্জাতিক)', subjectEn: 'General Knowledge (Bangladesh & International)', values: [20] },
      ],
      scale: 25,
      titleBn: 'প্রাথমিক শিক্ষক লিখিত (MCQ) — বর্তমান ধরন (৯০ নম্বর, ৯০ মিনিট, পাস ৫০%)',
      titleEn: 'Primary Teacher written (MCQ) — current pattern (90 marks, 90 minutes, pass 50%)',
      sourceBn: 'সরকারি প্রাথমিক বিদ্যালয় শিক্ষক নিয়োগ বিধিমালা ২০২৫ (২৮ আগস্ট ২০২৫) — বিষয়ভিত্তিক মানবণ্টন',
      sourceEn: 'Government Primary School Teacher Recruitment Rules 2025 (28 Aug 2025) — subject-wise marks split',
      caveatBn: 'এটি বছরভিত্তিক প্রবণতা নয় — বিধিমালার বিষয়ভিত্তিক মানবণ্টন। বিধিমালায় টপিকভিত্তিক বিভাজন দেওয়া নেই, তাই কোনো টপিকের নির্দিষ্ট সংখ্যা এখানে লেখা হয়নি। বছরভিত্তিক গণনা যাচাই হয়নি।',
      caveatEn: 'This is not a year trend — it is the subject-wise split in the Rules. The Rules give no topic-wise split, so no fixed count per topic is written here. Year-wise counts are not verified.',
    },
    prep: {
      preliBn: [
        'বিষয়ভিত্তিক মানবণ্টন (নিয়োগ বিধিমালা ২০২৫): বাংলা ২৫, ইংরেজি ২৫, গণিত ও দৈনন্দিন বিজ্ঞান ২০, সাধারণ জ্ঞান (বাংলাদেশ ও আন্তর্জাতিক) ২০ — মোট ৯০',
        'সাধারণ নির্দেশনা (অফিসিয়াল টপিক-সিলেবাস নয়): বিধিমালায় টপিকভিত্তিক তালিকা নেই — নিচের টপিকগুলো আগের পরীক্ষার ধরন থেকে নেওয়া প্রস্তুতির দিকনির্দেশনা, কোনো টপিকে নির্দিষ্ট সংখ্যক প্রশ্ন আসবেই এমন নয়',
        'ইংরেজি: Preposition ও Right Form of Verb আগের পরীক্ষাগুলোতে নিয়মিত এসেছে — সংখ্যা প্রতি বছর বদলাতে পারে',
        'বাংলা ব্যাকরণ: সন্ধি, সমাস, কারক, বানান ও শব্দভাণ্ডার সমান গুরুত্বে পড়ুন',
        'গণিত ও দৈনন্দিন বিজ্ঞান: শতকরা, বীজগণিত, জ্যামিতি ও দৈনন্দিন বিজ্ঞানের মৌলিক ধারণা; সাধারণ জ্ঞান: বাংলাদেশ, মুক্তিযুদ্ধ ও আন্তর্জাতিক বিষয়',
        'প্রাথমিক শিক্ষক হিসেবে শিশুদের শেখানোর ধারণা ও প্রাথমিক স্তরের পাঠ্যবইয়ের বিষয়বস্তু সম্পর্কে পরিষ্কার ধারণা রাখুন — ভাইভায় এ ধরনের প্রশ্ন আসতে পারে',
      ],
      preliEn: [
        'Subject-wise split (Recruitment Rules 2025): Bangla 25, English 25, Mathematics & Everyday Science 20, General Knowledge (Bangladesh & International) 20 — total 90',
        'General guidance (not an official topic syllabus): the Rules contain no topic-wise list — the topics below are preparation guidance from past exam patterns, and no topic is guaranteed a fixed number of questions',
        'English: Preposition and Right Form of Verb appeared regularly in past tests — counts can change each year',
        'Bangla grammar: study sandhi, samas, karak, spelling and vocabulary with equal weight',
        'Mathematics & Everyday Science: percentage, algebra, geometry and basic everyday-science ideas; GK: Bangladesh, the Liberation War and international affairs',
      ],
      writtenBn: [
        'প্রাথমিক শিক্ষকে আলাদা লিখিত পরীক্ষা নেই — MCQ-ই লিখিত (৯০ নম্বর, ৯০ মিনিট), তারপর ভাইভা',
        'MCQ-তে পাস ৫০% (৪৫ নম্বর) — ভুল উত্তরে −০.২৫ (হারটি বিধিমালায় নয়, ২০২৬ সালের জানুয়ারির পরীক্ষার নোটিশ/প্রবেশপত্রের নির্দেশনায় দেওয়া; নিজের প্রবেশপত্র দিয়েই নিশ্চিত হোন — ঋণাত্মক নম্বর পরীক্ষাভেদে আলাদা)',
      ],
      writtenEn: [
        'There is no separate written test for Primary Teacher — the MCQ is the written test (90 marks, 90 minutes), then viva',
        'MCQ pass mark 50% (45 marks) — −0.25 per wrong answer (the rate is not in the Rules; it comes from the Jan 2026 exam notice/admit-card instructions — confirm from your own admit card; negative marking differs by exam)',
      ],
      vivaBn: ['ভাইভা ১০ নম্বর, পাস ৫০% (৫ নম্বর) — নিজের জেলা ও শিক্ষা সম্পর্কে প্রস্তুত থাকুন', 'নিচের ভাইভা নির্দেশনাগুলো পড়ুন'],
      vivaEn: ['Viva: 10 marks, pass 50% (5 marks) — be ready about your district and education', 'Read the viva guidance below'],
    },
  },

  ntrca: {
    slug: 'ntrca',
    circularBn: '১৮তম শিক্ষক নিবন্ধন (সর্বশেষ যাচাইকৃত ধরন)',
    circularEn: '18th Teacher Registration (last verified pattern)',
    statusBn: '১৯তম নিবন্ধন নিয়ে পরস্পরবিরোধী তথ্য — ntrca.gov.bd দেখুন',
    statusEn: 'Conflicting reports about the 19th registration — see ntrca.gov.bd',
    postsBn: 'যাচাই হয়নি — ১৯তমের পদসংখ্যা প্রকাশিত হয়নি',
    postsEn: 'Not verified — 19th post count not published',
    feeBn: 'যাচাই হয়নি (১৮তমে ৳৩৫০ ছিল — ১৯তমের ফি নিশ্চিত নয়)',
    feeEn: 'Not verified (18th was ৳350 — 19th fee unconfirmed)',
    deadlineBn: 'যাচাই হয়নি',
    deadlineEn: 'Not verified',
    examDateBn: '১৯তমের পরীক্ষার তারিখ নিশ্চিত নয়',
    examDateEn: '19th exam date unconfirmed',
    circularSourceBn: 'NTRCA SHOW-DOC (১৮তম ধরন) ও ১৯তম সংক্রান্ত প্রতিবেদন',
    circularSourceEn: 'NTRCA SHOW-DOC (18th pattern) and 19th reports',
    age: {
      minAge: 18,
      maxAge: 35,
      noteBn: 'স্কুল-২ পর্যায়ে ন্যূনতম ১৮, স্কুল/কলেজ পর্যায়ে ন্যূনতম ২১',
      noteEn: 'School-2 level minimum 18, school/college minimum 21',
      sourceBn: 'NTRCA নিয়োগ বিধি — বয়স ১৮–৩৫',
      sourceEn: 'NTRCA recruitment rules — age 18–35',
    },
    salary: {
      rows: [
        {
          postBn: 'সহকারী শিক্ষক (বিএড ছাড়া)',
          postEn: 'Assistant Teacher (without BEd)',
          grade: 11,
          basic2015: 12500,
          maxBasic2015: 32240,
          basic2026: 25000,
          maxBasic2026: 60500,
        },
        {
          postBn: 'সহকারী শিক্ষক (বিএড-সহ)',
          postEn: 'Assistant Teacher (with BEd)',
          grade: 10,
          basic2015: 16000,
          maxBasic2015: 38640,
          basic2026: 32000,
          maxBasic2026: 77300,
        },
        {
          postBn: 'প্রভাষক (কলেজ)',
          postEn: 'Lecturer (College)',
          grade: 9,
          basic2015: 22000,
          maxBasic2015: 53060,
          basic2026: 44000,
          maxBasic2026: 105900,
        },
      ],
      allowancesBn: 'বাড়ি ভাড়া ৳২,০০০ (ন্যূনতম) + চিকিৎসা ভাতা ৳৫০০; বেতন থেকে ১০% কর্তন (৬% অবসর + ৪% কল্যাণ); উৎসব ভাতা মূল বেতনের ২৫% × ২ বার; বৈশাখী ভাতা ২০%। কর্তনের পর হাতে পাওয়া যায় প্রায়: বিএড ছাড়া ৳১৩,৭৫০, বিএড-সহ ৳১৬,৯০০, প্রভাষক ৳২২,৩০০।',
      allowancesEn: 'House rent ৳2,000 (minimum) + medical ৳500; 10% deduction (6% retirement + 4% welfare); festival bonus 25% of basic × 2; Boishakhi 20%. Net after deduction approx: without BEd ৳13,750, with BEd ৳16,900, Lecturer ৳22,300.',
      promotionBn: ['সহকারী শিক্ষক (১১/১০ গ্রেড) — সিনিয়র শিক্ষক (৯ম গ্রেড)', 'সহকারী অধ্যাপক (৬ষ্ঠ গ্রেড)', 'অধ্যক্ষ (৪র্থ গ্রেড)'],
      promotionEn: ['Assistant Teacher (Grades 11/10) — Senior Teacher (Grade 9)', 'Assistant Professor (Grade 6)', 'Principal (Grade 4)'],
      noteBn: '২০২৬ সালের ৯ম পে-স্কেলে এমপিও অন্তর্ভুক্তির ঘোষণা হয়েছে (২৮ নভেম্বর ২০২৬), তবে অর্থ বিভাগের আদেশ এখনো হয়নি — ২০২৬ সালের অঙ্ক ঘোষিত, এখনো প্রযোজ্য নয়।',
      noteEn: 'MPO inclusion in the 9th pay scale was announced (28 Nov 2026), but the Finance Division order has not been issued — the 2026 figures are announced, not yet payable.',
      sourceBn: SCALE_SOURCE_BN + ' এমপিও বেতন কাঠামো (নভেম্বর ২০২৬)',
      sourceEn: SCALE_SOURCE_EN + ' MPO pay structure (Nov 2026)',
    },
    trend: {
      kind: 'pattern',
      rows: [
        { subjectBn: 'বাংলা', subjectEn: 'Bangla', values: [25] },
        { subjectBn: 'ইংরেজি', subjectEn: 'English', values: [25] },
        { subjectBn: 'গণিত', subjectEn: 'Mathematics', values: [25] },
        { subjectBn: 'সাধারণ জ্ঞান', subjectEn: 'General Knowledge', values: [25] },
      ],
      scale: 25,
      titleBn: '১৮তম নিবন্ধন প্রিলি — বর্তমান ধরন (১০০ MCQ, ৬০ মিনিট, ভুলে −০.২৫, পাস ৪০%)',
      titleEn: '18th registration preliminary — current pattern (100 MCQ, 60 minutes, −0.25 per wrong answer, pass 40%)',
      sourceBn: 'NTRCA SHOW-DOC (১৮তম ধরন)',
      sourceEn: 'NTRCA SHOW-DOC (18th pattern)',
      caveatBn: 'এটি বছরভিত্তিক প্রবণতা নয় — বর্তমান ধরনের নম্বর বিভাজন। বছরভিত্তিক গণনা যাচাই হয়নি। ১৯তমের ধরন পরিবর্তিত হতে পারে।',
      caveatEn: 'This is the current pattern split, not a year trend — year-wise counts are not verified. The 19th pattern may change.',
    },
    prep: {
      preliBn: [
        'প্রিলি ১০০ MCQ, ৬০ মিনিট, ভুলে −০.২৫, পাস ৪০% (১৮তম ধরন অনুযায়ী — নতুন বিজ্ঞপ্তিতে বদলাতে পারে)',
        'বাংলা ২৫ (অফিসিয়াল সিলেবাস, ১৮তম): ভাষারীতি ও বিরাম চিহ্ন, বাগধারা ও বাগবিধি, ভুল সংশোধন, যথার্থ অনুবাদ, সন্ধি বিচ্ছেদ, কারক ও বিভক্তি, সমাস ও প্রত্যয়, সমার্থক ও বিপরীতার্থক শব্দ, বাক্য সংকোচন, লিঙ্গ পরিবর্তন',
        'ইংরেজি ২৫ (অফিসিয়াল সিলেবাস, ১৮তম): Completing sentences, Bengali-to-English translation, change of parts of speech, right forms of verb, fill in the blanks, transformation of sentences, synonyms–antonyms, idioms and phrases',
        'গণিত ২৫ (অফিসিয়াল সিলেবাস, ১৮তম): পাটিগণিত (গড়, লসাগু-গসাগু, ঐকিক নিয়ম, শতকরা, সুদকষা, লাভ-ক্ষতি, অনুপাত); বীজগণিত (উৎপাদক, বর্গ-ঘন সূত্র, সূচক ও লগারিদম); জ্যামিতি (পরিমিতি ও ত্রিকোণমিতির মৌলিক ধারণা)',
        'সাধারণ জ্ঞান ২৫ (অফিসিয়াল সিলেবাস, ১৮তম): বাংলাদেশ সম্পর্কিত বিষয়, আন্তর্জাতিক বিষয় ও চলতি ঘটনাবলি, বিজ্ঞান-প্রযুক্তি-পরিবেশ-রোগব্যাধির মৌলিক জ্ঞান',
        '১৯তমের আলাদা সিলেবাস ntrca.gov.bd-তে প্রকাশিত হয়নি (২৪ ডিসেম্বর ২০২৬ পর্যন্ত যাচাই) — উপরের বিষয়তালিকা ১৮তমের অফিসিয়াল সিলেবাসের, নতুন বিজ্ঞপ্তি এলে সেটাই চূড়ান্ত',
        'নিবন্ধনের পর নিয়োগের ধাপ আলাদা — কোন প্রতিষ্ঠানে আবেদন করবেন, তার শর্ত ও সময়সীমা NTRCA-এর অফিসিয়াল নোটিশ থেকে যাচাই করে এগোন, তৃতীয় পক্ষের পোস্টের ওপর নির্ভর করবেন না',
      ],
      preliEn: [
        'Preliminary: 100 MCQ, 60 minutes, −0.25 per wrong answer, pass 40% (18th pattern — a new circular may change it)',
        'Bangla 25 (official syllabus, 18th): language style and punctuation, idioms, error correction, accurate translation, sandhi, karak and case endings, samas and suffixes, synonyms–antonyms, sentence contraction, gender change',
        'English 25 (official syllabus, 18th): completing sentences, Bengali-to-English translation, change of parts of speech, right forms of verb, fill in the blanks, transformation of sentences, synonyms–antonyms, idioms and phrases',
        'Mathematics 25 (official syllabus, 18th): arithmetic (average, LCM–HCF, unitary method, percentage, interest, profit-loss, ratio); algebra (factorisation, square–cube identities, indices and logarithms); geometry (basic mensuration and trigonometry)',
        'General Knowledge 25 (official syllabus, 18th): Bangladesh affairs, international affairs and current events, basic science, technology, environment and disease',
        'No separate 19th syllabus has been published on ntrca.gov.bd (checked 24 Dec 2026) — the topic list above is the official 18th syllabus; a new circular, once issued, is final',
      ],
      writtenBn: [
        'লিখিত (বিষয়ভিত্তিক): ১০০ নম্বর, ৩ ঘণ্টা, পাস ৪০ নম্বর',
        'লিখিত সিলেবাস পর্যায় ও বিষয় অনুযায়ী আলাদা PDF-এ ntrca.gov.bd-তে দেওয়া থাকে (স্কুল-২: ২০০ সিরিজের কোড, স্কুল: ৩০০ সিরিজ, কলেজ: ৪০০ সিরিজ) — নিজের বিষয়ের কোডের সিলেবাস ধরে প্রস্তুতি নিন, প্রিলির বই দিয়ে লিখিত হবে না',
      ],
      writtenEn: [
        'Written (subject-based): 100 marks, 3 hours, pass 40 marks',
        'The written syllabus is published on ntrca.gov.bd as a separate PDF by level and subject (School-2: 200-series codes, School: 300-series, College: 400-series) — prepare from your own subject code’s syllabus; preliminary books will not cover the written test',
      ],
      vivaBn: ['ভাইভা ২০ নম্বর (শিক্ষাগত ফল ১২ + মৌখিক ৮), পাস ৮ নম্বর', 'নিজের বিষয় ও শিক্ষকতা সম্পর্কে প্রস্তুত থাকুন'],
      vivaEn: ['Viva: 20 marks (academic results 12 + oral 8), pass 8 marks', 'Be ready about your subject and teaching'],
    },
  },

  ministries: {
    slug: 'ministries',
    circularBn: 'মন্ত্রণালয় / অধিদপ্তর নিয়োগ (পদভেদে বিজ্ঞপ্তি আলাদা)',
    circularEn: 'Ministry / Department recruitment (circulars vary by post)',
    statusBn: 'একক বিজ্ঞপ্তি নেই — নিজের পদের বিজ্ঞপ্তি দেখুন',
    statusEn: 'No single circular — see your post’s circular',
    postsBn: 'পদভেদে আলাদা — যাচাই হয়নি',
    postsEn: 'Varies by post — not verified',
    feeBn: 'পদভেদে আলাদা — যাচাই হয়নি',
    feeEn: 'Varies by post — not verified',
    deadlineBn: 'পদভেদে আলাদা — যাচাই হয়নি',
    deadlineEn: 'Varies by post — not verified',
    examDateBn: 'পদভেদে আলাদা — যাচাই হয়নি',
    examDateEn: 'Varies by post — not verified',
    circularSourceBn: 'বাংলাদেশ সচিবালয় নিয়োগ বিধিমালা ২০১৪ ও খাদ্য অধিদপ্তরের নোটিশ (২০ সেপ্টেম্বর ২০২৫)',
    circularSourceEn: 'Bangladesh Secretariat Recruitment Rules 2014 and the Food Directorate notice (20 Sep 2025)',
    age: {
      minAge: 18,
      maxAge: 32,
      noteBn: 'পদভেদে ন্যূনতম বয়স আলাদা — শিক্ষাগত যোগ্যতা (এইচএসসি/স্নাতক) অনুযায়ী',
      noteEn: 'Minimum age varies by post — by qualification (HSC/degree)',
      sourceBn: 'সরকারি চাকরিতে প্রবেশের সাধারণ বয়সসীমা ১৮–৩২ (অধ্যাদেশ, ১৮ নভেম্বর ২০২৪)',
      sourceEn: 'General govt entry age window 18–32 (Ordinance, 18 Nov 2024)',
    },
    salary: {
      rows: [
        {
          postBn: 'কম্পিউটার অপারেটর (উদাহরণ)',
          postEn: 'Computer Operator (example)',
          grade: 13,
          basic2015: 11000,
          maxBasic2015: 26590,
          basic2026: 24000,
          maxBasic2026: 58000,
        },
        {
          postBn: 'অফিস সহকারী-কাম-কম্পিউটার মুদ্রাক্ষরিক (উদাহরণ)',
          postEn: 'Office Assistant-cum-Computer Typist (example)',
          grade: 16,
          basic2015: 9300,
        },
      ],
      allowancesBn: GOVT_ALLOWANCES_BN,
      allowancesEn: GOVT_ALLOWANCES_EN,
      promotionBn: ['পদভেদে ভিন্ন — নিজের পদের সার্ভিস রুল দেখুন'],
      promotionEn: ['Varies by post — see your post’s service rules'],
      noteBn: 'উদাহরণ মাত্র — মন্ত্রণালয়ের পদভেদে গ্রেড আলাদা হয়। ১৬তম গ্রেডের ২০২৬ সালের অঙ্ক প্রকাশিত হয়নি।',
      noteEn: 'Examples only — grades vary by ministry post. The 2026 figure for Grade 16 has not been published.',
      sourceBn: SCALE_SOURCE_BN,
      sourceEn: SCALE_SOURCE_EN,
    },
    trend: {
      kind: 'pattern',
      rows: [
        { subjectBn: 'বাংলা', subjectEn: 'Bangla', values: [30] },
        { subjectBn: 'ইংরেজি', subjectEn: 'English', values: [30] },
        { subjectBn: 'গণিত', subjectEn: 'Mathematics', values: [20] },
        { subjectBn: 'সাধারণ জ্ঞান', subjectEn: 'General Knowledge', values: [20] },
      ],
      scale: 30,
      titleBn: 'লিখিত — বর্তমান ধরন (১০০ নম্বর, ভাইভা ১০, মোট ১১০; পাস ৫০%)',
      titleEn: 'Written — current pattern (100 marks, viva 10, total 110; pass 50%)',
      sourceBn: 'বাংলাদেশ সচিবালয় নিয়োগ বিধিমালা ২০১৪',
      sourceEn: 'Bangladesh Secretariat Recruitment Rules 2014',
      caveatBn: 'এটি বছরভিত্তিক প্রবণতা নয় — বর্তমান ধরনের নম্বর বিভাজন। বছরভিত্তিক গণনা যাচাই হয়নি। অধিদপ্তরের সাধারণ পদের ২০১৯ সালের বিধিতে লিখিত ৭০ + ভাইভা ৩০ = ১০০ (ভিন্ন)।',
      caveatEn: 'This is the current pattern split, not a year trend — year-wise counts are not verified. The 2019 rules for directorate common posts differ (written 70 + viva 30 = 100).',
    },
    prep: {
      preliBn: [
        'লিখিত ১০০ নম্বর: বাংলা ৩০, English ৩০, গণিত ২০, সাধারণ জ্ঞান ২০ — ভাইভা ১০, মোট ১১০; পাস ৫০%',
        'সাম্প্রতিক পরীক্ষায় লিখিত MCQ আকারে হয় (খাদ্য অধিদপ্তর নোটিশ, ২০ সেপ্টেম্বর ২০২৫: MCQ ১০০, ৯০ মিনিট)',
        'নেগেটিভ মার্কিংয়ের নির্দিষ্ট সংখ্যা নেই — নিজের পদের বিজ্ঞপ্তি দেখুন',
      ],
      preliEn: [
        'Written 100 marks: Bangla 30, English 30, Mathematics 20, GK 20 — viva 10, total 110; pass 50%',
        'Recent exams take the written as MCQ (Food Directorate notice, 20 Sep 2025: MCQ 100, 90 minutes)',
        'No fixed negative-marking number — see your post’s circular',
      ],
      writtenBn: [
        'লিখিতই মূল পরীক্ষা — বাংলা ও ইংরেজি (৬০ নম্বর) আগে শেষ করুন',
        'অধিদপ্তরের কমন পদের ২০১৯ সালের বিধিতে লিখিত ৭০ + ভাইভা ৩০ = ১০০ — নিজের পদ কোন বিধিতে, তা বিজ্ঞপ্তি থেকে যাচাই করুন',
        'কমন পদ বিধিমালা ২০১৯ (উচ্চমান সহকারী, সাঁটলিপিকার/সাঁটমুদ্রাক্ষরিক-কাম-কম্পিউটার অপারেটর, অফিস সহকারী-কাম-কম্পিউটার মুদ্রাক্ষরিকসহ সংশ্লিষ্ট পদ): লিখিত ৭০ নম্বর, ৯০ মিনিট — বাংলা ২০, ইংরেজি ২০, গণিত ১৫, সাধারণ জ্ঞান ১৫; পাস ৫০%; পদ অনুযায়ী সাঁটলিপি/কম্পিউটার মুদ্রাক্ষর পরীক্ষায়ও উত্তীর্ণ হতে হয়',
        'কমন পদ বিধিমালা ২০১৯ (ফটোকপি অপারেটর, ডেসপাচ রাইডার, অফিস সহায়ক): লিখিত ৭০ নম্বর, ১ ঘণ্টা — বাংলা ২০, ইংরেজি ২০, গণিত ২০, সাধারণ জ্ঞান ১০; পাস ৫০%, ভাইভা ৩০',
        'বিষয়ভিত্তিক টপিক সিলেবাস বিধিমালায় দেওয়া নেই — বাংলা/ইংরেজি ব্যাকরণ ও অনুবাদ, গণিতের মৌলিক অংশ এবং বাংলাদেশ বিষয়াবলি ও সাম্প্রতিক ঘটনা সাধারণ প্রস্তুতি হিসেবে পড়ুন, টপিকের নম্বর ধরে নেবেন না',
      ],
      writtenEn: [
        'The written test is the main exam — finish Bangla and English (60 marks) first',
        'The 2019 rules for directorate common posts are written 70 + viva 30 = 100 — check which rules your post follows',
        'Common Posts Rules 2019 (Upper Division Assistant, Stenographer/Steno-typist-cum-Computer Operator, Office Assistant-cum-Computer Typist and related posts): written 70 marks in 90 minutes — Bangla 20, English 20, Mathematics 15, GK 15; pass 50%; shorthand/computer typing tests must also be passed where the post requires them',
        'Common Posts Rules 2019 (Photocopy Operator, Despatch Rider, Office Support Staff): written 70 marks in 1 hour — Bangla 20, English 20, Mathematics 20, GK 10; pass 50%, viva 30',
        'The rules give no topic-wise syllabus — study Bangla/English grammar and translation, basic mathematics, Bangladesh affairs and current affairs as general preparation; do not assume topic marks',
      ],
      vivaBn: ['ভাইভা ১০ নম্বর (সচিবালয় বিধি) — নিজের পদ ও মন্ত্রণালয় সম্পর্কে প্রস্তুত থাকুন', 'নিচের ভাইভা নির্দেশনাগুলো পড়ুন'],
      vivaEn: ['Viva: 10 marks (Secretariat rules) — be ready about your post and ministry', 'Read the viva guidance below'],
      vivaNoteBn: '২০২৬ সালের সেপ্টেম্বরের খসড়া মানকরণ (গ্রেড ১১–২০) এখনো চূড়ান্ত নয় — কোনো গেজেট হয়নি, তাই এখানে ধরন হিসেবে দেখানো হয়নি।',
      vivaNoteEn: 'The Sep 2026 draft standardisation (grades 11–20) is not final — no gazette, so it is not shown as the pattern.',
    },
  },

  dgfood: {
    slug: 'dgfood',
    circularBn: 'খাদ্য অধিদপ্তর নিয়োগ (পদভেদে বিজ্ঞপ্তি আলাদা)',
    circularEn: 'Food Directorate recruitment (circulars vary by post)',
    statusBn: 'পদভেদে বিজ্ঞপ্তি আলাদা — সর্বশেষ নোটিশ ২০ সেপ্টেম্বর ২০২৫',
    statusEn: 'Circulars vary by post — latest notice 20 Sep 2025',
    postsBn: 'পদভেদে আলাদা — যাচাই হয়নি',
    postsEn: 'Varies by post — not verified',
    feeBn: 'পদভেদে আলাদা — যাচাই হয়নি',
    feeEn: 'Varies by post — not verified',
    deadlineBn: 'পদভেদে আলাদা — যাচাই হয়নি',
    deadlineEn: 'Varies by post — not verified',
    examDateBn: 'অফিস সহকারী-কাম-কম্পিউটার মুদ্রাক্ষরিক পরীক্ষার নোটিশ ২০ সেপ্টেম্বর ২০২৫',
    examDateEn: 'Office Assistant-cum-Computer Typist exam notice 20 Sep 2025',
    circularSourceBn: 'খাদ্য অধিদপ্তরের পরীক্ষার নোটিশ (২০ সেপ্টেম্বর ২০২৫) ও সচিবালয় নিয়োগ বিধিমালা ২০১৪',
    circularSourceEn: 'Food Directorate exam notice (20 Sep 2025) and Secretariat Recruitment Rules 2014',
    age: {
      minAge: 18,
      maxAge: 32,
      noteBn: 'পদভেদে ন্যূনতম বয়স আলাদা — শিক্ষাগত যোগ্যতা অনুযায়ী',
      noteEn: 'Minimum age varies by post — by qualification',
      sourceBn: 'সরকারি চাকরিতে প্রবেশের সাধারণ বয়সসীমা ১৮–৩২ (অধ্যাদেশ, ১৮ নভেম্বর ২০২৪)',
      sourceEn: 'General govt entry age window 18–32 (Ordinance, 18 Nov 2024)',
    },
    salary: {
      rows: [
        {
          postBn: 'অফিস সহকারী-কাম-কম্পিউটার মুদ্রাক্ষরিক (উদাহরণ)',
          postEn: 'Office Assistant-cum-Computer Typist (example)',
          grade: 16,
          basic2015: 9300,
        },
      ],
      allowancesBn: GOVT_ALLOWANCES_BN,
      allowancesEn: GOVT_ALLOWANCES_EN,
      promotionBn: ['পদভেদে ভিন্ন — নিজের পদের সার্ভিস রুল দেখুন'],
      promotionEn: ['Varies by post — see your post’s service rules'],
      noteBn: 'উদাহরণ মাত্র — খাদ্য অধিদপ্তরের পদভেদে গ্রেড আলাদা হয়। ১৬তম গ্রেডের ২০২৬ সালের অঙ্ক প্রকাশিত হয়নি।',
      noteEn: 'Example only — grades vary by Food Directorate post. The 2026 figure for Grade 16 has not been published.',
      sourceBn: SCALE_SOURCE_BN,
      sourceEn: SCALE_SOURCE_EN,
    },
    trend: {
      kind: 'pattern',
      rows: [
        { subjectBn: 'বাংলা', subjectEn: 'Bangla', values: [30] },
        { subjectBn: 'ইংরেজি', subjectEn: 'English', values: [30] },
        { subjectBn: 'গণিত', subjectEn: 'Mathematics', values: [20] },
        { subjectBn: 'সাধারণ জ্ঞান', subjectEn: 'General Knowledge', values: [20] },
      ],
      scale: 30,
      titleBn: 'লিখিত (MCQ) — বর্তমান ধরন (১০০ নম্বর, ৯০ মিনিট, ভাইভা ১০, পাস ৫০%)',
      titleEn: 'Written (MCQ) — current pattern (100 marks, 90 minutes, viva 10, pass 50%)',
      sourceBn: 'খাদ্য অধিদপ্তরের পরীক্ষার নোটিশ (২০ সেপ্টেম্বর ২০২৫)',
      sourceEn: 'Food Directorate exam notice (20 Sep 2025)',
      caveatBn: 'এটি বছরভিত্তিক প্রবণতা নয় — বর্তমান ধরনের নম্বর বিভাজন। বছরভিত্তিক গণনা যাচাই হয়নি।',
      caveatEn: 'This is the current pattern split, not a year trend — year-wise counts are not verified.',
    },
    prep: {
      preliBn: [
        'লিখিত MCQ ১০০ নম্বর, ৯০ মিনিট: বাংলা ৩০, English ৩০, গণিত ২০, সাধারণ জ্ঞান ২০ — ভাইভা ১০, পাস ৫০%',
        'নেগেটিভ মার্কিংয়ের নির্দিষ্ট সংখ্যা নেই — নিজের পদের বিজ্ঞপ্তি দেখুন',
      ],
      preliEn: [
        'Written MCQ 100 marks, 90 minutes: Bangla 30, English 30, Mathematics 20, GK 20 — viva 10, pass 50%',
        'No fixed negative-marking number — see your post’s circular',
      ],
      writtenBn: ['লিখিতই মূল পরীক্ষা — বাংলা ও ইংরেজি (৬০ নম্বর) আগে শেষ করুন'],
      writtenEn: ['The written test is the main exam — finish Bangla and English (60 marks) first'],
      vivaBn: ['ভাইভা ১০ নম্বর — নিজের পদ ও অধিদপ্তর সম্পর্কে প্রস্তুত থাকুন', 'নিচের ভাইভা নির্দেশনাগুলো পড়ুন'],
      vivaEn: ['Viva: 10 marks — be ready about your post and directorate', 'Read the viva guidance below'],
    },
  },

  'grade-11-20': {
    slug: 'grade-11-20',
    circularBn: '১১–২০ গ্রেড নিয়োগ (পদভেদে বিজ্ঞপ্তি আলাদা)',
    circularEn: 'Grade 11–20 recruitment (circulars vary by post)',
    statusBn: 'একক বিজ্ঞপ্তি নেই — নিজের পদের বিজ্ঞপ্তি দেখুন',
    statusEn: 'No single circular — see your post’s circular',
    postsBn: 'পদভেদে আলাদা — যাচাই হয়নি',
    postsEn: 'Varies by post — not verified',
    feeBn: 'পদভেদে আলাদা — যাচাই হয়নি',
    feeEn: 'Varies by post — not verified',
    deadlineBn: 'পদভেদে আলাদা — যাচাই হয়নি',
    deadlineEn: 'Varies by post — not verified',
    examDateBn: 'পদভেদে আলাদা — যাচাই হয়নি',
    examDateEn: 'Varies by post — not verified',
    circularSourceBn: 'সরকারি চাকরিতে নিয়োগের সাধারণ বিধি — একক বিজ্ঞপ্তি নেই',
    circularSourceEn: 'General govt recruitment rules — no single circular',
    age: {
      minAge: 18,
      maxAge: 32,
      noteBn: 'পদভেদে ন্যূনতম বয়স আলাদা — শিক্ষাগত যোগ্যতা (এসএসসি/এইচএসসি/স্নাতক) অনুযায়ী',
      noteEn: 'Minimum age varies by post — by qualification (SSC/HSC/degree)',
      sourceBn: 'সরকারি চাকরিতে প্রবেশের সাধারণ বয়সসীমা ১৮–৩২ (অধ্যাদেশ, ১৮ নভেম্বর ২০২৪)',
      sourceEn: 'General govt entry age window 18–32 (Ordinance, 18 Nov 2024)',
    },
    salary: {
      rows: [
        { postBn: 'গ্রেড ১১', postEn: 'Grade 11', grade: 11, basic2015: 12500, maxBasic2015: 32240, basic2026: 25000, maxBasic2026: 60500 },
        { postBn: 'গ্রেড ১৩', postEn: 'Grade 13', grade: 13, basic2015: 11000, maxBasic2015: 26590, basic2026: 24000, maxBasic2026: 58000 },
        { postBn: 'গ্রেড ১৬', postEn: 'Grade 16', grade: 16, basic2015: 9300 },
        { postBn: 'গ্রেড ২০', postEn: 'Grade 20', grade: 20, basic2015: 8250, maxBasic2015: 20010, basic2026: 20000 },
      ],
      allowancesBn: GOVT_ALLOWANCES_BN,
      allowancesEn: GOVT_ALLOWANCES_EN,
      promotionBn: ['পদভেদে ভিন্ন — নিজের পদের সার্ভিস রুল দেখুন'],
      promotionEn: ['Varies by post — see your post’s service rules'],
      noteBn: 'পরিসর মাত্র — পদভেদে গ্রেড আলাদা হয়। ১৬তম গ্রেডের ২০২৬ সালের অঙ্ক প্রকাশিত হয়নি।',
      noteEn: 'Range only — grades vary by post. The 2026 figure for Grade 16 has not been published.',
      sourceBn: SCALE_SOURCE_BN,
      sourceEn: SCALE_SOURCE_EN,
    },
    prep: {
      preliBn: [
        '১১–২০ গ্রেডে একক ধরন নেই — নিজের পদের বিজ্ঞপ্তির ধরনই প্রস্তুতির ভিত্তি',
        'সাধারণ ধরন (সচিবালয় বিধি ২০১৪): লিখিত ১০০ (বাংলা ৩০, English ৩০, গণিত ২০, সাধারণ জ্ঞান ২০) + ভাইভা ১০',
        'অধিদপ্তরের সাধারণ পদের ২০১৯ সালের বিধিতে লিখিত ৭০ + ভাইভা ৩০ = ১০০',
      ],
      preliEn: [
        'There is no single pattern for grades 11–20 — your post’s circular is the basis',
        'Common pattern (Secretariat Rules 2014): written 100 (Bangla 30, English 30, Mathematics 20, GK 20) + viva 10',
        'The 2019 rules for directorate common posts are written 70 + viva 30 = 100',
      ],
      writtenBn: [
        'নিজের পদের বিজ্ঞপ্তির ধরন অনুযায়ী প্রস্তুতি নিন — পদভেদে লিখিত MCQ বা লিখিত উভয়ই হতে পারে',
        'কমন পদ বিধিমালা ২০১৯-এর উচ্চমান সহকারী/অফিস সহকারী-কাম-কম্পিউটার মুদ্রাক্ষরিকসহ সংশ্লিষ্ট পদে লিখিত ৭০ (বাংলা ২০, ইংরেজি ২০, গণিত ১৫, সাধারণ জ্ঞান ১৫; ৯০ মিনিট, পাস ৫০%) + ভাইভা ৩০; পদ অনুযায়ী সাঁটলিপি/টাইপিং পরীক্ষাও থাকে',
        'একই বিধিমালায় ফটোকপি অপারেটর, ডেসপাচ রাইডার ও অফিস সহায়ক পদে লিখিত ৭০ (বাংলা ২০, ইংরেজি ২০, গণিত ২০, সাধারণ জ্ঞান ১০; ১ ঘণ্টা, পাস ৫০%) + ভাইভা ৩০',
        'সচিবালয়ের পদে ধরন আলাদা (লিখিত ১০০ + ভাইভা ১০, সচিবালয় বিধি ২০১৪) — কোন বিধি আপনার পদে প্রযোজ্য, বিজ্ঞপ্তি থেকে নিশ্চিত হোন; বিষয়ভিত্তিক টপিক সিলেবাস কোনো বিধিতেই দেওয়া নেই',
      ],
      writtenEn: [
        'Prepare by your post’s circular pattern — the written test may be MCQ or descriptive by post',
        'Under the Common Posts Rules 2019, Upper Division Assistant / Office Assistant-cum-Computer Typist and related posts: written 70 (Bangla 20, English 20, Mathematics 15, GK 15; 90 minutes, pass 50%) + viva 30; shorthand/typing tests also apply by post',
        'Under the same rules, Photocopy Operator, Despatch Rider and Office Support Staff: written 70 (Bangla 20, English 20, Mathematics 20, GK 10; 1 hour, pass 50%) + viva 30',
        'Secretariat posts differ (written 100 + viva 10, Secretariat Rules 2014) — confirm from the circular which rules govern your post; neither set of rules gives a topic-wise syllabus',
      ],
      vivaBn: ['ভাইভার নম্বর পদভেদে আলাদা — নিজের পদের বিজ্ঞপ্তি দেখুন', 'নিচের ভাইভা নির্দেশনাগুলো পড়ুন'],
      vivaEn: ['Viva marks vary by post — see your post’s circular', 'Read the viva guidance below'],
      vivaNoteBn: 'খসড়া মানকরণের প্রস্তাব এখনো চূড়ান্ত নয় — কোনো গেজেট হয়নি, তাই তার কোনো অঙ্ক এখানে ধরন হিসেবে দেখানো হয়নি। নিজের পদের বিজ্ঞপ্তিই ভিত্তি।',
      vivaNoteEn: 'The draft standardisation proposal is not final — no gazette, so none of its figures are shown here as the pattern. Your post’s circular is the basis.',
    },
  },

  'bpsc-non-cadre': {
    slug: 'bpsc-non-cadre',
    circularBn: 'বিপিএসসি নন-ক্যাডার নিয়োগ (৯ম–১৩তম গ্রেড)',
    circularEn: 'BPSC Non-Cadre recruitment (grades 9–13)',
    statusBn: 'পদভেদে বিজ্ঞপ্তি আলাদা — ধরন নন-ক্যাডার পরীক্ষা নীতিমালা ২০২৩ অনুযায়ী',
    statusEn: 'Circulars vary by post — pattern per the Non-Cadre Examination Policy 2023',
    circularSourceBn: 'BPSC নন-ক্যাডার নিয়োগ পরীক্ষা নীতিমালা ২০২৩ (৯ম–১৩তম গ্রেড) — bpsc.gov.bd',
    circularSourceEn: 'BPSC Non-Cadre Recruitment Examination Policy 2023 (grades 9–13) — bpsc.gov.bd',
    age: {
      minAge: 18,
      maxAge: 32,
      noteBn: 'পদভেদে ন্যূনতম বয়স আলাদা — নিজের পদের বিজ্ঞপ্তি দেখুন',
      noteEn: 'Minimum age varies by post — see your post’s circular',
      sourceBn: 'সরকারি চাকরিতে প্রবেশের সাধারণ বয়সসীমা ১৮–৩২ (অধ্যাদেশ, ১৮ নভেম্বর ২০২৪)',
      sourceEn: 'General govt entry age window 18–32 (Ordinance, 18 Nov 2024)',
    },
    trend: {
      kind: 'pattern',
      rows: [
        { subjectBn: 'বাংলা', subjectEn: 'Bangla', values: [50] },
        { subjectBn: 'ইংরেজি', subjectEn: 'English', values: [50] },
        { subjectBn: 'সাধারণ জ্ঞান', subjectEn: 'General Knowledge', values: [40] },
        { subjectBn: 'গণিত ও মানসিক দক্ষতা', subjectEn: 'Mathematics & Mental Ability', values: [60] },
      ],
      scale: 60,
      titleBn: 'লিখিত (নন-টেকনিক্যাল পদ) — ২০০ নম্বর, ৪ ঘণ্টা',
      titleEn: 'Written (non-technical posts) — 200 marks, 4 hours',
      sourceBn: 'BPSC নন-ক্যাডার নিয়োগ পরীক্ষা নীতিমালা ২০২৩',
      sourceEn: 'BPSC Non-Cadre Recruitment Examination Policy 2023',
      caveatBn: 'এটি বছরভিত্তিক প্রবণতা নয় — নীতিমালার নম্বর বিভাজন। টেকনিক্যাল/প্রফেশনাল পদে লিখিত: বাংলা ৪০, ইংরেজি ৪০, সাধারণ জ্ঞান ৪০, সংশ্লিষ্ট বিষয় ৮০ = ২০০। নিজের পদের বিজ্ঞপ্তিই চূড়ান্ত।',
      caveatEn: 'This is the policy marks split, not a year trend. Technical/professional posts: Bangla 40, English 40, GK 40, relevant subject 80 = 200. Your post’s circular is final.',
    },
    prep: {
      preliBn: [
        'বাছাই MCQ শুধু তখনই হয়, যখন বৈধ আবেদনকারী ১,০০০-এর বেশি — ১০০ নম্বর, ১ ঘণ্টা, ভুল উত্তরে ০.৫০ কাটা যায় (নীতিমালা ২০২৩)',
        'নন-টেকনিক্যাল MCQ: বাংলা ২৫, ইংরেজি ২৫, সাধারণ জ্ঞান ২৫, গণিত ও মানসিক দক্ষতা ২৫',
        'টেকনিক্যাল MCQ: বাংলা ২০, ইংরেজি ২০, সাধারণ জ্ঞান ২০, সংশ্লিষ্ট টেকনিক্যাল/প্রফেশনাল বিষয় ৪০',
      ],
      preliEn: [
        'A screening MCQ is held only when valid applicants exceed 1,000 — 100 marks, 1 hour, 0.50 deducted per wrong answer (Policy 2023)',
        'Non-technical MCQ: Bangla 25, English 25, GK 25, Mathematics & Mental Ability 25',
        'Technical MCQ: Bangla 20, English 20, GK 20, relevant technical/professional subject 40',
      ],
      writtenBn: [
        'লিখিত ২০০ নম্বর, ৪ ঘণ্টা — নন-টেকনিক্যাল: বাংলা ৫০, ইংরেজি ৫০, সাধারণ জ্ঞান ৪০, গণিত ও মানসিক দক্ষতা ৬০',
        'নন-টেকনিক্যাল বাংলা ৫০-এর ভাগ (নীতিমালা ২০২৩): রচনা ১৫, সারসংক্ষেপ ৫, পত্র লিখন ১০, বাংলায় অনুবাদ ৫, ব্যাকরণ ১৫',
        'নন-টেকনিক্যাল ইংরেজি ৫০-এর ভাগ: রচনা (সংকেতসহ) ১৫, পত্র (সরকারি/আধা-সরকারি/ব্যবসায়িক) ১০, অনুধাবন (comprehension) ১০, ব্যাকরণ ১৫',
        'সাধারণ জ্ঞান ৪০-এর ভাগ: বাংলাদেশ বিষয়াবলি ১৫, আন্তর্জাতিক বিষয়াবলি ১৫, বিজ্ঞান ও প্রযুক্তি ১০',
        'গণিত ও মানসিক দক্ষতা ৬০-এর ভাগ (শুধু নন-টেকনিক্যাল): পাটিগণিত ১৫, বীজগণিত ১৫, জ্যামিতি ১০, মানসিক দক্ষতা ২০',
        'টেকনিক্যাল পদে সংশ্লিষ্ট বিষয়ই সবচেয়ে বড় অংশ (৮০) — নিজের বিষয়ের তত্ত্ব ও প্রয়োগ দুটোই অনুশীলন করুন; টেকনিক্যাল পদের বাংলা/ইংরেজি/সাধারণ জ্ঞান প্রতিটি ৪০, উপরের ৫০-এর ভাগ সেখানে ধরে নেবেন না',
        'শুধু MCQ পড়লে হবে না — রচনা, সারসংক্ষেপ, চিঠি ও অনুবাদ সময় ধরে লিখে অনুশীলন করুন',
      ],
      writtenEn: [
        'Written 200 marks, 4 hours — non-technical: Bangla 50, English 50, GK 40, Mathematics & Mental Ability 60',
        'Non-technical Bangla 50 split (Policy 2023): essay 15, summary/precis 5, letter writing 10, translation into Bangla 5, grammar 15',
        'Non-technical English 50 split: essay with hints 15, letter (official, demi-official or business) 10, comprehension 10, grammar 15',
        'General Knowledge 40 split: Bangladesh Affairs 15, International Affairs 15, Science & Technology 10',
        'Mathematics & Mental Ability 60 split (non-technical only): arithmetic 15, algebra 15, geometry 10, mental ability 20',
        'For technical posts the relevant subject is the largest part (80) — practise both theory and application of your subject; technical Bangla/English/GK are 40 each, so do not assume the 50-mark splits above there',
        'Practise writing against the clock — essay, summary, letter and translation — not only MCQ',
      ],
      vivaBn: [
        'ভাইভা: ৯ম গ্রেডে ১০০ নম্বর, ১০ম–১৩তম গ্রেডে ৫০ নম্বর; পাস ৫০% (নীতিমালা ২০২৩)',
        'নিচের ভাইভা নির্দেশনাগুলো পড়ুন',
      ],
      vivaEn: [
        'Viva: 100 marks for grade 9, 50 marks for grades 10–13; pass 50% (Policy 2023)',
        'Read the viva guidance below',
      ],
    },
  },

  cag: {
    slug: 'cag',
    circularBn: 'সিএজি (মহা হিসাব নিরীক্ষক) নিয়োগ',
    circularEn: 'CAG (Comptroller and Auditor General) recruitment',
    statusBn: 'পদভেদে বিজ্ঞপ্তি আলাদা — বিজ্ঞপ্তিতে নম্বর/সিলেবাস দেওয়া থাকে না',
    statusEn: 'Circulars vary by post — the circular does not state marks or a syllabus',
    circularSourceBn: 'CAG নিয়োগ বিজ্ঞপ্তি, ২৯ অক্টোবর ২০২৬ (স্মারক …০১.০০০১.২৬.৭৬১ ও .৭৬২) — cag.teletalk.com.bd',
    circularSourceEn: 'CAG recruitment circulars, 29 Oct 2026 (memo …01.0001.26.761 and .762) — cag.teletalk.com.bd',
    age: {
      minAge: 18,
      maxAge: 32,
      noteBn: 'পদভেদে ন্যূনতম বয়স আলাদা — নিজের পদের বিজ্ঞপ্তি দেখুন',
      noteEn: 'Minimum age varies by post — see your post’s circular',
      sourceBn: 'সরকারি চাকরিতে প্রবেশের সাধারণ বয়সসীমা ১৮–৩২ (অধ্যাদেশ, ১৮ নভেম্বর ২০২৪)',
      sourceEn: 'General govt entry age window 18–32 (Ordinance, 18 Nov 2024)',
    },
    prep: {
      preliBn: [
        'সাধারণ নির্দেশনা (নির্দিষ্ট ধরন নয়): ২৯ অক্টোবর ২০২৬-এর বিজ্ঞপ্তিতে লিখিত পরীক্ষা ও ভাইভার কথা আছে, কিন্তু নম্বর বা সিলেবাস দেওয়া নেই — তাই এখানে কোনো নম্বর বিভাজন লেখা হয়নি',
        'জুনিয়র অডিটর ও কম্পিউটার টাইপিস্ট পদে স্ট্যান্ডার্ড অ্যাপটিটিউড টেস্টও দিতে হয় (বিজ্ঞপ্তি ২০২৬)',
        'টাইপিং গতি (বিজ্ঞপ্তি ২০২৬): জুনিয়র অডিটর — ইংরেজি ও বাংলা দুটোতেই মিনিটে ২০ শব্দ; কম্পিউটার টাইপিস্ট — ইংরেজি ৩০, বাংলা ২৫ শব্দ',
      ],
      preliEn: [
        'General guidance (not a fixed pattern): the 29 Oct 2026 circulars name a written exam and viva but give no marks or syllabus — so no marks split is written here',
        'Junior Auditor and Computer Typist candidates also sit a Standard Aptitude Test (2026 circulars)',
        'Typing speed (2026 circulars): Junior Auditor — 20 wpm in both English and Bangla; Computer Typist — 30 wpm English, 25 wpm Bangla',
      ],
      writtenBn: [
        'সাধারণ প্রস্তুতি: বাংলা ও ইংরেজি ব্যাকরণ, বানান, সমার্থক/বিপরীত শব্দ ও অনুবাদ (SSC/HSC মান)',
        'সাধারণ প্রস্তুতি: গণিতে শতকরা, অনুপাত, সরল সুদ, লাভ-ক্ষতি ও মৌলিক বীজগণিত প্রতিদিন অনুশীলন করুন',
        'সাধারণ প্রস্তুতি: বাংলাদেশ বিষয়াবলি, মুক্তিযুদ্ধ, সংবিধান ও সাম্প্রতিক ঘটনা; জুনিয়র অডিটরের জন্য হিসাবের মৌলিক ধারণা (ডেবিট-ক্রেডিট, জাবেদা, খতিয়ান)',
        'প্রবেশপত্রের নোটিশে ধরন/সময় জানানো হলে সেটাই চূড়ান্ত — cag.teletalk.com.bd দেখুন',
      ],
      writtenEn: [
        'General preparation: Bangla and English grammar, spelling, synonyms/antonyms and translation (SSC/HSC level)',
        'General preparation: practise percentage, ratio, simple interest, profit-loss and basic algebra every day',
        'General preparation: Bangladesh affairs, Liberation War, constitution and current affairs; for Junior Auditor, basic accounting ideas (debit-credit, journal, ledger)',
        'When the admit-card notice states the pattern/time, that is final — check cag.teletalk.com.bd',
      ],
      vivaBn: [
        'ভাইভার নম্বর বিজ্ঞপ্তিতে দেওয়া নেই — নিজের পদের প্রবেশপত্র/নোটিশ দেখুন',
        'CAG কার্যালয়ের কাজ (সরকারি হিসাব নিরীক্ষা) সম্পর্কে পরিষ্কার ধারণা রাখুন',
        'নিচের ভাইভা নির্দেশনাগুলো পড়ুন',
      ],
      vivaEn: [
        'Viva marks are not stated in the circular — see your post’s admit-card notice',
        'Keep a clear idea of what the CAG office does (audit of government accounts)',
        'Read the viva guidance below',
      ],
    },
  },

  bfsa: {
    slug: 'bfsa',
    circularBn: 'বিএফএসএ (বাংলাদেশ নিরাপদ খাদ্য কর্তৃপক্ষ) নিয়োগ',
    circularEn: 'BFSA (Bangladesh Food Safety Authority) recruitment',
    statusBn: 'পদভেদে বিজ্ঞপ্তি আলাদা — বিজ্ঞপ্তিতে নম্বর/সিলেবাস দেওয়া থাকে না',
    statusEn: 'Circulars vary by post — the circular does not state marks or a syllabus',
    circularSourceBn: 'BFSA নিয়োগ বিজ্ঞপ্তি, ৩০ এপ্রিল ২০২৫ (৯ম গ্রেড: খাদ্য বিশ্লেষক, নিরাপদ খাদ্য অফিসার, হিসাবরক্ষণ কর্মকর্তা) — bfsa.gov.bd / bfsa.teletalk.com.bd',
    circularSourceEn: 'BFSA recruitment circular, 30 Apr 2025 (grade 9: Food Analyst, Food Safety Officer, Accounts Officer) — bfsa.gov.bd / bfsa.teletalk.com.bd',
    age: {
      minAge: 18,
      maxAge: 32,
      noteBn: 'পদভেদে ন্যূনতম বয়স আলাদা — নিজের পদের বিজ্ঞপ্তি দেখুন',
      noteEn: 'Minimum age varies by post — see your post’s circular',
      sourceBn: 'সরকারি চাকরিতে প্রবেশের সাধারণ বয়সসীমা ১৮–৩২ (অধ্যাদেশ, ১৮ নভেম্বর ২০২৪)',
      sourceEn: 'General govt entry age window 18–32 (Ordinance, 18 Nov 2024)',
    },
    prep: {
      preliBn: [
        'সাধারণ নির্দেশনা (নির্দিষ্ট ধরন নয়): ৩০ এপ্রিল ২০২৫-এর বিজ্ঞপ্তিতে লিখিত, প্রযোজ্য ক্ষেত্রে ব্যবহারিক ও মৌখিক পরীক্ষার কথা আছে, কিন্তু নম্বর বা সিলেবাস দেওয়া নেই — তাই এখানে কোনো নম্বর বিভাজন লেখা হয়নি',
        'আবেদন অনলাইনে bfsa.teletalk.com.bd-তে; প্রবেশপত্র ও পরীক্ষার নোটিশ একই পোর্টাল ও bfsa.gov.bd-তে জানানো হয়',
        'নিচের গ্রেডের পদেও (যেমন ব্যক্তিগত সহকারী, ডাটা এন্ট্রি অপারেটর) লিখিত পরীক্ষা হয় — পদ অনুযায়ী টাইপিং/ব্যবহারিক দক্ষতা লাগতে পারে, বিজ্ঞপ্তি দেখুন',
      ],
      preliEn: [
        'General guidance (not a fixed pattern): the 30 Apr 2025 circular names a written exam, a practical exam where applicable and a viva, but gives no marks or syllabus — so no marks split is written here',
        'Applications are online at bfsa.teletalk.com.bd; admit cards and exam notices are announced on that portal and at bfsa.gov.bd',
        'Lower-grade posts (e.g. Personal Assistant, Data Entry Operator) also sit a written exam — typing/practical skill may be needed by post, see the circular',
      ],
      writtenBn: [
        'সাধারণ প্রস্তুতি: নিরাপদ খাদ্য আইন, ২০১৩ — কর্তৃপক্ষের কাজ, খাদ্যে ভেজাল ও শাস্তির ধারণা; খাদ্য দূষণের ধরন ও স্বাস্থ্যবিধি (এই হাবের পাঠগুলো পড়ুন)',
        'সাধারণ প্রস্তুতি: নিজের বিষয় (খাদ্য/পুষ্টি/রসায়ন/হিসাব — পদ অনুযায়ী) স্নাতক মানের তত্ত্ব ও প্রয়োগ',
        'সাধারণ প্রস্তুতি: বাংলা ও ইংরেজি ব্যাকরণ, অনুবাদ, গণিতের মৌলিক অংশ এবং বাংলাদেশ বিষয়াবলি ও সাম্প্রতিক ঘটনা',
        'প্রবেশপত্রের নোটিশে ধরন/সময় জানানো হলে সেটাই চূড়ান্ত — bfsa.teletalk.com.bd দেখুন',
      ],
      writtenEn: [
        'General preparation: the Food Safety Act, 2013 — the authority’s work, food adulteration and penalties; kinds of food contamination and hygiene (read this hub’s lessons)',
        'General preparation: your own subject (food/nutrition/chemistry/accounts — by post) at degree level, theory and application',
        'General preparation: Bangla and English grammar, translation, basic mathematics, Bangladesh affairs and current affairs',
        'When the admit-card notice states the pattern/time, that is final — check bfsa.teletalk.com.bd',
      ],
      vivaBn: [
        'ভাইভায় মূল সনদ দেখাতে হয় এবং সত্যায়িত কপি জমা দিতে হয় (বিজ্ঞপ্তি ২০২৫) — কাগজপত্র আগেই গুছিয়ে রাখুন',
        'BFSA-র কাজ (খাদ্য নিরাপত্তার মান, তদারকি ও সচেতনতা) সম্পর্কে পরিষ্কার ধারণা রাখুন',
        'নিচের ভাইভা নির্দেশনাগুলো পড়ুন',
      ],
      vivaEn: [
        'At the viva, original certificates must be shown and attested copies submitted (2025 circular) — keep your papers ready in advance',
        'Keep a clear idea of what BFSA does (food safety standards, supervision and awareness)',
        'Read the viva guidance below',
      ],
    },
  },

  others: {
    slug: 'others',
    circularBn: 'অন্যান্য সরকারি নিয়োগ',
    circularEn: 'Other government recruitment',
    statusBn: 'একক বিজ্ঞপ্তি বা ধরন নেই — প্রতিটি পদের শর্ত তার নিজের বিজ্ঞপ্তিতে',
    statusEn: 'No single circular or pattern — each post’s conditions are in its own circular',
    circularSourceBn:
      'সরকারি ও স্বায়ত্তশাসিত সংস্থায় সরাসরি নিয়োগে সর্বোচ্চ বয়সসীমা নির্ধারণ আইন, ২০২৬ (২০২৬ সনের ২ নং আইন, ১০ এপ্রিল ২০২৬) — bdlaws.minlaw.gov.bd; বিজ্ঞপ্তি খুঁজুন bangladesh.gov.bd ও alljobs.teletalk.com.bd-তে',
    circularSourceEn:
      'Maximum Age Limit for Direct Recruitment Act, 2026 (Act No. 2 of 2026, 10 Apr 2026) — bdlaws.minlaw.gov.bd; find circulars at bangladesh.gov.bd and alljobs.teletalk.com.bd',
    age: {
      minAge: 18,
      maxAge: 32,
      noteBn:
        'সর্বোচ্চ বয়স সাধারণত ৩২ (আইন ২০২৬); ন্যূনতম বয়স ও বয়স গণনার তারিখ পদভেদে আলাদা, আর যে পদে আগে থেকেই বেশি সীমা আছে সেখানে সেটাই বহাল — নিজের পদের বিজ্ঞপ্তি দেখুন',
      noteEn:
        'Maximum age is generally 32 (Act of 2026); the minimum age and the age cut-off date vary by post, and a higher pre-existing limit stays where one exists — see your post’s circular',
      sourceBn: 'সরাসরি নিয়োগে সর্বোচ্চ বয়সসীমা নির্ধারণ আইন, ২০২৬ (ধারা ৪)',
      sourceEn: 'Maximum Age Limit for Direct Recruitment Act, 2026 (section 4)',
    },
    prep: {
      preliBn: [
        'সাধারণ নির্দেশনা (নির্দিষ্ট ধরন নয়): এই হাব নির্দিষ্ট পরীক্ষার বাইরের অধিদপ্তর ও সংস্থার নিয়োগের জন্য — এখানে একক সিলেবাস বা নম্বর বিভাজন নেই, তাই কোনো নম্বর লেখা হয়নি; নিজের পদের বিজ্ঞপ্তিই চূড়ান্ত',
        'আগে দেখুন পদটি অন্য কোনো হাবে পড়ে কি না — মন্ত্রণালয়/অধিদপ্তর, ১১–২০ গ্রেড, বিপিএসসি নন-ক্যাডার বা স্বায়ত্তশাসিত প্রতিষ্ঠানের হাবে সেই ধরনের প্রস্তুতি দেওয়া আছে',
        'বিজ্ঞপ্তি যাচাই করুন নিয়োগকারী প্রতিষ্ঠানের অফিসিয়াল ওয়েবসাইটে; জাতীয় পোর্টাল (bangladesh.gov.bd) ও টেলিটকের alljobs পোর্টালে বিজ্ঞপ্তির তালিকা মেলে — সামাজিক মাধ্যমের ছবি দেখে আবেদন করবেন না',
        'আবেদনের আগে যোগ্যতা, বয়স গণনার তারিখ, জেলা-সীমাবদ্ধতা (থাকলে) ও শেষ তারিখ মিলিয়ে নিন — শর্ত না মিললে আবেদন বাতিল হয়',
      ],
      preliEn: [
        'General guidance (not a fixed pattern): this hub is for directorate and organisation recruitment outside the specific exams — there is no single syllabus or marks split here, so no marks are written; your post’s circular is final',
        'First check whether the post belongs to another hub — the Ministries & Directorates, Grades 11–20, BPSC Non-Cadre and Autonomous Institutions hubs carry preparation for those kinds of posts',
        'Verify the circular on the recruiting organisation’s official website; the National Portal (bangladesh.gov.bd) and Teletalk’s alljobs portal list circulars — do not apply from an image on social media',
        'Before applying, match the qualification, the age cut-off date, any district restriction and the deadline — an application that misses a condition is rejected',
      ],
      writtenBn: [
        'সাধারণ প্রস্তুতি: বাংলা ও ইংরেজি ব্যাকরণ, বানান, অনুবাদ ও শব্দভাণ্ডার; গণিতে শতকরা, অনুপাত, লাভ-ক্ষতি, সরল সুদ ও মৌলিক বীজগণিত',
        'সাধারণ প্রস্তুতি: বাংলাদেশ বিষয়াবলি, মুক্তিযুদ্ধ, সংবিধান ও সাম্প্রতিক ঘটনা — এই হাবের পাঠগুলো পড়ুন',
        'সাধারণ প্রস্তুতি: পদের সংশ্লিষ্ট বিষয় (হিসাব, কারিগরি, স্বাস্থ্য ইত্যাদি — পদ অনুযায়ী) এবং বিজ্ঞপ্তিতে থাকলে টাইপিং/ব্যবহারিক দক্ষতা',
        'প্রবেশপত্রের নোটিশে ধরন, সময় ও ঋণাত্মক নম্বর (থাকলে) জানানো হলে সেটাই চূড়ান্ত — ঋণাত্মক নম্বর পরীক্ষাভেদে আলাদা, এক নিয়ম সব জায়গায় ধরে নেবেন না',
      ],
      writtenEn: [
        'General preparation: Bangla and English grammar, spelling, translation and vocabulary; percentage, ratio, profit-loss, simple interest and basic algebra in mathematics',
        'General preparation: Bangladesh affairs, the Liberation War, the constitution and current affairs — read this hub’s lessons',
        'General preparation: the post’s own subject (accounts, technical, health etc. — by post) and typing/practical skill where the circular asks for it',
        'When the admit-card notice states the pattern, time and negative marking (if any), that is final — negative marking differs by exam, so do not assume one rule everywhere',
      ],
      vivaBn: [
        'ভাইভার নম্বর পদভেদে আলাদা — নিজের পদের বিজ্ঞপ্তি/নোটিশ দেখুন, এখানে কোনো নম্বর ধরে নেওয়া হয়নি',
        'মূল সনদ, জাতীয় পরিচয়পত্র ও বিজ্ঞপ্তিতে চাওয়া কাগজপত্র আগেই গুছিয়ে রাখুন; প্রতিষ্ঠানটি কী কাজ করে তা অফিসিয়াল ওয়েবসাইট থেকে জেনে যান',
        'নিচের ভাইভা নির্দেশনাগুলো পড়ুন',
      ],
      vivaEn: [
        'Viva marks vary by post — see your post’s circular/notice; no viva mark is assumed here',
        'Keep original certificates, national ID and the papers the circular asks for ready in advance; learn what the organisation does from its official website',
        'Read the viva guidance below',
      ],
    },
  },

  defence: {
    slug: 'defence',
    circularBn: 'প্রতিরক্ষা / আইনশৃঙ্খলা নিয়োগ',
    circularEn: 'Defence / law-enforcement recruitment',
    statusBn: 'বাহিনীভেদে বিজ্ঞপ্তি আলাদা — নিচে পুলিশ (TRC/SI), সেনাবাহিনীর সৈনিক ও নৌবাহিনীর নাবিক ধরন উদাহরণ হিসেবে',
    statusEn: 'Circulars vary by force — Police (TRC/SI), Army Soldier and Navy Sailor patterns below are examples',
    circularSourceBn: 'বাংলাদেশ পুলিশ TRC ও ক্যাডেট সাব-ইন্সপেক্টর (নিরস্ত্র) বিজ্ঞপ্তি, ৩ ডিসেম্বর ২০২৬ (police.gov.bd); সেনাবাহিনী সৈনিক নিয়োগ বিজ্ঞপ্তি, ২৫ নভেম্বর ২০২৬ (army.mil.bd / sainik.teletalk.com.bd); নৌবাহিনী নাবিক ও এমওডিসি বিজ্ঞপ্তি (joinnavy.navy.mil.bd)',
    circularSourceEn: 'Bangladesh Police TRC and Cadet Sub-Inspector (Unarmed) circulars, 3 Dec 2026 (police.gov.bd); Bangladesh Army Soldier recruitment circular, 25 Nov 2026 (army.mil.bd / sainik.teletalk.com.bd); Bangladesh Navy Sailor & MODC circular (joinnavy.navy.mil.bd)',
    // No age rule on purpose: defence/law-enforcement age limits follow
    // each force's own rules and the general 32-year window expressly
    // excludes them (Ordinance, 18 Nov 2024) — presenting 18–32 in the
    // calculator would be a false claim (same reasoning as private-ngo).
    prep: {
      preliBn: [
        'পুলিশ কনস্টেবল (TRC) ধাপ: প্রাথমিক বাছাই → শারীরিক মাপ ও শারীরিক সক্ষমতা পরীক্ষা (PET) → লিখিত → মনস্তাত্ত্বিক ও মৌখিক → স্বাস্থ্য পরীক্ষা ও পুলিশ ভেরিফিকেশন (TRC বিজ্ঞপ্তি)',
        'শারীরিক ধাপে বাদ পড়লে লিখিত পরীক্ষায় বসা যায় না — শরীরের প্রস্তুতি ও পড়া একসঙ্গে চালান',
        'ক্যাডেট সাব-ইন্সপেক্টর (SI, নিরস্ত্র) ধাপ (বিজ্ঞপ্তি ৩ ডিসেম্বর ২০২৬): প্রাথমিক বাছাই → শারীরিক মাপ ও শারীরিক সক্ষমতা পরীক্ষা → লিখিত ও মনস্তাত্ত্বিক পরীক্ষা → কম্পিউটার দক্ষতা পরীক্ষা → বুদ্ধিমত্তা ও মৌখিক পরীক্ষা; স্নাতক ডিগ্রি ও কম্পিউটার পরিচালনায় দক্ষতা লাগে, আবেদন police.teletalk.com.bd-তে, শেষ তারিখ বিজ্ঞপ্তিতে দেখুন',
        'SI বিজ্ঞপ্তিতে পদসংখ্যা উল্লেখ নেই — সামাজিক মাধ্যমে ছড়ানো সংখ্যা ধরে নেবেন না, police.gov.bd-ই চূড়ান্ত',
        'সেনাবাহিনী সৈনিক (সাধারণ ও টেকনিক্যাল ট্রেড, বিজ্ঞপ্তি ২৫ নভেম্বর ২০২৬) ধাপ: স্বাস্থ্য পরীক্ষা → শারীরিক পরীক্ষা (দৌড়, পুশ-আপ, সিট-আপ, বিম — মহিলা প্রার্থীদের বিম নেই) → লিখিত পরীক্ষা (বাংলা, ইংরেজি, গণিত, সাধারণ জ্ঞান ও বুদ্ধিমত্তা) → সাক্ষাৎকার; টেকনিক্যাল ট্রেডে সংশ্লিষ্ট ট্রেডের ব্যবহারিক পরীক্ষাও থাকে; আবেদন sainik.teletalk.com.bd-তে, শেষ তারিখ বিজ্ঞপ্তিতে দেখুন',
        'নৌবাহিনী নাবিক ও এমওডিসি ধাপ: প্রাথমিক নির্বাচন (কাগজপত্র যাচাই ও প্রাথমিক স্বাস্থ্য পরীক্ষা) → লিখিত পরীক্ষা (বাংলা, ইংরেজি, গণিত, বিজ্ঞান এবং সাধারণ জ্ঞান ও বুদ্ধিমত্তা) → মৌখিক পরীক্ষা ও চূড়ান্ত স্বাস্থ্য পরীক্ষা; আবেদন joinnavy.navy.mil.bd-তে',
        'সৈনিক ও নাবিক বিজ্ঞপ্তিতে ধাপভিত্তিক নম্বর দেওয়া নেই — তাই এখানে কোনো নম্বর বিভাজন লেখা হয়নি; বিমান বাহিনীর ধরন এখনো যাচাই হয়নি — নিজের বাহিনীর বিজ্ঞপ্তিই চূড়ান্ত, এক বাহিনীর ধরন অন্য বাহিনীতে ধরে নেবেন না',
      ],
      preliEn: [
        'Police Constable (TRC) stages: preliminary screening → physical measurement & Physical Endurance Test (PET) → written → psychological & oral → medical examination and police verification (TRC circular)',
        'Failing the physical stage means no written exam — prepare body and books together',
        'Cadet Sub-Inspector (SI, Unarmed) stages (circular, 3 Dec 2026): preliminary screening → physical measurement & physical ability test → written and psychological tests → computer skills test → intelligence and oral test; a bachelor’s degree and computer proficiency are required, apply at police.teletalk.com.bd and see the circular for the deadline',
        'The SI circular does not state the number of vacancies — do not rely on numbers shared on social media; police.gov.bd is final',
        'Bangladesh Army Soldier (General and Technical Trade, circular 25 Nov 2026) stages: medical test → physical tests (running, push-ups, sit-ups, beam — beam not for female candidates) → written exam (Bangla, English, Mathematics, General Knowledge and intelligence) → interview; Technical Trade candidates also sit a practical test in their trade; apply at sainik.teletalk.com.bd and see the circular for the deadline',
        'Bangladesh Navy Sailor & MODC stages: preliminary selection (document check and preliminary medical) → written exam (Bangla, English, Mathematics, Science, and General Knowledge & intelligence) → viva and final medical examination; apply at joinnavy.navy.mil.bd',
        'The Soldier and Sailor circulars give no stage-wise marks — so no marks split is written here; the Air Force pattern is not verified yet — your own force’s circular is final, do not assume one force’s pattern for another',
      ],
      writtenBn: [
        'TRC লিখিত পরীক্ষা ৪৫ নম্বর: বাংলা, ইংরেজি, সাধারণ গণিত ও সাধারণ বিজ্ঞান (TRC বিজ্ঞপ্তি) — বিষয়ভিত্তিক নম্বর বিভাজন বিজ্ঞপ্তিতে দেওয়া নেই, তাই এখানে লেখা হয়নি',
        'সাধারণ প্রস্তুতি (SSC মান): বাংলা ব্যাকরণ ও রচনা, ইংরেজি ব্যাকরণ ও অনুবাদ, গণিতে শতকরা/লাভ-ক্ষতি/সরল সুদ/মৌলিক জ্যামিতি, দৈনন্দিন বিজ্ঞান',
        'SI লিখিত ও মনস্তাত্ত্বিক পরীক্ষা মোট ২৫০ নম্বর (বিজ্ঞপ্তি ২০২৬): ইংরেজি ও বাংলা রচনা ও কম্পোজিশন ১০০ (৩ ঘণ্টা), সাধারণ জ্ঞান ও গণিত ১০০ (৩ ঘণ্টা), মনস্তাত্ত্বিক ৫০ (১ ঘণ্টা)',
        'SI প্রস্তুতি: বাংলা ও ইংরেজি রচনা/চিঠি/ব্যাকরণ, বাংলাদেশ ও আন্তর্জাতিক সাধারণ জ্ঞান, গণিত (পাটিগণিত, বীজগণিত, জ্যামিতি) — বিষয়ভিত্তিক ভাগ বিজ্ঞপ্তিতে দেওয়া নেই, তাই এখানে লেখা হয়নি; কম্পিউটার দক্ষতা পরীক্ষার জন্য MS Office, টাইপিং, ইমেইল ও ওয়েব ব্রাউজিং অনুশীলন করুন',
        'সময় ধরে লিখে অনুশীলন করুন — লিখিত পরীক্ষা MCQ নয়, খাতায় লিখতে হয়',
        'সৈনিক লিখিত প্রস্তুতি (SSC মান, সাধারণ প্রস্তুতি): বাংলা ও ইংরেজি ব্যাকরণ, গণিতের মৌলিক অংশ, বাংলাদেশ ও আন্তর্জাতিক সাধারণ জ্ঞান এবং বুদ্ধিমত্তা (সংখ্যা/শব্দের ধারা, যুক্তি) — বিষয়ভিত্তিক নম্বর বিজ্ঞপ্তিতে দেওয়া নেই',
        'নাবিক লিখিত প্রস্তুতি (সাধারণ প্রস্তুতি): বাংলা, ইংরেজি, গণিত ও সাধারণ জ্ঞান ও বুদ্ধিমত্তার পাশাপাশি বিজ্ঞান (পদার্থ, রসায়ন, জীববিজ্ঞানের মৌলিক অংশ) — শাখাভেদে প্রশ্নের ধরন বদলাতে পারে, বিষয়ভিত্তিক নম্বর বিজ্ঞপ্তিতে দেওয়া নেই',
      ],
      writtenEn: [
        'TRC written exam: 45 marks on Bangla, English, General Mathematics and General Science (TRC circular) — the subject-wise split is not stated in the circular, so it is not written here',
        'General preparation (SSC level): Bangla grammar and composition, English grammar and translation, percentage/profit-loss/simple interest/basic geometry in maths, everyday science',
        'SI written and psychological tests: 250 marks in total (2026 circular) — English and Bangla essay and composition 100 (3 hours), General Knowledge and Mathematics 100 (3 hours), Psychology 50 (1 hour)',
        'SI preparation: Bangla and English essay/letter/grammar, Bangladesh and international general knowledge, mathematics (arithmetic, algebra, geometry) — the subject-wise split is not stated in the circular, so it is not written here; for the computer skills test, practise MS Office, typing, email and web browsing',
        'Practise writing against the clock — the written exam is descriptive, not MCQ',
        'Soldier written preparation (SSC level, general preparation): Bangla and English grammar, basic mathematics, Bangladesh and international general knowledge, and intelligence (number/word series, reasoning) — subject-wise marks are not stated in the circular',
        'Sailor written preparation (general preparation): Bangla, English, Mathematics and General Knowledge & intelligence, plus Science (basics of physics, chemistry and biology) — the question pattern may vary by branch, and subject-wise marks are not stated in the circular',
      ],
      vivaBn: [
        'TRC মনস্তাত্ত্বিক ও মৌখিক পরীক্ষা ১৫ নম্বর (TRC বিজ্ঞপ্তি) — ব্যক্তিগত পরিচিতি, মানসিক দক্ষতা ও মূল্যবোধ যাচাই হয়',
        'SI বুদ্ধিমত্তা ও মৌখিক পরীক্ষা ৫০ নম্বর (বিজ্ঞপ্তি ২০২৬); পদটি ১০ম গ্রেডের',
        'নিজের জেলা, বাংলাদেশ পুলিশের কাজ ও সাম্প্রতিক ঘটনা সম্পর্কে পরিষ্কার ধারণা রাখুন',
        'নিচের ভাইভা নির্দেশনাগুলো পড়ুন',
      ],
      vivaEn: [
        'TRC psychological & oral test: 15 marks (TRC circular) — personal introduction, mental ability and values are assessed',
        'SI intelligence and oral test: 50 marks (2026 circular); the post is in grade 10',
        'Keep a clear idea of your district, the work of Bangladesh Police and current affairs',
        'Read the viva guidance below',
      ],
    },
  },

  autonomous: {
    slug: 'autonomous',
    circularBn: 'স্বায়ত্তশাসিত প্রতিষ্ঠান নিয়োগ',
    circularEn: 'Autonomous body recruitment',
    statusBn: 'প্রতিষ্ঠানভেদে বিজ্ঞপ্তি আলাদা — নিচে পানি উন্নয়ন বোর্ড (BWDB) ধরন উদাহরণ হিসেবে',
    statusEn: 'Circulars vary by institution — the BWDB pattern below is an example',
    circularSourceBn: 'বাংলাদেশ পানি উন্নয়ন বোর্ড নিয়োগ বিজ্ঞপ্তি, ২৫ নভেম্বর ২০২৬ (স্মারক ৪২.০১.০০০০.০৩০.১১.০১০.২৫-১১৯৭) — bwdb.gov.bd / jobs.bwdb.gov.bd',
    circularSourceEn: 'Bangladesh Water Development Board recruitment circular, 25 Nov 2026 (memo 42.01.0000.030.11.010.25-1197) — bwdb.gov.bd / jobs.bwdb.gov.bd',
    age: {
      minAge: 18,
      maxAge: 32,
      noteBn: 'প্রতিষ্ঠানভেদে ন্যূনতম বয়স আলাদা — নিজের পদের বিজ্ঞপ্তি দেখুন (BWDB বিজ্ঞপ্তি ২০২৬: সর্বোচ্চ ৩২, ১ নভেম্বর ২০২৬ তারিখে)',
      noteEn: 'Minimum age varies by institution — see your post’s circular (BWDB 2026 circular: maximum 32 as of 1 Nov 2026)',
      sourceBn: 'সরকারি চাকরিতে প্রবেশের বয়স ৩২ সংক্রান্ত অধ্যাদেশ (১৮ নভেম্বর ২০২৪)',
      sourceEn: 'Ordinance raising the govt entry age to 32 (18 Nov 2024)',
    },
    prep: {
      preliBn: [
        'সাধারণ নির্দেশনা (একক ধরন নয়): বিশ্ববিদ্যালয়, করপোরেশন, বোর্ডসহ স্বায়ত্তশাসিত প্রতিষ্ঠান নিজস্ব বিধিতে নিয়োগ দেয় — ধরন ও শর্ত প্রতিষ্ঠানভেদে বদলায়',
        'BWDB উদাহরণ (বিজ্ঞপ্তি ২০২৬): লিখিত পরীক্ষায় উত্তীর্ণদের মৌখিক পরীক্ষা, প্রযোজ্য ক্ষেত্রে ব্যবহারিক পরীক্ষা; আবেদন ও প্রবেশপত্র বোর্ডের নিজস্ব পোর্টাল jobs.bwdb.gov.bd-তে',
        'BWDB বিজ্ঞপ্তিতে নম্বর বা সিলেবাস দেওয়া নেই — তাই এখানে কোনো নম্বর বিভাজন লেখা হয়নি; নিজের প্রতিষ্ঠানের বিজ্ঞপ্তিই চূড়ান্ত',
      ],
      preliEn: [
        'General guidance (no single pattern): autonomous institutions — universities, corporations, boards — recruit under their own rules, so the pattern and conditions change by institution',
        'BWDB example (2026 circular): candidates who pass the written exam sit a viva, with a practical test where applicable; application and admit card are on the board’s own portal, jobs.bwdb.gov.bd',
        'The BWDB circular gives no marks or syllabus — so no marks split is written here; your own institution’s circular is final',
      ],
      writtenBn: [
        'সাধারণ প্রস্তুতি: বাংলা ও ইংরেজি ব্যাকরণ ও অনুবাদ, গণিতের মৌলিক অংশ, সাধারণ জ্ঞান ও সাম্প্রতিক ঘটনা',
        'সাধারণ প্রস্তুতি: পদের সংশ্লিষ্ট বিষয় — হিসাবের পদে হিসাব, কারিগরি পদে সংশ্লিষ্ট কারিগরি জ্ঞান, অফিস সহায়ক পদে কম্পিউটার ও টাইপিং দক্ষতা',
        'প্রতিষ্ঠানটি কী কাজ করে তা আগে জানুন — লিখিত ও ভাইভা দুটোতেই কাজে লাগে',
      ],
      writtenEn: [
        'General preparation: Bangla and English grammar and translation, basic mathematics, general knowledge and current affairs',
        'General preparation: the post’s own subject — accounts for an accounts post, relevant technical knowledge for a technical post, computer and typing skill for an office support post',
        'Learn what the institution does first — it helps in both the written exam and the viva',
      ],
      vivaBn: [
        'ভাইভার নম্বর প্রতিষ্ঠানভেদে আলাদা — নিজের পদের বিজ্ঞপ্তি/নোটিশ দেখুন',
        'মূল সনদ ও প্রয়োজনীয় কাগজপত্র আগেই গুছিয়ে রাখুন',
        'নিচের ভাইভা নির্দেশনাগুলো পড়ুন',
      ],
      vivaEn: [
        'Viva marks vary by institution — see your post’s circular/notice',
        'Keep original certificates and required papers ready in advance',
        'Read the viva guidance below',
      ],
    },
  },

  'private-ngo': {
    slug: 'private-ngo',
    circularBn: 'বেসরকারি / এনজিও নিয়োগ',
    circularEn: 'Private / NGO recruitment',
    statusBn: 'একক বিজ্ঞপ্তি বা ধরন নেই — প্রতিটি পদের শর্ত আলাদা, নিচে ব্র্যাক উদাহরণ হিসেবে',
    statusEn: 'No single circular or pattern — every opening has its own conditions; BRAC below is an example',
    circularSourceBn: 'ব্র্যাক ক্যারিয়ার পোর্টাল careers.brac.net (ইয়াং প্রফেশনাল প্রোগ্রামের আবেদন প্রক্রিয়া) — প্রতিষ্ঠানের নিজস্ব পোর্টালই চূড়ান্ত',
    circularSourceEn: 'BRAC careers portal, careers.brac.net (Young Professional Programme application process) — the institution’s own portal is final',
    prep: {
      preliBn: [
        'সাধারণ নির্দেশনা (নির্দিষ্ট ধরন নয়): বেসরকারি/এনজিও নিয়োগে সরকারি পরীক্ষার মতো একক সিলেবাস বা নম্বর বিভাজন নেই — প্রতিটি পদের যোগ্যতা, অভিজ্ঞতা ও বাছাই ধাপ তার নিজের বিজ্ঞপ্তিতে থাকে, তাই এখানে কোনো নম্বর লেখা হয়নি',
        'ব্র্যাক উদাহরণ: অনলাইনে আবেদন ও সিভি, পদের সঙ্গে সম্পর্কিত প্রশ্নের পাশাপাশি সাধারণ জ্ঞান ও বিশ্লেষণী প্রশ্ন, বাছাই হলে সাক্ষাৎকার (careers.brac.net)',
        'শুধু প্রতিষ্ঠানের অফিসিয়াল পোর্টাল/ওয়েবসাইট থেকে আবেদন করুন — চাকরির নামে টাকা চাইলে সতর্ক হোন',
      ],
      preliEn: [
        'General guidance (not a fixed pattern): private/NGO recruitment has no single syllabus or marks split like a government exam — each opening’s qualification, experience and selection stages are in its own advertisement, so no marks are written here',
        'BRAC example: online application and CV, questions relevant to the position plus general knowledge and analytical questions, then an interview if shortlisted (careers.brac.net)',
        'Apply only through the institution’s official portal/website — be careful if anyone asks for money in the name of a job',
      ],
      writtenBn: [
        'সাধারণ প্রস্তুতি: ইংরেজিতে সিভি ও কভার লেটার লেখা, ইমেইল লেখার অভ্যাস',
        'সাধারণ প্রস্তুতি: পদের কাজের সঙ্গে মিলিয়ে নিজের দক্ষতা ও অভিজ্ঞতার উদাহরণ গুছিয়ে রাখা; কম্পিউটারের মৌলিক কাজ (ওয়ার্ড, এক্সেল, ইমেইল)',
        'সাধারণ প্রস্তুতি: প্রতিষ্ঠানটির কাজ, কর্মসূচি ও মূল্যবোধ সম্পর্কে আগে জেনে নেওয়া',
      ],
      writtenEn: [
        'General preparation: writing a CV and cover letter in English, and practising professional email',
        'General preparation: organising examples of your skills and experience matched to the job; basic computer work (Word, Excel, email)',
        'General preparation: learning about the institution’s work, programmes and values beforehand',
      ],
      vivaBn: [
        'সাক্ষাৎকারে নিজের পরিচিতি, কেন এই পদ, আর মাঠপর্যায়ে কাজের আগ্রহ — পরিষ্কার করে বলার অনুশীলন করুন (ব্র্যাকের বাছাইয়ে মূল্যবোধ, মনোভাব ও ব্যক্তিত্বও দেখা হয়)',
        'কিছু প্রোগ্রামে কেস স্টাডি, দলগত কাজ ও উপস্থাপনাও থাকতে পারে — নিজের পদের বিজ্ঞপ্তি দেখুন',
        'নিচের ভাইভা নির্দেশনাগুলো পড়ুন',
      ],
      vivaEn: [
        'Practise stating clearly your introduction, why this job, and your interest in field-level work (BRAC’s selection also assesses values, attitude and personality)',
        'Some programmes may include a case study, group activities and a presentation — see your opening’s advertisement',
        'Read the viva guidance below',
      ],
    },
  },

  'it-professional': {
    slug: 'it-professional',
    circularBn: 'আইটি পেশাদার নিয়োগ',
    circularEn: 'IT professional recruitment',
    statusBn: 'পরিসর সিদ্ধান্তের অপেক্ষায় — একক ধরন যাচাই হয়নি, নিচে মৌলিক প্রস্তুতি ও একটি সরকারি IT পদের উদাহরণ',
    statusEn:
      'Scope awaiting a decision — no single pattern verified; foundational preparation and one government IT post example below',
    circularSourceBn:
      'বাংলাদেশ কম্পিউটার কাউন্সিল (BCC) নিয়োগ বিজ্ঞপ্তি, ৫ অক্টোবর ২০২৬ (সহকারী প্রোগ্রামারসহ ৯ম গ্রেডের পদ) — erecruitment.bcc.gov.bd; এই হাবের পরিসর এখনো ঠিক হয়নি',
    circularSourceEn:
      'Bangladesh Computer Council (BCC) recruitment circular, 5 Oct 2026 (grade-9 posts including Assistant Programmer) — erecruitment.bcc.gov.bd; this hub’s scope is not decided yet',
    // No age rule on purpose: government IT posts follow the general
    // window in their own circular, private IT jobs have no single
    // window — the calculator must not present one as universal
    // (same reasoning as private-ngo).
    prep: {
      preliBn: [
        'সাধারণ নির্দেশনা (নির্দিষ্ট ধরন নয়): এই হাবের পরিসর — সরকারি IT পদ, বেসরকারি IT চাকরি নাকি পেশাগত সনদ — এখনো ঠিক হয়নি, তাই এখানে কোনো সিলেবাস বা নম্বর বিভাজন লেখা হয়নি',
        'সরকারি IT পদের উদাহরণ (BCC বিজ্ঞপ্তি ২০২৬): সহকারী প্রোগ্রামার পদে কম্পিউটার-সংশ্লিষ্ট বিষয়ে স্নাতক ও সংশ্লিষ্ট বিষয়ে স্ট্যান্ডার্ড অ্যাপটিটিউড টেস্টে উত্তীর্ণ হতে হয়; আবেদন অনলাইনে erecruitment.bcc.gov.bd-তে',
        'বিপিএসসির মাধ্যমে IT পদ হলে বিপিএসসি নন-ক্যাডার হাবের টেকনিক্যাল ধরন দেখুন; বেসরকারি IT চাকরির জন্য বেসরকারি/এনজিও হাবের সিভি ও সাক্ষাৎকারের প্রস্তুতি কাজে লাগবে',
        'শুধু প্রতিষ্ঠানের অফিসিয়াল পোর্টাল থেকে আবেদন করুন — চাকরির নামে টাকা বা OTP চাইলে সতর্ক হোন',
      ],
      preliEn: [
        'General guidance (not a fixed pattern): this hub’s scope — government IT posts, private IT jobs or professional certificates — is not decided yet, so no syllabus or marks split is written here',
        'Government IT example (BCC circular 2026): the Assistant Programmer post needs a bachelor’s degree in a computer-related subject and a pass in the Standard Aptitude Test in the relevant subject; applications are online at erecruitment.bcc.gov.bd',
        'For an IT post recruited through BPSC, see the technical pattern on the BPSC Non-Cadre hub; for a private IT job, the CV and interview preparation on the Private & NGO hub will help',
        'Apply only through the institution’s official portal — be careful if anyone asks for money or an OTP in the name of a job',
      ],
      writtenBn: [
        'মৌলিক প্রস্তুতি (সিলেবাস নয়): প্রোগ্রামিংয়ের যুক্তি — variable, condition, loop, function; ডেটা সাজানো ও স্প্রেডশিট চিন্তা (এই হাবের পাঠগুলো পড়ুন)',
        'মৌলিক প্রস্তুতি: নিজের বিষয়ের স্নাতক মানের তত্ত্ব ও প্রয়োগ — সরকারি পদের লিখিত পরীক্ষায় সংশ্লিষ্ট বিষয়ই মূল অংশ হতে পারে, তবে ধরন বিজ্ঞপ্তি অনুযায়ী',
        'মৌলিক প্রস্তুতি: বাংলা ও ইংরেজি ব্যাকরণ ও অনুবাদ, গণিতের মৌলিক অংশ এবং সাধারণ জ্ঞান — সরকারি লিখিত পরীক্ষার সাধারণ অংশের জন্য',
        'কম্পিউটার অপারেটর ধরনের পদে বাংলা ও ইংরেজি টাইপিং গতি লাগতে পারে — নিজের পদের বিজ্ঞপ্তিতে গতি দেওয়া থাকলে সেই অনুযায়ী অনুশীলন করুন',
      ],
      writtenEn: [
        'Foundational preparation (not a syllabus): programming logic — variable, condition, loop, function; organising data and spreadsheet thinking (read this hub’s lessons)',
        'Foundational preparation: your own subject at degree level, theory and application — the relevant subject can be the main part of a government written exam, but the pattern follows the circular',
        'Foundational preparation: Bangla and English grammar and translation, basic mathematics and general knowledge — for the general part of a government written exam',
        'Computer-operator type posts may need Bangla and English typing speed — if your post’s circular states a speed, practise to that speed',
      ],
      vivaBn: [
        'ভাইভা/সাক্ষাৎকারের নম্বর ও ধরন প্রতিষ্ঠানভেদে আলাদা — নিজের পদের বিজ্ঞপ্তি দেখুন, এখানে কোনো নম্বর ধরে নেওয়া হয়নি',
        'BCC উদাহরণে মৌখিক পরীক্ষায় শিক্ষাগত সনদের সত্যায়িত কপি, ছবি, জাতীয় পরিচয়পত্র ও প্রযোজ্য ক্ষেত্রে অনাপত্তিপত্র (NOC) দিতে হয় (বিজ্ঞপ্তি ২০২৬) — কাগজপত্র আগেই গুছিয়ে রাখুন',
        'নিজের করা কাজ বা প্রকল্প সহজ ভাষায় বোঝানোর অনুশীলন করুন; নিচের ভাইভা নির্দেশনাগুলো পড়ুন',
      ],
      vivaEn: [
        'Viva/interview marks and format vary by institution — see your post’s circular; no mark is assumed here',
        'In the BCC example, attested copies of academic certificates, photographs, national ID and, where applicable, a no-objection certificate (NOC) must be produced at the viva (2026 circular) — keep your papers ready in advance',
        'Practise explaining your own work or projects in simple language; read the viva guidance below',
      ],
    },
  },
};

export function jobUnitProfile(slug: string): JobProfile | null {
  return JOB_UNIT_PROFILES[slug] ?? null;
}

export type JobAgeVerdict = 'too-young' | 'eligible' | 'too-old';

export interface JobAgeResult {
  years: number;
  months: number;
  verdict: JobAgeVerdict;
}

/** Age in whole years + remaining months between two dates. */
export function jobAgeAt(birthDate: Date, asOf: Date): { years: number; months: number } | null {
  if (Number.isNaN(birthDate.getTime()) || Number.isNaN(asOf.getTime())) return null;
  if (birthDate.getTime() > asOf.getTime()) return null;
  let years = asOf.getFullYear() - birthDate.getFullYear();
  let months = asOf.getMonth() - birthDate.getMonth();
  if (asOf.getDate() < birthDate.getDate()) months -= 1;
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months };
}

/**
 * Checks a birth date against an exam's age window, as of a reference
 * date (defaults to today). The verdict is about the WINDOW only —
 * the user still needs the circular's own cut-off date for a real
 * application.
 */
export function checkJobAge(rule: JobAgeRule, birthDate: Date, asOf: Date = new Date()): JobAgeResult | null {
  const age = jobAgeAt(birthDate, asOf);
  if (!age) return null;
  // Completed years decide: 32 years 11 months is still 32.
  if (age.years < rule.minAge) return { ...age, verdict: 'too-young' };
  if (age.years > rule.maxAge) return { ...age, verdict: 'too-old' };
  return { ...age, verdict: 'eligible' };
}
