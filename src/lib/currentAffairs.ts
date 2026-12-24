// Eduvelto — Daily Current Affairs (22 Dec 2026, Lane D).
//
// Static data only — zero Firestore reads, no new collection, so no
// firestore.rules change. This file is deliberately SLIM (headline +
// summary + source only) so the homepage can mount
// CurrentAffairsSection without importing the full news bank
// (src/lib/news.ts, 100+ stories) — same reason homeSlim.ts exists.
//
// TRUTH RULE: every bullet below is copied verbatim from an existing
// verified item in src/lib/news.ts (matched by slug). Nothing here is
// written fresh. src/lib/__tests__/currentAffairs.test.ts asserts the
// copy still matches news.ts field-for-field, so the two cannot drift
// silently.
//
// DAILY UPDATE SYSTEM: once a day, after the day's verified stories
// land in src/lib/news.ts, replace CURRENT_AFFAIRS_DATE with that
// Dhaka date and CURRENT_AFFAIRS_ITEMS with 5–10 of that day's items
// (verifiedDate === CURRENT_AFFAIRS_DATE), copied verbatim. If a day
// is missed, the component does NOT pretend: it labels the list with
// its real date and says today's update has not been added yet
// (currentAffairsFreshness below).

export interface CurrentAffairsItem {
  /** Slug of the full story in src/lib/news.ts (/news/:slug). */
  slug: string;
  categoryBn: string;
  categoryEn: string;
  /** ISO date of the event / source report (from the news item). */
  date: string;
  headlineBn: string;
  headlineEn: string;
  summaryBn: string;
  summaryEn: string;
  sourceNameBn: string;
  sourceNameEn: string;
  sourceUrl: string;
  /** ISO date Eduvelto verified this item against its source. */
  verifiedDate: string;
}

/** Dhaka date (YYYY-MM-DD) this list was prepared for. */
export const CURRENT_AFFAIRS_DATE = '2026-12-23';

export const CURRENT_AFFAIRS_ITEMS: CurrentAffairsItem[] = [
  {
    "slug": "dls-recruitment-221-posts-deadline-23-december-2026",
    "categoryBn": "চাকরি",
    "categoryEn": "Jobs",
    "date": "2026-12-23",
    "headlineBn": "প্রাণিসম্পদ অধিদপ্তরে ২২১ পদে আবেদন আজ বিকেল ৪টায় শেষ, অষ্টম–এসএসসি পাসেই সুযোগ",
    "headlineEn": "Department of Livestock Services: Applications for 221 Outsourced Posts Close Today at 4pm",
    "summaryBn": "প্রাণিসম্পদ অধিদপ্তরে আউটসোর্সিং প্রক্রিয়ায় ২২১ পদে আবেদনের শেষ সময় আজ, ২৩ ডিসেম্বর ২০২৬ বিকেল ৪টা। পদ অনুযায়ী অষ্টম শ্রেণি বা এসএসসি পাস ও সংশ্লিষ্ট কাজে কমপক্ষে ২ বছরের অভিজ্ঞতা লাগবে। আবেদন শুধু রেজিস্ট্রি ডাক বা কুরিয়ারে পাঠাতে হবে, সরাসরি গ্রহণ করা হবে না। এটি স্থায়ী সরকারি চাকরি নয়, আউটসোর্সিং/চুক্তিভিত্তিক সেবা গ্রহণ।",
    "summaryEn": "Applications for 221 outsourced posts at the Department of Livestock Services close today, 23 December 2026, at 4pm. Candidates need class eight or SSC depending on the post, plus at least two years of relevant experience. Applications must be sent by registered post or courier only; none will be accepted in person. This is outsourced service engagement, not a permanent government job.",
    "sourceNameBn": "প্রথম আলো",
    "sourceNameEn": "Prothom Alo",
    "sourceUrl": "https://www.prothomalo.com/chakri/employment/sl5zq977qe",
    "verifiedDate": "2026-12-23"
  },
  {
    "slug": "chittagong-university-ward-quota-permanently-cancelled-2026",
    "categoryBn": "ভর্তি",
    "categoryEn": "Admissions",
    "date": "2026-12-23",
    "headlineBn": "চট্টগ্রাম বিশ্ববিদ্যালয়ে ভর্তিতে পোষ্য (ওয়ার্ড) কোটা স্থায়ীভাবে বাতিল, ২০২৬–২৭ শিক্ষাবর্ষ থেকে থাকছে না",
    "headlineEn": "Chittagong University Permanently Cancels Ward Quota in Admission, Effective from 2026-27 Session",
    "summaryBn": "চট্টগ্রাম বিশ্ববিদ্যালয়ের সিন্ডিকেটের জরুরি সভায় প্রথম বর্ষ স্নাতক (সম্মান) ভর্তিতে পোষ্য (ওয়ার্ড) কোটার আসন ও সংশ্লিষ্ট নিয়ম স্থায়ীভাবে বাতিল করা হয়েছে। ফলে ২০২৬–২৭ শিক্ষাবর্ষের ভর্তি পরীক্ষায় এই কোটা থাকছে না।",
    "summaryEn": "An emergency syndicate meeting of Chittagong University has permanently cancelled the seats and rules for the ward (dependent) quota in first-year undergraduate admission, so the quota will not apply in the 2026-27 session.",
    "sourceNameBn": "দ্য ডেইলি ক্যাম্পাস (২৩ ডিসেম্বর ২০২৬)",
    "sourceNameEn": "The Daily Campus (23 December 2026)",
    "sourceUrl": "https://thedailycampus.com/universities/288699/amp",
    "verifiedDate": "2026-12-23"
  },
  {
    "slug": "nu-degree-pass-first-release-slip-2025-26",
    "categoryBn": "ভর্তি",
    "categoryEn": "Admissions",
    "date": "2026-12-23",
    "headlineBn": "জাতীয় বিশ্ববিদ্যালয় ডিগ্রি (পাস) ১ম রিলিজ স্লিপের আবেদন আজ বিকেল ৪টা থেকে, শেষ ১২ জানুয়ারি",
    "headlineEn": "National University Degree (Pass) First Release Slip Applications Open Today at 4pm, Close 12 January",
    "summaryBn": "২০২৫–২৬ শিক্ষাবর্ষে ডিগ্রি (পাস) ভর্তিতে মেধাতালিকায় স্থান না পাওয়া বা স্থান পেয়েও ভর্তি না হওয়া শিক্ষার্থীদের জন্য ১ম রিলিজ স্লিপের আবেদন আজ বুধবার বিকেল ৪টা থেকে ১২ জানুয়ারি ২০২৭ রাত ১২টা পর্যন্ত। কোনো ফি লাগবে না, কলেজে ফরমও জমা দিতে হবে না।",
    "summaryEn": "First release slip applications for Degree (Pass) admission in the 2025-26 session run from 4pm today, Wednesday, to midnight on 12 January 2027, for students who were not placed on a merit list or did not enrol. There is no fee and no form to submit to a college.",
    "sourceNameBn": "জাতীয় বিশ্ববিদ্যালয় (ভর্তি ওয়েবসাইট)",
    "sourceNameEn": "National University (admission website)",
    "sourceUrl": "https://www.nu.ac.bd/admissions",
    "verifiedDate": "2026-12-23"
  },
  {
    "slug": "mpo-teachers-ninth-pay-scale-finance-approval-2026",
    "categoryBn": "শিক্ষা",
    "categoryEn": "Education",
    "date": "2026-12-22",
    "headlineBn": "এমপিওভুক্ত শিক্ষক-কর্মচারীদের নবম পে-স্কেলের বেতনে অর্থ বিভাগের সম্মতি, এখন শিক্ষা মন্ত্রণালয়ের আদেশের অপেক্ষা",
    "headlineEn": "Finance Division Agrees Ninth Pay Scale Salaries for MPO Teachers and Staff; Education Ministry Order Now Awaited",
    "summaryBn": "বেসরকারি স্কুল-কলেজের এমপিওভুক্ত শিক্ষক-কর্মচারীদের নবম জাতীয় পে-স্কেল অনুযায়ী বেতন-ভাতা দিতে সম্মতি দিয়েছে অর্থ বিভাগ। ২১ ডিসেম্বর সন্ধ্যায় সম্মতির চিঠি মাধ্যমিক ও উচ্চশিক্ষা বিভাগে পাঠানো হয়েছে; এখন শিক্ষা মন্ত্রণালয়ের সরকারি আদেশ (জিও) জারির অপেক্ষা।",
    "summaryEn": "The Finance Division has agreed that MPO-listed teachers and staff of private schools and colleges will be paid salaries and allowances under the ninth national pay scale. Its consent letter was sent to the Secondary and Higher Education Division on the evening of 21 December; a government order (GO) from the Education Ministry is now awaited.",
    "sourceNameBn": "ইত্তেফাক",
    "sourceNameEn": "Ittefaq",
    "sourceUrl": "https://www.ittefaq.com.bd/827747/%E0%A6%8F%E0%A6%AE%E0%A6%AA%E0%A6%BF%E0%A6%93%E0%A6%AD%E0%A7%81%E0%A6%95%E0%A7%8D%E0%A6%A4-%E0%A6%B6%E0%A6%BF%E0%A6%95%E0%A7%8D%E0%A6%B7%E0%A6%95%E0%A6%A6%E0%A7%87%E0%A6%B0-%E0%A6%A8%E0%A6%AC%E0%A6%AE-%E0%A6%AA%E0%A7%87-%E0%A6%B8%E0%A7%8D%E0%A6%95%E0%A7%87%E0%A6%B2%E0%A7%87%E0%A6%B0-%E0%A6%AC%E0%A7%87%E0%A6%A4%E0%A6%A8-%E0%A6%85%E0%A6%A8%E0%A7%81%E0%A6%AE%E0%A7%8B%E0%A6%A6%E0%A6%A8",
    "verifiedDate": "2026-12-23"
  },
  {
    "slug": "waseda-ips-mext-scholarship-deadline-24-december-2026",
    "categoryBn": "বিশ্বের বিশ্ববিদ্যালয়",
    "categoryEn": "World Universities",
    "date": "2026-12-23",
    "headlineBn": "Waseda IPS MEXT বৃত্তির আবেদন শেষ আগামীকাল ২৪ ডিসেম্বর দুপুর ১টা ৫৯ মিনিটে (বাংলাদেশ সময়)",
    "headlineEn": "Waseda IPS MEXT Scholarship Applications Close Tomorrow, 24 December, 1:59pm Bangladesh Time",
    "summaryBn": "জাপানের Waseda University-র Graduate School of Information, Production and Systems-এ সেপ্টেম্বর ২০২৭ থেকে মাস্টার্সের MEXT বৃত্তির (৬টি আসন) অনলাইন আবেদন শেষ আগামীকাল বৃহস্পতিবার বাংলাদেশ সময় দুপুর ১টা ৫৯ মিনিটে। ডাকে পাঠানো নথি ডেডলাইনের মধ্যে অফিসে পৌঁছাতে হবে বলে বাংলাদেশ থেকে নতুন করে শুরু করা এখন বাস্তবসম্মত নয়।",
    "summaryEn": "Online applications for MEXT master scholarships (six places) at Waseda University Graduate School of Information, Production and Systems, starting September 2027, close tomorrow, Thursday, at 1:59pm Bangladesh time. Posted documents must reach the office by the deadline, so starting from Bangladesh now is not realistic.",
    "sourceNameBn": "Waseda University IPS (অফিসিয়াল)",
    "sourceNameEn": "Waseda University IPS (official)",
    "sourceUrl": "https://www.waseda.jp/fsci/gips/news-en/2026/12/01/36434",
    "verifiedDate": "2026-12-23"
  },
  {
    "slug": "mist-admission-applications-2026-27",
    "categoryBn": "ভর্তি",
    "categoryEn": "Admissions",
    "date": "2026-12-21",
    "headlineBn": "MIST-তে স্নাতক ভর্তির আবেদন শুরু, শেষ ১৪ জানুয়ারি; এবার নতুন ডুয়াল-ডিগ্রি ইউনিট",
    "headlineEn": "MIST Undergraduate Admission Applications Open, Close 14 January; New Dual-Degree Unit This Year",
    "summaryBn": "মিরপুরের Military Institute of Science and Technology (MIST)-তে ২০২৬–২৭ শিক্ষাবর্ষে স্নাতক ভর্তির অনলাইন আবেদন ২১ ডিসেম্বর শুরু হয়েছে, শেষ ১৪ জানুয়ারি ২০২৭ রাত ১১টা ৫৯ মিনিটে। এবার Deakin University-র সঙ্গে যৌথ ডুয়াল-ডিগ্রির নতুন ইউনিট D যুক্ত হয়েছে; পরীক্ষা ৫ ও ৬ ফেব্রুয়ারি ঢাকায়।",
    "summaryEn": "Online applications for undergraduate admission at the Military Institute of Science and Technology (MIST) in Mirpur for 2026-27 opened on 21 December and close at 11:59pm on 14 January 2027. A new Unit D offers dual degrees with Deakin University; tests are on 5 and 6 February in Dhaka.",
    "sourceNameBn": "MIST ভর্তি পোর্টাল (অফিসিয়াল)",
    "sourceNameEn": "MIST Admission Portal (official)",
    "sourceUrl": "https://admission.mist.ac.bd/",
    "verifiedDate": "2026-12-23"
  },
  {
    "slug": "islamic-foundation-project-recruitment-53-posts-2026",
    "categoryBn": "চাকরি",
    "categoryEn": "Jobs",
    "date": "2026-12-21",
    "headlineBn": "ইসলামিক ফাউন্ডেশনের প্রকল্পে ৫৩ পদে নিয়োগ, অনলাইন আবেদন শেষ ২৭ জানুয়ারি",
    "headlineEn": "Islamic Foundation Project Recruiting for 53 Posts; Online Applications Close 27 January",
    "summaryBn": "ইসলামিক ফাউন্ডেশনের মসজিদভিত্তিক শিশু ও গণশিক্ষা কর্মসূচির (৮ম পর্যায়) অস্থায়ী প্রকল্প পদে ৭টি ক্যাটাগরিতে ৫৩ জন নিয়োগের বিজ্ঞপ্তি প্রকাশিত হয়েছে। অনলাইন আবেদন mbcmlp.teletalk.com.bd-এ, শেষ ২৭ জানুয়ারি ২০২৭। জেলাপর্যায়ে সম্মানীভিত্তিক কেন্দ্র শিক্ষক ও কেয়ারটেকার পদে আবেদন শেষ ৩০ ডিসেম্বর।",
    "summaryEn": "The Islamic Foundation has published a circular for 53 temporary project posts in seven categories under the Mosque-based Children and Mass Education Programme (8th phase). Apply online at mbcmlp.teletalk.com.bd by 27 January 2027. District-level honorarium-based centre teacher and caretaker applications close on 30 December.",
    "sourceNameBn": "ইসলামিক ফাউন্ডেশন (Teletalk পোর্টাল)",
    "sourceNameEn": "Islamic Foundation (Teletalk portal)",
    "sourceUrl": "https://mbcmlp.teletalk.com.bd",
    "verifiedDate": "2026-12-23"
  },
  {
    "slug": "ntu-nanyang-presidents-graduate-scholarship-2027",
    "categoryBn": "বিশ্বের বিশ্ববিদ্যালয়",
    "categoryEn": "World Universities",
    "date": "2026-12-23",
    "headlineBn": "সিঙ্গাপুরের NTU PhD বৃত্তির আবেদন শেষ ৩১ ডিসেম্বর, সব দেশের শিক্ষার্থী আবেদন করতে পারবেন",
    "headlineEn": "NTU Singapore PhD Scholarship Applications Close 31 December; All Nationalities Eligible",
    "summaryBn": "সিঙ্গাপুরের Nanyang Technological University-র Nanyang President’s Graduate Scholarship-এর আবেদন শেষ ৩১ ডিসেম্বর ২০২৬। সব বিষয়ে পূর্ণকালীন PhD-র এই বৃত্তিতে আন্তর্জাতিক শিক্ষার্থীর মাসিক ভাতা ৪,৩০০ সিঙ্গাপুর ডলার, টিউশন ফিসহ; সব দেশের নাগরিক আবেদন করতে পারবেন।",
    "summaryEn": "Applications for the Nanyang President’s Graduate Scholarship at Nanyang Technological University in Singapore close on 31 December 2026. The full-time PhD scholarship in all subjects pays international students a monthly stipend of S$4,300 plus tuition fees, and all nationalities are eligible.",
    "sourceNameBn": "Nanyang Technological University (অফিসিয়াল)",
    "sourceNameEn": "Nanyang Technological University (official)",
    "sourceUrl": "https://www.ntu.edu.sg/admissions/graduate/financialmatters/scholarships/npgs",
    "verifiedDate": "2026-12-23"
  }
];

export type CurrentAffairsFreshness = 'today' | 'stale' | 'future';

/**
 * Compare the list date with today's Dhaka day key (YYYY-MM-DD,
 * from dhakaDayKey in src/lib/dhakaDate.ts). Pure string compare —
 * ISO day keys sort chronologically.
 */
export function currentAffairsFreshness(
  todayDhakaKey: string,
  listDate: string = CURRENT_AFFAIRS_DATE,
): CurrentAffairsFreshness {
  if (todayDhakaKey === listDate) return 'today';
  return todayDhakaKey > listDate ? 'stale' : 'future';
}

/** Edition of a current-affairs item, mirroring newsEdition() in
 * src/lib/news.ts without importing the full news bank into this
 * slim module (23 Dec 2026 edition separation). A test pins this
 * against newsEdition() for every slug present in both lists, so
 * the two derivations cannot drift silently. */
export type CurrentAffairsEdition = 'bangladesh' | 'world';

const WORLD_CURRENT_AFFAIRS_CATEGORIES: ReadonlySet<string> = new Set([
  'World Universities',
  'Scholarships',
  'International',
  'World News',
]);

export function currentAffairsEdition(item: CurrentAffairsItem): CurrentAffairsEdition {
  return WORLD_CURRENT_AFFAIRS_CATEGORIES.has(item.categoryEn) ? 'world' : 'bangladesh';
}

/** Items for one edition ('all' = the full daily list, as on the
 * homepage). The News hub passes its selected edition so the daily
 * list never mixes editions above the filtered feed. */
export function currentAffairsByEdition(
  edition: CurrentAffairsEdition | 'all',
): CurrentAffairsItem[] {
  return edition === 'all'
    ? CURRENT_AFFAIRS_ITEMS
    : CURRENT_AFFAIRS_ITEMS.filter((item) => currentAffairsEdition(item) === edition);
}
