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
  { slug: 'nu-degree-pass-first-release-slip-2025-26', categoryBn: 'ভর্তি', categoryEn: 'Admissions', date: '2026-12-23', headlineBn: 'জাতীয় বিশ্ববিদ্যালয় ডিগ্রি (পাস) ১ম রিলিজ স্লিপের আবেদন আজ বিকেল ৪টা থেকে, শেষ ১২ জানুয়ারি', headlineEn: 'National University Degree (Pass) First Release Slip Applications Open Today at 4pm, Close 12 January', summaryBn: '২০২৫–২৬ শিক্ষাবর্ষে ডিগ্রি (পাস) ভর্তিতে মেধাতালিকায় স্থান না পাওয়া বা স্থান পেয়েও ভর্তি না হওয়া শিক্ষার্থীদের জন্য ১ম রিলিজ স্লিপের আবেদন আজ বুধবার বিকেল ৪টা থেকে ১২ জানুয়ারি ২০২৭ রাত ১২টা পর্যন্ত। কোনো ফি লাগবে না, কলেজে ফরমও জমা দিতে হবে না।', summaryEn: 'First release slip applications for Degree (Pass) admission in the 2025-26 session run from 4pm today, Wednesday, to midnight on 12 January 2027, for students who were not placed on a merit list or did not enrol. There is no fee and no form to submit to a college.' },
  { slug: 'waseda-ips-mext-scholarship-deadline-24-december-2026', categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-23', headlineBn: 'Waseda IPS MEXT বৃত্তির আবেদন শেষ আগামীকাল ২৪ ডিসেম্বর দুপুর ১টা ৫৯ মিনিটে (বাংলাদেশ সময়)', headlineEn: 'Waseda IPS MEXT Scholarship Applications Close Tomorrow, 24 December, 1:59pm Bangladesh Time', summaryBn: 'জাপানের Waseda University-র Graduate School of Information, Production and Systems-এ সেপ্টেম্বর ২০২৭ থেকে মাস্টার্সের MEXT বৃত্তির (৬টি আসন) অনলাইন আবেদন শেষ আগামীকাল বৃহস্পতিবার বাংলাদেশ সময় দুপুর ১টা ৫৯ মিনিটে। ডাকে পাঠানো নথি ডেডলাইনের মধ্যে অফিসে পৌঁছাতে হবে বলে বাংলাদেশ থেকে নতুন করে শুরু করা এখন বাস্তবসম্মত নয়।', summaryEn: 'Online applications for MEXT master scholarships (six places) at Waseda University Graduate School of Information, Production and Systems, starting September 2027, close tomorrow, Thursday, at 1:59pm Bangladesh time. Posted documents must reach the office by the deadline, so starting from Bangladesh now is not realistic.' },
  { slug: 'ntu-nanyang-presidents-graduate-scholarship-2027', categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-23', headlineBn: 'সিঙ্গাপুরের NTU PhD বৃত্তির আবেদন শেষ ৩১ ডিসেম্বর, সব দেশের শিক্ষার্থী আবেদন করতে পারবেন', headlineEn: 'NTU Singapore PhD Scholarship Applications Close 31 December; All Nationalities Eligible', summaryBn: 'সিঙ্গাপুরের Nanyang Technological University-র Nanyang President’s Graduate Scholarship-এর আবেদন শেষ ৩১ ডিসেম্বর ২০২৬। সব বিষয়ে পূর্ণকালীন PhD-র এই বৃত্তিতে আন্তর্জাতিক শিক্ষার্থীর মাসিক ভাতা ৪,৩০০ সিঙ্গাপুর ডলার, টিউশন ফিসহ; সব দেশের নাগরিক আবেদন করতে পারবেন।', summaryEn: 'Applications for the Nanyang President’s Graduate Scholarship at Nanyang Technological University in Singapore close on 31 December 2026. The full-time PhD scholarship in all subjects pays international students a monthly stipend of S$4,300 plus tuition fees, and all nationalities are eligible.' },
  { slug: 'waseda-gsaps-mext-scholarship-september-2027', categoryBn: 'বিশ্বের বিশ্ববিদ্যালয়', categoryEn: 'World Universities', date: '2026-12-22', headlineBn: 'জাপানের Waseda University-তে MEXT বৃত্তির আবেদন শুরু, শেষ ৮ জানুয়ারি সকাল ১০টা (বাংলাদেশ সময়)', headlineEn: 'Waseda University MEXT Scholarship Applications Open in Japan; Close 8 January, 10am Bangladesh Time', summaryBn: 'Waseda University-র Graduate School of Asia-Pacific Studies-এ সেপ্টেম্বর ২০২৭ থেকে শুরু হতে যাওয়া ইংরেজি-মাধ্যম MA ও PhD প্রোগ্রামের জন্য জাপান সরকারের MEXT বৃত্তির আবেদন ২২ ডিসেম্বর শুরু হয়েছে। MA-তে প্রায় ৬টি ও PhD-তে সর্বোচ্চ ২টি আসন; আবেদন শেষ ৮ জানুয়ারি ২০২৭ বাংলাদেশ সময় সকাল ১০টায়।', summaryEn: 'Applications opened on 22 December for Japanese government MEXT scholarships at Waseda University Graduate School of Asia-Pacific Studies, for English-medium MA and PhD programmes starting in September 2027. There are about six MA places and up to two PhD places; applications close at 10am Bangladesh time on 8 January 2027.' },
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
