// Eduvelto — reader-guide enrichment for thin News + Admissions
// pages (22 Dec 2026 thin-content lane 2, isolated patch).
//
// These paragraphs add NO new facts, dates, seats, fees or counts.
// They are original, category-level guidance on how to act on the
// information already on the page: what to check in the official
// circular/notice named as the page's own source, which documents
// to keep ready, and which mistakes to avoid. The only item-level
// values interpolated are fields the page already publishes (the
// news item's source name and verification date; the admission
// unit's own name). Nothing here promises admission, a job, a
// scholarship or a result.

import type { NewsItem } from './news';

export interface GuideText {
  headingBn: string;
  headingEn: string;
  paragraphsBn: string[];
  paragraphsEn: string[];
}

const NEWS_HEADING = {
  headingBn: 'পাঠকের করণীয়: এই খবর থেকে কীভাবে এগোবেন',
  headingEn: 'What readers should do next',
};

type CategoryGuide = { bn: string[]; en: string[] };

const NEWS_CATEGORY_GUIDES: Record<string, CategoryGuide> = {
  Admissions: {
    bn: [
      'ভর্তির খবর পড়ে প্রথম কাজ হলো সংশ্লিষ্ট প্রতিষ্ঠানের অফিসিয়াল বিজ্ঞপ্তিতে নিজের যোগ্যতা মিলিয়ে দেখা — কোন বিভাগের শিক্ষার্থী আবেদন করতে পারবে, ন্যূনতম ফলাফল কত লাগবে এবং কোন বিষয়ে কত নম্বর থাকতে হবে, এগুলো বিজ্ঞপ্তিতেই চূড়ান্তভাবে লেখা থাকে। খবরের সারসংক্ষেপ দিয়ে সিদ্ধান্ত না নিয়ে বিজ্ঞপ্তির শর্তগুলো একে একে টিক দিয়ে যাচাই করুন, কারণ একটি শর্ত পূরণ না হলেও আবেদন বাতিল হতে পারে। আবেদনের সময় ছবি, স্বাক্ষর ও শিক্ষাগত সনদের তথ্য হাতের কাছে রাখলে ভুল কম হয়।',
      'আবেদন জমা দেওয়ার পর ফি পরিশোধের রসিদ, আবেদনের কপি ও লগইন তথ্য নিরাপদ জায়গায় সংরক্ষণ করুন — প্রবেশপত্র ডাউনলোড ও ফল দেখার সময় এগুলোই লাগবে। পরীক্ষার কেন্দ্র, আসনবিন্যাস বা সময়সূচিতে পরিবর্তন এলে প্রতিষ্ঠান সাধারণত নিজের ওয়েবসাইটেই সংশোধনী বিজ্ঞপ্তি দেয়, তাই পরীক্ষার আগের দিনগুলোতে অফিসিয়াল পাতাটি আবার দেখে নিন। প্রস্তুতির জন্য এই পাতার তথ্যকে দিকনির্দেশনা হিসেবে ব্যবহার করুন, আর পড়াশোনা সাজান বিজ্ঞপ্তিতে দেওয়া বিষয় ও নম্বরবণ্টন অনুযায়ী।',
    ],
    en: [
      'After reading an admission story, the first step is to check your own eligibility against the institution’s official circular — which HSC group may apply, what minimum results are required, and whether any subject carries its own minimum. Those conditions are final only in the circular itself, so work through them one by one instead of deciding from a news summary; missing a single condition can still get an application rejected. Keeping your photo, signature and academic certificate details ready while you apply reduces mistakes.',
      'Once you have applied, store the fee receipt, a copy of the application and your login details somewhere safe — you will need them again to download the admit card and to check the result. If the centre, seating plan or schedule changes, the institution normally publishes a correction notice on its own website, so re-check the official page in the days before the test. Use this story as direction, and organise your preparation around the subjects and marks distribution stated in the circular.',
    ],
  },
  Jobs: {
    bn: [
      'চাকরির বিজ্ঞপ্তি দেখে আবেদনের আগে পদের নাম অনুযায়ী আলাদাভাবে যোগ্যতা মিলিয়ে নিন — একই বিজ্ঞপ্তিতে একাধিক পদ থাকলে প্রতিটি পদের শিক্ষাগত যোগ্যতা, বয়সসীমা ও অভিজ্ঞতার শর্ত আলাদা হতে পারে। নিজের জন্মতারিখ, সনদের ফলাফল ও জাতীয় পরিচয়পত্রের তথ্য বিজ্ঞপ্তির শর্তের সঙ্গে মিলিয়ে দেখুন, কারণ আবেদনপত্রে ভুল তথ্য দিলে পরবর্তী ধাপে তা সংশোধনের সুযোগ নাও থাকতে পারে। কোন পদের জন্য আবেদন করছেন, সেটি আবেদনের আগেই ঠিক করে নেওয়া ভালো।',
      'আবেদন ও ফি জমা শেষ হলে ইউজার আইডি, পাসওয়ার্ড ও পেমেন্টের প্রমাণ সংরক্ষণ করুন; প্রবেশপত্র প্রকাশের খবর সাধারণত প্রতিষ্ঠানের ওয়েবসাইট ও এসএমএসের মাধ্যমে জানানো হয়, তাই মোবাইল নম্বরটি সচল রাখুন। লিখিত পরীক্ষা, ব্যবহারিক পরীক্ষা ও মৌখিক পরীক্ষার ধাপগুলো বিজ্ঞপ্তিতে যেভাবে বলা আছে, প্রস্তুতির পরিকল্পনা সেভাবেই সাজান। কোনো ব্যক্তি বা প্রতিষ্ঠান চাকরি পাইয়ে দেওয়ার নামে টাকা চাইলে সতর্ক থাকুন — নিয়োগের সিদ্ধান্ত হয় অফিসিয়াল প্রক্রিয়াতেই।',
    ],
    en: [
      'Before applying to a job circular, check eligibility post by post — when one circular covers several posts, the education, age limit and experience conditions can differ for each. Compare your date of birth, certificate results and national ID details with the stated conditions, because wrong information in the application may not be correctable later. Decide which post you are applying for before you start filling the form.',
      'After applying and paying the fee, keep your user ID, password and payment proof safe; admit-card notices are usually announced on the institution’s website and by SMS, so keep the mobile number active. Plan your preparation around the stages named in the circular — written test, practical test and viva where they apply. Be careful if anyone asks for money in exchange for arranging the job: recruitment decisions are made only through the official process.',
    ],
  },
  Scholarships: {
    bn: [
      'বৃত্তির খবর পড়ে প্রথমে দেখুন আপনি আবেদনের যোগ্য কি না — শিক্ষাগত যোগ্যতা, ভাষাদক্ষতার প্রমাণ, বয়স বা নাগরিকত্বের শর্ত এবং কোন স্তরের পড়াশোনার জন্য বৃত্তিটি দেওয়া হচ্ছে, এগুলো অফিসিয়াল পাতাতেই বিস্তারিত থাকে। বৃত্তিতে ঠিক কী কী খরচ অন্তর্ভুক্ত — টিউশন ফি, থাকা-খাওয়া, বিমানভাড়া নাকি শুধু একটি অংশ — তা আবেদনের আগেই পরিষ্কারভাবে বুঝে নিন, যাতে পরে অপ্রত্যাশিত খরচের মুখে পড়তে না হয়। প্রয়োজনীয় কাগজপত্রের তালিকা আগেভাগে তৈরি রাখলে শেষ মুহূর্তের তাড়াহুড়া এড়ানো যায়।',
      'আবেদনের শেষ সময় কোন দেশের সময় অনুযায়ী ধরা হবে, সেটিও অফিসিয়াল পাতা থেকে নিশ্চিত হয়ে নিন এবং হাতে সময় রেখে আবেদন জমা দিন। সুপারিশপত্র, উদ্দেশ্যপত্র বা গবেষণা-প্রস্তাব লাগলে সেগুলো নিজের ভাষায়, নিজের অভিজ্ঞতার ভিত্তিতে লিখুন — অন্যের লেখা হুবহু ব্যবহার করলে আবেদন বাতিল হতে পারে। আবেদন জমা দেওয়ার পর নিশ্চিতকরণ বার্তা ও আবেদনের কপি সংরক্ষণ করুন, এবং ফলাফলের খবরের জন্য অফিসিয়াল পাতাটি নিয়মিত দেখুন।',
    ],
    en: [
      'After reading a scholarship story, first check whether you are eligible at all — the required qualifications, language evidence, any age or citizenship conditions, and the level of study covered are spelled out on the official page. Understand exactly what the scholarship pays for — tuition, living costs, airfare, or only part of them — before you apply, so you are not caught by unexpected expenses later. Preparing the list of required documents early avoids a last-minute rush.',
      'Confirm from the official page which country’s time zone the deadline follows, and submit with time to spare. If recommendation letters, a statement of purpose or a research proposal are required, write them in your own words from your own experience — copying someone else’s text can get an application rejected. After submitting, save the confirmation message and a copy of the application, and check the official page regularly for the result.',
    ],
  },
  'World Universities': {
    bn: [
      'বিদেশি বিশ্ববিদ্যালয়ের খবর পড়ে আবেদনের সিদ্ধান্ত নেওয়ার আগে বিশ্ববিদ্যালয়ের অফিসিয়াল পাতায় গিয়ে কোর্সের বিষয়বস্তু, ভর্তির যোগ্যতা, ভাষার শর্ত ও মোট খরচ নিজে যাচাই করুন। একই নামের কোর্স একেক বিশ্ববিদ্যালয়ে একেকভাবে সাজানো থাকে, তাই শুধু বিশ্ববিদ্যালয়ের নাম নয়, কোর্সের পাঠ্যক্রম ও আপনার আগের পড়াশোনার সঙ্গে তার মিলটাও দেখুন। আবেদনের সময়সীমা, প্রয়োজনীয় কাগজপত্র ও ফি-সংক্রান্ত তথ্য অফিসিয়াল পাতা থেকেই নিন, তৃতীয় পক্ষের সারসংক্ষেপের ওপর পুরোপুরি নির্ভর করবেন না।',
      'আবেদনের আগে বাজেটের হিসাব পরিষ্কার করে নিন — টিউশন ফির পাশাপাশি থাকা, খাওয়া, যাতায়াত ও স্বাস্থ্যবিমার খরচও ধরতে হয়। ভিসার শর্ত ও আর্থিক সামর্থ্যের প্রমাণ সংক্রান্ত নিয়ম দেশভেদে আলাদা, তাই সংশ্লিষ্ট দেশের অফিসিয়াল নির্দেশনা পড়ে এগোন। কোনো এজেন্টের মাধ্যমে আবেদন করলে বিশ্ববিদ্যালয়ের সঙ্গে সরাসরি যোগাযোগের তথ্য নিজের কাছেও রাখুন, যাতে অফার লেটার বা গুরুত্বপূর্ণ বার্তা আপনার কাছে পৌঁছায় কি না তা নিজে নিশ্চিত হতে পারেন।',
    ],
    en: [
      'Before deciding to apply after reading about a foreign university, verify the course content, entry requirements, language conditions and total cost yourself on the university’s official page. Courses with the same name are structured differently at different universities, so look beyond the institution’s name to the curriculum and how it fits your previous study. Take deadlines, required documents and fee information from the official page rather than relying entirely on third-party summaries.',
      'Work out your budget clearly before applying — beyond tuition, you also need to cover housing, food, transport and health insurance. Visa conditions and proof-of-funds rules differ by country, so read the destination country’s official guidance before you proceed. If you apply through an agent, also keep direct contact details with the university yourself, so you can confirm that an offer letter or other important message has actually reached you.',
    ],
  },
  'Exam Results': {
    bn: [
      'ফলাফলের খবর পড়ার পর নিজের ফল দেখতে অফিসিয়াল ওয়েবসাইট বা বোর্ডের নির্দেশিত পদ্ধতিই ব্যবহার করুন — রোল ও রেজিস্ট্রেশন নম্বর হাতের কাছে রাখলে ফল খুঁজতে সুবিধা হয়। ফল প্রকাশের প্রথম দিকে ওয়েবসাইটে চাপ বেশি থাকতে পারে, তাই পাতা না খুললে কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন; অজানা ওয়েবসাইটে নিজের তথ্য দেওয়া থেকে বিরত থাকুন। ফলের কপি সংরক্ষণ করে রাখুন, কারণ ভর্তি বা পরবর্তী আবেদনের সময় তা কাজে লাগতে পারে।',
      'ফল নিয়ে কোনো আপত্তি বা পুনঃনিরীক্ষণের সুযোগ আছে কি না, তা সংশ্লিষ্ট বোর্ড বা প্রতিষ্ঠানের বিজ্ঞপ্তিতেই জানানো হয় — সেই বিজ্ঞপ্তির নির্দেশনা ও সময়সীমা মেনেই আবেদন করতে হয়। ফল প্রত্যাশার চেয়ে কম হলেও পরবর্তী ধাপের পরিকল্পনা শান্তভাবে সাজান: কোন প্রতিষ্ঠানে আবেদন করা যাবে, কোন বিষয়ে আবার প্রস্তুতি নেওয়া দরকার, এগুলো লিখে রাখলে সিদ্ধান্ত নেওয়া সহজ হয়। অন্যের ফলের সঙ্গে তুলনা না করে নিজের পরবর্তী লক্ষ্যের দিকে মনোযোগ দিন।',
    ],
    en: [
      'After reading a results story, check your own result only through the official website or the board’s stated method — keeping your roll and registration numbers ready makes the lookup easier. Official sites can be heavily loaded just after publication, so if the page does not open, wait a while and try again; avoid entering your details on unknown websites. Save a copy of your result, as you may need it for admission or a later application.',
      'Whether there is any scope for re-scrutiny or review is announced in the board’s or institution’s own notice — follow that notice’s instructions and deadline if you apply. Even if the result is lower than hoped, plan the next step calmly: writing down where you can still apply and which subjects need fresh preparation makes the decision easier. Focus on your own next goal rather than comparing with other people’s results.',
    ],
  },
  Exams: {
    bn: [
      'পরীক্ষা-সংক্রান্ত খবর পড়ে প্রথমে অফিসিয়াল রুটিন বা বিজ্ঞপ্তির সঙ্গে নিজের বিষয় ও তারিখ মিলিয়ে নিন — একই পরীক্ষার রুটিন বিভাগ বা বিষয়ভেদে আলাদা হতে পারে। প্রবেশপত্র সংগ্রহ, কেন্দ্রের অবস্থান ও পরীক্ষার দিনের নির্দেশনা প্রতিষ্ঠান বা বোর্ডের বিজ্ঞপ্তিতেই থাকে, সেগুলো আগে থেকে পড়ে রাখলে পরীক্ষার দিনের দুশ্চিন্তা কমে। রুটিনে কোনো সংশোধনী এলে তা সাধারণত একই অফিসিয়াল মাধ্যমে জানানো হয়, তাই পরীক্ষা শুরুর আগে শেষবারের মতো যাচাই করে নিন।',
      'প্রস্তুতির পরিকল্পনা সাজানোর সময় বাকি সময়টাকে বিষয় অনুযায়ী ভাগ করে নিন এবং দুর্বল অধ্যায়গুলোতে আগে মনোযোগ দিন। আগের বছরের প্রশ্ন ও মডেল টেস্ট দিয়ে সময় ধরে অনুশীলন করলে পরীক্ষার হলে সময় ব্যবস্থাপনা সহজ হয়। পরীক্ষার আগের রাতে প্রবেশপত্র, প্রয়োজনীয় উপকরণ ও কেন্দ্রে পৌঁছানোর পথ ঠিক করে রাখুন, আর পর্যাপ্ত ঘুম নিন — শেষ মুহূর্তে নতুন বিষয় ধরার চেয়ে পড়া বিষয় ঝালাই করা বেশি কাজে দেয়।',
    ],
    en: [
      'After reading an exam story, first match your own subjects and dates against the official routine or notice — the same examination can have different routines for different groups or subjects. Admit-card collection, centre location and exam-day instructions are given in the institution’s or board’s notice; reading them in advance reduces stress on the day. If the routine is corrected, the change is normally announced through the same official channel, so check once more before the exams begin.',
      'When planning preparation, divide the remaining time by subject and give the weaker chapters attention first. Practising previous years’ questions and model tests against the clock makes time management in the exam hall easier. The night before, keep your admit card and required materials ready, plan how you will reach the centre, and sleep properly — revising what you have already studied helps more than starting something new at the last moment.',
    ],
  },
};

const NEWS_FALLBACK_GUIDE: CategoryGuide = {
  bn: [
    'এই ধরনের খবরের ক্ষেত্রে সবচেয়ে নির্ভরযোগ্য পথ হলো সংশ্লিষ্ট প্রতিষ্ঠান বা কর্তৃপক্ষের অফিসিয়াল বিজ্ঞপ্তি নিজে পড়ে নেওয়া। খবরের সারসংক্ষেপ দ্রুত ধারণা পেতে সহায়ক, কিন্তু তারিখ, শর্ত বা নির্দেশনার মতো বিষয়ে চূড়ান্ত সিদ্ধান্ত নেওয়ার আগে অফিসিয়াল পাতার তথ্যের সঙ্গে মিলিয়ে দেখুন। সামাজিক যোগাযোগমাধ্যমে ছড়িয়ে পড়া স্ক্রিনশট বা অসম্পূর্ণ তথ্যের ওপর ভরসা না করে মূল সূত্র পর্যন্ত পৌঁছানোই নিরাপদ অভ্যাস।',
    'খবরটি আপনার পড়াশোনা, আবেদন বা পরিকল্পনার সঙ্গে জড়িত হলে গুরুত্বপূর্ণ তারিখ ও করণীয়গুলো নিজের নোটে লিখে রাখুন এবং মাঝে মাঝে অফিসিয়াল পাতায় হালনাগাদ আছে কি না দেখুন। কোনো তথ্য অস্পষ্ট মনে হলে সংশ্লিষ্ট প্রতিষ্ঠানের হেল্পলাইন বা অফিসে যোগাযোগ করে নিশ্চিত হয়ে নিন। এভাবে যাচাই করে এগোলে ভুল তথ্যের কারণে সুযোগ হাতছাড়া হওয়ার ঝুঁকি অনেকটাই কমে যায়।',
  ],
  en: [
    'For news of this kind, the most reliable path is to read the official notice from the institution or authority concerned yourself. A news summary helps you grasp the picture quickly, but before making a final decision about dates, conditions or instructions, compare it with the information on the official page. Reaching the original source is safer than trusting screenshots or incomplete information circulating on social media.',
    'If the story affects your studies, application or plans, write the important dates and actions in your own notes and check the official page from time to time for updates. If anything seems unclear, contact the institution’s helpline or office to confirm. Moving forward with this kind of verification greatly reduces the risk of missing an opportunity because of wrong information.',
  ],
};

/**
 * Category reader-guide for a news item, closing with the item's own
 * published source name + verification date (no new facts).
 */
export function newsReaderGuide(item: NewsItem): GuideText {
  const guide = NEWS_CATEGORY_GUIDES[item.categoryEn] ?? NEWS_FALLBACK_GUIDE;
  return {
    ...NEWS_HEADING,
    paragraphsBn: [
      ...guide.bn,
      `এই খবরটির সূত্র হিসেবে উপরে ${item.sourceNameBn}-এর নাম ও লিংক দেওয়া আছে এবং Eduvelto ${item.verifiedDate} তারিখে তা যাচাই করেছে। সূত্রের পাতায় তথ্য বদলে গেলে সেই বদলটাই চূড়ান্ত বলে ধরতে হবে, তাই কোনো পদক্ষেপ নেওয়ার আগে সূত্রের লিংকে গিয়ে সর্বশেষ অবস্থা দেখে নিন।`,
    ],
    paragraphsEn: [
      ...guide.en,
      `The source named and linked above for this story is ${item.sourceNameEn}, and Eduvelto verified it on ${item.verifiedDate}. If the source page changes, that change is what counts as final, so open the source link and check the latest position before taking any step.`,
    ],
  };
}

const ADMISSION_HEADING = {
  headingBn: 'এই ইউনিটের প্রস্তুতি কীভাবে সাজাবেন',
  headingEn: 'How to organise preparation for this unit',
};

const ADMISSION_GROUP_GUIDES: Record<string, CategoryGuide> = {
  du: {
    bn: [
      'ঢাকা বিশ্ববিদ্যালয়ের ইউনিটভিত্তিক পরীক্ষায় বিষয় পছন্দ ও নম্বরবণ্টন ইউনিট অনুযায়ী আলাদা, তাই প্রস্তুতি শুরুর আগে এই পাতায় দেওয়া বিষয় ও নম্বরের কাঠামোটি ভালো করে বুঝে নিন। কোন বিষয় আবশ্যিক আর কোন বিষয়ে পছন্দের সুযোগ আছে, তা জেনে নিজের শক্তির জায়গা অনুযায়ী পড়ার পরিকল্পনা সাজালে সময়ের সদ্ব্যবহার হয়। আবেদনের যোগ্যতা ও জিপিএ-সংক্রান্ত শর্ত প্রতি শিক্ষাবর্ষে অফিসিয়াল বিজ্ঞপ্তিতে প্রকাশিত হয় — আবেদনের আগে সেই বিজ্ঞপ্তির সঙ্গে নিজের ফলাফল মিলিয়ে দেখুন।',
      'লিখিত অংশ থাকলে শুধু MCQ অনুশীলনে সীমাবদ্ধ না থেকে ছোট উত্তরের লেখার অনুশীলনও নিয়মিত করুন, কারণ লিখিত খাতায় স্পষ্ট ও সংক্ষিপ্ত উপস্থাপনা নম্বর পেতে সাহায্য করে। সময় ধরে মডেল টেস্ট দিলে কোন বিষয়ে বেশি সময় যাচ্ছে তা বোঝা যায় এবং পরীক্ষার হলে চাপ কমে। ভুল উত্তরগুলো আলাদা খাতায় লিখে রেখে সপ্তাহে একবার ঝালাই করলে একই ভুল বারবার হওয়ার প্রবণতা কমে।',
    ],
    en: [
      'In the University of Dhaka’s unit-based tests, subject choice and marks distribution differ by unit, so understand the subject and marks structure on this page before you start preparing. Knowing which subjects are compulsory and where you have a choice lets you plan around your strengths and use your time well. Eligibility and GPA conditions are published in the official circular each session — compare your own results with that circular before applying.',
      'Where there is a written part, do not limit yourself to MCQ practice; practise short written answers regularly too, because clear, concise presentation earns marks in the written script. Timed model tests show which subjects eat up your time and reduce pressure in the hall. Keeping a separate notebook of your mistakes and revising it weekly helps stop the same errors from repeating.',
    ],
  },
  medical: {
    bn: [
      'মেডিকেল ও ডেন্টাল ভর্তি পরীক্ষার প্রস্তুতিতে জীববিজ্ঞানসহ বিজ্ঞানের মূল বিষয়গুলোর ভিত্তি শক্ত করা সবচেয়ে জরুরি, কারণ প্রশ্ন আসে পাঠ্যবইয়ের ধারণা থেকেই। এই পাতায় দেওয়া বিষয় ও নম্বরের কাঠামো অনুযায়ী পড়ার সময় ভাগ করে নিন এবং কোন অধ্যায় থেকে বেশি প্রশ্ন আসে, তা আগের বছরের প্রশ্ন দেখে ধারণা নিন — তবে কোনো অধ্যায়ই পুরোপুরি বাদ দেওয়া ঠিক নয়। আবেদনের যোগ্যতা, ফি ও তারিখ প্রতি বছর অফিসিয়াল বিজ্ঞপ্তিতে জানানো হয়, আবেদনের আগে তা নিজে পড়ে নিন।',
      'MCQ পরীক্ষায় গতির পাশাপাশি নির্ভুলতা সমান গুরুত্বপূর্ণ, তাই সময় ধরে অনুশীলনের সময় ভুলের হারও খেয়াল করুন। যেসব প্রশ্নে বারবার ভুল হচ্ছে, সেগুলোর মূল ধারণা পাঠ্যবই থেকে আবার পড়ে নিন। পরীক্ষার আগের দিনগুলোতে নতুন বই ধরার বদলে নিজের নোট ও ভুলের তালিকা ঝালাই করা বেশি কার্যকর। প্রবেশপত্র ও কেন্দ্র-সংক্রান্ত নির্দেশনা অফিসিয়াল বিজ্ঞপ্তি অনুযায়ী আগেভাগে জেনে রাখুন।',
    ],
    en: [
      'For medical and dental admission tests, the priority is a strong foundation in the core science subjects including biology, because questions come from textbook concepts. Divide your study time according to the subject and marks structure on this page, and use previous years’ questions to sense which chapters are asked about most — without dropping any chapter entirely. Eligibility, fees and dates are announced in the official circular each year; read it yourself before applying.',
      'In an MCQ test, accuracy matters as much as speed, so watch your error rate during timed practice as well. For questions you keep getting wrong, go back and re-read the underlying concept in the textbook. In the final days, revising your own notes and mistake list works better than starting a new book. Learn the admit-card and centre instructions from the official circular in advance.',
    ],
  },
  engineering: {
    bn: [
      'প্রকৌশল বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষায় গণিত, পদার্থবিজ্ঞান ও রসায়নের সমস্যা সমাধানের দক্ষতাই মূল ভিত্তি, তাই সূত্র মুখস্থ করার পাশাপাশি প্রতিদিন হাতে-কলমে অঙ্ক অনুশীলন করা জরুরি। এই পাতায় দেওয়া নম্বরবণ্টন দেখে কোন বিষয়ে কতটা সময় দেবেন তা ঠিক করুন এবং দুর্বল বিষয়ে বাড়তি অনুশীলনের ব্যবস্থা রাখুন। প্রতিটি বিশ্ববিদ্যালয়ের আবেদনের শর্ত ও তারিখ আলাদা হতে পারে, তাই যেখানে আবেদন করবেন সেখানকার অফিসিয়াল বিজ্ঞপ্তি নিজে পড়ে নিন।',
      'সময় ধরে মডেল টেস্ট দিলে বোঝা যায় কোন ধরনের প্রশ্নে আটকে যাচ্ছেন — সেগুলোর সমাধান পদ্ধতি আলাদাভাবে অনুশীলন করুন। পরীক্ষার হলে কঠিন প্রশ্নে বেশি সময় আটকে না থেকে আগে সহজ প্রশ্নগুলো শেষ করা ভালো কৌশল। ভুল উত্তরে নম্বর কাটার নিয়ম থাকলে অনুমানে উত্তর দেওয়ার আগে সেই নিয়মটি এই পাতা ও বিজ্ঞপ্তি থেকে নিশ্চিত হয়ে নিন।',
    ],
    en: [
      'Engineering admission tests rest on problem-solving skill in mathematics, physics and chemistry, so alongside learning formulas, practise solving problems by hand every day. Use the marks distribution on this page to decide how much time each subject deserves, and schedule extra practice for your weaker subject. Application conditions and dates can differ between universities, so read the official circular of each one you apply to.',
      'Timed model tests reveal which kinds of questions stall you — practise those solution methods separately. In the hall, finishing the easier questions before getting stuck on a hard one is a sound strategy. If there is a deduction for wrong answers, confirm that rule from this page and the circular before guessing.',
    ],
  },
  gst: {
    bn: [
      'গুচ্ছ পদ্ধতির ভর্তি পরীক্ষায় একবারের পরীক্ষার ফল দিয়ে একাধিক বিশ্ববিদ্যালয়ে আবেদনের সুযোগ থাকে, তাই প্রস্তুতির পাশাপাশি কোন বিশ্ববিদ্যালয়ে কোন বিষয়ে পড়তে চান, সেই পছন্দের তালিকাটাও আগেভাগে ভেবে রাখা ভালো। আপনার বিভাগ অনুযায়ী ইউনিট ও বিষয়ের কাঠামো এই পাতায় দেওয়া আছে — সেটি দেখে পড়ার পরিকল্পনা সাজান। আবেদনের যোগ্যতা, ফি ও সময়সূচি গুচ্ছের অফিসিয়াল বিজ্ঞপ্তিতে প্রকাশিত হয়, আবেদনের আগে তা মনোযোগ দিয়ে পড়ুন।',
      'পরীক্ষার ফল প্রকাশের পর বিশ্ববিদ্যালয়ভিত্তিক আবেদন ও বিষয় পছন্দের ধাপগুলো আলাদা বিজ্ঞপ্তিতে জানানো হয়, তাই সেই সময় অফিসিয়াল পাতাগুলো নিয়মিত দেখুন। প্রস্তুতির সময় পাঠ্যবইয়ের মূল ধারণা পরিষ্কার রাখা ও সময় ধরে MCQ অনুশীলন — এই দুটোই সবচেয়ে বেশি কাজে দেয়। ভুলের তালিকা ধরে ঝালাই করলে শেষ পর্যায়ে প্রস্তুতি আরও গোছানো হয়।',
    ],
    en: [
      'In the cluster admission system, one test result can be used to apply to several universities, so alongside preparation it helps to think early about which universities and subjects you would prefer. The unit and subject structure for your group is given on this page — plan your study around it. Eligibility, fees and schedule are published in the cluster’s official circular; read it carefully before applying.',
      'After the result, the university-wise application and subject-choice steps are announced in separate notices, so check the official pages regularly at that stage. During preparation, clear textbook concepts and timed MCQ practice help the most. Revising from a mistake list makes the final phase of preparation more organised.',
    ],
  },
  agriculture: {
    bn: [
      'কৃষি গুচ্ছের ভর্তি পরীক্ষায় বিজ্ঞানের বিষয়গুলোর পাশাপাশি কৃষি-সংশ্লিষ্ট জ্ঞানও গুরুত্ব পায়, তাই পাঠ্যবইয়ের ধারণা পরিষ্কার রাখার পাশাপাশি এই পাতায় দেওয়া বিষয়কাঠামো অনুযায়ী প্রস্তুতি সাজান। কোন বিষয়ে কত নম্বর, তা জেনে সময় ভাগ করলে দুর্বল বিষয়ে বাড়তি মনোযোগ দেওয়া যায়। আবেদনের যোগ্যতা ও সময়সূচি অফিসিয়াল বিজ্ঞপ্তিতে জানানো হয় — আবেদনের আগে নিজের ফলাফলের সঙ্গে শর্তগুলো মিলিয়ে দেখুন।',
      'সময় ধরে MCQ অনুশীলন করলে পরীক্ষার হলে গতি ও নির্ভুলতা দুটোই বাড়ে। যেসব অধ্যায়ে বারবার ভুল হচ্ছে, সেগুলো পাঠ্যবই থেকে আবার পড়ে ছোট নোট তৈরি করুন। ফল প্রকাশের পর বিশ্ববিদ্যালয় ও বিষয় পছন্দের ধাপগুলো অফিসিয়াল বিজ্ঞপ্তি অনুযায়ী সম্পন্ন করতে হয়, তাই সেই সময়ের নির্দেশনা মনোযোগ দিয়ে অনুসরণ করুন।',
    ],
    en: [
      'The agriculture cluster test values agriculture-related knowledge alongside the science subjects, so keep textbook concepts clear and organise preparation around the subject structure on this page. Knowing how many marks each subject carries lets you divide time and give weaker subjects extra attention. Eligibility and schedule are announced in the official circular — compare the conditions with your own results before applying.',
      'Timed MCQ practice improves both speed and accuracy in the hall. For chapters where you keep making mistakes, re-read them in the textbook and make short notes. After the result, university and subject-choice steps must be completed as the official notices direct, so follow those instructions carefully at that stage.',
    ],
  },
  nursing: {
    bn: [
      'নার্সিং ভর্তি পরীক্ষার প্রস্তুতিতে এই পাতায় দেওয়া বিষয় ও নম্বরের কাঠামো অনুযায়ী পড়া সাজানোই সবচেয়ে কার্যকর পথ। কোন কোর্সের জন্য আবেদন করছেন — বিএসসি নাকি ডিপ্লোমা — তার ওপর যোগ্যতার শর্ত নির্ভর করে, তাই অফিসিয়াল বিজ্ঞপ্তিতে নিজের কোর্সের শর্তগুলো আলাদাভাবে মিলিয়ে দেখুন। সাধারণ জ্ঞান ও ইংরেজির মতো অংশগুলোতে নিয়মিত অল্প অল্প করে অনুশীলন করলে শেষ মুহূর্তে চাপ কমে।',
      'সময় ধরে মডেল টেস্ট দিয়ে নিজের গতি যাচাই করুন এবং ভুল প্রশ্নগুলোর সঠিক ধারণা নোট করে রাখুন। আবেদন, ফি জমা ও প্রবেশপত্রের তারিখ অফিসিয়াল বিজ্ঞপ্তি অনুযায়ী হয় — প্রতিটি ধাপের প্রমাণ সংরক্ষণ করুন যাতে পরে কোনো সমস্যা হলে দেখাতে পারেন। পরীক্ষার কেন্দ্র ও দিনের নির্দেশনা আগেভাগে জেনে রাখলে পরীক্ষার দিন মনোযোগ শুধু প্রশ্নের দিকেই থাকে।',
    ],
    en: [
      'For nursing admission, organising study around the subject and marks structure on this page is the most effective path. Eligibility depends on which course you apply for — BSc or Diploma — so check the conditions for your own course separately in the official circular. Small, regular practice in parts like general knowledge and English reduces pressure at the end.',
      'Use timed model tests to check your speed, and note down the correct concepts behind questions you got wrong. Application, fee payment and admit-card dates follow the official circular — keep proof of each step so you can show it if a problem arises later. Knowing the centre and exam-day instructions in advance lets you focus only on the questions on the day.',
    ],
  },
  // RU / CU / JU guides added 23 Dec 2026 (Worker 3); the three
  // universities joined ADMISSION_STRUCTURE later the same day
  // (Worker 5), so their unit pages now render these guides.
  // SEO/prerender entries for the new routes are still owed by
  // the integrator (not in the sitemap yet).
  // Official portals verified 23 Dec 2026: admission.ru.ac.bd
  // (RU guideline page), admission.cu.ac.bd (already cited in
  // jobAdmissionDeadlines), admission.juniv.edu (JU circular via
  // juniv.edu). No dates, seats, fees or marks are stated here.
  ru: {
    bn: [
      'রাজশাহী বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষা ইউনিটভিত্তিক হয় এবং আবেদন, প্রবেশপত্র ও ফল-সংক্রান্ত সব নির্দেশনা বিশ্ববিদ্যালয়ের অফিসিয়াল ভর্তি ওয়েবসাইট admission.ru.ac.bd-তেই প্রকাশিত হয়। প্রস্তুতি শুরুর আগে নিজের বিভাগ অনুযায়ী কোন ইউনিটে আবেদন করতে পারবেন এবং সেই ইউনিটের বিষয় ও নম্বরবণ্টন কী, তা অফিসিয়াল বিজ্ঞপ্তি থেকে মিলিয়ে নিন — অন্য বিশ্ববিদ্যালয়ের কাঠামো ধরে প্রস্তুতি সাজালে ভুল হতে পারে। যোগ্যতার শর্ত প্রতি শিক্ষাবর্ষে বিজ্ঞপ্তিতেই চূড়ান্ত থাকে।',
      'আবেদনের সময় ছবি ও তথ্য ভুল হলে সংশোধনের সুযোগ সীমিত হতে পারে, তাই জমা দেওয়ার আগে প্রতিটি তথ্য সনদের সঙ্গে মিলিয়ে দেখুন এবং আবেদনের কপি ও ফি-র প্রমাণ সংরক্ষণ করুন। প্রস্তুতিতে পাঠ্যবইয়ের মূল ধারণা, সময় ধরে MCQ অনুশীলন ও ভুলের তালিকা ঝালাই — এই তিনটি অভ্যাসই সবচেয়ে বেশি কাজে দেয়। পরীক্ষার কেন্দ্র ও সময়সূচিতে পরিবর্তন এলে তা অফিসিয়াল ওয়েবসাইটেই জানানো হয়, পরীক্ষার আগে শেষবার যাচাই করে নিন।',
    ],
    en: [
      'University of Rajshahi admission tests are unit-based, and every instruction about application, admit card and results is published on the university’s official admission website, admission.ru.ac.bd. Before preparing, check from the official circular which unit your group may apply to and what that unit’s subjects and marks distribution are — preparing to another university’s structure can mislead you. Eligibility conditions are final only in each session’s circular.',
      'If a photo or detail is wrong in the application, the chance to correct it may be limited, so compare every entry with your certificates before submitting and keep a copy of the application and fee proof. Clear textbook concepts, timed MCQ practice and revising a mistake list help the most. If the centre or schedule changes, it is announced on the official website — check once more before the test.',
    ],
  },
  cu: {
    bn: [
      'চট্টগ্রাম বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষা ইউনিট ও উপ-ইউনিটভিত্তিক হয়, তাই কোন ইউনিটে কোন বিষয়ে পরীক্ষা হবে এবং আবেদনের যোগ্যতা কী, তা বিশ্ববিদ্যালয়ের অফিসিয়াল ভর্তি পোর্টাল admission.cu.ac.bd-এর বিজ্ঞপ্তি থেকে নিজে পড়ে নিন। একই বিভাগের শিক্ষার্থী একাধিক ইউনিটে আবেদন করতে পারলেও প্রতিটি ইউনিটের প্রস্তুতির জোর আলাদা হতে পারে — নিজের শক্তি ও পছন্দের বিষয় অনুযায়ী লক্ষ্য ঠিক করুন।',
      'আবেদন ও ফি জমা শেষ হলে আবেদনের কপি, লগইন তথ্য ও পেমেন্টের প্রমাণ সংরক্ষণ করুন; প্রবেশপত্র ও কেন্দ্রের তথ্য অফিসিয়াল পোর্টালেই প্রকাশিত হয়। প্রস্তুতির সময় পাঠ্যবইয়ের ধারণা পরিষ্কার রাখা, সময় ধরে অনুশীলন এবং ভুল উত্তরগুলো আলাদা খাতায় লিখে ঝালাই করা কার্যকর পদ্ধতি। কোনো তারিখ বা শর্ত নিয়ে সন্দেহ থাকলে তৃতীয় পক্ষের পোস্টের বদলে অফিসিয়াল বিজ্ঞপ্তিই অনুসরণ করুন।',
    ],
    en: [
      'University of Chittagong admission tests are held by unit and sub-unit, so read for yourself from the official admission portal, admission.cu.ac.bd, which subjects each unit tests and what the eligibility conditions are. Even when your group may apply to several units, the preparation emphasis can differ between them — choose your target by your strengths and preferred subject.',
      'After applying and paying the fee, keep a copy of the application, your login details and payment proof; admit-card and centre information is published on the official portal. Clear textbook concepts, timed practice and revising your mistakes from a separate notebook are an effective method. If you are unsure about any date or condition, follow the official circular rather than a third-party post.',
    ],
  },
  ju: {
    bn: [
      'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষা ইউনিটভিত্তিক হয় এবং আবেদন করতে হয় বিশ্ববিদ্যালয়ের অফিসিয়াল ভর্তি ওয়েবসাইট admission.juniv.edu-এর মাধ্যমে। প্রতিটি ইউনিটের যোগ্যতা, বিষয় ও পরীক্ষার ধরন আলাদা হতে পারে, তাই আবেদনের আগে নিজের ইউনিটের শর্তগুলো অফিসিয়াল বিজ্ঞপ্তিতে একে একে মিলিয়ে দেখুন — একটি শর্ত পূরণ না হলেও আবেদন বাতিল হতে পারে। সংশোধনী বিজ্ঞপ্তি এলে সেটিই চূড়ান্ত বলে ধরতে হবে।',
      'আবেদনের কপি, ফি-র প্রমাণ ও লগইন তথ্য সংরক্ষণ করুন, কারণ প্রবেশপত্র ডাউনলোড ও ফল দেখার সময় এগুলো লাগবে। প্রস্তুতিতে নিজের ইউনিটের বিষয় অনুযায়ী পাঠ্যবইয়ের ধারণা শক্ত করা, সময় ধরে MCQ অনুশীলন ও ভুলের তালিকা ঝালাই সবচেয়ে বেশি কাজে দেয়। পরীক্ষার চূড়ান্ত তারিখ, শিফট ও আসনবিন্যাস অফিসিয়াল ওয়েবসাইটেই জানানো হয় — পরীক্ষার আগের দিনগুলোতে আবার যাচাই করে নিন।',
    ],
    en: [
      'Jahangirnagar University admission tests are unit-based, and applications are made through the university’s official admission website, admission.juniv.edu. Eligibility, subjects and test pattern can differ by unit, so before applying, check your own unit’s conditions one by one in the official circular — missing a single condition can still get an application rejected. If a correction notice is published, that notice is what counts as final.',
      'Keep a copy of the application, fee proof and login details, because you will need them to download the admit card and check the result. Strengthening textbook concepts for your unit’s subjects, timed MCQ practice and revising a mistake list help the most. Final test dates, shifts and seating plans are announced on the official website — verify them again in the days before the test.',
    ],
  },
};

const ADMISSION_FALLBACK_GUIDE: CategoryGuide = {
  bn: [
    'ভর্তি প্রস্তুতি সাজানোর প্রথম ধাপ হলো এই পাতায় দেওয়া বিষয় ও পরীক্ষার কাঠামো ভালো করে বোঝা, তারপর নিজের শক্তি ও দুর্বলতা অনুযায়ী পড়ার সময় ভাগ করা। আবেদনের যোগ্যতা, ফি ও তারিখ প্রতি শিক্ষাবর্ষে অফিসিয়াল বিজ্ঞপ্তিতে প্রকাশিত হয় — আবেদনের আগে সেই বিজ্ঞপ্তি নিজে পড়ে শর্তগুলো মিলিয়ে নিন। পাঠ্যবইয়ের মূল ধারণা পরিষ্কার রাখা যেকোনো ভর্তি পরীক্ষার প্রস্তুতির ভিত্তি।',
    'সময় ধরে অনুশীলন ও ভুলের তালিকা ধরে ঝালাই — এই দুটি অভ্যাস প্রস্তুতিকে গোছানো রাখে। প্রবেশপত্র, কেন্দ্র ও পরীক্ষার দিনের নির্দেশনা অফিসিয়াল বিজ্ঞপ্তি থেকে আগেভাগে জেনে রাখুন। কোনো তথ্য অস্পষ্ট মনে হলে প্রতিষ্ঠানের অফিসিয়াল পাতা বা হেল্পলাইন থেকে নিশ্চিত হয়ে নিন, অনুমানের ওপর সিদ্ধান্ত নেবেন না।',
  ],
  en: [
    'The first step in organising admission preparation is to understand the subjects and exam structure on this page, then divide study time according to your strengths and weaknesses. Eligibility, fees and dates are published in the official circular each session — read that circular yourself and check the conditions before applying. Clear textbook concepts are the foundation of preparation for any admission test.',
    'Timed practice and revising from a mistake list keep preparation organised. Learn the admit-card, centre and exam-day instructions from the official circular in advance. If anything is unclear, confirm it from the institution’s official page or helpline rather than deciding on a guess.',
  ],
};

/**
 * Group reader-guide for an admission unit page. `institutionSlug`
 * selects the guide; the unit's own published name is interpolated
 * once so the section reads as part of this unit's page.
 */
export function admissionUnitGuide(
  institutionSlug: string,
  unitBn: string,
  unitEn: string,
): GuideText {
  const guide = ADMISSION_GROUP_GUIDES[institutionSlug] ?? ADMISSION_FALLBACK_GUIDE;
  return {
    ...ADMISSION_HEADING,
    paragraphsBn: [
      `আপনি এখন ${unitBn}-এর পাতায় আছেন। ${guide.bn[0]}`,
      guide.bn[1],
    ],
    paragraphsEn: [
      `You are on the ${unitEn} page. ${guide.en[0]}`,
      guide.en[1],
    ],
  };
}

/** Guide for the admissions hub (choosing a path, verifying circulars). */
export function admissionsHubGuide(): GuideText {
  return {
    headingBn: 'কোন পথে এগোবেন, কীভাবে সিদ্ধান্ত নেবেন',
    headingEn: 'Choosing your path and deciding well',
    paragraphsBn: [
      'ভর্তি প্রস্তুতির শুরুতে সবচেয়ে গুরুত্বপূর্ণ সিদ্ধান্ত হলো কোন প্রতিষ্ঠান ও কোন ইউনিটের জন্য প্রস্তুতি নেবেন। নিজের বিভাগ, ফলাফল ও আগ্রহের বিষয় মিলিয়ে দেখুন কোন ইউনিটগুলোতে আপনি আবেদনের যোগ্য, তারপর প্রতিটি ইউনিটের পাতায় গিয়ে বিষয় ও পরীক্ষার কাঠামো তুলনা করুন। একসঙ্গে অনেকগুলো লক্ষ্য ধরলে প্রস্তুতি ছড়িয়ে যেতে পারে, তাই প্রধান লক্ষ্য ঠিক রেখে পাশাপাশি বিকল্প রাখা বাস্তবসম্মত পদ্ধতি।',
      'প্রতিটি প্রতিষ্ঠানের আবেদনের যোগ্যতা, ফি ও তারিখ অফিসিয়াল বিজ্ঞপ্তিতেই চূড়ান্তভাবে প্রকাশিত হয়, তাই এই হাবের তথ্যকে দিকনির্দেশনা হিসেবে নিয়ে আবেদনের আগে সংশ্লিষ্ট বিজ্ঞপ্তি নিজে পড়ে নিন। প্রস্তুতির সময় পাঠ্যবইয়ের ধারণা, সময় ধরে অনুশীলন ও ভুলের তালিকা ঝালাই — এই তিনটি অভ্যাস সব ইউনিটের ক্ষেত্রেই কাজে দেয়। কোনো তারিখ বা শর্ত নিয়ে সন্দেহ থাকলে প্রতিষ্ঠানের অফিসিয়াল পাতা থেকে নিশ্চিত হয়ে এগোন।',
    ],
    paragraphsEn: [
      'At the start of admission preparation, the most important decision is which institution and unit to prepare for. Match your group, results and subject interests against the units you are eligible for, then compare the subject and exam structure on each unit’s page. Chasing too many targets at once can scatter your preparation, so keeping one main goal with a realistic alternative alongside is a sensible approach.',
      'Each institution’s eligibility, fees and dates are final only in its official circular, so treat this hub as direction and read the relevant circular yourself before applying. Clear textbook concepts, timed practice and revising a mistake list help for every unit. If you are unsure about any date or condition, confirm it on the institution’s official page before moving ahead.',
    ],
  };
}

/** Guide for the CKRUET signpost page (separate RUET/CUET/KUET tests). */
export function ckruetGuide(): GuideText {
  return {
    headingBn: 'আলাদা পরীক্ষার জন্য প্রস্তুতি কীভাবে সাজাবেন',
    headingEn: 'Preparing for the separate tests',
    paragraphsBn: [
      'সম্মিলিত পরীক্ষা না থাকায় এখন প্রতিটি প্রকৌশল বিশ্ববিদ্যালয়ের জন্য আলাদাভাবে আবেদন ও প্রস্তুতির হিসাব রাখতে হয়। কোন বিশ্ববিদ্যালয়ে আবেদন করবেন তা ঠিক করে প্রতিটির অফিসিয়াল বিজ্ঞপ্তিতে যোগ্যতা, ফি ও তারিখ আলাদাভাবে মিলিয়ে দেখুন, কারণ এক বিশ্ববিদ্যালয়ের শর্ত অন্য বিশ্ববিদ্যালয়ের সঙ্গে হুবহু নাও মিলতে পারে। আবেদনের প্রতিটি ধাপের প্রমাণ ও লগইন তথ্য আলাদা করে সংরক্ষণ করুন।',
      'প্রস্তুতির মূল ভিত্তি একই — গণিত, পদার্থবিজ্ঞান ও রসায়নে সমস্যা সমাধানের দক্ষতা। তবে প্রতিটি বিশ্ববিদ্যালয়ের নম্বরবণ্টন ও প্রশ্নের ধরনে পার্থক্য থাকতে পারে, তাই উপরের লিংক থেকে প্রতিটি বিশ্ববিদ্যালয়ের পাতায় গিয়ে কাঠামো দেখে প্রস্তুতির জোর কোথায় দেবেন তা ঠিক করুন। সময় ধরে মডেল টেস্ট ও ভুলের তালিকা ঝালাই সব পরীক্ষার ক্ষেত্রেই কার্যকর অভ্যাস।',
    ],
    paragraphsEn: [
      'With no combined test, you now keep a separate application and preparation account for each engineering university. Decide where you will apply and check eligibility, fees and dates separately in each official circular, because one university’s conditions may not match another’s exactly. Keep proof and login details for each application separately.',
      'The foundation of preparation is the same — problem-solving skill in mathematics, physics and chemistry. But marks distribution and question style can differ between universities, so open each university’s page from the links above, look at its structure, and decide where to put your effort. Timed model tests and revising a mistake list are effective habits for every one of these tests.',
    ],
  };
}
