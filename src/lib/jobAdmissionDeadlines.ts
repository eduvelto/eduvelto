// Eduvelto — closing-soon deadlines for the Jobs / Admissions hubs
// (23 Dec 2026, Worker 3 audit fix).
//
// Why this file exists: neither hub showed a single dated deadline,
// and the circulars/opportunities surfaces are client-rendered
// (Firestore), so crawlers and first paint saw no deadline at all.
// This list is STATIC, so it prerenders into the hub HTML.
//
// Provenance rule (no invented deadlines): every entry below is a
// deadline already published in an Eduvelto news item, quoted from
// that item's own summary/story, with the item's source name, source
// URL and verified date copied unchanged. `newsSlug` links back to
// the full story. The test suite (jobAdmissionDeadlines.test.ts)
// asserts each entry's sourceUrl + verifiedDate still match the
// news item (or one of its additionalSources), so this list cannot
// silently drift from the verified record. Entries whose source is
// a newspaper (not the official portal) keep the newspaper's name
// as the source — never relabelled "official".
//
// Maintenance: when a new circular/admission news item is added,
// add its deadline here in the same change; delete entries once
// their date has passed (the UI also auto-hides past dates, so a
// stale entry never shows as open — it just stops rendering).

import { endOfDhakaDayMillis } from './dhakaDate';

export type DeadlineHub = 'jobs' | 'admissions';
export type DeadlineKind = 'application' | 'exam' | 'form';

export interface HubDeadline {
  hub: DeadlineHub;
  kind: DeadlineKind;
  /** Short label (Bangla first — these are Bangladesh deadlines). */
  labelBn: string;
  labelEn: string;
  /** Dhaka calendar day the window closes / the exam is held,
   * YYYY-MM-DD. Date only: the closing TIME, when the source gave
   * one, is in noteBn/noteEn — never invented here. */
  date: string;
  /** Dhaka closing time HH:MM, ONLY when the quoted news item
   * states one (it is also in noteBn/noteEn). Omitted = the
   * source gave a date only, so the whole day counts as open.
   * When present, the strip drops the row at that instant —
   * a 5:00 pm deadline must not still read as upcoming at
   * 9:00 pm the same day. */
  closeTimeDhaka?: string;
  /** Extra fact from the same news item (closing time, opening
   * date, eligibility limit). Omit when the item gave none. */
  noteBn?: string;
  noteEn?: string;
  /** News item this deadline was quoted from (/news/<slug>). */
  newsSlug: string;
  sourceNameBn: string;
  sourceNameEn: string;
  sourceUrl: string;
  /** ISO date the news item was verified against its source. */
  verifiedDate: string;
  /** True when the news item itself carries an uncertainty note —
   * the hub then tells readers to re-check the official circular. */
  recheck: boolean;
}

export const HUB_DEADLINES: HubDeadline[] = [
  /* ---------------- Jobs ---------------- */
  {
    hub: 'jobs', kind: 'application', date: '2026-12-23',
    closeTimeDhaka: '20:00',
    labelBn: 'প্রধানমন্ত্রীর কার্যালয়ের অধীন অধিদপ্তরে নিয়োগের আবেদন শেষ',
    labelEn: 'Applications close: directorate under the Prime Minister’s Office',
    noteBn: '২৩ ডিসেম্বর রাত ৮টা পর্যন্ত অনলাইনে আবেদন করা যাবে।',
    noteEn: 'Online applications close at 8:00 pm on 23 December.',
    newsSlug: 'pmo-directorate-recruitment-746-posts-2026',
    sourceNameBn: 'এনডিআর, প্রধানমন্ত্রীর কার্যালয়', sourceNameEn: 'NDR, Prime Minister’s Office',
    sourceUrl: 'https://ndr.teletalk.com.bd', verifiedDate: '2026-12-21', recheck: true,
  },
  {
    hub: 'jobs', kind: 'application', date: '2026-12-24',
    closeTimeDhaka: '17:00',
    labelBn: 'বেপজায় নিয়োগের আবেদন শেষ',
    labelEn: 'Applications close: BEPZA recruitment',
    noteBn: 'বিকেল ৫টা পর্যন্ত অনলাইনে আবেদন করা যাবে।',
    noteEn: 'Online applications close at 5:00 pm.',
    newsSlug: 'bepza-recruitment-332-posts-2026',
    sourceNameBn: 'বাংলাদেশ রপ্তানি প্রক্রিয়াকরণ অঞ্চল কর্তৃপক্ষ (বেপজা)',
    sourceNameEn: 'Bangladesh Export Processing Zones Authority (BEPZA)',
    sourceUrl: 'https://bepza.teletalk.com.bd', verifiedDate: '2026-12-21', recheck: false,
  },
  {
    hub: 'jobs', kind: 'application', date: '2026-12-27',
    labelBn: 'বাংলাদেশ ব্যাংকে সহকারী পরিচালক পদের আবেদন শেষ',
    labelEn: 'Applications close: Bangladesh Bank Assistant Director',
    newsSlug: 'bangladesh-bank-assistant-director-recruitment-2026',
    sourceNameBn: 'বাংলাদেশ ব্যাংক ই-রিক্রুটমেন্ট', sourceNameEn: 'Bangladesh Bank e-Recruitment',
    sourceUrl: 'https://erecruitment.bb.org.bd', verifiedDate: '2026-12-21', recheck: false,
  },
  {
    hub: 'jobs', kind: 'application', date: '2026-12-30',
    closeTimeDhaka: '17:00',
    labelBn: 'ডাক বিভাগের কেন্দ্রীয় সার্কেলে নিয়োগের আবেদন শেষ',
    labelEn: 'Applications close: Postal Department, Central Circle',
    noteBn: 'বিকেল ৫টা পর্যন্ত অনলাইনে আবেদন করা যাবে।',
    noteEn: 'Online applications close at 5:00 pm.',
    newsSlug: 'postal-central-circle-recruitment-490-posts-2026',
    sourceNameBn: 'পোস্টমাস্টার জেনারেলের কার্যালয়, কেন্দ্রীয় সার্কেল',
    sourceNameEn: 'Office of the Postmaster General, Central Circle (PMGCC)',
    sourceUrl: 'https://pmgcc.teletalk.com.bd', verifiedDate: '2026-12-21', recheck: false,
  },
  {
    hub: 'jobs', kind: 'application', date: '2026-12-30',
    labelBn: 'ইসলামিক ফাউন্ডেশনের জেলাপর্যায়ের কেন্দ্র শিক্ষক ও কেয়ারটেকার পদের আবেদন শেষ',
    labelEn: 'Applications close: Islamic Foundation district centre teacher & caretaker posts',
    noteBn: 'জেলা ও উপজেলা ইসলামিক ফাউন্ডেশন অফিসে সরাসরি জমা দিতে হবে।',
    noteEn: 'Submit directly to the district and upazila Islamic Foundation offices.',
    newsSlug: 'islamic-foundation-project-recruitment-53-posts-2026',
    sourceNameBn: 'ইসলামিক ফাউন্ডেশন (Teletalk পোর্টাল)', sourceNameEn: 'Islamic Foundation (Teletalk portal)',
    sourceUrl: 'https://mbcmlp.teletalk.com.bd', verifiedDate: '2026-12-23', recheck: true,
  },
  {
    hub: 'jobs', kind: 'application', date: '2026-12-31',
    closeTimeDhaka: '17:00',
    labelBn: 'বাংলাদেশ পরিসংখ্যান ব্যুরোতে (BBS) নিয়োগের আবেদন শেষ',
    labelEn: 'Applications close: Bangladesh Bureau of Statistics (BBS)',
    noteBn: 'বিকেল ৫টা পর্যন্ত অনলাইনে আবেদন করা যাবে।',
    noteEn: 'Online applications close at 5:00 pm.',
    newsSlug: 'bbs-recruitment-196-posts-2026',
    sourceNameBn: 'বাংলাদেশ পরিসংখ্যান ব্যুরো', sourceNameEn: 'Bangladesh Bureau of Statistics (BBS)',
    sourceUrl: 'https://bbs.teletalk.com.bd', verifiedDate: '2026-12-21', recheck: false, // NOTE 23 Dec 2026: Alljobs aggregator showed 31 Dec 3:00 am vs the circular's 5:00 pm — circular wins; recheck flag must mirror the news item (test-pinned), so the strip footer carries the re-check advice.
  },
  {
    hub: 'jobs', kind: 'application', date: '2026-12-31',
    closeTimeDhaka: '17:00',
    labelBn: 'যশোর সিভিল সার্জনের কার্যালয়ে পুনঃনিয়োগের আবেদন শেষ',
    labelEn: 'Applications close: Civil Surgeon Office, Jashore (re-recruitment)',
    noteBn: 'শুধু যশোর জেলার প্রার্থীরা আবেদন করতে পারবেন; বিকেল ৫টা পর্যন্ত।',
    noteEn: 'Only candidates from Jashore district may apply; closes at 5:00 pm.',
    newsSlug: 'civil-surgeon-jashore-recruitment-199-posts-2026',
    sourceNameBn: 'সিভিল সার্জনের কার্যালয়, যশোর', sourceNameEn: 'Civil Surgeon Office, Jashore',
    sourceUrl: 'https://csjashore.teletalk.com.bd', verifiedDate: '2026-12-21', recheck: true,
  },
  {
    hub: 'jobs', kind: 'application', date: '2027-01-04',
    closeTimeDhaka: '16:00',
    labelBn: 'বাংলাদেশ পানি উন্নয়ন বোর্ডে নিয়োগের আবেদন শেষ',
    labelEn: 'Applications close: Bangladesh Water Development Board',
    noteBn: 'বিকেল ৪টা পর্যন্ত অনলাইনে আবেদন করা যাবে।',
    noteEn: 'Online applications close at 4:00 pm.',
    newsSlug: 'bwdb-recruitment-879-posts-2026',
    sourceNameBn: 'বাংলাদেশ পানি উন্নয়ন বোর্ড (বাপাউবো)', sourceNameEn: 'Bangladesh Water Development Board (BWDB) Job Portal',
    sourceUrl: 'https://jobs.bwdb.gov.bd', verifiedDate: '2026-12-21', recheck: false,
  },
  {
    hub: 'jobs', kind: 'application', date: '2027-01-10',
    closeTimeDhaka: '17:00',
    labelBn: 'ধর্ম বিষয়ক মন্ত্রণালয়ে নিয়োগের আবেদন শেষ',
    labelEn: 'Applications close: Ministry of Religious Affairs',
    noteBn: 'বিকেল ৫টা পর্যন্ত অনলাইনে আবেদন করা যাবে।',
    noteEn: 'Online applications close at 5:00 pm.',
    newsSlug: 'mora-recruitment-10-posts-2026',
    sourceNameBn: 'ধর্ম বিষয়ক মন্ত্রণালয়ের বিজ্ঞপ্তি (টেলিটক অলজবস তালিকা)',
    sourceNameEn: 'Ministry of Religious Affairs circular (via Alljobs by Teletalk listing)',
    sourceUrl: 'https://alljobs.teletalk.com.bd/exam-notices/15829', verifiedDate: '2026-12-18', recheck: true,
  },
  {
    hub: 'jobs', kind: 'application', date: '2027-01-12',
    closeTimeDhaka: '17:00',
    labelBn: 'ভূমি মন্ত্রণালয়ে সার্ভেয়ার পদের আবেদন শেষ',
    labelEn: 'Applications close: Ministry of Land, Surveyor post',
    noteBn: 'বিকেল ৫টা পর্যন্ত অনলাইনে আবেদন করা যাবে।',
    noteEn: 'Online applications close at 5:00 pm.',
    newsSlug: 'land-ministry-surveyor-recruitment-2026',
    sourceNameBn: 'ভূমি মন্ত্রণালয়', sourceNameEn: 'Ministry of Land',
    sourceUrl: 'https://minlandir.teletalk.com.bd', verifiedDate: '2026-12-21', recheck: false,
  },
  {
    hub: 'jobs', kind: 'application', date: '2027-01-19',
    closeTimeDhaka: '17:00',
    labelBn: 'কাস্টমস গোয়েন্দা ও তদন্ত অধিদপ্তরে (CIID) নিয়োগের আবেদন শেষ',
    labelEn: 'Applications close: Customs Intelligence & Investigation Directorate (CIID)',
    noteBn: 'বিকেল ৫টা পর্যন্ত অনলাইনে আবেদন করা যাবে।',
    noteEn: 'Online applications close at 5:00 pm.',
    newsSlug: 'ciid-recruitment-108-posts-2026',
    sourceNameBn: 'কাস্টমস গোয়েন্দা ও তদন্ত অধিদপ্তর',
    sourceNameEn: 'Customs Intelligence & Investigation Directorate (CIID)',
    sourceUrl: 'https://ciid.teletalk.com.bd', verifiedDate: '2026-12-21', recheck: true,
  },
  {
    hub: 'jobs', kind: 'application', date: '2027-01-20',
    closeTimeDhaka: '18:00',
    labelBn: 'BPSC নন-ক্যাডার বিজ্ঞপ্তি (৯৭–১৫৬)/২০২৬-এর আবেদন শেষ',
    labelEn: 'Applications close: BPSC non-cadre circulars (97–156)/2026',
    noteBn: 'আবেদন শুরু ৩০ ডিসেম্বর ২০২৬ দুপুর ১২টা থেকে; শেষ দিন সন্ধ্যা ৬টা পর্যন্ত।',
    noteEn: 'Applications open at noon on 30 December 2026 and close at 6:00 pm on the last day.',
    newsSlug: 'bpsc-non-cadre-circulars-97-156-2026',
    sourceNameBn: 'BPSC (অফিসিয়াল ওয়েবসাইট)', sourceNameEn: 'BPSC (official website)',
    sourceUrl: 'https://bpsc.gov.bd', verifiedDate: '2026-12-22', recheck: true,
  },
  {
    hub: 'jobs', kind: 'application', date: '2027-01-20',
    closeTimeDhaka: '17:00',
    labelBn: 'BIWTA-তে নিয়োগের আবেদন শেষ',
    labelEn: 'Applications close: BIWTA recruitment',
    noteBn: 'বিকেল ৫টা পর্যন্ত অনলাইনে আবেদন করা যাবে।',
    noteEn: 'Online applications close at 5:00 pm.',
    newsSlug: 'biwta-recruitment-138-posts-2026',
    sourceNameBn: 'বাংলাদেশ অভ্যন্তরীণ নৌপরিবহন কর্তৃপক্ষ (বিআইডব্লিউটিএ)',
    sourceNameEn: 'Bangladesh Inland Water Transport Authority (BIWTA)',
    sourceUrl: 'https://biwta.teletalk.com.bd', verifiedDate: '2026-12-21', recheck: true,
  },
  {
    hub: 'jobs', kind: 'application', date: '2027-01-27',
    labelBn: 'ইসলামিক ফাউন্ডেশনের প্রকল্প পদে অনলাইন আবেদন শেষ',
    labelEn: 'Online applications close: Islamic Foundation project posts',
    newsSlug: 'islamic-foundation-project-recruitment-53-posts-2026',
    sourceNameBn: 'ইসলামিক ফাউন্ডেশন (Teletalk পোর্টাল)', sourceNameEn: 'Islamic Foundation (Teletalk portal)',
    sourceUrl: 'https://mbcmlp.teletalk.com.bd', verifiedDate: '2026-12-23', recheck: true,
  },

  /* ---------------- Admissions ---------------- */
  {
    hub: 'admissions', kind: 'application', date: '2026-12-26',
    labelBn: 'মেডিকেল ও ডেন্টাল ভর্তি পরীক্ষার ফল পুনঃনিরীক্ষার আবেদন শেষ',
    labelEn: 'Applications close: MBBS/BDS result re-scrutiny',
    noteBn: 'টেলিটক এসএমএসে আবেদন করতে হবে।',
    noteEn: 'Apply by Teletalk SMS.',
    newsSlug: 'mbbs-bds-admission-schedule-rescrutiny-2026-27',
    sourceNameBn: 'ঢাকা ট্রিবিউন', sourceNameEn: 'Dhaka Tribune',
    sourceUrl: 'https://www.dhakatribune.com/bangladesh/education/428107/government-medical-dental-college-admissions-to',
    verifiedDate: '2026-12-21', recheck: true,
  },
  {
    hub: 'admissions', kind: 'application', date: '2026-12-31',
    labelBn: 'কুমিল্লা বিশ্ববিদ্যালয়ে স্নাতক ভর্তির আবেদন শেষ',
    labelEn: 'Applications close: Comilla University undergraduate admission',
    newsSlug: 'comilla-university-admission-2026-27',
    sourceNameBn: 'cou-admission.com ভর্তি পোর্টাল', sourceNameEn: 'Comilla University admission portal (cou-admission.com)',
    sourceUrl: 'https://cou-admission.com', verifiedDate: '2026-12-22', recheck: true,
  },
  {
    hub: 'admissions', kind: 'application', date: '2027-01-02',
    labelBn: 'শাহজালাল বিশ্ববিদ্যালয়ে (SUST) স্নাতক ভর্তির আবেদন শেষ',
    labelEn: 'Applications close: SUST undergraduate admission',
    newsSlug: 'sust-admission-2026-27',
    sourceNameBn: 'শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় ভর্তি',
    sourceNameEn: 'Shahjalal University of Science and Technology (SUST) Admission',
    sourceUrl: 'https://admission.sust.edu.bd/', verifiedDate: '2026-12-21', recheck: true,
  },
  {
    hub: 'admissions', kind: 'application', date: '2027-01-10',
    closeTimeDhaka: '23:59',
    labelBn: 'চট্টগ্রাম বিশ্ববিদ্যালয়ে স্নাতক ভর্তির আবেদন শেষ',
    labelEn: 'Applications close: University of Chittagong undergraduate admission',
    noteBn: 'রাত ১১টা ৫৯ মিনিট পর্যন্ত অনলাইনে আবেদন করা যাবে।',
    noteEn: 'Online applications close at 11:59 pm.',
    newsSlug: 'chittagong-university-admission-2026-27',
    sourceNameBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় ভর্তি পোর্টাল', sourceNameEn: 'University of Chittagong Admission Portal',
    sourceUrl: 'https://admission.cu.ac.bd/notice', verifiedDate: '2026-12-21', recheck: true,
  },
  {
    hub: 'admissions', kind: 'application', date: '2027-01-12',
    labelBn: 'জাতীয় বিশ্ববিদ্যালয় ডিগ্রি (পাস) ১ম রিলিজ স্লিপের আবেদন শেষ',
    labelEn: 'Applications close: National University Degree (Pass) first release slip',
    noteBn: 'রাত ১২টা পর্যন্ত; কোনো ফি লাগবে না।',
    noteEn: 'Closes at midnight; there is no fee.',
    newsSlug: 'nu-degree-pass-first-release-slip-2025-26',
    sourceNameBn: 'জাতীয় বিশ্ববিদ্যালয় (ভর্তি ওয়েবসাইট)', sourceNameEn: 'National University (admission website)',
    sourceUrl: 'https://www.nu.ac.bd/admissions', verifiedDate: '2026-12-23', recheck: true,
  },
  {
    hub: 'admissions', kind: 'application', date: '2027-01-14',
    closeTimeDhaka: '23:59',
    labelBn: 'MIST-তে স্নাতক ভর্তির আবেদন শেষ',
    labelEn: 'Applications close: MIST undergraduate admission',
    noteBn: 'রাত ১১টা ৫৯ মিনিট পর্যন্ত অনলাইনে আবেদন করা যাবে।',
    noteEn: 'Online applications close at 11:59 pm.',
    newsSlug: 'mist-admission-applications-2026-27',
    sourceNameBn: 'MIST ভর্তি পোর্টাল (অফিসিয়াল)', sourceNameEn: 'MIST Admission Portal (official)',
    sourceUrl: 'https://admission.mist.ac.bd/', verifiedDate: '2026-12-23', recheck: false,
  },
  {
    hub: 'admissions', kind: 'application', date: '2027-01-15',
    labelBn: 'হাজী মোহাম্মদ দানেশ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়ে (হাবিপ্রবি) স্নাতক ভর্তির আবেদন শেষ',
    labelEn: 'Applications close: HSTU undergraduate admission',
    newsSlug: 'hstu-admission-applications-open-23-december-2026',
    sourceNameBn: 'হাবিপ্রবি ভর্তি ওয়েবসাইট (অফিসিয়াল)', sourceNameEn: 'HSTU admission website (official)',
    sourceUrl: 'https://hstu.ac.bd/admission/index', verifiedDate: '2026-12-22', recheck: false,
  },
  {
    hub: 'admissions', kind: 'application', date: '2027-01-15',
    closeTimeDhaka: '23:59',
    labelBn: 'GST গুচ্ছভুক্ত বিশ্ববিদ্যালয়ে ভর্তির আবেদন শেষ',
    labelEn: 'Applications close: GST cluster university admission',
    noteBn: 'রাত ১১টা ৫৯ মিনিট পর্যন্ত অনলাইনে আবেদন করা যাবে।',
    noteEn: 'Online applications close at 11:59 pm.',
    newsSlug: 'bangladesh-admission-deadlines-15-december-2026',
    sourceNameBn: 'জিএসটি গুচ্ছ ভর্তি পোর্টাল (অফিসিয়াল)', sourceNameEn: 'GST cluster admission portal (official)',
    sourceUrl: 'https://gstadmission.ac.bd/', verifiedDate: '2026-12-19', recheck: true,
  },
  {
    hub: 'admissions', kind: 'exam', date: '2027-01-23',
    labelBn: 'চট্টগ্রাম প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়ের (চুয়েট) স্নাতক ভর্তি পরীক্ষা',
    labelEn: 'CUET undergraduate admission test',
    noteBn: 'এমসিকিউ পদ্ধতিতে, কেন্দ্র শুধু চট্টগ্রামে। আবেদনের তারিখ অফিসিয়াল বিজ্ঞপ্তিতে জানানো হবে।',
    noteEn: 'MCQ test, centre in Chattogram only. Application dates will be in the official circular.',
    newsSlug: 'cuet-admission-test-23-january-2027',
    sourceNameBn: 'প্রথম আলো', sourceNameEn: 'Prothom Alo',
    sourceUrl: 'https://www.prothomalo.com/education/admission/n7n8jcdq9e',
    verifiedDate: '2026-12-22', recheck: true,
  },
];

/** Millis of the closing instant: end of the Dhaka calendar day.
 * A date-only deadline never invents a closing time — the whole
 * day counts as open (same rule as job circulars). */
export function hubDeadlineMillis(d: HubDeadline): number {
  if (d.closeTimeDhaka) return Date.parse(`${d.date}T${d.closeTimeDhaka}:00+06:00`);
  return endOfDhakaDayMillis(Date.parse(`${d.date}T12:00:00+06:00`));
}

/** Upcoming deadlines for one hub, nearest first. Past dates are
 * dropped, so the strip can never present a closed window as open.
 * `nowMs` is injectable for tests and prerender determinism. */
export function upcomingHubDeadlines(
  hub: DeadlineHub,
  nowMs: number = Date.now(),
  limit = 6,
): HubDeadline[] {
  return HUB_DEADLINES.filter((d) => d.hub === hub && hubDeadlineMillis(d) >= nowMs)
    .sort((a, b) => a.date.localeCompare(b.date) || a.labelBn.localeCompare(b.labelBn))
    .slice(0, limit);
}
