// Eduvelto — News tab data (2 Dec 2026, Batch 01: 8 items).
//
// Static data only — zero Firestore reads, no login, no collection,
// so NO firestore.rules change is needed for the News tab (rules
// headroom is only ~1,029 B; see ~/AGENTS.md). News updates land
// via deploys, never via Firestore writes.
//
// Every item is ORIGINAL Eduvelto writing, based on the source
// listed under it — nothing is copied from any newspaper. Each item
// carries its source link + the date Eduvelto verified it. The
// Bangla version is translated from the English original and then
// checked for natural Bangla — the pages label it as
// machine-translated-then-checked.
//
// Publish-time re-checks (2 Dec 2026, applied in this file):
// - Item 3 (medical): the final DGME circular (25 Nov 2026) IS
//   published, so the 18 Dec test date is firm, not "likely".
//   Applications 25 Nov 6:30 pm – 3 Dec 11:59 pm, fee Tk 1,000
//   (pay by 4 Dec 11:59 pm), admit cards 14–17 Dec. THREE new
//   colleges, not two — Thakurgaon, Narsingdi and Government
//   Employees Medical College (Fulbaria), 50 seats each.
// - Item 5 (DU): application closing date is 28 Nov 2026 (extended
//   from 25 Nov, per the DU portal's Special Notice). Centres:
//   Science / Arts, Law and Social Science / Business Studies in
//   Dhaka + seven other divisional cities (8 locations); IBA and
//   Fine Arts in Dhaka only.
// - Item 6 (school admission): 17–19 Dec tests are Dhaka only;
//   schools outside Dhaka test 21–23 Dec. Result (26 Dec) and
//   waiting-list (29–31 Dec) dates are draft-schedule dates only —
//   kept as "expected" with an explicit uncertainty note.
// - Weekdays verified with `date -d` (Asia/Dhaka): 1 Dec 2026 is a
//   Tuesday (items 1 + 4 said Monday in the draft — fixed), 5 Dec
//   2026 is a Saturday (item 5 said Friday — fixed), 3 Dec 2026 is
//   a Thursday (item 6 said Wednesday — fixed).
//
// Numbers here are the news content itself (dates, seat numbers,
// fees, marks) — allowed under the owner's no-numbers rule
// (1 Dec 2026), which bans displayed COUNTS/statistics only; the
// News pages never display how many items they hold.

// Batch 02 (2 Dec 2026, 8 items, 16 total):
// - Item 1 (medical): DG said on 1 Dec the 3 Dec deadline will NOT
//   be extended (live DGME page, updated 1 Dec 19:17). Second-timer
//   -3 / admitted-last-session -5 marks from the BMDC policy via
//   the same page. AFMC separate test 15 Jan 2027 (apply 29 Nov-4 Jan).
// - Item 2 (universities): DU closed 28 Nov, 248,224 applicants for
//   6,125 seats (calendar page, refreshed 29 Nov). 1 Dec 2026 is a
//   Tuesday.
// - Item 4 (NTRCA): December timing is a PLAN, not confirmed —
//   uncertainty field kept. 200,000+ vacancies from the minister's
//   18 Nov Parliament statement.
// - Item 7 (Commonwealth): 8 Dec 16:00 GMT deadline from the CSC
//   listing checked 1 Dec 2026; confirm on the official CSC page.
// - Item 8 (SSC 2027): REVISED routine of 24 Aug 2026; the first
//   routine's 7 Jan start no longer applies.
// - Weekdays verified with `date -d` (Asia/Dhaka): 31 Oct 2026 Sat,
//   3 Dec Thu, 4 Dec Fri, 5 Dec Sat, 8 Dec Tue, 18 Dec Fri,
//   14 Mar 2027 Sun, 15 Apr 2027 Thu.

export interface NewsItem {
  slug: string;
  categoryBn: string;
  categoryEn: string;
  /** ISO date of the event / source report — not the draft date. */
  date: string;
  headlineBn: string;
  headlineEn: string;
  /** Short search-result title (<=49 chars, so title + ' | Eduvelto' <= 60).
      Headline stays the on-page H1; omit when the headline already fits. */
  seoTitleBn?: string;
  seoTitleEn?: string;
  summaryBn: string;
  summaryEn: string;
  /** Full story paragraphs (2–3 per item). */
  storyBn: string[];
  storyEn: string[];
  /** What is uncertain / what may change. Shown honestly. */
  uncertaintyBn?: string;
  uncertaintyEn?: string;
  sourceNameBn: string;
  sourceNameEn: string;
  sourceUrl: string;
  /** ISO date Eduvelto last verified this item against its source. */
  verifiedDate: string;
}

export const NEWS_HUB_PATH = '/news';

export function newsPath(slug: string): string {
  return `${NEWS_HUB_PATH}/${slug}`;
}

export const NEWS_ITEMS: NewsItem[] = [
  {
    slug: 'hsc-supplementary-exams-begin-2026',
    categoryBn: 'পরীক্ষার ফল',
    categoryEn: 'Exam Results',
    date: '2026-12-01',
    headlineBn: 'বাংলাদেশে প্রথমবার এইচএসসি সম্পূরক পরীক্ষা শুরু',
    headlineEn: 'HSC Supplementary Exams Begin for the First Time in Bangladesh',
    seoTitleBn: 'প্রথমবার এইচএসসি সম্পূরক পরীক্ষা শুরু',
    seoTitleEn: 'HSC Supplementary Exams Begin in Bangladesh',
    summaryBn:
      'দেশের ইতিহাসে প্রথমবারের মতো এইচএসসি পরীক্ষায় এক বা দুই বিষয়ে অকৃতকার্য শিক্ষার্থীরা পুরো এক বছর অপেক্ষা না করে এক মাসের মধ্যেই আবার পরীক্ষা দিতে পারছে। মোট ৩,৬৫,৯১১ জন পরীক্ষার্থী ১ থেকে ১৫ ডিসেম্বর ২০২৬ পর্যন্ত সম্পূরক পরীক্ষায় অংশ নিচ্ছে।',
    summaryEn:
      'For the first time in the country\u2019s history, students who failed the HSC examination in one or two subjects can retake them within a month instead of waiting a full year. A total of 365,911 candidates are sitting the supplementary examinations, which run from 1 to 15 December 2026.',
    storyBn: [
      'বাংলাদেশের ইতিহাসে প্রথমবারের মতো উচ্চমাধ্যমিক সার্টিফিকেট (এইচএসসি) পরীক্ষায় অকৃতকার্য শিক্ষার্থীদের আরেকটি সুযোগের জন্য পুরো এক বছর অপেক্ষা করতে হচ্ছে না। এইচএসসি ও সমমান সম্পূরক পরীক্ষা সারা দেশে মঙ্গলবার, ১ ডিসেম্বর ২০২৬ থেকে শুরু হয়েছে এবং ১৫ ডিসেম্বর পর্যন্ত চলবে।',
      'মোট ৩,৬৫,৯১১ জন পরীক্ষার্থী এই পরীক্ষার ফরম পূরণ করেছে। এই বছরের এইচএসসি পরীক্ষায় যারা সর্বোচ্চ দুটি বিষয়ে অকৃতকার্য হয়েছে, তারাই সম্পূরক পরীক্ষায় অংশ নিতে পারবে — এ বছরের ফল প্রকাশিত হয়েছিল ৩১ অক্টোবর। যারা পাস করবে, তারা এক বছর না হারিয়ে উচ্চশিক্ষায় ভর্তির জন্য আবেদন করতে পারবে। এ বছর ১১টি শিক্ষা বোর্ডের অধীনে ১২,৪০,৭৯৮ জন পরীক্ষার্থী পরীক্ষায় বসেছিল, তাদের মধ্যে ৬,৪৬,৬৮৫ জন পাস করেছে। আরও ২,৯৮,০৪০ জন এক বিষয়ে এবং ১,২৪,৮৬৫ জন দুই বিষয়ে অকৃতকার্য হয়েছে — এরাই সম্পূরক পরীক্ষার জন্য যোগ্য।',
      'সম্পূরক পরীক্ষার ফল ৩১ ডিসেম্বরের মধ্যে প্রকাশিত হওয়ার কথা। পরীক্ষার্থীদের পরীক্ষার কমপক্ষে পাঁচ দিন আগে নিজ প্রতিষ্ঠানের প্রধানের কাছ থেকে প্রবেশপত্র সংগ্রহ করতে হবে, পরীক্ষা শুরুর কমপক্ষে ৩০ মিনিট আগে আসন গ্রহণ করতে হবে এবং ওএমআর ফরমে রোল নম্বর, রেজিস্ট্রেশন নম্বর ও বিষয় কোড সঠিকভাবে লিখতে হবে। যারা সংশোধিত ফলের অপেক্ষায় আছে, তাদের মনে রাখতে হবে যে সম্পূরক পরীক্ষার ফল প্রকাশের আগেই বেশ কয়েকটি বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষা হয়ে যাবে। তাই আবেদন করার আগে প্রতিটি বিশ্ববিদ্যালয়ের যোগ্যতার নিয়ম যাচাই করে নেওয়া উচিত।',
    ],
    storyEn: [
      'For the first time in Bangladesh\u2019s history, students who failed the Higher Secondary Certificate (HSC) examination do not have to wait a full year for another chance. The HSC and equivalent supplementary examinations began across the country on Tuesday, 1 December 2026, and will continue until 15 December.',
      'A total of 365,911 candidates have completed form fill-up for the examinations. The supplementary round is open to students who failed in no more than two subjects in this year\u2019s HSC examinations, whose results were published on 31 October. Candidates who pass will be able to seek admission to higher education without losing an academic year. Of the 1,240,798 candidates who sat this year\u2019s examinations under 11 education boards, 646,685 passed. A further 298,040 students failed in one subject and 124,865 failed in two subjects — and it is these students who are eligible for the supplementary examinations.',
      'The results of the supplementary examinations are expected by 31 December. Candidates must collect their admit cards from the heads of their institutions at least five days before the examination, take their seats at least 30 minutes before it begins, and enter their roll number, registration number and subject code correctly on the OMR form. Students awaiting their revised results should note that several university admission tests fall before the supplementary results are published, so they should check each university\u2019s eligibility rules before applying.',
    ],
    sourceNameBn: 'ডেইলি মর্নিং টাইমস',
    sourceNameEn: 'Daily Morning Times',
    sourceUrl: 'https://dailymorningtimes.com/hsc-supplementary-exams-begin-today-over-365000-candidates/',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'hsc-reassessment-results-2026',
    categoryBn: 'পরীক্ষার ফল',
    categoryEn: 'Exam Results',
    date: '2026-11-23',
    headlineBn: 'পুনর্নিরীক্ষণে ৫,৫৪৮ এইচএসসি শিক্ষার্থী পাস, আরও ১,৬২০ জন পেল জিপিএ-৫',
    headlineEn: '5,548 HSC Students Pass After Reassessment, 1,620 More Get GPA-5',
    seoTitleBn: 'পুনর্নিরীক্ষণে এইচএসসিতে পাস ৫,৫৪৮ জন',
    seoTitleEn: '5,548 HSC Students Pass After Reassessment',
    summaryBn:
      '২৩ নভেম্বর ২০২৬ প্রকাশিত সংশোধিত এইচএসসি ফলে ২৩,১৪৫ জন শিক্ষার্থীর ফল বদলেছে। পরীক্ষায় অকৃতকার্য ৫,৫৪৮ জন শিক্ষার্থী এখন পাস করেছে এবং উত্তরপত্র পুনর্নিরীক্ষণের পর আরও ১,৬২০ জন জিপিএ-৫ পেয়েছে।',
    summaryEn:
      'The revised HSC results, published on 23 November 2026, changed the results of 23,145 students. A total of 5,548 students who had failed the examination have now passed, and another 1,620 students have received GPA-5 after their answer scripts were rechecked.',
    storyBn: [
      '২০২৬ সালের উচ্চমাধ্যমিক সার্টিফিকেট (এইচএসসি) পরীক্ষায় অকৃতকার্য ৫,৫৪৮ জন শিক্ষার্থী উত্তরপত্র পুনর্নিরীক্ষণের পর পাস করেছে। আরও ১,৬২০ জন শিক্ষার্থী জিপিএ-৫ পেয়েছে এবং মোট ২৩,১৪৫ জন পরীক্ষার্থীর ফল বদলেছে।',
      'সংশোধিত ফল প্রকাশিত হয় সোমবার, ২৩ নভেম্বর — মূল ফল ঘোষণার এক মাসেরও কম সময় পর। শিক্ষা বোর্ডের পরিসংখ্যান অনুযায়ী, ২,৯১,২১১ জন শিক্ষার্থী বিভিন্ন বিষয়ের ১০,৮৭,৪১৬টি উত্তরপত্র পুনর্নিরীক্ষণের জন্য আবেদন করেছিল। তাদের মধ্যে ২৩,১৪৫ জনের ফল বদলেছে — যা মোট আবেদনকারীর ৭.৯৫ শতাংশ। নয়টি সাধারণ শিক্ষা বোর্ডে ২,৬১,৮৮৯ জন আবেদনকারী ১০,১৯,৭৮০টি উত্তরপত্র জমা দিয়েছিল। তাদের মধ্যে ১৯,৭১০ জনের ফল বদলেছে, অর্থাৎ ৭.৫৩ শতাংশ। এর মধ্যে ৩,১৮২ জন অকৃতকার্য থেকে পাস করেছে এবং ১,৪১১ জন জিপিএ-৫ পেয়েছে।',
      'সাধারণ বোর্ডগুলোর মধ্যে ময়মনসিংহ বোর্ডে ফল বদলের হার সবচেয়ে বেশি — ১৪.১৪ শতাংশ। ঢাকা বোর্ডে আবেদনকারীর সংখ্যা সবচেয়ে বেশি ছিল: ৮১,৭৯৪ জন শিক্ষার্থী ৩,৩৫,৮৮১টি উত্তরপত্র পুনর্নিরীক্ষণের আবেদন করেছিল; তাদের মধ্যে ৫,৮৫৩ জনের ফল বদলেছে। বাংলাদেশ কারিগরি শিক্ষা বোর্ডে ফল বদলের হার ছিল ১৩.২৩ শতাংশ। ৩১ অক্টোবর প্রকাশিত মূল এইচএসসি ফলে সামগ্রিক পাসের হার ছিল ৫২.১২ শতাংশ — ২০০৪ সালের পর সর্বনিম্ন — এবং জিপিএ-৫ পেয়েছিল ৪০,০৮৪ জন, আগের বছরের ৬৯,০৯৭ জনের তুলনায় কম। শিক্ষার্থীরা তাদের সংশোধিত ফল অফিসিয়াল ওয়েবসাইট eboardresults.com-এ অথবা এসএমএসের মাধ্যমে দেখতে পারবে।',
    ],
    storyEn: [
      'A total of 5,548 students who failed the 2026 Higher Secondary Certificate (HSC) examinations have passed following the reassessment of their answer scripts. Another 1,620 students have received GPA-5, while the results of 23,145 candidates have changed.',
      'The revised results were published on Monday, 23 November, less than a month after the original results were announced on 30 October. According to education board statistics, 291,211 students applied for the reassessment of 1,087,416 answer scripts across different subjects. Results changed for 23,145 students — 7.95 per cent of all applicants. Among the nine general education boards, 261,889 applicants submitted 1,019,780 answer scripts for reassessment. Results changed for 19,710 students, or 7.53 per cent. Of them, 3,182 moved from failing to passing, while 1,411 received GPA-5.',
      'The Mymensingh Board recorded the highest rate of changes among the general boards, at 14.14 per cent. The Dhaka Board had the highest number of applicants, with 81,794 students seeking reassessment of 335,881 answer scripts; results changed for 5,853 of them. The Bangladesh Technical Education Board recorded a 13.23 per cent change rate. The original HSC results, published on 31 October, showed an overall pass rate of 52.12 per cent — the lowest since 2004 — with 40,084 students receiving GPA-5, down from 69,097 in the previous year. Students can check their revised results on the official web-based result system at eboardresults.com or by SMS.',
    ],
    sourceNameBn: 'বিডি রিপোর্ট',
    sourceNameEn: 'BD Report',
    sourceUrl: 'https://www.bd-report.com/article/details/homeland/5548-hsc-students-pass-after-reassessment-1620-get-gpa-5',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'medical-admission-test-18-december-2026',
    categoryBn: 'ভর্তি',
    categoryEn: 'Admissions',
    date: '2026-11-29',
    headlineBn: 'মেডিকেল ভর্তি পরীক্ষা ১৮ ডিসেম্বর; এইচএসসি পুনঃপরীক্ষার্থীরা বাদ পড়তে পারে',
    headlineEn: 'Medical Admission Test Set for 18 December; HSC Retake Students May Miss Out',
    seoTitleBn: 'মেডিকেল ভর্তি পরীক্ষা ১৮ ডিসেম্বর',
    seoTitleEn: 'Medical Admission Test on 18 December 2026',
    summaryBn:
      '২০২৬-২৭ শিক্ষাবর্ষের এমবিবিএস ও বিডিএস ভর্তি পরীক্ষা ১৮ ডিসেম্বর ২০২৬ অনুষ্ঠিত হবে বলে জানিয়েছে স্বাস্থ্য শিক্ষা অধিদপ্তর। অনলাইন আবেদন ২৫ নভেম্বর থেকে ৩ ডিসেম্বর পর্যন্ত চলবে, তবে এইচএসসি সম্পূরক পরীক্ষায় অংশ নেওয়া শিক্ষার্থীরা সময়মতো যোগ্যতার শর্ত পূরণ করতে নাও পারে।',
    summaryEn:
      'The MBBS and BDS admission tests for the 2026-27 session will be held on 18 December 2026, the Directorate General of Medical Education has said. Online applications run from 25 November to 3 December, but students sitting the HSC supplementary examinations may not meet the eligibility requirements in time.',
    storyBn: [
      '২০২৬-২৭ শিক্ষাবর্ষের মেডিকেল ও ডেন্টাল ভর্তি পরীক্ষা ১৮ ডিসেম্বর অনুষ্ঠিত হবে — এই সময়সূচির কারণে এক বা দুই বিষয়ে পুনঃপরীক্ষা দিতে হওয়া এইচএসসি শিক্ষার্থীরা বাদ পড়তে পারে। স্বাস্থ্য শিক্ষা অধিদপ্তরের (ডিজিএমই) মহাপরিচালক অধ্যাপক নাজমুল হোসাইন জানিয়েছেন, ভর্তি বিজ্ঞপ্তি ২৫ নভেম্বর প্রকাশিত হয়েছে এবং পরীক্ষার তারিখ নিশ্চিত করা হয়েছে। মেডিকেল ও ডেন্টাল কলেজে ভর্তির প্রক্রিয়া সাধারণত পরীক্ষার প্রায় এক মাস আগে শুরু হয়। এমবিবিএস ও বিডিএস পরীক্ষার অনলাইন আবেদন ২৫ নভেম্বর সন্ধ্যা ৬:৩০-এ শুরু হয়েছে এবং ৩ ডিসেম্বর রাত ১১:৫৯-এ শেষ হবে; আবেদন ফি ১,০০০ টাকা, যা ৪ ডিসেম্বর রাত ১১:৫৯-এর মধ্যে জমা দিতে হবে। প্রবেশপত্র পাওয়া যাবে ১৪ থেকে ১৭ ডিসেম্বর।',
      'এ বছরের উচ্চমাধ্যমিক পরীক্ষায় এক বা দুই বিষয়ে অকৃতকার্য শিক্ষার্থীরা ১ ডিসেম্বর থেকে সম্পূরক পরীক্ষা দিচ্ছে এবং তাদের ফল ৩১ ডিসেম্বরের মধ্যে প্রকাশিত হওয়ার কথা। মেডিকেল ভর্তির প্রক্রিয়া সেই ফল প্রকাশের অনেক আগেই শুরু হয়ে যাবে বলে সংশোধিত ফলের অপেক্ষায় থাকা শিক্ষার্থীরা ভর্তি পরীক্ষার যোগ্যতার শর্ত পূরণ করতে নাও পারে। কর্মকর্তারা জানিয়েছেন, তাদের যোগ্যতা নিয়ে সিদ্ধান্ত নেবে স্বাস্থ্য মন্ত্রণালয়।',
      '২০২৬-২৭ শিক্ষাবর্ষের ভর্তি প্রক্রিয়ায় ঠাকুরগাঁও, নরসিংদী ও ঢাকার ফুলবাড়িয়ার সরকারি কর্মচারী মেডিকেল কলেজ — তিনটি নতুন সরকারি মেডিকেল কলেজ যুক্ত হবে। কর্মকর্তারা জানিয়েছেন, প্রতিটিতে ৫০টি করে আসন থাকবে — মোট ১৫০টি নতুন আসন। অফিসিয়াল বিজ্ঞপ্তি জারির আগে মেডিকেল ও ডেন্টাল আসন সংখ্যা নিয়ে স্বাস্থ্য মন্ত্রণালয়ে একটি বৈঠক হওয়ার কথা ছিল। ডিজিএমই প্রথমে ৪ ডিসেম্বর সম্মিলিত মেডিকেল ও ডেন্টাল ভর্তি পরীক্ষা নেওয়ার পরিকল্পনা করেছিল, পরে সেই তারিখ বদলানো হয়। আবেদনের আগে প্রার্থীদের চূড়ান্ত তারিখ, যোগ্যতার নিয়ম ও আসন সংখ্যার জন্য ডিজিএমইর অফিসিয়াল বিজ্ঞপ্তি দেখে নেওয়া উচিত।',
    ],
    storyEn: [
      'The medical and dental admission tests for the 2026-27 academic session will be held on 18 December, a timeline that could leave out HSC students who need to retake one or two subjects. Professor Nazmul Hosain, director general of the Directorate General of Medical Education (DGME), said the admission circular was published on 25 November, confirming the test date. Online applications for the MBBS and BDS tests opened at 6:30 pm on 25 November and close at 11:59 pm on 3 December, with an application fee of Tk 1,000, which must be paid by 11:59 pm on 4 December. Admit cards will be available from 14 to 17 December.',
      'Students who failed one or two subjects in this year\u2019s Higher Secondary Certificate examinations are sitting supplementary examinations from 1 December, and their results are expected by 31 December. Because the medical admission process starts well before those results are published, students awaiting their revised results may not meet the eligibility requirements for the admission tests. Officials said the decision on their eligibility rests with the health ministry.',
      'Three new government medical colleges — in Thakurgaon, Narsingdi and Fulbaria, Dhaka (Government Employees Medical College) — will be included in the admission process for the 2026-27 session. Each will have 50 seats, officials said, adding 150 new seats in total. The DGME had initially planned to hold the combined medical and dental admission tests on 4 December, but that date was changed. Candidates should check the official DGME notice for the final date, eligibility rules and seat numbers before applying.',
    ],
    sourceNameBn: 'ডিজিএমই ভর্তি বিজ্ঞপ্তি ২০২৬-২৭',
    sourceNameEn: 'DGME Admission Circular 2026-27',
    sourceUrl: 'https://students.bd/en/notice/mbbs-bds-admission-circular-2026-2027-bangladesh',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'buet-admission-circular-2026-27',
    categoryBn: 'ভর্তি',
    categoryEn: 'Admissions',
    date: '2026-12-01',
    headlineBn: 'বুয়েটে ১,৩০৯ আসনে আবেদন শুরু; ভর্তি পরীক্ষা ১ ফেব্রুয়ারি',
    headlineEn: 'BUET Opens Applications for 1,309 Seats; Admission Test on 1 February',
    seoTitleBn: 'বুয়েটে ১,৩০৯ আসনে ভর্তি আবেদন শুরু',
    seoTitleEn: 'BUET Admission: Applications for 1,309 Seats',
    summaryBn:
      'বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয় (বুয়েট) ২০২৬-২৭ শিক্ষাবর্ষের স্নাতক ভর্তির বিজ্ঞপ্তি প্রকাশ করেছে। অনলাইন আবেদন ১ ডিসেম্বর ২০২৬ শুরু হয়েছে এবং ৭ জানুয়ারি ২০২৭ শেষ হবে; ভর্তি পরীক্ষা হবে ১ ফেব্রুয়ারি ২০২৭।',
    summaryEn:
      'The Bangladesh University of Engineering and Technology has published its undergraduate admission circular for the 2026-27 session. Online applications opened on 1 December 2026 and close on 7 January 2027, and the admission test will be held on 1 February 2027.',
    storyBn: [
      'বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয় (বুয়েট) ২০২৬-২০২৭ শিক্ষাবর্ষের স্নাতক ভর্তির বিজ্ঞপ্তি প্রকাশ করেছে। অনলাইন আবেদন মঙ্গলবার, ১ ডিসেম্বর ২০২৬ সকাল ১০টায় শুরু হয়েছে এবং বৃহস্পতিবার, ৭ জানুয়ারি ২০২৭ বিকেল ৩টায় শেষ হবে।',
      'নতুন শিক্ষাবর্ষে বুয়েটের ১৪টি বিভাগে মোট ১,৩০৯টি আসন রয়েছে। আবেদনকারীরা ৮ জানুয়ারি ২০২৭ পর্যন্ত আবেদন ফি জমা দিতে পারবে। যোগ্য প্রার্থীদের সংক্ষিপ্ত তালিকা প্রকাশিত হবে ১৬ জানুয়ারি ২০২৭ এবং ভর্তি পরীক্ষা হবে সোমবার, ১ ফেব্রুয়ারি ২০২৭। বিভিন্ন গ্রুপের আবেদনকারীদের জন্য আবেদন ফি ১,৫০০ টাকা ও ২,০০০ টাকা। বিজ্ঞপ্তি অনুযায়ী, বুয়েট ভর্তি পরীক্ষার জন্য ১০,০০০ জন প্রার্থীকে সংক্ষিপ্ত তালিকাভুক্ত করবে এবং ২০২৬-২৭ শিক্ষাবর্ষে জিপিএ-৫-এর শর্ত বহাল রাখা হয়েছে। ভর্তি পরীক্ষা (মডিউল এ) ১ ফেব্রুয়ারি সকাল ৯টা থেকে দুপুর ১২টা পর্যন্ত অনুষ্ঠিত হবে।',
      'আবেদন শুধুমাত্র অনলাইনে করতে হবে, বুয়েটের অফিসিয়াল ওয়েবসাইট buet.ac.bd-এর মাধ্যমে। বিজ্ঞপ্তিতে সতর্ক করা হয়েছে, ৭ জানুয়ারি বিকেল ৩টার পর কোনো নতুন আবেদন শুরু করা যাবে না এবং সেদিন বিকেল ৫টায় অনলাইন আবেদন প্রক্রিয়া পুরোপুরি বন্ধ হয়ে যাবে। বিভাগভিত্তিক যোগ্যতা, গ্রহণযোগ্য ক্যালকুলেটরের তালিকা ও পরীক্ষার নিয়ম জানতে প্রার্থীদের বুয়েটের ওয়েবসাইটে ১২ পৃষ্ঠার পূর্ণ বিজ্ঞপ্তিটি পড়া উচিত। প্রশ্ন থাকলে বিশ্ববিদ্যালয়ের স্নাতক ভর্তি অফিসে ugadmission@buet.ac.bd-এ যোগাযোগ করা যাবে।',
    ],
    storyEn: [
      'The Bangladesh University of Engineering and Technology (BUET) has published its undergraduate admission circular for the 2026-2027 academic session. Online applications opened on Tuesday, 1 December 2026, at 10:00 am and will close on Thursday, 7 January 2027, at 3:00 pm.',
      'BUET has a total of 1,309 seats for the new academic session across 14 departments. Applicants can pay the application fee until 8 January 2027. The eligible shortlist will be published on 16 January 2027, and the admission test will take place on Monday, 1 February 2027. The application fees are Tk 1,500 and Tk 2,000 for different groups of applicants. According to the circular, BUET will shortlist 10,000 candidates for the admission test, and the GPA-5 threshold has been kept for the 2026-27 session. The admission test (Module A) is scheduled from 9:00 am to 12:00 noon on 1 February.',
      'Applications must be submitted online only, through the official BUET website at buet.ac.bd. The circular warns that no new application can be started after 3:00 pm on 7 January, and the online application process shuts down completely at 5:00 pm that day. Candidates should read the full 12-page circular on the BUET website for department-wise eligibility requirements, the list of acceptable calculators and the examination rules. For questions, the university\u2019s undergraduate admission office can be reached at ugadmission@buet.ac.bd.',
    ],
    sourceNameBn: 'বুয়েট ভর্তি বিজ্ঞপ্তি ২০২৬-২৭',
    sourceNameEn: 'BUET Admission Circular 2026-27',
    sourceUrl: 'https://myresult.bd/buet-admission-circular-2026-27-99300/',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'dhaka-university-admission-tests-december-2026',
    categoryBn: 'ভর্তি',
    categoryEn: 'Admissions',
    date: '2026-12-05',
    headlineBn: 'ঢাকা বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষা শুরু ৫ ডিসেম্বর',
    headlineEn: 'Dhaka University Admission Tests Begin on 5 December',
    seoTitleBn: 'ঢাকা বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষা শুরু',
    seoTitleEn: 'Dhaka University Admission Tests Begin',
    summaryBn:
      'ঢাকা বিশ্ববিদ্যালয়ের ২০২৬-২৭ শিক্ষাবর্ষের ভর্তি পরীক্ষা শুরু হচ্ছে ৫ ডিসেম্বর ২০২৬ আইবিএ ইউনিট দিয়ে। এরপর বিজ্ঞান ইউনিট ১২ ডিসেম্বর, কলা, আইন ও সামাজিক বিজ্ঞান ১৯ ডিসেম্বর, চারুকলা ২২ ডিসেম্বর এবং ব্যবসায় শিক্ষা ২৬ ডিসেম্বর। বিজ্ঞান, কলা ও ব্যবসায় শিক্ষার পরীক্ষা হবে ঢাকা ও আরও সাতটি বিভাগীয় শহরে; আইবিএ ও চারুকলা শুধু ঢাকায়।',
    summaryEn:
      'Dhaka University\u2019s admission tests for the 2026-27 session begin with the IBA unit on 5 December 2026, followed by the Science unit on 12 December, Arts, Law and Social Science on 19 December, Fine Arts on 22 December and Business Studies on 26 December. The Science, Arts and Business Studies tests will be held in Dhaka and seven other divisional cities; the IBA and Fine Arts tests will be held in Dhaka only.',
    storyBn: [
      'ঢাকা বিশ্ববিদ্যালয়ের ২০২৬-২৭ শিক্ষাবর্ষের ভর্তি পরীক্ষা এই সপ্তাহে শুরু হচ্ছে। আইবিএ ইউনিটের পরীক্ষা শনিবার, ৫ ডিসেম্বর ২০২৬; এরপর বিজ্ঞান ইউনিট ১২ ডিসেম্বর, কলা, আইন ও সামাজিক বিজ্ঞান ইউনিট ১৯ ডিসেম্বর, চারুকলা ইউনিট ২২ ডিসেম্বর এবং ব্যবসায় শিক্ষা ইউনিট ২৬ ডিসেম্বর অনুষ্ঠিত হবে।',
      'পাঁচটি ইউনিটের অনলাইন আবেদন ১১ নভেম্বর ২০২৬ শুরু হয়েছিল এবং ২৮ নভেম্বর শেষ হয়েছে — সময়সীমা ২৫ নভেম্বর থেকে তিন দিন বাড়ানো হয়েছিল। বিজ্ঞান, কলা, আইন ও সামাজিক বিজ্ঞান এবং ব্যবসায় শিক্ষা ইউনিটের পরীক্ষা হবে আটটি জায়গায় — ঢাকা, চট্টগ্রাম, রাজশাহী, খুলনা, সিলেট, রংপুর, বরিশাল ও ময়মনসিংহ। আইবিএ ও চারুকলা ইউনিটের পরীক্ষা শুধু ঢাকায় হবে। যোগ্যতা, নম্বর বণ্টন ও ফির পূর্ণ বিবরণ বিশ্ববিদ্যালয়ের ভর্তি বিজ্ঞপ্তিতে রয়েছে। প্রথম বর্ষের ক্লাস শুরু হওয়ার কথা ২৮ মার্চ ২০২৭।',
      'ডিসেম্বরের এই সময়সূচি কিছুদিন অনিশ্চিত ছিল। ৯ নভেম্বর বিশ্ববিদ্যালয় মঞ্জুরি কমিশন ঘোষণা করেছিল যে পাবলিক বিশ্ববিদ্যালয়গুলো ৩১ ডিসেম্বর ২০২৬-এর পর ভর্তি কার্যক্রম শুরু করবে — আবেদন জানুয়ারি ২০২৭ থেকে এবং পরীক্ষা ফেব্রুয়ারি থেকে। ঢাকা বিশ্ববিদ্যালয় জানিয়েছিল, তারা ঘোষিত ডিসেম্বরের সময়সূচিই বহাল রাখবে। ২৩ নভেম্বর ২০২৬ সুপ্রিম কোর্টের আপিল বিভাগ হাইকোর্টের সেই আদেশ স্থগিত করে, যে আদেশে ৩১ ডিসেম্বর ২০২৬ পর্যন্ত পাবলিক বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষা স্থগিত করা হয়েছিল। এর ফলে বিশ্ববিদ্যালয়গুলো নিজ নিজ সময়সূচি অনুযায়ী পরীক্ষা নিতে পারছে। কিছু বিশ্ববিদ্যালয় ইতিমধ্যে তাদের পরীক্ষার তারিখ বদলেছে, তাই যাতায়াত বা ফি দেওয়ার আগে প্রার্থীদের প্রতিটি বিশ্ববিদ্যালয়ের অফিসিয়াল ওয়েবসাইটে সর্বশেষ তারিখ দেখে নেওয়া উচিত।',
    ],
    storyEn: [
      'Dhaka University\u2019s admission tests for the 2026-27 academic session begin this week. The IBA unit test is scheduled for Saturday, 5 December 2026, followed by the Science unit on 12 December, the Arts, Law and Social Science unit on 19 December, the Fine Arts unit on 22 December and the Business Studies unit on 26 December.',
      'Online applications for the five units opened on 11 November 2026 and closed on 28 November, after the deadline was extended by three days from 25 November. The Science, Arts, Law and Social Science and Business Studies tests will be held in eight locations — Dhaka, Chattogram, Rajshahi, Khulna, Sylhet, Rangpur, Barishal and Mymensingh. The IBA and Fine Arts tests will be held in Dhaka only. Full details on eligibility, mark distribution and fees are in the university\u2019s admission circular. First-year classes are scheduled to begin on 28 March 2027.',
      'The December schedule was in doubt for a time. On 9 November, the University Grants Commission announced that public universities would start admission activities only after 31 December 2026, with applications from January 2027 and tests from February. Dhaka University said it would keep its announced December schedule. On 23 November 2026, the Appellate Division of the Supreme Court stayed a High Court order that had suspended public university admission tests until 31 December 2026, clearing the way for universities to hold their tests on their own schedules. Some universities have already rescheduled their tests, so candidates should follow the official website of each university for the latest dates before they travel or pay any fee.',
    ],
    sourceNameBn: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি পোর্টাল',
    sourceNameEn: 'University of Dhaka Admission Portal',
    sourceUrl: 'https://admission.eis.du.ac.bd/en/408b7c8ad06e4d9954fa2d948a01f508',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'government-school-admission-2027',
    categoryBn: 'ভর্তি',
    categoryEn: 'Admissions',
    date: '2026-12-03',
    headlineBn: 'সরকারি স্কুলে ভর্তি ২০২৭: আবেদন শেষ, লটারি ১৫ ডিসেম্বর বিকেল ৩টায়',
    headlineEn: 'Government School Admission 2027: Applications Closed, Lottery at 3 pm on 15 December',
    seoTitleBn: 'সরকারি স্কুলে ভর্তি ২০২৭: লটারি ১৫ ডিসেম্বর',
    seoTitleEn: 'Govt School Admission 2027: Lottery 15 Dec',
    summaryBn:
      '২০২৭ শিক্ষাবর্ষে সরকারি স্কুলে ভর্তির অনলাইন আবেদন শেষ হয়েছে ১১ ডিসেম্বর ২০২৬। প্রথম শ্রেণির ডিজিটাল লটারি ১৫ ডিসেম্বর বিকেল ৩টায়, প্রবেশপত্র ১৪ ডিসেম্বর দুপুর ২টা থেকে, আর ঢাকায় দ্বিতীয় থেকে নবম শ্রেণির লিখিত পরীক্ষা ১৭ থেকে ১৯ ডিসেম্বর।',
    summaryEn:
      'Online applications for admission to government schools for the 2027 academic year closed on 11 December 2026. The Class 1 digital lottery is at 3:00 pm on 15 December, admit cards are available from 2:00 pm on 14 December, and written tests for Classes 2 to 9 in Dhaka take place from 17 to 19 December.',
    storyBn: [
      '২০২৭ শিক্ষাবর্ষে সরকারি স্কুলে ভর্তির অনলাইন আবেদন ৩ ডিসেম্বর ২০২৬ শুরু হয়ে ১১ ডিসেম্বর শেষ হয়েছে — নতুন আবেদন আর নেওয়া হচ্ছে না। আবেদন হয়েছিল কেন্দ্রীয় জিএসএ পোর্টাল gsa.teletalk.com.bd-এর মাধ্যমে, যেখানে প্রথম থেকে নবম শ্রেণি পর্যন্ত সরকারি স্কুলের ভর্তি হয়। ২য় থেকে ৯ম শ্রেণির প্রবেশপত্র পাওয়া যাচ্ছে ১৪ ডিসেম্বর দুপুর ২টা থেকে একই পোর্টালে।',
      'প্রথম শ্রেণির ডিজিটাল লটারি হবে ১৫ ডিসেম্বর ২০২৬ বিকেল ৩টায়, শিক্ষা মন্ত্রণালয়ের সভাকক্ষে — সরকারি ও বেসরকারি উভয় ধরনের স্কুলের জন্য। লটারি কেন্দ্রীয়ভাবে পরিচালনা করে মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (ডিএসএইচই)। ঢাকায় সরকারি স্কুলের দ্বিতীয় থেকে নবম শ্রেণির লিখিত পরীক্ষা হবে ১৭ থেকে ১৯ ডিসেম্বর — গ্রুপ এ-র পরীক্ষা ১৭ ডিসেম্বর, গ্রুপ বি ১৮ ডিসেম্বর এবং গ্রুপ সি ১৯ ডিসেম্বর। ঢাকার বাইরে একই জেলা সদর বা উপজেলার সব সরকারি স্কুলে একই দিনে পরীক্ষা হবে — ১৭ থেকে ২৬ ডিসেম্বরের মধ্যে স্থানীয় কমিটির ঠিক করা দিনে। দ্বিতীয় থেকে পঞ্চম শ্রেণির পরীক্ষা ৫০ নম্বরের — বাংলা ১৫, ইংরেজি ১৫ ও গণিত ২০ — সময় এক ঘণ্টা। ষষ্ঠ থেকে নবম শ্রেণির পরীক্ষা ১০০ নম্বরের — বাংলা ৩০, ইংরেজি ৩০ ও গণিত ৪০ — সময় দুই ঘণ্টা। আবেদন ফি প্রথম শ্রেণির জন্য সর্বোচ্চ ১১০ টাকা এবং দ্বিতীয় থেকে নবম শ্রেণির জন্য সর্বোচ্চ ২৫০ টাকা।',
      'সরকারি স্কুলের দ্বিতীয় থেকে নবম শ্রেণির ফল ২৬ ডিসেম্বর প্রকাশিত হওয়ার কথা; অপেক্ষমাণ তালিকার ভর্তি ২৯ থেকে ৩১ ডিসেম্বর। নতুন শিক্ষাবর্ষ শুরু হবে ১ জানুয়ারি ২০২৭। ফল দেখা যাবে জিএসএ পোর্টালে আবেদনকারীর ইউজার আইডি ও পাসওয়ার্ড দিয়ে, অথবা এসএমএসে — টেলিটক নম্বর থেকে ১৬২২২-এ "GSA Result [User ID]" লিখে পাঠাতে হবে। মেধা ও অপেক্ষমাণ তালিকা ডিএসএইচই ও স্কুলের ওয়েবসাইট এবং স্কুলের নোটিশ বোর্ডেও প্রকাশ করা হয়।',
    ],
    storyEn: [
      'Online applications for admission to government schools for the 2027 academic year opened on 3 December 2026 and closed on 11 December — no new applications are being taken. Applications were submitted through the central GSA portal at gsa.teletalk.com.bd, which covers government schools for Classes 1 to 9. Admit cards for Classes 2 to 9 are available from 2:00 pm on 14 December on the same portal.',
      'The Class 1 digital lottery will be held on 15 December 2026 at 3:00 pm in the Ministry of Education conference room, covering both government and non-government schools. The lottery is conducted centrally by the Directorate of Secondary and Higher Education (DSHE). Written tests for government school Classes 2 to 9 in Dhaka will be held from 17 to 19 December. In Dhaka city, Group A tests are on 17 December, Group B on 18 December and Group C on 19 December; schools outside Dhaka will test on one common day per district headquarters or upazila between 17 and 26 December, fixed by the local committee. For Classes 2 to 5 the test is worth 50 marks — Bangla 15, English 15 and Mathematics 20 — in one hour. For Classes 6 to 9 it is worth 100 marks — Bangla 30, English 30 and Mathematics 40 — in two hours. The application fee is capped at Tk 110 for Class 1 and Tk 250 for Classes 2 to 9.',
      'Results for government school Classes 2 to 9 are expected on 26 December, with waiting-list admissions from 29 to 31 December. The new academic year begins on 1 January 2027. Results can be checked on the GSA portal with the applicant\u2019s user ID and password, or by SMS: send "GSA Result [User ID]" to 16222 from a Teletalk number. Merit and waiting lists are also published on the DSHE and school websites and on school notice boards.',
    ],
    uncertaintyBn:
      'ফলের তারিখ (২৬ ডিসেম্বর) ও অপেক্ষমাণ তালিকার ভর্তির তারিখ (২৯–৩১ ডিসেম্বর) খসড়া সময়সূচি থেকে নেওয়া — এগুলো সম্ভাব্য তারিখ, চূড়ান্ত ডিএসএইচই বিজ্ঞপ্তিতে এখনো নিশ্চিত হয়নি। নিশ্চিত তারিখের জন্য জিএসএ পোর্টাল দেখুন।',
    uncertaintyEn:
      'The result date (26 December) and waiting-list admission dates (29–31 December) come from the draft schedule — they are expected dates, not yet confirmed in the final DSHE notice. Check the GSA portal for the confirmed dates.',
    sourceNameBn: 'জিএসএ পোর্টাল (ডিএসএইচই)',
    sourceNameEn: 'GSA Portal (DSHE)',
    sourceUrl: 'https://gsa.teletalk.com.bd',
    verifiedDate: '2026-12-15',
  },
  {
    slug: 'stipend-programme-nearly-one-crore-students',
    categoryBn: 'বৃত্তি',
    categoryEn: 'Scholarships',
    date: '2026-11-30',
    headlineBn: 'উপবৃত্তি কর্মসূচিতে আসছে প্রায় এক কোটি শিক্ষার্থী',
    headlineEn: 'Stipend Programme to Cover Nearly One Crore Students',
    seoTitleBn: 'উপবৃত্তি পাচ্ছে প্রায় এক কোটি শিক্ষার্থী',
    seoTitleEn: 'Stipend for Nearly One Crore Students',
    summaryBn:
      'সরকারের সম্প্রসারিত উপবৃত্তি কর্মসূচিতে ২০২৬-২৭ অর্থবছরে ষষ্ঠ থেকে দ্বাদশ শ্রেণির প্রায় ৯৯.৩৪ লাখ শিক্ষার্থী আসবে — গত বছর ছিল ৬৫.২৫ লাখ। পরিবারের আয় যাই হোক, সব ছাত্রীই উপবৃত্তি পাবে; ছাত্রদের বাছাই হবে পারিবারিক অবস্থা নিয়ে ৩০টি প্রশ্নের মূল্যায়নের মাধ্যমে।',
    summaryEn:
      'The government\u2019s expanded stipend programme will cover about 99.34 lakh students in grades six to twelve in the 2026-27 fiscal year, up from 65.25 lakh last year. All female students will receive stipends regardless of family income, while male students will be selected through a 30-question assessment of family circumstances.',
    storyBn: [
      'সরকার ২০২৬-২৭ অর্থবছরে সম্প্রসারিত উপবৃত্তি কর্মসূচির আওতায় প্রায় এক কোটি শিক্ষার্থীকে আনার পরিকল্পনা করেছে। সমন্বিত উপবৃত্তি কর্মসূচির চতুর্থ সংশোধনের আওতায় সুবিধাভোগীর সংখ্যা ৯৯.৩৪ লাখে পৌঁছাবে বলে আশা করা হচ্ছে — ২০২৫-২৬ অর্থবছরের ৬৫.২৫ লাখ থেকে ৩৪.০৯ লাখ বেশি। কর্মসূচি বাস্তবায়নের আনুমানিক ব্যয় ৪,৬৯৮.৬৮ কোটি টাকা।',
      'সংশোধিত কর্মসূচির আওতায় ষষ্ঠ থেকে দ্বাদশ শ্রেণিতে পড়া সব ছাত্রী পরিবারের আর্থিক অবস্থা যাই হোক, উপবৃত্তি ও টিউশন ফি সহায়তা পাবে। ছাত্রী সুবিধাভোগীর সংখ্যা ৩৯.১৬ লাখ থেকে বেড়ে ৭৩.২২ লাখ হবে বলে আশা করা হচ্ছে। ছাত্রদের বাছাই হবে আর্থিক প্রয়োজন ও একাডেমিক মেধার ভিত্তিতে, বিদ্যমান প্রক্সি মিনস টেস্ট (পিএমটি) পদ্ধতিতে। এই পদ্ধতিতে শিক্ষার্থীরা পারিবারিক অবস্থা নিয়ে ৩০টি প্রশ্নের উত্তর দেয়। প্রতিটি উত্তরের জন্য নির্ধারিত নম্বর থাকে এবং পারিবারিক আয়-ব্যয় জরিপ ২০২২-এর ভিত্তিতে নির্ধারিত কাট-অফ স্কোরে যোগ্যতা নির্ধারণ করা হয়। প্রায় ২৬.১২ লাখ ছাত্র উপবৃত্তি পাবে বলে আশা করা হচ্ছে।',
      'আবেদন ফরমে বাবা-মায়ের শিক্ষা ও পেশা, পরিবারের বার্ষিক আয়-ব্যয়, জমির পরিমাণ, বাড়ির ধরন, টয়লেট ও স্যানিটেশন সুবিধা, বাড়িতে থাকা যন্ত্রপাতি এবং পরিবারের কোনো সদস্য মুক্তিযোদ্ধা বা জুলাই গণঅভ্যুত্থানের যোদ্ধা কিনা অথবা সরকারি সুবিধা পায় কিনা — এসব তথ্য দিতে হয়। প্রতিবন্ধী শিক্ষার্থী, তৃতীয় লিঙ্গের শিক্ষার্থী, মুক্তিযোদ্ধার সন্তান, সাবেক ছিটমহলের বাসিন্দা এবং জুলাই গণঅভ্যুত্থানে অংশ নেওয়া শিক্ষার্থীরা বিশেষ অগ্রাধিকার পাবে এবং শতভাগ উপবৃত্তি পাবে। অনলাইনে তথ্য দেওয়ার প্রক্রিয়া ২৬ নভেম্বর শুরু হয়েছে এবং ১২ ডিসেম্বর ২০২৬ রাত ১০টা পর্যন্ত চলবে।',
    ],
    storyEn: [
      'The government plans to bring nearly one crore students under its expanded stipend programme in the 2026-27 fiscal year. Under the fourth revision of the Harmonized Stipend Programme, the number of beneficiaries is expected to reach 99.34 lakh, up from 65.25 lakh in 2025-26 — an increase of 34.09 lakh students. The estimated cost of implementing the programme is Tk 4,698.68 crore.',
      'Under the revised programme, all female students studying in grades six to twelve will receive stipend and tuition fee support, regardless of their families\u2019 financial status. The number of female beneficiaries is expected to rise from 39.16 lakh to 73.22 lakh. Male students will be selected on the basis of financial need and academic merit, through the Proxy Means Test (PMT). Under this system, students provide information through 30 questions about their family circumstances. Each answer carries a set weight, and a cut-off score decides eligibility. About 26.12 lakh male students are expected to receive stipends.',
      'The application form collects details such as parents\u2019 education and occupation, family income and expenditure, land, housing, sanitation and appliances, and whether any family member is a freedom fighter or a July Uprising fighter, or receives government benefits. Students with disabilities, third-gender students, children of freedom fighters, former residents of enclaves and students who took part in the July Uprising will receive special priority and 100 per cent stipend coverage. The online information entry process began on 26 November and continues until 10:00 pm on 12 December 2026.',
    ],
    sourceNameBn: 'প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্ট',
    sourceNameEn: 'Prime Minister\u2019s Education Assistance Trust',
    sourceUrl: 'https://myresult.bd/26-lakh-boys-to-get-stipends-in-bangladesh-41730/',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'pisa-2025-east-asia-leads-global-scores-fall',
    categoryBn: 'আন্তর্জাতিক',
    categoryEn: 'International',
    date: '2026-09-08',
    headlineBn: 'পিসা ২০২৫: পূর্ব এশিয়া শীর্ষে, বিশ্বব্যাপী স্কোর সর্বনিম্নে',
    headlineEn: 'PISA 2025: East Asia Leads as Global Scores Hit Record Lows',
    seoTitleBn: 'পিসা ২০২৫: পূর্ব এশিয়া শীর্ষে',
    seoTitleEn: 'PISA 2025: East Asia Leads, Scores Fall',
    summaryBn:
      'ওইসিডির পিসা ২০২৫-এর ফল ৮ সেপ্টেম্বর ২০২৬ প্রকাশিত হয়েছে — এতে দেখা গেছে পূর্ব এশিয়ার শিক্ষাব্যবস্থা বিশ্বের বাকি অংশের চেয়ে অনেক এগিয়ে। চীনের চারটি অংশগ্রহণকারী অঞ্চল — বেইজিং, সাংহাই, জিয়াংসু ও চচিয়াং — শীর্ষে রয়েছে, সিঙ্গাপুর পড়ায় প্রথম; অন্যদিকে ওইসিডি গড় বিজ্ঞান, পড়া ও গণিতে সর্বকালের সর্বনিম্নে নেমেছে।',
    summaryEn:
      'The OECD\u2019s PISA 2025 results, published on 8 September 2026, show East Asian education systems far ahead of the rest of the world. The four participating Chinese regions of Beijing, Shanghai, Jiangsu and Zhejiang topped the assessment, with Singapore first in reading — while the OECD average fell to its lowest level on record in science, reading and mathematics.',
    storyBn: [
      'ওইসিডি ৮ সেপ্টেম্বর ২০২৬ পিসা ২০২৫-এর ফল প্রকাশ করেছে — এখন পর্যন্ত ১৫ বছর বয়সী শিক্ষার্থীদের সবচেয়ে বড় এই পরীক্ষায় ৯১টি দেশ ও অর্থনীতির প্রায় ৭,৬০,০০০ শিক্ষার্থী অংশ নিয়েছে, যা বিশ্বের প্রায় ৩ কোটি ৩০ লাখ ১৫ বছর বয়সী শিক্ষার্থীর প্রতিনিধিত্ব করে। এই মূল্যায়নে গণিত, বিজ্ঞান ও পড়ায় শিক্ষার্থীরা তাদের জ্ঞান কতটা কাজে লাগাতে পারে, তা মাপা হয়।',
      'চীনের চারটি অংশগ্রহণকারী অঞ্চল — বেইজিং, সাংহাই, জিয়াংসু ও চচিয়াং — একসাথে বিএসজেজেড (চীন) নামে গণিতে (৬১২ পয়েন্ট) ও বিজ্ঞানে (৫৯৭ পয়েন্ট) সর্বোচ্চ স্কোর করেছে; তিন বিষয়ে তাদের গড় ৫৭৮.৭ পয়েন্ট। সিঙ্গাপুর গড় ৫৫২.৭ পয়েন্ট নিয়ে দ্বিতীয় এবং পড়ায় ৫৩৫ পয়েন্ট নিয়ে বিশ্বে প্রথম। এরপর রয়েছে চীনা তাইপে (৫৩১.৩), ম্যাকাও (৫৩০.৩), জাপান (৫২২) ও দক্ষিণ কোরিয়া (৫১৬.৩); এশিয়ার বাইরে এস্তোনিয়া (৫১১.৩) সর্বোচ্চ।',
      'তবে সামগ্রিক চিত্র ততটা ইতিবাচক নয়। পিসা ২০২৫-এ বিজ্ঞান, পড়া ও গণিতে ওইসিডি গড় এখন পর্যন্ত সর্বনিম্ন পর্যায়ে নেমেছে এবং পড়ার স্কোর সর্বকালের সর্বনিম্নে পৌঁছেছে। এশিয়ার বাইরে এস্তোনিয়া ও যুক্তরাজ্যই কেবল তিনটি বিষয়েই সেরা দশে রয়েছে। র‍্যাংকিংয়ে ব্যবহৃত সামগ্রিক গড় বিশ্লেষকেরা ওইসিডির বিষয়ভিত্তিক স্কোর থেকে হিসাব করেছেন; ওইসিডি নিজে কোনো অফিসিয়াল দেশভিত্তিক র‍্যাংকিং প্রকাশ করে না। বিএসজেজেডের সংখ্যাটি মাত্র চারটি অঞ্চলের — এটি পুরো চীনের শিক্ষার্থীদের ফল হিসেবে পড়া উচিত নয়। পিসা ২০২৫-এর আরও ফল ২০২৭ সালে আসবে: এপ্রিলে ইংরেজি পরীক্ষা এবং মে মাসে লার্নিং ইন দ্য ডিজিটাল ওয়ার্ল্ডের পূর্ণ ফল।',
    ],
    storyEn: [
      'The OECD published the results of PISA 2025 — its largest test of 15-year-olds so far — on 8 September 2026. About 760,000 students in 91 countries and economies took part, representing around 33 million 15-year-olds worldwide. The assessment measures how well students can apply their knowledge in mathematics, science and reading.',
      'The four participating Chinese regions of Beijing, Shanghai, Jiangsu and Zhejiang — grouped as B-S-J-Z (China) — had the highest scores in mathematics (612 points) and science (597 points), with an average of 578.7 points across the three subjects. Singapore came second overall with an average of 552.7 points and led the world in reading with 535 points. Chinese Taipei (531.3), Macao (530.3), Japan (522) and South Korea (516.3) followed, with Estonia (511.3) the highest-ranked system outside Asia.',
      'The wider picture is less positive. PISA 2025 recorded the lowest OECD-average performance observed so far in science, reading and mathematics, and reading fell to a record low. Outside Asia, Estonia and the United Kingdom were the only systems in the top ten in all three subjects. The overall averages used in rankings are calculated by analysts from the OECD\u2019s subject scores; the OECD itself does not publish an official country ranking. The B-S-J-Z figure covers four regions only and should not be read as the performance of students across the whole of China. More PISA 2025 results are due in 2027: the English test in April and the full Learning in the Digital World results in May.',
    ],
    sourceNameBn: 'ওইসিডি — পিসা ২০২৫',
    sourceNameEn: 'OECD — PISA 2025',
    sourceUrl: 'https://www.edtechreview.in/research/pisa-2025-in-plain-words-reading-at-a-record-low-screens-and-the-ai-gap/',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'medical-admission-no-deadline-extension',
    categoryBn: 'ভর্তি',
    categoryEn: 'Admissions',
    date: '2026-12-01',
    headlineBn: 'মেডিকেল ভর্তির আবেদনের সময় বাড়ছে না; শেষ তারিখ ৩ ডিসেম্বর',
    headlineEn: 'Medical Admission Deadline Will Not Be Extended; Apply by 3 December',
    seoTitleBn: 'মেডিকেল ভর্তির সময় বাড়ছে না',
    seoTitleEn: 'Medical Admission Deadline Not Extended',
    summaryBn:
      'স্বাস্থ্য শিক্ষা অধিদপ্তর জানিয়েছে, ২০২৬-২৭ শিক্ষাবর্ষের এমবিবিএস ও বিডিএস ভর্তির আবেদনের সময় বাড়ানো হবে না। অনলাইন আবেদন ৩ ডিসেম্বর রাত ১১:৫৯-এ শেষ হবে; ফি ১,০০০ টাকা ৪ ডিসেম্বরের মধ্যে দিতে হবে। ভর্তি পরীক্ষা ১৮ ডিসেম্বর।',
    summaryEn:
      'The Directorate General of Health Education has said the application window for MBBS and BDS admission for the 2026-27 session will not be extended. Online applications close at 11:59 pm on 3 December, the Tk 1,000 fee must be paid by 4 December, and the admission test is on 18 December.',
    storyBn: [
      '২০২৬-২৭ শিক্ষাবর্ষের মেডিকেল ও ডেন্টাল ভর্তির আবেদন নির্ধারিত সময়েই শেষ হবে — বৃহস্পতিবার, ৩ ডিসেম্বর ২০২৬ রাত ১১:৫৯-এ — এবং সময় বাড়ানো হবে না। স্বাস্থ্য শিক্ষা অধিদপ্তরের মহাপরিচালক ১ ডিসেম্বর জানিয়েছেন, ১৮ ডিসেম্বরের পরীক্ষার প্রস্তুতি সময়মতো শেষ করতে হবে বলেই আবেদনের সময় বাড়ানো যাবে না। আবেদন ফি ১,০০০ টাকা টেলিটকের মাধ্যমে শুক্রবার, ৪ ডিসেম্বর রাত ১১:৫৯-এর মধ্যে জমা দিতে হবে এবং প্রবেশপত্র পাওয়া যাবে ১৪ থেকে ১৭ ডিসেম্বর।',
      'এমবিবিএস ও বিডিএসের একক ভর্তি পরীক্ষা হবে শুক্রবার, ১৮ ডিসেম্বর, সকাল ১০টা থেকে ১১:১৫ পর্যন্ত। এতে ১০০টি বহুনির্বাচনি প্রশ্ন, মোট ১০০ নম্বর: জীববিজ্ঞান ৩০, রসায়ন ২৫, পদার্থবিজ্ঞান ১৫, ইংরেজি ১৫ এবং সাধারণ জ্ঞান, পেশাগত যোগ্যতা ও মানবিক গুণাবলি ১৫। প্রতিটি ভুল উত্তরে ০.২৫ নম্বর কাটা যাবে এবং পাস নম্বর ৪০। সরকারি মেডিকেল কলেজে ৪০টি কলেজে মোট ৫,২৭০টি এমবিবিএস আসন এবং ৫৪৫টি বিডিএস আসন রয়েছে। মেধা তালিকা হবে ২০০ নম্বরের — পরীক্ষার নম্বর, সঙ্গে এসএসসি জিপিএর ৮ গুণ ও এইচএসসি জিপিএর ১২ গুণ। দ্বিতীয়বারের প্রার্থীদের (এইচএসসি ২০২৫) ৩ নম্বর এবং গত শিক্ষাবর্ষে সরকারি মেডিকেল বা ডেন্টাল কলেজে ভর্তি হওয়া শিক্ষার্থীদের ৫ নম্বর কাটা যাবে।',
      'আবেদনের জন্য এসএসসি ও এইচএসসি মিলিয়ে কমপক্ষে ৮.৫০ জিপিএ এবং এইচএসসি জীববিজ্ঞানে কমপক্ষে ৩.৫০ লাগবে (সুবিধাবঞ্চিত গোষ্ঠীর জন্য ৮.০০ ও ৩.০০); বিজ্ঞান বিভাগে এইচএসসি ২০২৫ বা ২০২৬ সালে পাস হতে হবে। সশস্ত্র বাহিনীর মেডিকেল কলেজগুলোর আলাদা পরীক্ষা হবে ১৫ জানুয়ারি ২০২৭, আবেদন ২৯ নভেম্বর থেকে ৪ জানুয়ারি পর্যন্ত। পরীক্ষার তারিখ ৪ ডিসেম্বর থেকে সরানো হয়েছিল — এইচএসসি ফল দেরিতে আসায় এবং ৫১তম বিসিএস লিখিত পরীক্ষা ১১ ডিসেম্বর থাকায়; ২৩ নভেম্বর সুপ্রিম কোর্ট হাইকোর্টের সেই আদেশ স্থগিত করে, যে আদেশে ৩১ ডিসেম্বরের আগে ভর্তি পরীক্ষা বন্ধ ছিল। আবেদনের আগে প্রার্থীদের ডিজিএমইর ভর্তি পোর্টালে পূর্ণ বিজ্ঞপ্তি পড়া উচিত।',
    ],
    storyEn: [
      'Medical admission applications for the 2026-27 session will close on schedule at 11:59 pm on Thursday, 3 December 2026, and the deadline will not be extended. The Director General of Health Education said on 1 December that the window must close on time because preparations for the 18 December test have to be completed on schedule. The Tk 1,000 application fee must be paid through Teletalk by 11:59 pm on Friday, 4 December, and admit cards can be downloaded from 14 to 17 December.',
      'The single MBBS and BDS test will be held on Friday, 18 December, from 10:00 to 11:15 am. It has 100 multiple-choice questions worth 100 marks: Biology 30, Chemistry 25, Physics 15, English 15, and general knowledge, professional aptitude and human qualities 15. Each wrong answer costs 0.25 marks, and the pass mark is 40. Government medical colleges have 5,270 MBBS seats across 40 colleges, and there are 545 BDS seats. The merit score is out of 200 — the test score plus 8 times the SSC GPA and 12 times the HSC GPA. Second-time candidates (HSC 2025) lose 3 marks, and students admitted to a government medical or dental college last session lose 5 marks.',
      'To apply, candidates need a combined SSC and HSC GPA of at least 8.50 and at least 3.50 in HSC Biology (8.00 and 3.00 for disadvantaged groups), with HSC passed in 2025 or 2026 in the science group. The armed forces medical colleges hold a separate test on 15 January 2027, with applications from 29 November to 4 January. The test date was moved from 4 December after the HSC results came late and because the 51st BCS written examination falls on 11 December; on 23 November the Supreme Court stayed a High Court order that had barred admission tests before 31 December, clearing the way for the 18 December test. Candidates should read the full circular on the DGME admission portal before applying.',
    ],
    uncertaintyBn:
      'সম্পূরক পরীক্ষায় এইচএসসি পাস করা শিক্ষার্থীদের যোগ্যতা নিয়ে এখনো চূড়ান্ত সিদ্ধান্ত হয়নি — বিএমডিসির নীতিতে বলা আছে উভয় পরীক্ষা নিয়মিতভাবে পাস করতে হবে। আবেদনের আগে ভর্তি পোর্টালের নির্দেশনা দেখুন।',
    uncertaintyEn:
      'Eligibility for students who passed the HSC through the supplementary examination is not yet finally decided — the BMDC policy says both examinations must be passed regularly. Check the instructions on the admission portal before applying.',
    sourceNameBn: 'ডিজিএমই ভর্তি বিজ্ঞপ্তি ২০২৬-২৭',
    sourceNameEn: 'DGME Admission Circular 2026-27',
    sourceUrl: 'https://newsblog.bd/medical-admission/',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'university-applications-open-december-2026',
    categoryBn: 'ভর্তি',
    categoryEn: 'Admissions',
    date: '2026-12-01',
    headlineBn: 'ছয় বিশ্ববিদ্যালয়ে ভর্তির আবেদন শুরু ১ ডিসেম্বর থেকে',
    headlineEn: 'Six Universities Open Admission Applications from 1 December',
    seoTitleBn: 'ছয় বিশ্ববিদ্যালয়ে ভর্তির আবেদন শুরু',
    seoTitleEn: 'Six Universities Open Admission Applications',
    summaryBn:
      'ঢাকা বিশ্ববিদ্যালয়ের আবেদন ২৮ নভেম্বর শেষ হয়েছে — ৬,১২৫ আসনের বিপরীতে আবেদন করেছে ২,৪৮,২২৪ জন। বুয়েট, বুটেক্স ও বিইউপির আবেদন ১ ডিসেম্বর শুরু হয়েছে; চট্টগ্রাম ও কুমিল্লা বিশ্ববিদ্যালয় ১০ ডিসেম্বর এবং রুয়েট ১২ ডিসেম্বর থেকে আবেদন নেবে।',
    summaryEn:
      'Dhaka University applications closed on 28 November, with 248,224 applicants for 6,125 seats. BUET, BUTEX and BUP opened applications on 1 December; Chittagong and Comilla universities open on 10 December, and RUET from 12 December.',
    storyBn: [
      '২০২৬-২৭ শিক্ষাবর্ষে ছয়টি পাবলিক বিশ্ববিদ্যালয় ১ থেকে ১২ ডিসেম্বরের মধ্যে স্নাতক ভর্তির আবেদন নিচ্ছে। বুয়েট, বাংলাদেশ টেক্সটাইল বিশ্ববিদ্যালয় (বুটেক্স) ও বাংলাদেশ ইউনিভার্সিটি অব প্রফেশনালস (বিইউপি) মঙ্গলবার, ১ ডিসেম্বর আবেদন শুরু করেছে — শেষ হবে যথাক্রমে ৭ জানুয়ারি, ১০ জানুয়ারি ও ৫ জানুয়ারি। চট্টগ্রাম বিশ্ববিদ্যালয় ও কুমিল্লা বিশ্ববিদ্যালয় ১০ ডিসেম্বর থেকে এবং রুয়েট ১২ ডিসেম্বর থেকে আবেদন নেবে, শেষ ৭ জানুয়ারি। জগন্নাথ বিশ্ববিদ্যালয়ের আবেদন চলবে ১০ ডিসেম্বর পর্যন্ত।',
      'ঢাকা বিশ্ববিদ্যালয়ের আবেদন ২৮ নভেম্বর শেষ হয়েছে — পাঁচটি ইউনিটে ৬,১২৫ আসনের বিপরীতে আবেদন করেছে ২,৪৮,২২৪ জন। ঢাবির পরীক্ষা শুরু হবে আইবিএ ইউনিট দিয়ে, শনিবার, ৫ ডিসেম্বর; এরপর বিজ্ঞান ১২ ডিসেম্বর, কলা, আইন ও সামাজিক বিজ্ঞান ১৯ ডিসেম্বর, চারুকলা ২২ ডিসেম্বর এবং ব্যবসায় শিক্ষা ২৬ ডিসেম্বর। মেডিকেল ও ডেন্টাল ভর্তি পরীক্ষা হবে শুক্রবার, ১৮ ডিসেম্বর।',
      'চট্টগ্রাম ও কুমিল্লা বিশ্ববিদ্যালয় আবেদনের সময় পিছিয়ে ১০ ডিসেম্বর করেছে, যাতে এইচএসসি সম্পূরক পরীক্ষায় (১–১৫ ডিসেম্বর) বসা শিক্ষার্থীরাও আবেদন করতে পারে। এইচএসসি ফল দেরিতে আসা ও আদালতের আদেশের কারণে এ বছর বেশ কয়েকটি বিশ্ববিদ্যালয় তাদের তারিখ বদলেছে, তাই যাতায়াত বা ফি দেওয়ার আগে প্রতিটি বিশ্ববিদ্যালয়ের নিজের ওয়েবসাইটে সর্বশেষ তারিখ দেখে নেওয়া উচিত।',
    ],
    storyEn: [
      'Six public universities are opening undergraduate admission applications between 1 and 12 December for the 2026-27 session. BUET, the Bangladesh University of Textiles (BUTEX) and Bangladesh University of Professionals (BUP) opened applications on Tuesday, 1 December — closing on 7 January, 10 January and 5 January respectively. Chittagong University and Comilla University open on 10 December, and RUET opens on 12 December, closing on 7 January. Jagannath University applications run until 10 December.',
      'Dhaka University closed its applications on 28 November, drawing 248,224 applicants for 6,125 seats across its five units. Its tests begin with the IBA unit on Saturday, 5 December, followed by Science on 12 December, Arts, Law and Social Science on 19 December, Fine Arts on 22 December and Business Studies on 26 December. The medical and dental admission test follows on Friday, 18 December.',
      'Chittagong and Comilla universities moved their application windows to 10 December so that students sitting the HSC supplementary examinations (1–15 December) can apply. Several universities changed their dates this year after the HSC results came late and a court order affected December tests, so candidates should confirm every date and deadline on each university’s own website before they travel or pay a fee.',
    ],
    sourceNameBn: 'বিশ্ববিদ্যালয় ভর্তি ক্যালেন্ডার ২০২৬-২৭',
    sourceNameEn: 'University Admission Calendar 2026-27',
    sourceUrl: 'https://newsblog.bd/admission-calendar/',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'hsc-girls-lead-pass-rate-trail-gpa5',
    categoryBn: 'পরীক্ষার ফল',
    categoryEn: 'Exam Results',
    date: '2026-12-01',
    headlineBn: 'এইচএসসিতে পাসের হারে মেয়েরা এগিয়ে, জিপিএ-৫-এ ছেলেরা',
    headlineEn: 'Girls Lead HSC Pass Rate, Boys Ahead in GPA-5',
    seoTitleBn: 'এইচএসসিতে পাসের হারে মেয়েরা এগিয়ে',
    seoTitleEn: 'Girls Lead HSC Pass Rate, Boys in GPA-5',
    summaryBn:
      'এ বছরের এইচএসসি ও সমমান পরীক্ষায় মেয়ে শিক্ষার্থীদের পাসের হার ৫৬.৩১ শতাংশ, ছেলেদের ৪৭.৭৫ শতাংশ। তবে জিপিএ-৫ পেয়েছে ২০,৩৬৩ ছেলে ও ১৯,৭২১ মেয়ে। মোট ১২,৪০,৭৯৮ জন পরীক্ষা দিয়েছে, পাস করেছে ৬,৪৬,৬৮৫ জন — পাসের হার ৫২.১২ শতাংশ।',
    summaryEn:
      'Female students recorded a pass rate of 56.31 per cent in this year’s HSC and equivalent examinations, against 47.75 per cent for male students. But boys led in GPA-5 — 20,363 boys against 19,721 girls. Of the 1,240,798 candidates, 646,685 passed, an overall pass rate of 52.12 per cent.',
    storyBn: [
      'এ বছরের উচ্চমাধ্যমিক সার্টিফিকেট (এইচএসসি) ও সমমান পরীক্ষায় মেয়ে শিক্ষার্থীরা পাসের হারে ছেলেদের চেয়ে এগিয়ে থাকলেও সর্বোচ্চ গ্রেড জিপিএ-৫ পাওয়ার ক্ষেত্রে পিছিয়ে আছে। শনিবার, ৩১ অক্টোবর প্রকাশিত ফল দেশের ১১টি শিক্ষা বোর্ডের অধীনে অনুষ্ঠিত পরীক্ষার।',
      'এ বছর মোট ১২,৪০,৭৯৮ জন পরীক্ষার্থী পরীক্ষায় বসেছিল, তাদের মধ্যে পাস করেছে ৬,৪৬,৬৮৫ জন — সামগ্রিক পাসের হার ৫২.১২ শতাংশ, ২০০৪ সালের পর সর্বনিম্ন। সফল পরীক্ষার্থীদের মধ্যে মেয়ে শিক্ষার্থীদের পাসের হার ৫৬.৩১ শতাংশ, ছেলেদের ৪৭.৭৫ শতাংশ। জিপিএ-৫ পেয়েছে মোট ৪০,০৮৪ জন — আগের বছরের ৬৯,০৯৭ জনের তুলনায় কম — তাদের মধ্যে ২০,৩৬৩ ছেলে ও ১৯,৭২১ মেয়ে।',
      'শিক্ষামন্ত্রী এ এন এম এহছানুল হক মিলন ও প্রধানমন্ত্রীর শিক্ষা উপদেষ্টা মাহদী আমিন সচিবালয়ে সংবাদ সম্মেলনে ফল উপস্থাপন করেন। এক বা দুই বিষয়ে অকৃতকার্য শিক্ষার্থীরা ১ থেকে ১৫ ডিসেম্বর সম্পূরক পরীক্ষা দিচ্ছে এবং ২৩ নভেম্বর প্রকাশিত পুনর্নিরীক্ষণের ফলে ২৩,১৪৫ জন শিক্ষার্থীর ফল বদলেছে।',
    ],
    storyEn: [
      'Female students have outperformed male students in the pass rate of this year’s Higher Secondary Certificate (HSC) and equivalent examinations, but they lag behind boys in securing the highest grade, GPA-5. The results, published on Saturday, 31 October, cover examinations held under all 11 education boards across the country.',
      'A total of 1,240,798 candidates appeared in the examinations this year, of whom 646,685 passed — an overall pass rate of 52.12 per cent, the lowest since 2004. Among the successful candidates, female students recorded a pass rate of 56.31 per cent, compared with 47.75 per cent among male students. A total of 40,084 candidates achieved GPA-5, down from 69,097 in the previous year — including 20,363 boys and 19,721 girls.',
      'Education Minister ANM Ehsanul Haque Milon and the Prime Minister’s Education Adviser Mahdi Amin presented the results at a press conference at the Secretariat. Students who failed in one or two subjects are sitting supplementary examinations from 1 to 15 December, and 23,145 students saw their results change after reassessment, published on 23 November.',
    ],
    sourceNameBn: 'বিডি রিপোর্ট',
    sourceNameEn: 'BD Report',
    sourceUrl: 'https://www.bd-report.com/article/details/homeland/female-students-lead-hsc-pass-rate-but-trail-in-gpa-5-results',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'ntrca-ninth-teacher-recruitment-exam-december',
    categoryBn: 'চাকরি',
    categoryEn: 'Jobs',
    date: '2026-11-18',
    headlineBn: 'শিক্ষক নিয়োগের নবম পরীক্ষা ডিসেম্বরে হতে পারে; খালি ২ লাখের বেশি পদ',
    headlineEn: 'Ninth Teacher Recruitment Exam May Be Held in December; Over 200,000 Posts Vacant',
    seoTitleBn: 'শিক্ষক নিয়োগের নবম পরীক্ষা ডিসেম্বরে?',
    seoTitleEn: 'Ninth Teacher Recruitment Exam in December?',
    summaryBn:
      'বেসরকারি স্কুল-কলেজ-মাদ্রাসায় শিক্ষক নিয়োগের নবম পরীক্ষা ডিসেম্বরে হতে পারে — প্রতিষ্ঠান প্রধানদের মৌখিক পরীক্ষা ৯ ডিসেম্বর শেষ হওয়ার পর। এটাই প্রথমবার সরাসরি নিয়োগের পরীক্ষা হবে, শুধু নিবন্ধন নয়। দেশে মাধ্যমিক স্তরে ২ লাখের বেশি শিক্ষক পদ খালি আছে।',
    summaryEn:
      'The ninth teacher recruitment exam for non-government schools, colleges and madrasas may be held in December, after oral exams for institution heads end on 9 December. For the first time, the exam will appoint teachers directly rather than only certify them. More than 200,000 teacher posts are vacant at the secondary level.',
    storyBn: [
      'বেসরকারি শিক্ষক নিবন্ধন ও প্রত্যয়ন কর্তৃপক্ষ (এনটিআরসিএ) জানিয়েছে, নবম শিক্ষক নিয়োগ পরীক্ষা ডিসেম্বরে হতে পারে। প্রতিষ্ঠান প্রধান ও সহকারী প্রধান নিয়োগের মৌখিক পরীক্ষা ৯ ডিসেম্বর শেষ হওয়ার ওপর সময় নির্ভর করছে। শিক্ষা মন্ত্রণালয়ের অনুমোদন পেলেই চূড়ান্ত সিদ্ধান্ত হবে।',
      'এবারের পরীক্ষায় বড় পরিবর্তন আসছে। এতদিন এনটিআরসিএ নিবন্ধন পরীক্ষার মাধ্যমে প্রার্থীদের যোগ্যতা যাচাই করে সনদ দিত। এবার পরীক্ষার মাধ্যমে সরাসরি শিক্ষক নিয়োগ দেওয়া হবে — তাই ১৯তম শিক্ষক নিবন্ধন পরীক্ষা না বলে একে নবম শিক্ষক নিয়োগ পরীক্ষা বলা হচ্ছে। ২০২৫ সালের নতুন নিয়মে পরীক্ষা হবে শূন্যপদ ও চাহিদার ভিত্তিতে, আগের নিয়মের মতো প্রতি পঞ্জিকা বছরে অন্তত একবার নয়।',
      'চাহিদা অনেক বড়: শিক্ষামন্ত্রী এ এন এম এহছানুল হক মিলন ১৮ নভেম্বর সংসদে জানিয়েছেন, সরকারি ও বেসরকারি মাধ্যমিক স্কুল, কারিগরি প্রতিষ্ঠান ও মাদ্রাসায় ২ লাখের বেশি শিক্ষক পদ খালি আছে। সরকারি মাধ্যমিক স্কুলের শূন্যপদ পূরণের জন্য পাবলিক সার্ভিস কমিশনে প্রস্তাব পাঠানো হচ্ছে, আর বেসরকারি স্কুলের নিয়োগ করছে এনটিআরসিএ। সর্বশেষ নিবন্ধন বিজ্ঞপ্তি, ১৮তম, প্রকাশিত হয়েছিল ২ নভেম্বর ২০২৩ এবং এর চূড়ান্ত ফল ও ই-সনদ দেওয়া হয় ২০২৬ সালের আগস্টে।',
    ],
    storyEn: [
      'The Non-Government Teachers’ Registration and Certification Authority (NTRCA) says its ninth teacher recruitment examination could be held in December. The timing depends on the completion of oral examinations for the recruitment of institution heads and assistant heads, which are due to finish on 9 December. A final decision will be taken only once the Ministry of Education gives its approval.',
      'This round marks a major change. Until now, NTRCA assessed candidates’ eligibility through a registration examination and issued certificates. This time, the examination will be used to appoint teachers directly — which is why it is being called the ninth teacher recruitment exam instead of continuing the earlier numbering as the 19th teacher registration exam. Under the new registration rules of 2025, examinations will be held based on vacancies and demand, rather than at least once every calendar year as the old rules required.',
      'The need is large: Education Minister ANM Ehsanul Hoque Milon told Parliament on 18 November that more than 200,000 teacher posts are vacant in government and non-government secondary schools, technical institutions and madrasas. Vacancies in government secondary schools are being sent to the Public Service Commission, while NTRCA is conducting recruitment for non-government schools. The last registration circular, the 18th, was published on 2 November 2023, and its final results and e-certificates were released in August 2026.',
    ],
    uncertaintyBn:
      'ডিসেম্বরের সময় এখনো পরিকল্পনা, নিশ্চিত তারিখ নয় — মন্ত্রণালয়ের অনুমোদন ও অফিসিয়াল বিজ্ঞপ্তি না আসা পর্যন্ত কোনো তারিখ, ফি বা বয়সসীমা চূড়ান্ত নয়।',
    uncertaintyEn:
      'The December timing is a plan, not a confirmed date — no date, fee or age limit is final until the Ministry of Education approves and the official circular is published.',
    sourceNameBn: 'বিডিনিউজ',
    sourceNameEn: 'bdnews24',
    sourceUrl: 'https://bdnews.mobile/news/bangladesh-ninth-teacher-recruitment-exam-december-ntrca-1bc72f',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'junior-scholarship-exams-8-december-2026',
    categoryBn: 'পরীক্ষা',
    categoryEn: 'Exams',
    date: '2026-12-02',
    headlineBn: 'জুনিয়র বৃত্তি পরীক্ষা ৮ ডিসেম্বর থেকে',
    headlineEn: 'Junior Scholarship Exams Begin on 8 December',
    summaryBn:
      'মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর ২০২৬ সালের জুনিয়র বৃত্তি পরীক্ষা ৮ থেকে ১৫ ডিসেম্বর নির্ধারণ করেছে। প্রতিটি পরীক্ষা সকাল ১০টা থেকে দুপুর ১টা পর্যন্ত হবে; প্রথমে বাংলা, এরপর ইংরেজি, গণিত এবং বিজ্ঞান ও বাংলাদেশ এবং বিশ্বপরিচয়। অষ্টম শ্রেণির ২০ থেকে ৪০ শতাংশ শিক্ষার্থী এতে অংশ নিতে পারবে।',
    summaryEn:
      'The Directorate of Secondary and Higher Education has set the 2026 junior scholarship examination for 8 to 15 December. Each paper runs from 10:00 am to 1:00 pm, opening with Bangla, followed by English, mathematics, and science with Bangladesh and world identity. Between 20 and 40 per cent of Class 8 students are eligible.',
    storyBn: [
      '২০২৬ সালের জুনিয়র বৃত্তি পরীক্ষা ৮ থেকে ১৫ ডিসেম্বর অনুষ্ঠিত হবে বলে নির্ধারণ করেছে মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (ডিএসএইচই)। প্রতিটি পরীক্ষা সকাল ১০টা থেকে দুপুর ১টা পর্যন্ত চলবে। প্রথমে বাংলা, এরপর ইংরেজি, গণিত এবং বিজ্ঞান ও বাংলাদেশ এবং বিশ্বপরিচয় পরীক্ষা হবে।',
      'শিক্ষা মন্ত্রণালয়ের জারি করা জুনিয়র বৃত্তি পরীক্ষা নীতি অনুযায়ী, অষ্টম শ্রেণির ২০ থেকে ৪০ শতাংশ শিক্ষার্থী এই পরীক্ষায় অংশ নিতে পারবে; পরীক্ষা হবে ৪০০ নম্বরের। এ বছরের পরীক্ষার ফরম পূরণ চলেছিল ১ থেকে ১২ সেপ্টেম্বর ২০২৬।',
      'জুনিয়র বৃত্তি পরীক্ষা অষ্টম শ্রেণির শিক্ষার্থীদের জন্য মেধাভিত্তিক বৃত্তির প্রধান পথ এবং এর ফল পরবর্তী বৃত্তি ও ভর্তির সিদ্ধান্তে কাজে লাগে। নিজের বিষয়ের তারিখ ও কেন্দ্র স্কুলের নোটিশ বা প্রবেশপত্রে দেখে নেওয়া উচিত, কারণ সময়সূচি স্কুলভেদে বদলাতে পারে।',
    ],
    storyEn: [
      'The 2026 junior scholarship examination will be held from 8 to 15 December, the Directorate of Secondary and Higher Education (DSHE) has set. Each paper runs from 10:00 am to 1:00 pm. Bangla opens the examinations, followed by English, mathematics, and science with Bangladesh and world identity.',
      'Under the junior scholarship examination policy issued by the Ministry of Education, between 20 and 40 per cent of Class 8 students are eligible for the examination, which is held on 400 marks. Form fill-up for this year’s examination ran from 1 to 12 September 2026.',
      'The junior scholarship examination is the main merit-based scholarship route for Class 8 students in Bangladesh, and its results feed into later scholarship and admission decisions. Candidates should confirm their own subject dates and centre on their school notice or admit card, as the schedule can vary by school.',
    ],
    sourceNameBn: 'স্টুডেন্টস বিডি — শিক্ষা সংবাদ',
    sourceNameEn: 'Students BD — Education News',
    sourceUrl: 'https://students.bd/en/news?page=47',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'non-government-school-admissions-december-2026',
    categoryBn: 'ভর্তি',
    categoryEn: 'Admissions',
    date: '2026-12-01',
    headlineBn: 'বেসরকারি স্কুলে ভর্তি চলছে ১–২৭ ডিসেম্বর; প্রতিটি স্কুলের নিজের তারিখ',
    headlineEn: 'Non-Government School Admissions Run 1–27 December; Each School Sets Its Own Dates',
    seoTitleBn: 'বেসরকারি স্কুলে ভর্তি ১–২৭ ডিসেম্বর',
    seoTitleEn: 'Non-Govt School Admissions 1–27 December',
    summaryBn:
      'সরকারি স্কুলের ভর্তি কেন্দ্রীয় জিএসএ পোর্টালে হলেও বেসরকারি স্কুলগুলো নিজ নিজ নিয়মে ভর্তি নিচ্ছে — ১ ডিসেম্বর থেকে ফরম, ২৭ ডিসেম্বরের মধ্যে পরীক্ষা। প্রথম শ্রেণির লটারি কেন্দ্রীয়ভাবে ১৫ ডিসেম্বর।',
    summaryEn:
      'While government schools admit through the central GSA portal, non-government schools are running their own admissions — forms from 1 December and tests by 27 December. The Class 1 lottery is held centrally on 15 December.',
    storyBn: [
      '২০২৭ শিক্ষাবর্ষে বেসরকারি স্কুলে ভর্তি চলছে ১ থেকে ২৭ ডিসেম্বর ২০২৬ পর্যন্ত। ১ ডিসেম্বর থেকে ফরম পাওয়া যাচ্ছে এবং প্রতিটি স্কুল ২৭ ডিসেম্বরের মধ্যে নিজের পরীক্ষা নেবে। সরকারি স্কুল কেন্দ্রীয় জিএসএ পোর্টালে ভর্তি নিলেও বেসরকারি স্কুলগুলো নিজের তারিখ, পরীক্ষা ও ফলের দিন ঠিক করে।',
      'প্রথম শ্রেণির ক্ষেত্রে প্রক্রিয়া কেন্দ্রীয়: সরকারি ও বেসরকারি উভয় স্কুলের ডিজিটাল লটারি ১৫ ডিসেম্বর ২০২৬ সকাল ১১টায় জিএসএ পোর্টালের মাধ্যমে হবে। দ্বিতীয় থেকে নবম শ্রেণিতে বেসরকারি স্কুলগুলো নিজের লিখিত পরীক্ষা নেবে। উদাহরণ হিসেবে, আইডিয়াল স্কুল অ্যান্ড কলেজে চতুর্থ থেকে ষষ্ঠ শ্রেণির পরীক্ষা ১৮ ডিসেম্বর, দ্বিতীয় ও তৃতীয় শ্রেণির ২১ ডিসেম্বর এবং সপ্তম থেকে নবম শ্রেণির ২৩ ডিসেম্বর; ফল যথাক্রমে ২৪, ২৬ ও ২৭ ডিসেম্বর।',
      'কোন স্কুলে আবেদন করছেন, সেই স্কুলের নোটিশ দেখে নেওয়া উচিত — তারিখ, ফি ও ফলের দিন স্কুলভেদে আলাদা। সরকারি স্কুলের আবেদন চলবে জিএসএ পোর্টালে ৩ থেকে ১১ ডিসেম্বর; ঢাকায় দ্বিতীয় থেকে নবম শ্রেণির লিখিত পরীক্ষা ১৭ থেকে ১৯ ডিসেম্বর এবং ঢাকার বাইরে ২১ থেকে ২৩ ডিসেম্বর।',
    ],
    storyEn: [
      'Admissions to non-government schools for the 2027 academic year are open from 1 to 27 December 2026. Forms have been available since 1 December, and each school holds its own test by 27 December. Unlike government schools, which admit through the central GSA portal, non-government schools set their own dates, tests and result days.',
      'For Class 1, the process is central: the digital lottery for both government and non-government schools is held on 15 December 2026 at 11:00 am through the GSA portal. For Classes 2 to 9, non-government schools run their own written tests. As an example, Ideal School and College holds tests on 18 December for Classes 4 to 6, 21 December for Classes 2 and 3, and 23 December for Classes 7 to 9, with results on 24, 26 and 27 December respectively.',
      'Parents should check the notice of the school they are applying to, because dates, fees and result days differ from school to school. Government school applications, by contrast, run through the GSA portal from 3 to 11 December, with Class 2 to 9 written tests in Dhaka on 17 to 19 December and outside Dhaka on 21 to 23 December.',
    ],
    uncertaintyBn:
      'বেসরকারি স্কুলের তারিখ প্রতিটি স্কুল নিজে ঠিক করে — এখানে দেওয়া তারিখগুলো উদাহরণ; নিজের স্কুলের নোটিশই চূড়ান্ত।',
    uncertaintyEn:
      'Each non-government school sets its own dates — the dates here are examples; your school’s own notice is final.',
    sourceNameBn: 'জিএসএ টেলিটক বিডি — স্কুল ভর্তি',
    sourceNameEn: 'GSA Teletalk BD — School Admission',
    sourceUrl: 'https://gsateletalkbd.com/chittagong-govt-school-admission-result/',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'commonwealth-shared-scholarships-deadline-8-december',
    categoryBn: 'বৃত্তি',
    categoryEn: 'Scholarships',
    date: '2026-12-01',
    headlineBn: 'কমনওয়েলথ শেয়ার্ড বৃত্তির আবেদন শেষ ৮ ডিসেম্বর',
    headlineEn: 'Commonwealth Shared Scholarships Close on 8 December',
    seoTitleBn: 'কমনওয়েলথ শেয়ার্ড বৃত্তি: শেষ ৮ ডিসেম্বর',
    seoTitleEn: 'Commonwealth Shared Scholarships Close 8 Dec',
    summaryBn:
      'যুক্তরাজ্যে স্নাতকোত্তর পড়ার জন্য কমনওয়েলথ শেয়ার্ড বৃত্তির আবেদন ৮ ডিসেম্বর ২০২৬ বিকেল ৪টা (জিএমটি) পর্যন্ত চলবে। বাংলাদেশসহ যোগ্য কমনওয়েলথ দেশের শিক্ষার্থীরা আবেদন করতে পারবে; টিউশন ফি ও থাকার খরচ যুক্তরাজ্য সরকার ও বিশ্ববিদ্যালয় যৌথভাবে দেবে।',
    summaryEn:
      'Applications for the Commonwealth Shared Scholarships, for Master’s study in the UK, close at 4:00 pm GMT on 8 December 2026. Students from eligible Commonwealth countries, including Bangladesh, can apply; tuition and living costs are funded jointly by the UK government and UK universities.',
    storyBn: [
      'যুক্তরাজ্যে স্নাতকোত্তর পড়ার জন্য কমনওয়েলথ শেয়ার্ড বৃত্তির আবেদন শেষ হবে মঙ্গলবার, ৮ ডিসেম্বর ২০২৬ বিকেল ৪টায় (জিএমটি); পড়া শুরু হবে ২০২৭ সালের সেপ্টেম্বর বা অক্টোবরে। এই বৃত্তি যুক্তরাজ্যের বিশ্ববিদ্যালয়ে পূর্ণকালীন স্নাতকোত্তর ডিগ্রির জন্য — যুক্তরাজ্য সরকার ও বিশ্ববিদ্যালয় যৌথভাবে খরচ দেবে — এবং এটি সেইসব যোগ্য কমনওয়েলথ দেশের শিক্ষার্থীদের জন্য, যারা নিজের খরচে যুক্তরাজ্যে পড়তে পারবে না। বাংলাদেশ যোগ্য দেশগুলোর মধ্যে আছে।',
      'আবেদনকারীর ২০২৭ সালের সেপ্টেম্বরের মধ্যে কমপক্ষে ২:১ প্রথম ডিগ্রি (অথবা ২:২ সঙ্গে প্রাসঙ্গিক স্নাতকোত্তর যোগ্যতা) থাকতে হবে এবং তাকে যোগ্য কমনওয়েলথ দেশের নাগরিক (অথবা শরণার্থী মর্যাদাপ্রাপ্ত) ও সেখানে স্থায়ী বাসিন্দা হতে হবে। বৃত্তিতে টিউশন ফি, মাসিক থাকার ভাতা, যাওয়া-আসার বিমান ভাড়া ও অন্যান্য ভাতা দেওয়া হয়।',
      '২০২৭-২৮ শিক্ষাবর্ষের অন্য বড় যুক্তরাজ্য বৃত্তিগুলো ইতিমধ্যে বন্ধ হয়ে গেছে: চেভেনিং ৬ অক্টোবর ২০২৬ এবং কমনওয়েলথ স্নাতকোত্তর বৃত্তি ২০ অক্টোবর ২০২৬ বন্ধ হয়েছে; পরের রাউন্ড ২০২৭ সালের আগস্ট থেকে অক্টোবরের দিকে আসবে বলে আশা করা হচ্ছে। হাঙ্গেরির স্টাইপেন্ডিয়াম হাঙ্গেরিকাম বৃত্তি ১৫ জানুয়ারি ২০২৭ বন্ধ হবে বলে আশা করা হচ্ছে। আবেদনের আগে প্রতিটি সময়সীমা বৃত্তিদাতার নিজের পেজে নিশ্চিত করে নেওয়া উচিত।',
    ],
    storyEn: [
      'The Commonwealth Shared Scholarships close at 4:00 pm GMT on Tuesday, 8 December 2026, for study starting in September or October 2027. The scholarships are for full-time taught Master’s degrees at UK universities, funded jointly by the UK government and the universities themselves, for students from eligible Commonwealth countries who could not otherwise afford to study in the UK. Bangladesh is among the eligible countries.',
      'Applicants need at least a 2:1 first degree (or a 2:2 plus a relevant postgraduate qualification) by September 2027, and must be a citizen of, or have been granted refugee status by, an eligible Commonwealth country and permanently resident there. The award covers tuition fees, a monthly living allowance, return flights and other allowances.',
      'The other big UK scholarships for 2027-28 have already closed: Chevening closed on 6 October 2026 and the Commonwealth Master’s Scholarships closed on 20 October 2026, with the next rounds expected around August to October 2027. The Stipendium Hungaricum scholarship for Hungary is expected to close on 15 January 2027. Applicants should confirm every deadline on the funder’s own page before applying.',
    ],
    uncertaintyBn:
      'আবেদনের আগে কমনওয়েলথ বৃত্তি কমিশনের অফিসিয়াল পেজে সময়সীমা ও যোগ্যতা নিশ্চিত করে নিন।',
    uncertaintyEn:
      'Confirm the deadline and eligibility on the Commonwealth Scholarship Commission’s official page before applying.',
    sourceNameBn: 'স্টুডেন্ট স্টার্লিং — ইউকে বৃত্তি',
    sourceNameEn: 'Student Sterling — UK Scholarships',
    sourceUrl: 'https://studentsterling.co.uk/scholarships/international-students/',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'ssc-2027-routine-14-march',
    categoryBn: 'পরীক্ষা',
    categoryEn: 'Exams',
    date: '2026-08-24',
    headlineBn: 'এসএসসি ২০২৭ পরীক্ষা শুরু ১৪ মার্চ',
    headlineEn: 'SSC 2027 Exams Begin on 14 March',
    summaryBn:
      'শিক্ষা বোর্ডগুলো এসএসসি ও সমমান ২০২৭ পরীক্ষার সংশোধিত রুটিন প্রকাশ করেছে — লিখিত পরীক্ষা ১৪ মার্চ থেকে ১৫ এপ্রিল ২০২৭ পর্যন্ত চলবে, ব্যবহারিক পরীক্ষা ২২ এপ্রিলের মধ্যে শেষ হবে। প্রতিটি পরীক্ষা সকাল ১০টায় শুরু হবে, পূর্ণ সিলেবাসে।',
    summaryEn:
      'The education boards have published the revised routine for the SSC and equivalent examinations 2027 — written exams run from 14 March to 15 April 2027, with practical exams to finish by 22 April. Every paper starts at 10:00 am, on the full syllabus.',
    storyBn: [
      '২০২৭ সালের মাধ্যমিক স্কুল সার্টিফিকেট (এসএসসি) ও সমমান পরীক্ষা শুরু হবে রবিবার, ১৪ মার্চ ২০২৭, বাংলা প্রথম পত্র দিয়ে এবং চলবে বৃহস্পতিবার, ১৫ এপ্রিল ২০২৭ পর্যন্ত। ব্যবহারিক পরীক্ষা ২২ এপ্রিল ২০২৭-এর মধ্যে শেষ করতে হবে। প্রতিটি পরীক্ষা সকাল ১০টায় শুরু হবে এবং ১১টি শিক্ষা বোর্ডে — নয়টি সাধারণ বোর্ড, মাদ্রাসা ও কারিগরি বোর্ড — একই দিনে একই সময়ে পূর্ণ সিলেবাসে অনুষ্ঠিত হবে।',
      'প্রথম দিকের পরীক্ষাগুলো হলো: বাংলা প্রথম পত্র ১৪ মার্চ, বাংলা দ্বিতীয় পত্র ১৬ মার্চ, ইংরেজি প্রথম পত্র ১৮ মার্চ, ইংরেজি দ্বিতীয় পত্র ২১ মার্চ, আইসিটি ২২ মার্চ, গণিত ২৫ মার্চ এবং বাংলাদেশ ও বিশ্বপরিচয় ২৮ মার্চ। বিভাগভিত্তিক ও ঐচ্ছিক বিষয়গুলো ১৫ এপ্রিল পর্যন্ত চলবে। ফল প্রকাশিত হবে অফিসিয়াল ফল পোর্টাল educationboardresults.gov.bd-তে।',
      'এটি সংশোধিত রুটিন, প্রকাশিত হয়েছে ২৪ আগস্ট ২০২৬। প্রথম রুটিনে (১৫ আগস্ট) পরীক্ষা ৭ জানুয়ারি থেকে শুরু হওয়ার কথা ছিল; আন্তঃশিক্ষা বোর্ড সমন্বয় কমিটি রমজান ও ঈদুল ফিতরের জন্য শুরুর তারিখ পিছিয়ে দেয় — তাই জানুয়ারির তারিখগুলো আর প্রযোজ্য নয়। পরীক্ষার আগে নিজের বোর্ডের ওয়েবসাইটে চূড়ান্ত রুটিন দেখে নেওয়া উচিত।',
    ],
    storyEn: [
      'The Secondary School Certificate (SSC) and equivalent examinations for 2027 will begin on Sunday, 14 March 2027, with Bangla First Paper, and run until Thursday, 15 April 2027. Practical examinations must be completed by 22 April 2027. Every paper starts at 10:00 am, and the examinations are held on the full syllabus across all 11 education boards — nine general boards plus the Madrasah and Technical boards — on the same day at the same time.',
      'The opening papers are Bangla First Paper on 14 March, Bangla Second Paper on 16 March, English First Paper on 18 March, English Second Paper on 21 March, ICT on 22 March, Mathematics on 25 March and Bangladesh and Global Studies on 28 March. Group-based and optional subjects run until 15 April. Results are published on the official results portal at educationboardresults.gov.bd.',
      'This is the revised routine, published on 24 August 2026. The first routine, published on 15 August, had the examinations starting on 7 January; the Inter-Education Board Coordination Committee moved the start for Ramadan and Eid-ul-Fitr, so the January dates no longer apply. Candidates should confirm the final routine on their own board’s website before the examination.',
    ],
    sourceNameBn: 'শিক্ষা ওয়েব — এসএসসি রুটিন ২০২৭',
    sourceNameEn: 'ShikkhaWeb — SSC Routine 2027',
    sourceUrl: 'https://www.shikkhaweb.com/en/ssc/routine',
    verifiedDate: '2026-12-02',
  },
  // ── Batch 03 (11 Dec 2026): owner asked for fresh job +
  // education news. 7 items, each originally written from the
  // cited source, verified 11 Dec 2026. Bangla versions are
  // machine-translated then checked (labelled in the UI).
  {
    slug: 'du-science-unit-test-12-december-2026',
    categoryBn: 'ভর্তি',
    categoryEn: 'Admissions',
    date: '2026-12-11',
    headlineBn: 'ঢাকা বিশ্ববিদ্যালয়ের বিজ্ঞান ইউনিটের পরীক্ষা শনিবার, আসনপ্রতি লড়বে ৫৩ জন',
    headlineEn: 'Dhaka University Science Unit Test on Saturday; 53 Candidates per Seat',
    seoTitleBn: 'ঢাবি বিজ্ঞান ইউনিটের পরীক্ষা শনিবার',
    seoTitleEn: 'DU Science Unit Test: 53 Candidates per Seat',
    summaryBn:
      'ঢাকা বিশ্ববিদ্যালয়ের ২০২৬-২৭ শিক্ষাবর্ষের বিজ্ঞান ইউনিটের ভর্তি পরীক্ষা শনিবার, ১২ ডিসেম্বর ২০২৬ অনুষ্ঠিত হবে। ১,৮৯১টি আসনের বিপরীতে আবেদন করেছে ৯৯,৮৮৯ জন — অর্থাৎ প্রতি আসনের জন্য লড়বে গড়ে ৫৩ জন পরীক্ষার্থী।',
    summaryEn:
      'The University of Dhaka will hold its Science Unit admission test for the 2026-27 session on Saturday, 12 December 2026. A total of 99,889 candidates have applied for 1,891 seats — an average of about 53 candidates competing for every seat.',
    storyBn: [
      'ঢাকা বিশ্ববিদ্যালয়ের ২০২৬-২৭ শিক্ষাবর্ষের বিজ্ঞান ইউনিটের ভর্তি পরীক্ষা শনিবার, ১২ ডিসেম্বর ২০২৬ অনুষ্ঠিত হবে। এই ইউনিটে ১,৮৯১টি আসনের বিপরীতে আবেদন করেছে ৯৯,৮৮৯ জন পরীক্ষার্থী — প্রতি আসনের জন্য গড়ে প্রায় ৫৩ জনকে লড়তে হবে, যা এবারের ভর্তি মৌসুমের সবচেয়ে কঠিন প্রতিযোগিতাগুলোর একটি।',
      'বিশ্ববিদ্যালয় কর্তৃপক্ষ ইতিমধ্যে প্রবেশপত্র ও আসনবিন্যাস প্রকাশ করেছে। ভর্তি ওয়েবসাইটে প্রকাশিত বিজ্ঞপ্তি অনুযায়ী, পরীক্ষার্থীরা ১২ ডিসেম্বর সকাল ১০টা পর্যন্ত প্রবেশপত্র ডাউনলোড করতে পারবে। আসনবিন্যাস জানা যাবে ভর্তি পোর্টালে লগইন করে অথবা প্রবেশপত্রে দেওয়া নির্দেশনা অনুযায়ী এসএমএস পাঠিয়ে। পরীক্ষার্থীদের নির্ধারিত সময়ের কমপক্ষে ৩০ মিনিট আগে কেন্দ্রে ঢুকে আসন গ্রহণ করতে হবে।',
      'প্রতিটি পরীক্ষার্থীকে চারটি বিষয়ে উত্তর দিতে হবে। বিজ্ঞান বিভাগের শিক্ষার্থীদের জন্য পদার্থবিজ্ঞান ও রসায়ন বাধ্যতামূলক; উচ্চমাধ্যমিকে গণিত ও জীববিজ্ঞান দুটোই থাকলে চতুর্থ বিষয়ের বদলে বাংলা বা ইংরেজি বেছে নেওয়া যাবে। মানবিক, সাধারণ ও ব্যবসায় শিক্ষা বিভাগের শিক্ষার্থীদের বাংলা, ইংরেজি ও তথ্য ও যোগাযোগ প্রযুক্তি (আইসিটি) বাধ্যতামূলক, সঙ্গে গণিত, পরিসংখ্যান, মনোবিজ্ঞান, অর্থনীতি ও ভূগোলের যেকোনো একটি বেছে নিতে হবে। কোন কোন বিভাগে ভর্তির যোগ্যতা অর্জন করা যাবে, তা নির্ভর করবে পরীক্ষায় উত্তর দেওয়া চারটি বিষয়ের ওপর।',
      'পরীক্ষার হলে কালো কালির বলপয়েন্ট কলম ব্যবহার করতে হবে এবং বহুনির্বাচনি ও লিখিত — দুই অংশেই একই বিষয়ে উত্তর দিতে হবে। ক্যালকুলেটর, মোবাইল ফোন, স্মার্টওয়াচসহ সব ধরনের ইলেকট্রনিক যন্ত্র নিষিদ্ধ; সঙ্গে পাওয়া গেলে ব্যবহার না করলেও পরীক্ষার্থীকে বহিষ্কার করা হবে। এবার ঢাকা বিশ্ববিদ্যালয়ের পাঁচটি ইউনিটে ৬,১২৫টি আসনের বিপরীতে মোট ২,৪৮,২২৪টি আবেদন জমা পড়েছে। আসনবিন্যাস ও বিস্তারিত নির্দেশনা পাওয়া যাবে বিশ্ববিদ্যালয়ের অফিসিয়াল ভর্তি পোর্টাল admission.eis.du.ac.bd-তে।',
    ],
    storyEn: [
      'The University of Dhaka will hold its Science Unit admission test for the 2026-27 academic session on Saturday, 12 December 2026. A total of 99,889 candidates have applied for 1,891 seats in the unit — an average of about 53 candidates competing for every seat, making it one of the toughest contests of this admission season.',
      'The university authorities have already released the admit cards and seat plans. According to a notice published on the university\u2019s admission website, candidates can download their admit cards until 10:00 am on 12 December. Seat plans can be checked by logging in to the admission portal or by sending an SMS following the instructions printed on the admit card. Candidates must enter their examination centres and take their assigned seats at least 30 minutes before the scheduled time.',
      'Every candidate must answer questions in four subjects. For Science group students, Physics and Chemistry are compulsory; those who studied both Mathematics and Biology at the higher secondary level may choose Bangla or English instead of their fourth subject. Students from Humanities, General and Business Studies backgrounds must answer Bangla, English and Information and Communication Technology (ICT), along with one subject chosen from Mathematics, Statistics, Psychology, Economics and Geography. Eligibility for admission to specific departments and institutes will depend on the four subjects a candidate answers in the test.',
      'Candidates must use a black-ink ballpoint pen and answer the same subjects in both the MCQ and written sections. Calculators, mobile phones, smartwatches and other electronic devices are prohibited, and candidates found carrying them will be expelled even if they have not used them. This year, Dhaka University has received 248,224 applications against 6,125 seats across its five units. Seat arrangements and detailed examination instructions are available on the university\u2019s official admission portal, admission.eis.du.ac.bd.',
    ],
    sourceNameBn: 'মাই রেজাল্ট',
    sourceNameEn: 'My Result',
    sourceUrl: 'https://myresult.bd/du-science-unit-admission-test-tomorrow-53-candidates-per-seat-39262/',
    verifiedDate: '2026-12-11',
  },
  {
    slug: 'gst-cluster-application-dates-changed-2026',
    categoryBn: 'ভর্তি',
    categoryEn: 'Admissions',
    date: '2026-12-07',
    headlineBn: 'গুচ্ছ ভর্তির আবেদনের তারিখ বদলেছে: ১৫ ডিসেম্বর থেকে ১৫ জানুয়ারি',
    headlineEn: 'GST Cluster Admission Application Dates Changed: 15 December to 15 January',
    seoTitleBn: 'গুচ্ছ ভর্তির আবেদনের তারিখ বদলেছে',
    seoTitleEn: 'GST Cluster Application Dates Changed',
    summaryBn:
      'সাধারণ, বিজ্ঞান ও প্রযুক্তি (জিএসটি) গুচ্ছভুক্ত ২৩টি বিশ্ববিদ্যালয়ের ২০২৬-২৭ শিক্ষাবর্ষের ভর্তি আবেদনের সময়সীমা বদলানো হয়েছে। নতুন সিদ্ধান্ত অনুযায়ী আবেদন শুরু হবে ১৫ ডিসেম্বর ২০২৬ দুপুর ১২টায় এবং চলবে ১৫ জানুয়ারি ২০২৭ রাত ১১টা ৫৯ মিনিট পর্যন্ত।',
    summaryEn:
      'The application window for admission to the 23 universities in the General, Science and Technology (GST) cluster for the 2026-27 session has been changed. Under the new decision, applications will open at 12:00 noon on 15 December 2026 and close at 11:59 pm on 15 January 2027.',
    storyBn: [
      'সাধারণ, বিজ্ঞান ও প্রযুক্তি (জিএসটি) গুচ্ছভুক্ত বিশ্ববিদ্যালয়গুলোর ২০২৬-২৭ শিক্ষাবর্ষে স্নাতক প্রথম বর্ষের ভর্তি আবেদনের সময়সীমায় পরিবর্তন আনা হয়েছে। নতুন সিদ্ধান্ত অনুযায়ী, ভর্তি আবেদন শুরু হবে মঙ্গলবার, ১৫ ডিসেম্বর ২০২৬ দুপুর ১২টায় এবং আগ্রহীরা শুক্রবার, ১৫ জানুয়ারি ২০২৭ রাত ১১টা ৫৯ মিনিট পর্যন্ত আবেদন করতে পারবেন।',
      'সোমবার, ৭ ডিসেম্বর গুচ্ছের ভর্তি পরীক্ষা-সংক্রান্ত ওয়েবসাইটে এ তথ্য জানানো হয়। এর আগে ৫ ডিসেম্বর প্রকাশিত ভর্তি বিজ্ঞপ্তিতে আবেদনের সময়সীমা নির্ধারণ করা হয়েছিল ৯ ডিসেম্বর থেকে ১০ জানুয়ারি ২০২৭ পর্যন্ত — সেই সময়সূচি আর প্রযোজ্য নয়। আবেদন করতে হবে গুচ্ছের অফিসিয়াল ওয়েবসাইট www.gstadmission.ac.bd-এর মাধ্যমে। এবার গুচ্ছে ২৩টি বিশ্ববিদ্যালয় নিশ্চিত হয়েছে।',
      'ভর্তি পরীক্ষা শুরু হবে আগামী বছরের মার্চে। সি ইউনিটের (বাণিজ্য) পরীক্ষা শুক্রবার, ১৯ মার্চ ২০২৭ বেলা ১১টা থেকে দুপুর ১২টা; বি ইউনিটের (মানবিক) পরীক্ষা শনিবার, ২০ মার্চ একই সময়ে; আর এ ইউনিটের (বিজ্ঞান) পরীক্ষা শনিবার, ২৭ মার্চ বেলা ১১টা থেকে দুপুর ১২টা পর্যন্ত। একই দিন বিকেল ৩টা থেকে ৪টা পর্যন্ত হবে আর্কিটেকচার ব্যবহারিক (ড্রইং) পরীক্ষা। পরীক্ষায় পাস নম্বর ৩০ এবং প্রতিটি ভুল উত্তরের জন্য ০.২৫ নম্বর কাটা যাবে।',
      'ইউনিটভিত্তিক আবেদনের যোগ্যতাও নির্ধারণ করা হয়েছে। এ ইউনিটে বিজ্ঞান শাখা থেকে উত্তীর্ণদের এসএসসি ও এইচএসসি উভয় পরীক্ষায় (চতুর্থ বিষয়সহ) ন্যূনতম জিপিএ-৩সহ মোট জিপিএ কমপক্ষে ৬.৫০ থাকতে হবে। বি ও সি ইউনিটে মানবিক ও বাণিজ্য শাখার শিক্ষার্থীদের উভয় পরীক্ষায় ন্যূনতম জিপিএ ২.৭৫সহ মোট জিপিএ কমপক্ষে ৬ থাকতে হবে। প্রতিটি ইউনিটের ফলাফল গুচ্ছের ওয়েবসাইটে প্রকাশ করা হবে এবং উত্তীর্ণরাই পছন্দের বিশ্ববিদ্যালয়ে ভর্তির জন্য আবেদন করতে পারবেন।',
    ],
    storyEn: [
      'The application window for first-year undergraduate admission to the General, Science and Technology (GST) cluster universities for the 2026-27 session has been changed. Under the new decision, applications will open at 12:00 noon on Tuesday, 15 December 2026, and candidates will be able to apply until 11:59 pm on Friday, 15 January 2027.',
      'The change was announced on the cluster admission website on Monday, 7 December. An earlier admission circular published on 5 December had set the application window from 9 December to 10 January 2027 — that schedule no longer applies. Applications must be submitted through the cluster\u2019s official website, www.gstadmission.ac.bd. A total of 23 universities have been confirmed in the cluster this year.',
      'The admission tests will begin in March next year. The Unit C (Business Studies) test will be held on Friday, 19 March 2027, from 11:00 am to 12:00 noon; the Unit B (Humanities) test on Saturday, 20 March, at the same time; and the Unit A (Science) test on Saturday, 27 March, from 11:00 am to 12:00 noon. The Architecture practical (drawing) test will follow on the same day from 3:00 pm to 4:00 pm. The pass mark is 30, and 0.25 marks will be deducted for each wrong answer.',
      'Unit-wise eligibility requirements have also been set. For Unit A, candidates who passed from the Science group must have a minimum GPA of 3.00 in each of the SSC and HSC examinations (including the fourth subject), with a combined GPA of at least 6.50. For Units B and C, Humanities and Business Studies candidates need a minimum GPA of 2.75 in each examination, with a combined GPA of at least 6.00. Results for each unit will be published on the GST admission website, and only those who pass will be able to apply for admission to their chosen universities.',
    ],
    sourceNameBn: 'প্রথম আলো',
    sourceNameEn: 'Prothom Alo',
    sourceUrl: 'https://www.prothomalo.com/amp/story/education%2Fadmission%2Fqikhwfrv9p',
    verifiedDate: '2026-12-11',
  },
  {
    slug: 'government-school-admission-applications-close-lottery-2027',
    categoryBn: 'ভর্তি',
    categoryEn: 'Admissions',
    date: '2026-12-10',
    headlineBn: 'সরকারি স্কুলে ভর্তির আবেদন শেষ ১১ ডিসেম্বর, প্রথম শ্রেণির লটারি ১৫ ডিসেম্বর',
    headlineEn: 'Government School Admission Applications Close on 11 December; Class 1 Lottery on 15 December',
    seoTitleBn: 'সরকারি স্কুল ভর্তি: আবেদন শেষ, লটারি ১৫ ডিসেম্বর',
    seoTitleEn: 'Govt School Admission Closes, Lottery 15 Dec',
    summaryBn:
      '২০২৭ শিক্ষাবর্ষে সরকারি স্কুলে ভর্তির অনলাইন আবেদন শেষ হয়েছে ১১ ডিসেম্বর ২০২৬। প্রথম শ্রেণির আসন পূরণ হবে ১৫ ডিসেম্বর বিকেল ৩টার ডিজিটাল লটারিতে, প্রবেশপত্র পাওয়া যাচ্ছে ১৪ ডিসেম্বর দুপুর ২টা থেকে, আর ঢাকার বাইরের সরকারি স্কুলগুলোতে ২য় থেকে ৯ম শ্রেণির ভর্তি পরীক্ষা হবে ১৭ থেকে ২৬ ডিসেম্বরের মধ্যে একই দিনে।',
    summaryEn:
      'Online applications for admission to government schools for the 2027 academic year closed on 11 December 2026. Class 1 seats will be filled through the digital lottery at 3:00 pm on 15 December, admit cards are available from 2:00 pm on 14 December, and government schools outside Dhaka will hold their Class 2 to 9 admission tests on one common day between 17 and 26 December.',
    storyBn: [
      '২০২৭ শিক্ষাবর্ষে সরকারি স্কুলে ভর্তির অনলাইন আবেদন শেষ হয়েছে ১১ ডিসেম্বর ২০২৬। আবেদন চলেছিল ৩ ডিসেম্বর থেকে gsa.teletalk.com.bd পোর্টালে, আর একটি আবেদনে সর্বোচ্চ পাঁচটি স্কুল বেছে নেওয়া গেছে। প্রথম শ্রেণির আসন পূরণ হবে মঙ্গলবার, ১৫ ডিসেম্বর বিকেল ৩টায় অনুষ্ঠেয় ডিজিটাল লটারির মাধ্যমে; ২য় থেকে ৯ম শ্রেণিতে ভর্তি হবে লিখিত পরীক্ষার মাধ্যমে, যার প্রবেশপত্র পাওয়া যাচ্ছে ১৪ ডিসেম্বর দুপুর ২টা থেকে।',
      'মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি) ৬ ডিসেম্বরের এক চিঠিতে ঢাকার বাইরের সরকারি স্কুলগুলোর পরীক্ষার সময়সূচি বদলেছে। নতুন নিয়ম অনুযায়ী, ঢাকা মহানগরীর বাইরের সরকারি মাধ্যমিক স্কুলগুলোকে ১৭ থেকে ২৬ ডিসেম্বরের মধ্যে যেকোনো একদিন ২য় থেকে ৯ম শ্রেণির ভর্তি পরীক্ষা নিতে হবে — তবে একই জেলা সদর বা একই উপজেলার সব সরকারি স্কুলে পরীক্ষা হবে একই দিনে। আগে স্কুলগুলো নিজেদের সুবিধামতো আলাদা দিন বেছে নিতে পারত; সেই সুযোগ আর থাকছে না।',
      'ঢাকা মহানগরীর ৪৯টি সরকারি স্কুলকে তিনটি গ্রুপে ভাগ করা হয়েছে: গ্রুপ এ-র পরীক্ষা বৃহস্পতিবার, ১৭ ডিসেম্বর; গ্রুপ বি-র পরীক্ষা শুক্রবার, ১৮ ডিসেম্বর; আর গ্রুপ সি-র পরীক্ষা শনিবার, ১৯ ডিসেম্বর। ২য় থেকে ৫ম শ্রেণির পরীক্ষা হবে ৫০ নম্বরের এক ঘণ্টার — বাংলা ১৫, ইংরেজি ১৫ ও গণিত ২০। ৬ষ্ঠ থেকে ৯ম শ্রেণির পরীক্ষা হবে ১০০ নম্বরের — বাংলা ৩০, ইংরেজি ৩০ ও গণিত ৪০। প্রতিটি স্কুল নিজেই প্রশ্নপত্র তৈরি করবে।',
      'নতুন নিয়মের ব্যবহারিক অর্থ হলো, একই উপজেলার সব সরকারি স্কুলে একই দিনে পরীক্ষা হওয়ায় একটি শিশু ওই উপজেলার মাত্র একটি সরকারি স্কুলেই পরীক্ষা দিতে পারবে — তাই আবেদনের শেষ দিনের আগেই স্কুল বাছাইয়ে সতর্ক থাকতে হবে। ঢাকার বাইরের অভিভাবকদের স্কুলের নোটিশ বোর্ড ও স্থানীয় শিক্ষা অফিসের দিকে নজর রাখতে বলা হয়েছে, কারণ জেলা সদর ও উপজেলাভিত্তিক চূড়ান্ত তারিখ স্থানীয় ভর্তি কমিটি ঠিক করবে।',
    ],
    storyEn: [
      'Online applications for admission to government schools for the 2027 academic year closed on 11 December 2026. Applications were open from 3 December on the gsa.teletalk.com.bd portal, and each application could list up to five schools. Class 1 seats will be filled through the digital lottery at 3:00 pm on Tuesday, 15 December, while admission to Classes 2 to 9 will be through a written test, with admit cards available from 2:00 pm on 14 December.',
      'The Directorate of Secondary and Higher Education (DSHE) changed the test schedule for government schools outside the capital in a letter dated 6 December. Under the new rule, government secondary schools outside Dhaka city must hold their Class 2 to 9 admission tests on one day between 17 and 26 December — but all government schools in the same district headquarters or the same upazila must test on the same day. Schools could previously pick different days to suit themselves; that option is now gone.',
      'The 49 government schools in Dhaka city have been divided into three groups: Group A tests on Thursday, 17 December; Group B on Friday, 18 December; and Group C on Saturday, 19 December. Classes 2 to 5 will sit a 50-mark, one-hour test — Bangla 15, English 15 and Mathematics 20. Classes 6 to 9 will sit a 100-mark test — Bangla 30, English 30 and Mathematics 40. Each school will set its own question paper.',
      'The practical effect of the new rule is that, with all government schools in one upazila testing on the same day, a child can sit the test at only one government school in that upazila — so school choices must be made carefully before the application deadline. Parents outside Dhaka have been asked to watch school notice boards and the local education office, as local admission committees will fix the exact date for each district headquarters and upazila.',
    ],
    sourceNameBn: 'জিএসএ পোর্টাল (ডিএসএইচই)',
    sourceNameEn: 'GSA Portal (DSHE)',
    sourceUrl: 'https://gsa.teletalk.com.bd',
    verifiedDate: '2026-12-15',
  },
  {
    slug: 'ntrca-teacher-circular-target-31-december-2026',
    categoryBn: 'চাকরি',
    categoryEn: 'Jobs',
    date: '2026-12-10',
    headlineBn: 'শিক্ষক নিয়োগের বিজ্ঞপ্তি ৩১ ডিসেম্বরের মধ্যে আসতে পারে, শূন্য পদ ৭৭,৭৯৯টি',
    headlineEn: 'Teacher Recruitment Circular May Come by 31 December; 77,799 Posts Vacant',
    seoTitleBn: 'শিক্ষক নিয়োগ বিজ্ঞপ্তি ৩১ ডিসেম্বরের মধ্যে?',
    seoTitleEn: 'Teacher Circular by 31 December? 77,799 Posts',
    summaryBn:
      'বেসরকারি স্কুল, কলেজ ও মাদ্রাসায় শিক্ষক নিয়োগের নতুন বিজ্ঞপ্তি ৩১ ডিসেম্বর ২০২৬-এর মধ্যে প্রকাশিত হতে পারে বলে প্রতিবেদনে বলা হয়েছে। এমপিওভুক্ত প্রতিষ্ঠানে শূন্য পদের সংখ্যা দাঁড়িয়েছে ৭৭,৭৯৯টিতে, তবে চূড়ান্ত সিদ্ধান্ত শিক্ষা মন্ত্রণালয়ের অনুমোদনের ওপর নির্ভর করছে।',
    summaryEn:
      'The new teacher recruitment circular for non-government schools, colleges and madrasas could be released by 31 December 2026, according to reports. Vacant posts in MPO-listed institutions stand at 77,799, but the final decision still depends on approval from the Ministry of Education.',
    storyBn: [
      'বেসরকারি স্কুল, কলেজ ও মাদ্রাসায় প্রবেশপদে শিক্ষক নিয়োগের বিজ্ঞপ্তি ৩১ ডিসেম্বর ২০২৬-এর মধ্যে প্রকাশিত হতে পারে। এই নিয়োগ পরিচালনা করে বেসরকারি শিক্ষক নিবন্ধন ও প্রত্যয়ন কর্তৃপক্ষ (এনটিআরসিএ)। বিজ্ঞপ্তি প্রকাশিত হলে বেসরকারি প্রতিষ্ঠানগুলোতে শিক্ষক পদের জন্য আবেদন শুরু হবে।',
      'এমপিওভুক্ত প্রতিষ্ঠানগুলো থেকে শূন্য পদের চাহিদা সংগ্রহ শেষ হয়েছে ১২ এপ্রিল। এনটিআরসিএর নতুন চাহিদাপত্র অনুযায়ী মোট শূন্য পদের সংখ্যা ৭৭,৭৯৯টি। সিলেবাসের কাজও এগিয়েছে: বিদ্যমান ১০৬টি পদের সিলেবাস হালনাগাদ করা হয়েছে এবং ১৩টি পদের জন্য নতুন সিলেবাসের খসড়া তৈরি হয়েছে, তবে প্রবেশপদের পরীক্ষার বিজ্ঞপ্তি এখনো প্রস্তুতির পর্যায়ে আছে।',
      'শিক্ষামন্ত্রী ড. এ এন এম এহসানুল হক মিলন আগে বলেছিলেন, সিলেবাস ও বিজ্ঞপ্তির অনুমোদন, অনলাইন আবেদন প্ল্যাটফর্ম হালনাগাদ এবং প্রশাসনিক ছাড়পত্র শেষ হলে ২০২৬ সালের অক্টোবরের দিকে বিজ্ঞপ্তি আসতে পারে। নতুন লক্ষ্য ৩১ ডিসেম্বর — তবে চূড়ান্ত সিদ্ধান্ত হবে শিক্ষা মন্ত্রণালয়ের অনুমোদনের পর। এনটিআরসিএর সূত্রের বরাতে বলা হয়েছে, প্রতিষ্ঠান প্রধান ও সহকারী প্রধানের মৌখিক পরীক্ষা ৯ ডিসেম্বরের মধ্যে শেষ হওয়ার কথা ছিল।',
      'এনটিআরসিএর আনুষ্ঠানিক বিজ্ঞপ্তিতেই যোগ্যতা, আবেদনের তারিখ, ফি ও পরীক্ষার ধরন জানানো হবে। ততদিন পর্যন্ত গণমাধ্যমে প্রকাশিত তারিখগুলো নিশ্চিত সময়সূচি নয়, কেবল লক্ষ্য। কিছু চাকরির পোর্টালে বিজ্ঞপ্তি ইতিমধ্যে প্রকাশিত হয়েছে বলে দাবি করা হলেও তা নিশ্চিত করা যায়নি — আবেদনের আগে এনটিআরসিএর অফিসিয়াল ওয়েবসাইট ও সরকারি ঘোষণা যাচাই করে নেওয়া উচিত।',
    ],
    storyEn: [
      'The teacher recruitment circular for entry-level posts in non-government schools, colleges and madrasas could be released by 31 December 2026. The recruitment is run by the Non-Government Teachers\u2019 Registration and Certification Authority (NTRCA). If issued, the notice would open the application window for teaching posts across private institutions.',
      'Collection of vacancy demands from MPO-listed institutions closed on 12 April. NTRCA\u2019s fresh demand letter has since put the total at 77,799 vacant posts. Syllabus work has also moved ahead: the syllabus for 106 existing posts has been updated and a new syllabus for 13 posts has been drafted, while the circular for the entry-level examination is still being prepared.',
      'Education Minister Dr ANM Ehsanul Hoque Milon had earlier said the circular could come around October 2026, once syllabus and circular approvals, updates to the online application platform and administrative sign-offs were complete. The newer target is 31 December, but the final decision will follow approval from the Ministry of Education. According to NTRCA sources cited in reports, oral tests for head teacher and assistant head teacher posts were due to end on 9 December.',
      'NTRCA\u2019s formal notice will set out eligibility, application dates, fees and the examination format. Until then, the dates in media reports are targets rather than confirmed schedules. Several job portals have carried notices saying the circular is already out, but that could not be confirmed — readers should check NTRCA\u2019s official website and government announcements before applying.',
    ],
    uncertaintyBn:
      '৩১ ডিসেম্বরের তারিখটি প্রতিবেদনে উল্লেখিত লক্ষ্য মাত্র, নিশ্চিত সময়সূচি নয়। চূড়ান্ত সিদ্ধান্ত শিক্ষা মন্ত্রণালয়ের অনুমোদনের পর জানা যাবে এবং আবেদনের তারিখ আনুষ্ঠানিক বিজ্ঞপ্তিতেই ঘোষণা করা হবে।',
    uncertaintyEn:
      'The 31 December date is a reported target, not a confirmed schedule. The final decision rests on Ministry of Education approval, and application dates will be announced only in the official circular.',
    sourceNameBn: 'দ্য বাংলাদেশ স্ট্যান্ডার্ড',
    sourceNameEn: 'The Bangladesh Standard',
    sourceUrl: 'https://thebangladeshstandard.com/news/19th-teacher-recruitment-circular-2026',
    verifiedDate: '2026-12-11',
  },
  {
    slug: 'primary-teacher-vacancies-promotions-2026',
    categoryBn: 'চাকরি',
    categoryEn: 'Jobs',
    date: '2026-12-10',
    headlineBn: 'সরকারি প্রাথমিক বিদ্যালয়ে প্রায় ৪৮ হাজার শিক্ষক পদ শূন্য, পদোন্নতি শুরু',
    headlineEn: 'About 48,000 Teacher Posts Vacant in Government Primary Schools; Promotions Restarting',
    seoTitleBn: 'প্রাথমিকে ৪৮ হাজার শিক্ষক পদ শূন্য',
    seoTitleEn: '48,000 Primary Teacher Posts Vacant',
    summaryBn:
      'সরকারি প্রাথমিক বিদ্যালয়গুলোতে প্রায় ৪৮ হাজার শিক্ষক পদ শূন্য রয়েছে — এর মধ্যে ৩৬ হাজারের বেশি প্রধান শিক্ষকের এবং প্রায় ১২ হাজার সহকারী শিক্ষকের পদ। মন্ত্রী বলেছেন, আদালতের বাধা কেটে যাওয়ায় ২০১৭ সাল থেকে আটকে থাকা প্রধান শিক্ষক পদোন্নতির কাজ এখন চলছে।',
    summaryEn:
      'About 48,000 teacher posts are vacant in Bangladesh\u2019s government primary schools — more than 36,000 head teacher posts and about 12,000 assistant teacher posts. The minister says head teacher promotions, stalled since 2017, are now moving after court hurdles were cleared.',
    storyBn: [
      'সরকারি প্রাথমিক বিদ্যালয়গুলোতে প্রায় ৪৮ হাজার শিক্ষক পদ শূন্য রয়েছে। ১০ ডিসেম্বরের এক প্রতিবেদন অনুযায়ী, এর মধ্যে ৩৬ হাজারের বেশি প্রধান শিক্ষকের পদ — মোট প্রায় ৬৫ হাজার অনুমোদিত পদের বিপরীতে — এবং প্রায় ১২ হাজার সহকারী শিক্ষকের পদ। প্রাথমিক শিক্ষা অধিদপ্তরের (ডিপিই) তথ্য অনুযায়ী, দেশে সরকারি প্রাথমিক বিদ্যালয় আছে ৬৫,৫৬৯টি এবং শিক্ষার্থী ১,০৬,১৭,৯৬২ জন। অর্ধেকের বেশি স্কুল দীর্ঘদিন ধরে নিয়মিত প্রধান শিক্ষক ছাড়াই চলছে; অনেক স্কুল চলছে জ্যেষ্ঠ সহকারী শিক্ষকের ভারপ্রাপ্ত দায়িত্বে।',
      'শিক্ষা ও প্রাথমিক ও গণশিক্ষামন্ত্রী ড. এ এন এম এহসানুল হক মিলন বলেছেন, ২০১৭ সাল থেকে প্রধান শিক্ষক পদোন্নতি হয়নি বলেই বেশিরভাগ স্কুলে নিয়মিত প্রধান নেই। পদোন্নতির আইনি বাধা এখন দূর হয়েছে এবং পদোন্নতির মাধ্যমে পদ পূরণের কাজ চলছে, তবে তিনি শেষ হওয়ার কোনো তারিখ দেননি। সারা দেশে জ্যেষ্ঠ সহকারী শিক্ষকদের হালনাগাদ জ্যেষ্ঠতা তালিকা তৈরি করা হচ্ছে, যাতে প্রধান শিক্ষকের পদগুলো পূরণ করা যায়। মন্ত্রণালয় সহকারী শিক্ষকের শূন্য পদে চলমান নিয়োগও দ্রুততর করছে এবং নতুন নিয়োগের সমন্বিত পরিকল্পনা তৈরি করছে।',
      'প্রতিমন্ত্রী ববি হাজ্জাজ ৭ ডিসেম্বর বলেছেন, ২০২৭ সালে প্রায় ৫০ হাজার শিক্ষক (প্রধান ও সহকারী) নিয়োগের প্রয়োজন হতে পারে, তবে এ বিষয়ে এখনো চূড়ান্ত সিদ্ধান্ত হয়নি। ১১ হাজারের বেশি নতুন নিয়োগ পাওয়া সহকারী শিক্ষক বর্তমানে যোগ দিচ্ছেন ও প্রশিক্ষণ নিচ্ছেন। আগামী বছর অবসরসহ নানা কারণে আরও ১০ থেকে ১২ হাজার পদ শূন্য হতে পারে।',
      'চাকরিপ্রার্থীদের জন্য গুরুত্বপূর্ণ বিষয় হলো, প্রধান শিক্ষকের শূন্য পদ বেশিরভাগই পদোন্নতির মাধ্যমে পূরণ হবে — এগুলো সরাসরি নতুন প্রবেশপদের চাকরি তৈরি করে না। তবে প্রতিটি পদোন্নতিতে একটি সহকারী শিক্ষকের পদ খালি হবে, যা প্রায় ১২ হাজার সহকারী শূন্য পদের সঙ্গে যোগ হবে। নতুন নিয়োগ বিজ্ঞপ্তির কোনো তারিখ এখনো ঘোষণা করা হয়নি — প্রার্থীদের ডিপিই বা মন্ত্রণালয়ের অফিসিয়াল বিজ্ঞপ্তির জন্য অপেক্ষা করতে হবে।',
    ],
    storyEn: [
      'About 48,000 teacher posts are vacant in Bangladesh\u2019s government primary schools. A report on 10 December put the gap at more than 36,000 head teacher posts — out of roughly 65,000 sanctioned posts — and about 12,000 assistant teacher posts. According to the Directorate of Primary Education (DPE), the country has 65,569 government primary schools with 10,617,962 enrolled students. More than half of the schools have gone without a regular head teacher for a long time, many of them run by a senior assistant teacher holding acting or additional charge.',
      'Education and Primary and Mass Education Minister Dr A N M Ehsanul Hoque Milon said no head teacher promotions have taken place since 2017, which is why most schools lack a regular head. He said the legal obstacles that held up promotions have now been resolved and work on filling the posts through promotion is under way, though he gave no completion date. Updated upazila-level seniority lists of senior assistant teachers are being prepared across the country so that head teacher posts can be filled. The ministry is also speeding up the ongoing recruitment for assistant teacher vacancies and preparing an integrated plan for new recruitment.',
      'State Minister Bobby Hajjaj said on 7 December that about 50,000 government primary teachers — head and assistant — may need to be recruited in 2027, stressing that no final decision has been taken yet. More than 11,000 newly recruited assistant teachers are currently joining and being trained. Another 10,000 to 12,000 posts may fall vacant next year through retirement and other reasons.',
      'For job seekers, the key point is that head teacher vacancies will mostly be filled by promotion, so they do not create the same number of new entry-level jobs. Every promotion, however, frees an assistant teacher post, adding to the roughly 12,000 assistant vacancies. No date for a new recruitment circular has been announced yet — candidates should wait for an official DPE or ministry circular.',
    ],
    uncertaintyBn:
      '২০২৭ সালে প্রায় ৫০ হাজার শিক্ষক নিয়োগের সংখ্যাটি প্রয়োজনের হিসাব মাত্র, শূন্য পদের বিজ্ঞপ্তি নয়। নতুন বিজ্ঞপ্তির তারিখ এখনো ঘোষণা করা হয়নি।',
    uncertaintyEn:
      'The figure of about 50,000 recruits in 2027 is an estimate of need, not a vacancy notice. No date for a new circular has been announced yet.',
    sourceNameBn: 'নিউজব্লগ বিডি',
    sourceNameEn: 'NewsBlog BD',
    sourceUrl: 'https://newsblog.bd/primary-teacher-recruitment/',
    verifiedDate: '2026-12-11',
  },
  {
    slug: 'biam-foundation-teacher-recruitment-2026',
    categoryBn: 'চাকরি',
    categoryEn: 'Jobs',
    date: '2026-12-01',
    headlineBn: 'বিয়াম ফাউন্ডেশনে ৬৫ পদে নিয়োগ, আবেদনের শেষ তারিখ ২৪ ডিসেম্বর',
    headlineEn: 'BIAM Foundation Recruiting for 65 Posts; Applications Close on 24 December',
    seoTitleBn: 'বিয়াম ফাউন্ডেশনে ৬৫ পদে নিয়োগ',
    seoTitleEn: 'BIAM Foundation Recruitment: 65 Posts',
    summaryBn:
      'বাংলাদেশ ইনস্টিটিউট অব অ্যাডমিনিস্ট্রেশন অ্যান্ড ম্যানেজমেন্ট (বিয়াম) ফাউন্ডেশন তার ২২টি ল্যাবরেটরি ও মডেল স্কুল অ্যান্ড কলেজে অধ্যক্ষ, সহকারী শিক্ষকসহ ৬৫টি শূন্য পদে নিয়োগের বিজ্ঞপ্তি দিয়েছে। অনলাইনে আবেদন করা যাবে ২৪ ডিসেম্বর ২০২৬ বিকেল ৫টা পর্যন্ত।',
    summaryEn:
      'The Bangladesh Institute of Administration and Management (BIAM) Foundation has invited applications for 65 vacant posts, including principals and assistant teachers, at its 22 laboratory and model schools and colleges. Online applications close at 5:00 pm on 24 December 2026.',
    storyBn: [
      'বাংলাদেশ ইনস্টিটিউট অব অ্যাডমিনিস্ট্রেশন অ্যান্ড ম্যানেজমেন্ট (বিয়াম) ফাউন্ডেশন তার ২২টি ল্যাবরেটরি ও মডেল স্কুল অ্যান্ড কলেজে ৬৫টি শূন্য পদে নিয়োগের বিজ্ঞপ্তি প্রকাশ করেছে। পদের মধ্যে রয়েছে অধ্যক্ষ, মাধ্যমিক ও প্রাথমিক স্তরের সহকারী শিক্ষক, প্রদর্শক, সহকারী গ্রন্থাগারিক, অফিস সহকারী-কাম-কম্পিউটার অপারেটর ও ক্যাশিয়ার। বেতন জাতীয় বেতন স্কেলের ৫ম থেকে ১৫তম গ্রেডে ৯,৭০০ থেকে ৬৯,৮৫০ টাকা।',
      'আবেদন করা যাবে শুধু অনলাইনে, টেলিটক পোর্টাল biam.teletalk.com.bd-এর মাধ্যমে — ১ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে বৃহস্পতিবার, ২৪ ডিসেম্বর ২০২৬ বিকেল ৫টা পর্যন্ত। বাংলাদেশের সব জেলার নারী ও পুরুষ উভয়ই আবেদন করতে পারবেন। পদভেদে শিক্ষাগত যোগ্যতা স্নাতক, স্নাতকোত্তর, ফাজিল বা সমমান এবং ডিপ্লোমা; কোনো পর্যায়েই তৃতীয় বিভাগ বা শ্রেণি গ্রহণযোগ্য নয়। বয়সসীমা পদভেদে সর্বোচ্চ ৩২, ৩৫ বা ৪৫ বছর (২৪ ডিসেম্বর ২০২৬ তারিখে)।',
      'মাধ্যমিক স্তরের সহকারী শিক্ষক পদের জন্য সংশ্লিষ্ট বিষয়ে কমপক্ষে দ্বিতীয় শ্রেণিসহ স্নাতক বা স্নাতকোত্তর ডিগ্রি লাগবে, বি.এড ডিগ্রিধারীরা অগ্রাধিকার পাবেন। প্রাথমিক স্তরের সহকারী শিক্ষকের জন্য সংশ্লিষ্ট বিষয়ে স্নাতক ও স্নাতকোত্তর দুটোই প্রয়োজন। অধ্যক্ষ পদের জন্য চার বছর মেয়াদি স্নাতক (সম্মান) বা স্নাতকোত্তর ডিগ্রি লাগবে, অধ্যক্ষ বা উপাধ্যক্ষ হিসেবে অভিজ্ঞতা থাকলে অগ্রাধিকার দেওয়া হবে।',
      'আবেদন ফরম পূরণের সময় সাম্প্রতিক রঙিন ছবি ও স্বাক্ষর আপলোড করতে হবে এবং আবেদন জমা দেওয়ার পর ইউজার আইডিসহ আবেদনকারীর কপি ডাউনলোড করে রাখতে হবে। ফি টেলিটক প্রিপেইড এসএমএসের মাধ্যমে জমা দিতে হবে আবেদনের ৭২ ঘণ্টার মধ্যে — অধ্যক্ষ পদের জন্য ২২৩ টাকা, সহকারী শিক্ষক ও কম্পিউটার অপারেটরের জন্য ১৬৮ টাকা এবং অন্যান্য পদের জন্য ১১২ টাকা। বিজ্ঞপ্তির স্মারক নম্বর ০৫.০৫.০০০০.০০০.০০৪.০৬.০০৪১.২৫-৩৮২। আবেদনের আগে অফিসিয়াল বিজ্ঞপ্তিতে নিজের পদের যোগ্যতা, বয়স ও ফি যাচাই করে নেওয়া উচিত।',
    ],
    storyEn: [
      'The Bangladesh Institute of Administration and Management (BIAM) Foundation has published a recruitment notice for 65 vacant posts at its 22 laboratory and model schools and colleges. The posts include principals, assistant teachers at secondary and primary level, demonstrators, assistant librarians, office assistant-cum-computer operators and cashiers. Salaries range from Tk 9,700 to Tk 69,850 in the 5th to 15th grades of the national pay scale.',
      'Applications must be submitted online only, through the Teletalk portal biam.teletalk.com.bd, from 10:00 am on 1 December 2026 until 5:00 pm on Thursday, 24 December 2026. Both men and women from every district of Bangladesh may apply. Depending on the post, the academic requirement ranges from graduation and post-graduation to Fazil or an equivalent degree and a diploma; a third division or class at any stage is not acceptable. The age limit is 32, 35 or 45 years as on 24 December 2026, depending on the post.',
      'Assistant teacher posts at secondary level require a bachelor\u2019s or master\u2019s degree in the relevant subject with at least second class or an equivalent CGPA, with B.Ed degree holders given priority. Primary-level assistant teacher posts require both graduation and post-graduation in the relevant subject. Principal posts require a four-year honours or master\u2019s degree, with preference for candidates experienced as principal or vice-principal.',
      'Applicants must upload a recent colour photograph and signature while filling in the form, and download the applicant\u2019s copy containing the User ID after submitting. The fee must be paid by Teletalk prepaid SMS within 72 hours of submission — Tk 223 for principal posts, Tk 168 for assistant teacher and computer operator posts, and Tk 112 for other posts. The circular reference number is 05.05.0000.000.004.06.0041.25-382. Candidates should check the qualification, age limit and fee for their post in the official circular before applying.',
    ],
    sourceNameBn: 'স্টুডেন্টস বিডি',
    sourceNameEn: 'Students BD',
    sourceUrl: 'https://students.bd/en/job/biam-foundation-job-circular-2026-apply-online-2',
    verifiedDate: '2026-12-11',
  },
  {
    slug: 'bangladesh-police-si-recruitment-2026',
    categoryBn: 'চাকরি',
    categoryEn: 'Jobs',
    date: '2026-12-07',
    headlineBn: 'পুলিশের সাব-ইন্সপেক্টর পদে আবেদন চলছে, শেষ তারিখ ২৬ ডিসেম্বর',
    headlineEn: 'Bangladesh Police Sub-Inspector Applications Open; Deadline 26 December',
    seoTitleBn: 'পুলিশে সাব-ইন্সপেক্টর নিয়োগ, শেষ ২৬ ডিসেম্বর',
    seoTitleEn: 'Police Sub-Inspector Recruitment 2026',
    summaryBn:
      'বাংলাদেশ পুলিশ ক্যাডেট সাব-ইন্সপেক্টর (নিরস্ত্র) পদে নিয়োগের বিজ্ঞপ্তি প্রকাশ করেছে। অনলাইনে আবেদন শুরু হয়েছে ৬ ডিসেম্বর ২০২৬ সকাল ১০টায় এবং চলবে ২৬ ডিসেম্বর রাত ১১টা ৫৯ মিনিট পর্যন্ত। নারী ও পুরুষ উভয়ই আবেদন করতে পারবেন।',
    summaryEn:
      'Bangladesh Police has published its recruitment circular for the post of Cadet Sub-Inspector (Unarmed). Online applications opened at 10:00 am on 6 December 2026 and will close at 11:59 pm on 26 December. Both women and men can apply.',
    storyBn: [
      'বাংলাদেশ পুলিশ ক্যাডেট সাব-ইন্সপেক্টর (নিরস্ত্র) পদে নিয়োগের বিজ্ঞপ্তি প্রকাশ করেছে। অনলাইনে আবেদন শুরু হয়েছে ৬ ডিসেম্বর ২০২৬ সকাল ১০টায় এবং শেষ হবে ২৬ ডিসেম্বর রাত ১১টা ৫৯ মিনিটে। আবেদন করতে হবে পুলিশের টেলিটক পোর্টাল police.teletalk.com.bd-এর মাধ্যমে। পদটি ১০ম গ্রেডের, মূল বেতন ৩২,০০০ থেকে ৭৭,৩০০ টাকা।',
      'আবেদনের জন্য স্বীকৃত বিশ্ববিদ্যালয় থেকে কমপক্ষে স্নাতক বা সমমানের ডিগ্রি এবং কম্পিউটার ব্যবহারের দক্ষতা ও অভিজ্ঞতা থাকতে হবে। প্রার্থীকে জন্মসূত্রে বাংলাদেশের স্থায়ী নাগরিক হতে হবে এবং অবিবাহিত থাকতে হবে — বিবাহবিচ্ছেদপ্রাপ্তরা আবেদন করতে পারবেন না, আর শিক্ষানবিশকাল শেষ না হওয়া পর্যন্ত অবিবাহিত থাকতে হবে। বয়সসীমা বিজ্ঞপ্তিতে উল্লেখ আছে; নিজের ক্ষেত্রে প্রযোজ্য বয়সের নিয়ম পূর্ণ বিজ্ঞপ্তি থেকে যাচাই করে নিতে হবে।',
      'শারীরিক মানদণ্ডও নির্ধারিত আছে। পুরুষ প্রার্থীদের উচ্চতা কমপক্ষে ৫ ফুট ৬ ইঞ্চি এবং বুকের মাপ স্বাভাবিক অবস্থায় ৩২ ইঞ্চি ও সম্প্রসারিত অবস্থায় ৩৪ ইঞ্চি হতে হবে। নারী প্রার্থীদের উচ্চতা কমপক্ষে ৫ ফুট ৪ ইঞ্চি। দৃষ্টিশক্তি বয়স ও উচ্চতা অনুযায়ী নির্ধারিত মানে পৌঁছাতে হবে। বিস্তারিত চিকিৎসা ও শারীরিক পরীক্ষার নিয়ম অফিসিয়াল বিজ্ঞপ্তিতে দেওয়া আছে।',
      'আবেদন ফি ৯৮ টাকা, যা ফরম পূরণের ৭২ ঘণ্টার মধ্যে টেলিটক প্রিপেইড নম্বর থেকে এসএমএসের মাধ্যমে পাঠাতে হবে; ফি ছাড়া আবেদন গ্রহণ করা হবে না। ফরম পূরণের পর পাওয়া ইউজার আইডি সংরক্ষণ করে রাখতে হবে এবং আবেদনপত্রের একটি মুদ্রিত কপি রেখে দিতে হবে। শেষ দিনের অপেক্ষা না করে আগেভাগে আবেদন ও ফি জমা দেওয়াই নিরাপদ, কারণ ২৫ বা ২৬ ডিসেম্বর ফরম পূরণ করলে ৭২ ঘণ্টার ফি-র সময়সীমা আবেদনের শেষ সময় পেরিয়ে যেতে পারে। সরকারি নিয়োগের আবেদন সরাসরি অনলাইনেই হয় — চাকরি পাইয়ে দেওয়ার নামে কাউকে টাকা দেবেন না।',
    ],
    storyEn: [
      'Bangladesh Police has published its recruitment circular for the post of Cadet Sub-Inspector (Unarmed). Online applications opened at 10:00 am on 6 December 2026 and will close at 11:59 pm on 26 December. Applications must be submitted through the police Teletalk portal, police.teletalk.com.bd. The post is in the 10th grade, with basic pay of Tk 32,000 to Tk 77,300.',
      'Applicants need at least a bachelor\u2019s degree or equivalent from a recognised university, together with computer-use skills and experience. Candidates must be permanent citizens of Bangladesh by birth and must be unmarried — divorced candidates cannot apply, and selected candidates must remain unmarried until the probation period ends. The age limit is stated in the circular; candidates should check the full notice for the age rule that applies to them.',
      'Physical standards are also fixed. Male candidates must be at least 5 feet 6 inches tall, with a chest measurement of 32 inches normal and 34 inches expanded. Female candidates must be at least 5 feet 4 inches tall. Eyesight must meet the standard set for the candidate\u2019s age and height. The detailed medical and physical test rules are given in the official circular.',
      'The application fee is Tk 98, payable by SMS from a Teletalk prepaid number within 72 hours of completing the form; an application without the fee will not be accepted. Candidates should keep the user ID received after completing the form and save a printed copy of the application. It is safest to apply and pay well before the deadline, because completing the form on 25 or 26 December could push the 72-hour fee window past the application closing time. Government recruitment applications are made directly online — do not pay anyone who promises to get you selected.',
    ],
    sourceNameBn: 'নিউজব্লগ বিডি',
    sourceNameEn: 'NewsBlog BD',
    sourceUrl: 'https://newsblog.bd/police-si-circular/',
    verifiedDate: '2026-12-11',
  },
  {
    slug: 'acc-constable-office-support-recruitment-2026',
    categoryBn: 'চাকরি',
    categoryEn: 'Jobs',
    date: '2026-12-10',
    headlineBn: 'দুর্নীতি দমন কমিশনে কনস্টেবল ও অফিস সহায়ক পদে ৪০ জনের নিয়োগ',
    headlineEn: 'Anti-Corruption Commission Recruiting 40 Constables and Office Support Staff',
    seoTitleBn: 'দুদকে কনস্টেবলসহ ৪০ পদে নিয়োগ',
    seoTitleEn: 'ACC Recruitment: 40 Constable & Support Posts',
    summaryBn:
      'দুর্নীতি দমন কমিশনের প্রধান কার্যালয়ে কনস্টেবল পদে ৩০ জন ও অফিস সহায়ক পদে ১০ জন নিয়োগের বিজ্ঞপ্তি প্রকাশিত হয়েছে। অনলাইনে আবেদন শুরু ২১ ডিসেম্বর ২০২৬ সকাল ১০টায়, শেষ ১৪ জানুয়ারি ২০২৭ বিকেল ৫টায়।',
    summaryEn:
      'The Anti-Corruption Commission (ACC) head office has invited applications for 30 constable posts and 10 office support staff posts. Online applications open at 10:00 am on 21 December 2026 and close at 5:00 pm on 14 January 2027.',
    storyBn: [
      'দুর্নীতি দমন কমিশন (দুদক) তার প্রধান কার্যালয়ের শূন্য পদে অস্থায়ী ভিত্তিতে নিয়োগের বিজ্ঞপ্তি প্রকাশ করেছে। কনস্টেবল পদে ৩০ জন নেওয়া হবে ১৭তম গ্রেডে, বেতন স্কেল ২১,৪০০–৫১,৯০০ টাকা; যোগ্যতা স্বীকৃত বোর্ড থেকে দ্বিতীয় বিভাগে মাধ্যমিক স্কুল বা সমমানের পরীক্ষায় উত্তীর্ণ। অফিস সহায়ক পদে ১০ জন নেওয়া হবে ২০তম গ্রেডে, বেতন স্কেল ২০,০০০–৪৮,৪০০ টাকা; যোগ্যতা অষ্টম শ্রেণি উত্তীর্ণ। একজন প্রার্থী কেবল একটি পদে আবেদন করতে পারবেন।',
      'আবেদন করা যাবে শুধু অনলাইনে, টেলিটক পোর্টাল acc.teletalk.com.bd-এর মাধ্যমে — ২১ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ১৪ জানুয়ারি ২০২৭ বিকেল ৫টা পর্যন্ত। ১ ডিসেম্বর ২০২৬ তারিখে প্রার্থীর বয়স সর্বনিম্ন ১৮ ও অনূর্ধ্ব ৩২ বছর হতে হবে। আবেদন ফি ৫০ টাকা ও টেলিটক সার্ভিস চার্জসহ মোট ৫৬ টাকা, যা টেলিটক প্রিপেইড মোবাইল থেকে এসএমএসের মাধ্যমে জমা দিতে হবে।',
      'আবেদনের আগে কমিশনের অফিসিয়াল ওয়েবসাইট acc.org.bd থেকে পূর্ণ বিজ্ঞপ্তি পড়ে নিজের যোগ্যতা ও বয়স মিলিয়ে নেওয়া উচিত। সরকারি নিয়োগে আবেদন সরাসরি অনলাইনেই হয় — চাকরি পাইয়ে দেওয়ার নামে কাউকে টাকা দেবেন না।',
    ],
    storyEn: [
      'The Anti-Corruption Commission (ACC) has published a recruitment notice for vacant posts at its head office on a temporary basis. Thirty constables will be recruited in the 17th grade, pay scale Tk 21,400–51,900; applicants must have passed the secondary school or equivalent examination in the second division from a recognised board. Ten office support staff will be recruited in the 20th grade, pay scale Tk 20,000–48,400; the requirement is passing class eight. One candidate may apply for only one post.',
      'Applications must be submitted online only, through the Teletalk portal acc.teletalk.com.bd, from 10:00 am on 21 December 2026 until 5:00 pm on 14 January 2027. Candidates must be at least 18 and at most 32 years old on 1 December 2026. The application fee is Tk 56 in total including the Teletalk service charge, payable by SMS from a Teletalk prepaid mobile.',
      'Before applying, candidates should read the full circular on the commission\u2019s official website, acc.org.bd, and check their qualification and age against it. Government recruitment applications are made directly online — do not pay anyone who promises to get you selected.',
    ],
    sourceNameBn: 'দুর্নীতি দমন কমিশন',
    sourceNameEn: 'Anti-Corruption Commission',
    sourceUrl: 'https://acc.org.bd',
    verifiedDate: '2026-12-13',
  },
  {
    slug: 'brri-scientific-officer-recruitment-2026',
    categoryBn: 'চাকরি',
    categoryEn: 'Jobs',
    date: '2026-12-12',
    headlineBn: 'ধান গবেষণা ইনস্টিটিউটে সাইন্টিফিক ও অডিট অফিসার পদে নিয়োগ',
    headlineEn: 'Bangladesh Rice Research Institute Recruiting Scientific and Audit Officers',
    seoTitleBn: 'ধান গবেষণা ইনস্টিটিউটে অফিসার নিয়োগ',
    seoTitleEn: 'BRRI Scientific & Audit Officer Recruitment',
    summaryBn:
      'বাংলাদেশ ধান গবেষণা ইনস্টিটিউট (ব্রি), গাজীপুর বিজ্ঞপ্তি নং-০১ (২০২৬-২০২৭)-এর মাধ্যমে ৯ম গ্রেডের ৯টি পদে নিয়োগ দেবে। অনলাইনে আবেদন ১৫ ডিসেম্বর ২০২৬ থেকে ১১ জানুয়ারি ২০২৭ বিকেল ৫টা পর্যন্ত।',
    summaryEn:
      'The Bangladesh Rice Research Institute (BRRI), Gazipur will recruit for nine 9th-grade posts under circular No. 01 (2026-2027). Online applications run from 15 December 2026 to 5:00 pm on 11 January 2027.',
    storyBn: [
      'বাংলাদেশ ধান গবেষণা ইনস্টিটিউট (ব্রি), গাজীপুর রাজস্ব বাজেটভুক্ত শূন্য পদে নিয়োগের বিজ্ঞপ্তি নং-০১ (২০২৬-২০২৭) প্রকাশ করেছে। সাইন্টিফিক অফিসার পদে ৭ জন (অ্যাপ্লায়েড রিসার্চ, রাইস ফার্মিং, প্ল্যান্ট প্যাথলজি, সয়েল সায়েন্স, এন্টোমলজি ও অ্যাগ্রোনমি), সাইন্টিফিক অফিসার (ইরিগেশন অ্যান্ড ওয়াটার ম্যানেজমেন্ট) পদে ১ জন এবং অডিট অফিসার পদে ১ জন নেওয়া হবে। সব পদই ৯ম গ্রেডের, বেতন স্কেল ৪৪,০০০–১,০৫,৯০০ টাকা।',
      'সাইন্টিফিক অফিসার পদের জন্য কৃষি বিজ্ঞানে স্নাতক (সম্মান) বা সমমানের ডিগ্রি লাগবে, শিক্ষাজীবনে সকল স্তরে অন্যূন দ্বিতীয় বিভাগ থাকতে হবে। ইরিগেশন অ্যান্ড ওয়াটার ম্যানেজমেন্ট পদের জন্য কৃষি প্রকৌশলে স্নাতক ডিগ্রি এবং অডিট অফিসার পদের জন্য বাণিজ্যে দ্বিতীয় শ্রেণির স্নাতকোত্তর বা প্রথম শ্রেণির স্নাতক (সম্মান) ডিগ্রি প্রয়োজন। ১ ডিসেম্বর ২০২৬ তারিখে বয়স ১৮ থেকে ৩২ বছরের মধ্যে হতে হবে।',
      'আবেদন করা যাবে শুধু অনলাইনে, টেলিটক পোর্টাল brri.teletalk.com.bd-এর মাধ্যমে — ১৫ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ১১ জানুয়ারি ২০২৭ বিকেল ৫টা পর্যন্ত। আবেদনের আগে ইনস্টিটিউটের অফিসিয়াল ওয়েবসাইট www.brri.gov.bd থেকে পূর্ণ বিজ্ঞপ্তি পড়ে নিজের বিষয় ও যোগ্যতা মিলিয়ে নেওয়া উচিত।',
    ],
    storyEn: [
      'The Bangladesh Rice Research Institute (BRRI), Gazipur has published circular No. 01 (2026-2027) for vacant revenue-budget posts. Seven scientific officers will be recruited (applied research, rice farming, plant pathology, soil science, entomology and agronomy), along with one scientific officer (irrigation and water management) and one audit officer. All posts are in the 9th grade, pay scale Tk 44,000–105,900.',
      'Scientific officer posts require an honours degree in agricultural science or equivalent, with at least second division at every stage of education. The irrigation and water management post requires a bachelor\u2019s degree in agricultural engineering, and the audit officer post requires a second-class master\u2019s or first-class honours degree in commerce. Candidates must be between 18 and 32 years old on 1 December 2026.',
      'Applications must be submitted online only, through the Teletalk portal brri.teletalk.com.bd, from 10:00 am on 15 December 2026 until 5:00 pm on 11 January 2027. Before applying, candidates should read the full circular on the institute\u2019s official website, www.brri.gov.bd, and check their subject and qualification against it.',
    ],
    sourceNameBn: 'বাংলাদেশ ধান গবেষণা ইনস্টিটিউট',
    sourceNameEn: 'Bangladesh Rice Research Institute',
    sourceUrl: 'https://www.brri.gov.bd',
    verifiedDate: '2026-12-13',
  },
  {
    slug: 'brri-recruitment-circular-02-2026',
    categoryBn: 'চাকরি',
    categoryEn: 'Jobs',
    date: '2026-12-12',
    headlineBn: 'ধান গবেষণা ইনস্টিটিউটে বিজ্ঞপ্তি নং-০২-এ ৪৫ পদে নিয়োগ',
    headlineEn: 'Bangladesh Rice Research Institute Recruiting for 45 Posts under Circular No. 02',
    seoTitleBn: 'BRRI বিজ্ঞপ্তি-০২: ৪৫ পদে নিয়োগ',
    seoTitleEn: 'BRRI Circular 02: Recruitment for 45 Posts',
    summaryBn:
      'বাংলাদেশ ধান গবেষণা ইনস্টিটিউট (ব্রি), গাজীপুর নিয়োগ বিজ্ঞপ্তি নং-০২ (২০২৬-২০২৭)-এর মাধ্যমে ১৮টি ক্যাটাগরিতে ৪৫টি পদে নিয়োগ দেবে। অনলাইনে আবেদন ১৫ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ১১ জানুয়ারি ২০২৭ বিকেল ৫টা পর্যন্ত।',
    summaryEn:
      'The Bangladesh Rice Research Institute (BRRI), Gazipur will recruit for 45 posts in 18 categories under recruitment circular No. 02 (2026-2027). Online applications run from 10:00 am on 15 December 2026 to 5:00 pm on 11 January 2027.',
    storyBn: [
      'বাংলাদেশ ধান গবেষণা ইনস্টিটিউট (ব্রি), গাজীপুর রাজস্ব বাজেটভুক্ত শূন্য পদে নিয়োগ বিজ্ঞপ্তি নং-০২ (২০২৬-২০২৭) প্রকাশ করেছে। সবচেয়ে বেশি নেওয়া হবে সাব-অ্যাসিস্ট্যান্ট ইঞ্জিনিয়ার পদে ১৬ জন ও ফোরম্যান পদে ৩ জন। এছাড়া অ্যাসিস্ট্যান্ট অ্যাকাউন্টস অফিসার ১, স্টোর অফিসার ২, অ্যাসিস্ট্যান্ট লাইব্রেরিয়ান ১, সাঁটমুদ্রাক্ষরিক কাম কম্পিউটার অপারেটর ৪, ফটোগ্রাফার ১, সিনিয়র সায়েন্টিফিক অ্যাসিস্ট্যান্ট ১, সায়েন্টিফিক অ্যাসিস্ট্যান্ট ১, অফিস সহকারী কাম কম্পিউটার মুদ্রাক্ষরিক ৪, ট্রাক্টর ড্রাইভার ১, ইলেকট্রিশিয়ান ২, ল্যাবরেটরি অ্যাটেনডেন্ট ১, ওয়ার্কশপ অ্যাটেনডেন্ট ১, সার্ভিসম্যান ১, অফিস সহায়ক ৩, নিরাপত্তা প্রহরী ১ ও পরিচ্ছন্নতাকর্মী ১ জন নেওয়া হবে — মোট ৪৫টি পদ, গ্রেড-১০ থেকে গ্রেড-২০ পর্যন্ত।',
      'যোগ্যতা পদভেদে আলাদা — সাব-অ্যাসিস্ট্যান্ট ইঞ্জিনিয়ার ও ফোরম্যান পদের জন্য সংশ্লিষ্ট বিষয়ে ডিপ্লোমা, অ্যাসিস্ট্যান্ট অ্যাকাউন্টস অফিসারের জন্য বাণিজ্যে স্নাতক, সায়েন্টিফিক অ্যাসিস্ট্যান্ট পদের জন্য কৃষি ডিপ্লোমা বা কৃষি বিজ্ঞানে উচ্চ মাধ্যমিক, অফিস সহকারী পদের জন্য উচ্চ মাধ্যমিকসহ টাইপিংয়ের গতি এবং অফিস সহায়ক, নিরাপত্তা প্রহরী ও পরিচ্ছন্নতাকর্মী পদের জন্য মাধ্যমিক বা অষ্টম শ্রেণি পাস লাগবে। ১ ডিসেম্বর ২০২৬ তারিখে বয়স ১৮ থেকে ৩২ বছরের মধ্যে হতে হবে।',
      'আবেদন করা যাবে শুধু অনলাইনে, টেলিটক পোর্টাল brri.teletalk.com.bd-এর মাধ্যমে — ১৫ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ১১ জানুয়ারি ২০২৭ বিকেল ৫টা পর্যন্ত। একজন প্রার্থী কেবল একটি পদে আবেদন করতে পারবেন। আবেদনের আগে ইনস্টিটিউটের অফিসিয়াল ওয়েবসাইট www.brri.gov.bd থেকে পূর্ণ বিজ্ঞপ্তি পড়ে নিজের পদের যোগ্যতা মিলিয়ে নেওয়া উচিত।',
    ],
    storyEn: [
      'The Bangladesh Rice Research Institute (BRRI), Gazipur has published recruitment circular No. 02 (2026-2027) for vacant revenue-budget posts. The largest intakes are 16 sub-assistant engineers and 3 foremen. The circular also covers 1 assistant accounts officer, 2 store officers, 1 assistant librarian, 4 stenographer-cum-computer operators, 1 photographer, 1 senior scientific assistant, 1 scientific assistant, 4 office assistant-cum-computer typists, 1 tractor driver, 2 electricians, 1 laboratory attendant, 1 workshop attendant, 1 serviceman, 3 office support staff, 1 security guard and 1 cleaner — 45 posts in total, from grade 10 to grade 20.',
      'Qualifications differ by post — a diploma in the relevant subject for sub-assistant engineer and foreman posts, a commerce degree for the assistant accounts officer, an agriculture diploma or higher secondary in agricultural science for scientific assistant posts, higher secondary with typing speed for office assistant posts, and secondary or class-eight completion for office support, security guard and cleaner posts. Candidates must be between 18 and 32 years old on 1 December 2026.',
      'Applications must be submitted online only, through the Teletalk portal brri.teletalk.com.bd, from 10:00 am on 15 December 2026 until 5:00 pm on 11 January 2027. One candidate may apply for only one post. Before applying, candidates should read the full circular on the institute’s official website, www.brri.gov.bd, and check the qualification for their post against it.',
    ],
    sourceNameBn: 'বাংলাদেশ ধান গবেষণা ইনস্টিটিউট',
    sourceNameEn: 'Bangladesh Rice Research Institute',
    sourceUrl: 'https://www.brri.gov.bd',
    verifiedDate: '2026-12-13',
  },
  {
    slug: 'sadharan-bima-corporation-recruitment-2026',
    categoryBn: 'চাকরি',
    categoryEn: 'Jobs',
    date: '2026-12-09',
    headlineBn: 'সাধারণ বীমা কর্পোরেশনে ১৯৯ পদে নিয়োগ, আবেদন শুরু ১৫ ডিসেম্বর',
    headlineEn: 'Sadharan Bima Corporation Recruiting for 199 Posts; Applications Open 15 December',
    seoTitleBn: 'সাধারণ বীমায় ১৯৯ পদে নিয়োগ শুরু',
    seoTitleEn: 'Sadharan Bima Recruitment: 199 Posts Open',
    summaryBn:
      'সাধারণ বীমা কর্পোরেশন অফিস সহকারী কাম-কম্পিউটার মুদ্রাক্ষরিক, গাড়িচালক ও এমএলএসএস পদে মোট ১৯৯ জন নিয়োগ দেবে। অনলাইনে আবেদন ১৫ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ৫ জানুয়ারি ২০২৭ বিকেল ৫টা পর্যন্ত।',
    summaryEn:
      'Sadharan Bima Corporation will recruit 199 people as office assistant-cum-computer typists, drivers and MLSS (office support). Online applications run from 10:00 am on 15 December 2026 to 5:00 pm on 5 January 2027.',
    storyBn: [
      'অর্থ মন্ত্রণালয়ের আর্থিক প্রতিষ্ঠান বিভাগের অধীন রাষ্ট্রীয় প্রতিষ্ঠান সাধারণ বীমা কর্পোরেশন অস্থায়ী শূন্য পদে সরাসরি নিয়োগের বিজ্ঞপ্তি প্রকাশ করেছে। অফিস সহকারী কাম-কম্পিউটার মুদ্রাক্ষরিক পদে ১২২ জন (গ্রেড-১৬, বেতন ২১,৯০০–৫২,৯০০ টাকা), গাড়িচালক পদে ১২ জন (গ্রেড-১৬) এবং এমএলএসএস (অফিস সহায়ক) পদে ৬৫ জন (গ্রেড-২০, বেতন ২০,০০০–৪৮,৪০০ টাকা) নেওয়া হবে। বাংলাদেশের সব জেলার প্রার্থীরা আবেদন করতে পারবেন।',
      'অফিস সহকারী পদের জন্য উচ্চ মাধ্যমিক পাস এবং বাংলায় মিনিটে ২৮ ও ইংরেজিতে ২০ শব্দ টাইপের গতি লাগবে, কম্পিউটারে অভিজ্ঞতা থাকলে অগ্রাধিকার দেওয়া হবে। গাড়িচালক পদের জন্য অষ্টম শ্রেণি পাস, ৩ বছরের ড্রাইভিং অভিজ্ঞতা ও বৈধ ড্রাইভিং লাইসেন্স প্রয়োজন। এমএলএসএস পদের যোগ্যতা অষ্টম শ্রেণি পাস। ১ ডিসেম্বর ২০২৬ তারিখে বয়স ১৮ থেকে ৩২ বছরের মধ্যে হতে হবে।',
      'আবেদন করা যাবে শুধু অনলাইনে, টেলিটক পোর্টাল sbc.teletalk.com.bd-এর মাধ্যমে — ১৫ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ৫ জানুয়ারি ২০২৭ বিকেল ৫টা পর্যন্ত। আবেদন ফি অফিস সহকারী ও গাড়িচালক পদের জন্য ১১২ টাকা এবং এমএলএসএস পদের জন্য ৫৬ টাকা (সার্ভিস চার্জসহ), টেলিটক প্রিপেইড এসএমএসে জমা দিতে হবে। আবেদনের আগে কর্পোরেশনের অফিসিয়াল ওয়েবসাইট www.sbc.gov.bd থেকে পূর্ণ বিজ্ঞপ্তি যাচাই করে নেওয়া উচিত।',
    ],
    storyEn: [
      'Sadharan Bima Corporation, a state institution under the Financial Institutions Division of the Ministry of Finance, has published a direct recruitment notice for temporary vacant posts. It will recruit 122 office assistant-cum-computer typists (grade 16, pay Tk 21,900–52,900), 12 drivers (grade 16) and 65 MLSS office support staff (grade 20, pay Tk 20,000–48,400). Candidates from every district of Bangladesh may apply.',
      'Office assistant posts require higher secondary completion with typing speeds of 28 words per minute in Bangla and 20 in English; computer experience will be preferred. Driver posts require class eight completion, three years of driving experience and a valid driving licence. MLSS posts require class eight completion. Candidates must be between 18 and 32 years old on 1 December 2026.',
      'Applications must be submitted online only, through the Teletalk portal sbc.teletalk.com.bd, from 10:00 am on 15 December 2026 until 5:00 pm on 5 January 2027. The fee is Tk 112 for office assistant and driver posts and Tk 56 for MLSS posts, including service charge, payable by Teletalk prepaid SMS. Before applying, candidates should check the full circular on the corporation\u2019s official website, www.sbc.gov.bd.',
    ],
    sourceNameBn: 'সাধারণ বীমা কর্পোরেশন',
    sourceNameEn: 'Sadharan Bima Corporation',
    sourceUrl: 'https://www.sbc.gov.bd',
    verifiedDate: '2026-12-13',
  },
  {
    slug: 'lged-recruitment-263-posts-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-12-08',
    headlineBn: 'এলজিইডিতে সার্ভেয়ারসহ ২৬৩ পদে নিয়োগ, আবেদন শুরু ১৫ ডিসেম্বর',
    headlineEn: 'LGED Recruiting for 263 Posts Including Surveyors; Applications Open 15 December',
    seoTitleBn: 'এলজিইডিতে ২৬৩ পদে নিয়োগ শুরু',
    seoTitleEn: 'LGED Recruitment: 263 Posts, Apply Now',
    summaryBn: 'স্থানীয় সরকার প্রকৌশল অধিদপ্তর (এলজিইডি) রাজস্ব খাতের তিনটি পদে মোট ২৬৩ জন নিয়োগ দেবে — সার্ভেয়ার ২২৩, হিসাবরক্ষক ২০ ও উচ্চমান সহকারী ২০। অনলাইনে আবেদন ১৫ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ১৪ জানুয়ারি ২০২৭ বিকেল ৫টা পর্যন্ত।',
    summaryEn: 'The Local Government Engineering Department (LGED) will recruit 263 people in three revenue posts — 223 surveyors, 20 accountants and 20 upper division assistants. Online applications run from 10:00 am on 15 December 2026 to 5:00 pm on 14 January 2027.',
    storyBn: [
      'স্থানীয় সরকার বিভাগের অধীন স্থানীয় সরকার প্রকৌশল অধিদপ্তর (এলজিইডি) রাজস্ব খাতভুক্ত তিনটি পদে মোট ২৬৩ জন নিয়োগের বিজ্ঞপ্তি প্রকাশ করেছে। সার্ভেয়ার পদে ২২৩ জন (গ্রেড-১৬, বেতন ২১,৯০০–৫২,৯০০ টাকা), হিসাবরক্ষক পদে ২০ জন ও উচ্চমান সহকারী পদে ২০ জন (দুটোই গ্রেড-১৪, বেতন ২৩,৫০০–৫৬,৮০০ টাকা) নেওয়া হবে।',
      'হিসাবরক্ষক পদের জন্য বাণিজ্যে দ্বিতীয় শ্রেণি বা সমমানের সিজিপিএসহ স্নাতক, উচ্চমান সহকারী পদের জন্য যেকোনো বিষয়ে স্নাতক এবং সার্ভেয়ার পদের জন্য স্বীকৃত ইনস্টিটিউট থেকে অন্যূন সার্ভে ডিপ্লোমা লাগবে। ৮ ডিসেম্বর ২০২৬ তারিখে বয়স ১৮ থেকে ৩২ বছরের মধ্যে হতে হবে।',
      'আবেদন করা যাবে শুধু অনলাইনে, টেলিটক পোর্টাল lged.teletalk.com.bd-এর মাধ্যমে — ১৫ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ১৪ জানুয়ারি ২০২৭ বিকেল ৫টা পর্যন্ত। আবেদন ফি মোট ১১২ টাকা, অনগ্রসর শ্রেণির প্রার্থীদের জন্য ৫৬ টাকা, টেলিটক প্রিপেইড এসএমএসে ৭২ ঘণ্টার মধ্যে জমা দিতে হবে। আবেদনের আগে এলজিইডির অফিসিয়াল ওয়েবসাইট www.lged.gov.bd থেকে পূর্ণ বিজ্ঞপ্তি যাচাই করে নেওয়া উচিত।',
    ],
    storyEn: [
      'The Local Government Engineering Department (LGED), under the Local Government Division, has published a recruitment notice for 263 revenue posts: 223 surveyors (grade 16, pay Tk 21,900–52,900), 20 accountants and 20 upper division assistants (both grade 14, pay Tk 23,500–56,800).',
      'Accountant posts require a bachelor\u2019s degree in commerce with at least second class or equivalent CGPA, upper division assistant posts a bachelor\u2019s degree in any subject, and surveyor posts at least a diploma in survey from a recognised institute. Candidates must be between 18 and 32 years old on 8 December 2026.',
      'Applications must be submitted online only, through the Teletalk portal lged.teletalk.com.bd, from 10:00 am on 15 December 2026 until 5:00 pm on 14 January 2027. The fee is Tk 112 in total, or Tk 56 for underprivileged candidates, payable by Teletalk prepaid SMS within 72 hours. Before applying, candidates should check the full circular on LGED\u2019s official website, www.lged.gov.bd.',
    ],
    sourceNameBn: 'স্থানীয় সরকার প্রকৌশল অধিদপ্তর', sourceNameEn: 'Local Government Engineering Department',
    sourceUrl: 'https://www.lged.gov.bd', verifiedDate: '2026-12-13',
  },
  {
    slug: 'land-ministry-surveyor-recruitment-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-12-08',
    headlineBn: 'ভূমি মন্ত্রণালয়ে সার্ভেয়ার পদে ৩০২ জনের স্থায়ী নিয়োগ',
    headlineEn: 'Ministry of Land Recruiting 302 Surveyors in Permanent Posts',
    seoTitleBn: 'ভূমি মন্ত্রণালয়ে ৩০২ সার্ভেয়ার নিয়োগ',
    seoTitleEn: 'Land Ministry: 302 Surveyor Posts',
    summaryBn: 'ভূমি মন্ত্রণালয় সার্ভেয়ার পদে ৩০২ জনকে স্থায়ী নিয়োগ দেবে। অনলাইনে আবেদন ১৩ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ১২ জানুয়ারি ২০২৭ বিকেল ৫টা পর্যন্ত।',
    summaryEn: 'The Ministry of Land will recruit 302 surveyors in permanent posts. Online applications run from 10:00 am on 13 December 2026 to 5:00 pm on 12 January 2027.',
    storyBn: [
      'ভূমি মন্ত্রণালয় (মাঠ প্রশাসন-১) সার্ভেয়ার পদে ৩০২ জনকে স্থায়ী নিয়োগের বিজ্ঞপ্তি প্রকাশ করেছে। পদটি ১৪তম গ্রেডের, বেতন স্কেল ২৩,৫০০–৫৬,৮০০ টাকা। দেশের সব জেলার প্রার্থীরা আবেদন করতে পারবেন।',
      'যোগ্যতা স্বীকৃত কারিগরি শিক্ষা বোর্ডের অধীন সার্ভে ইনস্টিটিউট থেকে ৪ বছর মেয়াদি ডিপ্লোমা ইন ইঞ্জিনিয়ারিং (সার্ভেয়িং) উত্তীর্ণ। ১৩ ডিসেম্বর ২০২৬ তারিখে সব প্রার্থীর বয়স ১৮ থেকে ৩২ বছরের মধ্যে হতে হবে; বয়স প্রমাণে কোনো অ্যাফিডেভিট গ্রহণযোগ্য নয়।',
      'আবেদন করা যাবে শুধু অনলাইনে, টেলিটক পোর্টাল minlandir.teletalk.com.bd-এর মাধ্যমে — ১৩ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ১২ জানুয়ারি ২০২৭ বিকেল ৫টা পর্যন্ত। আবেদন ফি মোট ১১২ টাকা, টেলিটক প্রিপেইড এসএমএসে ৭২ ঘণ্টার মধ্যে জমা দিতে হবে। আবেদনের আগে ভূমি মন্ত্রণালয়ের অফিসিয়াল ওয়েবসাইট www.minland.gov.bd থেকে পূর্ণ বিজ্ঞপ্তি যাচাই করে নেওয়া উচিত।',
    ],
    storyEn: [
      'The Ministry of Land (Field Administration-1) has published a recruitment notice for 302 surveyors in permanent posts. The post is in the 14th grade, pay scale Tk 23,500–56,800. Candidates from every district may apply.',
      'Applicants must have passed the four-year Diploma in Engineering (Surveying) from a survey institute under a recognised technical education board. All candidates must be between 18 and 32 years old on 13 December 2026; affidavits are not accepted as proof of age.',
      'Applications must be submitted online only, through the Teletalk portal minlandir.teletalk.com.bd, from 10:00 am on 13 December 2026 until 5:00 pm on 12 January 2027. The fee is Tk 112 in total, payable by Teletalk prepaid SMS within 72 hours. Before applying, candidates should check the full circular on the ministry\u2019s official website, www.minland.gov.bd.',
    ],
    sourceNameBn: 'ভূমি মন্ত্রণালয়', sourceNameEn: 'Ministry of Land',
    sourceUrl: 'https://www.minland.gov.bd', verifiedDate: '2026-12-13',
  },

  {
    slug: 'pmo-directorate-recruitment-746-posts-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-11-27',
    headlineBn: 'প্রধানমন্ত্রীর কার্যালয়ের অধীন অধিদপ্তরে ৭৪৬ পদে নিয়োগ, শেষ তারিখ ২৩ ডিসেম্বর',
    headlineEn: 'Directorate under the Prime Minister\u2019s Office Recruiting for 746 Posts; Deadline 23 December',
    seoTitleBn: 'প্রধানমন্ত্রীর কার্যালয়ের অধীনে ৭৪৬ পদে নিয়োগ',
    seoTitleEn: 'PMO Directorate Recruitment: 746 Posts',
    summaryBn: 'প্রধানমন্ত্রীর কার্যালয়ের অধীন একটি অধিদপ্তরে ১৭টি ক্যাটাগরিতে ৭৪৬টি শূন্য পদে নিয়োগের আবেদন চলছে। অনলাইনে আবেদন ৩ ডিসেম্বর ২০২৬ রাত ৮টা থেকে ২৩ ডিসেম্বর রাত ৮টা পর্যন্ত।',
    summaryEn: 'A directorate under the Prime Minister\u2019s Office is recruiting for 746 vacant posts in 17 categories. Online applications run from 8:00 pm on 3 December 2026 to 8:00 pm on 23 December.',
    storyBn: [
      'প্রধানমন্ত্রীর কার্যালয়ের অধীন একটি অধিদপ্তর ১৭টি ক্যাটাগরিতে মোট ৭৪৬টি শূন্য পদে নিয়োগের বিজ্ঞপ্তি প্রকাশ করেছে। পদগুলো ৯ম থেকে ২০তম গ্রেডের, বেতন জাতীয় বেতন স্কেল অনুযায়ী। ১ নভেম্বর ২০২৬ তারিখে প্রার্থীর বয়স ১৮ থেকে ৩২ বছরের মধ্যে হতে হবে এবং যোগ্যতা পদভেদে অষ্টম শ্রেণি থেকে স্নাতকোত্তর পর্যন্ত।',
      'আবেদন করা যাবে শুধু অনলাইনে, টেলিটক পোর্টাল ndr.teletalk.com.bd-এর মাধ্যমে — ৩ ডিসেম্বর ২০২৬ রাত ৮টা থেকে ২৩ ডিসেম্বর ২০২৬ রাত ৮টা পর্যন্ত। ফি পদভেদে ৫৬, ১১২ বা ২২৩ টাকা (সার্ভিস চার্জসহ), টেলিটক প্রিপেইড এসএমএসে আবেদনের ৭২ ঘণ্টার মধ্যে জমা দিতে হবে; ফি জমার শেষ সময় ২৬ ডিসেম্বর রাত ৮টা।',
      'আবেদনের আগে পোর্টালে দেওয়া পূর্ণ বিজ্ঞপ্তি পড়ে নিজের পদের যোগ্যতা, বয়স ও ফি মিলিয়ে নেওয়া উচিত। সরকারি নিয়োগে আবেদন সরাসরি অনলাইনেই হয় — চাকরি পাইয়ে দেওয়ার নামে কাউকে টাকা দেবেন না।',
    ],
    storyEn: [
      'A directorate under the Prime Minister\u2019s Office has published a recruitment notice for 746 vacant posts in 17 categories. The posts run from the 9th to the 20th grade, with pay under the national pay scale. Candidates must be between 18 and 32 years old on 1 November 2026, and qualifications range from class eight to post-graduation depending on the post.',
      'Applications must be submitted online only, through the Teletalk portal ndr.teletalk.com.bd, from 8:00 pm on 3 December 2026 until 8:00 pm on 23 December 2026. The fee is Tk 56, Tk 112 or Tk 223 including service charge depending on the post, payable by Teletalk prepaid SMS within 72 hours of submission; fee payment closes at 8:00 pm on 26 December.',
      'Before applying, candidates should read the full circular on the portal and check the qualification, age limit and fee for their post. Government recruitment applications are made directly online — do not pay anyone who promises to get you selected.',
    ],
    uncertaintyBn: 'অফিসিয়াল বিজ্ঞপ্তিতে অধিদপ্তরের নাম উল্লেখ নেই; আবেদন পোর্টালে শুধু প্রধানমন্ত্রীর কার্যালয় লেখা আছে। কোনো কোনো সারসংক্ষেপে প্রতিষ্ঠানটিকে জাতীয় নিরাপত্তা গোয়েন্দা সংস্থা বলা হলেও অফিসিয়াল বিজ্ঞপ্তি দিয়ে তা নিশ্চিত করা যায়নি, তাই এখানে নাম দেওয়া হয়নি।',
    uncertaintyEn: 'The official circular does not name the directorate; the application portal shows only the Prime Minister\u2019s Office. Some summaries call the organisation the National Security Intelligence, but that could not be confirmed from the official notice, so it is not named here.',
    sourceNameBn: 'প্রধানমন্ত্রীর কার্যালয় (টেলিটক আবেদন পোর্টাল)', sourceNameEn: 'Prime Minister\u2019s Office (Teletalk application portal)',
    sourceUrl: 'https://ndr.teletalk.com.bd', verifiedDate: '2026-12-14',
  },
  {
    slug: 'bangladesh-bank-assistant-director-recruitment-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-11-26',
    headlineBn: 'বাংলাদেশ ব্যাংকে সহকারী পরিচালক পদে ১৫০ জনের নিয়োগ, শেষ তারিখ ২৭ ডিসেম্বর',
    headlineEn: 'Bangladesh Bank Recruiting 150 Assistant Directors; Deadline 27 December',
    seoTitleBn: 'বাংলাদেশ ব্যাংকে ১৫০ সহকারী পরিচালক নিয়োগ',
    seoTitleEn: 'Bangladesh Bank: 150 Assistant Director Posts',
    summaryBn: 'বাংলাদেশ ব্যাংক ৯ম গ্রেডের সহকারী পরিচালক পদে ১৫০ জন নিয়োগ দেবে। অনলাইনে আবেদন ৩০ নভেম্বর থেকে ২৭ ডিসেম্বর ২০২৬ পর্যন্ত, ফি ২০০ টাকা।',
    summaryEn: 'Bangladesh Bank will recruit 150 assistant directors in the 9th grade. Online applications run from 30 November to 27 December 2026, with a fee of Tk 200.',
    storyBn: [
      'বাংলাদেশ ব্যাংকের মানবসম্পদ বিভাগ-১ বিজ্ঞপ্তি নং ৯০/২০২৬-এর মাধ্যমে সহকারী পরিচালক পদে ১৫০ জন নিয়োগের আবেদন আহ্বান করেছে; পদের সংখ্যা কমবেশি হতে পারে। পদটি ৯ম গ্রেডের, বেতন স্কেল ৪৪,০০০–১,০৫,৯০০ টাকা ও বিধি অনুযায়ী অন্যান্য সুবিধা।',
      'যোগ্যতা স্বীকৃত বিশ্ববিদ্যালয় থেকে চার বছর মেয়াদি স্নাতক (সম্মান) অথবা স্নাতকসহ যেকোনো বিষয়ে স্নাতকোত্তর; শিক্ষাজীবনে কমপক্ষে দুটি প্রথম বিভাগ বা সমমানের ফল থাকতে হবে এবং কোনো পর্যায়ে তৃতীয় বিভাগ থাকা যাবে না। ডিগ্রির ফল ২৭ ডিসেম্বর ২০২৬-এর মধ্যে প্রকাশিত হতে হবে। ১ নভেম্বর ২০২৬ তারিখে বয়স ২১ থেকে ৩২ বছরের মধ্যে হতে হবে।',
      'আবেদন করা যাবে শুধু অনলাইনে, বাংলাদেশ ব্যাংকের ই-রিক্রুটমেন্ট পোর্টাল erecruitment.bb.org.bd-এর মাধ্যমে — ৩০ নভেম্বর থেকে ২৭ ডিসেম্বর ২০২৬ পর্যন্ত। ফি ২০০ টাকা বাংলা কিউআর-এর মাধ্যমে জমা দিয়ে ৩০ ডিসেম্বর রাত ১১টা ৫৯ মিনিটের মধ্যে পেমেন্ট যাচাই সম্পন্ন করতে হবে। আবেদনের আগে পোর্টালে পূর্ণ বিজ্ঞপ্তি যাচাই করে নেওয়া উচিত।',
    ],
    storyEn: [
      'Bangladesh Bank\u2019s Human Resources Department-1 has invited applications for 150 assistant director posts under circular No. 90/2026; the number of posts may increase or decrease. The post is in the 9th grade, pay scale Tk 44,000–105,900, with other benefits under the rules.',
      'Applicants need a four-year honours degree from a recognised university, or a master\u2019s degree in any subject together with a bachelor\u2019s degree; at least two first divisions or equivalent results are required, with no third division at any stage. Degree results must be published by 27 December 2026. Candidates must be between 21 and 32 years old on 1 November 2026.',
      'Applications must be submitted online only, through Bangladesh Bank\u2019s e-recruitment portal, erecruitment.bb.org.bd, from 30 November to 27 December 2026. The Tk 200 fee must be paid through Bangla QR and payment verification completed by 11:59 pm on 30 December. Candidates should check the full circular on the portal before applying.',
    ],
    sourceNameBn: 'বাংলাদেশ ব্যাংক', sourceNameEn: 'Bangladesh Bank',
    sourceUrl: 'https://erecruitment.bb.org.bd', verifiedDate: '2026-12-14',
  },
  {
    slug: 'bwdb-recruitment-879-posts-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-11-25',
    headlineBn: 'পানি উন্নয়ন বোর্ডে ৮৭৯ পদে নিয়োগ, আবেদনের শেষ তারিখ ৪ জানুয়ারি',
    headlineEn: 'Bangladesh Water Development Board Recruiting for 879 Posts; Deadline 4 January',
    seoTitleBn: 'পানি উন্নয়ন বোর্ডে ৮৭৯ পদে নিয়োগ',
    seoTitleEn: 'BWDB Recruitment: 879 Posts, Deadline 4 Jan',
    summaryBn: 'বাংলাদেশ পানি উন্নয়ন বোর্ড চারটি পদে মোট ৮৭৯ জন নিয়োগ দেবে। অনলাইনে আবেদন ৩ ডিসেম্বর ২০২৬ সকাল ৯টা থেকে ৪ জানুয়ারি ২০২৭ বিকেল ৪টা পর্যন্ত।',
    summaryEn: 'The Bangladesh Water Development Board will recruit 879 people in four posts. Online applications run from 9:00 am on 3 December 2026 to 4:00 pm on 4 January 2027.',
    storyBn: [
      'বাংলাদেশ পানি উন্নয়ন বোর্ড চারটি পদে মোট ৮৭৯ জন নিয়োগের বিজ্ঞপ্তি প্রকাশ করেছে — সহকারী পরিচালক (প্রশাসন) ৩০ জন (গ্রেড-৯), কার্য সহকারী ৪৬৮ জন (গ্রেড-১৬), হিসাব করণিক ৯৭ জন (গ্রেড-১৬) ও অফিস সহায়ক ২৮৪ জন (গ্রেড-২০)। দেশের সব জেলার প্রার্থীরা আবেদন করতে পারবেন।',
      'এটি পুনঃবিজ্ঞপ্তি — ২০২০, ২০২৪ বা ২০২৫ সালের আগের বিজ্ঞপ্তিতে যারা একই পদে আবেদন করেছেন, তাদের আবার আবেদন করতে হবে না। নতুন প্রার্থীদের যোগ্যতা ও বয়সের শর্ত পূর্ণ বিজ্ঞপ্তি থেকে যাচাই করে নিতে হবে।',
      'আবেদন করা যাবে শুধু অনলাইনে, বোর্ডের নিজস্ব পোর্টাল jobs.bwdb.gov.bd-এর মাধ্যমে — ৩ ডিসেম্বর ২০২৬ সকাল ৯টা থেকে ৪ জানুয়ারি ২০২৭ বিকেল ৪টা পর্যন্ত; ফিও একই সময়ের মধ্যে পোর্টালেই জমা দিতে হবে। আবেদনের আগে বোর্ডের অফিসিয়াল ওয়েবসাইট www.bwdb.gov.bd থেকে পূর্ণ বিজ্ঞপ্তি যাচাই করে নেওয়া উচিত।',
    ],
    storyEn: [
      'The Bangladesh Water Development Board has published a recruitment notice for 879 people in four posts — 30 assistant directors (administration) in grade 9, 468 work assistants in grade 16, 97 accounts clerks in grade 16 and 284 office support staff in grade 20. Candidates from every district may apply.',
      'This is a re-circular — candidates who already applied for the same posts under the earlier notices of 2020, 2024 or 2025 do not need to apply again. New candidates should check the qualification and age conditions in the full circular.',
      'Applications must be submitted online only, through the board\u2019s own portal, jobs.bwdb.gov.bd, from 9:00 am on 3 December 2026 until 4:00 pm on 4 January 2027; the fee must also be paid through the portal within the same window. Before applying, candidates should check the full circular on the board\u2019s official website, www.bwdb.gov.bd.',
    ],
    sourceNameBn: 'বাংলাদেশ পানি উন্নয়ন বোর্ড', sourceNameEn: 'Bangladesh Water Development Board',
    sourceUrl: 'https://www.bwdb.gov.bd', verifiedDate: '2026-12-14',
  },
  {
    slug: 'acc-recruitment-159-posts-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-12-03',
    headlineBn: 'দুর্নীতি দমন কমিশনে আরও ১৫৯ পদে নিয়োগ, শেষ তারিখ ৩১ ডিসেম্বর',
    headlineEn: 'Anti-Corruption Commission Recruiting for a Further 159 Posts; Deadline 31 December',
    seoTitleBn: 'দুদকে আরও ১৫৯ পদে নিয়োগ',
    seoTitleEn: 'ACC Recruitment: 159 More Posts, Apply by 31 Dec',
    summaryBn: 'দুর্নীতি দমন কমিশন ছয়টি পদে ১৫৯ জন নিয়োগ দেবে, যার মধ্যে ডাটা এন্ট্রি অপারেটর ১২০ জন। অনলাইনে আবেদন ৯ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ৩১ ডিসেম্বর বিকেল ৫টা পর্যন্ত।',
    summaryEn: 'The Anti-Corruption Commission will recruit 159 people in six posts, including 120 data entry operators. Online applications run from 10:00 am on 9 December 2026 to 5:00 pm on 31 December.',
    storyBn: [
      'দুর্নীতি দমন কমিশন (দুদক) ছয়টি পদে মোট ১৫৯ জন নিয়োগের বিজ্ঞপ্তি প্রকাশ করেছে — সহকারী পরিদর্শক ১৫, হিসাবরক্ষক ৩, সাঁটলিপিকার কাম কম্পিউটার অপারেটর ৩, সাঁটমুদ্রাক্ষরিক কাম কম্পিউটার অপারেটর ১৭, ডাটা এন্ট্রি বা কন্ট্রোল অপারেটর ১২০ ও ক্যাশিয়ার ১ জন। পদগুলো ১১ থেকে ১৬তম গ্রেডের। একজন প্রার্থী কেবল একটি পদে আবেদন করতে পারবেন।',
      '১ ডিসেম্বর ২০২৬ তারিখে বয়স ১৮ থেকে ৩২ বছরের মধ্যে হতে হবে। যোগ্যতা পদভেদে আলাদা, কম্পিউটারভিত্তিক পদে টাইপিংয়ের গতি লাগবে। কনস্টেবল ও অফিস সহায়ক পদের ৪০ জনের নিয়োগ এটি থেকে আলাদা বিজ্ঞপ্তি, যার আবেদন শুরু ২১ ডিসেম্বর।',
      'আবেদন করা যাবে শুধু অনলাইনে, টেলিটক পোর্টাল acc.teletalk.com.bd-এর মাধ্যমে — ৯ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ৩১ ডিসেম্বর ২০২৬ বিকেল ৫টা পর্যন্ত। ফি পদভেদে ১১২ বা ১৬৮ টাকা (সার্ভিস চার্জসহ), অনগ্রসর শ্রেণির প্রার্থীদের জন্য ৫৬ টাকা, টেলিটক প্রিপেইড এসএমএসে জমা দিতে হবে। আবেদনের আগে কমিশনের অফিসিয়াল ওয়েবসাইট acc.org.bd থেকে পূর্ণ বিজ্ঞপ্তি যাচাই করে নেওয়া উচিত।',
    ],
    storyEn: [
      'The Anti-Corruption Commission (ACC) has published a recruitment notice for 159 people in six posts — 15 assistant inspectors, 3 accountants, 3 stenographer-cum-computer operators, 17 steno-typist-cum-computer operators, 120 data entry or control operators and 1 cashier. The posts run from the 11th to the 16th grade. One candidate may apply for only one post.',
      'Candidates must be between 18 and 32 years old on 1 December 2026. Qualifications differ by post, and computer-based posts require typing speed. The separate recruitment of 40 constables and office support staff is a different circular, with applications opening on 21 December.',
      'Applications must be submitted online only, through the Teletalk portal acc.teletalk.com.bd, from 10:00 am on 9 December 2026 until 5:00 pm on 31 December 2026. The fee is Tk 112 or Tk 168 including service charge depending on the post, or Tk 56 for underprivileged candidates, payable by Teletalk prepaid SMS. Before applying, candidates should check the full circular on the commission\u2019s official website, acc.org.bd.',
    ],
    sourceNameBn: 'দুর্নীতি দমন কমিশন', sourceNameEn: 'Anti-Corruption Commission',
    sourceUrl: 'https://acc.org.bd', verifiedDate: '2026-12-14',
  },
  {
    slug: 'bepza-recruitment-332-posts-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-11-19',
    headlineBn: 'বেপজায় নিরাপত্তা প্রহরীসহ ৩৩২ পদে নিয়োগ, শেষ তারিখ ২৪ ডিসেম্বর',
    headlineEn: 'BEPZA Recruiting for 332 Posts Including Security Guards; Deadline 24 December',
    seoTitleBn: 'বেপজায় ৩৩২ পদে নিয়োগ, শেষ ২৪ ডিসেম্বর',
    seoTitleEn: 'BEPZA Recruitment: 332 Posts, Deadline 24 Dec',
    summaryBn: 'বাংলাদেশ রপ্তানি প্রক্রিয়াকরণ এলাকা কর্তৃপক্ষ (বেপজা) তিনটি পদে ৩৩২ জন নিয়োগ দেবে — নিরাপত্তা প্রহরী ২০০, অফিস সহায়ক ১২৯ ও নিরাপত্তা কর্মকর্তা ৩। অনলাইনে আবেদন ২৪ নভেম্বর থেকে ২৪ ডিসেম্বর ২০২৬ বিকেল ৫টা পর্যন্ত।',
    summaryEn: 'The Bangladesh Export Processing Zones Authority (BEPZA) will recruit 332 people in three posts — 200 security guards, 129 office support staff and 3 security officers. Online applications run from 24 November to 5:00 pm on 24 December 2026.',
    storyBn: [
      'বাংলাদেশ রপ্তানি প্রক্রিয়াকরণ এলাকা কর্তৃপক্ষ (বেপজা) রাজস্ব খাতের তিনটি পদে মোট ৩৩২ জন নিয়োগের বিজ্ঞপ্তি প্রকাশ করেছে — নিরাপত্তা কর্মকর্তা ৩ জন (গ্রেড-৯), নিরাপত্তা প্রহরী ২০০ জন (গ্রেড-২০) ও অফিস সহায়ক ১২৯ জন (গ্রেড-২০)। নিরাপত্তা প্রহরী পদের জন্য মাধ্যমিক পাস এবং অফিস সহায়ক পদের জন্য অষ্টম শ্রেণি পাস লাগবে; নিরাপত্তা কর্মকর্তা পদ অবসরপ্রাপ্ত সশস্ত্র বাহিনীর কর্মকর্তাদের জন্য। বয়সসীমা ১৮ থেকে ৩২ বছর, বিজ্ঞপ্তিতে উল্লেখিত তারিখ অনুযায়ী।',
      'আবেদন করা যাবে শুধু অনলাইনে, টেলিটক পোর্টাল bepza.teletalk.com.bd-এর মাধ্যমে — ২৪ নভেম্বর ২০২৬ সকাল ১০টা থেকে ২৪ ডিসেম্বর ২০২৬ বিকেল ৫টা পর্যন্ত। ফি নিরাপত্তা কর্মকর্তা পদের জন্য ২২৩ টাকা এবং অন্যান্য পদ ও অনগ্রসর শ্রেণির প্রার্থীদের জন্য ৫৬ টাকা (সার্ভিস চার্জসহ), টেলিটক প্রিপেইড এসএমএসে ৭২ ঘণ্টার মধ্যে জমা দিতে হবে।',
      'পরীক্ষার তারিখ পরে বেপজার অফিসিয়াল ওয়েবসাইট www.bepza.gov.bd-তে জানানো হবে এবং প্রার্থীদের এসএমএসেও জানানো হবে। আবেদনের আগে অফিসিয়াল ওয়েবসাইট থেকে পূর্ণ বিজ্ঞপ্তি যাচাই করে নেওয়া উচিত।',
    ],
    storyEn: [
      'The Bangladesh Export Processing Zones Authority (BEPZA) has published a recruitment notice for 332 revenue posts in three categories — 3 security officers in grade 9, 200 security guards in grade 20 and 129 office support staff in grade 20. Security guard posts require secondary school completion and office support posts class eight completion; security officer posts are for retired armed forces officers. The age limit is 18 to 32 years as on the date stated in the circular.',
      'Applications must be submitted online only, through the Teletalk portal bepza.teletalk.com.bd, from 10:00 am on 24 November 2026 until 5:00 pm on 24 December 2026. The fee is Tk 223 for security officer posts and Tk 56 for other posts and underprivileged candidates, including service charge, payable by Teletalk prepaid SMS within 72 hours.',
      'The examination date will be announced later on BEPZA\u2019s official website, www.bepza.gov.bd, and candidates will also be informed by SMS. Candidates should check the full circular on the official website before applying.',
    ],
    sourceNameBn: 'বাংলাদেশ রপ্তানি প্রক্রিয়াকরণ এলাকা কর্তৃপক্ষ', sourceNameEn: 'Bangladesh Export Processing Zones Authority',
    sourceUrl: 'https://www.bepza.gov.bd', verifiedDate: '2026-12-14',
  },
  {
    slug: 'postal-central-circle-recruitment-490-posts-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-11-26',
    headlineBn: 'ডাক বিভাগের কেন্দ্রীয় সার্কেলে ৪৯০ পদে নিয়োগ, শেষ তারিখ ৩০ ডিসেম্বর',
    headlineEn: 'Post Office Central Circle Recruiting for 490 Posts; Deadline 30 December',
    seoTitleBn: 'ডাক বিভাগে ৪৯০ পদে নিয়োগ',
    seoTitleEn: 'Post Office Recruitment: 490 Posts',
    summaryBn: 'পোস্টমাস্টার জেনারেল, কেন্দ্রীয় সার্কেল, ঢাকার অধীনে ডাক বিভাগে দুটি বিজ্ঞপ্তিতে মোট ৪৯০ পদে নিয়োগ চলছে। অনলাইনে আবেদন ৩০ নভেম্বর সকাল ১০টা থেকে ৩০ ডিসেম্বর ২০২৬ বিকেল ৫টা পর্যন্ত।',
    summaryEn: 'The Post Office under the Postmaster General, Central Circle, Dhaka is recruiting for 490 posts under two circulars. Online applications run from 10:00 am on 30 November to 5:00 pm on 30 December 2026.',
    storyBn: [
      'পোস্টমাস্টার জেনারেল, কেন্দ্রীয় সার্কেল, ঢাকার কার্যালয় দুটি বিজ্ঞপ্তিতে মোট ৪৯০টি শূন্য পদে নিয়োগ দেবে — ১৪ থেকে ১৬তম গ্রেডের আটটি পদে ১৯৫ জন এবং ১৭ থেকে ২০তম গ্রেডের এগারোটি পদে ২৯৫ জন। দ্বিতীয় বিজ্ঞপ্তির পদগুলোর মধ্যে আছে পোস্টম্যান, মেইল গার্ড, প্যাকার, মেইল ক্যারিয়ার ও রানার। কোনো কোনো সারসংক্ষেপে শুধু ২৯৫ পদের কথা বলা হলেও মোট পদ ৪৯০।',
      'এটি ইউনিটভিত্তিক নিয়োগ — কেন্দ্রীয় সার্কেলের আওতাধীন নির্দিষ্ট জেলার স্থায়ী বাসিন্দারাই আবেদন করতে পারবেন, তাই আবেদনের আগে নিজের জেলা প্রযোজ্য কিনা বিজ্ঞপ্তি থেকে যাচাই করতে হবে। ৩০ ডিসেম্বর ২০২৬ তারিখে বয়স ১৮ থেকে ৩২ বছরের মধ্যে হতে হবে।',
      'আবেদন করা যাবে শুধু অনলাইনে, টেলিটক পোর্টাল pmgcc.teletalk.com.bd-এর মাধ্যমে — ৩০ নভেম্বর ২০২৬ সকাল ১০টা থেকে ৩০ ডিসেম্বর ২০২৬ বিকেল ৫টা পর্যন্ত। ফি ১৪ থেকে ১৬তম গ্রেডের পদের জন্য ১১২ টাকা এবং ১৭ থেকে ২০তম গ্রেডের পদের জন্য ৫৬ টাকা (সার্ভিস চার্জসহ), টেলিটক প্রিপেইড এসএমএসে ৭২ ঘণ্টার মধ্যে জমা দিতে হবে।',
    ],
    storyEn: [
      'The Office of the Postmaster General, Central Circle, Dhaka will recruit for 490 vacant posts under two circulars — 195 people in eight posts from the 14th to the 16th grade, and 295 people in eleven posts from the 17th to the 20th grade. The second circular includes postmen, mail guards, packers, mail carriers and runners. Some summaries mention only the 295 posts, but the total is 490.',
      'This is unit-based recruitment — only permanent residents of the specified districts under the Central Circle may apply, so candidates must check whether their district is eligible before applying. Candidates must be between 18 and 32 years old on 30 December 2026.',
      'Applications must be submitted online only, through the Teletalk portal pmgcc.teletalk.com.bd, from 10:00 am on 30 November 2026 until 5:00 pm on 30 December 2026. The fee is Tk 112 for posts in grades 14 to 16 and Tk 56 for posts in grades 17 to 20, including service charge, payable by Teletalk prepaid SMS within 72 hours.',
    ],
    sourceNameBn: 'পোস্টমাস্টার জেনারেল, কেন্দ্রীয় সার্কেল', sourceNameEn: 'Postmaster General, Central Circle',
    sourceUrl: 'https://pmgcc.bdpost.gov.bd', verifiedDate: '2026-12-14',
  },
  {
    slug: 'bbs-recruitment-196-posts-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-12-14',
    headlineBn: 'পরিসংখ্যান ব্যুরোতে ১৯৬ পদে নিয়োগ, আবেদনের শেষ তারিখ ৩১ ডিসেম্বর',
    headlineEn: 'Bangladesh Bureau of Statistics Recruiting for 196 Posts; Deadline 31 December',
    seoTitleBn: 'পরিসংখ্যান ব্যুরোতে ১৯৬ পদে নিয়োগ',
    seoTitleEn: 'BBS Recruitment: 196 Posts, Deadline 31 Dec',
    summaryBn: 'বাংলাদেশ পরিসংখ্যান ব্যুরো (BBS) ১৭টি ক্যাটাগরিতে ১৯৬ জন নিয়োগ দেবে। অনলাইনে আবেদন ১৭ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ৩১ ডিসেম্বর বিকেল ৫টা পর্যন্ত।',
    summaryEn: 'The Bangladesh Bureau of Statistics (BBS) will recruit 196 people in 17 categories. Online applications run from 10:00 am on 17 December 2026 to 5:00 pm on 31 December.',
    storyBn: [
      'বাংলাদেশ পরিসংখ্যান ব্যুরো (BBS) রাজস্ব খাতের ১৭টি ক্যাটাগরিতে মোট ১৯৬টি শূন্য পদে নিয়োগের বিজ্ঞপ্তি প্রকাশ করেছে (১৪ ডিসেম্বর ২০২৬)। বড় পদগুলো হলো চেইনম্যান ৪৯, জুনিয়র পরিসংখ্যান সহকারী ৪৫, পরিসংখ্যান সহকারী ২৪, অফিস সহকারী কাম-কম্পিউটার মুদ্রাক্ষরিক ২১, অফিস সহায়ক ১৬ ও কম্পিউটার মুদ্রাক্ষরিক ১৩ জন। এছাড়া এডিটিং অ্যান্ড কোডিং অ্যাসিস্ট্যান্ট, কম্পিউটার অপারেটর, নকশাবিদ, হিসাবরক্ষক, সাঁট-মুদ্রাক্ষরিক কাম-কম্পিউটার অপারেটর, জুনিয়র নকশাবিদ, টেকনিক্যাল অপারেটর, স্টোর কিপার, ইলেকট্রিশিয়ান, গাড়িচালক ও মেশিনম্যান কাম ক্লিনার পদ রয়েছে। পদগুলো ১৩ থেকে ২০তম গ্রেডের। এটি আগে বিজ্ঞাপিত পদগুলোর অতিরিক্ত বিজ্ঞপ্তি।',
      '১ ডিসেম্বর ২০২৬ তারিখে বয়স ১৮ থেকে ৩২ বছরের মধ্যে হতে হবে; বয়স প্রমাণে কোনো অ্যাফিডেভিট গ্রহণযোগ্য নয়। পরিসংখ্যান সহকারী ও জুনিয়র পরিসংখ্যান সহকারী পদে পরিসংখ্যান, অর্থনীতি বা গণিতসহ স্নাতক লাগবে; অন্যান্য পদের যোগ্যতা পদভেদে আলাদা — কম্পিউটারভিত্তিক পদে টাইপিংয়ের গতি ও সংশ্লিষ্ট টেস্টে উত্তীর্ণ হতে হবে।',
      'আবেদন করা যাবে শুধু অনলাইনে, টেলিটক পোর্টাল bbs.teletalk.com.bd-এর মাধ্যমে — ১৭ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ৩১ ডিসেম্বর ২০২৬ বিকেল ৫টা পর্যন্ত। ফি ১ থেকে ১৪ নম্বর পদের জন্য ১১২ টাকা এবং ১৫ থেকে ১৭ নম্বর পদ ও অনগ্রসর শ্রেণির প্রার্থীদের জন্য ৫৬ টাকা (সার্ভিস চার্জসহ), টেলিটক প্রিপেইড এসএমএসে আবেদনের ৭২ ঘণ্টার মধ্যে জমা দিতে হবে। আবেদনের আগে ব্যুরোর অফিসিয়াল ওয়েবসাইট www.bbs.gov.bd থেকে পূর্ণ বিজ্ঞপ্তি যাচাই করে নেওয়া উচিত।',
    ],
    storyEn: [
      'The Bangladesh Bureau of Statistics (BBS) has published a recruitment notice dated 14 December 2026 for 196 vacant revenue posts in 17 categories. The largest categories are 49 chainmen, 45 junior statistical assistants, 24 statistical assistants, 21 office assistant-cum-computer typists, 16 office support staff and 13 computer typists. The notice also includes editing and coding assistant, computer operator, draftsman, accountant, steno-typist-cum-computer operator, junior draftsman, technical operator, store keeper, electrician, driver and machineman-cum-cleaner posts, from the 13th to the 20th grade. These posts are additional to those advertised earlier.',
      'Candidates must be between 18 and 32 years old on 1 December 2026; affidavits are not accepted as proof of age. Statistical assistant and junior statistical assistant posts require a bachelor\u2019s degree with statistics, economics or mathematics; qualifications for other posts differ, and computer-based posts require typing speed and passing the relevant test.',
      'Applications must be submitted online only, through the Teletalk portal bbs.teletalk.com.bd, from 10:00 am on 17 December 2026 until 5:00 pm on 31 December 2026. The fee is Tk 112 for posts 1 to 14 and Tk 56 for posts 15 to 17 and underprivileged candidates, including service charge, payable by Teletalk prepaid SMS within 72 hours. Before applying, candidates should check the full circular on the bureau\u2019s official website, www.bbs.gov.bd.',
    ],
    sourceNameBn: 'বাংলাদেশ পরিসংখ্যান ব্যুরো', sourceNameEn: 'Bangladesh Bureau of Statistics',
    sourceUrl: 'https://www.bbs.gov.bd', verifiedDate: '2026-12-15',
  },
  {
    slug: 'chattogram-port-recruitment-closed-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-10-25',
    headlineBn: 'চট্টগ্রাম বন্দরের ৩৯৩ পদের আবেদন শেষ হয়েছে ৮ ডিসেম্বর',
    headlineEn: 'Chattogram Port Applications for 393 Posts Closed on 8 December',
    seoTitleBn: 'চট্টগ্রাম বন্দরের আবেদন শেষ হয়েছে',
    seoTitleEn: 'Chattogram Port Applications Closed',
    summaryBn: 'চট্টগ্রাম বন্দর কর্তৃপক্ষের ২২টি ক্যাটাগরিতে ৩৯৩ পদের অনলাইন আবেদন শেষ হয়েছে ৮ ডিসেম্বর ২০২৬ রাত ১১টা ৫৯ মিনিটে। কোনো কোনো তালিকায় শেষ তারিখ ১৩ ডিসেম্বর লেখা থাকলেও অফিসিয়াল বিজ্ঞপ্তি অনুযায়ী আবেদন আর চলছে না।',
    summaryEn: 'Online applications for 393 posts in 22 categories at the Chattogram Port Authority closed at 11:59 pm on 8 December 2026. Some lists show 13 December as the deadline, but under the official circular applications are no longer open.',
    storyBn: [
      'চট্টগ্রাম বন্দর কর্তৃপক্ষ রাজস্ব খাতের ২২টি ক্যাটাগরিতে মোট ৩৯৩টি শূন্য পদে নিয়োগের বিজ্ঞপ্তি নং ০৪/২০২৬ প্রকাশ করেছিল। পদগুলো ৯ম থেকে ২০তম গ্রেডের। অনলাইনে আবেদন শুরু হয়েছিল ৮ নভেম্বর ২০২৬ এবং শেষ হয়েছে ৮ ডিসেম্বর ২০২৬ রাত ১১টা ৫৯ মিনিটে, কর্তৃপক্ষের নিজস্ব পোর্টাল cpadigital.gov.bd-এর মাধ্যমে।',
      'সামাজিক মাধ্যমে ছড়ানো কোনো কোনো তালিকায় এই নিয়োগের শেষ তারিখ ১৩ ডিসেম্বর লেখা আছে, যা অফিসিয়াল বিজ্ঞপ্তির সঙ্গে মেলে না। যারা ইতিমধ্যে আবেদন করেছেন, তাদের পরীক্ষা ও প্রবেশপত্রের খবরের জন্য কর্তৃপক্ষের অফিসিয়াল ওয়েবসাইট cpa.gov.bd দেখতে হবে। নতুন করে আবেদনের সুযোগ আছে কিনা তা শুধু অফিসিয়াল ওয়েবসাইটের নোটিশ দিয়েই নিশ্চিত হওয়া যাবে।',
    ],
    storyEn: [
      'The Chattogram Port Authority published recruitment circular No. 04/2026 for 393 vacant revenue posts in 22 categories, from the 9th to the 20th grade. Online applications opened on 8 November 2026 and closed at 11:59 pm on 8 December 2026 through the authority\u2019s own portal, cpadigital.gov.bd.',
      'Some lists circulating on social media show 13 December as the deadline for this recruitment, which does not match the official circular. Candidates who have already applied should watch the authority\u2019s official website, cpa.gov.bd, for examination and admit card news. Whether any fresh application window opens can only be confirmed from notices on the official website.',
    ],
    sourceNameBn: 'চট্টগ্রাম বন্দর কর্তৃপক্ষ', sourceNameEn: 'Chattogram Port Authority',
    sourceUrl: 'https://cpa.gov.bd', verifiedDate: '2026-12-14',
  },
  {
    slug: 'current-government-circulars-december-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-12-13',
    headlineBn: 'চলমান সরকারি নিয়োগ বিজ্ঞপ্তি: ডিসেম্বরে যেসব আবেদন চলছে',
    headlineEn: 'Current Government Recruitment Circulars: Applications Open This December',
    seoTitleBn: 'চলমান সরকারি নিয়োগ বিজ্ঞপ্তি ডিসেম্বর ২০২৬',
    seoTitleEn: 'Current Govt Job Circulars: December 2026',
    summaryBn: 'ডিসেম্বর ২০২৬-এ প্রধানমন্ত্রীর কার্যালয়ের অধীন অধিদপ্তর, বেপজা, ডাক বিভাগ, পানি উন্নয়ন বোর্ডসহ একাধিক সরকারি প্রতিষ্ঠানে বড় নিয়োগের আবেদন চলছে। প্রতিটির শেষ তারিখ ও অফিসিয়াল আবেদন পোর্টাল একসঙ্গে দেওয়া হলো।',
    summaryEn: 'Applications are open this December 2026 for large recruitments at several government bodies, including a directorate under the Prime Minister\u2019s Office, BEPZA, the Post Office and the Water Development Board. Deadlines and official application portals are listed together.',
    storyBn: [
      'প্রধানমন্ত্রীর কার্যালয়ের অধীন একটি অধিদপ্তরে ৭৪৬ পদে নিয়োগের আবেদন চলছে ndr.teletalk.com.bd-এ, শেষ তারিখ ২৩ ডিসেম্বর ২০২৬ রাত ৮টা। বেপজায় নিরাপত্তা প্রহরী ও অফিস সহায়কসহ ৩৩২ পদে আবেদন bepza.teletalk.com.bd-এ, শেষ ২৪ ডিসেম্বর বিকেল ৫টা। সিলেট সিভিল সার্জন কার্যালয়ে স্বাস্থ্য সহকারীসহ ১৭৮ পদে আবেদন cssylhet.teletalk.com.bd-এ, শেষ ২৫ ডিসেম্বর বিকেল ৪টা — শুধু সিলেট জেলার স্থায়ী বাসিন্দাদের জন্য।',
      'পোস্টমাস্টার জেনারেল, কেন্দ্রীয় সার্কেল, ঢাকার অধীনে ডাক বিভাগে ৪৯০ পদে আবেদন pmgcc.teletalk.com.bd-এ, শেষ ৩০ ডিসেম্বর বিকেল ৫টা। স্বাস্থ্য প্রকৌশল অধিদপ্তরে ১১২ পদে আবেদন hed.teletalk.com.bd-এ, শেষ ৩১ ডিসেম্বর বিকেল ৪টা। দুর্নীতি দমন কমিশনে সহকারী পরিদর্শক ও ডাটা এন্ট্রি অপারেটরসহ আরও ১৫৯ পদে আবেদন acc.teletalk.com.bd-এ, শেষ ৩১ ডিসেম্বর বিকেল ৫টা।',
      'বাংলাদেশ পানি উন্নয়ন বোর্ডে ৮৭৯ পদে আবেদন jobs.bwdb.gov.bd-এ, শেষ ৪ জানুয়ারি ২০২৭ বিকেল ৪টা। বাংলাদেশ ব্যাংকে সহকারী পরিচালক পদে ১৫০ জনের আবেদন erecruitment.bb.org.bd-এ, শেষ ২৭ ডিসেম্বর। চট্টগ্রাম বন্দরের ৩৯৩ পদের আবেদন শেষ হয়েছে ৮ ডিসেম্বর — কোনো তালিকায় ১৩ ডিসেম্বর লেখা থাকলে তা ঠিক নয়। সেনাবাহিনীতে সৈনিক পদে আবেদন sainik.teletalk.com.bd-এ, শেষ ৩১ জানুয়ারি ২০২৭ বিকেল ৫টা। প্রাণিসম্পদ অধিদপ্তরে আউটসোর্সিংয়ে ২২১ পদে আবেদন ডাকযোগে পাঠাতে হবে ২৩ ডিসেম্বরের মধ্যে — এটি অস্থায়ী চুক্তিভিত্তিক, স্থায়ী পদ নয়। প্রতিটি ক্ষেত্রে আবেদনের আগে সংশ্লিষ্ট প্রতিষ্ঠানের অফিসিয়াল ওয়েবসাইট থেকে পূর্ণ বিজ্ঞপ্তি যাচাই করে নেওয়া উচিত; জেলা-সীমাবদ্ধ পদে নিজের জেলা প্রযোজ্য কিনা দেখে নিন।',
    ],
    storyEn: [
      'Applications are open for 746 posts at a directorate under the Prime Minister\u2019s Office at ndr.teletalk.com.bd, closing 8:00 pm on 23 December 2026. BEPZA is recruiting 332 people, including security guards and office support staff, at bepza.teletalk.com.bd until 5:00 pm on 24 December. The Civil Surgeon Office, Sylhet is recruiting 178 people, including health assistants, at cssylhet.teletalk.com.bd until 4:00 pm on 25 December — for permanent residents of Sylhet district only.',
      'The Postmaster General, Central Circle, Dhaka is recruiting 490 people for the Post Office at pmgcc.teletalk.com.bd until 5:00 pm on 30 December. The Health Engineering Department is recruiting 112 people at hed.teletalk.com.bd until 4:00 pm on 31 December. The Anti-Corruption Commission is also recruiting a further 159 people, including assistant inspectors and data entry operators, at acc.teletalk.com.bd until 5:00 pm on 31 December.',
      'The Bangladesh Water Development Board is recruiting 879 people at jobs.bwdb.gov.bd until 4:00 pm on 4 January 2027. Bangladesh Bank assistant director applications for 150 posts are open at erecruitment.bb.org.bd until 27 December. Chattogram Port applications for 393 posts closed on 8 December — any list showing 13 December is incorrect. Bangladesh Army soldier applications are open at sainik.teletalk.com.bd until 5:00 pm on 31 January 2027. The Department of Livestock Services outsourcing notice for 221 posts accepts postal applications until 23 December — these are temporary contract posts, not permanent. In every case, check the full circular on the organisation\u2019s official website before applying, and confirm your district is eligible for district-restricted posts.',
    ],
    sourceNameBn: 'অলজবস বাই টেলিটক', sourceNameEn: 'Alljobs by Teletalk',
    sourceUrl: 'https://alljobs.teletalk.com.bd', verifiedDate: '2026-12-13',
  },
  {
    slug: 'epfl-excellence-fellowship-deadline-15-december-2026',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-13',
    headlineBn: 'সুইজারল্যান্ডের EPFL মাস্টার্স ফেলোশিপ: আবেদনের শেষ দিন ১৫ ডিসেম্বর',
    headlineEn: 'EPFL Master Excellence Fellowship in Switzerland: Apply by 15 December 2026',
    seoTitleBn: 'EPFL মাস্টার্স ফেলোশিপ: শেষ ১৫ ডিসেম্বর',
    seoTitleEn: 'EPFL Excellence Fellowship: Deadline 15 Dec',
    summaryBn: 'সুইজারল্যান্ডের EPFL-এ মাস্টার্সে ভর্তির আবেদনকারীদের জন্য Excellence Fellowship-এর বিবেচনায় আসতে হলে ১৫ ডিসেম্বর ২০২৬-এর মধ্যে আবেদন জমা, ফি পরিশোধ ও যাচাই সম্পন্ন করতে হবে। ফেলোশিপে প্রতি সেমিস্টারে ১০,০০০ সুইস ফ্রাঁ পর্যন্ত পাওয়া যায়।',
    summaryEn: 'Students applying for a master\u2019s degree at EPFL in Switzerland must submit, pay for and validate their application by 15 December 2026 to be considered for the Excellence Fellowship, worth CHF 10,000 per semester.',
    storyBn: [
      'বিশ্বের অন্যতম শীর্ষ প্রযুক্তি বিশ্ববিদ্যালয় সুইজারল্যান্ডের EPFL (École polytechnique fédérale de Lausanne) মাস্টার্স আবেদনকারীদের জন্য Excellence Fellowship দিচ্ছে। এই ফেলোশিপের বিবেচনায় আসতে হলে প্রথম আবেদন-পর্বে, অর্থাৎ ১৫ ডিসেম্বর ২০২৬-এর মধ্যে, মাস্টার্সের অনলাইন আবেদন জমা দিয়ে ফি পরিশোধ ও যাচাই (validate) সম্পন্ন করতে হবে। আবেদন ফরমে ফেলোশিপের জন্য বিবেচনার ঘরে টিক দিতে হবে।',
      'ফেলোশিপের পরিমাণ প্রতি সেমিস্টারে ১০,০০০ সুইস ফ্রাঁ, সর্বোচ্চ চার সেমিস্টার পর্যন্ত। EPFL-এর নিজের স্নাতক এবং অন্য বিশ্ববিদ্যালয় থেকে আসা — দুই ধরনের আবেদনকারীই যোগ্য। ১৫ ডিসেম্বরের পরে জমা দেওয়া আবেদন মাস্টার্স ভর্তির জন্য বিবেচিত হবে, কিন্তু ফেলোশিপের জন্য নয়। সুপারিশপত্র আবেদনের শেষ তারিখের এক সপ্তাহের মধ্যে আপলোড করা যায়; সঠিক তারিখ যাচাই-ইমেইলে জানানো হয়।',
      'বাংলাদেশি শিক্ষার্থীদের জন্য পরামর্শ: ভিসা লাগলে ডিসেম্বরের পর্বেই আবেদন করা ভালো, কারণ সিদ্ধান্ত মার্চের শেষে আসে এবং ভিসা প্রক্রিয়ায় কয়েক মাস লাগতে পারে। আবেদনের আগে EPFL-এর অফিসিয়াল পেজে নিজের প্রোগ্রামের শর্ত ও নথির তালিকা যাচাই করে নিন।',
    ],
    storyEn: [
      'EPFL, the Swiss Federal Institute of Technology in Lausanne and one of the world\u2019s leading technology universities, offers Excellence Fellowships to master\u2019s applicants. To be considered, applicants must submit their online master\u2019s application, pay the fee and have it validated within the first application window, by 15 December 2026, and tick the box asking for fellowship consideration.',
      'The fellowship is worth CHF 10,000 per semester for up to four semesters. Both EPFL graduates and students coming from other universities are eligible. Applications submitted after 15 December are still reviewed for master\u2019s admission, but not for the fellowship. Reference letters can be uploaded within a week after the deadline; the exact date is given in the validation email.',
      'For Bangladeshi students, applying in the December window is strongly advised if a visa is needed, because decisions arrive in late March and the visa process can take months. Check the official EPFL page for your programme\u2019s requirements and document list before applying.',
    ],
    uncertaintyBn: 'প্রোগ্রামভেদে শর্ত আলাদা হতে পারে; চূড়ান্ত তথ্য EPFL-এর অফিসিয়াল পেজেই দেখুন।',
    uncertaintyEn: 'Conditions can differ by programme; the official EPFL page is the final reference.',
    sourceNameBn: 'EPFL (অফিসিয়াল)', sourceNameEn: 'EPFL (official)',
    sourceUrl: 'https://www.epfl.ch/education/master/master-excellence-fellowships/', verifiedDate: '2026-12-13',
  },
  {
    slug: 'ens-paris-international-selection-deadline-15-december-2026',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-13',
    headlineBn: 'প্যারিসের ENS-এ মাসে ১,০০০ ইউরো অনুদানসহ ভর্তি: শেষ দিন ১৫ ডিসেম্বর',
    headlineEn: 'Study in Paris with a \u20ac1,000 Monthly Grant: ENS International Selection Closes 15 December 2026',
    seoTitleBn: 'প্যারিসের ENS ভর্তি: শেষ দিন ১৫ ডিসেম্বর',
    seoTitleEn: 'ENS Paris Admission: €1,000/Month, Closes 15 Dec',
    summaryBn: 'ফ্রান্সের বিখ্যাত École normale supérieure (ENS-PSL), প্যারিসে International Selection 2027-এর আবেদন শেষ হচ্ছে ১৫ ডিসেম্বর ২০২৬, প্যারিস সময় দুপুর ২টায়। নির্বাচিত শিক্ষার্থীরা তিন বছর ধরে মাসে ১,০০০ ইউরো অনুদান ও ক্যাম্পাসে থাকার ঘর পাবেন।',
    summaryEn: 'Applications for the International Selection 2027 at \u00c9cole normale sup\u00e9rieure (ENS-PSL) in Paris close on 15 December 2026 at 2:00 pm Paris time. Selected students receive a \u20ac1,000 monthly grant for three years and a room on an ENS campus.',
    storyBn: [
      'প্যারিসের École normale supérieure (ENS-PSL) বিশ্বের মেধাবী শিক্ষার্থীদের জন্য International Selection 2027-এ আবেদন নিচ্ছে। কলা ও মানবিক এবং বিজ্ঞান — দুই ধারাতেই আবেদনের শেষ সময় ১৫ ডিসেম্বর ২০২৬, প্যারিস সময় দুপুর ২টা (বাংলাদেশ সময় সন্ধ্যা ৭টা)। আবেদন করতে হবে OnePSL30 প্ল্যাটফর্মে; ইমেইলে পাঠানো বা অসম্পূর্ণ আবেদন বিবেচনা করা হবে না।',
      'নির্বাচিত শিক্ষার্থীরা তিন বছর ধরে মাসে ১,০০০ ইউরো অনুদান এবং ENS ক্যাম্পাসে থাকার ঘর পাবেন। পড়াশোনা শেষে মাস্টার্স ডিগ্রির পাশাপাশি ENS-এর ডিপ্লোমা মিলবে। আবেদনকারীর বয়স আবেদন শুরুর তারিখে ২৬ বছরের কম হতে হবে, আগে এই নির্বাচনে আবেদন করা যাবে না এবং বিদেশি বিশ্ববিদ্যালয়ে অন্তত এক-দুই বছর স্নাতক পর্যায়ের পড়াশোনা সম্পন্ন থাকতে হবে — ধারাভেদে শর্ত আলাদা।',
      'প্রথম ধাপে আবেদনপত্র যাচাই করে সংক্ষিপ্ত তালিকা প্রকাশিত হবে ২০২৭ সালের জানুয়ারিতে, তারপর দূর থেকে লিখিত ও মৌখিক পরীক্ষা হবে ফেব্রুয়ারি-মার্চে। কলা ও মানবিক ধারায় ফরাসি ভাষায় দক্ষতা সুপারিশ করা হয়। আবেদনের আগে ENS-এর অফিসিয়াল পেজে নিজের ধারার শর্ত ও নথির তালিকা ভালো করে দেখে নিন।',
    ],
    storyEn: [
      '\u00c9cole normale sup\u00e9rieure (ENS-PSL) in Paris is accepting applications for its International Selection 2027. Both tracks \u2014 Arts and Humanities, and Sciences \u2014 close on 15 December 2026 at 2:00 pm Paris time (7:00 pm Bangladesh time). Applications go through the OnePSL30 platform only; incomplete or emailed applications are not considered.',
      'Selected students receive a grant of \u20ac1,000 a month for three years and a room on an ENS campus, graduating with a master\u2019s degree and the ENS diploma. Applicants must be under 26 when applications open, must not have applied to this selection before, and must have completed at least one to two years of undergraduate study at a foreign university, depending on the track.',
      'Shortlists are published in January 2027, followed by remote written and oral tests in February and March. Fluency in French is recommended for the Arts and Humanities track. Read the official ENS page for your track\u2019s exact conditions and document list before applying.',
    ],
    uncertaintyBn: 'ENS-এর পেজের একটি তালিকায় আবেদনের বছরে ভুল ছাপা আছে; মূল ঘোষণায় শেষ তারিখ ১৫ ডিসেম্বর ২০২৬ স্পষ্ট লেখা আছে।',
    uncertaintyEn: 'One table on the ENS page misprints the application year; the main announcement clearly states the 15 December 2026 deadline.',
    sourceNameBn: 'ENS-PSL (অফিসিয়াল)', sourceNameEn: 'ENS-PSL (official)',
    sourceUrl: 'https://www.ens.psl.eu/en/academics/admissions/international-selection', verifiedDate: '2026-12-13',
  },
  {
    slug: 'national-taiwan-university-admissions-september-2027',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-13',
    headlineBn: 'তাইওয়ানের National Taiwan University-তে ভর্তি: দ্বিতীয় পর্বে আবেদন চলছে',
    headlineEn: 'National Taiwan University Admissions Open: Second Round for September 2027 Entry',
    seoTitleBn: 'তাইওয়ানের NTU-তে ভর্তির আবেদন চলছে',
    seoTitleEn: 'National Taiwan University Admissions 2027',
    summaryBn: 'তাইওয়ানের শীর্ষ বিশ্ববিদ্যালয় National Taiwan University (NTU)-তে সেপ্টেম্বর ২০২৭ সেশনে আন্তর্জাতিক শিক্ষার্থীদের দ্বিতীয় পর্বের আবেদন চলছে। আবেদনের শেষ তারিখ ২৮ জানুয়ারি ২০২৭, তাইওয়ান সময় বিকেল ৪টা।',
    summaryEn: 'National Taiwan University (NTU), Taiwan\u2019s top university, is accepting second-round international applications for September 2027 entry until 28 January 2027 at 4:00 pm Taiwan time.',
    storyBn: [
      'তাইওয়ানের National Taiwan University (NTU)-তে সেপ্টেম্বর ২০২৭ সেশনে ভর্তির জন্য আন্তর্জাতিক শিক্ষার্থীদের দ্বিতীয় পর্বের আবেদন খোলা আছে। আবেদন শুরু হয়েছে ১ ডিসেম্বর ২০২৬ এবং শেষ হবে ২৮ জানুয়ারি ২০২৭, তাইওয়ান সময় বিকেল ৪টায় (বাংলাদেশ সময় দুপুর ২টা)। স্নাতক, মাস্টার্স ও পিএইচডি — তিন পর্যায়েই আবেদন করা যায়, তবে বিভাগভেদে শর্ত আলাদা।',
      'প্রথম পর্বের আবেদন ইতিমধ্যে শেষ হয়ে গেছে, তাই সেপ্টেম্বর ২০২৭ সেশনের জন্য এটাই শেষ সুযোগ। NTU জানিয়েছে, তাদের অনলাইন আবেদন ব্যবস্থায় সাইবার হামলার কারণে কিছু তারিখ বদলেছে — তাই আবেদনের আগে অফিসিয়াল পেজে সর্বশেষ তারিখ যাচাই করা জরুরি।',
      'বাংলাদেশি শিক্ষার্থীদের জন্য তাইওয়ান তুলনামূলক কম খরচে উচ্চমানের পড়াশোনার একটি ভালো গন্তব্য। আবেদনের আগে নিজের বিভাগের ভাষা-শর্ত, নথি ও বৃত্তির সুযোগ NTU-এর অফিসিয়াল আন্তর্জাতিক ভর্তি পেজে দেখে নিন এবং শেষ দিনের অপেক্ষা না করে আগেভাগে আবেদন জমা দিন।',
    ],
    storyEn: [
      'National Taiwan University (NTU) has opened its second round of international applications for September 2027 entry. Applications opened on 1 December 2026 and close on 28 January 2027 at 4:00 pm Taiwan time (2:00 pm Bangladesh time). Undergraduate, master\u2019s and doctoral programmes are included, with requirements varying by department.',
      'The first round has already closed, so this is the final chance for September 2027 entry. NTU notes that some dates changed after a cyberattack on its online application system, so applicants should confirm the latest dates on the official page before submitting.',
      'For Bangladeshi students, Taiwan offers high-quality study at comparatively lower cost. Check your department\u2019s language requirements, documents and scholarship options on NTU\u2019s official international admissions page, and apply well before the deadline.',
    ],
    uncertaintyBn: 'সাইবার হামলার কারণে NTU কিছু তারিখ বদলেছে; আবেদনের আগে অফিসিয়াল পেজে তারিখ আবার যাচাই করুন।',
    uncertaintyEn: 'NTU changed some dates after a cyberattack; re-check the dates on the official page before applying.',
    sourceNameBn: 'National Taiwan University (অফিসিয়াল)', sourceNameEn: 'National Taiwan University (official)',
    sourceUrl: 'https://admissions.ntu.edu.tw/apply/degree-students/international-students/', verifiedDate: '2026-12-13',
  },
  {
    slug: 'erasmus-mundus-joint-masters-applications-2027',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-13',
    headlineBn: 'ইউরোপে পূর্ণ বৃত্তিতে মাস্টার্স: Erasmus Mundus আবেদন চলছে, শেষ জানুয়ারিতে',
    headlineEn: 'Fully Funded Master\u2019s in Europe: Erasmus Mundus Applications Open Until January 2027',
    seoTitleBn: 'Erasmus Mundus পূর্ণ বৃত্তিতে মাস্টার্স',
    seoTitleEn: 'Erasmus Mundus Fully Funded Master’s 2027',
    summaryBn: 'ইউরোপীয় ইউনিয়নের Erasmus Mundus Joint Masters প্রোগ্রামে ২০২৭ সেশনের আবেদন চলছে। বেশিরভাগ প্রোগ্রামের শেষ তারিখ জানুয়ারি ২০২৭-এ। বৃত্তিতে টিউশন ফি মওকুফের পাশাপাশি মাসে ১,৪০০ ইউরো পর্যন্ত ভাতা পাওয়া যায়।',
    summaryEn: 'Applications are open for the European Union\u2019s Erasmus Mundus Joint Masters for 2027 entry, with most programme deadlines in January 2027. Scholarships waive tuition and pay up to \u20ac1,400 a month.',
    storyBn: [
      'ইউরোপের একাধিক দেশের বিশ্ববিদ্যালয়ে একসঙ্গে পড়ার সুযোগ দিচ্ছে Erasmus Mundus Joint Masters। ২০২৭ সেশনের জন্য বেশিরভাগ প্রোগ্রামে আবেদন চলছে এবং শেষ তারিখ সাধারণত জানুয়ারি ২০২৭-এ। কোনো কেন্দ্রীয় আবেদন নেই — প্রতিটি প্রোগ্রামের নিজস্ব ওয়েবসাইটে আলাদাভাবে আবেদন করতে হয় এবং প্রতিটির শেষ তারিখ আলাদা।',
      'Erasmus Mundus বৃত্তি পেলে টিউশন ফি দিতে হয় না এবং মাসে ১,৪০০ ইউরো পর্যন্ত ভাতা পাওয়া যায়। একজন শিক্ষার্থী সর্বোচ্চ তিনটি প্রোগ্রামে বৃত্তির জন্য আবেদন করতে পারেন। তবে সব প্রোগ্রামে বৃত্তি থাকে না — আবেদনের আগে প্রোগ্রামের পেজে বৃত্তি আছে কিনা যাচাই করা জরুরি।',
      'শুরু করতে হবে ইউরোপীয় কমিশনের অফিসিয়াল Erasmus Mundus ক্যাটালগ থেকে: বিষয় ও দেশ অনুযায়ী প্রোগ্রাম বেছে নিয়ে তারপর সেই প্রোগ্রামের ওয়েবসাইটে শর্ত, নথি ও শেষ তারিখ দেখে আবেদন করুন। জানুয়ারির শেষ তারিখগুলো কাছাকাছি, তাই এখনই প্রোগ্রাম বাছাই ও নথি প্রস্তুত করা উচিত।',
    ],
    storyEn: [
      'Erasmus Mundus Joint Masters let students study at universities in several European countries within one degree. Applications for 2027 entry are open, and most programme deadlines fall in January 2027. There is no central application \u2014 each programme has its own website, requirements and deadline.',
      'Erasmus Mundus scholarship holders pay no tuition and receive up to \u20ac1,400 a month. Each student may apply for a scholarship in at most three programmes. Not every programme offers scholarships, so check the programme page before applying.',
      'Start from the European Commission\u2019s official Erasmus Mundus catalogue: choose programmes by subject and country, then follow each programme\u2019s own conditions, documents and deadline. With January deadlines approaching, programme selection and document preparation should start now.',
    ],
    uncertaintyBn: 'প্রতিটি প্রোগ্রামের শেষ তারিখ ও বৃত্তির শর্ত আলাদা; চূড়ান্ত তথ্য সংশ্লিষ্ট প্রোগ্রামের ওয়েবসাইটেই দেখুন।',
    uncertaintyEn: 'Deadlines and scholarship conditions differ by programme; each programme\u2019s website is the final reference.',
    sourceNameBn: 'ইউরোপীয় কমিশন, Erasmus+ (অফিসিয়াল)', sourceNameEn: 'European Commission, Erasmus+ (official)',
    sourceUrl: 'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters', verifiedDate: '2026-12-13',
  },
  {
    slug: 'eiffel-excellence-scholarship-france-2027',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-14',
    headlineBn: 'ফ্রান্সের Eiffel বৃত্তি ২০২৭: মাস্টার্সে মাসে ১,২০০ ইউরো, শেষ তারিখ ৬ জানুয়ারি',
    headlineEn: 'France Excellence Eiffel Scholarship 2027: €1,200 a Month for Master’s Students, Deadline 6 January',
    seoTitleBn: 'ফ্রান্সের Eiffel বৃত্তি ২০২৭',
    seoTitleEn: 'Eiffel Excellence Scholarship France 2027',
    summaryBn: 'ফ্রান্সের France Excellence Eiffel বৃত্তির ২০২৭ সালের আবেদন চলছে। মাস্টার্সে মাসে ১,২০০ ইউরো ও পিএইচডিতে মাসে ২,০০০ ইউরো ভাতা মিলবে, তবে শিক্ষার্থী নিজে সরাসরি আবেদন করতে পারবে না — ফ্রান্সের কোনো প্রতিষ্ঠানকে আবেদন পাঠাতে হবে ৬ জানুয়ারি ২০২৭-এর মধ্যে।',
    summaryEn: 'Applications are open for France’s Excellence Eiffel Scholarship for 2027, paying €1,200 a month at master’s level and €2,000 a month for doctoral study. Students cannot apply directly — a French institution must submit the application, to reach Campus France by 6 January 2027.',
    storyBn: [
      'ফ্রান্স সরকারের France Excellence Eiffel বৃত্তি কর্মসূচির ২০২৭ সালের আবেদন চলছে। Campus France-এর অফিসিয়াল পেজ অনুযায়ী, আবেদন Campus France-এর কাছে পৌঁছাতে হবে বুধবার, ৬ জানুয়ারি ২০২৭-এর মধ্যে। সবচেয়ে জরুরি শর্ত হলো, শিক্ষার্থী নিজে সরাসরি এই বৃত্তির জন্য আবেদন করতে পারে না — শুধু ফ্রান্সের উচ্চশিক্ষা প্রতিষ্ঠানই আবেদন জমা দিতে পারে। তাই বাংলাদেশি শিক্ষার্থীকে আগে ফ্রান্সের কোনো বিশ্ববিদ্যালয় বা প্রতিষ্ঠানে ভর্তির আবেদন করে তাদের দিয়ে মনোনয়ন পাঠাতে হবে, এবং প্রতিষ্ঠানগুলোর নিজস্ব শেষ তারিখ সাধারণত এর আগেই হয়।',
      'বৃত্তিতে মাস্টার্স পর্যায়ে মাসে ১,২০০ ইউরো এবং পিএইচডি পর্যায়ে মাসে ২,০০০ ইউরো ভাতা দেওয়া হয়। এর সঙ্গে আছে আন্তর্জাতিক বিমান ভাড়া, ফ্রান্সের ভেতরে যাতায়াত সহায়তা, বিমা, থাকার জায়গা খোঁজায় সহায়তা ও সাংস্কৃতিক কার্যক্রমের সুযোগ। তবে কোনো পর্যায়েই টিউশন ফি দেওয়া হয় না — ফি নিজে বা অন্য উৎস থেকে জোগাড় করতে হবে। মাস্টার্সে অর্থায়ন মিলতে পারে ১২, ২৪ বা ৩৬ মাসের জন্য, পিএইচডিতে ১২, ১৮ বা ৩৬ মাসের জন্য।',
      'যোগ্যতার দিক থেকে মাস্টার্স আবেদনকারীর বয়স সর্বোচ্চ ২৯ বছর এবং পিএইচডি আবেদনকারীর বয়স সর্বোচ্চ ৩৫ বছর হতে হবে। বিষয়ের ক্ষেত্র সাতটি: জীববিজ্ঞান ও স্বাস্থ্য, পরিবেশগত রূপান্তর, গণিত ও ডিজিটাল বিজ্ঞান/প্রযুক্তি, প্রকৌশল বিজ্ঞান, ইতিহাস/ফরাসি ভাষা ও সভ্যতা, আইন ও রাষ্ট্রবিজ্ঞান এবং অর্থনীতি ও ব্যবস্থাপনা। ফল প্রকাশিত হবে ১২ এপ্রিল ২০২৭ থেকে। আগ্রহীদের এখনই পছন্দের ফরাসি প্রতিষ্ঠানে যোগাযোগ করে তাদের মনোনয়নের শেষ তারিখ জেনে নেওয়া উচিত।',
    ],
    storyEn: [
      'Applications are open for the 2027 campaign of France’s Excellence Eiffel Scholarship programme. According to the official Campus France page, applications must reach Campus France by Wednesday, 6 January 2027. The most important condition is that students cannot apply for this scholarship directly — only French higher education institutions may submit applications. A Bangladeshi student must therefore first apply for admission to a French university or institution and be nominated by it, and institutions’ own internal deadlines usually fall earlier.',
      'The scholarship pays a monthly allowance of €1,200 at master’s level and €2,000 at doctoral level, together with international airfare, domestic travel support, insurance, help with finding housing and cultural activities. Tuition fees are not paid at either level, so fees must be covered personally or from another source. Master’s funding can run for 12, 24 or 36 months, and doctoral funding for 12, 18 or 36 months.',
      'Master’s applicants must be no more than 29 years old and doctoral applicants no more than 35. There are seven fields: Biology and Health, Ecological Transition, Mathematics and Digital Sciences/Technology, Engineering Sciences, History/French Language and Civilization, Law and Political Science, and Economics and Management. Results will be announced from 12 April 2027. Interested students should contact their chosen French institution now to learn its nomination deadline.',
    ],
    uncertaintyBn: 'Campus France-এর একটি সংবাদ পেজের প্রথম লাইনে ৮ জানুয়ারি লেখা আছে, কিন্তু কর্মসূচির মূল পেজ ও একই পেজের মূল অংশে ৬ জানুয়ারি ২০২৭ বলা হয়েছে। নিরাপদ তারিখ হিসেবে ৬ জানুয়ারি ধরে এগোনো উচিত এবং প্রতিষ্ঠানের নিজস্ব তারিখ আলাদাভাবে যাচাই করতে হবে।',
    uncertaintyEn: 'One Campus France news page says 8 January in its first line, but the programme page and the body of the same page say 6 January 2027. Treat 6 January as the safe date and check your institution’s own deadline separately.',
    sourceNameBn: 'Campus France (অফিসিয়াল)', sourceNameEn: 'Campus France (official)',
    sourceUrl: 'https://www.campusfrance.org/en/france-excellence-eiffel-scholarship-program', verifiedDate: '2026-12-14',
  },
  {
    slug: 'swedish-institute-scholarships-2027-bangladesh',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-14',
    headlineBn: 'সুইডেনের SI বৃত্তি ২০২৭: বাংলাদেশি শিক্ষার্থীদের প্রথম ধাপ শেষ ১৫ জানুয়ারি',
    headlineEn: 'Swedish Institute Scholarships 2027: First Step for Bangladeshi Students Closes 15 January',
    seoTitleBn: 'সুইডেনের SI বৃত্তি ২০২৭: প্রথম ধাপ',
    seoTitleEn: 'Swedish Institute Scholarships 2027',
    summaryBn: 'সুইডেনের Swedish Institute (SI) বৃত্তিতে বাংলাদেশ যোগ্য দেশের তালিকায় আছে। পূর্ণ টিউশন ফি ও মাসে ১২,০০০ ক্রোনা ভাতার এই বৃত্তির প্রথম ধাপে সুইডিশ মাস্টার্স প্রোগ্রামে আবেদন করতে হবে ১৫ জানুয়ারি ২০২৭-এর মধ্যে; বৃত্তির পোর্টাল খুলবে ৮–২৪ ফেব্রুয়ারি।',
    summaryEn: 'Bangladesh is on the eligible-country list for the Swedish Institute (SI) scholarships, which pay full tuition plus SEK 12,000 a month. The first step — applying to Swedish master’s programmes — closes on 15 January 2027, before the scholarship portal opens from 8 to 24 February.',
    storyBn: [
      'সুইডেনের Swedish Institute (SI) ২০২৭/২৮ শিক্ষাবর্ষের জন্য দুটি বৃত্তি দিচ্ছে, এবং দুটিতেই বাংলাদেশ যোগ্য দেশের তালিকায় আছে। SI Scholarship for Global Professionals পাওয়া যাবে গভর্ন্যান্স, জনস্বাস্থ্য, উদ্যোক্তা ও উদ্ভাবন এবং STEM ক্ষেত্রের এক বা দুই বছরের পূর্ণকালীন মাস্টার্সে। আর Pioneering Women in STEM বৃত্তি শুধু নারী শিক্ষার্থীদের জন্য, STEM মাস্টার্সে। দুটি বৃত্তিতেই পূর্ণ টিউশন ফি সরাসরি বিশ্ববিদ্যালয়ে দেওয়া হয়, জীবনযাপনের জন্য মাসে ১২,০০০ সুইডিশ ক্রোনা এবং একবারের ভ্রমণ অনুদান ১৫,০০০ ক্রোনা মেলে। বিমা, পরিবারের জন্য অনুদান ও বিশ্ববিদ্যালয় আবেদনের ফি এই বৃত্তিতে নেই।',
      'আবেদন দুই ধাপে। প্রথম ধাপে University Admissions-এর মাধ্যমে সুইডিশ মাস্টার্স প্রোগ্রামে আবেদন করতে হবে শুক্রবার, ১৫ জানুয়ারি ২০২৭-এর মধ্যে — আবেদন শুরু হয়েছে ১৬ অক্টোবর ২০২৬ থেকে। দ্বিতীয় ধাপে SI বৃত্তির নিজস্ব পোর্টাল খোলা থাকবে ৮ থেকে ২৪ ফেব্রুয়ারি ২০২৭, শেষ দিন মধ্য ইউরোপীয় সময় দুপুর ২টা ৫৯ মিনিট পর্যন্ত। ফল ঘোষণা ২২ এপ্রিল ২০২৭। প্রথম ধাপের তারিখ মিস করলে বৃত্তির জন্য আবেদনই করা যাবে না, তাই জানুয়ারির তারিখটাই এখন সবচেয়ে জরুরি।',
      'যোগ্যতার শর্তে কাজের অভিজ্ঞতা গুরুত্বপূর্ণ: বাংলাদেশি আবেদনকারীকে ২০২৭ সালের ফেব্রুয়ারির আগে সর্বোচ্চ তিনটি প্রতিষ্ঠান থেকে মোট অন্তত ৩,০০০ ঘণ্টার কাজের অভিজ্ঞতা দেখাতে হবে, সঙ্গে নেতৃত্বের অভিজ্ঞতাও লাগবে। আবেদনকারীকে টিউশন ফি দেওয়ার আওতায় পড়তে হবে। আগ্রহীদের এখনই প্রোগ্রাম বেছে University Admissions-এ আবেদন শেষ করা এবং অভিজ্ঞতার প্রমাণপত্র গুছিয়ে রাখা উচিত।',
    ],
    storyEn: [
      'The Swedish Institute (SI) is offering two scholarships for the 2027/28 academic year, and Bangladesh is on the eligible-country list for both. The SI Scholarship for Global Professionals covers one- or two-year full-time master’s programmes in Governance, Public Health, Entrepreneurship and Innovation, and STEM. The Pioneering Women in STEM scholarship is for female students in STEM master’s programmes. Both pay full tuition directly to the university, a living allowance of SEK 12,000 a month and a one-time travel grant of SEK 15,000. Insurance, family grants and the University Admissions application fee are not included.',
      'Applying is a two-step process. First, applicants must apply to Swedish master’s programmes through University Admissions by Friday, 15 January 2027; that window opened on 16 October 2026. Second, the SI scholarship portal itself is open from 8 to 24 February 2027, closing at 2:59 pm Central European Time on the final day. Results are announced on 22 April 2027. Missing the first step means the scholarship application cannot be made at all, so the January date is the urgent one now.',
      'Work experience is a key condition: Bangladeshi applicants must show at least 3,000 hours of work experience gained before February 2027, from at most three employers, together with leadership experience. Applicants must also be liable to pay tuition fees. Interested students should choose programmes and complete the University Admissions application now, and keep their employment evidence ready.',
    ],
    uncertaintyBn: 'SI জানিয়েছে তাদের পেজের তথ্য বদলাতে পারে; আবেদনের আগে অফিসিয়াল পেজে শর্ত আবার যাচাই করুন।',
    uncertaintyEn: 'SI states that the information on its pages may be subject to change; re-check the conditions on the official page before applying.',
    sourceNameBn: 'Swedish Institute (অফিসিয়াল)', sourceNameEn: 'Swedish Institute (official)',
    sourceUrl: 'https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/', verifiedDate: '2026-12-14',
  },
  {
    slug: 'gates-cambridge-scholarship-january-2027',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-14',
    headlineBn: 'কেমব্রিজে Gates বৃত্তি: জানুয়ারির কোর্সগুলোর আবেদন শেষ ৬ জানুয়ারি',
    headlineEn: 'Gates Cambridge Scholarship: January-Deadline Courses Close on 6 January 2027',
    seoTitleBn: 'কেমব্রিজে Gates বৃত্তি: শেষ ৬ জানুয়ারি',
    seoTitleEn: 'Gates Cambridge Scholarship: Deadline 6 Jan',
    summaryBn: 'যুক্তরাজ্যের University of Cambridge-এ Gates Cambridge বৃত্তিতে পূর্ণ ফি ও বছরে ২৩,১৫২ পাউন্ড ভাতা মেলে। আন্তর্জাতিক পর্বে যেসব কোর্সের শেষ তারিখ ৬ জানুয়ারি ২০২৭, সেগুলোর আবেদন এখনো চলছে; ৮ ডিসেম্বরের কোর্সগুলো ইতিমধ্যে বন্ধ।',
    summaryEn: 'The Gates Cambridge Scholarship at the University of Cambridge covers full fees plus a £23,152 annual maintenance allowance. In the international round, courses with a 6 January 2027 funding deadline are still open, while 8 December courses have already closed.',
    storyBn: [
      'যুক্তরাজ্যের University of Cambridge-এর বিখ্যাত Gates Cambridge বৃত্তির আন্তর্জাতিক পর্ব চলছে। যুক্তরাজ্যের বাইরের সব দেশের নাগরিক — বাংলাদেশিসহ — এই বৃত্তির জন্য যোগ্য। আবেদন করা যাবে পিএইচডি, MLitt অথবা এক বছরের স্নাতকোত্তর কোর্সে। প্রতি বছর প্রায় ৭০টি পূর্ণ খরচের বৃত্তি দেওয়া হয়।',
      'শেষ তারিখ কোর্স অনুযায়ী আলাদা। আন্তর্জাতিক পর্বে কোর্সভেদে শেষ তারিখ ছিল ৮ ডিসেম্বর ২০২৬ অথবা বুধবার, ৬ জানুয়ারি ২০২৭, যুক্তরাজ্যের সময় রাত ১১টা ৫৯ মিনিট। অর্থাৎ এখন শুধু ৬ জানুয়ারির শেষ তারিখের কোর্সগুলোতেই আবেদন করা যাবে। কোনো কোর্সে ভর্তির আবেদনের শেষ তারিখ বৃত্তির তারিখের আগে হলে পুরো আবেদন — সুপারিশপত্রসহ — সেই আগের তারিখের মধ্যেই জমা দিতে হবে। আবেদনের আগে Cambridge Course Directory-তে নিজের কোর্সের দুটি তারিখই যাচাই করা জরুরি।',
      'বৃত্তিতে বিশ্ববিদ্যালয়ের পূর্ণ ফি, ১২ মাসের জন্য ২৩,১৫২ পাউন্ড জীবনযাপন ভাতা (২০২৬-২৭ সালের হার অনুযায়ী), পড়াশোনার শুরু ও শেষে একবার করে অর্থনৈতিক শ্রেণির বিমান ভাড়া এবং ভিসা ও Immigration Health Surcharge-এর খরচ দেওয়া হয়। কোর্স ও বৃত্তির আবেদন একসঙ্গে করতে হয় Cambridge-এর স্নাতক আবেদন পোর্টালে। ফল জানানো হবে ৮ মার্চ ২০২৭-এর মধ্যে এবং প্রস্তাব পেলে ৭২ ঘণ্টার মধ্যে গ্রহণ করতে হবে।',
    ],
    storyEn: [
      'The international round of the Gates Cambridge Scholarship at the University of Cambridge is open. Citizens of any country outside the UK — including Bangladesh — are eligible, for a PhD, an MLitt or a one-year postgraduate course. Around 70 full-cost scholarships are awarded each year.',
      'The deadline depends on the course. In the international round it is either 8 December 2026 or Wednesday, 6 January 2027, at 11:59 pm UK time, according to the course’s funding deadline. That means only courses with the 6 January deadline can still be applied to now. Where a course’s application deadline is earlier than its funding deadline, the whole application, including references, must be submitted by the earlier date. Check both dates for your course in the Cambridge Course Directory before applying.',
      'The scholarship covers the full University Composition Fee, a maintenance allowance of £23,152 for 12 months at the 2026-27 rate, one economy single airfare at the beginning and end of the course, and inbound visa costs plus the Immigration Health Surcharge. Course and funding are applied for together through Cambridge’s graduate application portal. Outcomes are given by 8 March 2027, and offers must be accepted within 72 hours.',
    ],
    uncertaintyBn: 'কোন কোর্সের শেষ তারিখ ৬ জানুয়ারি আর কোনটির ৮ ডিসেম্বর ছিল, তা কোর্সভেদে আলাদা; নিজের কোর্সের তারিখ Course Directory-তে যাচাই না করে আবেদন শুরু করবেন না।',
    uncertaintyEn: 'Which courses had the 6 January deadline and which had 8 December varies by course; do not start an application without checking your course’s dates in the Course Directory.',
    sourceNameBn: 'Gates Cambridge (অফিসিয়াল)', sourceNameEn: 'Gates Cambridge (official)',
    sourceUrl: 'https://www.gatescambridge.org/apply/timeline/', verifiedDate: '2026-12-14',
  },
  {
    slug: 'kaist-fall-2027-graduate-admission-scholarship',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-14',
    headlineBn: 'দক্ষিণ কোরিয়ার KAIST-এ স্নাতকোত্তর ভর্তি ও পূর্ণ বৃত্তি: আবেদন শুরু ৭ জানুয়ারি',
    headlineEn: 'KAIST Graduate Admission and Full Scholarship in South Korea: Applications Open 7 January 2027',
    seoTitleBn: 'KAIST-এ স্নাতকোত্তর ভর্তি ও পূর্ণ বৃত্তি',
    seoTitleEn: 'KAIST Graduate Admission & Full Scholarship',
    summaryBn: 'দক্ষিণ কোরিয়ার KAIST-এ ২০২৭ সালের শরৎ সেশনে স্নাতকোত্তর ভর্তির আবেদন চলবে ৭ জানুয়ারি থেকে ৫ ফেব্রুয়ারি ২০২৭ পর্যন্ত। আন্তর্জাতিক শিক্ষার্থীদের KAIST বৃত্তিতে পূর্ণ টিউশন ফি, স্বাস্থ্যবিমা ও মাসিক ভাতা মেলে; বৃত্তির জন্য আলাদা আবেদন লাগে না।',
    summaryEn: 'Graduate applications for Fall 2027 entry at KAIST in South Korea run from 7 January to 5 February 2027. The KAIST Scholarship for international students covers full tuition, health insurance and a monthly stipend, with no separate scholarship application.',
    storyBn: [
      'দক্ষিণ কোরিয়ার শীর্ষ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় KAIST-এ ২০২৭ সালের শরৎ (Fall) সেশনে আন্তর্জাতিক শিক্ষার্থীদের স্নাতকোত্তর ভর্তির আবেদন শুরু হবে বৃহস্পতিবার, ৭ জানুয়ারি ২০২৭ এবং চলবে শুক্রবার, ৫ ফেব্রুয়ারি ২০২৭ পর্যন্ত। KAIST-এর অফিসিয়াল সময়সূচিতে শুধু তারিখ দেওয়া আছে, শেষ দিনের নির্দিষ্ট সময় বা সময় অঞ্চল উল্লেখ নেই — তাই শেষ দিনের অপেক্ষা না করে আগেই আবেদন জমা দেওয়া নিরাপদ।',
      'আন্তর্জাতিক শিক্ষার্থীদের জন্য KAIST Scholarship-এ পূর্ণ টিউশন ফি, জাতীয় স্বাস্থ্যবিমা এবং গবেষণায় সম্পৃক্ততা অনুযায়ী মাসিক ভাতা দেওয়া হয়; ভাতার পরিমাণ কলেজভেদে আলাদা। এর পাশাপাশি কিছু শিক্ষার্থী স্বয়ংক্রিয়ভাবে আরও বড় বৃত্তির বিবেচনায় আসে: KGPS বৃত্তিতে মাস্টার্স ও সমন্বিত মাস্টার্স-পিএইচডিতে পূর্ণ ফির সঙ্গে চার সেমিস্টার ধরে মাসে ১০ লাখ ওন, আর KPS বৃত্তিতে সমন্বিত ও পিএইচডি পর্যায়ে পূর্ণ ফির সঙ্গে আট সেমিস্টার ধরে মাসে ৩ লাখ ওন মেলে।',
      'বৃত্তির জন্য আলাদা আবেদন করতে হয় না — ভর্তির আবেদন ফরমে অর্থের উৎস হিসেবে KAIST Scholarship বেছে নিলেই বিবেচনা করা হয়। Global Technology Innovation Program ছাড়া সব বিভাগেই এই সুযোগ আছে। বাংলাদেশি শিক্ষার্থীদের জন্য ডিসেম্বরেই নথি, সুপারিশপত্র ও ইংরেজি দক্ষতার প্রমাণ গুছিয়ে রাখা ভালো, যাতে জানুয়ারিতে আবেদন খুললেই জমা দেওয়া যায়।',
    ],
    storyEn: [
      'International graduate applications for Fall 2027 entry at KAIST, South Korea’s leading science and technology university, open on Thursday, 7 January 2027 and run until Friday, 5 February 2027. KAIST’s official timeline gives dates only, with no closing time or timezone, so applying well before the final day is the safe course.',
      'The KAIST Scholarship for international students covers full tuition, national health insurance and a monthly stipend that depends on research involvement and varies by college. Some students are also automatically considered for larger awards: the KGPS scholarship pays full tuition plus 1,000,000 Korean won a month for four regular semesters at master’s and integrated master’s-PhD level, while the KPS scholarship pays full tuition plus 300,000 won a month for eight regular semesters at integrated and PhD level.',
      'There is no separate scholarship application — applicants simply select the KAIST Scholarship as their financial resource in the admission application. All departments are included except the Global Technology Innovation Program. Bangladeshi students should prepare documents, references and English proficiency evidence during December so the application can be submitted as soon as the window opens in January.',
    ],
    uncertaintyBn: 'KAIST-এর অফিসিয়াল সময়সূচিতে আবেদন শেষের নির্দিষ্ট সময় দেওয়া নেই; তৃতীয় পক্ষের সাইটে দেওয়া সময়ের ওপর নির্ভর না করে আগেভাগে আবেদন করুন।',
    uncertaintyEn: 'KAIST’s official timeline does not state a closing time; do not rely on times given by third-party sites, and apply early.',
    sourceNameBn: 'KAIST ভর্তি (অফিসিয়াল)', sourceNameEn: 'KAIST Admission (official)',
    sourceUrl: 'https://admission.kaist.ac.kr/intl-graduate/Admission/YearlyTimelines', verifiedDate: '2026-12-14',
  },
  {
    slug: 'medical-admit-card-download-14-december-2026',
    categoryBn: 'ভর্তি', categoryEn: 'Admissions', date: '2026-12-14',
    headlineBn: 'মেডিকেল ভর্তি পরীক্ষার প্রবেশপত্র ডাউনলোড শুরু আজ, পরীক্ষা ১৮ ডিসেম্বর',
    headlineEn: 'Medical Admission Admit Cards Available from Today; Test on 18 December 2026',
    seoTitleBn: 'মেডিকেল প্রবেশপত্র ডাউনলোড শুরু',
    seoTitleEn: 'Medical Admit Card Download Started',
    summaryBn: '২০২৬-২৭ শিক্ষাবর্ষের এমবিবিএস ও বিডিএস ভর্তি পরীক্ষার প্রবেশপত্র ডাউনলোড শুরু হচ্ছে সোমবার, ১৪ ডিসেম্বর ২০২৬ থেকে, চলবে ১৭ ডিসেম্বর পর্যন্ত। সম্মিলিত ভর্তি পরীক্ষা শুক্রবার, ১৮ ডিসেম্বর সকাল ১০টা থেকে ১১টা ১৫ মিনিট পর্যন্ত।',
    summaryEn: 'Admit cards for the 2026-27 MBBS and BDS admission tests can be downloaded from Monday, 14 December 2026 until 17 December. The combined admission test will be held on Friday, 18 December, from 10:00 to 11:15 am.',
    storyBn: [
      '২০২৬-২৭ শিক্ষাবর্ষের মেডিকেল ও ডেন্টাল ভর্তি পরীক্ষার প্রবেশপত্র ডাউনলোড শুরু হচ্ছে আজ, সোমবার, ১৪ ডিসেম্বর ২০২৬ থেকে। স্বাস্থ্য শিক্ষা অধিদপ্তরের (ডিজিএমই) বিজ্ঞপ্তি অনুযায়ী প্রবেশপত্র পাওয়া যাবে ১৭ ডিসেম্বর পর্যন্ত। ডাউনলোড করতে হবে ডিজিএমইর টেলিটক পোর্টাল dgme.teletalk.com.bd থেকে, আবেদনের সময় এসএমএসে পাওয়া ইউজার আইডি ও পাসওয়ার্ড দিয়ে লগইন করে। প্রবেশপত্র রঙিন প্রিন্ট করতে হবে A4 কাগজে — ছবির ওয়াটারমার্কসহ পরিষ্কার প্রিন্ট ছাড়া পরীক্ষাকেন্দ্রে সমস্যা হতে পারে।',
      'সম্মিলিত এমবিবিএস ও বিডিএস ভর্তি পরীক্ষা অনুষ্ঠিত হবে শুক্রবার, ১৮ ডিসেম্বর ২০২৬, সকাল ১০টা থেকে ১১টা ১৫ মিনিট পর্যন্ত। আবেদন চলেছিল ২৫ নভেম্বর থেকে ৩ ডিসেম্বর পর্যন্ত এবং ফি জমা দেওয়ার শেষ তারিখ ছিল ৪ ডিসেম্বর। এ বছর ঠাকুরগাঁও, নরসিংদী ও ঢাকার ফুলবাড়িয়ার সরকারি কর্মচারী মেডিকেল কলেজ — তিনটি নতুন সরকারি মেডিকেল কলেজে ৫০টি করে মোট ১৫০টি নতুন আসন যুক্ত হয়েছে।',
      'পরীক্ষার্থীদের পরামর্শ: প্রবেশপত্র আজই ডাউনলোড করে নাম, ছবি, কেন্দ্র ও রোল নম্বর মিলিয়ে দেখুন; কোনো ভুল থাকলে ১৭ ডিসেম্বরের আগেই ডিজিএমইর সঙ্গে যোগাযোগ করুন। পরীক্ষার দিন প্রবেশপত্রের রঙিন প্রিন্ট সঙ্গে রাখতে হবে এবং কেন্দ্রে আগেভাগে পৌঁছাতে হবে। প্রবেশপত্র ডাউনলোডের শেষ দিন ১৭ ডিসেম্বরের নির্দিষ্ট শেষ সময় বিজ্ঞপ্তিতে স্পষ্ট নয়, তাই শেষ দিনের অপেক্ষা না করাই নিরাপদ।',
    ],
    storyEn: [
      'Admit cards for the 2026-27 medical and dental admission tests become available today, Monday, 14 December 2026. Under the Directorate General of Medical Education (DGME) circular, they can be downloaded until 17 December from the DGME Teletalk portal at dgme.teletalk.com.bd, by logging in with the user ID and password received by SMS during application. The admit card must be printed in colour on A4 paper — an unclear print without the photo watermark can cause problems at the test centre.',
      'The combined MBBS and BDS admission test will be held on Friday, 18 December 2026, from 10:00 to 11:15 am. Applications ran from 25 November to 3 December, with the fee payable by 4 December. This year three new government medical colleges — in Thakurgaon, Narsingdi and Fulbaria, Dhaka (Government Employees Medical College) — add 50 seats each, 150 new seats in total.',
      'Candidates should download the admit card today and check the name, photograph, centre and roll number; any error should be raised with DGME before 17 December. Bring the colour print on the test day and arrive at the centre early. The circular does not state a precise closing hour on 17 December, so waiting until the last day is not safe.',
    ],
    uncertaintyBn: 'প্রবেশপত্র ডাউনলোডের পোর্টাল প্রার্থীর নিজের ইউজার আইডি ও পাসওয়ার্ড ছাড়া যাচাই করা যায় না; ডাউনলোডে সমস্যা হলে ডিজিএমইর অফিসিয়াল পোর্টালের নির্দেশনা অনুসরণ করুন। ১৭ ডিসেম্বরের শেষ সময়ও বিজ্ঞপ্তিতে স্পষ্ট নয়।',
    uncertaintyEn: 'The download portal cannot be checked without a candidate’s own user ID and password; if downloading fails, follow the instructions on the official DGME portal. The closing hour on 17 December is also not stated in the circular.',
    sourceNameBn: 'ডিজিএমই টেলিটক পোর্টাল (অফিসিয়াল)', sourceNameEn: 'DGME Teletalk Portal (official)',
    sourceUrl: 'https://dgme.teletalk.com.bd', verifiedDate: '2026-12-14',
  },
  {
    slug: 'du-iba-bba-first-phase-result-communication-assessment-2026',
    categoryBn: 'ভর্তি', categoryEn: 'Admissions', date: '2026-12-14',
    headlineBn: 'ঢাবি IBA বিবিএ প্রথম ধাপের ফল প্রকাশ, যোগাযোগ মূল্যায়ন ১৭ ডিসেম্বর',
    headlineEn: 'Dhaka University IBA BBA First-Phase Result Published; Communication Assessment on 17 December',
    seoTitleBn: 'ঢাবি IBA বিবিএ প্রথম ধাপের ফল প্রকাশ',
    seoTitleEn: 'DU IBA BBA First-Phase Result Published',
    summaryBn: 'ঢাকা বিশ্ববিদ্যালয়ের IBA বিবিএ ভর্তি পরীক্ষার প্রথম ধাপের ফল প্রকাশিত হয়েছে। নির্বাচিত প্রার্থীদের বৃহস্পতিবার, ১৭ ডিসেম্বর ২০২৬ সকাল সাড়ে ৭টার মধ্যে IBA পরীক্ষা হলে উপস্থিত হতে হবে যোগাযোগ মূল্যায়ন পরীক্ষার জন্য।',
    summaryEn: 'The first-phase result of the Dhaka University IBA BBA admission test has been published. Selected candidates must report to the IBA Examination Hall by 7:30 am on Thursday, 17 December 2026 for the Communication Assessment Test.',
    storyBn: [
      'ঢাকা বিশ্ববিদ্যালয়ের ভর্তি পোর্টালে জানানো হয়েছে, ইনস্টিটিউট অব বিজনেস অ্যাডমিনিস্ট্রেশন (IBA) বিবিএ ভর্তি পরীক্ষার প্রথম ধাপের ফল প্রকাশিত হয়েছে। যেসব প্রার্থী যোগাযোগ মূল্যায়ন পরীক্ষার (Communication Assessment Test) জন্য নির্বাচিত হয়েছেন, তাদের বৃহস্পতিবার, ১৭ ডিসেম্বর ২০২৬ সকাল সাড়ে ৭টার মধ্যে IBA পরীক্ষা হলে উপস্থিত হতে হবে। IBA ইউনিটের লিখিত পরীক্ষা হয়েছিল ৫ ডিসেম্বর, সকাল ১০টা থেকে দুপুর ১২টা পর্যন্ত।',
      'বাকি ইউনিটগুলোর পরীক্ষাও সামনে। কলা, আইন ও সামাজিক বিজ্ঞান ইউনিটের পরীক্ষা শনিবার, ১৯ ডিসেম্বর, চারুকলা ইউনিটের মঙ্গলবার, ২২ ডিসেম্বর এবং ব্যবসায় শিক্ষা ইউনিটের শনিবার, ২৬ ডিসেম্বর — প্রতিটিই সকাল ১১টা থেকে দুপুর সাড়ে ১২টা পর্যন্ত। বিজ্ঞান ইউনিটের পরীক্ষা ১২ ডিসেম্বর হয়ে গেছে। সব ইউনিটের প্রবেশপত্র ভর্তি পোর্টালে প্রকাশিত হয়েছে; প্রবেশপত্র ডাউনলোড করা যাবে সংশ্লিষ্ট পরীক্ষার দিন সকাল ১০টা পর্যন্ত।',
      'নির্বাচিত IBA প্রার্থীদের পরামর্শ: পোর্টালে লগইন করে নিজের রোল নম্বর ফলের তালিকায় আছে কিনা নিশ্চিত করুন এবং ১৭ ডিসেম্বর সকাল সাড়ে ৭টার আগেই হলে পৌঁছান। অন্য ইউনিটের প্রার্থীরা এখনই প্রবেশপত্র ডাউনলোড করে কেন্দ্র ও আসনবিন্যাসের তথ্য মিলিয়ে রাখুন।',
    ],
    storyEn: [
      'The University of Dhaka admission portal has announced that the first-phase result of the Institute of Business Administration (IBA) BBA admission test has been published. Candidates selected for the Communication Assessment Test must report to the IBA Examination Hall by 7:30 am on Thursday, 17 December 2026. The IBA unit written test was held on 5 December, from 10:00 am to 12:00 pm.',
      'The remaining unit tests are close. The Arts, Law and Social Science unit test is on Saturday, 19 December, the Fine Arts unit on Tuesday, 22 December and the Business Studies unit on Saturday, 26 December — each from 11:00 am to 12:30 pm. The Science unit test was held on 12 December. Admit cards for all units have been published on the admission portal and can be downloaded until 10:00 am on the respective test day.',
      'Selected IBA candidates should log in to the portal to confirm their roll number is on the result list and reach the hall before 7:30 am on 17 December. Candidates of the other units should download their admit cards now and check the centre and seat-plan information.',
    ],
    uncertaintyBn: 'যোগাযোগ মূল্যায়ন পরীক্ষার বিস্তারিত সূচি ও প্রয়োজনীয় কাগজপত্রের তালিকা পোর্টালের বিজ্ঞপ্তিতে দেখে নিন; এখানে শুধু উপস্থিতির সময়টি অফিসিয়াল পোর্টাল থেকে নেওয়া হয়েছে।',
    uncertaintyEn: 'Check the portal notice for the detailed schedule and required documents for the Communication Assessment Test; only the reporting time here is taken from the official portal.',
    sourceNameBn: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি পোর্টাল (অফিসিয়াল)', sourceNameEn: 'University of Dhaka Admission Portal (official)',
    sourceUrl: 'https://admission.eis.du.ac.bd/en/408b7c8ad06e4d9954fa2d948a01f508', verifiedDate: '2026-12-14',
  },
  {
    slug: 'stipendium-hungaricum-scholarship-2027-bangladesh',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-14',
    headlineBn: 'হাঙ্গেরির Stipendium Hungaricum বৃত্তি ২০২৭: আবেদনের শেষ তারিখ ১৫ জানুয়ারি',
    headlineEn: 'Stipendium Hungaricum Scholarship 2027 in Hungary: Deadline 15 January 2027',
    seoTitleBn: 'হাঙ্গেরির Stipendium Hungaricum বৃত্তি',
    seoTitleEn: 'Stipendium Hungaricum Scholarship 2027',
    summaryBn: 'হাঙ্গেরি সরকারের Stipendium Hungaricum বৃত্তির ২০২৭/২৮ শিক্ষাবর্ষের আহ্বান প্রকাশিত হয়েছে, আবেদন শুরুর ঘোষণা আসছে শীঘ্রই। বাংলাদেশ অংশীদার দেশের তালিকায় আছে; অনলাইন আবেদনের শেষ সময় শুক্রবার, ১৫ জানুয়ারি ২০২৭ মধ্য ইউরোপীয় সময় দুপুর ২টা, বাংলাদেশ সময় সন্ধ্যা ৭টা।',
    summaryEn: 'The 2027/28 call for Hungary’s Stipendium Hungaricum Scholarship has been published, with the application opening to be announced soon. Bangladesh is a partner country; the online deadline is Friday, 15 January 2027 at 2:00 pm Central European Time, 7:00 pm in Bangladesh.',
    storyBn: [
      'হাঙ্গেরি সরকারের Stipendium Hungaricum বৃত্তি কর্মসূচির ২০২৭/২৮ শিক্ষাবর্ষের আবেদনের আহ্বান প্রকাশিত হয়েছে। কর্মসূচির অফিসিয়াল সাইট ১১ ডিসেম্বর ২০২৬ জানিয়েছে, আবেদনের সময় শীঘ্রই শুরু হবে এবং আবেদনের সব নথি — আহ্বানপত্র, আবেদন নির্দেশিকা ও চেকলিস্ট — অফিসিয়াল Apply পেজেই পাওয়া যাচ্ছে। বাংলাদেশ এই কর্মসূচির অংশীদার দেশের তালিকায় আছে, তাই বাংলাদেশি শিক্ষার্থীরা স্নাতক, স্নাতকোত্তর, একক-স্তরের স্নাতকোত্তর ও পিএইচডি পর্যায়ে আবেদন করতে পারবেন। অনলাইন আবেদনের শেষ সময় শুক্রবার, ১৫ জানুয়ারি ২০২৭, মধ্য ইউরোপীয় সময় দুপুর ২টা — বাংলাদেশ সময় সন্ধ্যা ৭টা।',
      'বৃত্তিতে পুরো টিউশন ফি মওকুফ, স্নাতক ও স্নাতকোত্তর পর্যায়ে মাসে ৪৩,৭০০ ফোরিন্ট ভাতা, ডক্টরাল পর্যায়ে প্রথম চার সেমিস্টারে মাসে ১,৪০,০০০ ও পরের চার সেমিস্টারে মাসে ১,৮০,০০০ ফোরিন্ট, ছাত্রাবাসে জায়গা অথবা মাসে ৪০,০০০ ফোরিন্ট আবাসন অনুদান এবং চিকিৎসা বিমা দেওয়া হয়। কর্মসূচি নিজেই জানায়, এই অর্থ জীবনযাপনের খরচের একটি অংশ মাত্র — বিশেষ করে বুদাপেস্টে বাড়িভাড়া পুরোপুরি মেটে না, নিজের অর্থও লাগতে পারে। বিমান ভাড়া এই বৃত্তিতে নেই।',
      'আবেদন দুই জায়গায় করতে হয়: হাঙ্গেরির অনলাইন সিস্টেমে আবেদন জমা দেওয়ার পাশাপাশি বাংলাদেশের সেন্ডিং পার্টনার — শিক্ষা মন্ত্রণালয়ের মাধ্যমিক ও উচ্চ শিক্ষা বিভাগের — মনোনয়ন লাগবে; মনোনয়ন ছাড়া আবেদন বিবেচিত হয় না। সেন্ডিং পার্টনার নিজস্ব আলাদা তারিখ ও নিয়ম দিতে পারে, তাই তাদের বিজ্ঞপ্তির দিকে নজর রাখুন এবং নথি এখনই গুছিয়ে রাখুন, যাতে আবেদন খুললেই জমা দেওয়া যায়।',
    ],
    storyEn: [
      'The 2027/28 call for applications for the Hungarian government’s Stipendium Hungaricum Scholarship programme has been published. The programme’s official site announced on 11 December 2026 that the application period will open soon, and all the documents — the call, the application guide and the checklist — are on the official Apply page. Bangladesh is a partner country, so Bangladeshi students can apply at bachelor’s, master’s, one-tier master’s and doctoral level. The online deadline is Friday, 15 January 2027 at 2:00 pm Central European Time — 7:00 pm in Bangladesh.',
      'The scholarship waives full tuition and pays a monthly stipend of HUF 43,700 at bachelor’s and master’s level, HUF 140,000 a month for the first four doctoral semesters and HUF 180,000 for the next four, a dormitory place or HUF 40,000 a month towards accommodation, and medical insurance. The programme itself states that these payments are only a contribution to living costs — rent in Budapest in particular is not fully covered, so personal funds may be needed. Airfare is not included.',
      'Applying is a two-track process: besides submitting the online application in Hungary’s system, applicants need nomination by Bangladesh’s sending partner, the Secondary and Higher Education Division of the Ministry of Education; applications without nomination are not considered. The sending partner may set its own date and rules, so watch for its circular and prepare documents now so the application can be submitted as soon as the window opens.',
    ],
    uncertaintyBn: 'অফিসিয়াল সাইট ১১ ডিসেম্বর জানিয়েছে আবেদন শীঘ্রই শুরু হবে; খোলার নির্দিষ্ট তারিখ এখনো ঘোষণা হয়নি। বাংলাদেশের সেন্ডিং পার্টনারের বিজ্ঞপ্তি আলাদা তারিখ দিতে পারে — আবেদনের আগে দুই জায়গার তারিখই যাচাই করুন।',
    uncertaintyEn: 'The official site said on 11 December that applications will open soon; the exact opening date has not been announced. Bangladesh’s sending partner may set a separate date — check both deadlines before applying.',
    sourceNameBn: 'Stipendium Hungaricum (অফিসিয়াল)', sourceNameEn: 'Stipendium Hungaricum (official)',
    sourceUrl: 'https://stipendiumhungaricum.hu/apply/', verifiedDate: '2026-12-14',
  },
  {
    slug: 'queen-elizabeth-commonwealth-scholarships-2027',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-14',
    headlineBn: 'Queen Elizabeth Commonwealth বৃত্তি: দুই বছরের মাস্টার্সে আবেদন শেষ ১৩ জানুয়ারি',
    headlineEn: 'Queen Elizabeth Commonwealth Scholarships: Two-Year Master’s Applications Close 13 January 2027',
    seoTitleBn: 'Queen Elizabeth Commonwealth বৃত্তি',
    seoTitleEn: 'Queen Elizabeth Commonwealth Scholarships',
    summaryBn: 'Queen Elizabeth Commonwealth Scholarships (QECS)-এর ২০২৭-২৮ সালের প্রথম চক্রের আবেদন চলছে। নিম্ন ও মধ্যম আয়ের কমনওয়েলথ দেশে দুই বছরের মাস্টার্সে পূর্ণ টিউশন ফি, জীবনযাপন ভাতা ও যাতায়াতের বিমান ভাড়া মিলবে; আবেদন শেষ বুধবার, ১৩ জানুয়ারি ২০২৭, বাংলাদেশ সময় রাত ৯টা।',
    summaryEn: 'Applications are open for cycle 1 of the 2027-28 Queen Elizabeth Commonwealth Scholarships (QECS): a fully funded two-year master’s degree in a low or middle-income Commonwealth country, closing on Wednesday, 13 January 2027 at 15:00 UTC, 9:00 pm in Bangladesh.',
    storyBn: [
      'Association of Commonwealth Universities (ACU) পরিচালিত Queen Elizabeth Commonwealth Scholarships (QECS)-এর ২০২৭-২৮ শিক্ষাবর্ষের প্রথম চক্রের আবেদন শুরু হয়েছে ২৬ নভেম্বর ২০২৬ থেকে এবং শেষ হবে বুধবার, ১৩ জানুয়ারি ২০২৭, ১৫:০০ UTC — বাংলাদেশ সময় রাত ৯টা। এই বৃত্তিতে নিম্ন বা মধ্যম আয়ের কমনওয়েলথ দেশের ACU সদস্য বিশ্ববিদ্যালয়ে দুই বছরের মাস্টার্স ডিগ্রি পড়া যায়। এবারের চক্রে আয়োজক দেশের মধ্যে আছে এসওয়াতিনি, জ্যামাইকা, কেনিয়া, লেসোথো ও উগান্ডা; শুধু তালিকাভুক্ত কোর্সগুলোই বৃত্তির আওতায় পড়বে।',
      'বৃত্তিতে পূর্ণ টিউশন ফি, পুরো মেয়াদের জীবনযাপন ভাতা, আয়োজক দেশে যাতায়াতের অর্থনৈতিক শ্রেণির বিমান ভাড়া, এককালীন আগমন ভাতা এবং আবেদনের ভিত্তিতে অনুমোদনসাপেক্ষ গবেষণা সহায়তা অনুদান দেওয়া হয়। আবেদনকারীর স্নাতক পর্যায়ে অন্তত 2:1 বা সমমানের ফল থাকতে হবে।',
      'আবেদন দুই জায়গায়: QECS-এর নিজস্ব আবেদন ফরমে পছন্দের বিশ্ববিদ্যালয় ও কোর্সের জন্য আবেদন করতে হবে, আবার সেই বিশ্ববিদ্যালয়ে ভর্তির আবেদনও আলাদাভাবে জমা দিতে হবে। ফরমে তিনটি বিবৃতি — পড়াশোনার পরিকল্পনা, উন্নয়নে প্রভাব এবং নেটওয়ার্ক গড়া — ও দুটি সুপারিশপত্রসহ নথি লাগবে। যারা এই চক্রে আবেদন করতে পারবেন না, তাদের জন্য দ্বিতীয় চক্র খুলবে ২০২৭ সালের মার্চে।',
    ],
    storyEn: [
      'Applications for cycle 1 of the 2027-28 Queen Elizabeth Commonwealth Scholarships (QECS), managed by the Association of Commonwealth Universities (ACU), opened on 26 November 2026 and close on Wednesday, 13 January 2027 at 15:00 UTC — 9:00 pm in Bangladesh. The scholarship funds a two-year master’s degree at an ACU member university in a low or middle-income Commonwealth country. Host countries in this cycle include Eswatini, Jamaica, Kenya, Lesotho and Uganda, and only the listed courses are eligible for funding.',
      'The award covers full tuition fees, a living allowance for the duration of the award, return economy flights to the host country, a one-off arrival allowance and a research support grant on request, subject to approval. Applicants must have attained a minimum of 2:1 or equivalent at undergraduate level.',
      'Applying means two applications: the QECS application form for the chosen university and course, and a separate admission application to that university. The form requires three statements — plan of study, development impact and creating networks — plus supporting documents including two references. A second cycle opens in March 2027 for those who cannot apply this time.',
    ],
    uncertaintyBn: 'শুধু অফিসিয়াল পেজে তালিকাভুক্ত কোর্সগুলোই এই চক্রে বৃত্তির আওতায়; আবেদনের আগে নিজের যোগ্যতা ও পছন্দের কোর্স তালিকায় আছে কিনা যাচাই করুন।',
    uncertaintyEn: 'Only the courses listed on the official page are eligible in this cycle; check your eligibility and that your chosen course is listed before applying.',
    sourceNameBn: 'ACU (অফিসিয়াল)', sourceNameEn: 'ACU (official)',
    sourceUrl: 'https://www.acu.ac.uk/funding-opportunities/for-students/scholarships/queen-elizabeth-commonwealth-scholarships/', verifiedDate: '2026-12-14',
  },
  {
    slug: 'american-university-emerging-global-leader-scholarship-2027',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-14',
    headlineBn: 'যুক্তরাষ্ট্রে পূর্ণ বৃত্তিতে স্নাতক: American University-র আবেদন শেষ ১৫ জানুয়ারি',
    headlineEn: 'Full Undergraduate Scholarship in the USA: American University Deadline 15 January 2027',
    seoTitleBn: 'American University-তে পূর্ণ বৃত্তিতে স্নাতক',
    seoTitleEn: 'American University Full Scholarship 2027',
    summaryBn: 'যুক্তরাষ্ট্রের American University-র Emerging Global Leader Scholarship-এ দুজন আন্তর্জাতিক শিক্ষার্থীর পূর্ণ টিউশন, থাকা ও খাওয়ার খরচ দেওয়া হয় চার বছর ধরে। Common Application ও বৃত্তির আবেদন — দুটোই শেষ করতে হবে শুক্রবার, ১৫ জানুয়ারি ২০২৭-এর মধ্যে।',
    summaryEn: 'American University’s Emerging Global Leader Scholarship covers full tuition, room and board for two international students for four years. Both the Common Application and the scholarship application must be completed by Friday, 15 January 2027.',
    storyBn: [
      'যুক্তরাষ্ট্রের ওয়াশিংটন ডিসির American University আন্তর্জাতিক শিক্ষার্থীদের জন্য Emerging Global Leader Scholarship (AU EGLS) দিচ্ছে ২০২৭ সালের শরৎ সেশনে ভর্তির জন্য। এই বৃত্তিতে দুজন আন্তর্জাতিক শিক্ষার্থীর সব বিলযোগ্য খরচ — পূর্ণ টিউশন ফি, থাকা ও খাওয়া — দেওয়া হয় এবং সন্তোষজনক ফলের ভিত্তিতে মোট চার বছরের স্নাতক পড়াশোনা পর্যন্ত নবায়ন করা যায়। বিশ্ববিদ্যালয়ের সব মেজরেই আবেদন করা যাবে। এর পাশাপাশি বছরে সর্বোচ্চ ৪০,০০০ ডলার পর্যন্ত আংশিক বৃত্তিও দেওয়া হবে, যার জন্য আলাদা আবেদন লাগবে না।',
      'আবেদন দুই ধাপে এবং দুটোরই শেষ তারিখ শুক্রবার, ১৫ জানুয়ারি ২০২৭: প্রথমে Common Application ও সব সহায়ক নথি জমা দিতে হবে, তারপর আবেদনকারীর পোর্টালে বৃত্তির আবেদন ও প্রবন্ধ জমা দিতে হবে। দেরিতে জমা দেওয়া আবেদন বিবেচিত হবে না। ইংরেজি দক্ষতার অফিসিয়াল ফল — TOEFL, IELTS, Duolingo English Test, PTE, LanguageCERT বা Cambridge — পরীক্ষা সংস্থা থেকে সরাসরি বিশ্ববিদ্যালয়ে পাঠাতে হবে একই তারিখের মধ্যে। বিশ্ববিদ্যালয় Regular Decision-এ আবেদনের পরামর্শ দিয়েছে; চূড়ান্ত প্রার্থী ও বিজয়ীদের জানানো হবে ১ এপ্রিল ২০২৭-এর মধ্যে।',
      'সতর্কতা: বৃত্তিতে স্বাস্থ্যবিমা, বই, বিমান ভাড়া ও অন্যান্য খরচ নেই — বছরে প্রায় ৪,০০০ ডলার নিজের পকেট থেকে লাগবে, এবং আবেদনের সময় অন্তত ৪,০০০ ডলারের ব্যাংক চিঠি ও আর্থিক ঘোষণাপত্র জমা দিতে হবে। যারা অন্য বিশ্ববিদ্যালয়ে স্নাতকোত্তর-পূর্ব পড়াশোনা শুরু করেছেন বা ২০২৪ সালের আগে মাধ্যমিক শেষ করেছেন, তারা যোগ্য নন। নেতৃত্ব, স্বেচ্ছাসেবা ও নিজের দেশের মানুষের জন্য কাজের অভিজ্ঞতা থাকলে অগ্রাধিকার মিলবে।',
    ],
    storyEn: [
      'American University in Washington, DC is offering the Emerging Global Leader Scholarship (AU EGLS) to international students entering in Fall 2027. The scholarship covers all billable expenses — full tuition, room and board — for two international students, renewable for a total of four years of undergraduate study based on satisfactory academic performance. All majors are eligible. Additional partial scholarships of up to US $40,000 a year will also be offered, with no separate application needed.',
      'Applying is a two-step process with the same deadline, Friday, 15 January 2027: first submit the Common Application with all supporting documents, then submit the scholarship application and essays through the applicant portal. Late applications will not be considered. Official English proficiency results — TOEFL, IELTS, Duolingo English Test, PTE, LanguageCERT or Cambridge — must be sent directly by the testing agency by the same date. The university recommends applying Regular Decision; finalists and winners will be notified by 1 April 2027.',
      'Note the limits: health insurance, books, airfare and miscellaneous costs are not covered — about US $4,000 a year out of pocket — and applicants must submit a bank letter and a signed Declaration of Finances Form each confirming a minimum of US $4,000. Students who have begun post-secondary studies elsewhere, or who graduated from secondary school earlier than 2024, are not eligible. Preference goes to students with leadership, volunteerism and community service experience.',
    ],
    uncertaintyBn: 'আংশিক বৃত্তি পেলে ৪,০০০ ডলারের বাইরে বাকি খরচের প্রমাণও জমা দিতে হবে। আবেদনের আগে অফিসিয়াল পেজে যোগ্যতার শর্ত আবার যাচাই করুন।',
    uncertaintyEn: 'Partial scholarship recipients must also show proof of funds beyond the US $4,000 for the uncovered difference. Re-check the eligibility conditions on the official page before applying.',
    sourceNameBn: 'American University (অফিসিয়াল)', sourceNameEn: 'American University (official)',
    sourceUrl: 'https://american.edu/admissions/international/au-egls-apply.cfm', verifiedDate: '2026-12-14',
  },
  {
    slug: 'mopga-fellowship-france-deadline-15-december-2026',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-15',
    headlineBn: 'ফ্রান্সে গবেষণার MOPGA ফেলোশিপ: আবেদনের শেষ দিন আজ ১৫ ডিসেম্বর',
    headlineEn: 'MOPGA Research Fellowship in France: Applications Close Today, 15 December 2026',
    seoTitleBn: 'ফ্রান্সে MOPGA গবেষণা ফেলোশিপ',
    seoTitleEn: 'MOPGA Fellowship France: Deadline 15 Dec',
    summaryBn: 'ফ্রান্সের Make Our Planet Great Again (MOPGA) ২০২৭ ফেলোশিপে ১২ মাসের গবেষণার জন্য মাসে ২,৫০০ ইউরো ভাতা মিলবে। ডিসেম্বর ২০২১ থেকে ডিসেম্বর ২০২৬-এর মধ্যে পিএইচডি সম্পন্ন করা বিদেশি গবেষকদের আবেদনের শেষ দিন আজ, ১৫ ডিসেম্বর ২০২৬।',
    summaryEn: 'France’s Make Our Planet Great Again (MOPGA) 2027 fellowship pays €2,500 a month for a 12-month research stay. Foreign researchers who defended their PhD between December 2021 and December 2026 must apply by today, 15 December 2026.',
    storyBn: [
      'ফ্রান্স সরকারের Make Our Planet Great Again (MOPGA) কর্মসূচির দশম আহ্বান আজ, মঙ্গলবার, ১৫ ডিসেম্বর ২০২৬ বন্ধ হচ্ছে। Campus France পরিচালিত এই ফেলোশিপে তরুণ আন্তর্জাতিক গবেষকেরা ফ্রান্সের কোনো গবেষণা প্রতিষ্ঠানে ১২ মাসের প্রকল্প করতে পারবেন। গবেষণার বিষয় হতে হবে পৃথিবী-ব্যবস্থা বিজ্ঞান, জলবায়ু পরিবর্তন ও টেকসই বিজ্ঞান, জ্বালানি রূপান্তর, পরিবেশ-সংক্রান্ত সামাজিক চ্যালেঞ্জ অথবা One Health ধারণার মানব, প্রাণী ও পরিবেশের স্বাস্থ্য — এই পাঁচ ক্ষেত্রের যেকোনো একটিতে।',
      'যোগ্যতার শর্তে আবেদনকারীর পিএইচডি ডিগ্রি আবেদনের শেষ তারিখের পাঁচ বছরের কম সময় আগে পাওয়া হতে হবে, অর্থাৎ থিসিস প্রতিরক্ষা হতে হবে ডিসেম্বর ২০২১ থেকে ডিসেম্বর ২০২৬-এর মধ্যে। আবেদনকারীকে ফরাসি ছাড়া অন্য দেশের নাগরিক হতে হবে, আবেদনের সময় ফ্রান্সে বসবাস ও পেশাগতভাবে সক্রিয় থাকা যাবে না এবং আগে MOPGA ফেলোশিপ পাওয়া যাবে না। বাংলাদেশি গবেষকেরা শর্ত পূরণ সাপেক্ষে আবেদন করতে পারবেন।',
      'ফেলোশিপে মাসে ২,৫০০ ইউরো ভাতা, একবারের ৫০০ ইউরো বসতি ভাতা এবং স্বাস্থ্য, দায় ও প্রত্যাবাসন বিমা দেওয়া হয়; আন্তর্জাতিক বিমান ভাড়া দেওয়া হয় না। আবেদন করতে হবে Campus France-এর অনলাইন পোর্টালে ইংরেজি বা ফরাসি ভাষায়, ফরাসি হোস্ট ল্যাবরেটরির সুপারভাইজারের সমর্থনপত্রসহ। ফল জানানো হবে ২০২৭ সালের মে-জুনে এবং গবেষণা শুরু হবে সেপ্টেম্বর থেকে ডিসেম্বর ২০২৭-এর মধ্যে।',
    ],
    storyEn: [
      'The tenth call of France’s Make Our Planet Great Again (MOPGA) programme closes today, Tuesday, 15 December 2026. Run by Campus France, the fellowship lets young international researchers carry out a 12-month project at a French research institution. The project must fall in one of five areas: Earth system sciences; climate change and sustainability sciences; energy transition; societal challenges related to environmental issues; or human, animal and environmental health under the One Health approach.',
      'Applicants must hold a doctoral degree awarded less than five years before the deadline — the thesis defence must fall between December 2021 and December 2026 inclusive. They must be of foreign nationality (all nationalities except French), must not be residing and professionally active in France at the time of application, and must not have held a MOPGA fellowship before. Bangladeshi researchers who meet these conditions may apply.',
      'The fellowship pays a monthly allowance of €2,500, a one-time €500 settling-in allowance, and health, liability and repatriation cover; international travel is not covered. Applications go through the Campus France online portal in English or French, with a letter of support from the scientific supervisor at the French host laboratory. Results are notified in May–June 2027, and research stays begin between September and December 2027.',
    ],
    uncertaintyBn: 'Campus France-এর অফিসিয়াল পেজে শেষ তারিখ দেওয়া আছে, কিন্তু দিনের নির্দিষ্ট শেষ সময় দেওয়া নেই — শেষ ঘণ্টার অপেক্ষা না করে এখনই জমা দিন।',
    uncertaintyEn: 'The official Campus France page gives the closing date but no closing hour — submit now rather than waiting for the last hour.',
    sourceNameBn: 'Campus France (অফিসিয়াল)', sourceNameEn: 'Campus France (official)',
    sourceUrl: 'https://www.campusfrance.org/en/mopga-2027', verifiedDate: '2026-12-15',
  },
  {
    slug: 'university-of-sydney-rtp-scholarships-deadline-18-december-2026',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-15',
    headlineBn: 'অস্ট্রেলিয়ার সিডনি বিশ্ববিদ্যালয়ে গবেষণা বৃত্তি: শেষ তারিখ ১৮ ডিসেম্বর',
    headlineEn: 'University of Sydney Research Scholarships in Australia: Deadline 18 December 2026',
    seoTitleBn: 'সিডনি বিশ্ববিদ্যালয়ে গবেষণা বৃত্তি',
    seoTitleEn: 'University of Sydney RTP Scholarships',
    summaryBn: 'University of Sydney-তে ২০২৭ সালের Research Period 3 ও 4-এ গবেষণা ডিগ্রি শুরু করা আন্তর্জাতিক শিক্ষার্থীদের RTP বৃত্তির আবেদন শেষ শুক্রবার, ১৮ ডিসেম্বর ২০২৬। বৃত্তিতে বছরে ৪৪,২৯৩ অস্ট্রেলীয় ডলার ভাতা ও পূর্ণ টিউশন ফি মিলতে পারে।',
    summaryEn: 'International students starting a research degree at the University of Sydney in Research Periods 3 and 4 of 2027 must apply for the RTP scholarships by Friday, 18 December 2026. The awards pay a stipend of A$44,293 a year and can cover full tuition.',
    storyBn: [
      'অস্ট্রেলিয়ার University of Sydney আন্তর্জাতিক স্নাতকোত্তর গবেষণা শিক্ষার্থীদের জন্য Research Training Program (RTP) বৃত্তি ও সমমানের বিশ্ববিদ্যালয় বৃত্তি দিচ্ছে। ২০২৭ সালের Research Period 3 ও 4-এ গবেষণা শুরু করতে চাইলে আবেদনের শেষ তারিখ শুক্রবার, ১৮ ডিসেম্বর ২০২৬। এর আগের পর্বের (Research Period 1 ও 2, ২০২৭) শেষ তারিখ ছিল ১১ সেপ্টেম্বর ২০২৬, যা ইতিমধ্যে পেরিয়ে গেছে।',
      'RTP Stipend Scholarship ও University of Sydney International Stipend Scholarship (USYDIS) — দুটিতেই ২০২৭ সালের হারে বছরে ৪৪,২৯৩ অস্ট্রেলীয় ডলার ভাতা এবং স্থানান্তর ও থিসিস ভাতা দেওয়া হয়। RTP ভাতা পেলে স্বয়ংক্রিয়ভাবে RTP Fee Offset-ও মেলে: সর্বোচ্চ ১৪টি গবেষণা পর্ব পর্যন্ত ১০০ শতাংশ টিউশন ফি ও Overseas Student Health Cover। USYDIS পেলেও সমমানের টিউশন ফি বৃত্তি স্বয়ংক্রিয়ভাবে দেওয়া হয়।',
      'নতুন শিক্ষার্থীদের গবেষণা ডিগ্রিতে ভর্তির আবেদন ও বৃত্তির ফরম — দুটোই শেষ তারিখের মধ্যে জমা দিতে হবে। পিএইচডিতে ভর্তি হতে চাওয়া আবেদনকারীদের অগ্রাধিকার দেওয়া হতে পারে। ফল জানানো শুরু হবে ২৬ ফেব্রুয়ারি ২০২৭ থেকে। অফিসিয়াল পেজে শেষ দিনের নির্দিষ্ট সময় দেওয়া নেই, তাই ১৮ ডিসেম্বরের আগেই দুটি আবেদনই সম্পন্ন করা নিরাপদ।',
    ],
    storyEn: [
      'The University of Sydney offers Research Training Program (RTP) scholarships and equivalent university scholarships to international postgraduate research students. For study commencing in Research Periods 3 and 4 of 2027, the submission deadline is Friday, 18 December 2026. The earlier round, for Research Periods 1 and 2 of 2027, closed on 11 September 2026.',
      'Both the RTP Stipend Scholarship and the University of Sydney International Stipend Scholarship (USYDIS) pay a stipend of A$44,293 a year at the 2027 rate, plus relocation and thesis allowances. RTP stipend holders automatically receive the RTP Fee Offset — 100 per cent of tuition fees for up to 14 research periods, plus Overseas Student Health Cover. USYDIS holders likewise receive an equivalent tuition fee scholarship automatically.',
      'Commencing students must submit both the admission application for a higher degree by research and the scholarship application form by the deadline. Preference may be given to applicants intending to enrol in a PhD. Outcomes are issued from 26 February 2027. The official page states no closing hour for 18 December, so completing both applications before that day is the safe course.',
    ],
    uncertaintyBn: 'অফিসিয়াল পেজে ১৮ ডিসেম্বরের শেষ সময় বা সময় অঞ্চল দেওয়া নেই; আগেভাগে জমা দিন।',
    uncertaintyEn: 'The official page gives no closing time or timezone for 18 December; submit early.',
    sourceNameBn: 'University of Sydney (অফিসিয়াল)', sourceNameEn: 'University of Sydney (official)',
    sourceUrl: 'https://www.sydney.edu.au/scholarships/australian-government-research-training-program/rtp-international.html', verifiedDate: '2026-12-15',
  },
  {
    slug: 'kth-scholarship-sweden-2027',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-15',
    headlineBn: 'সুইডেনের KTH-তে পূর্ণ টিউশন বৃত্তি: আবেদন শেষ ১৫ জানুয়ারি ২০২৭',
    headlineEn: 'KTH Scholarship in Sweden Covers Full Master’s Tuition: Apply by 15 January 2027',
    seoTitleBn: 'সুইডেনের KTH-তে পূর্ণ টিউশন বৃত্তি',
    seoTitleEn: 'KTH Scholarship Sweden: Full Tuition 2027',
    summaryBn: 'সুইডেনের KTH Royal Institute of Technology-র KTH Scholarship-এ এক বা দুই বছরের মাস্টার্সের পূর্ণ টিউশন ফি দেওয়া হয়, তবে জীবনযাপনের খরচ নয়। বৃত্তির ফরম খুলেছে ১ ডিসেম্বর ২০২৬, শেষ ১৫ জানুয়ারি ২০২৭।',
    summaryEn: 'The KTH Scholarship at KTH Royal Institute of Technology in Sweden covers the full tuition fee of a one- or two-year master’s programme, but not living costs. The scholarship form opened on 1 December 2026 and closes on 15 January 2027.',
    storyBn: [
      'সুইডেনের স্টকহোমের KTH Royal Institute of Technology ফি-প্রদানকারী মাস্টার্স শিক্ষার্থীদের জন্য KTH Scholarship দিচ্ছে। বৃত্তিতে প্রথম ও দ্বিতীয় বছরের টিউশন ফি দেওয়া হয়, যদি প্রথম বছরের ফল সন্তোষজনক হয়। তবে জীবনযাপনের খরচ এই বৃত্তিতে নেই — সেটি নিজে বা অন্য উৎস থেকে জোগাড় করতে হবে। বৃত্তির আবেদন শুরু হয়েছে ১ ডিসেম্বর ২০২৬ এবং শেষ হবে শুক্রবার, ১৫ জানুয়ারি ২০২৭; ফল জানানো হবে ১ এপ্রিল ২০২৭।',
      'আবেদনের ক্রম গুরুত্বপূর্ণ: প্রথমে universityadmissions.se-তে KTH-র মাস্টার্স প্রোগ্রামে আবেদন করতে হবে, KTH-কে প্রথম পছন্দ হিসেবে রাখতে হবে এবং আবেদন ফি দিতে হবে। দ্বিতীয়, তৃতীয় বা চতুর্থ পছন্দের প্রোগ্রামের জন্য এই বৃত্তি পাওয়া যাবে না। তারপর KTH-র বৃত্তি পেজের ফরম জমা দিতে হবে; বৃত্তির জন্য আলাদা নথি লাগে না, universityadmissions.se-তে দেওয়া নথিই মূল্যায়নে ব্যবহার করা হয় এবং সেগুলো জমা দেওয়ার শেষ তারিখ ১ ফেব্রুয়ারি।',
      'দুই বছর KTH-তে কাটানো সব মাস্টার্স প্রোগ্রাম, Molecular Techniques in Life Science ও Biostatistics and Data Science যৌথ প্রোগ্রাম এবং এক বছরের Architectural Lighting Design প্রোগ্রামে এই বৃত্তি পাওয়া যায়। যৌথ Erasmus+ ও EIT প্রোগ্রামে এই বৃত্তি নেই। নির্বাচনে একাডেমিক উৎকর্ষের পাশাপাশি টেকসই উন্নয়নে অবদান রাখার পরিকল্পনা গুরুত্ব পায়।',
    ],
    storyEn: [
      'KTH Royal Institute of Technology in Stockholm offers the KTH Scholarship to fee-paying master’s students. It covers the tuition fee for the first and second year, provided first-year results are satisfactory. Living costs are not included and must be covered personally or from another source. The scholarship application opened on 1 December 2026 and closes on Friday, 15 January 2027; results are announced on 1 April 2027.',
      'The order of steps matters: first apply for a KTH master’s programme through universityadmissions.se, rank KTH as your first priority and pay the application fee. No scholarship can be awarded for programmes listed as second, third or fourth priority. Then submit the scholarship form on the KTH scholarship page; no additional documents are required, as the documents sent to universityadmissions.se are used in the evaluation and must be submitted by the document deadline of 1 February.',
      'The scholarship is available for all master’s programmes with two years spent at KTH, the joint programmes in Molecular Techniques in Life Science and Biostatistics and Data Science, and the one-year master’s in Architectural Lighting Design. Joint Erasmus+ and EIT programmes are excluded. Selection focuses on academic excellence and the drive to contribute to sustainable development.',
    ],
    uncertaintyBn: 'অফিসিয়াল পেজে ১৫ জানুয়ারির শেষ সময় দেওয়া নেই এবং নথি জমার তারিখে শুধু ১ ফেব্রুয়ারি লেখা আছে; আগেভাগে আবেদন শেষ করুন।',
    uncertaintyEn: 'The official page gives no closing hour for 15 January and states the document deadline simply as 1 February; finish well in advance.',
    sourceNameBn: 'KTH (অফিসিয়াল)', sourceNameEn: 'KTH (official)',
    sourceUrl: 'https://www.kth.se/en/studies/master/admissions/scholarships/kth-scholarship-1.72827', verifiedDate: '2026-12-15',
  },
  {
    slug: 'ku-leuven-inspiring-outstanding-scholarship-2027',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-15',
    headlineBn: 'বেলজিয়ামের KU Leuven-এ পূর্ণ ফি মওকুফ ও বছরে ১৩,২০০ ইউরো: শেষ ১৫ জানুয়ারি',
    headlineEn: 'KU Leuven Scholarship in Belgium: Full Fee Waiver Plus €13,200 a Year, Deadline 15 January 2027',
    seoTitleBn: 'KU Leuven বৃত্তি: পূর্ণ ফি মওকুফ',
    seoTitleEn: 'KU Leuven Scholarship: Full Fee Waiver',
    summaryBn: 'বেলজিয়ামের KU Leuven-এর Inspiring the Outstanding Scholarship-এ পূর্ণ টিউশন ফি মওকুফ ও বছরে ১৩,২০০ ইউরো ভাতা মিলবে সর্বোচ্চ দুই বছর। সব দেশের শিক্ষার্থী যোগ্য, তবে বৃত্তি মাত্র একটি; আবেদন শেষ ১৫ জানুয়ারি ২০২৭, মধ্য ইউরোপীয় সময় রাত ১১টা ৫৯ মিনিট।',
    summaryEn: 'KU Leuven’s Inspiring the Outstanding Scholarship in Belgium waives full tuition and pays €13,200 a year for up to two years. All nationalities are eligible, but there is only one scholarship; applications close on 15 January 2027 at 23:59 CET.',
    storyBn: [
      'বেলজিয়ামের KU Leuven ২০২৭-২৮ শিক্ষাবর্ষের জন্য Inspiring the Outstanding Scholarship দিচ্ছে। বৃত্তিপ্রাপ্ত শিক্ষার্থী পূর্ণ টিউশন ফি মওকুফ পাবেন — শুধু বছরে প্রায় ১৪০ ইউরো প্রশাসনিক ফি দিতে হবে — এবং বছরে ১৩,২০০ ইউরো ভাতা পাবেন, সর্বোচ্চ দুই শিক্ষাবর্ষ পর্যন্ত। ৬০ ECTS মাস্টার্সে মেয়াদ এক বছর, ১২০ ECTS মাস্টার্সে দুই বছর। তবে এই বৃত্তি মাত্র একটি, তাই প্রতিযোগিতা অত্যন্ত কঠিন।',
      'সব দেশের নাগরিক আবেদন করতে পারবেন, বাংলাদেশিসহ। শর্ত হলো উচ্চ একাডেমিক ফল ও সম্ভাবনা, আগের ডিগ্রি ফ্ল্যান্ডার্সের বাইরের প্রতিষ্ঠান থেকে পাওয়া এবং বর্তমানে ফ্লেমিশ প্রতিষ্ঠানে ভর্তি না থাকা। যাদের মাতৃভাষা ইংরেজি নয়, তাদের ইংরেজি দক্ষতার প্রমাণ লাগবে এবং ভাষা পরীক্ষা ১৫ জানুয়ারির আগেই দিতে হবে, যদিও ফল পরে জমা দেওয়া যাবে।',
      'আবেদন দুই ধাপে, দুটোরই শেষ সময় শুক্রবার, ১৫ জানুয়ারি ২০২৭, মধ্য ইউরোপীয় সময় রাত ১১টা ৫৯ মিনিট (বাংলাদেশ সময় ১৬ জানুয়ারি ভোর ৪টা ৫৯ মিনিট): প্রথমে যোগ্য মাস্টার্স প্রোগ্রামে পূর্ণ আবেদন ফাইল জমা দিতে হবে KU Leuven Scholarships ও Master Mind Candidacy Form সংযুক্ত করে, তারপর অনলাইন টুলে বৃত্তির প্রার্থিতা নিবন্ধন করতে হবে। এই একই আবেদনে Master Mind-সহ অন্যান্য যোগ্য KU Leuven মাস্টার্স বৃত্তির জন্যও স্বয়ংক্রিয়ভাবে বিবেচনা করা হবে। মনোনীত প্রার্থীদের ১০ মার্চ ২০২৭-এর মধ্যে জানানো হবে এবং তাঁদের ১৬ মার্চের মধ্যে এক মিনিটের প্রেরণামূলক ভিডিও জমা দিতে হবে।',
    ],
    storyEn: [
      'KU Leuven in Belgium is offering the Inspiring the Outstanding Scholarship for the 2027-2028 academic year. The recipient receives a full tuition fee waiver — paying only an annual administration fee of about €140 — plus a scholarship of €13,200 per academic year, for a maximum of two academic years: one year for a 60 ECTS master’s and two years for a 120 ECTS master’s. There is, however, only one scholarship, so competition is intense.',
      'All nationalities are eligible, including Bangladeshi students. Applicants must show high academic performance and potential, hold previous degrees from an institution outside Flanders, and not already be enrolled at a Flemish higher education institution. Applicants whose first language is not English must demonstrate English proficiency, and the language test must be taken before 15 January, although results may be submitted afterwards.',
      'Applying is a two-step process with the same deadline, Friday, 15 January 2027 at 23:59 CET (4:59 am on 16 January in Bangladesh): first submit a complete application file for an eligible master’s programme, including the KU Leuven Scholarships and Master Mind Candidacy Form as an annexe, then register the scholarship candidacy through the online tool. The same application automatically considers candidates for the Master Mind and other eligible KU Leuven master’s scholarships. Nominated candidates are informed by 10 March 2027 and must then submit a one-minute motivational video by 16 March.',
    ],
    uncertaintyBn: 'বৃত্তি মাত্র একটি এবং শুধু তালিকাভুক্ত যোগ্য মাস্টার্স প্রোগ্রামেই প্রযোজ্য; আবেদনের আগে অফিসিয়াল পেজে প্রোগ্রামের তালিকা যাচাই করুন।',
    uncertaintyEn: 'There is only one scholarship and it applies only to the listed eligible master’s programmes; check the programme list on the official page before applying.',
    sourceNameBn: 'KU Leuven (অফিসিয়াল)', sourceNameEn: 'KU Leuven (official)',
    sourceUrl: 'https://www.kuleuven.be/scholarships/year/2027-2028/inspiring-the-outstanding-scholarship', verifiedDate: '2026-12-15',
  },
  {
    slug: 'unsw-international-scholarships-term-2-2027',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-15',
    headlineBn: 'অস্ট্রেলিয়ার UNSW-তে আন্তর্জাতিক বৃত্তি: পূর্ণ টিউশন পর্যন্ত, শেষ ২৬ ফেব্রুয়ারি',
    headlineEn: 'UNSW International Scholarships in Australia: Up to Full Tuition, Deadline 26 February 2027',
    seoTitleBn: 'অস্ট্রেলিয়ার UNSW আন্তর্জাতিক বৃত্তি',
    seoTitleEn: 'UNSW International Scholarships 2027',
    summaryBn: 'অস্ট্রেলিয়ার UNSW-তে Term 2, ২০২৭-এ পড়া শুরু করা আন্তর্জাতিক শিক্ষার্থীদের বৃত্তির আবেদন চলছে ১ ডিসেম্বর ২০২৬ থেকে ২৬ ফেব্রুয়ারি ২০২৭ পর্যন্ত। International Scientia বৃত্তিতে পূর্ণ টিউশন ফি অথবা বছরে ২০,০০০ অস্ট্রেলীয় ডলার মিলতে পারে।',
    summaryEn: 'Applications are open from 1 December 2026 to 26 February 2027 for UNSW scholarships for international students commencing in Term 2, 2027. The International Scientia Coursework Scholarship can pay full tuition or A$20,000 a year.',
    storyBn: [
      'অস্ট্রেলিয়ার UNSW (University of New South Wales) Term 2, ২০২৭-এ প্রথম টার্ম শুরু করা আন্তর্জাতিক স্নাতক ও স্নাতকোত্তর কোর্সওয়ার্ক শিক্ষার্থীদের জন্য বৃত্তির আবেদন নিচ্ছে। আবেদন খুলেছে ১ ডিসেম্বর ২০২৬ এবং বন্ধ হবে শুক্রবার, ২৬ ফেব্রুয়ারি ২০২৭, AEST রাত ১১টা ৫৯ মিনিটে। একটি আবেদনেই তালিকাভুক্ত বৃত্তিগুলোর জন্য বিবেচনা করা হবে।',
      'সবচেয়ে বড়টি International Scientia Coursework Scholarship: এক প্রস্তাবে প্রোগ্রামের ন্যূনতম মেয়াদ পর্যন্ত পূর্ণ টিউশন ফি, অন্য প্রস্তাবে বছরে ২০,০০০ অস্ট্রেলীয় ডলার টিউশন ফির দিকে দেওয়া হয়। UNSW Business School International Scholarship-এ প্রোগ্রামের ন্যূনতম মেয়াদ পর্যন্ত ৫,০০০ ডলার দেওয়া হয়। এ ছাড়া আবেদন ছাড়াই স্বয়ংক্রিয়ভাবে বিবেচিত Australia’s Global University Award-এ এক বছরের জন্য ১০,০০০ ডলার মিলতে পারে।',
      'শর্ত হলো আন্তর্জাতিক শিক্ষার্থী হতে হবে এবং ২৬ ফেব্রুয়ারি ২০২৭-এর মধ্যে যোগ্য প্রোগ্রামে ভর্তির প্রস্তাব (Letter of Offer) পেতে হবে; শর্তসাপেক্ষ প্রস্তাবের ক্ষেত্রে শর্তগুলো Genuine Student বা ইংরেজি ভাষার শর্ত হতে পারবে না। মূল্যায়ন হবে একাডেমিক মেধা, নেতৃত্ব, পাঠ্যক্রম-বহির্ভূত কার্যক্রম ও UNSW-তে পড়ার কারণের ভিত্তিতে, এবং প্রতিটি দাবির পক্ষে নথি দিতে হবে। দেরিতে জমা দেওয়া আবেদন বা নথি গ্রহণ করা হবে না।',
    ],
    storyEn: [
      'UNSW (the University of New South Wales) in Australia is accepting scholarship applications from international undergraduate and postgraduate coursework students commencing their first term in Term 2, 2027. Applications opened on 1 December 2026 and close at 11:59 pm AEST on Friday, 26 February 2027. One application covers consideration for the listed scholarships.',
      'The largest is the International Scientia Coursework Scholarship: one offer pays full tuition fees for the minimum duration of the programme, the other pays A$20,000 a year towards tuition for the minimum duration. The UNSW Business School International Scholarship pays A$5,000 towards tuition for the minimum duration of the programme. Separately, the automatically considered Australia’s Global University Award can pay A$10,000 for one year.',
      'Applicants must be international students and must have received an offer of admission into an eligible programme for Term 2, 2027 by 26 February 2027; for conditional offers, the outstanding conditions must not include Genuine Student or English language requirements. Assessment is based on academic merit, leadership, extra-curricular activities and reasons for studying at UNSW, with evidence required for each claim. Late applications and supporting documents will not be accepted.',
    ],
    uncertaintyBn: 'অফিসিয়াল পেজে সময় AEST হিসেবে লেখা আছে; আবেদনের আগে পোর্টালে শেষ সময় আবার যাচাই করুন এবং ভর্তির প্রস্তাব ছাড়া বৃত্তি দেওয়া হবে না।',
    uncertaintyEn: 'The official page states the closing time in AEST; re-check it in the portal before applying, and note that no scholarship is awarded without an offer of admission.',
    sourceNameBn: 'UNSW (অফিসিয়াল)', sourceNameEn: 'UNSW (official)',
    sourceUrl: 'https://scholarships.online.unsw.edu.au/scholarship/sc_al_search_detail.display_scholarship_details?p_scholarship_specific_id=2017', verifiedDate: '2026-12-15',
  },
  {
    slug: 'bitac-recruitment-69-posts-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-12-13',
    headlineBn: 'BITAC-এ ৬৯ পদে নিয়োগ: অনলাইন আবেদন শুরু আজ, শেষ ১৪ জানুয়ারি',
    headlineEn: 'BITAC Recruitment for 69 Posts: Online Applications Open Today, Close 14 January 2027',
    seoTitleBn: 'BITAC-এ ৬৯ পদে নিয়োগ শুরু',
    seoTitleEn: 'BITAC Recruitment: 69 Posts, Apply Online',
    summaryBn: 'শিল্প মন্ত্রণালয়ের অধীন বাংলাদেশ শিল্প কারিগরি সহায়তা কেন্দ্রে (BITAC) ১৩টি ক্যাটাগরিতে ৬৯ পদে নিয়োগের অনলাইন আবেদন শুরু হচ্ছে আজ, ১৫ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে। আবেদন করা যাবে bitac.teletalk.com.bd-এ, শেষ ১৪ জানুয়ারি ২০২৭ বিকেল ৫টা।',
    summaryEn: 'Online applications open today, 15 December 2026 at 10:00 am, for 69 posts in 13 categories at the Bangladesh Industrial Technical Assistance Center (BITAC) under the Ministry of Industries. Apply at bitac.teletalk.com.bd by 5:00 pm on 14 January 2027.',
    storyBn: [
      'বাংলাদেশ শিল্প কারিগরি সহায়তা কেন্দ্র (BITAC) রাজস্ব খাতের ১৩টি ক্যাটাগরিতে মোট ৬৯টি শূন্য পদে নিয়োগ বিজ্ঞপ্তি প্রকাশ করেছে। পদগুলোর মধ্যে আছে সহকারী প্রকৌশলী, সহকারী প্রোগ্রামার, উপ-সহকারী প্রকৌশলী, জুনিয়র টেকনিশিয়ানসহ বিভিন্ন পদ; সবচেয়ে বেশি পদ জুনিয়র টেকনিশিয়ান ক্যাটাগরিতে। অনলাইন আবেদন শুরু আজ, মঙ্গলবার, ১৫ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে এবং শেষ হবে বৃহস্পতিবার, ১৪ জানুয়ারি ২০২৭ বিকেল ৫টায়, শুধু bitac.teletalk.com.bd পোর্টালের মাধ্যমে।',
      'আবেদনকারীর বয়স ১ ডিসেম্বর ২০২৬ তারিখে ১৮ থেকে ৩২ বছরের মধ্যে হতে হবে। পদভেদে শিক্ষাগত যোগ্যতা আলাদা — প্রকৌশল পদে সংশ্লিষ্ট বিষয়ে স্নাতক, কারিগরি পদে ডিপ্লোমা বা সংশ্লিষ্ট প্রশিক্ষণ এবং অন্যান্য পদে এইচএসসি বা এসএসসি পর্যন্ত যোগ্যতা চাওয়া হয়েছে। আবেদন ফি পদভেদে ২২৩, ১৬৮, ১১২ বা ৫৬ টাকা (অনলাইন ফিসহ), যা টেলিটক প্রিপেইড নম্বর থেকে এসএমএসে পরিশোধ করতে হবে।',
      'আবেদনের আগে BITAC-এর অফিসিয়াল ওয়েবসাইট bitac.gov.bd থেকে পূর্ণ বিজ্ঞপ্তি পড়ে নিজের পদের যোগ্যতা, অভিজ্ঞতা ও ফি যাচাই করে নিন। ফি পরিশোধের পর আবেদনের তথ্য বদলানো যাবে না, তাই ফরম জমা দেওয়ার আগে সব তথ্য মিলিয়ে দেখুন। সরকারি নিয়োগে আবেদন সরাসরি অনলাইনে হয় — চাকরি পাইয়ে দেওয়ার নামে কাউকে টাকা দেবেন না।',
    ],
    storyEn: [
      'The Bangladesh Industrial Technical Assistance Center (BITAC) has published a recruitment circular for 69 vacant revenue posts in 13 categories, including assistant engineer, assistant programmer, sub-assistant engineer and junior technician posts, with the largest number in the junior technician category. Online applications open today, Tuesday, 15 December 2026 at 10:00 am and close at 5:00 pm on Thursday, 14 January 2027, only through the bitac.teletalk.com.bd portal.',
      'Applicants must be between 18 and 32 years old on 1 December 2026. Qualifications differ by post — a bachelor’s degree in the relevant subject for engineering posts, a diploma or relevant training for technical posts, and HSC or SSC level qualifications for others. The application fee is Tk 223, 168, 112 or 56 depending on the post, including the online charge, payable by SMS from a Teletalk prepaid number.',
      'Before applying, read the full circular on BITAC’s official website, bitac.gov.bd, and confirm your post’s qualifications, experience requirements and fee. Application information cannot be changed after the fee is paid, so check every entry before submitting. Government recruitment applications are made directly online — do not pay anyone who promises to get you selected.',
    ],
    uncertaintyBn: 'কোনো কোনো তালিকায় মোট পদের সংখ্যা ভিন্ন লেখা আছে; অফিসিয়াল বিজ্ঞপ্তি ও অলজবস পোর্টালে বিজ্ঞপ্তিটি লাইভ দেখা গেছে — আবেদনের আগে bitac.gov.bd থেকে পূর্ণ বিজ্ঞপ্তি যাচাই করুন।',
    uncertaintyEn: 'Some lists give a different total number of posts; the circular is shown live on the official Alljobs portal — verify the full circular at bitac.gov.bd before applying.',
    sourceNameBn: 'অলজবস বাই টেলিটক (অফিসিয়াল)', sourceNameEn: 'Alljobs by Teletalk (official)',
    sourceUrl: 'https://alljobs.teletalk.com.bd/exam-notices/15727', verifiedDate: '2026-12-15',
  },
  {
    slug: 'dc-office-shariatpur-recruitment-26-posts-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-12-07',
    headlineBn: 'শরীয়তপুর জেলা প্রশাসকের কার্যালয়ে ২৬ পদে নিয়োগ: আবেদন শুরু আজ',
    headlineEn: 'DC Office Shariatpur Recruitment for 26 Posts: Applications Open Today',
    seoTitleBn: 'শরীয়তপুর ডিসি অফিসে ২৬ পদে নিয়োগ',
    seoTitleEn: 'DC Office Shariatpur: 26 Posts Open',
    summaryBn: 'শরীয়তপুর জেলা প্রশাসকের কার্যালয় ও অধীন উপজেলা নির্বাহী অফিসারের কার্যালয়গুলোতে ৬টি ক্যাটাগরিতে ২৬ পদে নিয়োগের আবেদন শুরু হচ্ছে আজ, ১৫ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে। শুধু শরীয়তপুর জেলার স্থায়ী বাসিন্দারা আবেদন করতে পারবেন dcshariatpur.teletalk.com.bd-এ, শেষ ৪ জানুয়ারি ২০২৭ বিকেল ৫টা।',
    summaryEn: 'Applications open today, 15 December 2026 at 10:00 am, for 26 posts in six categories at the Deputy Commissioner’s Office, Shariatpur and subordinate Upazila Nirbahi Officer offices. Only permanent residents of Shariatpur district may apply, at dcshariatpur.teletalk.com.bd, by 5:00 pm on 4 January 2027.',
    storyBn: [
      'শরীয়তপুর জেলা প্রশাসকের কার্যালয় ৬টি ক্যাটাগরিতে মোট ২৬টি শূন্য পদে নিয়োগ বিজ্ঞপ্তি প্রকাশ করেছে। পদগুলো হলো কম্পিউটার অপারেটর, অফিস সহকারী কাম কম্পিউটার মুদ্রাক্ষরিক, হিসাব সহকারী, অফিস সহায়ক, নিরাপত্তা প্রহরী ও পরিচ্ছন্নতাকর্মী। অনলাইন আবেদন শুরু আজ, মঙ্গলবার, ১৫ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে এবং শেষ হবে সোমবার, ৪ জানুয়ারি ২০২৭ বিকেল ৫টায়, dcshariatpur.teletalk.com.bd পোর্টালে।',
      'এই নিয়োগ শুধু শরীয়তপুর জেলার স্থায়ী বাসিন্দাদের জন্য। আবেদনকারীর বয়স ৪ জানুয়ারি ২০২৭ তারিখে ১৮ থেকে ৩২ বছরের মধ্যে হতে হবে। পদভেদে শিক্ষাগত যোগ্যতা আলাদা — কম্পিউটার অপারেটর পদে বিজ্ঞান বিভাগে স্নাতক (সম্মান) বা সমমানের ডিগ্রিসহ কম্পিউটার দক্ষতা চাওয়া হয়েছে। আবেদন ফি গ্রেডভেদে ১১২ বা ৫৬ টাকা, টেলিটক প্রিপেইড নম্বর থেকে এসএমএসে পরিশোধযোগ্য।',
      'আবেদনের আগে শরীয়তপুর জেলা প্রশাসনের অফিসিয়াল ওয়েবসাইট shariatpur.gov.bd থেকে পূর্ণ বিজ্ঞপ্তি পড়ে নিজের পদের যোগ্যতা ও শর্ত যাচাই করে নিন। অন্য জেলার বাসিন্দা হলে এই নিয়োগে আবেদন করা যাবে না। সরকারি নিয়োগে আবেদন সরাসরি অনলাইনে হয় — চাকরি পাইয়ে দেওয়ার নামে কাউকে টাকা দেবেন না।',
    ],
    storyEn: [
      'The Deputy Commissioner’s Office, Shariatpur has published a recruitment circular for 26 vacant posts in six categories: computer operator, office assistant-cum-computer typist, accounts assistant, office support staff, security guard and cleaner. Online applications open today, Tuesday, 15 December 2026 at 10:00 am and close at 5:00 pm on Monday, 4 January 2027, through the dcshariatpur.teletalk.com.bd portal.',
      'This recruitment is only for permanent residents of Shariatpur district. Applicants must be between 18 and 32 years old on 4 January 2027. Qualifications differ by post — the computer operator post, for example, requires a bachelor’s (honours) degree in science or equivalent together with computer skills. The application fee is Tk 112 or 56 depending on grade, payable by SMS from a Teletalk prepaid number.',
      'Before applying, read the full circular on the Shariatpur district administration’s official website, shariatpur.gov.bd, and confirm your post’s qualifications and conditions. Residents of other districts cannot apply for this recruitment. Government recruitment applications are made directly online — do not pay anyone who promises to get you selected.',
    ],
    uncertaintyBn: 'পদভেদে যোগ্যতা ও ফির চূড়ান্ত তথ্য অফিসিয়াল বিজ্ঞপ্তিতেই দেখুন; আবেদনের আগে shariatpur.gov.bd থেকে বিজ্ঞপ্তি যাচাই করুন।',
    uncertaintyEn: 'Final post-wise qualifications and fees are in the official circular; verify it at shariatpur.gov.bd before applying.',
    sourceNameBn: 'শরীয়তপুর জেলা প্রশাসন (অফিসিয়াল পোর্টাল)', sourceNameEn: 'Shariatpur District Administration (official portal)',
    sourceUrl: 'https://www.shariatpur.gov.bd/', verifiedDate: '2026-12-15',
  },
  {
    slug: 'bangladesh-admission-deadlines-15-december-2026',
    categoryBn: 'ভর্তি', categoryEn: 'Admissions', date: '2026-12-15',
    headlineBn: 'আজই শেষ জাহাঙ্গীরনগর ও কৃষি গুচ্ছের আবেদন, দুপুরে শুরু GST গুচ্ছের',
    headlineEn: 'Jahangirnagar and Agriculture Cluster Applications Close Today; GST Cluster Opens at Noon',
    seoTitleBn: 'আজ শেষ জাহাঙ্গীরনগর ও কৃষি গুচ্ছের আবেদন',
    seoTitleEn: 'Jahangirnagar & Agri Cluster Close Today',
    summaryBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ও কৃষি গুচ্ছের ২০২৬-২৭ শিক্ষাবর্ষের ভর্তি আবেদনের শেষ দিন আজ, ১৫ ডিসেম্বর ২০২৬। একই দিন দুপুর ১২টায় শুরু হচ্ছে GST গুচ্ছের আবেদন, চলবে ১৫ জানুয়ারি ২০২৭ পর্যন্ত।',
    summaryEn: 'Applications for 2026-27 admission at Jahangirnagar University and the agriculture cluster close today, 15 December 2026. The GST cluster application window opens the same day at 12:00 noon and runs until 15 January 2027.',
    storyBn: [
      'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়ের ২০২৬-২৭ শিক্ষাবর্ষে প্রথম বর্ষ স্নাতক (সম্মান) ভর্তির অনলাইন আবেদন শেষ হচ্ছে আজ, মঙ্গলবার, ১৫ ডিসেম্বর ২০২৬ রাত ১১টা ৫৯ মিনিটে। আবেদন শুরু হয়েছিল ২২ নভেম্বর। ভর্তি পরীক্ষা অনুষ্ঠিত হবে ২০২৭ সালের ১০ থেকে ২১ জানুয়ারির মধ্যে এবং প্রবেশপত্র ডাউনলোড শুরু হবে ২৫ ডিসেম্বর থেকে। আবেদন ও ফি জমা দিতে হবে বিশ্ববিদ্যালয়ের অফিসিয়াল ভর্তি পোর্টাল admission.juniv.edu-তে; শেষ ঘণ্টায় ওয়েবসাইট ধীর হতে পারে, তাই এখনই সম্পন্ন করুন।',
      'নয়টি সরকারি কৃষি ও সংশ্লিষ্ট বিশ্ববিদ্যালয়ের কৃষি গুচ্ছের আবেদনও শেষ হচ্ছে আজ, ১৫ ডিসেম্বর ২০২৬। আবেদন চলছিল ২৫ নভেম্বর থেকে acas.edu.bd পোর্টালে, ফি ১,৬০০ টাকা (লেনদেন চার্জ ছাড়া)। সম্মিলিত ভর্তি পরীক্ষা হবে শনিবার, ২ জানুয়ারি ২০২৭ সকাল ১১টা থেকে দুপুর ১২টা পর্যন্ত। আজকের মধ্যে আবেদন ও ফি — দুটোই সম্পন্ন করতে হবে।',
      'একই দিনে নতুন সুযোগও খুলছে: সাধারণ, বিজ্ঞান ও প্রযুক্তি (GST) গুচ্ছভুক্ত ২৩টি বিশ্ববিদ্যালয়ের আবেদন শুরু হচ্ছে আজ দুপুর ১২টায় gstadmission.ac.bd-তে এবং চলবে ১৫ জানুয়ারি ২০২৭ রাত ১১টা ৫৯ মিনিট পর্যন্ত। GST গুচ্ছের পরীক্ষা হবে মার্চ ২০২৭-এ। যারা জাহাঙ্গীরনগর বা কৃষি গুচ্ছে আবেদন করছেন, তাঁদের আজকের শেষ সময়ের আগেই ফি পরিশোধ নিশ্চিত করা সবচেয়ে জরুরি।',
    ],
    storyEn: [
      'Online applications for first-year undergraduate (honours) admission at Jahangirnagar University for the 2026-27 session close today, Tuesday, 15 December 2026 at 11:59 pm. Applications opened on 22 November. Admission tests will be held between 10 and 21 January 2027, and admit cards can be downloaded from 25 December. Applications and fees go through the university’s official admission portal, admission.juniv.edu; the site can slow near the deadline, so complete everything now.',
      'Applications for the agriculture cluster of nine public agricultural and related universities also close today, 15 December 2026. They have been open since 25 November on the acas.edu.bd portal, with a fee of Tk 1,600 before transaction charges. The combined admission test will be held on Saturday, 2 January 2027, from 11:00 am to 12:00 noon. Both the form and the fee must be completed today.',
      'A new window opens the same day: applications for the 23 universities in the General, Science and Technology (GST) cluster open today at 12:00 noon at gstadmission.ac.bd and run until 11:59 pm on 15 January 2027, with tests in March 2027. For Jahangirnagar and agriculture cluster applicants, confirming fee payment before today’s deadline is the most urgent step.',
    ],
    uncertaintyBn: 'কৃষি গুচ্ছের পোর্টালে শেষ দিনের নির্দিষ্ট শেষ সময় এই যাচাইয়ে দেখা যায়নি; আজকের মধ্যেই আবেদন ও ফি সম্পন্ন করুন এবং প্রতিটি পোর্টালের নোটিশ দেখে নিন।',
    uncertaintyEn: 'No exact closing hour for the agriculture cluster portal could be seen in this check; complete the form and fee today and read each portal’s notices.',
    sourceNameBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি পোর্টাল (অফিসিয়াল)', sourceNameEn: 'Jahangirnagar University Admission Portal (official)',
    sourceUrl: 'https://admission.juniv.edu/', verifiedDate: '2026-12-15',
  },
  {
    slug: 'queens-university-belfast-qs-ranking-174-2026',
    categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-14',
    headlineBn: 'QS র‍্যাংকিংয়ে ২৫ ধাপ এগিয়ে ১৭৪তম কুইন্স ইউনিভার্সিটি বেলফাস্ট',
    headlineEn: 'Queen\'s University Belfast Climbs 25 Places to 174th in QS Rankings',
    seoTitleBn: 'QS র‍্যাংকিংয়ে ১৭৪তম কুইন্স বেলফাস্ট',
    seoTitleEn: 'Queen’s Belfast Rises to 174 in QS Ranking',
    summaryBn: 'যুক্তরাজ্যের কুইন্স ইউনিভার্সিটি বেলফাস্টের ২০২৫-২৬ বার্ষিক প্রতিবেদন প্রকাশিত হয়েছে ১৪ ডিসেম্বর ২০২৬। বিশ্ববিদ্যালয়টি জানিয়েছে, QS বিশ্ব র‍্যাংকিংয়ে তারা ২৫ ধাপ এগিয়ে ১৭৪তম হয়েছে এবং গবেষণা অনুদান রেকর্ড ১২ কোটি ৭১ লাখ পাউন্ডে পৌঁছেছে।',
    summaryEn: 'Queen\'s University Belfast published its 2025-26 Annual Report on 14 December 2026, reporting a rise of 25 places to 174th in the QS World University Rankings and record research awards of £127.1 million.',
    storyBn: ['কুইন্স ইউনিভার্সিটি বেলফাস্ট ১৪ ডিসেম্বর ২০২৬ তাদের ২০২৫-২৬ বার্ষিক প্রতিবেদন প্রকাশ করেছে। প্রতিবেদন অনুযায়ী QS বিশ্ব বিশ্ববিদ্যালয় র‍্যাংকিংয়ে বিশ্ববিদ্যালয়টি ২৫ ধাপ এগিয়ে বিশ্বে ১৭৪তম অবস্থানে উঠেছে, যা তাদের ইতিহাসের সেরা ফল এবং বিশ্বের শীর্ষ ১২ শতাংশের মধ্যে জায়গা করে দিয়েছে। একই বছরে গবেষণা অনুদান বেড়ে রেকর্ড ১২ কোটি ৭১ লাখ পাউন্ড হয়েছে।', 'প্রতিবেদনে আরও বলা হয়েছে, স্নাতকদের ৯১ শতাংশ চাকরি বা উচ্চশিক্ষায় গেছেন এবং স্নাতক বেকারত্বের হার রাসেল গ্রুপের বিশ্ববিদ্যালয়গুলোর মধ্যে সর্বনিম্ন। বিশ্ববিদ্যালয়টি শিক্ষার্থীদের ভোটে যুক্তরাজ্যের সেরা বিশ্ববিদ্যালয়ের স্বীকৃতি পেয়েছে বলেও জানানো হয়েছে। বিদেশে পড়তে আগ্রহীদের জন্য র‍্যাংকিং একটি সূচক মাত্র — কোর্স, ফি, বৃত্তি ও ভিসার শর্ত অফিসিয়াল ওয়েবসাইটে যাচাই করে সিদ্ধান্ত নিন।'],
    storyEn: ['Queen\'s University Belfast released its 2025-26 Annual Report on 14 December 2026. The report says the university climbed 25 places to 174th in the QS World University Rankings, its strongest result yet and a place in the top 12 percent worldwide. Research awards also reached a record £127.1 million in the same year.', 'The report adds that 91 percent of graduates progressed to employment or further study, with graduate unemployment the lowest in the Russell Group, and that students voted it University of the Year in the UK. A ranking is only one signal for applicants — check courses, fees, scholarships and visa conditions on the official website before deciding.'],
    uncertaintyBn: 'অফিসিয়াল পেজে QS র‍্যাংকিংয়ের সংস্করণের বছর ও “University of the Year” পুরস্কারদাতা সংস্থার নাম উল্লেখ নেই।',
    uncertaintyEn: 'The official page does not state the QS edition year or name the body behind the University of the Year award.',
    sourceNameBn: 'কুইন্স ইউনিভার্সিটি বেলফাস্ট (অফিসিয়াল)', sourceNameEn: 'Queen\'s University Belfast (official)',
    sourceUrl: 'https://www.qub.ac.uk/News/Allnews/2026/queens-launches-annual-report.html', verifiedDate: '2026-12-16',
  },
  {
    slug: 'macquarie-medibank-scholarship-deadline-18-december-2026',
    categoryBn: 'বৃত্তি', categoryEn: 'Scholarships', date: '2026-12-16',
    headlineBn: 'ম্যাককোয়ারি বিশ্ববিদ্যালয়ে এক বছরের পূর্ণ টিউশন ফি বৃত্তি, শেষ ১৮ ডিসেম্বর',
    headlineEn: 'Macquarie University Full-Tuition Scholarship for One Year Closes 18 December',
    seoTitleBn: 'ম্যাককোয়ারিতে পূর্ণ টিউশন ফি বৃত্তি',
    seoTitleEn: 'Macquarie Full-Tuition Scholarship',
    summaryBn: 'অস্ট্রেলিয়ার ম্যাককোয়ারি বিশ্ববিদ্যালয়ের মেডিব্যাংক একাডেমিক এক্সিলেন্স বৃত্তিতে এক বছরের পূর্ণ টিউশন ফি মওকুফ পাওয়া যাবে। ২০২৭ সালের প্রথম সেশনে ভর্তি হতে চাওয়া আন্তর্জাতিক শিক্ষার্থীদের আবেদনের শেষ দিন ১৮ ডিসেম্বর ২০২৬ রাত ১১টা ৫৯ মিনিট।',
    summaryEn: 'Macquarie University\'s Medibank Academic Excellence Scholarship waives 100 percent of tuition fees for up to one year. International students starting in Session 1, 2027 must apply by 11:59 pm on 18 December 2026.',
    storyBn: ['অস্ট্রেলিয়ার ম্যাককোয়ারি বিশ্ববিদ্যালয় আন্তর্জাতিক শিক্ষার্থীদের জন্য মেডিব্যাংক একাডেমিক এক্সিলেন্স বৃত্তির আবেদন নিচ্ছে, যার শেষ দিন শুক্রবার, ১৮ ডিসেম্বর ২০২৬ রাত ১১টা ৫৯ মিনিট। বৃত্তিতে সর্বোচ্চ এক বছরের জন্য মোট টিউশন ফির ১০০ শতাংশ মওকুফ পাওয়া যাবে — এটি পুরো ডিগ্রির বৃত্তি নয়। ২০২৭ সালের প্রথম সেশনে পূর্ণকালীন স্নাতক বা স্নাতকোত্তর কোর্সওয়ার্ক শুরু করতে হবে এবং কমপক্ষে দুই বছরের যোগ্য ডিগ্রির পূর্ণ ভর্তি-প্রস্তাব (ফুল অফার) থাকতে হবে।', 'যোগ্যতায় স্নাতকোত্তর পর্যায়ে WAM-সমতুল্য ৮৫ এবং স্নাতক পর্যায়ে ATAR-সমতুল্য ৯৫ নম্বর চাওয়া হয়েছে। একই বছরে ম্যাককোয়ারির অন্য বৃত্তির সঙ্গে এটি নেওয়া যাবে না এবং কিছু ক্লিনিক্যাল ও মনোবিজ্ঞান কোর্স বাদ দেওয়া হয়েছে। আবেদনের আগে বিশ্ববিদ্যালয়ের অফিসিয়াল পেজে নিজের কোর্স যোগ্য কিনা যাচাই করুন।'],
    storyEn: ['Macquarie University in Australia is accepting applications for the Medibank Academic Excellence Scholarship until 11:59 pm on Friday, 18 December 2026. The award covers 100 percent of total tuition fees for up to one year only — it is not a full-degree scholarship. Applicants must start full-time undergraduate or postgraduate coursework in Session 1, 2027, be full-fee-paying, and already hold a full offer for an eligible degree of at least two years.', 'Minimum marks are a WAM equivalent of 85 for postgraduate coursework or an ATAR equivalent of 95 for undergraduate study. The scholarship cannot be held with another Macquarie scholarship in the same year, and several clinical and psychology courses are excluded. Confirm your course is eligible on the official page before applying.'],
    uncertaintyBn: 'অফিসিয়াল পেজে শেষ সময়ের টাইম জোন ও বৃত্তির সংখ্যা উল্লেখ নেই।',
    uncertaintyEn: 'The official page does not state the deadline time zone or the number of awards.',
    sourceNameBn: 'ম্যাককোয়ারি বিশ্ববিদ্যালয় (অফিসিয়াল)', sourceNameEn: 'Macquarie University (official)',
    sourceUrl: 'https://www.mq.edu.au/study/admissions-and-entry/scholarships/international/medibank-academic-excellence-scholarship/', verifiedDate: '2026-12-16',
  },
  {
    slug: 'astar-graduate-scholarship-singapore-2027',
    categoryBn: 'বৃত্তি', categoryEn: 'Scholarships', date: '2026-12-16',
    headlineBn: 'সিঙ্গাপুরে A*STAR স্নাতক বৃত্তি: পিএইচডি গবেষণায় আবেদন শেষ ১ ফেব্রুয়ারি',
    headlineEn: 'A*STAR Graduate Scholarship in Singapore: PhD Applications Close 1 February',
    seoTitleBn: 'সিঙ্গাপুরে A*STAR স্নাতক বৃত্তি',
    seoTitleEn: 'A*STAR Graduate Scholarship Singapore',
    summaryBn: 'সিঙ্গাপুরের A*STAR গ্র্যাজুয়েট বৃত্তিতে সিঙ্গাপুরের বিশ্ববিদ্যালয়ে সর্বোচ্চ চার বছর পিএইচডি বা EngD পড়ার সুযোগ রয়েছে। বছরে দুইবার আবেদন নেওয়া হয় — পরের শেষ তারিখ ১ ফেব্রুয়ারি ২০২৭।',
    summaryEn: 'The A*STAR Graduate Scholarship funds up to four years of PhD or EngD study at a Singapore university. Applications run twice a year, with the next deadline on 1 February 2027.',
    storyBn: ['সিঙ্গাপুরের বিজ্ঞান, প্রযুক্তি ও গবেষণা সংস্থা A*STAR-এর গ্র্যাজুয়েট বৃত্তিতে সিঙ্গাপুরের কোনো বিশ্ববিদ্যালয়ে সর্বোচ্চ চার বছর পিএইচডি বা EngD গবেষণা করা যায়। বৃত্তির চারটি ধারা রয়েছে — STEM, সেমিকন্ডাক্টর, কোয়ান্টাম ও কম্পিউটিং। অফিসিয়াল পেজ অনুযায়ী বছরে দুটি আবেদন-চক্র থাকে, যার শেষ তারিখ ১ ফেব্রুয়ারি ও ১০ আগস্ট; আসন্ন চক্রের শেষ দিন ১ ফেব্রুয়ারি ২০২৭।', 'A*STAR জানিয়েছে সবাই আবেদন করতে পারবেন। তবে সিঙ্গাপুরের নাগরিক বা স্থায়ী বাসিন্দা নন এমন বৃত্তিপ্রাপ্তদের সিঙ্গাপুরভিত্তিক প্রতিষ্ঠানে তিন বছরের চাকরির অঙ্গীকার (সার্ভিস কমিটমেন্ট) থাকবে। ভাতা ও টিউশন কভারেজের বিস্তারিত অফিসিয়াল বৃত্তি পেজ থেকে যাচাই করে আবেদন করুন।'],
    storyEn: ['The A*STAR Graduate Scholarship, run by Singapore’s Agency for Science, Technology and Research, funds up to four years of PhD or EngD study at a Singapore university across four tracks: STEM, Semicon, Quantum and Computing. The official page lists two application cycles a year, closing 1 February and 10 August; the next deadline is 1 February 2027.', 'A*STAR says all are welcome to apply. Scholars who are neither Singapore citizens nor permanent residents take on a three-year service commitment with Singapore-based companies. Check stipend and tuition details on the official scholarship pages before applying.'],
    uncertaintyBn: 'ভাতার পরিমাণ ও টিউশন কভারেজের বিস্তারিত এই যাচাইয়ে অফিসিয়াল পেজে দেখা যায়নি — আবেদনের আগে অফিসিয়াল বিস্তারিত পেজ দেখুন।',
    uncertaintyEn: 'Stipend amounts and tuition-coverage detail were not visible on the official page in this check; read the official detail pages before applying.',
    sourceNameBn: 'A*STAR, সিঙ্গাপুর (অফিসিয়াল)', sourceNameEn: 'A*STAR, Singapore (official)',
    sourceUrl: 'https://www.a-star.edu.sg/scholarships/scholarships', verifiedDate: '2026-12-16',
  },
  {
    slug: 'chinese-government-scholarship-2027-bangladesh',
    categoryBn: 'বৃত্তি', categoryEn: 'Scholarships', date: '2026-11-16',
    headlineBn: 'চীনা সরকারি বৃত্তি ২০২৭-২৮: বাংলাদেশিদের আবেদন শেষ ১০ জানুয়ারি',
    headlineEn: 'Chinese Government Scholarship 2027-28: Bangladeshi Applicants Apply by 10 January',
    seoTitleBn: 'চীনা সরকারি বৃত্তি ২০২৭-২৮',
    seoTitleEn: 'Chinese Government Scholarship 2027-28',
    summaryBn: 'ঢাকায় চীনা দূতাবাস ২০২৭-২৮ শিক্ষাবর্ষের চীনা সরকারি বৃত্তি (টাইপ A) ঘোষণা করেছে। স্নাতক, স্নাতকোত্তর ও পিএইচডিসহ বিভিন্ন পর্যায়ে বাংলাদেশি শিক্ষার্থীরা আবেদন করতে পারবেন ১০ জানুয়ারি ২০২৭ পর্যন্ত।',
    summaryEn: 'The Chinese Embassy in Dhaka has announced the Chinese Government Scholarship (Type A) for 2027-28. Bangladeshi students can apply for bachelor’s, master’s, doctoral and scholar programmes until 10 January 2027.',
    storyBn: ['ঢাকাস্থ চীনা দূতাবাস ১৬ নভেম্বর ২০২৬ এক বিজ্ঞপ্তিতে ২০২৭-২৮ শিক্ষাবর্ষের চীনা সরকারি বৃত্তির (টাইপ A) আবেদন আহ্বান করেছে। স্নাতক, স্নাতকোত্তর, ডক্টরাল, জেনারেল স্কলার ও সিনিয়র স্কলার — এসব পর্যায়ে মেধাবী বাংলাদেশি আবেদনকারীরা আবেদন করতে পারবেন। আবেদনের শেষ তারিখ ১০ জানুয়ারি ২০২৭। দূতাবাসের বিজ্ঞপ্তি অনুযায়ী বৃত্তিতে টিউশন ফি, আবাসন ও চিকিৎসা বীমাসহ সুবিধা রয়েছে।', 'আবেদন করতে হবে চীনা সরকারি বৃত্তির অফিসিয়াল পোর্টাল campuschina.org-এ টাইপ A বেছে নিয়ে। মাসিক জীবনযাত্রা ভাতা ও বিমান ভাড়ার বিস্তারিত অফিসিয়াল পোর্টাল ও দূতাবাসের বিজ্ঞপ্তি থেকে যাচাই করে নিন। শেষ দিনের আগেই সব নথি প্রস্তুত রাখুন, কারণ বিশ্ববিদ্যালয়ভেদে অতিরিক্ত শর্ত থাকতে পারে।'],
    storyEn: ['The Chinese Embassy in Dhaka announced applications for the Chinese Government Scholarship (Type A) for the 2027-28 academic year in a notice dated 16 November 2026. Outstanding Bangladeshi applicants may apply at bachelor’s, master’s, doctoral, general scholar and senior scholar levels. The deadline is 10 January 2027, and the embassy notice says the scholarship covers tuition, accommodation, medical insurance and more.', 'Apply through the official portal, campuschina.org, selecting Type A. Verify living-allowance and airfare details on the official portal and embassy notice, and prepare documents early, as individual universities may set additional requirements.'],
    uncertaintyBn: 'মাসিক ভাতার পরিমাণ ও বিমান ভাড়ার বিস্তারিত দূতাবাসের বিজ্ঞপ্তির মূল লেখায় নেই — অফিসিয়াল পোর্টালে যাচাই করুন।',
    uncertaintyEn: 'Monthly allowance amounts and airfare details are not in the embassy notice text; verify them on the official portal.',
    sourceNameBn: 'চীনা দূতাবাস, ঢাকা (অফিসিয়াল)', sourceNameEn: 'Embassy of China in Bangladesh (official)',
    sourceUrl: 'https://bd.china-embassy.gov.cn/eng/sgxx/202611/t20261116_12059839.htm', verifiedDate: '2026-12-16',
  },
  {
    slug: 'global-ugrad-exchange-2027-bangladesh',
    categoryBn: 'বৃত্তি', categoryEn: 'Scholarships', date: '2026-12-16',
    headlineBn: 'যুক্তরাষ্ট্রে এক সেমিস্টারের Global UGRAD এক্সচেঞ্জ: আবেদন শেষ ১১ জানুয়ারি',
    headlineEn: 'Global UGRAD Exchange to the USA for One Semester: Apply by 11 January',
    seoTitleBn: 'যুক্তরাষ্ট্রে Global UGRAD এক্সচেঞ্জ',
    seoTitleEn: 'Global UGRAD Exchange USA: Apply by 11 Jan',
    summaryBn: 'বাংলাদেশি স্নাতক শিক্ষার্থীদের জন্য যুক্তরাষ্ট্রে এক সেমিস্টারের Global UGRAD এক্সচেঞ্জ প্রোগ্রাম ২০২৭-২৮-এর আবেদন চলছে। মার্কিন দূতাবাস ঢাকার তথ্য অনুযায়ী আবেদনের শেষ তারিখ ১১ জানুয়ারি ২০২৭।',
    summaryEn: 'Applications are open for the Global UGRAD exchange programme 2027-28, one semester of non-degree study in the USA for Bangladeshi undergraduates. The U.S. Embassy in Dhaka lists the deadline as 11 January 2027.',
    storyBn: ['Global UGRAD হলো যুক্তরাষ্ট্রের পররাষ্ট্র দপ্তরের অর্থায়নে পরিচালিত মেধাভিত্তিক এক্সচেঞ্জ প্রোগ্রাম, যেখানে বাংলাদেশি স্নাতক শিক্ষার্থীরা যুক্তরাষ্ট্রের কলেজ বা বিশ্ববিদ্যালয়ে এক সেমিস্টার (ডিগ্রি ছাড়া) পড়তে পারেন — ২০২৭ সালের ফল বা ২০২৮ সালের স্প্রিং সেমিস্টারে। ঢাকায় মার্কিন দূতাবাসের পেজ অনুযায়ী আবেদনের শেষ তারিখ ১১ জানুয়ারি ২০২৭।', 'যোগ্যতা: বাংলাদেশের নাগরিক ও বাংলাদেশে বসবাসকারী, ১ আগস্ট ২০২৭-এর মধ্যে বয়স ১৮+, দেশে পূর্ণকালীন স্নাতক শিক্ষার্থী এবং নির্ধারিত বিষয়গুলোর (যেমন কম্পিউটার বিজ্ঞান, প্রকৌশল, ব্যবসা, কৃষি, ডেটা সায়েন্স) কোনো একটিতে পড়ছেন, মে ২০২৮-এর পর অন্তত এক সেমিস্টার বাকি থাকতে হবে। প্রোগ্রাম শেষে দেশে ফিরে আসার অঙ্গীকার ও দুই বছরের হোম রেসিডেন্সি শর্ত প্রযোজ্য। আবেদন ও সুবিধার বিস্তারিত অফিসিয়াল পেজে যাচাই করুন।'],
    storyEn: ['Global UGRAD is a merit-based exchange programme sponsored by the U.S. Department of State, giving Bangladeshi undergraduates one semester of non-degree study at a U.S. college or university in Fall 2027 or Spring 2028. The U.S. Embassy in Dhaka lists the application deadline as 11 January 2027.', 'Eligible applicants are Bangladeshi citizens residing in Bangladesh, aged 18 or over by 1 August 2027, studying full-time at undergraduate level in an eligible field such as computer science, engineering, business, agriculture or data science, with at least one semester remaining after May 2028. A commitment to return home and a two-year home-residency requirement apply. Verify benefits and apply through the official pages.'],
    uncertaintyBn: 'ঢাকার দূতাবাসের পেজে সুবিধার তালিকা বিস্তারিত দেওয়া নেই — আবেদনের আগে অফিসিয়াল প্রোগ্রাম পেজে যাচাই করুন।',
    uncertaintyEn: 'The Dhaka embassy page does not itemise benefits; verify them on the official programme pages before applying.',
    sourceNameBn: 'মার্কিন দূতাবাস, ঢাকা (অফিসিয়াল)', sourceNameEn: 'U.S. Embassy in Bangladesh (official)',
    sourceUrl: 'https://bd.usembassy.gov/apply-for-global-undergraduate-exchange-program-global-ugrad-2027-2028/', verifiedDate: '2026-12-16',
  },
  {
    slug: 'biwta-recruitment-138-posts-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-12-14',
    headlineBn: 'BIWTA-তে ১৩৮ পদে নিয়োগ: আবেদন শুরু ২২ ডিসেম্বর, শেষ ২০ জানুয়ারি',
    headlineEn: 'BIWTA Recruitment for 138 Posts: Applications Open 22 December, Close 20 January',
    seoTitleBn: 'BIWTA-তে ১৩৮ পদে নিয়োগ',
    seoTitleEn: 'BIWTA Recruitment: 138 Posts',
    summaryBn: 'বাংলাদেশ অভ্যন্তরীণ নৌপরিবহন কর্তৃপক্ষে (BIWTA) ১৭টি ক্যাটাগরিতে ১৩৮ পদে নিয়োগ বিজ্ঞপ্তি প্রকাশিত হয়েছে। অনলাইন আবেদন ২২ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ২০ জানুয়ারি ২০২৭ বিকেল ৫টা পর্যন্ত biwta.teletalk.com.bd-এ।',
    summaryEn: 'The Bangladesh Inland Water Transport Authority (BIWTA) has published a circular for 138 posts in 17 categories. Apply online at biwta.teletalk.com.bd from 10:00 am on 22 December 2026 to 5:00 pm on 20 January 2027.',
    storyBn: ['বাংলাদেশ অভ্যন্তরীণ নৌপরিবহন কর্তৃপক্ষ (BIWTA) ১৪ ডিসেম্বর ২০২৬ তারিখের বিজ্ঞপ্তিতে ১৭টি ক্যাটাগরিতে মোট ১৩৮টি পদে নিয়োগের ঘোষণা দিয়েছে। পদগুলোর মধ্যে রয়েছে সহকারী পরিচালক, মেডিকেল অফিসার, সিনিয়র ইন্সট্রাক্টর, ইঞ্জিন/ড্রেজার ইন্সট্রাক্টর, ড্রাইভার, ডেমোনস্ট্রেটরসহ বিভিন্ন পদ। অনলাইন আবেদন শুরু ২২ ডিসেম্বর ২০২৬ সকাল ১০টায় এবং শেষ ২০ জানুয়ারি ২০২৭ বিকেল ৫টায়, শুধু biwta.teletalk.com.bd পোর্টালে।', 'আবেদনকারীর বয়স ১ ডিসেম্বর ২০২৬ তারিখে ১৮ থেকে ৩২ বছরের মধ্যে হতে হবে। পদভেদে শিক্ষাগত যোগ্যতা ও অভিজ্ঞতা আলাদা, তাই আবেদনের আগে অফিসিয়াল পোর্টাল থেকে পূর্ণ বিজ্ঞপ্তি পড়ে নিজের পদের শর্ত ও ফি যাচাই করুন। সরকারি নিয়োগে আবেদন সরাসরি অনলাইনে হয় — চাকরি পাইয়ে দেওয়ার নামে কাউকে টাকা দেবেন না।'],
    storyEn: ['The Bangladesh Inland Water Transport Authority (BIWTA) announced recruitment for 138 posts in 17 categories in a circular dated 14 December 2026, including assistant director, medical officer, senior instructor, engine/dredger instructor, driver and demonstrator posts. Online applications open at 10:00 am on 22 December 2026 and close at 5:00 pm on 20 January 2027, only through biwta.teletalk.com.bd.', 'Applicants must be 18 to 32 years old on 1 December 2026. Qualifications and experience differ by post, so read the full circular on the official portal and confirm your post’s conditions and fee before applying. Government recruitment is applied for directly online — do not pay anyone who promises selection.'],
    uncertaintyBn: 'পদভেদে যোগ্যতা ও ফির চূড়ান্ত তথ্য অফিসিয়াল বিজ্ঞপ্তিতেই দেখুন।',
    uncertaintyEn: 'Final post-wise qualifications and fees are in the official circular.',
    sourceNameBn: 'BIWTA টেলিটক পোর্টাল (অফিসিয়াল)', sourceNameEn: 'BIWTA Teletalk portal (official)',
    sourceUrl: 'https://biwta.teletalk.com.bd', verifiedDate: '2026-12-16',
  },
  {
    slug: 'sadharan-bima-recruitment-199-posts-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-12-09',
    headlineBn: 'সাধারণ বীমা করপোরেশনে ১৯৯ পদে নিয়োগ: শেষ ৫ জানুয়ারি',
    headlineEn: 'Sadharan Bima Corporation Recruitment for 199 Posts: Deadline 5 January',
    seoTitleBn: 'সাধারণ বীমায় ১৯৯ পদে নিয়োগ: শেষ ৫ জানুয়ারি',
    seoTitleEn: 'Sadharan Bima 199 Posts: Deadline 5 January',
    summaryBn: 'সাধারণ বীমা করপোরেশনে অফিস সহায়ক কাম কম্পিউটার মুদ্রাক্ষরিক ১২২, ড্রাইভার ১২ ও এমএলএসএস ৬৫ — মোট ১৯৯ পদে আবেদন চলছে। শেষ তারিখ ৫ জানুয়ারি ২০২৭ বিকেল ৫টা, আবেদন sbc.teletalk.com.bd-এ।',
    summaryEn: 'Applications are open for 199 posts at Sadharan Bima Corporation — 122 office assistant-cum-computer typists, 12 drivers and 65 MLSS. Apply at sbc.teletalk.com.bd by 5:00 pm on 5 January 2027.',
    storyBn: ['সাধারণ বীমা করপোরেশন তিনটি ক্যাটাগরিতে মোট ১৯৯টি পদে নিয়োগ বিজ্ঞপ্তি দিয়েছে — অফিস সহায়ক কাম কম্পিউটার মুদ্রাক্ষরিক ১২২টি (গ্রেড-১৬), ড্রাইভার ১২টি (গ্রেড-১৬) এবং এমএলএসএস ৬৫টি (গ্রেড-২০)। অনলাইন আবেদন শুরু হয়েছে ১৫ ডিসেম্বর ২০২৬ সকাল ১০টায় এবং শেষ হবে ৫ জানুয়ারি ২০২৭ বিকেল ৫টায়, sbc.teletalk.com.bd পোর্টালে।', 'মুদ্রাক্ষরিক পদে এইচএসসি ও টাইপিং দক্ষতা, ড্রাইভার পদে অষ্টম শ্রেণি পাসসহ ড্রাইভিং লাইসেন্স ও অভিজ্ঞতা এবং এমএলএসএস পদে অষ্টম শ্রেণি পাস চাওয়া হয়েছে। আবেদন ফি ১১২ টাকা, অনগ্রসর শ্রেণির জন্য ৫৬ টাকা। আবেদনের আগে করপোরেশনের অফিসিয়াল ওয়েবসাইট sbc.gov.bd থেকে পূর্ণ বিজ্ঞপ্তি যাচাই করুন।'],
    storyEn: ['Sadharan Bima Corporation has advertised 199 posts in three categories: 122 office assistant-cum-computer typists (Grade 16), 12 drivers (Grade 16) and 65 MLSS (Grade 20). Online applications opened at 10:00 am on 15 December 2026 and close at 5:00 pm on 5 January 2027 through sbc.teletalk.com.bd.', 'Typist posts require HSC with typing skills, driver posts require Class 8 with a driving licence and experience, and MLSS posts require Class 8. The fee is Tk 112, or Tk 56 for underprivileged candidates. Verify the full circular at sbc.gov.bd before applying.'],
    uncertaintyBn: 'পদভেদে শর্তের চূড়ান্ত তথ্য অফিসিয়াল বিজ্ঞপ্তিতে দেখুন।',
    uncertaintyEn: 'Final post-wise conditions are in the official circular.',
    sourceNameBn: 'সাধারণ বীমা করপোরেশন টেলিটক পোর্টাল (অফিসিয়াল)', sourceNameEn: 'Sadharan Bima Corporation Teletalk portal (official)',
    sourceUrl: 'https://sbc.teletalk.com.bd', verifiedDate: '2026-12-16',
  },
  {
    slug: '50th-bcs-final-result-2026',
    categoryBn: 'চাকরি', categoryEn: 'Jobs', date: '2026-12-15',
    headlineBn: '৫০তম বিসিএসের চূড়ান্ত ফল: ক্যাডার পদে সুপারিশ পেলেন ১,৪৩৪ জন',
    headlineEn: '50th BCS Final Result: 1,434 Candidates Recommended for Cadre Posts',
    seoTitleBn: '৫০তম বিসিএসের চূড়ান্ত ফল প্রকাশ',
    seoTitleEn: '50th BCS Final Result: 1,434 Recommended',
    summaryBn: 'বাংলাদেশ সরকারি কর্ম কমিশন (বিপিএসসি) ১৫ ডিসেম্বর ২০২৬ ৫০তম বিসিএসের চূড়ান্ত ফল প্রকাশ করেছে। ক্যাডার পদে সাময়িকভাবে সুপারিশ পেয়েছেন ১,৪৩৪ জন; উপযুক্ত প্রার্থী না পাওয়ায় ৪৪৫টি ক্যাডার পদ শূন্য রয়ে গেছে।',
    summaryEn: 'The Bangladesh Public Service Commission published the 50th BCS final result on 15 December 2026, provisionally recommending 1,434 candidates for cadre posts, while 445 cadre posts remained vacant for lack of suitable candidates.',
    storyBn: ['বাংলাদেশ সরকারি কর্ম কমিশন (বিপিএসসি) ১৫ ডিসেম্বর ২০২৬ ৫০তম বিসিএসের চূড়ান্ত ফল প্রকাশ করেছে। মোট ১,৮৭৯টি ক্যাডার পদের বিপরীতে সাময়িকভাবে সুপারিশ পেয়েছেন ১,৪৩৪ জন প্রার্থী। উপযুক্ত প্রার্থী পাওয়া না যাওয়ায় ৪৪৫টি ক্যাডার পদ শূন্য রয়ে গেছে বলে সংবাদমাধ্যমে জানানো হয়েছে।', 'এই বিসিএসে মৌখিক পরীক্ষার জন্য যোগ্য হয়েছিলেন ৬,১৬৫ জন; লিখিত পরীক্ষা হয়েছিল ২০২৬ সালের ৯ এপ্রিল থেকে ৭ মে পর্যন্ত। নন-ক্যাডার পদের ফল পরের সপ্তাহে প্রকাশের কথা জানানো হয়েছে। ফল ও পরবর্তী নির্দেশনা বিপিএসসির অফিসিয়াল ওয়েবসাইট bpsc.gov.bd থেকে যাচাই করুন।'],
    storyEn: ['The Bangladesh Public Service Commission (BPSC) published the final result of the 50th BCS on 15 December 2026. A total of 1,434 candidates were provisionally recommended against 1,879 cadre posts, while 445 cadre posts remained vacant because suitable candidates were not found, according to news reports.', 'Some 6,165 candidates had qualified for the viva, and the written examination was held from 9 April to 7 May 2026. Non-cadre results are expected the following week. Check the result and next steps on the BPSC official website, bpsc.gov.bd.'],
    uncertaintyBn: 'ফলের সংখ্যা সংবাদমাধ্যমের প্রতিবেদন থেকে নেওয়া; চূড়ান্ত তথ্য বিপিএসসির অফিসিয়াল বিজ্ঞপ্তিতে যাচাই করুন।',
    uncertaintyEn: 'Figures are from news reports; verify final details in the BPSC official notice.',
    sourceNameBn: 'বিপিএসসি (অফিসিয়াল ওয়েবসাইট)', sourceNameEn: 'BPSC (official website)',
    sourceUrl: 'https://www.bpsc.gov.bd/', verifiedDate: '2026-12-16',
  },
  {
    slug: 'medical-du-admission-tests-17-19-december-2026',
    categoryBn: 'ভর্তি', categoryEn: 'Admissions', date: '2026-12-16',
    headlineBn: '১৭ ডিসেম্বর শেষ মেডিকেল প্রবেশপত্র, ১৮ ডিসেম্বর পরীক্ষা; ১৯ ডিসেম্বর ঢাবি কলা ইউনিট',
    headlineEn: 'Medical Admit Cards End 17 December, Test 18 December; DU Arts Unit Test 19 December',
    seoTitleBn: 'মেডিকেল পরীক্ষা ১৮, ঢাবি কলা ইউনিট ১৯ ডিসেম্বর',
    seoTitleEn: 'Medical Test 18 Dec, DU Arts Unit 19 Dec',
    summaryBn: 'মেডিকেল ভর্তি পরীক্ষার প্রবেশপত্র ডাউনলোডের শেষ দিন ১৭ ডিসেম্বর ২০২৬, পরীক্ষা ১৮ ডিসেম্বর সকাল ১০টায়। ঢাকা বিশ্ববিদ্যালয়ের কলা, আইন ও সামাজিক বিজ্ঞান ইউনিটের পরীক্ষা ১৯ ডিসেম্বর সকাল ১১টায়।',
    summaryEn: 'Medical admission admit-card downloads end on 17 December 2026, with the test at 10:00 am on 18 December. Dhaka University’s Arts, Law and Social Science unit test follows at 11:00 am on 19 December.',
    storyBn: ['২০২৬-২৭ শিক্ষাবর্ষের এমবিবিএস/বিডিএস ভর্তি পরীক্ষার প্রবেশপত্র ডাউনলোডের শেষ দিন আগামীকাল, ১৭ ডিসেম্বর ২০২৬। যারা এখনো ডাউনলোড করেননি, তাঁদের আজই dgme.teletalk.com.bd থেকে প্রবেশপত্র নামিয়ে পরীক্ষার কেন্দ্র ও সময় মিলিয়ে নেওয়া উচিত। ভর্তি পরীক্ষা অনুষ্ঠিত হবে ১৮ ডিসেম্বর ২০২৬ সকাল ১০টা থেকে ১১টা ১৫ মিনিট পর্যন্ত।', 'একই সপ্তাহে ঢাকা বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষাও চলছে: IBA-এর যোগাযোগ মূল্যায়ন (কমিউনিকেশন অ্যাসেসমেন্ট) ১৭ ডিসেম্বর সকালে, কলা, আইন ও সামাজিক বিজ্ঞান ইউনিটের পরীক্ষা ১৯ ডিসেম্বর সকাল ১১টা থেকে দুপুর সাড়ে ১২টা পর্যন্ত, চারুকলা ইউনিট ২২ ডিসেম্বর এবং ব্যবসায় শিক্ষা ইউনিট ২৬ ডিসেম্বর। আসন বিন্যাস ও সর্বশেষ নির্দেশনা বিশ্ববিদ্যালয়ের অফিসিয়াল ভর্তি পোর্টালে যাচাই করুন।'],
    storyEn: ['Tomorrow, 17 December 2026, is the last day to download admit cards for the 2026-27 MBBS/BDS admission test. Candidates who have not downloaded theirs should do so today from dgme.teletalk.com.bd and check their centre and reporting time. The test will be held on 18 December 2026 from 10:00 to 11:15 am.', 'Dhaka University admission tests continue the same week: the IBA Communication Assessment on the morning of 17 December, the Arts, Law and Social Science unit test on 19 December from 11:00 am to 12:30 pm, Fine Arts on 22 December and Business Studies on 26 December. Verify seat plans and the latest instructions on the university’s official admission portal.'],
    uncertaintyBn: 'পরীক্ষার দিনের নির্দেশনা অফিসিয়াল পোর্টালের সর্বশেষ নোটিশ অনুযায়ী হবে; যাত্রার আগে আবার যাচাই করুন।',
    uncertaintyEn: 'Exam-day instructions follow the latest official portal notices; re-check before travelling.',
    sourceNameBn: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি পোর্টাল (অফিসিয়াল)', sourceNameEn: 'Dhaka University Admission Portal (official)',
    sourceUrl: 'https://duadmission.bd/', verifiedDate: '2026-12-16',
  },
];

/** Every public route this tab adds (bn/en share the same path —
 *  the /:lang segment carries the language). */
export const NEWS_ROUTES: string[] = [
  NEWS_HUB_PATH,
  ...NEWS_ITEMS.map((n) => newsPath(n.slug)),
];

export function newsBySlug(slug: string): NewsItem | undefined {
  return NEWS_ITEMS.find((n) => n.slug === slug);
}

export function newsCategories(lang: 'bn' | 'en'): string[] {
  const seen = new Set<string>();
  for (const n of NEWS_ITEMS) seen.add(lang === 'bn' ? n.categoryBn : n.categoryEn);
  return [...seen];
}

/** News items sorted newest first (by event date). */
export function newsSorted(): NewsItem[] {
  return [...NEWS_ITEMS].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
