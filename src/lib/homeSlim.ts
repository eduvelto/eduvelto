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
  { slug: 'minnesota-global-excellence-scholarship-2027', categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-20', headlineBn: 'University of Minnesota Global Excellence বৃত্তি: আবেদনের শেষ তারিখ ১ জানুয়ারি', headlineEn: 'University of Minnesota Global Excellence Scholarship: Apply by 1 January', summaryBn: 'যুক্তরাষ্ট্রের University of Minnesota Twin Cities-এ আন্তর্জাতিক প্রথম বর্ষের শিক্ষার্থীরা বছরে ৫,০০০–২০,০০০ ডলার পর্যন্ত Global Excellence বৃত্তি পেতে পারেন, সর্বোচ্চ চার বছর। আলাদা বৃত্তির আবেদন নেই; ভর্তির আবেদন ও Certification of Finances ফরম সম্পন্ন করলেই স্বয়ংক্রিয়ভাবে বিবেচনা করা হয়। নিয়মিত ভর্তির শেষ তারিখ ১ জানুয়ারি ২০২৭।', summaryEn: 'International freshmen at the University of Minnesota Twin Cities in the USA can receive a Global Excellence Scholarship of $5,000–$20,000 a year for up to four years. There is no separate scholarship application; completing the admission application and the Certification of Finances form brings automatic consideration. The regular admission deadline is 1 January 2027.' },
  { slug: 'paris-cite-smarts-up-scholarship-2027', categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-20', headlineBn: 'ফ্রান্সের Université Paris Cité SMARTS-UP বৃত্তি: ১০,০০০ ইউরো, শেষ তারিখ ১৫ জানুয়ারি', headlineEn: 'Université Paris Cité SMARTS-UP Scholarship: €10,000, Apply by 15 January', summaryBn: 'ফ্রান্সের Université Paris Cité-র SMARTS-UP Graduate Schools প্রোগ্রামে ২০২৭-২৮ শিক্ষাবর্ষে আন্তর্জাতিক স্নাতকোত্তর শিক্ষার্থীদের জন্য এক বছরের ১০,০০০ ইউরোর বৃত্তি দেওয়া হবে। আবেদন শেষ ১৫ জানুয়ারি ২০২৭ দুপুর ১২টা (CET)। বৃত্তিপ্রাপ্তদের বিশ্ববিদ্যালয়ের টিউশন ফি নিজেকেই দিতে হবে।', summaryEn: 'The SMARTS-UP Graduate Schools programme at Université Paris Cité in France offers €10,000 scholarships for one year to international master’s students for the 2027-28 academic year. Applications close at 12:00 noon (CET) on 15 January 2027. Scholarship holders must still pay the university’s tuition fees themselves.' },
  { slug: 'ubc-international-entrance-scholarships-2027', categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-20', headlineBn: 'কানাডার UBC-তে আন্তর্জাতিক প্রবেশ বৃত্তি: আবেদনের শেষ তারিখ ১৫ জানুয়ারি', headlineEn: 'UBC International Entrance Scholarships in Canada: Apply by 15 January', summaryBn: 'কানাডার University of British Columbia (UBC)-তে ২০২৭-২৮ শিক্ষাবর্ষে আন্তর্জাতিক স্নাতক শিক্ষার্থীদের জন্য International Major Entrance Scholarship বছরে ১০,০০০–২৫,০০০ ডলার (নবায়নযোগ্য) এবং Outstanding International Student Award এককালীন ১০,০০০–২৫,০০০ ডলার। আলাদা আবেদন নেই; ১৫ জানুয়ারি ২০২৭-এর মধ্যে ভর্তির আবেদন করলেই স্বয়ংক্রিয়ভাবে বিবেচনা করা হয়।', summaryEn: 'At the University of British Columbia (UBC) in Canada, international undergraduates for 2027-28 can receive the International Major Entrance Scholarship of $10,000–$25,000 a year (renewable) or the one-time Outstanding International Student Award of $10,000–$25,000. There is no separate application; applying for admission by 15 January 2027 brings automatic consideration.' },
  { slug: 'unesco-education-internship-pool-2026', categoryBn: 'আন্তর্জাতিক', categoryEn: 'International', date: '2026-12-20', headlineBn: 'UNESCO শিক্ষা খাতে ইন্টার্নশিপ পুল: আবেদন শেষ ৩১ ডিসেম্বর, অবৈতনিক', headlineEn: 'UNESCO Education Sector Internship Pool: Apply by 31 December, Unpaid', summaryBn: 'UNESCO-র শিক্ষা খাতসহ বিভিন্ন সেক্টর/ব্যুরোর ইন্টার্নশিপ বিজ্ঞপ্তিতে আবেদন শেষ ৩১ ডিসেম্বর ২০২৬ মধ্যরাতে। এটি নির্দিষ্ট পদের আবেদন নয় — ছয় মাসের জন্য ইন্টার্ন প্রার্থী পুলে যোগ দেওয়ার আবেদন; মেয়াদ ১–৬ মাস, সদর দপ্তর, ফিল্ড অফিস বা ইনস্টিটিউটে। ইন্টার্নশিপ সম্পূর্ণ অবৈতনিক।', summaryEn: 'Applications to UNESCO internship notices, including the Education Sector, close at midnight on 31 December 2026. This is not an application for a specific post — it joins a pool of intern candidates valid for six months, for placements of 1 to 6 months at Headquarters, Field Offices or Institutes. The internship is entirely unpaid.' },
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
  { slug: 'vwb-application-guide', path: '/guides/vwb-application-guide', titleBn: 'ভিডব্লিউবি কার্ডের আবেদন: ৩০ কেজি চাল পাওয়ার নিয়ম', titleEn: 'How to Apply for the VWB Card: 30 kg of Rice a Month', category: 'government', updatedAt: '2026-12-15' },
  { slug: 'pdf-merge-guide', path: '/guides/pdf-merge-guide', titleBn: 'PDF ফাইল একত্র করার নিয়ম', titleEn: 'How to Merge PDF Files', category: 'pdf', updatedAt: '2026-12-06' },
  { slug: 'pdf-split-guide', path: '/guides/pdf-split-guide', titleBn: 'PDF ভাগ করার নিয়ম', titleEn: 'How to Split a PDF File', category: 'pdf', updatedAt: '2026-12-06' },
  { slug: 'pdf-to-word-guide', path: '/guides/pdf-to-word-guide', titleBn: 'PDF থেকে Word করার নিয়ম', titleEn: 'How to Convert PDF to Word', category: 'pdf', updatedAt: '2026-12-06' },
  { slug: 'image-to-pdf-guide', path: '/guides/image-to-pdf-guide', titleBn: 'ছবি থেকে PDF বানানোর নিয়ম', titleEn: 'How to Turn Images into a PDF', category: 'pdf', updatedAt: '2026-12-06' },
  { slug: 'pdf-to-jpg-guide', path: '/guides/pdf-to-jpg-guide', titleBn: 'PDF-এর পাতা JPG করার নিয়ম', titleEn: 'How to Convert PDF Pages to JPG', category: 'pdf', updatedAt: '2026-12-06' },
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
