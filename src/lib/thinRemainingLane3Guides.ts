// Eduvelto — remaining thin-page guides, lane 3 (22 Dec 2026):
// news / admissions / jobs / opportunities.
//
// Audit basis: sitemap URLs in those four sections were measured
// against the prerendered <main> text in dist (built 22 Dec 2026,
// after the reader-guide pass). News had no page under 300 main
// words; the pages still under 300 were opportunity details, the
// National University group pages, the CKRUET signpost, the nursing
// practice mock, the BCS English subject page and the Bangla job
// subject lists. Each guide below is original, page-specific help:
// how to read the listing, what to check on the official source
// named on the page, deadline caution and sensible next steps.
// No new facts, dates, fees, seats or eligibility conditions are
// added — those stay exactly as the page's own source states them.
// No public counts, status labels or bylines are introduced.

import type { ThinGuide } from './thinLane4Guides';

// ---------------------------------------------------------------------------
// Opportunity details (the original seven listings still under 300
// main words, plus the 23 Dec 2026 nearest-deadline batch of ten:
// UNESCO pool, Minnesota, TU/e, KAUST, Aalto, Eiffel, Gates
// Cambridge, Waseda GSAPS, IsDB ICF and Chinese Government Type A,
// plus the next-nearest ten (UNFCCC, Aspire Leaders, Global UGRAD,
// Queen Elizabeth Commonwealth, Stipendium Hungaricum, AU Emerging
// Global Leader, KTH, KU Leuven, ITM Antwerp, Paris Cité).
// Every date and condition in the new guides restates that
// listing's own seed record, verified from its official sourceUrl;
// nothing is invented.)
// ---------------------------------------------------------------------------

export const OPPORTUNITY_GUIDES: Record<string, ThinGuide> = {
  'google-skillshop': {
    headingBn: 'Skillshop দিয়ে শেখা শুরু করার আগে যা জানা দরকার',
    headingEn: 'What to know before you start learning on Skillshop',
    paragraphsBn: [
      'এই পাতাটি কোনো চাকরি বা বৃত্তির বিজ্ঞপ্তি নয়; এটি Google-এর নিজস্ব প্রশিক্ষণ প্ল্যাটফর্মের পরিচিতি, যেখানে Google Ads, Analyticsসহ বিভিন্ন পণ্যের ওপর বিনামূল্যে কোর্স ও সার্টিফিকেশন পরীক্ষা পাওয়া যায়। শুরু করার আগে নিজের লক্ষ্য ঠিক করুন: ডিজিটাল মার্কেটিংয়ে কাজ করতে চাইলে বিজ্ঞাপনের কোর্স, ওয়েবসাইটের তথ্য বিশ্লেষণ শিখতে চাইলে Analytics-এর পথ বেছে নেওয়া যুক্তিযুক্ত। একসঙ্গে অনেক কোর্স শুরু করলে কোনোটিই শেষ হয় না, তাই একটি পথ ধরে এগোনোই ভালো। কোর্সের তালিকা ও সার্টিফিকেশনের নিয়ম সময়ে সময়ে বদলাতে পারে, তাই ভর্তির আগে মূল পাতায় গিয়ে বর্তমান অবস্থা দেখে নিন।',
      'সার্টিফিকেট পাওয়াই শেষ কথা নয়; নিয়োগকর্তা বা ক্লায়েন্ট সাধারণত দেখতে চান আপনি কাজটি আসলে করতে পারেন কি না। তাই কোর্সের পাশাপাশি নিজের একটি ছোট প্রকল্পে শেখা বিষয় প্রয়োগ করুন — যেমন নিজের বা পরিচিত কারও ওয়েবসাইটের তথ্য বিশ্লেষণ করা, কিংবা অনুশীলন অ্যাকাউন্টে বিজ্ঞাপনের কাঠামো সাজানো। পরীক্ষায় বসার আগে কোর্সের অনুশীলনীগুলো শেষ করুন এবং ভুল উত্তরগুলোর কারণ বুঝুন। সার্টিফিকেটের মেয়াদ বা নবায়নের নিয়ম থাকলে তা মূল পাতা থেকেই জেনে রাখুন, যাতে মেয়াদ শেষ হওয়ার আগেই আবার পরীক্ষা দেওয়ার পরিকল্পনা করা যায়।',
    ],
    paragraphsEn: [
      'This page is not a job or scholarship notice; it introduces Google’s own training platform, where free courses and certification exams cover products including Google Ads and Analytics. Decide your goal before you start: advertising courses if you want to work in digital marketing, the Analytics path if you want to learn how website data is analysed. Starting many courses at once usually finishes none of them, so following one path at a time works better. Course catalogues and certification rules can change over time, so open the original page and check the current position before you enrol.',
      'Earning the certificate is not the end of the story; an employer or client usually wants to see that you can actually do the work. Alongside the course, apply what you learn to a small project of your own — for example analysing data from your own or a friend’s website, or setting up an advertising structure in a practice account. Finish the course exercises before sitting the exam, and understand why your wrong answers were wrong. If the certificate has an expiry or renewal rule, learn it from the original page so you can plan to retake the exam before it lapses.',
    ],
    bulletsBn: [
      'আগে লক্ষ্য ঠিক করুন, তারপর সেই অনুযায়ী একটি শেখার পথ বেছে নিন।',
      'কোর্সের পাশাপাশি ছোট প্রকল্পে অনুশীলন করলে দক্ষতা প্রমাণ করা সহজ হয়।',
      'সার্টিফিকেশনের নিয়ম ও মেয়াদ মূল পাতা থেকে জেনে রাখুন।',
    ],
    bulletsEn: [
      'Set your goal first, then choose one learning path that fits it.',
      'Practising on a small project alongside the course makes the skill easier to prove.',
      'Learn the certification rules and expiry from the original page.',
    ],
  },
  upwork: {
    headingBn: 'Upwork-এ শুরু করার আগে বাস্তবসম্মত প্রস্তুতি',
    headingEn: 'Realistic preparation before starting on Upwork',
    paragraphsBn: [
      'এই পাতাটি কোনো নির্দিষ্ট কাজের বিজ্ঞপ্তি নয়; Upwork একটি ফ্রিল্যান্স মার্কেটপ্লেস, যেখানে ক্লায়েন্ট কাজ পোস্ট করেন আর ফ্রিল্যান্সার প্রস্তাব পাঠান। অ্যাকাউন্ট খুললেই কাজ বা আয় নিশ্চিত হয় না — প্রথম কাজ পেতে সাধারণত সময় লাগে, কারণ ক্লায়েন্ট অপরিচিত প্রোফাইলের চেয়ে প্রমাণিত কাজের নমুনাকে বেশি গুরুত্ব দেন। তাই প্রোফাইল সাজানোর আগে নিজের দক্ষতার নমুনা তৈরি রাখুন: লেখালেখি হলে প্রকাশিত বা নিজের লেখা নমুনা, ডিজাইন হলে কাজের সংগ্রহ, সফটওয়্যার হলে নিজের তৈরি প্রকল্প। প্রোফাইলে যা লিখবেন তা যেন সত্য ও যাচাইযোগ্য হয়; বাড়িয়ে বলা দক্ষতা প্রথম কাজেই ধরা পড়ে এবং মূল্যায়ন খারাপ হয়।',
      'প্রস্তাব পাঠানোর সময় প্রতিটি কাজের বিবরণ মনোযোগ দিয়ে পড়ুন এবং ক্লায়েন্টের সমস্যার উত্তরে সংক্ষেপে লিখুন আপনি কীভাবে কাজটি করবেন। সবার জন্য একই তৈরি বার্তা পাঠালে সাড়া কম মেলে। প্ল্যাটফর্মের বাইরে যোগাযোগ বা অর্থ লেনদেনের প্রস্তাব এলে সতর্ক থাকুন, কারণ তাতে প্ল্যাটফর্মের সুরক্ষা থাকে না এবং প্রতারণার ঝুঁকি বাড়ে। কাজ শুরুর আগে মূল্য, সময়সীমা ও কাজের পরিধি লিখিতভাবে পরিষ্কার করে নিন, আর প্ল্যাটফর্মের ফি ও অর্থ তোলার নিয়ম মূল পাতা থেকে জেনে রাখুন, যাতে আয়ের হিসাব আগেই বোঝা যায়।',
    ],
    paragraphsEn: [
      'This page is not a notice for a specific job; Upwork is a freelance marketplace where clients post work and freelancers send proposals. Opening an account does not guarantee work or income — the first job usually takes time, because clients trust proven samples of work more than an unfamiliar profile. So prepare samples of your skill before building the profile: published or self-written pieces for writing, a collection of designs for design work, your own projects for software. Whatever the profile claims should be true and checkable; exaggerated skills are exposed on the first job and damage your ratings.',
      'When sending a proposal, read each job description carefully and briefly explain how you would do that client’s work. Sending the same ready-made message to everyone earns few replies. Be careful if anyone proposes contact or payment outside the platform, because that removes the platform’s protection and raises the risk of fraud. Before starting work, agree the price, deadline and scope in writing, and learn the platform’s fees and withdrawal rules from the original page so you understand your earnings in advance.',
    ],
    bulletsBn: [
      'প্রোফাইলের আগে দক্ষতার সত্যিকারের নমুনা তৈরি রাখুন।',
      'প্রতিটি প্রস্তাব কাজের বিবরণ অনুযায়ী আলাদাভাবে লিখুন।',
      'প্ল্যাটফর্মের বাইরে লেনদেনের প্রস্তাবে সতর্ক থাকুন।',
    ],
    bulletsEn: [
      'Prepare genuine samples of your skill before the profile.',
      'Write each proposal for that job’s description, not from a template.',
      'Be cautious about offers to deal outside the platform.',
    ],
  },
  'kaggle-learn': {
    headingBn: 'Kaggle Learn দিয়ে ডেটা শেখার সঠিক ক্রম',
    headingEn: 'A sensible order for learning data skills on Kaggle Learn',
    paragraphsBn: [
      'এই পাতাটি কোনো আবেদনের বিজ্ঞপ্তি নয়; Kaggle Learn হলো ব্রাউজারেই অনুশীলনসহ ছোট ছোট কোর্সের সংগ্রহ, যেখানে পাইথন, মেশিন লার্নিং, SQLসহ ডেটা-সংক্রান্ত বিষয় শেখা যায়। একেবারে নতুন হলে পাইথন দিয়ে শুরু করাই যুক্তিযুক্ত, কারণ পরের কোর্সগুলোতে কোড পড়া ও লেখার অভ্যাস লাগে। তারপর ডেটা সাজানো ও বিশ্লেষণের কোর্স, এরপর মেশিন লার্নিংয়ের প্রাথমিক ধারণা — এই ক্রমে এগোলে প্রতিটি ধাপ আগের ধাপের ওপর দাঁড়ায়। তাড়াহুড়ো করে সরাসরি কঠিন বিষয়ে গেলে মাঝপথে আটকে যাওয়ার সম্ভাবনা বেশি। কোর্সের তালিকা বদলাতে পারে, তাই শুরু করার আগে মূল পাতায় বর্তমান কোর্সগুলো দেখে নিন।',
      'শুধু ভিডিও বা লেখা পড়ে গেলে শেখা টেকে না; প্রতিটি অনুশীলনী নিজে কোড লিখে সমাধান করুন এবং ভুল হলে কেন ভুল হলো তা বুঝুন। কোর্স শেষে সার্টিফিকেট পাওয়া গেলেও আসল মূল্য হলো নিজে ডেটা নিয়ে কাজ করতে পারা, তাই শেখার পাশাপাশি ছোট একটি ডেটাসেট নিয়ে নিজে প্রশ্ন তুলে উত্তর খোঁজার অভ্যাস করুন। ইংরেজিতে দুর্বল হলে প্রথমে ধীরে পড়ুন, অজানা শব্দের অর্থ অভিধানে দেখে নিন; কয়েক সপ্তাহেই পড়ার গতি বাড়বে। প্রতিদিন অল্প সময় নিয়মিত দিলে একদিনে অনেক পড়ার চেয়ে বেশি মনে থাকে।',
    ],
    paragraphsEn: [
      'This page is not an application notice; Kaggle Learn is a collection of short courses with in-browser exercises covering Python, machine learning, SQL and other data topics. If you are completely new, starting with Python makes sense, because the later courses assume you can read and write code. Then move to organising and analysing data, and after that to the first ideas of machine learning — in that order each step stands on the previous one. Jumping straight to a hard topic usually means getting stuck halfway. The course list can change, so check the current courses on the original page before you begin.',
      'Only watching or reading does not make learning stick; solve every exercise by writing the code yourself, and when you are wrong, understand why. A certificate may follow a finished course, but the real value is being able to work with data yourself, so alongside the lessons, take a small dataset and practise asking your own questions of it. If English is a weakness, read slowly at first and look up unfamiliar words; your reading speed will grow within weeks. A little time every day is remembered better than a long session once in a while.',
    ],
    bulletsBn: [
      'নতুন হলে পাইথন দিয়ে শুরু করে ধাপে ধাপে এগোন।',
      'প্রতিটি অনুশীলনী নিজে কোড লিখে সমাধান করুন।',
      'শেখার পাশাপাশি ছোট ডেটাসেটে নিজে অনুশীলন করুন।',
    ],
    bulletsEn: [
      'If you are new, start with Python and move step by step.',
      'Solve every exercise by writing the code yourself.',
      'Practise on a small dataset alongside the lessons.',
    ],
  },
  'unicef-writer-editor-2026': {
    headingBn: 'এই ধরনের পরামর্শক পদের আবেদনে যা খেয়াল রাখবেন',
    headingEn: 'What to watch for when applying to a consultancy like this',
    paragraphsBn: [
      'এই পাতায় দেওয়া পদের বিবরণ, যোগ্যতা ও শেষ তারিখ মূল উৎসের তথ্য অনুযায়ী লেখা; আবেদনের সিদ্ধান্ত নেওয়ার আগে মূল উৎসের পাতাটি নিজে খুলে বর্তমান অবস্থা দেখে নিন, কারণ শেষ তারিখ পেরিয়ে গেলে বা শর্ত বদলে গেলে সেখানকার তথ্যই চূড়ান্ত। এই ধরনের সিনিয়র পরামর্শক পদে শুধু ডিগ্রি নয়, প্রাসঙ্গিক কাজের দীর্ঘ অভিজ্ঞতাই মূল বিবেচনা, তাই নিজের অভিজ্ঞতা পদের চাহিদার সঙ্গে সত্যিই মেলে কি না আগে যাচাই করুন। মেলে না এমন পদে আবেদন করে সময় নষ্ট না করে, যেখানে আপনার অভিজ্ঞতা সরাসরি কাজে লাগবে সেখানে মনোযোগ দেওয়াই ভালো।',
      'আবেদনের কাগজপত্র সাজানোর সময় প্রতিটি নথির ভূমিকা আলাদা করে ভাবুন: জীবনবৃত্তান্তে প্রাসঙ্গিক কাজের প্রমাণ, কভার লেটারে এই পদের জন্য আপনি কেন উপযুক্ত তার সংক্ষিপ্ত যুক্তি, লেখার নমুনায় আপনার নিজের সেরা কাজ, আর আর্থিক প্রস্তাবে কাজের পরিধি অনুযায়ী পরিষ্কার হিসাব। লেখার নমুনা হিসেবে অন্যের লেখা বা সম্পাদনা করা লেখাকে নিজের বলে চালানো যাবে না। নিয়োগের কোনো ধাপে ফি চাওয়া হলে সতর্ক হোন এবং মূল উৎসের নির্দেশনার সঙ্গে মিলিয়ে দেখুন। শেষ মুহূর্তে জমা না দিয়ে হাতে সময় রেখে আবেদন পাঠান এবং জমার নিশ্চিতকরণ সংরক্ষণ করুন।',
    ],
    paragraphsEn: [
      'The role description, eligibility and deadline on this page follow the original source; before deciding to apply, open the source page yourself and check the current position, because if the deadline has passed or conditions have changed, the source is final. For a senior consultancy like this, long relevant experience matters more than the degree alone, so first check honestly whether your experience truly matches what the role asks for. Rather than spending time on a role that does not fit, focus where your experience applies directly.',
      'When preparing the application documents, think about the separate job of each one: the CV evidences relevant work, the cover letter argues briefly why you suit this role, the writing sample shows your own best work, and the financial proposal sets out a clear costing for the scope of work. A writing sample must be your own writing, not someone else’s work presented as yours. If a fee is requested at any stage of recruitment, be cautious and check it against the original source’s guidance. Submit with time to spare rather than at the last moment, and keep the submission confirmation.',
    ],
    bulletsBn: [
      'আবেদনের আগে মূল উৎসে বর্তমান অবস্থা ও শেষ তারিখ দেখে নিন।',
      'প্রতিটি নথি আলাদা উদ্দেশ্যে সাজান; লেখার নমুনা নিজের কাজই দিন।',
      'নিয়োগের নামে ফি চাইলে সতর্ক হয়ে মূল নির্দেশনা মিলিয়ে দেখুন।',
    ],
    bulletsEn: [
      'Check the current position and deadline on the original source before applying.',
      'Prepare each document for its own purpose; the writing sample must be your own work.',
      'If a recruitment fee is requested, be cautious and check the original guidance.',
    ],
  },
  'commonwealth-shared-2027': {
    headingBn: 'কমনওয়েলথ শেয়ার্ড স্কলারশিপে আবেদনের প্রস্তুতি',
    headingEn: 'Preparing an application for a Commonwealth Shared Scholarship',
    paragraphsBn: [
      'এই বৃত্তির ক্ষেত্রে সবচেয়ে গুরুত্বপূর্ণ বিষয় হলো আবেদন দুই জায়গায় করতে হয়: বৃত্তির পোর্টালে এবং অংশগ্রহণকারী বিশ্ববিদ্যালয়ের কোর্সে ভর্তির জন্য আলাদাভাবে। যেকোনো একটি বাদ গেলে আবেদন অসম্পূর্ণ থেকে যায়, তাই দুটি আবেদনের সময়সীমা আলাদাভাবে লিখে রাখুন এবং কোনটি আগে শেষ হচ্ছে সেটি ধরে পরিকল্পনা করুন। যোগ্যতার শর্ত, কোন কোর্স অনুমোদিত এবং কোন বিশ্ববিদ্যালয় অংশ নিচ্ছে — এসব প্রতি বছর বদলাতে পারে, তাই এই পাতার সারসংক্ষেপ দিয়ে সিদ্ধান্ত না নিয়ে মূল উৎসের পাতায় বর্তমান তালিকা ও শর্ত নিজে পড়ে নিন। শেষ তারিখ পেরিয়ে গেলে পরের বছরের রাউন্ডের জন্য প্রস্তুতি গুছিয়ে রাখুন।',
      'আবেদনপত্রে নিজের পড়াশোনার লক্ষ্য ও দেশে ফিরে সেই জ্ঞান কীভাবে কাজে লাগাবেন, তা স্পষ্টভাবে লিখতে হয়; সাধারণ প্রশংসাবাক্যের চেয়ে নির্দিষ্ট পরিকল্পনা বেশি বিশ্বাসযোগ্য। সুপারিশপত্র যাঁরা দেবেন, তাঁদের হাতে যথেষ্ট সময় দিয়ে আগেই জানান, যাতে শেষ মুহূর্তে তাড়াহুড়ো না হয়। সব কাগজপত্র একই সময়সীমার মধ্যে জমা দিতে হয় বলে একটি তালিকা বানিয়ে একে একে টিক দিন। আবেদনে কোনো ফি লাগে না বলে এই পাতায় উল্লেখ আছে; কেউ ফি চাইলে মূল উৎসের সঙ্গে মিলিয়ে সতর্ক হোন। জমা দেওয়ার পর নিশ্চিতকরণ ও আবেদনের কপি সংরক্ষণ করুন।',
    ],
    paragraphsEn: [
      'The most important point about this scholarship is that you apply in two places: on the scholarship portal and, separately, for admission to a course at a participating university. Missing either one leaves the application incomplete, so write down both deadlines separately and plan around whichever closes first. Eligibility conditions, approved courses and participating universities can change each year, so do not decide from this page’s summary alone; read the current list and conditions yourself on the original source page. If the deadline has passed, use the time to prepare properly for the next round.',
      'The application asks you to state your study goal and how you will use that knowledge back home; a specific plan is more convincing than general praise. Give your referees plenty of time by asking early, so there is no last-minute rush. Because every document must arrive within the same deadline, make a checklist and tick items off one by one. This page notes that applying is free; if anyone asks for a fee, check it against the original source and be cautious. After submitting, keep the confirmation and a copy of the application.',
    ],
    bulletsBn: [
      'বৃত্তি ও বিশ্ববিদ্যালয় — দুই আবেদনের সময়সীমাই আলাদা করে লিখে রাখুন।',
      'সুপারিশদাতাদের আগেই জানিয়ে হাতে সময় দিন।',
      'কাগজপত্রের তালিকা বানিয়ে একে একে মিলিয়ে জমা দিন।',
    ],
    bulletsEn: [
      'Write down both deadlines — scholarship and university — separately.',
      'Ask referees early and give them time.',
      'Make a document checklist and submit against it item by item.',
    ],
  },
  'undrr-intern-pm-2026': {
    headingBn: 'জাতিসংঘের ইন্টার্নশিপে আবেদনের আগে যা ভাববেন',
    headingEn: 'What to think about before applying for a UN internship',
    paragraphsBn: [
      'এই পাতার তথ্য মূল উৎসের রেকর্ড অনুযায়ী দেওয়া; আবেদনের আগে মূল উৎসের পাতায় গিয়ে পদটি এখনো খোলা আছে কি না এবং শেষ সময় কোন অঞ্চলের সময় অনুযায়ী ধরা হবে, তা নিশ্চিত হয়ে নিন। আন্তর্জাতিক পদের ক্ষেত্রে শেষ সময় প্রায়ই অন্য দেশের সময়ে দেওয়া থাকে, তাই নিজের স্থানীয় সময়ে রূপান্তর করে হাতে বাড়তি সময় রেখে জমা দিন। এই ইন্টার্নশিপ অবৈতনিক বলে পাতায় উল্লেখ আছে, তাই আবেদনের আগেই থাকা-খাওয়া ও যাতায়াতের খরচ নিজে বহন করা সম্ভব কি না বাস্তবসম্মতভাবে হিসাব করুন; রিমোট সুযোগ থাকলে সেই শর্তও মূল পাতা থেকে জেনে নিন।',
      'আবেদনপত্রে নিজের পড়াশোনা ও আগ্রহের সঙ্গে এই ইউনিটের কাজের সম্পর্ক স্পষ্ট করে লিখুন; প্রতিবেদন লেখা, উপস্থাপনা তৈরি বা সভা আয়োজনের মতো কাজে আগের অভিজ্ঞতা থাকলে তা উদাহরণসহ উল্লেখ করুন। বিশ্ববিদ্যালয়ের পড়াশোনা চলমান থাকলে ইন্টার্নশিপের সময়ের সঙ্গে ক্লাস বা পরীক্ষার সংঘাত হবে কি না আগে ভেবে দেখুন। নিয়োগের কোনো ধাপে ফি চাওয়া হলে সতর্ক হোন এবং মূল উৎসের নির্দেশনার সঙ্গে মিলিয়ে দেখুন। এই রাউন্ডের সময় পেরিয়ে গেলে হতাশ না হয়ে একই ধরনের পরের সুযোগের জন্য জীবনবৃত্তান্ত ও কভার লেটার গুছিয়ে রাখুন।',
    ],
    paragraphsEn: [
      'The information on this page follows the original source record; before applying, open the source page to confirm the opening is still live and which time zone the closing time follows. International openings often state the deadline in another country’s time, so convert it to your local time and submit with time to spare. This page notes the internship is unpaid, so work out realistically in advance whether you can cover living and travel costs yourself; if remote work is possible, learn those conditions from the original page too.',
      'In the application, explain clearly how your studies and interests connect with this unit’s work; if you have experience with report writing, presentations or organising meetings, mention it with examples. If you are still studying, think beforehand about whether the internship period clashes with classes or exams. If a fee is requested at any stage of recruitment, be cautious and check it against the original source’s guidance. If this round has closed, do not lose heart — keep your CV and cover letter ready for the next similar opening.',
    ],
    bulletsBn: [
      'শেষ সময় কোন অঞ্চলের সময়ে দেওয়া, তা রূপান্তর করে হাতে সময় রেখে জমা দিন।',
      'অবৈতনিক হলে থাকা-খাওয়ার খরচের হিসাব আগেই করুন।',
      'নিজের পড়াশোনার সঙ্গে ইউনিটের কাজের সম্পর্ক উদাহরণসহ লিখুন।',
    ],
    bulletsEn: [
      'Convert the closing time from its stated time zone and submit early.',
      'If the role is unpaid, budget living costs in advance.',
      'Connect your studies to the unit’s work with concrete examples.',
    ],
  },
  'bpsc-non-cadre-2026': {
    headingBn: 'নন-ক্যাডার বিজ্ঞপ্তিতে আবেদনের সময় সতর্কতা',
    headingEn: 'Cautions when applying to a non-cadre circular',
    paragraphsBn: [
      'একই বিজ্ঞপ্তিতে অনেক ধরনের পদ থাকলে প্রতিটি পদের যোগ্যতা, বয়সসীমা ও অভিজ্ঞতার শর্ত আলাদা হতে পারে, তাই আবেদনের আগে নিজের পছন্দের পদের শর্তগুলো মূল বিজ্ঞপ্তিতে একে একে মিলিয়ে দেখুন। এই পাতার সারসংক্ষেপ দিকনির্দেশনা মাত্র; চূড়ান্ত শর্ত, ফি জমার নিয়ম ও শেষ তারিখ মূল বিজ্ঞপ্তি ও আবেদনের পাতাতেই থাকে। আবেদন জমা দেওয়ার পর ফি জমার জন্য আলাদা সময়সীমা থাকতে পারে, তাই আবেদন শেষ করেই কাজ শেষ মনে করবেন না — ফি জমা না হলে আবেদন অসম্পূর্ণ থেকে যেতে পারে। ইউজার আইডি, পাসওয়ার্ড ও পেমেন্টের প্রমাণ নিরাপদে সংরক্ষণ করুন।',
      'আবেদনপত্রে নাম, জন্মতারিখ ও সনদের তথ্য জাতীয় পরিচয়পত্র ও শিক্ষাগত সনদের সঙ্গে হুবহু মিলিয়ে লিখুন, কারণ ভুল তথ্য পরবর্তী ধাপে সংশোধনের সুযোগ নাও থাকতে পারে। শেষ দিনের ভিড়ে ওয়েবসাইট ধীর হয়ে যেতে পারে, তাই হাতে সময় রেখে আবেদন করুন। এই রাউন্ডের সময় পেরিয়ে গেলে তথ্যটি পরের বিজ্ঞপ্তির প্রস্তুতির জন্য কাজে লাগান: কোন পদের জন্য নিজেকে তৈরি করবেন তা ঠিক করে সেই পদের বিষয় অনুযায়ী পড়াশোনা সাজান। কেউ চাকরি পাইয়ে দেওয়ার নামে টাকা চাইলে সতর্ক থাকুন; নিয়োগ হয় অফিসিয়াল প্রক্রিয়াতেই।',
    ],
    paragraphsEn: [
      'When one circular covers many kinds of posts, the qualifications, age limit and experience conditions can differ for each post, so before applying, check the conditions for your chosen post one by one in the original circular. This page’s summary is only a guide; the final conditions, fee rules and deadlines live in the circular and on the application page. After submitting the application there may be a separate deadline for paying the fee, so do not treat the job as done once the form is sent — an unpaid fee can leave the application incomplete. Keep your user ID, password and payment proof safe.',
      'Write your name, date of birth and certificate details exactly as they appear on your national ID and academic certificates, because wrong information may not be correctable at a later stage. Websites can slow down under last-day crowds, so apply with time to spare. If this round has closed, use the information to prepare for the next circular: decide which post you will aim for and organise your study around that post’s subjects. Be careful if anyone asks for money in exchange for arranging the job; recruitment happens only through the official process.',
    ],
    bulletsBn: [
      'পদ অনুযায়ী শর্ত মূল বিজ্ঞপ্তিতে আলাদাভাবে মিলিয়ে দেখুন।',
      'আবেদনের পর ফি জমার আলাদা সময়সীমা আছে কি না খেয়াল করুন।',
      'নাম ও জন্মতারিখ সনদ ও পরিচয়পত্রের সঙ্গে হুবহু মিলিয়ে লিখুন।',
    ],
    bulletsEn: [
      'Check the conditions post by post in the original circular.',
      'Watch for a separate fee-payment deadline after applying.',
      'Match name and date of birth exactly with your certificates and ID.',
    ],
  },
  'unesco-internship-pool-2026': {
    headingBn: 'UNESCO ইন্টার্ন পুলে আবেদনের আগে যা বুঝে নেবেন',
    headingEn: 'What to understand before applying to the UNESCO intern pool',
    paragraphsBn: [
      'এই আবেদনটি কোনো নির্দিষ্ট পদের জন্য নয়; আপনি ছয় মাস মেয়াদি প্রার্থী পুলে ঢুকছেন, যেখান থেকে সংশ্লিষ্ট ব্যবস্থাপক প্রয়োজনে প্রার্থী বেছে নেন। তাই আবেদন জমা দিলেই ইন্টার্নশিপ নিশ্চিত হয় না — এই পাতাতেই বলা আছে প্লেসমেন্টের কোনো নিশ্চয়তা নেই। শেষ তারিখ ৩১ ডিসেম্বর ২০২৬ মধ্যরাত, তবে মধ্যরাতের টাইম জোন উল্লেখ নেই বলে শেষ দিনের অপেক্ষা না করে আগেই জমা দিন। বয়স কমপক্ষে ২০ হতে হবে এবং স্নাতকের তৃতীয় বা শেষ বর্ষ, স্নাতকোত্তর বা পিএইচডিতে অধ্যয়নরত থাকতে হবে, অথবা গত ১২ মাসের মধ্যে ডিগ্রি সম্পন্ন হতে হবে। ইংরেজি বা ফরাসিতে চমৎকার দখল লাগবে, তাই আবেদনপত্রের ভাষা ও লেখার মান যত্নে সাজান।',
      'সবচেয়ে বড় সিদ্ধান্তটি আর্থিক: ইন্টার্নশিপ সম্পূর্ণ অবৈতনিক এবং ভ্রমণ, ভিসা ও বীমার খরচ নিজের। সদর দপ্তর বা ফিল্ড অফিস যেখানেই হোক, থাকা-খাওয়ার খরচের বাস্তব হিসাব আগে করে নিন; খরচ বহন করা সম্ভব না হলে আবেদন করে পরে সরে যাওয়া দুই পক্ষের জন্যই ক্ষতিকর। আবেদনে নিজের পড়াশোনা ও দক্ষতা শিক্ষা খাতের কাজের সঙ্গে কীভাবে মেলে তা নির্দিষ্ট উদাহরণে লিখুন, সাধারণ প্রশংসাবাক্যে নয়। জমার নিশ্চিতকরণ সংরক্ষণ করুন এবং ছয় মাসের পুল-মেয়াদে যোগাযোগের ইমেইল নিয়মিত দেখুন, কারণ নির্বাচিত হলে সরাসরি যোগাযোগ করা হয়।',
    ],
    paragraphsEn: [
      'This application is not for a specific post; you are entering a six-month candidate pool from which the relevant managers select candidates when a need arises. Submitting an application therefore does not guarantee an internship — this page itself states there is no placement guarantee. The deadline is midnight on 31 December 2026, but the time zone for that midnight is not stated, so submit early rather than waiting for the last day. You must be at least 20 and be in the third or final year of a bachelor degree, studying for a master degree or PhD, or have completed your degree within the last 12 months. Excellent English or French is required, so take care with the language and quality of the application itself.',
      'The biggest decision is financial: the internship is entirely unpaid, and travel, visa and insurance costs are your own. Wherever the placement would be — headquarters or a field office — work out the real cost of living there first; applying and then withdrawing because the cost is unaffordable harms both sides. In the application, show with concrete examples how your studies and skills match the Education Sector’s work, rather than using general praise. Keep the submission confirmation and check your contact email regularly during the six-month pool period, because selected candidates are contacted directly.',
    ],
    bulletsBn: [
      'এটি পুলে প্রবেশ, নির্দিষ্ট পদ নয় — প্লেসমেন্টের নিশ্চয়তা নেই।',
      'সম্পূর্ণ অবৈতনিক; ভ্রমণ, ভিসা ও বীমার খরচ নিজের হিসাব করুন।',
      'টাইম জোন উল্লেখ নেই বলে ৩১ ডিসেম্বরের আগেই জমা দিন।',
    ],
    bulletsEn: [
      'This is entry to a pool, not a specific post — placement is not guaranteed.',
      'Entirely unpaid; budget travel, visa and insurance yourself.',
      'No time zone is stated, so submit before 31 December.',
    ],
  },
  'minnesota-global-excellence-2027': {
    headingBn: 'Minnesota বৃত্তিতে আবেদনের আগে খরচের হিসাব',
    headingEn: 'Working out the costs before applying for the Minnesota scholarship',
    paragraphsBn: [
      'এই বৃত্তির জন্য আলাদা আবেদন নেই; ভর্তির আবেদন ও Certification of Finances ফরম সম্পন্ন করলেই বিবেচনা হয়। নিয়মিত ভর্তির শেষ তারিখ ১ জানুয়ারি ২০২৭, তবে শেষ ঘণ্টা বা টাইম জোন উল্লেখ নেই, তাই বাংলাদেশ সময় ধরে শেষ মুহূর্তের অপেক্ষা করবেন না। প্রথম বর্ষের শিক্ষার্থী বছরে ৫,০০০ থেকে ২০,০০০ ডলার পর্যন্ত সর্বোচ্চ চার বছর, আর ট্রান্সফার শিক্ষার্থী বছরে ১০,০০০ ডলার সর্বোচ্চ তিন বছর পেতে পারেন — অঙ্কটি নিশ্চিত নয়, প্রোফাইল অনুযায়ী নির্ধারিত হয়। আন্তর্জাতিক প্রথম বর্ষ ও ট্রান্সফার শিক্ষার্থী, বাংলাদেশিসহ, আবেদন করতে পারবেন।',
      'সবচেয়ে জরুরি সতর্কতা: এটি পূর্ণ টিউশন মওকুফ নয়, শুধু টিউশনের ক্ষেত্রে প্রযোজ্য, আর জীবনযাত্রার খরচ বৃত্তিতে নেই। তাই বৃত্তির সর্বোচ্চ অঙ্ক ধরে নয়, সর্বনিম্ন সম্ভাব্য অঙ্ক ধরে বাকি টিউশন ও থাকা-খাওয়ার খরচের বাস্তব হিসাব করুন; হিসাব না মিললে ভর্তি পেয়েও পড়া শুরু করা কঠিন হতে পারে। Certification of Finances ফরমে আর্থিক তথ্য সত্য ও প্রমাণযোগ্যভাবে দিন, কারণ ভুল তথ্য ভর্তি ও ভিসা দুই জায়গাতেই সমস্যা তৈরি করে। আবেদনের আগে মূল উৎসের পাতায় বর্তমান শর্ত ও তারিখ আবার মিলিয়ে নিন।',
    ],
    paragraphsEn: [
      'There is no separate application for this scholarship; completing the admission application and the Certification of Finances form puts you into consideration. The regular admission deadline is 1 January 2027, but no closing hour or time zone is stated, so do not wait until the last moment by Bangladesh time. Freshmen can receive 5,000 to 20,000 dollars a year for up to four years, and transfer students 10,000 dollars a year for up to three years — the amount is not guaranteed and is set by profile. International freshmen and transfer students, including from Bangladesh, can apply.',
      'The most important caution is that this is not a full tuition waiver: it applies to tuition only, and living costs are not covered. So budget using the lowest possible award, not the maximum, and work out the remaining tuition plus living costs realistically; if the numbers do not add up, even an admission offer may be hard to take up. Give true, provable financial information on the Certification of Finances form, because wrong information creates problems for both admission and the visa. Before applying, check the current conditions and dates again on the original source page.',
    ],
    bulletsBn: [
      'আলাদা বৃত্তির আবেদন নেই; ভর্তি ও আর্থিক ফরমই বিবেচনার ভিত্তি।',
      'পূর্ণ মওকুফ নয়, জীবনযাত্রার খরচ নেই — সর্বনিম্ন অঙ্ক ধরে হিসাব করুন।',
      '১ জানুয়ারি ২০২৭-এর শেষ ঘণ্টা উল্লেখ নেই, আগেই জমা দিন।',
    ],
    bulletsEn: [
      'No separate scholarship application; admission plus the finances form is the basis.',
      'Not a full waiver and no living costs — budget on the lowest award.',
      'No closing hour is stated for 1 January 2027, so submit early.',
    ],
  },
  'tue-scholarship-for-excellence-2027': {
    headingBn: 'TU/e বৃত্তি: অঙ্কের চেয়ে শর্তগুলো আগে দেখুন',
    headingEn: 'TU/e scholarship: read the conditions before the amount',
    paragraphsBn: [
      'এই বৃত্তি নির্দিষ্ট মাইক্রোচিপ-কেন্দ্রিক মাস্টার্স প্রোগ্রামের জন্য, শুরু ১ সেপ্টেম্বর ২০২৭। বাংলাদেশি শিক্ষার্থীরা non-EEA কোটায় আবেদন করতে পারবেন, যেখানে আসন ১৫টি, তাই প্রতিযোগিতা কঠিন বলে বিশ্ববিদ্যালয় নিজেই জানিয়েছে। শর্তের মধ্যে আছে নেদারল্যান্ডসের বাইরের স্নাতক ডিগ্রি, নেদারল্যান্ডসে উচ্চশিক্ষা সম্পন্ন না হওয়া এবং সর্বশেষ ট্রান্সক্রিপ্টে GPA কমপক্ষে ৭.৫/১০। আবেদনের ভেতরেই বৃত্তির সম্মতি ও সংক্ষিপ্ত মোটিভেশন দিতে হয়, আলাদা করে পরে দেওয়ার সুযোগ ধরে নেবেন না। সম্পূর্ণ মাস্টার্স আবেদন শেষ ১ জানুয়ারি ২০২৭ রাত ১১টা ৫৯ মিনিট CET, অর্থাৎ বাংলাদেশ সময় ২ জানুয়ারি ভোর ৪টা ৫৯ মিনিট।',
      'বছরে ৭,৫০০ ইউরো করে দুই বছর পাওয়া যায়, তবে দ্বিতীয় বছর প্রথম বছরে কমপক্ষে 45 ECTS পাওয়ার শর্তে। বিশ্ববিদ্যালয় স্পষ্ট বলেছে এটি পূর্ণ বৃত্তি নয় — টিউশন ও জীবনযাত্রার বড় অংশ নিজেকেই বহন করতে হবে এবং ভিসার জন্য আর্থিক সক্ষমতার প্রমাণ লাগবে। তাই আবেদনের আগেই বাকি খরচের উৎস নিশ্চিত করুন; বৃত্তি পেলেও অর্থের অভাবে ভিসা বা ভর্তি আটকে যেতে পারে। মোটিভেশনে কেন এই মাইক্রোচিপ-কেন্দ্রিক প্রোগ্রাম এবং আপনার স্নাতক পড়াশোনা এর সঙ্গে কীভাবে মেলে, তা নির্দিষ্টভাবে লিখুন। শেষ মুহূর্তে সার্ভারের চাপ এড়াতে হাতে সময় রেখে জমা দিন।',
    ],
    paragraphsEn: [
      'This scholarship is for specified microchip-focused master programmes starting on 1 September 2027. Bangladeshi students apply in the non-EEA quota, which has 15 places, and the university itself describes the competition as strong. Conditions include a bachelor degree from outside the Netherlands, no completed higher education in the Netherlands, and a GPA of at least 7.5 out of 10 on the latest transcript. Scholarship consent and a short motivation are given inside the admission application, so do not assume they can be added separately later. Complete master applications close at 11:59pm CET on 1 January 2027, which is 4:59am Bangladesh time on 2 January.',
      'The award is 7,500 euros a year for two years, with the second year conditional on earning at least 45 ECTS in the first. The university states clearly that this is not a full scholarship — most tuition and living costs must be covered yourself, and proof of funds is needed for the visa. Confirm the source of the remaining money before applying; even with the scholarship, a lack of funds can block the visa or enrolment. In the motivation, explain specifically why this microchip-focused programme fits your bachelor studies. Submit with time to spare to avoid last-moment server pressure.',
    ],
    bulletsBn: [
      'non-EEA আসন ১৫টি; GPA কমপক্ষে ৭.৫/১০ শর্তটি আগে যাচাই করুন।',
      'পূর্ণ বৃত্তি নয় — বাকি খরচ ও ভিসার আর্থিক প্রমাণ আগেই নিশ্চিত করুন।',
      'শেষ সময় বাংলাদেশ সময় ২ জানুয়ারি ভোর ৪টা ৫৯ মিনিট।',
    ],
    bulletsEn: [
      'Only 15 non-EEA places; check the 7.5/10 GPA condition first.',
      'Not a full scholarship — confirm remaining costs and visa proof of funds first.',
      'The deadline is 4:59am Bangladesh time on 2 January.',
    ],
  },
  'kaust-fellowship-fall-2027': {
    headingBn: 'KAUST-এ ভর্তিই বৃত্তি — তবু প্রস্তুতি যেখানে লাগবে',
    headingEn: 'At KAUST admission means the fellowship — where preparation still matters',
    paragraphsBn: [
      'KAUST-এর বিশেষত্ব হলো ভর্তি পাওয়া সব শিক্ষার্থীই ফেলোশিপ পান, যা পুরো স্নাতকোত্তর অধ্যয়নের সময় সহায়তা দেয়; আলাদা বৃত্তির আবেদন লাগে না। অর্থাৎ প্রতিযোগিতাটি মূলত ভর্তির জন্যই, তাই আবেদনপত্রের প্রতিটি অংশ — ট্রান্সক্রিপ্ট, সিভি ও রেফারিদের সুপারিশ — যত্নে সাজাতে হবে। সব উচ্চশিক্ষা প্রতিষ্ঠানের অফিসিয়াল ট্রান্সক্রিপ্ট ও তিনজন রেফারি লাগবে; রেফারিদের হাতে যথেষ্ট সময় দিয়ে আগেই জানান। Fall 2027 আবেদনের শেষ তারিখ ৩ জানুয়ারি ২০২৭, সিদ্ধান্ত ১৭ মার্চ ২০২৭-এর মধ্যে এবং সেমিস্টার শুরু ২৯ আগস্ট ২০২৭ — তবে KAUST তারিখগুলোকে সম্ভাব্য বলেছে এবং শেষ তারিখের সময় বা টাইম জোন অফিসিয়াল পেজে নেই, তাই আগেই জমা দেওয়াই নিরাপদ।',
      'ইংরেজি দক্ষতার শর্তটি উঁচু: Academic IELTS সামগ্রিক ৭.০, প্রতিটি অংশে অন্তত ৬.৫, অথবা সমমানের TOEFL iBT, PTE বা Cambridge স্কোর। স্বস্তির বিষয় হলো স্কোর ছাড়াও আবেদন করা যায়, তবে ভর্তি পেলে ভর্তির আগেই শর্ত পূরণ করতে হবে — তাই পরীক্ষার তারিখের পরিকল্পনা আবেদনের সঙ্গেই করে রাখুন, সিদ্ধান্তের অপেক্ষায় বসে থাকবেন না। GRE বা PGAT বাধ্যতামূলক নয় বলে এই পাতায় উল্লেখ আছে, তবু মূল উৎসে বর্তমান শর্ত মিলিয়ে নিন। গবেষণার আগ্রহ ও আগের কাজের মধ্যে মিল স্পষ্টভাবে দেখালে আবেদন শক্ত হয়।',
    ],
    paragraphsEn: [
      'The distinctive point about KAUST is that all admitted students receive the fellowship, which supports them for the duration of their graduate studies; there is no separate scholarship application. The competition is therefore for admission itself, so every part of the application — transcripts, CV and referees’ recommendations — needs care. Official transcripts from every higher education institution and three referees are required; give your referees plenty of notice. Fall 2027 applications close on 3 January 2027, decisions come by 17 March 2027 and the semester starts on 29 August 2027 — but KAUST calls these dates tentative and states no closing time or time zone, so submitting early is the safe course.',
      'The English requirement is high: Academic IELTS 7.0 overall with at least 6.5 in each section, or an equivalent TOEFL iBT, PTE or Cambridge score. The relief is that you may apply without a score, but if admitted you must meet the requirement before enrolment — so plan your test date alongside the application rather than waiting for the decision. This page notes that GRE and PGAT are not compulsory, but still check the current conditions on the original source. Showing a clear match between your research interest and your previous work strengthens the application.',
    ],
    bulletsBn: [
      'আলাদা বৃত্তির আবেদন নেই; ভর্তির আবেদনই মূল প্রতিযোগিতা।',
      'IELTS ৭.০ লাগবে; স্কোর ছাড়া আবেদন হলেও ভর্তির আগে পূরণ বাধ্যতামূলক।',
      'তারিখ সম্ভাব্য বলা হয়েছে — ৩ জানুয়ারির আগেই জমা দিন।',
    ],
    bulletsEn: [
      'No separate scholarship application; admission is the competition.',
      'IELTS 7.0 is required; applying without it still means meeting it before enrolment.',
      'Dates are called tentative — submit before 3 January.',
    ],
  },
  'aalto-excellence-scholarship-2027': {
    headingBn: 'Aalto বৃত্তি: দুটি তারিখ ও জীবনযাত্রার খরচ',
    headingEn: 'Aalto scholarship: two dates and the living-cost gap',
    paragraphsBn: [
      'Aalto-তে বৃত্তির বিবেচনা ভর্তির আবেদনের মধ্যেই চাইতে হয়; আলাদা করে পরে চাওয়ার সুযোগ ধরে নেবেন না। EU বা EEA-এর বাইরের টিউশন-ফি-প্রদানকারী শিক্ষার্থী, বাংলাদেশিসহ, যোগ্য। এখানে দুটি তারিখ আলাদা করে মনে রাখুন: স্নাতকোত্তর আবেদন শেষ ৫ জানুয়ারি ২০২৭ রাত ১১টা ৫৯ মিনিট (UTC+2), আর কাগজপত্র জমা দেওয়া যায় ১২ জানুয়ারি পর্যন্ত। দ্বিতীয় তারিখটি আবেদনের বিকল্প নয় — আবেদন প্রথম তারিখের মধ্যেই জমা দিতে হবে, কাগজপত্রের বাড়তি সময় শুধু নথির জন্য। সময়ের হিসাব UTC+2 ধরে বাংলাদেশ সময়ে রূপান্তর করে নিজের শেষ মুহূর্ত ঠিক করুন।',
      'বৃত্তিতে ডিগ্রির নির্ধারিত মেয়াদে পূর্ণ টিউশন মওকুফ হয়, কিন্তু জীবনযাত্রার খরচ অন্তর্ভুক্ত নয়। ফিনল্যান্ডে থাকা-খাওয়ার খরচ নিজের বহন করতে হবে এবং ভিসার জন্য আর্থিক সক্ষমতার প্রমাণ লাগতে পারে, তাই আবেদনের আগেই সেই অর্থের উৎস হিসাব করুন। নির্ধারিত মেয়াদের মধ্যে ডিগ্রি শেষ করার পরিকল্পনাও গুরুত্বপূর্ণ, কারণ মওকুফ সেই মেয়াদের সঙ্গেই বাঁধা। কোন প্রোগ্রামে আবেদন করবেন তা নিজের স্নাতক বিষয়ের সঙ্গে মিলিয়ে বেছে নিন এবং প্রোগ্রামভিত্তিক শর্ত মূল উৎসের পাতায় যাচাই করুন। কাগজপত্রের তালিকা আগেভাগে গুছিয়ে রাখলে ১২ জানুয়ারির সময়সীমা চাপের হবে না।',
    ],
    paragraphsEn: [
      'At Aalto, scholarship consideration is requested inside the admission application; do not assume it can be requested separately afterwards. Tuition-fee-paying students from outside the EU or EEA, including Bangladesh, are eligible. Keep the two dates separate in your mind: master applications close at 11:59pm (UTC+2) on 5 January 2027, while documents can be submitted until 12 January. The second date is not an alternative application deadline — the application itself must be in by the first date, and the extra time is only for documents. Convert the UTC+2 closing time into Bangladesh time to fix your own final moment.',
      'The scholarship waives full tuition for the normative duration of the degree, but living costs are not included. You must cover your own living costs in Finland and may need proof of funds for the visa, so work out the source of that money before applying. Planning to finish the degree within the normative duration also matters, because the waiver is tied to that period. Choose a programme that matches your bachelor subject and check programme-specific conditions on the original source page. Preparing the document list early keeps the 12 January deadline from becoming a rush.',
    ],
    bulletsBn: [
      'বৃত্তির বিবেচনা ভর্তির আবেদনের ভেতরেই চাইতে হয়।',
      'আবেদন ৫ জানুয়ারি, কাগজপত্র ১২ জানুয়ারি — দুটি তারিখ গুলিয়ে ফেলবেন না।',
      'টিউশন মওকুফ হলেও জীবনযাত্রার খরচ নিজের।',
    ],
    bulletsEn: [
      'Scholarship consideration is requested inside the admission application.',
      'Application by 5 January, documents by 12 January — do not confuse the two.',
      'Tuition is waived, but living costs are your own.',
    ],
  },
  'eiffel-excellence-scholarship-2027': {
    headingBn: 'Eiffel বৃত্তি: নিজে আবেদন নয়, প্রতিষ্ঠানের মনোনয়ন',
    headingEn: 'Eiffel scholarship: institution nomination, not a direct application',
    paragraphsBn: [
      'Eiffel বৃত্তির সবচেয়ে গুরুত্বপূর্ণ শর্ত হলো শিক্ষার্থী নিজে সরাসরি আবেদন করতে পারে না; ফ্রান্সের প্রতিষ্ঠানকে মনোনয়ন পাঠাতে হয়। তাই আপনার আসল শেষ তারিখ Campus France-এর তারিখ নয়, পছন্দের প্রতিষ্ঠানের নিজস্ব তারিখ, যা আগে হতে পারে। আবেদন Campus France-এর কাছে পৌঁছাতে হবে ৬ জানুয়ারি ২০২৭-এর মধ্যে; একটি পেজে ৮ জানুয়ারি লেখা থাকলেও মূল কর্মসূচি পেজের ৬ জানুয়ারিকেই নিরাপদ তারিখ ধরা হয়েছে এই পাতায়। বয়সের শর্তও খেয়াল করুন: মাস্টার্সে সর্বোচ্চ ২৯ এবং পিএইচডিতে সর্বোচ্চ ৩৫। বাংলাদেশসহ সব দেশের বিদেশি শিক্ষার্থী যোগ্য।',
      'ভাতার অঙ্ক আকর্ষণীয় — মাস্টার্সে মাসে ১,২০০ ইউরো, পিএইচডিতে মাসে ২,০০০ ইউরো, সঙ্গে বিমান ভাড়া ও বিমা — কিন্তু টিউশন ফি দেওয়া হয় না। প্রতিষ্ঠানভেদে টিউশন ফি আলাদা হতে পারে, তাই মনোনয়নের আলোচনার আগেই পছন্দের প্রোগ্রামের ফি ও বাকি খরচের হিসাব করুন। প্রতিষ্ঠানের সঙ্গে যোগাযোগের সময় নিজের শিক্ষাগত যোগ্যতা, গবেষণা বা পড়ার পরিকল্পনা এবং কেন সেই প্রতিষ্ঠানই উপযুক্ত, তা সংক্ষেপে ও নির্দিষ্টভাবে তুলে ধরুন; মনোনয়ন সীমিত বলেই প্রতিষ্ঠান শক্ত প্রার্থী বেছে নেয়। একাধিক প্রতিষ্ঠানে একই তৈরি বার্তা না পাঠিয়ে প্রতিটির জন্য আলাদাভাবে সাজান।',
    ],
    paragraphsEn: [
      'The most important condition of the Eiffel scholarship is that students cannot apply directly; a French institution must nominate them. Your real deadline is therefore not the Campus France date but your chosen institution’s own deadline, which may be earlier. Applications must reach Campus France by 6 January 2027; although one page says 8 January, this page treats the programme page’s 6 January as the safe date. Note the age limits too: up to 29 for master applicants and up to 35 for doctoral applicants. Foreign students from all countries, including Bangladesh, are eligible.',
      'The allowance is attractive — 1,200 euros a month at master level and 2,000 euros at doctoral level, plus airfare and insurance — but tuition fees are not paid. Tuition varies by institution, so work out your chosen programme’s fees and remaining costs before the nomination discussion. When contacting an institution, present your qualifications, your study or research plan and why that institution fits, briefly and specifically; nominations are limited, so institutions choose strong candidates. Do not send the same ready-made message to several institutions; tailor each one.',
    ],
    bulletsBn: [
      'নিজে আবেদন নয় — ফ্রান্সের প্রতিষ্ঠানের মনোনয়ন লাগবে, তাদের তারিখ আগে হতে পারে।',
      'নিরাপদ শেষ তারিখ ৬ জানুয়ারি ২০২৭ ধরে এগোন।',
      'ভাতা থাকলেও টিউশন ফি দেওয়া হয় না — ফির হিসাব আগেই করুন।',
    ],
    bulletsEn: [
      'No direct application — a French institution must nominate you, and its deadline may be earlier.',
      'Work to the safe deadline of 6 January 2027.',
      'The allowance does not pay tuition — budget the fees first.',
    ],
  },
  'gates-cambridge-2027': {
    headingBn: 'Gates Cambridge: কোর্সভেদে তারিখই আসল শর্ত',
    headingEn: 'Gates Cambridge: the course deadline is the real condition',
    paragraphsBn: [
      'Gates Cambridge বৃত্তিতে পূর্ণ বিশ্ববিদ্যালয় ফি, ১২ মাসে ২৩,১৫২ পাউন্ড ভাতা, বিমান ভাড়া ও ভিসা খরচ দেওয়া হয়। যুক্তরাজ্যের বাইরের নাগরিক, বাংলাদেশিসহ, পিএইচডি, MLitt বা এক বছরের স্নাতকোত্তর কোর্সের জন্য আবেদন করতে পারবেন। এখানে সবচেয়ে বড় ফাঁদ হলো তারিখ: কিছু কোর্সের শেষ তারিখ ছিল ৮ ডিসেম্বর ২০২৬ এবং সেগুলো বন্ধ; শুধু জানুয়ারির শেষ তারিখের কোর্সগুলো খোলা, যাদের আবেদন শেষ ৬ জানুয়ারি ২০২৭ যুক্তরাজ্যের সময় রাত ১১টা ৫৯ মিনিটে। তাই প্রথম কাজ নিজের কোর্সটি কোন তারিখের দলে পড়ে তা মূল উৎসে যাচাই করা; ভুল দলে ধরে এগোলে আবেদনই করা যাবে না।',
      'সময় রূপান্তরের হিসাবটাও আগেভাগে করুন: যুক্তরাজ্যের রাত ১১টা ৫৯ মিনিট বাংলাদেশে পরের দিন ভোরের দিকে পড়ে, তবু শেষ মুহূর্তের অপেক্ষা ঝুঁকিপূর্ণ, কারণ সুপারিশপত্র ও কাগজপত্রের কোনো অংশ বাকি থাকলে সময় পাওয়া যাবে না। সুপারিশদাতাদের হাতে যথেষ্ট সময় দিয়ে জানান এবং জমার আগে প্রতিটি অংশ সম্পূর্ণ হয়েছে কি না তালিকা ধরে মিলিয়ে দেখুন। গবেষণা বা পড়ার পরিকল্পনায় কেন Cambridge-এর এই কোর্স এবং ভবিষ্যতে সেই জ্ঞান কীভাবে কাজে লাগাবেন, তা নির্দিষ্টভাবে লিখুন। কোর্সের যোগ্যতা ও শর্ত মূল উৎসের পাতাতেই চূড়ান্ত, এই সারসংক্ষেপ দিয়ে সিদ্ধান্ত নেবেন না।',
    ],
    paragraphsEn: [
      'The Gates Cambridge scholarship pays full university fees, a maintenance allowance of 23,152 pounds for 12 months, airfare and visa costs. Citizens of countries outside the UK, including Bangladesh, can apply for a PhD, MLitt or one-year postgraduate course. The biggest trap here is the date: some courses had a deadline of 8 December 2026 and are closed; only the January-deadline courses remain open, closing on 6 January 2027 at 11:59pm UK time. Your first task is therefore to check on the original source which deadline group your course falls into; assuming the wrong group can mean no application at all.',
      'Work out the time conversion early as well: 11:59pm in the UK falls in the early morning of the next day in Bangladesh, but waiting until the last moment is still risky, because any missing reference or document leaves no time to fix it. Give your referees plenty of notice and check every part against a list before submitting. In your study or research plan, write specifically why this Cambridge course fits and how you will use the knowledge afterwards. Course eligibility and conditions are final on the original source page; do not decide from this summary alone.',
    ],
    bulletsBn: [
      'নিজের কোর্স ৬ জানুয়ারির দলে কি না আগে যাচাই করুন; ৮ ডিসেম্বরের কোর্স বন্ধ।',
      'শেষ সময় যুক্তরাজ্যের রাত ১১টা ৫৯ মিনিট — রূপান্তর করে আগেই জমা দিন।',
      'সুপারিশদাতাদের হাতে যথেষ্ট সময় দিয়ে জানান।',
    ],
    bulletsEn: [
      'Check first that your course is in the 6 January group; 8 December courses are closed.',
      'The deadline is 11:59pm UK time — convert it and submit early.',
      'Give your referees plenty of notice.',
    ],
  },
  'waseda-gsaps-mext-2027': {
    headingBn: 'Waseda GSAPS MEXT: মনোনয়ন ও চূড়ান্ত সিদ্ধান্ত আলাদা',
    headingEn: 'Waseda GSAPS MEXT: nomination and final decision are separate',
    paragraphsBn: [
      'Waseda GSAPS-এ সেপ্টেম্বর ২০২৭ থেকে ইংরেজি-মাধ্যম MA in International Relations ও PhD পড়া যায়। দক্ষিণ এশিয়াসহ নির্ধারিত অঞ্চলের শিক্ষার্থী, বাংলাদেশিসহ, আবেদন করতে পারবেন; জাপানি নাগরিকরা যোগ্য নন। শর্তের মধ্যে MEXT স্কেলে ন্যূনতম GPA ২.৩০/৩.০০ এবং সেপ্টেম্বর ২০২৭-এর মধ্যে স্নাতক সম্পন্ন থাকা। আসন খুবই সীমিত — MA প্রায় ৬টি, PhD সর্বোচ্চ ২টি — তাই আবেদনপত্রে গবেষণা পরিকল্পনার মানই মূল পার্থক্য গড়ে। আবেদন চলছে ২২ ডিসেম্বর ২০২৬ থেকে ৮ জানুয়ারি ২০২৭ বাংলাদেশ সময় সকাল ১০টা পর্যন্ত, আর GSAPS অফিস ২৫ ডিসেম্বর থেকে ৫ জানুয়ারি বন্ধ, অর্থাৎ প্রশ্ন থাকলে উত্তর পেতে দেরি হতে পারে; কাগজপত্র আগেই গুছিয়ে জমা দিন।',
      'MA-তে মাসে ১,৪৪,০০০ ইয়েন করে ২৪ মাস, ভর্তি ও টিউশন ফি মওকুফ এবং আসা-যাওয়ার বিমান টিকিট দেওয়া হয়। তবে দুটি সতর্কতা মনে রাখুন: Waseda শুধু মনোনয়ন দেয়, চূড়ান্ত সিদ্ধান্ত MEXT-র; এবং ভাতার অঙ্ক বার্ষিক বাজেট অনুযায়ী বদলাতে পারে। তাই মনোনয়ন পেলেও চূড়ান্ত ফল না আসা পর্যন্ত অন্য পরিকল্পনা পুরোপুরি ছেড়ে দেবেন না। GPA রূপান্তরের হিসাব নিজে ধরে না নিয়ে মূল নির্দেশনা অনুযায়ী যাচাই করুন, কারণ ভুল হিসাব যোগ্যতা নিয়ে বিভ্রান্তি তৈরি করে। জমার নিশ্চিতকরণ সংরক্ষণ করুন।',
    ],
    paragraphsEn: [
      'At Waseda GSAPS you can study an English-medium MA in International Relations or a PhD from September 2027. Students from the specified regions including South Asia, and therefore Bangladesh, can apply; Japanese nationals are not eligible. Conditions include a minimum GPA of 2.30 out of 3.00 on the MEXT scale and a bachelor degree completed by September 2027. Places are very limited — about six for the MA and up to two for the PhD — so the quality of the research plan makes the real difference. Applications run from 22 December 2026 to 10am Bangladesh time on 8 January 2027, and the GSAPS office is closed from 25 December to 5 January, so answers to questions may be slow; prepare and submit your documents early.',
      'The MA pays 144,000 yen a month for 24 months, with admission and tuition fees waived and a round-trip air ticket. Keep two cautions in mind, though: Waseda only nominates and the final decision rests with MEXT, and the allowance may change with the annual budget. So even if nominated, do not abandon other plans until the final result arrives. Do not guess the GPA conversion yourself; verify it by the official guidance, because a wrong calculation creates confusion about eligibility. Keep the submission confirmation.',
    ],
    bulletsBn: [
      'আসন সীমিত; গবেষণা পরিকল্পনার মানেই পার্থক্য গড়বে।',
      'শেষ সময় ৮ জানুয়ারি সকাল ১০টা বাংলাদেশ সময়; অফিস বন্ধের সময়টা খেয়াল করুন।',
      'Waseda মনোনয়ন দেয়, চূড়ান্ত সিদ্ধান্ত MEXT-র।',
    ],
    bulletsEn: [
      'Places are limited; the research plan quality makes the difference.',
      'Deadline 10am Bangladesh time on 8 January; note the office closure.',
      'Waseda nominates; the final decision rests with MEXT.',
    ],
  },
  'isdb-icf-undergraduate-scholarship-2027': {
    headingBn: 'IsDB ICF বৃত্তি: এটি অনুদান নয়, সুদমুক্ত ঋণ',
    headingEn: 'IsDB ICF scholarship: an interest-free loan, not a grant',
    paragraphsBn: [
      'এই বৃত্তির সবচেয়ে জরুরি কথাটি প্রথমেই বুঝুন: এটি Qard Hasan, অর্থাৎ সুদমুক্ত ঋণ — স্নাতক ও চাকরির পর কিস্তিতে স্থানীয় IsDB Education Trust-এ ফেরত দিতে হয়, এটি অনুদান নয়। সুবিধার মধ্যে আছে স্নাতক ডিগ্রি বা কারিগরি ডিপ্লোমার টিউশন ফি সরাসরি বিশ্ববিদ্যালয়ে, মাসিক স্টাইপেন্ড, বছরে একবার বই ও পোশাক ভাতা এবং চিকিৎসা খরচ। বাংলাদেশ অফিসিয়াল বুকলেটের যোগ্য দেশের তালিকায় আছে এবং পড়তে হবে নিজ দেশের স্বীকৃত সরকারি বিশ্ববিদ্যালয় বা কারিগরি প্রতিষ্ঠানে, অনুমোদিত বিষয়ে। আবেদন শেষ ৮ জানুয়ারি ২০২৭, তবে শেষ সময় ও টাইমজোন অফিসিয়াল ঘোষণায় দেওয়া নেই বলে আগেই জমা দিন।',
      'যোগ্যতার শর্তগুলো একে একে মিলিয়ে দেখুন: ডেডলাইনের দিনে বয়স সর্বোচ্চ ২৪ বছর, আর্থিকভাবে অসচ্ছল কিন্তু মেধাবী, এবং উচ্চমাধ্যমিক বা সমমান প্রায় ১২ বছরের শিক্ষা সম্পন্ন। আর্থিক অসচ্ছলতার প্রমাণ যেভাবে চাওয়া হয় ঠিক সেভাবেই সত্য তথ্য দিয়ে সাজান; অতিরঞ্জন বা ভুল তথ্য আবেদন বাতিলের কারণ হতে পারে। ঋণ ফেরতের শর্ত পরিবারের সঙ্গে বসে বুঝে নিন, যাতে পরে কিস্তি নিয়ে চাপ তৈরি না হয়। একই কলে আরও স্কিম থাকলেও বাংলাদেশের জন্য নিশ্চিত রুট ICF Undergraduate — ভুল স্কিমে আবেদন করে সময় নষ্ট করবেন না। মূল উৎসে বর্তমান শর্ত আবার যাচাই করুন।',
    ],
    paragraphsEn: [
      'Understand the most important point about this scholarship first: it is Qard Hasan, an interest-free loan repaid in instalments to the local IsDB Education Trust after graduation and employment — it is not a grant. The benefits cover tuition fees for a bachelor degree or technical diploma paid directly to the university, a monthly stipend, an annual book and clothing allowance and medical costs. Bangladesh is on the eligible-country list in the official booklet, and study must be at a recognised public university or technical institution in the home country, in an approved subject. Applications close on 8 January 2027, but no closing time or time zone is stated in the official announcement, so submit early.',
      'Check the eligibility conditions one by one: maximum age 24 on the deadline date, financially needy but academically meritorious, and senior secondary schooling of about 12 years completed. Prepare evidence of financial need exactly as requested, with true information; exaggeration or false information can cause rejection. Sit with your family and understand the loan repayment terms, so instalments do not become a pressure later. The same call has other schemes, but the confirmed route for Bangladesh is ICF Undergraduate — do not waste time applying to the wrong scheme. Check the current conditions again on the original source.',
    ],
    bulletsBn: [
      'এটি সুদমুক্ত ঋণ, অনুদান নয় — ফেরতের শর্ত পরিবারসহ বুঝে নিন।',
      'বয়স সর্বোচ্চ ২৪ ও আর্থিক অসচ্ছলতার শর্ত মিলিয়ে দেখুন।',
      'বাংলাদেশের রুট ICF Undergraduate; শেষ সময় উল্লেখ নেই, আগেই জমা দিন।',
    ],
    bulletsEn: [
      'This is an interest-free loan, not a grant — understand repayment with your family.',
      'Check the maximum age of 24 and the financial-need condition.',
      'The Bangladesh route is ICF Undergraduate; no closing time is stated, so submit early.',
    ],
  },
  'chinese-government-scholarship-2027': {
    headingBn: 'চীনা সরকারি বৃত্তি টাইপ A: আবেদনের রুট ঠিক রাখুন',
    headingEn: 'Chinese Government Scholarship Type A: keep the application route right',
    paragraphsBn: [
      'এই বৃত্তি বাংলাদেশি আবেদনকারীদের জন্য ঢাকায় চীনা দূতাবাসের বিজ্ঞপ্তি অনুযায়ী, টাইপ A রুটে। আবেদন করতে হয় campuschina.org-এ টাইপ A বেছে নিয়ে, শেষ তারিখ ১০ জানুয়ারি ২০২৭। রুট ভুল হলে আবেদন সঠিক জায়গায় পৌঁছাবে না, তাই ফরমের প্রতিটি ধাপে টাইপ A নির্বাচন ঠিক আছে কি না যাচাই করুন। মেধাবী বাংলাদেশি আবেদনকারী স্নাতক, স্নাতকোত্তর, ডক্টরাল, জেনারেল ও সিনিয়র স্কলার পর্যায়ে আবেদন করতে পারবেন। দূতাবাসের বিজ্ঞপ্তি অনুযায়ী টিউশন ফি, আবাসন ও চিকিৎসা বীমাসহ সুবিধা দেওয়া হয়।',
      'যা এই পাতায় নিশ্চিত নয় তা ধরে নেবেন না: মাসিক ভাতা ও বিমান ভাড়ার বিস্তারিত অফিসিয়াল পোর্টালে যাচাই করতে বলা হয়েছে, তাই খরচের পরিকল্পনায় সেই অঙ্ক নিশ্চিত না হয়ে বসাবেন না। পছন্দের বিশ্ববিদ্যালয় ও বিষয় নিজের আগের পড়াশোনার সঙ্গে মিলিয়ে বেছে নিন এবং প্রতিষ্ঠানভিত্তিক শর্ত থাকলে তা আলাদাভাবে দেখুন। কাগজপত্রের নাম, জন্মতারিখ ও সনদের তথ্য হুবহু মিলিয়ে লিখুন; অনুবাদ লাগলে আগেভাগে করিয়ে রাখুন, শেষ দিনে তাড়াহুড়ো করবেন না। জমা দেওয়ার পর আবেদনের কপি ও নিশ্চিতকরণ সংরক্ষণ করুন এবং দূতাবাসের বিজ্ঞপ্তিতে কোনো আপডেট আসে কি না খেয়াল রাখুন।',
    ],
    paragraphsEn: [
      'This scholarship for Bangladeshi applicants follows the Chinese Embassy in Dhaka notice, through the Type A route. You apply at campuschina.org selecting Type A, and the deadline is 10 January 2027. If the route is wrong, the application will not reach the right place, so check at every step of the form that Type A is selected. Outstanding Bangladeshi applicants can apply at bachelor, master, doctoral, general scholar and senior scholar levels. According to the embassy notice, benefits cover tuition fees, accommodation and medical insurance.',
      'Do not assume what this page does not confirm: living allowance and airfare details must be checked on the official portal, so do not put those amounts into your budget until they are confirmed. Choose universities and subjects that match your previous studies, and check any institution-specific conditions separately. Write names, date of birth and certificate details exactly as they appear; if translations are needed, arrange them early rather than rushing on the last day. After submitting, keep a copy of the application and the confirmation, and watch for any update in the embassy notice.',
    ],
    bulletsBn: [
      'campuschina.org-এ টাইপ A বেছে আবেদন করুন; শেষ ১০ জানুয়ারি ২০২৭।',
      'মাসিক ভাতা ও বিমান ভাড়া নিশ্চিত না হয়ে হিসাবে বসাবেন না।',
      'কাগজপত্র ও অনুবাদ আগেভাগে গুছিয়ে রাখুন।',
    ],
    bulletsEn: [
      'Apply at campuschina.org selecting Type A; deadline 10 January 2027.',
      'Do not budget living allowance or airfare until confirmed.',
      'Prepare documents and any translations early.',
    ],
  },
  // 23 Dec 2026 next-nearest-deadline batch (deadlines 10–15 Jan
  // 2027): UNFCCC, Aspire Leaders, Global UGRAD, Queen Elizabeth
  // Commonwealth, Stipendium Hungaricum, AU Emerging Global Leader,
  // KTH, KU Leuven, ITM Antwerp and Paris Cité SMARTS-UP. Every
  // date and condition restates that listing's own seed record.
  'unfccc-remote-internship-2027': {
    headingBn: 'UNFCCC রিমোট ইন্টার্নশিপ: অবৈতনিক শর্তটি আগে বুঝুন',
    headingEn: 'UNFCCC remote internship: understand the unpaid condition first',
    paragraphsBn: [
      'এটি ২০২৭ সালের ফেব্রুয়ারি থেকে ৩–৬ মাসের পূর্ণকালীন রিমোট ইন্টার্নশিপ এবং আসন মাত্র একটি, তাই প্রতিযোগিতা কঠিন ধরে নিন। আবেদনের শেষ তারিখ ১০ জানুয়ারি ২০২৭, তবে বিজ্ঞপ্তিতে শেষ ঘণ্টা উল্লেখ নেই বলে শেষ দিনের অপেক্ষা না করে আগেই জমা দিন। স্নাতকোত্তর শিক্ষার্থী, গত ১২ মাসের মধ্যে ডিগ্রি সম্পন্ন করা প্রার্থী, অথবা প্রথম ডিগ্রির শেষ বর্ষের শিক্ষার্থী আবেদন করতে পারবেন; সংশ্লিষ্ট ক্ষেত্রের পড়াশোনা ও সাবলীল ইংরেজি লাগবে। আবেদনে জলবায়ু-সংক্রান্ত পড়াশোনা বা কাজের নির্দিষ্ট উদাহরণ তুলে ধরুন, সাধারণ আগ্রহের কথা নয়।',
      'সবচেয়ে বড় সিদ্ধান্তটি আর্থিক: ইন্টার্নশিপটি অবৈতনিক এবং নিজের কম্পিউটার ও ইন্টারনেট লাগবে। পূর্ণকালীন কাজের পাশাপাশি এই মাসগুলোতে নিজের খরচ কীভাবে চলবে, তা আগে হিসাব করুন; মাঝপথে ছেড়ে দেওয়া দুই পক্ষের জন্যই ক্ষতিকর। রিমোট কাজে নিয়মিত যোগাযোগ ও সময়মতো ডেলিভারিই আস্থা তৈরি করে, তাই আবেদনেই নিজের উপলব্ধ সময় ও কাজের ধরন স্পষ্ট রাখুন। জমা দেওয়ার পর নিশ্চিতকরণ সংরক্ষণ করুন এবং মূল বিজ্ঞপ্তিতে কোনো বদল আসে কি না খেয়াল রাখুন।',
    ],
    paragraphsEn: [
      'This is a full-time remote internship of 3–6 months from February 2027 with only one opening, so expect strong competition. Applications close on 10 January 2027, but no closing hour is stated in the announcement, so submit early rather than waiting for the last day. Graduate students, candidates who completed a degree within the previous 12 months, or students in the final year of a first degree can apply; a related field of study and fluent English are required. In the application, give concrete examples of climate-related study or work rather than general statements of interest.',
      'The biggest decision is financial: the internship is unpaid and you need your own computer and internet. Work out first how you will cover your costs during these months of full-time work; withdrawing halfway harms both sides. In remote work, regular communication and on-time delivery build trust, so be clear in the application about your availability and how you work. Keep the submission confirmation and watch the original announcement for any change.',
    ],
    bulletsBn: [
      'আসন মাত্র একটি; শেষ তারিখ ১০ জানুয়ারি ২০২৭, শেষ ঘণ্টা উল্লেখ নেই।',
      'অবৈতনিক — নিজের কম্পিউটার, ইন্টারনেট ও খরচের হিসাব আগেই করুন।',
      'জলবায়ু-সংক্রান্ত কাজের নির্দিষ্ট উদাহরণ দিয়ে আবেদন সাজান।',
    ],
    bulletsEn: [
      'Only one opening; deadline 10 January 2027, no closing hour stated.',
      'Unpaid — budget your own computer, internet and living costs first.',
      'Build the application on concrete climate-related examples.',
    ],
  },
  'aspire-leaders-program-2027': {
    headingBn: 'Aspire Leaders: বিনামূল্যে হলেও সময়ের প্রতিশ্রুতি লাগবে',
    headingEn: 'Aspire Leaders: free, but it needs a time commitment',
    paragraphsBn: [
      'এটি সম্পূর্ণ বিনামূল্যে ছয় সপ্তাহের অনলাইন প্রোগ্রাম, সপ্তাহে ৩–৫ ঘণ্টা সময় লাগে। প্রথম কোহর্ট চলবে ২১ জানুয়ারি থেকে ৪ মার্চ ২০২৭ পর্যন্ত এবং শেষে বিনামূল্যে সমাপনী সার্টিফিকেট পাওয়া যাবে। আবেদনের শেষ তারিখ ১০ জানুয়ারি ২০২৭, তবে শেষ সময় বা টাইম জোন অফিসিয়াল পাতায় উল্লেখ নেই, তাই আগেই জমা দিন। বাংলাদেশসহ বিশ্বের যেকোনো দেশের ১৮–২৯ বছর বয়সী বিশ্ববিদ্যালয় শিক্ষার্থী বা স্নাতক, যারা সীমিত আয়ের পরিবার থেকে এসেছেন অথবা পরিবারের প্রথম বিশ্ববিদ্যালয়গামী, আবেদন করতে পারবেন; এটি নিজের ঘোষণার ভিত্তিতে, কাগজপত্র লাগে না।',
      'আসন সীমিত এবং যোগ্য আবেদনকারীদের মধ্যে লটারির মাধ্যমে বণ্টন হয়, তাই আবেদন করলেই জায়গা নিশ্চিত নয় — এই বাস্তবতা মেনে আবেদন করুন। ঐচ্ছিক অর্থপ্রদত্ত ক্রেডেনশিয়াল বান্ডলটি আবশ্যক নয়, তাই কেউ সেটির জন্য চাপ দিলে বা প্রোগ্রামের নামে টাকা চাইলে সতর্ক থাকুন। ছয় সপ্তাহ সপ্তাহে কয়েক ঘণ্টা নিয়মিত সময় দিতে পারবেন কি না, পড়াশোনা বা কাজের সঙ্গে মিলিয়ে আগে ঠিক করুন; শুরু করে মাঝপথে ছাড়লে সার্টিফিকেটও পাওয়া হবে না। আবেদনে নিজের পটভূমি সৎভাবে লিখুন।',
    ],
    paragraphsEn: [
      'This is a fully free six-week online programme taking 3–5 hours a week. Cohort 1 runs from 21 January to 4 March 2027, with a free certificate of completion at the end. Applications close on 10 January 2027, but no closing time or time zone is stated on the official page, so submit early. University students or graduates aged 18–29 anywhere in the world, including Bangladesh, who come from a limited-income background or are the first in their family to attend university can apply; this is self-identified and no documents are required.',
      'Places are limited and allocated by lottery among eligible applicants, so applying does not guarantee a place — apply with that reality in mind. The optional paid credential bundle is not required, so be cautious if anyone pressures you to buy it or asks for money in the programme’s name. Decide first, against your studies or work, whether you can give a few hours every week for six weeks; starting and dropping out midway means no certificate either. Describe your background honestly in the application.',
    ],
    bulletsBn: [
      'শেষ তারিখ ১০ জানুয়ারি ২০২৭; শেষ সময় বা টাইম জোন উল্লেখ নেই।',
      'আসন লটারিতে বণ্টন হয় — জায়গা নিশ্চিত নয়।',
      'ঐচ্ছিক অর্থপ্রদত্ত বান্ডল আবশ্যক নয়; ছয় সপ্তাহের সময় আগে ঠিক করুন।',
    ],
    bulletsEn: [
      'Deadline 10 January 2027; no closing time or time zone stated.',
      'Places are allocated by lottery — a place is not guaranteed.',
      'The optional paid bundle is not required; plan six weeks of time first.',
    ],
  },
  'global-ugrad-2027': {
    headingBn: 'Global UGRAD: ডিগ্রি নয়, এক সেমিস্টারের বিনিময় পড়াশোনা',
    headingEn: 'Global UGRAD: one semester of exchange study, not a degree',
    paragraphsBn: [
      'এটি যুক্তরাষ্ট্রে এক সেমিস্টারের নন-ডিগ্রি বিনিময় পড়াশোনা — Fall 2027 অথবা Spring 2028-এ — অর্থাৎ সেখানে ডিগ্রি সম্পন্ন হবে না, ফিরে এসে নিজের বিশ্ববিদ্যালয়েই পড়া শেষ করতে হবে। আবেদনের শেষ তারিখ ১১ জানুয়ারি ২০২৭। বাংলাদেশি নাগরিক যারা বাংলাদেশে স্নাতক পর্যায়ে পূর্ণকালীন পড়ছেন, যোগ্য ক্ষেত্রে আছেন এবং ২০২৮ সালের মে মাসের পরেও অন্তত এক সেমিস্টার বাকি থাকবে, তাঁরা আবেদন করতে পারবেন। নিজের সেমিস্টার-হিসাব এই শর্তের সঙ্গে মেলে কি না আবেদনের আগেই বিশ্ববিদ্যালয়ের ক্যালেন্ডার ধরে যাচাই করুন।',
      'সুবিধার বিস্তারিত তালিকা অফিসিয়াল প্রোগ্রাম পাতা থেকে মিলিয়ে নিতে এই পাতাতেই বলা আছে, তাই কোন খরচ covered আর কোনটি নয় তা নিশ্চিত না হয়ে ধরে নেবেন না। আবেদনে কেন এই বিনিময় আপনার পড়াশোনা ও ভবিষ্যৎ পরিকল্পনার সঙ্গে মেলে এবং ফিরে এসে কী করবেন, তা নির্দিষ্টভাবে লিখুন। নিজের বিশ্ববিদ্যালয়ের অনুমতি বা ছুটির নিয়ম থাকলে আগেভাগে জেনে রাখুন, যাতে নির্বাচিত হলে শেষ মুহূর্তে জটিলতা না হয়। জমার নিশ্চিতকরণ সংরক্ষণ করুন।',
    ],
    paragraphsEn: [
      'This is one semester of non-degree exchange study in the USA — Fall 2027 or Spring 2028 — so no degree is completed there; you return and finish your studies at your own university. The application deadline is 11 January 2027. Bangladeshi citizens studying full-time at undergraduate level in Bangladesh, in an eligible field, with at least one semester remaining after May 2028, can apply. Check against your university calendar, before applying, whether your semester position meets that condition.',
      'This page itself says to check the itemised benefits on the official programme pages, so do not assume which costs are covered and which are not until you have confirmed them. In the application, explain specifically how this exchange fits your studies and future plans, and what you will do after returning. If your university has permission or leave rules, learn them early so selection does not create last-moment complications. Keep the submission confirmation.',
    ],
    bulletsBn: [
      'এক সেমিস্টারের নন-ডিগ্রি বিনিময়; শেষ তারিখ ১১ জানুয়ারি ২০২৭।',
      '২০২৮ সালের মে-র পর অন্তত এক সেমিস্টার বাকি থাকার শর্তটি যাচাই করুন।',
      'সুবিধার তালিকা অফিসিয়াল পাতা থেকে মিলিয়ে নিন, ধরে নেবেন না।',
    ],
    bulletsEn: [
      'One semester of non-degree exchange; deadline 11 January 2027.',
      'Check the condition of one semester remaining after May 2028.',
      'Confirm the itemised benefits on the official pages; do not assume.',
    ],
  },
  'queen-elizabeth-commonwealth-2027': {
    headingBn: 'Queen Elizabeth Commonwealth: দুটি আবেদনই লাগবে',
    headingEn: 'Queen Elizabeth Commonwealth: both applications are required',
    paragraphsBn: [
      'এই বৃত্তিতে পূর্ণ টিউশন, জীবনযাত্রার ভাতা, ফিরতি বিমান ভাড়া ও পৌঁছানোর ভাতা দেওয়া হয়, তবে শর্ত হলো QECS আবেদন এবং বিশ্ববিদ্যালয়ে ভর্তির আবেদন — দুটোই করতে হবে; একটি বাদ গেলে অন্যটি একা যথেষ্ট নয়। শেষ তারিখ ১৩ জানুয়ারি ২০২৭ বাংলাদেশ সময় রাত ৯টা, তাই দুটি আবেদনের কাজ ভাগ করে আগেই শুরু করুন। কমনওয়েলথ শিক্ষার্থী যাদের স্নাতকে অন্তত 2:1 বা সমমানের ফল আছে এবং যারা তালিকাভুক্ত দুই বছর মেয়াদি মাস্টার্স কোর্সে আবেদন করছেন, তাঁরাই যোগ্য। দেশগুলো হলো Eswatini, Jamaica, Kenya, Lesotho ও Uganda — নিজের বিষয়ের কোর্স কোন দেশে আছে তা তালিকা ধরে দেখুন।',
      'কোর্স বাছাইয়ের সময় শুধু বৃত্তির অঙ্ক নয়, কোর্সটি নিজের আগের পড়াশোনা ও ভবিষ্যৎ কাজের সঙ্গে মেলে কি না দেখুন, কারণ আবেদনে সেই মিলটাই বোঝাতে হবে। দুই জায়গায় দেওয়া তথ্য — নাম, ফলাফল, কোর্সের নাম — হুবহু এক রাখুন, অসঙ্গতি থাকলে দুই আবেদনই দুর্বল হয়। বিশ্ববিদ্যালয়ের নিজস্ব শেষ তারিখ বৃত্তির তারিখের আগে হতে পারে, তাই প্রতিটি কোর্সের তারিখ আলাদাভাবে যাচাই করুন। জমার পর দুটি নিশ্চিতকরণই সংরক্ষণ করুন।',
    ],
    paragraphsEn: [
      'This scholarship covers full tuition, a living allowance, return flights and an arrival allowance, but both the QECS application and a university admission application are required; either one alone is not enough. The deadline is 9:00 pm Bangladesh time on 13 January 2027, so split the work on the two applications and start early. Commonwealth students with at least a 2:1 or equivalent at undergraduate level, applying to listed two-year master’s courses, are eligible. The countries are Eswatini, Jamaica, Kenya, Lesotho and Uganda — check the list for where a course in your subject is offered.',
      'When choosing a course, look beyond the scholarship amount to whether the course fits your previous studies and future work, because the application must explain that fit. Keep the information given in both places — name, results, course title — exactly consistent; inconsistencies weaken both applications. A university’s own deadline may fall before the scholarship deadline, so check each course date separately. Keep both submission confirmations.',
    ],
    bulletsBn: [
      'QECS ও বিশ্ববিদ্যালয় ভর্তি — দুটি আবেদনই আবশ্যক।',
      'শেষ সময় ১৩ জানুয়ারি ২০২৭ বাংলাদেশ সময় রাত ৯টা।',
      'শুধু তালিকাভুক্ত দুই বছর মেয়াদি মাস্টার্স কোর্স; স্নাতকে অন্তত 2:1।',
    ],
    bulletsEn: [
      'Both the QECS and university admission applications are required.',
      'Deadline 9:00 pm Bangladesh time on 13 January 2027.',
      'Listed two-year master’s courses only; at least a 2:1 at undergraduate level.',
    ],
  },
  'stipendium-hungaricum-2027': {
    headingBn: 'Stipendium Hungaricum: মনোনয়ন ছাড়া আবেদন সম্পূর্ণ নয়',
    headingEn: 'Stipendium Hungaricum: without nomination the application is incomplete',
    paragraphsBn: [
      'এই বৃত্তিতে পূর্ণ টিউশন মওকুফ, মাসিক ভাতা, ডরমিটরি আসন বা আবাসন সহায়তা ও চিকিৎসা বীমা দেওয়া হয়, তবে বিমান ভাড়া এর মধ্যে নেই — যাতায়াতের খরচ নিজের হিসাব করুন। অনলাইন আবেদনের শেষ তারিখ ১৫ জানুয়ারি ২০২৭ বাংলাদেশ সময় সন্ধ্যা ৭টা। বাংলাদেশি শিক্ষার্থীরা স্নাতক, মাস্টার্স, ওয়ান-টিয়ার মাস্টার্স ও ডক্টরাল পর্যায়ে আবেদন করতে পারবেন, কিন্তু বাংলাদেশের sending partner-এর মনোনয়ন আবশ্যক; শুধু অনলাইন ফরম পূরণ করলেই আবেদন সম্পূর্ণ হয় না।',
      'অফিসিয়াল সাইটে ১১ ডিসেম্বর ২০২৬-এ আবেদন শিগগিরই খুলবে বলা হয়েছিল এবং sending partner আলাদা তারিখ দিতে পারে বলে এই পাতায় সতর্ক করা আছে — তাই দুটি তারিখই আলাদাভাবে খেয়াল রাখুন, একটির ওপর ভরসা করে অন্যটি মিস করবেন না। মনোনয়নের জন্য যা যা কাগজ লাগতে পারে তা আগেভাগে গুছিয়ে রাখুন এবং পছন্দের প্রোগ্রাম নিজের আগের পড়াশোনার সঙ্গে মিলিয়ে বেছে নিন। জমার নিশ্চিতকরণ সংরক্ষণ করুন এবং মনোনয়ন-সংক্রান্ত বিজ্ঞপ্তির দিকে নজর রাখুন।',
    ],
    paragraphsEn: [
      'This scholarship gives a full tuition waiver, a monthly stipend, a dormitory place or housing contribution and medical insurance, but airfare is not included — budget your travel yourself. The online deadline is 7:00 pm Bangladesh time on 15 January 2027. Bangladeshi students can apply for bachelor’s, master’s, one-tier master’s and doctoral study, but nomination by Bangladesh’s sending partner is required; completing the online form alone does not complete the application.',
      'The official site said on 11 December 2026 that applications will open soon, and this page warns that the sending partner may set a separate date — so track both dates separately and do not miss one by relying on the other. Prepare in advance whatever documents nomination may need, and choose programmes that match your previous studies. Keep the submission confirmation and watch for nomination notices.',
    ],
    bulletsBn: [
      'বিমান ভাড়া নেই; অনলাইন শেষ সময় ১৫ জানুয়ারি ২০২৭ সন্ধ্যা ৭টা।',
      'বাংলাদেশের sending partner-এর মনোনয়ন আবশ্যক।',
      'মনোনয়নের আলাদা তারিখ থাকতে পারে — দুটোই খেয়াল রাখুন।',
    ],
    bulletsEn: [
      'Airfare is not included; online deadline 7:00 pm on 15 January 2027.',
      'Nomination by Bangladesh’s sending partner is required.',
      'Nomination may have a separate date — track both.',
    ],
  },
  'au-emerging-global-leader-2027': {
    headingBn: 'AU Emerging Global Leader: পূর্ণ বৃত্তি মাত্র দুজনের জন্য',
    headingEn: 'AU Emerging Global Leader: the full award is for only two students',
    paragraphsBn: [
      'এই বৃত্তিতে দুজন শিক্ষার্থীর জন্য চার বছর পূর্ণ টিউশন, আবাসন ও খাবার দেওয়া হয়; আংশিক বৃত্তি বছরে সর্বোচ্চ 40,000 ডলার পর্যন্ত হতে পারে। অর্থাৎ পূর্ণ বৃত্তি পাওয়া খুবই প্রতিযোগিতামূলক, আর আংশিক পেলেও বাকি খরচের বড় অংশ নিজেকেই বহন করতে হবে। বছরে প্রায় 4,000 ডলার নিজের পকেট থেকে যাবে বলেও উল্লেখ আছে, তাই সেই অঙ্কসহ পুরো হিসাব আগেই করুন। Common Application ও বৃত্তির আবেদন দুটোই শেষ ১৫ জানুয়ারি ২০২৭ — দুটির কাজ একসঙ্গে এগিয়ে নিন।',
      'যোগ্যতার শর্ত কড়া: আন্তর্জাতিক প্রথম বর্ষের স্নাতক আবেদনকারী হতে হবে, অন্য কোথাও উচ্চশিক্ষা শুরু করা যাবে না এবং ২০২৪ সালের আগে মাধ্যমিক শেষ হলে যোগ্য নয়। নিজের ক্ষেত্রে এই শর্তগুলো মেলে কি না আবেদন শুরুর আগেই নিশ্চিত করুন, নইলে পুরো পরিশ্রম বৃথা যাবে। আবেদনে নিজের নেতৃত্ব বা সমাজের কাজের নির্দিষ্ট উদাহরণ তুলে ধরুন, শুধু ভালো ফলাফলের তালিকা নয়। দুটি আবেদনের তথ্য এক রাখুন এবং জমার নিশ্চিতকরণ সংরক্ষণ করুন।',
    ],
    paragraphsEn: [
      'This scholarship gives two students full tuition, room and board for four years; partial awards can be up to 40,000 dollars a year. The full award is therefore highly competitive, and even with a partial award a large share of the remaining cost falls on you. About 4,000 dollars a year is out of pocket, so work out the full budget including that amount first. Both the Common Application and the scholarship application close on 15 January 2027 — move both forward together.',
      'Eligibility is strict: you must be an international first-year undergraduate applicant, must not have begun post-secondary studies elsewhere, and secondary graduation earlier than 2024 is not eligible. Confirm these conditions fit your case before starting, or the whole effort is wasted. In the application, give concrete examples of leadership or community work, not only a list of good results. Keep the information in both applications consistent and save the submission confirmations.',
    ],
    bulletsBn: [
      'পূর্ণ বৃত্তি মাত্র দুজনের; আংশিক পেলেও বাকি খরচ নিজের।',
      'বছরে প্রায় 4,000 ডলার নিজের পকেট থেকে — হিসাব আগেই করুন।',
      'দুটি আবেদনই শেষ ১৫ জানুয়ারি ২০২৭; যোগ্যতার শর্ত আগে যাচাই করুন।',
    ],
    bulletsEn: [
      'The full award is for only two students; a partial award leaves costs to you.',
      'About 4,000 dollars a year is out of pocket — budget it first.',
      'Both applications close 15 January 2027; check eligibility first.',
    ],
  },
  'kth-scholarship-2027': {
    headingBn: 'KTH বৃত্তি: প্রথম পছন্দ ও ফি — দুটি শর্তই আবশ্যক',
    headingEn: 'KTH scholarship: first priority and the fee are both required',
    paragraphsBn: [
      'এই বৃত্তিতে এক বা দুই বছর মেয়াদি মাস্টার্সের পূর্ণ টিউশন দেওয়া হয়, তবে জীবনযাত্রার খরচ এর মধ্যে নেই — সুইডেনে থাকা-খাওয়ার পুরো খরচ নিজের হিসাব করুন। বৃত্তির ফরম খোলা ১ ডিসেম্বর ২০২৬ থেকে ১৫ জানুয়ারি ২০২৭ পর্যন্ত এবং ফলাফল ১ এপ্রিল ২০২৭। যোগ্য হতে হলে ফি-প্রদানকারী শিক্ষার্থী হিসেবে universityadmissions.se-তে KTH মাস্টার্সকে প্রথম পছন্দ হিসেবে আবেদন করতে হবে এবং আবেদন ফি পরিশোধ করতে হবে; প্রথম পছন্দ অন্য বিশ্ববিদ্যালয় হলে এই বৃত্তির শর্ত পূরণ হবে না।',
      'তাই প্রোগ্রাম বাছাইয়ের সিদ্ধান্তটি আবেদনের আগেই ভেবে নিন: KTH-কে প্রথম পছন্দ রাখা মানে অন্য পছন্দগুলোর ক্রমও সেই অনুযায়ী সাজাতে হবে। বৃত্তির ফরম ও ভর্তির আবেদন আলাদা দুটি কাজ, দুটির শেষ তারিখ আলাদাভাবে খেয়াল রাখুন। জীবনযাত্রার খরচের উৎস নিশ্চিত না হলে বৃত্তি পেয়েও পড়া শুরু করা কঠিন হতে পারে, তাই অর্থের পরিকল্পনা আবেদনের সঙ্গেই করুন। জমার নিশ্চিতকরণ সংরক্ষণ করুন।',
    ],
    paragraphsEn: [
      'This scholarship covers full tuition for a one- or two-year master’s, but living costs are not included — budget the full cost of living in Sweden yourself. The scholarship form is open from 1 December 2026 to 15 January 2027, with results on 1 April 2027. To be eligible you must be a fee-paying student who applied for a KTH master’s as first priority on universityadmissions.se and paid the application fee; if another university is your first priority, this scholarship’s condition is not met.',
      'So think through the programme-choice decision before applying: putting KTH first means ordering your other choices around it. The scholarship form and the admission application are two separate tasks; track both deadlines separately. Without a confirmed source for living costs, even winning the scholarship may not make starting possible, so plan the money alongside the application. Keep the submission confirmation.',
    ],
    bulletsBn: [
      'পূর্ণ টিউশন, জীবনযাত্রার খরচ নেই — নিজের হিসাব করুন।',
      'KTH-কে প্রথম পছন্দ ও আবেদন ফি পরিশোধ দুটোই আবশ্যক।',
      'বৃত্তির ফরম শেষ ১৫ জানুয়ারি ২০২৭; ফলাফল ১ এপ্রিল ২০২৭।',
    ],
    bulletsEn: [
      'Full tuition, no living costs — budget those yourself.',
      'KTH as first priority and the application fee are both required.',
      'Scholarship form closes 15 January 2027; results 1 April 2027.',
    ],
  },
  'ku-leuven-inspiring-outstanding-2027': {
    headingBn: 'KU Leuven বৃত্তি: ভর্তি ও নিবন্ধন দুটোই একই দিনে শেষ',
    headingEn: 'KU Leuven scholarship: admission and registration close the same day',
    paragraphsBn: [
      'এই বৃত্তিতে পূর্ণ টিউশন মওকুফ — বছরে প্রায় 140 ইউরো প্রশাসনিক ফি ছাড়া — এবং সর্বোচ্চ দুই বছর বছরে 13,200 ইউরো দেওয়া হয়। মাস্টার্স ভর্তির আবেদন ও বৃত্তির নিবন্ধন দুটোই শেষ ১৫ জানুয়ারি ২০২৭ রাত ১১টা ৫৯ মিনিট CET, অর্থাৎ বাংলাদেশ সময় ১৬ জানুয়ারি ভোর ৪টা ৫৯ মিনিট; একটি সম্পন্ন করে অন্যটি ভুলে গেলে বৃত্তির সুযোগ হারাবেন। সব জাতীয়তার শিক্ষার্থী আবেদন করতে পারবেন, তবে উচ্চ একাডেমিক ফল লাগবে, আগের ডিগ্রি Flanders-এর বাইরে থেকে হতে হবে এবং মাত্র একটি বৃত্তিই পাওয়া যাবে।',
      'প্রশাসনিক ফি ও প্রথম দিকের খরচের জন্য হাতে কিছু অর্থ রাখুন, কারণ ভাতা পৌঁছানোর আগেই খরচ শুরু হতে পারে। আবেদনে নিজের একাডেমিক ফল ও বিষয়ের সঙ্গে মিল নির্দিষ্টভাবে দেখান। দুটি আবেদনের তথ্য এক রাখুন এবং শেষ মুহূর্তের সার্ভার-চাপ এড়াতে হাতে সময় রেখে দুটোই জমা দিন। জমার নিশ্চিতকরণ দুটোই সংরক্ষণ করুন।',
    ],
    paragraphsEn: [
      'This scholarship gives a full tuition waiver — except an administration fee of about 140 euros a year — plus 13,200 euros a year for up to two years. Both the master’s application and the scholarship registration close at 11:59 pm CET on 15 January 2027, which is 4:59 am Bangladesh time on 16 January; completing one and forgetting the other loses the scholarship chance. All nationalities can apply, but high academic performance is required, previous degrees must have been obtained outside Flanders, and only one scholarship can be held.',
      'Keep some money ready for the administration fee and early costs, because spending may begin before the allowance arrives. In the application, show your academic results and subject fit specifically. Keep the information in both applications consistent, and submit both with time to spare to avoid last-moment server pressure. Save both submission confirmations.',
    ],
    bulletsBn: [
      'ভর্তি ও বৃত্তি নিবন্ধন দুটোই শেষ ১৫ জানুয়ারি ২০২৭ রাত ১১টা ৫৯ CET।',
      'বাংলাদেশ সময় ১৬ জানুয়ারি ভোর ৪টা ৫৯ মিনিট — আগেই জমা দিন।',
      'আগের ডিগ্রি Flanders-এর বাইরে থেকে হতে হবে।',
    ],
    bulletsEn: [
      'Admission and scholarship registration both close 11:59 pm CET, 15 January 2027.',
      'That is 4:59 am Bangladesh time on 16 January — submit early.',
      'Previous degrees must have been obtained outside Flanders.',
    ],
  },
  'itm-antwerp-dgd-scholarship-2027': {
    headingBn: 'ITM Antwerp: কোন বৃত্তিতে কী covered, আগে আলাদা করুন',
    headingEn: 'ITM Antwerp: separate first what each scholarship covers',
    paragraphsBn: [
      'MSc Public Health ও MSc Tropical Medicine-এর আবেদন শেষ ১৫ জানুয়ারি ২০২৭ রাত ১১টা ৫৯ মিনিট CET, অর্থাৎ বাংলাদেশ সময় ১৬ জানুয়ারি ভোর ৪টা ৫৯ মিনিট। Romain De Cock বৃত্তিতে টিউশন, আবাসন, ভ্রমণ ও জীবনযাত্রার ভাতা দেওয়া হয়। তবে DGD বৃত্তিতে কোন খরচ covered তা অফিসিয়াল পাতায় উল্লেখ নেই এবং বাংলাদেশ অগ্রাধিকার-দেশ কি না তাও নিশ্চিত নয় বলে এই পাতায় সতর্ক করা আছে — তাই DGD-র সুবিধা ধরে খরচের পরিকল্পনা করবেন না।',
      'যোগ্যতায় স্বাস্থ্য-সংশ্লিষ্ট ডিগ্রি লাগবে, পূর্ণকালীন ট্র্যাকের জন্য কমপক্ষে দুই বছরের অভিজ্ঞতা এবং ইংরেজিতে IELTS 6.5 বা সমমান। নিজের অভিজ্ঞতা এই শর্তের সঙ্গে মেলে কি না আবেদনের আগে হিসাব করুন এবং অভিজ্ঞতার প্রমাণপত্র গুছিয়ে রাখুন। কোন প্রোগ্রাম ও কোন বৃত্তির জন্য আবেদন করছেন তা ফরমে স্পষ্ট রাখুন, যাতে ভুল বৃত্তির শর্তে আবেদন না যায়। জমার নিশ্চিতকরণ সংরক্ষণ করুন।',
    ],
    paragraphsEn: [
      'Applications for MSc Public Health and MSc Tropical Medicine close at 11:59 pm CET on 15 January 2027, which is 4:59 am Bangladesh time on 16 January. The Romain De Cock scholarship covers tuition, accommodation, travel and a living allowance. But this page warns that covered costs for the DGD scholarship are not stated on the official page and Bangladesh priority-country status is not confirmed — so do not plan your budget around DGD benefits.',
      'Eligibility needs a health-related degree, at least two years of experience for the full-time track, and English at IELTS 6.5 or equivalent. Check before applying whether your experience meets that condition, and prepare proof of experience. Be clear in the form about which programme and which scholarship you are applying for, so the application does not land under the wrong scholarship’s conditions. Keep the submission confirmation.',
    ],
    bulletsBn: [
      'শেষ সময় ১৫ জানুয়ারি ২০২৭ রাত ১১টা ৫৯ CET — আগেই জমা দিন।',
      'DGD-র covered খরচ ও বাংলাদেশের অগ্রাধিকার নিশ্চিত নয়।',
      'স্বাস্থ্য ডিগ্রি, দুই বছরের অভিজ্ঞতা ও IELTS 6.5 লাগবে।',
    ],
    bulletsEn: [
      'Deadline 11:59 pm CET on 15 January 2027 — submit early.',
      'DGD covered costs and Bangladesh priority status are not confirmed.',
      'Health degree, two years of experience and IELTS 6.5 are required.',
    ],
  },
  'paris-cite-smarts-up-2027': {
    headingBn: 'Paris Cité SMARTS-UP: শেষ সময় দুপুর, মধ্যরাত নয়',
    headingEn: 'Paris Cité SMARTS-UP: the deadline is noon, not midnight',
    paragraphsBn: [
      'এই বৃত্তিতে ২০২৭–২৮ শিক্ষাবর্ষে এক বছরের জন্য 10,000 ইউরো দেওয়া হয়, তবে টিউশন ফি বৃত্তিধারীকেই দিতে হবে — তাই ফি বাদ দিয়ে হাতে কত থাকবে তা আগেই হিসাব করুন। সবচেয়ে বড় ফাঁদটি সময়ে: আবেদন শেষ ১৫ জানুয়ারি ২০২৭ দুপুর ১২টা CET, মধ্যরাত নয়; বাংলাদেশ সময় তা বিকেল ৫টা। মধ্যরাত ধরে বসে থাকলে আবেদনই জমা হবে না, তাই আগের দিনই জমা দেওয়ার লক্ষ্য রাখুন। বাংলাদেশসহ আন্তর্জাতিক শিক্ষার্থী যারা অংশগ্রহণকারী Graduate School মাস্টার্স প্রোগ্রামে আছেন, তাঁরা যোগ্য।',
      'নিজের প্রোগ্রামটি অংশগ্রহণকারী Graduate School-এর তালিকায় আছে কি না আবেদনের আগেই যাচাই করুন, কারণ সব মাস্টার্স প্রোগ্রাম এই বৃত্তির আওতায় নয়। টিউশন ফি ও প্যারিসে থাকার খরচ মিলিয়ে বৃত্তির অঙ্কের বাইরে কত লাগবে তার বাস্তব হিসাব করুন; হিসাব না মিললে বৃত্তি পেয়েও পড়া কঠিন হতে পারে। আবেদনের তথ্য ভর্তির তথ্যের সঙ্গে এক রাখুন এবং জমার নিশ্চিতকরণ সংরক্ষণ করুন।',
    ],
    paragraphsEn: [
      'This scholarship gives 10,000 euros for one year in 2027–28, but tuition fees must be paid by the holder — so work out first how much remains after fees. The biggest trap is the time: applications close at 12:00 noon CET on 15 January 2027, not midnight; that is 5:00 pm Bangladesh time. Waiting for midnight means the application never gets submitted, so aim to submit the day before. International students, including from Bangladesh, in a participating Graduate School master’s programme are eligible.',
      'Check before applying whether your programme is on the participating Graduate School list, because not every master’s programme falls under this scholarship. Add tuition fees and living costs in Paris together and work out realistically how much is needed beyond the scholarship amount; if the numbers do not add up, even winning may not make study possible. Keep the application information consistent with your admission information and save the submission confirmation.',
    ],
    bulletsBn: [
      'শেষ সময় ১৫ জানুয়ারি ২০২৭ দুপুর ১২টা CET — মধ্যরাত নয়।',
      'টিউশন ফি নিজেকেই দিতে হবে; বাকি হিসাব আগেই করুন।',
      'প্রোগ্রামটি অংশগ্রহণকারী Graduate School তালিকায় আছে কি না দেখুন।',
    ],
    bulletsEn: [
      'Deadline 12:00 noon CET on 15 January 2027 — not midnight.',
      'Tuition fees are yours to pay; budget the rest first.',
      'Check your programme is on the participating Graduate School list.',
    ],
  },
};

// ---------------------------------------------------------------------------
// Admissions: National University groups, CKRUET signpost, nursing mock
// ---------------------------------------------------------------------------

export const NU_GROUP_GUIDES: Record<string, ThinGuide> = {
  humanities: {
    headingBn: 'মানবিক শাখার প্রস্তুতি কীভাবে সাজাবেন',
    headingEn: 'How to organise Humanities group preparation',
    paragraphsBn: [
      'এই পাতায় দেওয়া মানবণ্টন অনুযায়ী বাংলা, ইংরেজি ও সাধারণ জ্ঞান — এই কমন বিষয়গুলোতে নিয়মিত অনুশীলনই প্রস্তুতির ভিত্তি, আর শাখা-ভিত্তিক অংশের জন্য নিজের এইচএসসি বিষয়গুলোর মূল ধারণা ঝালিয়ে নিন। অধ্যায় ও টপিকের তালিকা এইচএসসি পাঠ্যবই থেকে নেওয়া বলে পাতায় উল্লেখ আছে; এটি জাতীয় বিশ্ববিদ্যালয়ের অফিসিয়াল সিলেবাস নয়, তাই পড়ার পরিকল্পনায় এটিকে দিকনির্দেশনা হিসেবে ব্যবহার করুন। আবেদনের যোগ্যতা ও সময়সূচি প্রতি শিক্ষাবর্ষে অফিসিয়াল বিজ্ঞপ্তিতে প্রকাশিত হয় — আবেদনের আগে নিজের ফলাফলের সঙ্গে শর্তগুলো মিলিয়ে দেখুন এবং বিষয়-যোগ্যতা আলাদাভাবে যাচাই করুন।',
      'মানবিক শাখার শিক্ষার্থীদের জন্য বাংলা সাহিত্য ও ব্যাকরণে ধারাবাহিক পড়া, ইংরেজিতে ব্যাকরণ ও শব্দভান্ডারের নিয়মিত অনুশীলন এবং সাধারণ জ্ঞানে বাংলাদেশ ও আন্তর্জাতিক মৌলিক তথ্যের নোট — এই তিন অভ্যাস সবচেয়ে বেশি কাজে দেয়। সময় ধরে প্রশ্ন অনুশীলন করলে কোন বিষয়ে সময় বেশি যাচ্ছে তা বোঝা যায়। ভুল উত্তরগুলো আলাদা খাতায় লিখে সপ্তাহে একবার ঝালাই করুন। কোন কলেজে কোন বিষয়ে পড়তে চান, সেই পছন্দের তালিকাটাও আগেভাগে ভেবে রাখলে আবেদনের সময় সিদ্ধান্ত নেওয়া সহজ হয়।',
    ],
    paragraphsEn: [
      'Following the marks distribution on this page, regular practice in the common subjects — Bangla, English and general knowledge — is the foundation of preparation, while for the group part you should revise the core ideas of your own HSC subjects. The chapter and topic lists come from the HSC textbooks, as this page notes; they are not the National University’s official syllabus, so use them as direction for your study plan. Eligibility and schedule are published in the official circular each session — compare the conditions with your own results before applying, and check subject eligibility separately.',
      'For Humanities students, steady reading in Bangla literature and grammar, regular practice in English grammar and vocabulary, and notes on basic Bangladesh and international facts for general knowledge help the most. Timed question practice shows which subject eats up your time. Keep a separate notebook of mistakes and revise it weekly. Thinking early about which colleges and subjects you would prefer also makes the application decision easier when the time comes.',
    ],
    bulletsBn: [
      'কমন বিষয়গুলোতে প্রতিদিন অল্প করে হলেও অনুশীলন রাখুন।',
      'টপিক তালিকাকে দিকনির্দেশনা হিসেবে নিন, অফিসিয়াল সিলেবাস হিসেবে নয়।',
      'আবেদনের আগে যোগ্যতা ও বিষয়-যোগ্যতা বিজ্ঞপ্তিতে মিলিয়ে দেখুন।',
    ],
    bulletsEn: [
      'Practise the common subjects a little every day.',
      'Treat the topic list as direction, not as the official syllabus.',
      'Check eligibility and subject eligibility in the circular before applying.',
    ],
  },
  science: {
    headingBn: 'বিজ্ঞান শাখার প্রস্তুতি কীভাবে সাজাবেন',
    headingEn: 'How to organise Science group preparation',
    paragraphsBn: [
      'বিজ্ঞান শাখার প্রস্তুতিতে শাখা-ভিত্তিক অংশের ওজন সবচেয়ে বেশি, তাই নিজের এইচএসসি বিজ্ঞান বিষয়গুলোর মূল ধারণা ও সূত্রের প্রয়োগে জোর দিন; পাশাপাশি বাংলা, ইংরেজি ও সাধারণ জ্ঞানের কমন অংশ অবহেলা করবেন না, কারণ সেখানকার নম্বরই অনেক সময় মেধাক্রমে পার্থক্য গড়ে। অধ্যায় ও টপিকের তালিকা এইচএসসি পাঠ্যবই থেকে নেওয়া এবং এটি জাতীয় বিশ্ববিদ্যালয়ের অফিসিয়াল সিলেবাস নয় বলে পাতায় স্পষ্ট করা আছে, তাই পরিকল্পনায় এটিকে দিকনির্দেশনা হিসেবে ব্যবহার করুন। যোগ্যতার শর্ত ও সময়সূচি অফিসিয়াল বিজ্ঞপ্তিতে চূড়ান্ত হয়; আবেদনের আগে নিজের ফলাফল মিলিয়ে দেখুন।',
      'গণিত ও বিজ্ঞানের বিষয়ে শুধু পড়লে হয় না, হাতে-কলমে সমস্যা সমাধানের অনুশীলন লাগে। প্রতিদিন নির্দিষ্ট সময় ধরে প্রশ্ন সমাধান করুন এবং ভুলের কারণ লিখে রাখুন — সূত্র ভুল, হিসাবের ভুল, নাকি ধারণার ঘাটতি। ইংরেজি ও বাংলায় ব্যাকরণের নিয়ম উদাহরণ বাক্যে প্রয়োগ করে শিখুন। কোন কলেজে কোন বিষয়ে পড়তে চান তা আগেভাগে ভেবে রাখুন, আর বিষয়-যোগ্যতা বিজ্ঞপ্তি থেকে আলাদাভাবে যাচাই করুন, যাতে পছন্দের বিষয়ে আবেদনের সুযোগ হাতছাড়া না হয়।',
    ],
    paragraphsEn: [
      'In Science group preparation the group part carries the most weight, so emphasise the core concepts and formula application of your own HSC science subjects; at the same time, do not neglect the common Bangla, English and general knowledge part, because those marks often make the difference in the merit order. The chapter and topic lists come from the HSC textbooks and, as this page makes clear, are not the National University’s official syllabus, so use them as direction for planning. Eligibility conditions and schedule are final only in the official circular; compare them with your own results before applying.',
      'In mathematics and science subjects, reading alone is not enough — you need hands-on problem-solving practice. Solve questions for a fixed time every day and note why each mistake happened: a wrong formula, a calculation slip, or a gap in understanding. Learn Bangla and English grammar rules by applying them in example sentences. Think early about which colleges and subjects you prefer, and check subject eligibility separately in the circular so you do not miss the chance to apply for your chosen subject.',
    ],
    bulletsBn: [
      'শাখা-ভিত্তিক বিষয়ে হাতে-কলমে সমস্যা সমাধানের অনুশীলন করুন।',
      'কমন অংশের নম্বর অবহেলা করবেন না — মেধাক্রমে পার্থক্য গড়ে।',
      'বিষয়-যোগ্যতা বিজ্ঞপ্তি থেকে আলাদাভাবে যাচাই করুন।',
    ],
    bulletsEn: [
      'Practise hands-on problem solving in the group subjects.',
      'Do not neglect the common part — it separates merit positions.',
      'Check subject eligibility separately in the circular.',
    ],
  },
  business: {
    headingBn: 'ব্যবসায় শিক্ষা শাখার প্রস্তুতি কীভাবে সাজাবেন',
    headingEn: 'How to organise Business Studies group preparation',
    paragraphsBn: [
      'ব্যবসায় শিক্ষা শাখায় শাখা-ভিত্তিক অংশের জন্য হিসাববিজ্ঞান, ব্যবসায় সংগঠন ও ব্যবস্থাপনা, ফিন্যান্সসহ নিজের এইচএসসি বিষয়গুলোর মূল ধারণা পরিষ্কার রাখুন, আর বাংলা, ইংরেজি ও সাধারণ জ্ঞানের কমন অংশে নিয়মিত অনুশীলন চালিয়ে যান। হিসাবের বিষয়ে নিয়ম মুখস্থের পাশাপাশি অঙ্ক করে দেখার অভ্যাস জরুরি, কারণ পরীক্ষায় প্রয়োগভিত্তিক প্রশ্নেই ভুল বেশি হয়। অধ্যায় ও টপিকের তালিকা এইচএসসি পাঠ্যবই থেকে নেওয়া, জাতীয় বিশ্ববিদ্যালয়ের অফিসিয়াল সিলেবাস নয় — পাতার এই সতর্কতা মাথায় রেখে পরিকল্পনা সাজান। যোগ্যতা ও সময়সূচি অফিসিয়াল বিজ্ঞপ্তিতেই চূড়ান্ত।',
      'সাধারণ জ্ঞানে বাংলাদেশের অর্থনীতি, ব্যাংকিং ও বাণিজ্য-সংক্রান্ত মৌলিক তথ্যের নোট রাখলে শাখার পড়ার সঙ্গে মিলিয়ে মনে থাকে। ইংরেজিতে ব্যবসায়িক শব্দভান্ডারের পাশাপাশি ব্যাকরণের ভিত শক্ত করুন। সময় ধরে প্রশ্ন অনুশীলন করে ভুলের তালিকা ধরে ঝালাই করুন। কোন কলেজে কোন বিষয়ে পড়তে চান, তা আগেভাগে ভেবে রাখুন এবং বিষয়-যোগ্যতা বিজ্ঞপ্তি থেকে যাচাই করুন, যাতে আবেদনের সময় তাড়াহুড়ো করে ভুল পছন্দ না হয়।',
    ],
    paragraphsEn: [
      'For the Business Studies group part, keep the core ideas of your own HSC subjects clear — accounting, business organisation and management, finance and the rest — and keep practising the common Bangla, English and general knowledge part regularly. In accounting subjects, working through sums matters alongside memorising rules, because application-based questions are where most mistakes happen. The chapter and topic lists come from the HSC textbooks and are not the National University’s official syllabus, so plan with that caution from this page in mind. Eligibility and schedule are final only in the official circular.',
      'Keeping notes on basic facts about Bangladesh’s economy, banking and trade helps general knowledge stick alongside your group study. In English, strengthen grammar alongside business vocabulary. Practise questions against the clock and revise from a mistake list. Think early about which colleges and subjects you prefer, and check subject eligibility in the circular so you do not make a rushed, wrong choice at application time.',
    ],
    bulletsBn: [
      'হিসাবের বিষয়ে নিয়মের পাশাপাশি অঙ্ক করে অনুশীলন করুন।',
      'কমন অংশে নিয়মিত অনুশীলন ধরে রাখুন।',
      'কলেজ ও বিষয় পছন্দ আগেভাগে ভেবে বিজ্ঞপ্তিতে যাচাই করুন।',
    ],
    bulletsEn: [
      'In accounting, practise working sums alongside the rules.',
      'Keep up regular practice in the common part.',
      'Decide college and subject preferences early and check them in the circular.',
    ],
  },
};

export const CKRUET_EXTRA_GUIDE: ThinGuide = {
  headingBn: 'আলাদা আলাদা আবেদনের হিসাব কীভাবে রাখবেন',
  headingEn: 'Keeping track of separate applications',
  paragraphsBn: [
    'সম্মিলিত পরীক্ষা না থাকায় এখন প্রতিটি বিশ্ববিদ্যালয়ের আবেদন, ফি ও পরীক্ষার তারিখ আলাদা করে মনে রাখতে হয়। একটি খাতা বা নোটে প্রতিটি বিশ্ববিদ্যালয়ের জন্য আলাদা অংশ রাখুন: আবেদন শুরু ও শেষের তারিখ, ফি জমার প্রমাণ, লগইন তথ্য এবং প্রবেশপত্র পাওয়ার নির্দেশনা। এক বিশ্ববিদ্যালয়ের শর্ত অন্য বিশ্ববিদ্যালয়ের সঙ্গে হুবহু মিলবে এমন ধরে নেবেন না; যোগ্যতা, বিষয়ভিত্তিক নম্বরের শর্ত ও পরীক্ষার কাঠামো প্রতিটির অফিসিয়াল বিজ্ঞপ্তিতে আলাদাভাবে মিলিয়ে দেখুন। উপরের লিংক থেকে প্রতিটি বিশ্ববিদ্যালয়ের পাতায় গিয়ে কাঠামো দেখে নিন, তারপর সিদ্ধান্ত নিন কোথায় কোথায় আবেদন করবেন।',
    'প্রস্তুতির ভিত্তি সব পরীক্ষাতেই কাছাকাছি — গণিত, পদার্থবিজ্ঞান ও রসায়নে সমস্যা সমাধানের দক্ষতা, সঙ্গে ইংরেজি। তবে নম্বরবণ্টন ও প্রশ্নের ধরনে পার্থক্য থাকতে পারে, তাই প্রতিটি পরীক্ষার আগে সেই বিশ্ববিদ্যালয়ের কাঠামো অনুযায়ী সময় ধরে মডেল টেস্ট দিন। স্থাপত্যের জন্য অতিরিক্ত অঙ্কন পরীক্ষা থাকলে তার অনুশীলন আলাদাভাবে রাখুন। পরীক্ষার কেন্দ্র ও যাতায়াতের পরিকল্পনা আগেভাগে করুন, বিশেষ করে অন্য শহরে পরীক্ষা হলে। কোনো তারিখ বা শর্ত নিয়ে সন্দেহ থাকলে তৃতীয় পক্ষের তথ্যের ওপর নির্ভর না করে সংশ্লিষ্ট বিশ্ববিদ্যালয়ের অফিসিয়াল পাতা থেকে নিশ্চিত হয়ে নিন।',
  ],
  paragraphsEn: [
    'With no combined test, you now track each university’s application, fee and test date separately. Keep a notebook or note with a section for each university: application opening and closing dates, fee payment proof, login details and admit-card instructions. Do not assume one university’s conditions match another’s exactly; check eligibility, subject-wise mark conditions and test structure separately in each official circular. Open each university’s page from the links above, look at its structure, and then decide where you will apply.',
    'The foundation of preparation is similar for every test — problem-solving skill in mathematics, physics and chemistry, plus English. But marks distribution and question style can differ, so before each test take timed model tests shaped to that university’s structure. If there is an extra drawing test for architecture, practise it separately. Plan the centre and travel early, especially if a test is in another city. If you are unsure about any date or condition, confirm it on the university’s official page rather than relying on third-party information.',
  ],
  bulletsBn: [
    'প্রতিটি বিশ্ববিদ্যালয়ের আবেদন ও ফির হিসাব আলাদা করে লিখে রাখুন।',
    'শর্ত ও কাঠামো প্রতিটির অফিসিয়াল বিজ্ঞপ্তিতে আলাদাভাবে মিলিয়ে দেখুন।',
    'কেন্দ্র ও যাতায়াতের পরিকল্পনা আগেভাগে করুন।',
  ],
  bulletsEn: [
    'Keep each university’s application and fee record separately.',
    'Check conditions and structure separately in each official circular.',
    'Plan the centre and travel well in advance.',
  ],
};

export const NURSING_MOCK_EXTRA_GUIDE: ThinGuide = {
  headingBn: 'মকের আগে ও পরে যা করবেন',
  headingEn: 'What to do before and after the mock',
  paragraphsBn: [
    'মক শুরু করার আগে নিজের কোর্সটি ঠিকমতো বেছে নিন, কারণ কোর্স অনুযায়ী বিষয়ের ভাগ ও প্রস্তুতির জোর আলাদা হতে পারে। নিরিবিলি জায়গায় বসে একটানা মকটি শেষ করুন; মাঝপথে থামলে সময়ের হিসাব বাস্তব পরীক্ষার মতো থাকে না। উত্তর না জানলেও খালি রাখবেন না — এই পাতায় উল্লেখ আছে ভুল উত্তরে নম্বর কাটা যায় না, তাই সবচেয়ে যুক্তিযুক্ত বিকল্পটি বেছে নেওয়াই লাভজনক। শেষের দিকে সময় বাঁচলে চিহ্নিত করে রাখা সন্দেহের প্রশ্নগুলোতে ফিরে যান।',
    'মক শেষে শুধু মোট নম্বর দেখে থামবেন না; বিষয়ভিত্তিক ফল দেখে বুঝুন কোন বিষয়ে পিছিয়ে আছেন, তারপর সেই বিষয়ের মূল অধ্যায় পাঠ্যবই থেকে আবার পড়ে আবার মক দিন। ভুল প্রশ্নের ব্যাখ্যা পড়ার সময় নিজের ভাষায় কারণটি লিখে রাখলে একই ভুল কমে। আসল পরীক্ষার আবেদন, ফি ও প্রবেশপত্রের তারিখ অফিসিয়াল বিজ্ঞপ্তি অনুযায়ী হয়, তাই প্রস্তুতির পাশাপাশি সেই বিজ্ঞপ্তির নির্দেশনা মেনে প্রতিটি ধাপের প্রমাণ সংরক্ষণ করুন।',
  ],
  paragraphsEn: [
    'Before starting the mock, choose your course carefully, because the subject split and preparation emphasis can differ by course. Sit somewhere quiet and finish the mock in one sitting; stopping midway means the timing no longer resembles the real test. Even when you do not know an answer, do not leave it blank — as this page notes, wrong answers lose no marks, so choosing the most reasonable option is worthwhile. If time remains at the end, return to the doubtful questions you marked.',
    'After the mock, do not stop at the total score; use the subject-wise result to see where you are behind, then re-read that subject’s main chapters in the textbook and take the mock again. Writing the reason for each mistake in your own words while reading the explanations reduces repeats. Application, fee and admit-card dates for the real test follow the official circular, so alongside preparation, follow that circular and keep proof of every step.',
  ],
  bulletsBn: [
    'নিজের কোর্স বেছে নিয়ে একটানা, নিরিবিলিতে মক শেষ করুন।',
    'কোনো প্রশ্ন খালি রাখবেন না; যুক্তিযুক্ত বিকল্প বেছে নিন।',
    'বিষয়ভিত্তিক ফল দেখে দুর্বল বিষয় আবার পড়ে মক দিন।',
  ],
  bulletsEn: [
    'Choose your course and finish the mock in one quiet sitting.',
    'Leave nothing blank; pick the most reasonable option.',
    'Use the subject-wise result to re-read weak subjects, then retake.',
  ],
};

// ---------------------------------------------------------------------------
// Jobs: BCS English subject page + job subject lists
// ---------------------------------------------------------------------------

export const BCS_ENGLISH_EXTRA_GUIDE: ThinGuide = {
  headingBn: 'অনুশীলনকে নম্বরে রূপ দেওয়ার উপায়',
  headingEn: 'Turning practice into marks',
  paragraphsBn: [
    'এই পাতা থেকে ব্যাকরণ, শব্দভান্ডার ও রিডিং — তিন অংশের অনুশীলনেই যাওয়া যায়। অনুশীলনের সময় শুধু সঠিক উত্তর মিলিয়ে থামবেন না; ভুল হলে নিয়মটি নিজের ভাষায় লিখে রাখুন, যাতে একই ধরনের প্রশ্নে আবার ভুল না হয়। শব্দভান্ডারে নতুন শব্দ শিখলে তা দিয়ে নিজে একটি বাক্য বানান, কারণ বাক্যে ব্যবহার না করলে শব্দ মনে থাকে না। রিডিংয়ে অনুচ্ছেদ পড়ার আগে প্রশ্ন দেখে নিলে কোন তথ্য খুঁজতে হবে তা পরিষ্কার থাকে এবং সময় বাঁচে। প্রতিদিন অল্প করে তিন অংশই ছুঁয়ে যান; এক অংশে টানা অনেক দিন কাটালে বাকি অংশ পিছিয়ে যায়।',
    'পরীক্ষার হলে ইংরেজি অংশে সময় ব্যবস্থাপনাই বড় বিষয়: সহজ প্রশ্ন আগে শেষ করুন, কঠিন ব্যাকরণের প্রশ্নে আটকে থাকবেন না। ভুল উত্তরে নম্বর কাটার নিয়ম থাকায় সম্পূর্ণ আন্দাজে উত্তর দেওয়া ঝুঁকিপূর্ণ; বিকল্প কমিয়ে আনতে পারলে তখন সিদ্ধান্ত নিন। সপ্তাহে একবার সময় ধরে পূর্ণ অনুশীলন করে দেখুন কোন অংশে ভুল বেশি হচ্ছে, পরের সপ্তাহের পড়া সেভাবেই সাজান। আগের বছরের প্রশ্নের ধরন বুঝলে নতুন প্রশ্নেও একই যুক্তি কাজে লাগে, তবে উত্তর মুখস্থের বদলে নিয়ম বোঝায় জোর দিন।',
  ],
  paragraphsEn: [
    'From this page you can reach practice in all three parts — grammar, vocabulary and reading. While practising, do not stop at matching the correct answer; when you are wrong, write the rule in your own words so the same kind of question does not catch you again. When you learn a new word, make your own sentence with it, because a word unused in a sentence is soon forgotten. In reading, looking at the questions before the passage makes clear what information to search for and saves time. Touch all three parts a little every day; spending many days on one part leaves the others behind.',
    'In the exam hall, time management is the big issue in the English part: finish the easy questions first and do not get stuck on a hard grammar question. Because wrong answers can lose marks, answering on a pure guess is risky; decide only when you can narrow the options down. Once a week, do a full timed practice and see which part produces the most mistakes, then shape the next week’s study accordingly. Understanding the pattern of previous years’ questions helps the same reasoning work on new ones, but emphasise understanding rules over memorising answers.',
  ],
  bulletsBn: [
    'ভুল হলে নিয়মটি নিজের ভাষায় লিখে রাখুন।',
    'নতুন শব্দ দিয়ে নিজে বাক্য বানিয়ে মনে রাখুন।',
    'সপ্তাহে একবার সময় ধরে পূর্ণ অনুশীলন করুন।',
  ],
  bulletsEn: [
    'When wrong, write the rule in your own words.',
    'Remember new words by making your own sentences with them.',
    'Do one full timed practice every week.',
  ],
};

export const JOB_SUBJECT_EXTRA_GUIDES: Record<string, ThinGuide> = {
  bcs: {
    headingBn: 'বিষয় তালিকা থেকে পড়ার পরিকল্পনা',
    headingEn: 'Turning the subject list into a study plan',
    paragraphsBn: [
      'উপরের বিষয় তালিকা ও নম্বর দেখে সপ্তাহের পড়া ভাগ করুন: বেশি নম্বরের বিষয়ে বেশি বসা, কম নম্বরের বিষয়ে ছোট নোটে ঝালাই। প্রতিটি বিষয়ের জন্য আলাদা ভুলের খাতা রাখুন এবং মাসে একবার শুধু ভুলগুলো আবার দেখুন। বিজ্ঞপ্তি ও সিলেবাসের চূড়ান্ত তথ্য অফিসিয়াল সূত্র থেকেই নিন; এই পাতার কাঠামো প্রস্তুতির দিকনির্দেশনা মাত্র।',
    ],
    paragraphsEn: [
      'Use the subject list and marks above to divide the week’s study: more sittings for high-mark subjects, short-note revision for low-mark ones. Keep a separate mistake notebook for each subject and revisit only the mistakes once a month. Take the final circular and syllabus information from the official source; the structure on this page is preparation guidance only.',
    ],
    bulletsBn: [
      'নম্বর অনুযায়ী সপ্তাহের বসা ভাগ করুন।',
      'বিষয়ভিত্তিক ভুলের খাতা মাসে একবার ঝালাই করুন।',
    ],
    bulletsEn: [
      'Divide weekly sittings according to the marks.',
      'Revise each subject’s mistake notebook once a month.',
    ],
  },
  bank: {
    headingBn: 'বিষয় তালিকা থেকে পড়ার পরিকল্পনা',
    headingEn: 'Turning the subject list into a study plan',
    paragraphsBn: [
      'উপরের বিষয় ও নম্বর দেখে প্রতিদিনের পড়ায় ভাষা ও গণিত দুটোই রাখুন, কারণ এই পরীক্ষায় গতি ও নির্ভুলতা একসঙ্গে লাগে। সাধারণ জ্ঞান ও কম্পিউটারের জন্য ছোট নোট বানিয়ে সপ্তাহে একবার ঝালাই করুন। কোন ব্যাংকের কোন পদের বিজ্ঞপ্তি চলছে, তার যোগ্যতা ও শেষ তারিখ সংশ্লিষ্ট অফিসিয়াল বিজ্ঞপ্তি থেকেই যাচাই করুন; এই পাতা প্রস্তুতির কাঠামো মাত্র। আবেদনের পর প্রবেশপত্রের খবরের জন্য অফিসিয়াল পাতা নিয়মিত দেখুন।',
    ],
    paragraphsEn: [
      'Looking at the subjects and marks above, keep both language and maths in every day’s study, because this exam needs speed and accuracy together. Make short notes for general knowledge and computer knowledge and revise them once a week. Check which bank circular is open, its eligibility and its deadline from the relevant official circular itself; this page is only the preparation structure. After applying, check the official page regularly for admit-card news.',
    ],
    bulletsBn: [
      'প্রতিদিন ভাষা ও গণিত দুটোই অনুশীলন করুন।',
      'বিজ্ঞপ্তির শর্ত ও শেষ তারিখ অফিসিয়াল সূত্রে যাচাই করুন।',
    ],
    bulletsEn: [
      'Practise both language and maths every day.',
      'Verify circular conditions and deadlines at the official source.',
    ],
  },
  'primary-teacher': {
    headingBn: 'বিষয় তালিকা থেকে পড়ার পরিকল্পনা',
    headingEn: 'Turning the subject list into a study plan',
    paragraphsBn: [
      'উপরের বিষয় ও নম্বর অনুযায়ী সপ্তাহের পড়া সাজান: বাংলা ও ইংরেজিতে নিয়মিত বসা, গণিত ও দৈনন্দিন বিজ্ঞানে অনুশীলন, সাধারণ জ্ঞানে ছোট নোট। প্রাথমিক স্তরের পাঠ্যবইয়ের ধারণা পরিষ্কার থাকলে অনেক প্রশ্ন সরাসরি ধরা যায়। নিয়োগ বিজ্ঞপ্তির যোগ্যতা, বয়সসীমা ও শেষ তারিখ অফিসিয়াল বিজ্ঞপ্তি থেকেই যাচাই করুন; এই পাতা প্রস্তুতির কাঠামো মাত্র। আবেদনের তথ্য সনদ ও পরিচয়পত্রের সঙ্গে মিলিয়ে লিখুন।',
    ],
    paragraphsEn: [
      'Arrange the week’s study by the subjects and marks above: regular sittings for Bangla and English, practice for math and everyday science, short notes for general knowledge. Clear ideas from primary-level textbooks catch many questions directly. Verify the recruitment circular’s eligibility, age limit and deadline from the official circular itself; this page is only the preparation structure. Write application details exactly as they appear on your certificates and ID.',
    ],
    bulletsBn: [
      'নম্বর অনুযায়ী সপ্তাহের পড়া ভাগ করুন।',
      'বিজ্ঞপ্তির শর্ত অফিসিয়াল সূত্রে যাচাই করে আবেদন করুন।',
    ],
    bulletsEn: [
      'Divide the week’s study according to the marks.',
      'Check the circular’s conditions at the official source before applying.',
    ],
  },
  ntrca: {
    headingBn: 'বিষয় তালিকা থেকে পড়ার পরিকল্পনা',
    headingEn: 'Turning the subject list into a study plan',
    paragraphsBn: [
      'চার বিষয়ে সমান নম্বর বলে সপ্তাহের পড়া চার ভাগে ভাগ করুন এবং দুর্বল বিষয়ে বাড়তি একটি বসা রাখুন। প্রতিটি বিষয়ের ভুল আলাদা করে লিখে রাখলে পরের সপ্তাহে কোথায় জোর দিতে হবে তা পরিষ্কার হয়। নিবন্ধন বিজ্ঞপ্তির যোগ্যতা ও শেষ তারিখ অফিসিয়াল বিজ্ঞপ্তি থেকেই যাচাই করুন; এই পাতা প্রস্তুতির কাঠামো মাত্র। আবেদনের পর প্রবেশপত্র ও পরীক্ষার কেন্দ্রের নির্দেশনা অফিসিয়াল পাতায় নিয়মিত দেখুন।',
    ],
    paragraphsEn: [
      'Because the four subjects carry equal marks, split the week’s study four ways and keep one extra sitting for your weak subject. Writing each subject’s mistakes separately makes clear where next week’s effort should go. Verify the registration circular’s eligibility and deadline from the official circular itself; this page is only the preparation structure. After applying, check the official page regularly for admit-card and centre instructions.',
    ],
    bulletsBn: [
      'সপ্তাহের পড়া চার বিষয়ে সমানভাবে ভাগ করুন।',
      'নিবন্ধনের শর্ত অফিসিয়াল বিজ্ঞপ্তিতে মিলিয়ে আবেদন করুন।',
    ],
    bulletsEn: [
      'Split the week’s study evenly across the four subjects.',
      'Match the registration conditions in the official circular before applying.',
    ],
  },
};

export const ALL_LANE3_REMAINING_GUIDES: Array<[string, ThinGuide]> = [
  ...Object.entries(OPPORTUNITY_GUIDES).map(
    ([slug, guide]) => [`opportunities/${slug}`, guide] as [string, ThinGuide],
  ),
  ...Object.entries(NU_GROUP_GUIDES).map(
    ([slug, guide]) => [`admissions/national-university/${slug}`, guide] as [string, ThinGuide],
  ),
  ['admissions/engineering/ckruet', CKRUET_EXTRA_GUIDE],
  ['admissions/nursing/mock', NURSING_MOCK_EXTRA_GUIDE],
  ['jobs/bcs/subjects/english', BCS_ENGLISH_EXTRA_GUIDE],
  ...Object.entries(JOB_SUBJECT_EXTRA_GUIDES).map(
    ([slug, guide]) => [`jobs/${slug}/subjects`, guide] as [string, ThinGuide],
  ),
];

export function lane3GuideWords(guide: ThinGuide, lang: 'bn' | 'en'): number {
  const parts =
    lang === 'bn'
      ? [guide.headingBn, ...guide.paragraphsBn, ...guide.bulletsBn]
      : [guide.headingEn, ...guide.paragraphsEn, ...guide.bulletsEn];
  return parts.join(' ').trim().split(/\s+/).filter(Boolean).length;
}
