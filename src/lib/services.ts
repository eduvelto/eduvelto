// Eduvelto — Bangladesh Services hub ("সেবা") data (3 Dec 2026).
//
// Static data only — zero Firestore reads, no login, no collection,
// so NO firestore.rules change is needed (rules headroom is tight).
// Services updates land via deploys, never via Firestore writes.
//
// The hub lists the 50 things Bangladeshi people search for most
// (composite of SEOptimer Top-500 Bangladesh volumes + Google Year
// in Search 2025 + Nov 2026 trending; see
// render-check-2026-12-03-services-hub/top-50-bangladesh-searches.md).
// Gambling and adult names were deliberately excluded from that list.
// Every entry is kept SEPARATELY — a service either has its own
// Eduvelto guide page, links to an existing Eduvelto tool/section,
// or links out to the official site. Nothing is rebuilt twice.
//
// HONEST LIMIT (binding): real government transactions happen ONLY
// on the official portal (own login / biometrics / payment) —
// Eduvelto never processes them and never claims to. Guide pages
// do the preparation on-site (steps, documents, fees) and deep-link
// to the exact official page. Every official link, fee and document
// list below was live-checked against the real official site on
// 3 Dec 2026; where a figure could only be reported (not read off
// the official page), the page says so instead of guessing.
//
// No displayed counts (owner no-numbers rule, 1 Dec 2026): the hub
// never prints how many services it holds, and ranks are ordering
// only — they are NOT shown on the page.

export type ServiceCategory = 'government' | 'private' | 'emergency';

/** How a hub entry resolves. */
export type ServiceKind = 'guide' | 'tool' | 'internal' | 'external';

export interface ServiceHubItem {
  /** Top-50 order (ordering only — never displayed). */
  rank: number;
  nameBn: string;
  nameEn: string;
  descBn: string;
  descEn: string;
  category: ServiceCategory;
  kind: ServiceKind;
  /** Internal Eduvelto route (guide/tool/section) or official external URL. */
  href: string;
  /** True for links that leave eduvelto.com. */
  external?: boolean;
}

export interface ServiceGuideLink {
  labelBn: string;
  labelEn: string;
  url: string;
}

export interface ServiceRelatedTool {
  slug: string;
  labelBn: string;
  labelEn: string;
}

export interface ServiceGuide {
  slug: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  category: ServiceCategory;
  stepsBn: string[];
  stepsEn: string[];
  documentsBn: string[];
  documentsEn: string[];
  /** One line per fee — a full sentence (label + amount, or "varies"). */
  feesBn: string[];
  feesEn: string[];
  officialLinks: ServiceGuideLink[];
  relatedTools: ServiceRelatedTool[];
  /** Date the facts were checked against the official source. */
  verifiedDate: string;
  /** What is reported (not read off the official page) — shown on the page. */
  sourceNoteBn: string;
  sourceNoteEn: string;
}

export const SERVICES_HUB_PATH = '/services';

export function servicePath(slug: string): string {
  return `${SERVICES_HUB_PATH}/${slug}`;
}

export const SERVICE_HUB_ITEMS: ServiceHubItem[] = [
  {
    rank: 1,
    nameBn: 'ইউটিউব',
    nameEn: 'YouTube',
    descBn: 'ভিডিও দেখা ও আপলোডের সবচেয়ে বড় প্ল্যাটফর্ম।',
    descEn: 'The biggest platform for watching and uploading videos.',
    category: 'private',
    kind: 'external',
    href: 'https://www.youtube.com',
    external: true,
  },
  {
    rank: 2,
    nameBn: 'আবহাওয়া',
    nameEn: 'Weather',
    descBn: 'ঢাকাসহ যেকোনো শহরের বর্তমান আবহাওয়া ও সাত দিনের পূর্বাভাস।',
    descEn: 'Current weather and a 7-day forecast for Dhaka and any city.',
    category: 'private',
    kind: 'tool',
    href: '/tools/weather',
  },
  {
    rank: 3,
    nameBn: 'ChatGPT',
    nameEn: 'ChatGPT',
    descBn: 'এআই চ্যাটবট — প্রশ্নের উত্তর, লেখা ও হিসাবের সহায়তা।',
    descEn: 'AI chatbot — answers, writing and calculation help.',
    category: 'private',
    kind: 'external',
    href: 'https://chatgpt.com',
    external: true,
  },
  {
    rank: 4,
    nameBn: 'ইংরেজি থেকে বাংলা অনুবাদ',
    nameEn: 'English to Bangla Translation',
    descBn: 'ইংরেজি বাক্য বাংলায় অনুবাদ করুন — বিনামূল্যে।',
    descEn: 'Translate English sentences into Bangla — free.',
    category: 'private',
    kind: 'tool',
    href: '/tools/translate',
  },
  {
    rank: 5,
    nameBn: 'ফেসবুক',
    nameEn: 'Facebook',
    descBn: 'বন্ধু, পরিবার ও পেজের সাথে যুক্ত থাকার সামাজিক মাধ্যম।',
    descEn: 'The social network for friends, family and pages.',
    category: 'private',
    kind: 'external',
    href: 'https://www.facebook.com',
    external: true,
  },
  {
    rank: 7,
    nameBn: 'গুগল ট্রান্সলেট',
    nameEn: 'Google Translate',
    descBn: 'ইংরেজি-বাংলা অনুবাদের জন্য Eduvelto-র অনুবাদ টুল।',
    descEn: 'Eduvelto’s translate tool for English–Bangla translation.',
    category: 'private',
    kind: 'tool',
    href: '/tools/translate',
  },
  {
    rank: 8,
    nameBn: 'ইনস্টাগ্রাম',
    nameEn: 'Instagram',
    descBn: 'ছবি ও ছোট ভিডিও শেয়ার করার প্ল্যাটফর্ম।',
    descEn: 'The platform for sharing photos and short videos.',
    category: 'private',
    kind: 'external',
    href: 'https://www.instagram.com',
    external: true,
  },
  {
    rank: 9,
    nameBn: 'টিকটক',
    nameEn: 'TikTok',
    descBn: 'ছোট ভিডিও দেখা ও বানানোর প্ল্যাটফর্ম।',
    descEn: 'The platform for watching and making short videos.',
    category: 'private',
    kind: 'external',
    href: 'https://www.tiktok.com',
    external: true,
  },
  {
    rank: 10,
    nameBn: 'হোয়াটসঅ্যাপ',
    nameEn: 'WhatsApp',
    descBn: 'মেসেজ, কল ও ভয়েস নোটের সবচেয়ে ব্যবহৃত অ্যাপ।',
    descEn: 'The most-used app for messages, calls and voice notes.',
    category: 'private',
    kind: 'external',
    href: 'https://www.whatsapp.com',
    external: true,
  },
  {
    rank: 11,
    nameBn: 'জিমেইল',
    nameEn: 'Gmail',
    descBn: 'গুগলের বিনামূল্যের ইমেইল সেবা।',
    descEn: 'Google’s free email service.',
    category: 'private',
    kind: 'external',
    href: 'https://mail.google.com',
    external: true,
  },
  {
    rank: 12,
    nameBn: 'প্রথম আলো / খবর',
    nameEn: 'Prothom Alo / News',
    descBn: 'শিক্ষা, পরীক্ষা ও ভর্তির খবর — Eduvelto নিউজ।',
    descEn: 'Education, exam and admission news — Eduvelto News.',
    category: 'private',
    kind: 'internal',
    href: '/news',
  },
  {
    rank: 13,
    nameBn: 'জমির খতিয়ান / নামজারি',
    nameEn: 'Land Khatian & Mutation',
    descBn: 'খতিয়ান দেখা ও নামজারি (মিউটেশন) আবেদনের ধাপ, কাগজ ও ফি।',
    descEn: 'Steps, documents and fees for khatian lookup and mutation applications.',
    category: 'government',
    kind: 'guide',
    href: '/services/khatian-namjari',
  },
  {
    rank: 16,
    nameBn: 'Gemini / AI',
    nameEn: 'Gemini / AI',
    descBn: 'গুগলের এআই সহকারী — প্রশ্নের উত্তর ও লেখার সহায়তা।',
    descEn: 'Google’s AI assistant — answers and writing help.',
    category: 'private',
    kind: 'external',
    href: 'https://gemini.google.com',
    external: true,
  },
  {
    rank: 17,
    nameBn: 'সরকারি চাকরির সার্কুলার',
    nameEn: 'Government Job Circulars',
    descBn: 'বিসিএসসহ সরকারি চাকরির বিজ্ঞপ্তি পাওয়ার অফিসিয়াল পোর্টাল।',
    descEn: 'Official portals for BCS and other government job circulars.',
    category: 'government',
    kind: 'tool',
    href: '/tools/job-circular-links',
  },
  {
    rank: 18,
    nameBn: 'NID সংশোধন',
    nameEn: 'NID Correction',
    descBn: 'জাতীয় পরিচয়পত্রের ভুল সংশোধনের ধাপ, কাগজ ও ফি।',
    descEn: 'Steps, documents and fees for correcting your National ID card.',
    category: 'government',
    kind: 'guide',
    href: '/services/nid-correction',
  },
  {
    rank: 19,
    nameBn: 'ই-পাসপোর্ট',
    nameEn: 'e-Passport',
    descBn: 'ই-পাসপোর্ট আবেদনের ধাপ, কাগজ ও ফি — ফি ক্যালকুলেটরসহ।',
    descEn: 'Steps, documents and fees for e-passport applications — with a fee calculator.',
    category: 'government',
    kind: 'guide',
    href: '/services/e-passport-guide',
  },
  {
    rank: 20,
    nameBn: 'জন্ম নিবন্ধন',
    nameEn: 'Birth Registration',
    descBn: 'জন্ম নিবন্ধন আবেদনের ধাপ, কাগজ ও ফি।',
    descEn: 'Steps, documents and fees for birth registration.',
    category: 'government',
    kind: 'guide',
    href: '/services/birth-registration',
  },
  {
    rank: 21,
    nameBn: 'SSC/HSC রেজাল্ট',
    nameEn: 'SSC/HSC Results',
    descBn: 'এসএসসি ও এইচএসসি ফলাফল দেখার অফিসিয়াল লিংক।',
    descEn: 'Official links for SSC and HSC results.',
    category: 'government',
    kind: 'tool',
    href: '/tools/results-hub',
  },
  {
    rank: 22,
    nameBn: 'ট্রেনের টিকিট',
    nameEn: 'Train Tickets',
    descBn: 'বাংলাদেশ রেলওয়ের ই-টিকিট কেনার ধাপ ও ফেরতের নিয়ম।',
    descEn: 'Steps for buying Bangladesh Railway e-tickets and the refund rules.',
    category: 'government',
    kind: 'guide',
    href: '/services/train-ticket',
  },
  {
    rank: 23,
    nameBn: 'ড্রাইভিং লাইসেন্স',
    nameEn: 'Driving Licence',
    descBn: 'লার্নার থেকে স্মার্ট কার্ড — ধাপ, কাগজ ও ফি।',
    descEn: 'From learner to smart card — steps, documents and fees.',
    category: 'government',
    kind: 'guide',
    href: '/services/driving-licence-guide',
  },
  {
    rank: 24,
    nameBn: 'ইনকাম ট্যাক্স রিটার্ন / e-TIN',
    nameEn: 'Income Tax Return / e-TIN',
    descBn: 'বার্ষিক আয়ের আনুমানিক আয়কর হিসাব করুন।',
    descEn: 'Work out an estimate of your yearly income tax.',
    category: 'government',
    kind: 'tool',
    href: '/tools/income-tax-calculator',
  },
  {
    rank: 25,
    nameBn: 'বিকাশ / নগদ',
    nameEn: 'bKash / Nagad',
    descBn: 'ক্যাশ আউট চার্জ হিসাব করুন — হার আপনি বসাবেন।',
    descEn: 'Work out cash-out charges — you enter the rate.',
    category: 'private',
    kind: 'tool',
    href: '/tools/bkash-nagad-calculator',
  },
  {
    rank: 29,
    nameBn: 'মোবাইল ফোনের দাম',
    nameEn: 'Mobile Phone Prices',
    descBn: 'বাজেট অনুযায়ী কেমন ফোন দেখবেন — দাম ছাড়া নির্দেশিকা।',
    descEn: 'What phone specs to look for at your budget — a guide without prices.',
    category: 'private',
    kind: 'tool',
    href: '/tools/mobile-budget-picker',
  },
  {
    rank: 30,
    nameBn: 'ডিমের দাম / বাজারের দাম',
    nameEn: 'Egg & Bazar Prices',
    descBn: 'আজকের দাম বসিয়ে সাপ্তাহিক বাজারের মোট খরচ হিসাব করুন।',
    descEn: 'Enter today’s prices and work out the weekly bazar total.',
    category: 'private',
    kind: 'tool',
    href: '/tools/bazar-budget-calculator',
  },
  {
    rank: 31,
    nameBn: 'ভূমি উন্নয়ন কর',
    nameEn: 'Land Development Tax',
    descBn: 'অনলাইনে খাজনা দেওয়ার ধাপ — কর ক্যালকুলেটরসহ।',
    descEn: 'Steps for paying land tax online — with a tax calculator.',
    category: 'government',
    kind: 'guide',
    href: '/services/land-tax-guide',
  },
  {
    rank: 32,
    nameBn: 'পুলিশ ক্লিয়ারেন্স',
    nameEn: 'Police Clearance',
    descBn: 'পুলিশ ক্লিয়ারেন্স সার্টিফিকেট আবেদনের ধাপ, কাগজ ও ফি।',
    descEn: 'Steps, documents and fees for a police clearance certificate.',
    category: 'government',
    kind: 'guide',
    href: '/services/police-clearance',
  },
  {
    rank: 33,
    nameBn: 'ট্রেড লাইসেন্স',
    nameEn: 'Trade Licence',
    descBn: 'ব্যবসার ট্রেড লাইসেন্স নেওয়ার ধাপ ও কাগজপত্র।',
    descEn: 'Steps and documents for getting a business trade licence.',
    category: 'government',
    kind: 'guide',
    href: '/services/trade-licence',
  },
  {
    rank: 34,
    nameBn: 'myGov',
    nameEn: 'myGov',
    descBn: 'এক ঠিকানায় সরকারি সেবায় আবেদন — myGov ব্যবহারের নির্দেশিকা।',
    descEn: 'Apply for government services from one place — a myGov guide.',
    category: 'government',
    kind: 'guide',
    href: '/services/mygov-guide',
  },
  {
    rank: 35,
    nameBn: 'জার্মানি স্টুডেন্ট ভিসা',
    nameEn: 'Germany Student Visa',
    descBn: 'জার্মানিতে পড়তে যাওয়ার ভিসা — ব্লকড অ্যাকাউন্ট, কাগজ ও ধাপ।',
    descEn: 'Student visa for Germany — blocked account, documents and steps.',
    category: 'private',
    kind: 'guide',
    href: '/services/germany-student-visa',
  },
  {
    rank: 36,
    nameBn: 'বিমান টিকিট',
    nameEn: 'Flight Tickets',
    descBn: 'ফ্লাইটের টিকিট কেনার আগে যা জানা দরকার — নির্দেশিকা।',
    descEn: 'What to know before buying a flight ticket — a guide.',
    category: 'private',
    kind: 'guide',
    href: '/services/flight-ticket',
  },
  {
    rank: 41,
    nameBn: 'আমার IP অ্যাড্রেস',
    nameEn: 'My IP Address',
    descBn: 'আপনার পাবলিক আইপি ঠিকানা ও আনুমানিক অবস্থান দেখুন।',
    descEn: 'See your public IP address and approximate location.',
    category: 'private',
    kind: 'tool',
    href: '/tools/ip-checker',
  },
  {
    rank: 42,
    nameBn: 'অনলাইন শপিং',
    nameEn: 'Online Shopping',
    descBn: 'নিরাপদে অনলাইনে কেনাকাটার নির্দেশিকা — প্রতারণা এড়ানোর উপায়।',
    descEn: 'A guide to safe online shopping — how to avoid fraud.',
    category: 'private',
    kind: 'guide',
    href: '/services/online-shopping',
  },
  {
    rank: 43,
    nameBn: 'ডলার / রেমিট্যান্স রেট',
    nameEn: 'Dollar & Remittance Rate',
    descBn: 'বিদেশ থেকে টাকা পাঠালে কত পাবেন — রেট আপনি বসাবেন।',
    descEn: 'How much you will receive on remittance — you enter the rate.',
    category: 'private',
    kind: 'tool',
    href: '/tools/currency-remittance-calculator',
  },
  {
    rank: 44,
    nameBn: 'বিদ্যুৎ / গ্যাস / পানি বিল',
    nameEn: 'Electricity, Gas & Water Bills',
    descBn: 'বিল হিসাব ও অনলাইনে দেওয়ার নির্দেশিকা।',
    descEn: 'A guide to working out bills and paying them online.',
    category: 'private',
    kind: 'guide',
    href: '/services/utility-bills',
  },
  {
    rank: 45,
    nameBn: 'ডাক্তার / হাসপাতাল',
    nameEn: 'Doctor & Hospital',
    descBn: 'জরুরি নম্বর ৯৯৯, সরকারি হাসপাতাল ও ডাক্তার খোঁজার উপায়।',
    descEn: 'Emergency number 999, government hospitals and how to find a doctor.',
    category: 'emergency',
    kind: 'guide',
    href: '/services/doctor-hospital',
  },
  {
    rank: 46,
    nameBn: 'ভাতা',
    nameEn: 'Allowances',
    descBn: 'বয়স্ক, বিধবা ও প্রতিবন্ধী ভাতা — যোগ্যতা, টাকা ও আবেদন।',
    descEn: 'Old-age, widow and disability allowances — eligibility, amount and application.',
    category: 'government',
    kind: 'guide',
    href: '/services/bhata-allowance',
  },
  {
    rank: 47,
    nameBn: 'ভিসা চেক',
    nameEn: 'Visa Check',
    descBn: 'ভিসা ও বিএমইটি ক্লিয়ারেন্সের অবস্থা যাচাইয়ের উপায়।',
    descEn: 'How to check visa and BMET clearance status.',
    category: 'government',
    kind: 'guide',
    href: '/services/visa-check',
  },
  {
    rank: 48,
    nameBn: 'মৌজা ম্যাপ / জমির দলিল',
    nameEn: 'Mouza Map & Land Deed',
    descBn: 'মৌজা ম্যাপ ও দলিলের কপি পাওয়ার উপায়।',
    descEn: 'How to get a mouza map and a certified deed copy.',
    category: 'government',
    kind: 'guide',
    href: '/services/mouza-map-deed',
  },
  {
    rank: 49,
    nameBn: 'বিশ্ববিদ্যালয় ভর্তি / অ্যাডমিশন',
    nameEn: 'University Admission',
    descBn: 'ভর্তি পরীক্ষার প্রস্তুতি, ম্যাপ ও প্রশ্নব্যাংক।',
    descEn: 'Admission test preparation, map and question bank.',
    category: 'government',
    kind: 'internal',
    href: '/admissions',
  },
  {
    rank: 50,
    nameBn: 'খালেদা জিয়া / রাজনীতির খবর',
    nameEn: 'Khaleda Zia / Politics News',
    descBn: 'রাজনীতি ও দেশের খবর — Eduvelto নিউজ।',
    descEn: 'Politics and national news — Eduvelto News.',
    category: 'private',
    kind: 'internal',
    href: '/news',
  },
  {
    // Added 15 Dec 2026 (owner SEO order): government school
    // admission 2027 was searched on the site; guide below.
    rank: 51,
    nameBn: 'সরকারি স্কুলে ভর্তি ২০২৭',
    nameEn: 'Government School Admission 2027',
    descBn: 'আবেদন শেষ — প্রথম শ্রেণির লটারি, প্রবেশপত্র ও পরীক্ষার তারিখ।',
    descEn: 'Applications closed — Class 1 lottery, admit card and test dates.',
    category: 'government',
    kind: 'guide',
    href: '/services/government-school-admission-2027',
  },
];

/** Extra emergency entry (NOT one of the top 50 searches): the
 *  national emergency number, anchor of the জরুরি category. */
export const SERVICE_EMERGENCY_EXTRA: ServiceHubItem = {
  rank: 0,
  nameBn: 'জরুরি নম্বর ৯৯৯',
  nameEn: 'Emergency Number 999',
  descBn: 'পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্স — যেকোনো জরুরি অবস্থায় ৯৯৯-এ কল করুন।',
  descEn: 'Police, fire service and ambulance — call 999 in any emergency.',
  category: 'emergency',
  kind: 'tool',
  href: '/tools/emergency-numbers',
};

// ---------------------------------------------------------------------------
// Service guides — identity + land (verified 3 Dec 2026).
// ---------------------------------------------------------------------------

export const SERVICE_GUIDES: ServiceGuide[] = [
  {
    slug: 'government-school-admission-2027',
    titleBn: 'সরকারি স্কুলে ভর্তি ২০২৭: লটারি, প্রবেশপত্র ও পরীক্ষা',
    titleEn: 'Government School Admission 2027: Lottery, Admit Card & Tests',
    summaryBn:
      '২০২৭ শিক্ষাবর্ষে সরকারি স্কুলে ভর্তির আবেদন শেষ হয়েছে ১১ ডিসেম্বর ২০২৬। প্রথম শ্রেণির ডিজিটাল লটারি ১৫ ডিসেম্বর বিকেল ৩টায়, প্রবেশপত্র ১৪ ডিসেম্বর দুপুর ২টা থেকে, ঢাকায় ২য়–৯ম শ্রেণির পরীক্ষা ১৭–১৯ ডিসেম্বর। শেষ হালনাগাদ: ১৫ ডিসেম্বর ২০২৬।',
    summaryEn:
      'Applications for government school admission for the 2027 academic year closed on 11 December 2026. The Class 1 digital lottery is at 3:00 pm on 15 December, admit cards are available from 2:00 pm on 14 December, and Class 2–9 tests in Dhaka run 17–19 December. Last updated: 15 December 2026.',
    category: 'government',
    stepsBn: [
      'বর্তমান অবস্থা: অনলাইন আবেদন ৩–১১ ডিসেম্বর ২০২৬ চলেছে এবং এখন শেষ। নতুন আবেদন আর নেওয়া হচ্ছে না।',
      'প্রথম শ্রেণি: আসন পূরণ হবে ডিজিটাল লটারিতে — ১৫ ডিসেম্বর ২০২৬ বিকেল ৩টা, শিক্ষা মন্ত্রণালয়ের সভাকক্ষে।',
      '২য়–৯ম শ্রেণি: ভর্তি লিখিত পরীক্ষায়। প্রবেশপত্র পাওয়া যাচ্ছে ১৪ ডিসেম্বর ২০২৬ দুপুর ২টা থেকে অফিসিয়াল পোর্টালে।',
      'ঢাকা মহানগরীতে পরীক্ষা: গ্রুপ এ ১৭ ডিসেম্বর, গ্রুপ বি ১৮ ডিসেম্বর, গ্রুপ সি ১৯ ডিসেম্বর ২০২৬।',
      'ঢাকার বাইরে: একই জেলা সদর বা উপজেলার সব সরকারি স্কুলে একই দিনে পরীক্ষা — ১৭–২৬ ডিসেম্বরের মধ্যে স্থানীয় কমিটির ঠিক করা দিনে। স্কুলের নোটিশ বোর্ড দেখুন।',
      'ফল: অফিসিয়াল পোর্টালে ইউজার আইডি ও পাসওয়ার্ড দিয়ে, অথবা টেলিটক নম্বর থেকে ১৬২২২-এ "GSA Result [User ID]" এসএমএস করে।',
    ],
    stepsEn: [
      'Current status: online applications ran 3–11 December 2026 and are now closed. No new applications are being taken.',
      'Class 1: seats are filled by digital lottery — 3:00 pm on 15 December 2026, in the Ministry of Education conference room.',
      'Classes 2–9: admission is by written test. Admit cards are available from 2:00 pm on 14 December 2026 on the official portal.',
      'Tests in Dhaka city: Group A on 17 December, Group B on 18 December and Group C on 19 December 2026.',
      'Outside Dhaka: all government schools in the same district headquarters or upazila test on one common day between 17 and 26 December, fixed by the local committee. Check the school notice board.',
      'Results: on the official portal with the applicant user ID and password, or by SMS — send "GSA Result [User ID]" to 16222 from a Teletalk number.',
    ],
    documentsBn: [
      'আবেদনকারীর ইউজার আইডি ও পাসওয়ার্ড (ফল দেখার জন্য)',
      'প্রবেশপত্র — ২য়–৯ম শ্রেণির পরীক্ষার দিন সঙ্গে নিন',
    ],
    documentsEn: [
      'Applicant user ID and password (for checking results)',
      'Admit card — take it to the Class 2–9 test',
    ],
    feesBn: [
      'আবেদন ফি ছিল: প্রথম শ্রেণি সর্বোচ্চ ১১০ টাকা, ২য়–৯ম শ্রেণি সর্বোচ্চ ২৫০ টাকা। আবেদন এখন শেষ।',
    ],
    feesEn: [
      'The application fee was capped at Tk 110 for Class 1 and Tk 250 for Classes 2–9. Applications are now closed.',
    ],
    officialLinks: [
      { labelBn: 'অফিসিয়াল ভর্তি পোর্টাল (জিএসএ)', labelEn: 'Official Admission Portal (GSA)', url: 'https://gsa.teletalk.com.bd' },
    ],
    relatedTools: [
      { slug: 'age-calculator', labelBn: 'বয়স হিসাব করুন', labelEn: 'Age Calculator' },
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
    ],
    verifiedDate: '2026-12-15',
    sourceNoteBn:
      'লটারির তারিখ ও সময় (১৫ ডিসেম্বর ২০২৬ বিকেল ৩টা) এবং প্রবেশপত্রের সময় (১৪ ডিসেম্বর দুপুর ২টা থেকে) অফিসিয়াল জিএসএ পোর্টালের নোটিশ থেকে ১৫ ডিসেম্বর ২০২৬ তারিখে মিলিয়ে দেখা হয়েছে। ২য়–৯ম শ্রেণির ফলের তারিখ এখনো চূড়ান্ত বিজ্ঞপ্তিতে নিশ্চিত হয়নি — পোর্টালে দেখুন।',
    sourceNoteEn:
      'The lottery date and time (3:00 pm, 15 December 2026) and admit-card time (from 2:00 pm, 14 December) were checked against the official GSA portal notice on 15 December 2026. The Class 2–9 result date is not yet confirmed in a final notice — check the portal.',
  },
  {
    slug: 'khatian-namjari',
    titleBn: 'জমির খতিয়ান / নামজারি',
    titleEn: 'Land Khatian & Mutation',
    summaryBn:
      'নামজারি (মিউটেশন) অনলাইনে আবেদন করা যায় — জমি কেনা, উত্তরাধিকার বা উপহারের পর নিজের নামে খতিয়ান করার প্রক্রিয়া। খতিয়ান অনলাইনে দেখা বিনামূল্যে।',
    summaryEn:
      'Mutation (namjari) can be applied for online — the process of recording land in your own name after purchase, inheritance or gift. Looking up a khatian online is free.',
    category: 'government',
    stepsBn: [
      'mutation.land.gov.bd-এ NID ও মোবাইল নম্বর দিয়ে নিবন্ধন করুন।',
      'নতুন আবেদন খুলে ধরন বাছুন — কেনা / উত্তরাধিকার / উপহার / আদালতের ডিক্রি।',
      'দলিল ও সর্বশেষ খতিয়ান অনুযায়ী মৌজা, জেএল নম্বর, খতিয়ান নম্বর, দাগ নম্বর ও জমির পরিমাণ বসান।',
      'কাগজপত্র আপলোড করে অনলাইনে ৳৭০ জমা দিন — টাকা না দিলে আবেদন জমা হয় না; এসএমএসে আবেদন নম্বর আসবে।',
      'ইউনিয়ন ভূমি অফিস প্রতিবেদন দিলে সহকারী কমিশনার (ভূমি) শুনানি করে আদেশ দেন।',
      'অনুমোদন হলে অনলাইনে ৳১,১০০ জমা দিয়ে নতুন মিউটেশন খতিয়ান ও QR-কোডযুক্ত DCR ডাউনলোড করুন।',
    ],
    stepsEn: [
      'Register at mutation.land.gov.bd with your NID and mobile number.',
      'Open a new application and pick the type — purchase / inheritance / gift / court decree.',
      'Enter the mouza, JL number, khatian number, dag number and area exactly as in the deed and latest khatian.',
      'Upload the documents and pay ৳70 online — the application is not filed until paid; you get an application number by SMS.',
      'The Union Land Office submits its report; the Assistant Commissioner (Land) holds a hearing and passes an order.',
      'If approved, pay ৳1,100 online and download the new mutation khatian and QR-coded DCR.',
    ],
    documentsBn: [
      'নিবন্ধিত দলিল',
      'সর্বশেষ খতিয়ান',
      'খাজনার রসিদ',
      'আবেদনকারীর NID',
      'পাসপোর্ট সাইজের ছবি',
      'উত্তরাধিকার হলে ওয়ারিশ সনদ + মৃত ব্যক্তির খতিয়ান/মৃত্যু সনদ',
    ],
    documentsEn: [
      'Registered deed',
      'Latest khatian',
      'Land tax (khajna) receipt',
      "Applicant's NID",
      'Passport-size photo',
      'For inheritance: heirship (warish) certificate + the deceased’s khatian/death certificate',
    ],
    feesBn: [
      'মোট ৳১,১৭০ — আবেদনের সময় ৳৭০ (কোর্ট ফি ৳২০ + নোটিশ ফি ৳৫০), অনুমোদনের পর ৳১,১০০ (রেকর্ড সংশোধন ফি ৳১,০০০ + খতিয়ান/DCR ফি ৳১০০)।',
      'খতিয়ান অনলাইনে দেখা বিনামূল্যে; সার্টিফায়েড/অনলাইন কপি ৳১২০।',
      'সাধারণ আবেদনের লক্ষ্য ২৮ কর্মদিবস।',
    ],
    feesEn: [
      'Total ৳1,170 — ৳70 at filing (court fee ৳20 + notice fee ৳50), ৳1,100 after approval (record-correction fee ৳1,000 + khatian/DCR fee ৳100).',
      'Looking up a khatian online is free; a certified/online copy is ৳120.',
      'Target for general applications: 28 working days.',
    ],
    officialLinks: [
      { labelBn: 'ভূমি সেবা পোর্টাল', labelEn: 'Land Services Portal', url: 'https://land.gov.bd' },
      { labelBn: 'ই-নামজারি', labelEn: 'e-Mutation', url: 'https://mutation.land.gov.bd' },
      { labelBn: 'ভূমি রেকর্ড ও ম্যাপ (ই-পর্চা)', labelEn: 'Land Records & Maps (e-Porcha)', url: 'https://dlrms.land.gov.bd' },
    ],
    relatedTools: [
      { slug: 'land-measurement', labelBn: 'জমির মাপ', labelEn: 'Land Measurement' },
      { slug: 'land-tax-calculator', labelBn: 'ভূমি কর ক্যালকুলেটর', labelEn: 'Land Tax Calculator' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'নামজারির ফি ভূমি মন্ত্রণালয়ের ফেব্রুয়ারি ২০২৬-এর নির্দেশনা অনুযায়ী প্রতিবেদিত; আবেদনের সময় পোর্টালে দেখানো ফি-ই চূড়ান্ত। খতিয়ানের ৳১২০ ফি DLRMS পাতায় নিশ্চিত করা।',
    sourceNoteEn:
      'The mutation fee is as reported under the Ministry of Land’s February 2026 directive; the fee shown on the portal when you apply is final. The ৳120 khatian fee is confirmed on the DLRMS page.',
  },
  {
    slug: 'nid-correction',
    titleBn: 'NID সংশোধন',
    titleEn: 'NID Correction',
    summaryBn:
      'জাতীয় পরিচয়পত্রের ভুল তথ্য — নাম, জন্মতারিখ, ঠিকানা — সংশোধনের আবেদন অনলাইনে করা যায়।',
    summaryEn:
      'Wrong information on the National ID card — name, date of birth, address — can be corrected by applying online.',
    category: 'government',
    stepsBn: [
      'services.nidw.gov.bd-এ NID নম্বর ও জন্মতারিখ দিয়ে নিবন্ধন/লগইন করুন।',
      'NID Wallet অ্যাপে মুখ যাচাই করুন।',
      'ফি অনলাইনে দিন (বিকাশ/নগদ/রকেট)।',
      'Profile ট্যাবে গিয়ে ভুল তথ্যটি ঠিক করুন।',
      'সহায়ক কাগজপত্র আপলোড করুন (সাধারণত দুটি কাগজ লাগে)।',
      'জমা দিয়ে পোর্টালেই অবস্থা দেখুন।',
    ],
    stepsEn: [
      'Register/log in at services.nidw.gov.bd with your NID number and date of birth.',
      'Verify your face in the NID Wallet app.',
      'Pay the fee online (bKash/Nagad/Rocket).',
      'Go to the Profile tab and correct the wrong field.',
      'Upload supporting documents (usually two documents are needed).',
      'Submit and track the status on the portal.',
    ],
    documentsBn: [
      'নামের বানান — SSC/HSC সনদ, অনলাইন জন্ম নিবন্ধন সনদ, বাবা-মায়ের NID',
      'জন্মতারিখ — SSC সনদ, পাসপোর্ট',
      'বৈবাহিক অবস্থা/স্বামীর নাম — নিকাহনামা/বিবাহ নিবন্ধন, তালাকের ডিক্রি',
      'পুরো নাম বদল — জুডিশিয়াল ম্যাজিস্ট্রেটের হলফনামা + সংবাদপত্রে প্রকাশনা',
      'ঠিকানা বদল — ভাড়ার চুক্তি, ইউটিলিটি বিল, কাউন্সিলরের প্রত্যয়ন',
    ],
    documentsEn: [
      'Name spelling — SSC/HSC certificate, online birth registration certificate, parents’ NIDs',
      'Date of birth — SSC certificate, passport',
      'Marital status / spouse name — Nikahnama / marriage registry deed, divorce decree',
      'Full name change — Judicial Magistrate court affidavit + newspaper publication',
      'Address change — tenancy deed, utility bill, councillor clearance',
    ],
    feesBn: [
      'কার্ডে ছাপা তথ্য (নাম, বাবা-মায়ের নাম, জন্মতারিখ, ঠিকানা) — প্রথমবার ৳২৩০, দ্বিতীয়বার ৳৩৪৫, তৃতীয়বার থেকে ৳৪৬০।',
      'ছাপা নয় এমন তথ্য (পেশা, শিক্ষাগত যোগ্যতা) — প্রথমবার ৳১১৫, দ্বিতীয়বার ৳২৩০, তৃতীয়বার থেকে ৳৩৪৫।',
      'দুটো একসাথে প্রথমবার ৳৩৪৫।',
      'সঠিক ফি ফি ক্যালকুলেটরে দেখে নিন — নির্বাচন কমিশনের নিজের ভুলে সংশোধন বিনামূল্যে বলে প্রতিবেদিত।',
    ],
    feesEn: [
      'Printed-on-card information (name, parents’ names, date of birth, address) — 1st time ৳230, 2nd time ৳345, 3rd+ time ৳460.',
      'Non-printed information (occupation, qualification) — 1st time ৳115, 2nd time ৳230, 3rd+ time ৳345.',
      'Both together, first time ৳345.',
      'Check the exact fee in the fee calculator — correction of the Election Commission’s own recording mistake is reported to be free.',
    ],
    officialLinks: [
      { labelBn: 'NID সেবা', labelEn: 'NID Services', url: 'https://services.nidw.gov.bd' },
      { labelBn: 'ফি ক্যালকুলেটর', labelEn: 'Fee Calculator', url: 'https://services.nidw.gov.bd/nid-pub/fees' },
    ],
    relatedTools: [
      { slug: 'e-passport-fee-calculator', labelBn: 'ই-পাসপোর্ট ফি ক্যালকুলেটর', labelEn: 'e-Passport Fee Calculator' },
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
      { slug: 'passport-visa-photo-maker', labelBn: 'পাসপোর্ট ছবি', labelEn: 'Passport Photo Maker' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'ফির অঙ্ক নির্বাচন কমিশনের জুলাই ২০২৬-এর তফসিল অনুযায়ী প্রতিবেদিত (১৫% ভ্যাটসহ) — অফিসিয়াল পাতায় সরাসরি তালিকা পাওয়া যায়নি, তাই ফি ক্যালকুলেটরের লিংক দেওয়া হলো। ২০২৬ সালের আগস্ট থেকে নাম, জন্মতারিখ ও বাবা-মায়ের নাম একবারই বদলানো যায় বলে প্রতিবেদিত।',
    sourceNoteEn:
      'Fee figures are as reported under the Election Commission’s July 2026 schedule (including 15% VAT) — no direct list was found on the official page, so the fee calculator link is given instead. Since August 2026, name, date of birth and parents’ names can reportedly be changed only once.',
  },
  {
    slug: 'e-passport-guide',
    titleBn: 'ই-পাসপোর্ট আবেদনের নিয়ম',
    titleEn: 'e-Passport Application Guide (Bangladesh)',
    summaryBn:
      'ই-পাসপোর্টের অনলাইন আবেদন ধাপে ধাপে — ফরম পূরণ, ফি জমা, অ্যাপয়েন্টমেন্ট ও বায়োমেট্রিক। আবেদন সারা বছর খোলা, কোনো শেষ তারিখ নেই। শেষ হালনাগাদ: ১৫ ডিসেম্বর ২০২৬।',
    summaryEn:
      'How to apply for a Bangladesh e-passport online, step by step — form, fee payment, appointment and biometrics. Applications stay open all year; there is no deadline. Last updated: 15 December 2026.',
    category: 'government',
    stepsBn: [
      'epassport.gov.bd-এ গিয়ে আপনার জেলায় ই-পাসপোর্ট চালু আছে কিনা দেখুন, তারপর Apply Online-এ যান।',
      'জেলা/থানা অনুযায়ী পাসপোর্ট অফিস বাছুন; ইমেইল, NID/জন্ম সনদ ও মোবাইল দিয়ে অ্যাকাউন্ট খুলুন।',
      'ফরম পূরণ করুন — প্রতিটি তথ্য NID/জন্ম সনদের সাথে হুবহু মিলতে হবে।',
      'ফি দিন (অনলাইনে বা এ-চালানে)।',
      'আঞ্চলিক পাসপোর্ট অফিসে এনরোলমেন্টের অ্যাপয়েন্টমেন্ট নিন।',
      'নির্দিষ্ট দিনে মূল কাগজপত্রসহ যান — কাগজ যাচাই, ছবি, আঙুলের ছাপ ও আইরিস স্ক্যান হবে।',
      'ডেলিভারি স্লিপের Application ID দিয়ে অবস্থা দেখুন; "Passport Ready for Issuance" হলে সংগ্রহ করুন।',
    ],
    stepsEn: [
      'Go to epassport.gov.bd, check e-passport availability for your district, then go to Apply Online.',
      'Select the passport office by district/police station; create an account with email, NID/birth certificate and mobile.',
      'Fill in the form — every field must match the NID/birth certificate exactly.',
      'Pay the fee (online or by A-Challan).',
      'Book an enrolment appointment slot at the regional passport office.',
      'Attend in person with originals — document check, photograph, fingerprints and iris scan.',
      'Track the status with the Application ID on the delivery slip; collect when it says “Passport Ready for Issuance”.',
    ],
    documentsBn: [
      '২০ বছরের বেশি — NID বাধ্যতামূলক',
      '১৮–২০ বছর — NID বা ইংরেজি অনলাইন জন্ম সনদ',
      '১৮ বছরের কম — ইংরেজি অনলাইন জন্ম সনদ + বাবা-মায়ের NID',
      'আবেদনের প্রিন্ট + অ্যাপয়েন্টমেন্ট স্লিপ + ফি জমার রসিদ',
      'নবায়নে পুরনো পাসপোর্ট (মূল + ফটোকপি)',
      'পেশার প্রমাণ (ছাত্র ID, চাকরির সনদ, সরকারি কর্মচারীর NOC/GO)',
    ],
    documentsEn: [
      'Above 20 years — NID mandatory',
      '18–20 years — NID or English online birth certificate',
      'Below 18 — English online birth certificate + both parents’ NIDs',
      'Printed application summary + appointment slip + fee payment receipt',
      'For renewal: old passport (original + photocopy)',
      'Proof of profession (student ID, employment certificate, NOC/GO for government employees)',
    ],
    feesBn: [
      '৪৮ পাতা, ৫ বছর — রেগুলার ৳৪,০২৫ / এক্সপ্রেস ৳৬,৩২৫ / সুপার এক্সপ্রেস ৳৮,৬২৫।',
      '৪৮ পাতা, ১০ বছর — রেগুলার ৳৫,৭৫০ / এক্সপ্রেস ৳৮,০৫০ / সুপার এক্সপ্রেস ৳১০,৩৫০।',
      '৬৪ পাতা, ৫ বছর — রেগুলার ৳৬,৩২৫ / এক্সপ্রেস ৳৮,৬২৫ / সুপার এক্সপ্রেস ৳১২,০৭৫।',
      '৬৪ পাতা, ১০ বছর — রেগুলার ৳৮,০৫০ / এক্সপ্রেস ৳১০,৩৫০ / সুপার এক্সপ্রেস ৳১৩,৮০০।',
      'ডেলিভারি: রেগুলার ১৫ কর্মদিবসের মধ্যে, এক্সপ্রেস ৭ কর্মদিবসের মধ্যে, সুপার এক্সপ্রেস ২ কর্মদিবসের মধ্যে (বায়োমেট্রিকের দিন থেকে)।',
    ],
    feesEn: [
      '48 pages, 5 years — Regular ৳4,025 / Express ৳6,325 / Super Express ৳8,625.',
      '48 pages, 10 years — Regular ৳5,750 / Express ৳8,050 / Super Express ৳10,350.',
      '64 pages, 5 years — Regular ৳6,325 / Express ৳8,625 / Super Express ৳12,075.',
      '64 pages, 10 years — Regular ৳8,050 / Express ৳10,350 / Super Express ৳13,800.',
      'Delivery: Regular within 15 working days, Express within 7 working days, Super Express within 2 working days (from biometric enrolment).',
    ],
    officialLinks: [
      { labelBn: 'ই-পাসপোর্ট', labelEn: 'e-Passport', url: 'https://www.epassport.gov.bd' },
      { labelBn: 'ফির তালিকা', labelEn: 'Fee Schedule', url: 'https://www.epassport.gov.bd/instructions/passport-fees' },
    ],
    relatedTools: [
      { slug: 'e-passport-fee-calculator', labelBn: 'ই-পাসপোর্ট ফি ক্যালকুলেটর', labelEn: 'e-Passport Fee Calculator' },
      { slug: 'passport-visa-photo-maker', labelBn: 'পাসপোর্ট ছবি', labelEn: 'Passport Photo Maker' },
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
    ],
    verifiedDate: '2026-12-15',
    sourceNoteBn:
      'ফি ও ডেলিভারির সময় অফিসিয়াল ফির পাতা থেকে ১৫ ডিসেম্বর ২০২৬ তারিখে আবার মিলিয়ে দেখা হয়েছে (১৫% ভ্যাটসহ) — আগের তালিকার সঙ্গে মিলেছে। ২০২৫ সালের ১৮ ফেব্রুয়ারির সার্কুলারে পুলিশ ভেরিফিকেশন তুলে দেওয়া হয়েছে — ই-পাসপোর্ট এখন NID-এর তথ্যেই হয়।',
    sourceNoteEn:
      'Fees and delivery times were checked again against the official fee page on 15 December 2026 (including 15% VAT) and matched the list above. A circular dated 18 February 2025 removed police verification — e-passports are now issued on NID information alone.',
  },
  {
    slug: 'birth-registration',
    titleBn: 'জন্ম নিবন্ধন',
    titleEn: 'Birth Registration',
    summaryBn:
      'জন্ম নিবন্ধনের আবেদন অনলাইনে করে ইউনিয়ন পরিষদ/পৌরসভা/সিটি কর্পোরেশনে জমা দিতে হয়।',
    summaryEn:
      'Birth registration is applied for online, then submitted at the Union Parishad / Pourashava / City Corporation office.',
    category: 'government',
    stepsBn: [
      'bdris.gov.bd-এ অনলাইন ফরম পূরণ করুন (OTP যাচাই)।',
      'আবেদনটি প্রিন্ট করে স্বাক্ষর করুন।',
      'অনলাইন আবেদনের ১৫ দিনের মধ্যে প্রিন্ট করা ফরম ও মূল কাগজপত্র নিবন্ধকের অফিসে (ইউনিয়ন পরিষদ/পৌরসভা/সিটি কর্পোরেশন) জমা দিন।',
      'ফি দিন (প্রযোজ্য হলে); সনদ সাধারণত ৭–১৫ দিনে তৈরি হয়।',
    ],
    stepsEn: [
      'Fill in the online form at bdris.gov.bd (OTP verification).',
      'Print the application and sign it.',
      'Submit the printed form and original documents at the registrar’s office (Union Parishad / Pourashava / City Corporation) within 15 days of the online application.',
      'Pay the fee (if any); the certificate is usually ready in 7–15 days.',
    ],
    documentsBn: [
      '৪৫ দিনের মধ্যে — EPI (টিকা) কার্ড বা হাসপাতালের জন্ম/ডিসচার্জ সনদ + বাবা-মায়ের NID + ঠিকানার প্রমাণ',
      '৪৫ দিন–৫ বছর — EPI কার্ড বা টিকাদানকারীর সনদ',
      '৫ বছরের পর (প্রাপ্তবয়স্কসহ) — PEC/JSC/SSC সনদ, বা MBBS ডাক্তারের বয়সের সনদ',
    ],
    documentsEn: [
      'Within 45 days — EPI (vaccination) card or hospital birth/discharge certificate + parents’ NIDs + proof of address',
      '45 days – 5 years — EPI card or a certificate from the vaccinator',
      'After 5 years (including adults) — PEC/JSC/SSC certificate, or an age certificate from an MBBS doctor',
    ],
    feesBn: [
      'জন্মের ৪৫ দিনের মধ্যে — বিনামূল্যে।',
      '৪৬ দিন–৫ বছর — ৳২৫।',
      '৫ বছরের পর (প্রাপ্তবয়স্কসহ) — ৳৫০।',
      'জন্মতারিখ সংশোধন — ৳১০০; অন্য সংশোধন — ৳৫০।',
    ],
    feesEn: [
      'Within 45 days of birth — free.',
      '46 days – 5 years — ৳25.',
      'After 5 years (including adults) — ৳50.',
      'Date-of-birth correction — ৳100; other corrections — ৳50.',
    ],
    officialLinks: [
      { labelBn: 'জন্ম ও মৃত্যু নিবন্ধন', labelEn: 'Birth & Death Registration', url: 'https://bdris.gov.bd' },
    ],
    relatedTools: [
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
      { slug: 'e-passport-fee-calculator', labelBn: 'ই-পাসপোর্ট ফি ক্যালকুলেটর', labelEn: 'e-Passport Fee Calculator' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'ফি জন্ম ও মৃত্যু নিবন্ধন বিধিমালা ২০১৮ অনুযায়ী প্রতিবেদিত — অফিসিয়াল পাতায় সরাসরি ফির তালিকা পাওয়া যায়নি; আবেদনের সময় অনলাইন ব্যবস্থায় দেখানো ফি-ই চূড়ান্ত। পুরনো কিছু সূত্রে ভিন্ন অঙ্ক আছে, তাই ফি নিশ্চিত করে নিন।',
    sourceNoteEn:
      'Fees are as reported under the Births and Deaths Registration Rules 2018 — no direct fee list was found on the official page; the fee shown in the online system when you apply is final. Older sources list different figures, so confirm the fee.',
  },
  {
    slug: 'land-tax-guide',
    titleBn: 'ভূমি উন্নয়ন কর',
    titleEn: 'Land Development Tax',
    summaryBn:
      'ভূমি উন্নয়ন কর (খাজনা) এখন অনলাইনে দেওয়া যায় — ldtax.gov.bd-এ নিবন্ধন করে খতিয়ান যুক্ত করে পেমেন্ট করুন।',
    summaryEn:
      'Land development tax (khajna) can now be paid online — register on ldtax.gov.bd, link your khatian and pay.',
    category: 'government',
    stepsBn: [
      'ldtax.gov.bd-এ Citizen Registration করুন — মোবাইল নম্বর, NID নম্বর ও জন্মতারিখ দিয়ে, SMS OTP যাচাই করে পাসওয়ার্ড বসান।',
      'খতিয়ান/হোল্ডিং যুক্ত করুন — বিভাগ, জেলা, উপজেলা, মৌজা বেছে খতিয়ান নম্বর ও হোল্ডিং নম্বর দিন; সর্বশেষ খতিয়ান ও কাগজের দাখিলা আপলোড করুন।',
      'স্থানীয় ভূমি অফিস (ইউনিয়ন ভূমি সহকারী কর্মকর্তা) যাচাই করে হোল্ডিং আপনার অ্যাকাউন্টে যুক্ত করবেন — SMS আসবে।',
      'পেমেন্ট টোকেন নিন (হোল্ডিংয়ের বিবরণে দেখা যায়, বা হটলাইন ১৬১২২)।',
      'EkPay দিয়ে অনলাইনে দিন (বিকাশ, নগদ, রকেট, উপায়, কার্ড) বা বিকাশ অ্যাপে Government Fee → Land Development Tax।',
      'Dakhila সেকশন থেকে QR-কোডযুক্ত দাখিলা (রসিদ) ডাউনলোড করুন।',
    ],
    stepsEn: [
      'Register on ldtax.gov.bd (Citizen Registration) with your mobile number, NID number and date of birth; verify by SMS OTP and set a password.',
      'Add your khatian/holding — select Division, District, Upazila and Mouza, enter the khatian and holding numbers, and upload the latest khatian and paper dakhila.',
      'The local land office (Union Land Assistant Officer) verifies and links the holding to your account — you get an SMS.',
      'Get the payment token (shown in the holding details, or call hotline 16122).',
      'Pay online via the EkPay gateway (bKash, Nagad, Rocket, Upay, card) or in the bKash app (Government Fee → Land Development Tax).',
      'Download the QR-coded Dakhila (receipt) from the Dakhila section.',
    ],
    documentsBn: [
      'মোবাইল নম্বর',
      'NID নম্বর ও জন্মতারিখ',
      'সর্বশেষ খতিয়ান',
      'সর্বশেষ কাগজের দাখিলা',
    ],
    documentsEn: [
      'Mobile number',
      'NID number and date of birth',
      'Latest khatian',
      'Most recent paper dakhila',
    ],
    feesBn: [
      'কর কত দিতে হবে তা হোল্ডিং যুক্ত করার পর পোর্টালেই দেখায় — জমির শ্রেণি ও এলাকা অনুযায়ী ভিন্ন।',
      'কৃষি জমি ২৫ বিঘা পর্যন্ত করমুক্ত বলে প্রতিবেদিত, তবে দাখিলা বানাতে ৳১০ লাগে।',
    ],
    feesEn: [
      'The amount due is shown on the portal once your holding is linked — it depends on the land’s class and area.',
      'Agricultural land up to 25 bigha is reported exempt, though a ৳10 fee applies to generate the dakhila.',
    ],
    officialLinks: [
      { labelBn: 'ভূমি উন্নয়ন কর', labelEn: 'Land Development Tax', url: 'https://ldtax.gov.bd' },
      { labelBn: 'ভূমি সেবা পোর্টাল', labelEn: 'Land Services Portal', url: 'https://land.gov.bd' },
    ],
    relatedTools: [
      { slug: 'land-tax-calculator', labelBn: 'ভূমি কর ক্যালকুলেটর', labelEn: 'Land Tax Calculator' },
      { slug: 'land-measurement', labelBn: 'জমির মাপ', labelEn: 'Land Measurement' },
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'করের হার অফিসিয়াল পাতায় সরাসরি পাওয়া যায়নি — সঠিক অঙ্ক পোর্টালে হোল্ডিং যুক্ত করার পর দেখায়।',
    sourceNoteEn:
      'The tax rates were not found directly on the official page — the exact amount is shown on the portal once the holding is linked.',
  },
  {
    slug: 'mouza-map-deed',
    titleBn: 'মৌজা ম্যাপ / জমির দলিল',
    titleEn: 'Mouza Map & Land Deed',
    summaryBn:
      'মৌজা ম্যাপ ও খতিয়ানের কপি অনলাইনে পাওয়া যায়; দলিলের সার্টিফায়েড কপি পেতে সাব-রেজিস্ট্রি অফিসে যেতে হয়।',
    summaryEn:
      'Mouza maps and khatian copies are available online; a certified deed copy must be collected from the sub-registry office.',
    category: 'government',
    stepsBn: [
      'dlrms.land.gov.bd-এ যান — খতিয়ান দেখতে লগইন লাগে না।',
      'বিভাগ → জেলা → উপজেলা → মৌজা (জেএল নম্বরসহ) → জরিপের ধরন (CS/SA/RS/BS) বাছুন।',
      'খতিয়ান নম্বর, দাগ নম্বর বা মালিকের নাম দিয়ে খুঁজুন।',
      'মৌজা ম্যাপের জন্য একই পোর্টালে আবেদন করুন।',
      'দলিলের সার্টিফায়েড কপির জন্য সংশ্লিষ্ট সাব-রেজিস্ট্রি অফিসে ফরম ৩৭-এ আবেদন করুন।',
    ],
    stepsEn: [
      'Go to dlrms.land.gov.bd — no login is needed to look up a khatian.',
      'Select Division → District → Upazila → Mouza (with JL number) → survey type (CS / SA / RS / BS).',
      'Search by khatian number, dag number or owner name.',
      'Apply for a mouza map on the same portal.',
      'For a certified deed copy, apply on Form 37 at the sub-registry office where the deed was registered.',
    ],
    documentsBn: [
      'মৌজা ম্যাপের আবেদনে জমির বিবরণ (মৌজা, জেএল নম্বর, দাগ)',
      'দলিলের কপির জন্য দলিলের নম্বর ও রেজিস্ট্রির তারিখ',
    ],
    documentsEn: [
      'For a mouza map application: the land details (mouza, JL number, dag)',
      'For a deed copy: the deed number and registration date',
    ],
    feesBn: [
      'খতিয়ানের সার্টিফায়েড/অনলাইন কপি ৳১২০।',
      'মৌজা ম্যাপ ৳৫৪৫ প্রতি শিট (২০২৬ সালের ফেব্রুয়ারির নির্দেশনা অনুযায়ী প্রতিবেদিত — আবেদনের সময় পোর্টালে দেখানো অঙ্কই চূড়ান্ত); ডাকযোগে পেতে ৳১১০।',
      'দলিলের কপির ফি অফিসভেদে ভিন্ন — জাতীয় কোনো নির্দিষ্ট তালিকা নেই।',
    ],
    feesEn: [
      'Certified/online khatian copy: ৳120.',
      'Mouza map: ৳545 per sheet (as reported under the February 2026 directive — the amount shown on the portal when applying is final); ৳110 extra for postal delivery.',
      'Deed copy fees vary by office — there is no national fixed schedule.',
    ],
    officialLinks: [
      { labelBn: 'ভূমি রেকর্ড ও ম্যাপ (ই-পর্চা)', labelEn: 'Land Records & Maps (e-Porcha)', url: 'https://dlrms.land.gov.bd' },
      { labelBn: 'ভূমি সেবা পোর্টাল', labelEn: 'Land Services Portal', url: 'https://land.gov.bd' },
    ],
    relatedTools: [
      { slug: 'land-measurement', labelBn: 'জমির মাপ', labelEn: 'Land Measurement' },
      { slug: 'land-tax-calculator', labelBn: 'ভূমি কর ক্যালকুলেটর', labelEn: 'Land Tax Calculator' },
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'দলিলের কপি অনলাইনে পাওয়া যায় না — এটা নিশ্চিত তথ্য। মৌজা ম্যাপের ফি অফিসিয়াল পাতায় সরাসরি পাওয়া যায়নি, মন্ত্রণালয়ের নির্দেশনা অনুযায়ী প্রতিবেদিত।',
    sourceNoteEn:
      'Deed copies are not available online — that is confirmed. The mouza map fee was not found directly on the official page; it is as reported under the ministry directive.',
  },
  {
    slug: 'police-clearance',
    titleBn: 'পুলিশ ক্লিয়ারেন্স',
    titleEn: 'Police Clearance',
    summaryBn:
      'বিদেশে যাওয়া বা থাকার জন্য পুলিশ ক্লিয়ারেন্স সার্টিফিকেটের আবেদন অনলাইনে করা যায়।',
    summaryEn:
      'A police clearance certificate for going or staying abroad can be applied for online.',
    category: 'government',
    stepsBn: [
      'pcc.police.gov.bd-এ অ্যাকাউন্ট খুলুন (নিজের বা অন্যের জন্য আবেদন করা যায়)।',
      'লগইন করে Apply-তে গিয়ে ফরম পূরণ করুন — বর্তমান ও স্থায়ী ঠিকানা ঠিকভাবে দিন (বর্তমান ঠিকানার জেলা/মহানগর পুলিশ সার্টিফিকেট দেবে)।',
      'প্রয়োজনীয় কাগজপত্রের স্ক্যান কপি আপলোড করুন।',
      'ভালো করে মিলিয়ে দেখুন — চূড়ান্ত জমার পর আর বদলানো যায় না।',
      'ফি দিয়ে আবেদন শেষ করুন।',
      'থানা ঠিকানা যাচাই করবে; তৈরি হলে SMS আসবে — পাসপোর্ট/আবেদনের কপি নিয়ে সংগ্রহ করুন।',
    ],
    stepsEn: [
      'Create an account at pcc.police.gov.bd (you can apply for yourself or for someone else).',
      'Log in, go to Apply and fill in the form — enter your present and permanent addresses correctly (the certificate is issued by the District/Metropolitan Police of your present address).',
      'Upload scanned copies of the required documents.',
      'Check everything carefully — you cannot edit after final submission.',
      'Pay the fee to complete the submission.',
      'The police station verifies the address; you get an SMS when it is ready — collect it with your passport/application copy.',
    ],
    documentsBn: [
      'অনলাইনে পূরণ করা আবেদন',
      'পাসপোর্টের বায়ো ও ঠিকানার পাতা — প্রথম শ্রেণির গেজেটেড কর্মকর্তা দিয়ে সত্যায়িত (বিদেশ থেকে হলে বাংলাদেশ হাইকমিশন দিয়ে)',
      'ফি জমার প্রমাণ (চালান/অনলাইন রসিদ)',
      'পাসপোর্টের মেয়াদ কমপক্ষে ৩ মাস থাকতে হবে',
      'পাসপোর্টে ঠিকানা না থাকলে NID/জন্ম সনদ/কাউন্সিলর সনদ',
      'বিদেশে পাসপোর্ট নবায়ন হলে সর্বশেষ আগমনের স্ট্যাম্পের পাতা',
    ],
    documentsEn: [
      'Application duly filled in online',
      'Bio and address pages of the Bangladesh passport, attested by a Class-1 gazetted officer (or by the Bangladesh High Commission if applying from abroad)',
      'Payment proof (challan copy or online receipt)',
      'Passport must be valid for a minimum of 3 months',
      'If the passport has no address: NID, birth certificate or ward councillor certificate',
      'If the passport was issued/renewed abroad: the page with the latest arrival stamp',
    ],
    feesBn: [
      'ফি ৳১,৫০০ — ট্রেজারি চালান কোড ১-৭৩০১-০০০১-২৬৮১-এ সোনালী ব্যাংক/বাংলাদেশ ব্যাংকের যেকোনো শাখায়, বা অনলাইনে কার্ডে।',
      'পুরনো কিছু গাইডে ৳৫০০ লেখা আছে — সেটা পুরনো ফি, এখন ৳১,৫০০।',
    ],
    feesEn: [
      'Fee ৳1,500 — by Treasury Challan to code 1-7301-0001-2681 at any Sonali Bank / Bangladesh Bank branch, or online by card.',
      'Some older guides still say ৳500 — that is the old fee; it is now ৳1,500.',
    ],
    officialLinks: [
      { labelBn: 'পুলিশ ক্লিয়ারেন্স', labelEn: 'Police Clearance', url: 'https://pcc.police.gov.bd' },
    ],
    relatedTools: [
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
      { slug: 'e-passport-fee-calculator', labelBn: 'ই-পাসপোর্ট ফি ক্যালকুলেটর', labelEn: 'e-Passport Fee Calculator' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'ফি ও কাগজপত্র অফিসিয়াল পোর্টাল থেকে নেওয়া (৩ ডিসেম্বর ২০২৬)। তৈরি হতে কতদিন লাগে তার কোনো সরকারি সময়সীমা প্রকাশিত নয় — সাধারণত ৭–১৫ কর্মদিবস বলে প্রতিবেদিত। অবস্থা জানতে SMS: PCC S <রেফারেন্স নম্বর> লিখে ২৬৯৬৯ নম্বরে পাঠান।',
    sourceNoteEn:
      'Fee and documents are from the official portal (3 December 2026). No official deadline for delivery is published — usually 7–15 working days as reported. To check status, SMS: PCC S <reference number> to 26969.',
  },
  {
    slug: 'trade-licence',
    titleBn: 'ট্রেড লাইসেন্স',
    titleEn: 'Trade Licence',
    summaryBn:
      'ব্যবসার ট্রেড লাইসেন্স দেয় স্থানীয় সরকারি সংস্থা — সিটি কর্পোরেশন, পৌরসভা বা ইউনিয়ন পরিষদ। একক কোনো জাতীয় পোর্টাল নেই।',
    summaryEn:
      'A business trade licence is issued by the local government body — City Corporation, Pourashava or Union Parishad. There is no single national portal.',
    category: 'government',
    stepsBn: [
      'ব্যবসার ধরন ও সঠিক কর্তৃপক্ষ ঠিক করুন (সিটি কর্পোরেশন জোন / পৌরসভা / ইউনিয়ন পরিষদ)।',
      'আগে NBR থেকে e-TIN নিন (বিনামূল্যে, অনলাইনে) — বেশিরভাগ কর্তৃপক্ষ আবেদনের সাথে চায়।',
      'কাগজপত্র তৈরি করুন; ফটোকপি সত্যায়িত করান।',
      'আবেদন জমা দিন (অনলাইন পোর্টাল থাকলে সেখানে, না হলে লাইসেন্স অফিসে) ও ফি দিন।',
      'লাইসেন্স সংগ্রহ করুন — ঢাকায় অনলাইনে সাধারণত এক সপ্তাহের মধ্যে; ইউনিয়ন পরিষদে একই দিনে।',
      'প্রতি অর্থবছরে নবায়ন করুন (লাইসেন্স ৩০ জুন পর্যন্ত বৈধ) — দেরি করলে জরিমানা লাগে।',
    ],
    stepsEn: [
      'Confirm the business category and the correct local authority (City Corporation zone / Pourashava / Union Parishad).',
      'Get an e-TIN from NBR first (free, online) — most authorities ask for it with the application.',
      'Prepare the documents; get the photocopies attested.',
      'Submit the application (online portal where available, otherwise at the licensing office) and pay the category fee.',
      'Collect the licence — usually within a week online in Dhaka; same day at a Union Parishad.',
      'Renew every financial year (the licence is valid to 30 June); late renewal draws a surcharge.',
    ],
    documentsBn: [
      'একক মালিকানা — আবেদন ফরম, মালিকের NID কপি, ৩ কপি সত্যায়িত পাসপোর্ট সাইজের ছবি, ভাড়ার চুক্তি (নিজের জায়গা হলে মালিকানার দলিল + হোল্ডিং ট্যাক্সের রসিদ), e-TIN সনদ',
      'অংশীদারি — ব্যবস্থাপনা অংশীদারের উপরের কাগজ + অংশীদারি চুক্তি + সব অংশীদারের NID',
      'লিমিটেড কোম্পানি — এমডির উপরের কাগজ + ইনকর্পোরেশন সনদ, মেমোরেন্ডাম ও আর্টিকেলস, ফরম XII, বোর্ড রেজোলিউশন, কোম্পানির e-TIN',
    ],
    documentsEn: [
      'Proprietorship — application form, owner’s NID copy, 3 attested passport-size photos, rent agreement (or ownership deed + holding tax receipt for own premises), e-TIN certificate',
      'Partnership — the managing partner’s documents above + partnership deed + NIDs of all partners',
      'Limited company — the MD’s documents above + Certificate of Incorporation, Memorandum & Articles of Association, Form XII, board resolution, company e-TIN',
    ],
    feesBn: [
      'ফি ব্যবসার ধরন, আকার ও এলাকা অনুযায়ী ভিন্ন — কোনো একক নির্দিষ্ট ফি নেই; আপনার সিটি কর্পোরেশন/পৌরসভা/ইউনিয়ন পরিষদের তফসিল দেখুন।',
      'ফির সাথে ১৫% ভ্যাট যোগ হয় বলে প্রতিবেদিত; ৩০ সেপ্টেম্বরের পর নবায়নে দেরি জরিমানা লাগে।',
    ],
    feesEn: [
      'The fee varies by business type, size and area — there is no single fixed fee; check your City Corporation / Pourashava / Union Parishad schedule.',
      '15% VAT is reported to be added to the fee; late renewal after 30 September draws a surcharge.',
    ],
    officialLinks: [
      { labelBn: 'ই-ট্রেড লাইসেন্স (কুমিল্লা ও রংপুর)', labelEn: 'e-Trade Licence (Cumilla & Rangpur)', url: 'https://etradelicense.gov.bd' },
      { labelBn: 'জাতীয় তথ্য বাতায়ন — স্থানীয় অফিস খুঁজুন', labelEn: 'National Portal — find your local office', url: 'https://bangladesh.gov.bd' },
    ],
    relatedTools: [
      { slug: 'application-letter-writer', labelBn: 'আবেদনপত্র লেখক', labelEn: 'Application Letter Writer' },
      { slug: 'income-tax-calculator', labelBn: 'আয়কর ক্যালকুলেটর', labelEn: 'Income Tax Calculator' },
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'কোনো একক জাতীয় পোর্টাল নেই — কুমিল্লা ও রংপুরের ই-ট্রেড লাইসেন্স পোর্টালটি প্রতিবেদিত, সরাসরি খোলা হয়নি। ফি ব্যবসাভেদে ভিন্ন, তাই কোনো নির্দিষ্ট অঙ্ক "ফি" হিসেবে দেওয়া হয়নি।',
    sourceNoteEn:
      'There is no single national portal — the Cumilla & Rangpur e-Trade Licence portal is as reported, not directly opened. Fees vary by business, so no single figure is given as “the” fee.',
  },
  {
    slug: 'train-ticket',
    titleBn: 'ট্রেনের টিকিট',
    titleEn: 'Train Tickets',
    summaryBn:
      'বাংলাদেশ রেলওয়ের ই-টিকিট অনলাইনে কেনা যায় — যাত্রার ১০ দিন আগে থেকে।',
    summaryEn:
      'Bangladesh Railway e-tickets can be bought online — from 10 days before the journey.',
    category: 'government',
    stepsBn: [
      'eticket.railway.gov.bd বা Rail Sheba অ্যাপে রেজিস্টার করুন — মোবাইল নম্বরে OTP আসবে, NID নম্বর ও জন্মতারিখ NID অনুযায়ী ঠিকভাবে দিন।',
      'লগইন করে যাত্রার স্থান, গন্তব্য ও তারিখ দিন (১০ দিন আগে পর্যন্ত; বিক্রি সকাল ৮টায় শুরু হয় বলে প্রতিবেদিত)।',
      'ট্রেন ও আসনের শ্রেণি বেছে আসন নিন — এক বুকিংয়ে সর্বোচ্চ ৪ আসন বলে প্রতিবেদিত।',
      'বিকাশ/নগদ/রকেট বা কার্ডে পেমেন্ট করুন — ই-টিকিট ইমেইলে আসবে, Purchase History থেকেও ডাউনলোড করা যায়।',
      'বাতিল করতে চাইলে Purchase History → Cancel → OTP দিয়ে নিশ্চিত করুন (কাউন্টারে ছাপানো টিকিট অনলাইনে ফেরত হয় না)।',
    ],
    stepsEn: [
      'Register on eticket.railway.gov.bd or the Rail Sheba app — an OTP comes to your mobile; enter your NID number and date of birth exactly as on the NID.',
      'Log in and enter origin, destination and date (up to 10 days ahead; sales are reported to open at 8:00 AM).',
      'Pick the train and seat class and choose seats — a maximum of 4 seats per booking is reported.',
      'Pay by bKash/Nagad/Rocket or card — the e-ticket arrives by email and can also be downloaded from Purchase History.',
      'To cancel, go to Purchase History → Cancel → confirm with OTP (a ticket printed at a counter cannot be refunded online).',
    ],
    documentsBn: [
      'মোবাইল নম্বর (OTP-এর জন্য) ও ইমেইল',
      'NID নম্বর ও জন্মতারিখ (১২–১৮ বছর বয়সে জন্ম নিবন্ধন; পাসপোর্টও চলে বলে প্রতিবেদিত)',
      'প্রতিটি টিকিট ক্রেতার পরিচয়ের সাথে যুক্ত থাকে (১ মার্চ ২০২৩ থেকে নিয়ম)',
    ],
    documentsEn: [
      'Mobile number (for OTP) and email',
      'NID number and date of birth (birth certificate for ages 12–18; a passport is also reported to be accepted)',
      'Every ticket is tied to the buyer’s ID (rule since 1 March 2023)',
    ],
    feesBn: [
      'ভাড়া রুট ও শ্রেণিভেদে ভিন্ন — কোনো নির্দিষ্ট ভাড়ার তালিকা এখানে দেওয়া হয়নি; পোর্টালে সার্চ করে দেখুন।',
      'অনলাইন সার্ভিস চার্জ প্রতি আসনে ৳২০ বলে প্রতিবেদিত (অফিসিয়াল হোমপেজে দেখা যায়নি) — কোনো ক্ষেত্রেই ফেরত হয় না।',
      'বাতিলের কাটা হার সময়ের ওপর নির্ভর করে এবং বদলাতে পারে — কেনার আগে eticket.railway.gov.bd-এর Refund Policy দেখুন। অতিরিক্ত কোচে শোভন +২০%, স্নিগ্ধা ও উপরে +৩০% (অফিসিয়াল হোমপেজে উল্লেখ আছে)।',
    ],
    feesEn: [
      'Fares vary by route and class — no fixed fare list is given here; search on the portal.',
      'Online service charge is reported as ৳20 per seat (not shown on the official homepage) — it is never refunded.',
      'The cancellation deduction depends on timing and can change — read the Refund Policy on eticket.railway.gov.bd before buying. Extra coaches: Shovon +20%, Snigdha and above +30% (stated on the official homepage).',
    ],
    officialLinks: [
      { labelBn: 'রেলওয়ে ই-টিকিট', labelEn: 'Railway e-Ticket', url: 'https://eticket.railway.gov.bd/' },
    ],
    relatedTools: [
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
      { slug: 'emergency-numbers', labelBn: 'জরুরি নম্বর', labelEn: 'Emergency Numbers' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'পোর্টালের হোমপেজ সরাসরি খোলা হয়েছে (৩ ডিসেম্বর ২০২৬)। সার্ভিস চার্জ ও ফেরতের হার প্রতিবেদিত — অফিসিয়াল হোমপেজের লেখায় ফেরতের টেবিল দেখা যায়নি, তাই শতাংশের টেবিল ছাপা হয়নি; পোর্টালের Refund Policy-ই চূড়ান্ত।',
    sourceNoteEn:
      'The portal homepage was opened directly (3 December 2026). The service charge and refund rates are as reported — the official homepage text shows no refund table, so no percentage table is printed; the portal’s Refund Policy is final.',
  },
  {
    slug: 'driving-licence-guide',
    titleBn: 'ড্রাইভিং লাইসেন্স',
    titleEn: 'Driving Licence',
    summaryBn:
      'লার্নার থেকে স্মার্ট কার্ড — BRTA সার্ভিস পোর্টালে (BSP) আবেদনের ধাপ, কাগজ ও ফি।',
    summaryEn:
      'From learner to smart card — steps, documents and fees for applying on the BRTA Service Portal (BSP).',
    category: 'government',
    stepsBn: [
      'bsp.brta.gov.bd-এ NID নম্বর, জন্মতারিখ ও মোবাইল নম্বর দিয়ে রেজিস্টার করুন (OTP যাচাই)।',
      'BRTA ফরমে রেজিস্টার্ড ডাক্তার দিয়ে মেডিকেল সনদ পূরণ ও সই করান।',
      'লার্নার লাইসেন্সের আবেদন করুন (গাড়ির শ্রেণি, ঠিকানা), কাগজ আপলোড করে লার্নার ফি অনলাইনে দিন।',
      'লার্নার পেয়ে BRTA সার্কেল অফিসে লিখিত, মৌখিক ও মাঠ পরীক্ষা দিন (পরীক্ষার তারিখ BSP থেকে জানা যায়)।',
      'পাস করলে BSP-তে লগইন করে স্মার্ট কার্ডের ফি দিন; বায়োমেট্রিকস (ছবি/আঙুলের ছাপ/স্বাক্ষর) দিন — তারপর e-DL ডাউনলোড করুন, স্মার্ট কার্ড ডাকে আসবে।',
      'ফেল করলে রি-টেস্ট ফি দিয়ে আবার পরীক্ষা দিন।',
    ],
    stepsEn: [
      'Register on bsp.brta.gov.bd with your NID number, date of birth and mobile number (OTP verification).',
      'Get the medical certificate filled in and signed by a registered doctor on the BRTA form.',
      'Apply for a learner licence (vehicle class, address), upload documents and pay the learner fee online.',
      'With the learner licence, take the written, oral and field tests at the BRTA circle office (the test date comes from BSP).',
      'After passing, log back into BSP and pay the smart card fee; give biometrics (photo/fingerprint/signature) — then download the e-DL; the smart card arrives by post.',
      'If you fail, pay the re-test fee and take the test again.',
    ],
    documentsBn: [
      'NID কার্ড (তথ্য NID ডেটাবেস থেকে আসে)',
      'সাম্প্রতিক ছবি ৩০০×৩০০ পিক্সেল, ১৫০ KB-এর কম',
      'রেজিস্টার্ড ডাক্তারের সইসহ মেডিকেল সনদ (BRTA ফরমে)',
      'বর্তমান ঠিকানা NID-এর সাথে না মিললে ইউটিলিটি বিল (বিদ্যুৎ/গ্যাস/পানি)',
      'শিক্ষাগত সনদ (স্মার্ট কার্ডের ধাপে; পেশাদার লাইসেন্সে ন্যূনতম অষ্টম শ্রেণি বলে প্রতিবেদিত)',
      'পেশাদার লাইসেন্সে অতিরিক্ত: ডোপ টেস্ট রিপোর্ট (প্রতিবেদিত)',
    ],
    documentsEn: [
      'NID card (details are pulled from the NID database)',
      'Recent photo 300×300 px, under 150 KB',
      'Medical certificate signed by a registered doctor (on the BRTA form)',
      'Utility bill (electricity/gas/water) if the current address differs from the NID',
      'Educational certificate (at the smart-card stage; Class 8 minimum is reported for professional licences)',
      'Professional licence additionally: dope-test report (reported)',
    ],
    feesBn: [
      'লার্নার: ১ শ্রেণি ৳৫১৮, ২ শ্রেণি (গাড়ি + মোটরসাইকেল) ৳৭৪৮ — ভ্যাটসহ, অক্টোবর–নভেম্বর ২০২৬-এর গাইডগুলোতে একমত।',
      'নন-পেশাদার স্মার্ট কার্ড (১০ বছর): ৳৪,৫৫৭ ও ৳৪,৬২৮ — দুটি অঙ্কই নভেম্বর ২০২৬-এ প্রকাশিত হয়েছে (BRTA-এর ৫ নভেম্বর ২০২৬-এর নোটিশের ভিত্তিতে দ্বিতীয়টি)। চূড়ান্ত অঙ্ক আবেদনের সময় BSP-তে দেখানো অঙ্কই প্রযোজ্য।',
      'পেশাদার স্মার্ট কার্ড (৫ বছর): ৳২,৮৩২ — দুই সূত্রেই একমত। নবায়ন (প্রতিবেদিত): নন-পেশাদার ৳৪,২১২ / পেশাদার ৳২,৪৮৭।',
    ],
    feesEn: [
      'Learner: 1 category ৳518, 2 categories (car + motorcycle) ৳748 — VAT included, consistent across Oct–Nov 2026 guides.',
      'Non-professional smart card (10 years): ৳4,557 and ৳4,628 — both figures were published in November 2026 (the second from BRTA’s 5 Nov 2026 notice). The final amount is the one shown on BSP when you apply.',
      'Professional smart card (5 years): ৳2,832 — both sources agree. Renewal (reported): non-professional ৳4,212 / professional ৳2,487.',
    ],
    officialLinks: [
      { labelBn: 'BRTA সার্ভিস পোর্টাল (BSP)', labelEn: 'BRTA Service Portal (BSP)', url: 'https://bsp.brta.gov.bd/' },
      { labelBn: 'বিআরটিএ', labelEn: 'BRTA', url: 'https://www.brta.gov.bd/' },
    ],
    relatedTools: [
      { slug: 'driving-licence-fee-calculator', labelBn: 'ড্রাইভিং লাইসেন্স ফি ক্যালকুলেটর', labelEn: 'Driving Licence Fee Calculator' },
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'BSP পোর্টাল সরাসরি খোলা হয়েছে (৩ ডিসেম্বর ২০২৬)। স্মার্ট কার্ডের ফি নিয়ে দুটি অঙ্ক প্রকাশিত আছে বলে রেঞ্জ দেওয়া হয়েছে — একক অঙ্ককে চূড়ান্ত বলা হয়নি। লার্নারের মেয়াদ নিয়ে গাইডগুলোতে ভিন্ন তথ্য আছে, তাই মেয়াদ লেখা হয়নি।',
    sourceNoteEn:
      'The BSP portal was opened directly (3 December 2026). Two figures for the smart card fee are in circulation, so a range is given — no single figure is presented as final. Guides disagree on the learner licence validity, so no duration is stated.',
  },
  {
    slug: 'mygov-guide',
    titleBn: 'myGov',
    titleEn: 'myGov',
    summaryBn:
      'এক ঠিকানায় সরকারি সেবা — myGov-এ এক অ্যাকাউন্টে আবেদন, ট্র্যাকিং ও কাগজ সংরক্ষণ।',
    summaryEn:
      'Government services from one place — one myGov account for applying, tracking and storing documents.',
    category: 'government',
    stepsBn: [
      'mygov.bd বা myGov অ্যাপে গিয়ে Registration-এ যান।',
      'মোবাইলে নাম (ইংরেজিতে) + মোবাইল নম্বর দিন — ৬ সংখ্যার OTP দিয়ে যাচাই করুন (ইমেইল দিয়েও রেজিস্টার করা যায়)।',
      'পাসওয়ার্ড বসান — কমপক্ষে ৮ অক্ষর, বড় হাতের অক্ষর, ছোট হাতের অক্ষর, সংখ্যা ও বিশেষ চিহ্ন (@ # $ % & *) থাকতে হবে।',
      'প্রোফাইলে কাগজপত্র সংরক্ষণ করুন — পরের আবেদনে সেগুলো নিজে থেকেই যুক্ত হয়।',
      'সেবা খুঁজে আবেদন করুন ও ট্র্যাকিং নম্বর দিয়ে Service Management-এ অবস্থা দেখুন।',
    ],
    stepsEn: [
      'Go to mygov.bd or the myGov app and open Registration.',
      'By mobile: enter your name (in English) + mobile number — verify with the 6-digit OTP (you can also register by email).',
      'Set a password — at least 8 characters, with an upper-case letter, a lower-case letter, a digit and a special character (@ # $ % & *).',
      'Save documents in your profile — they auto-attach to later applications.',
      'Find a service, apply, and track it by tracking number in Service Management.',
    ],
    documentsBn: [
      'ছবি ও স্বাক্ষর',
      'NID / পাসপোর্ট / জন্ম নিবন্ধন',
      'TIN ও শিক্ষাগত সনদ (SSC সনদ, সর্বশেষ শিক্ষা সনদ)',
      'CV — প্রতিটি ফাইল সর্বোচ্চ ২ MB, JPG/JPEG/PNG',
    ],
    documentsEn: [
      'Photo and signature',
      'NID / passport / birth registration',
      'TIN and education certificates (SSC certificate, latest education certificate)',
      'CV — each file max 2 MB, JPG/JPEG/PNG',
    ],
    feesBn: [
      'myGov অ্যাকাউন্ট খুলতে কোনো ফি লাগে না বলে প্রতিবেদিত — নিশ্চিত হতে mygov.bd দেখুন।',
      'প্রতিটি সরকারি সেবার নিজস্ব ফি আবেদনের সময় পোর্টালে দেখানো হয়।',
    ],
    feesEn: [
      'Opening a myGov account is reported to be free — check mygov.bd to confirm.',
      'Each government service’s own fee is shown on the portal when you apply.',
    ],
    officialLinks: [
      { labelBn: 'myGov — এক ঠিকানায় সরকারি সেবা', labelEn: 'myGov — Government Services in One Place', url: 'https://www.mygov.bd/' },
    ],
    relatedTools: [
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
      { slug: 'application-letter-writer', labelBn: 'আবেদনপত্র লেখক', labelEn: 'Application Letter Writer' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'mygov.bd সরাসরি খোলা হয়েছে (৩ ডিসেম্বর ২০২৬) — রেজিস্ট্রেশনের ধাপ ও পাসওয়ার্ডের নিয়ম সাইটের FAQ থেকে নেওয়া। সাইটেই লেখা আছে প্রোফাইল ভেরিফিকেশন কার্যক্রম বর্তমানে বন্ধ — তাই NID যাচাইয়ের প্রতিশ্রুতি দেওয়া হয়নি। সেবার সঠিক সংখ্যা সূত্রভেদে ভিন্ন বলে সংখ্যা লেখা হয়নি। সাহায্য: ৩৩৩-০-২।',
    sourceNoteEn:
      'mygov.bd was opened directly (3 December 2026) — the registration steps and password rules come from the site’s FAQ. The site itself says profile verification is currently suspended, so no NID-verification promise is made. The exact service count varies by source, so no number is given. Help: 333-0-2.',
  },
  {
    slug: 'germany-student-visa',
    titleBn: 'জার্মানি স্টুডেন্ট ভিসা',
    titleEn: 'Germany Student Visa',
    summaryBn:
      'জার্মানিতে পড়তে যাওয়ার স্টুডেন্ট ভিসা — ব্লকড অ্যাকাউন্ট, কাগজ ও নতুন ডিজিটাল আবেদন প্রক্রিয়া।',
    summaryEn:
      'Student visa for Germany — blocked account, documents and the new digital application process.',
    category: 'private',
    stepsBn: [
      'প্রথমে জার্মান বিশ্ববিদ্যালয়ের ভর্তির চিঠি (admission letter) নিন — এটা ছাড়া রেজিস্টার করা যায় না।',
      'Consular Services Portal (digital.diplo.de)-এ রেজিস্টার করে সব কাগজ অনলাইনে আপলোড করুন।',
      'প্রাথমিক যাচাইয়ের পর VFS-এর সাথে অ্যাপয়েন্টমেন্ট নিন।',
      'VFS অ্যাপয়েন্টমেন্টে যান — কাগজ জমা ও বায়োমেট্রিকস দিন; VFS দূতাবাসে পাঠায়। প্রয়োজনে দূতাবাসে ইন্টারভিউ হতে পারে।',
      'সিদ্ধান্ত হলে VFS যোগাযোগ করবে — পাসপোর্ট ফেরত নিন। সম্পূর্ণ ফাইলের পর প্রক্রিয়ায় কমপক্ষে প্রায় ৪ সপ্তাহ লাগে; ভিসা শুধু যাত্রার ৩ মাসের মধ্যে দেওয়া যায়।',
    ],
    stepsEn: [
      'First get the admission letter from a German university — you cannot register without it.',
      'Register on the Consular Services Portal (digital.diplo.de) and upload all documents online.',
      'After the preliminary review, book an appointment with VFS.',
      'Attend the VFS appointment — submit documents and biometrics; VFS forwards them to the embassy. A follow-up interview at the embassy is possible.',
      'VFS will contact you when a decision is made — collect your passport. Processing takes at least about 4 weeks after a complete file; the visa can only be issued within 3 months of arrival.',
    ],
    documentsBn: [
      'বৈধ পাসপোর্ট (গত ১০ বছরের মধ্যে ইস্যু, কমপক্ষে ২টি খালি পাতা)',
      'বিশ্ববিদ্যালয়ের ভর্তির চিঠি',
      'আর্থিক সামর্থ্যের প্রমাণ — ব্লকড অ্যাকাউন্ট / স্কলারশিপ / স্পনসরশিপ (Verpflichtungserklärung)',
      'ভ্রমণ স্বাস্থ্য বীমা — জার্মানিতে পৌঁছানো থেকে ভর্তি পর্যন্ত, কমপক্ষে ৩ মাস',
      'ভাষার প্রমাণ — ইংরেজি প্রোগ্রামে IELTS/TOEFL; জার্মান প্রোগ্রামে জার্মান B1 (ভালো বা তার বেশি সুপারিশকৃত)',
      'HSC সনদ ও মার্কশিট; আগের পড়াশোনার ট্রান্সক্রিপ্ট',
      'মোটিভেশন লেটার (চেকলিস্টের ৪ প্রশ্নের উত্তরসহ) ও CV',
      'সই করা আবেদন ফরম ও ঘোষণা; পাসপোর্টের ডেটা পাতার A4 কপি',
    ],
    documentsEn: [
      'Valid passport (issued within the last 10 years, at least 2 empty pages)',
      'Admission letter from the university',
      'Proof of financial means — blocked account / scholarship / sponsorship (Verpflichtungserklärung)',
      'Travel health insurance — from arrival in Germany until enrolment, minimum 3 months',
      'Language proof — IELTS/TOEFL for English programmes; German B1 (good or higher recommended) for German programmes',
      'HSC certificate and mark-sheets; previous study transcripts',
      'Letter of motivation (answering the 4 questions on the checklist) and CV',
      'Signed application form and declaration; A4 copy of the passport data page',
    ],
    feesBn: [
      'ব্লকড অ্যাকাউন্ট: ১২ মাসের জন্য €১১,৯০৪ = মাসে €৯৯২ (ব্যাংক হ্যান্ডলিং ফিসহ) — নিজের নামে জার্মান ব্লকড অ্যাকাউন্টে। ভাষা কোর্স/চাকরি-খোঁজার ভিসার অঙ্ক আলাদা (€১,০৯১/মাস) — গুলিয়ে ফেলবেন না।',
      'ভিসা ফি: €৭৫ (১৮ বছরের কম €৩৭.৫০), দিনের হারে টাকায় দিতে হয়, প্রত্যাখ্যান হলে ফেরত হয় না — ফেডারেল ফরেন অফিসের নির্দেশনা অনুযায়ী (দূতাবাসের পাতায় ইউরোর অঙ্ক ছাপা নেই)।',
      'কাগজ যাচাইয়ের ফি যেখানে লাগে: ৳২৮,০০০ বলে প্রতিবেদিত।',
    ],
    feesEn: [
      'Blocked account: €11,904 for 12 months = €992/month (including bank handling fee) — in a German blocked account in your own name. The language-course / job-seeker figure is different (€1,091/month) — do not mix them up.',
      'Visa fee: €75 (under 18: €37.50), payable in Taka at the day’s rate, non-refundable if refused — per Federal Foreign Office guidance (the embassy page itself does not print the euro figure).',
      'Document verification fee where required: ৳28,000 as reported.',
    ],
    officialLinks: [
      { labelBn: 'জার্মান দূতাবাস ঢাকা — স্টাডি ভিসা', labelEn: 'German Embassy Dhaka — Study Visa', url: 'https://dhaka.diplo.de/bd-en/service/2685884-2685884' },
      { labelBn: 'কনস্যুলার সার্ভিসেস পোর্টাল', labelEn: 'Consular Services Portal', url: 'https://digital.diplo.de/' },
    ],
    relatedTools: [
      { slug: 'study-abroad-cost-estimator', labelBn: 'বিদেশে পড়ার খরচ', labelEn: 'Study Abroad Cost Estimator' },
      { slug: 'currency-remittance-calculator', labelBn: 'কারেন্সি ও রেমিট্যান্স ক্যালকুলেটর', labelEn: 'Currency & Remittance Calculator' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'দূতাবাসের স্টাডি ভিসা পাতা সরাসরি খোলা হয়েছে (৩ ডিসেম্বর ২০২৬)। গুরুত্বপূর্ণ পরিবর্তন: পুরনো অ্যাপয়েন্টমেন্টের অপেক্ষার তালিকা বন্ধ হয়েছে; ১ জানুয়ারি ২০২৭ থেকে পুরোপুরি ডিজিটাল প্রক্রিয়া চালুর ঘোষণা আছে (১৫ নভেম্বর ২০২৬) — আবেদনের আগে dhaka.diplo.de-তে সর্বশেষ নোটিশ দেখুন। পুরনো "২৭ মাসের বেশি" অপেক্ষার তথ্য এখন আর বর্তমান নয়। APS সনদ ভারতের জন্য, বাংলাদেশের জন্য নয়।',
    sourceNoteEn:
      'The embassy’s study-visa page was opened directly (3 December 2026). Important change: the old appointment waiting list is closed; a fully digital process was announced from 1 January 2027 (15 November 2026) — check the latest notice on dhaka.diplo.de before applying. The old “over 27 months” waiting figure is no longer current. The APS certificate applies to India, not Bangladesh.',
  },
  {
    slug: 'flight-ticket',
    titleBn: 'বিমান টিকিট',
    titleEn: 'Flight Tickets',
    summaryBn:
      'বিমান বাংলাদেশ এয়ারলাইন্সের টিকিট অনলাইনে কেনা, পরিবর্তন ও ওয়েব চেক-ইনের নির্দেশিকা।',
    summaryEn:
      'A guide to buying Biman Bangladesh Airlines tickets online, changing them and web check-in.',
    category: 'private',
    stepsBn: [
      'biman-airlines.com-এ One Way / Round Trip / Multi-city বেছে From, To, তারিখ ও যাত্রী সংখ্যা দিন (অনলাইনে সর্বোচ্চ ৬ যাত্রী বলে প্রতিবেদিত)।',
      'ফ্লাইট ও ভাড়া বেছে যাত্রীর নাম দিন — দেশীয় ফ্লাইটে NID-এর নাম হুবহু, আন্তর্জাতিক ফ্লাইটে পাসপোর্টের নাম হুবহু।',
      'কার্ড (Visa/Mastercard), বিকাশ বা নগদে পেমেন্ট করুন — টিকিট ইস্যু হলে রিজার্ভেশন ও টিকিটের বিবরণ ইমেইলে আসবে।',
      'তারিখ বদলাতে Manage Booking-এ ৬ অক্ষরের PNR + যাত্রীর পদবি দিন। ইন্টারলাইন টিকিট অনলাইনে বদলানো যায় না — সেলস অফিসে যেতে হয়।',
      'ওয়েব চেক-ইন ছাড়ার ২৪ ঘণ্টা আগে খোলে; দেশীয় ফ্লাইটে ৩ ঘণ্টা ও আন্তর্জাতিকে ৪ ঘণ্টা আগে বন্ধ হয়। ওয়েব চেক-ইনের পর টিকিট বদল/ফেরত/ব্যাগেজ কেনা যায় না।',
    ],
    stepsEn: [
      'On biman-airlines.com choose One Way / Round Trip / Multi-city and enter From, To, dates and passengers (max 6 per online booking is reported).',
      'Choose the flight and fare and enter passenger names — exactly as on the NID for domestic flights, exactly as on the passport for international flights.',
      'Pay by card (Visa/Mastercard), bKash or Nagad — after the ticket is issued, the reservation and ticket details arrive by email.',
      'To change a date, use Manage Booking with the 6-character PNR + passenger last name. Interline tickets cannot be changed online — visit a sales office.',
      'Web check-in opens 24 hours before departure and closes 3 hours (domestic) / 4 hours (international) before. After web check-in, exchange/refund/baggage purchase is not possible.',
    ],
    documentsBn: [
      'দেশীয় ফ্লাইটে NID (নাম হুবহু মিলতে হবে)',
      'আন্তর্জাতিক ফ্লাইটে পাসপোর্ট (নাম হুবহু মিলতে হবে)',
      'Manage Booking-এর জন্য ৬ অক্ষরের PNR + যাত্রীর পদবি',
    ],
    documentsEn: [
      'NID for domestic flights (name must match exactly)',
      'Passport for international flights (name must match exactly)',
      '6-character PNR + passenger last name for Manage Booking',
    ],
    feesBn: [
      'কোনো নির্দিষ্ট ভাড়া এখানে দেওয়া হয়নি — ভাড়া রুট, তারিখ ও আসনের চাহিদা অনুযায়ী বদলায়; biman-airlines.com-এ সার্চ করে বর্তমান ভাড়া দেখুন।',
      'ফেরতের চার্জের টেবিল এই যাচাইয়ে খোলা হয়নি — টিকিট কেনার আগে বিমানের রিফান্ড নীতি দেখুন।',
    ],
    feesEn: [
      'No fixed fare is given here — fares change by route, date and seat availability; check the live fare on biman-airlines.com.',
      'The refund-charge table was not opened in this check — read Biman’s refund policy before buying a ticket.',
    ],
    officialLinks: [
      { labelBn: 'বিমান বাংলাদেশ এয়ারলাইন্স', labelEn: 'Biman Bangladesh Airlines', url: 'https://www.biman-airlines.com/' },
      { labelBn: 'বিমান — জিজ্ঞাসা (FAQ)', labelEn: 'Biman — FAQ', url: 'https://www.biman-airlines.com/faq' },
    ],
    relatedTools: [
      { slug: 'currency-remittance-calculator', labelBn: 'কারেন্সি ও রেমিট্যান্স ক্যালকুলেটর', labelEn: 'Currency & Remittance Calculator' },
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'বিমানের অফিসিয়াল সাইট সরাসরি খোলা হয়েছে (৩০ নভেম্বর ২০২৬ ক্রল) ও FAQ দেখা হয়েছে। কল সেন্টার: ১৩৬৩৬। যাত্রার ৪৮ ঘণ্টার মধ্যে অনলাইন বুকিং করা যায় না — পুরনো শর্তাবলিতে আছে, বর্তমান সাইটে যাচাই হয়নি, তাই লেখা হয়নি।',
    sourceNoteEn:
      'Biman’s official site was opened directly (30 November 2026 crawl) and the FAQ was checked. Call centre: 13636. The old rule against online booking within 48 hours of departure is in older terms and was not confirmed on the current site, so it is not stated.',
  },
  {
    slug: 'online-shopping',
    titleBn: 'অনলাইন শপিং',
    titleEn: 'Online Shopping',
    summaryBn:
      'নিরাপদে অনলাইনে কেনাকাটা — বিক্রেতা যাচাই, পেমেন্টের নিয়ম ও বিকাশ/নগদ চার্জ।',
    summaryEn:
      'Safe online shopping — checking the seller, payment rules and bKash/Nagad charges.',
    category: 'private',
    stepsBn: [
      'কেনার আগে বিক্রেতা/পেজ যাচাই করুন — রিভিউ, পেজের বয়স ও আগের ক্রেতাদের মন্তব্য দেখুন।',
      'অচেনা বিক্রেতাকে আগাম পেমেন্ট দেবেন না — সম্ভব হলে ক্যাশ অন ডেলিভারি বেছে নিন।',
      'পেমেন্টের সময় অ্যাপে দেখানো চার্জ মিলিয়ে দেখুন — বড় লেনদেনের আগে হার যাচাই করুন।',
      'পণ্য হাতে পেয়ে মিলিয়ে দেখুন, তারপর পেমেন্ট নিশ্চিত করুন (যেখানে সুযোগ আছে)।',
      'অর্ডার নম্বর, পেমেন্টের রসিদ/স্ক্রিনশট ও বিক্রেতার তথ্য সংরক্ষণ করুন।',
      'প্রতারণার শিকার হলে প্ল্যাটফর্মে রিপোর্ট করুন ও নিকটস্থ থানায় জানান।',
    ],
    stepsEn: [
      'Before buying, check the seller/page — look at reviews, the page’s age and earlier buyers’ comments.',
      'Do not pay an unknown seller in advance — choose cash on delivery where possible.',
      'Check the charge shown in the app when paying — confirm the rate before a large transaction.',
      'Check the product on delivery before confirming payment (where that is possible).',
      'Keep the order number, payment receipt/screenshot and the seller’s details.',
      'If you are cheated, report it on the platform and inform the nearest police station.',
    ],
    documentsBn: [
      'অর্ডার নম্বর ও বিক্রেতার তথ্য',
      'পেমেন্টের রসিদ/স্ক্রিনশট',
      'পণ্যের ছবি/বিবরণের স্ক্রিনশট',
    ],
    documentsEn: [
      'Order number and the seller’s details',
      'Payment receipt/screenshot',
      'Screenshot of the product photo/description',
    ],
    feesBn: [
      'বিকাশ ক্যাশ আউট (অফিসিয়াল পেজ): প্রিয় এজেন্ট ৳১৩.৯৫/১,০০০ (সর্বোচ্চ ২ জন, মাসে ৳৫০,০০০ পর্যন্ত); অন্য এজেন্ট ৳১৮.৫০/১,০০০; ATM ৳১৪.৯০/১,০০০। সেন্ড মানি: ৳৫০ পর্যন্ত ফ্রি; ৫টি প্রিয় নম্বরে মাসে ৳২৫,০০০ পর্যন্ত ফ্রি।',
      'নগদ ক্যাশ আউট (nagad.com.bd-এর চার্জের পাতা গাইডগুলো অফিসিয়াল সাইট থেকে পুনরায় মিলিয়েছে, সরাসরি খোলা হয়নি): অ্যাপে ৳১২.৯৯/১,০০০; *১৬৭# (USSD) ৳১৫.০০/১,০০০; নগদ ইসলামিক ৳১৫.০০/১,০০০। সেন্ড মানি ৳৫ — অ্যাপে প্রথম ২টি ট্রান্সফারের চার্জ ক্যাশব্যাক হিসেবে ফেরত।',
      'চার্জ বদলাতে পারে — বড় লেনদেনের আগে অ্যাপে দেখানো হারই চূড়ান্ত।',
    ],
    feesEn: [
      'bKash cash-out (official page): Priyo Agent ৳13.95/1,000 (max 2 agents, up to ৳50,000/month); other agents ৳18.50/1,000; ATM ৳14.90/1,000. Send Money: free up to ৳50; free to 5 Priyo Numbers up to ৳25,000/month.',
      'Nagad cash-out (Nagad charge pages re-checked in guides, not opened directly): app ৳12.99/1,000; *167# (USSD) ৳15.00/1,000; Nagad Islamic ৳15.00/1,000. Send Money ৳5 — the first 2 app transfers’ charge is returned as cashback.',
      'Charges can change — the rate shown in the app is final before a large transaction.',
    ],
    officialLinks: [
      { labelBn: 'বিকাশ — ক্যাশ আউট চার্জ', labelEn: 'bKash — Cash-Out Charges', url: 'https://www.bkash.com/en/products-services/cashout/cashout-from-agent' },
      { labelBn: 'নগদ', labelEn: 'Nagad', url: 'https://www.nagad.com.bd/' },
    ],
    relatedTools: [
      { slug: 'bkash-nagad-calculator', labelBn: 'বিকাশ/নগদ ক্যালকুলেটর', labelEn: 'bKash/Nagad Calculator' },
      { slug: 'currency-remittance-calculator', labelBn: 'কারেন্সি ও রেমিট্যান্স ক্যালকুলেটর', labelEn: 'Currency & Remittance Calculator' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'বিকাশের ক্যাশ আউট পাতা সরাসরি খোলা হয়েছে (৩ ডিসেম্বর ২০২৬); হেল্পলাইন ১৬২৪৭, USSD *২৪৭#। নগদের চার্জের পাতা এই যাচাইয়ে সরাসরি খোলা হয়নি — ৮ অক্টোবর ও ৩০ নভেম্বর ২০২৬-এ গাইডগুলো অফিসিয়াল সাইট থেকে পুনঃযাচাই করেছে বলে লেখা হয়েছে। নগদ ২০২৪ সালের আগস্ট থেকে বাংলাদেশ ব্যাংক নিযুক্ত প্রশাসকের অধীনে চলছে বলে প্রতিবেদিত।',
    sourceNoteEn:
      'bKash’s cash-out page was opened directly (3 December 2026); helpline 16247, USSD *247#. Nagad’s charge page was not opened directly in this check — guides re-checked it on the official site on 8 October and 30 November 2026. Nagad is reported to have run under a Bangladesh Bank-appointed administrator since August 2024.',
  },
  {
    slug: 'utility-bills',
    titleBn: 'বিদ্যুৎ / গ্যাস / পানি বিল',
    titleEn: 'Electricity, Gas & Water Bills',
    summaryBn:
      'বিদ্যুৎ, গ্যাস ও পানির বিল অনলাইনে দেওয়ার নির্দেশিকা — ডেসকো, ডিপিডিসি, নেসকো, তিতাস ও ঢাকা ওয়াসা।',
    summaryEn:
      'A guide to paying electricity, gas and water bills online — DESCO, DPDC, NESCO, Titas and Dhaka WASA.',
    category: 'private',
    stepsBn: [
      'আপনার এলাকার পরিবেশক ঠিক করুন — ঢাকা উত্তরে ডেসকো, দক্ষিণ/মধ্যে ডিপিডিসি, রাজশাহী-রংপুরে নেসকো, গ্যাসে তিতাস, পানিতে ঢাকা ওয়াসা।',
      'বিলের কাগজ থেকে অ্যাকাউন্ট/কাস্টমার নম্বর ও বিলিং মাস নিন।',
      'পরিবেশকের অফিসিয়াল পোর্টাল/অ্যাপে লগইন করে বিল দেখুন ও পেমেন্ট করুন; অথবা বিকাশ/নগদ/রকেটের Pay Bill-এ যান।',
      'পেমেন্টের রসিদ/ট্রানজাকশন নম্বর সংরক্ষণ করুন।',
      'প্রিপেইড মিটার হলে টোকেন/রিচার্জের নিয়ম আলাদা — ডেসকোর প্রিপেইড পোর্টাল বা My DPDC অ্যাপ ব্যবহার করুন।',
    ],
    stepsEn: [
      'Identify your area’s distributor — DESCO in north Dhaka, DPDC in south/central Dhaka, NESCO in Rajshahi–Rangpur, Titas for gas, Dhaka WASA for water.',
      'Take the account/customer number and billing month from the bill paper.',
      'Log in to the distributor’s official portal/app to view and pay the bill; or use bKash/Nagad/Rocket Pay Bill.',
      'Keep the payment receipt/transaction number.',
      'For prepaid meters the token/recharge rules differ — use DESCO’s prepaid portal or the My DPDC app.',
    ],
    documentsBn: [
      'অ্যাকাউন্ট/কাস্টমার নম্বর (বিলের কাগজে থাকে)',
      'বিলিং মাস',
      'মোবাইল নম্বর (OTP ও রসিদের জন্য)',
    ],
    documentsEn: [
      'Account/customer number (on the bill paper)',
      'Billing month',
      'Mobile number (for OTP and receipt)',
    ],
    feesBn: [
      'ঢাকা ওয়াসার আবাসিক পানির হার প্রতি ১,০০০ লিটারে ৳১৬.৭০ বলে প্রতিবেদিত (জুলাই ২০২৪ থেকে) — অফিসিয়াল পাতায় যাচাই হয়নি; বর্তমান হার আপনার বিলেই দেখুন। স্যুয়ারেজ সংযোগ থাকলে পানির চার্জের সমান স্যুয়ারেজ চার্জ যোগ হয় বলে প্রতিবেদিত।',
      'তিতাস গ্যাসের অফিসিয়াল e-payment পোর্টালের লিংক যাচাই হয়নি — তিতাসের বিল বিকাশ/নগদ Pay Bill → Gas → Titas-এ কাস্টমার কোড দিয়ে দেওয়া যায়। পুরনো বার্নার-ভিত্তিক হার (২০২২ সালের) এখন আর বর্তমান বলে ছাপা হয়নি।',
      'বিকাশ Pay Bill ফি (প্রতিবেদিত): ডেসকো/নেসকো/বিপিডিবি ১% সর্বোচ্চ ৳৩০; ডিপিডিসি/পল্লী বিদ্যুৎ ৳৫–৳২৫ (স্ল্যাব অনুযায়ী)।',
    ],
    feesEn: [
      'Dhaka WASA’s residential water rate is reported as ৳16.70 per 1,000 litres (from July 2024) — not confirmed on an official page; check the current rate on your bill. Where a sewerage connection exists, a sewerage charge equal to the water charge is reported to be added.',
      'Titas Gas’s official e-payment portal link could not be verified — Titas bills can be paid via bKash/Nagad Pay Bill → Gas → Titas with the customer code. Old burner-based rates (2022) are not printed as current.',
      'bKash Pay Bill fee (reported): DESCO/NESCO/BPDB 1% max ৳30; DPDC/Palli Bidyut ৳5–৳25 (by slab).',
    ],
    officialLinks: [
      { labelBn: 'ডেসকো প্রিপেইড পোর্টাল', labelEn: 'DESCO Prepaid Portal', url: 'https://prepaid.desco.org.bd/register' },
      { labelBn: 'ডিপিডিসি', labelEn: 'DPDC', url: 'https://www.dpdc.gov.bd/' },
      { labelBn: 'নেসকো কাস্টমার পোর্টাল', labelEn: 'NESCO Customer Portal', url: 'https://customer.nesco.gov.bd/' },
      { labelBn: 'ঢাকা ওয়াসা বিলিং', labelEn: 'Dhaka WASA Billing', url: 'https://billing.dhakawasa.org/login_consumer' },
    ],
    relatedTools: [
      { slug: 'electricity-bill-calculator', labelBn: 'বিদ্যুৎ বিল ক্যালকুলেটর', labelEn: 'Electricity Bill Calculator' },
      { slug: 'gas-bill-calculator', labelBn: 'গ্যাস বিল ক্যালকুলেটর', labelEn: 'Gas Bill Calculator' },
      { slug: 'bkash-nagad-calculator', labelBn: 'বিকাশ/নগদ ক্যালকুলেটর', labelEn: 'bKash/Nagad Calculator' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'ডেসকো প্রিপেইড, ডিপিডিসি, নেসকো ও ঢাকা ওয়াসা বিলিং পোর্টাল সরাসরি খোলা হয়েছে (৩ ডিসেম্বর ২০২৬)। ডেসকোর পোস্টপেইড e-bill পথ (desco.org.bd/ebill) শুধু প্রতিবেদিত — সরাসরি খোলা হয়নি। তিতাসের e-payment পোর্টালের URL পাওয়া যায়নি — তাই লিংক দেওয়া হয়নি। ওয়াসার হার জুলাই ২০২৪-এর প্রতিবেদিত অঙ্ক, বর্তমান বলে দাবি করা হয়নি। হেল্পলাইন (প্রতিবেদিত): ডেসকো ১৬১২০, ডিপিডিসি ১৬১১৬, নেসকো ১৬৬০৩, ওয়াসা ১৬১৬২, জাতীয় বিদ্যুৎ হটলাইন ১৬৯৯৯।',
    sourceNoteEn:
      'The DESCO prepaid, DPDC, NESCO and Dhaka WASA billing portals were opened directly (3 December 2026). DESCO’s postpaid e-bill path (desco.org.bd/ebill) is only reported — not opened directly. No Titas e-payment portal URL was found, so no link is given. The WASA rate is the July 2024 reported figure, not claimed as current. Helplines (reported): DESCO 16120, DPDC 16116, NESCO 16603, WASA 16162, national power hotline 16999.',
  },
  {
    slug: 'doctor-hospital',
    titleBn: 'ডাক্তার / হাসপাতাল',
    titleEn: 'Doctor & Hospital',
    summaryBn:
      'জরুরি নম্বর ৯৯৯, স্বাস্থ্য বাতায়ন ১৬২৬৩ ও ঢাকার বড় সরকারি হাসপাতালের তালিকা।',
    summaryEn:
      'Emergency number 999, health helpline 16263 and a list of Dhaka’s major government hospitals.',
    category: 'emergency',
    stepsBn: [
      'জরুরি অবস্থায় ৯৯৯-এ ফোন করুন — টোল-ফ্রি, ২৪ ঘণ্টা; পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্সের সাথে যুক্ত করে দেয়।',
      'স্বাস্থ্য পরামর্শের জন্য স্বাস্থ্য বাতায়ন ১৬২৬৩-এ ফোন করুন (DGHS, ২৪ ঘণ্টা, ফোনে ডাক্তারের পরামর্শ)।',
      'হাসপাতালে গিয়ে আউটডোর/OPD টিকিট কাউন্টার থেকে টিকিট নিয়ে ডাক্তার দেখান।',
      'বিভাগ ও ডাক্তারের তালিকার জন্য হাসপাতালের নিজস্ব অফিসিয়াল ওয়েবসাইট দেখুন।',
    ],
    stepsEn: [
      'In an emergency call 999 — toll-free, 24/7; it connects you to police, fire service and ambulance.',
      'For health advice call Shasthyo Batayon 16263 (DGHS, 24/7, doctors on the phone).',
      'At the hospital, take a ticket from the outdoor/OPD ticket counter to see a doctor.',
      'For department and doctor lists, check the hospital’s own official website.',
    ],
    documentsBn: [
      'জাতীয় পরিচয়পত্র',
      'আগের প্রেসক্রিপশন/রিপোর্ট (থাকলে)',
      'রোগীর নাম-ঠিকানা ও জরুরি যোগাযোগের নম্বর',
    ],
    documentsEn: [
      'National ID card',
      'Previous prescriptions/reports (if any)',
      'Patient’s name, address and an emergency contact number',
    ],
    feesBn: [
      'জরুরি নম্বর ৯৯৯ ও স্বাস্থ্য বাতায়ন ১৬২৬৩-এ ফোন বিনামূল্যে (টোল-ফ্রি)।',
      'সরকারি হাসপাতালের আউটডোর টিকিটের ফি হাসপাতালভেদে ভিন্ন — কাউন্টারে জেনে নিন; এখানে কোনো নির্দিষ্ট অঙ্ক দেওয়া হয়নি।',
    ],
    feesEn: [
      'Calls to emergency number 999 and health helpline 16263 are free (toll-free).',
      'Government hospital outdoor ticket fees vary by hospital — ask at the counter; no fixed figure is given here.',
    ],
    officialLinks: [
      { labelBn: 'ঢাকা মেডিকেল কলেজ হাসপাতাল', labelEn: 'Dhaka Medical College Hospital', url: 'https://dmc.gov.bd/' },
    ],
    relatedTools: [
      { slug: 'emergency-numbers', labelBn: 'জরুরি নম্বর', labelEn: 'Emergency Numbers' },
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      '৯৯৯ জাতীয় জরুরি সেবা (বাংলাদেশ পুলিশ পরিচালিত, ২০১৭ সালের ১২ ডিসেম্বর চালু) ও ১৬২৬৩ স্বাস্থ্য বাতায়ন — দুটোই একাধিক অফিসিয়াল সূত্রে নিশ্চিত। ঢাকা মেডিকেল কলেজ হাসপাতালের সাইট (dmc.gov.bd) আছে বলে নিশ্চিত করা হয়েছে; অন্য হাসপাতালগুলোর পৃথক সাইট পুনরায় খোলা হয়নি বলে শুধু নাম দেওয়া হয়েছে। কোনো ব্যক্তিগত ডাক্তারের নাম/ফোন দেওয়া হয়নি — সেগুলো যাচাই হয়নি ও ঘন ঘন বদলায়। ফায়ার সার্ভিস ১০২/১৬১৬৩ ও সরকারি তথ্য ৩৩৩ প্রতিবেদিত।',
    sourceNoteEn:
      '999 is the National Emergency Service (run by Bangladesh Police, launched 12 December 2017) and 16263 is Shasthyo Batayon — both confirmed by multiple official sources. Dhaka Medical College Hospital’s site (dmc.gov.bd) was confirmed to exist; other hospitals’ individual sites were not re-opened, so only names are listed. No individual doctor’s name or phone is given — those were not confirmed and change frequently. Fire Service 102/16163 and government information 333 are as reported.',
  },
  {
    slug: 'bhata-allowance',
    titleBn: 'ভাতা',
    titleEn: 'Allowances',
    summaryBn:
      'বয়স্ক, বিধবা ও প্রতিবন্ধী ভাতা — যোগ্যতা, মাসিক টাকা ও আবেদনের উপায়।',
    summaryEn:
      'Old-age, widow and disability allowances — eligibility, monthly amount and how to apply.',
    category: 'government',
    stepsBn: [
      'পরবর্তী আবেদনের রাউন্ডের ঘোষণা দেখুন — dss.bhata.gov.bd ও আপনার উপজেলা সমাজসেবা অফিসে।',
      'রাউন্ড চলাকালে dss.bhata.gov.bd-এ অনলাইনে আবেদন করুন, অথবা উপজেলা/শহর সমাজসেবা অফিসে যোগাযোগ করুন।',
      'স্থানীয় কমিটি (ওয়ার্ড সভা, ইউপি সদস্য) যাচাই করে তালিকা করে।',
      'নির্বাচিত হলে ভাতা আপনার নিজের নামের MFS/ব্যাংক অ্যাকাউন্টে যায়। তালিকাভুক্তির জন্য কাউকে টাকা দেবেন না — আবেদনে কোনো ফি নেই।',
    ],
    stepsEn: [
      'Watch for the next application round’s announcement — on dss.bhata.gov.bd and at your upazila social services office.',
      'During a round, apply online at dss.bhata.gov.bd, or contact the upazila/urban social services office.',
      'The local committee (ward meeting, UP members) verifies and selects the list.',
      'If selected, the allowance goes to the MFS/bank account in your own name. Never pay anyone for enlistment — there is no application fee.',
    ],
    documentsBn: [
      'NID / জন্ম নিবন্ধন',
      'আয়ের তথ্য',
      'নিজের নামে MFS/ব্যাংক অ্যাকাউন্ট',
    ],
    documentsEn: [
      'NID / birth registration',
      'Income information',
      'MFS/bank account in your own name',
    ],
    feesBn: [
      'আবেদনে কোনো ফি নেই — তালিকাভুক্তির জন্য কাউকে টাকা দেবেন না।',
      'মাসিক ভাতা (২০২৬-২৭ অর্থবছরের বাজেটে ঘোষিত হার): বয়স্ক ভাতা ৳৭০০, বিধবা/স্বামী-পরিত্যক্তা ভাতা ৳৭০০, প্রতিবন্ধী ভাতা ৳১,০০০। আগের অর্থবছরে ছিল ৳৬৫০/৳৬৫০/৳৯০০। প্রকৃত পেমেন্ট আপনার উপজেলা সমাজসেবা অফিসে যাচাই করুন।',
    ],
    feesEn: [
      'There is no application fee — never pay anyone for enlistment.',
      'Monthly allowance (FY2026-27 budget-announced rates): old-age allowance ৳700, widow/deserted-women allowance ৳700, disability allowance ৳1,000. The previous financial year’s rates were ৳650/৳650/৳900. Confirm the actual payment at your upazila social services office.',
    ],
    officialLinks: [
      { labelBn: 'সমাজসেবা অধিদপ্তর — ভাতা পোর্টাল', labelEn: 'Department of Social Services — Allowance Portal', url: 'https://dss.bhata.gov.bd/' },
    ],
    relatedTools: [
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
      { slug: 'application-letter-writer', labelBn: 'আবেদনপত্র লেখক', labelEn: 'Application Letter Writer' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'dss.bhata.gov.bd পোর্টাল সরাসরি খোলা হয়েছে (৩ ডিসেম্বর ২০২৬) — DSS-এর সমন্বিত সিস্টেম (ISPMIS)। ভাতার অঙ্ক ২০২৬-২৭ বাজেটে ঘোষিত হার; সর্বশেষ DSS-প্রকাশিত হার ছিল ৳৬৫০/৳৬৫০/৳৯০০ — তাই বাজেট-ঘোষিত বলে লেখা হয়েছে। আবেদনের সঠিক কাগজের তালিকা DSS থেকে যাচাই হয়নি, তাই পূর্ণ তালিকা দেওয়া হয়নি। যোগ্যতা: বয়স্ক ভাতায় পুরুষ ৬৫+, মহিলা ৬২+; বিধবা ভাতায় ১৮+; প্রতিবন্ধী ভাতায় মূল্যায়নকৃত প্রতিবন্ধিতা।',
    sourceNoteEn:
      'The dss.bhata.gov.bd portal was opened directly (3 December 2026) — DSS’s integrated system (ISPMIS). The amounts are the FY2026-27 budget-announced rates; the last DSS-published rates were ৳650/৳650/৳900 — so they are labelled budget-announced. The exact document list was not confirmed from DSS, so no full list is given. Eligibility: old-age allowance men 65+, women 62+; widow allowance 18+; disability allowance for assessed disability.',
  },
  {
    slug: 'visa-check',
    titleBn: 'ভিসা চেক',
    titleEn: 'Visa Check',
    summaryBn:
      'বিএমইটি ক্লিয়ারেন্সের অবস্থা ও চাকরির ভিসার সত্যতা যাচাইয়ের উপায়।',
    summaryEn:
      'How to check BMET clearance status and the authenticity of a job visa.',
    category: 'government',
    stepsBn: [
      'বিএমইটি ক্লিয়ারেন্স দেখতে employee.oep.gov.bd-এ যান — BMET-এ নিবন্ধিত মোবাইল নম্বর + OTP দিয়ে লগইন করুন।',
      'আবেদনের অবস্থা (pending/approved/rejected) দেখুন; QR-কোডযুক্ত ক্লিয়ারেন্স (স্মার্ট) কার্ড ডাউনলোড/প্রিন্ট করুন।',
      'এজেন্সি যাচাই করুন — raims.oep.gov.bd-এ এজেন্সির লাইসেন্স (RL নম্বর) "Active" কি না দেখুন; পাসপোর্ট/টাকা দেওয়ার আগে যাচাই করুন।',
      'চাকরির ভিসার সত্যতা: BMET সৌদি আরব, কাতার, বাহরাইন, সিঙ্গাপুর ও সংযুক্ত আরব আমিরাতের ভিসা অনলাইনে যাচাই করে (বিনামূল্যে, ৩ কর্মদিবসের মধ্যে, ভিসার কপি দিয়ে)।',
      'অন্য দেশের ভিসা সেই দেশের অফিসিয়াল ইমিগ্রেশন সাইটে যাচাই করুন — ভিসা যাচাইয়ের কোনো একক সরকারি পোর্টাল নেই।',
    ],
    stepsEn: [
      'To check BMET clearance, go to employee.oep.gov.bd — log in with the mobile number registered with BMET + OTP.',
      'See the application status (pending/approved/rejected); download/print the QR-code clearance (smart) card.',
      'Check the agency — on raims.oep.gov.bd see whether the agency licence (RL number) is “Active”; verify before handing over your passport or money.',
      'Job visa authenticity: BMET checks visas for Saudi Arabia, Qatar, Bahrain, Singapore and the UAE online (free, within 3 working days, from a copy of the visa).',
      'For other countries, check the visa on that country’s official immigration site — there is no single government visa-check portal.',
    ],
    documentsBn: [
      'পাসপোর্ট (ভিসার কপিসহ)',
      'BMET-এ নিবন্ধিত মোবাইল নম্বর (OTP-এর জন্য)',
      'এজেন্সির RL নম্বর (এজেন্সি যাচাইয়ের জন্য)',
    ],
    documentsEn: [
      'Passport (with a copy of the visa)',
      'Mobile number registered with BMET (for OTP)',
      'Agency RL number (for checking the agency)',
    ],
    feesBn: [
      'বিএমইটি ক্লিয়ারেন্স (স্মার্ট) কার্ড বিনামূল্যে — ৳২৫০ ফি ২০২৪ সালের নভেম্বরে বাতিল হয়েছে। ক্লিয়ারেন্স কার্ডের জন্য কখনো টাকা দেবেন না।',
      'বিএমইটির ভিসা যাচাই বিনামূল্যে।',
    ],
    feesEn: [
      'The BMET clearance (smart) card is free — the ৳250 fee was scrapped in November 2024. Never pay for a clearance card.',
      'BMET’s visa check is free.',
    ],
    officialLinks: [
      { labelBn: 'বিএমইটি', labelEn: 'BMET', url: 'https://bmet.gov.bd/' },
      { labelBn: 'বিদেশগামী কর্মী প্ল্যাটফর্ম (OEP)', labelEn: 'Overseas Employment Platform (OEP)', url: 'https://employee.oep.gov.bd/' },
    ],
    relatedTools: [
      { slug: 'govt-service-links', labelBn: 'সরকারি সেবার লিংক', labelEn: 'Government Service Links' },
      { slug: 'e-passport-fee-calculator', labelBn: 'ই-পাসপোর্ট ফি ক্যালকুলেটর', labelEn: 'e-Passport Fee Calculator' },
    ],
    verifiedDate: '2026-12-03',
    sourceNoteBn:
      'bmet.gov.bd সরাসরি খোলা হয়েছে (৩ ডিসেম্বর ২০২৬) — মেনুতে "আপনার ভিসা যাচাই করুন" আছে, তবে যাচাই পাতার সরাসরি লিংক পাওয়া যায়নি বলে গভীর লিংক দেওয়া হয়নি। OEP পোর্টালগুলো BMET-সংশ্লিষ্ট সূত্রে নিশ্চিত। পুরনো oc.bmet.gov.bd আর চলে না — লিংক দেওয়া হয়নি। হটলাইন: প্রবাসী বন্ধু ১৬১৩৫ (টোল-ফ্রি)।',
    sourceNoteEn:
      'bmet.gov.bd was opened directly (3 December 2026) — its menu has “আপনার ভিসা যাচাই করুন” (Check your visa), but no deep link to the check page was found, so none is given. The OEP portals are confirmed via BMET-linked sources. The old oc.bmet.gov.bd no longer works — it is not linked. Hotline: Probashi Bondhu 16135 (toll-free).',
  },
];

/** Every public route this hub adds (bn/en share the same path —
 *  the /:lang segment carries the language). */
export const SERVICE_ROUTES: string[] = [
  SERVICES_HUB_PATH,
  ...SERVICE_GUIDES.map((g) => servicePath(g.slug)),
];

export function serviceBySlug(slug: string): ServiceGuide | undefined {
  return SERVICE_GUIDES.find((g) => g.slug === slug);
}

export function serviceCategoryLabel(category: ServiceCategory, lang: 'bn' | 'en'): string {
  if (category === 'government') return lang === 'bn' ? 'সরকারি' : 'Government';
  if (category === 'emergency') return lang === 'bn' ? 'জরুরি' : 'Emergency';
  return lang === 'bn' ? 'বেসরকারি' : 'Private';
}
