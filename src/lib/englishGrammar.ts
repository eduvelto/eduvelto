// Eduvelto — English Grammar hub (Day 3, 1 Dec 2026).
//
// Assembles grammar the site already teaches (Level 1 lessons 7–8,
// Level 2 lessons 1–3, the English grammar basics guide) into one
// hub, and adds the first real practice sets: 6 MCQs per topic with
// explanations. No dummy lessons — every topic links to real content
// and carries real practice. Original questions for this course.

export interface GrammarPracticeMcq {
  questionEn: string;
  questionBn: string;
  options: string[];
  answerIndex: number;
  explanationBn: string;
  explanationEn: string;
}

export interface GrammarTopic {
  id: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  links: Array<{ to: string; labelBn: string; labelEn: string }>;
  practice: GrammarPracticeMcq[];
}

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: 'simple-present',
    titleBn: 'Simple Present — অভ্যাস ও চিরন্তন সত্য',
    titleEn: 'Simple Present — Habits and Facts',
    summaryBn:
      'প্রতিদিনের অভ্যাস ও চিরন্তন সত্য বলতে Simple Present ব্যবহার করি: he/she/it-এর সঙ্গে ক্রিয়ায় -s/-es বসে — "She plays football." প্রশ্নে Do/Does — "Do you play?" "Does he play?"।',
    summaryEn:
      'Simple Present is for daily habits and always-true facts: he/she/it takes -s/-es on the verb — "She plays football." Questions use Do/Does — "Do you play?" "Does he play?"',
    links: [
      { to: '/english-course/level-1/lesson/simple-present', labelBn: 'লেভেল ১ পাঠ ৭ — Simple Present', labelEn: 'Level 1 Lesson 7 — Simple Present' },
      { to: '/learn/english-grammar-basics', labelBn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', labelEn: 'English grammar basics' },
    ],
    practice: [
      { questionEn: 'She ___ football every Friday.', questionBn: 'সে প্রতি শুক্রবার ফুটবল খেলে।', options: ['play', 'plays', 'playing', 'played'], answerIndex: 1, explanationBn: 'She-এর সঙ্গে -s — "plays"।', explanationEn: 'She takes -s: "plays".' },
      { questionEn: 'They ___ to school every day.', questionBn: 'তারা প্রতিদিন স্কুলে যায়।', options: ['go', 'goes', 'going', 'went'], answerIndex: 0, explanationBn: 'They-এর সঙ্গে মূল ক্রিয়া — "go"।', explanationEn: 'They takes the base verb: "go".' },
      { questionEn: '___ he play cricket?', questionBn: 'সে কি ক্রিকেট খেলে?', options: ['Do', 'Does', 'Is', 'Are'], answerIndex: 1, explanationBn: 'He-এর সঙ্গে Does — "Does he play?"।', explanationEn: 'He takes Does: "Does he play?"' },
      { questionEn: 'The sun ___ in the east.', questionBn: 'সূর্য পূর্ব দিকে ওঠে।', options: ['rise', 'rises', 'rising', 'rose'], answerIndex: 1, explanationBn: 'চিরন্তন সত্য — The sun-এর সঙ্গে rises।', explanationEn: 'An always-true fact — The sun takes "rises".' },
      { questionEn: 'He ___ not like tea.', questionBn: 'সে চা পছন্দ করে না।', options: ['do', 'does', 'is', 'are'], answerIndex: 1, explanationBn: 'না-বোধক: does not — "He does not like tea."।', explanationEn: 'Negative: does not — "He does not like tea."' },
      { questionEn: 'My mother ___ rice every morning.', questionBn: 'আমার মা প্রতিদিন সকালে ভাত রান্না করেন।', options: ['cook', 'cooks', 'cooking', 'cooked'], answerIndex: 1, explanationBn: 'My mother (she) — "cooks"।', explanationEn: 'My mother (she) takes "cooks".' },
    ],
  },
  {
    id: 'simple-past',
    titleBn: 'Simple Past — গতকাল ও অতীত',
    titleEn: 'Simple Past — Yesterday and the Past',
    summaryBn:
      'অতীতে শেষ হয়ে যাওয়া কাজ বলতে Simple Past: নিয়মিত ক্রিয়ায় -ed — played, watched; অনিয়মিত ক্রিয়ার রূপ বদলায় — go → went, eat → ate, buy → bought। প্রশ্নে Did — "Did you go?"।',
    summaryEn:
      'Simple Past is for finished past actions: regular verbs add -ed — played, watched; irregular verbs change — go → went, eat → ate, buy → bought. Questions use Did — "Did you go?"',
    links: [
      { to: '/english-course/level-1/lesson/simple-past', labelBn: 'লেভেল ১ পাঠ ৮ — Simple Past', labelEn: 'Level 1 Lesson 8 — Simple Past' },
    ],
    practice: [
      { questionEn: 'Yesterday I ___ to Dhaka.', questionBn: 'গতকাল আমি ঢাকা গিয়েছিলাম।', options: ['go', 'went', 'going', 'gone'], answerIndex: 1, explanationBn: 'go-এর past — went।', explanationEn: 'Past of go is went.' },
      { questionEn: 'She ___ a book yesterday.', questionBn: 'সে গতকাল একটি বই কিনেছিল।', options: ['buy', 'buys', 'bought', 'buying'], answerIndex: 2, explanationBn: 'buy-এর past — bought।', explanationEn: 'Past of buy is bought.' },
      { questionEn: '___ you watch TV last night?', questionBn: 'গতরাতে তুমি কি টিভি দেখেছিলে?', options: ['Do', 'Does', 'Did', 'Are'], answerIndex: 2, explanationBn: 'অতীতের প্রশ্নে Did — "Did you watch?"।', explanationEn: 'Past questions use Did: "Did you watch?"' },
      { questionEn: 'They ___ football yesterday.', questionBn: 'তারা গতকাল ফুটবল খেলেছিল।', options: ['play', 'plays', 'played', 'playing'], answerIndex: 2, explanationBn: 'নিয়মিত ক্রিয়ায় -ed — played।', explanationEn: 'Regular verb + -ed: played.' },
      { questionEn: 'I ___ not go to school yesterday.', questionBn: 'আমি গতকাল স্কুলে যাইনি।', options: ['do', 'does', 'did', 'is'], answerIndex: 2, explanationBn: 'অতীতের না-বোধক: did not — "I did not go."।', explanationEn: 'Past negative: did not — "I did not go."' },
      { questionEn: 'He ___ rice and fish at noon.', questionBn: 'সে দুপুরে ভাত ও মাছ খেয়েছিল।', options: ['eat', 'eats', 'ate', 'eating'], answerIndex: 2, explanationBn: 'eat-এর past — ate।', explanationEn: 'Past of eat is ate.' },
    ],
  },
  {
    id: 'present-continuous',
    titleBn: 'Present Continuous — এখন যা চলছে',
    titleEn: 'Present Continuous — What Is Happening Now',
    summaryBn:
      'এখন যা চলছে তা বলতে am/is/are + verb-ing: "I am reading." "She is cooking." I-এর সঙ্গে am, he/she/it-এর সঙ্গে is, you/we/they-এর সঙ্গে are।',
    summaryEn:
      'Present continuous is for what is happening now: am/is/are + verb-ing — "I am reading.", "She is cooking." I takes am, he/she/it takes is, you/we/they take are.',
    links: [
      { to: '/english-course/level-2/lesson/present-continuous', labelBn: 'লেভেল ২ পাঠ ১ — Present Continuous', labelEn: 'Level 2 Lesson 1 — Present Continuous' },
    ],
    practice: [
      { questionEn: 'I ___ reading a book now.', questionBn: 'আমি এখন বই পড়ছি।', options: ['is', 'are', 'am', 'be'], answerIndex: 2, explanationBn: 'I-এর সঙ্গে am — "I am reading."।', explanationEn: 'I takes am: "I am reading."' },
      { questionEn: 'She ___ cooking rice.', questionBn: 'সে ভাত রান্না করছে।', options: ['is', 'are', 'am', 'be'], answerIndex: 0, explanationBn: 'She-এর সঙ্গে is — "She is cooking."।', explanationEn: 'She takes is: "She is cooking."' },
      { questionEn: 'What is the -ing form of "make"?', questionBn: '"make"-এর -ing রূপ কী?', options: ['makeing', 'making', 'makes', 'made'], answerIndex: 1, explanationBn: 'e বাদ দিয়ে ing — making।', explanationEn: 'Drop the e, add ing: making.' },
      { questionEn: 'They ___ playing football.', questionBn: 'তারা ফুটবল খেলছে।', options: ['is', 'are', 'am', 'be'], answerIndex: 1, explanationBn: 'They-এর সঙ্গে are — "They are playing."।', explanationEn: 'They takes are: "They are playing."' },
      { questionEn: '___ you listening to me?', questionBn: 'তুমি কি আমার কথা শুনছো?', options: ['Is', 'Are', 'Am', 'Do'], answerIndex: 1, explanationBn: 'প্রশ্নে are আগে — "Are you listening?"।', explanationEn: 'Question: are first — "Are you listening?"' },
      { questionEn: 'He is not ___. He is studying.', questionBn: 'সে ঘুমাচ্ছে না। সে পড়াশোনা করছে।', options: ['sleep', 'sleeps', 'sleeping', 'slept'], answerIndex: 2, explanationBn: 'is not + verb-ing — "is not sleeping"।', explanationEn: 'is not + verb-ing: "is not sleeping".' },
    ],
  },
  {
    id: 'future-forms',
    titleBn: 'Future — will ও going to',
    titleEn: 'Future — will and going to',
    summaryBn:
      'ভবিষ্যৎ বলতে will (সিদ্ধান্ত ও প্রতিশ্রুতি — "I will help you.") ও going to (আগে থেকে ঠিক করা পরিকল্পনা — "I am going to visit Dhaka.")। Will সবার সঙ্গে একই রূপ।',
    summaryEn:
      'For the future use will (decisions and promises — "I will help you.") and going to (plans already made — "I am going to visit Dhaka."). Will is the same for everyone.',
    links: [
      { to: '/english-course/level-2/lesson/future-plans', labelBn: 'লেভেল ২ পাঠ ২ — ভবিষ্যৎ পরিকল্পনা', labelEn: 'Level 2 Lesson 2 — Future Plans' },
    ],
    practice: [
      { questionEn: 'I ___ help you with your homework.', questionBn: 'আমি তোমার বাড়ির কাজে সাহায্য করবো।', options: ['will', 'am', 'do', 'going'], answerIndex: 0, explanationBn: 'প্রতিশ্রুতি: will + মূল ক্রিয়া।', explanationEn: 'A promise: will + base verb.' },
      { questionEn: 'She ___ going to buy a book.', questionBn: 'সে একটি বই কিনতে যাচ্ছে।', options: ['am', 'is', 'are', 'will'], answerIndex: 1, explanationBn: 'She-এর সঙ্গে is — "She is going to buy."।', explanationEn: 'She takes is: "She is going to buy."' },
      { questionEn: '___ you come tomorrow?', questionBn: 'তুমি কি আগামীকাল আসবে?', options: ['Do', 'Are', 'Will', 'Did'], answerIndex: 2, explanationBn: 'ভবিষ্যৎ প্রশ্নে will আগে — "Will you come?"।', explanationEn: 'Future question: will first — "Will you come?"' },
      { questionEn: 'I will ___ go to school today.', questionBn: 'আমি আজ স্কুলে যাবো না।', options: ['no', 'not', 'never', 'none'], answerIndex: 1, explanationBn: 'will not — "I will not go."।', explanationEn: 'will not: "I will not go."' },
      { questionEn: 'We ___ going to play cricket on Friday.', questionBn: 'আমরা শুক্রবার ক্রিকেট খেলবো।', options: ['is', 'am', 'are', 'will'], answerIndex: 2, explanationBn: 'We-এর সঙ্গে are — "We are going to play."।', explanationEn: 'We takes are: "We are going to play."' },
      { questionEn: '— Will he come? — No, he ___.', questionBn: '— সে কি আসবে? — না, আসবে না।', options: ['will', 'won’t', 'isn’t', 'doesn’t'], answerIndex: 1, explanationBn: 'না-বোধক সংক্ষিপ্ত উত্তর: "No, he won’t."।', explanationEn: 'Short negative answer: "No, he won’t."' },
    ],
  },
];

GRAMMAR_TOPICS.push(
  {
    id: 'articles',
    titleBn: 'Articles — a, an, the',
    titleEn: 'Articles — a, an, the',
    summaryBn:
      'a/an অনির্দিষ্ট একটি বোঝায়: স্বরধ্বনি দিয়ে শুরু হলে an — an apple, an hour; ব্যঞ্জনধ্বনি দিয়ে শুরু হলে a — a book, a teacher। নির্দিষ্ট কিছু বোঝাতে the — "the book on the table"।',
    summaryEn:
      'a/an means one, not specific: use an before a vowel sound — an apple, an hour; a before a consonant sound — a book, a teacher. Use the for something specific — "the book on the table".',
    links: [
      { to: '/learn/english-grammar-basics', labelBn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', labelEn: 'English grammar basics' },
    ],
    practice: [
      { questionEn: '___ apple a day keeps the doctor away.', questionBn: 'প্রতিদিন একটি আপেল ডাক্তারকে দূরে রাখে।', options: ['A', 'An', 'The', '—'], answerIndex: 1, explanationBn: 'apple স্বরধ্বনি দিয়ে শুরু — an apple।', explanationEn: 'apple starts with a vowel sound: an apple.' },
      { questionEn: 'He is ___ teacher.', questionBn: 'তিনি একজন শিক্ষক।', options: ['a', 'an', 'the', '—'], answerIndex: 0, explanationBn: 'teacher ব্যঞ্জনধ্বনি দিয়ে শুরু — a teacher।', explanationEn: 'teacher starts with a consonant sound: a teacher.' },
      { questionEn: '___ sun rises in the east.', questionBn: 'সূর্য পূর্ব দিকে ওঠে।', options: ['A', 'An', 'The', '—'], answerIndex: 2, explanationBn: 'একটিমাত্র সূর্য — নির্দিষ্ট, তাই The।', explanationEn: 'Only one sun — specific, so The.' },
      { questionEn: 'I saw ___ elephant in the zoo.', questionBn: 'চিড়িয়াখানায় একটি হাতি দেখেছিলাম।', options: ['a', 'an', 'the', '—'], answerIndex: 1, explanationBn: 'elephant স্বরধ্বনি দিয়ে শুরু — an elephant।', explanationEn: 'elephant starts with a vowel sound: an elephant.' },
      { questionEn: 'She is ___ honest girl.', questionBn: 'সে একজন সৎ মেয়ে।', options: ['a', 'an', 'the', '—'], answerIndex: 1, explanationBn: 'honest-এর h উচ্চারিত হয় না — স্বরধ্বনি, তাই an।', explanationEn: 'honest starts with a vowel sound (silent h): an.' },
      { questionEn: 'Put the book on ___ table.', questionBn: 'বইটি টেবিলের উপর রাখুন।', options: ['a', 'an', 'the', '—'], answerIndex: 2, explanationBn: 'নির্দিষ্ট টেবিল — the table।', explanationEn: 'A specific table: the table.' },
    ],
  },
  {
    id: 'prepositions',
    titleBn: 'Prepositions — in, on, at',
    titleEn: 'Prepositions — in, on, at',
    summaryBn:
      'স্থান: in (ভেতরে/বড় জায়গা) — in Dhaka, in the room; on (উপরে) — on the table; at (নির্দিষ্ট স্থান) — at school, at home। সময়: in (মাস/বছর) — in January; on (দিন) — on Friday; at (ঘড়ির সময়) — at 8 o’clock।',
    summaryEn:
      'Place: in (inside / big places) — in Dhaka, in the room; on (on top) — on the table; at (a point) — at school, at home. Time: in (months/years) — in January; on (days) — on Friday; at (clock time) — at 8 o’clock.',
    links: [
      { to: '/learn/english-grammar-basics', labelBn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', labelEn: 'English grammar basics' },
      { to: '/english-course/level-1/lesson/directions-places', labelBn: 'লেভেল ১ পাঠ ১১ — পথের নির্দেশনা', labelEn: 'Level 1 Lesson 11 — Directions' },
    ],
    practice: [
      { questionEn: 'I live ___ Chattogram.', questionBn: 'আমি চট্টগ্রামে থাকি।', options: ['on', 'in', 'at', 'to'], answerIndex: 1, explanationBn: 'বড় জায়গা (শহর) — in।', explanationEn: 'A big place (city) takes in.' },
      { questionEn: 'The book is ___ the table.', questionBn: 'বইটি টেবিলের উপরে।', options: ['in', 'on', 'at', 'under'], answerIndex: 1, explanationBn: 'উপরে — on।', explanationEn: 'On top: on.' },
      { questionEn: 'My birthday is ___ December.', questionBn: 'আমার জন্মদিন ডিসেম্বরে।', options: ['on', 'in', 'at', 'of'], answerIndex: 1, explanationBn: 'মাস — in।', explanationEn: 'Months take in.' },
      { questionEn: 'We play football ___ Friday.', questionBn: 'আমরা শুক্রবার ফুটবল খেলি।', options: ['in', 'on', 'at', 'of'], answerIndex: 1, explanationBn: 'দিন — on।', explanationEn: 'Days take on.' },
      { questionEn: 'The class starts ___ ten o’clock.', questionBn: 'ক্লাস দশটায় শুরু হয়।', options: ['in', 'on', 'at', 'of'], answerIndex: 2, explanationBn: 'ঘড়ির সময় — at।', explanationEn: 'Clock time takes at.' },
      { questionEn: 'The bank is ___ front of the market.', questionBn: 'ব্যাংকটি বাজারের সামনে।', options: ['in', 'on', 'at', 'of'], answerIndex: 0, explanationBn: 'স্থির বাক্যাংশ: in front of।', explanationEn: 'Fixed phrase: in front of.' },
    ],
  },
  {
    id: 'comparatives',
    titleBn: 'Comparatives — তুলনা করা',
    titleEn: 'Comparatives — Comparing Things',
    summaryBn:
      'দুটি জিনিসের তুলনা: ছোট বিশেষণে -er — taller, bigger; লম্বা বিশেষণে more — more beautiful। সবচেয়ে বেশি: -est বা most — the tallest, the most interesting। good → better → best।',
    summaryEn:
      'Comparing two things: short adjectives add -er — taller, bigger; long adjectives use more — more beautiful. The most: -est or most — the tallest, the most interesting. good → better → best.',
    links: [
      { to: '/english-course/level-2/lesson/making-comparisons', labelBn: 'লেভেল ২ পাঠ ৩ — তুলনা করা', labelEn: 'Level 2 Lesson 3 — Making Comparisons' },
    ],
    practice: [
      { questionEn: 'Rina is ___ than Karim.', questionBn: 'রিনা করিমের চেয়ে লম্বা।', options: ['tall', 'taller', 'tallest', 'more tall'], answerIndex: 1, explanationBn: 'ছোট বিশেষণে -er + than — taller।', explanationEn: 'Short adjective + -er + than: taller.' },
      { questionEn: 'This book is ___ interesting than that one.', questionBn: 'এই বইটি ওই বইটির চেয়ে বেশি মজার।', options: ['more', 'most', 'interestinger', 'very'], answerIndex: 0, explanationBn: 'লম্বা বিশেষণে more — more interesting।', explanationEn: 'Long adjective uses more: more interesting.' },
      { questionEn: 'My English is ___ than before.', questionBn: 'আমার ইংরেজি আগের চেয়ে ভালো।', options: ['good', 'gooder', 'better', 'best'], answerIndex: 2, explanationBn: 'good-এর comparative — better।', explanationEn: 'Comparative of good is better.' },
      { questionEn: 'Rina is the ___ girl in the class.', questionBn: 'রিনা ক্লাসের সবচেয়ে লম্বা মেয়ে।', options: ['tall', 'taller', 'tallest', 'more tall'], answerIndex: 2, explanationBn: 'সবচেয়ে বোঝাতে the + -est — the tallest।', explanationEn: 'The most: the + -est — the tallest.' },
      { questionEn: 'This is the ___ book in the shop.', questionBn: 'এটি দোকানের সবচেয়ে মজার বই।', options: ['more interesting', 'most interesting', 'interestinger', 'interesting'], answerIndex: 1, explanationBn: 'the most interesting — superlative।', explanationEn: 'Superlative: the most interesting.' },
      { questionEn: 'Correct this: She is more taller than me.', questionBn: 'শুদ্ধ করুন: She is more taller than me।', options: ['She is taller than me.', 'She is more tall than me.', 'She is tallest than me.', 'She is tall than me.'], answerIndex: 0, explanationBn: '-er-এর সঙ্গে more বসে না — "taller"।', explanationEn: 'Never use more with -er: "taller".' },
    ],
  },
  {
    id: 'question-formation',
    titleBn: 'Question Formation — প্রশ্ন তৈরি করা',
    titleEn: 'Question Formation — Making Questions',
    summaryBn:
      'Wh-প্রশ্ন: What (কী), Where (কোথায়), When (কখন), Who (কে), Why (কেন), How (কীভাবে) — তারপর সহায়ক ক্রিয়া: "Where do you live?" Yes/No প্রশ্ন: Do/Does/Did আগে — "Do you like tea?"।',
    summaryEn:
      'Wh-questions: What, Where, When, Who, Why, How — then the helper verb: "Where do you live?" Yes/No questions start with Do/Does/Did — "Do you like tea?"',
    links: [
      { to: '/english-course/level-1/lesson/asking-questions', labelBn: 'লেভেল ১ পাঠ ৯ — প্রশ্ন করা', labelEn: 'Level 1 Lesson 9 — Asking Questions' },
    ],
    practice: [
      { questionEn: '___ do you live? — In Chattogram.', questionBn: 'তুমি কোথায় থাকো? — চট্টগ্রামে।', options: ['What', 'Where', 'When', 'Why'], answerIndex: 1, explanationBn: 'স্থান জানতে Where।', explanationEn: 'Where asks for a place.' },
      { questionEn: '___ is your birthday? — In December.', questionBn: 'তোমার জন্মদিন কখন? — ডিসেম্বরে।', options: ['What', 'Where', 'When', 'Who'], answerIndex: 2, explanationBn: 'সময় জানতে When।', explanationEn: 'When asks for a time.' },
      { questionEn: '___ you like football?', questionBn: 'তুমি কি ফুটবল পছন্দ করো?', options: ['Does', 'Do', 'Is', 'Are'], answerIndex: 1, explanationBn: 'You-এর সঙ্গে Do — "Do you like …?"।', explanationEn: 'You takes Do: "Do you like …?"' },
      { questionEn: '___ is your best friend?', questionBn: 'তোমার সেরা বন্ধু কে?', options: ['What', 'Where', 'Who', 'When'], answerIndex: 2, explanationBn: 'ব্যক্তি জানতে Who।', explanationEn: 'Who asks for a person.' },
      { questionEn: '___ are you laughing?', questionBn: 'তুমি হাসছো কেন?', options: ['What', 'Where', 'When', 'Why'], answerIndex: 3, explanationBn: 'কারণ জানতে Why।', explanationEn: 'Why asks for a reason.' },
      { questionEn: '___ he play cricket? — Yes, he does.', questionBn: 'সে কি ক্রিকেট খেলে? — হ্যাঁ, খেলে।', options: ['Do', 'Does', 'Is', 'Did'], answerIndex: 1, explanationBn: 'He-এর সঙ্গে Does — "Does he play?"।', explanationEn: 'He takes Does: "Does he play?"' },
    ],
  },
);

export function grammarTopicById(id: string): GrammarTopic | undefined {
  return GRAMMAR_TOPICS.find((t) => t.id === id);
}
