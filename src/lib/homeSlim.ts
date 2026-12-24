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
  { slug: 'diploma-engineering-3rd-4th-semester-final-list-2026', categoryBn: 'ভর্তি', categoryEn: 'Admission', date: '2026-12-24', headlineBn: 'ডিপ্লোমা ইন ইঞ্জিনিয়ারিংয়ে সরাসরি ৩য় ও ৪র্থ পর্বে ভর্তির চূড়ান্ত তালিকা প্রকাশ, ভুল থাকলে সংশোধন ২৭ ডিসেম্বরের মধ্যে', headlineEn: 'Final List Published for Direct 3rd and 4th Semester Diploma in Engineering Admission, Corrections by 27 December', summaryBn: 'চার বছর মেয়াদি ডিপ্লোমা ইন ইঞ্জিনিয়ারিং শিক্ষাক্রমে সরাসরি তৃতীয় ও চতুর্থ পর্বের শূন্য আসনে ভর্তি হওয়া শিক্ষার্থীদের চূড়ান্ত তালিকা প্রকাশ করেছে বাংলাদেশ কারিগরি শিক্ষা বোর্ড। কাগজপত্র যাচাই শেষে তৃতীয় পর্বে ৪৫২ জন, চতুর্থ পর্বে ২০১ জন এবং মেরিন ট্রেডে ৫ জনসহ মোট ৬৫৮ জন শিক্ষার্থীর তথ্য চূড়ান্ত করা হয়েছে। তালিকায় ভুল থাকলে ২৭ ডিসেম্বরের মধ্যে প্রমাণকসহ বোর্ডে যোগাযোগ করতে হবে।', summaryEn: 'The Bangladesh Technical Education Board has published the final list of students admitted directly to vacant seats in the third and fourth semesters of the Diploma in Engineering programme. After document verification, 658 students have been finalised: 452 in the third semester, 201 in the fourth and 5 in Marine Trade. Errors must be reported with documents by 27 December.' },
  { slug: '50th-bcs-non-cadre-result-2026', categoryBn: 'পরীক্ষার ফল', categoryEn: 'Exam Results', date: '2026-12-24', headlineBn: '৫০তম বিসিএসের নন-ক্যাডার ফল প্রকাশ: ৩৯৯ পদের বিপরীতে মনোনয়ন পেলেন ৩৯৬ জন', headlineEn: '50th BCS Non-Cadre Result Published: 396 Nominated Against 399 Posts', summaryBn: 'বাংলাদেশ সরকারি কর্ম কমিশন (পিএসসি) ৫০তম বিসিএস পরীক্ষা-২০২৫-এর অধীন নন-ক্যাডার পদে চূড়ান্ত মনোনয়নের ফল প্রকাশ করেছে। বৃহস্পতিবার, ২৪ ডিসেম্বর ২০২৬ সন্ধ্যায় প্রকাশিত অফিসিয়াল নোটিশ অনুযায়ী বিভিন্ন মন্ত্রণালয় ও বিভাগের নবম থেকে দ্বাদশ গ্রেডের ৩৯৯টি শূন্য পদের বিপরীতে ৩৯৬ জন প্রার্থীকে সাময়িকভাবে মনোনয়ন দেওয়া হয়েছে। যোগ্য প্রার্থী না পাওয়ায় তিনটি পদ শূন্য রাখা হয়েছে।', summaryEn: 'The Bangladesh Public Service Commission (PSC) has published the final nomination result for non-cadre posts under the 50th BCS Examination 2025. According to the official notice published on the evening of Thursday, 24 December 2026, 396 candidates have been provisionally nominated against 399 vacant posts in grades 9 to 12 across various ministries and divisions. Three posts have been kept vacant for lack of eligible candidates.' },
  { slug: 'bangladesh-free-textbook-distribution-festival-2027', categoryBn: 'শিক্ষা', categoryEn: 'Education', date: '2026-12-24', headlineBn: '২০২৭ শিক্ষাবর্ষের বিনামূল্যের পাঠ্যবই বিতরণ শুরু, সারা দেশে প্রায় ৩১ কোটি বই', headlineEn: 'Free Textbook Distribution for 2027 Academic Year Begins, About 310 Million Books Nationwide', summaryBn: 'নতুন শিক্ষাবর্ষ শুরুর আগেই সারা দেশে ২০২৭ শিক্ষাবর্ষের বিনামূল্যের পাঠ্যবই বিতরণ কার্যক্রমের উদ্বোধন হয়েছে। বৃহস্পতিবার সকাল ৯টা ৫৮ মিনিটে রাজধানীর বনানী বিদ্যানিকেতন স্কুল অ্যান্ড কলেজে শিক্ষার্থীদের হাতে নতুন বই তুলে দিয়ে ‘পাঠ্যপুস্তক বিতরণ উৎসব-২০২৭’ উদ্বোধন করেন প্রধানমন্ত্রী তারেক রহমান। প্রাক্-প্রাথমিক থেকে মাধ্যমিক, মাদ্রাসা ও কারিগরি স্তরে প্রায় ৩১ কোটি বই বিতরণ করা হবে।', summaryEn: 'Distribution of free textbooks for the 2027 academic year has begun across Bangladesh before the new school year starts. Prime Minister Tarique Rahman inaugurated the Textbook Distribution Festival 2027 at Banani Bidyaniketan School and College in Dhaka at 9:58am on Thursday, handing new books to students. About 310 million books will be distributed from pre-primary to secondary level, including madrasa and technical streams.' },
  { slug: 'erasmus-mundus-floodrisk-scholarship-2027', categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-24', headlineBn: 'ইউরোপে বন্যা ঝুঁকি ব্যবস্থাপনায় Erasmus Mundus বৃত্তি: বাংলাদেশিদের আবেদন শেষ ৩ জানুয়ারি', headlineEn: 'Erasmus Mundus Flood Risk Master’s Scholarship in Europe: Bangladeshi Applicants Must Apply by 3 January', summaryBn: 'নেদারল্যান্ডস, জার্মানি, স্পেন ও স্লোভেনিয়ার বিশ্ববিদ্যালয়ে দুই বছরের Erasmus Mundus Joint Master in Flood Risk Management (FloodRISK) প্রোগ্রামে ২০২৭–২০২৯ সেশনের বৃত্তির আবেদন চলছে। বাংলাদেশসহ পার্টনার দেশের আবেদনকারীদের শেষ তারিখ ৩ জানুয়ারি ২০২৭ রাত ১১টা ৫৯ মিনিট (CET), অর্থাৎ বাংলাদেশ সময় ৪ জানুয়ারি ভোর ৪টা ৫৯ মিনিট।', summaryEn: 'Applications are open for Erasmus Mundus scholarships on the two-year Joint Master in Flood Risk Management (FloodRISK), studied in the Netherlands, Germany, Spain and Slovenia, for the 2027–2029 intake. Applicants from partner countries, including Bangladesh, must apply by 11:59 pm CET on 3 January 2027, which is 4:59 am on 4 January in Bangladesh.' },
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
