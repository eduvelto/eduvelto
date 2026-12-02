// Eduvelto Speak — Duolingo-style game course (1 Dec 2026).
//
// Same mechanics as the popular game-style language apps (linear
// path, bite-size lessons, XP / streak / gems, mistake review,
// placement test, guidebook) with Eduvelto's OWN character
// (Mithu the parrot) and design — never a copy of another app's
// owl, art or wording. Content is original drill material built
// from the site's own Level 1 Greetings lesson (dialogue, examples
// and vocabulary in src/lib/englishCourseLevel1Bodies.ts and
// englishCourseLevel1Spoken.ts) — no video anywhere: audio is
// browser text-to-speech labelled generated, speaking is browser
// Speech Recognition shown back as text, NO score and NO fake
// pronunciation grading (Day-3 rule).
//
// Pilot: ONE unit (Greetings) with three lessons. The path grows
// one unit at a time — no future units are displayed until they
// exist (no "coming soon" placeholders).

import type { MockQuestion } from './jobAdmissionPrep';

/** XP / gems economy (pilot values). */
export const SPEAK_XP_PER_LESSON = 10;
export const SPEAK_XP_PERFECT_BONUS = 5;
export const SPEAK_GEMS_PER_LESSON = 5;
export const SPEAK_GEMS_PERFECT_BONUS = 5;
export const SPEAK_XP_PER_REVIEW_CORRECT = 2;
export const SPEAK_XP_PLACEMENT_PASS = 10;
export const SPEAK_STREAK_FREEZE_COST = 50;
export const SPEAK_HEARTS_PER_LESSON = 5;
export const SPEAK_PLACEMENT_PASS_MARK = 4; // out of 5
/** Daily XP goal — the ring in the stats bar (Duolingo-style daily goal). */
export const SPEAK_DAILY_GOAL_XP = 20;
/** First-win micro-challenge (first 60 seconds): one question, instant XP. */
export const SPEAK_XP_FIRST_WIN = 5;
/** Daily Challenge: one short mixed drill per day. */
export const SPEAK_XP_DAILY_CHALLENGE = 10;
/** Speaking roleplay: one full scenario. */
export const SPEAK_XP_ROLEPLAY = 10;
/** Games: per correct answer, plus a completion bonus. */
export const SPEAK_XP_PER_GAME_CORRECT = 2;
export const SPEAK_XP_GAME_COMPLETE = 5;
/** Adventure Path: the journey's treasure (XP + gems). */
export const SPEAK_XP_ADVENTURE_COMPLETE = 15;
export const SPEAK_GEMS_ADVENTURE_COMPLETE = 5;

/** Mithu accessories — bought with earned gems only, never with money. */
export interface SpeakAccessory {
  id: string;
  nameBn: string;
  nameEn: string;
  cost: number;
}

export const SPEAK_ACCESSORIES: SpeakAccessory[] = [
  { id: 'star-badge', nameBn: 'তারকা ব্যাজ', nameEn: 'Star badge', cost: 10 },
  { id: 'gold-scarf', nameBn: 'সোনালি স্কার্ফ', nameEn: 'Gold scarf', cost: 30 },
  { id: 'headphones', nameBn: 'হেডফোন', nameEn: 'Headphones', cost: 40 },
  { id: 'grad-cap', nameBn: 'স্নাতকের টুপি', nameEn: 'Graduation cap', cost: 50 },
];

export const SPEAK_HUB_PATH = '/english-course/speak';
export const SPEAK_SUBJECT = 'english-course-speak';

export type SpeakExerciseKind =
  | 'mcq'
  | 'listen'
  | 'speak'
  | 'match'
  | 'fill'
  | 'order';

export interface SpeakExerciseBase {
  id: string;
  kind: SpeakExerciseKind;
  /** Instruction shown above the exercise (Bangla first in the UI). */
  promptBn: string;
  promptEn: string;
  /** Why the answer is right — shown in feedback, both languages. */
  explanationBn: string;
  explanationEn: string;
}

export interface McqExercise extends SpeakExerciseBase {
  kind: 'mcq';
  /** Question text (English sentence or Bangla meaning, per direction). */
  question: string;
  options: string[];
  answerIndex: number;
}

export interface ListenExercise extends SpeakExerciseBase {
  kind: 'listen';
  /** The exact sentence the learner hears (TTS) and must type. */
  text: string;
  textBn: string;
}

export interface SpeakOutExercise extends SpeakExerciseBase {
  kind: 'speak';
  /** The model sentence to say aloud. */
  modelEn: string;
  modelBn: string;
}

export interface MatchExercise extends SpeakExerciseBase {
  kind: 'match';
  pairs: { en: string; bn: string }[];
}

export interface FillExercise extends SpeakExerciseBase {
  kind: 'fill';
  /** Sentence with ___ for the missing word. */
  sentence: string;
  sentenceBn: string;
  /** Plain-English meaning of the sentence, shown as the subtitle in
      English UI. Without it the subtitle would repeat the raw ___
      template line above it. */
  sentenceMeaningEn?: string;
  options: string[];
  answerIndex: number;
}

export interface OrderExercise extends SpeakExerciseBase {
  kind: 'order';
  /** Tiles shown shuffled; the learner taps them in order. */
  tiles: string[];
  /** The correct tile order. */
  answerTiles: string[];
}

export type SpeakExercise =
  | McqExercise
  | ListenExercise
  | SpeakOutExercise
  | MatchExercise
  | FillExercise
  | OrderExercise;

export interface SpeakLesson {
  id: string;
  slug: string;
  path: string;
  order: number;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  exercises: SpeakExercise[];
}

export interface SpeakGuidebookPhrase {
  en: string;
  bn: string;
}

/** Course level (Duolingo-style path section). A level heading is
    only shown when it has at least one unit — no empty placeholders. */
export type SpeakLevelId = 'beginner' | 'elementary' | 'intermediate' | 'advanced';

export interface SpeakUnit {
  id: string;
  slug: string;
  path: string;
  order: number;
  level: SpeakLevelId;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  /** Colour key for the path node — brand colours only. */
  tint: 'green' | 'gold' | 'cream';
  lessons: SpeakLesson[];
  guidebook: {
    introBn: string[];
    introEn: string[];
    phrases: SpeakGuidebookPhrase[];
    tipsBn: string[];
    tipsEn: string[];
  };
}

/** Join word tiles into a sentence — punctuation sticks to the word before it. */
export function joinTiles(tiles: string[]): string {
  let out = '';
  for (const tile of tiles) {
    if (/^[,.!?;:'’)]$/.test(tile)) out += tile;
    else out += (out === '' ? '' : ' ') + tile;
  }
  return out;
}

/** Normalise typed / heard text for comparison: case, spaces and punctuation ignored. */
export function normaliseSpoken(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,!?;:'’“”"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const EX_MORNING_BN = 'সকালে আমরা "Good morning" বলি — এটি দিনের শুরুতে বলার শুভেচ্ছা।';
const EX_MORNING_EN = 'In the morning we say "Good morning" — the greeting for the start of the day.';
const EX_NIGHT_BN = '"Good night" ঘুমাতে যাওয়ার সময়ের বিদায় — এটি সন্ধ্যার শুভেচ্ছা নয়।';
const EX_NIGHT_EN = '"Good night" is said when going to bed — it is a goodbye, not an evening greeting.';
const EX_HOWAREYOU_BN = '"How are you?"-র উত্তরে বলি "I am fine, thank you. And you?"।';
const EX_HOWAREYOU_EN = 'We answer "How are you?" with "I am fine, thank you. And you?"';
const EX_THANKYOU_BN = 'কেউ সাহায্য করলে বলি "Thank you" — উত্তরে "You are welcome"।';
const EX_THANKYOU_EN = 'When someone helps us, we say "Thank you" — and the reply is "You are welcome".';
const EX_SORRY_BN = 'ভুল হলে বলি "Sorry" — কাউকে ডাকতে বা পথ জিজ্ঞাসার আগে "Excuse me"।';
const EX_SORRY_EN = 'When we make a mistake we say "Sorry" — "Excuse me" is used to get attention or ask the way.';
const EX_BYE_BN = 'বিদায়ের সময় বলি "Goodbye" বা "Bye" — পরে দেখা হবে বলতে "See you tomorrow"।';
const EX_BYE_EN = 'When we leave, we say "Goodbye" or "Bye" — and "See you tomorrow" when we will meet again.';
// Unit 2 — Introducing Yourself (content: L1 dialogue, Rina & Karim).
const EX_NAME_BN = 'নিজের নাম বলতে "My name is" দিয়ে শুরু করি — যেমন "My name is Rina"। অন্যের নাম জানতে জিজ্ঞাসা করি "What is your name?"।';
const EX_NAME_EN = 'To say your name, start with "My name is" — for example "My name is Rina". To ask someone else’s name, say "What is your name?"';
const EX_NICETOMEET_BN = '"Nice to meet you" — নতুন কারো সঙ্গে পরিচিত হলে বলি। উত্তরে বলি "Nice to meet you too"।';
const EX_NICETOMEET_EN = '"Nice to meet you" is what we say when we meet someone new. The reply is "Nice to meet you too".';
const EX_LIVE_BN = '"I live in Chattogram" — কোথায় থাকি বলতে "I live in" + জায়গার নাম। শহর বা দেশের নামের আগে "in" বসে।';
const EX_LIVE_EN = '"I live in Chattogram" — to say where you live, use "I live in" + the place. "in" comes before a town or a country.';
const EX_WHERE_BN = '"Where do you live?" — "তুমি কোথায় থাকো?" জিজ্ঞাসা করতে "Where" দিয়ে প্রশ্ন শুরু করি।';
const EX_WHERE_EN = '"Where do you live?" — to ask where someone lives, start the question with "Where".';
const EX_DO_BN = '"What do you do?" — "তুমি কী করো?" জিজ্ঞাসা করতে এই প্রশ্নটি করি। উত্তরে বলি "I am a student" বা "I am a teacher"।';
const EX_DO_EN = '"What do you do?" is how we ask what someone does. Answer with "I am a student" or "I am a teacher".';
const EX_LIKE_BN = '"I like reading books" — পছন্দের কথা বলতে "I like" + কাজের নাম (-ing)। যেমন: I like playing cricket.';
const EX_LIKE_EN = '"I like reading books" — to say what you like, use "I like" + the activity (-ing). For example: I like playing cricket.';

export const SPEAK_UNITS: SpeakUnit[] = [
  {
    id: 'greetings',
    slug: 'greetings',
    path: '/english-course/speak/unit/greetings',
    order: 1,
    level: 'beginner',
    titleBn: 'শুভেচ্ছা জানানো',
    titleEn: 'Greetings',
    summaryBn: 'হ্যালো বলা, কেমন আছো জিজ্ঞাসা করা, ধন্যবাদ ও বিদায় — দিনের প্রথম কথাগুলো ইংরেজিতে।',
    summaryEn: 'Saying hello, asking how someone is, thanking and saying goodbye — the first words of the day in English.',
    tint: 'green',
    lessons: [
      {
        id: 'greetings-1',
        slug: 'greetings-1',
        path: '/english-course/speak/lesson/greetings-1',
        order: 1,
        titleBn: 'হ্যালো বলা',
        titleEn: 'Saying Hello',
        summaryBn: 'দিনের সময় অনুযায়ী শুভেচ্ছা — Good morning, Good afternoon, Good evening, Good night।',
        summaryEn: 'Greetings for the time of day — Good morning, Good afternoon, Good evening, Good night.',
        exercises: [
          {
            id: 'g1-e1',
            kind: 'mcq',
            promptBn: 'সঠিক উত্তরটি বেছে নিন',
            promptEn: 'Pick the correct answer',
            question: 'সকালে শিক্ষককে কী বলি?',
            options: ['Good night', 'Goodbye', 'Good morning', 'Thank you'],
            answerIndex: 2,
            explanationBn: EX_MORNING_BN,
            explanationEn: EX_MORNING_EN,
          },
          {
            id: 'g1-e2',
            kind: 'mcq',
            promptBn: 'ইংরেজি করুন',
            promptEn: 'Say it in English',
            question: '“শুভ সকাল”-এর ইংরেজি কী?',
            options: ['Good evening', 'Good afternoon', 'Good night', 'Good morning'],
            answerIndex: 3,
            explanationBn: EX_MORNING_BN,
            explanationEn: EX_MORNING_EN,
          },
          {
            id: 'g1-e3',
            kind: 'match',
            promptBn: 'ইংরেজি শব্দের সঙ্গে বাংলা মেলান',
            promptEn: 'Match the English words with their Bangla meanings',
            pairs: [
              { en: 'hello', bn: 'হ্যালো' },
              { en: 'good morning', bn: 'শুভ সকাল' },
              { en: 'good evening', bn: 'শুভ সন্ধ্যা' },
              { en: 'good night', bn: 'শুভ রাত্রি' },
            ],
            explanationBn: 'দিনের সময় অনুযায়ী শুভেচ্ছা বদলায়: সকালে Good morning, সন্ধ্যায় Good evening, ঘুমাতে যাওয়ার সময় Good night।',
            explanationEn: 'Greetings change with the time of day: Good morning in the morning, Good evening in the evening, Good night when going to bed.',
          },
          {
            id: 'g1-e4',
            kind: 'listen',
            promptBn: 'শুনুন, তারপর যা শুনলেন লিখুন',
            promptEn: 'Listen, then type what you hear',
            text: 'Good morning!',
            textBn: 'শুভ সকাল!',
            explanationBn: EX_MORNING_BN,
            explanationEn: EX_MORNING_EN,
          },
          {
            id: 'g1-e5',
            kind: 'speak',
            promptBn: 'মাইকে বলুন',
            promptEn: 'Say it into the mic',
            modelEn: 'Good morning, teacher!',
            modelBn: 'শুভ সকাল, শিক্ষক!',
            explanationBn: EX_MORNING_BN,
            explanationEn: EX_MORNING_EN,
          },
          {
            id: 'g1-e6',
            kind: 'fill',
            promptBn: 'খালি জায়গায় সঠিক শব্দ বসান',
            promptEn: 'Fill in the missing word',
            sentence: '___ afternoon, Rina!',
            sentenceBn: 'বিকেলে রিনাকে শুভেচ্ছা জানানো হচ্ছে।',
            sentenceMeaningEn: 'Greetings to Rina in the afternoon.',
            options: ['Thank', 'Sorry', 'Good', 'Bye'],
            answerIndex: 2,
            explanationBn: 'দুপুরে বলি "Good afternoon" — সকালে Good morning, সন্ধ্যায় Good evening।',
            explanationEn: 'In the afternoon we say "Good afternoon" — Good morning in the morning, Good evening in the evening.',
          },
          {
            id: 'g1-e7',
            kind: 'order',
            promptBn: 'শব্দগুলো সঠিক ক্রমে সাজান',
            promptEn: 'Put the words in the right order',
            tiles: ['morning', ',', 'teacher', 'Good', '!'],
            answerTiles: ['Good', 'morning', ',', 'teacher', '!'],
            explanationBn: EX_MORNING_BN,
            explanationEn: EX_MORNING_EN,
          },
          {
            id: 'g1-e8',
            kind: 'mcq',
            promptBn: 'সঠিক উত্তরটি বেছে নিন',
            promptEn: 'Pick the correct answer',
            question: 'রাতে ঘুমাতে যাওয়ার সময় কী বলি?',
            options: ['Good morning', 'Good afternoon', 'Hello', 'Good night'],
            answerIndex: 3,
            explanationBn: EX_NIGHT_BN,
            explanationEn: EX_NIGHT_EN,
          },
          {
            id: 'g1-e9',
            kind: 'mcq',
            promptBn: 'ইংরেজি করুন',
            promptEn: 'Say it in English',
            question: '“শুভ সন্ধ্যা”-এর ইংরেজি কী?',
            options: ['Good morning', 'Goodbye', 'Good night', 'Good evening'],
            answerIndex: 3,
            explanationBn: 'সন্ধ্যায় বলি "Good evening" — সকালে Good morning, রাতে ঘুমাতে যাওয়ার সময় Good night।',
            explanationEn: 'In the evening we say "Good evening" — Good morning in the morning, Good night when going to bed.',
          },
          {
            id: 'g1-e10',
            kind: 'listen',
            promptBn: 'শুনুন, তারপর যা শুনলেন লিখুন',
            promptEn: 'Listen, then type what you hear',
            text: 'Good evening!',
            textBn: 'শুভ সন্ধ্যা!',
            explanationBn: 'সন্ধ্যায় বলি "Good evening"।',
            explanationEn: 'In the evening we say "Good evening".',
          },
        ],
      },
      {
        id: 'greetings-2',
        slug: 'greetings-2',
        path: '/english-course/speak/lesson/greetings-2',
        order: 2,
        titleBn: 'কেমন আছো?',
        titleEn: 'How Are You?',
        summaryBn: '"How are you?" জিজ্ঞাসা করা ও উত্তর দেওয়া — "I am fine, thank you. And you?"।',
        summaryEn: 'Asking "How are you?" and answering — "I am fine, thank you. And you?"',
        exercises: [
          {
            id: 'g2-e1',
            kind: 'mcq',
            promptBn: 'সঠিক উত্তরটি বেছে নিন',
            promptEn: 'Pick the correct answer',
            question: '“How are you?”-র উত্তরে কী বলি?',
            options: ['Goodbye.', 'Thank you.', 'I am fine, thank you.', 'Sorry.'],
            answerIndex: 2,
            explanationBn: EX_HOWAREYOU_BN,
            explanationEn: EX_HOWAREYOU_EN,
          },
          {
            id: 'g2-e2',
            kind: 'match',
            promptBn: 'ইংরেজি বাক্যের সঙ্গে বাংলা মেলান',
            promptEn: 'Match the English sentences with their Bangla meanings',
            pairs: [
              { en: 'How are you?', bn: 'কেমন আছো?' },
              { en: 'I am fine.', bn: 'আমি ভালো আছি।' },
              { en: 'And you?', bn: 'আর তুমি?' },
              { en: 'Thank you.', bn: 'ধন্যবাদ।' },
            ],
            explanationBn: EX_HOWAREYOU_BN,
            explanationEn: EX_HOWAREYOU_EN,
          },
          {
            id: 'g2-e3',
            kind: 'listen',
            promptBn: 'শুনুন, তারপর যা শুনলেন লিখুন',
            promptEn: 'Listen, then type what you hear',
            text: 'How are you?',
            textBn: 'কেমন আছো?',
            explanationBn: EX_HOWAREYOU_BN,
            explanationEn: EX_HOWAREYOU_EN,
          },
          {
            id: 'g2-e4',
            kind: 'speak',
            promptBn: 'মাইকে বলুন',
            promptEn: 'Say it into the mic',
            modelEn: 'I am fine, thank you. And you?',
            modelBn: 'আমি ভালো আছি, ধন্যবাদ। আর তুমি?',
            explanationBn: EX_HOWAREYOU_BN,
            explanationEn: EX_HOWAREYOU_EN,
          },
          {
            id: 'g2-e5',
            kind: 'fill',
            promptBn: 'খালি জায়গায় সঠিক শব্দ বসান',
            promptEn: 'Fill in the missing word',
            sentence: 'I am ___, thank you.',
            sentenceBn: 'আমি ভালো আছি, ধন্যবাদ।',
            sentenceMeaningEn: 'I am fine, thank you.',
            options: ['morning', 'sorry', 'bye', 'fine'],
            answerIndex: 3,
            explanationBn: EX_HOWAREYOU_BN,
            explanationEn: EX_HOWAREYOU_EN,
          },
          {
            id: 'g2-e6',
            kind: 'order',
            promptBn: 'শব্দগুলো সঠিক ক্রমে সাজান',
            promptEn: 'Put the words in the right order',
            tiles: ['you', 'How', 'are', '?'],
            answerTiles: ['How', 'are', 'you', '?'],
            explanationBn: EX_HOWAREYOU_BN,
            explanationEn: EX_HOWAREYOU_EN,
          },
          {
            id: 'g2-e7',
            kind: 'mcq',
            promptBn: 'বাংলা অর্থ কী?',
            promptEn: 'What does it mean in Bangla?',
            question: '“And you?” মানে কী?',
            options: ['ধন্যবাদ', 'বিদায়', 'আর তুমি?', 'দুঃখিত'],
            answerIndex: 2,
            explanationBn: '"And you?" মানে "আর তুমি?" — উত্তরে নিজের অবস্থা জানতে চাওয়া হয়।',
            explanationEn: '"And you?" means "And you?" — asking the other person back.',
          },
          {
            id: 'g2-e8',
            kind: 'mcq',
            promptBn: 'ইংরেজি করুন',
            promptEn: 'Say it in English',
            question: '“আমি ভালো আছি”-এর ইংরেজি কী?',
            options: ['Good morning.', 'Thank you.', 'Goodbye.', 'I am fine.'],
            answerIndex: 3,
            explanationBn: EX_HOWAREYOU_BN,
            explanationEn: EX_HOWAREYOU_EN,
          },
          {
            id: 'g2-e9',
            kind: 'listen',
            promptBn: 'শুনুন, তারপর যা শুনলেন লিখুন',
            promptEn: 'Listen, then type what you hear',
            text: 'I am fine, thank you.',
            textBn: 'আমি ভালো আছি, ধন্যবাদ।',
            explanationBn: EX_HOWAREYOU_BN,
            explanationEn: EX_HOWAREYOU_EN,
          },
          {
            id: 'g2-e10',
            kind: 'speak',
            promptBn: 'মাইকে বলুন',
            promptEn: 'Say it into the mic',
            modelEn: 'Hello, Rina. How are you?',
            modelBn: 'হ্যালো রিনা। কেমন আছো?',
            explanationBn: 'পরিচিত কাউকে দেখলে প্রথমে বলি "Hello" বা "Hi" — তারপর "How are you?"।',
            explanationEn: 'When we meet someone we know, we first say "Hello" or "Hi" — then "How are you?"',
          },
        ],
      },
      {
        id: 'greetings-3',
        slug: 'greetings-3',
        path: '/english-course/speak/lesson/greetings-3',
        order: 3,
        titleBn: 'ধন্যবাদ ও বিদায়',
        titleEn: 'Thanks and Goodbye',
        summaryBn: 'Thank you, You are welcome, Sorry, Excuse me, Goodbye — ভদ্র ভাষা ও বিদায় নেওয়া।',
        summaryEn: 'Thank you, You are welcome, Sorry, Excuse me, Goodbye — polite words and saying goodbye.',
        exercises: [
          {
            id: 'g3-e1',
            kind: 'mcq',
            promptBn: 'সঠিক উত্তরটি বেছে নিন',
            promptEn: 'Pick the correct answer',
            question: 'কেউ সাহায্য করলে কী বলি?',
            options: ['Goodbye', 'Sorry', 'Good morning', 'Thank you'],
            answerIndex: 3,
            explanationBn: EX_THANKYOU_BN,
            explanationEn: EX_THANKYOU_EN,
          },
          {
            id: 'g3-e2',
            kind: 'mcq',
            promptBn: 'সঠিক উত্তরটি বেছে নিন',
            promptEn: 'Pick the correct answer',
            question: '“Thank you”-র উত্তরে কী বলি?',
            options: ['Goodbye', 'You are welcome', 'Sorry', 'Good night'],
            answerIndex: 1,
            explanationBn: EX_THANKYOU_BN,
            explanationEn: EX_THANKYOU_EN,
          },
          {
            id: 'g3-e3',
            kind: 'match',
            promptBn: 'ইংরেজি শব্দের সঙ্গে বাংলা মেলান',
            promptEn: 'Match the English words with their Bangla meanings',
            pairs: [
              { en: 'thank you', bn: 'ধন্যবাদ' },
              { en: 'you are welcome', bn: 'আপনাকে স্বাগতম' },
              { en: 'sorry', bn: 'দুঃখিত' },
              { en: 'goodbye', bn: 'বিদায়' },
            ],
            explanationBn: EX_THANKYOU_BN,
            explanationEn: EX_THANKYOU_EN,
          },
          {
            id: 'g3-e4',
            kind: 'listen',
            promptBn: 'শুনুন, তারপর যা শুনলেন লিখুন',
            promptEn: 'Listen, then type what you hear',
            text: 'Thank you for your help.',
            textBn: 'সাহায্যের জন্য ধন্যবাদ।',
            explanationBn: EX_THANKYOU_BN,
            explanationEn: EX_THANKYOU_EN,
          },
          {
            id: 'g3-e5',
            kind: 'speak',
            promptBn: 'মাইকে বলুন',
            promptEn: 'Say it into the mic',
            modelEn: 'Goodbye! See you tomorrow.',
            modelBn: 'বিদায়! আগামীকাল দেখা হবে।',
            explanationBn: EX_BYE_BN,
            explanationEn: EX_BYE_EN,
          },
          {
            id: 'g3-e6',
            kind: 'fill',
            promptBn: 'খালি জায়গায় সঠিক শব্দ বসান',
            promptEn: 'Fill in the missing word',
            sentence: '___ you tomorrow.',
            sentenceBn: 'আগামীকাল দেখা হবে।',
            sentenceMeaningEn: 'See you tomorrow.',
            options: ['Good', 'Thank', 'See', 'Sorry'],
            answerIndex: 2,
            explanationBn: EX_BYE_BN,
            explanationEn: EX_BYE_EN,
          },
          {
            id: 'g3-e7',
            kind: 'order',
            promptBn: 'কথোপকথনটি সঠিক ক্রমে সাজান',
            promptEn: 'Put the conversation in the right order',
            tiles: [
              'Goodbye, Karim! Have a nice day!',
              'Good morning, Karim!',
              'Goodbye! See you tomorrow.',
              'Good morning, Rina! I am fine, thank you.',
            ],
            answerTiles: [
              'Good morning, Karim!',
              'Good morning, Rina! I am fine, thank you.',
              'Goodbye! See you tomorrow.',
              'Goodbye, Karim! Have a nice day!',
            ],
            explanationBn: 'কথোপকথন শুভেচ্ছা দিয়ে শুরু হয়, বিদায় দিয়ে শেষ হয় — মাঝে কেমন আছো জিজ্ঞাসা করা হয়।',
            explanationEn: 'A conversation starts with a greeting and ends with a goodbye — asking how someone is comes in between.',
          },
          {
            id: 'g3-e8',
            kind: 'mcq',
            promptBn: 'সঠিক উত্তরটি বেছে নিন',
            promptEn: 'Pick the correct answer',
            question: 'ভুল হলে কী বলি?',
            options: ['Goodbye', 'Thank you', 'Good morning', 'Sorry'],
            answerIndex: 3,
            explanationBn: EX_SORRY_BN,
            explanationEn: EX_SORRY_EN,
          },
          {
            id: 'g3-e9',
            kind: 'mcq',
            promptBn: 'ইংরেজি করুন',
            promptEn: 'Say it in English',
            question: '“বিদায়! আগামীকাল দেখা হবে।”-এর ইংরেজি কী?',
            options: ['Good night!', 'Thank you!', 'Goodbye! See you tomorrow.', 'Sorry!'],
            answerIndex: 2,
            explanationBn: EX_BYE_BN,
            explanationEn: EX_BYE_EN,
          },
          {
            id: 'g3-e10',
            kind: 'listen',
            promptBn: 'শুনুন, তারপর যা শুনলেন লিখুন',
            promptEn: 'Listen, then type what you hear',
            text: 'Goodbye! See you tomorrow.',
            textBn: 'বিদায়! আগামীকাল দেখা হবে।',
            explanationBn: EX_BYE_BN,
            explanationEn: EX_BYE_EN,
          },
        ],
      },
    ],
    guidebook: {
      introBn: [
        'দিনের সময় অনুযায়ী শুভেচ্ছা বদলায়। সকালে বলি "Good morning", দুপুরে "Good afternoon", সন্ধ্যায় "Good evening"। ঘুমাতে যাওয়ার সময় বলি "Good night" — এটি বিদায়ের কথা, সন্ধ্যার শুভেচ্ছা নয়।',
        'পরিচিত কাউকে দেখলে প্রথমে বলি "Hello" বা "Hi"। তারপর জিজ্ঞাসা করি "How are you?" — উত্তরে বলি "I am fine, thank you. And you?"। কেউ সাহায্য করলে বলি "Thank you" বা "Thanks", উত্তরে "You are welcome"।',
        'ভুল হলে বা কাউকে বিরক্ত করলে বলি "Sorry" বা "Excuse me"। "Excuse me" দিয়ে কারো দৃষ্টি আকর্ষণও করা যায় — যেমন পথ জিজ্ঞাসার আগে। বিদায়ের সময় বলি "Goodbye" বা "Bye"।',
      ],
      introEn: [
        'Greetings change with the time of day. In the morning we say "Good morning", in the afternoon "Good afternoon", in the evening "Good evening". When we go to bed we say "Good night" — that is a goodbye, not an evening greeting.',
        'When we meet someone we know, we first say "Hello" or "Hi". Then we ask "How are you?" — and answer "I am fine, thank you. And you?" When someone helps us, we say "Thank you" or "Thanks", and the reply is "You are welcome".',
        'When we make a mistake or disturb someone, we say "Sorry" or "Excuse me". "Excuse me" is also used to get someone’s attention — for example before asking the way. When we leave, we say "Goodbye" or "Bye".',
      ],
      phrases: [
        { en: 'Good morning, teacher!', bn: 'শুভ সকাল, শিক্ষক!' },
        { en: 'Hello, Rina. How are you?', bn: 'হ্যালো রিনা। কেমন আছো?' },
        { en: 'I am fine, thank you. And you?', bn: 'আমি ভালো আছি, ধন্যবাদ। আর তুমি?' },
        { en: 'Thank you for your help.', bn: 'সাহায্যের জন্য ধন্যবাদ।' },
        { en: 'Sorry, I am late.', bn: 'দুঃখিত, আমার দেরি হয়ে গেছে।' },
        { en: 'Goodbye! See you tomorrow.', bn: 'বিদায়! আগামীকাল দেখা হবে।' },
        { en: 'You are welcome!', bn: 'আপনাকে স্বাগতম!' },
        { en: 'Have a nice day!', bn: 'তোমার দিনটি সুন্দর হোক!' },
      ],
      tipsBn: [
        '"Good night" শুধু ঘুমাতে যাওয়ার সময় বলি — সন্ধ্যায় কাউকে দেখলে "Good evening" বলি।',
        '"How are you?" শুধু ভদ্রতার প্রশ্ন — উত্তরে সবসময় ভালো কিছু বলি, তারপর "And you?" দিয়ে ফিরিয়ে জিজ্ঞাসা করি।',
        '"Excuse me" দুই কাজে লাগে — ভুল হলে দুঃখ প্রকাশে, আর কারো দৃষ্টি আকর্ষণ করতে।',
      ],
      tipsEn: [
        'Say "Good night" only when going to bed — in the evening, greet people with "Good evening".',
        '"How are you?" is a politeness question — always answer with something good, then ask back with "And you?"',
        '"Excuse me" does two jobs — apologising for a mistake, and getting someone’s attention.',
      ],
    },
  },
  {
    id: 'introducing-yourself',
    slug: 'introducing-yourself',
    path: '/english-course/speak/unit/introducing-yourself',
    order: 2,
    level: 'beginner',
    titleBn: 'নিজের পরিচয়',
    titleEn: 'Introducing Yourself',
    summaryBn: 'নিজের নাম, বাড়ি, কাজ আর পছন্দের কথা বলা — I am, My name is, I live in, I like দিয়ে নিজের পরিচয় দিন।',
    summaryEn: 'Say your name, where you live, what you do and what you like — introduce yourself with I am, My name is, I live in, I like.',
    tint: 'gold',
    lessons: [
      {
        id: 'introducing-yourself-1',
        slug: 'introducing-yourself-1',
        path: '/english-course/speak/lesson/introducing-yourself-1',
        order: 1,
        titleBn: 'আমার নাম',
        titleEn: 'My Name',
        summaryBn: 'নিজের নাম বলা আর অন্যের নাম জানা।',
        summaryEn: 'Say your own name and ask someone else’s.',
        exercises: [
          {
            id: 'i1-e1',
            kind: 'mcq',
            promptBn: 'সঠিক উত্তরটি বেছে নিন',
            promptEn: 'Pick the correct answer',
            question: '"What is your name?"-র উত্তরে কী বলি?',
            options: ['Goodbye.', 'My name is Rina.', 'Thank you.', 'Sorry.'],
            answerIndex: 1,
            explanationBn: EX_NAME_BN,
            explanationEn: EX_NAME_EN,
          },
          {
            id: 'i1-e2',
            kind: 'mcq',
            promptBn: 'ইংরেজি করুন',
            promptEn: 'Say it in English',
            question: '“তোমার নাম কী?”-এর ইংরেজি কী?',
            options: ['What is your name?', 'How are you?', 'Where do you live?', 'What do you like?'],
            answerIndex: 0,
            explanationBn: EX_NAME_BN,
            explanationEn: EX_NAME_EN,
          },
          {
            id: 'i1-e3',
            kind: 'match',
            promptBn: 'ইংরেজি শব্দের সঙ্গে বাংলা মেলান',
            promptEn: 'Match the English words with their Bangla meanings',
            pairs: [
              { en: 'my name is', bn: 'আমার নাম' },
              { en: 'your name', bn: 'তোমার নাম' },
              { en: 'nice to meet you', bn: 'পরিচিত হয়ে ভালো লাগলো' },
              { en: 'student', bn: 'ছাত্র / ছাত্রী' },
            ],
            explanationBn: EX_NAME_BN,
            explanationEn: EX_NAME_EN,
          },
          {
            id: 'i1-e4',
            kind: 'listen',
            promptBn: 'শুনুন, তারপর যা শুনলেন লিখুন',
            promptEn: 'Listen, then type what you hear',
            text: 'My name is Rina.',
            textBn: 'আমার নাম রিনা।',
            explanationBn: EX_NAME_BN,
            explanationEn: EX_NAME_EN,
          },
          {
            id: 'i1-e5',
            kind: 'speak',
            promptBn: 'মাইকে বলুন',
            promptEn: 'Say it into the mic',
            modelEn: 'Hello! My name is Rina.',
            modelBn: 'হ্যালো! আমার নাম রিনা।',
            explanationBn: EX_NAME_BN,
            explanationEn: EX_NAME_EN,
          },
          {
            id: 'i1-e6',
            kind: 'fill',
            promptBn: 'খালি জায়গায় সঠিক শব্দ বসান',
            promptEn: 'Fill in the missing word',
            sentence: '___ name is Karim.',
            sentenceBn: 'আমার নাম করিম।',
            sentenceMeaningEn: 'My name is Karim.',
            options: ['My', 'Your', 'His', 'Her'],
            answerIndex: 0,
            explanationBn: EX_NAME_BN,
            explanationEn: EX_NAME_EN,
          },
          {
            id: 'i1-e7',
            kind: 'order',
            promptBn: 'শব্দগুলো সঠিক ক্রমে সাজান',
            promptEn: 'Put the words in the right order',
            tiles: ['name', 'My', 'Rina', 'is', '.'],
            answerTiles: ['My', 'name', 'is', 'Rina', '.'],
            explanationBn: EX_NAME_BN,
            explanationEn: EX_NAME_EN,
          },
          {
            id: 'i1-e8',
            kind: 'mcq',
            promptBn: 'বাংলা অর্থ কী?',
            promptEn: 'What does it mean in Bangla?',
            question: '“Nice to meet you” মানে কী?',
            options: ['বিদায়', 'ধন্যবাদ', 'পরিচিত হয়ে ভালো লাগলো', 'দুঃখিত'],
            answerIndex: 2,
            explanationBn: EX_NICETOMEET_BN,
            explanationEn: EX_NICETOMEET_EN,
          },
          {
            id: 'i1-e9',
            kind: 'listen',
            promptBn: 'শুনুন, তারপর যা শুনলেন লিখুন',
            promptEn: 'Listen, then type what you hear',
            text: 'What is your name?',
            textBn: 'তোমার নাম কী?',
            explanationBn: EX_NAME_BN,
            explanationEn: EX_NAME_EN,
          },
          {
            id: 'i1-e10',
            kind: 'speak',
            promptBn: 'মাইকে বলুন',
            promptEn: 'Say it into the mic',
            modelEn: 'My name is Karim. What is your name?',
            modelBn: 'আমার নাম করিম। তোমার নাম কী?',
            explanationBn: EX_NAME_BN,
            explanationEn: EX_NAME_EN,
          },
        ],
      },
      {
        id: 'introducing-yourself-2',
        slug: 'introducing-yourself-2',
        path: '/english-course/speak/lesson/introducing-yourself-2',
        order: 2,
        titleBn: 'আমি কোথায় থাকি',
        titleEn: 'Where I Live',
        summaryBn: 'নিজের বাড়ি, শহর আর দেশের কথা বলা।',
        summaryEn: 'Say where you live — your home, your town, your country.',
        exercises: [
          {
            id: 'i2-e1',
            kind: 'mcq',
            promptBn: 'বাংলা অর্থ কী?',
            promptEn: 'What does it mean in Bangla?',
            question: '“Where do you live?” মানে কী?',
            options: ['তুমি কী করো?', 'তুমি কোথায় থাকো?', 'তোমার নাম কী?', 'তুমি কেমন আছো?'],
            answerIndex: 1,
            explanationBn: EX_WHERE_BN,
            explanationEn: EX_WHERE_EN,
          },
          {
            id: 'i2-e2',
            kind: 'match',
            promptBn: 'ইংরেজি শব্দের সঙ্গে বাংলা মেলান',
            promptEn: 'Match the English words with their Bangla meanings',
            pairs: [
              { en: 'live', bn: 'থাকা' },
              { en: 'in Chattogram', bn: 'চট্টগ্রামে' },
              { en: 'where', bn: 'কোথায়' },
              { en: 'home', bn: 'বাড়ি' },
            ],
            explanationBn: EX_LIVE_BN,
            explanationEn: EX_LIVE_EN,
          },
          {
            id: 'i2-e3',
            kind: 'listen',
            promptBn: 'শুনুন, তারপর যা শুনলেন লিখুন',
            promptEn: 'Listen, then type what you hear',
            text: 'I live in Chattogram.',
            textBn: 'আমি চট্টগ্রামে থাকি।',
            explanationBn: EX_LIVE_BN,
            explanationEn: EX_LIVE_EN,
          },
          {
            id: 'i2-e4',
            kind: 'speak',
            promptBn: 'মাইকে বলুন',
            promptEn: 'Say it into the mic',
            modelEn: 'I live in Chattogram.',
            modelBn: 'আমি চট্টগ্রামে থাকি।',
            explanationBn: EX_LIVE_BN,
            explanationEn: EX_LIVE_EN,
          },
          {
            id: 'i2-e5',
            kind: 'fill',
            promptBn: 'খালি জায়গায় সঠিক শব্দ বসান',
            promptEn: 'Fill in the missing word',
            sentence: 'Where do you ___?',
            sentenceBn: 'তুমি কোথায় থাকো?',
            sentenceMeaningEn: 'Where do you live?',
            options: ['live', 'name', 'like', 'do'],
            answerIndex: 0,
            explanationBn: EX_WHERE_BN,
            explanationEn: EX_WHERE_EN,
          },
          {
            id: 'i2-e6',
            kind: 'order',
            promptBn: 'শব্দগুলো সঠিক ক্রমে সাজান',
            promptEn: 'Put the words in the right order',
            tiles: ['in', 'I', 'live', 'Dhaka', '.'],
            answerTiles: ['I', 'live', 'in', 'Dhaka', '.'],
            explanationBn: EX_LIVE_BN,
            explanationEn: EX_LIVE_EN,
          },
          {
            id: 'i2-e7',
            kind: 'mcq',
            promptBn: 'ইংরেজি করুন',
            promptEn: 'Say it in English',
            question: '“আমি ঢাকায় থাকি”-এর ইংরেজি কী?',
            options: ['I live in Dhaka.', 'I am in Dhaka.', 'My name is Dhaka.', 'I like Dhaka.'],
            answerIndex: 0,
            explanationBn: EX_LIVE_BN,
            explanationEn: EX_LIVE_EN,
          },
          {
            id: 'i2-e8',
            kind: 'mcq',
            promptBn: 'সঠিক উত্তরটি বেছে নিন',
            promptEn: 'Pick the correct answer',
            question: 'শহরের নামের আগে কোন শব্দ বসে? "I live ___ Chattogram."',
            options: ['at', 'on', 'in', 'to'],
            answerIndex: 2,
            explanationBn: EX_LIVE_BN,
            explanationEn: EX_LIVE_EN,
          },
          {
            id: 'i2-e9',
            kind: 'listen',
            promptBn: 'শুনুন, তারপর যা শুনলেন লিখুন',
            promptEn: 'Listen, then type what you hear',
            text: 'Where do you live?',
            textBn: 'তুমি কোথায় থাকো?',
            explanationBn: EX_WHERE_BN,
            explanationEn: EX_WHERE_EN,
          },
          {
            id: 'i2-e10',
            kind: 'speak',
            promptBn: 'মাইকে বলুন',
            promptEn: 'Say it into the mic',
            modelEn: 'I live in Cox’s Bazar.',
            modelBn: 'আমি কক্সবাজারে থাকি।',
            explanationBn: EX_LIVE_BN,
            explanationEn: EX_LIVE_EN,
          },
        ],
      },
      {
        id: 'introducing-yourself-3',
        slug: 'introducing-yourself-3',
        path: '/english-course/speak/lesson/introducing-yourself-3',
        order: 3,
        titleBn: 'আমি কী করি, কী পছন্দ করি',
        titleEn: 'What I Do and What I Like',
        summaryBn: 'নিজের কাজ আর পছন্দের কথা বলে পরিচয় শেষ করা।',
        summaryEn: 'Finish your introduction with what you do and what you like.',
        exercises: [
          {
            id: 'i3-e1',
            kind: 'mcq',
            promptBn: 'বাংলা অর্থ কী?',
            promptEn: 'What does it mean in Bangla?',
            question: '“What do you do?” মানে কী?',
            options: ['তুমি কোথায় থাকো?', 'তুমি কী করো?', 'তোমার নাম কী?', 'তুমি কী পছন্দ করো?'],
            answerIndex: 1,
            explanationBn: EX_DO_BN,
            explanationEn: EX_DO_EN,
          },
          {
            id: 'i3-e2',
            kind: 'match',
            promptBn: 'ইংরেজি শব্দের সঙ্গে বাংলা মেলান',
            promptEn: 'Match the English words with their Bangla meanings',
            pairs: [
              { en: 'teacher', bn: 'শিক্ষক' },
              { en: 'student', bn: 'ছাত্র / ছাত্রী' },
              { en: 'reading books', bn: 'বই পড়া' },
              { en: 'playing cricket', bn: 'ক্রিকেট খেলা' },
            ],
            explanationBn: EX_DO_BN,
            explanationEn: EX_DO_EN,
          },
          {
            id: 'i3-e3',
            kind: 'listen',
            promptBn: 'শুনুন, তারপর যা শুনলেন লিখুন',
            promptEn: 'Listen, then type what you hear',
            text: 'I am a teacher.',
            textBn: 'আমি একজন শিক্ষক।',
            explanationBn: EX_DO_BN,
            explanationEn: EX_DO_EN,
          },
          {
            id: 'i3-e4',
            kind: 'speak',
            promptBn: 'মাইকে বলুন',
            promptEn: 'Say it into the mic',
            modelEn: 'I am a student. I like reading books.',
            modelBn: 'আমি একজন ছাত্র। আমি বই পড়তে পছন্দ করি।',
            explanationBn: EX_LIKE_BN,
            explanationEn: EX_LIKE_EN,
          },
          {
            id: 'i3-e5',
            kind: 'fill',
            promptBn: 'খালি জায়গায় সঠিক শব্দ বসান',
            promptEn: 'Fill in the missing word',
            sentence: 'I ___ reading books.',
            sentenceBn: 'আমি বই পড়তে পছন্দ করি।',
            sentenceMeaningEn: 'I like reading books.',
            options: ['likes', 'like', 'am', 'live'],
            answerIndex: 1,
            explanationBn: EX_LIKE_BN,
            explanationEn: EX_LIKE_EN,
          },
          {
            id: 'i3-e6',
            kind: 'order',
            promptBn: 'শব্দগুলো সঠিক ক্রমে সাজান',
            promptEn: 'Put the words in the right order',
            tiles: ['cricket', 'playing', 'like', 'I', '.'],
            answerTiles: ['I', 'like', 'playing', 'cricket', '.'],
            explanationBn: EX_LIKE_BN,
            explanationEn: EX_LIKE_EN,
          },
          {
            id: 'i3-e7',
            kind: 'order',
            promptBn: 'কথোপকথনটি সঠিক ক্রমে সাজান',
            promptEn: 'Put the conversation in the right order',
            tiles: [
              'I live in Chattogram.',
              'My name is Rina. I am a student.',
              'Hello! What is your name?',
              'I like playing cricket and reading books.',
            ],
            answerTiles: [
              'Hello! What is your name?',
              'My name is Rina. I am a student.',
              'I live in Chattogram.',
              'I like playing cricket and reading books.',
            ],
            explanationBn: 'কথোপকথন শুভেচ্ছা দিয়ে শুরু হয়, তারপর নাম, বাড়ি আর পছন্দের কথা আসে — এই ক্রমেই নিজের পরিচয় দিতে হয়।',
            explanationEn: 'A conversation starts with a greeting, then comes the name, home and likes — that is the order to introduce yourself in.',
          },
          {
            id: 'i3-e8',
            kind: 'mcq',
            promptBn: 'বাংলা অর্থ কী?',
            promptEn: 'What does it mean in Bangla?',
            question: '“I like playing cricket” মানে কী?',
            options: ['আমি ক্রিকেট খেলি', 'আমি ক্রিকেট খেলতে পছন্দ করি', 'আমি ক্রিকেট দেখি', 'আমি ক্রিকেট শিখি'],
            answerIndex: 1,
            explanationBn: EX_LIKE_BN,
            explanationEn: EX_LIKE_EN,
          },
          {
            id: 'i3-e9',
            kind: 'listen',
            promptBn: 'শুনুন, তারপর যা শুনলেন লিখুন',
            promptEn: 'Listen, then type what you hear',
            text: 'I like playing cricket and reading books.',
            textBn: 'আমি ক্রিকেট খেলতে ও বই পড়তে পছন্দ করি।',
            explanationBn: EX_LIKE_BN,
            explanationEn: EX_LIKE_EN,
          },
          {
            id: 'i3-e10',
            kind: 'speak',
            promptBn: 'মাইকে বলুন',
            promptEn: 'Say it into the mic',
            modelEn: 'Hello! My name is Rina. I am a student. I live in Chattogram. I like playing cricket.',
            modelBn: 'হ্যালো! আমার নাম রিনা। আমি একজন ছাত্রী। আমি চট্টগ্রামে থাকি। আমি ক্রিকেট খেলতে পছন্দ করি।',
            explanationBn: 'নিজের পরিচয় এই ছকে দিন: "I am … I live in … I like …"।',
            explanationEn: 'Introduce yourself with this frame: "I am … I live in … I like …".',
          },
        ],
      },
    ],
    guidebook: {
      introBn: [
        'নিজের পরিচয় দিতে তিনটি কথা লাগে — নাম, বাড়ি আর কাজ। প্রথমে বলি "My name is …", তারপর "I live in …", তারপর "I am a …"।',
        'অন্যের পরিচয় জানতে প্রশ্ন করি: "What is your name?", "Where do you live?", "What do you do?"। প্রশ্নের উত্তরে নিজের কথা বলি — নাম, শহর, পেশা।',
        'পছন্দের কথা বলতে "I like" ব্যবহার করি: "I like reading books", "I like playing cricket"। নতুন কারো সঙ্গে পরিচিত হলে বলি "Nice to meet you" — উত্তরে "Nice to meet you too"।',
      ],
      introEn: [
        'An introduction needs three things — name, home and work. First say "My name is …", then "I live in …", then "I am a …".',
        'To learn about someone else, ask: "What is your name?", "Where do you live?", "What do you do?" Then answer with your own name, town and job.',
        'To say what you like, use "I like": "I like reading books", "I like playing cricket". When you meet someone new, say "Nice to meet you" — the reply is "Nice to meet you too".',
      ],
      phrases: [
        { en: 'Hello! What is your name?', bn: 'হ্যালো! তোমার নাম কী?' },
        { en: 'My name is Rina. I am a student.', bn: 'আমার নাম রিনা। আমি একজন ছাত্রী।' },
        { en: 'Nice to meet you, Rina.', bn: 'তোমার সঙ্গে পরিচিত হয়ে ভালো লাগলো, রিনা।' },
        { en: 'Where do you live?', bn: 'তুমি কোথায় থাকো?' },
        { en: 'I live in Chattogram.', bn: 'আমি চট্টগ্রামে থাকি।' },
        { en: 'What do you do?', bn: 'তুমি কী করো?' },
        { en: 'I am a teacher. I like reading books.', bn: 'আমি একজন শিক্ষক। আমি বই পড়তে পছন্দ করি।' },
        { en: 'I like playing cricket and reading books.', bn: 'আমি ক্রিকেট খেলতে ও বই পড়তে পছন্দ করি।' },
      ],
      tipsBn: [
        'নাম বলার সময় প্রতিটি বর্ণ স্পষ্ট করে বলুন — "R-I-N-A"।',
        '"I live in" — শহর বা দেশের নামের আগে সবসময় "in"।',
        'নিজের পরিচয় এই ছকে বলুন: "I am … I live in … I like …"।',
      ],
      tipsEn: [
        'Say each letter clearly when you spell your name — "R-I-N-A".',
        '"I live in" — always "in" before a town or a country.',
        'Introduce yourself with this frame: "I am … I live in … I like …".',
      ],
    },
  },
];

export function speakUnitBySlug(slug: string): SpeakUnit | undefined {
  return SPEAK_UNITS.find((u) => u.slug === slug);
}

export function speakLessonById(id: string): { unit: SpeakUnit; lesson: SpeakLesson } | undefined {
  for (const unit of SPEAK_UNITS) {
    const lesson = unit.lessons.find((l) => l.id === id);
    if (lesson) return { unit, lesson };
  }
  return undefined;
}

export function speakLessonBySlug(slug: string): { unit: SpeakUnit; lesson: SpeakLesson } | undefined {
  for (const unit of SPEAK_UNITS) {
    const lesson = unit.lessons.find((l) => l.slug === slug);
    if (lesson) return { unit, lesson };
  }
  return undefined;
}

/** All lessons in path order. */
export function allSpeakLessons(): { unit: SpeakUnit; lesson: SpeakLesson }[] {
  return SPEAK_UNITS.flatMap((unit) => unit.lessons.map((lesson) => ({ unit, lesson })));
}

/** Course levels (Duolingo-style path sections). A level heading is
    only shown when it has at least one unit — no empty placeholders. */
export interface SpeakLevel {
  id: SpeakLevelId;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
}

export const SPEAK_LEVELS: SpeakLevel[] = [
  {
    id: 'beginner',
    titleBn: 'স্তর ১ · শুরুর কথা',
    titleEn: 'Level 1 · First Words',
    summaryBn: 'একদম শুরু থেকে — শুভেচ্ছা, পরিচয় আর সহজ বাক্য।',
    summaryEn: 'From the very start — greetings, introductions and simple sentences.',
  },
  {
    id: 'elementary',
    titleBn: 'স্তর ২ · প্রতিদিনের ইংরেজি',
    titleEn: 'Level 2 · Everyday English',
    summaryBn: 'প্রতিদিনের জীবনে যা লাগে — সংখ্যা, সময়, পরিবার, বাড়ি।',
    summaryEn: 'What everyday life needs — numbers, time, family, home.',
  },
  {
    id: 'intermediate',
    titleBn: 'স্তর ৩ · কথোপকথন',
    titleEn: 'Level 3 · Conversations',
    summaryBn: 'বাজার, রাস্তা আর প্রশ্নোত্তরে আত্মবিশ্বাসী কথোপকথন।',
    summaryEn: 'Confident conversations — shopping, directions and questions.',
  },
  {
    id: 'advanced',
    titleBn: 'স্তর ৪ · গভীরে যাওয়া',
    titleEn: 'Level 4 · Going Deeper',
    summaryBn: 'ছবি বর্ণনা, গল্প আর নিজের কথায় বলা।',
    summaryEn: 'Describing pictures, telling stories, speaking in your own words.',
  },
];

/** A lesson unlocks only when every earlier lesson on the whole
    path is done (linear Duolingo-style progression — the lock
    chains across units, not just inside one unit). */
export function speakLessonLocked(completedIds: string[], lessonId: string): boolean {
  const order = allSpeakLessons().map(({ lesson }) => lesson.id);
  const idx = order.indexOf(lessonId);
  if (idx <= 0) return false;
  return order.slice(0, idx).some((id) => !completedIds.includes(id));
}

/** The first unfinished lesson on the path (the "next lesson"),
    or null when the whole path is done. */
export function speakCurrentLessonId(completedIds: string[]): string | null {
  const order = allSpeakLessons().map(({ lesson }) => lesson.id);
  return order.find((id) => !completedIds.includes(id)) ?? null;
}

type MockLetter = 'A' | 'B' | 'C' | 'D';
const MOCK_LETTERS: MockLetter[] = ['A', 'B', 'C', 'D'];

/**
 * Build a Mistake Bank question from option texts. The bank's
 * MockQuestion shape carries {letter, text} options; the `topic`
 * is a legacy BCS field — 'grammar' is the closest fit for these
 * synthetic review questions (the mistakeBank test helper uses
 * the same cast), while exam/subject ('speak' /
 * 'speak-greetings') identify the real source.
 */
function mkMockQuestion(
  id: string,
  questionText: string,
  optionTexts: string[],
  correctIndex: number,
  explanation: string,
): MockQuestion {
  return {
    id,
    topic: 'grammar',
    questionText,
    options: optionTexts.slice(0, 4).map((text, i) => ({ letter: MOCK_LETTERS[i], text })),
    correctLetter: MOCK_LETTERS[correctIndex],
    explanation,
  } as MockQuestion;
}

/**
 * Turn a failed exercise into a Mistake Bank question so the
 * mistake-review session can re-play it. Speaking exercises are
 * never banked — they are self-assessed (no score exists), so a
 * "wrong" speaking answer cannot be judged. For matching, pass the
 * pair the learner actually missed; otherwise the first pair is used.
 */
export function exerciseToMockQuestion(
  ex: SpeakExercise,
  missedPair?: { en: string; bn: string },
): MockQuestion | null {
  const explanation = ex.explanationEn;
  switch (ex.kind) {
    case 'mcq':
      return mkMockQuestion(`speak-${ex.id}`, ex.question, ex.options, ex.answerIndex, explanation);
    case 'fill': {
      const shown = ex.sentence.replace('___', '______');
      return mkMockQuestion(`speak-${ex.id}`, shown, ex.options, ex.answerIndex, explanation);
    }
    case 'listen': {
      // Distractors are other listen sentences from the course —
      // never the correct text itself, never a duplicate.
      const pool = SPEAK_UNITS.flatMap((u) =>
        u.lessons.flatMap((l) =>
          l.exercises.filter((e): e is ListenExercise => e.kind === 'listen').map((e) => e.text),
        ),
      ).filter((t) => t !== ex.text);
      const distractors = pool.slice(0, 2);
      for (const fb of ['Hello, Rina. How are you?', 'Good morning, Karim!']) {
        if (distractors.length >= 2) break;
        if (fb !== ex.text && !distractors.includes(fb)) distractors.push(fb);
      }
      // Review re-tests the same knowledge as translation — the
      // audio is not replayed in review, so the Bangla meaning
      // is the prompt and the English sentence is the answer.
      return mkMockQuestion(
        `speak-${ex.id}`,
        `“${ex.textBn}” — ইংরেজিতে কোন বাক্যটি?`,
        [ex.text, ...distractors.slice(0, 2)],
        0,
        explanation,
      );
    }
    case 'match': {
      const target = missedPair ?? ex.pairs[0];
      const others = ex.pairs.filter((p) => p.en !== target.en).map((p) => p.bn);
      return mkMockQuestion(
        `speak-${ex.id}`,
        `“${target.en}”-এর বাংলা কী?`,
        [target.bn, ...others.slice(0, 2)],
        0,
        explanation,
      );
    }
    case 'order': {
      const correct = joinTiles(ex.answerTiles);
      const candidates = [
        joinTiles([...ex.tiles].reverse()),
        joinTiles([...ex.tiles].sort()),
        joinTiles([ex.tiles[ex.tiles.length - 1], ...ex.tiles.slice(0, -1)]),
      ];
      const options = [correct];
      for (const c of candidates) {
        if (c !== correct && !options.includes(c)) options.push(c);
        if (options.length === 3) break;
      }
      return mkMockQuestion(
        `speak-${ex.id}`,
        `সঠিক ক্রমটি কোনটি? (${ex.tiles.join(' / ')})`,
        options,
        0,
        explanation,
      );
    }
    case 'speak':
      return null;
    default:
      return null;
  }
}

/** Placement test (5 questions across the Greetings unit). Pass = 4/5. */
export interface PlacementQuestion {
  id: string;
  questionBn: string;
  questionEn: string;
  options: string[];
  answerIndex: number;
}

export const SPEAK_PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'place-1',
    questionBn: 'সকালে শিক্ষককে কী বলি?',
    questionEn: 'What do we say to a teacher in the morning?',
    options: ['Good night', 'Goodbye', 'Good morning', 'Thank you'],
    answerIndex: 2,
  },
  {
    id: 'place-2',
    questionBn: '“How are you?”-র উত্তরে কী বলি?',
    questionEn: 'How do we answer "How are you?"?',
    options: ['Goodbye.', 'I am fine, thank you.', 'Thank you.', 'Sorry.'],
    answerIndex: 1,
  },
  {
    id: 'place-3',
    questionBn: '“ধন্যবাদ”-এর ইংরেজি কী?',
    questionEn: 'What is "ধন্যবাদ" in English?',
    options: ['Goodbye', 'Sorry', 'Good morning', 'Thank you'],
    answerIndex: 3,
  },
  {
    id: 'place-4',
    questionBn: 'বিদায়ের সময় কী বলি?',
    questionEn: 'What do we say when we leave?',
    options: ['Good morning', 'Thank you', 'Goodbye', 'Sorry'],
    answerIndex: 2,
  },
  {
    id: 'place-5',
    questionBn: '“See you tomorrow” মানে কী?',
    questionEn: 'What does "See you tomorrow" mean?',
    options: ['শুভ সকাল', 'ধন্যবাদ', 'আগামীকাল দেখা হবে', 'দুঃখিত'],
    answerIndex: 2,
  },
];
