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
export const CURRENT_AFFAIRS_DATE = '2026-12-22';

export const CURRENT_AFFAIRS_ITEMS: CurrentAffairsItem[] = [
  {
    "slug": "national-vitamin-a-plus-campaign-29-december-2026",
    "categoryBn": "স্বাস্থ্য",
    "categoryEn": "Health",
    "date": "2026-12-22",
    "headlineBn": "জাতীয় ভিটামিন এ প্লাস ক্যাম্পেইন ২৯ ডিসেম্বর, ৬–৫৯ মাস বয়সী শিশুদের ক্যাপসুল খাওয়ানো হবে",
    "headlineEn": "National Vitamin A Plus Campaign on 29 December for Children Aged 6–59 Months",
    "summaryBn": "মঙ্গলবার, ২৯ ডিসেম্বর ২০২৬ সকাল ৮টা থেকে বিকেল ৪টা পর্যন্ত সারা দেশে জাতীয় ভিটামিন এ প্লাস ক্যাম্পেইনের দ্বিতীয় রাউন্ড চলবে। ৬ থেকে ৫৯ মাস বয়সী শিশুদের বয়স অনুযায়ী নীল বা লাল ক্যাপসুল খাওয়ানো হবে; বাদ পড়া শিশুদের জন্য পরের চার দিন খোঁজ করে ক্যাপসুল দেওয়ার ব্যবস্থা থাকবে।",
    "summaryEn": "The second round of the National Vitamin A Plus Campaign will run across Bangladesh on Tuesday, 29 December 2026, from 8am to 4pm. Children aged 6 to 59 months will receive a blue or red capsule according to age, and teams will search for missed children over the following four days.",
    "sourceNameBn": "প্রথম আলো",
    "sourceNameEn": "Prothom Alo",
    "sourceUrl": "https://www.prothomalo.com/bangladesh/6h5zjvl2ki",
    "verifiedDate": "2026-12-22"
  },
  {
    "slug": "cuet-admission-test-23-january-2027",
    "categoryBn": "ভর্তি",
    "categoryEn": "Admissions",
    "date": "2026-12-22",
    "headlineBn": "চুয়েটের স্নাতক ভর্তি পরীক্ষা ২৩ জানুয়ারি ২০২৭, এমসিকিউ পদ্ধতিতে, কেন্দ্র শুধু চট্টগ্রামে",
    "headlineEn": "CUET Undergraduate Admission Test on 23 January 2027; MCQ Format, Centres Only in Chattogram",
    "summaryBn": "চট্টগ্রাম প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়ের (চুয়েট) ২০২৬-২৭ শিক্ষাবর্ষের স্নাতক ভর্তি পরীক্ষা শনিবার, ২৩ জানুয়ারি ২০২৭। গতবারের মতো এমসিকিউ পদ্ধতিতে পরীক্ষা হবে এবং চট্টগ্রামের বাইরে কোনো কেন্দ্র থাকবে না। আবেদনসহ বিস্তারিত বিজ্ঞপ্তি শিগগিরই আসছে।",
    "summaryEn": "The undergraduate admission test for the 2026-27 session at Chittagong University of Engineering and Technology (CUET) will be held on Saturday, 23 January 2027. Like last year it will be an MCQ test, with no centre outside Chattogram. A detailed circular, including applications, is due shortly.",
    "sourceNameBn": "প্রথম আলো",
    "sourceNameEn": "Prothom Alo",
    "sourceUrl": "https://www.prothomalo.com/education/admission/n7n8jcdq9e",
    "verifiedDate": "2026-12-22"
  },
  {
    "slug": "nu-masters-professional-merit-list-22-december-2026",
    "categoryBn": "ভর্তি",
    "categoryEn": "Admissions",
    "date": "2026-12-22",
    "headlineBn": "জাতীয় বিশ্ববিদ্যালয় মাস্টার্স (প্রফেশনাল) মেধাতালিকা আজ বিকেল ৪টায়, চূড়ান্ত ভর্তি ফরম ৬ জানুয়ারি পর্যন্ত",
    "headlineEn": "National University Masters (Professional) Merit List Today at 4pm; Final Admission Form by 6 January",
    "summaryBn": "আজ মঙ্গলবার বিকেল ৪টা থেকে SMS-এ এবং রাত ৯টা থেকে ভর্তির ওয়েবসাইটে কোর্সভিত্তিক মেধাতালিকা পাওয়া যাবে। মেধাতালিকায় স্থান পেলে ৬ জানুয়ারি ২০২৭-এর মধ্যে চূড়ান্ত ভর্তি ফরম পূরণ করতে হবে; ক্লাস শুরু ১১ জানুয়ারি।",
    "summaryEn": "Course-wise merit lists will be available by SMS from 4pm today, Tuesday, and on the admission website from 9pm. Selected candidates must complete the final admission form by 6 January 2027; classes begin on 11 January.",
    "sourceNameBn": "ইসময় (বেসরকারি সংবাদ ওয়েবসাইট; অফিসিয়াল সূত্র নয়)",
    "sourceNameEn": "Eisomoy (unofficial news website; not an official source)",
    "sourceUrl": "https://www.eisomoy.com/nu-masters-professional-merit-list-22-december-2026/",
    "verifiedDate": "2026-12-22"
  },
  {
    "slug": "hstu-admission-applications-open-23-december-2026",
    "categoryBn": "ভর্তি",
    "categoryEn": "Admissions",
    "date": "2026-12-22",
    "headlineBn": "হাবিপ্রবিতে স্নাতক ভর্তির আবেদন শুরু আগামীকাল ২৩ ডিসেম্বর, শেষ ১৫ জানুয়ারি",
    "headlineEn": "HSTU Undergraduate Admission Applications Open Tomorrow, 23 December; Close 15 January",
    "summaryBn": "দিনাজপুরের হাজী মোহাম্মদ দানেশ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়ে (হাবিপ্রবি) ২০২৭ শিক্ষাবর্ষে স্নাতক (সম্মান) প্রথম বর্ষে অনলাইন আবেদন ২৩ ডিসেম্বর ২০২৬ থেকে ১৫ জানুয়ারি ২০২৭ পর্যন্ত। পাঁচ ইউনিটে ভর্তি পরীক্ষা ২–৫ ফেব্রুয়ারি ২০২৭।",
    "summaryEn": "Online applications for first-year undergraduate admission at Hajee Mohammad Danesh Science and Technology University (HSTU), Dinajpur, run from 23 December 2026 to 15 January 2027. Admission tests for the five units will be held from 2 to 5 February 2027.",
    "sourceNameBn": "হাবিপ্রবি ভর্তি ওয়েবসাইট (অফিসিয়াল)",
    "sourceNameEn": "HSTU admission website (official)",
    "sourceUrl": "https://hstu.ac.bd/admission/index",
    "verifiedDate": "2026-12-22"
  },
  {
    "slug": "kaust-fall-2027-application-deadline-3-january",
    "categoryBn": "বিশ্বের বিশ্ববিদ্যালয়",
    "categoryEn": "World Universities",
    "date": "2026-12-22",
    "headlineBn": "সৌদি আরবের KAUST-এ Fall 2027 আবেদনের শেষ তারিখ ৩ জানুয়ারি, ভর্তি পেলেই ফেলোশিপ",
    "headlineEn": "KAUST Fall 2027 Applications Close 3 January; Every Admitted Student Gets the Fellowship",
    "summaryBn": "কিং আবদুল্লাহ ইউনিভার্সিটি অব সায়েন্স অ্যান্ড টেকনোলজি (KAUST)-এ Fall 2027-এ MS, MS/PhD ও PhD আবেদনের শেষ তারিখ ৩ জানুয়ারি ২০২৭। ভর্তি পাওয়া সব শিক্ষার্থীই KAUST Fellowship পান; আলাদা বৃত্তির আবেদন লাগে না।",
    "summaryEn": "Applications for Fall 2027 MS, MS/PhD and PhD entry at King Abdullah University of Science and Technology (KAUST) close on 3 January 2027. All admitted students receive the KAUST Fellowship; there is no separate scholarship application.",
    "sourceNameBn": "KAUST ভর্তি ওয়েবসাইট (অফিসিয়াল)",
    "sourceNameEn": "KAUST admissions website (official)",
    "sourceUrl": "https://admissions.kaust.edu.sa/how-to-apply/admission-timelines",
    "verifiedDate": "2026-12-22"
  },
  {
    "slug": "bpsc-non-cadre-circulars-97-156-2026",
    "categoryBn": "চাকরি",
    "categoryEn": "Jobs",
    "date": "2026-12-21",
    "headlineBn": "BPSC নন-ক্যাডার বিজ্ঞপ্তি (৯৭–১৫৬)/২০২৬ প্রকাশ, আবেদন ৩০ ডিসেম্বর থেকে ২০ জানুয়ারি",
    "headlineEn": "BPSC Non-Cadre Circulars (97-156)/2026 Published; Apply 30 December to 20 January",
    "summaryBn": "বাংলাদেশ সরকারি কর্ম কমিশন (BPSC) নন-ক্যাডার পদের দুটি বিজ্ঞপ্তি — (৯৭–১২৩)/২০২৬ ও (১২৪–১৫৬)/২০২৬ — প্রকাশ করেছে। অনলাইন আবেদন (BPSC Form-5A) ৩০ ডিসেম্বর ২০২৬ দুপুর ১২টা থেকে ২০ জানুয়ারি ২০২৭ সন্ধ্যা ৬টা পর্যন্ত bpsc.teletalk.com.bd-তে।",
    "summaryEn": "The Bangladesh Public Service Commission (BPSC) has published two non-cadre circulars, (97-123)/2026 and (124-156)/2026. Online applications (BPSC Form-5A) run from 12 noon on 30 December 2026 to 6pm on 20 January 2027 at bpsc.teletalk.com.bd.",
    "sourceNameBn": "BPSC (অফিসিয়াল ওয়েবসাইট)",
    "sourceNameEn": "BPSC (official website)",
    "sourceUrl": "https://bpsc.gov.bd",
    "verifiedDate": "2026-12-22"
  },
  {
    "slug": "bangladesh-education-holiday-list-academic-calendar-2027",
    "categoryBn": "শিক্ষা সংবাদ",
    "categoryEn": "Education News",
    "date": "2026-12-22",
    "headlineBn": "২০২৭ সালের শিক্ষাপঞ্জি ও ছুটির তালিকা প্রকাশ, রমজান-ঈদে টানা ১৮ দিন ছুটি",
    "headlineEn": "Bangladesh Publishes 2027 Academic Calendar and Holiday List; 18-Day Ramadan-Eid Break",
    "summaryBn": "২০২৭ শিক্ষাবর্ষে সাপ্তাহিক ছুটি ছাড়া ৫৪ দিন ছুটি থাকবে। রমজান ও ঈদুল ফিতরে ২৪ ফেব্রুয়ারি থেকে ১৩ মার্চ পর্যন্ত টানা ১৮ দিন শিক্ষাপ্রতিষ্ঠান বন্ধ থাকবে।",
    "summaryEn": "Institutions will have 54 holidays in 2027 excluding weekends. The Ramadan and Eid-ul-Fitr break runs for 18 days, from 24 February to 13 March.",
    "sourceNameBn": "জাগোনিউজ২৪",
    "sourceNameEn": "JagoNews24",
    "sourceUrl": "https://www.jagonews24.com/education/news/1192442",
    "verifiedDate": "2026-12-22"
  },
  {
    "slug": "qut-new-colombo-plan-scholarships-2027-record-400",
    "categoryBn": "বিশ্বের বিশ্ববিদ্যালয়",
    "categoryEn": "World Universities",
    "date": "2026-12-22",
    "headlineBn": "অস্ট্রেলিয়ার New Colombo Plan বৃত্তি ২০২৭: রেকর্ড ৪০০ শিক্ষার্থী, QUT থেকে ৬ জন",
    "headlineEn": "Australia New Colombo Plan Scholarships 2027: Record 400 Students, Six from QUT",
    "summaryBn": "অস্ট্রেলিয়া সরকার ২০২৭ সালের জন্য রেকর্ড ৪০০ স্নাতক শিক্ষার্থীকে New Colombo Plan বৃত্তি দিয়েছে। কুইন্সল্যান্ড ইউনিভার্সিটি অব টেকনোলজি (QUT)-এর ছয় শিক্ষার্থী জাপান, চীন, ভারত, হংকং, ইন্দোনেশিয়া ও সিঙ্গাপুরে পড়তে যাবেন।",
    "summaryEn": "The Australian Government has offered New Colombo Plan Scholarships to a record 400 undergraduate students for 2027. Six Queensland University of Technology (QUT) students will study in Japan, China, India, Hong Kong, Indonesia and Singapore.",
    "sourceNameBn": "QUT (অফিসিয়াল)",
    "sourceNameEn": "QUT (official)",
    "sourceUrl": "https://www.qut.edu.au/news?id=207052",
    "verifiedDate": "2026-12-22"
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
