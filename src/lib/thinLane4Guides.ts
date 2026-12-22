// Eduvelto — thin-page enrichment guides (22 Dec 2026, lane 4).
//
// Static, original study/use guidance for the thinnest indexable
// shells: job subject lists + syllabus mocks, class dashboards,
// life sub-hubs and the nursing practice mock. Every guide is
// written for its own page (no shared template paragraph): job
// guides follow the official subject/marks split already shown on
// the page, class guides follow that level's own exam, and life
// guides describe only what the page's own tools actually do.
// No counts, no bylines, no storage/processing claims.

export interface ThinGuide {
  headingBn: string;
  headingEn: string;
  paragraphsBn: string[];
  paragraphsEn: string[];
  bulletsBn: string[];
  bulletsEn: string[];
}

export const JOB_SUBJECT_GUIDES: Record<string, ThinGuide> = {
  bcs: {
    headingBn: 'বিসিএস বিষয়গুলো কোন ক্রমে পড়বেন',
    headingEn: 'In what order to study the BCS subjects',
    paragraphsBn: [
      'বিসিএস প্রিলিমিনারিতে বাংলা ও ইংরেজি সবচেয়ে বেশি নম্বরের বিষয়, তার পরেই বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলি। তাই পড়ার সময়ও এই ক্রমেই ভাগ করুন: ভাষার দুটি বিষয়ে নিয়মিত সময় দিন, কারণ ব্যাকরণ ও সাহিত্যের প্রশ্ন অনুশীলন ছাড়া ধরা যায় না, আর বিষয়াবলির জন্য সাম্প্রতিক তথ্যের পাশাপাশি সংবিধান, মুক্তিযুদ্ধ ও আন্তর্জাতিক সংস্থার মতো স্থায়ী অংশগুলো আগে শেষ করুন।',
      'গাণিতিক যুক্তি ও মানসিক দক্ষতা একসঙ্গে অনুশীলন করলে সময় বাঁচে, কারণ দুটোতেই দ্রুত হিসাব ও যুক্তির অভ্যাস লাগে। বিজ্ঞান, কম্পিউটার, ভূগোল ও নৈতিকতার নম্বর তুলনামূলক কম হলেও এই অংশগুলোতে প্রশ্ন সাধারণত সরাসরি আসে, তাই শেষের দিকে রেখে ছোট ছোট নোটে ঝালিয়ে নিলে অল্প সময়ে ভালো নম্বর ওঠে।',
    ],
    paragraphsEn: [
      'In the BCS preliminary, Bangla and English carry the most marks, followed by Bangladesh Affairs and International Affairs. Divide your study time in that same order: give the two language subjects regular time, because grammar and literature questions cannot be caught without practice, and for the affairs subjects finish the lasting parts first — the constitution, the Liberation War and international organisations — alongside current information.',
      'Practising Mathematical Reasoning and Mental Ability together saves time, because both need the habit of quick calculation and reasoning. Science, Computer, Geography and Ethics carry fewer marks, but their questions are usually direct, so keeping them for later and revising from short notes earns good marks in little time.',
    ],
    bulletsBn: [
      'প্রতিদিন একটি ভাষা বিষয় ও একটি বিষয়াবলি বিষয় — একটানা একই বিষয় পড়লে মনে থাকে কম।',
      'ভুল করা প্রশ্ন আলাদা খাতায় লিখুন; পরের সপ্তাহে শুধু সেগুলো আবার দেখুন।',
      'নম্বর কমের বিষয়গুলো বাদ দেবেন না — সরাসরি প্রশ্নে সহজ নম্বর ওঠে।',
    ],
    bulletsEn: [
      'One language subject and one affairs subject every day — reading the same subject non-stop sticks less.',
      'Write the questions you got wrong in a separate notebook; revisit only those the next week.',
      'Do not skip the low-mark subjects — direct questions there are easy marks.',
    ],
  },
  bank: {
    headingBn: 'ব্যাংক পরীক্ষার বিষয়ভিত্তিক প্রস্তুতি',
    headingEn: 'Subject-wise preparation for bank exams',
    paragraphsBn: [
      'ব্যাংক নিয়োগের প্রিলিমিনারিতে বাংলা ও ইংরেজি মিলিয়ে অর্ধেক নম্বর, তাই ভাষার দখলই এখানে সবচেয়ে বড় সুবিধা। ইংরেজিতে ব্যাকরণের পাশাপাশি শব্দভান্ডার ও বাক্য পূরণের অনুশীলন করুন, বাংলায় ব্যাকরণ ও সাহিত্যের পরিচিত অংশগুলো ঝালিয়ে নিন। গণিতে শতকরা, লাভ-ক্ষতি, সুদ ও অনুপাতের মতো বাণিজ্যিক হিসাব বারবার আসে, তাই সূত্র মুখস্থের চেয়ে দ্রুত হিসাবের অভ্যাস গড়ুন।',
      'সাধারণ জ্ঞানে বাংলাদেশের ব্যাংকিং ও অর্থনীতির সাম্প্রতিক তথ্য গুরুত্বপূর্ণ, আর কম্পিউটারের মৌলিক জ্ঞানে হার্ডওয়্যার, সফটওয়্যার ও ইন্টারনেটের সাধারণ ধারণা থেকেই বেশিরভাগ প্রশ্ন আসে। সময় কম বলে প্রতিটি বিষয়ে ঘড়ি ধরে অনুশীলন করুন; কোন বিষয়ে সময় বেশি লাগছে তা জানলে পরীক্ষার হলে প্রশ্ন বেছে নেওয়া সহজ হয়।',
    ],
    paragraphsEn: [
      'In bank recruitment preliminaries, Bangla and English together make up half the marks, so command of language is the biggest advantage here. In English, practise vocabulary and sentence completion alongside grammar; in Bangla, revise grammar and the familiar parts of literature. In maths, commercial calculations such as percentage, profit and loss, interest and ratio come again and again, so build the habit of fast calculation rather than only memorising formulas.',
      'In general knowledge, recent information about Bangladesh banking and the economy matters, and in basic computer knowledge most questions come from general ideas of hardware, software and the internet. Because time is short, practise every subject against the clock; knowing where you spend too long makes choosing questions in the exam hall easier.',
    ],
    bulletsBn: [
      'ইংরেজি শব্দভান্ডার প্রতিদিন অল্প করে বাড়ান — একদিনে অনেক শব্দ মনে থাকে না।',
      'গণিতের হিসাব খাতায় না লিখে মনে মনে করার অভ্যাস করুন, সময় বাঁচবে।',
      'সাম্প্রতিক অর্থনৈতিক তথ্যের জন্য তারিখসহ নোট রাখুন।',
    ],
    bulletsEn: [
      'Grow English vocabulary a little every day — many words in one day do not stay.',
      'Practise maths calculations mentally instead of on paper; it saves time.',
      'Keep dated notes for recent economic information.',
    ],
  },
  'primary-teacher': {
    headingBn: 'প্রাথমিক শিক্ষক পরীক্ষার প্রস্তুতির ক্রম',
    headingEn: 'Preparation order for the primary teacher exam',
    paragraphsBn: [
      'প্রাথমিক শিক্ষক নিয়োগে বাংলা ও ইংরেজির নম্বর সবচেয়ে বেশি, তাই এই দুটি বিষয়ে ভিত শক্ত করাই প্রথম কাজ। বাংলায় ব্যাকরণ, বাগধারা ও সাহিত্যের পরিচিত লেখক-কর্ম, ইংরেজিতে ব্যাকরণের নিয়ম ও শব্দের অর্থ — এগুলো থেকে সরাসরি প্রশ্ন আসে। গণিত ও দৈনন্দিন বিজ্ঞান একই বিষয়ে থাকায় হিসাবের পাশাপাশি আমাদের চারপাশের বিজ্ঞানের সাধারণ ধারণাও পড়তে হয়।',
      'সাধারণ জ্ঞানে বাংলাদেশ অংশে বেশি জোর দিন, কারণ প্রাথমিক শিক্ষকের কাজের সঙ্গে দেশের ইতিহাস, ভূগোল ও শিক্ষাব্যবস্থার পরিচিতি সরাসরি জড়িত। পড়ার সময় প্রতিটি বিষয়ের জন্য ছোট নোট বানান এবং সপ্তাহে একবার পুরনো নোট ঝালিয়ে নিন; এই পরীক্ষায় প্রশ্ন সাধারণত পাঠ্যবইয়ের ধারণা থেকেই আসে, তাই গভীরে না গিয়ে পরিষ্কার ধারণাই বেশি কাজে লাগে।',
    ],
    paragraphsEn: [
      'In primary teacher recruitment, Bangla and English carry the most marks, so strengthening these two subjects is the first task. In Bangla, grammar, idioms and familiar authors and works; in English, grammar rules and word meanings — questions come directly from these. Because math and everyday science sit in one subject, you must read general ideas of the science around us alongside calculation.',
      'In general knowledge, put more weight on the Bangladesh part, because a primary teacher’s work is directly tied to the country’s history, geography and education system. Make short notes for each subject as you study and revise old notes once a week; questions in this exam usually come from textbook ideas, so a clear understanding helps more than going very deep.',
    ],
    bulletsBn: [
      'প্রাথমিক স্তরের পাঠ্যবইয়ের ধারণাগুলো আগে পরিষ্কার করুন।',
      'বাংলা বাগধারা ও ইংরেজি শব্দার্থের তালিকা বানিয়ে বারবার দেখুন।',
      'দৈনন্দিন বিজ্ঞানের প্রশ্নে উদাহরণ দিয়ে মনে রাখুন।',
    ],
    bulletsEn: [
      'Clear the ideas of primary-level textbooks first.',
      'Make lists of Bangla idioms and English word meanings and revisit them often.',
      'Remember everyday-science answers through examples.',
    ],
  },
  ntrca: {
    headingBn: 'NTRCA প্রিলিমিনারির চার বিষয়ের ভারসাম্য',
    headingEn: 'Balancing the four NTRCA preliminary subjects',
    paragraphsBn: [
      'NTRCA প্রিলিমিনারিতে বাংলা, ইংরেজি, গণিত ও সাধারণ জ্ঞান — চার বিষয়েই সমান নম্বর। তাই কোনো একটি বিষয়ে বেশি সময় দিয়ে অন্যটি ফেলে রাখলে মোট নম্বর বাড়ে না। নিজের দুর্বল বিষয়টি চিহ্নিত করে সেখানে একটু বেশি সময় দিন, কিন্তু বাকি তিনটিও নিয়মিত ছুঁয়ে যান, যাতে জানা জিনিস ভুলে না যান।',
      'শিক্ষক নিবন্ধনের এই ধাপে প্রশ্ন সাধারণত মাধ্যমিক স্তরের ধারণা থেকে আসে। গণিতে বীজগণিত ও পাটিগণিতের মূল নিয়ম, বাংলায় ব্যাকরণ ও সাহিত্য, ইংরেজিতে ব্যাকরণ ও শব্দভান্ডার, আর সাধারণ জ্ঞানে বাংলাদেশ ও আন্তর্জাতিক মৌলিক তথ্য — এই ভিত্তিটা শক্ত হলে বেশিরভাগ প্রশ্নই ধরা যায়। পরীক্ষার আগে সময় ধরে পূর্ণ প্রশ্নের অনুশীলন করুন, কারণ এখানে গতিই বড় পার্থক্য গড়ে।',
    ],
    paragraphsEn: [
      'In the NTRCA preliminary, Bangla, English, Math and General Knowledge all carry equal marks. So spending much more time on one subject and neglecting another does not raise the total. Identify your weak subject and give it a little more time, but keep touching the other three regularly so known things are not forgotten.',
      'At this stage of teacher registration, questions usually come from secondary-level ideas. Basic rules of algebra and arithmetic in math, grammar and literature in Bangla, grammar and vocabulary in English, and basic Bangladesh and international facts in general knowledge — with this foundation strong, most questions can be caught. Before the exam, practise a full paper against the clock, because speed makes the big difference here.',
    ],
    bulletsBn: [
      'সপ্তাহের পড়া চার বিষয়ে ভাগ করুন, দুর্বল বিষয়ে বাড়তি একটি বসা রাখুন।',
      'মাধ্যমিক পাঠ্যবইয়ের মূল অধ্যায়গুলো থেকে ধারণা পরিষ্কার করুন।',
      'সময় ধরে অনুশীলনে কোন বিষয়ে আটকে যাচ্ছেন, তা লিখে রাখুন।',
    ],
    bulletsEn: [
      'Split the week’s study across the four subjects, with one extra sitting for the weak one.',
      'Clear ideas from the main chapters of secondary textbooks.',
      'In timed practice, note which subject you get stuck in.',
    ],
  },
};

export const SYLLABUS_MOCK_GUIDES: Record<string, ThinGuide> = {
  bcs: {
    headingBn: 'বিসিএস মকে সময় ও নেগেটিভ মার্কিংয়ের হিসাব',
    headingEn: 'Time and negative marking in the BCS mock',
    paragraphsBn: [
      'বিসিএস প্রিলিমিনারিতে প্রতি প্রশ্নে গড়ে মাত্র ছত্রিশ সেকেন্ড সময় পাওয়া যায়, তাই মক দেওয়ার সময় একটি প্রশ্নে আটকে থাকা সবচেয়ে বড় ক্ষতি। জানা প্রশ্ন আগে শেষ করুন, সন্দেহের প্রশ্ন চিহ্নিত করে এগিয়ে যান, শেষে সময় থাকলে ফিরে আসুন। এই অভ্যাস মকেই গড়ে তুলতে হয়, পরীক্ষার হলে নতুন করে হয় না।',
      'ভুল উত্তরে অর্ধেক নম্বর কাটা যায় বলে আন্দাজে উত্তর দেওয়া এখানে লোকসান: চারটি বিকল্পের একটিও বাদ দিতে না পারলে খালি রাখাই ভালো, দুটি বিকল্প বাদ দিতে পারলে তখন উত্তর দেওয়া যুক্তিযুক্ত। মকের ফল দেখার সময় শুধু মোট নম্বর নয়, কোন বিষয়ে ভুল বেশি হচ্ছে এবং কতটি প্রশ্ন সময়ের অভাবে ছাড়তে হয়েছে — এই দুটোই পরের পড়ার দিক ঠিক করে।',
    ],
    paragraphsEn: [
      'In the BCS preliminary you get on average only thirty-six seconds per question, so getting stuck on one question during a mock is the biggest loss. Finish the known questions first, mark the doubtful ones and move on, and return at the end if time remains. This habit has to be built in mocks; it does not appear new in the exam hall.',
      'Because a wrong answer loses half a mark, guessing is a loss here: if you cannot eliminate even one of the four options, leaving it blank is better; if you can eliminate two, answering becomes reasonable. When you see a mock result, look not only at the total but at which subject has the most mistakes and how many questions you had to leave for time — those two decide the direction of your next study.',
    ],
    bulletsBn: [
      'মকের আগে ঘড়ি ঠিক করুন, মাঝখানে বিরতি নেবেন না।',
      'দুটি বিকল্প বাদ দিতে না পারলে উত্তর খালি রাখুন।',
      'ফলের পর ভুলগুলো বিষয় অনুযায়ী ভাগ করে দেখুন।',
    ],
    bulletsEn: [
      'Set the clock before the mock and take no break in the middle.',
      'Leave an answer blank if you cannot eliminate two options.',
      'After the result, sort your mistakes by subject.',
    ],
  },
  bank: {
    headingBn: 'ব্যাংক মকে গতি বাড়ানোর উপায়',
    headingEn: 'How to build speed in the bank mock',
    paragraphsBn: [
      'ব্যাংক প্রিলিমিনারিতে প্রতি প্রশ্নে গড়ে ছত্রিশ সেকেন্ডের মতো সময় থাকে, কিন্তু গণিতের প্রশ্নে এর চেয়ে বেশি লাগে, আর ভাষা ও সাধারণ জ্ঞানের প্রশ্নে কম। তাই মকে প্রশ্নের ক্রম অনুযায়ী না গিয়ে আগে সহজ ও জানা প্রশ্নগুলো শেষ করুন, গণিতের লম্বা হিসাব শেষের দিকে রাখুন। এতে সময় শেষ হওয়ার আগেই বেশি প্রশ্নের উত্তর দেওয়া যায়।',
      'ভুল উত্তরে সিকি নম্বর কাটা যায়, তাই একটি বিকল্প বাদ দিতে পারলেও উত্তর দেওয়া সাধারণত লাভজনক, কিন্তু পুরোপুরি আন্দাজে উত্তর দিলে লাভ-ক্ষতি প্রায় সমান হয়ে যায়। মকের পর দেখুন কোন ধরনের গণিতে সময় বেশি লেগেছে — শতকরা, সুদ নাকি অনুপাত — তারপর সেই ধরনের হিসাব আলাদা করে অনুশীলন করুন।',
    ],
    paragraphsEn: [
      'In a bank preliminary you have on average about thirty-six seconds per question, but maths questions take longer than that and language and general-knowledge questions take less. So in a mock, do not follow the question order; finish the easy and known questions first and keep long maths calculations for later. That way more questions get answered before time runs out.',
      'A wrong answer loses a quarter mark, so answering after eliminating even one option is usually worthwhile, while a pure guess makes gain and loss almost equal. After the mock, see which kind of maths took the most time — percentage, interest or ratio — then practise that kind of calculation separately.',
    ],
    bulletsBn: [
      'সহজ প্রশ্ন আগে, লম্বা হিসাব পরে — এই ক্রম মকে অভ্যাস করুন।',
      'একটি বিকল্প বাদ দিতে পারলে উত্তর দিন, পুরো আন্দাজে দেবেন না।',
      'সময় বেশি লাগা হিসাবের ধরন আলাদা করে অনুশীলন করুন।',
    ],
    bulletsEn: [
      'Easy questions first, long calculations later — practise this order in mocks.',
      'Answer if you can eliminate one option; do not guess blindly.',
      'Practise separately the kind of calculation that took the most time.',
    ],
  },
  'primary-teacher': {
    headingBn: 'প্রাথমিক শিক্ষক মকে পাশের হিসাব',
    headingEn: 'The pass calculation in the primary teacher mock',
    paragraphsBn: [
      'প্রাথমিক শিক্ষক পরীক্ষায় প্রতি প্রশ্নে গড়ে এক মিনিট সময় পাওয়া যায়, যা অন্য অনেক পরীক্ষার চেয়ে স্বস্তিদায়ক। এই বাড়তি সময় কাজে লাগান প্রশ্ন ভালো করে পড়ায়: অনেক ভুল হয় প্রশ্নের “নয়” বা “সঠিক নয়” অংশটি খেয়াল না করায়। মক দেওয়ার সময় প্রতিটি প্রশ্নের শেষ অংশ আবার পড়ার অভ্যাস করুন।',
      'পাশের জন্য মোট নম্বরের অর্ধেক লাগে এবং ভুল উত্তরে সিকি নম্বর কাটা যায়। তাই মকে লক্ষ্য রাখুন প্রথমে নিশ্চিত জানা প্রশ্নগুলো দিয়ে পাশের কাছাকাছি পৌঁছানো, তারপর সন্দেহের প্রশ্নে একটি-দুটি বিকল্প বাদ দিয়ে উত্তর দেওয়া। ফল দেখে কোন বিষয়ে নম্বর কম উঠছে তা বের করুন; বাংলা ও ইংরেজিতে নম্বর বেশি বলে এই দুটিতে দুর্বলতা থাকলে আগে সেটাই সারুন।',
    ],
    paragraphsEn: [
      'In the primary teacher exam you get on average one minute per question, which is more comfortable than many other exams. Use that extra time to read questions properly: many mistakes happen because the “not” part of a question is missed. While taking a mock, build the habit of re-reading the last part of every question.',
      'Passing needs half of the total marks, and a wrong answer loses a quarter mark. So in a mock, first aim to reach near the pass mark with questions you know for certain, then answer doubtful ones after eliminating one or two options. From the result, find which subject scores low; because Bangla and English carry more marks, fix weakness in those two first.',
    ],
    bulletsBn: [
      'প্রশ্নের “নয়” অংশটি খেয়াল করে পড়ুন।',
      'নিশ্চিত প্রশ্ন দিয়ে আগে পাশের কাছাকাছি যান।',
      'বাংলা ও ইংরেজির দুর্বলতা আগে সারুন।',
    ],
    bulletsEn: [
      'Read the “not” part of a question carefully.',
      'Reach near the pass mark first with certain questions.',
      'Fix weakness in Bangla and English first.',
    ],
  },
  ntrca: {
    headingBn: 'NTRCA মকে সময় ভাগ করার নিয়ম',
    headingEn: 'Dividing time in the NTRCA mock',
    paragraphsBn: [
      'NTRCA প্রিলিমিনারিতে প্রতি প্রশ্নে গড়ে ছত্রিশ সেকেন্ড সময় থাকে এবং চার বিষয়ের নম্বর সমান। মকে একটি বিষয়ে বেশি সময় দিয়ে ফেললে অন্য বিষয়ের সহজ প্রশ্ন ছাড়তে হয়, তাই প্রতিটি বিষয়ের জন্য মনে মনে সময়ের সীমা রাখুন। গণিতের প্রশ্নে আটকে গেলে চিহ্নিত করে এগিয়ে যান; শেষে সময় থাকলে ফিরুন।',
      'ভুল উত্তরে সিকি নম্বর কাটা যায় এবং পাশের জন্য মোটের চল্লিশ শতাংশ লাগে। মকের ফলে শুধু পাশ-ফেল দেখবেন না; কোন বিষয়ে নম্বর সবচেয়ে কম এবং কোন বিষয়ে ভুল উত্তরে নম্বর বেশি কাটা গেছে, তা দেখুন। সমান নম্বরের পরীক্ষায় দুর্বল বিষয়টি একটু তুললেই মোট নম্বর সবচেয়ে বেশি বাড়ে।',
    ],
    paragraphsEn: [
      'In the NTRCA preliminary you have on average thirty-six seconds per question and all four subjects carry equal marks. If you spend too long on one subject in a mock, easy questions in another subject get left behind, so keep a mental time limit for each subject. If a maths question traps you, mark it and move on; return at the end if time remains.',
      'A wrong answer loses a quarter mark, and passing needs forty percent of the total. In a mock result, do not look only at pass or fail; see which subject scored lowest and in which subject wrong answers cost the most. In an equal-marks exam, lifting the weak subject a little raises the total the most.',
    ],
    bulletsBn: [
      'প্রতিটি বিষয়ের জন্য মনে মনে সময়ের সীমা রাখুন।',
      'গণিতে আটকে গেলে চিহ্নিত করে এগিয়ে যান।',
      'দুর্বল বিষয়টি তোলাই মোট নম্বর বাড়ানোর সহজ পথ।',
    ],
    bulletsEn: [
      'Keep a mental time limit for each subject.',
      'Mark a trapping maths question and move on.',
      'Lifting the weak subject is the easiest way to raise the total.',
    ],
  },
};

export const BCS_ENGLISH_GUIDE: ThinGuide = {
  headingBn: 'বিসিএস ইংরেজি: ব্যাকরণ, শব্দভান্ডার ও রিডিংয়ের ভারসাম্য',
  headingEn: 'BCS English: balancing grammar, vocabulary and reading',
  paragraphsBn: [
    'বিসিএস ইংরেজিতে ব্যাকরণের নিয়ম জানলেই হয় না, প্রশ্নে সেই নিয়ম প্রয়োগ করতে হয়। Tense, voice, narration, preposition ও right form of verbs — এই অংশগুলো থেকে বারবার প্রশ্ন আসে, তাই প্রতিটি নিয়মের পাশাপাশি উদাহরণ বাক্যে প্রয়োগ অনুশীলন করুন। ভুল হলে শুধু সঠিক উত্তর নয়, কেন অন্য বিকল্পগুলো ভুল তাও বুঝুন; পরীক্ষায় একই নিয়ম অন্য বাক্যে আসে।',
    'শব্দভান্ডারে synonym, antonym, spelling ও idiom মুখস্থের পাশাপাশি বাক্যে ব্যবহার দেখুন, কারণ অর্থ জানা আর সঠিক জায়গায় বসানো এক নয়। Reading comprehension-এ আগে প্রশ্নগুলো পড়ে নিলে অনুচ্ছেদে উত্তর খোঁজা সহজ হয় এবং সময় বাঁচে। তিন অংশেই অল্প করে প্রতিদিন অনুশীলন করলে একটানা এক অংশ পড়ার চেয়ে বেশি মনে থাকে।',
  ],
  paragraphsEn: [
    'In BCS English, knowing a grammar rule is not enough; you must apply it in the question. Tense, voice, narration, preposition and right form of verbs come again and again, so practise applying each rule in example sentences. When you are wrong, understand not only the correct answer but why the other options are wrong; in the exam the same rule returns in a different sentence.',
    'In vocabulary, look at use in a sentence alongside memorising synonyms, antonyms, spelling and idioms, because knowing a meaning and placing it correctly are not the same. In reading comprehension, reading the questions first makes answers easier to find in the passage and saves time. Practising all three parts a little every day sticks better than reading one part non-stop.',
  ],
  bulletsBn: [
    'নিয়মের পাশাপাশি উদাহরণ বাক্যে প্রয়োগ অনুশীলন করুন।',
    'শব্দের অর্থের সঙ্গে বাক্যে ব্যবহারও শিখুন।',
    'রিডিংয়ে আগে প্রশ্ন, তারপর অনুচ্ছেদ পড়ুন।',
  ],
  bulletsEn: [
    'Practise applying rules in example sentences, not only the rules.',
    'Learn a word’s use in a sentence along with its meaning.',
    'In reading, read the questions first, then the passage.',
  ],
};

export const RECENT_REPEATED_GUIDE: ThinGuide = {
  headingBn: 'বারবার আসা প্রশ্ন দিয়ে যেভাবে পড়বেন',
  headingEn: 'How to study with repeated questions',
  paragraphsBn: [
    'বিগত পরীক্ষার প্রশ্ন পড়ার আসল লাভ উত্তর মুখস্থ করা নয়, প্রশ্নের ধরন বোঝা। কোন বিষয় থেকে কেমন প্রশ্ন আসে, বিকল্পগুলো কীভাবে সাজানো থাকে এবং কোন জায়গায় ভুল হয় — এগুলো বুঝলে নতুন প্রশ্নেও একই যুক্তি কাজে লাগে। তাই প্রতিটি প্রশ্নে আগে নিজে উত্তর ভাবুন, তারপর সঠিক উত্তর ও ব্যাখ্যা মিলিয়ে দেখুন।',
    'বিষয় ধরে ছেঁকে পড়লে নিজের দুর্বল জায়গা ধরা পড়ে: যে বিষয়ে ভুল বেশি, সেই বিষয়ের মূল ধারণা আবার পড়ুন, তারপর আবার প্রশ্নগুলো দেখুন। একই প্রশ্ন দ্বিতীয়বার পড়ার সময় উত্তর মনে থাকলেও ব্যাখ্যার যুক্তিটা নিজের ভাষায় বলার চেষ্টা করুন; যুক্তি বলতে পারলেই বোঝা যাবে ধারণা পরিষ্কার হয়েছে।',
  ],
  paragraphsEn: [
    'The real benefit of reading past exam questions is not memorising answers but understanding the kind of question. Which subject asks what, how the options are arranged and where mistakes happen — once these are clear, the same reasoning works on new questions. So think of your own answer first for every question, then match it with the correct answer and explanation.',
    'Filtering by subject exposes your weak places: where mistakes are many, re-read that subject’s main ideas, then look at the questions again. When you read the same question a second time, even if you remember the answer, try to say the explanation’s reasoning in your own words; being able to state the reasoning shows the idea is clear.',
  ],
  bulletsBn: [
    'আগে নিজে উত্তর ভাবুন, তারপর ব্যাখ্যা মিলান।',
    'বিষয় ধরে পড়ে দুর্বল জায়গা বের করুন।',
    'ব্যাখ্যার যুক্তি নিজের ভাষায় বলার চেষ্টা করুন।',
  ],
  bulletsEn: [
    'Think of your answer first, then match the explanation.',
    'Read by subject to find weak places.',
    'Try to state the explanation’s reasoning in your own words.',
  ],
};

export const NURSING_MOCK_GUIDE: ThinGuide = {
  headingBn: 'নার্সিং মক দিয়ে প্রস্তুতি যাচাইয়ের নিয়ম',
  headingEn: 'Using the nursing mock to check preparation',
  paragraphsBn: [
    'এই অনুশীলন মক অফিসিয়াল গতিতেই চলে — প্রতি প্রশ্নে পঁয়তাল্লিশ সেকেন্ড — তাই মক দেওয়ার সময় ঘড়ির দিকে খেয়াল রাখুন এবং একটি প্রশ্নে আটকে থাকবেন না। ভুল উত্তরে নম্বর কাটা যায় না বলে কোনো প্রশ্ন খালি রাখবেন না; নিশ্চিত না হলেও সবচেয়ে যুক্তিযুক্ত বিকল্পটি বেছে নিন, কারণ খালি রাখলে নম্বর পাওয়ার কোনো সুযোগই থাকে না।',
    'ফল পাওয়ার পর বিষয়ভিত্তিক ফলাফলটাই সবচেয়ে কাজের: কোন বিষয়ে নম্বর কম উঠছে তা দেখে সেই বিষয়ের মূল অধ্যায়গুলো আবার পড়ুন, তারপর আবার মক দিন। উত্তর পর্যালোচনায় ভুল প্রশ্নগুলোর ব্যাখ্যা পড়ুন এবং একই ধরনের ভুল বারবার হচ্ছে কি না খেয়াল করুন। পাশের নম্বর পার হওয়াই শেষ লক্ষ্য নয়; প্রতিবার আগের চেয়ে ভুল কমানোই আসল অগ্রগতি।',
  ],
  paragraphsEn: [
    'This practice mock runs at the official pace — forty-five seconds per question — so watch the clock while taking it and do not get stuck on one question. Because wrong answers lose no marks, never leave a question blank; even when unsure, choose the most reasonable option, because a blank has no chance of earning a mark.',
    'After the result, the subject-wise breakdown is the most useful part: see which subject scores low, re-read that subject’s main chapters, then take the mock again. In the answer review, read the explanations of wrong questions and notice whether the same kind of mistake repeats. Crossing the pass mark is not the final goal; reducing mistakes each time is the real progress.',
  ],
  bulletsBn: [
    'কোনো প্রশ্ন খালি রাখবেন না — ভুলে নম্বর কাটা যায় না।',
    'বিষয়ভিত্তিক ফল দেখে দুর্বল বিষয় আবার পড়ুন।',
    'ভুলের ব্যাখ্যা পড়ে একই ভুলের পুনরাবৃত্তি থামান।',
  ],
  bulletsEn: [
    'Never leave a question blank — wrong answers lose no marks.',
    'Use the subject-wise result to re-read the weak subject.',
    'Read mistake explanations to stop the same mistake repeating.',
  ],
};

export const CLASS_GUIDES: Record<string, ThinGuide> = {
  'class-6-8': {
    headingBn: 'নিম্ন মাধ্যমিকে ভিত শক্ত করার পড়া',
    headingEn: 'Building the foundation in lower secondary',
    paragraphsBn: [
      'শ্রেণি ছয় থেকে আট পর্যন্ত সময়টা পরের সব পড়ার ভিত। গণিতের মূল নিয়ম, ইংরেজি ব্যাকরণের ভিত্তি আর বাংলা পড়ে বোঝার অভ্যাস এই সময়ে তৈরি না হলে মাধ্যমিকে গিয়ে প্রতিটি বিষয়ই কঠিন লাগে। তাই মুখস্থের চেয়ে ধারণা পরিষ্কার করায় জোর দিন: প্রতিটি অধ্যায় পড়ার পর নিজের ভাষায় বুঝিয়ে বলতে পারলে ধারণা তৈরি হয়েছে।',
      'প্রতিদিন অল্প করে হলেও গণিত ও ইংরেজি ছুঁয়ে যান, কারণ এই দুটি বিষয় অনুশীলন ছাড়া ভুলে যায় সবচেয়ে তাড়াতাড়ি। বইয়ের অনুশীলনীর প্রশ্ন আগে নিজে চেষ্টা করুন, আটকে গেলে তবেই সমাধান দেখুন। এই স্তরে নম্বরের চেয়ে নিয়মিত পড়ার অভ্যাসটাই বড় অর্জন, কারণ সেই অভ্যাসই SSC ও HSC-তে কাজে লাগে।',
    ],
    paragraphsEn: [
      'Classes six to eight are the foundation for all later study. If the main rules of maths, the basics of English grammar and the habit of reading Bangla with understanding are not built now, every subject feels hard at secondary level. So emphasise clear ideas over memorising: if you can explain a chapter in your own words after reading it, the idea is formed.',
      'Touch maths and English a little every day, because these two subjects are forgotten fastest without practice. Try the textbook exercise questions yourself first and look at a solution only when stuck. At this level, the habit of regular study is a bigger achievement than marks, because that habit is what works in SSC and HSC.',
    ],
    bulletsBn: [
      'অধ্যায় পড়ে নিজের ভাষায় বুঝিয়ে বলার চেষ্টা করুন।',
      'গণিত ও ইংরেজি প্রতিদিন অল্প করে অনুশীলন করুন।',
      'অনুশীলনীর প্রশ্ন আগে নিজে চেষ্টা করুন।',
    ],
    bulletsEn: [
      'After reading a chapter, try to explain it in your own words.',
      'Practise maths and English a little every day.',
      'Try exercise questions yourself before seeing solutions.',
    ],
  },
  'class-9-10': {
    headingBn: 'SSC প্রস্তুতিতে বই ও অনুশীলনের ভারসাম্য',
    headingEn: 'Balancing books and practice for SSC',
    paragraphsBn: [
      'শ্রেণি নয়-দশে পড়া সরাসরি SSC পরীক্ষার দিকে এগোয়, তাই পাঠ্যবইয়ের প্রতিটি অধ্যায়ের মূল ধারণা পরিষ্কার থাকা জরুরি। সৃজনশীল প্রশ্নে ধারণা প্রয়োগ করতে হয় বলে শুধু বইয়ের লাইন মুখস্থ করলে হয় না; উদাহরণ বদলে দিলেও যাতে উত্তর করা যায়, সেভাবে বুঝে পড়ুন। বহুনির্বাচনি অংশের জন্য অধ্যায় শেষে ছোট প্রশ্নে নিজেকে যাচাই করুন।',
      'বিভাগ অনুযায়ী বিষয় আলাদা হলেও বাংলা, ইংরেজি ও গণিত সবার জন্যই গুরুত্বপূর্ণ। গণিতে প্রতিদিন অনুশীলন, ইংরেজিতে ব্যাকরণ ও লেখার অভ্যাস, বাংলায় সাহিত্য ও ব্যাকরণ — এই তিনটি নিয়মিত রাখুন। পরীক্ষার আগে পুরো সিলেবাস একবার শেষ করে তারপর শুধু ভুল করা জায়গাগুলো ঝালিয়ে নিলে সময়ের সঠিক ব্যবহার হয়।',
    ],
    paragraphsEn: [
      'In classes nine and ten, study moves directly toward the SSC exam, so the main ideas of every textbook chapter must be clear. Creative questions require applying ideas, so memorising textbook lines alone is not enough; study with understanding so you can answer even when the example changes. For the multiple-choice part, test yourself with short questions at the end of each chapter.',
      'Subjects differ by group, but Bangla, English and maths matter for everyone. Keep these three regular: daily practice in maths, grammar and writing habit in English, literature and grammar in Bangla. Before the exam, finish the whole syllabus once, then revise only the places where you made mistakes — that is the right use of time.',
    ],
    bulletsBn: [
      'সৃজনশীল প্রশ্নের জন্য ধারণা বুঝে পড়ুন, লাইন মুখস্থ নয়।',
      'অধ্যায় শেষে ছোট প্রশ্নে নিজেকে যাচাই করুন।',
      'পরীক্ষার আগে ভুল করা জায়গাগুলো ঝালিয়ে নিন।',
    ],
    bulletsEn: [
      'For creative questions, study ideas with understanding, not memorised lines.',
      'Test yourself with short questions at each chapter’s end.',
      'Before the exam, revise the places where you made mistakes.',
    ],
  },
  hsc: {
    headingBn: 'HSC-তে গভীর পড়া ও সময় ব্যবস্থাপনা',
    headingEn: 'Deep study and time management in HSC',
    paragraphsBn: [
      'HSC স্তরে বিষয়ের পরিধি বড় এবং প্রশ্নে বিশ্লেষণের অংশ বেশি, তাই অধ্যায় ধরে ধরে মূল ধারণা ও তার প্রয়োগ দুটোই শিখতে হয়। বিজ্ঞান বিভাগে গাণিতিক সমস্যা ও চিত্রভিত্তিক প্রশ্নে অনুশীলনই মূল, মানবিক ও ব্যবসায় শিক্ষায় ধারণা পরিষ্কার করে নিজের ভাষায় লেখার অভ্যাস গুরুত্বপূর্ণ। কোন বিভাগেই হোক, বইয়ের বাইরের তথ্যের চেয়ে বইয়ের ধারণা শক্ত করাই আগে।',
      'এই স্তরে সময় ভাগ করাটা পড়ারই অংশ: কঠিন বিষয়ের জন্য মন সতেজ থাকা সময়, আর ঝালিয়ে নেওয়ার জন্য দিনের শেষের সময় রাখুন। প্রতিটি অধ্যায় শেষে আগের বছরের ধরনের প্রশ্নে নিজেকে যাচাই করুন এবং ভুলগুলো লিখে রাখুন। ভর্তি পরীক্ষার প্রস্তুতিও HSC-র ধারণার উপরই দাঁড়ায়, তাই এখনকার গভীর পড়া পরে দ্বিগুণ কাজে লাগে।',
    ],
    paragraphsEn: [
      'At HSC level the scope of subjects is wide and questions carry more analysis, so chapter by chapter you must learn both the main idea and its application. In science, practice in mathematical problems and diagram-based questions is central; in humanities and business studies, clear ideas and writing in your own words matter. Whichever group you are in, strengthening textbook ideas comes before outside information.',
      'At this level, dividing time is part of studying: keep your freshest hours for hard subjects and the end of the day for revision. At the end of each chapter, test yourself with previous-style questions and write down your mistakes. Admission preparation also stands on HSC ideas, so deep study now pays back double later.',
    ],
    bulletsBn: [
      'ধারণা ও তার প্রয়োগ — দুটোই শিখুন।',
      'কঠিন বিষয় মন সতেজ থাকা সময়ে পড়ুন।',
      'অধ্যায় শেষে প্রশ্নে যাচাই করে ভুল লিখে রাখুন।',
    ],
    bulletsEn: [
      'Learn both the idea and its application.',
      'Study hard subjects when your mind is fresh.',
      'Test yourself at each chapter’s end and write down mistakes.',
    ],
  },
  technical: {
    headingBn: 'কারিগরি শিক্ষায় তত্ত্ব ও ব্যবহারিকের মিল',
    headingEn: 'Joining theory and practical work in technical education',
    paragraphsBn: [
      'কারিগরি শিক্ষায় বইয়ের তত্ত্ব আর হাতে-কলমে কাজ দুটোই সমান গুরুত্বপূর্ণ। কোনো যন্ত্র বা প্রক্রিয়ার নীতি পড়ার সময় সেটি বাস্তবে কীভাবে কাজ করে তা ভাবুন; তত্ত্বের সঙ্গে ব্যবহারিক মিলিয়ে পড়লে দুটোই মনে থাকে এবং পরীক্ষার প্রশ্নেও প্রয়োগ করা যায়। ব্যবহারিক ক্লাসে করা কাজের ধাপগুলো খাতায় লিখে রাখলে পরে ঝালিয়ে নেওয়া সহজ হয়।',
      'সাধারণ বিষয়গুলো — বাংলা, ইংরেজি ও গণিত — কারিগরি শিক্ষার্থীর জন্যও সমান দরকারি, কারণ পরের ধাপের পড়া ও চাকরির পরীক্ষায় এগুলোই লাগে। গণিতের হিসাব কারিগরি বিষয়ের মাপজোকের সঙ্গে মিলিয়ে অনুশীলন করুন। নিরাপত্তার নিয়মগুলো কখনো হালকাভাবে নেবেন না; কর্মক্ষেত্রে এই অভ্যাসই সবচেয়ে বড় যোগ্যতা।',
    ],
    paragraphsEn: [
      'In technical education, book theory and hands-on work are equally important. When you read the principle of a machine or process, think about how it works in reality; joining theory with practical work makes both stick and lets you apply them in exam questions. Writing the steps of practical class work in a notebook makes later revision easy.',
      'General subjects — Bangla, English and maths — are equally necessary for technical students, because later study and job exams need them. Practise maths calculations together with the measurements of your technical subject. Never take safety rules lightly; in the workplace this habit is the greatest qualification.',
    ],
    bulletsBn: [
      'তত্ত্ব পড়ার সময় বাস্তব প্রয়োগ ভাবুন।',
      'ব্যবহারিক কাজের ধাপ খাতায় লিখে রাখুন।',
      'নিরাপত্তার নিয়ম সবসময় মেনে চলুন।',
    ],
    bulletsEn: [
      'Think of the real application while reading theory.',
      'Write practical work steps in a notebook.',
      'Always follow safety rules.',
    ],
  },
  madrasa: {
    headingBn: 'মাদ্রাসা শিক্ষায় আরবি ও সাধারণ বিষয়ের ভারসাম্য',
    headingEn: 'Balancing Arabic and general subjects in madrasa education',
    paragraphsBn: [
      'মাদ্রাসা শিক্ষায় আরবি ভাষা ও ধর্মীয় বিষয়ের পাশাপাশি বাংলা, ইংরেজি, গণিতসহ সাধারণ বিষয়ও পড়তে হয়। আরবি ব্যাকরণ ও শব্দভান্ডার নিয়মিত অনুশীলন ছাড়া ধরে রাখা যায় না, তাই প্রতিদিন অল্প করে হলেও আরবি পড়ুন এবং অর্থ বুঝে পড়ার অভ্যাস করুন — শুধু উচ্চারণ নয়, অর্থ জানলেই পাঠ মনে থাকে।',
      'সাধারণ বিষয়গুলোকে হালকাভাবে নেবেন না, কারণ দাখিল ও আলিমের পরের ধাপে — বিশ্ববিদ্যালয় ভর্তি বা চাকরির পরীক্ষায় — বাংলা, ইংরেজি ও গণিতই বেশি কাজে লাগে। দুই ধরনের বিষয়ের জন্য আলাদা সময় ভাগ করুন: সকালে কঠিন বিষয়, বিকেলে ঝালিয়ে নেওয়া। নিয়মিত এই ভারসাম্য রাখলেই দুই দিকেই ভালো করা যায়।',
    ],
    paragraphsEn: [
      'In madrasa education, general subjects including Bangla, English and maths are studied alongside Arabic language and religious subjects. Arabic grammar and vocabulary cannot be retained without regular practice, so read Arabic a little every day and build the habit of reading with meaning — not pronunciation alone, because knowing the meaning is what makes a lesson stay.',
      'Do not take general subjects lightly, because after Dakhil and Alim — in university admission or job exams — Bangla, English and maths are what help most. Divide separate time for the two kinds of subjects: hard subjects in the morning, revision in the afternoon. Keeping this balance regularly is how both sides go well.',
    ],
    bulletsBn: [
      'আরবি প্রতিদিন অর্থ বুঝে পড়ুন।',
      'বাংলা, ইংরেজি ও গণিতকে সমান গুরুত্ব দিন।',
      'কঠিন বিষয় সকালে, ঝালিয়ে নেওয়া বিকেলে রাখুন।',
    ],
    bulletsEn: [
      'Read Arabic every day with meaning.',
      'Give Bangla, English and maths equal importance.',
      'Hard subjects in the morning, revision in the afternoon.',
    ],
  },
};

export const LIFE_GUIDES: Record<string, ThinGuide> = {
  'pdf-tools': {
    headingBn: 'কোন PDF কাজে কোন টুল ব্যবহার করবেন',
    headingEn: 'Which tool for which PDF task',
    paragraphsBn: [
      'লেখা থেকে PDF বানানোর টুলটি কাজে লাগে যখন হাতে শুধু লেখা আছে — যেমন আবেদনপত্রের খসড়া, নোট বা তালিকা — এবং সেটি একটি গোছানো ফাইল আকারে পাঠাতে বা ছাপাতে চান। বাংলা লেখা ছবি আকারে যায় বলে যুক্তাক্ষর ঠিক থাকে, তবে ভেতরের লেখা কপি করা যায় না; ইংরেজি লেখা সাধারণ টেক্সট হিসেবে যায়, তাই কপি ও খোঁজা দুটোই চলে। কোনটি দরকার তা আগে ভেবে নিন।',
      'একত্র করার টুলটি কাজে লাগে যখন একটি কাজের কাগজপত্র কয়েকটি আলাদা PDF-এ ছড়িয়ে আছে — যেমন সনদ, ছবি ও আবেদন আলাদা ফাইলে থাকলে এক ফাইলে জোড়া দিলে জমা দেওয়া সহজ হয়। ফাইলগুলো যে ক্রমে বাছবেন, একত্রিত PDF-এ সেই ক্রমেই থাকবে, তাই বাছার আগে ক্রম ঠিক করে নিন। পাসওয়ার্ড দেওয়া PDF একত্র করা যায় না; আগে পাসওয়ার্ড সরিয়ে নিতে হয়।',
    ],
    paragraphsEn: [
      'The text-to-PDF tool helps when all you have is text — such as a draft application, notes or a list — and you want to send or print it as one tidy file. Bengali text goes in as an image so conjuncts stay correct, but the text inside cannot be copied; English text goes in as normal text, so copying and searching both work. Decide which you need first.',
      'The merge tool helps when the papers for one task are scattered across several PDFs — for example a certificate, a photo and an application in separate files become easier to submit joined into one. The files stay in the order you choose them, so settle the order before choosing. A password-protected PDF cannot be merged; the password must be removed first.',
    ],
    bulletsBn: [
      'বাংলা PDF-এর লেখা কপি করা যাবে না — দরকার হলে মূল লেখা আলাদা রাখুন।',
      'একত্র করার আগে ফাইলের ক্রম ঠিক করে নিন।',
      'পাসওয়ার্ড দেওয়া PDF আগে আনলক করে নিন।',
    ],
    bulletsEn: [
      'Bengali PDF text cannot be copied — keep the original text separately if needed.',
      'Settle the file order before merging.',
      'Unlock a password-protected PDF first.',
    ],
  },
  planner: {
    headingBn: 'দৈনিক পরিকল্পনা কাজে লাগানোর নিয়ম',
    headingEn: 'Making a daily plan that works',
    paragraphsBn: [
      'পরিকল্পনা তখনই কাজ করে যখন কাজের তালিকা বাস্তবসম্মত হয়। দিনে অনেক কাজ লিখে অর্ধেকও শেষ না হলে পরের দিন আর তালিকা বানাতে ইচ্ছা করে না। তাই আজকের জন্য সবচেয়ে গুরুত্বপূর্ণ কাজগুলো আগে লিখুন, পড়াশোনা, কাজ ও ব্যক্তিগত — এই তিন ভাগে ভাগ করে রাখলে কোন দিকে সময় বেশি যাচ্ছে তা চোখে পড়ে।',
      'প্রতিটি কাজের জন্য তারিখ ও সম্ভব হলে সময় দিন; সময় বাঁধা থাকলে কাজ পিছিয়ে যাওয়া কমে। দিন শেষে সম্পন্ন কাজগুলো চিহ্নিত করুন এবং অসম্পন্ন কাজ পরের দিনে নিন — তবে একই কাজ বারবার পিছিয়ে গেলে বুঝতে হবে কাজটি হয় খুব বড়, নয়তো গুরুত্ব কম; তখন কাজটিকে ছোট ছোট ভাগে ভেঙে লিখুন।',
    ],
    paragraphsEn: [
      'A plan works only when the task list is realistic. Writing many tasks for a day and finishing not even half kills the wish to make a list the next day. So write today’s most important tasks first, and keep them split into study, work and personal — then where your time goes becomes visible.',
      'Give every task a date and, if possible, a time; a fixed time reduces postponement. At the end of the day, mark completed tasks and carry unfinished ones to the next day — but if the same task keeps slipping, it is either too big or not important; then break it into smaller parts and write those.',
    ],
    bulletsBn: [
      'আজকের গুরুত্বপূর্ণ কাজ আগে লিখুন, তালিকা ছোট রাখুন।',
      'কাজে তারিখ ও সময় বেঁধে দিন।',
      'বারবার পিছিয়ে যাওয়া কাজ ছোট ভাগে ভাঙুন।',
    ],
    bulletsEn: [
      'Write today’s important tasks first and keep the list small.',
      'Fix a date and time for each task.',
      'Break a repeatedly slipping task into smaller parts.',
    ],
  },
  budget: {
    headingBn: 'মাসিক বাজেটের হিসাব রাখার পদ্ধতি',
    headingEn: 'How to keep a monthly budget',
    paragraphsBn: [
      'বাজেটের প্রথম ধাপ আয় ও ব্যয় আলাদা করে লেখা। মাসের শুরুতে নির্দিষ্ট আয়গুলো লিখুন, তারপর প্রতিদিনের খরচ যেদিন হবে সেদিনই যোগ করুন — সপ্তাহ শেষে মনে করে লিখতে গেলে ছোট খরচগুলো হারিয়ে যায়, আর সেই ছোট খরচ মিলেই বড় অঙ্ক হয়। খরচের ধরন অনুযায়ী ভাগ করে রাখলে মাস শেষে বোঝা যায় টাকা সবচেয়ে বেশি কোথায় গেছে।',
      'অবশিষ্ট টাকা ঋণাত্মক হলে ভয় পাওয়ার বদলে কোন খাতে কমানো যায় তা দেখুন; সাধারণত একটি-দুটি খাতেই বেশি খরচ হয়। সঞ্চয়ের লক্ষ্য রাখলে মাসের শুরুতে সঞ্চয়ের অংশ আলাদা করে ভাবুন, মাস শেষে যা বাঁচবে তা সঞ্চয় — এই ভাবনায় সাধারণত কিছুই বাঁচে না। এটি পরিকল্পনার সহায়ক মাত্র, আর্থিক পরামর্শ নয়।',
    ],
    paragraphsEn: [
      'The first step of a budget is writing income and expenses separately. At the start of the month, write the fixed incomes, then add each day’s spending on that same day — writing from memory at the week’s end loses the small expenses, and those small expenses together make a large sum. Keeping spending split by category shows at month’s end where the money mostly went.',
      'If the remaining amount goes negative, instead of worrying, look at which category can be reduced; usually one or two categories carry the excess. If you keep a savings goal, set the savings part aside in your mind at the month’s start — the idea that whatever remains at month’s end will be saved usually leaves nothing. This is a planning aid only, not financial advice.',
    ],
    bulletsBn: [
      'খরচ যেদিন হবে সেদিনই লিখুন।',
      'মাস শেষে খাত অনুযায়ী খরচ মিলিয়ে দেখুন।',
      'সঞ্চয়ের অংশ মাসের শুরুতে আলাদা ভাবুন।',
    ],
    bulletsEn: [
      'Write spending on the day it happens.',
      'At month’s end, compare spending by category.',
      'Set the savings part aside at the month’s start.',
    ],
  },
  calculators: {
    headingBn: 'কোন হিসাবের জন্য কোন ক্যালকুলেটর',
    headingEn: 'Which calculator for which calculation',
    paragraphsBn: [
      'ঋণ বা কিস্তির ক্ষেত্রে EMI ক্যালকুলেটর দিয়ে মাসিক কিস্তির পরিমাণ আগে জেনে নিন; কিস্তি আয়ের তুলনায় বেশি হলে মেয়াদ বাড়ানো বা ঋণের পরিমাণ কমানোর কথা ভাবুন। সুদের ক্যালকুলেটরে সরল ও চক্রবৃদ্ধি সুদের পার্থক্য দেখুন — মেয়াদ লম্বা হলে চক্রবৃদ্ধিতে মোট সুদ অনেক বেড়ে যায়, সঞ্চয়ের ক্ষেত্রে এটি সুবিধা, ঋণের ক্ষেত্রে বোঝা।',
      'শতকরা ক্যালকুলেটর ছাড়, নম্বর ও পরিবর্তনের হার বের করতে কাজে লাগে। বয়স ক্যালকুলেটরে জন্মতারিখ থেকে নির্দিষ্ট তারিখে বয়স বের হয়, যা আবেদনের বয়সসীমা মেলাতে দরকার হয়। BMI একটি সাধারণ নির্দেশক মাত্র — শরীরের গঠন ও পেশির পরিমাণ অনুযায়ী এর অর্থ বদলায়, তাই শুধু এই সংখ্যা দিয়ে স্বাস্থ্যের সিদ্ধান্ত নেবেন না; প্রয়োজনে চিকিৎসকের পরামর্শ নিন।',
    ],
    paragraphsEn: [
      'For a loan or instalment purchase, use the EMI calculator to know the monthly instalment first; if the instalment is high compared with income, consider a longer term or a smaller loan. In the interest calculator, compare simple and compound interest — over a long term compound interest grows much larger, which is an advantage for savings and a burden for a loan.',
      'The percentage calculator helps with discounts, marks and rates of change. The age calculator works out age on a given date from a birth date, which is needed to match application age limits. BMI is only a general indicator — its meaning changes with body build and muscle, so do not decide health questions from this number alone; take a doctor’s advice when needed.',
    ],
    bulletsBn: [
      'কিস্তি নেওয়ার আগে মাসিক পরিমাণ হিসাব করে নিন।',
      'লম্বা মেয়াদে চক্রবৃদ্ধি সুদের মোট অঙ্ক দেখুন।',
      'BMI শুধু নির্দেশক — স্বাস্থ্যের সিদ্ধান্তে চিকিৎসকের পরামর্শ নিন।',
    ],
    bulletsEn: [
      'Calculate the monthly amount before taking an instalment.',
      'Check the compound-interest total over a long term.',
      'BMI is only an indicator — take a doctor’s advice for health decisions.',
    ],
  },
};

/** Every lane-4 guide, for the regression test. */
export const ALL_THIN_LANE4_GUIDES: Array<[string, ThinGuide]> = [
  ...Object.entries(JOB_SUBJECT_GUIDES).map(([k, g]): [string, ThinGuide] => [`job-subjects/${k}`, g]),
  ...Object.entries(SYLLABUS_MOCK_GUIDES).map(([k, g]): [string, ThinGuide] => [`syllabus-mock/${k}`, g]),
  ['bcs-english', BCS_ENGLISH_GUIDE],
  ['recent-repeated', RECENT_REPEATED_GUIDE],
  ['nursing-mock', NURSING_MOCK_GUIDE],
  ...Object.entries(CLASS_GUIDES).map(([k, g]): [string, ThinGuide] => [`class/${k}`, g]),
  ...Object.entries(LIFE_GUIDES).map(([k, g]): [string, ThinGuide] => [`life/${k}`, g]),
];

export function thinGuideWordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}
