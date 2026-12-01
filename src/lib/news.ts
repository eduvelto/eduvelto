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

export interface NewsItem {
  slug: string;
  categoryBn: string;
  categoryEn: string;
  /** ISO date of the event / source report — not the draft date. */
  date: string;
  headlineBn: string;
  headlineEn: string;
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
    headlineBn: 'সরকারি স্কুলে ভর্তি ২০২৭: আবেদন শুরু ৩ ডিসেম্বর',
    headlineEn: 'Government School Admission 2027: Applications Open on 3 December',
    summaryBn:
      '২০২৭ শিক্ষাবর্ষে সরকারি স্কুলে ভর্তির অনলাইন আবেদন ৩ ডিসেম্বর ২০২৬ শুরু হয়ে ১১ ডিসেম্বর শেষ হবে। প্রথম শ্রেণির ডিজিটাল লটারি হবে ১৫ ডিসেম্বর এবং ঢাকায় দ্বিতীয় থেকে নবম শ্রেণির লিখিত পরীক্ষা ১৭ থেকে ১৯ ডিসেম্বর।',
    summaryEn:
      'Online applications for admission to government schools for the 2027 academic year open on 3 December 2026 and close on 11 December. The Class 1 digital lottery will be held on 15 December, and written tests for Classes 2 to 9 in Dhaka will take place from 17 to 19 December.',
    storyBn: [
      '২০২৭ শিক্ষাবর্ষে সরকারি স্কুলে ভর্তির অনলাইন আবেদন বৃহস্পতিবার, ৩ ডিসেম্বর ২০২৬ শুরু হয়ে ১১ ডিসেম্বর শেষ হবে। আবেদন করতে হবে কেন্দ্রীয় জিএসএ পোর্টাল gsa.teletalk.com.bd-এর মাধ্যমে, যেখানে প্রথম থেকে নবম শ্রেণি পর্যন্ত সরকারি স্কুলের ভর্তি হয়।',
      'প্রথম শ্রেণির ডিজিটাল লটারি হবে ১৫ ডিসেম্বর ২০২৬ সকাল ১১টায় — সরকারি ও বেসরকারি উভয় ধরনের স্কুলের জন্য। লটারি কেন্দ্রীয়ভাবে পরিচালনা করে মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (ডিএসএইচই)। ঢাকায় সরকারি স্কুলের দ্বিতীয় থেকে নবম শ্রেণির লিখিত পরীক্ষা হবে ১৭ থেকে ১৯ ডিসেম্বর — গ্রুপ এ-র পরীক্ষা ১৭ ডিসেম্বর, গ্রুপ বি ১৮ ডিসেম্বর এবং গ্রুপ সি ১৯ ডিসেম্বর। ঢাকার বাইরের স্কুলগুলোতে পরীক্ষা হবে ২১ থেকে ২৩ ডিসেম্বর। দ্বিতীয় থেকে পঞ্চম শ্রেণির পরীক্ষা ৫০ নম্বরের — বাংলা ১৫, ইংরেজি ১৫ ও গণিত ২০ — সময় এক ঘণ্টা। ষষ্ঠ থেকে নবম শ্রেণির পরীক্ষা ১০০ নম্বরের — বাংলা ৩০, ইংরেজি ৩০ ও গণিত ৪০ — সময় দুই ঘণ্টা। আবেদন ফি প্রথম শ্রেণির জন্য সর্বোচ্চ ১১০ টাকা এবং দ্বিতীয় থেকে নবম শ্রেণির জন্য সর্বোচ্চ ২৫০ টাকা।',
      'সরকারি স্কুলের দ্বিতীয় থেকে নবম শ্রেণির ফল ২৬ ডিসেম্বর প্রকাশিত হওয়ার কথা; অপেক্ষমাণ তালিকার ভর্তি ২৯ থেকে ৩১ ডিসেম্বর। নতুন শিক্ষাবর্ষ শুরু হবে ১ জানুয়ারি ২০২৭। ফল দেখা যাবে জিএসএ পোর্টালে আবেদনকারীর ইউজার আইডি ও পাসওয়ার্ড দিয়ে, অথবা এসএমএসে — টেলিটক নম্বর থেকে ১৬২২২-এ "GSA Result [User ID]" লিখে পাঠাতে হবে। মেধা ও অপেক্ষমাণ তালিকা ডিএসএইচই ও স্কুলের ওয়েবসাইট এবং স্কুলের নোটিশ বোর্ডেও প্রকাশ করা হয়।',
    ],
    storyEn: [
      'Online applications for admission to government schools for the 2027 academic year open on Thursday, 3 December 2026, and close on 11 December. Applications are submitted through the central GSA portal at gsa.teletalk.com.bd, which covers government schools for Classes 1 to 9.',
      'The Class 1 digital lottery will be held on 15 December 2026 at 11:00 am, covering both government and non-government schools. The lottery is conducted centrally by the Directorate of Secondary and Higher Education (DSHE). Written tests for government school Classes 2 to 9 in Dhaka will be held from 17 to 19 December. In Dhaka city, Group A tests are on 17 December, Group B on 18 December and Group C on 19 December; schools outside Dhaka will hold their tests from 21 to 23 December. For Classes 2 to 5 the test is worth 50 marks — Bangla 15, English 15 and Mathematics 20 — in one hour. For Classes 6 to 9 it is worth 100 marks — Bangla 30, English 30 and Mathematics 40 — in two hours. The application fee is capped at Tk 110 for Class 1 and Tk 250 for Classes 2 to 9.',
      'Results for government school Classes 2 to 9 are expected on 26 December, with waiting-list admissions from 29 to 31 December. The new academic year begins on 1 January 2027. Results can be checked on the GSA portal with the applicant\u2019s user ID and password, or by SMS: send "GSA Result [User ID]" to 16222 from a Teletalk number. Merit and waiting lists are also published on the DSHE and school websites and on school notice boards.',
    ],
    uncertaintyBn:
      'ফলের তারিখ (২৬ ডিসেম্বর) ও অপেক্ষমাণ তালিকার ভর্তির তারিখ (২৯–৩১ ডিসেম্বর) খসড়া সময়সূচি থেকে নেওয়া — এগুলো সম্ভাব্য তারিখ, চূড়ান্ত ডিএসএইচই বিজ্ঞপ্তিতে এখনো নিশ্চিত হয়নি। নিশ্চিত তারিখের জন্য জিএসএ পোর্টাল দেখুন।',
    uncertaintyEn:
      'The result date (26 December) and waiting-list admission dates (29–31 December) come from the draft schedule — they are expected dates, not yet confirmed in the final DSHE notice. Check the GSA portal for the confirmed dates.',
    sourceNameBn: 'জিএসএ পোর্টাল (ডিএসএইচই)',
    sourceNameEn: 'GSA Portal (DSHE)',
    sourceUrl: 'https://gsa.teletalk.com.bd',
    verifiedDate: '2026-12-02',
  },
  {
    slug: 'stipend-programme-nearly-one-crore-students',
    categoryBn: 'বৃত্তি',
    categoryEn: 'Scholarships',
    date: '2026-11-30',
    headlineBn: 'উপবৃত্তি কর্মসূচিতে আসছে প্রায় এক কোটি শিক্ষার্থী',
    headlineEn: 'Stipend Programme to Cover Nearly One Crore Students',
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
