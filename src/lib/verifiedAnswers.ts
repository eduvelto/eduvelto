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
import { ANSWER_DEPTH_LANE2 } from './verifiedAnswersLane2';
import { ANSWER_DEPTH_300 } from './verifiedAnswersDepth300';
import { ANSWER_DEPTH_400 } from './verifiedAnswersDepth400';
import { ANSWER_DEPTH_350 } from './verifiedAnswersDepth350';
import { ANSWER_DEPTH_370 } from './verifiedAnswersDepth370';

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

const VERIFIED_ANSWERS_BASE: VerifiedAnswer[] = [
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
      'প্রস্তুতিতে নম্বর অনুযায়ী সময় ভাগ করুন: বাংলা ও ইংরেজি মিলে ৬০ নম্বর, অর্থাৎ মোটের প্রায় এক-তৃতীয়াংশ, আর বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলি মিলে আরও ৫০ নম্বর — এই চার বিষয়েই অর্ধেকের বেশি নম্বর। ১২০ মিনিটে ২০০ প্রশ্ন মানে প্রতি প্রশ্নে গড়ে মাত্র ৩৬ সেকেন্ড, তাই সময় ধরে মডেল টেস্ট দেওয়ার অভ্যাস জরুরি; কঠিন প্রশ্নে আটকে না থেকে চিহ্ন দিয়ে এগিয়ে যান এবং শেষে সময় থাকলে ফিরে আসুন। প্রতিটি ভুলে ০.৫০ কাটা যায় বলে সম্পূর্ণ আন্দাজে উত্তর দেওয়া লাভজনক নয় — অন্তত দুটি অপশন নিশ্চিতভাবে বাদ দিতে পারলে তবেই ঝুঁকি নিন।',
    ],
    answerEn: [
      '200 MCQs, 200 marks in total, 2 hours (120 minutes). Each wrong answer deducts 0.50 marks. Age limit for applying is 21–32 years.',
      'The 50th BCS subject split is: Bangla 30, English 30, Bangladesh Affairs 25, International Affairs 25, Mathematical Reasoning 20, General Science 15, Computer and Information Technology 15, Mental Ability 15, Ethics, Values and Good Governance 15, and Geography (Bangladesh and the World), Environment and Disaster Management 10 — 200 marks in total.',
      'There is no fixed pass mark for the preliminary — the cut mark changes in every BCS. Only those who pass the preliminary can sit the written exam.',
      'Allocate preparation time by marks: Bangla and English together carry 60 marks, about a third of the total, and Bangladesh Affairs plus International Affairs carry another 50 — so these four subjects hold more than half the paper. Two hundred questions in 120 minutes means an average of only 36 seconds per question, so timed model tests are essential; mark a hard question and move on, then return to it if time remains. Because each wrong answer deducts 0.50, pure guessing does not pay — take the risk only when you can confidently eliminate at least two options.',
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
      'গতি এই পরীক্ষার সবচেয়ে বড় চ্যালেঞ্জ: ৬০ মিনিটে ১০০ প্রশ্ন মানে প্রতি প্রশ্নে গড়ে ৩৬ সেকেন্ড। উপরের উদাহরণে গণিত ও বিশ্লেষণী দক্ষতা মিলে ৪০ নম্বর, আর এই দুই অংশেই সময় সবচেয়ে বেশি লাগে — তাই প্রতিদিন সময় ধরে গণিত ও বিশ্লেষণী প্রশ্ন অনুশীলন করুন এবং পরীক্ষার হলে সহজ প্রশ্ন আগে শেষ করুন। ভুল উত্তরে ০.২৫ কাটা যায় বলে দুটি অপশন বাদ দিতে পারলে উত্তর দিন, সম্পূর্ণ আন্দাজে নয়। আবেদনের পর সার্কুলারের বিজ্ঞপ্তি থেকে নিজের পদের বিভাজন মিলিয়ে নিয়ে সেই অনুযায়ী প্রস্তুতির সময় ভাগ করুন।',
      'প্রস্তুতিতে ইংরেজি ও গণিতকে প্রতিদিনের জায়গা দিন, কারণ এই দুই অংশে গতি ও নির্ভুলতা দুটোই অনুশীলনে বাড়ে। ব্যাংকিং জ্ঞানের জন্য বাংলাদেশ ব্যাংক ও ব্যাংক খাতের মৌলিক পরিভাষা গুছিয়ে পড়ুন, তবে কোন পদে কত নম্বর তা নিজের সার্কুলার দেখে ঠিক করুন। বিশ্লেষণী দক্ষতার প্রশ্নে সময় আটকে গেলে চিহ্ন দিয়ে এগিয়ে যান — একটি প্রশ্নে বেশি সময় দিলে সহজ প্রশ্ন হাতছাড়া হয়। সপ্তাহে অন্তত দুটি পূর্ণ মডেল টেস্ট আসল সময় মেপে দিন এবং ভুলের ধরন লিখে রাখুন; একই ধরনের ভুল কমানোই নম্বর বাড়ানোর সহজ পথ।',
    ],
    answerEn: [
      'Preliminary: 100 MCQs, 100 marks, 60 minutes. Each wrong answer deducts 0.25 marks.',
      'As an example, the 2026 Senior Officer (General) split was: Bangla 20, English 20, Math 20, Banking Knowledge 10, Analytical Ability 20 and ICT 10 — 100 marks in total.',
      'The subject-wise split varies by post and circular — the notice of the circular you apply for is final.',
      'Speed is the biggest challenge in this exam: 100 questions in 60 minutes means an average of 36 seconds per question. In the example above, Math and Analytical Ability together carry 40 marks, and these two parts also take the most time — so practise maths and analytical questions against the clock every day, and finish the easy questions first in the exam hall. A wrong answer deducts 0.25, so answer when you can eliminate two options, not on a pure guess. After applying, check the split for your own post in the circular notice and divide your preparation time accordingly.',
      'Give English and maths a daily place in preparation, because speed and accuracy in both grow with practice. For banking knowledge, study Bangladesh Bank and basic banking terminology in an organised way, but fix how many marks each part carries from your own circular. If an analytical question stalls you, mark it and move on — spending too long on one question loses easy ones. Take at least two full model tests a week timed like the real exam and note the kinds of mistakes you make; reducing repeated mistake types is the easiest way to raise the score.',
    ],
    details: [
      { labelBn: 'উদাহরণ — সিনিয়র অফিসার (জেনারেল), ২০২৬', valueBn: 'বাংলা ২০, ইংরেজি ২০, গণিত ২০, ব্যাংকিং জ্ঞান ১০, বিশ্লেষণী দক্ষতা ২০, আইসিটি ১০', labelEn: 'Example — Senior Officer (General), 2026', valueEn: 'Bangla 20, English 20, Math 20, Banking Knowledge 10, Analytical Ability 20, ICT 10' },
      { labelBn: 'প্রতিদিন', valueBn: 'ইংরেজি ও গণিত অনুশীলন', labelEn: 'Daily', valueEn: 'Practise English and maths' },
      { labelBn: 'আটকে গেলে', valueBn: 'চিহ্ন দিয়ে এগিয়ে যান', labelEn: 'If stuck', valueEn: 'Mark it and move on' },
      { labelBn: 'মডেল টেস্ট', valueBn: 'সপ্তাহে দুটি, ভুলের ধরন লিখুন', labelEn: 'Model tests', valueEn: 'Two a week; note mistake types' },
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
      'লিখিত পরীক্ষায় বাংলা ও ইংরেজি মিলে ৫০ নম্বর — মোট ৯০-এর অর্ধেকের বেশি, তাই ভাষার দুই বিষয়ে নিয়মিত অনুশীলন সবচেয়ে বেশি ফল দেয়। ৯০ মিনিটে ৯০ প্রশ্ন মানে প্রতি প্রশ্নে গড়ে এক মিনিট; গণিতের প্রশ্নে আটকে গেলে চিহ্ন দিয়ে এগিয়ে যান। মৌখিক পরীক্ষা মাত্র ১০ নম্বরের হলেও সেখানে আলাদাভাবে কমপক্ষে ৫০% পেতে হয়, অর্থাৎ মৌখিকে খারাপ করলে লিখিতের ভালো নম্বরও কাজে আসবে না — নিজের পরিচয়, প্রাথমিক শিক্ষা ও শিশুদের পড়ানো নিয়ে সহজ ভাষায় কথা বলার অনুশীলন আগে থেকেই করুন।',
      'প্রস্তুতির রুটিনে বাংলা ও ইংরেজিকে প্রতিদিনের জায়গা দিন, কারণ এই দুই বিষয়েই অর্ধেকের বেশি নম্বর। গণিতের ক্ষেত্রে সূত্র মুখস্থের চেয়ে ছোট ছোট হিসাব দ্রুত করার অভ্যাস বেশি কাজে দেয় — প্রতিদিন সময় ধরে কয়েকটি অঙ্ক করুন। সাধারণ জ্ঞানে বাংলাদেশ বিষয়াবলি ও সাম্প্রতিক ঘটনার দিকে নজর রাখুন, তবে পুরোনো প্রশ্নের ধরন দেখে কোন অংশ থেকে প্রশ্ন বেশি আসে তা বুঝে নিন। ভাইভার জন্য নিজের পরিচয়, কেন শিক্ষক হতে চান, আর শিশুদের পড়ানোর একটি ছোট্ট অভিজ্ঞতা গুছিয়ে বলার অনুশীলন করুন।',
    ],
    answerEn: [
      'Written test: 90 MCQs, 90 marks, 90 minutes. Viva: 10 marks. You need at least 50% separately in the written and in the viva.',
      'The written subject split is: Bangla 25, English 25, Math and Everyday Science 20, and General Knowledge 20 — 90 marks in total.',
      'The merit list is based on the total of 100 marks.',
      'Bangla and English together carry 50 of the 90 written marks — more than half — so regular practice in the two language subjects pays off most. Ninety questions in 90 minutes means an average of one minute per question; if a maths question stalls you, mark it and move on. The viva is only 10 marks, but you must score at least 50% in it separately, so a poor viva wastes even a strong written score — practise speaking simply about yourself, primary education, and teaching children well before the day.',
      'Give Bangla and English a daily place in your preparation routine, because those two subjects carry more than half the marks. For maths, practising quick small calculations helps more than memorising formulas — do a few sums against the clock every day. In general knowledge, follow Bangladesh affairs and recent events, but also look at past questions to see which areas are asked most. For the viva, practise speaking in an organised way about yourself, why you want to teach, and one small experience of teaching children.',
    ],
    details: [
      { labelBn: 'বাংলা', valueBn: '২৫', labelEn: 'Bangla', valueEn: '25' },
      { labelBn: 'ইংরেজি', valueBn: '২৫', labelEn: 'English', valueEn: '25' },
      { labelBn: 'গণিত ও দৈনন্দিন বিজ্ঞান', valueBn: '২০', labelEn: 'Math and Everyday Science', valueEn: '20' },
      { labelBn: 'সাধারণ জ্ঞান', valueBn: '২০', labelEn: 'General Knowledge', valueEn: '20' },
      { labelBn: 'প্রতিদিন', valueBn: 'বাংলা ও ইংরেজি অনুশীলন', labelEn: 'Daily', valueEn: 'Practise Bangla and English' },
      { labelBn: 'গণিত', valueBn: 'সময় ধরে ছোট হিসাবের অভ্যাস', labelEn: 'Maths', valueEn: 'Timed practice of small calculations' },
      { labelBn: 'ভাইভা', valueBn: 'পরিচয় ও শিক্ষক হওয়ার কারণ গুছিয়ে বলুন', labelEn: 'Viva', valueEn: 'Prepare your introduction and reason to teach' },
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
      'চার বিষয়ে সমান ২৫ করে নম্বর থাকায় কোনো বিষয়ই অবহেলা করা যায় না — একটি বিষয়ে দুর্বলতা মানেই সরাসরি নম্বর হারানো। ৬০ মিনিটে ১০০ প্রশ্ন, অর্থাৎ প্রতি প্রশ্নে গড়ে ৩৬ সেকেন্ড; গণিতের প্রশ্নে সময় বেশি লাগে বলে সহজ প্রশ্নগুলো আগে শেষ করে গণিতে ফিরে আসার কৌশল কাজে দেয়। পাস নম্বর ৪০ হলেও লক্ষ্য শুধু পাস রাখবেন না, কারণ লিখিত পরীক্ষার প্রস্তুতির ভিত্তি এই বিষয়গুলোই। ভুল উত্তরে ০.২৫ কাটা যায়, তাই দুটি অপশন বাদ দিতে পারলে উত্তর দেওয়া যুক্তিসংগত, কিন্তু সম্পূর্ণ আন্দাজ এড়িয়ে চলুন।',
      'চার বিষয়ে সমান নম্বর থাকায় দুর্বল বিষয়টিকে এড়িয়ে যাওয়া যাবে না — সপ্তাহের রুটিনে প্রতিটি বিষয়ের জন্য আলাদা দিন রাখুন এবং দুর্বল বিষয়ে বাড়তি একটি ব্লক দিন। প্রিলিমিনারির পড়া লিখিত পরীক্ষার ভিত্তি, তাই শুধু MCQ মুখস্থ না করে প্রতিটি উত্তরের কারণটাও বুঝে নিন; লিখিততে সেই বোঝাটাই কাজে লাগবে। মডেল টেস্টে ভুল হওয়া প্রশ্নগুলো আলাদা খাতায় লিখে রাখুন এবং সপ্তাহে একদিন শুধু সেগুলোই আবার দেখুন — একই ভুল বারবার হওয়া কমে যাবে।',
    ],
    answerEn: [
      'Preliminary: 100 MCQs, 100 marks, 60 minutes. Each wrong answer deducts 0.25 marks. Pass mark is 40% (40 marks).',
      'The subject split is equal: Bangla 25, English 25, General Math 25 and General Knowledge 25 — 100 marks in total.',
      'Only those who pass the preliminary can sit the written exam.',
      'With an equal 25 marks in each of the four subjects, none can be neglected — weakness in one subject is a direct loss of marks. One hundred questions in 60 minutes means an average of 36 seconds per question; maths questions take longer, so finish the easy questions first and come back to maths. Although the pass mark is 40, do not aim only to pass, because these same subjects form the base for the written exam. A wrong answer deducts 0.25, so answering after eliminating two options is reasonable, but avoid pure guessing.',
      'With equal marks in four subjects, a weak subject cannot be avoided — give each subject its own day in the weekly routine and an extra block to the weakest. Preliminary study is the base for the written exam, so instead of memorising MCQs only, understand why each answer is right; that understanding pays off in the written paper. Write the questions you get wrong in model tests in a separate notebook and review only those once a week — repeated mistakes will fall.',
    ],
    details: [
      { labelBn: 'বাংলা', valueBn: '২৫', labelEn: 'Bangla', valueEn: '25' },
      { labelBn: 'ইংরেজি', valueBn: '২৫', labelEn: 'English', valueEn: '25' },
      { labelBn: 'সাধারণ গণিত', valueBn: '২৫', labelEn: 'General Math', valueEn: '25' },
      { labelBn: 'সাধারণ জ্ঞান', valueBn: '২৫', labelEn: 'General Knowledge', valueEn: '25' },
      { labelBn: 'রুটিন', valueBn: 'প্রতিটি বিষয়ের আলাদা দিন, দুর্বলে বাড়তি ব্লক', labelEn: 'Routine', valueEn: 'A day per subject, extra block for the weakest' },
      { labelBn: 'পড়ার ধরন', valueBn: 'উত্তরের কারণ বুঝুন, শুধু মুখস্থ নয়', labelEn: 'How to study', valueEn: 'Understand why, do not only memorise' },
      { labelBn: 'ভুলের খাতা', valueBn: 'সপ্তাহে একদিন শুধু ভুলগুলো দেখুন', labelEn: 'Mistake notebook', valueEn: 'Review only mistakes once a week' },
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
      'প্রস্তুতির কৌশল সাজানোর সময় MCQ ও লিখিত—দুই অংশকেই আলাদা গুরুত্ব দিন। MCQ অংশে দ্রুত সিদ্ধান্ত নেওয়ার অভ্যাস সবচেয়ে কাজে লাগে, কারণ ভুল উত্তরে নম্বর কাটা যায়। তাই মডেল টেস্টে নিজেকে একটি নিয়মে বাঁধুন: যে প্রশ্নে পুরোপুরি নিশ্চিত নন, সেটি প্রথম ধাপে ছেড়ে এগিয়ে যান, শেষে সময় থাকলে ফিরে আসুন। দুটি বিকল্পের মধ্যে দ্বিধা থাকলে যুক্তি দিয়ে একটি বাদ দিতে পারলে উত্তর দেওয়া লাভজনক হতে পারে, কিন্তু সম্পূর্ণ আন্দাজে দাগানো সাধারণত ক্ষতি করে। প্রতিটি মডেল টেস্টের পর ভুলগুলো খাতায় লিখে রাখুন—কোন অধ্যায় থেকে, কেন ভুল হলো, সঠিক যুক্তি কী—এই তালিকাই শেষ মাসের সবচেয়ে মূল্যবান রিভিশন উপকরণ।',
      'লিখিত অংশের জন্য শুধু উত্তর জানলেই হয় না, অল্প জায়গায় পরিষ্কারভাবে উপস্থাপন করাও শিখতে হয়। গণিত ও পদার্থবিজ্ঞানের ক্ষেত্রে ধাপগুলো সংক্ষেপে কিন্তু ধারাবাহিকভাবে লিখুন, যাতে মাঝপথে হিসাব ভুল হলেও পদ্ধতির জন্য নম্বর পাওয়ার সুযোগ থাকে। রসায়ন ও জীববিজ্ঞানে সংজ্ঞা, সমীকরণ বা চিত্র যেখানে দরকার সেখানে নির্ভুলভাবে দিন, অপ্রয়োজনীয় লম্বা ব্যাখ্যা এড়িয়ে চলুন। সপ্তাহে অন্তত দুই দিন ঘড়ি ধরে লিখিত অনুশীলন করুন এবং নিজের খাতা নিজেই যাচাই করে দেখুন—হাতের লেখা পড়া যায় কি না, একক ও চিহ্ন ঠিক আছে কি না, শেষ লাইনে উত্তর আলাদা করে বোঝা যায় কি না।',
      'সাধারণ প্রশ্ন: GPA কম থাকলে কি সুযোগ শেষ? না—GPA মোট মূল্যায়নের একটি অংশ মাত্র, ভর্তি পরীক্ষার নম্বরই বড় অংশ, তাই পরীক্ষায় ভালো করে অনেকটা পুষিয়ে নেওয়া যায়। আরেকটি প্রশ্ন: কোন বই পড়ব? মূল ভিত্তি HSC-র পাঠ্যবই, তার ওপর বিগত বছরের প্রশ্ন অনুশীলন। সতর্কতা: যোগ্যতা, আসন, বিষয়ভিত্তিক শর্ত ও আবেদনের নিয়ম প্রতি বছর বদলাতে পারে, তাই আবেদনের আগে চলতি বছরের অফিসিয়াল সার্কুলার মনোযোগ দিয়ে পড়ুন এবং অন্যের মুখে শোনা তথ্যের ওপর নির্ভর করবেন না। পরীক্ষার আগের দিন প্রবেশপত্র ও প্রয়োজনীয় কাগজ গুছিয়ে রাখুন, কেন্দ্রের অবস্থান আগে থেকে চিনে নিন।',
    ],
    answerEn: [
      '100 marks in total — MCQ 60 marks + written 40 marks. Time 90 minutes (MCQ 45 minutes + written 45 minutes). Each wrong MCQ answer deducts 0.25 marks.',
      'Final evaluation is out of 120 marks — admission test 100 + GPA 20.',
      'When planning your preparation, treat the MCQ and written parts as two different skills. In the MCQ part, fast decision-making matters most because wrong answers carry a penalty. In mock tests, train yourself with one rule: skip any question you are not sure about on the first pass and return to it only if time remains. If you can eliminate options with reasoning until two remain, answering can be worthwhile, but pure guessing usually costs marks. After every mock test, write your mistakes in a notebook — which chapter they came from, why you went wrong, and what the correct reasoning is. That list becomes your most valuable revision material in the final month.',
      'For the written part, knowing the answer is not enough; you must present it clearly in limited space. In mathematics and physics, write the steps briefly but in sequence, so that even if a calculation slips midway, the method can still earn marks. In chemistry and biology, give definitions, equations, or diagrams accurately where needed and avoid long unnecessary explanations. Practise timed writing at least twice a week and check your own script afterwards: is the handwriting readable, are units and symbols correct, and is the final answer easy to spot on the last line?',
      'A common question is whether a weaker GPA ends your chances. It does not — GPA is only one part of the total evaluation, and the admission test carries the larger share, so a strong test performance can make up a lot. Another question is which books to read: the HSC textbooks are the foundation, with previous years\' questions practised on top. One caution: eligibility, seats, subject conditions, and application rules can change each year, so read the current official circular carefully before applying and do not rely on hearsay. The day before the exam, organise your admit card and documents and make sure you know where your centre is.',
    ],
    uncertaintyBn:
      'এটি ২০২৫–২৬ শিক্ষাবর্ষের ধরন। ২০২৬–২৭ শিক্ষাবর্ষের সার্কুলার ইতিমধ্যে প্রকাশিত হয়েছে (বিজ্ঞান ইউনিট পরীক্ষা ১২ ডিসেম্বর ২০২৬) — ধরন একই আছে, তবে আবেদন ফি বেড়ে ১,২০০ টাকা হয়েছে।',
    uncertaintyEn:
      'This is the 2025–26 session pattern. The 2026–27 circular is already published (Science unit exam 12 December 2026) — the pattern is unchanged, but the application fee has risen to ৳1,200.',
    details: [
      { labelBn: 'MCQ কৌশল', valueBn: 'অনিশ্চিত প্রশ্ন ছেড়ে এগোন, শেষে ফিরুন', labelEn: 'MCQ strategy', valueEn: 'Skip unsure questions, return later' },
      { labelBn: 'লিখিত কৌশল', valueBn: 'ধাপে ধাপে সংক্ষিপ্ত ও পরিষ্কার উত্তর', labelEn: 'Written strategy', valueEn: 'Short, clear, step-by-step answers' },
    ],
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
      'প্রস্তুতির অগ্রাধিকার বিভাজন থেকেই বোঝা যায়: জীববিজ্ঞান একাই ৩০ নম্বর, তারপর রসায়ন ২৫ — এই দুই বিষয়ে শক্ত ভিত্তি মানেই মোটের অর্ধেকের বেশি নম্বরের সুযোগ। মেধার হিসাবটাও মাথায় রাখুন: SSC ও HSC দুটিতেই GPA ৫.০০ থাকলে পরীক্ষা শুরুর আগেই ৪০ + ৬০ = ১০০ নম্বর থাকে, অর্থাৎ ভর্তি পরীক্ষার প্রতিটি নম্বরই মেধাতালিকায় বড় পার্থক্য গড়ে। ৭৫ মিনিটে ১০০ প্রশ্ন মানে প্রতি প্রশ্নে গড়ে ৪৫ সেকেন্ড, তাই সময় ধরে অনুশীলন করুন। পাস নম্বর ৪০ হলেও সরকারি মেডিকেলে সুযোগ পেতে তার চেয়ে অনেক বেশি লাগে — লক্ষ্য রাখুন যতটা সম্ভব বেশি নম্বরের দিকে।',
      'প্রস্তুতিতে জীববিজ্ঞানের চিত্র ও পরিভাষা আলাদাভাবে অনুশীলন করুন, কারণ এই বিষয়েই সবচেয়ে বেশি নম্বর এবং প্রশ্ন আসে বইয়ের খুঁটিনাটি থেকে। রসায়নে গাণিতিক সমস্যা সময় খায় বলে প্রতিদিন সময় ধরে অঙ্কের অনুশীলন রাখুন, আর পদার্থবিজ্ঞানে সূত্র প্রয়োগের গতি বাড়ান। ইংরেজি ও সাধারণ জ্ঞানকে হালকা ভাববেন না — মেধাতালিকায় কাছাকাছি নম্বরে এই দুই বিষয়ই এগিয়ে দেয়। মডেল টেস্ট দেওয়ার সময় আসল পরীক্ষার মতো সময় মেপে বসুন এবং ভুল উত্তরগুলো বিষয় অনুযায়ী ভাগ করে দেখুন কোন অধ্যায়ে দুর্বলতা বেশি।',
    ],
    answerEn: [
      '100 MCQs, 75 minutes. Each wrong answer deducts 0.25 marks. Pass mark is 40.',
      'The subject split is: Biology 30, Chemistry 25, Physics 15, English 15 and General Knowledge 15 — 100 marks in total.',
      'Merit is out of 200 marks — SSC GPA × 8 + HSC GPA × 12 + admission test 100.',
      'The split itself shows the preparation priority: Biology alone carries 30 marks, then Chemistry 25 — a strong base in these two subjects opens up more than half the paper. Keep the merit calculation in mind too: with GPA 5.00 in both SSC and HSC, you start with 40 + 60 = 100 marks before the test, so every test mark makes a real difference in the merit list. One hundred questions in 75 minutes means an average of 45 seconds per question, so practise against the clock. The pass mark is 40, but a government medical seat needs far more than that — aim as high as you can.',
      'In preparation, practise biology diagrams and terminology separately, because that subject carries the most marks and questions come from textbook details. Chemistry calculations eat time, so keep daily timed maths practice, and build speed in applying physics formulas. Do not take English and general knowledge lightly — at close scores in the merit list, these two subjects move you ahead. Sit model tests timed like the real exam, and sort your wrong answers by subject to see which chapters are weakest.',
    ],
    details: [
      { labelBn: 'জীববিজ্ঞান', valueBn: '৩০', labelEn: 'Biology', valueEn: '30' },
      { labelBn: 'রসায়ন', valueBn: '২৫', labelEn: 'Chemistry', valueEn: '25' },
      { labelBn: 'পদার্থবিজ্ঞান', valueBn: '১৫', labelEn: 'Physics', valueEn: '15' },
      { labelBn: 'ইংরেজি', valueBn: '১৫', labelEn: 'English', valueEn: '15' },
      { labelBn: 'সাধারণ জ্ঞান', valueBn: '১৫', labelEn: 'General Knowledge', valueEn: '15' },
      { labelBn: 'জীববিজ্ঞান', valueBn: 'চিত্র ও পরিভাষা আলাদা অনুশীলন', labelEn: 'Biology', valueEn: 'Practise diagrams and terms separately' },
      { labelBn: 'রসায়ন-পদার্থ', valueBn: 'সময় ধরে অঙ্ক ও সূত্রের গতি', labelEn: 'Chemistry and physics', valueEn: 'Timed sums and formula speed' },
      { labelBn: 'ভুল বিশ্লেষণ', valueBn: 'বিষয় অনুযায়ী ভাগ করে দুর্বল অধ্যায় খুঁজুন', labelEn: 'Analyse mistakes', valueEn: 'Sort by subject to find weak chapters' },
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
      'প্রস্তুতির সময় ভাগ করার ক্ষেত্রে বিজ্ঞান অংশটিকে সবচেয়ে বেশি ওজন দিন, কারণ মোট প্রশ্নের বড় অংশ সেখান থেকেই আসে। জীববিজ্ঞানে মানবদেহ, কোষ, রোগ ও পুষ্টি-সংক্রান্ত অধ্যায়গুলো ভালোভাবে পড়ুন; রসায়ন ও পদার্থবিজ্ঞানে মৌলিক ধারণা ও সহজ হিসাবের প্রশ্নে নির্ভুল হওয়ার দিকে মন দিন। ইংরেজির জন্য প্রতিদিন নির্দিষ্ট সময়ে শব্দভান্ডার, ব্যাকরণের নিয়ম ও ছোট অনুচ্ছেদ পড়ার অভ্যাস করুন। বাংলা অংশে ব্যাকরণ ও সাহিত্যের পরিচিত বিষয়গুলো ঝালিয়ে নিন, আর সাধারণ জ্ঞানের জন্য বাংলাদেশের স্বাস্থ্য খাত, মুক্তিযুদ্ধ ও সাম্প্রতিক ঘটনাবলি নিয়মিত পড়ুন। কোনো একটি বিষয়ে দুর্বল হলে সেটিকে বাদ না দিয়ে প্রতিদিন অল্প অল্প করে এগোন।',
      'পরীক্ষার হলে সময় ব্যবস্থাপনাই অনেকের ফল বদলে দেয়। প্রথম ধাপে সহজ প্রশ্নগুলো শেষ করুন, কঠিন প্রশ্নে আটকে থেকে সহজ প্রশ্নের সময় নষ্ট করবেন না। প্রতিটি প্রশ্নের সব বিকল্প পড়ে তারপর উত্তর বাছুন, কারণ অনেক সময় কাছাকাছি দুটি বিকল্পের মধ্যে সূক্ষ্ম পার্থক্য থাকে। সপ্তাহে অন্তত একটি পূর্ণ মডেল টেস্ট ঘড়ি ধরে দিন এবং শেষে ভুলের কারণ বিশ্লেষণ করুন—জ্ঞানের ঘাটতি, তাড়াহুড়া, নাকি প্রশ্ন ভুল পড়া। এই বিশ্লেষণ ছাড়া শুধু বেশি বেশি মডেল টেস্ট দিলে একই ভুল বারবার হবে।',
      'সাধারণ প্রশ্ন: BSc আর ডিপ্লোমা কোর্সের মধ্যে কোনটি বেছে নেব? যোগ্যতা, কোর্সের মেয়াদ, আসন ও ভবিষ্যৎ সুযোগ বিবেচনা করে সিদ্ধান্ত নিন এবং দুই ক্ষেত্রেই চলতি সার্কুলারের শর্ত মিলিয়ে দেখুন। আরেকটি প্রশ্ন: GPA কতটা গুরুত্বপূর্ণ? মেধা তালিকায় GPA-র অংশ থাকলেও পরীক্ষার নম্বরই সবচেয়ে বড় অংশ, তাই দুটোকেই গুরুত্ব দিন। সতর্কতা: আবেদনের যোগ্যতা, ফি, তারিখ ও নিয়ম প্রতি বছর বদলাতে পারে—আবেদনের আগে চলতি বছরের অফিসিয়াল সার্কুলার পড়ুন, ভুয়া ওয়েবসাইট বা দালালের মাধ্যমে টাকা পাঠাবেন না, এবং আবেদনের তথ্য নিজে যাচাই করে জমা দিন।',
    ],
    answerEn: [
      'BSc in Nursing: 100 MCQs, 75 minutes; pass mark 40. Application fee: BSc ৳700, Diploma courses ৳500.',
      'Merit is out of 150 marks — SSC GPA × 5 + HSC GPA × 5 + MCQ 100.',
      'When dividing your study time, give the science section the most weight, because it carries the largest share of the questions. In biology, study the human body, cells, disease, and nutrition chapters thoroughly; in chemistry and physics, focus on basic concepts and accuracy in simple calculations. For English, build a daily habit of vocabulary, grammar rules, and short passage reading. Revise familiar Bangla grammar and literature topics, and for general knowledge read regularly about Bangladesh\'s health sector, the Liberation War, and recent events. If you are weak in one subject, do not drop it — move forward a little every day instead.',
      'In the exam hall, time management changes many candidates\' results. Finish the easy questions first and do not waste their time stuck on a hard one. Read every option before choosing, because two close options often differ only in a subtle detail. Take at least one full mock test a week under timed conditions, then analyse why each mistake happened — a knowledge gap, rushing, or misreading the question. Without that analysis, simply taking more mock tests repeats the same errors again and again.',
      'A common question is whether to choose the BSc or a diploma course. Decide by considering eligibility, course length, seats, and future opportunities, and check the conditions in the current circular for both. Another question is how much GPA matters: it is part of the merit score, but the test mark is the largest part, so take both seriously. One caution: eligibility, fees, dates, and rules can change every year — read the current official circular before applying, never send money through fake websites or middlemen, and verify your application details yourself before submitting.',
    ],
    details: [
      { labelBn: 'বাংলা', valueBn: '১৫', labelEn: 'Bangla', valueEn: '15' },
      { labelBn: 'ইংরেজি', valueBn: '২০', labelEn: 'English', valueEn: '20' },
      { labelBn: 'গণিত', valueBn: '১০', labelEn: 'Mathematics', valueEn: '10' },
      { labelBn: 'বিজ্ঞান (জীববিজ্ঞান, পদার্থবিজ্ঞান ও রসায়ন)', valueBn: '৪০', labelEn: 'Science (Biology, Physics and Chemistry)', valueEn: '40' },
      { labelBn: 'সাধারণ জ্ঞান', valueBn: '১৫', labelEn: 'General Knowledge', valueEn: '15' },
      { labelBn: 'সবচেয়ে বেশি ওজন', valueBn: 'বিজ্ঞান অংশে বেশি সময় দিন', labelEn: 'Heaviest section', valueEn: 'Give science the most study time' },
      { labelBn: 'আবেদনের আগে', valueBn: 'চলতি সার্কুলার পড়ে শর্ত মিলিয়ে নিন', labelEn: 'Before applying', valueEn: 'Read the current circular and check conditions' },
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
      'অর্থাৎ সরাসরি নিয়োগে ৩২ বছরই সর্বোচ্চ সীমা, বিসিএসসহ সব সরকারি চাকরিতে একই নিয়ম; আগের ৩০ বছরের সীমা আর নেই। তবে প্রতিরক্ষা ও আইনশৃঙ্খলা বাহিনীর নিজস্ব নিয়ম আলাদা, আর যেসব পদের নিয়মে আগেই ৩২ বছরের বেশি বয়স অনুমোদিত ছিল, সেগুলোতে সেই বেশি সীমাই বহাল থাকে।',
      'আবেদনের আগে নিজের জন্মতারিখ দিয়ে হিসাব মিলিয়ে নিন: সার্কুলারে সাধারণত একটি নির্দিষ্ট তারিখে বয়স গণনা করা হয়, তাই আবেদনের দিন বয়স ৩২-এর মধ্যে থাকলেও গণনার তারিখে বেশি হলে আবেদন বাতিল হতে পারে। জাতীয় পরিচয়পত্র, জন্ম নিবন্ধন ও শিক্ষাগত সনদে জন্মতারিখ একই আছে কি না আগেই দেখুন — অমিল থাকলে সংশোধনে সময় লাগে। কোনো পদের ক্ষেত্রে ব্যতিক্রম আছে কি না, তা সেই পদের সার্কুলারেই লেখা থাকে; অন্যের মুখের কথায় নির্ভর না করে বিজ্ঞপ্তিটি নিজে পড়ুন।',
    ],
    answerEn: [
      'Maximum 32 years — for direct recruitment. The limit was 30 years before.',
      'The current law is the Maximum Age Limit (Direct Recruitment) Act, 2026 (Act No. 2 of 2026), passed on 5 April 2026. It replaced the ordinance of 18 November 2024, which had raised the limit from 30 to 32.',
      'The same limit applies to direct recruitment for all government jobs, including BCS.',
      'In other words, 32 years is the maximum limit for direct recruitment, and the same rule applies to all government jobs including BCS; the old 30-year limit no longer applies. However, defence and law-enforcement forces keep their own rules, and posts whose rules already allowed more than 32 years keep that higher limit.',
      'Before applying, check the calculation with your own date of birth: circulars usually count age on a fixed date, so even if you are within 32 on the application day, being over on the counting date can cancel the application. Check early that your date of birth is identical on your national ID, birth registration, and education certificates — correcting a mismatch takes time. Whether a post has an exception is written in that post circular; read the notice yourself instead of relying on hearsay.',
    ],
    details: [
      { labelBn: 'বর্তমান আইন', valueBn: 'সর্বোচ্চ বয়সসীমা (সরাসরি নিয়োগ) আইন, ২০২৬ (আইন নং ২, ২০২৬) — ৫ এপ্রিল ২০২৬ পাস হয়', labelEn: 'Current law', valueEn: 'Maximum Age Limit (Direct Recruitment) Act, 2026 (Act No. 2 of 2026) — passed 5 April 2026' },
      { labelBn: 'আগের বিধান', valueBn: '১৮ নভেম্বর ২০২৪-এর অধ্যাদেশ (৩০ থেকে বাড়িয়ে ৩২ করা হয়) — নতুন আইন এটি প্রতিস্থাপন করেছে', labelEn: 'Previous provision', valueEn: 'Ordinance of 18 November 2024 (raised it from 30 to 32) — replaced by the new Act' },
      { labelBn: 'গণনার তারিখ', valueBn: 'সার্কুলারে দেওয়া নির্দিষ্ট তারিখে বয়স ধরা হয়', labelEn: 'Counting date', valueEn: 'Age is counted on the date given in the circular' },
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
      'নিজে হিসাব মেলাতে চাইলে প্রথমে মার্কশিট থেকে প্রতিটি আবশ্যিক বিষয়ের গ্রেড পয়েন্ট আলাদা করে লিখুন। যেসব বিষয়ে দুটি পত্র আছে, সেখানে দুই পত্র মিলিয়ে যে সম্মিলিত গ্রেড পয়েন্ট এসেছে সেটিই ধরতে হবে, আলাদা আলাদা নয়। তারপর সব আবশ্যিক বিষয়ের পয়েন্ট যোগ করুন। এরপর চতুর্থ বিষয়ের গ্রেড পয়েন্ট থেকে দুই বিয়োগ করে বোনাস বের করুন—যদি ফল ঋণাত্মক হয়, বোনাস শূন্য ধরা হবে, অর্থাৎ চতুর্থ বিষয়ে খারাপ ফল আপনার GPA কমাবে না। সবশেষে যোগফলকে ভাজক দিয়ে ভাগ করুন এবং ফল পাঁচের বেশি হলে সর্বোচ্চ সীমা অনুযায়ী তা পাঁচই দেখানো হবে।',
      'একটি উদাহরণ দেখুন। ধরুন একজন শিক্ষার্থীর আবশ্যিক বিষয়গুলোর পয়েন্টের যোগফল দাঁড়াল ৪২.৫০ এবং চতুর্থ বিষয়ে সে পেয়েছে ৪.০০ গ্রেড পয়েন্ট। তাহলে বোনাস হবে ৪.০০ বিয়োগ ২.০০ সমান ২.০০। মোট হবে ৪৪.৫০, ভাগ করলে GPA দাঁড়ায় প্রায় ৪.৯৪। লক্ষ্য করুন, চতুর্থ বিষয়ে ভালো ফল এখানে GPA অনেকটা টেনে তুলেছে, কিন্তু বোনাস ছাড়া হিসাব করলে ফল হতো কম। আবার চতুর্থ বিষয়ে যদি সে মাত্র ২.০০ বা তার কম পেত, বোনাস হতো শূন্য এবং GPA শুধু আবশ্যিক বিষয়ের ওপরই নির্ভর করত।',
      'সাধারণ প্রশ্ন: একটি আবশ্যিক বিষয়ে ফেল করলে কী হবে? আবশ্যিক বিষয়ে অকৃতকার্য হলে সামগ্রিক ফলই অকৃতকার্য ধরা হয়, অন্য বিষয়ের ভালো পয়েন্ট দিয়ে তা পুষিয়ে নেওয়া যায় না। কিন্তু চতুর্থ বিষয়ে ফেল করলে সামগ্রিক ফল আটকে যায় না, শুধু বোনাস পাওয়া যায় না। আরেকটি প্রশ্ন: GPA আর মোট নম্বর কি একই জিনিস? না, একই GPA পাওয়া দুজন শিক্ষার্থীর মোট নম্বরে পার্থক্য থাকতে পারে। সতর্কতা: নিজের হিসাবের সঙ্গে অফিসিয়াল ফলে অমিল দেখলে আগে মার্কশিটের প্রতিটি পয়েন্ট আবার মিলিয়ে দেখুন, তারপর প্রয়োজনে বোর্ডের নিয়ম অনুযায়ী পুনঃনিরীক্ষণের আবেদন করুন—সেই আবেদনের সময়সীমা চলতি বিজ্ঞপ্তিতে দেখে নিন।',
    ],
    answerEn: [
      'GPA = (sum of grade points of the 9 compulsory subjects + 4th-subject bonus) ÷ 9; maximum 5.00.',
      'With no 4th subject, simply add the 9 compulsory subjects’ points and divide by 9.',
      'To check the calculation yourself, first write down the grade point of each compulsory subject from your marksheet. For subjects with two papers, use the combined grade point of both papers, not each paper separately. Then add up all the compulsory subjects\' points. Next, work out the bonus by subtracting two from the fourth subject\'s grade point — if the result is negative, the bonus counts as zero, meaning a weak fourth-subject result never lowers your GPA. Finally, divide the total by the divisor; if the result exceeds five, it is capped and shown as five.',
      'Consider an example. Suppose a student\'s compulsory subjects add up to 42.50 points and the fourth subject earned a grade point of 4.00. The bonus is then 4.00 minus 2.00, which equals 2.00. The total becomes 44.50, and dividing gives a GPA of about 4.94. Notice how a good fourth-subject result pulled the GPA up considerably; without the bonus the result would have been lower. If the fourth subject had earned only 2.00 or less, the bonus would be zero and the GPA would depend on the compulsory subjects alone.',
      'A common question is what happens if you fail one compulsory subject. Failing a compulsory subject means failing overall — strong points elsewhere cannot compensate for it. Failing the fourth subject, however, does not block your result; you simply receive no bonus. Another question is whether GPA and total marks are the same thing. They are not: two students with the same GPA can have different total marks. One caution: if your own calculation disagrees with the official result, recheck every point on the marksheet first, then apply for re-scrutiny under board rules if needed, checking the deadline in the current notice.',
    ],
    details: [
      { labelBn: '৪র্থ বিষয়ের বোনাস', valueBn: 'সর্বোচ্চ (০, ৪র্থ বিষয়ের গ্রেড পয়েন্ট − ২.০০)', labelEn: '4th-subject bonus', valueEn: 'max(0, 4th-subject grade point − 2.00)' },
      { labelBn: 'উদাহরণ', valueBn: '(৩৯.৫০ + ৩.০০) ÷ ৯ = ৪.৭২', labelEn: 'Example', valueEn: '(39.50 + 3.00) ÷ 9 = 4.72' },
      { labelBn: 'চতুর্থ বিষয়ে ফেল', valueBn: 'সামগ্রিক ফল আটকায় না, শুধু বোনাস মেলে না', labelEn: 'Failing the 4th subject', valueEn: 'Result stands; only the bonus is lost' },
      { labelBn: 'আবশ্যিক বিষয়ে ফেল', valueBn: 'সামগ্রিক ফল অকৃতকার্য ধরা হয়', labelEn: 'Failing a compulsory subject', valueEn: 'Overall result is a fail' },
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
      'নিজে হিসাব মেলাতে প্রথমে মার্কশিট থেকে ছয়টি আবশ্যিক বিষয়ের গ্রেড পয়েন্ট লিখে নিন। বাংলা, ইংরেজি ও গ্রুপের বিষয়গুলোর ক্ষেত্রে দুই পত্রের সম্মিলিত গ্রেড পয়েন্টটিই ধরুন, প্রতিটি পত্র আলাদা করে নয়—এখানেই সবচেয়ে বেশি ভুল হয়। তারপর ছয়টি পয়েন্ট যোগ করুন। এরপর ঐচ্ছিক বা চতুর্থ বিষয়ের গ্রেড পয়েন্ট থেকে দুই বিয়োগ করে বোনাস বের করুন; ফল ঋণাত্মক হলে বোনাস শূন্য। যোগফল ও বোনাস মিলিয়ে ভাজক দিয়ে ভাগ করলেই GPA পাবেন, আর ফল পাঁচ ছাড়ালে তা সর্বোচ্চ সীমা অনুযায়ী পাঁচই দেখানো হবে।',
      'একটি উদাহরণ দেখুন। ধরুন একজন শিক্ষার্থীর ছয়টি আবশ্যিক বিষয়ের পয়েন্টের যোগফল ২৭.০০ এবং চতুর্থ বিষয়ে সে পেয়েছে ৫.০০। বোনাস হবে ৫.০০ বিয়োগ ২.০০ সমান ৩.০০। মোট ৩০.০০ ভাগ করলে GPA দাঁড়ায় ৫.০০। অর্থাৎ আবশ্যিক বিষয়ে কিছুটা ঘাটতি থাকলেও চতুর্থ বিষয়ের পূর্ণ বোনাস তা পুষিয়ে দিতে পারে। কিন্তু চতুর্থ বিষয়ে মাত্র ৩.০০ পেলে বোনাস হতো ১.০০ এবং GPA দাঁড়াত প্রায় ৪.৬৭। তাই চতুর্থ বিষয়কে হালকাভাবে নেওয়া ঠিক নয়—এটি অনেক সময় GPA-র শেষ ধাপটি পার করে দেয়।',
      'সাধারণ প্রশ্ন: একটি আবশ্যিক বিষয়ে ফেল করলে কী হবে? তখন সামগ্রিক ফল অকৃতকার্য ধরা হয়, অন্য বিষয়ের পয়েন্ট দিয়ে তা মেটানো যায় না। চতুর্থ বিষয়ে ফেল করলে ফল আটকায় না, শুধু বোনাস পাওয়া যায় না। আরেকটি প্রশ্ন: ভর্তির ক্ষেত্রে GPA কীভাবে কাজ করে? বিশ্ববিদ্যালয় ও মেডিকেল ভর্তিতে SSC ও HSC GPA আলাদা ওজনে যোগ হয়, তাই দুটোই গুরুত্বপূর্ণ—তবে ওজন প্রতি বছর সার্কুলার অনুযায়ী বদলাতে পারে। সতর্কতা: নিজের হিসাব অফিসিয়াল ফলের সঙ্গে না মিললে মার্কশিট আবার যাচাই করুন এবং প্রয়োজনে বোর্ডের পুনঃনিরীক্ষণের নিয়ম ও সময়সীমা চলতি বিজ্ঞপ্তিতে দেখে আবেদন করুন।',
    ],
    answerEn: [
      'GPA = (sum of grade points of the 6 compulsory subjects + 4th-subject bonus) ÷ 6; maximum 5.00.',
      'The 6 compulsory subjects are Bangla, English, ICT + 3 group subjects (two-paper subjects are graded on combined 200 marks).',
      'To check the calculation yourself, first write down the grade points of the six compulsory subjects from your marksheet. For Bangla, English, and group subjects, use the combined grade point of both papers, not each paper separately — this is where most mistakes happen. Then add the six points together. Next, calculate the bonus by subtracting two from the optional or fourth subject\'s grade point; if the result is negative, the bonus is zero. Add the bonus to the total and divide by the divisor to get the GPA; if the result exceeds five, it is capped and shown as five.',
      'Consider an example. Suppose a student\'s six compulsory subjects add up to 27.00 points and the fourth subject earned 5.00. The bonus is 5.00 minus 2.00, which equals 3.00. The total of 30.00 divided by the divisor gives a GPA of 5.00. In other words, a full bonus from the fourth subject can cover a small shortfall in the compulsory subjects. But with only 3.00 in the fourth subject, the bonus would be 1.00 and the GPA about 4.67. So do not treat the fourth subject lightly — it often carries you over the final step.',
      'A common question is what happens if you fail a compulsory subject. The overall result is then a fail, and points from other subjects cannot compensate. Failing the fourth subject does not block your result; you simply get no bonus. Another question is how GPA works in admissions: SSC and HSC GPAs are added with separate weights for university and medical admission, so both matter — but the weights can change with each year\'s circular. One caution: if your calculation disagrees with the official result, recheck the marksheet and, if needed, apply for re-scrutiny following the board\'s rules and deadline in the current notice.',
    ],
    details: [
      { labelBn: '৪র্থ বিষয়ের বোনাস', valueBn: 'সর্বোচ্চ (০, ৪র্থ বিষয়ের গ্রেড পয়েন্ট − ২.০০)', labelEn: '4th-subject bonus', valueEn: 'max(0, 4th-subject grade point − 2.00)' },
      { labelBn: 'উদাহরণ', valueBn: '(২৫.০০ + ২.০০) ÷ ৬ = ৪.৫০', labelEn: 'Example', valueEn: '(25.00 + 2.00) ÷ 6 = 4.50' },
      { labelBn: 'সবচেয়ে সাধারণ ভুল', valueBn: 'দুই পত্র আলাদা করে ধরা', labelEn: 'Most common mistake', valueEn: 'Counting two papers separately' },
      { labelBn: 'চতুর্থ বিষয়ের ভূমিকা', valueBn: 'বোনাস দিয়ে ঘাটতি পুষিয়ে দিতে পারে', labelEn: 'Role of the 4th subject', valueEn: 'Its bonus can cover a shortfall' },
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

/**
 * Depth additions for the thinnest indexable answers (22 Dec
 * 2026 — see verifiedAnswersLane2.ts for the 39 under 250 Bangla
 * words, then verifiedAnswersDepth300.ts for the remaining 55 at
 * 250-299, lifting every indexable answer to 300+ words in both
 * languages). Appended as extra paragraphs, except entries that
 * replace a near-duplicate restatement paragraph. The slim file
 * only carries first paragraphs, so it is unaffected.
 */
function applyDepth(
  a: VerifiedAnswer,
  depth: { bn: string[]; en: string[]; replaceIndex?: number } | undefined,
): VerifiedAnswer {
  if (!depth) return a;
  if (depth.replaceIndex === undefined) {
    return { ...a, answerBn: [...a.answerBn, ...depth.bn], answerEn: [...a.answerEn, ...depth.en] };
  }
  const answerBn = [...a.answerBn];
  const answerEn = [...a.answerEn];
  answerBn.splice(depth.replaceIndex, 1, ...depth.bn);
  answerEn.splice(depth.replaceIndex, 1, ...depth.en);
  return { ...a, answerBn, answerEn };
}

export const VERIFIED_ANSWERS: VerifiedAnswer[] = VERIFIED_ANSWERS_BASE.map((a) =>
  applyDepth(
    applyDepth(
      applyDepth(
        applyDepth(applyDepth(a, ANSWER_DEPTH_LANE2[a.slug]), ANSWER_DEPTH_300[a.slug]),
        ANSWER_DEPTH_400[a.slug],
      ),
      ANSWER_DEPTH_350[a.slug],
    ),
    ANSWER_DEPTH_370[a.slug],
  ),
);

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

