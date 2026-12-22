// Eduvelto — thin-page enrichment guides, lane 4 residual
// (22 Dec 2026). Static, original guidance for the pages that stayed
// under 300 main-content words after the first lane-4 pass: the
// three National University group pages (no guide at all), the five
// class dashboards, the nursing practice mock, and the syllabus-mock
// hub (which previously rendered the BCS guide, duplicating its BCS
// child). Every guide is written for its own page from facts already
// shown on that page — marks split, timing, negative marking,
// eligibility — and invents no subject split, fee, date or result.
// No counts, no bylines, no storage/processing claims, and no
// indexation change: AdSense review is pending.

import type { ThinGuide } from './thinLane4Guides';

/**
 * National University group pages. The common block is Bangla 20 +
 * English 20 + General Knowledge 20; the group block is 40 with its
 * inner split still unconfirmed in the Guideline, so each guide
 * talks about revising the HSC subjects of that group broadly and
 * never lists an invented split.
 */
export const NU_GROUP_GUIDES: Record<string, ThinGuide> = {
  humanities: {
    headingBn: 'মানবিক শাখায় কমন ৬০ ও শাখা-ভিত্তিক ৪০-এর প্রস্তুতি',
    headingEn: 'Preparing the common 60 and the group 40 in Humanities',
    paragraphsBn: [
      'মানবিক শাখায় বাংলা, ইংরেজি ও সাধারণ জ্ঞান মিলিয়ে কমন অংশ ৬০ নম্বর, তাই এই অংশ শক্ত করাই প্রথম কাজ। বাংলায় ব্যাকরণ ও সাহিত্যের পরিচিত অংশ, ইংরেজিতে ব্যাকরণ ও শব্দভান্ডার, আর সাধারণ জ্ঞানে বাংলাদেশের ইতিহাস, সংবিধান ও সাম্প্রতিক তথ্য — এগুলো থেকে সরাসরি প্রশ্ন আসে এবং এই পড়া শাখা-ভিত্তিক অংশেও কাজে লাগে। প্রতিদিন তিনটি কমন বিষয়ের অন্তত দুটি ছুঁয়ে যান, যাতে জানা জিনিস ভুলে না যান।',
      'শাখা-ভিত্তিক ৪০ নম্বরের ভেতরের বিভাজন Guideline-এ নিশ্চিত না হওয়া পর্যন্ত HSC-তে পড়া মানবিক বিষয়গুলো বিস্তৃতভাবে ঝালিয়ে নিন: পাঠ পড়ে মূল বক্তব্য বোঝা, ঘটনা ও সালের ক্রম মনে রাখা, আর কাছাকাছি ধারণার পার্থক্য পরিষ্কার করা। পরীক্ষায় ১০০টি প্রশ্নের জন্য ৬০ মিনিট, ভুল উত্তরে নম্বর কাটা যায় না — তাই কোনো প্রশ্ন খালি রাখবেন না, সন্দেহের প্রশ্নে সবচেয়ে যুক্তিযুক্ত বিকল্পটি বেছে এগিয়ে যান।',
    ],
    paragraphsEn: [
      'In Humanities, Bangla, English and General Knowledge together make the common 60 marks, so strengthening this part is the first task. Grammar and familiar literature in Bangla, grammar and vocabulary in English, and Bangladesh history, the constitution and recent information in general knowledge — questions come directly from these, and this study also helps in the group block. Touch at least two of the three common subjects every day so known things are not forgotten.',
      'Until the inner split of the group 40 is confirmed in the Guideline, revise the humanities subjects you studied at HSC broadly: understanding the main point of a text, remembering the order of events and years, and clearing the difference between close concepts. The exam gives 60 minutes for 100 questions and wrong answers lose no marks — so never leave a question blank; on a doubtful question choose the most reasonable option and move on.',
    ],
    bulletsBn: [
      'কমন তিন বিষয়ের অন্তত দুটি প্রতিদিন পড়ুন।',
      'ঘটনা ও সালের ক্রম আলাদা নোটে সাজিয়ে রাখুন।',
      'কোনো প্রশ্ন খালি রাখবেন না — ভুলে নম্বর কাটা যায় না।',
    ],
    bulletsEn: [
      'Study at least two of the three common subjects every day.',
      'Keep events and years arranged in order in a separate note.',
      'Never leave a question blank — wrong answers lose no marks.',
    ],
  },
  science: {
    headingBn: 'বিজ্ঞান শাখায় হিসাবের গতি ও কমন ৬০-এর ভারসাম্য',
    headingEn: 'Calculation speed and the common 60 in Science',
    paragraphsBn: [
      'বিজ্ঞান শাখার শিক্ষার্থীরা প্রায়ই শাখা-ভিত্তিক অংশে বেশি সময় দিয়ে কমন ৬০ নম্বর — বাংলা, ইংরেজি ও সাধারণ জ্ঞান — হালকাভাবে নেন, অথচ মোট নম্বরের বড় অংশই এখানে। বাংলায় ব্যাকরণ, ইংরেজিতে শব্দভান্ডার ও ব্যাকরণ, সাধারণ জ্ঞানে বাংলাদেশ ও বিজ্ঞান-সংক্রান্ত সাধারণ তথ্য নিয়মিত ঝালিয়ে নিলে এই অংশে নিশ্চিত নম্বর ওঠে। যোগ্যতার শর্তও এই শাখায় তুলনামূলক বেশি, তাই আবেদনের আগে নিজের GPA শর্তের সঙ্গে মিলিয়ে দেখুন।',
      'শাখা-ভিত্তিক ৪০ নম্বরের বিভাজন নিশ্চিত না হওয়া পর্যন্ত HSC-র বিজ্ঞান বিষয়গুলোর মূল সূত্র, একক ও চিত্রভিত্তিক ধারণা অনুশীলন করুন। ১০০ প্রশ্নে ৬০ মিনিট মানে প্রতি প্রশ্নে গড়ে ছত্রিশ সেকেন্ড, তাই লম্বা হিসাবের প্রশ্নে আটকে থাকা যাবে না: সূত্র বসিয়ে দ্রুত এগোন, কঠিন প্রশ্ন চিহ্নিত করে পরে ফিরুন। ভুল উত্তরে নম্বর কাটা যায় না বলে শেষ পর্যন্ত সব প্রশ্নের উত্তর দিয়ে আসুন।',
    ],
    paragraphsEn: [
      'Science students often give most time to the group block and take the common 60 marks — Bangla, English and General Knowledge — lightly, yet most of the total sits here. Regularly revising Bangla grammar, English vocabulary and grammar, and general information about Bangladesh and science earns secure marks in this part. The eligibility condition is also comparatively higher in this group, so match your GPA against it before applying.',
      'Until the split of the group 40 is confirmed, practise the main formulas, units and diagram-based ideas of your HSC science subjects. Sixty minutes for 100 questions means about thirty-six seconds per question, so you cannot get stuck on a long calculation: put the formula in, move fast, mark hard questions and return later. Because wrong answers lose no marks, answer every question before you finish.',
    ],
    bulletsBn: [
      'কমন ৬০-কে শাখা-ভিত্তিক অংশের মতোই গুরুত্ব দিন।',
      'সূত্রের সঙ্গে একক মিলিয়ে হিসাব করার অভ্যাস করুন।',
      'লম্বা হিসাবের প্রশ্ন চিহ্নিত করে পরে ফিরুন।',
    ],
    bulletsEn: [
      'Give the common 60 the same weight as the group block.',
      'Practise calculations with units matched to the formula.',
      'Mark long-calculation questions and return to them later.',
    ],
  },
  business: {
    headingBn: 'ব্যবসায় শিক্ষা শাখায় ধারণা ও হিসাবের প্রস্তুতি',
    headingEn: 'Concepts and calculations in Business Studies',
    paragraphsBn: [
      'ব্যবসায় শিক্ষা শাখায় কমন ৬০ নম্বর — বাংলা, ইংরেজি ও সাধারণ জ্ঞান — প্রায়ই অবহেলিত থাকে, অথচ এখানকার প্রশ্ন সরাসরি এবং নম্বর তোলা তুলনামূলক সহজ। বাংলায় ব্যাকরণ ও সাহিত্য, ইংরেজিতে ব্যাকরণ ও ব্যবসায়-সংক্রান্ত শব্দ, আর সাধারণ জ্ঞানে বাংলাদেশের অর্থনীতি ও ব্যাংকিংয়ের সাম্প্রতিক তথ্য পড়লে কমন অংশের পাশাপাশি শাখা-ভিত্তিক পড়াও এগিয়ে যায়।',
      'শাখা-ভিত্তিক ৪০ নম্বরের বিভাজন Guideline-এ নিশ্চিত না হওয়া পর্যন্ত HSC-তে পড়া হিসাববিজ্ঞান, ফিন্যান্স, বিপণন ও ব্যবস্থাপনার মূল ধারণাগুলো ঝালিয়ে নিন: কোন হিসাবে কোন পক্ষে বসে, সুদ ও মুনাফার হিসাব কীভাবে হয়, আর কাছাকাছি পরিভাষার পার্থক্য কী। ১০০ প্রশ্নে ৬০ মিনিটে হিসাবের প্রশ্নে গতি দরকার, তাই ছোট হিসাব মনে মনে করার অভ্যাস করুন; ভুলে নম্বর কাটা যায় না বলে সব প্রশ্নের উত্তর দিন।',
    ],
    paragraphsEn: [
      'In Business Studies, the common 60 marks — Bangla, English and General Knowledge — are often neglected, yet the questions there are direct and the marks comparatively easy to earn. Reading Bangla grammar and literature, English grammar and business-related words, and recent information on Bangladesh economy and banking in general knowledge advances the group study along with the common part.',
      'Until the split of the group 40 is confirmed in the Guideline, revise the main ideas of the accounting, finance, marketing and management you studied at HSC: which side an entry sits on, how interest and profit are calculated, and how close terms differ. With 60 minutes for 100 questions, calculation questions need speed, so practise small calculations mentally; because wrong answers lose no marks, answer every question.',
    ],
    bulletsBn: [
      'কমন ৬০-এর সরাসরি প্রশ্নে সহজ নম্বর হারাবেন না।',
      'হিসাবের কোন পক্ষে বসে, তা উদাহরণ দিয়ে মনে রাখুন।',
      'ছোট হিসাব মনে মনে করার গতি বাড়ান।',
    ],
    bulletsEn: [
      'Do not lose easy marks on the direct questions of the common 60.',
      'Remember which side an entry sits on through examples.',
      'Build speed at small mental calculations.',
    ],
  },
};

/**
 * Syllabus-mock hub guide. The hub previously rendered the BCS
 * guide, making it a near-duplicate of its BCS child; this guide is
 * about choosing between the four exams instead.
 */
export const SYLLABUS_MOCK_HUB_GUIDE: ThinGuide = {
  headingBn: 'কোন পরীক্ষার মক দেবেন, কীভাবে বুঝবেন',
  headingEn: 'How to choose which exam mock to take',
  paragraphsBn: [
    'এই পাতায় বিসিএস, ব্যাংক, প্রাথমিক শিক্ষক ও NTRCA — চারটি পরীক্ষার অফিসিয়াল ধরন আলাদা আলাদা দেখানো হয়েছে, কারণ প্রতিটির বিষয়, নম্বর-বণ্টন ও সময় এক নয়। নিজের লক্ষ্য পরীক্ষাটি বেছে প্রথমে তার ধরনটি ভালো করে দেখুন: কোন বিষয়ে কত নম্বর, মোট কত মিনিট, আর ভুল উত্তরে কত নম্বর কাটা যায়। যেমন বিসিএসে ভুল উত্তরে অর্ধেক নম্বর কাটা যায়, বাকি তিনটিতে কাটা যায় সিকি নম্বর — তাই আন্দাজে উত্তর দেওয়ার কৌশলও পরীক্ষাভেদে বদলায়।',
    'মকের ফল শুধু মোট নম্বরে বিচার করবেন না; বিষয়ভিত্তিক ফলে কোন বিষয়ে ভুল বেশি হচ্ছে, সেটাই পরের পড়ার দিক ঠিক করে। এক পরীক্ষার মকের নম্বর অন্য পরীক্ষার মকের সঙ্গে তুলনা করা ঠিক নয়, কারণ ধরন ও কঠিনতার মাত্রা আলাদা। NTRCA-র ক্ষেত্রে এখানে ১৮তম পরীক্ষার ধরন দেখানো হয়েছে, ১৯তমর ধরন এখনো অমীমাংসিত — নতুন বিজ্ঞপ্তি এলে ধরন বদলাতে পারে, তাই আবেদনের সময় অফিসিয়াল বিজ্ঞপ্তি মিলিয়ে নিন।',
  ],
  paragraphsEn: [
    'This page shows the official pattern of four exams separately — BCS, Bank, Primary Teacher and NTRCA — because their subjects, marks distribution and time are not the same. Choose your target exam and first study its pattern: how many marks per subject, how many minutes in total, and how much a wrong answer loses. In BCS a wrong answer loses half a mark, in the other three a quarter mark — so the guessing strategy also changes by exam.',
    'Do not judge a mock result by the total alone; which subject carries the most mistakes in the subject-wise result is what sets the direction of your next study. Comparing one exam’s mock score with another’s is not right, because the pattern and difficulty differ. For NTRCA, the 18th exam pattern is shown here and the 19th is still unresolved — the pattern may change with a new circular, so match it against the official circular when you apply.',
  ],
  bulletsBn: [
    'আগে নিজের পরীক্ষার ধরন — বিষয়, সময় ও নেগেটিভ মার্কিং — বুঝুন।',
    'বিষয়ভিত্তিক ভুল দেখে পরের পড়া ঠিক করুন।',
    'এক পরীক্ষার মকের নম্বর অন্য পরীক্ষার সঙ্গে তুলনা করবেন না।',
  ],
  bulletsEn: [
    'First understand your exam’s pattern — subjects, time and negative marking.',
    'Set your next study from the subject-wise mistakes.',
    'Do not compare one exam’s mock score with another’s.',
  ],
};

/**
 * Second guide card for each class dashboard: exam-week and
 * answer-writing practice for that level, complementing the
 * foundation guide already on the page.
 */
export const CLASS_EXTRA_GUIDES: Record<string, ThinGuide> = {
  'class-6-8': {
    headingBn: 'প্রতিদিনের পড়া ও বাড়ির কাজের ছন্দ',
    headingEn: 'A daily rhythm for study and homework',
    paragraphsBn: [
      'নিম্ন মাধ্যমিকে সবচেয়ে বড় অর্জন হলো প্রতিদিন একই সময়ে বসার অভ্যাস। স্কুল থেকে ফিরে সেদিনের পড়া একবার চোখ বুলিয়ে নিলে ক্লাসের কথা মনে থাকে, আর বাড়ির কাজ পরের দিনের জন্য জমে না। পড়ার সময় মোবাইল দূরে রাখুন এবং একটানা অনেকক্ষণ না পড়ে ছোট ছোট বসায় ভাগ করুন — মনোযোগ ধরে রাখা সহজ হয়, ক্লান্তিও কম লাগে। সপ্তাহে একদিন পুরো সপ্তাহের পড়া ঝালিয়ে নিলে পরীক্ষার আগে চাপ অনেক কমে যায়, কারণ তখন শুধু ভুলে যাওয়া জায়গাগুলোই আবার দেখতে হয়।',
    ],
    paragraphsEn: [
      'In lower secondary, the biggest achievement is the habit of sitting down at the same time every day. Glancing over the day’s lessons after returning from school keeps the class in memory, and homework does not pile up for the next day. Keep the phone away while studying and split the time into short sittings instead of one long stretch — attention holds more easily and tiredness is less. Revising the whole week’s study on one day greatly reduces pressure before an exam, because then only the forgotten places need another look.',
    ],
    bulletsBn: [
      'স্কুল থেকে ফিরে সেদিনের পড়া একবার দেখে নিন।',
      'পড়া ছোট ছোট বসায় ভাগ করুন, মোবাইল দূরে রাখুন।',
    ],
    bulletsEn: [
      'Look over the day’s lessons once after returning from school.',
      'Split study into short sittings and keep the phone away.',
    ],
  },
  'class-9-10': {
    headingBn: 'সৃজনশীল উত্তরে সময় ও কাঠামো',
    headingEn: 'Time and structure in creative answers',
    paragraphsBn: [
      'SSC-র সৃজনশীল প্রশ্নে নম্বর ওঠে কাঠামো ঠিক থাকলে: উদ্দীপকের সঙ্গে মিলিয়ে মূল ধারণা, তারপর প্রয়োগ, শেষে নিজের মতামত বা বিশ্লেষণ — এই ক্রমে লিখলে উত্তর গোছানো হয় এবং পরীক্ষকের চোখে মূল পয়েন্ট সহজে পড়ে। পরীক্ষার হলে প্রথমে সব প্রশ্ন পড়ে কোনটি আগে লিখবেন তা ঠিক করুন, জানা প্রশ্ন আগে শেষ করুন, আর প্রতিটি উত্তরের জন্য সময় ভাগ করে রাখুন যাতে শেষ প্রশ্নে তাড়াহুড়া না হয়। বাসায় ঘড়ি ধরে একটি করে সৃজনশীল উত্তর লেখার অনুশীলন করলেই এই গতি তৈরি হয়।',
    ],
    paragraphsEn: [
      'In SSC creative questions, marks come when the structure is right: the main idea matched to the stimulus, then its application, and finally your own view or analysis — writing in this order keeps the answer tidy and lets the examiner see the main points easily. In the exam hall, first read all the questions and decide which to write first, finish the known ones first, and divide time for each answer so the last question is not rushed. Practising one creative answer at home against the clock builds this speed.',
    ],
    bulletsBn: [
      'উত্তর লিখুন ধারণা, প্রয়োগ ও বিশ্লেষণের ক্রমে।',
      'ঘড়ি ধরে সৃজনশীল উত্তর লেখার অনুশীলন করুন।',
    ],
    bulletsEn: [
      'Write answers in the order of idea, application and analysis.',
      'Practise creative answers against the clock.',
    ],
  },
  hsc: {
    headingBn: 'উত্তর লেখার উপস্থাপনা ও ঝালিয়ে নেওয়ার চক্র',
    headingEn: 'Answer presentation and the revision cycle',
    paragraphsBn: [
      'HSC-তে জানা উত্তরও নম্বর হারায় উপস্থাপনা এলোমেলো হলে। প্রতিটি উত্তরে মূল সূত্র বা ধারণা প্রথমে, তারপর ধাপে ধাপে সমাধান বা ব্যাখ্যা, শেষে ফলাফল আলাদা করে লিখুন; চিত্র থাকলে নাম ও একক ঠিকমতো দিন। ঝালিয়ে নেওয়ার ক্ষেত্রে একবার পড়ে রেখে দিলে হয় না — কয়েক দিন পর, তারপর সপ্তাহখানেক পর আবার দেখলে ধারণা দীর্ঘদিন মনে থাকে। ভুলের খাতায় কোন অধ্যায়ে বারবার ভুল হচ্ছে তা লিখে রাখুন এবং পরীক্ষার আগের সপ্তাহে শুধু সেই জায়গাগুলোই আবার অনুশীলন করুন, নতুন অধ্যায় ধরবেন না।',
    ],
    paragraphsEn: [
      'In HSC, even a known answer loses marks when the presentation is messy. In every answer, write the main formula or idea first, then the step-by-step solution or explanation, and finally the result separately; where there is a diagram, label it and give units correctly. For revision, reading once and leaving it is not enough — looking again after a few days, then after about a week, keeps the idea in memory for long. Note in a mistake notebook which chapters keep going wrong, and in the week before the exam practise only those places; do not start new chapters.',
    ],
    bulletsBn: [
      'সূত্র বা ধারণা আগে, ধাপ পরে, ফলাফল আলাদা করে লিখুন।',
      'কয়েক দিন পরপর একই অধ্যায় আবার ঝালিয়ে নিন।',
    ],
    bulletsEn: [
      'Formula or idea first, steps next, result written separately.',
      'Revise the same chapter again every few days.',
    ],
  },
  technical: {
    headingBn: 'ব্যবহারিক খাতা ও মাপজোকের নির্ভুলতা',
    headingEn: 'The practical notebook and accurate measurement',
    paragraphsBn: [
      'কারিগরি শিক্ষায় ব্যবহারিক খাতাই পরীক্ষা ও কর্মজীবন দুটোরই সম্পদ। প্রতিটি কাজের উদ্দেশ্য, যন্ত্রপাতির নাম, ধাপ, মাপ ও ফলাফল সেদিনই লিখে রাখুন; পরে মনে করে লিখতে গেলে মাপের সংখ্যা ভুল হয়। মাপজোকে একক ঠিক রাখা সবচেয়ে জরুরি — মিলিমিটার ও সেন্টিমিটারের গোলমালে পুরো কাজটাই নষ্ট হতে পারে, তাই হিসাবের আগে একক মিলিয়ে নিন। কাজ শেষে যন্ত্র পরিষ্কার করে জায়গামতো রাখা এবং নিরাপত্তার ধাপগুলো মেনে চলা অভ্যাসে পরিণত করুন; কর্মক্ষেত্রে এই শৃঙ্খলাই দক্ষতার প্রমাণ হিসেবে দেখা হয়।',
    ],
    paragraphsEn: [
      'In technical education, the practical notebook is an asset for both exams and working life. Write each task’s purpose, instrument names, steps, measurements and result on the same day; writing later from memory gets the measurement numbers wrong. Keeping units right in measurement is most important — confusing millimetres and centimetres can ruin the whole task, so match the units before calculating. Make cleaning instruments, returning them to their place and following safety steps a habit; in the workplace this discipline is seen as proof of skill.',
    ],
    bulletsBn: [
      'ব্যবহারিক কাজের মাপ ও ধাপ সেদিনই খাতায় লিখুন।',
      'হিসাবের আগে একক মিলিয়ে নিন।',
    ],
    bulletsEn: [
      'Write practical measurements and steps in the notebook the same day.',
      'Match the units before calculating.',
    ],
  },
  madrasa: {
    headingBn: 'আরবি অনুবাদ ও সাধারণ বিষয়ের পরীক্ষা-সপ্তাহ',
    headingEn: 'Arabic translation and general subjects in exam week',
    paragraphsBn: [
      'আরবি পাঠে অনুবাদই বোঝার আসল পরীক্ষা: প্রতিটি বাক্য পড়ে শব্দের অর্থ, ব্যাকরণের ভূমিকা ও পুরো বাক্যের ভাব আলাদা করে ভাবুন, তারপর নিজের ভাষায় অনুবাদ লিখুন। কঠিন শব্দের তালিকা বানিয়ে প্রতিদিন অল্প করে ঝালিয়ে নিলে শব্দভান্ডার স্থায়ী হয়। পরীক্ষার আগের সপ্তাহে আরবি ও ধর্মীয় বিষয়ের পাশাপাশি বাংলা, ইংরেজি ও গণিতের জন্য নির্দিষ্ট সময় রাখুন — সাধারণ বিষয় শেষ মুহূর্তে ধরলে জানা জিনিসও গুলিয়ে যায়। আগের বছরের ধরনের প্রশ্নে সময় ধরে লেখার অনুশীলন করলে পরীক্ষার হলে গতি ও আত্মবিশ্বাস দুটোই বাড়ে।',
    ],
    paragraphsEn: [
      'In Arabic study, translation is the real test of understanding: for each sentence, think separately about word meanings, the grammatical role and the sense of the whole sentence, then write the translation in your own words. Making a list of hard words and revising a little every day makes vocabulary permanent. In the week before an exam, keep fixed time for Bangla, English and maths alongside Arabic and religious subjects — taking up general subjects at the last moment confuses even known things. Practising timed writing with previous-style questions builds both speed and confidence in the exam hall.',
    ],
    bulletsBn: [
      'বাক্যের অর্থ বুঝে নিজের ভাষায় অনুবাদ লিখুন।',
      'পরীক্ষা-সপ্তাহেও সাধারণ বিষয়ের নির্দিষ্ট সময় রাখুন।',
    ],
    bulletsEn: [
      'Understand the sentence, then write the translation in your own words.',
      'Keep fixed time for general subjects even in exam week.',
    ],
  },
};

/** Second guide card for the nursing practice mock. */
export const NURSING_MOCK_EXTRA_GUIDE: ThinGuide = {
  headingBn: 'ভুলের খাতা ও ব্যবধান রেখে ঝালিয়ে নেওয়া',
  headingEn: 'A mistake notebook and spaced revision',
  paragraphsBn: [
    'একই মক বারবার দিলে নম্বর বাড়ে, কিন্তু তা প্রশ্ন মুখস্থ হওয়ার কারণেও হতে পারে। আসল অগ্রগতি বুঝতে ভুলের খাতা রাখুন: কোন বিষয়ের কোন ধরনের প্রশ্নে ভুল হলো, সঠিক উত্তরের কারণ কী — এই দুটি লিখে রাখুন। তারপর সেই অধ্যায় পড়ে কয়েক দিন পর আবার মক দিন; ব্যবধান রেখে ঝালিয়ে নিলে ধারণা দীর্ঘদিন মনে থাকে। পরীক্ষার আগের দিন নতুন কিছু না পড়ে ভুলের খাতাটাই দেখুন, আর পর্যাপ্ত ঘুম নিন — ক্লান্ত মাথায় জানা প্রশ্নও ভুল হয়, বিশেষ করে যেখানে প্রতি প্রশ্নে সময় মাত্র পঁয়তাল্লিশ সেকেন্ড।',
  ],
  paragraphsEn: [
    'Taking the same mock again and again raises the score, but that may be because the questions are memorised. To see real progress, keep a mistake notebook: which subject and what kind of question went wrong, and why the correct answer is correct — write both down. Then read that chapter and take the mock again after a few days; revising with a gap keeps ideas in memory for long. On the day before the exam, read the mistake notebook instead of anything new, and sleep enough — a tired mind gets even known questions wrong, especially where each question allows only forty-five seconds.',
  ],
  bulletsBn: [
    'ভুলের কারণসহ খাতায় লিখে রাখুন।',
    'কয়েক দিনের ব্যবধান রেখে আবার মক দিন।',
  ],
  bulletsEn: [
    'Write mistakes in a notebook with their reasons.',
    'Take the mock again after a gap of a few days.',
  ],
};

/** Every lane-4 residual guide, for the regression test. */
export const ALL_THIN_LANE4B_GUIDES: Array<[string, ThinGuide]> = [
  ...Object.entries(NU_GROUP_GUIDES).map(([k, g]): [string, ThinGuide] => [`nu/${k}`, g]),
  ['syllabus-mock-hub', SYLLABUS_MOCK_HUB_GUIDE],
  ...Object.entries(CLASS_EXTRA_GUIDES).map(([k, g]): [string, ThinGuide] => [`class-extra/${k}`, g]),
  ['nursing-mock-extra', NURSING_MOCK_EXTRA_GUIDE],
];
