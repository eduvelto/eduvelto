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
// Opportunity details (the seven listings still under 300 main words)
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
