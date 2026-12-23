// Eduvelto — homepage SLIM data (GENERATED — DO NOT EDIT).
// Derived by scripts/generate-home-slim.mjs from lib/news.ts +
// lib/publicGuideMeta.ts — re-run after news/guide updates.
// HomePage (eager/prerendered) shows only these rows; the full
// 168 KB + 137 KB data files load with the lazy news/guide routes,
// keeping them out of the entry bundle. homeSlim.test.ts guards drift.
import type { PublicGuideCategory } from './publicGuideMeta';

export interface HomeNewsItem {
  slug: string;
  categoryBn: string;
  categoryEn: string;
  date: string;
  headlineBn: string;
  headlineEn: string;
  summaryBn: string;
  summaryEn: string;
}

/** Latest 4 news stories, newest first (homepage News section). */
export const HOME_NEWS: HomeNewsItem[] = [
  { slug: 'mpo-teachers-ninth-pay-scale-finance-approval-2026', categoryBn: 'শিক্ষা', categoryEn: 'Education', date: '2026-12-22', headlineBn: 'এমপিওভুক্ত শিক্ষক-কর্মচারীদের নবম পে-স্কেলের বেতনে অর্থ বিভাগের সম্মতি, এখন শিক্ষা মন্ত্রণালয়ের আদেশের অপেক্ষা', headlineEn: 'Finance Division Agrees Ninth Pay Scale Salaries for MPO Teachers and Staff; Education Ministry Order Now Awaited', summaryBn: 'বেসরকারি স্কুল-কলেজের এমপিওভুক্ত শিক্ষক-কর্মচারীদের নবম জাতীয় পে-স্কেল অনুযায়ী বেতন-ভাতা দিতে সম্মতি দিয়েছে অর্থ বিভাগ। ২১ ডিসেম্বর সন্ধ্যায় সম্মতির চিঠি মাধ্যমিক ও উচ্চশিক্ষা বিভাগে পাঠানো হয়েছে; এখন শিক্ষা মন্ত্রণালয়ের সরকারি আদেশ (জিও) জারির অপেক্ষা।', summaryEn: 'The Finance Division has agreed that MPO-listed teachers and staff of private schools and colleges will be paid salaries and allowances under the ninth national pay scale. Its consent letter was sent to the Secondary and Higher Education Division on the evening of 21 December; a government order (GO) from the Education Ministry is now awaited.' },
  { slug: 'national-vitamin-a-plus-campaign-29-december-2026', categoryBn: 'স্বাস্থ্য', categoryEn: 'Health', date: '2026-12-22', headlineBn: 'জাতীয় ভিটামিন এ প্লাস ক্যাম্পেইন ২৯ ডিসেম্বর, ৬–৫৯ মাস বয়সী শিশুদের ক্যাপসুল খাওয়ানো হবে', headlineEn: 'National Vitamin A Plus Campaign on 29 December for Children Aged 6–59 Months', summaryBn: 'মঙ্গলবার, ২৯ ডিসেম্বর ২০২৬ সকাল ৮টা থেকে বিকেল ৪টা পর্যন্ত সারা দেশে জাতীয় ভিটামিন এ প্লাস ক্যাম্পেইনের দ্বিতীয় রাউন্ড চলবে। ৬ থেকে ৫৯ মাস বয়সী শিশুদের বয়স অনুযায়ী নীল বা লাল ক্যাপসুল খাওয়ানো হবে; বাদ পড়া শিশুদের জন্য পরের চার দিন খোঁজ করে ক্যাপসুল দেওয়ার ব্যবস্থা থাকবে।', summaryEn: 'The second round of the National Vitamin A Plus Campaign will run across Bangladesh on Tuesday, 29 December 2026, from 8am to 4pm. Children aged 6 to 59 months will receive a blue or red capsule according to age, and teams will search for missed children over the following four days.' },
  { slug: 'cuet-admission-test-23-january-2027', categoryBn: 'ভর্তি', categoryEn: 'Admissions', date: '2026-12-22', headlineBn: 'চুয়েটের স্নাতক ভর্তি পরীক্ষা ২৩ জানুয়ারি ২০২৭, এমসিকিউ পদ্ধতিতে, কেন্দ্র শুধু চট্টগ্রামে', headlineEn: 'CUET Undergraduate Admission Test on 23 January 2027; MCQ Format, Centres Only in Chattogram', summaryBn: 'চট্টগ্রাম প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়ের (চুয়েট) ২০২৬-২৭ শিক্ষাবর্ষের স্নাতক ভর্তি পরীক্ষা শনিবার, ২৩ জানুয়ারি ২০২৭। গতবারের মতো এমসিকিউ পদ্ধতিতে পরীক্ষা হবে এবং চট্টগ্রামের বাইরে কোনো কেন্দ্র থাকবে না। আবেদনসহ বিস্তারিত বিজ্ঞপ্তি শিগগিরই আসছে।', summaryEn: 'The undergraduate admission test for the 2026-27 session at Chittagong University of Engineering and Technology (CUET) will be held on Saturday, 23 January 2027. Like last year it will be an MCQ test, with no centre outside Chattogram. A detailed circular, including applications, is due shortly.' },
  { slug: 'nu-masters-professional-merit-list-22-december-2026', categoryBn: 'ভর্তি', categoryEn: 'Admissions', date: '2026-12-22', headlineBn: 'জাতীয় বিশ্ববিদ্যালয় মাস্টার্স (প্রফেশনাল) মেধাতালিকা আজ বিকেল ৪টায়, চূড়ান্ত ভর্তি ফরম ৬ জানুয়ারি পর্যন্ত', headlineEn: 'National University Masters (Professional) Merit List Today at 4pm; Final Admission Form by 6 January', summaryBn: 'আজ মঙ্গলবার বিকেল ৪টা থেকে SMS-এ এবং রাত ৯টা থেকে ভর্তির ওয়েবসাইটে কোর্সভিত্তিক মেধাতালিকা পাওয়া যাবে। মেধাতালিকায় স্থান পেলে ৬ জানুয়ারি ২০২৭-এর মধ্যে চূড়ান্ত ভর্তি ফরম পূরণ করতে হবে; ক্লাস শুরু ১১ জানুয়ারি।', summaryEn: 'Course-wise merit lists will be available by SMS from 4pm today, Tuesday, and on the admission website from 9pm. Selected candidates must complete the final admission form by 6 January 2027; classes begin on 11 January.' },
];

export interface HomeGuideItem {
  slug: string;
  path: string;
  titleBn: string;
  titleEn: string;
  category?: PublicGuideCategory;
  updatedAt: string;
}

/** Latest 6 guides by updatedAt (homepage Latest Updates merge). */
export const HOME_GUIDES: HomeGuideItem[] = [
  { slug: 'gst-admission-preparation', path: '/guides/gst-admission-preparation', titleBn: 'GST গুচ্ছ ভর্তি প্রস্তুতি গাইড', titleEn: 'GST Cluster Admission Preparation Guide', category: 'admission', updatedAt: '2026-12-22' },
  { slug: 'du-admission-preparation', path: '/guides/du-admission-preparation', titleBn: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি', titleEn: 'Dhaka University Admission Preparation', category: 'admission', updatedAt: '2026-12-22' },
  { slug: 'bcs-written-marks-distribution-guide', path: '/guides/bcs-written-marks-distribution-guide', titleBn: 'বিসিএস লিখিত পরীক্ষার নম্বর বণ্টন — সাধারণ ও কারিগরি ক্যাডার', titleEn: 'BCS Written Exam Marks Distribution — General & Technical Cadres', category: 'bcs', updatedAt: '2026-12-22' },
  { slug: 'vwb-application-guide', path: '/guides/vwb-application-guide', titleBn: 'ভিডব্লিউবি কার্ডের আবেদন: ৩০ কেজি চাল পাওয়ার নিয়ম', titleEn: 'How to Apply for the VWB Card: 30 kg of Rice a Month', category: 'government', updatedAt: '2026-12-15' },
  { slug: 'pdf-merge-guide', path: '/guides/pdf-merge-guide', titleBn: 'PDF ফাইল একত্র করার নিয়ম', titleEn: 'How to Merge PDF Files', category: 'pdf', updatedAt: '2026-12-06' },
  { slug: 'pdf-split-guide', path: '/guides/pdf-split-guide', titleBn: 'PDF ভাগ করার নিয়ম', titleEn: 'How to Split a PDF File', category: 'pdf', updatedAt: '2026-12-06' },
];

export interface HomeJobCard {
  slug: string; bn: string; en: string; orgBn: string; orgEn: string;
  stepsBn: string; stepsEn: string; accent: string;
  fullBn?: string; fullEn?: string;
}
export interface HomeJobGroup {
  category: { slug: string; bn: string; en: string };
  exams: HomeJobCard[];
}
/** Slim job category groups for the homepage Jobs tab (full job
 *  catalogue stays in the lazy /jobs routes). */
export const HOME_JOB_GROUPS: HomeJobGroup[] = [
  {
    "category": {
      "slug": "bcs-bpsc",
      "bn": "BCS ও BPSC",
      "en": "BCS & BPSC"
    },
    "exams": [
      {
        "slug": "bcs",
        "bn": "বিসিএস",
        "en": "BCS",
        "orgBn": "বাংলাদেশ পাবলিক সার্ভিস কমিশন (BPSC)",
        "orgEn": "Bangladesh Public Service Commission (BPSC)",
        "stepsBn": "প্রিলি → লিখিত → ভাইভা",
        "stepsEn": "Preliminary → Written → Viva",
        "accent": "#12766E"
      },
      {
        "slug": "bpsc-non-cadre",
        "bn": "BPSC নন-ক্যাডার",
        "en": "BPSC Non-Cadre",
        "orgBn": "বাংলাদেশ পাবলিক সার্ভিস কমিশন (BPSC)",
        "orgEn": "Bangladesh Public Service Commission (BPSC)",
        "stepsBn": "আবেদন যাচাই → লিখিত/ব্যবহারিক → ভাইভা",
        "stepsEn": "Application screening → Written/Practical → Viva",
        "accent": "#9D174D"
      }
    ]
  },
  {
    "category": {
      "slug": "govt",
      "bn": "সরকারি চাকরি",
      "en": "Government Jobs"
    },
    "exams": [
      {
        "slug": "ministries",
        "bn": "মন্ত্রণালয় ও অধিদপ্তর",
        "en": "Ministries & Directorates",
        "orgBn": "বিভিন্ন মন্ত্রণালয় ও অধিদপ্তর",
        "orgEn": "Various ministries and directorates",
        "stepsBn": "বিজ্ঞপ্তি অনুযায়ী",
        "stepsEn": "As per circular",
        "accent": "#3730A3"
      },
      {
        "slug": "dgfood",
        "bn": "খাদ্য অধিদপ্তর",
        "en": "DGFood",
        "orgBn": "খাদ্য অধিদপ্তর (DGFood)",
        "orgEn": "Directorate General of Food (DGFood)",
        "stepsBn": "MCQ → লিখিত → ভাইভা",
        "stepsEn": "MCQ → Written → Viva",
        "accent": "#C2410C"
      },
      {
        "slug": "cag",
        "bn": "CAG",
        "en": "CAG",
        "orgBn": "মহাহিসাব নিরীক্ষক ও নিয়ন্ত্রকের কার্যালয় (CAG)",
        "orgEn": "Office of the Comptroller and Auditor General (CAG)",
        "stepsBn": "লিখিত/MCQ → টাইপিং/ব্যবহারিক → ভাইভা",
        "stepsEn": "Written/MCQ → Typing/Practical → Viva",
        "accent": "#92400E"
      },
      {
        "slug": "bfsa",
        "bn": "BFSA",
        "en": "BFSA",
        "orgBn": "বাংলাদেশ নিরাপদ খাদ্য কর্তৃপক্ষ (BFSA)",
        "orgEn": "Bangladesh Food Safety Authority (BFSA)",
        "stepsBn": "MCQ → লিখিত → ভাইভা",
        "stepsEn": "MCQ → Written → Viva",
        "accent": "#1E40AF"
      },
      {
        "slug": "grade-11-20",
        "bn": "সরকারি চাকরি (১১–২০ গ্রেড)",
        "en": "Government Jobs (Grades 11–20)",
        "orgBn": "বিভিন্ন মন্ত্রণালয়, অধিদপ্তর ও সংস্থা",
        "orgEn": "Various ministries, departments and organisations",
        "stepsBn": "বিজ্ঞপ্তি অনুযায়ী",
        "stepsEn": "As per circular",
        "accent": "#365314"
      }
    ]
  },
  {
    "category": {
      "slug": "bank",
      "bn": "ব্যাংক",
      "en": "Bank"
    },
    "exams": [
      {
        "slug": "bank",
        "bn": "ব্যাংক",
        "en": "Bank",
        "orgBn": "ব্যাংকার্স সিলেকশন কমিটি (BSCS), বাংলাদেশ ব্যাংক",
        "orgEn": "Bankers Selection Committee (BSCS), Bangladesh Bank",
        "stepsBn": "প্রিলি → লিখিত → ভাইভা",
        "stepsEn": "Preliminary → Written → Viva",
        "accent": "#1D4ED8"
      }
    ]
  },
  {
    "category": {
      "slug": "primary-teacher",
      "bn": "প্রাথমিক শিক্ষক",
      "en": "Primary Teacher"
    },
    "exams": [
      {
        "slug": "primary-teacher",
        "bn": "প্রাথমিক শিক্ষক",
        "en": "Primary Teacher",
        "orgBn": "প্রাথমিক শিক্ষা অধিদপ্তর (DPE)",
        "orgEn": "Directorate of Primary Education (DPE)",
        "stepsBn": "লিখিত (MCQ) → ভাইভা",
        "stepsEn": "Written (MCQ) → Viva",
        "accent": "#15803D"
      }
    ]
  },
  {
    "category": {
      "slug": "ntrca-teacher",
      "bn": "NTRCA ও শিক্ষক নিয়োগ",
      "en": "NTRCA & Teacher Recruitment"
    },
    "exams": [
      {
        "slug": "ntrca",
        "bn": "NTRCA",
        "en": "NTRCA",
        "orgBn": "বেসরকারি শিক্ষক নিবন্ধন ও প্রত্যয়ন কর্তৃপক্ষ (NTRCA)",
        "orgEn": "Non-Government Teachers Registration & Certification Authority (NTRCA)",
        "stepsBn": "প্রিলি → লিখিত → ভাইভা",
        "stepsEn": "Preliminary → Written → Viva",
        "accent": "#7E22CE"
      }
    ]
  },
  {
    "category": {
      "slug": "defence-police",
      "bn": "সেনা/নৌ/বিমান বাহিনী ও পুলিশ",
      "en": "Defence & Police"
    },
    "exams": [
      {
        "slug": "defence",
        "bn": "প্রতিরক্ষা",
        "en": "Defence",
        "orgBn": "বাংলাদেশ পুলিশ, সেনাবাহিনী, নৌবাহিনী ও বিমান বাহিনী",
        "orgEn": "Bangladesh Police, Army, Navy and Air Force",
        "stepsBn": "বিজ্ঞপ্তি অনুযায়ী",
        "stepsEn": "As per circular",
        "accent": "#B91C1C"
      }
    ]
  },
  {
    "category": {
      "slug": "autonomous",
      "bn": "স্বায়ত্তশাসিত ও বিশেষায়িত প্রতিষ্ঠান",
      "en": "Autonomous & Specialised Institutions"
    },
    "exams": [
      {
        "slug": "autonomous",
        "bn": "স্বায়ত্তশাসিত প্রতিষ্ঠান",
        "en": "Autonomous Institutions",
        "orgBn": "বিভিন্ন স্বায়ত্তশাসিত প্রতিষ্ঠান ও কর্পোরেশন",
        "orgEn": "Various autonomous institutions and corporations",
        "stepsBn": "বিজ্ঞপ্তি অনুযায়ী",
        "stepsEn": "As per circular",
        "accent": "#0E7490"
      }
    ]
  },
  {
    "category": {
      "slug": "ngo-private",
      "bn": "NGO ও বেসরকারি",
      "en": "NGO & Private"
    },
    "exams": [
      {
        "slug": "private-ngo",
        "bn": "বেসরকারি ও এনজিও",
        "en": "Private & NGO Jobs",
        "orgBn": "বেসরকারি প্রতিষ্ঠান ও এনজিও",
        "orgEn": "Private organisations and NGOs",
        "stepsBn": "প্রতিষ্ঠান অনুযায়ী",
        "stepsEn": "As per organisation",
        "accent": "#A21CAF"
      }
    ]
  },
  {
    "category": {
      "slug": "it-professional",
      "bn": "IT ও পেশাগত চাকরি",
      "en": "IT & Professional Jobs"
    },
    "exams": [
      {
        "slug": "it-professional",
        "bn": "IT ও পেশাগত চাকরি",
        "en": "IT & Professional Jobs",
        "orgBn": "বিভিন্ন IT ও পেশাগত প্রতিষ্ঠান",
        "orgEn": "Various IT and professional organisations",
        "stepsBn": "বিজ্ঞপ্তি অনুযায়ী",
        "stepsEn": "As per circular",
        "accent": "#1E3A5F"
      }
    ]
  },
  {
    "category": {
      "slug": "other-competitive",
      "bn": "অন্যান্য প্রতিযোগিতামূলক নিয়োগ পরীক্ষা",
      "en": "Other Competitive Exams"
    },
    "exams": [
      {
        "slug": "others",
        "bn": "অন্যান্য সরকারি চাকরি",
        "en": "Other Govt Jobs",
        "orgBn": "বিভিন্ন অধিদপ্তর ও সংস্থা",
        "orgEn": "Various departments and organisations",
        "stepsBn": "বিজ্ঞপ্তি অনুযায়ী",
        "stepsEn": "As per circular",
        "accent": "#57534E"
      }
    ]
  }
];

export interface HomeGame {
  id: string; path: string; icon: string;
  nameBn: string; nameEn: string; descBn: string; descEn: string;
}
/** The 4 homepage brain games (full registry stays on /games). */
export const HOME_GAMES: HomeGame[] = [
  {
    "id": "wordle",
    "path": "/games/wordle",
    "icon": "🔤",
    "nameBn": "ওয়ার্ডল",
    "nameEn": "Wordle",
    "descBn": "৫ অক্ষরের শব্দটি ৬ চেষ্টায় ধরুন — Eduvelto অভিধানের শব্দে।",
    "descEn": "Guess the 5-letter word in 6 tries — from the Eduvelto dictionary."
  },
  {
    "id": "sudoku",
    "path": "/games/sudoku",
    "icon": "🧩",
    "nameBn": "সুডোকু",
    "nameEn": "Sudoku",
    "descBn": "৯×৯ ছকে ১–৯ বসান — প্রতিটি সারি, কলাম আর বাক্সে একবার করে।",
    "descEn": "Fill the 9×9 grid with 1–9 — once in every row, column and box."
  },
  {
    "id": "math-duel",
    "path": "/games/math-duel",
    "icon": "➗",
    "nameBn": "গণিতের লড়াই",
    "nameEn": "Math Duel",
    "descBn": "৬০ সেকেন্ডে যত বেশি অঙ্ক পারো — ধারাবাহিক সঠিক উত্তরে বোনাস!",
    "descEn": "How many sums can you solve in 60 seconds — streaks earn bonus points!"
  },
  {
    "id": "map-pin",
    "path": "/games/map-pin",
    "icon": "📍",
    "nameBn": "ম্যাপ পিন",
    "nameEn": "Map Pin",
    "descBn": "জায়গার নাম দেখে মানচিত্রে পিন বসান — আসল জায়গার যত কাছে, তত পয়েন্ট!",
    "descEn": "Read the place name and drop a pin on the map — the closer to the real spot, the more points!"
  }
];

/** Homepage store cards: landing path + price for p34/p32/p33. */
export const HOME_STORE: Record<string, { path: string; price: number }> = {
  "p34": {
    "path": "/store/current-recruitment-notes-bundle",
    "price": 399
  },
  "p32": {
    "path": "/store/police-cadet-sub-inspector-note",
    "price": 150
  },
  "p33": {
    "path": "/store/bangladesh-bank-assistant-director-note",
    "price": 150
  }
};
