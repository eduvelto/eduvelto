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
  { slug: 'bangladesh-education-holiday-list-academic-calendar-2027', categoryBn: 'শিক্ষা সংবাদ', categoryEn: 'Education News', date: '2026-12-22', headlineBn: '২০২৭ সালের শিক্ষাপঞ্জি ও ছুটির তালিকা প্রকাশ, রমজান-ঈদে টানা ১৮ দিন ছুটি', headlineEn: 'Bangladesh Publishes 2027 Academic Calendar and Holiday List; 18-Day Ramadan-Eid Break', summaryBn: '২০২৭ শিক্ষাবর্ষে সাপ্তাহিক ছুটি ছাড়া ৫৪ দিন ছুটি থাকবে। রমজান ও ঈদুল ফিতরে ২৪ ফেব্রুয়ারি থেকে ১৩ মার্চ পর্যন্ত টানা ১৮ দিন শিক্ষাপ্রতিষ্ঠান বন্ধ থাকবে।', summaryEn: 'Institutions will have 54 holidays in 2027 excluding weekends. The Ramadan and Eid-ul-Fitr break runs for 18 days, from 24 February to 13 March.' },
  { slug: 'university-admission-test-dates-2026-27', categoryBn: 'ভর্তি', categoryEn: 'Admissions', date: '2026-12-21', headlineBn: 'বিশ্ববিদ্যালয় ভর্তি পরীক্ষা ২০২৬-২৭: কোনটি কবে, এক নজরে সব তারিখ', headlineEn: 'University Admission Tests 2026-27: All Exam Dates at a Glance', summaryBn: 'ঢাকা বিশ্ববিদ্যালয়ের চারুকলা ২২ ডিসেম্বর ও ব্যবসায় শিক্ষা ২৬ ডিসেম্বর ২০২৬। জানুয়ারি ২০২৭-এ কৃষি গুচ্ছ, জগন্নাথ, KUET, জাহাঙ্গীরনগর, BUP, SUST, CUET, RUET, BUTEX ও চট্টগ্রাম; ফেব্রুয়ারিতে BUET, খুলনা, কুমিল্লা ও রাজশাহী; মার্চে GST গুচ্ছ। যেসব তারিখ এখনো অফিসিয়ালি ঘোষণা হয়নি, সেগুলো আলাদা করে বলা হয়েছে।', summaryEn: 'DU Fine Arts is on 22 December and Business Studies on 26 December 2026. January 2027 brings the agriculture cluster, Jagannath, KUET, Jahangirnagar, BUP, SUST, CUET, RUET, BUTEX and Chittagong; February brings BUET, Khulna, Comilla and Rajshahi; GST follows in March. Dates not yet officially announced are marked separately.' },
  { slug: 'bank-cyber-threat-online-services-limited-december-2026', categoryBn: 'বাংলাদেশ সংবাদ', categoryEn: 'Bangladesh News', date: '2026-12-21', headlineBn: 'সাইবার হুমকিতে কয়েকটি ব্যাংকের অনলাইন সেবা সীমিত', headlineEn: 'Several Banks Limit Online Services Amid Cyber Threats', summaryBn: 'সাইবার হামলার সতর্কতায় কয়েকটি ব্যাংক ডিজিটাল সেবা বন্ধ বা সীমিত করেছে। গ্রাহকদের ওটিপি ও পাসওয়ার্ড না দেওয়ার পরামর্শ দেওয়া হচ্ছে।', summaryEn: 'Several banks have suspended or limited digital services after cyber-threat warnings. Customers are urged never to share OTPs or passwords.' },
  { slug: 'unesco-273-million-out-of-school-2024', categoryBn: 'বিশ্ব সংবাদ', categoryEn: 'World News', date: '2026-12-21', headlineBn: '২০২৪ সালে স্কুলের বাইরে ছিল ২৭ কোটি ৩০ লাখ শিশু ও তরুণ: UNESCO', headlineEn: '273 Million Children and Youth Were Out of School in 2024, UNESCO Reports', summaryBn: 'UNESCO জানিয়েছে, ২০২৪ সালে বিশ্বে ২৭ কোটি ৩০ লাখ শিশু, কিশোর ও তরুণ স্কুলের বাইরে ছিল—প্রতি ছয়জনে একজন।', summaryEn: 'UNESCO estimates 273 million children, adolescents and youth were out of school in 2024 — one in six worldwide.' },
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
