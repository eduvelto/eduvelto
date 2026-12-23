// Eduvelto — Opportunity Hub guide content (directive §3B, 23 Nov 2026).
//
// Reading material for /opportunities/interview-prep,
// /opportunities/career-guidance, /opportunities/entrepreneurship
// and /opportunities/income. Code content (zero Firestore
// reads/writes), shaped like the Job guide items.
//
// HONESTY (binding): general guidance only — not an official
// syllabus, not a verified exam pattern, not a job guarantee.
// No income figure is ever promised; the income guide names
// scams explicitly and says what is realistic. No "Verified"
// badge anywhere. Bodies exist in both languages: Bangla on the
// items, English in OPPORTUNITY_GUIDE_EN keyed by slug (23 Dec 2026
// bn/en separation — English pages must not render Bangla bodies).

export type OpportunityGuideKind = 'interview-prep' | 'career-guidance' | 'entrepreneurship' | 'income';

export interface OpportunityGuideSection {
  headingBn: string;
  bulletsBn: string[];
}

export interface OpportunityGuideItem {
  slug: string;
  titleBn: string;
  titleEn: string;
  introBn: string;
  sections: OpportunityGuideSection[];
}

export const OPPORTUNITY_GUIDE_KINDS: Array<{
  kind: OpportunityGuideKind;
  path: string;
  titleBn: string;
  titleEn: string;
}> = [
  { kind: 'interview-prep', path: '/opportunities/interview-prep', titleBn: 'ইন্টারভিউ প্রস্তুতি', titleEn: 'Interview Preparation' },
  { kind: 'career-guidance', path: '/opportunities/career-guidance', titleBn: 'ক্যারিয়ার গাইড', titleEn: 'Career Guidance' },
  { kind: 'entrepreneurship', path: '/opportunities/entrepreneurship', titleBn: 'উদ্যোক্তা গাইড', titleEn: 'Entrepreneurship Guide' },
  { kind: 'income', path: '/opportunities/income', titleBn: 'বৈধ অনলাইন আয়', titleEn: 'Legitimate Online Income' },
];

export const INTERVIEW_PREP_ITEMS: OpportunityGuideItem[] = [
  {
    slug: 'before-the-interview',
    titleBn: 'ইন্টারভিউর আগের প্রস্তুতি',
    titleEn: 'Before the Interview',
    introBn: 'ইন্টারভিউয়ে ভালো করার অর্ধেক কাজ হয় আগেই — প্রতিষ্ঠানটি সম্পর্কে জানা, নিজের সিভি মুখস্থ রাখা আর সাধারণ প্রশ্নের উত্তর আগে থেকে ভেবে রাখা।',
    sections: [
      {
        headingBn: 'প্রতিষ্ঠানটি সম্পর্কে জানুন',
        bulletsBn: [
          'প্রতিষ্ঠানটি কী করে, কাদের সেবা দেয় — অফিসিয়াল ওয়েবসাইট বা পাতা থেকে পড়ুন।',
          'পদটির দায়িত্ব কী — বিজ্ঞপ্তির লেখাটি আবার পড়ুন, দায়িত্বগুলো নোট করুন।',
          'আপনার দক্ষতার সঙ্গে পদের দায়িত্ব মিলিয়ে ২–৩টি উদাহরণ তৈরি রাখুন।',
        ],
      },
      {
        headingBn: 'নিজের সিভি আয়ত্ত করুন',
        bulletsBn: [
          'সিভিতে যা লিখেছেন, তার প্রতিটি লাইনের উত্তর দিতে পারতে হবে।',
          'কোনো অভিজ্ঞতা বা দক্ষতা সিভিতে লিখে ইন্টারভিউয়ে ব্যাখ্যা করতে না পারলে সেটি ক্ষতির কারণ হয়।',
          'শিক্ষাগত যোগ্যতা, অভিজ্ঞতা ও দক্ষতা — তিনটির সংক্ষিপ্ত গল্প আগে থেকে তৈরি রাখুন।',
        ],
      },
      {
        headingBn: 'আগের দিনের চেকলিস্ট',
        bulletsBn: [
          'ইন্টারভিউর সময়, ঠিকানা ও যাতায়াতের পথ আগের দিন নিশ্চিত করুন।',
          'প্রয়োজনীয় কাগজপত্র (সিভি, সার্টিফিকেটের কপি, ছবি) গুছিয়ে রাখুন।',
          'পরিচ্ছন্ন পোশাক, কলম — ছোট জিনিসগুলো আগেই ঠিক করুন, সকালে তাড়াহুড়ো করবেন না।',
        ],
      },
    ],
  },
  {
    slug: 'common-questions',
    titleBn: 'সাধারণ প্রশ্ন ও STAR পদ্ধতি',
    titleEn: 'Common Questions & the STAR Method',
    introBn: 'অভিজ্ঞতাভিত্তিক প্রশ্নের উত্তরে STAR পদ্ধতি কাজ করে: Situation (পরিস্থিতি), Task (দায়িত্ব), Action (আপনি কী করলেন), Result (ফলাফল)। উদাহরণ ছাড়া উত্তর দুর্বল শোনায়।',
    sections: [
      {
        headingBn: 'যে প্রশ্নগুলো প্রায়ই আসে',
        bulletsBn: [
          'নিজের সম্পর্কে বলুন — ১ মিনিটে, শিক্ষা ও প্রাসঙ্গিক অভিজ্ঞতা দিয়ে।',
          'এই পদে কেন আবেদন করেছেন? — প্রতিষ্ঠান ও পদের সঙ্গে নিজের আগ্রহ মিলিয়ে বলুন।',
          'আপনার সবচেয়ে বড় শক্তি কী? — একটি শক্তি, একটি উদাহরণ।',
          'কঠিন পরিস্থিতি কীভাবে সামলেছেন? — STAR পদ্ধতিতে একটি সত্য ঘটনা।',
          '৫ বছর পর নিজেকে কোথায় দেখেন? — বাস্তবসম্মত, পদের সঙ্গে সংগত উত্তর।',
        ],
      },
      {
        headingBn: 'STAR পদ্ধতির উদাহরণ',
        bulletsBn: [
          'Situation: "মাদ্রাসায় পড়ানোর সময় এক ক্লাসে ৪০ জন শিক্ষার্থীর ইংরেজির ভিত্তি খুব দুর্বল ছিল।"',
          'Task: "আমার দায়িত্ব ছিল তাদের বেসিক গ্রামার ঠিক করা।"',
          'Action: "আমি প্রতিদিন ১৫ মিনিট করে সহজ বাক্য-অভ্যাস শুরু করি।"',
          'Result: "তিন মাসে অধিকাংশ শিক্ষার্থী নিজে বাক্য লিখতে পারত।"',
        ],
      },
      {
        headingBn: 'যা করবেন না',
        bulletsBn: [
          'সিভিতে নেই এমন অভিজ্ঞতা বা দক্ষতা দাবি করবেন না।',
          'আগের প্রতিষ্ঠান বা শিক্ষক সম্পর্কে খারাপ কথা বলবেন না।',
          'প্রশ্ন না বুঝলে অনুমান করে উত্তর দেবেন না — "দয়া করে আবার বলবেন?" বলা যায়।',
        ],
      },
    ],
  },
  {
    slug: 'interview-day',
    titleBn: 'ইন্টারভিউর দিন',
    titleEn: 'On the Day',
    introBn: 'ইন্টারভিউর দিনে শান্ত থাকাই সবচেয়ে বড় দক্ষতা। সময়মতো পৌঁছানো, ভদ্রভাবে শোনা আর সৎ উত্তর — এগুলোই বোর্ড মনে রাখে।',
    sections: [
      {
        headingBn: 'উপস্থিতি ও আচরণ',
        bulletsBn: [
          'নির্ধারিত সময়ের অন্তত ১৫ মিনিট আগে পৌঁছান।',
          'সালাম দিয়ে পরিচয় দিন, বসতে বললে বসুন; ফোন সাইলেন্ট করুন।',
          'প্রশ্ন শেষ না হওয়া পর্যন্ত মনোযোগ দিয়ে শুনুন, মাঝখানে থামাবেন না।',
        ],
      },
      {
        headingBn: 'উত্তর দেওয়ার ধরন',
        bulletsBn: [
          'সংক্ষেপে, সরাসরি উত্তর দিন — এক প্রশ্নে পাঁচ মিনিট বলবেন না।',
          'জানেন না এমন প্রশ্নে "জানি না, তবে শিখতে চাই" — সৎ উত্তর মুখস্থ ভুল উত্তরের চেয়ে ভালো।',
          'বেতন বা সুবিধার প্রশ্ন এলে আগে পদের দায়িত্ব বুঝে নিন, তাড়াহুড়ো করে অঙ্ক বলবেন না।',
        ],
      },
      {
        headingBn: 'ইন্টারভিউ শেষে',
        bulletsBn: [
          'ধন্যবাদ জানিয়ে বিদায় নিন।',
          'কী প্রশ্ন এসেছিল, কী ভালো হয়নি — বাড়ি ফিরে নোট করুন, পরেরবার কাজে লাগবে।',
          'ফলাফলের জন্য বারবার ফোন বা মেসেজ করবেন না — বিজ্ঞপ্তির নিয়ম অনুসরণ করুন।',
        ],
      },
    ],
  },
];

export const CAREER_GUIDANCE_ITEMS: OpportunityGuideItem[] = [
  {
    slug: 'choosing-a-path',
    titleBn: 'পেশা বেছে নেওয়া',
    titleEn: 'Choosing a Path',
    introBn: 'একটাই "সেরা" পেশা নেই — নিজের দক্ষতা, আগ্রহ, পারিবারিক পরিস্থিতি ও বাজারের বাস্তবতা মিলিয়ে সিদ্ধান্ত নিতে হয়। অন্যের পছন্দ অন্ধভাবে অনুসরণ করবেন না।',
    sections: [
      {
        headingBn: 'নিজেকে তিনটি প্রশ্ন করুন',
        bulletsBn: [
          'আমি কী ভালো পারি? (যেমন: পড়ানো, লেখা, হিসাব, হাতের কাজ, কম্পিউটার)',
          'কী করতে আমার ভালো লাগে — দীর্ঘদিন করলেও বিরক্ত লাগবে না?',
          'আমার পরিস্থিতিতে (পড়াশোনা, পরিবার, টাকা) কোন পথটি বাস্তবসম্মত?',
        ],
      },
      {
        headingBn: 'তিনটি বড় পথের তুলনা',
        bulletsBn: [
          'সরকারি চাকরি: স্থিতিশীলতা বেশি, প্রতিযোগিতা খুব বেশি, প্রস্তুতিতে সময় লাগে।',
          'বেসরকারি চাকরি: দ্রুত শুরু করা যায়, দক্ষতা ও অভিজ্ঞতাই মূল; স্থিতিশীলতা কম হতে পারে।',
          'ফ্রিল্যান্সিং/নিজের কাজ: স্বাধীনতা বেশি, আয় অনিশ্চিত, নিজে ক্লায়েন্ট খুঁজতে হয়।',
          'কোনো পথই অন্যটির চেয়ে "ভালো" নয় — আপনার পরিস্থিতি ঠিক করবে কোনটি ঠিক।',
        ],
      },
    ],
  },
  {
    slug: 'skill-paths',
    titleBn: 'দক্ষতার পথ',
    titleEn: 'Skill Paths',
    introBn: 'ডিগ্রি একা যথেষ্ট নয় — একটি কাজের দক্ষতা থাকলে সুযোগ বাড়ে। বিনামূল্যের শেখার উৎস থেকেই শুরু করা যায়।',
    sections: [
      {
        headingBn: 'চাহিদা আছে এমন দক্ষতা',
        bulletsBn: [
          'ইংরেজি (লেখা ও বলা) — প্রায় সব পেশায় কাজে লাগে।',
          'কম্পিউটার: MS Office, টাইপিং, ইমেইল, গুগল ডকস — অফিসের কাজের ভিত্তি।',
          'ভিডিও এডিটিং, গ্রাফিক ডিজাইন, ডিজিটাল মার্কেটিং — ফ্রিল্যান্সিংয়ে চাহিদা আছে।',
          'পড়ানো, অনুবাদ, ডেটা এন্ট্রি — শুরু করা তুলনামূলক সহজ।',
        ],
      },
      {
        headingBn: 'কীভাবে শিখবেন',
        bulletsBn: [
          'একসঙ্গে পাঁচটি দক্ষতা নয় — একটিতে ৩ মাস নিয়মিত সময় দিন।',
          'শুধু ভিডিও দেখে শেখা যথেষ্ট নয় — প্রতিদিন হাতে-কলমে কাজ করুন, নমুনা তৈরি করুন।',
          'শেখার প্রমাণ রাখুন: নমুনা কাজ, ছোট প্রজেক্ট, সার্টিফিকেট (বিনামূল্যের কোর্সের)।',
        ],
      },
    ],
  },
  {
    slug: 'govt-vs-private',
    titleBn: 'সরকারি–বেসরকারি–ফ্রিল্যান্সিং: সৎ তুলনা',
    titleEn: 'Government vs Private vs Freelancing',
    introBn: 'প্রতিটি পথের সুবিধা ও অসুবিধা আছে। কারও গল্প শুনে সিদ্ধান্ত নেওয়ার আগে নিজের বাস্তবতা দেখুন।',
    sections: [
      {
        headingBn: 'সরকারি চাকরি',
        bulletsBn: [
          'সুবিধা: চাকরির নিরাপত্তা, নিয়মিত বেতন, পেনশন।',
          'অসুবিধা: নিয়োগ কম, প্রতিযোগিতা লাখে; প্রস্তুতিতে ১–২ বছর লাগতে পারে।',
          'সতর্কতা: "চাকরি পাইয়ে দেব" বলে কেউ টাকা চাইলে সেটি প্রতারণা।',
        ],
      },
      {
        headingBn: 'বেসরকারি চাকরি ও ফ্রিল্যান্সিং',
        bulletsBn: [
          'বেসরকারি: অভিজ্ঞতা বাড়ে দ্রুত, কিন্তু চাকরি হারানোর ঝুঁকি থাকে।',
          'ফ্রিল্যান্সিং: আয় প্রথম দিকে কম ও অনিয়মিত; ৩–৬ মাসে স্থিতিশীল আয় আশা করা বাস্তবসম্মত নয়।',
          'দুটোতেই পোর্টফোলিও (নমুনা কাজ) ডিগ্রির চেয়ে বেশি কাজ করে।',
        ],
      },
    ],
  },
];

export const ENTREPRENEURSHIP_ITEMS: OpportunityGuideItem[] = [
  {
    slug: 'validate-first',
    titleBn: 'আইডিয়া যাচাই: আগে বিক্রি, পরে বিনিয়োগ',
    titleEn: 'Validate First: Sell Before You Invest',
    introBn: 'বেশিরভাগ ছোট ব্যবসা ব্যর্থ হয় কারণ পণ্য বানানোর আগে কেউ কিনবে কি না তা যাচাই করা হয়নি। বড় টাকা খরচের আগে ছোট করে পরীক্ষা করুন।',
    sections: [
      {
        headingBn: 'ছোট করে শুরু করুন',
        bulletsBn: [
          'প্রথমে ১০ জন পরিচিত মানুষকে পণ্য/সেবাটি দেখান — তারা কি টাকা দিয়ে কিনতে চায়?',
          'অর্ডার না পেলে পণ্য বদলান বা দাম বদলান — বড় স্টক কিনবেন না।',
          'ধার করে বা জমি বিক্রি করে ব্যবসা শুরু করবেন না।',
        ],
      },
      {
        headingBn: 'কী যাচাই করবেন',
        bulletsBn: [
          'কে কিনবে? (গ্রাহক কে, কোথায় থাকে, কী সমস্যার সমাধান চায়)',
          'কত দামে কিনবে? (খরচের চেয়ে দাম বেশি হতে হবে — হিসাব করে দেখুন)',
          'প্রতিযোগী কে? (একই জিনিস আর কে বিক্রি করে, কী দামে)',
        ],
      },
    ],
  },
  {
    slug: 'money-basics',
    titleBn: 'টাকার হিসাব: লাভ-ক্ষতি বোঝা',
    titleEn: 'Money Basics: Profit and Loss',
    introBn: 'ব্যবসার প্রথম নিয়ম: বিক্রির টাকা মানেই লাভ নয়। খরচ বাদ দিয়ে যা থাকে, সেটাই লাভ — আর সেটি লিখে রাখতে হয়।',
    sections: [
      {
        headingBn: 'প্রতিদিনের হিসাব',
        bulletsBn: [
          'খাতায় লিখুন: আজ কত টাকার বিক্রি, কত টাকার খরচ (পণ্য, যাতায়াত, প্যাকেজিং)।',
          'ব্যক্তিগত খরচ আর ব্যবসার টাকা আলাদা রাখুন — একসঙ্গে মেশাবেন না।',
          'মাস শেষে হিসাব করুন: বিক্রি − সব খরচ = লাভ না ক্ষতি।',
        ],
      },
      {
        headingBn: 'দাম ঠিক করা',
        bulletsBn: [
          'দাম = পণ্যের খরচ + আপনার সময়ের মূল্য + ছোট লাভ।',
          'শুধু প্রতিযোগীর চেয়ে কম দামে বিক্রি করলে লাভ থাকে না — টিকে থাকা যায় না।',
          'বাকিতে বিক্রি কমান — বাকির টাকা আদায় না হলে সেটি ক্ষতি।',
        ],
      },
    ],
  },
  {
    slug: 'online-selling',
    titleBn: 'অনলাইনে বিক্রি: সৎভাবে',
    titleEn: 'Selling Online, Honestly',
    introBn: 'ফেসবুক পেজ বা অনলাইন দোকান দিয়ে ছোট করে শুরু করা যায় — কিন্তু ক্রেতার আস্থা একবার গেলে ফেরে না।',
    sections: [
      {
        headingBn: 'আস্থা তৈরি করুন',
        bulletsBn: [
          'পণ্যের আসল ছবি দিন, অতিরঞ্জিত দাবি করবেন না।',
          'দাম, ডেলিভারি চার্জ ও ফেরতের নিয়ম আগেই স্পষ্ট লিখুন।',
          'অর্ডার নিলে সময়মতো পাঠান; দেরি হলে আগেই জানান।',
        ],
      },
      {
        headingBn: 'যা করবেন না',
        bulletsBn: [
          'ভুয়া রিভিউ বা ভুয়া অর্ডার দেখাবেন না।',
          'আগে টাকা নিয়ে পণ্য না পাঠানো — এটি প্রতারণা, আইনি ঝুঁকিও আছে।',
          'অন্যের ছবি বা ব্র্যান্ড ব্যবহার করে বিক্রি করবেন না।',
        ],
      },
    ],
  },
];

export const INCOME_ITEMS: OpportunityGuideItem[] = [
  {
    slug: 'realistic-routes',
    titleBn: 'বাস্তব পথ: কী সম্ভব, কী নয়',
    titleEn: 'Realistic Routes: What Is Possible',
    introBn: 'অনলাইনে আয়ের বাস্তব পথ আছে — কিন্তু কোনোটিই "আজ শুরু, কাল টাকা" নয়। প্রথম ১–৩ মাসে আয় শূন্য থাকা স্বাভাবিক; প্রথম ছোট আয় আসতে ৩–৬ মাস লাগতে পারে।',
    sections: [
      {
        headingBn: 'বাস্তব পথগুলো',
        bulletsBn: [
          'ফ্রিল্যান্সিং (লেখা, ডিজাইন, এডিটিং, অনুবাদ): দক্ষতা লাগে, ক্লায়েন্ট খুঁজতে হয়।',
          'ডিজিটাল পণ্য (নোট, টেমপ্লেট, গাইড): একবার বানিয়ে বারবার বিক্রি যায় — তবে ক্রেতা পেতে সময় লাগে।',
          'কনটেন্ট (ইউটিউব/ফেসবুক): ভিউ থেকে আয় আসে অনেক দেরিতে, আর নিয়ম পূরণ করতে হয়।',
          'অ্যাফিলিয়েট (পণ্যের লিংক শেয়ার): কমিশন ছোট, বিক্রি না হলে আয় শূন্য।',
        ],
      },
      {
        headingBn: 'যা বাস্তব নয়',
        bulletsBn: [
          '"দিনে ৫০০০ টাকা আয় করুন, কোনো দক্ষতা লাগবে না" — এমন দাবি মিথ্যা।',
          '"অ্যাপে ক্লিক করলেই টাকা" — বেশিরভাগই সময় নষ্ট, কিছু ক্ষেত্রে প্রতারণা।',
          'কেউ "গ্যারান্টি আয়" দিলে সেটি বিশ্বাস করবেন না — আয়ের গ্যারান্টি কেউ দিতে পারে না।',
        ],
      },
    ],
  },
  {
    slug: 'scam-red-flags',
    titleBn: 'প্রতারণা চেনার উপায়',
    titleEn: 'How to Spot a Scam',
    introBn: 'অনলাইন আয়ের নামে প্রতারণা সবচেয়ে বেশি হয়। নিচের যেকোনো একটি লক্ষণ দেখলেই থামুন — টাকা বা OTP দেবেন না।',
    sections: [
      {
        headingBn: 'লাল সংকেত (Red flags)',
        bulletsBn: [
          'আগে টাকা চাওয়া: "রেজিস্ট্রেশন ফি", "ভেরিফিকেশন চার্জ", "ট্রেনিং ফি" — আসল কাজে আগে টাকা লাগে না।',
          'OTP, পাসওয়ার্ড বা ব্যাংক তথ্য চাওয়া — কখনো দেবেন না।',
          'অফিসিয়াল সাইটের বাইরে লিংকে গিয়ে "অর্ডার কনফার্ম" করতে বলা।',
          'QR কোড স্ক্যান করে টাকা পাঠাতে বলা।',
          'টেলিগ্রাম/হোয়াটসঅ্যাপে "পেমেন্ট প্রুফ" দেখিয়ে লোভ দেখানো।',
        ],
      },
      {
        headingBn: 'নিরাপদ নিয়ম',
        bulletsBn: [
          'কাজের অফার এলে অফিসিয়াল প্ল্যাটফর্মের ভেতরেই যাচাই করুন (যেমন Fiverr-এর অর্ডার ড্যাশবোর্ড)।',
          'প্ল্যাটফর্মের বাইরে টাকা লেনদেন করবেন না।',
          'সন্দেহ হলে কাউকে জিজ্ঞেস করুন — লজ্জার কিছু নেই, প্রতারণার শিকার হওয়া অনেক খারাপ।',
        ],
      },
    ],
  },
  {
    slug: 'starting-freelancing',
    titleBn: 'ফ্রিল্যান্সিং শুরু: প্রথম ধাপ',
    titleEn: 'Starting Freelancing: First Steps',
    introBn: 'ফ্রিল্যান্সিংয়ে প্রথম কাজ পাওয়াই সবচেয়ে কঠিন। দক্ষতা + নমুনা কাজ + ধৈর্য — এই তিনটি ছাড়া শুরু হয় না।',
    sections: [
      {
        headingBn: 'শুরুর ধাপ',
        bulletsBn: [
          'একটি দক্ষতা বেছে নিন (যেমন: ভিডিও এডিটিং, লেখা, ডিজাইন)।',
          '৩–৫টি নমুনা কাজ বানান — নিজের প্রজেক্ট হলেও চলবে, তবে সৎভাবে "নমুনা" লিখুন।',
          'প্রোফাইলে সত্য তথ্য দিন; ভুয়া অভিজ্ঞতা লিখবেন না।',
          'ছোট কাজ দিয়ে শুরু করুন — প্রথম রিভিউটাই সবচেয়ে মূল্যবান।',
        ],
      },
      {
        headingBn: 'মনে রাখবেন',
        bulletsBn: [
          'প্রথম মাসে কোনো অর্ডার না আসা স্বাভাবিক — প্রোফাইল ও নমুনা উন্নত করতে থাকুন।',
          'ক্লায়েন্টের সঙ্গে ভদ্র ও স্পষ্ট যোগাযোগ রাখুন; সময়মতো ডেলিভারি দিন।',
          'কখনো অন্যের কাজ নিজের বলে দেখাবেন না।',
        ],
      },
    ],
  },
];

/** English body for every guide item, keyed by slug (23 Dec 2026
 * bn/en separation: the English guide pages previously rendered the
 * Bangla intro/sections under an English title). Section and bullet
 * counts mirror the Bangla item; a test pins that. */
export interface OpportunityGuideEn {
  introEn: string;
  sectionsEn: Array<{ headingEn: string; bulletsEn: string[] }>;
}

export const OPPORTUNITY_GUIDE_EN: Record<string, OpportunityGuideEn> = {
  'before-the-interview': {
    introEn: 'Half of doing well in an interview happens beforehand — learning about the organisation, knowing your own CV by heart, and thinking through answers to common questions in advance.',
    sectionsEn: [
      { headingEn: 'Learn about the organisation', bulletsEn: [
        'Read what the organisation does and whom it serves, from its official website or page.',
        'Re-read the vacancy notice for the duties of the post and note them down.',
        'Prepare 2–3 examples that match your skills to those duties.',
      ] },
      { headingEn: 'Master your own CV', bulletsEn: [
        'You must be able to answer for every line you wrote in the CV.',
        'Listing experience or a skill you cannot explain in the interview works against you.',
        'Prepare a short story in advance for each of: education, experience and skills.',
      ] },
      { headingEn: 'The day-before checklist', bulletsEn: [
        'Confirm the interview time, address and travel route the day before.',
        'Keep the needed papers ready (CV, copies of certificates, photographs).',
        'Settle small things early — clean clothes, a pen — and do not rush in the morning.',
      ] },
    ],
  },
  'common-questions': {
    introEn: 'For experience-based questions the STAR method works: Situation, Task, Action (what you did), Result. Answers without examples sound weak.',
    sectionsEn: [
      { headingEn: 'Questions that come up often', bulletsEn: [
        'Tell us about yourself — in one minute, with education and relevant experience.',
        'Why did you apply for this post? — connect your interest to the organisation and the role.',
        'What is your biggest strength? — one strength, one example.',
        'How did you handle a difficult situation? — one true story in STAR form.',
        'Where do you see yourself in 5 years? — a realistic answer that fits the post.',
      ] },
      { headingEn: 'A STAR example', bulletsEn: [
        'Situation: "While teaching at a madrasa, one class of 40 students had very weak English foundations."',
        'Task: "My responsibility was to fix their basic grammar."',
        'Action: "I started 15 minutes of simple sentence practice every day."',
        'Result: "Within three months most students could write sentences on their own."',
      ] },
      { headingEn: 'What not to do', bulletsEn: [
        'Do not claim experience or skills that are not in your CV.',
        'Do not speak badly about a previous organisation or teacher.',
        'If you do not understand a question, do not guess — you may say "Could you please repeat that?"',
      ] },
    ],
  },
  'interview-day': {
    introEn: 'Staying calm on the day is the biggest skill. Arriving on time, listening politely and answering honestly are what the board remembers.',
    sectionsEn: [
      { headingEn: 'Arrival and conduct', bulletsEn: [
        'Arrive at least 15 minutes before the scheduled time.',
        'Greet and introduce yourself, sit when asked; silence your phone.',
        'Listen carefully until the question ends; do not interrupt.',
      ] },
      { headingEn: 'How to answer', bulletsEn: [
        'Answer briefly and directly — do not speak for five minutes on one question.',
        'For a question you cannot answer, "I do not know, but I want to learn" beats a memorised wrong answer.',
        'If salary or benefits come up, first understand the duties of the post; do not rush to name a figure.',
      ] },
      { headingEn: 'After the interview', bulletsEn: [
        'Thank them and take your leave.',
        'Note down at home which questions came and what went badly — it helps next time.',
        'Do not phone or message repeatedly about the result — follow the notice’s rules.',
      ] },
    ],
  },
  'choosing-a-path': {
    introEn: 'There is no single "best" profession — decide by combining your skills, interests, family situation and market reality. Do not blindly follow someone else’s choice.',
    sectionsEn: [
      { headingEn: 'Ask yourself three questions', bulletsEn: [
        'What am I good at? (for example: teaching, writing, accounts, hands-on work, computers)',
        'What do I enjoy doing — and would not tire of over a long time?',
        'Given my situation (studies, family, money), which path is realistic?',
      ] },
      { headingEn: 'Comparing three big paths', bulletsEn: [
        'Government job: more stability, very high competition, preparation takes time.',
        'Private job: quicker to start, skill and experience matter most; stability may be lower.',
        'Freelancing / your own work: more freedom, uncertain income, you find your own clients.',
        'No path is "better" than another — your situation decides which one is right.',
      ] },
    ],
  },
  'skill-paths': {
    introEn: 'A degree alone is not enough — one working skill widens your opportunities. You can start from free learning sources.',
    sectionsEn: [
      { headingEn: 'Skills in demand', bulletsEn: [
        'English (writing and speaking) — useful in almost every profession.',
        'Computers: MS Office, typing, email, Google Docs — the base of office work.',
        'Video editing, graphic design, digital marketing — in demand in freelancing.',
        'Teaching, translation, data entry — comparatively easy to start.',
      ] },
      { headingEn: 'How to learn', bulletsEn: [
        'Not five skills at once — give one skill regular time for 3 months.',
        'Watching videos alone is not enough — practise hands-on daily and make samples.',
        'Keep proof of learning: sample work, small projects, certificates (from free courses).',
      ] },
    ],
  },
  'govt-vs-private': {
    introEn: 'Every path has advantages and disadvantages. Before deciding on someone else’s story, look at your own reality.',
    sectionsEn: [
      { headingEn: 'Government jobs', bulletsEn: [
        'Advantages: job security, regular salary, pension.',
        'Disadvantages: few posts, competition in the lakhs; preparation can take 1–2 years.',
        'Warning: anyone asking for money saying "I will get you the job" is running a scam.',
      ] },
      { headingEn: 'Private jobs and freelancing', bulletsEn: [
        'Private: experience grows fast, but the risk of losing the job remains.',
        'Freelancing: income is low and irregular at first; expecting stable income in 3–6 months is not realistic.',
        'In both, a portfolio (sample work) matters more than the degree.',
      ] },
    ],
  },
  'validate-first': {
    introEn: 'Most small businesses fail because nobody checked, before making the product, whether anyone would buy it. Test small before spending big money.',
    sectionsEn: [
      { headingEn: 'Start small', bulletsEn: [
        'First show the product or service to 10 people you know — would they pay for it?',
        'If there are no orders, change the product or the price — do not buy large stock.',
        'Do not start a business on borrowed money or by selling land.',
      ] },
      { headingEn: 'What to validate', bulletsEn: [
        'Who will buy? (Who is the customer, where do they live, what problem do they want solved?)',
        'At what price? (The price must exceed cost — work it out.)',
        'Who are the competitors? (Who else sells the same thing, and at what price?)',
      ] },
    ],
  },
  'money-basics': {
    introEn: 'The first rule of business: sales money is not profit. What remains after costs is profit — and it has to be written down.',
    sectionsEn: [
      { headingEn: 'Daily accounts', bulletsEn: [
        'Write in a notebook: how much sold today, how much spent (goods, travel, packaging).',
        'Keep personal spending and business money separate — do not mix them.',
        'At month end, calculate: sales − all costs = profit or loss.',
      ] },
      { headingEn: 'Setting the price', bulletsEn: [
        'Price = product cost + the value of your time + a small profit.',
        'Selling only below competitors leaves no profit — the business cannot survive.',
        'Reduce credit sales — uncollected credit is a loss.',
      ] },
    ],
  },
  'online-selling': {
    introEn: 'You can start small with a Facebook page or an online shop — but once buyer trust is lost, it does not return.',
    sectionsEn: [
      { headingEn: 'Build trust', bulletsEn: [
        'Use real photographs of the product; do not make exaggerated claims.',
        'Write the price, delivery charge and return rules clearly in advance.',
        'Send orders on time; if delayed, inform the buyer beforehand.',
      ] },
      { headingEn: 'What not to do', bulletsEn: [
        'Do not show fake reviews or fake orders.',
        'Taking money first and not sending the product is fraud, with legal risk too.',
        'Do not sell using someone else’s photographs or brand.',
      ] },
    ],
  },
  'realistic-routes': {
    introEn: 'Real routes to online income exist — but none is "start today, money tomorrow". Zero income in the first 1–3 months is normal; the first small income can take 3–6 months.',
    sectionsEn: [
      { headingEn: 'The realistic routes', bulletsEn: [
        'Freelancing (writing, design, editing, translation): needs skill, and you must find clients.',
        'Digital products (notes, templates, guides): make once, sell repeatedly — but buyers take time to find.',
        'Content (YouTube/Facebook): income from views comes much later, and rules must be met.',
        'Affiliate (sharing product links): commission is small; no sales means zero income.',
      ] },
      { headingEn: 'What is not realistic', bulletsEn: [
        '"Earn 5,000 taka a day, no skill needed" — such claims are false.',
        '"Just click in an app and get money" — mostly wasted time, sometimes fraud.',
        'If anyone offers "guaranteed income", do not believe it — nobody can guarantee income.',
      ] },
    ],
  },
  'scam-red-flags': {
    introEn: 'Fraud is most common in the name of online income. If you see any one of the signs below, stop — do not give money or an OTP.',
    sectionsEn: [
      { headingEn: 'Red flags', bulletsEn: [
        'Asking for money first: "registration fee", "verification charge", "training fee" — real work needs no money first.',
        'Asking for an OTP, password or bank details — never give them.',
        'Telling you to "confirm the order" through a link outside the official site.',
        'Telling you to scan a QR code to send money.',
        'Showing "payment proof" on Telegram/WhatsApp to tempt you.',
      ] },
      { headingEn: 'Safe rules', bulletsEn: [
        'If a work offer comes, check it inside the official platform (for example the Fiverr order dashboard).',
        'Do not transact money outside the platform.',
        'If in doubt, ask someone — there is no shame in it; being defrauded is far worse.',
      ] },
    ],
  },
  'starting-freelancing': {
    introEn: 'Getting the first work in freelancing is the hardest part. It does not start without three things: skill, sample work and patience.',
    sectionsEn: [
      { headingEn: 'First steps', bulletsEn: [
        'Choose one skill (for example: video editing, writing, design).',
        'Make 3–5 sample works — your own projects are fine, but honestly label them "sample".',
        'Give true information in the profile; do not write fake experience.',
        'Start with small jobs — the first review is the most valuable.',
      ] },
      { headingEn: 'Remember', bulletsEn: [
        'No orders in the first month is normal — keep improving the profile and samples.',
        'Communicate politely and clearly with clients; deliver on time.',
        'Never present someone else’s work as your own.',
      ] },
    ],
  },
};

export function guideItemsFor(kind: OpportunityGuideKind): OpportunityGuideItem[] {
  if (kind === 'interview-prep') return INTERVIEW_PREP_ITEMS;
  if (kind === 'career-guidance') return CAREER_GUIDANCE_ITEMS;
  if (kind === 'entrepreneurship') return ENTREPRENEURSHIP_ITEMS;
  return INCOME_ITEMS;
}
