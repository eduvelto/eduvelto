// Eduvelto — Verified Answers Hub data (Day 4, 1 Dec 2026).
//
// Static data only — zero Firestore reads, no login, no collection,
// so NO firestore.rules change is needed for the Hub (rules headroom
// is only ~1,029 B; see ~/AGENTS.md).
//
// Every answer was verified against its official source on
// 1 Dec 2026 (verification subagent e26be22c + prior circular checks
// recorded in MEMORY.md). Each entry shows its source link and
// verification date on the page. Batch 01 (1 Dec 2026) added 199
// more answers the same way — real source + verification date on
// every entry (see src/lib/verifiedAnswers-batch01.ts for the
// reconciliation notes). Cycle labels are part of the
// answer — a pattern from a past cycle is never presented as the
// current one. Numbers here are the content itself (exam patterns,
// marks, GPA formulas) — allowed under the owner's no-numbers rule
// (1 Dec 2026), which bans displayed COUNTS/statistics only; the
// hub never displays how many answers it holds.

import { VERIFIED_ANSWERS_BATCH01 } from './verifiedAnswers-batch01';

export interface VerifiedAnswerDetail {
  labelBn: string;
  valueBn: string;
  labelEn: string;
  valueEn: string;
}

export interface VerifiedAnswer {
  slug: string;
  categoryBn: string;
  categoryEn: string;
  questionBn: string;
  questionEn: string;
  /** Paragraphs; the FIRST paragraph is the direct answer. */
  answerBn: string[];
  answerEn: string[];
  /** One list; each item carries both languages. */
  details?: VerifiedAnswerDetail[];
  warningBn?: string;
  warningEn?: string;
  /** What is uncertain / what may change. Shown honestly. */
  uncertaintyBn?: string;
  uncertaintyEn?: string;
  sourceNameBn: string;
  sourceNameEn: string;
  sourceUrl: string;
  /** ISO date the answer was last verified against the source. */
  verifiedDate: string;
  relatedSlugs: string[];
}

export const VERIFIED_ANSWERS_HUB_PATH = '/answers';

export function verifiedAnswerPath(slug: string): string {
  return `${VERIFIED_ANSWERS_HUB_PATH}/${slug}`;
}

export const VERIFIED_ANSWERS: VerifiedAnswer[] = [
  {
    slug: 'bcs-preliminary-pattern',
    categoryBn: 'চাকরি পরীক্ষা',
    categoryEn: 'Job Exams',
    questionBn: 'বিসিএস প্রিলিমিনারি পরীক্ষার ধরন কেমন?',
    questionEn: 'What is the BCS preliminary exam pattern?',
    answerBn: [
      '২০০টি MCQ, মোট ২০০ নম্বর, সময় ২ ঘণ্টা (১২০ মিনিট)। প্রতিটি ভুল উত্তরে ০.৫০ নম্বর কাটা যায়। আবেদনের বয়সসীমা ২১–৩২ বছর।',
      '৫০তম বিসিএসের বিষয়ভিত্তিক বিভাজন: বাংলা ৩০, ইংরেজি ৩০, বাংলাদেশ বিষয়াবলি ২৫, আন্তর্জাতিক বিষয়াবলি ২৫, গাণিতিক যুক্তি ২০, সাধারণ বিজ্ঞান ১৫, কম্পিউটার ও তথ্যপ্রযুক্তি ১৫, মানসিক দক্ষতা ১৫, নৈতিকতা, মূল্যবোধ ও সুশাসন ১৫ এবং ভূগোল (বাংলাদেশ ও বিশ্ব), পরিবেশ ও দুর্যোগ ব্যবস্থাপনা ১০ — সব মিলিয়ে ২০০ নম্বর।',
      'প্রিলিমিনারির কোনো নির্দিষ্ট পাস নম্বর নেই — কাট মার্ক প্রতিটি বিসিএসে বদলায়। প্রিলিমিনারিতে উত্তীর্ণরাই লিখিত পরীক্ষায় বসতে পারেন।',
    ],
    answerEn: [
      '200 MCQs, 200 marks in total, 2 hours (120 minutes). Each wrong answer deducts 0.50 marks. Age limit for applying is 21–32 years.',
      'The 50th BCS subject split is: Bangla 30, English 30, Bangladesh Affairs 25, International Affairs 25, Mathematical Reasoning 20, General Science 15, Computer and Information Technology 15, Mental Ability 15, Ethics, Values and Good Governance 15, and Geography (Bangladesh and the World), Environment and Disaster Management 10 — 200 marks in total.',
      'There is no fixed pass mark for the preliminary — the cut mark changes in every BCS. Only those who pass the preliminary can sit the written exam.',
    ],
    details: [
      { labelBn: 'বাংলা', valueBn: '৩০', labelEn: 'Bangla', valueEn: '30' },
      { labelBn: 'ইংরেজি', valueBn: '৩০', labelEn: 'English', valueEn: '30' },
      { labelBn: 'বাংলাদেশ বিষয়াবলি', valueBn: '২৫', labelEn: 'Bangladesh Affairs', valueEn: '25' },
      { labelBn: 'আন্তর্জাতিক বিষয়াবলি', valueBn: '২৫', labelEn: 'International Affairs', valueEn: '25' },
      { labelBn: 'গাণিতিক যুক্তি', valueBn: '২০', labelEn: 'Mathematical Reasoning', valueEn: '20' },
      { labelBn: 'সাধারণ বিজ্ঞান', valueBn: '১৫', labelEn: 'General Science', valueEn: '15' },
      { labelBn: 'কম্পিউটার ও তথ্যপ্রযুক্তি', valueBn: '১৫', labelEn: 'Computer and Information Technology', valueEn: '15' },
      { labelBn: 'মানসিক দক্ষতা', valueBn: '১৫', labelEn: 'Mental Ability', valueEn: '15' },
      { labelBn: 'নৈতিকতা, মূল্যবোধ ও সুশাসন', valueBn: '১৫', labelEn: 'Ethics, Values and Good Governance', valueEn: '15' },
      { labelBn: 'ভূগোল (বাংলাদেশ ও বিশ্ব), পরিবেশ ও দুর্যোগ ব্যবস্থাপনা', valueBn: '১০', labelEn: 'Geography (Bangladesh and the World), Environment and Disaster Management', valueEn: '10' },
    ],
    uncertaintyBn:
      'উপরের বিষয়ভিত্তিক বিভাজন ৫০তম বিসিএসের (সার্কুলার ২৬ নভেম্বর ২০২৫)। আগের বিসিএসগুলোতে বিভাজন আলাদা ছিল, তবে মোট নম্বর, সময় ও নেগেটিভ মার্কিং একই। ভাইভা এখন ১০০ নম্বরের (৪৭তম থেকে)।',
    uncertaintyEn:
      'The subject split above is from the 50th BCS (circular 26 November 2025). Earlier BCS cycles had a different split, but the total marks, time and negative marking are the same. The viva is now 100 marks (from the 47th BCS).',
    sourceNameBn: 'বাংলাদেশ সরকারী কর্ম কমিশন (BPSC)',
    sourceNameEn: 'Bangladesh Public Service Commission (BPSC)',
    sourceUrl: 'https://www.bpsc.gov.bd',
    verifiedDate: '2026-12-01',
    relatedSlugs: ['govt-job-age-limit', 'bank-job-exam-pattern'],
  },
  {
    slug: 'bank-job-exam-pattern',
    categoryBn: 'চাকরি পরীক্ষা',
    categoryEn: 'Job Exams',
    questionBn: 'ব্যাংক চাকরির প্রিলিমিনারি পরীক্ষার ধরন কেমন?',
    questionEn: 'What is the bank job preliminary exam pattern?',
    answerBn: [
      'প্রিলিমিনারি: ১০০টি MCQ, ১০০ নম্বর, সময় ৬০ মিনিট। প্রতিটি ভুল উত্তরে ০.২৫ নম্বর কাটা যায়।',
      'উদাহরণ হিসেবে ২০২৬ সালের সিনিয়র অফিসার (জেনারেল) পদের বিভাজন ছিল: বাংলা ২০, ইংরেজি ২০, গণিত ২০, ব্যাংকিং জ্ঞান ১০, বিশ্লেষণী দক্ষতা ২০ ও আইসিটি ১০ — সব মিলিয়ে ১০০ নম্বর।',
      'বিষয়ভিত্তিক বিভাজন পদ ও সার্কুলার অনুযায়ী বদলায় — তাই আবেদনের সার্কুলারের বিজ্ঞপ্তিটাই চূড়ান্ত।',
    ],
    answerEn: [
      'Preliminary: 100 MCQs, 100 marks, 60 minutes. Each wrong answer deducts 0.25 marks.',
      'As an example, the 2026 Senior Officer (General) split was: Bangla 20, English 20, Math 20, Banking Knowledge 10, Analytical Ability 20 and ICT 10 — 100 marks in total.',
      'The subject-wise split varies by post and circular — the notice of the circular you apply for is final.',
    ],
    details: [
      { labelBn: 'উদাহরণ — সিনিয়র অফিসার (জেনারেল), ২০২৬', valueBn: 'বাংলা ২০, ইংরেজি ২০, গণিত ২০, ব্যাংকিং জ্ঞান ১০, বিশ্লেষণী দক্ষতা ২০, আইসিটি ১০', labelEn: 'Example — Senior Officer (General), 2026', valueEn: 'Bangla 20, English 20, Math 20, Banking Knowledge 10, Analytical Ability 20, ICT 10' },
    ],
    uncertaintyBn:
      '১০০ নম্বর / ৬০ মিনিট / ০.২৫ কাটার ধরন প্রতিটি ব্যাংক নিয়োগ বিজ্ঞপ্তিতে থাকে, তবে বিষয়ভিত্তিক নম্বর প্রতিটি পদের বিজ্ঞপ্তিতে আলাদা হতে পারে।',
    uncertaintyEn:
      'The 100-mark / 60-minute / 0.25-deduction pattern appears in every bank recruitment notice, but the subject-wise marks can differ in each post’s notice.',
    sourceNameBn: 'ব্যাংকার্স সিলেকশন কমিটি, বাংলাদেশ ব্যাংক',
    sourceNameEn: 'Bankers’ Selection Committee, Bangladesh Bank',
    sourceUrl: 'https://www.bb.org.bd',
    verifiedDate: '2026-12-01',
    relatedSlugs: ['bcs-preliminary-pattern', 'primary-teacher-exam-pattern'],
  },
  {
    slug: 'primary-teacher-exam-pattern',
    categoryBn: 'চাকরি পরীক্ষা',
    categoryEn: 'Job Exams',
    questionBn: 'প্রাথমিক সহকারী শিক্ষক নিয়োগ পরীক্ষার ধরন কেমন?',
    questionEn: 'What is the primary assistant teacher recruitment exam pattern?',
    answerBn: [
      'লিখিত পরীক্ষা: ৯০টি MCQ, ৯০ নম্বর, সময় ৯০ মিনিট। মৌখিক পরীক্ষা: ১০ নম্বর। লিখিত ও মৌখিক — দুটিতেই আলাদাভাবে কমপক্ষে ৫০% নম্বর পেতে হয়।',
      'লিখিত পরীক্ষার বিষয়ভিত্তিক বিভাজন: বাংলা ২৫, ইংরেজি ২৫, গণিত ও দৈনন্দিন বিজ্ঞান ২০ এবং সাধারণ জ্ঞান ২০ — সব মিলিয়ে ৯০ নম্বর।',
      'মোট ১০০ নম্বরের ভিত্তিতে মেধাতালিকা হয়।',
    ],
    answerEn: [
      'Written test: 90 MCQs, 90 marks, 90 minutes. Viva: 10 marks. You need at least 50% separately in the written and in the viva.',
      'The written subject split is: Bangla 25, English 25, Math and Everyday Science 20, and General Knowledge 20 — 90 marks in total.',
      'The merit list is based on the total of 100 marks.',
    ],
    details: [
      { labelBn: 'বাংলা', valueBn: '২৫', labelEn: 'Bangla', valueEn: '25' },
      { labelBn: 'ইংরেজি', valueBn: '২৫', labelEn: 'English', valueEn: '25' },
      { labelBn: 'গণিত ও দৈনন্দিন বিজ্ঞান', valueBn: '২০', labelEn: 'Math and Everyday Science', valueEn: '20' },
      { labelBn: 'সাধারণ জ্ঞান', valueBn: '২০', labelEn: 'General Knowledge', valueEn: '20' },
    ],
    warningBn:
      'ভুল উত্তরে ০.২৫ নম্বর কাটা — এটি ২০২৬ সালের জানুয়ারির পরীক্ষার বিজ্ঞপ্তি অনুযায়ী। ২০২৫ সালের নিয়োগ বিধিতে নেগেটিভ মার্কিংয়ের হার লেখা নেই, তাই প্রতিটি সার্কুলারের বিজ্ঞপ্তি দেখে নিন।',
    warningEn:
      'The 0.25 deduction per wrong answer follows the January 2026 exam notice. The 2025 recruitment rules do not state a negative-marking rate, so always check the notice of the circular you apply for.',
    sourceNameBn: 'প্রাথমিক শিক্ষা অধিদপ্তর (DPE)',
    sourceNameEn: 'Directorate of Primary Education (DPE)',
    sourceUrl: 'https://www.dpe.gov.bd',
    verifiedDate: '2026-12-01',
    relatedSlugs: ['ntrca-preliminary-pattern', 'bank-job-exam-pattern'],
  },
  {
    slug: 'ntrca-preliminary-pattern',
    categoryBn: 'চাকরি পরীক্ষা',
    categoryEn: 'Job Exams',
    questionBn: 'NTRCA শিক্ষক নিবন্ধন প্রিলিমিনারি পরীক্ষার ধরন কেমন?',
    questionEn: 'What is the NTRCA teacher registration preliminary exam pattern?',
    answerBn: [
      'প্রিলিমিনারি: ১০০টি MCQ, ১০০ নম্বর, সময় ৬০ মিনিট। প্রতিটি ভুল উত্তরে ০.২৫ নম্বর কাটা যায়। পাস নম্বর ৪০% (৪০ নম্বর)।',
      'বিষয়ভিত্তিক বিভাজন সমান: বাংলা ২৫, ইংরেজি ২৫, সাধারণ গণিত ২৫ ও সাধারণ জ্ঞান ২৫ — সব মিলিয়ে ১০০ নম্বর।',
      'প্রিলিমিনারিতে উত্তীর্ণরাই লিখিত পরীক্ষায় বসতে পারেন।',
    ],
    answerEn: [
      'Preliminary: 100 MCQs, 100 marks, 60 minutes. Each wrong answer deducts 0.25 marks. Pass mark is 40% (40 marks).',
      'The subject split is equal: Bangla 25, English 25, General Math 25 and General Knowledge 25 — 100 marks in total.',
      'Only those who pass the preliminary can sit the written exam.',
    ],
    details: [
      { labelBn: 'বাংলা', valueBn: '২৫', labelEn: 'Bangla', valueEn: '25' },
      { labelBn: 'ইংরেজি', valueBn: '২৫', labelEn: 'English', valueEn: '25' },
      { labelBn: 'সাধারণ গণিত', valueBn: '২৫', labelEn: 'General Math', valueEn: '25' },
      { labelBn: 'সাধারণ জ্ঞান', valueBn: '২৫', labelEn: 'General Knowledge', valueEn: '25' },
    ],
    uncertaintyBn:
      'এটি ১৮তম নিবন্ধন পরীক্ষার ধরন (সার্কুলার ২ নভেম্বর ২০২৩, পরীক্ষা ১৫ মার্চ ২০২৪)। ১৯তম পরীক্ষার ধরন বদলে সরাসরি নিয়োগ পরীক্ষা হতে পারে বলে খবর আছে — নতুন সার্কুলার এলে এই উত্তর হালনাগাদ করা হবে।',
    uncertaintyEn:
      'This is the 18th registration exam pattern (circular 2 November 2023, exam 15 March 2024). The 19th exam may change to a direct recruitment exam, according to reports — this answer will be updated when the new circular comes out.',
    sourceNameBn: 'বেসরকারি শিক্ষক নিবন্ধন ও প্রত্যয়ন কর্তৃপক্ষ (NTRCA)',
    sourceNameEn: 'Non-Government Teachers’ Registration and Certification Authority (NTRCA)',
    sourceUrl: 'https://www.ntrca.gov.bd',
    verifiedDate: '2026-12-01',
    relatedSlugs: ['primary-teacher-exam-pattern', 'bank-job-exam-pattern'],
  },
  {
    slug: 'du-ka-unit-pattern',
    categoryBn: 'ভর্তি পরীক্ষা',
    categoryEn: 'Admission Tests',
    questionBn: 'ঢাকা বিশ্ববিদ্যালয় ক ইউনিট (বিজ্ঞান) ভর্তি পরীক্ষার ধরন কেমন?',
    questionEn: 'What is the Dhaka University Ka (Science) unit admission test pattern?',
    answerBn: [
      'মোট ১০০ নম্বর — MCQ ৬০ নম্বর + লিখিত ৪০ নম্বর। সময় ৯০ মিনিট (MCQ ৪৫ মিনিট + লিখিত ৪৫ মিনিট)। ভুল MCQ উত্তরে ০.২৫ নম্বর কাটা যায়।',
      'চূড়ান্ত মূল্যায়ন ১২০ নম্বরের — ভর্তি পরীক্ষা ১০০ + GPA ২০।',
    ],
    answerEn: [
      '100 marks in total — MCQ 60 marks + written 40 marks. Time 90 minutes (MCQ 45 minutes + written 45 minutes). Each wrong MCQ answer deducts 0.25 marks.',
      'Final evaluation is out of 120 marks — admission test 100 + GPA 20.',
    ],
    uncertaintyBn:
      'এটি ২০২৫–২৬ শিক্ষাবর্ষের ধরন। ২০২৬–২৭ শিক্ষাবর্ষের সার্কুলার ইতিমধ্যে প্রকাশিত হয়েছে (বিজ্ঞান ইউনিট পরীক্ষা ১২ ডিসেম্বর ২০২৬) — ধরন একই আছে, তবে আবেদন ফি বেড়ে ১,২০০ টাকা হয়েছে।',
    uncertaintyEn:
      'This is the 2025–26 session pattern. The 2026–27 circular is already published (Science unit exam 12 December 2026) — the pattern is unchanged, but the application fee has risen to ৳1,200.',
    sourceNameBn: 'ঢাকা বিশ্ববিদ্যালয়, কেন্দ্রীয় ভর্তি অফিস',
    sourceNameEn: 'University of Dhaka, Central Admission Office',
    sourceUrl: 'https://admission.eis.du.ac.bd',
    verifiedDate: '2026-12-01',
    relatedSlugs: ['medical-admission-pattern', 'nursing-admission-pattern'],
  },
  {
    slug: 'medical-admission-pattern',
    categoryBn: 'ভর্তি পরীক্ষা',
    categoryEn: 'Admission Tests',
    questionBn: 'মেডিকেল (MBBS/BDS) ভর্তি পরীক্ষার ধরন কেমন?',
    questionEn: 'What is the medical (MBBS/BDS) admission test pattern?',
    answerBn: [
      '১০০টি MCQ, সময় ৭৫ মিনিট। প্রতিটি ভুল উত্তরে ০.২৫ নম্বর কাটা যায়। পাস নম্বর ৪০।',
      'বিষয়ভিত্তিক বিভাজন: জীববিজ্ঞান ৩০, রসায়ন ২৫, পদার্থবিজ্ঞান ১৫, ইংরেজি ১৫ ও সাধারণ জ্ঞান ১৫ — সব মিলিয়ে ১০০ নম্বর।',
      'মেধা মোট ২০০ নম্বরের — SSC GPA × ৮ + HSC GPA × ১২ + ভর্তি পরীক্ষা ১০০।',
    ],
    answerEn: [
      '100 MCQs, 75 minutes. Each wrong answer deducts 0.25 marks. Pass mark is 40.',
      'The subject split is: Biology 30, Chemistry 25, Physics 15, English 15 and General Knowledge 15 — 100 marks in total.',
      'Merit is out of 200 marks — SSC GPA × 8 + HSC GPA × 12 + admission test 100.',
    ],
    details: [
      { labelBn: 'জীববিজ্ঞান', valueBn: '৩০', labelEn: 'Biology', valueEn: '30' },
      { labelBn: 'রসায়ন', valueBn: '২৫', labelEn: 'Chemistry', valueEn: '25' },
      { labelBn: 'পদার্থবিজ্ঞান', valueBn: '১৫', labelEn: 'Physics', valueEn: '15' },
      { labelBn: 'ইংরেজি', valueBn: '১৫', labelEn: 'English', valueEn: '15' },
      { labelBn: 'সাধারণ জ্ঞান', valueBn: '১৫', labelEn: 'General Knowledge', valueEn: '15' },
    ],
    uncertaintyBn:
      '৭৫ মিনিট ২০২৫–২৬ শিক্ষাবর্ষ থেকে নতুন (আগে ৬০ মিনিট ছিল)। ২০২৬–২৭ শিক্ষাবর্ষের সার্কুলার ২৫ নভেম্বর ২০২৬ প্রকাশিত হয়েছে — নতুন সার্কুলার পড়ে এই উত্তর মিলিয়ে নেওয়া হবে।',
    uncertaintyEn:
      '75 minutes is new from the 2025–26 session (it was 60 minutes before). The 2026–27 circular was published on 25 November 2026 — this answer will be checked against the new circular.',
    sourceNameBn: 'স্বাস্থ্য শিক্ষা অধিদপ্তর (DGME)',
    sourceNameEn: 'Directorate General of Medical Education (DGME)',
    sourceUrl: 'https://dgme.gov.bd',
    verifiedDate: '2026-12-01',
    relatedSlugs: ['du-ka-unit-pattern', 'nursing-admission-pattern'],
  },
  {
    slug: 'nursing-admission-pattern',
    categoryBn: 'ভর্তি পরীক্ষা',
    categoryEn: 'Admission Tests',
    questionBn: 'নার্সিং ভর্তি পরীক্ষার ধরন কেমন?',
    questionEn: 'What is the nursing admission test pattern?',
    answerBn: [
      'BSc in Nursing: ১০০টি MCQ, ৭৫ মিনিট; পাস নম্বর ৪০। আবেদন ফি: BSc ৭০০ টাকা, ডিপ্লোমা কোর্স ৫০০ টাকা।',
      'মেধা মোট ১৫০ নম্বরের — SSC GPA × ৫ + HSC GPA × ৫ + MCQ ১০০।',
    ],
    answerEn: [
      'BSc in Nursing: 100 MCQs, 75 minutes; pass mark 40. Application fee: BSc ৳700, Diploma courses ৳500.',
      'Merit is out of 150 marks — SSC GPA × 5 + HSC GPA × 5 + MCQ 100.',
    ],
    details: [
      { labelBn: 'বাংলা', valueBn: '১৫', labelEn: 'Bangla', valueEn: '15' },
      { labelBn: 'ইংরেজি', valueBn: '২০', labelEn: 'English', valueEn: '20' },
      { labelBn: 'গণিত', valueBn: '১০', labelEn: 'Mathematics', valueEn: '10' },
      { labelBn: 'বিজ্ঞান (জীববিজ্ঞান, পদার্থবিজ্ঞান ও রসায়ন)', valueBn: '৪০', labelEn: 'Science (Biology, Physics and Chemistry)', valueEn: '40' },
      { labelBn: 'সাধারণ জ্ঞান', valueBn: '১৫', labelEn: 'General Knowledge', valueEn: '15' },
    ],
    uncertaintyBn:
      'এটি ২০২৫–২৬ শিক্ষাবর্ষের সার্কুলার অনুযায়ী (পরীক্ষা ২৭ ফেব্রুয়ারি ২০২৬, সকাল ১০:০০–১১:১৫)। ২০২৬–২৭ শিক্ষাবর্ষের সার্কুলার এখনো প্রকাশিত হয়নি।',
    uncertaintyEn:
      'This follows the 2025–26 circular (exam 27 February 2026, 10:00–11:15 AM). The 2026–27 circular has not been published yet.',
    sourceNameBn: 'বাংলাদেশ নার্সিং ও মিডওয়াইফারি কাউন্সিল (BNMC)',
    sourceNameEn: 'Bangladesh Nursing and Midwifery Council (BNMC)',
    sourceUrl: 'https://www.bnmc.gov.bd',
    verifiedDate: '2026-12-01',
    relatedSlugs: ['medical-admission-pattern', 'du-ka-unit-pattern'],
  },
  {
    slug: 'govt-job-age-limit',
    categoryBn: 'সাধারণ তথ্য',
    categoryEn: 'General Information',
    questionBn: 'সরকারি চাকরিতে প্রবেশের সর্বোচ্চ বয়স কত?',
    questionEn: 'What is the maximum age limit for entering government service?',
    answerBn: [
      'সর্বোচ্চ ৩২ বছর — সরাসরি নিয়োগের ক্ষেত্রে। আগে এই সীমা ৩০ বছর ছিল।',
      'বর্তমান আইন হলো সর্বোচ্চ বয়সসীমা (সরাসরি নিয়োগ) আইন, ২০২৬ (আইন নং ২, ২০২৬), যা ৫ এপ্রিল ২০২৬ পাস হয়। এই আইন ১৮ নভেম্বর ২০২৪-এর অধ্যাদেশটি প্রতিস্থাপন করেছে — সেই অধ্যাদেশেই সীমা ৩০ থেকে বাড়িয়ে ৩২ করা হয়েছিল।',
      'বিসিএসসহ সব সরকারি চাকরির সরাসরি নিয়োগে একই সীমা প্রযোজ্য।',
    ],
    answerEn: [
      'Maximum 32 years — for direct recruitment. The limit was 30 years before.',
      'The current law is the Maximum Age Limit (Direct Recruitment) Act, 2026 (Act No. 2 of 2026), passed on 5 April 2026. It replaced the ordinance of 18 November 2024, which had raised the limit from 30 to 32.',
      'The same limit applies to direct recruitment for all government jobs, including BCS.',
    ],
    details: [
      { labelBn: 'বর্তমান আইন', valueBn: 'সর্বোচ্চ বয়সসীমা (সরাসরি নিয়োগ) আইন, ২০২৬ (আইন নং ২, ২০২৬) — ৫ এপ্রিল ২০২৬ পাস হয়', labelEn: 'Current law', valueEn: 'Maximum Age Limit (Direct Recruitment) Act, 2026 (Act No. 2 of 2026) — passed 5 April 2026' },
      { labelBn: 'আগের বিধান', valueBn: '১৮ নভেম্বর ২০২৪-এর অধ্যাদেশ (৩০ থেকে বাড়িয়ে ৩২ করা হয়) — নতুন আইন এটি প্রতিস্থাপন করেছে', labelEn: 'Previous provision', valueEn: 'Ordinance of 18 November 2024 (raised it from 30 to 32) — replaced by the new Act' },
    ],
    uncertaintyBn:
      'প্রতিরক্ষা ও আইনশৃঙ্খলা বাহিনীর নিজস্ব নিয়ম আলাদা। যেসব পদের নিয়মে আগেই ৩২ বছরের বেশি বয়স অনুমোদিত ছিল, সেগুলো বহাল থাকে।',
    uncertaintyEn:
      'Defence and law-enforcement forces keep their own rules. Posts whose rules already allowed more than 32 years keep the higher limit.',
    sourceNameBn: 'আইন, বিচার ও সংসদ বিষয়ক মন্ত্রণালয় (বাংলাদেশ আইন)',
    sourceNameEn: 'Ministry of Law, Justice and Parliamentary Affairs (Bangladesh Laws)',
    sourceUrl: 'https://bdlaws.minlaw.gov.bd',
    verifiedDate: '2026-12-01',
    relatedSlugs: ['bcs-preliminary-pattern', 'bank-job-exam-pattern'],
  },
  {
    slug: 'ssc-gpa-calculation',
    categoryBn: 'সাধারণ তথ্য',
    categoryEn: 'General Information',
    questionBn: 'SSC GPA কীভাবে হিসাব করা হয়?',
    questionEn: 'How is the SSC GPA calculated?',
    answerBn: [
      'GPA = (৯টি আবশ্যিক বিষয়ের গ্রেড পয়েন্টের যোগফল + ৪র্থ বিষয়ের বোনাস) ÷ ৯; সর্বোচ্চ ৫.০০।',
      '৪র্থ বিষয় না থাকলে শুধু ৯টি আবশ্যিক বিষয়ের পয়েন্ট যোগ করে ৯ দিয়ে ভাগ করলেই হয়।',
    ],
    answerEn: [
      'GPA = (sum of grade points of the 9 compulsory subjects + 4th-subject bonus) ÷ 9; maximum 5.00.',
      'With no 4th subject, simply add the 9 compulsory subjects’ points and divide by 9.',
    ],
    details: [
      { labelBn: '৪র্থ বিষয়ের বোনাস', valueBn: 'সর্বোচ্চ (০, ৪র্থ বিষয়ের গ্রেড পয়েন্ট − ২.০০)', labelEn: '4th-subject bonus', valueEn: 'max(0, 4th-subject grade point − 2.00)' },
      { labelBn: 'উদাহরণ', valueBn: '(৩৯.৫০ + ৩.০০) ÷ ৯ = ৪.৭২', labelEn: 'Example', valueEn: '(39.50 + 3.00) ÷ 9 = 4.72' },
    ],
    uncertaintyBn:
      'এই হিসাব সাধারণ SSC-র জন্য; কিছু দাখিল ধারায় ভাজক ১০ হতে পারে।',
    uncertaintyEn:
      'This calculation is for general SSC; some Dakhil streams divide by 10.',
    sourceNameBn: 'বাংলাদেশ শিক্ষা বোর্ড (ফল প্রকাশ ব্যবস্থা)',
    sourceNameEn: 'Bangladesh Education Boards (Result Publication System)',
    sourceUrl: 'https://eboardresults.com',
    verifiedDate: '2026-12-01',
    relatedSlugs: ['hsc-gpa-calculation', 'du-ka-unit-pattern'],
  },
  {
    slug: 'hsc-gpa-calculation',
    categoryBn: 'সাধারণ তথ্য',
    categoryEn: 'General Information',
    questionBn: 'HSC GPA কীভাবে হিসাব করা হয়?',
    questionEn: 'How is the HSC GPA calculated?',
    answerBn: [
      'GPA = (৬টি আবশ্যিক বিষয়ের গ্রেড পয়েন্টের যোগফল + ৪র্থ বিষয়ের বোনাস) ÷ ৬; সর্বোচ্চ ৫.০০।',
      '৬টি আবশ্যিক বিষয়: বাংলা, ইংরেজি, আইসিটি + গ্রুপের ৩টি বিষয় (দুই পত্রের বিষয় ২০০ নম্বরের সম্মিলিত গ্রেডে গণনা হয়)।',
    ],
    answerEn: [
      'GPA = (sum of grade points of the 6 compulsory subjects + 4th-subject bonus) ÷ 6; maximum 5.00.',
      'The 6 compulsory subjects are Bangla, English, ICT + 3 group subjects (two-paper subjects are graded on combined 200 marks).',
    ],
    details: [
      { labelBn: '৪র্থ বিষয়ের বোনাস', valueBn: 'সর্বোচ্চ (০, ৪র্থ বিষয়ের গ্রেড পয়েন্ট − ২.০০)', labelEn: '4th-subject bonus', valueEn: 'max(0, 4th-subject grade point − 2.00)' },
      { labelBn: 'উদাহরণ', valueBn: '(২৫.০০ + ২.০০) ÷ ৬ = ৪.৫০', labelEn: 'Example', valueEn: '(25.00 + 2.00) ÷ 6 = 4.50' },
    ],
    sourceNameBn: 'বাংলাদেশ শিক্ষা বোর্ড (ফল প্রকাশ ব্যবস্থা)',
    sourceNameEn: 'Bangladesh Education Boards (Result Publication System)',
    sourceUrl: 'https://eboardresults.com',
    verifiedDate: '2026-12-01',
    relatedSlugs: ['ssc-gpa-calculation', 'medical-admission-pattern'],
  },
  // Batch 01 expansion (1 Dec 2026): 199 more verified answers.
  ...VERIFIED_ANSWERS_BATCH01,
];

/** Every public route this hub adds (bn/en share the same path —
 *  the /:lang segment carries the language). */
export const VERIFIED_ANSWERS_ROUTES: string[] = [
  VERIFIED_ANSWERS_HUB_PATH,
  ...VERIFIED_ANSWERS.map((a) => verifiedAnswerPath(a.slug)),
];

export function verifiedAnswerBySlug(slug: string): VerifiedAnswer | undefined {
  return VERIFIED_ANSWERS.find((a) => a.slug === slug);
}

export function verifiedAnswerCategories(lang: 'bn' | 'en'): string[] {
  const seen = new Set<string>();
  for (const a of VERIFIED_ANSWERS) seen.add(lang === 'bn' ? a.categoryBn : a.categoryEn);
  return [...seen];
}

