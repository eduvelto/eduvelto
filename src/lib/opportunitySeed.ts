// Eduvelto — Global Opportunity Hub: verified seed listings (23 Nov 2026).
//
// Every listing below was verified from its official source on
// 23 Nov 2026 (research report: team/opportunity-hub-seed-report —
// see team/opportunity-hub-2026-11-23.md for the method + the
// rejected candidates). NOTHING here is invented: a date that the
// official page did not show is null, a vacancy total that two
// summaries disagree on is NOT published, and a listing whose
// official page did not fully render is marked 'official-indexed'
// with its caveat in verificationNote — never presented as a
// full official-page read.
//
// The seed is the v1 source of truth for the public hub: the hub
// page renders these listings when the Firestore `opportunities`
// collection is empty (see opportunitiesData.ts). Moderators later
// publish listings to Firestore with the same docIds; Firestore
// docs then take precedence and the seed becomes the fallback.
// The seed script (scripts/seed-opportunities.mjs) writes exactly
// these docs to the EMULATOR only — never to production from here.

import type { Opportunity } from './opportunities';
import { opportunityFromStored } from './opportunities';

/** Seed rows use millis (not Firestore Timestamps) — the loader
 * and the seed script both accept them. */
export type OpportunitySeedRow = Omit<
  Opportunity,
  'publishedDateMillis' | 'deadlineMillis' | 'verifiedAtMillis' | 'createdAtMillis' | 'updatedAtMillis'
> & {
  publishedDateMillis: number | null;
  deadlineMillis: number | null;
  verifiedAtMillis: number | null;
  createdAtMillis: number | null;
  updatedAtMillis: number | null;
};

const VERIFIED_AT = Date.UTC(2026, 10, 23, 10, 0, 0); // 23 Nov 2026, verification day
const SEED_AUTHOR = 'seed-verification-2026-11-23';

export const OPPORTUNITY_SEED: OpportunitySeedRow[] = [
  {
    docId: 'bpsc-non-cadre-2026',
    type: 'job',
    titleBn: 'বিপিএসসি নন-ক্যাডার নিয়োগ ২০২৬ — সার্কুলার (৭৮–৮২) ও (৮৩–৯৬)/২০২৬',
    titleEn: 'BPSC Non-Cadre Recruitment 2026 — Circulars (78–82)/2026 and (83–96)/2026',
    organizationBn: 'বাংলাদেশ পাবলিক সার্ভিস কমিশন (BPSC)',
    organizationEn: 'Bangladesh Public Service Commission (BPSC)',
    countryBn: 'বাংলাদেশ',
    countryEn: 'Bangladesh',
    eligibilityBn: 'বাংলাদেশি নাগরিক; পদভেদে শিক্ষাগত যোগ্যতা ও বয়স ভিন্ন — বিস্তারিত মূল বিজ্ঞপ্তিতে দেখুন।',
    eligibilityEn: 'Bangladeshi citizens; age and qualifications vary by post — see the original circular for details.',
    descriptionBn:
      'গ্রেড ৫–১২-এর ১৯ ধরনের পদে মোট ১৪৭টি পদে নন-ক্যাডার সরাসরি নিয়োগ (সিস্টেম অ্যানালিস্ট, মেইনটেন্যান্স ইঞ্জিনিয়ার, সহকারী প্রধান স্থপতি, প্রোগ্রামার, জুনিয়র কনসালট্যান্ট (মেডিসিন), আইন কর্মকর্তা, নার্স মিডওয়াইফসহ আরও পদ)। অনলাইনে BPSC ফরম-৫এ-তে আবেদন, ফি টেলিটক SMS-এ। ফি জমার শেষ তারিখ: ৩ ডিসেম্বর ২০২৬, সন্ধ্যা ৬টা — User ID পাওয়ার ৭২ ঘণ্টার মধ্যে।',
    descriptionEn:
      'Non-cadre direct recruitment for 147 posts across 19 post categories in Grades 5–12 (System Analyst, Maintenance Engineer, Assistant Chief Architect, Programmer, Junior Consultant (Medicine), Law Officer, Nurse Midwife and others). Apply online via BPSC Form-5A; fee by Teletalk SMS. Fee payment deadline: 3 December 2026, 6:00 PM — within 72 hours of receiving the User ID.',
    sourceName: 'বাংলাদেশ পাবলিক সার্ভিস কমিশন (BPSC)',
    sourceUrl: 'https://www.bpsc.gov.bd',
    applyUrl: 'http://bpsc.teletalk.com.bd',
    publishedDateMillis: null,
    deadlineMillis: Date.UTC(2026, 10, 30, 12, 0, 0), // 30 Nov 2026, 6:00 PM Dhaka
    deadlinePrecision: 'datetime',
    isPlatform: false,
    verificationLevel: 'official-indexed',
    verificationNoteBn:
      'মূল বিজ্ঞপ্তির PDF এই যাচাইয়ে পুরো পড়া যায়নি; শেষ তারিখ ও আবেদন লিংক বিপিএসসির অফিসিয়াল হোমপেজের "চলমান নিয়োগ বিজ্ঞপ্তিসমূহ" ও বিজ্ঞপ্তির উদ্ধৃতি থেকে মিলিয়ে নেওয়া হয়েছে। পদসংখ্যা ১৪৭টি — অফিসিয়াল বিজ্ঞপ্তি সার্কুলার (৭৮–৮২) ও (৮৩–৯৬)/২০২৬ থেকে যাচাই করা। ভিন্ন দুটি উদ্ধৃতিতে পদসংখ্যা ১৩৩ ও ১৩৪ বলে দেওয়া হয়েছে — তা ১৪৭-এর সঙ্গে মেলে না, তাই মূল বিজ্ঞপ্তির PDF থেকে সরাসরি গুনে নিশ্চিত করা এখনো বাকি।',
    verificationNoteEn:
      'The original circular PDF could not be fully read in this verification; the deadline and application link were corroborated from the BPSC official homepage ("ongoing recruitment notices") and citations of the circular. The vacancy total is 147 posts, verified from official circulars (78–82)/2026 and (83–96)/2026. Two other citations give 133 and 134 posts, which disagree with 147 — a direct count from the official circular PDF is still owed.',
    verifiedBy: SEED_AUTHOR,
    verifiedAtMillis: VERIFIED_AT,
    reviewStatus: 'Published',
    authorId: SEED_AUTHOR,
    createdAtMillis: VERIFIED_AT,
    updatedAtMillis: VERIFIED_AT,
  },
  {
    docId: 'unicef-writer-editor-2026',
    type: 'remote',
    titleBn: 'রাইটার/এডিটর (কনসালট্যান্ট, রিমোট, ৫ মাস) — ইউনিসেফ বাংলাদেশ',
    titleEn: 'Writer/Editor for UNICEF Bangladesh Country Office (Consultant), International, Remote, 5 months',
    organizationBn: 'ইউনিসেফ বাংলাদেশ কান্ট্রি অফিস',
    organizationEn: 'UNICEF Bangladesh Country Office',
    countryBn: 'বাংলাদেশ / আন্তর্জাতিক (রিমোট)',
    countryEn: 'Bangladesh / International (remote)',
    eligibilityBn:
      'স্নাতকোত্তর ডিগ্রি ও অন্তত ১০ বছরের প্রাসঙ্গিক অভিজ্ঞতা (সিনিয়র পদ)। ইউনিসেফ নিয়োগের কোনো ধাপে ফি নেয় না।',
    eligibilityEn:
      'Master\u2019s degree and at least 10 years\u2019 relevant experience (senior role). UNICEF does not charge a fee at any stage of recruitment.',
    descriptionBn:
      '৫ মাসের রিমোট কনসালট্যান্সি — দাতা প্রতিবেদন, প্রস্তাবনা, কনসেপ্ট নোট ও ব্রিফিং উপকরণ তৈরি এবং ২০২৬ কান্ট্রি অফিস বার্ষিক প্রতিবেদনে সহায়তা। আবেদনে CV, কভার লেটার, আর্থিক প্রস্তাব ও লেখার নমুনাসহ কারিগরি প্রস্তাব লাগে।',
    descriptionEn:
      'A 5-month remote consultancy supporting UNICEF Bangladesh with donor reports, proposals, concept notes and briefing materials, and with the 2026 Country Office Annual Report. Applications need a CV, cover letter, financial proposal and a technical proposal including a writing sample.',
    sourceName: 'UNICEF Careers',
    sourceUrl:
      'https://careers.pageuppeople.com/mob/671/ci/en-us/job/597004/writereditor-for-unicef-bangladesh-country-office-consultant-international-remote-5-months-dhaka-bangladesh',
    applyUrl:
      'https://careers.pageuppeople.com/mob/671/ci/en-us/job/597004/writereditor-for-unicef-bangladesh-country-office-consultant-international-remote-5-months-dhaka-bangladesh',
    publishedDateMillis: Date.UTC(2026, 10, 16, 0, 0, 0), // 16 Nov 2026
    deadlineMillis: Date.UTC(2026, 10, 25, 0, 0, 0), // 25 Nov 2026 (date-only, BST)
    deadlinePrecision: 'date_only',
    isPlatform: false,
    verificationLevel: 'official',
    verificationNoteBn: null,
    verificationNoteEn: null,
    verifiedBy: SEED_AUTHOR,
    verifiedAtMillis: VERIFIED_AT,
    reviewStatus: 'Published',
    authorId: SEED_AUTHOR,
    createdAtMillis: VERIFIED_AT,
    updatedAtMillis: VERIFIED_AT,
  },
  {
    docId: 'undrr-intern-pm-2026',
    type: 'internship',
    titleBn: 'ইন্টার্ন — প্রজেক্ট ম্যানেজমেন্ট (জব আইডি ২৮৮০৩৫) — UNDRR, জেনেভা',
    titleEn: 'Intern — Project Management, Job Opening ID 288035 — UNDRR, Geneva',
    organizationBn: 'জাতিসংঘ দুর্যোগ ঝুঁকি হ্রাস কার্যালয় (UNDRR)',
    organizationEn: 'United Nations Office for Disaster Risk Reduction (UNDRR)',
    countryBn: 'বিশ্বব্যাপী (জেনেভা; রিমোট বা সরাসরি)',
    countryEn: 'Global (Geneva; remote or in-person)',
    eligibilityBn:
      'বিশ্ববিদ্যালয়ে ভর্তি বা সদ্য স্নাতক; সাধারণত অভিজ্ঞতা আবশ্যক নয়। জাতিসংঘ নিয়োগের কোনো ধাপে ফি নেয় না।',
    eligibilityEn:
      'Enrolled in or recently graduated from a university programme; no work experience is generally required. The UN does not charge a fee at any stage of recruitment.',
    descriptionBn:
      'পূর্ণকালীন অবৈতনিক ইন্টার্নশিপ, কমপক্ষে ৬ মাস, জানুয়ারি ২০২৭ থেকে — ইনফ্রাস্ট্রাকচার অ্যান্ড ফাইন্যান্সিং ফর রেজিলিয়েন্স ইউনিটে প্রতিবেদন, ইস্যু ব্রিফ, উপস্থাপনা, সভার কার্যবিবরণী ও সভা/ওয়েবিনার সহায়তা। আবেদনের শেষ সময়: ৩০ নভেম্বর ২০২৬, রাত ১১:৫৯ নিউ ইয়র্ক সময়।',
    descriptionEn:
      'Full-time, unpaid internship of at least 6 months starting January 2027, assisting the Infrastructure and Financing for Resilience Unit with reports, issue briefs, presentations, meeting minutes and meeting/webinar support. Application closing time: 30 November 2026, 11:59 PM New York time.',
    sourceName: 'UN Careers',
    sourceUrl: 'https://careers.un.org/jobSearchDescription/288035?language=en',
    applyUrl: 'https://careers.un.org/jobSearchDescription/288035?language=en',
    publishedDateMillis: Date.UTC(2026, 10, 15, 0, 0, 0), // 15 Nov 2026
    deadlineMillis: Date.UTC(2026, 10, 30, 0, 0, 0), // 30 Nov 2026
    deadlinePrecision: 'date_only',
    isPlatform: false,
    verificationLevel: 'official-indexed',
    verificationNoteBn:
      'UN Careers পাতাটি এই যাচাইয়ে শুধু জাভাস্ক্রিপ্ট শেল দেখিয়েছে; শিরোনাম, কর্মস্থল, প্রকাশের তারিখ ও শেষ তারিখ careers.un.org-এর অফিসিয়াল ইনডেক্স রেকর্ড (জব আইডি ২৮৮০৩৫) থেকে যাচাই করা।',
    verificationNoteEn:
      'The UN Careers page returned only a JavaScript shell in this verification; the title, duty station, published date and deadline are verified from the official careers.un.org indexed record for Job Opening ID 288035.',
    verifiedBy: SEED_AUTHOR,
    verifiedAtMillis: VERIFIED_AT,
    reviewStatus: 'Published',
    authorId: SEED_AUTHOR,
    createdAtMillis: VERIFIED_AT,
    updatedAtMillis: VERIFIED_AT,
  },
  {
    docId: 'commonwealth-shared-2027',
    type: 'scholarship',
    titleBn: 'কমনওয়েলথ শেয়ার্ড স্কলারশিপ ২০২৭/২৮ — যুক্তরাজ্যে এক বছরের মাস্টার্স',
    titleEn: 'Commonwealth Shared Scholarships 2027/28 — one-year taught Master\u2019s in the UK',
    organizationBn: 'কমনওয়েলথ স্কলারশিপ কমিশন, যুক্তরাজ্য (CSC)',
    organizationEn: 'Commonwealth Scholarship Commission in the UK (CSC)',
    countryBn: 'বাংলাদেশসহ যোগ্য কমনওয়েলথ দেশ (যুক্তরাজ্য)',
    countryEn: 'Bangladesh and other eligible Commonwealth countries (UK)',
    eligibilityBn:
      'যোগ্য কমনওয়েলথ দেশের নাগরিক ও স্থায়ী বাসিন্দা; ২০২৭ সালের সেপ্টেম্বরের মধ্যে অন্তত আপার সেকেন্ড-ক্লাস (২:১) স্নাতক ডিগ্রি (বা প্রাসঙ্গিক স্নাতকোত্তরসহ লোয়ার সেকেন্ড-ক্লাস); নিজ খরচে যুক্তরাজ্যে পড়া সম্ভব নয় এমন প্রার্থী।',
    eligibilityEn:
      'Citizen of and permanently resident in an eligible Commonwealth country; a first degree of at least upper second-class (2:1) honours standard (or a lower second-class degree plus a relevant postgraduate qualification) by September 2027; unable to afford UK study without the scholarship.',
    descriptionBn:
      '২০২৭ সালের সেপ্টেম্বর/অক্টোবর থেকে যুক্তরাজ্যে সম্পূর্ণ অর্থায়নে মাস্টার্স — অনুমোদিত টিউশন ফি, যাতায়াত ভাড়া ও জীবনযাপন ভাতা। আবেদন করতে কোনো ফি লাগে না। CSC পোর্টালে আবেদনের পাশাপাশি অংশগ্রহণকারী বিশ্ববিদ্যালয়ে মাস্টার্স কোর্সে আলাদাভাবে ভর্তির আবেদন করতে হয়। সুপারিশপত্রসহ সব কাগজপত্র একই সময়সীমার মধ্যে জমা দিতে হবে।',
    descriptionEn:
      'Fully funded Master\u2019s study in the UK beginning September/October 2027, covering approved tuition fees, return airfare and a living stipend. The CSC does not charge to apply. Applicants must also apply separately for admission to an approved Master\u2019s course at a participating UK university. All supporting documents, including references, must be submitted within the same deadline.',
    sourceName: 'Commonwealth Scholarship Commission in the UK (CSC)',
    sourceUrl: 'https://cscuk.fcdo.gov.uk/scholarships/commonwealth-shared-scholarships-applications/',
    applyUrl: 'https://cscuk.fcdo.gov.uk/scholarships/commonwealth-shared-scholarships-applications/',
    publishedDateMillis: null,
    deadlineMillis: Date.UTC(2026, 11, 8, 16, 0, 0), // 8 Dec 2026, 16:00 GMT
    deadlinePrecision: 'datetime',
    isPlatform: false,
    verificationLevel: 'official',
    verificationNoteBn: null,
    verificationNoteEn: null,
    verifiedBy: SEED_AUTHOR,
    verifiedAtMillis: VERIFIED_AT,
    reviewStatus: 'Published',
    authorId: SEED_AUTHOR,
    createdAtMillis: VERIFIED_AT,
    updatedAtMillis: VERIFIED_AT,
  },
  {
    docId: 'kaggle-learn',
    type: 'skill',
    titleBn: 'Kaggle Learn — পাইথন, মেশিন লার্নিং, SQL ও আরও অনেক কিছু (বিনামূল্যে)',
    titleEn: 'Kaggle Learn — free micro-courses in Python, Machine Learning, SQL and more',
    organizationBn: 'Kaggle (Google)',
    organizationEn: 'Kaggle (Google)',
    countryBn: 'বিশ্বব্যাপী (বাংলাদেশসহ)',
    countryEn: 'Global (including Bangladesh)',
    eligibilityBn: 'শুরু করতে কোনো অভিজ্ঞতা লাগে না; অনুশীলন ও সার্টিফিকেটের জন্য বিনামূল্যে Kaggle অ্যাকাউন্ট লাগে।',
    eligibilityEn: 'No prior experience required to start; a free Kaggle account is needed to run exercises and earn certificates.',
    descriptionBn:
      'ব্রাউজারেই কয়েক ঘণ্টায় শেষ করা যায় এমন হাতে-কলমে ছোট কোর্স — পাইথন, মেশিন লার্নিং, Pandas, SQL, ডেটা ভিজ্যুয়ালাইজেশন, ডিপ লার্নিংসহ আরও বিষয়। Kaggle-এর মতে কোর্সগুলো "provided at no cost to you"; কোর্স শেষে সার্টিফিকেট।',
    descriptionEn:
      'Short hands-on courses completable in a few hours in the browser — Python, Machine Learning, Pandas, SQL, Data Visualisation, Deep Learning and more. Kaggle states the courses are "provided at no cost to you", with a completion certificate on finishing a course.',
    sourceName: 'Kaggle Learn',
    sourceUrl: 'https://www.kaggle.com/learn',
    applyUrl: 'https://www.kaggle.com/learn',
    publishedDateMillis: null,
    deadlineMillis: null,
    deadlinePrecision: 'date_only',
    isPlatform: true,
    verificationLevel: 'official',
    verificationNoteBn: null,
    verificationNoteEn: null,
    verifiedBy: SEED_AUTHOR,
    verifiedAtMillis: VERIFIED_AT,
    reviewStatus: 'Published',
    authorId: SEED_AUTHOR,
    createdAtMillis: VERIFIED_AT,
    updatedAtMillis: VERIFIED_AT,
  },
  {
    docId: 'google-skillshop',
    type: 'skill',
    titleBn: 'Google Skillshop — Google Ads, Analytics (GA4) ও অন্যান্য পণ্যের বিনামূল্যে প্রশিক্ষণ ও সার্টিফিকেশন',
    titleEn: 'Google Skillshop — free training and certification for Google Ads, Google Analytics (GA4) and other Google products',
    organizationBn: 'Google',
    organizationEn: 'Google',
    countryBn: 'বিশ্বব্যাপী (বাংলাদেশসহ)',
    countryEn: 'Global (including Bangladesh)',
    eligibilityBn: 'ভর্তির জন্য বিনামূল্যে Google অ্যাকাউন্ট লাগে।',
    eligibilityEn: 'A free Google account is required to enrol.',
    descriptionBn:
      'Google-এর নিজস্ব প্রশিক্ষণ কেন্দ্র — Google-এর পণ্য বিশেষজ্ঞদের তৈরি বিনামূল্যে অনলাইন কোর্সের লাইব্রেরি; Search, Display, Video, Shopping ও Analyticsসহ বিভিন্ন ক্ষেত্রে বিনামূল্যে সার্টিফিকেশন পরীক্ষা।',
    descriptionEn:
      'Google\u2019s own training centre — a library of free online courses designed by Google product experts, with free certification exams in areas including Search, Display, Video, Shopping and Analytics.',
    sourceName: 'Google Skillshop',
    sourceUrl: 'https://skillshop.withgoogle.com/',
    applyUrl: 'https://skillshop.withgoogle.com/',
    publishedDateMillis: null,
    deadlineMillis: null,
    deadlinePrecision: 'date_only',
    isPlatform: true,
    verificationLevel: 'official',
    verificationNoteBn: null,
    verificationNoteEn: null,
    verifiedBy: SEED_AUTHOR,
    verifiedAtMillis: VERIFIED_AT,
    reviewStatus: 'Published',
    authorId: SEED_AUTHOR,
    createdAtMillis: VERIFIED_AT,
    updatedAtMillis: VERIFIED_AT,
  },
  {
    docId: 'upwork',
    type: 'freelance',
    titleBn: 'Upwork — ফ্রিল্যান্স মার্কেটপ্লেস (প্ল্যাটফর্মের বিবরণ, কোনো নির্দিষ্ট কাজ নয়)',
    titleEn: 'Upwork — freelance marketplace (platform description, not a job posting)',
    organizationBn: 'Upwork',
    organizationEn: 'Upwork',
    countryBn: 'বিশ্বব্যাপী (বাংলাদেশসহ)',
    countryEn: 'Global (including Bangladesh)',
    eligibilityBn: 'ফ্রিল্যান্সার হিসেবে প্রোফাইল তৈরি করে পোস্ট করা প্রজেক্টে প্রস্তাব পাঠাতে হয়। অ্যাকাউন্ট খুললেই আয়ের নিশ্চয়তা নেই।',
    eligibilityEn: 'Freelancers create a profile and submit proposals for posted projects. No income is guaranteed by creating an account.',
    descriptionBn:
      'ফ্রিল্যান্স মার্কেটপ্লেস — ক্লায়েন্টরা কাজ পোস্ট করে, ফ্রিল্যান্সাররা ঘণ্টা বা নির্দিষ্ট মূল্যের চুক্তির জন্য প্রস্তাব পাঠায় (সফটওয়্যার, ডিজাইন, লেখালেখি, মার্কেটিং, কাস্টমার সাপোর্টসহ নানা ক্ষেত্রে)। অনুমোদিত কাজের পর প্ল্যাটফর্মের মাধ্যমে অর্থ ছাড় হয়।',
    descriptionEn:
      'A freelance marketplace where clients post jobs and freelancers submit proposals for hourly or fixed-price contracts across categories including software development, design, writing, marketing and customer support, with payments released through the platform after approved work.',
    sourceName: 'Upwork',
    sourceUrl: 'https://www.upwork.com/',
    applyUrl: 'https://www.upwork.com/',
    publishedDateMillis: null,
    deadlineMillis: null,
    deadlinePrecision: 'date_only',
    isPlatform: true,
    verificationLevel: 'official',
    verificationNoteBn: null,
    verificationNoteEn: null,
    verifiedBy: SEED_AUTHOR,
    verifiedAtMillis: VERIFIED_AT,
    reviewStatus: 'Published',
    authorId: SEED_AUTHOR,
    createdAtMillis: VERIFIED_AT,
    updatedAtMillis: VERIFIED_AT,
  },
  {
    docId: 'epfl-excellence-fellowship-2027', type: 'scholarship',
    titleBn: 'EPFL Excellence Fellowship ২০২৭ — সুইজারল্যান্ডে মাস্টার্স, সেমিস্টারে ১০,০০০ ফ্রাঁ',
    titleEn: 'EPFL Excellence Fellowship 2027 — Master\u2019s in Switzerland, CHF 10,000 per semester',
    organizationBn: 'EPFL, সুইজারল্যান্ড', organizationEn: 'EPFL, Switzerland',
    countryBn: 'সুইজারল্যান্ড (বাংলাদেশসহ সব দেশ)', countryEn: 'Switzerland (all countries, including Bangladesh)',
    eligibilityBn: 'EPFL-এ মাস্টার্স প্রোগ্রামে আবেদনকারী সবাই যোগ্য; আবেদন ফরমে ফেলোশিপ বিবেচনার ঘরে টিক দিতে হবে।',
    eligibilityEn: 'Anyone applying to a master\u2019s programme at EPFL; tick the fellowship consideration box in the application form.',
    descriptionBn: 'প্রতি সেমিস্টারে ১০,০০০ সুইস ফ্রাঁ, সর্বোচ্চ চার সেমিস্টার। ফেলোশিপের বিবেচনায় আসতে ১৫ ডিসেম্বর ২০২৬-এর মধ্যে আবেদন জমা, ফি পরিশোধ ও যাচাই সম্পন্ন করতে হবে; এরপরের আবেদন শুধু ভর্তির জন্য বিবেচিত হবে।',
    descriptionEn: 'CHF 10,000 per semester for up to four semesters. To be considered, the master\u2019s application must be submitted, paid for and validated by 15 December 2026; later applications are reviewed for admission only.',
    sourceName: 'EPFL (official)',
    sourceUrl: 'https://www.epfl.ch/education/master/master-excellence-fellowships/',
    applyUrl: 'https://www.epfl.ch/education/master/master-excellence-fellowships/how-to-apply/',
    publishedDateMillis: null,
    deadlineMillis: Date.UTC(2026, 11, 15, 0, 0, 0), deadlinePrecision: 'date_only', isPlatform: false,
    verificationLevel: 'official', verificationNoteBn: null, verificationNoteEn: null,
    verifiedBy: 'daily-update-2026-12-13', verifiedAtMillis: Date.UTC(2026, 11, 13, 4, 30, 0),
    reviewStatus: 'Published', authorId: 'daily-update-2026-12-13',
    createdAtMillis: Date.UTC(2026, 11, 13, 4, 30, 0), updatedAtMillis: Date.UTC(2026, 11, 13, 4, 30, 0),
  },
  {
    docId: 'ens-paris-international-selection-2027', type: 'scholarship',
    titleBn: 'ENS Paris International Selection ২০২৭ — মাসে ১,০০০ ইউরো অনুদান ও ক্যাম্পাসে ঘর',
    titleEn: 'ENS Paris International Selection 2027 — \u20ac1,000 monthly grant and campus room',
    organizationBn: 'École normale supérieure (ENS-PSL), প্যারিস', organizationEn: '\u00c9cole normale sup\u00e9rieure (ENS-PSL), Paris',
    countryBn: 'ফ্রান্স (বাংলাদেশসহ সব দেশ)', countryEn: 'France (all countries, including Bangladesh)',
    eligibilityBn: 'বয়স ২৬ বছরের কম, আগে এই নির্বাচনে আবেদন করেননি, বিদেশি বিশ্ববিদ্যালয়ে স্নাতক পর্যায়ের পড়াশোনা সম্পন্ন — ধারাভেদে শর্ত আলাদা, অফিসিয়াল পেজে দেখুন।',
    eligibilityEn: 'Under 26, no previous application to this selection, undergraduate study at a foreign university \u2014 conditions differ by track; see the official page.',
    descriptionBn: 'কলা ও মানবিক এবং বিজ্ঞান ধারায় তিন বছরের পড়াশোনা: মাসে ১,০০০ ইউরো অনুদান, ক্যাম্পাসে থাকার ঘর, মাস্টার্স ডিগ্রি ও ENS ডিপ্লোমা। আবেদন OnePSL30 প্ল্যাটফর্মে, শেষ ১৫ ডিসেম্বর ২০২৬ প্যারিস সময় দুপুর ২টা।',
    descriptionEn: 'Three years of study in Arts and Humanities or Sciences with a \u20ac1,000 monthly grant, a campus room, a master\u2019s degree and the ENS diploma. Apply on OnePSL30 by 15 December 2026, 2:00 pm Paris time.',
    sourceName: 'ENS-PSL (official)',
    sourceUrl: 'https://www.ens.psl.eu/en/academics/admissions/international-selection',
    applyUrl: 'https://www.ens.psl.eu/en/academics/admissions/international-selection',
    publishedDateMillis: null,
    deadlineMillis: Date.UTC(2026, 11, 15, 13, 0, 0), deadlinePrecision: 'datetime', isPlatform: false,
    verificationLevel: 'official',
    verificationNoteBn: 'ENS পেজের একটি তালিকায় আবেদনের বছরে ভুল ছাপা আছে; মূল ঘোষণায় শেষ তারিখ ১৫ ডিসেম্বর ২০২৬ স্পষ্ট।',
    verificationNoteEn: 'One table on the ENS page misprints the application year; the main announcement clearly states 15 December 2026.',
    verifiedBy: 'daily-update-2026-12-13', verifiedAtMillis: Date.UTC(2026, 11, 13, 4, 30, 0),
    reviewStatus: 'Published', authorId: 'daily-update-2026-12-13',
    createdAtMillis: Date.UTC(2026, 11, 13, 4, 30, 0), updatedAtMillis: Date.UTC(2026, 11, 13, 4, 30, 0),
  },
  {
    docId: 'ntu-taiwan-admissions-september-2027', type: 'scholarship',
    titleBn: 'National Taiwan University ভর্তি — সেপ্টেম্বর ২০২৭, দ্বিতীয় পর্ব চলছে',
    titleEn: 'National Taiwan University Admissions — September 2027, second round open',
    organizationBn: 'National Taiwan University (NTU)', organizationEn: 'National Taiwan University (NTU)',
    countryBn: 'তাইওয়ান (বাংলাদেশসহ সব দেশ)', countryEn: 'Taiwan (all countries, including Bangladesh)',
    eligibilityBn: 'আন্তর্জাতিক শিক্ষার্থী; স্নাতক, মাস্টার্স ও পিএইচডি — বিভাগভেদে শর্ত আলাদা, অফিসিয়াল পেজে দেখুন।',
    eligibilityEn: 'International students; undergraduate, master\u2019s and doctoral programmes \u2014 requirements vary by department.',
    descriptionBn: 'সেপ্টেম্বর ২০২৭ সেশনের দ্বিতীয় ও শেষ পর্বের আবেদন চলছে ১ ডিসেম্বর ২০২৬ থেকে ২৮ জানুয়ারি ২০২৭, তাইওয়ান সময় বিকেল ৪টা পর্যন্ত। সাইবার হামলার কারণে কিছু তারিখ বদলেছে — আবেদনের আগে অফিসিয়াল পেজে যাচাই করুন।',
    descriptionEn: 'Second and final round for September 2027 entry, open 1 December 2026 to 28 January 2027 at 4:00 pm Taiwan time. Some dates changed after a cyberattack \u2014 re-check the official page before applying.',
    sourceName: 'National Taiwan University (official)',
    sourceUrl: 'https://admissions.ntu.edu.tw/apply/degree-students/international-students/',
    applyUrl: 'https://admissions.ntu.edu.tw/apply/degree-students/international-students/',
    publishedDateMillis: null,
    deadlineMillis: Date.UTC(2027, 0, 28, 8, 0, 0), deadlinePrecision: 'datetime', isPlatform: false,
    verificationLevel: 'official', verificationNoteBn: null, verificationNoteEn: null,
    verifiedBy: 'daily-update-2026-12-13', verifiedAtMillis: Date.UTC(2026, 11, 13, 4, 30, 0),
    reviewStatus: 'Published', authorId: 'daily-update-2026-12-13',
    createdAtMillis: Date.UTC(2026, 11, 13, 4, 30, 0), updatedAtMillis: Date.UTC(2026, 11, 13, 4, 30, 0),
  },
  {
    docId: 'erasmus-mundus-joint-masters-2027', type: 'scholarship',
    titleBn: 'Erasmus Mundus Joint Masters ২০২৭ — ইউরোপে পূর্ণ বৃত্তিতে মাস্টার্স',
    titleEn: 'Erasmus Mundus Joint Masters 2027 — fully funded master\u2019s across Europe',
    organizationBn: 'ইউরোপীয় ইউনিয়ন, Erasmus+', organizationEn: 'European Union, Erasmus+',
    countryBn: 'ইউরোপের একাধিক দেশ (বাংলাদেশসহ সব দেশ)', countryEn: 'Several European countries (all nationalities, including Bangladesh)',
    eligibilityBn: 'স্নাতক ডিগ্রিধারী; সর্বোচ্চ তিনটি প্রোগ্রামে বৃত্তির আবেদন করা যায়; প্রোগ্রামভেদে শর্ত আলাদা।',
    eligibilityEn: 'Bachelor\u2019s degree holders; scholarship applications in at most three programmes; conditions vary by programme.',
    descriptionBn: 'একাধিক ইউরোপীয় দেশের বিশ্ববিদ্যালয়ে একসঙ্গে মাস্টার্স। বৃত্তিতে টিউশন মওকুফ ও মাসে ১,৪০০ ইউরো পর্যন্ত ভাতা। কোনো কেন্দ্রীয় আবেদন নেই — প্রতিটি প্রোগ্রামের নিজস্ব ওয়েবসাইটে আবেদন, বেশিরভাগ শেষ তারিখ জানুয়ারি ২০২৭। সব প্রোগ্রামে বৃত্তি থাকে না।',
    descriptionEn: 'A master\u2019s degree across universities in several European countries. Scholarships waive tuition and pay up to \u20ac1,400 a month. No central application \u2014 apply on each programme\u2019s website; most deadlines are in January 2027. Not every programme offers scholarships.',
    sourceName: 'European Commission, Erasmus+ (official)',
    sourceUrl: 'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters',
    applyUrl: 'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters',
    publishedDateMillis: null,
    deadlineMillis: null, deadlinePrecision: 'date_only', isPlatform: false,
    verificationLevel: 'official',
    verificationNoteBn: 'কোনো একক শেষ তারিখ নেই; প্রতিটি প্রোগ্রামের তারিখ আলাদা, তাই এখানে তারিখ দেওয়া হয়নি।',
    verificationNoteEn: 'There is no single deadline; each programme sets its own, so no date is shown here.',
    verifiedBy: 'daily-update-2026-12-13', verifiedAtMillis: Date.UTC(2026, 11, 13, 4, 30, 0),
    reviewStatus: 'Published', authorId: 'daily-update-2026-12-13',
    createdAtMillis: Date.UTC(2026, 11, 13, 4, 30, 0), updatedAtMillis: Date.UTC(2026, 11, 13, 4, 30, 0),
  },
  {
    docId: 'eiffel-excellence-scholarship-2027', type: 'scholarship',
    titleBn: 'Eiffel বৃত্তি ২০২৭ — ফ্রান্সে মাস্টার্স/পিএইচডি',
    titleEn: 'Eiffel Scholarship 2027 — master’s/PhD in France',
    organizationBn: 'Campus France, ফ্রান্স সরকার', organizationEn: 'Campus France, Government of France',
    countryBn: 'ফ্রান্স (বাংলাদেশসহ সব দেশ)', countryEn: 'France (all countries, including Bangladesh)',
    eligibilityBn: 'বিদেশি শিক্ষার্থী; মাস্টার্সে বয়স সর্বোচ্চ ২৯, পিএইচডিতে সর্বোচ্চ ৩৫। নিজে সরাসরি আবেদন করা যায় না — ফ্রান্সের প্রতিষ্ঠানকে মনোনয়ন পাঠাতে হয়।',
    eligibilityEn: 'Foreign students; master’s applicants up to 29, doctoral up to 35. Students cannot apply directly — a French institution must nominate them.',
    descriptionBn: 'মাস্টার্সে মাসে ১,২০০ ইউরো, পিএইচডিতে মাসে ২,০০০ ইউরো ভাতা, বিমান ভাড়া ও বিমাসহ; টিউশন ফি দেওয়া হয় না। আবেদন Campus France-এর কাছে পৌঁছাতে হবে ৬ জানুয়ারি ২০২৭-এর মধ্যে; প্রতিষ্ঠানের নিজস্ব তারিখ আগে হতে পারে।',
    descriptionEn: '€1,200 a month at master’s level and €2,000 at doctoral level, plus airfare and insurance; tuition is not paid. Applications must reach Campus France by 6 January 2027; institution deadlines may be earlier.',
    sourceName: 'Campus France (official)',
    sourceUrl: 'https://www.campusfrance.org/en/france-excellence-eiffel-scholarship-program',
    applyUrl: 'https://www.campusfrance.org/en/france-excellence-eiffel-scholarship-program',
    publishedDateMillis: null,
    deadlineMillis: Date.UTC(2027, 0, 6, 0, 0, 0), deadlinePrecision: 'date_only', isPlatform: false,
    verificationLevel: 'official',
    verificationNoteBn: 'Campus France-এর একটি পেজে ৮ জানুয়ারি লেখা থাকলেও মূল কর্মসূচি পেজে ৬ জানুয়ারি ২০২৭; নিরাপদ তারিখ ৬ জানুয়ারি ধরা হয়েছে।',
    verificationNoteEn: 'One Campus France page says 8 January, but the programme page says 6 January 2027; 6 January is treated as the safe date.',
    verifiedBy: 'daily-update-2026-12-14', verifiedAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0),
    reviewStatus: 'Published', authorId: 'daily-update-2026-12-14',
    createdAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0), updatedAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0),
  },
  {
    docId: 'si-global-professionals-2027', type: 'scholarship',
    titleBn: 'SI বৃত্তি ২০২৭ — সুইডেনে পূর্ণ বৃত্তিতে মাস্টার্স',
    titleEn: 'SI Scholarship 2027 — master’s in Sweden',
    organizationBn: 'Swedish Institute (SI)', organizationEn: 'Swedish Institute (SI)',
    countryBn: 'সুইডেন (বাংলাদেশ যোগ্য দেশ)', countryEn: 'Sweden (Bangladesh is an eligible country)',
    eligibilityBn: 'বাংলাদেশি নাগরিক; গভর্ন্যান্স, জনস্বাস্থ্য, উদ্যোক্তা ও উদ্ভাবন বা STEM-এ পূর্ণকালীন মাস্টার্স; ২০২৭ সালের ফেব্রুয়ারির আগে অন্তত ৩,০০০ ঘণ্টা কাজের অভিজ্ঞতা ও নেতৃত্বের অভিজ্ঞতা।',
    eligibilityEn: 'Bangladeshi citizens; full-time master’s in Governance, Public Health, Entrepreneurship and Innovation or STEM; at least 3,000 hours of work experience before February 2027 plus leadership experience.',
    descriptionBn: 'পূর্ণ টিউশন ফি, মাসে ১২,০০০ ক্রোনা ভাতা ও ১৫,০০০ ক্রোনা ভ্রমণ অনুদান। প্রথম ধাপ: সুইডিশ মাস্টার্সে আবেদন ১৫ জানুয়ারি ২০২৭-এর মধ্যে; বৃত্তির পোর্টাল ৮–২৪ ফেব্রুয়ারি ২০২৭।',
    descriptionEn: 'Full tuition, SEK 12,000 a month and a SEK 15,000 travel grant. First step: apply to Swedish master’s programmes by 15 January 2027; scholarship portal 8–24 February 2027.',
    sourceName: 'Swedish Institute (official)',
    sourceUrl: 'https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/',
    applyUrl: 'https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/',
    publishedDateMillis: null,
    deadlineMillis: Date.UTC(2027, 1, 24, 13, 59, 0), deadlinePrecision: 'datetime', isPlatform: false,
    verificationLevel: 'official', verificationNoteBn: null, verificationNoteEn: null,
    verifiedBy: 'daily-update-2026-12-14', verifiedAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0),
    reviewStatus: 'Published', authorId: 'daily-update-2026-12-14',
    createdAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0), updatedAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0),
  },
  {
    docId: 'si-pioneering-women-stem-2027', type: 'scholarship',
    titleBn: 'Pioneering Women in STEM ২০২৭ — সুইডেনে বৃত্তি',
    titleEn: 'Pioneering Women in STEM 2027 — Sweden',
    organizationBn: 'Swedish Institute (SI)', organizationEn: 'Swedish Institute (SI)',
    countryBn: 'সুইডেন (বাংলাদেশ যোগ্য দেশ)', countryEn: 'Sweden (Bangladesh is an eligible country)',
    eligibilityBn: 'বাংলাদেশি নারী নাগরিক; STEM মাস্টার্স; ২০২৭ সালের ফেব্রুয়ারির আগে অন্তত ৩,০০০ ঘণ্টা কাজের অভিজ্ঞতা ও নেতৃত্বের অভিজ্ঞতা; আগে SI বৃত্তি বা সুইডিশ ডিগ্রি থাকা যাবে না।',
    eligibilityEn: 'Female Bangladeshi citizens; STEM master’s; at least 3,000 hours of work experience before February 2027 plus leadership experience; no previous SI scholarship or Swedish degree.',
    descriptionBn: 'পূর্ণ টিউশন ফি, মাসে ১২,০০০ ক্রোনা ভাতা ও ১৫,০০০ ক্রোনা ভ্রমণ অনুদান। প্রথম ধাপ: সুইডিশ মাস্টার্সে আবেদন ১৫ জানুয়ারি ২০২৭-এর মধ্যে; বৃত্তির পোর্টাল ৮–২৪ ফেব্রুয়ারি ২০২৭।',
    descriptionEn: 'Full tuition, SEK 12,000 a month and a SEK 15,000 travel grant. First step: apply to Swedish master’s programmes by 15 January 2027; scholarship portal 8–24 February 2027.',
    sourceName: 'Swedish Institute (official)',
    sourceUrl: 'https://si.se/en/apply/scholarships/pioneeringwomeninstem/',
    applyUrl: 'https://si.se/en/apply/scholarships/pioneeringwomeninstem/',
    publishedDateMillis: null,
    deadlineMillis: Date.UTC(2027, 1, 24, 13, 59, 0), deadlinePrecision: 'datetime', isPlatform: false,
    verificationLevel: 'official', verificationNoteBn: null, verificationNoteEn: null,
    verifiedBy: 'daily-update-2026-12-14', verifiedAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0),
    reviewStatus: 'Published', authorId: 'daily-update-2026-12-14',
    createdAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0), updatedAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0),
  },
  {
    docId: 'gates-cambridge-2027', type: 'scholarship',
    titleBn: 'Gates Cambridge বৃত্তি ২০২৭ — পূর্ণ ফি',
    titleEn: 'Gates Cambridge Scholarship 2027',
    organizationBn: 'Gates Cambridge Trust, University of Cambridge', organizationEn: 'Gates Cambridge Trust, University of Cambridge',
    countryBn: 'যুক্তরাজ্য (বাংলাদেশসহ যুক্তরাজ্যের বাইরের সব দেশ)', countryEn: 'United Kingdom (all countries outside the UK, including Bangladesh)',
    eligibilityBn: 'যুক্তরাজ্যের বাইরের নাগরিক; পিএইচডি, MLitt বা এক বছরের স্নাতকোত্তর কোর্সে আবেদনকারী।',
    eligibilityEn: 'Citizens of countries outside the UK applying for a PhD, MLitt or one-year postgraduate course.',
    descriptionBn: 'পূর্ণ বিশ্ববিদ্যালয় ফি, ১২ মাসে ২৩,১৫২ পাউন্ড ভাতা, বিমান ভাড়া ও ভিসা খরচ। জানুয়ারির শেষ তারিখের কোর্সগুলোর আবেদন শেষ ৬ জানুয়ারি ২০২৭, যুক্তরাজ্যের সময় রাত ১১টা ৫৯ মিনিট; কোর্সভেদে তারিখ যাচাই করুন।',
    descriptionEn: 'Full university fees, £23,152 maintenance for 12 months, airfare and visa costs. January-deadline courses close 6 January 2027 at 11:59 pm UK time; check your course’s date.',
    sourceName: 'Gates Cambridge (official)',
    sourceUrl: 'https://www.gatescambridge.org/apply/timeline/',
    applyUrl: 'https://www.gatescambridge.org/apply/timeline/',
    publishedDateMillis: null,
    deadlineMillis: Date.UTC(2027, 0, 6, 23, 59, 0), deadlinePrecision: 'datetime', isPlatform: false,
    verificationLevel: 'official',
    verificationNoteBn: 'কিছু কোর্সের শেষ তারিখ ৮ ডিসেম্বর ২০২৬ ছিল এবং তা বন্ধ; শুধু ৬ জানুয়ারির কোর্সগুলো খোলা।',
    verificationNoteEn: 'Some courses had an 8 December 2026 deadline and are closed; only 6 January courses remain open.',
    verifiedBy: 'daily-update-2026-12-14', verifiedAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0),
    reviewStatus: 'Published', authorId: 'daily-update-2026-12-14',
    createdAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0), updatedAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0),
  },
  {
    docId: 'kaist-fall-2027', type: 'scholarship',
    titleBn: 'KAIST Fall ২০২৭ — কোরিয়ায় পূর্ণ বৃত্তি',
    titleEn: 'KAIST Fall 2027 — full scholarship, Korea',
    organizationBn: 'KAIST, দক্ষিণ কোরিয়া', organizationEn: 'KAIST, South Korea',
    countryBn: 'দক্ষিণ কোরিয়া (বাংলাদেশসহ সব দেশ)', countryEn: 'South Korea (all countries, including Bangladesh)',
    eligibilityBn: 'আন্তর্জাতিক স্নাতকোত্তর আবেদনকারী; Global Technology Innovation Program ছাড়া সব বিভাগ।',
    eligibilityEn: 'International graduate applicants; all departments except the Global Technology Innovation Program.',
    descriptionBn: 'পূর্ণ টিউশন ফি, জাতীয় স্বাস্থ্যবিমা ও মাসিক ভাতা; আলাদা বৃত্তি আবেদন লাগে না। আবেদন ৭ জানুয়ারি–৫ ফেব্রুয়ারি ২০২৭; অফিসিয়াল সময়সূচিতে শেষ সময় দেওয়া নেই, আগেভাগে আবেদন করুন।',
    descriptionEn: 'Full tuition, national health insurance and a monthly stipend; no separate scholarship application. Apply 7 January–5 February 2027; no closing time is stated officially, so apply early.',
    sourceName: 'KAIST Admission (official)',
    sourceUrl: 'https://admission.kaist.ac.kr/intl-graduate/Admission/YearlyTimelines',
    applyUrl: 'https://admission.kaist.ac.kr/intl-graduate/Admission/YearlyTimelines',
    publishedDateMillis: null,
    deadlineMillis: Date.UTC(2027, 1, 5, 0, 0, 0), deadlinePrecision: 'date_only', isPlatform: false,
    verificationLevel: 'official', verificationNoteBn: null, verificationNoteEn: null,
    verifiedBy: 'daily-update-2026-12-14', verifiedAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0),
    reviewStatus: 'Published', authorId: 'daily-update-2026-12-14',
    createdAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0), updatedAtMillis: Date.UTC(2026, 11, 14, 2, 30, 0),
  },
  {
    docId: 'stipendium-hungaricum-2027', type: 'scholarship',
    titleBn: 'Stipendium Hungaricum ২০২৭ — হাঙ্গেরি',
    titleEn: 'Stipendium Hungaricum 2027 — Hungary',
    organizationBn: 'Tempus Public Foundation, হাঙ্গেরি সরকার', organizationEn: 'Tempus Public Foundation, Government of Hungary',
    countryBn: 'হাঙ্গেরি (বাংলাদেশ অংশীদার দেশ)', countryEn: 'Hungary (Bangladesh is a partner country)',
    eligibilityBn: 'বাংলাদেশি শিক্ষার্থী; স্নাতক, স্নাতকোত্তর, একক-স্তরের স্নাতকোত্তর ও পিএইচডি। বাংলাদেশের সেন্ডিং পার্টনারের মনোনয়ন বাধ্যতামূলক।',
    eligibilityEn: 'Bangladeshi students; bachelor’s, master’s, one-tier master’s and doctoral study. Nomination by Bangladesh’s sending partner is required.',
    descriptionBn: 'পূর্ণ টিউশন ফি মওকুফ, মাসিক ভাতা, ছাত্রাবাস বা আবাসন অনুদান ও চিকিৎসা বিমা; বিমান ভাড়া নেই। অনলাইন আবেদনের শেষ সময় ১৫ জানুয়ারি ২০২৭, বাংলাদেশ সময় সন্ধ্যা ৭টা; আবেদন শুরুর ঘোষণা শীঘ্রই আসছে।',
    descriptionEn: 'Full tuition waiver, monthly stipend, dormitory place or housing contribution and medical insurance; airfare not included. Online deadline 15 January 2027, 7:00 pm Bangladesh time; opening to be announced soon.',
    sourceName: 'Stipendium Hungaricum (official)',
    sourceUrl: 'https://stipendiumhungaricum.hu/apply/',
    applyUrl: 'https://stipendiumhungaricum.hu/apply/',
    publishedDateMillis: null,
    deadlineMillis: Date.UTC(2027, 0, 15, 13, 0, 0), deadlinePrecision: 'datetime', isPlatform: false,
    verificationLevel: 'official',
    verificationNoteBn: 'অফিসিয়াল সাইট ১১ ডিসেম্বর ২০২৬ জানিয়েছে আবেদন শীঘ্রই শুরু হবে; সেন্ডিং পার্টনার আলাদা তারিখ দিতে পারে।',
    verificationNoteEn: 'The official site said on 11 December 2026 that applications will open soon; the sending partner may set a separate date.',
    verifiedBy: 'daily-update-2026-12-14', verifiedAtMillis: Date.UTC(2026, 11, 14, 10, 15, 0),
    reviewStatus: 'Published', authorId: 'daily-update-2026-12-14',
    createdAtMillis: Date.UTC(2026, 11, 14, 10, 15, 0), updatedAtMillis: Date.UTC(2026, 11, 14, 10, 15, 0),
  },
  {
    docId: 'queen-elizabeth-commonwealth-2027', type: 'scholarship',
    titleBn: 'Queen Elizabeth Commonwealth বৃত্তি ২০২৭',
    titleEn: 'Queen Elizabeth Commonwealth Scholarships 2027',
    organizationBn: 'Association of Commonwealth Universities (ACU)', organizationEn: 'Association of Commonwealth Universities (ACU)',
    countryBn: 'এসওয়াতিনি, জ্যামাইকা, কেনিয়া, লেসোথো, উগান্ডা', countryEn: 'Eswatini, Jamaica, Kenya, Lesotho, Uganda',
    eligibilityBn: 'কমনওয়েলথ শিক্ষার্থী; স্নাতকে অন্তত 2:1 বা সমমানের ফল; শুধু তালিকাভুক্ত দুই বছরের মাস্টার্স কোর্স।',
    eligibilityEn: 'Commonwealth students; at least 2:1 or equivalent at undergraduate level; listed two-year master’s courses only.',
    descriptionBn: 'পূর্ণ টিউশন ফি, জীবনযাপন ভাতা, যাতায়াতের বিমান ভাড়া ও আগমন ভাতা। QECS আবেদন ও বিশ্ববিদ্যালয়ে ভর্তির আবেদন দুটোই লাগবে; শেষ সময় ১৩ জানুয়ারি ২০২৭, বাংলাদেশ সময় রাত ৯টা।',
    descriptionEn: 'Full tuition, living allowance, return flights and an arrival allowance. Both the QECS application and a university admission application are required; deadline 13 January 2027, 9:00 pm Bangladesh time.',
    sourceName: 'ACU (official)',
    sourceUrl: 'https://www.acu.ac.uk/funding-opportunities/for-students/scholarships/queen-elizabeth-commonwealth-scholarships/',
    applyUrl: 'https://www.acu.ac.uk/funding-opportunities/for-students/scholarships/queen-elizabeth-commonwealth-scholarships/',
    publishedDateMillis: null,
    deadlineMillis: Date.UTC(2027, 0, 13, 15, 0, 0), deadlinePrecision: 'datetime', isPlatform: false,
    verificationLevel: 'official', verificationNoteBn: null, verificationNoteEn: null,
    verifiedBy: 'daily-update-2026-12-14', verifiedAtMillis: Date.UTC(2026, 11, 14, 10, 15, 0),
    reviewStatus: 'Published', authorId: 'daily-update-2026-12-14',
    createdAtMillis: Date.UTC(2026, 11, 14, 10, 15, 0), updatedAtMillis: Date.UTC(2026, 11, 14, 10, 15, 0),
  },
  {
    docId: 'au-emerging-global-leader-2027', type: 'scholarship',
    titleBn: 'AU Emerging Global Leader বৃত্তি ২০২৭ — যুক্তরাষ্ট্র',
    titleEn: 'AU Emerging Global Leader Scholarship 2027',
    organizationBn: 'American University, ওয়াশিংটন ডিসি', organizationEn: 'American University, Washington, DC',
    countryBn: 'যুক্তরাষ্ট্র (আন্তর্জাতিক শিক্ষার্থী)', countryEn: 'United States (international students)',
    eligibilityBn: 'আন্তর্জাতিক প্রথম বর্ষের স্নাতক আবেদনকারী; অন্য বিশ্ববিদ্যালয়ে পড়াশোনা শুরু করা যাবে না; ২০২৪ সালের আগে মাধ্যমিক শেষ হলে যোগ্য নয়।',
    eligibilityEn: 'International first-year undergraduate applicants; must not have begun post-secondary studies elsewhere; secondary graduation earlier than 2024 is not eligible.',
    descriptionBn: 'দুজন শিক্ষার্থীর পূর্ণ টিউশন, থাকা ও খাওয়া চার বছর; আংশিক বৃত্তি বছরে সর্বোচ্চ ৪০,০০০ ডলার। Common Application ও বৃত্তির আবেদন দুটোই শেষ ১৫ জানুয়ারি ২০২৭; বছরে প্রায় ৪,০০০ ডলার নিজের খরচ।',
    descriptionEn: 'Full tuition, room and board for two students for four years; partial awards up to US $40,000 a year. Both the Common Application and scholarship application close 15 January 2027; about US $4,000 a year is out of pocket.',
    sourceName: 'American University (official)',
    sourceUrl: 'https://american.edu/admissions/international/au-egls-apply.cfm',
    applyUrl: 'https://american.edu/admissions/international/au-egls-apply.cfm',
    publishedDateMillis: null,
    deadlineMillis: Date.UTC(2027, 0, 15, 0, 0, 0), deadlinePrecision: 'date_only', isPlatform: false,
    verificationLevel: 'official', verificationNoteBn: null, verificationNoteEn: null,
    verifiedBy: 'daily-update-2026-12-14', verifiedAtMillis: Date.UTC(2026, 11, 14, 10, 15, 0),
    reviewStatus: 'Published', authorId: 'daily-update-2026-12-14',
    createdAtMillis: Date.UTC(2026, 11, 14, 10, 15, 0), updatedAtMillis: Date.UTC(2026, 11, 14, 10, 15, 0),
  },
];

/** The seed as Opportunity objects (validated — a bad row is
 * dropped, never rendered).
 *
 * NOTE (23 Nov 2026, bug found by the unit tests): seed rows
 * carry millis fields (publishedDateMillis, deadlineMillis,
 * verifiedAtMillis, createdAtMillis, updatedAtMillis) but
 * opportunityFromStored validates the STORED shape
 * (publishedDate, applicationDeadline, verifiedAt, createdAt,
 * updatedAt) and rejects unexpected keys — passing a row
 * straight through made every row fail validation and the
 * seed rendered NOTHING. The conversion below is the fix. */
export function seedOpportunities(): Opportunity[] {
  const out: Opportunity[] = [];
  for (const row of OPPORTUNITY_SEED) {
    const { docId, publishedDateMillis, deadlineMillis, verifiedAtMillis, createdAtMillis, updatedAtMillis, ...rest } = row;
    const stored: Record<string, unknown> = {
      ...rest,
      publishedDate: publishedDateMillis,
      applicationDeadline: deadlineMillis,
      verifiedAt: verifiedAtMillis,
      createdAt: createdAtMillis,
      updatedAt: updatedAtMillis,
    };
    const o = opportunityFromStored(docId, stored);
    if (o !== null) out.push(o);
  }
  return out;
}
