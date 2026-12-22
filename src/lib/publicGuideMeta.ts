// Eduvelto — public guide METADATA (25 Nov 2026, entry-chunk split).
//
// The light half of the public-guides data: everything lib/seo.ts
// needs (path / titles / updatedAt for the /guides ItemList +
// Article JSON-LD) WITHOUT the guide bodies. seo.ts imports THIS
// file only — the bodies live in ./publicGuideBodies.ts and are
// pulled in only by the lazy guide pages, via ./publicGuides.ts
// (which joins meta + body back into PUBLIC_GUIDES). Splitting the
// 594 KB of body prose out of the entry chunk took it from 221 KB
// gzip back under the 200 KB budget (audit check 4, 25 Nov 2026).
//
// DO NOT add bodyBn / bodyEn / warningBn / warningEn here — that
// defeats the split (publicGuides.test.ts guards it). New guides:
// add the meta here AND the body in publicGuideBodies.ts (same slug).
// GENERATED from publicGuides.ts by the one-off split script —
// the meta objects below are verbatim copies of the originals.

export interface PublicGuideLink {
  to: string;
  bn: string;
  en: string;
}

export type PublicGuideCategory =
  | 'bcs'
  | 'primary'
  | 'bank'
  | 'ntrca'
  | 'admission'
  | 'nctb'
  | 'pdf'
  | 'tools'
  | 'finance'
  | 'health'
  | 'government';

/** A public guide WITHOUT its body text. */
export interface PublicGuideMeta {
  slug: string;
  path: string;
  titleBn: string;
  titleEn: string;
  /** Breadcrumb label — must match the STATIC_ROUTES crumb in lib/seo.ts. */
  crumbBn: string;
  links: PublicGuideLink[];
  category?: PublicGuideCategory;
  descriptionBn?: string;
  descriptionEn?: string;
  readTimeMinutes?: number;
  /** ISO date the article was published/updated. */
  updatedAt?: string;
  /** Official application/source URL for government-application
   *  guides (SEO Phase 3, 13 Dec 2026) — rendered as a clickable
   *  link at the TOP of the guide, above the body. Only ever the
   *  verified official site named in the guide's own sources. */
  officialUrl?: string;
  /** Application deadline line for the same guides, shown with the
   *  official link at the top. Copied from the guide body — never
   *  a date the body does not already state. */
  deadlineBn?: string;
  deadlineEn?: string;
  /** Passages resting on facts not yet verified against an official
   *  source — recorded in the data, never silently published as
   *  fact. Empty means every factual claim is either verified or
   *  general advice. */
  needsReview?: string[];
}

export const PUBLIC_GUIDE_META: PublicGuideMeta[] = [
  {
    slug: 'bcs-preparation-guide',
    path: '/learn/bcs-preparation-guide',
    titleBn: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড',
    titleEn: 'BCS Examination Preparation Guide (Bangladesh)',
    crumbBn: 'বিসিএস প্রস্তুতি',
    links: [
      { to: '/jobs/bcs/practice/english', bn: 'বিসিএস ইংরেজি অনুশীলন', en: 'BCS English practice' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/jobs', bn: 'চাকরির প্রস্তুতি', en: 'Job preparation' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/how-to-use-job-practice', bn: 'চাকরির অনুশীলন ব্যবহার করা', en: 'How to use job practice' },
      { to: '/learn/bank-job-preparation', bn: 'ব্যাংক চাকরির প্রস্তুতি গাইড', en: 'Bank Job Preparation Guide' },
    ],
  },
  {
    slug: 'bank-job-preparation',
    path: '/learn/bank-job-preparation',
    titleBn: 'ব্যাংক চাকরির প্রস্তুতি গাইড',
    titleEn: 'Bank Job Preparation Guide',
    crumbBn: 'ব্যাংক চাকরি',
    links: [
      { to: '/jobs', bn: 'চাকরির প্রস্তুতি', en: 'Job preparation' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/learn', bn: 'ইংরেজি পাঠ', en: 'English lessons' },
      { to: '/opportunities', bn: 'সুযোগের তালিকা (নতুন বিজ্ঞপ্তি)', en: 'Opportunity list (new circulars)' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/bcs-preparation-guide', bn: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড', en: 'BCS Preliminary Preparation Guide' },
    ],
  },
  {
    slug: 'primary-teacher-preparation',
    path: '/learn/primary-teacher-preparation',
    titleBn: 'প্রাথমিক সহকারী শিক্ষক নিয়োগ প্রস্তুতি গাইড',
    titleEn: 'Primary Assistant Teacher Recruitment Preparation Guide',
    crumbBn: 'প্রাথমিক শিক্ষক',
    links: [
      { to: '/jobs', bn: 'চাকরির প্রস্তুতি', en: 'Job preparation' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/learn', bn: 'ইংরেজি পাঠ', en: 'English lessons' },
      { to: '/opportunities', bn: 'সুযোগের তালিকা (নতুন বিজ্ঞপ্তি)', en: 'Opportunity list (new circulars)' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/ntrca-preparation', bn: 'NTRCA শিক্ষক নিবন্ধন পরীক্ষার প্রস্তুতি গাইড', en: 'NTRCA Teacher Registration Exam Preparation Guide' },
      { to: '/learn/bcs-preparation-guide', bn: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড', en: 'BCS Preliminary Preparation Guide' },
      { to: '/learn/bank-job-preparation', bn: 'ব্যাংক চাকরির প্রস্তুতি গাইড', en: 'Bank Job Preparation Guide' },
    ],
  },
  {
    slug: 'ntrca-preparation',
    path: '/learn/ntrca-preparation',
    titleBn: 'NTRCA শিক্ষক নিবন্ধন পরীক্ষার প্রস্তুতি গাইড',
    titleEn: 'NTRCA Teacher Registration Exam Preparation Guide',
    crumbBn: 'NTRCA প্রস্তুতি',
    links: [
      { to: '/jobs', bn: 'চাকরির প্রস্তুতি', en: 'Job preparation' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/learn', bn: 'ইংরেজি পাঠ', en: 'English lessons' },
      { to: '/opportunities', bn: 'সুযোগের তালিকা (নতুন বিজ্ঞপ্তি)', en: 'Opportunity list (new circulars)' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/primary-teacher-preparation', bn: 'প্রাথমিক সহকারী শিক্ষক নিয়োগ প্রস্তুতি গাইড', en: 'Primary Assistant Teacher Recruitment Preparation Guide' },
    ],
  },
  {
    slug: 'nu-admission-guide',
    path: '/learn/nu-admission-guide',
    titleBn: 'জাতীয় বিশ্ববিদ্যালয় ভর্তি গাইড',
    titleEn: 'National University Admission Guide',
    crumbBn: 'জাতীয় বিশ্ববিদ্যালয় ভর্তি',
    links: [
      { to: '/opportunities', bn: 'সুযোগের তালিকা (ভর্তি বিজ্ঞপ্তি)', en: 'Opportunity list (admission circulars)' },
      { to: '/learn', bn: 'ইংরেজি পাঠ', en: 'English lessons' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/jobs', bn: 'চাকরির প্রস্তুতি', en: 'Job preparation' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/contact', bn: 'যোগাযোগ', en: 'Contact' },
      { to: '/learn/how-to-use-free-library', bn: 'ফ্রি লাইব্রেরি ব্যবহার করা', en: 'How to use the free library' },
      { to: '/learn/scholarship-guide', bn: 'বৃত্তি (স্কলারশিপ) গাইড', en: 'Scholarship Guide' },
    ],
  },
  {
    slug: 'english-grammar-basics',
    path: '/learn/english-grammar-basics',
    titleBn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়',
    titleEn: 'English Grammar Basics',
    crumbBn: 'ইংরেজি ব্যাকরণ',
    links: [
      { to: '/learn/bcs-english-tense', bn: 'Tense পাঠ', en: 'Tense lesson' },
      { to: '/learn/bcs-english-preposition', bn: 'Preposition পাঠ', en: 'Preposition lesson' },
      { to: '/jobs/bcs/practice/english', bn: 'বিসিএস ইংরেজি অনুশীলন', en: 'BCS English practice' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/spoken-english-practice', bn: 'ইংরেজিতে কথা বলার অনুশীলন', en: 'Spoken English practice' },
    ],
  },
  {
    slug: 'scholarship-guide',
    path: '/learn/scholarship-guide',
    titleBn: 'বৃত্তি (স্কলারশিপ) গাইড',
    titleEn: 'Scholarship Guide',
    crumbBn: 'বৃত্তি গাইড',
    links: [
      { to: '/opportunities', bn: 'সুযোগের তালিকা (নতুন বৃত্তি ও চাকরি)', en: 'Opportunity list (new scholarships and jobs)' },
      { to: '/learn/cv-writing-guide', bn: 'CV লেখার গাইড', en: 'CV writing guide' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/how-to-use-opportunity-hub', bn: 'অপরচুনিটি হাব ব্যবহার করা', en: 'How to use the Opportunity Hub' },
    ],
  },
  {
    slug: 'what-is-ai',
    path: '/learn/what-is-ai',
    titleBn: 'AI কী? শিক্ষার্থীরা কীভাবে AI ব্যবহার করবে',
    titleEn: 'What Is AI? How Students Should Use It',
    crumbBn: 'AI কী?',
    links: [
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/english-grammar-basics', bn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', en: 'English grammar basics' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/contact', bn: 'যোগাযোগ', en: 'Contact' },
      { to: '/learn/how-to-use-ai-assistant', bn: 'AI লাইফ অ্যাসিস্ট্যান্ট ব্যবহার করা', en: 'How to use the AI Life Assistant' },
    ],
  },
  {
    slug: 'cv-writing-guide',
    path: '/learn/cv-writing-guide',
    titleBn: 'CV লেখার গাইড',
    titleEn: 'CV Writing Guide',
    crumbBn: 'CV লেখা',
    links: [
      { to: '/opportunities', bn: 'সুযোগের তালিকা (নতুন চাকরির বিজ্ঞপ্তি)', en: 'Opportunity list (new job circulars)' },
      { to: '/learn/scholarship-guide', bn: 'বৃত্তি গাইড', en: 'Scholarship guide' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/how-to-use-opportunity-hub', bn: 'অপরচুনিটি হাব ব্যবহার করা', en: 'How to use the Opportunity Hub' },
    ],
  },
  {
    slug: 'budget-planner-guide',
    path: '/learn/budget-planner-guide',
    titleBn: 'শিক্ষার্থী হিসেবে মাসিক বাজেট পরিকল্পনা',
    titleEn: 'Monthly Budget Planning for Students',
    crumbBn: 'মাসিক বাজেট',
    links: [
      { to: '/life/budget', bn: 'বাজেট টুল', en: 'Budget tool' },
      { to: '/life', bn: 'লাইফ সার্ভিস', en: 'Life services' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/how-to-use-life-services', bn: 'লাইফ সার্ভিস ব্যবহার করা', en: 'How to use Everyday Life Services' },
    ],
  },
  {
    slug: 'revision-strategy',
    path: '/learn/revision-strategy',
    titleBn: 'পরীক্ষার আগে পুনরালোচনার কৌশল',
    titleEn: 'Revision Strategy Before Exams',
    crumbBn: 'পুনরালোচনার কৌশল',
    links: [
      { to: '/learn/note-taking-guide', bn: 'কার্যকর নোট নেওয়ার কৌশল', en: 'Effective note-taking techniques' },
      { to: '/learn/time-management-students', bn: 'শিক্ষার্থীদের সময় ব্যবস্থাপনা', en: 'Time management for students' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/learn/memory-techniques-students', bn: 'মনে রাখার কৌশল', en: 'Memory techniques for students' },
      { to: '/jobs', bn: 'চাকরির প্রস্তুতি', en: 'Job preparation' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/group-study-guide', bn: 'দলগত পড়াশোনা', en: 'Group study guide' },
      { to: '/learn/how-to-use-free-library', bn: 'ফ্রি লাইব্রেরি ব্যবহার করা', en: 'How to use the free library' },
    ],
  },
  {
    slug: 'note-taking-guide',
    path: '/learn/note-taking-guide',
    titleBn: 'কার্যকর নোট নেওয়ার কৌশল',
    titleEn: 'Effective Note-Taking Techniques',
    crumbBn: 'নোট নেওয়ার কৌশল',
    links: [
      { to: '/learn/revision-strategy', bn: 'পরীক্ষার আগে পুনরালোচনার কৌশল', en: 'Revision strategy before exams' },
      { to: '/learn/memory-techniques-students', bn: 'মনে রাখার কৌশল', en: 'Memory techniques for students' },
      { to: '/learn/english-grammar-basics', bn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', en: 'English grammar basics' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/reading-comprehension-strategies', bn: 'পড়া বুঝে পড়ার কৌশল', en: 'Reading Comprehension Strategies' },
      { to: '/learn/bangla-spelling-common-mistakes', bn: 'বাংলা বানানের সাধারণ ভুল', en: 'Common Bangla Spelling Mistakes' },
    ],
  },
  {
    slug: 'time-management-students',
    path: '/learn/time-management-students',
    titleBn: 'শিক্ষার্থীদের সময় ব্যবস্থাপনা',
    titleEn: 'Time Management for Students',
    crumbBn: 'সময় ব্যবস্থাপনা',
    links: [
      { to: '/life/planner', bn: 'দৈনিক পরিকল্পনা টুল', en: 'Daily planner tool' },
      { to: '/learn/revision-strategy', bn: 'পরীক্ষার আগে পুনরালোচনার কৌশল', en: 'Revision strategy before exams' },
      { to: '/learn/healthy-habits-students', bn: 'শিক্ষার্থীদের সুস্থ অভ্যাস', en: 'Healthy habits for students' },
      { to: '/learn/study-routine-job-seekers', bn: 'চাকরিপ্রার্থীদের পড়ার রুটিন', en: 'Study routine for job seekers' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/presentation-skills', bn: 'উপস্থাপনা দক্ষতা', en: 'Presentation skills for students' },
      { to: '/learn/staying-focused-studying', bn: 'পড়ায় মনোযোগ ধরে রাখা', en: 'Staying focused while studying' },
      { to: '/learn/goal-setting-students', bn: 'শিক্ষার্থীদের লক্ষ্য নির্ধারণ', en: 'Goal Setting for Students' },
    ],
  },
  {
    slug: 'english-writing-basics',
    path: '/learn/english-writing-basics',
    titleBn: 'ইংরেজি লেখার মৌলিক নিয়ম',
    titleEn: 'English Writing Basics',
    crumbBn: 'ইংরেজি লেখা',
    links: [
      { to: '/learn/english-grammar-basics', bn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', en: 'English grammar basics' },
      { to: '/learn/bcs-english-tense', bn: 'Tense পাঠ', en: 'Tense lesson' },
      { to: '/jobs/bcs/practice/english', bn: 'বিসিএস ইংরেজি অনুশীলন', en: 'BCS English practice' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/english-vocabulary-building', bn: 'ইংরেজি শব্দভান্ডার গড়া', en: 'English vocabulary building' },
      { to: '/learn/how-to-use-ai-assistant', bn: 'AI লাইফ অ্যাসিস্ট্যান্ট ব্যবহার করা', en: 'How to use the AI Life Assistant' },
    ],
  },
  {
    slug: 'online-safety-guide',
    path: '/learn/online-safety-guide',
    titleBn: 'অনলাইনে নিরাপদ থাকার নিয়ম',
    titleEn: 'Online Safety Guide for Students',
    crumbBn: 'অনলাইন নিরাপত্তা',
    links: [
      { to: '/learn/computer-basics-students', bn: 'কম্পিউটার ও ইন্টারনেটের মৌলিক ধারণা', en: 'Computer and internet basics for students' },
      { to: '/learn/digital-skills-basics', bn: 'ডিজিটাল দক্ষতার মৌলিক ধারণা', en: 'Digital skills basics for students' },
      { to: '/life', bn: 'লাইফ সার্ভিস', en: 'Life services' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
    ],
  },
  {
    slug: 'bangla-spelling-common-mistakes',
    path: '/learn/bangla-spelling-common-mistakes',
    titleBn: 'বাংলা বানানের সাধারণ ভুল',
    titleEn: 'Common Bangla Spelling Mistakes',
    crumbBn: 'বাংলা বানান',
    links: [
      { to: '/learn/english-grammar-basics', bn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', en: 'English grammar basics' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
    ],
  },
  {
    slug: 'computer-basics-students',
    path: '/learn/computer-basics-students',
    titleBn: 'কম্পিউটার ও ইন্টারনেটের মৌলিক ধারণা',
    titleEn: 'Computer and Internet Basics for Students',
    crumbBn: 'কম্পিউটারের মৌলিক ধারণা',
    links: [
      { to: '/learn/online-safety-guide', bn: 'অনলাইনে নিরাপদ থাকার নিয়ম', en: 'Online safety guide' },
      { to: '/learn/digital-skills-basics', bn: 'ডিজিটাল দক্ষতার মৌলিক ধারণা', en: 'Digital skills basics for students' },
      { to: '/life', bn: 'লাইফ সার্ভিস', en: 'Life services' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/learning-with-phone', bn: 'ফোন দিয়ে পড়াশোনা', en: 'Learning with your phone' },
    ],
  },
  {
    slug: 'exam-day-strategy',
    path: '/learn/exam-day-strategy',
    titleBn: 'পরীক্ষার দিনের কৌশল',
    titleEn: 'Exam Day Strategy',
    crumbBn: 'পরীক্ষার দিনের কৌশল',
    links: [
      { to: '/learn/revision-strategy', bn: 'পরীক্ষার আগে পুনরালোচনার কৌশল', en: 'Revision strategy before exams' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/healthy-habits-students', bn: 'শিক্ষার্থীদের সুস্থ অভ্যাস', en: 'Healthy habits for students' },
      { to: '/jobs', bn: 'চাকরির প্রস্তুতি', en: 'Job preparation' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/exam-anxiety-management', bn: 'পরীক্ষার উদ্বেগ সামলানো', en: 'Exam anxiety management' },
      { to: '/learn/sleep-and-study', bn: 'ঘুম ও পড়াশোনা', en: 'Sleep and Study' },
    ],
  },
  {
    slug: 'mcq-answering-techniques',
    path: '/learn/mcq-answering-techniques',
    titleBn: 'MCQ উত্তর দেওয়ার কৌশল',
    titleEn: 'MCQ Answering Techniques',
    crumbBn: 'MCQ উত্তর দেওয়ার কৌশল',
    links: [
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/jobs/bcs/practice/english', bn: 'বিসিএস ইংরেজি অনুশীলন', en: 'BCS English practice' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/how-to-use-job-practice', bn: 'চাকরির অনুশীলন ব্যবহার করা', en: 'How to use job practice' },
    ],
  },
  {
    slug: 'memory-techniques-students',
    path: '/learn/memory-techniques-students',
    titleBn: 'মনে রাখার কৌশল',
    titleEn: 'Memory Techniques for Students',
    crumbBn: 'মনে রাখার কৌশল',
    links: [
      { to: '/learn/revision-strategy', bn: 'পরীক্ষার আগে পুনরালোচনার কৌশল', en: 'Revision strategy before exams' },
      { to: '/learn/note-taking-guide', bn: 'কার্যকর নোট নেওয়ার কৌশল', en: 'Effective note-taking techniques' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/effective-reading-habits', bn: 'কার্যকর পড়ার অভ্যাস', en: 'Effective reading habits' },
    ],
  },
  {
    slug: 'study-routine-job-seekers',
    path: '/learn/study-routine-job-seekers',
    titleBn: 'চাকরিপ্রার্থীদের পড়ার রুটিন',
    titleEn: 'Study Routine for Job Seekers',
    crumbBn: 'চাকরিপ্রার্থীদের রুটিন',
    links: [
      { to: '/jobs', bn: 'চাকরির প্রস্তুতি', en: 'Job preparation' },
      { to: '/learn/time-management-students', bn: 'শিক্ষার্থীদের সময় ব্যবস্থাপনা', en: 'Time management for students' },
      { to: '/learn/revision-strategy', bn: 'পরীক্ষার আগে পুনরালোচনার কৌশল', en: 'Revision strategy before exams' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/self-motivation-students', bn: 'নিজেকে অনুপ্রাণিত রাখা', en: 'Self-motivation for students' },
      { to: '/learn/how-to-use-job-practice', bn: 'চাকরির অনুশীলন ব্যবহার করা', en: 'How to use job practice' },
    ],
  },
  {
    slug: 'healthy-habits-students',
    path: '/learn/healthy-habits-students',
    titleBn: 'শিক্ষার্থীদের সুস্থ অভ্যাস',
    titleEn: 'Healthy Habits for Students',
    crumbBn: 'সুস্থ অভ্যাস',
    links: [
      { to: '/learn/time-management-students', bn: 'শিক্ষার্থীদের সময় ব্যবস্থাপনা', en: 'Time management for students' },
      { to: '/life', bn: 'লাইফ সার্ভিস', en: 'Life services' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/exam-anxiety-management', bn: 'পরীক্ষার উদ্বেগ সামলানো', en: 'Exam anxiety management' },
      { to: '/learn/how-to-use-life-services', bn: 'লাইফ সার্ভিস ব্যবহার করা', en: 'How to use Everyday Life Services' },
      { to: '/learn/sleep-and-study', bn: 'ঘুম ও পড়াশোনা', en: 'Sleep and study' },
    ],
  },
  {
    slug: 'digital-skills-basics',
    path: '/learn/digital-skills-basics',
    titleBn: 'ডিজিটাল দক্ষতার মৌলিক ধারণা',
    titleEn: 'Digital Skills Basics for Students',
    crumbBn: 'ডিজিটাল দক্ষতা',
    links: [
      { to: '/learn/online-safety-guide', bn: 'অনলাইনে নিরাপদ থাকার নিয়ম', en: 'Online safety guide' },
      { to: '/learn/computer-basics-students', bn: 'কম্পিউটার ও ইন্টারনেটের মৌলিক ধারণা', en: 'Computer and internet basics for students' },
      { to: '/life', bn: 'লাইফ সার্ভিস', en: 'Life services' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/how-to-use-ai-assistant', bn: 'AI লাইফ অ্যাসিস্ট্যান্ট ব্যবহার করা', en: 'How to use the AI Life Assistant' },
      { to: '/learn/what-is-ai', bn: 'AI কী? শিক্ষার্থীরা কীভাবে AI ব্যবহার করবে', en: 'What Is AI? How Students Should Use It' },
    ],
  },
  {
    slug: 'exam-anxiety-management',
    path: '/learn/exam-anxiety-management',
    titleBn: 'পরীক্ষার উদ্বেগ সামলানো',
    titleEn: 'Exam Anxiety Management',
    crumbBn: 'পরীক্ষার উদ্বেগ',
    links: [
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/learn/healthy-habits-students', bn: 'শিক্ষার্থীদের সুস্থ অভ্যাস', en: 'Healthy habits for students' },
      { to: '/learn/study-routine-job-seekers', bn: 'চাকরিপ্রার্থীদের পড়ার রুটিন', en: 'Study routine for job seekers' },
      { to: '/jobs', bn: 'চাকরির প্রস্তুতি', en: 'Job preparation' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/staying-focused-studying', bn: 'পড়ায় মনোযোগ ধরে রাখা', en: 'Staying Focused While Studying' },
    ],
  },
  {
    slug: 'presentation-skills',
    path: '/learn/presentation-skills',
    titleBn: 'উপস্থাপনা দক্ষতা',
    titleEn: 'Presentation Skills for Students',
    crumbBn: 'উপস্থাপনা দক্ষতা',
    links: [
      { to: '/learn/english-writing-basics', bn: 'ইংরেজি লেখার মৌলিক নিয়ম', en: 'English writing basics' },
      { to: '/learn/group-study-guide', bn: 'দলগত পড়াশোনা', en: 'Group study guide' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/about', bn: 'Eduvelto সম্পর্কে', en: 'About Eduvelto' },
      { to: '/learn/asking-questions-class', bn: 'ক্লাসে প্রশ্ন করা', en: 'Asking Questions in Class' },
    ],
  },
  {
    slug: 'group-study-guide',
    path: '/learn/group-study-guide',
    titleBn: 'দলগত পড়াশোনা',
    titleEn: 'Group Study Guide',
    crumbBn: 'দলগত পড়াশোনা',
    links: [
      { to: '/learn/memory-techniques-students', bn: 'মনে রাখার কৌশল', en: 'Memory techniques for students' },
      { to: '/learn/note-taking-guide', bn: 'কার্যকর নোট নেওয়ার কৌশল', en: 'Effective note-taking techniques' },
      { to: '/learn/self-motivation-students', bn: 'নিজেকে অনুপ্রাণিত রাখা', en: 'Self-motivation for students' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/asking-questions-class', bn: 'ক্লাসে প্রশ্ন করা', en: 'Asking questions in class' },
    ],
  },
  {
    slug: 'english-vocabulary-building',
    path: '/learn/english-vocabulary-building',
    titleBn: 'ইংরেজি শব্দভান্ডার গড়া',
    titleEn: 'English Vocabulary Building',
    crumbBn: 'ইংরেজি শব্দভান্ডার',
    links: [
      { to: '/learn/english-grammar-basics', bn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', en: 'English grammar basics' },
      { to: '/learn/english-writing-basics', bn: 'ইংরেজি লেখার মৌলিক নিয়ম', en: 'English writing basics' },
      { to: '/learn/effective-reading-habits', bn: 'কার্যকর পড়ার অভ্যাস', en: 'Effective reading habits' },
      { to: '/learn/bcs-english-tense', bn: 'Tense পাঠ', en: 'Tense lesson' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/spoken-english-practice', bn: 'ইংরেজিতে কথা বলার অনুশীলন', en: 'Spoken English practice' },
    ],
  },
  {
    slug: 'effective-reading-habits',
    path: '/learn/effective-reading-habits',
    titleBn: 'কার্যকর পড়ার অভ্যাস',
    titleEn: 'Effective Reading Habits',
    crumbBn: 'পড়ার অভ্যাস',
    links: [
      { to: '/learn/memory-techniques-students', bn: 'মনে রাখার কৌশল', en: 'Memory techniques for students' },
      { to: '/learn/revision-strategy', bn: 'পরীক্ষার আগে পুনরালোচনার কৌশল', en: 'Revision strategy before exams' },
      { to: '/learn/note-taking-guide', bn: 'কার্যকর নোট নেওয়ার কৌশল', en: 'Effective note-taking techniques' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/how-to-use-free-library', bn: 'ফ্রি লাইব্রেরি ব্যবহার করা', en: 'How to use the free library' },
      { to: '/learn/reading-comprehension-strategies', bn: 'পড়া বুঝে পড়ার কৌশল', en: 'Reading comprehension strategies' },
    ],
  },
  {
    slug: 'self-motivation-students',
    path: '/learn/self-motivation-students',
    titleBn: 'নিজেকে অনুপ্রাণিত রাখা',
    titleEn: 'Self-Motivation for Students',
    crumbBn: 'নিজেকে অনুপ্রাণিত রাখা',
    links: [
      { to: '/learn/study-routine-job-seekers', bn: 'চাকরিপ্রার্থীদের পড়ার রুটিন', en: 'Study routine for job seekers' },
      { to: '/learn/time-management-students', bn: 'শিক্ষার্থীদের সময় ব্যবস্থাপনা', en: 'Time management for students' },
      { to: '/learn/group-study-guide', bn: 'দলগত পড়াশোনা', en: 'Group study guide' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/goal-setting-students', bn: 'লক্ষ্য নির্ধারণ', en: 'Goal setting for students' },
    ],
  },
  {
    slug: 'how-to-use-free-library',
    path: '/learn/how-to-use-free-library',
    titleBn: 'ফ্রি লাইব্রেরি ব্যবহার করা',
    titleEn: 'How to Use the Free Library',
    crumbBn: 'ফ্রি লাইব্রেরি',
    links: [
      { to: '/library', bn: 'লাইব্রেরি', en: 'Library' },
      { to: '/learn/effective-reading-habits', bn: 'কার্যকর পড়ার অভ্যাস', en: 'Effective reading habits' },
      { to: '/learn/time-management-students', bn: 'শিক্ষার্থীদের সময় ব্যবস্থাপনা', en: 'Time management for students' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/reading-comprehension-strategies', bn: 'পড়া বুঝে পড়ার কৌশল', en: 'Reading Comprehension Strategies' },
    ],
  },
  {
    slug: 'how-to-use-job-practice',
    path: '/learn/how-to-use-job-practice',
    titleBn: 'চাকরির অনুশীলন ব্যবহার করা',
    titleEn: 'How to Use Job Practice',
    crumbBn: 'চাকরির অনুশীলন',
    links: [
      { to: '/jobs', bn: 'চাকরির প্রস্তুতি', en: 'Job preparation' },
      { to: '/jobs/bcs/practice/english', bn: 'বিসিএস ইংরেজি অনুশীলন', en: 'BCS English practice' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/bcs-preparation-guide', bn: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড', en: 'BCS Preliminary Preparation Guide' },
      { to: '/learn/bank-job-preparation', bn: 'ব্যাংক চাকরির প্রস্তুতি গাইড', en: 'Bank Job Preparation Guide' },
      { to: '/learn/primary-teacher-preparation', bn: 'প্রাথমিক সহকারী শিক্ষক নিয়োগ প্রস্তুতি গাইড', en: 'Primary Assistant Teacher Recruitment Preparation Guide' },
      { to: '/learn/ntrca-preparation', bn: 'NTRCA শিক্ষক নিবন্ধন পরীক্ষার প্রস্তুতি গাইড', en: 'NTRCA Teacher Registration Exam Preparation Guide' },
    ],
  },
  {
    slug: 'how-to-use-ai-assistant',
    path: '/learn/how-to-use-ai-assistant',
    titleBn: 'AI লাইফ অ্যাসিস্ট্যান্ট ব্যবহার করা',
    titleEn: 'How to Use the AI Life Assistant',
    crumbBn: 'AI অ্যাসিস্ট্যান্ট',
    links: [
      { to: '/ai-assistant', bn: 'AI লাইফ অ্যাসিস্ট্যান্ট', en: 'AI Life Assistant' },
      { to: '/life/calculators', bn: 'হিসাবের সরঞ্জাম', en: 'Calculators' },
      { to: '/life/budget', bn: 'বাজেট পরিকল্পনা', en: 'Budget planner' },
      { to: '/learn/english-vocabulary-building', bn: 'ইংরেজি শব্দভান্ডার গড়া', en: 'English vocabulary building' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/what-is-ai', bn: 'AI কী? শিক্ষার্থীরা কীভাবে AI ব্যবহার করবে', en: 'What Is AI? How Students Should Use It' },
      { to: '/learn/cv-writing-guide', bn: 'CV লেখার গাইড', en: 'CV Writing Guide' },
    ],
  },
  {
    slug: 'how-to-use-opportunity-hub',
    path: '/learn/how-to-use-opportunity-hub',
    titleBn: 'অপরচুনিটি হাব ব্যবহার করা',
    titleEn: 'How to Use the Opportunity Hub',
    crumbBn: 'অপরচুনিটি হাব',
    links: [
      { to: '/opportunities', bn: 'সুযোগের তালিকা', en: 'Opportunity list' },
      { to: '/opportunities/interview-prep', bn: 'সাক্ষাৎকারের প্রস্তুতি', en: 'Interview preparation' },
      { to: '/opportunities/career-guidance', bn: 'পেশা নির্দেশনা', en: 'Career guidance' },
      { to: '/learn/cv-writing-guide', bn: 'CV লেখার গাইড', en: 'CV writing guide' },
      { to: '/learn/scholarship-guide', bn: 'বৃত্তি (স্কলারশিপ) গাইড', en: 'Scholarship Guide' },
    ],
  },
  {
    slug: 'how-to-use-life-services',
    path: '/learn/how-to-use-life-services',
    titleBn: 'লাইফ সার্ভিস ব্যবহার করা',
    titleEn: 'How to Use Everyday Life Services',
    crumbBn: 'লাইফ সার্ভিস',
    links: [
      { to: '/life', bn: 'লাইফ সার্ভিস', en: 'Life services' },
      { to: '/life/budget', bn: 'বাজেট পরিকল্পনা', en: 'Budget planner' },
      { to: '/life/calculators', bn: 'হিসাবের সরঞ্জাম', en: 'Calculators' },
      { to: '/life/converters', bn: 'রূপান্তর', en: 'Converters' },
      { to: '/life/planner', bn: 'দিনের পরিকল্পনা', en: 'Day planner' },
      { to: '/life/health', bn: 'স্বাস্থ্য তথ্য', en: 'Health information' },
      { to: '/learn/budget-planner-guide', bn: 'শিক্ষার্থী হিসেবে মাসিক বাজেট পরিকল্পনা', en: 'Monthly Budget Planning for Students' },
      { to: '/learn/healthy-habits-students', bn: 'শিক্ষার্থীদের সুস্থ অভ্যাস', en: 'Healthy Habits for Students' },
    ],
  },
  {
    slug: 'spoken-english-practice',
    path: '/learn/spoken-english-practice',
    titleBn: 'ইংরেজিতে কথা বলার অনুশীলন',
    titleEn: 'Spoken English Practice',
    crumbBn: 'ইংরেজিতে কথা বলা',
    links: [
      { to: '/ai-assistant', bn: 'AI লাইফ অ্যাসিস্ট্যান্ট', en: 'AI Life Assistant' },
      { to: '/learn/english-vocabulary-building', bn: 'ইংরেজি শব্দভান্ডার গড়া', en: 'English vocabulary building' },
      { to: '/learn/english-grammar-basics', bn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', en: 'English grammar basics' },
      { to: '/learn/presentation-skills', bn: 'উপস্থাপনা দক্ষতা', en: 'Presentation skills for students' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/how-to-use-ai-assistant', bn: 'AI লাইফ অ্যাসিস্ট্যান্ট ব্যবহার করা', en: 'How to Use the AI Life Assistant' },
    ],
  },
  {
    slug: 'goal-setting-students',
    path: '/learn/goal-setting-students',
    titleBn: 'শিক্ষার্থীদের লক্ষ্য নির্ধারণ',
    titleEn: 'Goal Setting for Students',
    crumbBn: 'লক্ষ্য নির্ধারণ',
    links: [
      { to: '/learn/self-motivation-students', bn: 'নিজেকে অনুপ্রাণিত রাখা', en: 'Self-Motivation for Students' },
      { to: '/learn/time-management-students', bn: 'শিক্ষার্থীদের সময় ব্যবস্থাপনা', en: 'Time Management for Students' },
      { to: '/learn/study-routine-job-seekers', bn: 'চাকরিপ্রার্থীদের পড়ার রুটিন', en: 'Study Routine for Job Seekers' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
    ],
  },
  {
    slug: 'staying-focused-studying',
    path: '/learn/staying-focused-studying',
    titleBn: 'পড়ায় মনোযোগ ধরে রাখা',
    titleEn: 'Staying Focused While Studying',
    crumbBn: 'মনোযোগ ধরে রাখা',
    links: [
      { to: '/learn/time-management-students', bn: 'শিক্ষার্থীদের সময় ব্যবস্থাপনা', en: 'Time Management for Students' },
      { to: '/learn/memory-techniques-students', bn: 'মনে রাখার কৌশল', en: 'Memory Techniques for Students' },
      { to: '/learn/learning-with-phone', bn: 'ফোন দিয়ে পড়াশোনা', en: 'Learning with Your Phone' },
      { to: '/life/planner', bn: 'দিনের পরিকল্পনা', en: 'Day planner' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/goal-setting-students', bn: 'শিক্ষার্থীদের লক্ষ্য নির্ধারণ', en: 'Goal Setting for Students' },
    ],
  },
  {
    slug: 'sleep-and-study',
    path: '/learn/sleep-and-study',
    titleBn: 'ঘুম ও পড়াশোনা',
    titleEn: 'Sleep and Study',
    crumbBn: 'ঘুম ও পড়াশোনা',
    links: [
      { to: '/learn/healthy-habits-students', bn: 'শিক্ষার্থীদের সুস্থ অভ্যাস', en: 'Healthy Habits for Students' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam Day Strategy' },
      { to: '/learn/exam-anxiety-management', bn: 'পরীক্ষার উদ্বেগ সামলানো', en: 'Exam Anxiety Management' },
      { to: '/learn/study-routine-job-seekers', bn: 'চাকরিপ্রার্থীদের পড়ার রুটিন', en: 'Study Routine for Job Seekers' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
    ],
  },
  {
    slug: 'reading-comprehension-strategies',
    path: '/learn/reading-comprehension-strategies',
    titleBn: 'পড়া বুঝে পড়ার কৌশল',
    titleEn: 'Reading Comprehension Strategies',
    crumbBn: 'পড়া বুঝে পড়া',
    links: [
      { to: '/learn/effective-reading-habits', bn: 'কার্যকর পড়ার অভ্যাস', en: 'Effective Reading Habits' },
      { to: '/learn/note-taking-guide', bn: 'কার্যকর নোট নেওয়ার কৌশল', en: 'Effective Note-Taking Techniques' },
      { to: '/learn/memory-techniques-students', bn: 'মনে রাখার কৌশল', en: 'Memory Techniques for Students' },
      { to: '/learn/how-to-use-free-library', bn: 'ফ্রি লাইব্রেরি ব্যবহার করা', en: 'How to Use the Free Library' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
    ],
  },
  {
    slug: 'learning-with-phone',
    path: '/learn/learning-with-phone',
    titleBn: 'ফোন দিয়ে পড়াশোনা',
    titleEn: 'Learning with Your Phone',
    crumbBn: 'ফোন দিয়ে পড়া',
    links: [
      { to: '/learn/computer-basics-students', bn: 'কম্পিউটার ও ইন্টারনেটের মৌলিক ধারণা', en: 'Computer and Internet Basics for Students' },
      { to: '/learn/online-safety-guide', bn: 'অনলাইনে নিরাপদ থাকার নিয়ম', en: 'Online Safety Guide for Students' },
      { to: '/learn/time-management-students', bn: 'শিক্ষার্থীদের সময় ব্যবস্থাপনা', en: 'Time Management for Students' },
      { to: '/learn/how-to-use-free-library', bn: 'ফ্রি লাইব্রেরি ব্যবহার করা', en: 'How to Use the Free Library' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/learn/digital-skills-basics', bn: 'ডিজিটাল দক্ষতার মৌলিক ধারণা', en: 'Digital Skills Basics for Students' },
    ],
  },
  {
    slug: 'asking-questions-class',
    path: '/learn/asking-questions-class',
    titleBn: 'ক্লাসে প্রশ্ন করা',
    titleEn: 'Asking Questions in Class',
    crumbBn: 'ক্লাসে প্রশ্ন করা',
    links: [
      { to: '/learn/presentation-skills', bn: 'উপস্থাপনা দক্ষতা', en: 'Presentation Skills for Students' },
      { to: '/learn/group-study-guide', bn: 'দলগত পড়াশোনা', en: 'Group Study Guide' },
      { to: '/learn/self-motivation-students', bn: 'নিজেকে অনুপ্রাণিত রাখা', en: 'Self-Motivation for Students' },
      { to: '/learn/spoken-english-practice', bn: 'ইংরেজিতে কথা বলার অনুশীলন', en: 'Spoken English Practice' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
    ],
  },
  {
    slug: 'bcs-bangla-preparation',
    path: '/guides/bcs-bangla-preparation',
    titleBn: 'বিসিএস বাংলা প্রস্তুতি — সাহিত্য ও ব্যাকরণ',
    titleEn: 'BCS Bangla Preparation — Literature & Grammar',
    crumbBn: 'বিসিএস বাংলা',
    category: 'bcs',
    descriptionBn:
      'বিসিএস প্রিলিমিনারিতে বাংলা ৩০ নম্বর — সাহিত্য ও ব্যাকরণের প্রস্তুতির গাইড।',
    descriptionEn:
      'Bangla carries 30 marks in the BCS Preliminary — a guide to preparing literature and grammar.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-25',
    needsReview: [],
    links: [
      { to: '/learn/bcs-preparation-guide', bn: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড', en: 'BCS Preliminary Preparation Guide' },
      { to: '/guides/bcs-english-preparation', bn: 'বিসিএস ইংরেজি প্রস্তুতি', en: 'BCS English Preparation' },
      { to: '/guides/bcs-math-mental-ability', bn: 'বিসিএস গণিত ও মানসিক দক্ষতা', en: 'BCS Maths & Mental Ability' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/revision-strategy', bn: 'পরীক্ষার আগে পুনরালোচনার কৌশল', en: 'Revision strategy before exams' },
      { to: '/learn/note-taking-guide', bn: 'কার্যকর নোট নেওয়ার কৌশল', en: 'Effective note-taking techniques' },
      { to: '/books', bn: 'ডিজিটাল লাইব্রেরি', en: 'Digital library' },
      { to: '/jobs/bcs', bn: 'বিসিএস প্রস্তুতি হাব', en: 'BCS preparation hub' },
    ],
  },
  {
    slug: 'bcs-english-preparation',
    path: '/guides/bcs-english-preparation',
    titleBn: 'বিসিএস ইংরেজি প্রস্তুতি — ব্যাকরণ ও শব্দভান্ডার',
    titleEn: 'BCS English Preparation — Grammar & Vocabulary',
    crumbBn: 'বিসিএস ইংরেজি',
    category: 'bcs',
    descriptionBn:
      'বিসিএস প্রিলিমিনারিতে ইংরেজি ৩০ নম্বর — ব্যাকরণ, শব্দভান্ডার ও পড়ে বোঝার প্রস্তুতির গাইড।',
    descriptionEn:
      'English carries 30 marks in the BCS Preliminary — a guide to grammar, vocabulary and reading.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-25',
    needsReview: [],
    links: [
      { to: '/learn/bcs-preparation-guide', bn: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড', en: 'BCS Preliminary Preparation Guide' },
      { to: '/guides/bcs-bangla-preparation', bn: 'বিসিএস বাংলা প্রস্তুতি', en: 'BCS Bangla Preparation' },
      { to: '/guides/bcs-math-mental-ability', bn: 'বিসিএস গণিত ও মানসিক দক্ষতা', en: 'BCS Maths & Mental Ability' },
      { to: '/jobs/bcs/practice/english', bn: 'বিসিএস ইংরেজি অনুশীলন', en: 'BCS English practice' },
      { to: '/learn/bcs-english-tense', bn: 'Tense — পাঠ', en: 'Tense — Lesson' },
      { to: '/learn/english-grammar-basics', bn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', en: 'English Grammar Basics' },
      { to: '/learn/english-vocabulary-building', bn: 'ইংরেজি শব্দভান্ডার গড়া', en: 'English Vocabulary Building' },
      { to: '/jobs/bcs', bn: 'বিসিএস প্রস্তুতি হাব', en: 'BCS preparation hub' },
    ],
  },
  {
    slug: 'bcs-math-mental-ability',
    path: '/guides/bcs-math-mental-ability',
    titleBn: 'বিসিএস গণিত ও মানসিক দক্ষতা প্রস্তুতি',
    titleEn: 'BCS Maths & Mental Ability Preparation',
    crumbBn: 'বিসিএস গণিত',
    category: 'bcs',
    descriptionBn:
      'বিসিএস প্রিলিমিনারিতে গাণিতিক যুক্তি ২০ ও মানসিক দক্ষতা ১৫ নম্বর — দুই অংশের প্রস্তুতির গাইড।',
    descriptionEn:
      'Mathematical Reasoning 20 and Mental Ability 15 in the BCS Preliminary — a guide to both.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-25',
    needsReview: [],
    links: [
      { to: '/learn/bcs-preparation-guide', bn: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড', en: 'BCS Preliminary Preparation Guide' },
      { to: '/guides/bcs-bangla-preparation', bn: 'বিসিএস বাংলা প্রস্তুতি', en: 'BCS Bangla Preparation' },
      { to: '/guides/bcs-science-ict-preparation', bn: 'বিসিএস বিজ্ঞান ও আইসিটি প্রস্তুতি', en: 'BCS Science & ICT Preparation' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/learn/time-management-students', bn: 'শিক্ষার্থীদের সময় ব্যবস্থাপনা', en: 'Time Management for Students' },
      { to: '/books', bn: 'ডিজিটাল লাইব্রেরি', en: 'Digital library' },
      { to: '/jobs/bcs', bn: 'বিসিএস প্রস্তুতি হাব', en: 'BCS preparation hub' },
    ],
  },
  {
    slug: 'bcs-science-ict-preparation',
    path: '/guides/bcs-science-ict-preparation',
    titleBn: 'বিসিএস বিজ্ঞান ও আইসিটি প্রস্তুতি',
    titleEn: 'BCS Science & ICT Preparation',
    crumbBn: 'বিসিএস বিজ্ঞান',
    category: 'bcs',
    descriptionBn:
      'বিসিএস প্রিলিমিনারিতে সাধারণ বিজ্ঞান ১৫ ও কম্পিউটার ও আইসিটি ১৫ নম্বর — দুই অংশের প্রস্তুতির গাইড।',
    descriptionEn:
      'General Science 15 and Computer & ICT 15 in the BCS Preliminary — a guide to both.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-25',
    needsReview: [],
    links: [
      { to: '/learn/bcs-preparation-guide', bn: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড', en: 'BCS Preliminary Preparation Guide' },
      { to: '/guides/bcs-bangla-preparation', bn: 'বিসিএস বাংলা প্রস্তুতি', en: 'BCS Bangla Preparation' },
      { to: '/guides/bcs-math-mental-ability', bn: 'বিসিএস গণিত ও মানসিক দক্ষতা', en: 'BCS Maths & Mental Ability' },
      { to: '/learn/computer-basics-students', bn: 'কম্পিউটার ও ইন্টারনেটের মৌলিক ধারণা', en: 'Computer and Internet Basics for Students' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/revision-strategy', bn: 'পরীক্ষার আগে পুনরালোচনার কৌশল', en: 'Revision strategy before exams' },
      { to: '/books', bn: 'ডিজিটাল লাইব্রেরি', en: 'Digital library' },
      { to: '/jobs/bcs', bn: 'বিসিএস প্রস্তুতি হাব', en: 'BCS preparation hub' },
    ],
  },
  {
    slug: 'primary-bangla-english-preparation',
    path: '/guides/primary-bangla-english-preparation',
    titleBn: 'প্রাথমিক শিক্ষক বাংলা ও ইংরেজি প্রস্তুতি',
    titleEn: 'Primary Teacher Bangla & English Preparation',
    crumbBn: 'প্রাথমিক বাংলা-ইংরেজি',
    category: 'primary',
    descriptionBn:
      'প্রাথমিক সহকারী শিক্ষক নিয়োগে বাংলা ২৫ ও ইংরেজি ২৫ নম্বর — দুই অংশের প্রস্তুতির গাইড।',
    descriptionEn:
      'Bangla 25 and English 25 in the Primary Assistant Teacher exam — a guide to both.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-25',
    needsReview: [],
    links: [
      { to: '/learn/primary-teacher-preparation', bn: 'প্রাথমিক সহকারী শিক্ষক নিয়োগ প্রস্তুতি গাইড', en: 'Primary Assistant Teacher Recruitment Preparation Guide' },
      { to: '/guides/primary-math-gk-preparation', bn: 'প্রাথমিক শিক্ষক গণিত ও সাধারণ জ্ঞান প্রস্তুতি', en: 'Primary Teacher Maths & GK Preparation' },
      { to: '/guides/primary-viva-preparation', bn: 'প্রাথমিক শিক্ষক ভাইভা প্রস্তুতি', en: 'Primary Teacher Viva Preparation' },
      { to: '/learn/english-grammar-basics', bn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', en: 'English Grammar Basics' },
      { to: '/learn/bangla-spelling-common-mistakes', bn: 'বাংলা বানানের সাধারণ ভুল', en: 'Common Bangla Spelling Mistakes' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/jobs/primary-teacher', bn: 'প্রাথমিক শিক্ষক প্রস্তুতি হাব', en: 'Primary teacher preparation hub' },
    ],
  },
  {
    slug: 'primary-math-gk-preparation',
    path: '/guides/primary-math-gk-preparation',
    titleBn: 'প্রাথমিক শিক্ষক গণিত ও সাধারণ জ্ঞান প্রস্তুতি',
    titleEn: 'Primary Teacher Maths & GK Preparation',
    crumbBn: 'প্রাথমিক গণিত-জিকে',
    category: 'primary',
    descriptionBn:
      'প্রাথমিক সহকারী শিক্ষক নিয়োগে গণিত ২০ ও সাধারণ জ্ঞান ২০ নম্বর — দুই অংশের প্রস্তুতির গাইড।',
    descriptionEn:
      'Mathematics 20 and General Knowledge 20 in the Primary Assistant Teacher exam — a guide to both.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-25',
    needsReview: [],
    links: [
      { to: '/learn/primary-teacher-preparation', bn: 'প্রাথমিক সহকারী শিক্ষক নিয়োগ প্রস্তুতি গাইড', en: 'Primary Assistant Teacher Recruitment Preparation Guide' },
      { to: '/guides/primary-bangla-english-preparation', bn: 'প্রাথমিক শিক্ষক বাংলা ও ইংরেজি প্রস্তুতি', en: 'Primary Teacher Bangla & English Preparation' },
      { to: '/guides/primary-viva-preparation', bn: 'প্রাথমিক শিক্ষক ভাইভা প্রস্তুতি', en: 'Primary Teacher Viva Preparation' },
      { to: '/learn/computer-basics-students', bn: 'কম্পিউটার ও ইন্টারনেটের মৌলিক ধারণা', en: 'Computer and Internet Basics for Students' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/memory-techniques-students', bn: 'মনে রাখার কৌশল', en: 'Memory Techniques for Students' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/jobs/primary-teacher', bn: 'প্রাথমিক শিক্ষক প্রস্তুতি হাব', en: 'Primary teacher preparation hub' },
    ],
  },
  {
    slug: 'primary-viva-preparation',
    path: '/guides/primary-viva-preparation',
    titleBn: 'প্রাথমিক শিক্ষক ভাইভা প্রস্তুতি',
    titleEn: 'Primary Teacher Viva Preparation',
    crumbBn: 'প্রাথমিক ভাইভা',
    category: 'primary',
    descriptionBn:
      'প্রাথমিক সহকারী শিক্ষক নিয়োগের মৌখিক পরীক্ষা ১০ নম্বরের — ভাইভার প্রস্তুতির গাইড।',
    descriptionEn:
      'The Primary Assistant Teacher viva is 10 marks — a guide to preparing for it.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-25',
    needsReview: [],
    links: [
      { to: '/learn/primary-teacher-preparation', bn: 'প্রাথমিক সহকারী শিক্ষক নিয়োগ প্রস্তুতি গাইড', en: 'Primary Assistant Teacher Recruitment Preparation Guide' },
      { to: '/guides/primary-bangla-english-preparation', bn: 'প্রাথমিক শিক্ষক বাংলা ও ইংরেজি প্রস্তুতি', en: 'Primary Teacher Bangla & English Preparation' },
      { to: '/guides/primary-math-gk-preparation', bn: 'প্রাথমিক শিক্ষক গণিত ও সাধারণ জ্ঞান প্রস্তুতি', en: 'Primary Teacher Maths & GK Preparation' },
      { to: '/jobs/viva', bn: 'ভাইভা প্রস্তুতি (সাধারণ)', en: 'Viva preparation (general)' },
      { to: '/opportunities/interview-prep', bn: 'ইন্টারভিউ প্রস্তুতি', en: 'Interview preparation' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/learn/exam-anxiety-management', bn: 'পরীক্ষার উদ্বেগ সামলানো', en: 'Exam Anxiety Management' },
      { to: '/jobs/primary-teacher', bn: 'প্রাথমিক শিক্ষক প্রস্তুতি হাব', en: 'Primary teacher preparation hub' },
    ],
  },
  {
    slug: 'bank-math-preparation',
    path: '/guides/bank-math-preparation',
    titleBn: 'ব্যাংক চাকরির গণিত প্রস্তুতি',
    titleEn: 'Bank Job Maths Preparation',
    crumbBn: 'ব্যাংক গণিত',
    category: 'bank',
    descriptionBn:
      'ব্যাংক নিয়োগ পরীক্ষায় গণিত ২০ নম্বর — ৬০ মিনিটের পরীক্ষায় গণিতে ভালো করার গাইড।',
    descriptionEn:
      'Mathematics carries 20 marks in bank recruitment exams — a guide to doing well in 60 minutes.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-25',
    needsReview: [],
    links: [
      { to: '/learn/bank-job-preparation', bn: 'ব্যাংক চাকরির প্রস্তুতি গাইড', en: 'Bank Job Preparation Guide' },
      { to: '/guides/bank-english-gk-preparation', bn: 'ব্যাংক ইংরেজি ও সাধারণ জ্ঞান প্রস্তুতি', en: 'Bank English & GK Preparation' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/learn/time-management-students', bn: 'শিক্ষার্থীদের সময় ব্যবস্থাপনা', en: 'Time Management for Students' },
      { to: '/books', bn: 'ডিজিটাল লাইব্রেরি', en: 'Digital library' },
      { to: '/jobs/bank', bn: 'ব্যাংক প্রস্তুতি হাব', en: 'Bank preparation hub' },
    ],
  },
  {
    slug: 'bank-english-gk-preparation',
    path: '/guides/bank-english-gk-preparation',
    titleBn: 'ব্যাংক ইংরেজি ও সাধারণ জ্ঞান প্রস্তুতি',
    titleEn: 'Bank English & GK Preparation',
    crumbBn: 'ব্যাংক ইংরেজি-জিকে',
    category: 'bank',
    descriptionBn:
      'ব্যাংক নিয়োগ পরীক্ষায় ইংরেজি ২৫, সাধারণ জ্ঞান ২০ ও কম্পিউটার ১০ নম্বর — তিন অংশের প্রস্তুতির গাইড।',
    descriptionEn:
      'English 25, General Knowledge 20 and Computer 10 in bank recruitment exams — a guide to all three.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-25',
    needsReview: [],
    links: [
      { to: '/learn/bank-job-preparation', bn: 'ব্যাংক চাকরির প্রস্তুতি গাইড', en: 'Bank Job Preparation Guide' },
      { to: '/guides/bank-math-preparation', bn: 'ব্যাংক চাকরির গণিত প্রস্তুতি', en: 'Bank Job Maths Preparation' },
      { to: '/learn/english-grammar-basics', bn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', en: 'English Grammar Basics' },
      { to: '/learn/english-vocabulary-building', bn: 'ইংরেজি শব্দভান্ডার গড়া', en: 'English Vocabulary Building' },
      { to: '/learn/computer-basics-students', bn: 'কম্পিউটার ও ইন্টারনেটের মৌলিক ধারণা', en: 'Computer and Internet Basics for Students' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/jobs/bank', bn: 'ব্যাংক প্রস্তুতি হাব', en: 'Bank preparation hub' },
    ],
  },
  {
    slug: 'ntrca-written-exam-preparation',
    path: '/guides/ntrca-written-exam-preparation',
    titleBn: 'NTRCA লিখিত পরীক্ষার প্রস্তুতি',
    titleEn: 'NTRCA Written Exam Preparation',
    crumbBn: 'NTRCA লিখিত',
    category: 'ntrca',
    descriptionBn:
      'NTRCA শিক্ষক নিবন্ধনের লিখিত পরীক্ষা ১০০ নম্বর, ৩ ঘণ্টা — নিজের বিষয়ে লিখিত প্রস্তুতির গাইড।',
    descriptionEn:
      'The NTRCA written exam is 100 marks in 3 hours — a guide to preparing it in your own subject.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-25',
    needsReview: [],
    links: [
      { to: '/learn/ntrca-preparation', bn: 'NTRCA শিক্ষক নিবন্ধন পরীক্ষার প্রস্তুতি গাইড', en: 'NTRCA Teacher Registration Exam Preparation Guide' },
      { to: '/guides/ntrca-viva-subject-preparation', bn: 'NTRCA ভাইভা ও বিষয়ভিত্তিক প্রস্তুতি', en: 'NTRCA Viva & Subject Preparation' },
      { to: '/learn/english-writing-basics', bn: 'ইংরেজি লেখার মৌলিক নিয়ম', en: 'English Writing Basics' },
      { to: '/learn/note-taking-guide', bn: 'কার্যকর নোট নেওয়ার কৌশল', en: 'Effective Note-Taking Techniques' },
      { to: '/learn/revision-strategy', bn: 'পরীক্ষার আগে পুনরালোচনার কৌশল', en: 'Revision strategy before exams' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/books', bn: 'ডিজিটাল লাইব্রেরি', en: 'Digital library' },
      { to: '/jobs/ntrca', bn: 'NTRCA প্রস্তুতি হাব', en: 'NTRCA preparation hub' },
    ],
  },
  {
    slug: 'ntrca-viva-subject-preparation',
    path: '/guides/ntrca-viva-subject-preparation',
    titleBn: 'NTRCA ভাইভা ও বিষয়ভিত্তিক প্রস্তুতি',
    titleEn: 'NTRCA Viva & Subject Preparation',
    crumbBn: 'NTRCA ভাইভা',
    category: 'ntrca',
    descriptionBn:
      'NTRCA-র মৌখিক পরীক্ষা ২০ নম্বরের — ভাইভা ও নিজের বিষয়ের প্রস্তুতির গাইড।',
    descriptionEn:
      'The NTRCA viva is 20 marks — a guide to the viva and your own subject.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-25',
    needsReview: [],
    links: [
      { to: '/learn/ntrca-preparation', bn: 'NTRCA শিক্ষক নিবন্ধন পরীক্ষার প্রস্তুতি গাইড', en: 'NTRCA Teacher Registration Exam Preparation Guide' },
      { to: '/guides/ntrca-written-exam-preparation', bn: 'NTRCA লিখিত পরীক্ষার প্রস্তুতি', en: 'NTRCA Written Exam Preparation' },
      { to: '/jobs/viva', bn: 'ভাইভা প্রস্তুতি (সাধারণ)', en: 'Viva preparation (general)' },
      { to: '/opportunities/interview-prep', bn: 'ইন্টারভিউ প্রস্তুতি', en: 'Interview preparation' },
      { to: '/learn/exam-anxiety-management', bn: 'পরীক্ষার উদ্বেগ সামলানো', en: 'Exam Anxiety Management' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/books', bn: 'ডিজিটাল লাইব্রেরি', en: 'Digital library' },
      { to: '/jobs/ntrca', bn: 'NTRCA প্রস্তুতি হাব', en: 'NTRCA preparation hub' },
    ],
  },
  {
    slug: 'gst-admission-preparation',
    path: '/guides/gst-admission-preparation',
    titleBn: 'GST গুচ্ছ ভর্তি প্রস্তুতি গাইড',
    titleEn: 'GST Cluster Admission Preparation Guide',
    crumbBn: 'GST ভর্তি',
    category: 'admission',
    descriptionBn:
      'GST গুচ্ছভুক্ত বিশ্ববিদ্যালয়ে ভর্তির প্রস্তুতি — পাঠ্যবই-ভিত্তিক পড়া ও সময়-পরিকল্পনার গাইড।',
    descriptionEn:
      'Preparing for admission to GST cluster universities — a guide to textbook study and time planning.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-22',
    needsReview: [],
    links: [
      { to: '/learn/nu-admission-guide', bn: 'জাতীয় বিশ্ববিদ্যালয় ভর্তি গাইড', en: 'National University Admission Guide' },
      { to: '/guides/du-admission-preparation', bn: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি', en: 'Dhaka University Admission Preparation' },
      { to: '/guides/nctb-books-study-method', bn: 'NCTB বই দিয়ে পড়ার পদ্ধতি', en: 'How to Study with NCTB Books' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/revision-strategy', bn: 'পরীক্ষার আগে পুনরালোচনার কৌশল', en: 'Revision strategy before exams' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/admissions', bn: 'ভর্তি প্রস্তুতি', en: 'Admission Preparation' },
      { to: '/opportunities', bn: 'সুযোগের তালিকা (ভর্তি বিজ্ঞপ্তি)', en: 'Opportunity list (admission circulars)' },
    ],
  },
  {
    slug: 'du-admission-preparation',
    path: '/guides/du-admission-preparation',
    titleBn: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি',
    titleEn: 'Dhaka University Admission Preparation',
    crumbBn: 'ঢাবি ভর্তি',
    category: 'admission',
    descriptionBn:
      'ঢাকা বিশ্ববিদ্যালয়ে ভর্তির প্রস্তুতি — পাঠ্যবই-ভিত্তিক পড়া ও সময়-পরিকল্পনার গাইড।',
    descriptionEn:
      'Preparing for admission to the University of Dhaka — a guide to textbook study and time planning.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-22',
    needsReview: [],
    links: [
      { to: '/learn/nu-admission-guide', bn: 'জাতীয় বিশ্ববিদ্যালয় ভর্তি গাইড', en: 'National University Admission Guide' },
      { to: '/guides/gst-admission-preparation', bn: 'GST গুচ্ছ ভর্তি প্রস্তুতি গাইড', en: 'GST Cluster Admission Preparation Guide' },
      { to: '/guides/nctb-books-study-method', bn: 'NCTB বই দিয়ে পড়ার পদ্ধতি', en: 'How to Study with NCTB Books' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/learn/english-writing-basics', bn: 'ইংরেজি লেখার মৌলিক নিয়ম', en: 'English Writing Basics' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/admissions', bn: 'ভর্তি প্রস্তুতি', en: 'Admission Preparation' },
      { to: '/opportunities', bn: 'সুযোগের তালিকা (ভর্তি বিজ্ঞপ্তি)', en: 'Opportunity list (admission circulars)' },
    ],
  },
  {
    slug: 'nctb-books-study-method',
    path: '/guides/nctb-books-study-method',
    titleBn: 'NCTB বই দিয়ে পড়ার পদ্ধতি',
    titleEn: 'How to Study with NCTB Books',
    crumbBn: 'NCTB বই',
    category: 'nctb',
    descriptionBn:
      'NCTB-র পাঠ্যবই দিয়ে কীভাবে পড়বেন — অধ্যায় পড়া, নোট বানানো ও পুনরালোচনার গাইড।',
    descriptionEn:
      'How to study with NCTB textbooks — a guide to reading chapters, making notes and revising.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-25',
    needsReview: [],
    links: [
      { to: '/learn/how-to-use-free-library', bn: 'ফ্রি লাইব্রেরি ব্যবহার করা', en: 'How to Use the Free Library' },
      { to: '/guides/nctb-revision-before-exams', bn: 'NCTB বই দিয়ে পরীক্ষার আগে পুনরালোচনা', en: 'NCTB Revision Before Exams' },
      { to: '/learn/note-taking-guide', bn: 'কার্যকর নোট নেওয়ার কৌশল', en: 'Effective Note-Taking Techniques' },
      { to: '/learn/revision-strategy', bn: 'পরীক্ষার আগে পুনরালোচনার কৌশল', en: 'Revision strategy before exams' },
      { to: '/learn/effective-reading-habits', bn: 'কার্যকর পড়ার অভ্যাস', en: 'Effective Reading Habits' },
      { to: '/learn/group-study-guide', bn: 'দলগত পড়াশোনা', en: 'Group Study Guide' },
      { to: '/books', bn: 'ডিজিটাল লাইব্রেরি', en: 'Digital library' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
    ],
  },
  {
    slug: 'nctb-revision-before-exams',
    path: '/guides/nctb-revision-before-exams',
    titleBn: 'NCTB বই দিয়ে পরীক্ষার আগে পুনরালোচনা',
    titleEn: 'NCTB Revision Before Exams',
    crumbBn: 'NCTB পুনরালোচনা',
    category: 'nctb',
    descriptionBn:
      'পরীক্ষার আগে NCTB-র বই দিয়ে পুনরালোচনা — নোট, প্রশ্ন সমাধান ও সময়-পরিকল্পনার গাইড।',
    descriptionEn:
      'Revising with NCTB books before an exam — a guide to notes, question practice and time planning.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-25',
    needsReview: [],
    links: [
      { to: '/guides/nctb-books-study-method', bn: 'NCTB বই দিয়ে পড়ার পদ্ধতি', en: 'How to Study with NCTB Books' },
      { to: '/learn/revision-strategy', bn: 'পরীক্ষার আগে পুনরালোচনার কৌশল', en: 'Revision strategy before exams' },
      { to: '/learn/exam-day-strategy', bn: 'পরীক্ষার দিনের কৌশল', en: 'Exam day strategy' },
      { to: '/learn/memory-techniques-students', bn: 'মনে রাখার কৌশল', en: 'Memory Techniques for Students' },
      { to: '/learn/note-taking-guide', bn: 'কার্যকর নোট নেওয়ার কৌশল', en: 'Effective Note-Taking Techniques' },
      { to: '/learn/time-management-students', bn: 'শিক্ষার্থীদের সময় ব্যবস্থাপনা', en: 'Time Management for Students' },
      { to: '/learn/exam-anxiety-management', bn: 'পরীক্ষার উদ্বেগ সামলানো', en: 'Exam Anxiety Management' },
      { to: '/books', bn: 'ডিজিটাল লাইব্রেরি', en: 'Digital library' },
    ],
  },
  // Trust/content batch (owner order 28 Nov 2026): 10 new tool-tied
  // Study Guides, 800+ words in Bangla AND English each. Every
  // formula/rule in these articles matches the tool's own logic
  // (src/lib/tools/): GPA grade points, CGPA credit weighting,
  // land units, age rules, EMI formula, WHO BMI bands, QR kinds.
  // The BCS article states ONLY the verified 50th-syllabus pattern
  // (BPSC, 9 Dec 2025, official PDF read 24 Nov 2026) — no viva
  // marks, because the sources disagree (200 vs 100).
  {
    slug: 'ssc-hsc-gpa-calculation-guide',
    path: '/guides/ssc-hsc-gpa-calculation-guide',
    titleBn: 'SSC/HSC GPA হিসাবের নিয়ম — গ্রেড পয়েন্ট ও চতুর্থ বিষয়',
    titleEn: 'SSC/HSC GPA Calculation Rules — Grade Points & the 4th Subject',
    crumbBn: 'GPA হিসাব',
    category: 'admission',
    descriptionBn:
      'SSC ও HSC-তে GPA কীভাবে হিসাব হয় — গ্রেড পয়েন্ট তালিকা, SSC-তে ৯টি ও HSC-তে ৬টি মূল বিষয়, আর চতুর্থ বিষয়ের অতিরিক্ত নম্বরের নিয়ম।',
    descriptionEn:
      'How GPA is calculated in SSC and HSC — the grade-point table, 9 main subjects in SSC and 6 in HSC, and the 4th-subject extra-points rule.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/ssc-hsc-gpa-calculator', bn: 'SSC/HSC GPA ক্যালকুলেটর', en: 'SSC/HSC GPA Calculator' },
      { to: '/tools/nu-cgpa-calculator', bn: 'NU CGPA ক্যালকুলেটর', en: 'NU CGPA Calculator' },
      { to: '/tools/cgpa-to-percentage-converter', bn: 'CGPA থেকে শতাংশ', en: 'CGPA to Percentage Converter' },
      { to: '/tools/grade-analyzer', bn: 'গ্রেড বিশ্লেষক', en: 'Grade Analyzer' },
      { to: '/guides/nu-cgpa-calculation-guide', bn: 'জাতীয় বিশ্ববিদ্যালয় CGPA গাইড', en: 'National University CGPA Guide' },
      { to: '/learn/mcq-answering-techniques', bn: 'MCQ উত্তর দেওয়ার কৌশল', en: 'MCQ answering techniques' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'nu-cgpa-calculation-guide',
    path: '/guides/nu-cgpa-calculation-guide',
    titleBn: 'জাতীয় বিশ্ববিদ্যালয় CGPA হিসাবের গাইড — ক্রেডিট ও গ্রেড',
    titleEn: 'National University CGPA Guide — Credits & Grades',
    crumbBn: 'NU CGPA',
    category: 'admission',
    descriptionBn:
      'জাতীয় বিশ্ববিদ্যালয়ে CGPA কীভাবে হিসাব হয় — ৪.০০ স্কেল, ক্রেডিট-ওজনযুক্ত গড় ও গ্রেড পয়েন্ট তালিকা।',
    descriptionEn:
      'How CGPA is calculated at National University — the 4.00 scale, the credit-weighted average and the grade-point table.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/nu-cgpa-calculator', bn: 'NU CGPA ক্যালকুলেটর', en: 'NU CGPA Calculator' },
      { to: '/tools/ssc-hsc-gpa-calculator', bn: 'SSC/HSC GPA ক্যালকুলেটর', en: 'SSC/HSC GPA Calculator' },
      { to: '/tools/cgpa-to-percentage-converter', bn: 'CGPA থেকে শতাংশ', en: 'CGPA to Percentage Converter' },
      { to: '/tools/international-gpa-calculator', bn: 'আন্তর্জাতিক GPA ক্যালকুলেটর', en: 'International GPA Calculator' },
      { to: '/guides/ssc-hsc-gpa-calculation-guide', bn: 'SSC/HSC GPA হিসাবের নিয়ম', en: 'SSC/HSC GPA Calculation Rules' },
      { to: '/learn/nu-admission-guide', bn: 'জাতীয় বিশ্ববিদ্যালয় ভর্তি গাইড', en: 'National University Admission Guide' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'land-measurement-bangladesh-guide',
    path: '/guides/land-measurement-bangladesh-guide',
    titleBn: 'জমি মাপার হিসাব — শতক, কাঠা, বিঘা, একর',
    titleEn: 'Land Measurement in Bangladesh — Decimal, Katha, Bigha, Acre',
    crumbBn: 'জমি মাপা',
    category: 'tools',
    descriptionBn:
      'বাংলাদেশের জমির একক — শতক, কাঠা, বিঘা, একর, হেক্টর ও বর্গফুটের মধ্যে রূপান্তরের নিয়ম ও হিসাব।',
    descriptionEn:
      'Bangladesh land units — how to convert between decimal, katha, bigha, acre, hectare and square feet.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/land-measurement', bn: 'জমি মাপার ক্যালকুলেটর', en: 'Land Measurement Calculator' },
      { to: '/tools/area-calculator', bn: 'ক্ষেত্রফল ক্যালকুলেটর', en: 'Area Calculator' },
      { to: '/tools/unit-converter', bn: 'একক রূপান্তরকারী', en: 'Unit Converter' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'govt-job-age-calculation-guide',
    path: '/guides/govt-job-age-calculation-guide',
    titleBn: 'সরকারি চাকরিতে বয়স হিসাব — বয়সসীমা ও যোগ্যতা',
    titleEn: 'Government Job Age Calculation — Age Limits & Eligibility',
    crumbBn: 'চাকরির বয়স',
    category: 'tools',
    descriptionBn:
      'সরকারি চাকরির আবেদনে বয়স কীভাবে হিসাব হয় — সাধারণ সীমা ৩২ বছর, BCS-এ ২১–৩২ বছর ও আবেদনের নিয়ম।',
    descriptionEn:
      'How age is counted for government job applications — the general 32-year limit, 21–32 years for BCS, and the rules.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/govt-job-age-calculator', bn: 'সরকারি চাকরির বয়স ক্যালকুলেটর', en: 'Government Job Age Calculator' },
      { to: '/tools/age-calculator', bn: 'বয়স ক্যালকুলেটর', en: 'Age Calculator' },
      { to: '/jobs', bn: 'চাকরির প্রস্তুতি', en: 'Job preparation' },
      { to: '/learn/bcs-preparation-guide', bn: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড', en: 'BCS Preliminary Preparation Guide' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'bcs-exam-pattern-strategy-guide',
    path: '/guides/bcs-exam-pattern-strategy-guide',
    titleBn: 'বিসিএস পরীক্ষার ধরন ও প্রস্তুতির কৌশল — ৫০তম সিলেবাস',
    titleEn: 'BCS Examination Pattern & Strategy (Bangladesh) — 50th Syllabus',
    crumbBn: 'BCS ধরন',
    category: 'bcs',
    descriptionBn:
      '৫০তম BCS সিলেবাসের যাচাইকৃত পরীক্ষার ধরন — প্রিলিমিনারি ২০০ নম্বর, লিখিত ৯০০ নম্বর ও প্রস্তুতির কৌশল।',
    descriptionEn:
      'The Bangladesh Civil Service (BCS) examination pattern — verified 50th syllabus: Preliminary 200 marks, Written 900 marks, and how to prepare.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/bcs-marks-calculator', bn: 'BCS নম্বর ক্যালকুলেটর', en: 'BCS Marks Calculator' },
      { to: '/tools/negative-marking-calculator', bn: 'নেগেটিভ মার্কিং ক্যালকুলেটর', en: 'Negative Marking Calculator' },
      { to: '/jobs/bcs', bn: 'বিসিএস প্রস্তুতি হাব', en: 'BCS preparation hub' },
      { to: '/guides/bcs-bangla-preparation', bn: 'বিসিএস বাংলা প্রস্তুতি', en: 'BCS Bangla Preparation' },
      { to: '/guides/bcs-english-preparation', bn: 'বিসিএস ইংরেজি প্রস্তুতি', en: 'BCS English Preparation' },
      { to: '/guides/bcs-math-mental-ability', bn: 'বিসিএস গণিত ও মানসিক দক্ষতা', en: 'BCS Maths & Mental Ability' },
      { to: '/learn/bcs-preparation-guide', bn: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড', en: 'BCS Preliminary Preparation Guide' },
      { to: '/guides/bcs-written-marks-distribution-guide', bn: 'বিসিএস লিখিত পরীক্ষার নম্বর বণ্টন', en: 'BCS Written Exam Marks Distribution' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'safe-pdf-usage-guide',
    path: '/guides/safe-pdf-usage-guide',
    titleBn: 'নিরাপদে PDF ব্যবহারের নিয়ম — পাসওয়ার্ড, ভাগ করা ও চাপা',
    titleEn: 'Safe PDF Usage Rules — Passwords, Splitting & Compressing',
    crumbBn: 'নিরাপদ PDF',
    category: 'pdf',
    descriptionBn:
      'PDF ফাইল নিরাপদে ব্যবহারের নিয়ম — AES-২৫৬ পাসওয়ার্ড সুরক্ষা, ফাইল ভাগ করা, একত্র করা ও আকার কমানো।',
    descriptionEn:
      'Rules for using PDF files safely — AES-256 password protection, splitting, merging and compressing.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/pdf-password-protector', bn: 'PDF পাসওয়ার্ড সুরক্ষা', en: 'PDF Password Protector' },
      { to: '/tools/pdf-splitter', bn: 'PDF ভাগ করা', en: 'PDF Splitter' },
      { to: '/tools/pdf-merger', bn: 'PDF একত্র করা', en: 'PDF Merger' },
      { to: '/tools/pdf-compressor', bn: 'PDF কম্প্রেসর', en: 'PDF Compressor' },
      { to: '/tools/image-to-pdf', bn: 'ছবি থেকে PDF', en: 'Image to PDF' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'loan-emi-calculation-guide',
    path: '/guides/loan-emi-calculation-guide',
    titleBn: 'লোন EMI হিসাবের গাইড — কিস্তি, সুদ ও মোট খরচ',
    titleEn: 'Loan EMI Calculation Guide — Instalment, Interest & Total Cost',
    crumbBn: 'EMI হিসাব',
    category: 'finance',
    descriptionBn:
      'লোনের মাসিক কিস্তি (EMI) কীভাবে হিসাব হয় — সূত্র, সুদের হার, মেয়াদ ও মোট পরিশোধের হিসাব।',
    descriptionEn:
      'How a loan EMI is calculated — the formula, the interest rate, the term and the total amount paid.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/loan-emi-calculator', bn: 'লোন EMI ক্যালকুলেটর', en: 'Loan EMI Calculator' },
      { to: '/tools/mortgage-calculator', bn: 'মর্টগেজ ক্যালকুলেটর', en: 'Mortgage Calculator' },
      { to: '/tools/bank-emi-dps-fdr-calculator', bn: 'ব্যাংক EMI/DPS/FDR ক্যালকুলেটর', en: 'Bank EMI/DPS/FDR Calculator' },
      { to: '/tools/compound-interest-calculator', bn: 'চক্রবৃদ্ধি সুদ ক্যালকুলেটর', en: 'Compound Interest Calculator' },
      { to: '/tools/simple-interest-calculator', bn: 'সরল সুদ ক্যালকুলেটর', en: 'Simple Interest Calculator' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'bmi-healthy-weight-guide',
    path: '/guides/bmi-healthy-weight-guide',
    titleBn: 'BMI ও সুস্থ ওজন — হিসাব, সীমা ও স্বাস্থ্যকর ওজন',
    titleEn: 'BMI & Healthy Weight — Calculation, Ranges & Healthy Weight',
    crumbBn: 'BMI ও ওজন',
    category: 'health',
    descriptionBn:
      'BMI কীভাবে হিসাব হয় — WHO-র সীমা (১৮.৫–২৪.৯), সুস্থ ওজনের পরিসর ও ওজন নিয়ে সঠিক ধারণা।',
    descriptionEn:
      'How BMI is calculated — the WHO ranges (18.5–24.9), the healthy weight range and the right way to think about weight.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/bmi-calculator', bn: 'BMI ক্যালকুলেটর', en: 'BMI Calculator' },
      { to: '/tools/ideal-weight-calculator', bn: 'আদর্শ ওজন ক্যালকুলেটর', en: 'Ideal Weight Calculator' },
      { to: '/tools/bmr-calculator', bn: 'BMR ক্যালকুলেটর', en: 'BMR Calculator' },
      { to: '/tools/calorie-tdee-calculator', bn: 'ক্যালোরি (TDEE) ক্যালকুলেটর', en: 'Calorie (TDEE) Calculator' },
      { to: '/life/health', bn: 'স্বাস্থ্য বিভাগ', en: 'Health section' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'age-calculation-guide',
    path: '/guides/age-calculation-guide',
    titleBn: 'বয়স হিসাবের নিয়ম — বছর, মাস, দিন ও মোট দিন',
    titleEn: 'Age Calculation Rules — Years, Months, Days & Total Days',
    crumbBn: 'বয়স হিসাব',
    category: 'tools',
    descriptionBn:
      'জন্মতারিখ থেকে বয়স কীভাবে হিসাব হয় — বছর-মাস-দিনের নিয়ম, অধিবর্ষ ও বয়সসীমার হিসাব।',
    descriptionEn:
      'How age is calculated from a date of birth — the years-months-days rule, leap years and age-limit checks.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/age-calculator', bn: 'বয়স ক্যালকুলেটর', en: 'Age Calculator' },
      { to: '/tools/govt-job-age-calculator', bn: 'সরকারি চাকরির বয়স ক্যালকুলেটর', en: 'Government Job Age Calculator' },
      { to: '/tools/date-difference-calculator', bn: 'তারিখের ব্যবধান ক্যালকুলেটর', en: 'Date Difference Calculator' },
      { to: '/tools/bangla-date-converter', bn: 'বাংলা তারিখ রূপান্তরকারী', en: 'Bangla Date Converter' },
      { to: '/guides/govt-job-age-calculation-guide', bn: 'সরকারি চাকরিতে বয়স হিসাব', en: 'Government Job Age Calculation' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'qr-code-image-tools-guide',
    path: '/guides/qr-code-image-tools-guide',
    titleBn: 'QR কোড ও ছবির টুল ব্যবহারের গাইড — তৈরি, পড়া ও কম্প্রেস',
    titleEn: 'QR Code & Image Tools Guide — Create, Scan & Compress',
    crumbBn: 'QR ও ছবি',
    category: 'tools',
    descriptionBn:
      'QR কোড তৈরি ও পড়া এবং ছবি কম্প্রেস করার নিয়ম — লিংক, Wi-Fi, যোগাযোগের তথ্য ও নিরাপদ ব্যবহার।',
    descriptionEn:
      'How to create and scan QR codes and compress images — links, Wi-Fi, contact details and safe use.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/qr-code-generator', bn: 'QR কোড জেনারেটর', en: 'QR Code Generator' },
      { to: '/tools/qr-code-reader', bn: 'QR কোড রিডার', en: 'QR Code Reader' },
      { to: '/tools/image-compressor', bn: 'ছবি কম্প্রেসর', en: 'Image Compressor' },
      { to: '/tools/barcode-generator', bn: 'বারকোড জেনারেটর', en: 'Barcode Generator' },
      { to: '/life/converters', bn: 'রূপান্তরকারী টুলস', en: 'Converter tools' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  // Eleventh guide (owner order 28 Nov 2026, 11:44): Negative
  // Sentences for Class 3 — the general site version, no personal
  // name anywhere. do/does/did + not, the V1 golden rule, am/is/are
  // + not, can/will + not, never, a mistakes table and practice
  // with an answer key. 700+ words in Bangla AND English.
  {
    slug: 'negative-sentences-class-3',
    path: '/guides/negative-sentences-class-3',
    titleBn: 'না-বোধক বাক্য — Negative Sentences (Class 3)',
    titleEn: 'Negative Sentences — না-বোধক বাক্য (Class 3)',
    crumbBn: 'না-বোধক বাক্য',
    category: 'nctb',
    descriptionBn:
      'না-বোধক বাক্য কী, do not / does not / did not কখন বসে, আর do/does/did-এর পর ক্রিয়া কেন মূল রূপে ফেরে — তৃতীয় শ্রেণির সহজ গাইড, উদাহরণ ও অনুশীলনসহ।',
    descriptionEn:
      'What a negative sentence is, when to use do not / does not / did not, and why the verb returns to its base form after do/does/did — a simple Class 3 guide with examples and practice.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/learn/english-grammar-basics', bn: 'ইংরেজি ব্যাকরণের মূল নিয়ম', en: 'English Grammar Basics' },
      { to: '/learn/bcs-english-tense', bn: 'টেন্স — পাঠ', en: 'Tense — Lesson' },
      { to: '/learn/english-writing-basics', bn: 'ইংরেজি লেখার মূল নিয়ম', en: 'English Writing Basics' },
      { to: '/learn/english-vocabulary-building', bn: 'ইংরেজি শব্দভান্ডার গড়া', en: 'English Vocabulary Building' },
      { to: '/guides/nctb-books-study-method', bn: 'NCTB বই দিয়ে পড়ার পদ্ধতি', en: 'How to Study with NCTB Books' },
      { to: '/jobs/bcs/practice/english', bn: 'বিসিএস ইংরেজি অনুশীলন', en: 'BCS English practice' },
      { to: '/learn', bn: 'সব পাঠ', en: 'All lessons' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
// FINISH BATCH 28 NOV — GUIDES A (1–5): 5 new tool-tied Study
  // Guides, 800+ words in Bangla AND English each. Every
  // formula/rule matches the tool's own logic (src/lib/tools/):
  // PDF compression levels + image pass (pdfCompressor.ts),
  // compound-interest monthly formula + hand-check
  // (compoundEngine.ts / compoundInterest.ts), typing WPM as the
  // standard 5-character word, CV / cover-letter structure from
  // standard practice. No invented numbers, no "best" claims.
  {
    slug: 'pdf-compress-guide',
    path: '/guides/pdf-compress-guide',
    titleBn: 'PDF ফাইল ছোট করার নিয়ম',
    titleEn: 'How to Compress a PDF File',
    crumbBn: 'PDF ছোট করা',
    category: 'pdf',
    descriptionBn:
      'PDF ফাইলের আকার ছোট করার নিয়ম — কম্প্রেসের মাত্রা, ছবি চাপা, লক্ষ্য আকার ও মান ধরে রাখার উপায়।',
    descriptionEn:
      'How to make a PDF file smaller — compression levels, image downsampling, target size and keeping quality.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/pdf-compressor', bn: 'PDF কম্প্রেসর', en: 'PDF Compressor' },
      { to: '/tools/pdf-splitter', bn: 'PDF ভাগ করা', en: 'PDF Splitter' },
      { to: '/tools/pdf-merger', bn: 'PDF একত্র করা', en: 'PDF Merger' },
      { to: '/tools/pdf-password-protector', bn: 'PDF পাসওয়ার্ড সুরক্ষা', en: 'PDF Password Protector' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  // PDF guides (owner order 6 Dec 2026): PDF merge guide — merged
  // behaviour from PdfMergerTool (any number of files, any size each, page ranges,
  // rotation, eduvelto-merged.pdf).
  {
    slug: 'pdf-merge-guide',
    path: '/guides/pdf-merge-guide',
    titleBn: 'PDF ফাইল একত্র করার নিয়ম',
    titleEn: 'How to Merge PDF Files',
    crumbBn: 'PDF একত্র করা',
    category: 'pdf',
    descriptionBn:
      'কয়েকটি PDF ফাইল একত্র করে একটি PDF বানানোর নিয়ম — ফাইলের ক্রম, পাতা বাছাই, ঘোরানো আর মান ধরে রাখার উপায়।',
    descriptionEn:
      'How to combine several PDF files into one — file order, page ranges, rotation and keeping quality.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-06',
    needsReview: [],
    links: [
      { to: '/tools/pdf-merger', bn: 'PDF একত্র করা', en: 'PDF Merger' },
      { to: '/tools/pdf-splitter', bn: 'PDF ভাগ করা', en: 'PDF Splitter' },
      { to: '/tools/pdf-compressor', bn: 'PDF কম্প্রেসর', en: 'PDF Compressor' },
      { to: '/tools/pdf-page-reorder', bn: 'PDF পাতা সাজানো', en: 'PDF Page Reorder' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides/pdf-compress-guide', bn: 'PDF ফাইল ছোট করার নিয়ম', en: 'How to Compress a PDF File' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  // PDF guides (owner order 6 Dec 2026): PDF split guide — split
  // behaviour from PdfSplitterTool (4 modes, page ranges, ZIP, split-pages.pdf).
  {
    slug: 'pdf-split-guide',
    path: '/guides/pdf-split-guide',
    titleBn: 'PDF ভাগ করার নিয়ম',
    titleEn: 'How to Split a PDF File',
    crumbBn: 'PDF ভাগ করা',
    category: 'pdf',
    descriptionBn:
      'একটি PDF থেকে দরকারি পাতা আলাদা করে PDF বানানোর নিয়ম — পাতার পরিসর, প্রতি N পাতা, প্রতি পাতা আলাদা আর ZIP ডাউনলোড।',
    descriptionEn:
      'How to split a PDF into smaller files — page ranges, every N pages, one file per page, and ZIP download.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-06',
    needsReview: [],
    links: [
      { to: '/tools/pdf-splitter', bn: 'PDF ভাগ করা', en: 'PDF Splitter' },
      { to: '/tools/pdf-merger', bn: 'PDF একত্র করা', en: 'PDF Merger' },
      { to: '/tools/pdf-page-remover', bn: 'পিডিএফ পাতা রিমুভার', en: 'PDF Page Remover' },
      { to: '/tools/pdf-compressor', bn: 'PDF কম্প্রেসর', en: 'PDF Compressor' },
      { to: '/guides/pdf-merge-guide', bn: 'PDF ফাইল একত্র করার নিয়ম', en: 'How to Merge PDF Files' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  // PDF guides (owner order 6 Dec 2026): PDF to Word guide — text
  // extraction from PdfToWordTool (any size / any pages, text-only, fonts,
  // <basename>.docx, scanned PDF refused, password-protected rejected).
  {
    slug: 'pdf-to-word-guide',
    path: '/guides/pdf-to-word-guide',
    titleBn: 'PDF থেকে Word করার নিয়ম',
    titleEn: 'How to Convert PDF to Word',
    crumbBn: 'PDF থেকে Word',
    category: 'pdf',
    descriptionBn:
      'PDF-এর লেখা Word (.docx) ফাইলে রূপান্তরের নিয়ম — বাংলা ও ইংরেজি ফন্ট বাছাই, অনুচ্ছেদ ও পাতার বিরতি আর সীমা।',
    descriptionEn:
      'How to convert a PDF into a Word (.docx) file — Bangla and English fonts, page breaks and limits.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-06',
    needsReview: [],
    links: [
      { to: '/tools/pdf-to-word', bn: 'পিডিএফ থেকে ওয়ার্ড', en: 'PDF to Word' },
      { to: '/tools/ocr-pdf', bn: 'ওসিআর পিডিএফ', en: 'OCR PDF' },
      { to: '/tools/pdf-to-jpg', bn: 'পিডিএফ থেকে জেপিজি', en: 'PDF to JPG' },
      { to: '/tools/pdf-compressor', bn: 'PDF কম্প্রেসর', en: 'PDF Compressor' },
      { to: '/guides/pdf-split-guide', bn: 'PDF ভাগ করার নিয়ম', en: 'How to Split a PDF File' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  // PDF guides (owner order 6 Dec 2026): Image to PDF guide — image
  // behaviour from ImageToPdfTool + textPdf.ts buildImagesPdf (A4 /
  // Letter / Same-as-image, fit/fill/original, margin 0–50 mm default
  // 13 mm, any size per image, images.pdf).
  {
    slug: 'image-to-pdf-guide',
    path: '/guides/image-to-pdf-guide',
    titleBn: 'ছবি থেকে PDF বানানোর নিয়ম',
    titleEn: 'How to Turn Images into a PDF',
    crumbBn: 'ছবি থেকে PDF',
    category: 'pdf',
    descriptionBn:
      'ছবি থেকে PDF বানানোর নিয়ম — পাতার আকার, ছবি বসানো, মার্জিন আর images.pdf ডাউনলোড।',
    descriptionEn:
      'How to turn images into a PDF — page size, fit, margin and the images.pdf download.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-06',
    needsReview: [],
    links: [
      { to: '/tools/image-to-pdf', bn: 'ছবি থেকে পিডিএফ', en: 'Image to PDF' },
      { to: '/tools/pdf-to-jpg', bn: 'পিডিএফ থেকে জেপিজি', en: 'PDF to JPG' },
      { to: '/tools/ocr-pdf', bn: 'ওসিআর পিডিএফ', en: 'OCR PDF' },
      { to: '/tools/pdf-compressor', bn: 'PDF কম্প্রেসর', en: 'PDF Compressor' },
      { to: '/guides/pdf-to-word-guide', bn: 'PDF থেকে Word করার নিয়ম', en: 'How to Convert PDF to Word' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  // PDF guides (owner order 6 Dec 2026): PDF to JPG guide — page
  // rendering from PdfToJpgTool (any size / any pages, JPG/PNG, DPI
  // 72/108/144/216/300 default 108, JPG quality 90%, page ranges,
  // report-p2.jpg naming, -images.zip).
  {
    slug: 'pdf-to-jpg-guide',
    path: '/guides/pdf-to-jpg-guide',
    titleBn: 'PDF-এর পাতা JPG করার নিয়ম',
    titleEn: 'How to Convert PDF Pages to JPG',
    crumbBn: 'PDF থেকে JPG',
    category: 'pdf',
    descriptionBn:
      'PDF-এর পাতা JPG বা PNG ছবি করার নিয়ম — DPI, কোয়ালিটি, পাতা বাছাই আর ZIP ডাউনলোড।',
    descriptionEn:
      'How to turn PDF pages into JPG or PNG pictures — DPI, quality, page ranges and ZIP download.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-06',
    needsReview: [],
    links: [
      { to: '/tools/pdf-to-jpg', bn: 'পিডিএফ থেকে জেপিজি', en: 'PDF to JPG' },
      { to: '/tools/image-to-pdf', bn: 'ছবি থেকে পিডিএফ', en: 'Image to PDF' },
      { to: '/tools/pdf-to-word', bn: 'পিডিএফ থেকে ওয়ার্ড', en: 'PDF to Word' },
      { to: '/tools/ocr-pdf', bn: 'ওসিআর পিডিএফ', en: 'OCR PDF' },
      { to: '/guides/image-to-pdf-guide', bn: 'ছবি থেকে PDF বানানোর নিয়ম', en: 'How to Turn Images into a PDF' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'pdf-rotate-guide',
    path: '/guides/pdf-rotate-guide',
    titleBn: 'PDF-এর পাতা ঘোরানোর নিয়ম',
    titleEn: 'How to Rotate PDF Pages',
    crumbBn: 'PDF ঘোরানো',
    category: 'pdf',
    descriptionBn:
      'PDF-এর পাতা ৯০°/১৮০°/২৭০° ঘোরানোর নিয়ম — সব পাতা একসাথে, বাছা পাতা আলাদা করে, আর আসল ফাইল অপরিবর্তিত রাখা।',
    descriptionEn:
      'How to rotate PDF pages by 90°/180°/270° — all pages at once, selected pages on their own, and keep the original file unchanged.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-06',
    needsReview: [],
    links: [
      { to: '/tools/pdf-rotate', bn: 'পিডিএফ ঘোরান', en: 'PDF Rotate' },
      { to: '/tools/pdf-page-remover', bn: 'পিডিএফ পাতা রিমুভার', en: 'PDF Page Remover' },
      { to: '/tools/pdf-splitter', bn: 'PDF ভাগ করা', en: 'PDF Splitter' },
      { to: '/tools/pdf-watermark', bn: 'পিডিএফ ওয়াটারমার্ক', en: 'PDF Watermark' },
      { to: '/guides/pdf-remove-pages-guide', bn: 'PDF থেকে পাতা সরানোর নিয়ম', en: 'How to Remove Pages from a PDF' },
      { to: '/guides/pdf-split-guide', bn: 'PDF ভাগ করার নিয়ম', en: 'How to Split a PDF File' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'pdf-remove-pages-guide',
    path: '/guides/pdf-remove-pages-guide',
    titleBn: 'PDF থেকে পাতা সরানোর নিয়ম',
    titleEn: 'How to Remove Pages from a PDF',
    crumbBn: 'পাতা সরানো',
    category: 'pdf',
    descriptionBn:
      'PDF থেকে অপ্রয়োজনীয় পাতা সরিয়ে নতুন PDF বানানোর নিয়ম — টিক দিয়ে পাতা বাছা, কমপক্ষে একটি পাতা রাখা, আর আসল ফাইল অপরিবর্তিত রাখা।',
    descriptionEn:
      'How to remove unwanted pages from a PDF and save a new file — tick the pages to drop, keep at least one page, and leave the original unchanged.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-06',
    needsReview: [],
    links: [
      { to: '/tools/pdf-page-remover', bn: 'পিডিএফ পাতা রিমুভার', en: 'PDF Page Remover' },
      { to: '/tools/pdf-splitter', bn: 'PDF ভাগ করা', en: 'PDF Splitter' },
      { to: '/tools/pdf-rotate', bn: 'পিডিএফ ঘোরান', en: 'PDF Rotate' },
      { to: '/tools/pdf-merger', bn: 'PDF একত্র করা', en: 'PDF Merger' },
      { to: '/guides/pdf-rotate-guide', bn: 'PDF-এর পাতা ঘোরানোর নিয়ম', en: 'How to Rotate PDF Pages' },
      { to: '/guides/pdf-split-guide', bn: 'PDF ভাগ করার নিয়ম', en: 'How to Split a PDF File' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'pdf-watermark-guide',
    path: '/guides/pdf-watermark-guide',
    titleBn: 'PDF-এ ওয়াটারমার্ক বসানোর নিয়ম',
    titleEn: 'How to Add a Watermark to a PDF',
    crumbBn: 'ওয়াটারমার্ক',
    category: 'pdf',
    descriptionBn:
      'PDF-এর পাতায় নাম বা লেখা ওয়াটারমার্ক বসানোর নিয়ম — অবস্থান, রং, অস্বচ্ছতা আর বাছা পাতা। বাংলা লেখার সীমাটিও জানুন।',
    descriptionEn:
      'How to put a name or text watermark on PDF pages — position, colour, opacity and chosen pages. Includes the Bangla-text limit.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-06',
    needsReview: [],
    links: [
      { to: '/tools/pdf-watermark', bn: 'পিডিএফ ওয়াটারমার্ক', en: 'PDF Watermark' },
      { to: '/tools/pdf-merger', bn: 'PDF একত্র করা', en: 'PDF Merger' },
      { to: '/tools/pdf-page-remover', bn: 'পিডিএফ পাতা রিমুভার', en: 'PDF Page Remover' },
      { to: '/guides/pdf-merge-guide', bn: 'PDF ফাইল একত্র করার নিয়ম', en: 'How to Merge PDF Files' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'pdf-protect-guide',
    path: '/guides/pdf-protect-guide',
    titleBn: 'PDF-এ পাসওয়ার্ড দেওয়ার নিয়ম',
    titleEn: 'How to Password-Protect a PDF',
    crumbBn: 'পাসওয়ার্ড',
    category: 'pdf',
    descriptionBn:
      'PDF ফাইলে পাসওয়ার্ড বসানোর নিয়ম — AES-256 সুরক্ষা, খোলার ও মালিকের পাসওয়ার্ড, আর সুরক্ষা যাচাই।',
    descriptionEn:
      'How to password-protect a PDF — AES-256 encryption, open and owner passwords, and verifying the protection.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-06',
    needsReview: [],
    links: [
      { to: '/tools/pdf-password-protector', bn: 'পিডিএফ পাসওয়ার্ড প্রোটেক্টর', en: 'PDF Password Protector' },
      { to: '/tools/pdf-signer', bn: 'PDF-এ স্বাক্ষর করুন', en: 'Sign PDF' },
      { to: '/tools/signature-maker', bn: 'স্বাক্ষর তৈরি করুন', en: 'Signature Maker' },
      { to: '/guides/digital-signature-maker-guide', bn: 'ডিজিটাল স্বাক্ষর বানানো ও ব্যবহারের নিয়ম', en: 'How to Make & Use a Digital Signature' },
      { to: '/guides/pdf-sign-guide', bn: 'PDF-এ স্বাক্ষর করার নিয়ম', en: 'How to Sign a PDF' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'scan-to-pdf-guide',
    path: '/guides/scan-to-pdf-guide',
    titleBn: 'স্ক্যান করে PDF বানানোর নিয়ম',
    titleEn: 'How to Scan to PDF',
    crumbBn: 'ডক স্ক্যানার',
    category: 'pdf',
    descriptionBn:
      'ফোনের ক্যামেরা বা ছবি দিয়ে স্ক্যান করে PDF বানানোর নিয়ম — পাতা সাজানো, সাদা-কালো ও অটো-কনট্রাস্ট, আর পাতার আকার।',
    descriptionEn:
      'How to scan pages with a phone camera or photos into a PDF — arranging pages, greyscale and auto-contrast, and page size.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-06',
    needsReview: [],
    links: [
      { to: '/tools/scan-to-pdf', bn: 'ডক স্ক্যানার', en: 'Doc Scanner' },
      { to: '/tools/image-to-pdf', bn: 'ছবি থেকে পিডিএফ', en: 'Image to PDF' },
      { to: '/tools/ocr-pdf', bn: 'ওসিআর পিডিএফ', en: 'OCR PDF' },
      { to: '/guides/image-to-pdf-guide', bn: 'ছবি থেকে PDF বানানোর নিয়ম', en: 'How to Turn Images into a PDF' },
      { to: '/guides/pdf-ocr-guide', bn: 'PDF থেকে লেখা বের করার নিয়ম (OCR)', en: 'How to Extract Text from a PDF (OCR)' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'pdf-sign-guide',
    path: '/guides/pdf-sign-guide',
    titleBn: 'PDF-এ স্বাক্ষর করার নিয়ম',
    titleEn: 'How to Sign a PDF',
    crumbBn: 'PDF স্বাক্ষর',
    category: 'pdf',
    descriptionBn:
      'PDF-এ স্বাক্ষর করার নিয়ম — আঁকা, টাইপ করা বা আপলোড করা স্বাক্ষর, পাতায় বসানো, তারিখ যোগ করা। এটি ডিজিটাল স্বাক্ষর নয়।',
    descriptionEn:
      'How to sign a PDF — drawn, typed or uploaded signatures, placing them on a page, adding a date. It is not a digital signature.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-06',
    needsReview: [],
    links: [
      { to: '/tools/pdf-signer', bn: 'PDF-এ স্বাক্ষর করুন', en: 'Sign PDF' },
      { to: '/tools/pdf-password-protector', bn: 'পিডিএফ পাসওয়ার্ড প্রোটেক্টর', en: 'PDF Password Protector' },
      { to: '/tools/signature-maker', bn: 'স্বাক্ষর তৈরি করুন', en: 'Signature Maker' },
      { to: '/guides/digital-signature-maker-guide', bn: 'ডিজিটাল স্বাক্ষর বানানো ও ব্যবহারের নিয়ম', en: 'How to Make & Use a Digital Signature' },
      { to: '/guides/pdf-protect-guide', bn: 'PDF-এ পাসওয়ার্ড দেওয়ার নিয়ম', en: 'How to Password-Protect a PDF' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'pdf-ocr-guide',
    path: '/guides/pdf-ocr-guide',
    titleBn: 'PDF থেকে লেখা বের করার নিয়ম (OCR)',
    titleEn: 'How to Extract Text from a PDF (OCR)',
    crumbBn: 'OCR PDF',
    category: 'pdf',
    descriptionBn:
      'স্ক্যান করা PDF থেকে লেখা বের করার নিয়ম — লেখার স্তর, OCR, ভাষা বাছাই, আর .txt ডাউনলোড।',
    descriptionEn:
      'How to extract text from a scanned PDF — text layers, OCR, choosing the language, and .txt download.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-06',
    needsReview: [],
    links: [
      { to: '/tools/ocr-pdf', bn: 'ওসিআর পিডিএফ', en: 'OCR PDF' },
      { to: '/tools/pdf-to-word', bn: 'পিডিএফ থেকে ওয়ার্ড', en: 'PDF to Word' },
      { to: '/tools/image-to-pdf', bn: 'ছবি থেকে পিডিএফ', en: 'Image to PDF' },
      { to: '/guides/pdf-to-word-guide', bn: 'PDF থেকে Word করার নিয়ম', en: 'How to Convert PDF to Word' },
      { to: '/guides/image-to-pdf-guide', bn: 'ছবি থেকে PDF বানানোর নিয়ম', en: 'How to Turn Images into a PDF' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'vwb-application-guide',
    path: '/guides/vwb-application-guide',
    titleBn: 'ভিডব্লিউবি কার্ডের আবেদন: ৩০ কেজি চাল পাওয়ার নিয়ম',
    titleEn: 'How to Apply for the VWB Card: 30 kg of Rice a Month',
    crumbBn: 'ভিডব্লিউবি আবেদন',
    category: 'government',
    descriptionBn:
      'ভিডব্লিউবি (আগে ভিজিডি) কার্ডের আবেদন এখন চলছে — শেষ তারিখ ৩১ ডিসেম্বর ২০২৬ (আবেদনের সময় ১–৩১ ডিসেম্বর), মাসে ৩০ কেজি চাল ২১ মাস, বয়স ২০–৫০, এনআইডি আবশ্যক; আবেদন শুধু dwavwb.gov.bd, ভিডব্লিউবি অ্যাপ বা ইউনিয়ন ডিজিটাল সেন্টারে। শেষ হালনাগাদ: ১৫ ডিসেম্বর ২০২৬।',
    descriptionEn:
      'How to apply for the VWB card (formerly VGD) — applications are open now, deadline 31 December 2026 (window 1–31 December), 30 kg of rice a month for 21 months, age 20–50, NID required; apply only on dwavwb.gov.bd, the VWB app or at a Union Digital Centre. Last updated: 15 December 2026.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-15',
    needsReview: [],
    // Official application site + deadline from the guide body
    // (DWA notice 26 Nov 2026, cited at the end of the body) —
    // rendered at the top of the page (SEO Phase 3, 13 Dec 2026).
    officialUrl: 'https://dwavwb.gov.bd',
    deadlineBn: 'আবেদন এখন চলছে: ১–৩১ ডিসেম্বর ২০২৬ (শেষ তারিখ ৩১ ডিসেম্বর ২০২৬) — শেষ হালনাগাদ ১৫ ডিসেম্বর ২০২৬',
    deadlineEn: 'Applications are open now: 1–31 December 2026 (deadline 31 December 2026) — last updated 15 December 2026',
    links: [
      { to: '/tools/age-calculator', bn: 'বয়স হিসাব করুন (২০–৫০ বছর)', en: 'Check your age (20–50 years)' },
      { to: '/tools/bangla-date-converter', bn: 'বাংলা তারিখ কনভার্টার', en: 'Bangla Date Converter' },
      { to: '/news', bn: 'শিক্ষা ও নিয়োগের খবর', en: 'Education and recruitment news' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'cv-writing-freshers-guide',
    path: '/guides/cv-writing-freshers-guide',
    titleBn: 'CV লেখার নিয়ম — ফ্রেশারদের জন্য',
    titleEn: 'How to Write a CV — For Freshers',
    crumbBn: 'ফ্রেশারদের CV',
    category: 'tools',
    descriptionBn:
      'অভিজ্ঞতা ছাড়া CV লেখার নিয়ম — গঠন, শিক্ষা, দক্ষতা, প্রকল্প ও এক পাতার বিন্যাসের সহজ গাইড।',
    descriptionEn:
      'How to write a CV with no work experience — structure, education, skills, projects and a one-page layout.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/cv-builder', bn: 'সিভি বিল্ডার', en: 'CV Builder' },
      { to: '/tools/cover-letter-builder', bn: 'কভার লেটার বিল্ডার', en: 'Cover Letter Builder' },
      { to: '/opportunities/interview-prep', bn: 'সাক্ষাৎকারের প্রস্তুতি', en: 'Interview preparation' },
      { to: '/guides/cover-letter-writing-guide', bn: 'Cover Letter লেখার নিয়ম', en: 'How to Write a Cover Letter' },
      { to: '/learn/cv-writing-guide', bn: 'CV লেখার গাইড', en: 'CV writing guide' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'cover-letter-writing-guide',
    path: '/guides/cover-letter-writing-guide',
    titleBn: 'Cover Letter লেখার নিয়ম',
    titleEn: 'How to Write a Cover Letter',
    crumbBn: 'Cover Letter লেখা',
    category: 'tools',
    descriptionBn:
      'চাকরির আবেদনের Cover Letter লেখার নিয়ম — গঠন, ভূমিকা, মূল অংশ, সমাপনী ও সাধারণ ভুল এড়ানোর উপায়।',
    descriptionEn:
      'How to write a job-application cover letter — structure, opening, main part, closing and avoiding common mistakes.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/cover-letter-builder', bn: 'কভার লেটার বিল্ডার', en: 'Cover Letter Builder' },
      { to: '/tools/cv-builder', bn: 'সিভি বিল্ডার', en: 'CV Builder' },
      { to: '/guides/cv-writing-freshers-guide', bn: 'CV লেখার নিয়ম — ফ্রেশারদের জন্য', en: 'How to Write a CV — For Freshers' },
      { to: '/opportunities/interview-prep', bn: 'সাক্ষাৎকারের প্রস্তুতি', en: 'Interview preparation' },
      { to: '/learn/cv-writing-guide', bn: 'CV লেখার গাইড', en: 'CV writing guide' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'typing-speed-improve-guide',
    path: '/guides/typing-speed-improve-guide',
    titleBn: 'টাইপিং স্পিড বাড়ানোর উপায়',
    titleEn: 'How to Increase Your Typing Speed',
    crumbBn: 'টাইপিং স্পিড',
    category: 'tools',
    descriptionBn:
      'টাইপিং স্পিড বাড়ানোর উপায় — WPM হিসাব, হোম রো পদ্ধতি, বাংলা ও ইংরেজি অনুশীলন এবং নিয়মিত মাপার নিয়ম।',
    descriptionEn:
      'How to increase your typing speed — the WPM calculation, the home-row method, Bangla and English practice and regular testing.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/typing-speed-test', bn: 'টাইপিং গতি পরীক্ষা', en: 'Typing Speed Test' },
      { to: '/tools/cv-builder', bn: 'সিভি বিল্ডার', en: 'CV Builder' },
      { to: '/learn/english-vocabulary-building', bn: 'ইংরেজি শব্দভান্ডার গড়া', en: 'English vocabulary building' },
      { to: '/learn/english-grammar-basics', bn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', en: 'English grammar basics' },
      { to: '/guides/cv-writing-freshers-guide', bn: 'CV লেখার নিয়ম — ফ্রেশারদের জন্য', en: 'How to Write a CV — For Freshers' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'compound-interest-calculation-guide',
    path: '/guides/compound-interest-calculation-guide',
    titleBn: 'চক্রবৃদ্ধি সুদ হিসাবের নিয়ম',
    titleEn: 'How to Calculate Compound Interest',
    crumbBn: 'চক্রবৃদ্ধি সুদ',
    category: 'finance',
    descriptionBn:
      'চক্রবৃদ্ধি সুদ হিসাবের নিয়ম — সূত্র, মাসিক চক্রবৃদ্ধি, মাসিক কিস্তি ও উদাহরণসহ পুরো হিসাব।',
    descriptionEn:
      'How to calculate compound interest — the formula, monthly compounding, monthly contributions and worked examples.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/compound-interest-calculator', bn: 'চক্রবৃদ্ধি সুদ ক্যালকুলেটর', en: 'Compound Interest Calculator' },
      { to: '/tools/simple-interest-calculator', bn: 'সরল সুদ ক্যালকুলেটর', en: 'Simple Interest Calculator' },
      { to: '/tools/loan-emi-calculator', bn: 'লোন EMI ক্যালকুলেটর', en: 'Loan EMI Calculator' },
      { to: '/tools/bank-emi-dps-fdr-calculator', bn: 'ব্যাংক EMI/DPS/FDR ক্যালকুলেটর', en: 'Bank EMI/DPS/FDR Calculator' },
      { to: '/guides/loan-emi-calculation-guide', bn: 'লোন EMI হিসাবের গাইড', en: 'Loan EMI Calculation Guide' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  // FINISH BATCH 28 NOV — GUIDES B (6–10). Five tool-tied guides,
  // 800+ words in Bangla AND English each. Every formula is grounded
  // in the tools' own logic (src/lib/tools/): discount/VAT/profit
  // from discountVatProfit.ts, image sizes from imageCompressor.ts /
  // imageResizer.ts, percentages from the percentage-converter tool
  // guide, BMR/TDEE from bodyMetrics.ts (Mifflin-St Jeor), and the
  // signature facts from the Signature Maker tool's honest label.
  {
    slug: 'discount-vat-profit-calculation-guide',
    path: '/guides/discount-vat-profit-calculation-guide',
    titleBn: 'ছাড় ও ভ্যাট হিসাবের নিয়ম — দাম, লাভ ও মার্জিন',
    titleEn: 'Discount & VAT Calculation Rules — Price, Profit & Margin',
    crumbBn: 'ছাড় ও ভ্যাট',
    category: 'finance',
    descriptionBn:
      'ছাড়, ভ্যাট ও লাভের হিসাব কীভাবে হয় — ২,০০০ টাকায় ২৫% ছাড়, ভ্যাটসহ ও ভ্যাটছাড়া দাম, আর মার্জিন ও মার্কআপের পার্থক্য।',
    descriptionEn:
      'How discount, VAT and profit are calculated — 25% off 2,000 taka, VAT-inclusive and VAT-exclusive prices, and margin versus markup.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/discount-vat-profit-calculator', bn: 'ছাড়, ভ্যাট ও লাভ ক্যালকুলেটর', en: 'Discount, VAT & Profit Calculator' },
      { to: '/guides/percentage-calculation-guide', bn: 'শতকরা হিসাবের নিয়ম', en: 'Percentage Calculation Rules' },
      { to: '/guides/loan-emi-calculation-guide', bn: 'লোন EMI হিসাবের গাইড', en: 'Loan EMI Calculation Guide' },
      { to: '/tools/simple-interest-calculator', bn: 'সরল সুদ ক্যালকুলেটর', en: 'Simple Interest Calculator' },
      { to: '/tools/compound-interest-calculator', bn: 'চক্রবৃদ্ধি সুদ ক্যালকুলেটর', en: 'Compound Interest Calculator' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'image-compress-resize-guide',
    path: '/guides/image-compress-resize-guide',
    titleBn: 'ছবি ছোট ও resize করার নিয়ম — কম্প্রেস ও আকার বদলানো',
    titleEn: 'How to Compress & Resize Images — Smaller Files, Right Size',
    crumbBn: 'ছবি ছোট করা',
    category: 'tools',
    descriptionBn:
      'ছবির ফাইল ছোট করা ও প্রস্থ-উচ্চতা বদলানোর নিয়ম — মানের সেটিং, টেলিটক ও পাসপোর্ট ছবির প্রিসেট, আর কোন টুল কখন ব্যবহার করবেন।',
    descriptionEn:
      'How to shrink an image file and change its width and height — quality settings, Teletalk and passport photo presets, and which tool to use when.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/image-compressor', bn: 'ছবি কম্প্রেসর', en: 'Image Compressor' },
      { to: '/tools/image-resizer', bn: 'ছবির আকার বদলানো', en: 'Image Resizer' },
      { to: '/guides/qr-code-image-tools-guide', bn: 'QR কোড ও ছবির টুল ব্যবহারের গাইড', en: 'QR Code & Image Tools Guide' },
      { to: '/guides/safe-pdf-usage-guide', bn: 'নিরাপদে PDF ব্যবহারের নিয়ম', en: 'Safe PDF Usage Rules' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'percentage-calculation-guide',
    path: '/guides/percentage-calculation-guide',
    titleBn: 'শতকরা হিসাবের নিয়ম — শতাংশ, দশমিক ও ভগ্নাংশ',
    titleEn: 'Percentage Calculation Rules — Percent, Decimal & Fraction',
    crumbBn: 'শতকরা হিসাব',
    category: 'tools',
    descriptionBn:
      'শতকরা হিসাবের নিয়ম — X-এর Y% কত, X, Y-এর কত %, বাড়ানো-কমানো, আর শতাংশ, দশমিক ও ভগ্নাংশের মধ্যে রূপান্তর।',
    descriptionEn:
      'Percentage calculation rules — what Y% of X is, what percent X is of Y, increases and decreases, and converting between percent, decimal and fraction.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/percentage-converter', bn: 'শতাংশ কনভার্টার', en: 'Percentage Converter' },
      { to: '/tools/discount-vat-profit-calculator', bn: 'ছাড়, ভ্যাট ও লাভ ক্যালকুলেটর', en: 'Discount, VAT & Profit Calculator' },
      { to: '/guides/discount-vat-profit-calculation-guide', bn: 'ছাড় ও ভ্যাট হিসাবের নিয়ম', en: 'Discount & VAT Calculation Rules' },
      { to: '/guides/loan-emi-calculation-guide', bn: 'লোন EMI হিসাবের গাইড', en: 'Loan EMI Calculation Guide' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'bmr-tdee-calorie-guide',
    path: '/guides/bmr-tdee-calorie-guide',
    titleBn: 'BMR/TDEE — দিনে কত ক্যালরি দরকার',
    titleEn: 'BMR/TDEE — How Many Calories You Need in a Day',
    crumbBn: 'BMR ও ক্যালোরি',
    category: 'health',
    descriptionBn:
      'BMR ও TDEE কীভাবে হিসাব হয় — Mifflin-St Jeor সূত্র, কাজের ধরন অনুযায়ী গুণক, আর দৈনিক ক্যালোরির চাহিদা বের করার নিয়ম।',
    descriptionEn:
      'How BMR and TDEE are calculated — the Mifflin-St Jeor equation, activity multipliers, and how to work out your daily calorie need.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/bmr-calculator', bn: 'BMR ক্যালকুলেটর', en: 'BMR Calculator' },
      { to: '/tools/calorie-tdee-calculator', bn: 'ক্যালোরি (TDEE) ক্যালকুলেটর', en: 'Calorie (TDEE) Calculator' },
      { to: '/tools/bmi-calculator', bn: 'BMI ক্যালকুলেটর', en: 'BMI Calculator' },
      { to: '/tools/ideal-weight-calculator', bn: 'আদর্শ ওজন ক্যালকুলেটর', en: 'Ideal Weight Calculator' },
      { to: '/guides/bmi-healthy-weight-guide', bn: 'BMI ও সুস্থ ওজন', en: 'BMI & Healthy Weight' },
      { to: '/life/health', bn: 'স্বাস্থ্য বিভাগ', en: 'Health section' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    slug: 'digital-signature-maker-guide',
    path: '/guides/digital-signature-maker-guide',
    titleBn: 'ডিজিটাল স্বাক্ষর বানানো ও ব্যবহারের নিয়ম',
    titleEn: 'How to Make & Use a Digital Signature',
    crumbBn: 'ডিজিটাল স্বাক্ষর',
    category: 'tools',
    descriptionBn:
      'আঁকা বা টাইপ করা স্বাক্ষর বানিয়ে PDF-এ বসানোর নিয়ম — কোথায় ব্যবহার করা যায়, আর কেন এটি প্রত্যয়িত বা আইনি ডিজিটাল স্বাক্ষর নয়।',
    descriptionEn:
      'How to make a drawn or typed signature and place it on a PDF — where it can be used, and why it is not a certified or legal digital signature.',
    readTimeMinutes: 6,
    updatedAt: '2026-11-28',
    needsReview: [],
    links: [
      { to: '/tools/signature-maker', bn: 'স্বাক্ষর তৈরি ও পিডিএফ সাইন', en: 'Signature Maker & PDF Sign' },
      { to: '/tools/pdf-watermark', bn: 'PDF ওয়াটারমার্ক', en: 'PDF Watermark' },
      { to: '/tools/pdf-merger', bn: 'PDF একত্র করা', en: 'PDF Merger' },
      { to: '/tools/image-resizer', bn: 'ছবির আকার বদলানো', en: 'Image Resizer' },
      { to: '/guides/image-compress-resize-guide', bn: 'ছবি ছোট ও resize করার নিয়ম', en: 'How to Compress & Resize Images' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
  {
    // Lane E (22 Dec 2026): BCS written marks distribution — the
    // subject-wise split the pattern guide did not carry. Every
    // paper/marks/time figure is from BPSC's own 50th BCS written
    // schedule notices (compulsory subjects 18 Feb 2026,
    // post-related subjects 2 Mar 2026, bpsc.gov.bd), read directly
    // 22 Dec 2026. No pass rule, viva marks, dates or fees are
    // asserted — those were not in the official notices read.
    slug: 'bcs-written-marks-distribution-guide',
    path: '/guides/bcs-written-marks-distribution-guide',
    titleBn: 'বিসিএস লিখিত পরীক্ষার নম্বর বণ্টন — সাধারণ ও কারিগরি ক্যাডার',
    titleEn: 'BCS Written Exam Marks Distribution — General & Technical Cadres',
    crumbBn: 'BCS লিখিত নম্বর',
    category: 'bcs',
    descriptionBn:
      'বিসিএস লিখিত পরীক্ষার বিষয়ভিত্তিক নম্বর বণ্টন — সাধারণ ক্যাডার ৯০০, কারিগরি/পেশাগত ক্যাডার ৯০০, উভয় ক্যাডারে কোন কোন পত্র দিতে হয়, ৫০তম বিসিএসের অফিসিয়াল সময়সূচি অনুযায়ী।',
    descriptionEn:
      'BCS written examination marks distribution by subject — general cadre 900, technical/professional cadre 900, and the papers for candidates choosing both, from the official 50th BCS schedule.',
    readTimeMinutes: 6,
    updatedAt: '2026-12-22',
    needsReview: [],
    links: [
      { to: '/guides/bcs-exam-pattern-strategy-guide', bn: 'বিসিএস পরীক্ষার ধরন ও কৌশল', en: 'BCS Examination Pattern & Strategy' },
      { to: '/learn/bcs-preparation-guide', bn: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড', en: 'BCS Preliminary Preparation Guide' },
      { to: '/guides/bcs-bangla-preparation', bn: 'বিসিএস বাংলা প্রস্তুতি', en: 'BCS Bangla Preparation' },
      { to: '/guides/bcs-english-preparation', bn: 'বিসিএস ইংরেজি প্রস্তুতি', en: 'BCS English Preparation' },
      { to: '/guides/bcs-math-mental-ability', bn: 'বিসিএস গণিত ও মানসিক দক্ষতা', en: 'BCS Maths & Mental Ability' },
      { to: '/jobs/bcs', bn: 'বিসিএস প্রস্তুতি হাব', en: 'BCS preparation hub' },
      { to: '/tools/bcs-marks-calculator', bn: 'BCS নম্বর ক্যালকুলেটর', en: 'BCS Marks Calculator' },
      { to: '/guides', bn: 'সব গাইড', en: 'All guides' },
    ],
  },
];
