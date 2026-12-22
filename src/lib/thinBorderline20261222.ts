// Eduvelto — borderline thin-page enrichment (22 Dec 2026,
// lane C thin-enrich).
//
// Audit basis: live prerendered <main> word counts for every
// sitemap URL (22 Dec 2026, ~19:43-19:50 Asia/Dhaka) found no
// page under 300 words, but 49 pages sat at 300-349 words.
// The 24 answer pages are handled in verifiedAnswersDepth400.ts
// and the time-converter tool page in toolsGuides.ts; the
// guides below cover the remaining 25 pages (jobs subjects,
// Speak guidebooks, dictionary hubs, admission units,
// opportunities, editorial policy, pricing, word scramble),
// each adding an original, page-specific section that lifts
// the page past 400 main words. No new facts, dates, fees,
// seats, prices or eligibility conditions are added — study
// method, worked contrasts and how-to-use-the-page guidance
// only. No public counts, status labels or bylines, and no
// indexation behaviour changes.

import type { ThinGuide } from './thinLane4Guides';

// ---------------------------------------------------------------------------
// Job subject-list pages (bn 308-343, en ntrca 341)
// ---------------------------------------------------------------------------

export const JOB_SUBJECT_BORDERLINE_GUIDES: Record<string, ThinGuide> = {
  ntrca: {
    headingBn: 'বিষয় তালিকা ধরে সাপ্তাহিক পড়া সাজানো',
    headingEn: 'Arranging weekly study from the subject list',
    paragraphsBn: [
      'এই তালিকার প্রতিটি বিষয়কে সপ্তাহের নির্দিষ্ট দিনে ভাগ করে দিন, যাতে কোনো বিষয় দীর্ঘদিন ছোঁয়া না পড়ে থাকে। নিজের পঠিত বিষয়ের অংশে গভীরতা দরকার, আর সাধারণ অংশে দরকার নিয়মিত অনুশীলন — দুটোর ধরন আলাদা বলে পড়ার পদ্ধতিও আলাদা রাখুন। পঠিত বিষয়ের জন্য মূল বইয়ের অধ্যায় ধরে ধারণা পরিষ্কার করুন, আর সাধারণ অংশের জন্য প্রতিদিন অল্প অল্প প্রশ্ন অনুশীলন করুন। কোন বিষয়ে কতটা সময় যাচ্ছে তা সপ্তাহ শেষে দেখলে বোঝা যাবে ভারসাম্য ঠিক আছে কি না।',
      'ভুলের খাতা আলাদা করে রাখুন বিষয় অনুযায়ী ভাগ করে। একই ধরনের ভুল বারবার হলে বুঝতে হবে সেই অধ্যায়ের ভিত্তি দুর্বল, তখন প্রশ্ন অনুশীলন থামিয়ে মূল বইয়ে ফিরে যান। আবেদন ও পরীক্ষার ধাপ সম্পর্কে চূড়ান্ত তথ্য সবসময় অফিসিয়াল বিজ্ঞপ্তি থেকে মিলিয়ে নিন, কারণ চক্র অনুযায়ী শর্ত বদলাতে পারে। পরীক্ষা কাছে এলে নতুন অধ্যায় ধরার বদলে ভুলের খাতা আর আগের পড়া ঝালাই করাই বেশি কাজে দেয়।',
    ],
    paragraphsEn: [
      'Divide every subject in this list across fixed days of the week, so no subject goes untouched for long. Your own teaching subject needs depth, while the general part needs regular practice — the two are different in kind, so keep the study method different as well. For the teaching subject, clear concepts chapter by chapter from the main book; for the general part, practise a small set of questions every day. Checking at the end of the week how much time each subject received shows whether the balance is right.',
      'Keep a mistake notebook divided by subject. If the same kind of mistake keeps repeating, the foundation of that chapter is weak, and the right move is to stop practising questions and return to the main book. Always match the final information about application and examination steps against the official circular, because conditions can change from one cycle to the next. As the exam approaches, revising the mistake notebook and earlier study pays off more than starting new chapters.',
    ],
    bulletsBn: [
      'প্রতিটি বিষয়কে সপ্তাহের নির্দিষ্ট দিনে ভাগ করুন।',
      'পঠিত বিষয়ে গভীরতা, সাধারণ অংশে নিয়মিত অনুশীলন রাখুন।',
      'একই ভুল বারবার হলে মূল বইয়ে ফিরে যান।',
    ],
    bulletsEn: [
      'Assign each subject to fixed days of the week.',
      'Depth for the teaching subject, regular practice for the general part.',
      'Return to the main book when the same mistake repeats.',
    ],
  },
  'primary-teacher': {
    headingBn: 'বিষয় অনুযায়ী প্রস্তুতির ভারসাম্য রাখা',
    headingEn: 'Keeping preparation balanced across subjects',
    paragraphsBn: [
      'প্রাথমিক শিক্ষক নিয়োগের প্রস্তুতিতে সব বিষয়ে সমান দখল দরকার, কারণ একটি বিষয়ে দুর্বলতা পুরো ফলাফল টেনে নামাতে পারে। এই তালিকা দেখে প্রথমে নিজের অবস্থা যাচাই করুন: কোন বিষয়ে আত্মবিশ্বাস বেশি আর কোনটিতে কম, তা সৎভাবে লিখে রাখুন। তারপর দুর্বল বিষয়ে বাড়তি সময় দিন, কিন্তু শক্তিশালী বিষয় একেবারে বাদ দেবেন না — নিয়মিত ঝালাই না করলে সেখানেও ভুল বাড়ে। গণিতের ক্ষেত্রে প্রতিদিন হাতে-কলমে অনুশীলন জরুরি, শুধু সমাধান পড়ে গেলে পরীক্ষার হলে গতি আসে না।',
      'বাংলা ও ইংরেজি ব্যাকরণের নিয়ম উদাহরণসহ শিখুন এবং নিজে বাক্য তৈরি করে যাচাই করুন। সাধারণ জ্ঞানের ক্ষেত্রে সাম্প্রতিক তথ্যের পাশাপাশি বাংলাদেশের মৌলিক তথ্য বারবার দেখুন। আবেদনের শর্ত ও পরীক্ষার ধরন সম্পর্কে চূড়ান্ত তথ্য অফিসিয়াল বিজ্ঞপ্তি থেকে মিলিয়ে নিন। সপ্তাহে অন্তত একবার সময় ধরে পূর্ণ অনুশীলনী পরীক্ষা দিলে কোন বিষয়ে সময় বেশি যাচ্ছে তা ধরা পড়ে এবং পরের সপ্তাহের পড়া সেই অনুযায়ী সাজানো যায়।',
    ],
    paragraphsEn: [
      'Primary teacher recruitment preparation needs an even command of every subject, because weakness in one subject can pull down the whole result. Use this list to assess your own position first: write down honestly where your confidence is high and where it is low. Then give extra time to the weak subject, but do not drop your strong subjects entirely — without regular revision, mistakes grow there too. For mathematics, daily hands-on practice is essential; only reading solutions does not build speed for the examination hall.',
      'Learn Bangla and English grammar rules together with examples, and test yourself by building your own sentences. For general knowledge, keep reviewing the basic facts about Bangladesh alongside recent information. Match the final word on application conditions and exam pattern against the official circular. Taking a full timed practice test at least once a week reveals which subject is consuming too much time, and the following week of study can be arranged accordingly.',
    ],
    bulletsBn: [
      'নিজের শক্তি ও দুর্বলতা সৎভাবে লিখে রাখুন।',
      'গণিতে প্রতিদিন হাতে-কলমে অনুশীলন করুন।',
      'সপ্তাহে অন্তত একবার সময় ধরে পূর্ণ অনুশীলনী দিন।',
    ],
    bulletsEn: [
      'Write down your strengths and weaknesses honestly.',
      'Practise mathematics by hand every day.',
      'Take a full timed practice test at least once a week.',
    ],
  },
  bank: {
    headingBn: 'ব্যাংক পরীক্ষার বিষয়গুলোতে গতি ও নির্ভুলতা',
    headingEn: 'Speed and accuracy across the bank exam subjects',
    paragraphsBn: [
      'ব্যাংক নিয়োগ পরীক্ষায় বিষয় জানা থাকলেই হয় না, নির্ধারিত সময়ে শেষ করাটাই আসল চ্যালেঞ্জ। এই তালিকার প্রতিটি বিষয়ের জন্য আলাদা করে ভাবুন কোন অংশে সময় বেশি যায় — গণিতের দীর্ঘ হিসাব, ইংরেজির বড় অনুচ্ছেদ, নাকি সাধারণ জ্ঞানের স্মরণ। যে অংশে সময় আটকে যায়, সেখানে সংক্ষিপ্ত পদ্ধতি শিখুন, তবে মূল ধারণা পরিষ্কার না থাকলে সংক্ষিপ্ত পদ্ধতি ভুলের কারণ হয়। প্রতিদিনের অনুশীলনে ঘড়ি ধরে পড়ার অভ্যাস করুন, যাতে পরীক্ষার হলে সময়ের চাপ অপরিচিত না লাগে।',
      'ইংরেজি অংশের জন্য শব্দভান্ডার ও বাক্য গঠনের অনুশীলন প্রতিদিন অল্প অল্প করে চালিয়ে যান; একদিনে অনেক পড়ার চেয়ে নিয়মিত অল্প পড়া বেশি মনে থাকে। কম্পিউটার ও সাধারণ জ্ঞানের তথ্য ছোট নোটে সাজিয়ে রাখলে শেষ মুহূর্তের ঝালাই সহজ হয়। প্রতিটি নিয়োগ বিজ্ঞপ্তির শর্ত আলাদা হতে পারে, তাই আবেদনের আগে মূল বিজ্ঞপ্তি মনোযোগ দিয়ে পড়ুন। অনুশীলনী পরীক্ষার পর শুধু নম্বর নয়, কোন প্রশ্নে কত সময় গেল তাও বিশ্লেষণ করুন।',
    ],
    paragraphsEn: [
      'In bank recruitment exams, knowing the subjects is not enough — finishing within the time limit is the real challenge. For each subject in this list, think separately about where your time gets stuck: long mathematics calculations, large English passages, or recalling general knowledge. Learn shorter methods for the parts where time stalls, but remember that shortcuts cause mistakes when the underlying concept is not clear. Practise against the clock every day, so time pressure in the examination hall does not feel unfamiliar.',
      'For the English part, keep up a little vocabulary and sentence-structure practice daily; small regular study is remembered better than a large amount in one day. Organising computer and general knowledge facts into short notes makes last-minute revision easier. Conditions can differ in each recruitment circular, so read the original notice carefully before applying. After a practice test, analyse not only the score but also how much time each question took.',
    ],
    bulletsBn: [
      'কোন অংশে সময় আটকে যায় তা আলাদা করে চিহ্নিত করুন।',
      'প্রতিদিন ঘড়ি ধরে অনুশীলনের অভ্যাস করুন।',
      'আবেদনের আগে মূল নিয়োগ বিজ্ঞপ্তি পড়ুন।',
    ],
    bulletsEn: [
      'Identify separately where your time gets stuck.',
      'Build a daily habit of practising against the clock.',
      'Read the original recruitment circular before applying.',
    ],
  },
  bcs: {
    headingBn: 'বিষয় তালিকা থেকে দীর্ঘমেয়াদি পরিকল্পনা',
    headingEn: 'A long-term plan from the subject list',
    paragraphsBn: [
      'বিসিএস প্রস্তুতি দীর্ঘ পথ, তাই এই বিষয় তালিকাকে একবারে শেষ করার চাপ না নিয়ে ধাপে ধাপে এগোন। প্রথম ধাপে প্রতিটি বিষয়ের মূল কাঠামো বুঝুন — কোন অধ্যায়গুলো ভিত্তি তৈরি করে আর কোনগুলো পরে পড়লেও চলে। তারপর সাপ্তাহিক রুটিনে সব বিষয় ঘুরিয়ে রাখুন, যাতে একটি বিষয় শেষ করতে গিয়ে অন্যটি মাসের পর মাস বাদ না পড়ে। লিখিত পরীক্ষার কথা মাথায় রেখে শুরু থেকেই গুছিয়ে লেখার অনুশীলন রাখুন; শুধু বহুনির্বাচনীর প্রস্তুতি নিলে পরে লিখিত অংশে গিয়ে চাপ বাড়ে।',
      'প্রতিটি বিষয়ের জন্য আলাদা নোট খাতা রাখুন এবং পড়ার সময় গুরুত্বপূর্ণ তথ্য নিজের ভাষায় লিখুন — নিজের ভাষায় লেখা নোট শেষ মুহূর্তে সবচেয়ে দ্রুত ঝালাই করা যায়। আন্তর্জাতিক ও বাংলাদেশ বিষয়াবলির ক্ষেত্রে সাম্প্রতিক ঘটনার পাশাপাশি মৌলিক কাঠামো বারবার দেখুন। আবেদন ও পরীক্ষার ধাপ সম্পর্কে চূড়ান্ত তথ্য অফিসিয়াল বিজ্ঞপ্তি থেকে মিলিয়ে নিন। মাসে একবার নিজের অগ্রগতি মূল্যায়ন করুন: কোন বিষয় পরিকল্পনা অনুযায়ী এগোচ্ছে আর কোনটি পিছিয়ে আছে, তা দেখে পরের মাসের রুটিন ঠিক করুন।',
    ],
    paragraphsEn: [
      'BCS preparation is a long road, so do not pressure yourself to finish this subject list at once; move step by step. In the first stage, understand the basic structure of each subject — which chapters build the foundation and which can be read later. Then rotate every subject through your weekly routine, so finishing one subject does not leave another untouched for months. Keeping the written examination in mind, practise organised writing from the beginning; preparing only for the preliminary stage creates pressure later in the written part.',
      'Keep a separate notebook for each subject and write important information in your own words while studying — notes in your own language are the fastest to revise at the last moment. For international and Bangladesh affairs, keep reviewing the basic structure alongside recent events. Match the final information about application and examination steps against the official circular. Assess your progress once a month: see which subjects are moving according to plan and which are falling behind, then adjust the next month’s routine.',
    ],
    bulletsBn: [
      'প্রথমে প্রতিটি বিষয়ের মূল কাঠামো বুঝুন।',
      'শুরু থেকেই গুছিয়ে লেখার অনুশীলন রাখুন।',
      'মাসে একবার অগ্রগতি মূল্যায়ন করে রুটিন ঠিক করুন।',
    ],
    bulletsEn: [
      'Understand the basic structure of each subject first.',
      'Practise organised writing from the beginning.',
      'Assess progress monthly and adjust the routine.',
    ],
  },
};

// ---------------------------------------------------------------------------
// Speak guidebook pages (bn 333-347)
// ---------------------------------------------------------------------------

export const SPEAK_GUIDEBOOK_BORDERLINE_GUIDES: Record<string, ThinGuide> = {
  prepositions: {
    headingBn: 'নিজের জীবন দিয়ে অনুশীলন করুন',
    headingEn: 'Practise with your own life',
    paragraphsBn: [
      'এই নিয়ম মনে রাখার সবচেয়ে ভালো উপায় হলো নিজের চারপাশের জিনিস দিয়ে বাক্য বানানো। ঘরের ভেতরে থাকা জিনিসের জন্য একটি, টেবিল বা দেয়ালের গায়ে থাকা জিনিসের জন্য আরেকটি, আর নির্দিষ্ট একটি জায়গায় থাকার জন্য আরেকটি শব্দ ব্যবহার করে প্রতিদিন কয়েকটি বাক্য জোরে বলুন। সময়ের ক্ষেত্রেও একইভাবে ভাবুন: মাস ও বছরের মতো বড় সময়ের জন্য একটি, দিন ও তারিখের জন্য আরেকটি, আর ঘড়ির নির্দিষ্ট সময়ের জন্য আরেকটি। নিজের রুটিন দিয়ে বাক্য বানালে, যেমন কখন ঘুম থেকে ওঠেন বা কোন দিনে ক্লাস থাকে, নিয়মটি মুখস্থ না করেই অভ্যাসে পরিণত হয়।',
      'সাধারণ ভুল হলো বাংলা অনুবাদ ধরে শব্দ বসানো, কারণ বাংলায় একটি অনুসর্গ দিয়ে অনেক কাজ চললেও ইংরেজিতে জায়গা ও সময় অনুযায়ী শব্দ বদলায়। তাই অনুবাদ না করে ছবির মতো ভাবুন: জিনিসটি ভেতরে, উপরে, নাকি নির্দিষ্ট বিন্দুতে আছে। বাসে ওঠা, গাড়িতে থাকা বা পায়ে হাঁটার মতো চলাচলের ক্ষেত্রে কিছু ব্যতিক্রম আছে, সেগুলো পুরো বাক্যসহ মনে রাখুন। প্রতিদিনের কথায় এই বাক্যগুলো ব্যবহার করলেই ভুল কমে আসবে।',
    ],
    paragraphsEn: [
      'The best way to remember this rule is to build sentences about the things around you. Use one word for things inside a space, another for things on a surface such as a table or wall, and another for being at a specific place, and say a few sentences aloud every day. Think the same way about time: one word for large periods such as months and years, another for days and dates, and another for a specific time on the clock. Building sentences from your own routine, such as when you wake up or which day your class falls on, turns the rule into a habit without memorising it.',
      'A common mistake is choosing the word by translating from Bangla, because one Bangla postposition does many jobs while English changes the word according to place and time. So instead of translating, picture it: is the thing inside, on a surface, or at a specific point? Travel expressions such as getting on a bus, being in a car or going on foot have some exceptions, and those are best remembered as whole sentences. Using these sentences in daily speech is what makes the mistakes fade.',
    ],
    bulletsBn: [
      'নিজের ঘর ও রুটিন দিয়ে প্রতিদিন বাক্য বানান।',
      'অনুবাদ না করে জিনিসটি কোথায় আছে তা ছবির মতো ভাবুন।',
      'চলাচলের ব্যতিক্রমগুলো পুরো বাক্যসহ মনে রাখুন।',
    ],
    bulletsEn: [
      'Build sentences from your own room and routine every day.',
      'Picture where the thing is instead of translating.',
      'Remember travel exceptions as whole sentences.',
    ],
  },
  'making-comparisons': {
    headingBn: 'তুলনা করার সময় যেসব ভুল হয়',
    headingEn: 'Mistakes people make when comparing',
    paragraphsBn: [
      'তুলনা করতে গিয়ে সবচেয়ে সাধারণ ভুল হলো দুটি ধরন একসঙ্গে ব্যবহার করা — ছোট শব্দের শেষে তুলনামূলক প্রত্যয় যোগ করার পাশাপাশি আবার তার আগে মাত্রা বোঝানো শব্দ বসানো। মনে রাখুন, একবারে একটি পদ্ধতিই ব্যবহার হবে। আরেকটি ভুল হলো তুলনার দ্বিতীয় অংশটি বাদ দেওয়া বা ভুল শব্দ দিয়ে জোড়া দেওয়া; কার সঙ্গে বা কিসের সঙ্গে তুলনা হচ্ছে তা স্পষ্ট থাকতে হবে। সবচেয়ে বড় বা সবচেয়ে ভালো বোঝাতে গেলে তার আগে নির্দিষ্ট নির্দেশক শব্দটি বসাতে ভুলবেন না, নইলে বাক্য অসম্পূর্ণ শোনায়।',
      'অনুশীলনের জন্য নিজের পরিচিত জিনিস তুলনা করুন: দুটি শহর, দুটি বই, বা আজকের আবহাওয়া ও গতকালের আবহাওয়া। প্রতিটি তুলনায় কারণও যোগ করুন, যেমন কোনটি বড় এবং কেন তা আপনার কাছে ভালো — এতে বাক্য লম্বা ও স্বাভাবিক হয়। কিছু শব্দের তুলনামূলক রূপ পুরোপুরি আলাদা হয়, সেগুলো নিয়ম দিয়ে বানানোর চেষ্টা না করে পুরো শব্দ হিসেবে মনে রাখুন। প্রতিদিন কয়েকটি তুলনামূলক বাক্য বললেই কোন শব্দে কোন পদ্ধতি খাটে তা কানে ধরা পড়তে শুরু করবে।',
    ],
    paragraphsEn: [
      'The most common mistake in comparisons is using both methods at once — adding the comparative ending to a short word and also placing a degree word before it. Remember that only one method is used at a time. Another mistake is dropping the second part of the comparison or joining it with the wrong word; it must be clear who or what is being compared with. When you mean the biggest or the best, do not forget the definite article before it, or the sentence sounds incomplete.',
      'For practice, compare things you know: two cities, two books, or today’s weather with yesterday’s. Add a reason to each comparison, such as which one is bigger and why you prefer it — this makes sentences longer and more natural. Some words have completely different comparative forms; remember those as whole words instead of trying to build them by rule. Saying a few comparative sentences every day trains your ear to hear which method fits which word.',
    ],
    bulletsBn: [
      'একবারে একটি তুলনার পদ্ধতিই ব্যবহার করুন।',
      'কার সঙ্গে তুলনা হচ্ছে তা স্পষ্ট রাখুন।',
      'অনিয়মিত রূপগুলো পুরো শব্দ হিসেবে মনে রাখুন।',
    ],
    bulletsEn: [
      'Use only one comparison method at a time.',
      'Keep clear what is being compared with.',
      'Remember irregular forms as whole words.',
    ],
  },
  'present-continuous': {
    headingBn: 'কখন এই কাল ব্যবহার করবেন না',
    headingEn: 'When not to use this tense',
    paragraphsBn: [
      'এই কাল এখন চলমান কাজের জন্য, কিন্তু সব ক্রিয়ার ক্ষেত্রে এটি ব্যবহার হয় না। জানা, পছন্দ করা, বিশ্বাস করা বা মালিকানা বোঝানো ক্রিয়াগুলো সাধারণত চলমান রূপে বলা হয় না, কারণ এগুলো কাজ নয়, অবস্থা। আবার প্রতিদিনের অভ্যাস বা চিরন্তন সত্য বোঝাতে এই কাল ব্যবহার করলে অর্থ বদলে যায় — সেখানে সাধারণ বর্তমান কাল লাগে। তবে কাছের ভবিষ্যতের ঠিক করা পরিকল্পনা বোঝাতে এই কাল ব্যবহার করা যায়, যেমন আজ সন্ধ্যায় কারো সঙ্গে দেখা করার কথা থাকলে। কোনটি চলমান কাজ আর কোনটি অভ্যাস, এই পার্থক্য ধরতে পারলেই বেশিরভাগ ভুল দূর হয়।',
      'অনুশীলনের সহজ উপায় হলো চারপাশে যা ঘটছে তা বর্ণনা করা: কে কী করছে, বাইরে বৃষ্টি হচ্ছে কি না, আপনি এখন কী পড়ছেন। প্রতিদিন কয়েক মিনিট এভাবে বললে সহায়ক ক্রিয়া ও মূল ক্রিয়ার রূপ একসঙ্গে মুখে এসে যাবে। প্রশ্ন করার সময় সহায়ক ক্রিয়াটি সামনে আনার অভ্যাস করুন এবং না-বোধক বাক্যে তার সঙ্গে না যোগ করুন। বানানের ক্ষেত্রে কিছু ক্রিয়ার শেষ অক্ষর দ্বিগুণ হয় বা শেষের স্বরধ্বনি বদলে যায়, লেখার সময় সেদিকে খেয়াল রাখুন।',
    ],
    paragraphsEn: [
      'This tense is for actions happening now, but it is not used with every verb. Verbs of knowing, liking, believing or owning are not usually put in the continuous form, because they describe states, not actions. Using this tense for daily habits or permanent truths also changes the meaning — those need the simple present. It can, however, express a fixed plan in the near future, such as meeting someone this evening. Once you can tell a happening action from a habit, most mistakes disappear.',
      'An easy way to practise is to describe what is happening around you: who is doing what, whether it is raining outside, what you are reading now. Speaking this way for a few minutes every day brings the helping verb and the main verb form together naturally. Practise bringing the helping verb to the front in questions and adding the negative word to it in negative sentences. In spelling, some verbs double their final letter or drop a final vowel, so watch for that when writing.',
    ],
    bulletsBn: [
      'অবস্থা বোঝানো ক্রিয়ায় চলমান রূপ ব্যবহার করবেন না।',
      'অভ্যাস বোঝাতে সাধারণ বর্তমান কাল ব্যবহার করুন।',
      'চারপাশে যা ঘটছে তা প্রতিদিন বর্ণনা করুন।',
    ],
    bulletsEn: [
      'Do not use the continuous form with state verbs.',
      'Use the simple present for habits.',
      'Describe what is happening around you every day.',
    ],
  },
  'simple-past': {
    headingBn: 'গল্প বলার সময় এই কালের ব্যবহার',
    headingEn: 'Using this tense to tell a story',
    paragraphsBn: [
      'অতীতের ঘটনা বলতে গেলে এই কালই মূল ভিত্তি, আর গল্প সাজাতে সময় বোঝানো শব্দগুলো সাহায্য করে — প্রথমে, তারপর, অবশেষে জাতীয় শব্দ বাক্যের ক্রম পরিষ্কার করে। অনিয়মিত ক্রিয়াগুলোই সবচেয়ে বেশি ভুলের জায়গা, কারণ সেগুলো নিয়ম মেনে বদলায় না; প্রতিদিন অল্প কয়েকটি করে শিখে বাক্যে ব্যবহার করুন, একসঙ্গে পুরো তালিকা মুখস্থ করতে যাবেন না। প্রশ্ন ও না-বোধক বাক্যে সহায়ক ক্রিয়া এলে মূল ক্রিয়া তার সাধারণ রূপে ফিরে যায় — এই একটি নিয়ম মনে রাখলে অনেক ভুল কমে। সময় উল্লেখ থাকলে, যেমন গতকাল বা গত সপ্তাহে, বাক্যে অতীত কালই ব্যবহার করতে হয়।',
      'অনুশীলনের জন্য প্রতিদিন ঘুমানোর আগে সারাদিনের ঘটনা ইংরেজিতে বলার চেষ্টা করুন: কোথায় গেলেন, কার সঙ্গে দেখা হলো, কী খেলেন। প্রথমে বাক্য ছোট হবে, কিন্তু কয়েক সপ্তাহেই তা লম্বা ও স্বাভাবিক হয়ে উঠবে। কোনো ক্রিয়ার অতীত রূপ মনে না পড়লে থেমে না গিয়ে অন্য শব্দে বাক্য শেষ করুন, পরে সেই শব্দটি খুঁজে নোট করে রাখুন। এভাবে বলার অভ্যাসই লেখার চেয়ে দ্রুত এই কাল আয়ত্তে আনে।',
    ],
    paragraphsEn: [
      'This tense is the foundation for talking about past events, and time words help organise a story — words like first, then and finally make the order of sentences clear. Irregular verbs are where most mistakes happen, because they do not change by rule; learn a few each day and use them in sentences instead of trying to memorise the whole list at once. In questions and negative sentences, when the helping verb appears, the main verb returns to its base form — remembering this one rule removes many mistakes. When a past time is mentioned, such as yesterday or last week, the sentence must use the past tense.',
      'For practice, try describing your whole day in English before sleeping: where you went, who you met, what you ate. The sentences will be short at first, but within a few weeks they become longer and more natural. If you cannot recall a verb’s past form, do not stop; finish the sentence with another word and note the missing word down afterwards. This speaking habit masters the tense faster than writing alone.',
    ],
    bulletsBn: [
      'অনিয়মিত ক্রিয়া প্রতিদিন অল্প কয়েকটি করে শিখুন।',
      'প্রশ্নে মূল ক্রিয়া সাধারণ রূপে ফিরে যায়।',
      'প্রতিদিন সারাদিনের ঘটনা ইংরেজিতে বলুন।',
    ],
    bulletsEn: [
      'Learn irregular verbs a few at a time each day.',
      'In questions the main verb returns to its base form.',
      'Describe your whole day in English every day.',
    ],
  },
  'plans-and-future': {
    headingBn: 'পরিকল্পনা আর ভবিষ্যদ্বাণীর পার্থক্য',
    headingEn: 'The difference between plans and predictions',
    paragraphsBn: [
      'ভবিষ্যতের কথা বলার একাধিক উপায় আছে এবং কোনটি ব্যবহার করবেন তা নির্ভর করে সিদ্ধান্তটি আগে থেকে নেওয়া কি না তার ওপর। আগে থেকে ঠিক করা পরিকল্পনা বোঝাতে এক ধরনের গঠন, আর কথা বলার মুহূর্তে নেওয়া সিদ্ধান্ত বা প্রতিশ্রুতি বোঝাতে আরেক ধরনের গঠন ব্যবহার হয়। আবহাওয়া বা ফলাফল নিয়ে অনুমান করার ক্ষেত্রেও ভবিষ্যৎ রূপ আসে, তবে সেখানে নিশ্চয়তার মাত্রা বোঝাতে সম্ভবত বা হয়তো জাতীয় শব্দ যোগ করা ভালো। এই পার্থক্য না বুঝলে বাক্য ব্যাকরণগতভাবে ঠিক হলেও শুনতে অস্বাভাবিক লাগতে পারে।',
      'অনুশীলনের জন্য আগামী সপ্তাহের নিজের পরিকল্পনা ইংরেজিতে বলুন: কোথায় যাবেন, কার সঙ্গে দেখা করবেন, কী শিখবেন। তারপর হঠাৎ সিদ্ধান্তের বাক্যও অনুশীলন করুন, যেমন কেউ সাহায্য চাইলে তৎক্ষণাৎ রাজি হওয়ার বাক্য। সময় বোঝানো শব্দ, যেমন আগামীকাল বা পরের সপ্তাহে, বাক্যের শেষে বসালে অর্থ পরিষ্কার হয়। প্রতিদিন নিজের পরিকল্পনা মুখে বলার অভ্যাস করলে কোন পরিস্থিতিতে কোন গঠন খাটে তা স্বাভাবিকভাবেই ধরা পড়বে।',
    ],
    paragraphsEn: [
      'There are several ways to talk about the future, and which one you use depends on whether the decision was made in advance. One structure expresses a plan decided earlier, while another expresses a decision or promise made at the moment of speaking. Predictions about weather or results also use a future form, but adding words like probably or maybe shows how certain you are. Without understanding this difference, a sentence can be grammatically correct yet sound unnatural.',
      'For practice, describe your own plans for next week in English: where you will go, who you will meet, what you will learn. Then practise sudden-decision sentences too, such as agreeing at once when someone asks for help. Placing time words like tomorrow or next week at the end of the sentence keeps the meaning clear. Making a daily habit of speaking your plans aloud teaches you naturally which structure fits which situation.',
    ],
    bulletsBn: [
      'আগে ঠিক করা পরিকল্পনা আর হঠাৎ সিদ্ধান্ত আলাদা করে ভাবুন।',
      'অনুমানে নিশ্চয়তার মাত্রা বোঝানো শব্দ যোগ করুন।',
      'প্রতিদিন নিজের পরিকল্পনা ইংরেজিতে বলুন।',
    ],
    bulletsEn: [
      'Separate plans made in advance from sudden decisions.',
      'Add certainty words when making predictions.',
      'Speak your own plans in English every day.',
    ],
  },
};

// ---------------------------------------------------------------------------
// Dictionary hub pages (bn 334-348)
// ---------------------------------------------------------------------------

export const DICTIONARY_BORDERLINE_GUIDES: Record<string, ThinGuide> = {
  specialized: {
    headingBn: 'বিষয়ভিত্তিক শব্দ শেখার পদ্ধতি',
    headingEn: 'How to learn subject-specific words',
    paragraphsBn: [
      'বিশেষায়িত অভিধানের শব্দগুলো সাধারণ কথাবার্তায় কম আসে, কিন্তু নিজের বিষয়ের পড়া ও পরীক্ষায় এগুলোই সবচেয়ে বেশি কাজে লাগে। একবারে অনেক শব্দ মুখস্থ না করে প্রতিদিন অল্প কয়েকটি শব্দ নিন এবং প্রতিটি শব্দ দিয়ে নিজের বিষয়ের একটি বাক্য তৈরি করুন — বাক্যে ব্যবহার করা শব্দ অনেক দিন মনে থাকে। শব্দের বাংলা অর্থের পাশাপাশি তার ইংরেজি সংজ্ঞাটিও পড়ুন, কারণ পরীক্ষায় প্রশ্ন ইংরেজিতে এলে সংজ্ঞা বোঝাটাই আসল দক্ষতা। একই মূল থেকে তৈরি শব্দগুলো একসঙ্গে শিখলে একটি শিখলেই কাছাকাছি আরও কয়েকটি শব্দ চেনা হয়ে যায়।',
      'পড়ার সময় অজানা বিষয়ভিত্তিক শব্দ পেলে সঙ্গে সঙ্গে অর্থ দেখে নোট করে রাখুন, পরে খুঁজতে গেলে প্রসঙ্গ হারিয়ে যায়। নিজের বিষয়ের জন্য আলাদা শব্দের খাতা রাখুন এবং সপ্তাহে একবার পুরোনো শব্দগুলো ঝালাই করুন। কোনো শব্দের অর্থ প্রসঙ্গ অনুযায়ী বদলাতে পারে, তাই বাক্যের মধ্যে অর্থটি মিলিয়ে দেখুন। ধীরে ধীরে এই শব্দভান্ডারই বিষয়ের বই পড়া সহজ করে তোলে।',
    ],
    paragraphsEn: [
      'Words from specialised dictionaries appear rarely in everyday conversation, but they are the most useful of all in your own subject’s reading and examinations. Instead of memorising many words at once, take a few each day and build a sentence from your subject with each one — a word used in a sentence is remembered for a long time. Read the English definition alongside the Bangla meaning, because when an exam question comes in English, understanding the definition is the real skill. Learning words built from the same root together means one word learned helps you recognise several nearby words.',
      'When you meet an unknown subject word while reading, look up its meaning at once and note it down; searching later loses the context. Keep a separate word notebook for your subject and revise old words once a week. A word’s meaning can change with context, so check the meaning inside the sentence. Gradually, this vocabulary is what makes reading your subject’s books easier.',
    ],
    bulletsBn: [
      'প্রতিটি শব্দ দিয়ে নিজের বিষয়ের বাক্য তৈরি করুন।',
      'বাংলা অর্থের পাশাপাশি ইংরেজি সংজ্ঞাও পড়ুন।',
      'বিষয়ের জন্য আলাদা শব্দের খাতা রাখুন।',
    ],
    bulletsEn: [
      'Build a subject sentence with each word.',
      'Read the English definition alongside the Bangla meaning.',
      'Keep a separate word notebook for your subject.',
    ],
  },
  pronunciation: {
    headingBn: 'উচ্চারণ অনুশীলনের সঠিক উপায়',
    headingEn: 'The right way to practise pronunciation',
    paragraphsBn: [
      'উচ্চারণ শেখার ক্ষেত্রে শুধু শুনলেই হয় না, শুনে সঙ্গে সঙ্গে নিজে বলতে হয়। একটি শব্দ শুনুন, থামুন, তারপর একইভাবে বলার চেষ্টা করুন এবং নিজের উচ্চারণ রেকর্ড করে মিলিয়ে শুনুন — কোথায় পার্থক্য হচ্ছে তা নিজের কানেই ধরা পড়বে। ইংরেজিতে কিছু ধ্বনি বাংলায় নেই, সেগুলোর ক্ষেত্রে মুখের আকার ও জিহ্বার অবস্থান খেয়াল করুন। শব্দের কোন অংশে জোর পড়ে তাও গুরুত্বপূর্ণ, কারণ ভুল জায়গায় জোর দিলে পরিচিত শব্দও শ্রোতার কাছে অচেনা লাগতে পারে।',
      'একবারে অনেক শব্দ না নিয়ে প্রতিদিন অল্প কয়েকটি শব্দ ভালোভাবে অনুশীলন করুন। বাক্যের মধ্যে শব্দটি বলে অনুশীলন করলে শুধু শব্দ নয়, বাক্যের ছন্দও শেখা হয়। কাছাকাছি শোনায় এমন শব্দজোড়া আলাদা করে অনুশীলন করুন, যাতে বলার সময় একটির বদলে আরেকটি না হয়ে যায়। লজ্জা না পেয়ে জোরে বলার অভ্যাসই উচ্চারণ উন্নতির সবচেয়ে কার্যকর উপায়, কারণ মুখের পেশি অনুশীলনেই নতুন ধ্বনিতে অভ্যস্ত হয়।',
    ],
    paragraphsEn: [
      'Learning pronunciation takes more than listening — you have to listen and immediately say it yourself. Hear a word, pause, then try to say it the same way and record your own voice to compare; your own ear will catch where the difference lies. English has some sounds that Bangla does not, and for those, pay attention to the shape of your mouth and the position of your tongue. Which part of a word carries the stress also matters, because stress in the wrong place can make even a familiar word sound strange to a listener.',
      'Rather than taking many words at once, practise a few words well every day. Saying the word inside a sentence teaches not only the word but also the rhythm of the sentence. Practise pairs of similar-sounding words separately, so one does not turn into the other when you speak. The habit of speaking aloud without embarrassment is the most effective way to improve pronunciation, because the muscles of the mouth only grow used to new sounds through practice.',
    ],
    bulletsBn: [
      'শুনে সঙ্গে সঙ্গে নিজে বলুন এবং রেকর্ড করে মেলান।',
      'শব্দের কোন অংশে জোর পড়ে তা খেয়াল করুন।',
      'শব্দটি বাক্যের মধ্যে বলে অনুশীলন করুন।',
    ],
    bulletsEn: [
      'Listen, repeat at once, and compare with a recording.',
      'Notice which part of the word carries the stress.',
      'Practise the word inside a sentence.',
    ],
  },
  synonyms: {
    headingBn: 'সমার্থক শব্দ ব্যবহারে সতর্কতা',
    headingEn: 'Being careful with synonyms',
    paragraphsBn: [
      'সমার্থক শব্দ মানেই সব জায়গায় একইভাবে ব্যবহার করা যায় না — প্রতিটি শব্দের নিজস্ব মাত্রা ও প্রসঙ্গ আছে। একটি শব্দ আনুষ্ঠানিক লেখায় মানানসই হলেও বন্ধুর সঙ্গে কথায় তা অস্বাভাবিক শোনাতে পারে, আবার কোনো শব্দের অর্থ কাছাকাছি হলেও তার সঙ্গে ব্যবহৃত অন্য শব্দগুলো আলাদা হয়। তাই নতুন সমার্থক শব্দ শিখলে শুধু অর্থ নয়, একটি উদাহরণ বাক্যও দেখে নিন, যাতে বোঝা যায় শব্দটি কোথায় বসে। লেখায় একই শব্দ বারবার এলে সমার্থক শব্দ ব্যবহারে লেখা প্রাণবন্ত হয়, কিন্তু জোর করে কঠিন শব্দ বসালে অর্থ অস্পষ্ট হয়ে যায়।',
      'শব্দ শেখার সময় বিপরীত শব্দটিও একসঙ্গে শিখুন, এতে দুটোই মনে রাখা সহজ হয় এবং অর্থের সীমানা পরিষ্কার হয়। পরীক্ষার জন্য সমার্থক শব্দ মুখস্থ করার পাশাপাশি বাক্যে প্রয়োগের অনুশীলন করুন, কারণ শুধু অর্থ জানলেই সঠিক জায়গায় ব্যবহার করা যায় না। নিজের লেখা আবার পড়ার সময় দেখুন কোন শব্দটি বদলালে বাক্য আরও স্পষ্ট হয়। ধীরে ধীরে এই অভ্যাসই শব্দভান্ডারকে সক্রিয় করে তোলে।',
    ],
    paragraphsEn: [
      'Synonyms cannot be used interchangeably everywhere — each word has its own degree and context. A word that fits formal writing may sound unnatural in conversation with a friend, and even when meanings are close, the words that accompany each one differ. So when you learn a new synonym, look at an example sentence as well as the meaning, to see where the word belongs. Using synonyms when the same word repeats makes writing livelier, but forcing in a difficult word makes the meaning unclear.',
      'Learn the opposite word at the same time as a new word; both are easier to remember and the boundary of the meaning becomes clear. For examinations, practise using synonyms in sentences alongside memorising meanings, because knowing a meaning alone does not mean you can use it in the right place. When re-reading your own writing, see which word change would make a sentence clearer. Gradually, this habit turns vocabulary into something active.',
    ],
    bulletsBn: [
      'শব্দের অর্থের পাশাপাশি উদাহরণ বাক্যও দেখুন।',
      'বিপরীত শব্দ একসঙ্গে শিখুন।',
      'জোর করে কঠিন শব্দ বসাবেন না।',
    ],
    bulletsEn: [
      'Look at an example sentence alongside the meaning.',
      'Learn the opposite word at the same time.',
      'Do not force difficult words into writing.',
    ],
  },
  'word-of-the-day': {
    headingBn: 'প্রতিদিনের শব্দ দিয়ে অভ্যাস গড়া',
    headingEn: 'Building a habit from the daily word',
    paragraphsBn: [
      'প্রতিদিন একটি করে নতুন শব্দ শেখা ছোট মনে হলেও বছর শেষে তা বড় শব্দভান্ডারে পরিণত হয়, যদি শব্দগুলো শুধু দেখে না গিয়ে ব্যবহার করা হয়। আজকের শব্দটি দিয়ে নিজের জীবনের সঙ্গে মিলিয়ে একটি বাক্য তৈরি করুন এবং দিনের মধ্যে অন্তত একবার কথায় বা লেখায় ব্যবহারের চেষ্টা করুন। শব্দটির উচ্চারণ শুনে জোরে বলুন, কারণ শুধু চোখে পড়া শব্দ বলার সময় মুখে আসে না। আগের দিনগুলোর শব্দ মাঝে মাঝে ফিরে দেখুন — যেগুলো ভুলে গেছেন, সেগুলো দিয়ে আবার বাক্য বানান।',
      'শব্দের খাতায় তারিখসহ শব্দ, অর্থ ও নিজের তৈরি বাক্য লিখে রাখলে নিজের অগ্রগতি চোখে দেখা যায় এবং ঝালাই সহজ হয়। কোনো শব্দ আপনার বিষয় বা কাজের সঙ্গে সম্পর্কিত হলে সেটিকে আলাদা করে চিহ্নিত করুন, সেগুলো বেশি কাজে লাগবে। একদিন বাদ পড়লে হতাশ না হয়ে পরের দিন থেকে আবার শুরু করুন; ধারাবাহিকতাই এখানে আসল শক্তি। ছোট এই অভ্যাসই ধীরে ধীরে পড়া ও লেখা দুটোই সহজ করে তোলে।',
    ],
    paragraphsEn: [
      'Learning one new word a day seems small, but by the end of a year it becomes a large vocabulary — provided the words are used, not merely looked at. Build a sentence with today’s word connected to your own life, and try to use it at least once during the day in speech or writing. Listen to its pronunciation and say it aloud, because a word only read with the eyes does not come to the mouth when speaking. Look back at previous days’ words from time to time, and build new sentences with the ones you have forgotten.',
      'Writing the word, its meaning and your own sentence in a notebook with the date makes your progress visible and revision easy. If a word relates to your subject or work, mark it separately, because those will be the most useful. If a day is missed, do not be discouraged; simply start again the next day, because consistency is the real strength here. This small habit gradually makes both reading and writing easier.',
    ],
    bulletsBn: [
      'আজকের শব্দ দিয়ে নিজের জীবনের বাক্য তৈরি করুন।',
      'উচ্চারণ শুনে জোরে বলুন।',
      'আগের শব্দগুলো মাঝে মাঝে ফিরে দেখুন।',
    ],
    bulletsEn: [
      'Build a sentence from your own life with today’s word.',
      'Listen to the pronunciation and say it aloud.',
      'Look back at earlier words from time to time.',
    ],
  },
};

// ---------------------------------------------------------------------------
// Admission unit pages (bn 336-349)
// ---------------------------------------------------------------------------

export const ADMISSION_BORDERLINE_GUIDES: Record<string, ThinGuide> = {
  'gst/a': {
    headingBn: 'GST এ ইউনিটের প্রস্তুতি সাজানোর পরামর্শ',
    headingEn: 'Planning your GST A unit preparation',
    paragraphsBn: [
      'বিজ্ঞান শাখার এই ইউনিটে পদার্থ, রসায়ন, জীববিজ্ঞান ও গণিতের ভিত্তি একসঙ্গে ধরে রাখতে হয়, তাই কোনো একটি বিষয়ে বেশি সময় দিয়ে অন্যটি বাদ দেওয়া ঝুঁকিপূর্ণ। এই পাতার বিষয় ও নম্বরের কাঠামো দেখে সাপ্তাহিক রুটিন ভাগ করুন এবং প্রতিটি বিষয়ের জন্য নির্দিষ্ট দিন রাখুন। জীববিজ্ঞানের ক্ষেত্রে চিত্র ও পরিভাষা ভালোভাবে আয়ত্ত করুন, রসায়নে বিক্রিয়া ও সূত্রের ধারাবাহিকতা বুঝে পড়ুন, আর গণিত ও পদার্থে প্রতিদিন সমস্যা সমাধানের অভ্যাস রাখুন। শুধু পড়ে গেলে পরীক্ষার হলে গতি আসে না।',
      'গুচ্ছভিত্তিক ভর্তিতে আবেদন, বিশ্ববিদ্যালয় পছন্দ ও মেধাক্রমের ধাপগুলো ভালোভাবে বোঝা জরুরি, তাই অফিসিয়াল বিজ্ঞপ্তি মনোযোগ দিয়ে পড়ুন এবং কোনো ধাপ নিয়ে সন্দেহ থাকলে মূল বিজ্ঞপ্তির ভাষাকেই চূড়ান্ত ধরুন। মডেল টেস্ট দেওয়ার পর ভুল প্রশ্নগুলোর বিষয় লিখে রাখুন এবং পরের সপ্তাহের পড়ায় সেগুলোকে অগ্রাধিকার দিন। প্রস্তুতির শেষ দিকে নতুন অধ্যায় ধরার বদলে ভুলের নোট ও আগের পড়া ঝালাই করাই বেশি ফল দেয়।',
    ],
    paragraphsEn: [
      'In this science unit, the foundations of physics, chemistry, biology and mathematics must be held together, so giving too much time to one subject and dropping another is risky. Use the subject and marks structure on this page to divide your weekly routine and keep fixed days for each subject. For biology, master diagrams and terminology; for chemistry, study reactions and formulas as connected sequences; and for mathematics and physics, keep a daily habit of solving problems. Only reading does not build speed for the examination hall.',
      'In cluster admission it is essential to understand the steps of application, university choice and merit position, so read the official circular carefully and treat its wording as final whenever a step seems unclear. After a model test, write down the topics behind your wrong answers and give them priority in the following week of study. Near the end of preparation, revising mistake notes and earlier study gives more return than starting new chapters.',
    ],
    bulletsBn: [
      'সাপ্তাহিক রুটিনে সব বিষয়ের নির্দিষ্ট দিন রাখুন।',
      'গণিত ও পদার্থে প্রতিদিন সমস্যা সমাধান করুন।',
      'আবেদনের ধাপ মূল বিজ্ঞপ্তি থেকে বুঝে নিন।',
    ],
    bulletsEn: [
      'Keep fixed days for every subject in the weekly routine.',
      'Solve mathematics and physics problems daily.',
      'Understand the application steps from the original circular.',
    ],
  },
  'medical/bds': {
    headingBn: 'ডেন্টাল ভর্তি প্রস্তুতিতে যা মনে রাখবেন',
    headingEn: 'What to remember in dental admission preparation',
    paragraphsBn: [
      'ডেন্টাল ভর্তির প্রস্তুতিতে জীববিজ্ঞানের দখল সবচেয়ে গুরুত্বপূর্ণ, তবে পদার্থ, রসায়ন, ইংরেজি ও সাধারণ জ্ঞানেও অবহেলা করা যাবে না, কারণ মোট নম্বরেই মেধাক্রম নির্ধারিত হয়। এই পাতার বিষয় ও নম্বরের কাঠামো অনুযায়ী পড়ার সময় ভাগ করুন এবং দুর্বল বিষয়ের জন্য বাড়তি সময় রাখুন। জীববিজ্ঞানের চিত্রভিত্তিক প্রশ্নের জন্য ডায়াগ্রাম আঁকা ও চিহ্নিত করার অনুশীলন করুন, আর পরিভাষাগুলো অর্থসহ শিখুন। রসায়নের সূত্র ও বিক্রিয়া নিজের ভাষায় লিখে রাখলে শেষ মুহূর্তের ঝালাই সহজ হয়।',
      'আবেদন ও ভর্তির সব ধাপের চূড়ান্ত তথ্য এই পাতায় উল্লেখিত অফিসিয়াল উৎস থেকে মিলিয়ে নিন, কারণ শর্ত ও সময়সূচি প্রতি শিক্ষাবর্ষে বদলাতে পারে। নিয়মিত মডেল টেস্টে বসলে সময় ব্যবস্থাপনার অভ্যাস তৈরি হয়, আর প্রতিটি টেস্টের ভুল বিশ্লেষণ করলে পরের প্রস্তুতি আরও নির্ভুল হয়। পরীক্ষার হলে কোনো প্রশ্নে আটকে গেলে সেখানে সময় নষ্ট না করে এগিয়ে যান এবং শেষে সময় থাকলে ফিরে আসুন — এই কৌশল মডেল টেস্টেই অনুশীলন করা যায়।',
    ],
    paragraphsEn: [
      'In dental admission preparation, command of biology matters most, but physics, chemistry, English and general knowledge cannot be neglected either, because merit position is decided by the total score. Divide your study time according to the subject and marks structure on this page and keep extra time for your weakest subject. For diagram-based biology questions, practise drawing and labelling, and learn terminology together with its meaning. Writing chemistry formulas and reactions in your own words makes last-minute revision easier.',
      'Confirm every step of application and admission against the official source named on this page, because conditions and schedules can change from one session to the next. Sitting model tests regularly builds time-management habits, and analysing the mistakes from each test makes the next round of preparation more precise. In the examination hall, when a question stalls you, move on instead of wasting time there and return at the end if time remains — this strategy can be practised in model tests.',
    ],
    bulletsBn: [
      'জীববিজ্ঞানের পাশাপাশি অন্য বিষয়েও অবহেলা করবেন না।',
      'ডায়াগ্রাম আঁকা ও চিহ্নিত করা অনুশীলন করুন।',
      'আটকে গেলে এগিয়ে যান, শেষে ফিরে আসুন।',
    ],
    bulletsEn: [
      'Do not neglect other subjects alongside biology.',
      'Practise drawing and labelling diagrams.',
      'Move on when stuck and return at the end.',
    ],
  },
  'engineering/ckruet': {
    headingBn: 'আলাদা পরীক্ষার জন্য প্রস্তুতি কীভাবে সাজাবেন',
    headingEn: 'How to arrange preparation for the separate tests',
    paragraphsBn: [
      'সম্মিলিত পরীক্ষা না থাকায় এখন প্রতিটি বিশ্ববিদ্যালয়ের আবেদন, সময়সূচি ও শর্ত আলাদা করে খেয়াল রাখতে হয়। কোন কোন বিশ্ববিদ্যালয়ে আবেদন করবেন তা আগেই ঠিক করে প্রতিটির বিজ্ঞপ্তি আলাদা ফাইলে রাখুন এবং গুরুত্বপূর্ণ তারিখগুলো ক্যালেন্ডারে লিখে রাখুন, যাতে একটির শেষ তারিখ অন্যটির সঙ্গে গুলিয়ে না যায়। প্রস্তুতির ক্ষেত্রে মূল বিজ্ঞান বিষয়গুলোর ভিত্তি সবার জন্য একই, তাই একটি শক্ত প্রস্তুতিই সব পরীক্ষায় কাজে লাগে; তবে প্রতিটি পরীক্ষার ধরন ও বিষয়ের ওজন আলাদা হতে পারে বলে বিজ্ঞপ্তি দেখে শেষ দিকের পড়া সাজান।',
      'একাধিক পরীক্ষা কাছাকাছি সময়ে হলে ভ্রমণ ও থাকার পরিকল্পনাও আগে থেকে ভাবুন, যাতে পরীক্ষার আগের দিন তাড়াহুড়ো না হয়। প্রবেশপত্র ও প্রয়োজনীয় কাগজপত্র প্রতিটি পরীক্ষার জন্য আলাদা করে গুছিয়ে রাখুন। কোনো তথ্য নিয়ে সন্দেহ থাকলে সংশ্লিষ্ট বিশ্ববিদ্যালয়ের অফিসিয়াল বিজ্ঞপ্তির ভাষাকেই চূড়ান্ত ধরুন। প্রস্তুতির শেষ পর্যায়ে নতুন বই ধরার বদলে ভুলের নোট ঝালাই করাই বেশি ফল দেয়।',
    ],
    paragraphsEn: [
      'Because there is no longer a combined test, the application, schedule and conditions of each university must now be tracked separately. Decide in advance which universities you will apply to, keep each circular in a separate file, and write the important dates in a calendar so one deadline is not confused with another. For preparation, the foundation in the core science subjects is the same for all, so one strong preparation serves every test; but each test’s pattern and subject weighting may differ, so arrange the final phase of study after reading each circular.',
      'If several tests fall close together, plan travel and accommodation in advance as well, so there is no rush on the day before a test. Keep the admit card and required documents organised separately for each test. Where any information seems unclear, treat the wording of the relevant university’s official circular as final. In the last phase of preparation, revising mistake notes gives more return than starting a new book.',
    ],
    bulletsBn: [
      'প্রতিটি বিশ্ববিদ্যালয়ের বিজ্ঞপ্তি আলাদা করে রাখুন।',
      'গুরুত্বপূর্ণ তারিখ ক্যালেন্ডারে লিখে রাখুন।',
      'প্রতিটি পরীক্ষার কাগজপত্র আলাদা করে গুছিয়ে রাখুন।',
    ],
    bulletsEn: [
      'Keep each university’s circular separately.',
      'Write important dates in a calendar.',
      'Organise documents separately for each test.',
    ],
  },
  'engineering/kuet': {
    headingBn: 'KUET প্রস্তুতিতে এই পাতাটি যেভাবে ব্যবহার করবেন',
    headingEn: 'How to use this page in your KUET preparation',
    paragraphsBn: [
      'এই পাতার বিষয় ও নম্বর-বণ্টনের তথ্য দিয়ে প্রথমে নিজের শক্তি ও দুর্বলতা আলাদা করুন। যে বিষয়ে ভিত্তি দুর্বল, সেখানে সরাসরি কঠিন সমস্যায় না গিয়ে আগে পাঠ্যবইয়ের ধারণা পরিষ্কার করুন, তারপর ধাপে ধাপে জটিল প্রশ্নে যান। প্রতিদিনের পড়ায় লেখার অনুশীলন রাখুন, কারণ পরীক্ষার হলে শুধু জানা থাকলেই হয় না — নির্ধারিত সময়ে পরিষ্কারভাবে উপস্থাপন করাও সমান জরুরি। গণিত ও পদার্থে গতি বাড়াতে সময় ধরে সমস্যা সমাধানের অভ্যাস করুন।',
      'আবেদন ও পরীক্ষা সংক্রান্ত যেকোনো সিদ্ধান্তের আগে এই পাতায় উল্লেখিত উৎস থেকে সর্বশেষ বিজ্ঞপ্তি মিলিয়ে নিন, কারণ শর্ত ও সময়সূচি প্রতি শিক্ষাবর্ষে বদলাতে পারে। প্রস্তুতির শেষ দিকে নতুন অধ্যায় ধরার বদলে আগের ভুলগুলো পুনরায় দেখা বেশি কাজে দেয়: কোন ধরনের প্রশ্নে বারবার ভুল হচ্ছে তা খাতায় লিখে রাখলে শেষ মুহূর্তের রিভিশন অনেক বেশি লক্ষ্যভিত্তিক হয়। পরীক্ষার আগের দিন নতুন কিছু না পড়ে হালকা ঝালাই ও বিশ্রামে মন দিন।',
    ],
    paragraphsEn: [
      'Start by using the subjects and marks information on this page to separate your strengths from your weak areas. Where the foundation is shaky, clear the textbook concept first instead of jumping straight to hard problems, and only then move to more complex questions. Keep written practice in your daily routine, because in the examination hall knowing is not enough — presenting the answer clearly within the time limit matters just as much. To build speed in mathematics and physics, practise solving problems against the clock.',
      'Before any decision about applying or sitting the test, check the latest circular from the source named on this page, since conditions and schedules can change from one session to the next. Near the end of preparation, revisiting earlier mistakes usually pays off more than starting new chapters: note down the kinds of questions you keep getting wrong, and your final revision becomes far more focused. On the day before the test, avoid new material and focus on light revision and rest.',
    ],
    bulletsBn: [
      'দুর্বল বিষয়ে আগে ধারণা পরিষ্কার করুন।',
      'সময় ধরে সমস্যা সমাধানের অভ্যাস করুন।',
      'আবেদনের আগে মূল বিজ্ঞপ্তির সঙ্গে শর্ত মিলিয়ে নিন।',
    ],
    bulletsEn: [
      'Clear the concept in weak subjects first.',
      'Practise solving problems against the clock.',
      'Match conditions against the original circular before applying.',
    ],
  },
};

// ---------------------------------------------------------------------------
// Opportunity detail pages (bn 332-342)
// ---------------------------------------------------------------------------

export const OPPORTUNITY_BORDERLINE_GUIDES: Record<string, ThinGuide> = {
  upwork: {
    headingBn: 'শুরু করার আগে যা ভাববেন',
    headingEn: 'What to think about before starting',
    paragraphsBn: [
      'ফ্রিল্যান্স মার্কেটপ্লেসে সাফল্য শুধু প্রোফাইল খোলার ওপর নির্ভর করে না; কোন দক্ষতা বিক্রি করবেন তা স্পষ্ট থাকতে হয়। একটি নির্দিষ্ট ক্ষেত্র বেছে নিয়ে সেই কাজের নমুনা তৈরি করুন, যাতে ক্লায়েন্ট আপনার কাজের মান নিজে দেখে সিদ্ধান্ত নিতে পারেন। প্রস্তাব পাঠানোর সময় কাজের বিবরণ মনোযোগ দিয়ে পড়ুন এবং ক্লায়েন্টের সমস্যার উত্তর দিয়ে প্রস্তাব লিখুন — সবার কাছে একই লেখা পাঠালে সাড়া কম আসে। শুরুতে ছোট কাজ ভালোভাবে শেষ করলে পর্যালোচনা জমে এবং পরের কাজ পাওয়া সহজ হয়।',
      'প্রতারণা থেকে সাবধান থাকুন: প্ল্যাটফর্মের বাইরে যোগাযোগ বা পেমেন্টের প্রস্তাব এলে তা এড়িয়ে চলুন, কারণ বাইরে গেলে প্ল্যাটফর্মের সুরক্ষা থাকে না। কাজ শুরুর আগে কাজের পরিধি, সময় ও মূল্য লিখিতভাবে স্পষ্ট করে নিন। আয়ের কোনো নিশ্চয়তা নেই, তাই পড়াশোনা বা মূল কাজের পাশাপাশি সময় ভাগ করে ধীরে ধীরে এগোনোই বুদ্ধিমানের কাজ। নিজের দক্ষতা বাড়ানোর পাশাপাশি ইংরেজিতে যোগাযোগের অনুশীলনও চালিয়ে যান।',
    ],
    paragraphsEn: [
      'Success on a freelance marketplace does not depend only on opening a profile; you need to be clear about which skill you are selling. Choose one specific field and prepare samples of that work, so clients can judge the quality themselves before deciding. When sending a proposal, read the job description carefully and write the proposal as an answer to the client’s problem — sending the same text to everyone brings fewer responses. Finishing small jobs well at the beginning builds reviews and makes the next job easier to win.',
      'Stay alert to fraud: avoid proposals to communicate or take payment outside the platform, because outside it the platform’s protection no longer applies. Before starting work, make the scope, timeline and price clear in writing. There is no guarantee of income, so dividing your time alongside study or your main work and progressing gradually is the sensible approach. Alongside building your skill, keep practising communication in English.',
    ],
    bulletsBn: [
      'একটি নির্দিষ্ট ক্ষেত্রের কাজের নমুনা তৈরি করুন।',
      'প্ল্যাটফর্মের বাইরে পেমেন্টের প্রস্তাব এড়িয়ে চলুন।',
      'কাজের পরিধি ও মূল্য আগে লিখিতভাবে স্পষ্ট করুন।',
    ],
    bulletsEn: [
      'Prepare work samples in one specific field.',
      'Avoid offers of payment outside the platform.',
      'Make scope and price clear in writing beforehand.',
    ],
  },
  'google-skillshop': {
    headingBn: 'কোর্স বেছে নেওয়া ও সার্টিফিকেশনের প্রস্তুতি',
    headingEn: 'Choosing courses and preparing for certification',
    paragraphsBn: [
      'সব কোর্স একসঙ্গে শুরু না করে নিজের লক্ষ্যের সঙ্গে মেলে এমন একটি ক্ষেত্র বেছে নিন — বিজ্ঞাপন, বিশ্লেষণ বা অন্য কোনো পণ্য — এবং সেটি শেষ করে তারপর পরেরটিতে যান। পাঠ দেখার পাশাপাশি নোট নিন, কারণ সার্টিফিকেশন পরীক্ষায় ধারণা বোঝাটাই যাচাই হয়, শুধু ভিডিও দেখা নয়। শেখা বিষয় নিজের বা পরিচিত কারো ছোট প্রকল্পে প্রয়োগ করে দেখলে ধারণা পাকা হয় এবং সাক্ষাৎকারে উদাহরণ দিয়ে বলা যায়। পরীক্ষার আগে অনুশীলনী প্রশ্নগুলো আবার দেখুন এবং যেখানে ভুল হচ্ছে সেই পাঠে ফিরে যান।',
      'সার্টিফিকেট পাওয়ার পর তা নিজের প্রোফাইলে যোগ করুন এবং কোন দক্ষতা অর্জন করেছেন তা স্পষ্ট করে লিখুন। মনে রাখবেন, সার্টিফিকেটের মেয়াদ থাকতে পারে, তাই হালনাগাদ রাখার তারিখ খেয়াল রাখুন এবং পণ্যের নতুন সংস্করণ এলে সংশ্লিষ্ট পাঠ আবার দেখুন। শুধু সার্টিফিকেট জমানো লক্ষ্য না রেখে প্রতিটি কোর্স থেকে একটি বাস্তব কাজ শেখার চেষ্টা করুন। কোন কোর্স আপনার জন্য প্রযোজ্য তা অফিসিয়াল পাতা থেকে যাচাই করে নিন, কারণ কোর্সের তালিকা বদলাতে পারে।',
    ],
    paragraphsEn: [
      'Instead of starting every course at once, choose one field that matches your goal — advertising, analytics or another product — finish it, and only then move to the next. Take notes while watching the lessons, because the certification exam tests understanding of concepts, not merely having watched videos. Applying what you learn to a small project of your own or someone you know firms up the concepts and gives you examples to describe in interviews. Before the exam, revisit the practice questions and return to the lessons where you are making mistakes.',
      'After earning a certificate, add it to your profile and state clearly which skill you have gained. Remember that certificates may have an expiry, so keep track of renewal dates and revisit the relevant lessons when a product changes. Rather than only collecting certificates, try to learn one practical task from each course. Verify which courses apply to you from the official page, because the course list can change.',
    ],
    bulletsBn: [
      'একটি ক্ষেত্র বেছে নিয়ে শেষ করে তারপর পরেরটিতে যান।',
      'শেখা বিষয় ছোট প্রকল্পে প্রয়োগ করে দেখুন।',
      'সার্টিফিকেটের মেয়াদ খেয়াল রাখুন।',
    ],
    bulletsEn: [
      'Choose one field, finish it, then move to the next.',
      'Apply what you learn to a small project.',
      'Keep track of certificate expiry dates.',
    ],
  },
  'kaggle-learn': {
    headingBn: 'কোন ক্রমে কোর্সগুলো করবেন',
    headingEn: 'In what order to take the courses',
    paragraphsBn: [
      'একেবারে শুরু থেকে শিখলে প্রথমে প্রোগ্রামিংয়ের ভিত্তি তৈরি করুন, তারপর ডেটা নিয়ে কাজ করার কোর্সে যান, এবং তারপর মেশিন লার্নিংয়ের দিকে এগোন — এই ক্রমে প্রতিটি ধাপ পরের ধাপকে সহজ করে। প্রতিটি পাঠের অনুশীলনী নিজে হাতে করে শেষ করুন, শুধু সমাধান দেখে গেলে ধারণা পাকা হয় না। ভুল হলে ত্রুটির বার্তা মনোযোগ দিয়ে পড়ুন; কোন লাইনে সমস্যা তা বোঝার অভ্যাসই প্রোগ্রামিং শেখার আসল অংশ। প্রতিদিন অল্প সময় নিয়মিত দিলে কয়েক সপ্তাহেই অগ্রগতি চোখে পড়বে।',
      'কোর্স শেষের সার্টিফিকেটের পাশাপাশি শেখা বিষয় দিয়ে ছোট একটি প্রকল্প তৈরি করুন, যেমন নিজের আগ্রহের কোনো ডেটা বিশ্লেষণ করে ফলাফল সাজানো। এতে শেখা ধারণা মনে থাকে এবং পরে কাজের আবেদনে দেখানোর মতো কিছু তৈরি হয়। কোনো ধারণা কঠিন লাগলে আগের পাঠে ফিরে যান, তাড়াহুড়ো করে এগিয়ে গেলে পরের ধাপগুলো আরও কঠিন লাগে। কোর্সের তালিকা ও শর্ত বদলাতে পারে, তাই শুরু করার আগে অফিসিয়াল পাতা থেকে হালনাগাদ তথ্য দেখে নিন।',
    ],
    paragraphsEn: [
      'If you are learning from the very beginning, first build the programming foundation, then move to courses about working with data, and only then proceed towards machine learning — in this order each step makes the next one easier. Complete every lesson’s exercises with your own hands; only reading the solutions does not firm up the concepts. When something goes wrong, read the error message carefully; learning to understand which line has the problem is the real part of learning to programme. Giving a little time regularly every day makes progress visible within a few weeks.',
      'Alongside the completion certificate, build a small project with what you have learned, such as analysing data you are interested in and presenting the results. This keeps the concepts in memory and creates something to show in later job applications. If a concept feels difficult, go back to the earlier lesson; rushing ahead makes the following steps harder still. The course list and conditions can change, so check the current information on the official page before starting.',
    ],
    bulletsBn: [
      'ভিত্তি থেকে ধাপে ধাপে এগোন।',
      'অনুশীলনী নিজে হাতে করে শেষ করুন।',
      'শেখা বিষয় দিয়ে ছোট একটি প্রকল্প তৈরি করুন।',
    ],
    bulletsEn: [
      'Progress step by step from the foundation.',
      'Complete exercises with your own hands.',
      'Build a small project with what you learn.',
    ],
  },
};

// ---------------------------------------------------------------------------
// Single borderline pages: editorial policy (bn 311), pricing
// (bn 333), word scramble game (bn 335)
// ---------------------------------------------------------------------------

export const EDITORIAL_POLICY_BORDERLINE_GUIDE: ThinGuide = {
  headingBn: 'পাঠক হিসেবে এই নীতি কীভাবে কাজে লাগাবেন',
  headingEn: 'How readers can use this policy',
  paragraphsBn: [
    'তারিখভিত্তিক তথ্যের ক্ষেত্রে পাতায় দেওয়া উৎস ও তারিখ দেখে নিন, কারণ বিজ্ঞপ্তি, ফি বা সময়সূচি বদলে গেলে পুরোনো তথ্য আর প্রযোজ্য নাও থাকতে পারে। ভর্তি, চাকরি বা সরকারি সেবার মতো গুরুত্বপূর্ণ সিদ্ধান্তের আগে সংশ্লিষ্ট কর্তৃপক্ষের সর্বশেষ বিজ্ঞপ্তির সঙ্গে তথ্য মিলিয়ে নেওয়াই নিরাপদ, এবং কোনো অমিল দেখলে মূল বিজ্ঞপ্তির ভাষাকেই চূড়ান্ত ধরুন। অনুশীলনী প্রশ্নের ক্ষেত্রে নিজের পাঠ্যবইয়ের সঙ্গে মিলিয়ে পড়ুন, যাতে ধারণা পরিষ্কার হয় এবং ভুল থাকলে তা ধরা পড়ে।',
    'ভুল খুঁজে পেলে কোন পাতায়, কোন অংশে এবং সঠিক তথ্য কী হওয়া উচিত তা জানালে সংশোধন দ্রুত করা যায়। মতামত বা পরামর্শের ক্ষেত্রেও একইভাবে নির্দিষ্ট করে লিখুন, যাতে বিষয়টি খুঁজে বের করা সহজ হয়। এই নীতির কোনো অংশ বদলালে হালনাগাদের তারিখ পাতার ওপরে জানানো হয়, তাই মাঝে মাঝে তারিখটি দেখে নিলে বুঝতে পারবেন নীতিতে নতুন কিছু যোগ হয়েছে কি না। পাঠকের জানানো ভুলই বিষয়বস্তুর মান উন্নত করার সবচেয়ে কার্যকর উপায়গুলোর একটি।',
  ],
  paragraphsEn: [
    'For date-sensitive information, check the source and date given on the page, because when a circular, fee or schedule changes, older information may no longer apply. Before an important decision about admission, employment or a government service, matching the information against the relevant authority’s latest circular is the safe approach, and where there is any mismatch, treat the wording of the original circular as final. For practice questions, study alongside your own textbook so concepts become clear and any mistake is caught.',
    'If you find a mistake, stating which page, which part, and what the correct information should be makes correction faster. The same applies to opinions or suggestions: write specifically so the matter is easy to locate. When any part of this policy changes, the update date is shown at the top of the page, so checking that date from time to time tells you whether something new has been added. Mistakes reported by readers are one of the most effective ways the quality of the content improves.',
  ],
  bulletsBn: [
    'তারিখভিত্তিক তথ্যে উৎস ও তারিখ দেখে নিন।',
    'গুরুত্বপূর্ণ সিদ্ধান্তে মূল বিজ্ঞপ্তির সঙ্গে মিলিয়ে নিন।',
    'ভুল পেলে পাতা ও অংশ নির্দিষ্ট করে জানান।',
  ],
  bulletsEn: [
    'Check the source and date for date-sensitive information.',
    'Match important decisions against the original circular.',
    'Report mistakes with the page and part specified.',
  ],
};

export const PRICING_BORDERLINE_GUIDE: ThinGuide = {
  headingBn: 'কোন প্যাকেজ আপনার জন্য উপযুক্ত',
  headingEn: 'Which package suits you',
  paragraphsBn: [
    'প্যাকেজ বেছে নেওয়ার আগে ভাবুন আপনি কত ঘন ঘন প্রশ্নপত্র তৈরি করবেন। মাঝে মাঝে একটি-দুটি পেপার লাগলে ছোট প্যাকেজই যথেষ্ট হতে পারে, আর নিয়মিত ক্লাস বা কোচিংয়ের জন্য পেপার তৈরি করলে বড় প্যাকেজে খরচ সাশ্রয় হয়। প্রতিষ্ঠানের লোগো ও পরিষ্কার ছাপার মান দরকার হলে সেই সুবিধা আছে এমন প্যাকেজ দেখুন, আর উত্তরপত্র আলাদা করে লাগবে কি না তাও আগে ঠিক করুন। নিজে বানাবেন নাকি তৈরি করে নেবেন, এই সিদ্ধান্তও খরচ ও সময় দুটোকেই প্রভাবিত করে।',
    'পেমেন্টের আগে প্যাকেজের নাম ও মূল্য আবার মিলিয়ে নিন এবং পেমেন্টের প্রমাণ নিজের কাছে সংরক্ষণ করুন, যাতে পরে কোনো প্রশ্ন উঠলে দেখানো যায়। কোনো বিষয়ে দ্বিধা থাকলে পেমেন্টের আগেই জিজ্ঞাসা করে নিন, পরে বদলানোর চেয়ে আগে নিশ্চিত হওয়া সহজ। ফ্রি সুবিধা দিয়ে প্রথমে নিজে চেষ্টা করে দেখলে বুঝতে পারবেন আপনার আসলে কোন সুবিধাগুলো দরকার। প্রয়োজন অনুযায়ী বেছে নিলে অপ্রয়োজনীয় খরচ এড়ানো যায়।',
  ],
  paragraphsEn: [
    'Before choosing a package, think about how often you will create question papers. If you need a paper only occasionally, a small package may be enough, while regularly preparing papers for classes or coaching makes a larger package more economical. If you need your institution’s logo and clean print quality, look for a package that includes those, and decide in advance whether you need a separate answer key. Whether you make the paper yourself or have it made for you also affects both cost and time.',
    'Before paying, match the package name and price once more and keep proof of payment with you, so it can be shown if any question arises later. If anything is unclear, ask before paying; confirming beforehand is easier than changing afterwards. Trying the free facility first shows you which features you actually need. Choosing according to need avoids unnecessary expense.',
  ],
  bulletsBn: [
    'কত ঘন ঘন পেপার লাগবে তা আগে ভাবুন।',
    'পেমেন্টের আগে প্যাকেজ ও মূল্য মিলিয়ে নিন।',
    'ফ্রি সুবিধা দিয়ে প্রথমে চেষ্টা করে দেখুন।',
  ],
  bulletsEn: [
    'Think first about how often you need papers.',
    'Match the package and price before paying.',
    'Try the free facility first.',
  ],
};

export const WORD_SCRAMBLE_BORDERLINE_GUIDE: ThinGuide = {
  headingBn: 'শব্দভান্ডার বাড়াতে এই খেলার ব্যবহার',
  headingEn: 'Using this game to grow vocabulary',
  paragraphsBn: [
    'এই খেলাটি শুধু বিনোদন নয়, ইংরেজি শব্দের গঠন চেনার অনুশীলনও বটে। অক্ষরগুলো দেখে প্রথমে স্বরবর্ণ খুঁজুন, তারপর পরিচিত শুরু বা শেষের অংশ মেলানোর চেষ্টা করুন — অনেক শব্দের শেষে একই ধরনের অংশ থাকে, সেটি চিনলে বাকি অক্ষর সাজানো সহজ হয়। আটকে গেলে অক্ষরগুলো মনে মনে অন্য ক্রমে সাজিয়ে দেখুন, প্রায়ই শব্দটি হঠাৎ চোখে পড়ে যায়। যে শব্দটি ধরতে পারলেন না, খেলা শেষে তার অর্থ অভিধানে দেখে নিন এবং একটি বাক্যে ব্যবহার করুন, তাহলে শব্দটি মনে থেকে যাবে।',
    'প্রতিদিন কয়েক রাউন্ড খেললে বানানের ধারণা মজবুত হয়, যা পড়া ও লেখা দুটোতেই কাজে লাগে। নিজের সেরা ফল লিখে রাখলে অগ্রগতি দেখা যায় এবং আরও ভালো করার উৎসাহ বাড়ে। বন্ধু বা সহপাঠীর সঙ্গে পালা করে খেললে শেখাটা আরও মজার হয় এবং একে অপরের কাছ থেকে নতুন শব্দ শেখা যায়। তাড়াহুড়ো না করে পদ্ধতিগতভাবে অক্ষর সাজানোর অভ্যাসই এই খেলায় ভালো ফলের মূল কৌশল।',
  ],
  paragraphsEn: [
    'This game is not only entertainment; it is also practice in recognising how English words are built. Looking at the letters, find the vowels first, then try to match familiar beginnings or endings — many words share the same kind of ending, and recognising it makes arranging the remaining letters easier. When stuck, rearrange the letters mentally in a different order; the word often suddenly jumps out. For a word you could not find, look up its meaning in the dictionary after the game and use it in a sentence, so the word stays in memory.',
    'Playing a few rounds every day strengthens your sense of spelling, which helps both reading and writing. Writing down your best result makes progress visible and builds motivation to do better. Taking turns with a friend or classmate makes learning more fun, and you learn new words from each other. The habit of arranging letters methodically instead of rushing is the core strategy for doing well in this game.',
  ],
  bulletsBn: [
    'প্রথমে স্বরবর্ণ ও পরিচিত শেষের অংশ খুঁজুন।',
    'না পারা শব্দের অর্থ অভিধানে দেখে বাক্যে ব্যবহার করুন।',
    'নিজের সেরা ফল লিখে রাখুন।',
  ],
  bulletsEn: [
    'Look for vowels and familiar endings first.',
    'Look up missed words and use them in a sentence.',
    'Write down your best result.',
  ],
};

export const ALL_BORDERLINE_20261222_GUIDES: ThinGuide[] = [
  ...Object.values(JOB_SUBJECT_BORDERLINE_GUIDES),
  ...Object.values(SPEAK_GUIDEBOOK_BORDERLINE_GUIDES),
  ...Object.values(DICTIONARY_BORDERLINE_GUIDES),
  ...Object.values(ADMISSION_BORDERLINE_GUIDES),
  ...Object.values(OPPORTUNITY_BORDERLINE_GUIDES),
  EDITORIAL_POLICY_BORDERLINE_GUIDE,
  PRICING_BORDERLINE_GUIDE,
  WORD_SCRAMBLE_BORDERLINE_GUIDE,
];
