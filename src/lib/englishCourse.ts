// Eduvelto — English Course (Worker C, 30 Nov 2026; Day 3, 1 Dec 2026).
//
// A 5-level English course. Levels 1 (Basic) and 2 (Elementary)
// are complete — Levels 3–5 carry outlines + lesson TITLES ONLY,
// no lesson content, and every page labels them "coming soon"
// honestly. Static data only: zero Firestore reads/writes, no
// login, no paid API. Content is Bangla + English; the site
// language (useLanguage) picks which branch renders, same as the
// public guides (src/lib/publicGuides.ts).
//
// Lesson bodies live in ./englishCourseLevel1Bodies.ts (same
// meta/body split as the guides) so the hub can list lessons
// without pulling all the prose. The exam is MCQ-based — this
// platform's exams are MCQ-based; the speaking part is a guided
// SELF-ASSESSMENT checklist, clearly labelled self-assessed,
// never presented as automated speaking scoring.

export type CourseLevelStatus = 'complete' | 'coming-soon';

export interface CourseLessonMeta {
  slug: string;
  /** /english-course/level-1/lesson/<slug> (under /:lang). */
  path: string;
  order: number;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  minutes: number;
}

export interface CourseLevel {
  level: number;
  slug: string;
  path: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  status: CourseLevelStatus;
  /** Lesson titles only for coming-soon levels; full meta for Level 1. */
  lessonTitlesBn: string[];
  lessonTitlesEn: string[];
}

export interface CourseExample {
  en: string;
  bn: string;
}

export interface CourseVocab {
  en: string;
  bn: string;
}

export interface CoursePracticeItem {
  questionEn: string;
  questionBn: string;
  answerEn: string;
  answerBn: string;
}

export interface CourseLessonBody {
  explanationBn: string[];
  explanationEn: string[];
  examples: CourseExample[];
  vocabulary: CourseVocab[];
  practice: CoursePracticeItem[];
}

export interface PictureScene {
  slug: string;
  titleBn: string;
  titleEn: string;
  /** The scene, described in words — no external image is hotlinked. */
  sceneBn: string[];
  sceneEn: string[];
  promptsBn: string[];
  promptsEn: string[];
  modelSentences: CourseExample[];
  usefulWords: CourseVocab[];
}

export interface SpeakingChallenge {
  day: number;
  titleBn: string;
  titleEn: string;
  taskBn: string;
  taskEn: string;
  minutes: number;
  tipBn: string;
  tipEn: string;
}

export interface ExamMcq {
  id: string;
  lessonSlug: string;
  questionEn: string;
  questionBn: string;
  options: string[];
  /** Index into options (0-based). */
  answerIndex: number;
  explanationBn: string;
  explanationEn: string;
}

export interface SpeakingChecklistItem {
  id: string;
  bn: string;
  en: string;
}

export const COURSE_HUB_PATH = '/english-course';
export const LEVEL1_EXAM_PASS_MARK = 12; // out of 20 (60%)

export const COURSE_LEVELS: CourseLevel[] = [
  {
    level: 1,
    slug: 'level-1',
    path: '/english-course/level-1',
    titleBn: 'লেভেল ১ — বেসিক (Basic)',
    titleEn: 'Level 1 — Basic',
    summaryBn:
      'একদম শুরু থেকে ইংরেজি: বর্ণ ও উচ্চারণ, শুভেচ্ছা, নিজের পরিচয়, সংখ্যা ও সময়, দৈনন্দিন রুটিন, সহজ বর্তমান ও অতীত কাল, প্রশ্ন করা, বাজার ও পথের নির্দেশনা — সঙ্গে ছবি বর্ণনা, প্রতিদিনের বলার চ্যালেঞ্জ ও পরীক্ষা।',
    summaryEn:
      'English from the very start: alphabet and sounds, greetings, introducing yourself, numbers and time, daily routine, simple present and past, asking questions, shopping and directions — plus picture description, daily speaking challenges and an exam.',
    status: 'complete',
    lessonTitlesBn: [
      'ইংরেজি বর্ণমালা ও উচ্চারণ',
      'শুভেচ্ছা ও ভদ্র ভাষা',
      'নিজের পরিচয় দেওয়া',
      'সংখ্যা, সময় ও দিন',
      'আমার পরিবার ও বাড়ি',
      'আমার দৈনন্দিন রুটিন',
      'সহজ বর্তমান কাল (Simple Present)',
      'সহজ অতীত কাল (Simple Past)',
      'প্রশ্ন করা (Wh ও Yes/No)',
      'দোকান ও বাজারে',
      'পথের নির্দেশনা ও স্থান',
      'ছবি বর্ণনা করা',
    ],
    lessonTitlesEn: [
      'Alphabet and Sounds',
      'Greetings and Polite Words',
      'Introducing Yourself',
      'Numbers, Time and Days',
      'My Family and My Home',
      'My Daily Routine',
      'Simple Present Tense',
      'Simple Past Tense',
      'Asking Questions (Wh and Yes/No)',
      'At the Shop and Market',
      'Directions and Places',
      'Describing a Picture',
    ],
  },
  {
    level: 2,
    slug: 'level-2',
    path: '/english-course/level-2',
    titleBn: 'লেভেল ২ — এলিমেন্টারি (Elementary)',
    titleEn: 'Level 2 — Elementary',
    summaryBn:
      'বেসিকের পরের ধাপ: দৈনন্দিন কথোপকথন আরও লম্বা করা, বর্তমান চলমান কাল, ভবিষ্যৎ পরিকল্পনা, তুলনা করা ও মতামত দেওয়া — সঙ্গে আসল সংলাপ, বলার মিশন ও পরীক্ষা।',
    summaryEn:
      'The step after Basic: longer everyday conversations, present continuous, future plans, comparisons and giving opinions — with real dialogues, speaking missions and an exam.',
    status: 'complete',
    lessonTitlesBn: [
      'বর্তমান চলমান কাল',
      'ভবিষ্যৎ পরিকল্পনা বলা',
      'তুলনা করা',
      'মতামত দেওয়া ও একমত/দ্বিমত',
      'ফোনে কথা বলা',
      'আমন্ত্রণ ও প্রস্তাব',
      'অতীতের অভিজ্ঞতা বলা',
      'দৈনন্দিন সমস্যা ও সমাধান',
      'খাবার অর্ডার করা',
      'ভ্রমণের কথা বলা',
      'আবহাওয়া নিয়ে কথা',
      'ছোট গল্প পড়া ও বলা',
    ],
    lessonTitlesEn: [
      'Present Continuous',
      'Talking About Future Plans',
      'Making Comparisons',
      'Giving Opinions, Agreeing and Disagreeing',
      'Talking on the Phone',
      'Invitations and Suggestions',
      'Talking About Past Experiences',
      'Everyday Problems and Solutions',
      'Ordering Food',
      'Talking About Travel',
      'Talking About the Weather',
      'Reading and Retelling a Short Story',
    ],
  },
  {
    level: 3,
    slug: 'level-3',
    path: '/english-course/level-3',
    titleBn: 'লেভেল ৩ — ইন্টারমিডিয়েট (Intermediate)',
    titleEn: 'Level 3 — Intermediate',
    summaryBn:
      'মাঝারি স্তর: জটিল বাক্য, নানা কালের মিশ্রণ, আনুষ্ঠানিক ও অনানুষ্ঠানিক ভাষার পার্থক্য, মতামতের পক্ষে যুক্তি দেওয়া। পাঠের বিষয়বস্তু এখনো তৈরি হয়নি।',
    summaryEn:
      'Intermediate: complex sentences, mixing tenses, formal vs informal language, and arguing for an opinion. Lesson content is not written yet.',
    status: 'coming-soon',
    lessonTitlesBn: [
      'Present Perfect',
      'Past Continuous ও Past Perfect',
      'শর্তসাপেক্ষ বাক্য (Conditionals)',
      'Passive Voice',
      'Reported Speech',
      'আনুষ্ঠানিক চিঠি ও ইমেইল',
      'যুক্তি দিয়ে মতামত দেওয়া',
      'আলোচনা ও বিতর্ক',
      'সংবাদ পড়া ও সারাংশ',
      'চাকরির সাক্ষাৎকারের ইংরেজি',
      'উপস্থাপনা দেওয়া',
      'গল্প ও প্রবন্ধ লেখা',
    ],
    lessonTitlesEn: [
      'Present Perfect',
      'Past Continuous and Past Perfect',
      'Conditional Sentences',
      'Passive Voice',
      'Reported Speech',
      'Formal Letters and Emails',
      'Giving Opinions with Reasons',
      'Discussion and Debate',
      'Reading News and Summarising',
      'English for Job Interviews',
      'Giving a Presentation',
      'Writing Stories and Essays',
    ],
  },
  {
    level: 4,
    slug: 'level-4',
    path: '/english-course/level-4',
    titleBn: 'লেভেল ৪ — আপার ইন্টারমিডিয়েট (Upper Intermediate)',
    titleEn: 'Level 4 — Upper Intermediate',
    summaryBn:
      'উচ্চতর মাঝারি স্তর: সূক্ষ্ম অর্থের পার্থক্য, ভদ্রভাবে দ্বিমত, আলোচনায় নেতৃত্ব, লেখায় শৈলী। পাঠের বিষয়বস্তু এখনো তৈরি হয়নি।',
    summaryEn:
      'Upper Intermediate: subtle differences in meaning, polite disagreement, leading a discussion, and style in writing. Lesson content is not written yet.',
    status: 'coming-soon',
    lessonTitlesBn: [
      'নানা ধরনের Conditionals',
      'Modal Verbs — সূক্ষ্ম ব্যবহার',
      'Phrasal Verbs',
      'Idioms ও প্রবাদ',
      'ভদ্রভাবে দ্বিমত করা',
      'আলোচনায় নেতৃত্ব দেওয়া',
      'প্রবন্ধ লেখা — গঠন',
      'রিপোর্ট লেখা',
      'বক্তৃতা দেওয়া',
      'চলচ্চিত্র ও বই নিয়ে আলোচনা',
      'সামাজিক বিষয়ে মতামত',
      'পরীক্ষার লেখা — অনুশীলন',
    ],
    lessonTitlesEn: [
      'Mixed Conditionals',
      'Modal Verbs in Detail',
      'Phrasal Verbs',
      'Idioms and Proverbs',
      'Polite Disagreement',
      'Leading a Discussion',
      'Essay Writing — Structure',
      'Writing Reports',
      'Giving a Speech',
      'Discussing Films and Books',
      'Opinions on Social Issues',
      'Exam Writing Practice',
    ],
  },
  {
    level: 5,
    slug: 'level-5',
    path: '/english-course/level-5',
    titleBn: 'লেভেল ৫ — অ্যাডভান্সড (Advanced)',
    titleEn: 'Level 5 — Advanced',
    summaryBn:
      'উন্নত স্তর: সাবলীল ও নির্ভুল ইংরেজি, একাডেমিক লেখা, পেশাগত যোগাযোগ, বিতর্ক ও উপস্থাপনায় দক্ষতা। পাঠের বিষয়বস্তু এখনো তৈরি হয়নি।',
    summaryEn:
      'Advanced: fluent and accurate English, academic writing, professional communication, debate and presentation skills. Lesson content is not written yet.',
    status: 'coming-soon',
    lessonTitlesBn: [
      'একাডেমিক লেখা',
      'গবেষণা সারাংশ লেখা',
      'পেশাগত ইমেইল ও মিটিং',
      'আলোচনায় যুক্তি-তর্ক',
      'বিতর্ক — পক্ষে ও বিপক্ষে',
      'সূক্ষ্ম অর্থ ও রেজিস্টার',
      'সাহিত্য পড়া ও বিশ্লেষণ',
      'সিভি ও কভার লেটার',
      'সাক্ষাৎকার — উচ্চ স্তর',
      'জনসমক্ষে বক্তৃতা',
      'অনুবাদ অনুশীলন',
      'চূড়ান্ত প্রকল্প — উপস্থাপনা',
    ],
    lessonTitlesEn: [
      'Academic Writing',
      'Writing Research Summaries',
      'Professional Emails and Meetings',
      'Argumentation in Discussion',
      'Debate — For and Against',
      'Nuance and Register',
      'Reading and Analysing Literature',
      'CV and Cover Letter',
      'Interviews — Advanced',
      'Public Speaking',
      'Translation Practice',
      'Final Project — Presentation',
    ],
  },
];

export const LEVEL1_LESSONS: CourseLessonMeta[] = [
  { slug: 'alphabet-sounds', path: '/english-course/level-1/lesson/alphabet-sounds', order: 1, titleBn: 'ইংরেজি বর্ণমালা ও উচ্চারণ', titleEn: 'Alphabet and Sounds', summaryBn: '২৬টি বর্ণ, স্বরধ্বনি ও ব্যঞ্জনধ্বনি, এবং নিজের নামের বানান বলা।', summaryEn: 'The 26 letters, vowel and consonant sounds, and spelling your own name.', minutes: 15 },
  { slug: 'greetings', path: '/english-course/level-1/lesson/greetings', order: 2, titleBn: 'শুভেচ্ছা ও ভদ্র ভাষা', titleEn: 'Greetings and Polite Words', summaryBn: 'সকাল-বিকেলের শুভেচ্ছা, ধন্যবাদ, দুঃখিত বলা ও বিদায় নেওয়া।', summaryEn: 'Morning and evening greetings, saying thank you and sorry, and saying goodbye.', minutes: 15 },
  { slug: 'introducing-yourself', path: '/english-course/level-1/lesson/introducing-yourself', order: 3, titleBn: 'নিজের পরিচয় দেওয়া', titleEn: 'Introducing Yourself', summaryBn: 'নাম, বাড়ি, পেশা ও শখ — ৩০ সেকেন্ডে নিজের পরিচয়।', summaryEn: 'Name, home, work and hobbies — introducing yourself in 30 seconds.', minutes: 20 },
  { slug: 'numbers-time-days', path: '/english-course/level-1/lesson/numbers-time-days', order: 4, titleBn: 'সংখ্যা, সময় ও দিন', titleEn: 'Numbers, Time and Days', summaryBn: '১–১০০ সংখ্যা, ঘড়ির সময়, সপ্তাহের দিন ও মাসের নাম।', summaryEn: 'Numbers 1–100, telling the time, days of the week and months.', minutes: 20 },
  { slug: 'my-family-my-home', path: '/english-course/level-1/lesson/my-family-my-home', order: 5, titleBn: 'আমার পরিবার ও বাড়ি', titleEn: 'My Family and My Home', summaryBn: 'পরিবারের সদস্য, বাড়ির ঘর ও জিনিসপত্রের নাম।', summaryEn: 'Family members, rooms of the house and things in it.', minutes: 20 },
  { slug: 'daily-routine', path: '/english-course/level-1/lesson/daily-routine', order: 6, titleBn: 'আমার দৈনন্দিন রুটিন', titleEn: 'My Daily Routine', summaryBn: 'ঘুম থেকে ওঠা থেকে ঘুমাতে যাওয়া — দিনের কাজগুলো বলা।', summaryEn: 'From waking up to going to bed — talking about your day.', minutes: 20 },
  { slug: 'simple-present', path: '/english-course/level-1/lesson/simple-present', order: 7, titleBn: 'সহজ বর্তমান কাল (Simple Present)', titleEn: 'Simple Present Tense', summaryBn: 'অভ্যাস ও সত্য কথা বলা: I eat, She eats — s/es-এর নিয়ম।', summaryEn: 'Habits and facts: I eat, She eats — the s/es rule.', minutes: 25 },
  { slug: 'simple-past', path: '/english-course/level-1/lesson/simple-past', order: 8, titleBn: 'সহজ অতীত কাল (Simple Past)', titleEn: 'Simple Past Tense', summaryBn: 'গতকাল কী করেছি: I went, She played — নিয়মিত ও অনিয়মিত ক্রিয়া।', summaryEn: 'What I did yesterday: I went, She played — regular and irregular verbs.', minutes: 25 },
  { slug: 'asking-questions', path: '/english-course/level-1/lesson/asking-questions', order: 9, titleBn: 'প্রশ্ন করা (Wh ও Yes/No)', titleEn: 'Asking Questions (Wh and Yes/No)', summaryBn: 'What, Where, When, Who, Why, How আর Do/Does দিয়ে প্রশ্ন।', summaryEn: 'What, Where, When, Who, Why, How, and questions with Do/Does.', minutes: 25 },
  { slug: 'shopping-market', path: '/english-course/level-1/lesson/shopping-market', order: 10, titleBn: 'দোকান ও বাজারে', titleEn: 'At the Shop and Market', summaryBn: 'দাম জিজ্ঞাসা, দরদাম, কেনা-বেচার কথোপকথন।', summaryEn: 'Asking prices, bargaining, and buying and selling dialogues.', minutes: 20 },
  { slug: 'directions-places', path: '/english-course/level-1/lesson/directions-places', order: 11, titleBn: 'পথের নির্দেশনা ও স্থান', titleEn: 'Directions and Places', summaryBn: 'পথ জিজ্ঞাসা, ডানে-বামে, কাছে-দূরে, স্থানের নাম।', summaryEn: 'Asking the way, left and right, near and far, and place names.', minutes: 20 },
  { slug: 'picture-description-basics', path: '/english-course/level-1/lesson/picture-description-basics', order: 12, titleBn: 'ছবি বর্ণনা করা', titleEn: 'Describing a Picture', summaryBn: 'ছবিতে কী আছে — There is / There are দিয়ে বর্ণনা, রং ও কাজ।', summaryEn: 'What is in a picture — describing with There is / There are, colours and actions.', minutes: 25 },
];

// Day 3: Level 2 (Elementary) — complete. Titles mirror the Level 2
// outline in COURSE_LEVELS; bodies live in englishCourseLevel2Bodies.
export const LEVEL2_LESSONS: CourseLessonMeta[] = [
  { slug: 'present-continuous', path: '/english-course/level-2/lesson/present-continuous', order: 1, titleBn: 'বর্তমান চলমান কাল', titleEn: 'Present Continuous', summaryBn: 'এখন যা চলছে — am/is/are + verb-ing।', summaryEn: 'What is happening now — am/is/are + verb-ing.', minutes: 25 },
  { slug: 'future-plans', path: '/english-course/level-2/lesson/future-plans', order: 2, titleBn: 'ভবিষ্যৎ পরিকল্পনা বলা', titleEn: 'Talking About Future Plans', summaryBn: 'will ও going to দিয়ে পরিকল্পনা ও প্রতিশ্রুতি।', summaryEn: 'Plans and promises with will and going to.', minutes: 25 },
  { slug: 'making-comparisons', path: '/english-course/level-2/lesson/making-comparisons', order: 3, titleBn: 'তুলনা করা', titleEn: 'Making Comparisons', summaryBn: '-er, more, the most দিয়ে তুলনা।', summaryEn: 'Comparing with -er, more and the most.', minutes: 25 },
  { slug: 'giving-opinions', path: '/english-course/level-2/lesson/giving-opinions', order: 4, titleBn: 'মতামত দেওয়া ও একমত/দ্বিমত', titleEn: 'Giving Opinions and Agreeing/Disagreeing', summaryBn: 'I think … দিয়েও মতামত, ভদ্রভাবে একমত/দ্বিমত।', summaryEn: 'Opinions with I think …, and polite agreement and disagreement.', minutes: 20 },
  { slug: 'talking-on-the-phone', path: '/english-course/level-2/lesson/talking-on-the-phone', order: 5, titleBn: 'ফোনে কথা বলা', titleEn: 'Talking on the Phone', summaryBn: 'May I speak to …? বার্তা দেওয়া, ভুল নম্বর।', summaryEn: 'May I speak to …? Leaving a message and wrong numbers.', minutes: 20 },
  { slug: 'invitations-suggestions', path: '/english-course/level-2/lesson/invitations-suggestions', order: 6, titleBn: 'আমন্ত্রণ ও প্রস্তাব', titleEn: 'Invitations and Suggestions', summaryBn: 'Would you like to …? Let’s … How about …?', summaryEn: 'Would you like to …? Let’s … How about …?', minutes: 20 },
  { slug: 'past-experiences', path: '/english-course/level-2/lesson/past-experiences', order: 7, titleBn: 'অতীতের অভিজ্ঞতা বলা', titleEn: 'Talking About Past Experiences', summaryBn: 'first, then, finally দিয়ে অতীতের গল্প।', summaryEn: 'Past stories with first, then, finally.', minutes: 25 },
  { slug: 'everyday-problems', path: '/english-course/level-2/lesson/everyday-problems', order: 8, titleBn: 'দৈনন্দিন সমস্যা ও সমাধান', titleEn: 'Everyday Problems and Solutions', summaryBn: 'সমস্যা বলা, সাহায্য চাওয়া, You should …।', summaryEn: 'Describing a problem, asking for help, and You should ….', minutes: 20 },
  { slug: 'ordering-food', path: '/english-course/level-2/lesson/ordering-food', order: 9, titleBn: 'খাবার অর্ডার করা', titleEn: 'Ordering Food', summaryBn: 'I would like … Can I have …? বিল চাওয়া।', summaryEn: 'I would like … Can I have …? Asking for the bill.', minutes: 20 },
  { slug: 'talking-about-travel', path: '/english-course/level-2/lesson/talking-about-travel', order: 10, titleBn: 'ভ্রমণের কথা বলা', titleEn: 'Talking About Travel', summaryBn: 'by bus/train, টিকিট, কতদিন থাকবেন।', summaryEn: 'By bus/train, tickets, and how long you will stay.', minutes: 25 },
  { slug: 'talking-about-weather', path: '/english-course/level-2/lesson/talking-about-weather', order: 11, titleBn: 'আবহাওয়া নিয়ে কথা', titleEn: 'Talking About the Weather', summaryBn: 'It is sunny/raining — আবহাওয়া ও ঋতু।', summaryEn: 'It is sunny/raining — weather and seasons.', minutes: 20 },
  { slug: 'short-story', path: '/english-course/level-2/lesson/short-story', order: 12, titleBn: 'ছোট গল্প পড়া ও বলা', titleEn: 'Reading and Telling a Short Story', summaryBn: 'Once there was … — গল্পের ছক ও পুনরায় বলা।', summaryEn: 'Once there was … — the story frame and retelling.', minutes: 25 },
];

export function level2LessonBySlug(slug: string): CourseLessonMeta | undefined {
  return LEVEL2_LESSONS.find((l) => l.slug === slug);
}

export function courseLevelBySlug(slug: string): CourseLevel | undefined {
  return COURSE_LEVELS.find((l) => l.slug === slug);
}

export function level1LessonBySlug(slug: string): CourseLessonMeta | undefined {
  return LEVEL1_LESSONS.find((l) => l.slug === slug);
}

/** Every public route this course adds (bn/en share the same
 *  path — the /:lang segment carries the language). */
export const ENGLISH_COURSE_ROUTES: string[] = [
  '/english-course',
  '/english-course/level-1',
  '/english-course/level-2',
  '/english-course/level-3',
  '/english-course/level-4',
  '/english-course/level-5',
  '/english-course/grammar',
  '/english-course/certificate',
  '/english-course/level-1/picture-description',
  '/english-course/level-1/challenges',
  '/english-course/level-1/exam',
  '/english-course/level-2/exam',
  ...LEVEL1_LESSONS.map((l) => l.path),
  ...LEVEL2_LESSONS.map((l) => l.path),
];

// ------------------------------------------------------------------
// Picture Description (Level 1) — text-described scenes only.
// No external image is hotlinked; each scene is described in
// words and the learner describes it back in English.
// ------------------------------------------------------------------

export const PICTURE_SCENES: PictureScene[] = [
  {
    slug: 'village-morning',
    titleBn: 'দৃশ্য ১ — গ্রামের সকাল',
    titleEn: 'Scene 1 — A Village Morning',
    sceneBn: [
      'একটি ছোট গ্রামের বাড়ির সামনে একটি বড় আম গাছ আছে। গাছের নিচে একজন বৃদ্ধ বসে আছেন। একজন মেয়ে বালতি নিয়ে কল থেকে পানি আনছে। আকাশে সূর্য উঠছে, আর দুটি মুরগি উঠানে ঘুরছে। বাড়ির পাশে একটি ছোট পুকুর আছে।',
    ],
    sceneEn: [
      'In front of a small village house there is a big mango tree. An old man is sitting under the tree. A girl is bringing water from the tube-well with a bucket. The sun is rising in the sky, and two hens are walking in the yard. There is a small pond beside the house.',
    ],
    promptsBn: ['ছবিতে কয়টি গাছ আছে?', 'মেয়েটি কী করছে?', 'বৃদ্ধ কোথায় বসে আছেন?', 'আকাশে কী দেখা যাচ্ছে?'],
    promptsEn: ['How many trees are in the picture?', 'What is the girl doing?', 'Where is the old man sitting?', 'What can you see in the sky?'],
    modelSentences: [
      { en: 'There is a big mango tree in front of the house.', bn: 'বাড়ির সামনে একটি বড় আম গাছ আছে।' },
      { en: 'An old man is sitting under the tree.', bn: 'একজন বৃদ্ধ গাছের নিচে বসে আছেন।' },
      { en: 'A girl is bringing water with a bucket.', bn: 'একটি মেয়ে বালতি দিয়ে পানি আনছে।' },
      { en: 'The sun is rising in the sky.', bn: 'আকাশে সূর্য উঠছে।' },
      { en: 'Two hens are walking in the yard.', bn: 'দুটি মুরগি উঠানে হাঁটছে।' },
      { en: 'There is a small pond beside the house.', bn: 'বাড়ির পাশে একটি ছোট পুকুর আছে।' },
    ],
    usefulWords: [
      { en: 'mango tree', bn: 'আম গাছ' },
      { en: 'old man', bn: 'বৃদ্ধ' },
      { en: 'bucket', bn: 'বালতি' },
      { en: 'tube-well', bn: 'কল / নলকূপ' },
      { en: 'yard', bn: 'উঠান' },
      { en: 'pond', bn: 'পুকুর' },
    ],
  },
  {
    slug: 'busy-market',
    titleBn: 'দৃশ্য ২ — ব্যস্ত বাজার',
    titleEn: 'Scene 2 — A Busy Market',
    sceneBn: [
      'একটি ব্যস্ত বাজারে অনেক দোকান আছে। একজন দোকানদার টমেটো ও আলু বিক্রি করছেন। একজন মহিলা দাম জিজ্ঞাসা করছেন। একজন ছেলে তার মায়ের হাত ধরে হাঁটছে। রাস্তায় একটি রিকশা যাচ্ছে। আরও অনেক মানুষ কেনাকাটা করছে।',
    ],
    sceneEn: [
      'There are many shops in a busy market. A shopkeeper is selling tomatoes and potatoes. A woman is asking the price. A boy is walking, holding his mother’s hand. A rickshaw is going down the road.',
    ],
    promptsBn: ['দোকানদার কী বিক্রি করছেন?', 'মহিলাটি কী করছেন?', 'ছেলেটি কার হাত ধরে আছে?', 'রাস্তায় কী যাচ্ছে?'],
    promptsEn: ['What is the shopkeeper selling?', 'What is the woman doing?', 'Whose hand is the boy holding?', 'What is going down the road?'],
    modelSentences: [
      { en: 'There are many shops in the market.', bn: 'বাজারে অনেক দোকান আছে।' },
      { en: 'The shopkeeper is selling tomatoes and potatoes.', bn: 'দোকানদার টমেটো ও আলু বিক্রি করছেন।' },
      { en: 'A woman is asking the price.', bn: 'একজন মহিলা দাম জিজ্ঞাসা করছেন।' },
      { en: 'A boy is walking with his mother.', bn: 'একটি ছেলে তার মায়ের সঙ্গে হাঁটছে।' },
      { en: 'A rickshaw is going down the road.', bn: 'রাস্তা দিয়ে একটি রিকশা যাচ্ছে।' },
    ],
    usefulWords: [
      { en: 'shopkeeper', bn: 'দোকানদার' },
      { en: 'tomato', bn: 'টমেটো' },
      { en: 'potato', bn: 'আলু' },
      { en: 'price', bn: 'দাম' },
      { en: 'rickshaw', bn: 'রিকশা' },
      { en: 'busy', bn: 'ব্যস্ত' },
    ],
  },
  {
    slug: 'classroom',
    titleBn: 'দৃশ্য ৩ — শ্রেণিকক্ষ',
    titleEn: 'Scene 3 — A Classroom',
    sceneBn: [
      'একটি শ্রেণিকক্ষে বিশজন ছাত্রছাত্রী বসে আছে। শিক্ষক বোর্ডে ইংরেজি শব্দ লিখছেন। একজন ছাত্রী হাত তুলে প্রশ্ন করছে। টেবিলে বই, খাতা ও কলম আছে। জানালা দিয়ে আলো আসছে। শিক্ষক হাসছেন। সবাই মনোযোগ দিয়ে শুনছে।',
    ],
    sceneEn: [
      'Twenty students are sitting in a classroom. The teacher is writing English words on the board. A girl is raising her hand to ask a question. There are books, notebooks and pens on the desks. Light is coming through the window.',
    ],
    promptsBn: ['শ্রেণিকক্ষে কতজন ছাত্রছাত্রী আছে?', 'শিক্ষক কী করছেন?', 'ছাত্রীটি কেন হাত তুলেছে?', 'টেবিলে কী আছে?'],
    promptsEn: ['How many students are in the classroom?', 'What is the teacher doing?', 'Why is the girl raising her hand?', 'What is on the desks?'],
    modelSentences: [
      { en: 'Twenty students are sitting in the classroom.', bn: 'শ্রেণিকক্ষে বিশজন ছাত্রছাত্রী বসে আছে।' },
      { en: 'The teacher is writing English words on the board.', bn: 'শিক্ষক বোর্ডে ইংরেজি শব্দ লিখছেন।' },
      { en: 'A girl is raising her hand to ask a question.', bn: 'একটি মেয়ে প্রশ্ন করার জন্য হাত তুলেছে।' },
      { en: 'There are books and pens on the desks.', bn: 'টেবিলে বই ও কলম আছে।' },
      { en: 'Light is coming through the window.', bn: 'জানালা দিয়ে আলো আসছে।' },
    ],
    usefulWords: [
      { en: 'classroom', bn: 'শ্রেণিকক্ষ' },
      { en: 'teacher', bn: 'শিক্ষক' },
      { en: 'board', bn: 'বোর্ড' },
      { en: 'notebook', bn: 'খাতা' },
      { en: 'window', bn: 'জানালা' },
      { en: 'raise your hand', bn: 'হাত তোলা' },
    ],
  },
  {
    slug: 'rainy-day',
    titleBn: 'দৃশ্য ৪ — বৃষ্টির দিনে পার্ক',
    titleEn: 'Scene 4 — A Park on a Rainy Day',
    sceneBn: [
      'বৃষ্টি পড়ছে। পার্কে তিনজন শিশু ছাতা নিয়ে খেলছে। একটি ছেলে পানিতে লাফ দিচ্ছে। একজন মহিলা বেঞ্চে বসে তাদের দেখছেন। গাছগুলো ভিজে গেছে, আর আকাশ মেঘলা। শিশুরা খুব খুশি। তারা বৃষ্টিতে ভিজে খেলছে।',
    ],
    sceneEn: [
      'It is raining. Three children are playing in the park with umbrellas. A boy is jumping in the water. A woman is sitting on a bench and watching them. The trees are wet, and the sky is cloudy.',
    ],
    promptsBn: ['আবহাওয়া কেমন?', 'শিশুরা কী করছে?', 'মহিলাটি কোথায় বসে আছেন?', 'আকাশ কেমন দেখাচ্ছে?'],
    promptsEn: ['What is the weather like?', 'What are the children doing?', 'Where is the woman sitting?', 'What does the sky look like?'],
    modelSentences: [
      { en: 'It is raining.', bn: 'বৃষ্টি পড়ছে।' },
      { en: 'Three children are playing in the park.', bn: 'তিনজন শিশু পার্কে খেলছে।' },
      { en: 'A boy is jumping in the water.', bn: 'একটি ছেলে পানিতে লাফ দিচ্ছে।' },
      { en: 'A woman is sitting on a bench.', bn: 'একজন মহিলা বেঞ্চে বসে আছেন।' },
      { en: 'The trees are wet and the sky is cloudy.', bn: 'গাছগুলো ভিজে গেছে আর আকাশ মেঘলা।' },
    ],
    usefulWords: [
      { en: 'rain', bn: 'বৃষ্টি' },
      { en: 'umbrella', bn: 'ছাতা' },
      { en: 'bench', bn: 'বেঞ্চ' },
      { en: 'cloudy', bn: 'মেঘলা' },
      { en: 'wet', bn: 'ভেজা' },
      { en: 'jump', bn: 'লাফ দেওয়া' },
    ],
  },
];

// ------------------------------------------------------------------
// Daily Speaking Challenges (Level 1) — 14 days, short and doable.
// Speaking is practised aloud by the learner; nothing here is
// recorded or scored by the site.
// ------------------------------------------------------------------

export const LEVEL1_CHALLENGES: SpeakingChallenge[] = [
  { day: 1, titleBn: 'নাম ও বানান', titleEn: 'Name and Spelling', taskBn: 'আয়নার সামনে দাঁড়িয়ে নিজের নাম বলুন, তারপর বানান করে বলুন: "My name is … M-A-H-…"। ৫ বার বলুন।', taskEn: 'Stand in front of a mirror, say your name, then spell it aloud: "My name is … M-A-H-…". Say it 5 times.', minutes: 2, tipBn: 'প্রতিটি বর্ণ স্পষ্ট করে বলুন।', tipEn: 'Say every letter clearly.' },
  { day: 2, titleBn: 'শুভেচ্ছা বিনিময়', titleEn: 'Exchanging Greetings', taskBn: 'আজ পরিবারের তিনজনকে ইংরেজিতে শুভেচ্ছা জানান: "Good morning", "How are you?" ও "Thank you" ব্যবহার করুন।', taskEn: 'Greet three family members in English today, using "Good morning", "How are you?" and "Thank you".', minutes: 3, tipBn: 'উত্তর শুনে "I am fine, thank you" বলুন।', tipEn: 'After their reply, say "I am fine, thank you".' },
  { day: 3, titleBn: '৩০ সেকেন্ডের পরিচয়', titleEn: 'Introduce Yourself in 30 Seconds', taskBn: 'নিজের নাম, বাড়ি, পেশা ও শখ — ৩০ সেকেন্ডে নিজের পরিচয় জোরে বলুন। সময় মেপে দেখুন।', taskEn: 'Say your name, home, work and hobby aloud in 30 seconds. Time yourself.', minutes: 2, tipBn: '"I am … I live in … I like …" — এই ছকটি ব্যবহার করুন।', tipEn: 'Use this frame: "I am … I live in … I like …".' },
  { day: 4, titleBn: 'সংখ্যা গোনা', titleEn: 'Counting Numbers', taskBn: '১ থেকে ৫০ পর্যন্ত ইংরেজিতে জোরে গুনুন। তারপর ঘরের জিনিস গুনুন: "One chair, two chairs…"।', taskEn: 'Count aloud in English from 1 to 50. Then count things in your room: "One chair, two chairs…".', minutes: 3, tipBn: 'ভুল হলে আবার শুরু থেকে গুনুন, থামবেন না।', tipEn: 'If you make a mistake, start again from the beginning.' },
  { day: 5, titleBn: 'সময় বলা', titleEn: 'Telling the Time', taskBn: 'দিনে ৫ বার ঘড়ি দেখে সময় বলুন: "It is three o’clock", "It is half past four"।', taskEn: 'Look at the clock 5 times today and say the time aloud: "It is three o’clock", "It is half past four".', minutes: 2, tipBn: 'প্রতিবার পূর্ণ বাক্যে বলুন, শুধু সংখ্যা নয়।', tipEn: 'Say the full sentence each time, not just the number.' },
  { day: 6, titleBn: 'পরিবারের পরিচয়', titleEn: 'Introducing Your Family', taskBn: 'পরিবারের ৪ জন সদস্যের নাম ও সম্পর্ক বলুন: "This is my father. His name is …"।', taskEn: 'Introduce 4 family members by name and relation: "This is my father. His name is …".', minutes: 3, tipBn: 'প্রত্যেকের একটি পছন্দের কাজও যোগ করুন: "He likes …"।', tipEn: 'Add one thing each person likes: "He likes …".' },
  { day: 7, titleBn: 'আমার দিন', titleEn: 'My Day', taskBn: 'আজ সকাল থেকে এখন পর্যন্ত যা করেছেন, ৫টি বাক্যে বলুন: "I woke up at six. I brushed my teeth…"।', taskEn: 'Say in 5 sentences what you have done since this morning: "I woke up at six. I brushed my teeth…".', minutes: 3, tipBn: 'Simple present দিয়ে অভ্যাস বলুন, past দিয়ে আজকের কাজ বলুন।', tipEn: 'Use simple present for habits and past for today’s actions.' },
  { day: 8, titleBn: 'আমার রুটিন', titleEn: 'My Routine', taskBn: 'আপনার প্রতিদিনের রুটিন ৬টি বাক্যে বলুন: "I wake up at … I eat breakfast at …"।', taskEn: 'Say your daily routine in 6 sentences: "I wake up at … I eat breakfast at …".', minutes: 3, tipBn: 'সময় যোগ করুন — "at seven o’clock"।', tipEn: 'Add the time — "at seven o’clock".' },
  { day: 9, titleBn: 'গতকালের গল্প', titleEn: 'Yesterday’s Story', taskBn: 'গতকাল কী করেছিলেন, ৫টি বাক্যে বলুন: "Yesterday I went to … I played … I watched …"।', taskEn: 'Say in 5 sentences what you did yesterday: "Yesterday I went to … I played … I watched …".', minutes: 3, tipBn: 'went, played, watched, ate — past form মনে রাখুন।', tipEn: 'Remember the past forms: went, played, watched, ate.' },
  { day: 10, titleBn: 'প্রশ্নের খেলা', titleEn: 'The Question Game', taskBn: 'পরিবারের একজনকে ৫টি ইংরেজি প্রশ্ন করুন: "What is your favourite food?", "Where do you live?"।', taskEn: 'Ask a family member 5 questions in English: "What is your favourite food?", "Where do you live?".', minutes: 5, tipBn: 'What, Where, When, Who, Why — প্রতিটি দিয়ে একটি করে প্রশ্ন করুন।', tipEn: 'Ask one question with each of What, Where, When, Who and Why.' },
  { day: 11, titleBn: 'বাজারের কথোপকথন', titleEn: 'Market Dialogue', taskBn: 'একটি দোকানদার-ক্রেতা সংলাপ একা দুই ভূমিকায় বলুন: "How much is this?" — "It is fifty taka."।', taskEn: 'Act out a shopkeeper–customer dialogue alone, playing both parts: "How much is this?" — "It is fifty taka."', minutes: 5, tipBn: 'দাম, সংখ্যা ও "please / thank you" ব্যবহার করুন।', tipEn: 'Use prices, numbers and "please / thank you".' },
  { day: 12, titleBn: 'পথ জিজ্ঞাসা', titleEn: 'Asking the Way', taskBn: 'কাল্পনিকভাবে কাউকে পথ জিজ্ঞাসা করুন: "Excuse me, where is the hospital?" তারপর নিজেই উত্তর দিন।', taskEn: 'Pretend to ask someone the way: "Excuse me, where is the hospital?" Then answer it yourself.', minutes: 3, tipBn: '"Go straight, turn left, turn right" ব্যবহার করুন।', tipEn: 'Use "Go straight, turn left, turn right".' },
  { day: 13, titleBn: 'ছবি বর্ণনা', titleEn: 'Describing a Picture', taskBn: 'ছবি বর্ণনা পাতার একটি দৃশ্য বেছে ৫টি বাক্যে বর্ণনা করুন — না দেখে, মনে করে বলার চেষ্টা করুন।', taskEn: 'Pick one scene from the picture-description page and describe it in 5 sentences — try it from memory, without looking.', minutes: 5, tipBn: '"There is … / There are …" দিয়ে শুরু করুন।', tipEn: 'Start with "There is … / There are …".' },
  { day: 14, titleBn: 'আমার সপ্তাহ', titleEn: 'My Week', taskBn: 'এই ১৪ দিনে যা শিখেছেন, ১ মিনিটে বলুন: পরিচয়, রুটিন, গতকাল, বাজার ও ছবি বর্ণনা থেকে একটি করে বাক্য।', taskEn: 'In one minute, say what you learned in these 14 days: one sentence each for introduction, routine, yesterday, the market and picture description.', minutes: 2, tipBn: 'আটকে গেলে পাঠগুলো আবার পড়ে তারপর বলুন।', tipEn: 'If you get stuck, re-read the lessons and then try again.' },
];

// ------------------------------------------------------------------
// Level 1 Exam — 20 MCQs, 2 per lesson area (lessons 1–10) plus
// picture description. Pass mark 12/20 (60%). Explanations are
// written in the data — never invented at render time.
// ------------------------------------------------------------------

export const LEVEL1_EXAM: ExamMcq[] = [
  { id: 'L1E01', lessonSlug: 'alphabet-sounds', questionEn: 'Which word starts with a vowel sound?', questionBn: 'কোন শব্দটি স্বরধ্বনি দিয়ে শুরু হয়?', options: ['Ball', 'Apple', 'Cat', 'Dog'], answerIndex: 1, explanationBn: 'Apple-এর প্রথম ধ্বনি A — একটি স্বরধ্বনি (vowel)। B, C, D ব্যঞ্জনধ্বনি।', explanationEn: 'Apple starts with the vowel sound A. B, C and D are consonants.' },
  { id: 'L1E02', lessonSlug: 'alphabet-sounds', questionEn: 'How do you spell "cat"?', questionBn: '"cat" শব্দটির বানান কী?', options: ['K-A-T', 'C-A-T', 'S-A-T', 'C-E-T'], answerIndex: 1, explanationBn: 'Cat বানান C-A-T।', explanationEn: 'Cat is spelled C-A-T.' },
  { id: 'L1E03', lessonSlug: 'greetings', questionEn: 'What do you say in the morning?', questionBn: 'সকালে কী বলা হয়?', options: ['Good night', 'Good morning', 'Good evening', 'Goodbye'], answerIndex: 1, explanationBn: 'সকালে "Good morning" বলা হয়। Good night ঘুমাতে যাওয়ার সময়।', explanationEn: 'In the morning we say "Good morning". "Good night" is for bedtime.' },
  { id: 'L1E04', lessonSlug: 'greetings', questionEn: 'Someone says "Thank you". What do you reply?', questionBn: 'কেউ "Thank you" বললে কী উত্তর দেবেন?', options: ['Sorry', 'You are welcome', 'Goodbye', 'Hello'], answerIndex: 1, explanationBn: '"Thank you"-এর উত্তরে "You are welcome" বলা হয়।', explanationEn: 'The reply to "Thank you" is "You are welcome".' },
  { id: 'L1E05', lessonSlug: 'introducing-yourself', questionEn: 'Choose the correct introduction.', questionBn: 'সঠিক পরিচয়টি বেছে নিন।', options: ['My name is Rina.', 'My name Rina.', 'I name is Rina.', 'Name my is Rina.'], answerIndex: 0, explanationBn: 'সঠিক বাক্য: "My name is Rina." — is বাদ দেওয়া যাবে না।', explanationEn: 'Correct: "My name is Rina." — "is" cannot be left out.' },
  { id: 'L1E06', lessonSlug: 'introducing-yourself', questionEn: '"I ___ from Bangladesh." — which word fits?', questionBn: '"I ___ from Bangladesh." — কোন শব্দটি বসবে?', options: ['is', 'are', 'am', 'be'], answerIndex: 2, explanationBn: 'I-এর সঙ্গে am বসে: "I am from Bangladesh."', explanationEn: 'With "I" we use "am": "I am from Bangladesh."' },
  { id: 'L1E07', lessonSlug: 'numbers-time-days', questionEn: 'What is "It is half past three" in numbers?', questionBn: '"It is half past three" সংখ্যায় কত?', options: ['3:00', '3:30', '2:30', '4:30'], answerIndex: 1, explanationBn: 'Half past three মানে ৩:৩০।', explanationEn: '"Half past three" means 3:30.' },
  { id: 'L1E08', lessonSlug: 'numbers-time-days', questionEn: 'Which day comes after Friday?', questionBn: 'শুক্রবারের পর কোন দিন আসে?', options: ['Thursday', 'Saturday', 'Sunday', 'Monday'], answerIndex: 1, explanationBn: 'সপ্তাহের ক্রম: … Thursday, Friday, Saturday, Sunday …', explanationEn: 'The order of the week is … Thursday, Friday, Saturday, Sunday …' },
  { id: 'L1E09', lessonSlug: 'my-family-my-home', questionEn: 'Your mother’s brother is your…', questionBn: 'আপনার মায়ের ভাই আপনার…', options: ['uncle', 'aunt', 'cousin', 'nephew'], answerIndex: 0, explanationBn: 'মায়ের ভাই হলো uncle (মামা)।', explanationEn: 'Your mother’s brother is your uncle.' },
  { id: 'L1E10', lessonSlug: 'my-family-my-home', questionEn: 'Where do you sleep?', questionBn: 'আপনি কোথায় ঘুমান?', options: ['In the kitchen', 'In the bathroom', 'In the bedroom', 'In the garden'], answerIndex: 2, explanationBn: 'ঘুমানোর ঘর bedroom। রান্নাঘর kitchen, গোসলখানা bathroom।', explanationEn: 'The bedroom is where you sleep. Kitchen is for cooking, bathroom for washing.' },
  { id: 'L1E11', lessonSlug: 'daily-routine', questionEn: 'Choose the correct sentence.', questionBn: 'সঠিক বাক্যটি বেছে নিন।', options: ['I brush my teeth every morning.', 'I brush my tooth every morning.', 'I brushing my teeth every morning.', 'I brushes my teeth every morning.'], answerIndex: 0, explanationBn: '"I brush my teeth" — I-এর সঙ্গে brush, teeth বহুবচন।', explanationEn: '"I brush my teeth" — "brush" with "I", and "teeth" is plural.' },
  { id: 'L1E12', lessonSlug: 'daily-routine', questionEn: '"She ___ breakfast at 7 o’clock." — which word fits?', questionBn: '"She ___ breakfast at 7 o’clock." — কোন শব্দটি বসবে?', options: ['eat', 'eats', 'eating', 'ate'], answerIndex: 1, explanationBn: 'She-এর সঙ্গে eats: "She eats breakfast at 7 o’clock."', explanationEn: 'With "She" we use "eats": "She eats breakfast at 7 o’clock."' },
  { id: 'L1E13', lessonSlug: 'simple-present', questionEn: 'Choose the correct sentence.', questionBn: 'সঠিক বাক্যটি বেছে নিন।', options: ['He play football.', 'He plays football.', 'He playing football.', 'He played football every day.'], answerIndex: 1, explanationBn: 'He-এর সঙ্গে plays। "He played" অতীত কাল — every day-এর সঙ্গে যায় না।', explanationEn: 'With "He" we use "plays". "He played" is past tense and does not go with "every day".' },
  { id: 'L1E14', lessonSlug: 'simple-present', questionEn: '"They ___ to school every day." — which word fits?', questionBn: '"They ___ to school every day." — কোন শব্দটি বসবে?', options: ['go', 'goes', 'going', 'went'], answerIndex: 0, explanationBn: 'They-এর সঙ্গে go: "They go to school every day."', explanationEn: 'With "They" we use "go": "They go to school every day."' },
  { id: 'L1E15', lessonSlug: 'simple-past', questionEn: 'What is the past form of "go"?', questionBn: '"go"-এর past form কী?', options: ['goed', 'going', 'went', 'gone to'], answerIndex: 2, explanationBn: 'Go-এর past form went (অনিয়মিত ক্রিয়া)।', explanationEn: 'The past form of "go" is "went" (irregular verb).' },
  { id: 'L1E16', lessonSlug: 'simple-past', questionEn: 'Choose the correct sentence.', questionBn: 'সঠিক বাক্যটি বেছে নিন।', options: ['Yesterday I play cricket.', 'Yesterday I played cricket.', 'Yesterday I plays cricket.', 'Yesterday I playing cricket.'], answerIndex: 1, explanationBn: 'Yesterday থাকলে past form: "Yesterday I played cricket."', explanationEn: 'With "yesterday" we use the past form: "Yesterday I played cricket."' },
  { id: 'L1E17', lessonSlug: 'asking-questions', questionEn: '"___ is your name?" — which word fits?', questionBn: '"___ is your name?" — কোন শব্দটি বসবে?', options: ['Where', 'What', 'When', 'Why'], answerIndex: 1, explanationBn: 'নাম জানতে What: "What is your name?"', explanationEn: 'To ask a name we use What: "What is your name?"' },
  { id: 'L1E18', lessonSlug: 'asking-questions', questionEn: 'Choose the correct question.', questionBn: 'সঠিক প্রশ্নটি বেছে নিন।', options: ['Does she like tea?', 'Do she like tea?', 'She does like tea?', 'Does she likes tea?'], answerIndex: 0, explanationBn: 'She-এর সঙ্গে Does, আর মূল ক্রিয়া like (likes নয়): "Does she like tea?"', explanationEn: 'With "She" we use "Does", and the main verb stays "like": "Does she like tea?"' },
  { id: 'L1E19', lessonSlug: 'shopping-market', questionEn: 'You want to know the price. What do you ask?', questionBn: 'দাম জানতে কী জিজ্ঞাসা করবেন?', options: ['How much is this?', 'How old is this?', 'How many is this?', 'How long is this?'], answerIndex: 0, explanationBn: 'দাম জানতে: "How much is this?"', explanationEn: 'To ask the price: "How much is this?"' },
  { id: 'L1E20', lessonSlug: 'directions-places', questionEn: 'Choose the correct sentence for a picture with one cat and two dogs.', questionBn: 'একটি বিড়াল ও দুটি কুকুরের ছবির জন্য সঠিক বাক্যটি বেছে নিন।', options: ['There is one cat and there are two dogs.', 'There are one cat and there is two dogs.', 'There is one cat and two dogs are.', 'There is one cats and two dog.'], answerIndex: 0, explanationBn: 'একটি হলে There is, দুটি হলে There are: "There is one cat and there are two dogs."', explanationEn: 'One thing takes "There is", two things take "There are".' },
];

// Speaking self-assessment — NOT scored by the site. The learner
// (or a family member / teacher listening) ticks what is true.
// Labelled self-assessed on the page, in both languages.
export const SPEAKING_SELF_ASSESSMENT: SpeakingChecklistItem[] = [
  { id: 'sp1', bn: 'আমি ৩০ সেকেন্ডে নিজের পরিচয় বলতে পারি।', en: 'I can introduce myself in 30 seconds.' },
  { id: 'sp2', bn: 'আমি শুভেচ্ছা জানাতে ও উত্তর দিতে পারি।', en: 'I can greet people and reply to greetings.' },
  { id: 'sp3', bn: 'আমি সংখ্যা ও সময় ইংরেজিতে বলতে পারি।', en: 'I can say numbers and the time in English.' },
  { id: 'sp4', bn: 'আমি আমার দিনের রুটিন বলতে পারি।', en: 'I can talk about my daily routine.' },
  { id: 'sp5', bn: 'আমি গতকাল কী করেছি তা বলতে পারি।', en: 'I can say what I did yesterday.' },
  { id: 'sp6', bn: 'আমি What / Where / When দিয়ে প্রশ্ন করতে পারি।', en: 'I can ask questions with What / Where / When.' },
  { id: 'sp7', bn: 'আমি দোকানে দাম জিজ্ঞাসা করতে পারি।', en: 'I can ask the price in a shop.' },
  { id: 'sp8', bn: 'আমি একটি ছবি ৫টি বাক্যে বর্ণনা করতে পারি।', en: 'I can describe a picture in 5 sentences.' },
];

export const SPEAKING_SELF_ASSESSMENT_L2: Array<{ id: string; bn: string; en: string }> = [
  { id: 'sp2-1', bn: 'আমি এখন কে কী করছে তা বলতে পারি।', en: 'I can say what someone is doing right now.' },
  { id: 'sp2-2', bn: 'আমি আগামীকালের পরিকল্পনা বলতে পারি।', en: 'I can talk about tomorrow’s plans.' },
  { id: 'sp2-3', bn: 'আমি দুটি জিনিসের তুলনা করতে পারি।', en: 'I can compare two things.' },
  { id: 'sp2-4', bn: 'আমি মতামত দিতে ও ভদ্রভাবে দ্বিমত করতে পারি।', en: 'I can give an opinion and disagree politely.' },
  { id: 'sp2-5', bn: 'আমি ফোনে নিজের পরিচয় দিয়ে কথা বলতে পারি।', en: 'I can introduce myself on the phone.' },
  { id: 'sp2-6', bn: 'আমি আমন্ত্রণ জানাতে ও গ্রহণ করতে পারি।', en: 'I can invite someone and accept an invitation.' },
  { id: 'sp2-7', bn: 'আমি খাবার অর্ডার করতে পারি।', en: 'I can order food.' },
  { id: 'sp2-8', bn: 'আমি একটি ছোট গল্প বলতে পারি।', en: 'I can tell a short story.' },
];

export const LEVEL1_PICTURE_PATH = '/english-course/level-1/picture-description';
export const LEVEL1_CHALLENGES_PATH = '/english-course/level-1/challenges';
export const LEVEL1_EXAM_PATH = '/english-course/level-1/exam';
export const LEVEL2_EXAM_PATH = '/english-course/level-2/exam';
export const ENGLISH_COURSE_GRAMMAR_PATH = '/english-course/grammar';
export const ENGLISH_COURSE_CERTIFICATE_PATH = '/english-course/certificate';

/** Level 2 pass mark — 12/20 (60%), same as Level 1. The
 *  certificate needs 70% (14/20); see englishCertificate.ts. */
export const LEVEL2_EXAM_PASS_MARK = 12; // out of 20 (60%)
export const ENGLISH_EXAM_CERTIFICATE_MARK = 14; // out of 20 (70%)

/** Level 2 final exam — 20 MCQs, every lesson covered.
 *  Day 3, 1 Dec 2026. Original questions for this course. */
export const LEVEL2_EXAM: ExamMcq[] = [
  { id: 'L2E01', lessonSlug: 'present-continuous', questionEn: 'She ___ a book now.', questionBn: 'সে এখন বই পড়ছে।', options: ['is reading', 'reads', 'read', 'reading'], answerIndex: 0, explanationEn: 'Now + am/is/are + verb-ing. She takes "is".', explanationBn: 'এখন বোঝাতে am/is/are + verb-ing। She-এর সঙ্গে is।' },
  { id: 'L2E02', lessonSlug: 'present-continuous', questionEn: 'They ___ football in the field.', questionBn: 'তারা মাঠে ফুটবল খেলছে।', options: ['is playing', 'are playing', 'plays', 'play'], answerIndex: 1, explanationEn: 'They takes "are" — "are playing".', explanationBn: 'They-এর সঙ্গে are — "are playing"।' },
  { id: 'L2E03', lessonSlug: 'future-plans', questionEn: 'I ___ visit Dhaka next week.', questionBn: 'আমি আগামী সপ্তাহে ঢাকা যাবো।', options: ['am going to', 'will going to', 'go to', 'going'], answerIndex: 0, explanationEn: 'A decided plan: am/is/are + going to + verb.', explanationBn: 'আগে থেকে ঠিক করা পরিকল্পনা: am/is/are + going to + ক্রিয়া।' },
  { id: 'L2E04', lessonSlug: 'future-plans', questionEn: '— Will you come tomorrow? — Yes, ___.', questionBn: '— তুমি কি আগামীকাল আসবে? — হ্যাঁ, আসবো।', options: ['I will', 'I am', 'I do', 'I going'], answerIndex: 0, explanationEn: 'Answer to "Will you …?" is "Yes, I will."', explanationBn: '"Will you …?"-এর উত্তরে "Yes, I will."।' },
  { id: 'L2E05', lessonSlug: 'making-comparisons', questionEn: 'Rina is ___ than Karim.', questionBn: 'রিনা করিমের চেয়ে লম্বা।', options: ['tall', 'taller', 'tallest', 'more tall'], answerIndex: 1, explanationEn: 'Short adjective + -er + than: taller.', explanationBn: 'ছোট বিশেষণে -er + than: taller।' },
  { id: 'L2E06', lessonSlug: 'making-comparisons', questionEn: 'This book is ___ interesting than that book.', questionBn: 'এই বইটি ওই বইটির চেয়ে বেশি মজার।', options: ['more', 'most', 'interestinger', 'very'], answerIndex: 0, explanationEn: 'Long adjectives use "more": more interesting.', explanationBn: 'লম্বা বিশেষণে more বসে: more interesting।' },
  { id: 'L2E07', lessonSlug: 'giving-opinions', questionEn: 'I ___ this book is very good.', questionBn: 'আমার মনে হয় এই বইটি খুব ভালো।', options: ['think', 'thinks', 'thinking', 'thought'], answerIndex: 0, explanationEn: '"I think …" is the opinion frame with I.', explanationBn: 'I-এর সঙ্গে "I think …" — মতামতের ছক।' },
  { id: 'L2E08', lessonSlug: 'giving-opinions', questionEn: 'Which is the POLITE way to agree?', questionBn: 'ভদ্রভাবে একমত হওয়ার উপায় কোনটি?', options: ['You are wrong.', 'I agree with you.', 'No, never.', 'I do not care.'], answerIndex: 1, explanationEn: '"I agree with you." agrees politely.', explanationBn: '"I agree with you." ভদ্রভাবে একমত হওয়া।' },
  { id: 'L2E09', lessonSlug: 'talking-on-the-phone', questionEn: 'Hello, ___ is Rina speaking.', questionBn: 'হ্যালো, আমি রিনা বলছি।', options: ['I', 'this', 'that', 'it'], answerIndex: 1, explanationEn: 'On the phone we say "this is … speaking".', explanationBn: 'ফোনে "this is … speaking" বলা হয়।' },
  { id: 'L2E10', lessonSlug: 'talking-on-the-phone', questionEn: 'May I speak ___ Karim, please?', questionBn: 'দয়া করে করিমের সঙ্গে কথা বলতে পারি?', options: ['with', 'to', 'for', 'at'], answerIndex: 1, explanationEn: '"May I speak to …?" is the phone phrase.', explanationBn: 'ফোনের বাক্য "May I speak to …?"।' },
  { id: 'L2E11', lessonSlug: 'invitations-suggestions', questionEn: '___ play cricket on Friday.', questionBn: 'চলো শুক্রবার ক্রিকেট খেলি।', options: ['Let’s', 'Let', 'Lets', 'Letting'], answerIndex: 0, explanationEn: '"Let’s" (let us) makes a suggestion.', explanationBn: '"Let’s" দিয়ে প্রস্তাব দেওয়া হয়।' },
  { id: 'L2E12', lessonSlug: 'invitations-suggestions', questionEn: 'Would you like to come ___ my birthday party?', questionBn: 'তুমি কি আমার জন্মদিনের অনুষ্ঠানে আসতে চাও?', options: ['in', 'on', 'to', 'for'], answerIndex: 2, explanationEn: '"Come to my party" — to a place or event.', explanationBn: '"Come to my party" — স্থান/অনুষ্ঠানে to।' },
  { id: 'L2E13', lessonSlug: 'past-experiences', questionEn: 'First I went to the market. ___ I bought a shirt.', questionBn: 'প্রথমে বাজারে গিয়েছিলাম। তারপর একটি শার্ট কিনেছিলাম।', options: ['Then', 'Now', 'Always', 'Never'], answerIndex: 0, explanationEn: 'Story order: first, then, finally.', explanationBn: 'গল্পের ক্রম: first, then, finally।' },
  { id: 'L2E14', lessonSlug: 'everyday-problems', questionEn: 'You ___ drink water and take rest.', questionBn: 'তোমার পানি খাওয়া ও বিশ্রাম নেওয়া উচিত।', options: ['should', 'shall', 'would', 'must to'], answerIndex: 0, explanationEn: '"You should …" gives advice.', explanationBn: '"You should …" দিয়ে পরামর্শ দেওয়া হয়।' },
  { id: 'L2E15', lessonSlug: 'ordering-food', questionEn: 'I would like a plate of rice, ___.', questionBn: 'দয়া করে এক প্লেট ভাত চাই।', options: ['please', 'please to', 'pleased', 'please you'], answerIndex: 0, explanationEn: '"… please." makes the order polite.', explanationBn: '"… please." অর্ডারকে ভদ্র করে।' },
  { id: 'L2E16', lessonSlug: 'ordering-food', questionEn: 'Can I have the ___, please?', questionBn: 'দয়া করে বিলটা দেবেন?', options: ['bill', 'money', 'rice', 'table'], answerIndex: 0, explanationEn: 'At the end of a meal, ask for "the bill".', explanationBn: 'খাবার শেষে "the bill" চাওয়া হয়।' },
  { id: 'L2E17', lessonSlug: 'talking-about-travel', questionEn: 'We will go ___ bus.', questionBn: 'আমরা বাসে যাবো।', options: ['by', 'with', 'in', 'on'], answerIndex: 0, explanationEn: 'Transport: "by bus", "by train", "by boat".', explanationBn: 'যাতায়াতের মাধ্যম: "by bus", "by train", "by boat"।' },
  { id: 'L2E18', lessonSlug: 'talking-about-travel', questionEn: 'I want to buy two ___ to Dhaka.', questionBn: 'আমি ঢাকার দুটি টিকিট কিনতে চাই।', options: ['tickets', 'ticketing', 'ticked', 'takes'], answerIndex: 0, explanationEn: '"Two tickets" — plural noun after two.', explanationBn: '"Two tickets" — two-এর পর বহুবচন।' },
  { id: 'L2E19', lessonSlug: 'talking-about-weather', questionEn: 'It ___ rain tomorrow.', questionBn: 'আগামীকাল বৃষ্টি হবে।', options: ['will', 'is', 'are', 'does'], answerIndex: 0, explanationEn: 'Future weather: "It will rain tomorrow."', explanationBn: 'ভবিষ্যৎ আবহাওয়া: "It will rain tomorrow."।' },
  { id: 'L2E20', lessonSlug: 'short-story', questionEn: 'Once there was a boy ___ Rahim.', questionBn: 'একদা রহিম নামে একটি ছেলে ছিল।', options: ['named', 'name', 'names', 'naming'], answerIndex: 0, explanationEn: '"A boy named Rahim" — past participle after a noun.', explanationBn: '"A boy named Rahim" — নাম বোঝাতে named।' },
];
