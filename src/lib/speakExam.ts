// Eduvelto Speak — final test (2 Dec 2026, Spoken certificate).
//
// The final test for one Speak unit: 20 FRESH MCQs, authored to test
// the SAME patterns and vocabulary the unit's lessons taught — with
// new sentences, names, numbers and scenarios, never the exact
// question text of any lesson exercise (3 Dec 2026, owner order:
// the final must test understanding, not memory of the lesson
// questions). Distractors come only from the unit's own vocabulary.
// Speaking exercises are never scored (they are self-assessed, no
// score exists).
//
// Questions are picked round-robin across the unit's lessons so
// the test covers the whole unit evenly (Greetings: 7 + 7 + 6),
// in a fixed order — the same fixed-order property as the
// Academy's 20-question final. Pass mark is 60% (12/20);
// 70% (14/20) makes the learner eligible for the Spoken
// certificate (see speakCertificate.ts).
//
// Results are STORED for signed-in learners in
// users/{uid}/examAttempts (create-only, rules-validated — the
// same collection and the same 20-question shape as the English
// Course attempts, courseId 'speak'). Guests see the same result
// unstored, labelled honestly.

import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import {
  SPEAK_UNITS,
  joinTiles,
  type ListenExercise,
  type SpeakExercise,
} from './speakCourse';

/** Speak unit ids with a final test. Later units extend this union. */
export type SpeakUnitId =
  | 'greetings'
  | 'introducing-yourself'
  | 'numbers-time-days'
  | 'my-family-my-home'
  | 'daily-routine'
  | 'simple-present'
  | 'simple-past'
  | 'asking-questions'
  | 'shopping-market'
  | 'directions-places'
  | 'picture-description-basics';

export const SPEAK_FINAL_TOTAL = 20;
export const SPEAK_FINAL_PASS_MARK = 12; // 60%
export const SPEAK_FINAL_CERTIFICATE_MARK = 14; // 70%

export interface SpeakFinalQuestion {
  id: string;
  /** The question as written (Bangla for most; listen questions carry the English sentence in the prompt). */
  question: string;
  options: string[];
  answerIndex: number;
  explanationBn: string;
  explanationEn: string;
  /** Which lesson this question comes from. */
  lessonId: string;
}

function listenDistractors(ex: ListenExercise): string[] {
  const pool = SPEAK_UNITS.flatMap((u) =>
    u.lessons.flatMap((l) =>
      l.exercises
        .filter((e): e is ListenExercise => e.kind === 'listen')
        .map((e) => e.text),
    ),
  ).filter((t) => t !== ex.text);
  const out: string[] = [];
  for (const t of pool) {
    if (out.length >= 2) break;
    if (!out.includes(t)) out.push(t);
  }
  for (const fb of ['Hello, Rina. How are you?', 'Good morning, Karim!']) {
    if (out.length >= 2) break;
    if (fb !== ex.text && !out.includes(fb)) out.push(fb);
  }
  return out;
}

/** Legacy converter (2 Dec 2026): convert one scorable exercise to a
 *  final-test question, or null for speaking exercises
 *  (self-assessed, never scored). The finals no longer use it —
 *  since 3 Dec 2026 they come from the authored fresh bank
 *  (SPEAK_FRESH_FINALS) — but the converter stays exported: the
 *  "never scores speaking" test still guards it, and it documents
 *  how the old revision-style finals were built. */
export function speakExerciseToFinalQuestion(
  ex: SpeakExercise,
  lessonId: string,
): SpeakFinalQuestion | null {
  switch (ex.kind) {
    case 'mcq':
      return {
        id: `final-${ex.id}`,
        question: ex.question,
        options: [...ex.options],
        answerIndex: ex.answerIndex,
        explanationBn: ex.explanationBn,
        explanationEn: ex.explanationEn,
        lessonId,
      };
    case 'fill':
      return {
        id: `final-${ex.id}`,
        question: ex.sentence,
        options: [...ex.options],
        answerIndex: ex.answerIndex,
        explanationBn: ex.explanationBn,
        explanationEn: ex.explanationEn,
        lessonId,
      };
    case 'listen': {
      // Same conversion as review: the audio is not replayed in
      // the test, so the Bangla meaning is the prompt and the
      // English sentence is the answer.
      const distractors = listenDistractors(ex);
      return {
        id: `final-${ex.id}`,
        question: `“${ex.textBn}” — ইংরেজিতে কোন বাক্যটি?`,
        options: [ex.text, ...distractors],
        answerIndex: 0,
        explanationBn: ex.explanationBn,
        explanationEn: ex.explanationEn,
        lessonId,
      };
    }
    case 'match': {
      const target = ex.pairs[0];
      if (!target) return null;
      const others = ex.pairs
        .filter((p) => p.en !== target.en)
        .map((p) => p.bn);
      return {
        id: `final-${ex.id}`,
        question: `“${target.en}”-এর বাংলা কী?`,
        options: [target.bn, ...others.slice(0, 3)],
        answerIndex: 0,
        explanationBn: ex.explanationBn,
        explanationEn: ex.explanationEn,
        lessonId,
      };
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
        if (options.length >= 4) break;
      }
      return {
        id: `final-${ex.id}`,
        question: `সঠিক ক্রমটি কোনটি? (${ex.tiles.join(' / ')})`,
        options,
        answerIndex: 0,
        explanationBn: ex.explanationBn,
        explanationEn: ex.explanationEn,
        lessonId,
      };
    }
    case 'speak':
      return null;
    default:
      return null;
  }
}

/**
 * Fresh final-test bank (3 Dec 2026, owner order: fresh questions, not
 * lesson repeats). Each unit has 20 authored MCQs that test the SAME
 * patterns and vocabulary its lessons taught — with NEW sentences,
 * names, numbers and scenarios, never the exact question text of any
 * lesson exercise in that unit. Distractors come only from the unit's
 * own vocabulary. Correct answers sit at varied positions (the old
 * converter put most of them first). One explanation pair per lesson,
 * the same sharing pattern the lessons themselves use.
 */
function freshQ(
  id: string,
  lessonId: string,
  question: string,
  options: string[],
  answerIndex: number,
  explanationBn: string,
  explanationEn: string,
): SpeakFinalQuestion {
  return { id, lessonId, question, options, answerIndex, explanationBn, explanationEn };
}

/** Per unit: [lesson 1 (7), lesson 2 (7), lesson 3 (6)] fresh questions. */
const SPEAK_FRESH_FINALS: Record<
  SpeakUnitId,
  [SpeakFinalQuestion[], SpeakFinalQuestion[], SpeakFinalQuestion[]]
> = {
  // ——— Unit 1: greetings ———
  'greetings': [
    [
      freshQ('final-fresh-greetings-1-1', 'greetings-1', 'রাতে ঘুমাতে যাওয়ার আগে বন্ধুকে কী বলি?',
        ['Good night', 'Good morning', 'Good afternoon', 'Good evening'], 0,
        'সময় অনুযায়ী শুভেচ্ছা বদলায় — সকালে Good morning, দুপুরে Good afternoon, সন্ধ্যায় Good evening, আর ঘুমাতে যাওয়ার সময় Good night।',
        'Greetings change with the time of day — Good morning in the morning, Good afternoon at noon, Good evening in the evening, and Good night when going to bed.'),
      freshQ('final-fresh-greetings-1-2', 'greetings-1', 'দুপুরে শিক্ষককে কী বলি?',
        ['Good afternoon, teacher!', 'Good morning, teacher!', 'Good evening, teacher!', 'Good night, teacher!'], 0,
        'সময় অনুযায়ী শুভেচ্ছা বদলায় — সকালে Good morning, দুপুরে Good afternoon, সন্ধ্যায় Good evening, আর ঘুমাতে যাওয়ার সময় Good night।',
        'Greetings change with the time of day — Good morning in the morning, Good afternoon at noon, Good evening in the evening, and Good night when going to bed.'),
      freshQ('final-fresh-greetings-1-3', 'greetings-1', '“শুভ সন্ধ্যা, করিম!” — ইংরেজিতে কী বলি?',
        ['Good evening, Karim!', 'Good night, Karim!', 'Good morning, Karim!', 'Good afternoon, Karim!'], 0,
        'সময় অনুযায়ী শুভেচ্ছা বদলায় — সকালে Good morning, দুপুরে Good afternoon, সন্ধ্যায় Good evening, আর ঘুমাতে যাওয়ার সময় Good night।',
        'Greetings change with the time of day — Good morning in the morning, Good afternoon at noon, Good evening in the evening, and Good night when going to bed.'),
      freshQ('final-fresh-greetings-1-4', 'greetings-1', 'সকালে বন্ধুর সঙ্গে দেখা হলে প্রথমে কী বলি?',
        ['Goodbye!', 'Hello!', 'Thank you!', 'Sorry!'], 1,
        'সময় অনুযায়ী শুভেচ্ছা বদলায় — সকালে Good morning, দুপুরে Good afternoon, সন্ধ্যায় Good evening, আর ঘুমাতে যাওয়ার সময় Good night।',
        'Greetings change with the time of day — Good morning in the morning, Good afternoon at noon, Good evening in the evening, and Good night when going to bed.'),
      freshQ('final-fresh-greetings-1-5', 'greetings-1', '“Good night!” মানে কী?',
        ['শুভ সকাল', 'শুভ সন্ধ্যা', 'বিদায়', 'শুভ রাত্রি'], 3,
        'সময় অনুযায়ী শুভেচ্ছা বদলায় — সকালে Good morning, দুপুরে Good afternoon, সন্ধ্যায় Good evening, আর ঘুমাতে যাওয়ার সময় Good night।',
        'Greetings change with the time of day — Good morning in the morning, Good afternoon at noon, Good evening in the evening, and Good night when going to bed.'),
      freshQ('final-fresh-greetings-1-6', 'greetings-1', '___ morning, Karim!',
        ['Thank', 'Good', 'Sorry', 'Bye'], 1,
        'সময় অনুযায়ী শুভেচ্ছা বদলায় — সকালে Good morning, দুপুরে Good afternoon, সন্ধ্যায় Good evening, আর ঘুমাতে যাওয়ার সময় Good night।',
        'Greetings change with the time of day — Good morning in the morning, Good afternoon at noon, Good evening in the evening, and Good night when going to bed.'),
      freshQ('final-fresh-greetings-1-7', 'greetings-1', '“Have a nice day!” — কখন বলি?',
        ['ঘুমাতে যাওয়ার সময়', 'ভুল হলে', 'বিদায়ের সময়', 'সকালে ঘুম থেকে উঠে'], 2,
        'সময় অনুযায়ী শুভেচ্ছা বদলায় — সকালে Good morning, দুপুরে Good afternoon, সন্ধ্যায় Good evening, আর ঘুমাতে যাওয়ার সময় Good night।',
        'Greetings change with the time of day — Good morning in the morning, Good afternoon at noon, Good evening in the evening, and Good night when going to bed.'),
    ],
    [
      freshQ('final-fresh-greetings-2-1', 'greetings-2', '— Hello, Rina. How are you? — ___',
        ['I am fine, thank you.', 'Good morning.', 'Goodbye.', 'I am sorry.'], 0,
        '"How are you?"-র উত্তরে বলি "I am fine, thank you." — তারপর "And you?" দিয়ে ফিরতি জিজ্ঞাসা করি।',
        'Answer "How are you?" with "I am fine, thank you." — then ask back with "And you?"'),
      freshQ('final-fresh-greetings-2-2', 'greetings-2', '“আর তুমি?” — ইংরেজিতে কী বলি?',
        ['How are you?', 'Thank you.', 'Goodbye.', 'And you?'], 3,
        '"How are you?"-র উত্তরে বলি "I am fine, thank you." — তারপর "And you?" দিয়ে ফিরতি জিজ্ঞাসা করি।',
        'Answer "How are you?" with "I am fine, thank you." — then ask back with "And you?"'),
      freshQ('final-fresh-greetings-2-3', 'greetings-2', '“I am fine.” মানে কী?',
        ['আমি দুঃখিত।', 'আমার দেরি হয়েছে।', 'আমি ভালো আছি।', 'আমি বিদায় নিচ্ছি।'], 2,
        '"How are you?"-র উত্তরে বলি "I am fine, thank you." — তারপর "And you?" দিয়ে ফিরতি জিজ্ঞাসা করি।',
        'Answer "How are you?" with "I am fine, thank you." — then ask back with "And you?"'),
      freshQ('final-fresh-greetings-2-4', 'greetings-2', '— How are you, teacher? — ___',
        ['Good morning, teacher.', 'Goodbye, teacher.', 'I am fine, thank you.', 'Thank you, teacher.'], 2,
        '"How are you?"-র উত্তরে বলি "I am fine, thank you." — তারপর "And you?" দিয়ে ফিরতি জিজ্ঞাসা করি।',
        'Answer "How are you?" with "I am fine, thank you." — then ask back with "And you?"'),
      freshQ('final-fresh-greetings-2-5', 'greetings-2', '“Thank you.” — কখন বলি?',
        ['বিদায়ের সময়', 'ঘুমাতে যাওয়ার সময়', 'ভুল হলে', 'কেউ সাহায্য করলে'], 3,
        '"How are you?"-র উত্তরে বলি "I am fine, thank you." — তারপর "And you?" দিয়ে ফিরতি জিজ্ঞাসা করি।',
        'Answer "How are you?" with "I am fine, thank you." — then ask back with "And you?"'),
      freshQ('final-fresh-greetings-2-6', 'greetings-2', 'সকালে শিক্ষক “How are you?” বললে উত্তরে কী বলি?',
        ['Good night, teacher.', 'I am fine, thank you, teacher.', 'Goodbye, teacher.', 'Sorry, teacher.'], 1,
        '"How are you?"-র উত্তরে বলি "I am fine, thank you." — তারপর "And you?" দিয়ে ফিরতি জিজ্ঞাসা করি।',
        'Answer "How are you?" with "I am fine, thank you." — then ask back with "And you?"'),
      freshQ('final-fresh-greetings-2-7', 'greetings-2', '— I am fine, thank you. And you? — ___',
        ['I am fine, thank you.', 'Good night.', 'Good morning.', 'Thank you.'], 0,
        '"How are you?"-র উত্তরে বলি "I am fine, thank you." — তারপর "And you?" দিয়ে ফিরতি জিজ্ঞাসা করি।',
        'Answer "How are you?" with "I am fine, thank you." — then ask back with "And you?"'),
    ],
    [
      freshQ('final-fresh-greetings-3-1', 'greetings-3', 'বন্ধু তোমাকে বই দিল। তুমি কী বলবে?',
        ['Sorry.', 'Thank you.', 'Goodbye.', 'Good morning.'], 1,
        'সাহায্যের জন্য "Thank you", উত্তরে "You are welcome"। ভুল হলে "Sorry", বিদায়ের সময় "Goodbye" — আগামীকাল দেখা হলে "See you tomorrow"।',
        'Say "Thank you" for help, and the reply is "You are welcome". Say "Sorry" for a mistake and "Goodbye" when leaving — "See you tomorrow" when you will meet again.'),
      freshQ('final-fresh-greetings-3-2', 'greetings-3', '“You are welcome.” — কখন বলি?',
        ['বিদায়ের সময়', 'ঘুমাতে যাওয়ার সময়', 'কেউ ধন্যবাদ দিলে', 'ভুল হলে'], 2,
        'সাহায্যের জন্য "Thank you", উত্তরে "You are welcome"। ভুল হলে "Sorry", বিদায়ের সময় "Goodbye" — আগামীকাল দেখা হলে "See you tomorrow"।',
        'Say "Thank you" for help, and the reply is "You are welcome". Say "Sorry" for a mistake and "Goodbye" when leaving — "See you tomorrow" when you will meet again.'),
      freshQ('final-fresh-greetings-3-3', 'greetings-3', '“Sorry, I am late.” মানে কী?',
        ['ধন্যবাদ, আমার দেরি হয়ে গেছে।', 'বিদায়, আমার দেরি হয়ে গেছে।', 'শুভ সকাল, আমার দেরি হয়ে গেছে।', 'দুঃখিত, আমার দেরি হয়ে গেছে।'], 3,
        'সাহায্যের জন্য "Thank you", উত্তরে "You are welcome"। ভুল হলে "Sorry", বিদায়ের সময় "Goodbye" — আগামীকাল দেখা হলে "See you tomorrow"।',
        'Say "Thank you" for help, and the reply is "You are welcome". Say "Sorry" for a mistake and "Goodbye" when leaving — "See you tomorrow" when you will meet again.'),
      freshQ('final-fresh-greetings-3-4', 'greetings-3', 'আগামীকাল দেখা হবে — বিদায়ের সময় কী বলি?',
        ['Good night.', 'See you tomorrow.', 'Good morning.', 'Thank you.'], 1,
        'সাহায্যের জন্য "Thank you", উত্তরে "You are welcome"। ভুল হলে "Sorry", বিদায়ের সময় "Goodbye" — আগামীকাল দেখা হলে "See you tomorrow"।',
        'Say "Thank you" for help, and the reply is "You are welcome". Say "Sorry" for a mistake and "Goodbye" when leaving — "See you tomorrow" when you will meet again.'),
      freshQ('final-fresh-greetings-3-5', 'greetings-3', '“Goodbye, Rina! Have a nice day!” — মানে কী?',
        ['শুভ সকাল রিনা! তোমার দিনটি সুন্দর হোক!', 'ধন্যবাদ রিনা! তোমার দিনটি সুন্দর হোক!', 'বিদায় রিনা! তোমার দিনটি সুন্দর হোক!', 'দুঃখিত রিনা! তোমার দিনটি সুন্দর হোক!'], 2,
        'সাহায্যের জন্য "Thank you", উত্তরে "You are welcome"। ভুল হলে "Sorry", বিদায়ের সময় "Goodbye" — আগামীকাল দেখা হলে "See you tomorrow"।',
        'Say "Thank you" for help, and the reply is "You are welcome". Say "Sorry" for a mistake and "Goodbye" when leaving — "See you tomorrow" when you will meet again.'),
      freshQ('final-fresh-greetings-3-6', 'greetings-3', 'ভুল করে বন্ধুর বই ফেলে দিলে কী বলি?',
        ['Thank you.', 'Goodbye.', 'Good morning.', 'Sorry.'], 3,
        'সাহায্যের জন্য "Thank you", উত্তরে "You are welcome"। ভুল হলে "Sorry", বিদায়ের সময় "Goodbye" — আগামীকাল দেখা হলে "See you tomorrow"।',
        'Say "Thank you" for help, and the reply is "You are welcome". Say "Sorry" for a mistake and "Goodbye" when leaving — "See you tomorrow" when you will meet again.'),
    ],
  ],
  // ——— Unit 2: introducing-yourself ———
  'introducing-yourself': [
    [
      freshQ('final-fresh-introducing-yourself-1-1', 'introducing-yourself-1', '“Hello! My name is Karim.” — “Karim” কী?',
        ['নাম', 'পেশা', 'শহর', 'খেলা'], 0,
        'নিজের নাম বলতে "My name is" দিয়ে শুরু করি। অন্যের নাম জানতে জিজ্ঞাসা করি "What is your name?"। নতুন কারো সঙ্গে পরিচিত হলে বলি "Nice to meet you"।',
        'Say your name with "My name is". Ask someone else’s name with "What is your name?" When you meet someone new, say "Nice to meet you".'),
      freshQ('final-fresh-introducing-yourself-1-2', 'introducing-yourself-1', 'নতুন বন্ধুর নাম জানতে কী জিজ্ঞেস করি?',
        ['What is your name?', 'Where do you live?', 'What do you like?', 'How are you?'], 0,
        'নিজের নাম বলতে "My name is" দিয়ে শুরু করি। অন্যের নাম জানতে জিজ্ঞাসা করি "What is your name?"। নতুন কারো সঙ্গে পরিচিত হলে বলি "Nice to meet you"।',
        'Say your name with "My name is". Ask someone else’s name with "What is your name?" When you meet someone new, say "Nice to meet you".'),
      freshQ('final-fresh-introducing-yourself-1-3', 'introducing-yourself-1', '“Nice to meet you, Karim.” — মানে কী?',
        ['তোমার নাম কী, করিম?', 'তুমি কোথায় থাকো, করিম?', 'বিদায়, করিম।', 'তোমার সঙ্গে পরিচিত হয়ে ভালো লাগলো, করিম।'], 3,
        'নিজের নাম বলতে "My name is" দিয়ে শুরু করি। অন্যের নাম জানতে জিজ্ঞাসা করি "What is your name?"। নতুন কারো সঙ্গে পরিচিত হলে বলি "Nice to meet you"।',
        'Say your name with "My name is". Ask someone else’s name with "What is your name?" When you meet someone new, say "Nice to meet you".'),
      freshQ('final-fresh-introducing-yourself-1-4', 'introducing-yourself-1', '___ name is Rina.',
        ['Your', 'My', 'His', 'Her'], 1,
        'নিজের নাম বলতে "My name is" দিয়ে শুরু করি। অন্যের নাম জানতে জিজ্ঞাসা করি "What is your name?"। নতুন কারো সঙ্গে পরিচিত হলে বলি "Nice to meet you"।',
        'Say your name with "My name is". Ask someone else’s name with "What is your name?" When you meet someone new, say "Nice to meet you".'),
      freshQ('final-fresh-introducing-yourself-1-5', 'introducing-yourself-1', '“I am a student.” — “student” মানে কী?',
        ['শিক্ষক', 'বই পড়া', 'ছাত্র / ছাত্রী', 'ক্রিকেট খেলা'], 2,
        'নিজের নাম বলতে "My name is" দিয়ে শুরু করি। অন্যের নাম জানতে জিজ্ঞাসা করি "What is your name?"। নতুন কারো সঙ্গে পরিচিত হলে বলি "Nice to meet you"।',
        'Say your name with "My name is". Ask someone else’s name with "What is your name?" When you meet someone new, say "Nice to meet you".'),
      freshQ('final-fresh-introducing-yourself-1-6', 'introducing-yourself-1', '“My name is Rina. What is your name?” — উত্তরে কী বলি?',
        ['Where do you live?', 'I like reading books.', 'Goodbye.', 'My name is Karim.'], 3,
        'নিজের নাম বলতে "My name is" দিয়ে শুরু করি। অন্যের নাম জানতে জিজ্ঞাসা করি "What is your name?"। নতুন কারো সঙ্গে পরিচিত হলে বলি "Nice to meet you"।',
        'Say your name with "My name is". Ask someone else’s name with "What is your name?" When you meet someone new, say "Nice to meet you".'),
      freshQ('final-fresh-introducing-yourself-1-7', 'introducing-yourself-1', '“What is your name?” — এই প্রশ্নের উত্তর কোনটি?',
        ['I live in Chattogram.', 'My name is Rina.', 'I like reading books.', 'I am a teacher.'], 1,
        'নিজের নাম বলতে "My name is" দিয়ে শুরু করি। অন্যের নাম জানতে জিজ্ঞাসা করি "What is your name?"। নতুন কারো সঙ্গে পরিচিত হলে বলি "Nice to meet you"।',
        'Say your name with "My name is". Ask someone else’s name with "What is your name?" When you meet someone new, say "Nice to meet you".'),
    ],
    [
      freshQ('final-fresh-introducing-yourself-2-1', 'introducing-yourself-2', '“I live in Dhaka.” — “Dhaka” কী?',
        ['মানুষের নাম', 'পেশা', 'শহরের নাম', 'খেলার নাম'], 2,
        'কোথায় থাকি বলতে "I live in" + জায়গার নাম। শহর বা দেশের নামের আগে "in" বসে — যেমন "I live in Dhaka"।',
        'Say where you live with "I live in" + the place. "in" comes before a town or a country — for example, "I live in Dhaka".'),
      freshQ('final-fresh-introducing-yourself-2-2', 'introducing-yourself-2', '“Where do you live?” — উত্তরে কী বলি?',
        ['I live in Chattogram.', 'My name is Rina.', 'I like reading books.', 'I am a teacher.'], 0,
        'কোথায় থাকি বলতে "I live in" + জায়গার নাম। শহর বা দেশের নামের আগে "in" বসে — যেমন "I live in Dhaka"।',
        'Say where you live with "I live in" + the place. "in" comes before a town or a country — for example, "I live in Dhaka".'),
      freshQ('final-fresh-introducing-yourself-2-3', 'introducing-yourself-2', '“I live ___ Cox’s Bazar.” — কোন শব্দটি বসবে?',
        ['at', 'on', 'to', 'in'], 3,
        'কোথায় থাকি বলতে "I live in" + জায়গার নাম। শহর বা দেশের নামের আগে "in" বসে — যেমন "I live in Dhaka"।',
        'Say where you live with "I live in" + the place. "in" comes before a town or a country — for example, "I live in Dhaka".'),
      freshQ('final-fresh-introducing-yourself-2-4', 'introducing-yourself-2', '“I live in Chattogram.” মানে কী?',
        ['আমি চট্টগ্রামে থাকি।', 'আমি চট্টগ্রাম পছন্দ করি।', 'আমার নাম চট্টগ্রাম।', 'আমি চট্টগ্রামের ছাত্র।'], 0,
        'কোথায় থাকি বলতে "I live in" + জায়গার নাম। শহর বা দেশের নামের আগে "in" বসে — যেমন "I live in Dhaka"।',
        'Say where you live with "I live in" + the place. "in" comes before a town or a country — for example, "I live in Dhaka".'),
      freshQ('final-fresh-introducing-yourself-2-5', 'introducing-yourself-2', 'বন্ধু কোথায় থাকে জানতে কী জিজ্ঞেস করি?',
        ['What is your name?', 'Where do you live?', 'What do you like?', 'How are you?'], 1,
        'কোথায় থাকি বলতে "I live in" + জায়গার নাম। শহর বা দেশের নামের আগে "in" বসে — যেমন "I live in Dhaka"।',
        'Say where you live with "I live in" + the place. "in" comes before a town or a country — for example, "I live in Dhaka".'),
      freshQ('final-fresh-introducing-yourself-2-6', 'introducing-yourself-2', '“I live in ___.” — শহরের নাম কোনটি?',
        ['Rina', 'teacher', 'cricket', 'Chattogram'], 3,
        'কোথায় থাকি বলতে "I live in" + জায়গার নাম। শহর বা দেশের নামের আগে "in" বসে — যেমন "I live in Dhaka"।',
        'Say where you live with "I live in" + the place. "in" comes before a town or a country — for example, "I live in Dhaka".'),
      freshQ('final-fresh-introducing-yourself-2-7', 'introducing-yourself-2', '“Where do you live?” — এই প্রশ্নে “Where” মানে কী?',
        ['কী', 'কেমন', 'কোথায়', 'কখন'], 2,
        'কোথায় থাকি বলতে "I live in" + জায়গার নাম। শহর বা দেশের নামের আগে "in" বসে — যেমন "I live in Dhaka"।',
        'Say where you live with "I live in" + the place. "in" comes before a town or a country — for example, "I live in Dhaka".'),
    ],
    [
      freshQ('final-fresh-introducing-yourself-3-1', 'introducing-yourself-3', '“I am a teacher.” — “teacher” মানে কী?',
        ['ছাত্র', 'শিক্ষক', 'বই', 'ক্রিকেট'], 1,
        '"What do you do?" — "তুমি কী করো?"। উত্তরে বলি "I am a student" বা "I am a teacher"। পছন্দের কথা বলতে "I like" + কাজের নাম (-ing) — "I like playing cricket"।',
        '"What do you do?" asks what someone does. Answer "I am a student" or "I am a teacher". Say what you like with "I like" + the activity (-ing) — "I like playing cricket".'),
      freshQ('final-fresh-introducing-yourself-3-2', 'introducing-yourself-3', '“I like reading books.” — “reading books” মানে কী?',
        ['বই পড়া', 'বই লেখা', 'বই কেনা', 'ক্রিকেট খেলা'], 0,
        '"What do you do?" — "তুমি কী করো?"। উত্তরে বলি "I am a student" বা "I am a teacher"। পছন্দের কথা বলতে "I like" + কাজের নাম (-ing) — "I like playing cricket"।',
        '"What do you do?" asks what someone does. Answer "I am a student" or "I am a teacher". Say what you like with "I like" + the activity (-ing) — "I like playing cricket".'),
      freshQ('final-fresh-introducing-yourself-3-3', 'introducing-yourself-3', '“I ___ playing cricket and reading books.” — কোন শব্দটি বসবে?',
        ['likes', 'live', 'like', 'am'], 2,
        '"What do you do?" — "তুমি কী করো?"। উত্তরে বলি "I am a student" বা "I am a teacher"। পছন্দের কথা বলতে "I like" + কাজের নাম (-ing) — "I like playing cricket"।',
        '"What do you do?" asks what someone does. Answer "I am a student" or "I am a teacher". Say what you like with "I like" + the activity (-ing) — "I like playing cricket".'),
      freshQ('final-fresh-introducing-yourself-3-4', 'introducing-yourself-3', '“What do you do?” — উত্তরে কী বলি?',
        ['My name is Rina.', 'I am a student.', 'I live in Chattogram.', 'I like playing cricket.'], 1,
        '"What do you do?" — "তুমি কী করো?"। উত্তরে বলি "I am a student" বা "I am a teacher"। পছন্দের কথা বলতে "I like" + কাজের নাম (-ing) — "I like playing cricket"।',
        '"What do you do?" asks what someone does. Answer "I am a student" or "I am a teacher". Say what you like with "I like" + the activity (-ing) — "I like playing cricket".'),
      freshQ('final-fresh-introducing-yourself-3-5', 'introducing-yourself-3', '“I am a student. I like reading books.” — রিনা কী পছন্দ করে?',
        ['playing cricket', 'her name', 'Chattogram', 'reading books'], 3,
        '"What do you do?" — "তুমি কী করো?"। উত্তরে বলি "I am a student" বা "I am a teacher"। পছন্দের কথা বলতে "I like" + কাজের নাম (-ing) — "I like playing cricket"।',
        '"What do you do?" asks what someone does. Answer "I am a student" or "I am a teacher". Say what you like with "I like" + the activity (-ing) — "I like playing cricket".'),
      freshQ('final-fresh-introducing-yourself-3-6', 'introducing-yourself-3', '“What do you like?” — উত্তরে কী বলি?',
        ['My name is Karim.', 'I live in Dhaka.', 'I like playing cricket.', 'I am a teacher.'], 2,
        '"What do you do?" — "তুমি কী করো?"। উত্তরে বলি "I am a student" বা "I am a teacher"। পছন্দের কথা বলতে "I like" + কাজের নাম (-ing) — "I like playing cricket"।',
        '"What do you do?" asks what someone does. Answer "I am a student" or "I am a teacher". Say what you like with "I like" + the activity (-ing) — "I like playing cricket".'),
    ],
  ],
  // ——— Unit 3: numbers-time-days ———
  'numbers-time-days': [
    [
      freshQ('final-fresh-numbers-time-days-1-1', 'numbers-time-days-1', 'ক্লাসে দশজন ছেলে ও পাঁচজন মেয়ে — মোট কতজন?',
        ['15', '10', '5', '20'], 0,
        '১ থেকে ১০: one থেকে ten। ১১ থেকে ২০: eleven থেকে twenty। দশের ঘর: thirty (৩০), forty (৪০), fifty (৫০)। যেমন ২৫ = twenty-five।',
        '1 to 10: one to ten. 11 to 20: eleven to twenty. The tens: thirty (30), forty (40), fifty (50). For example, 25 = twenty-five.'),
      freshQ('final-fresh-numbers-time-days-1-2', 'numbers-time-days-1', '“fifty” — সংখ্যায় কত?',
        ['50', '5', '15', '55'], 0,
        '১ থেকে ১০: one থেকে ten। ১১ থেকে ২০: eleven থেকে twenty। দশের ঘর: thirty (৩০), forty (৪০), fifty (৫০)। যেমন ২৫ = twenty-five।',
        '1 to 10: one to ten. 11 to 20: eleven to twenty. The tens: thirty (30), forty (40), fifty (50). For example, 25 = twenty-five.'),
      freshQ('final-fresh-numbers-time-days-1-3', 'numbers-time-days-1', '“ক্লাসে পঁচিশজন ছাত্রছাত্রী আছে” — ইংরেজি কোনটি?',
        ['There are twenty-five students in the class.', 'There are fifty students in the class.', 'There are five students in the class.', 'There are fifteen students in the class.'], 0,
        '১ থেকে ১০: one থেকে ten। ১১ থেকে ২০: eleven থেকে twenty। দশের ঘর: thirty (৩০), forty (৪০), fifty (৫০)। যেমন ২৫ = twenty-five।',
        '1 to 10: one to ten. 11 to 20: eleven to twenty. The tens: thirty (30), forty (40), fifty (50). For example, 25 = twenty-five.'),
      freshQ('final-fresh-numbers-time-days-1-4', 'numbers-time-days-1', '“One, two, three, four, five” — এরপর কোন সংখ্যা?',
        ['seven', 'six', 'eight', 'nine'], 1,
        '১ থেকে ১০: one থেকে ten। ১১ থেকে ২০: eleven থেকে twenty। দশের ঘর: thirty (৩০), forty (৪০), fifty (৫০)। যেমন ২৫ = twenty-five।',
        '1 to 10: one to ten. 11 to 20: eleven to twenty. The tens: thirty (30), forty (40), fifty (50). For example, 25 = twenty-five.'),
      freshQ('final-fresh-numbers-time-days-1-5', 'numbers-time-days-1', '“My birthday is in January. I am twelve years old.” — “twelve” মানে কী?',
        ['দশ', 'পনেরো', 'বারো', 'পঁচিশ'], 2,
        '১ থেকে ১০: one থেকে ten। ১১ থেকে ২০: eleven থেকে twenty। দশের ঘর: thirty (৩০), forty (৪০), fifty (৫০)। যেমন ২৫ = twenty-five।',
        '1 to 10: one to ten. 11 to 20: eleven to twenty. The tens: thirty (30), forty (40), fifty (50). For example, 25 = twenty-five.'),
      freshQ('final-fresh-numbers-time-days-1-6', 'numbers-time-days-1', '“How many students are in the class?” — উত্তরে কী বলি?',
        ['Fifty.', 'Twelve.', 'Ten.', 'Twenty-five.'], 3,
        '১ থেকে ১০: one থেকে ten। ১১ থেকে ২০: eleven থেকে twenty। দশের ঘর: thirty (৩০), forty (৪০), fifty (৫০)। যেমন ২৫ = twenty-five।',
        '1 to 10: one to ten. 11 to 20: eleven to twenty. The tens: thirty (30), forty (40), fifty (50). For example, 25 = twenty-five.'),
      freshQ('final-fresh-numbers-time-days-1-7', 'numbers-time-days-1', '“Fifteen boys and ten girls.” — মোট কতজন?',
        ['Fifteen', 'Twenty-five', 'Ten', 'Five'], 1,
        '১ থেকে ১০: one থেকে ten। ১১ থেকে ২০: eleven থেকে twenty। দশের ঘর: thirty (৩০), forty (৪০), fifty (৫০)। যেমন ২৫ = twenty-five।',
        '1 to 10: one to ten. 11 to 20: eleven to twenty. The tens: thirty (30), forty (40), fifty (50). For example, 25 = twenty-five.'),
    ],
    [
      freshQ('final-fresh-numbers-time-days-2-1', 'numbers-time-days-2', '“It is half past six.” — মানে কয়টা?',
        ['6:30', '5:30', '6:00', '7:30'], 0,
        'সময় বলতে "It is" দিয়ে শুরু করি: "It is seven o’clock" (৭টা), "It is half past six" (সাড়ে ছয়টা), "It is quarter past three" (সোয়া তিনটা)।',
        'Tell the time with "It is": "It is seven o’clock", "It is half past six", "It is quarter past three".'),
      freshQ('final-fresh-numbers-time-days-2-2', 'numbers-time-days-2', '“It is quarter past three.” — মানে কয়টা?',
        ['3:15', '3:30', '3:45', '3:00'], 0,
        'সময় বলতে "It is" দিয়ে শুরু করি: "It is seven o’clock" (৭টা), "It is half past six" (সাড়ে ছয়টা), "It is quarter past three" (সোয়া তিনটা)।',
        'Tell the time with "It is": "It is seven o’clock", "It is half past six", "It is quarter past three".'),
      freshQ('final-fresh-numbers-time-days-2-3', 'numbers-time-days-2', '“What time is it?” — উত্তরে কী বলি?',
        ['Today is Monday.', 'My name is Rina.', 'Thank you.', 'It is nine o’clock.'], 3,
        'সময় বলতে "It is" দিয়ে শুরু করি: "It is seven o’clock" (৭টা), "It is half past six" (সাড়ে ছয়টা), "It is quarter past three" (সোয়া তিনটা)।',
        'Tell the time with "It is": "It is seven o’clock", "It is half past six", "It is quarter past three".'),
      freshQ('final-fresh-numbers-time-days-2-4', 'numbers-time-days-2', '“The class starts at ten o’clock.” — ক্লাস কয়টায় শুরু হয়?',
        ['Nine o’clock.', 'Seven o’clock.', 'Ten o’clock.', 'Five o’clock.'], 2,
        'সময় বলতে "It is" দিয়ে শুরু করি: "It is seven o’clock" (৭টা), "It is half past six" (সাড়ে ছয়টা), "It is quarter past three" (সোয়া তিনটা)।',
        'Tell the time with "It is": "It is seven o’clock", "It is half past six", "It is quarter past three".'),
      freshQ('final-fresh-numbers-time-days-2-5', 'numbers-time-days-2', '“সকাল সাতটা” — ইংরেজি কোনটি?',
        ['It is half past seven.', 'It is seven o’clock.', 'It is quarter past seven.', 'It is six o’clock.'], 1,
        'সময় বলতে "It is" দিয়ে শুরু করি: "It is seven o’clock" (৭টা), "It is half past six" (সাড়ে ছয়টা), "It is quarter past three" (সোয়া তিনটা)।',
        'Tell the time with "It is": "It is seven o’clock", "It is half past six", "It is quarter past three".'),
      freshQ('final-fresh-numbers-time-days-2-6', 'numbers-time-days-2', '“half past” মানে কী?',
        ['সোয়া', 'পৌনে', 'ঠিক', 'সাড়ে'], 3,
        'সময় বলতে "It is" দিয়ে শুরু করি: "It is seven o’clock" (৭টা), "It is half past six" (সাড়ে ছয়টা), "It is quarter past three" (সোয়া তিনটা)।',
        'Tell the time with "It is": "It is seven o’clock", "It is half past six", "It is quarter past three".'),
      freshQ('final-fresh-numbers-time-days-2-7', 'numbers-time-days-2', 'সময় জানতে প্রথমে কী বলি?',
        ['Goodbye.', 'Thank you.', 'Excuse me.', 'Sorry.'], 2,
        'সময় বলতে "It is" দিয়ে শুরু করি: "It is seven o’clock" (৭টা), "It is half past six" (সাড়ে ছয়টা), "It is quarter past three" (সোয়া তিনটা)।',
        'Tell the time with "It is": "It is seven o’clock", "It is half past six", "It is quarter past three".'),
    ],
    [
      freshQ('final-fresh-numbers-time-days-3-1', 'numbers-time-days-3', '“Today is Sunday. Tomorrow is ___.” — কোন দিন?',
        ['Tuesday', 'Monday', 'Friday', 'Saturday'], 1,
        'সপ্তাহের দিন: Saturday থেকে Friday। মাস: January থেকে December। "What day is it today?" — উত্তরে "Today is Monday."। জন্মদিন বলতে "My birthday is in January"।',
        'Days of the week run Saturday to Friday. Months run January to December. "What day is it today?" — answer "Today is Monday." A birthday goes with "in": "My birthday is in January".'),
      freshQ('final-fresh-numbers-time-days-3-2', 'numbers-time-days-3', '“My birthday is in January.” — জন্মদিন কোন মাসে?',
        ['December', 'Monday', 'Friday', 'January'], 3,
        'সপ্তাহের দিন: Saturday থেকে Friday। মাস: January থেকে December। "What day is it today?" — উত্তরে "Today is Monday."। জন্মদিন বলতে "My birthday is in January"।',
        'Days of the week run Saturday to Friday. Months run January to December. "What day is it today?" — answer "Today is Monday." A birthday goes with "in": "My birthday is in January".'),
      freshQ('final-fresh-numbers-time-days-3-3', 'numbers-time-days-3', '“What day is it today?” — উত্তরে কী বলি?',
        ['It is ten o’clock.', 'My birthday is in January.', 'Today is Friday.', 'I am twelve years old.'], 2,
        'সপ্তাহের দিন: Saturday থেকে Friday। মাস: January থেকে December। "What day is it today?" — উত্তরে "Today is Monday."। জন্মদিন বলতে "My birthday is in January"।',
        'Days of the week run Saturday to Friday. Months run January to December. "What day is it today?" — answer "Today is Monday." A birthday goes with "in": "My birthday is in January".'),
      freshQ('final-fresh-numbers-time-days-3-4', 'numbers-time-days-3', 'শুক্রবারের আগে কোন দিন আসে?',
        ['Saturday', 'Thursday', 'Sunday', 'Monday'], 1,
        'সপ্তাহের দিন: Saturday থেকে Friday। মাস: January থেকে December। "What day is it today?" — উত্তরে "Today is Monday."। জন্মদিন বলতে "My birthday is in January"।',
        'Days of the week run Saturday to Friday. Months run January to December. "What day is it today?" — answer "Today is Monday." A birthday goes with "in": "My birthday is in January".'),
      freshQ('final-fresh-numbers-time-days-3-5', 'numbers-time-days-3', '“Today is Monday.” — “Monday” মানে কী?',
        ['মঙ্গলবার', 'শুক্রবার', 'রবিবার', 'সোমবার'], 3,
        'সপ্তাহের দিন: Saturday থেকে Friday। মাস: January থেকে December। "What day is it today?" — উত্তরে "Today is Monday."। জন্মদিন বলতে "My birthday is in January"।',
        'Days of the week run Saturday to Friday. Months run January to December. "What day is it today?" — answer "Today is Monday." A birthday goes with "in": "My birthday is in January".'),
      freshQ('final-fresh-numbers-time-days-3-6', 'numbers-time-days-3', '“My birthday is in December. I am twelve years old.” — “December” মানে কী?',
        ['জানুয়ারি', 'সোমবার', 'ডিসেম্বর', 'শুক্রবার'], 2,
        'সপ্তাহের দিন: Saturday থেকে Friday। মাস: January থেকে December। "What day is it today?" — উত্তরে "Today is Monday."। জন্মদিন বলতে "My birthday is in January"।',
        'Days of the week run Saturday to Friday. Months run January to December. "What day is it today?" — answer "Today is Monday." A birthday goes with "in": "My birthday is in January".'),
    ],
  ],
  // ——— Unit 4: my-family-my-home ———
  'my-family-my-home': [
    [
      freshQ('final-fresh-my-family-my-home-1-1', 'my-family-my-home-1', '“This is my mother. Her name is Salma.” — “Her” মানে কী?',
        ['তাঁর', 'তার (ছেলের)', 'আমার', 'আমাদের'], 0,
        'পরিবারের সদস্য: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin। পরিচয় দিতে বলি "This is my father. His name is …"।',
        'Family members: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin. Introduce someone with "This is my father. His name is …".'),
      freshQ('final-fresh-my-family-my-home-1-2', 'my-family-my-home-1', '“আমার দুইজন ভাই ও একজন বোন আছে” — ইংরেজি কোনটি?',
        ['I have two brothers and one sister.', 'I have one brother and two sisters.', 'I have two sisters and one brother.', 'I have one sister and two brothers.'], 0,
        'পরিবারের সদস্য: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin। পরিচয় দিতে বলি "This is my father. His name is …"।',
        'Family members: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin. Introduce someone with "This is my father. His name is …".'),
      freshQ('final-fresh-my-family-my-home-1-3', 'my-family-my-home-1', '“My mother is a doctor.” — “doctor” মানে কী?',
        ['ডাক্তার', 'ছাত্র', 'বাবা', 'শিক্ষক'], 0,
        'পরিবারের সদস্য: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin। পরিচয় দিতে বলি "This is my father. His name is …"।',
        'Family members: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin. Introduce someone with "This is my father. His name is …".'),
      freshQ('final-fresh-my-family-my-home-1-4', 'my-family-my-home-1', '“We are five in our family.” — পরিবারে কতজন?',
        ['four', 'six', 'five', 'three'], 2,
        'পরিবারের সদস্য: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin। পরিচয় দিতে বলি "This is my father. His name is …"।',
        'Family members: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin. Introduce someone with "This is my father. His name is …".'),
      freshQ('final-fresh-my-family-my-home-1-5', 'my-family-my-home-1', '“তোমার মা কী করেন?” — ইংরেজি কোনটি?',
        ['What does your father do?', 'What does your mother do?', 'Where do you live?', 'What is your name?'], 1,
        'পরিবারের সদস্য: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin। পরিচয় দিতে বলি "This is my father. His name is …"।',
        'Family members: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin. Introduce someone with "This is my father. His name is …".'),
      freshQ('final-fresh-my-family-my-home-1-6', 'my-family-my-home-1', '“Hello! This is my father.” — “This is” মানে কী?',
        ['ওটি', 'আছে', 'আমার আছে', 'ইনি'], 3,
        'পরিবারের সদস্য: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin। পরিচয় দিতে বলি "This is my father. His name is …"।',
        'Family members: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin. Introduce someone with "This is my father. His name is …".'),
      freshQ('final-fresh-my-family-my-home-1-7', 'my-family-my-home-1', '“Her name is Salma.” — “Salma” কে?',
        ['বাবা', 'ভাই', 'মা', 'বোন'], 2,
        'পরিবারের সদস্য: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin। পরিচয় দিতে বলি "This is my father. His name is …"।',
        'Family members: father, mother, brother, sister, grandfather, grandmother, uncle, aunt, cousin. Introduce someone with "This is my father. His name is …".'),
    ],
    [
      freshQ('final-fresh-my-family-my-home-2-1', 'my-family-my-home-2', '“The kitchen is next to the dining room.” — “next to” মানে কী?',
        ['পাশে', 'ভেতরে', 'উপরে', 'নিচে'], 0,
        'বাড়ির ঘর: bedroom, kitchen, bathroom, living room, dining room। "There is" দিয়ে ঘরে কী আছে বলি — "There is a bed, a table and a chair in the room."।',
        'Rooms of the house: bedroom, kitchen, bathroom, living room, dining room. Say what is in a room with "There is" — "There is a bed, a table and a chair in the room."'),
      freshQ('final-fresh-my-family-my-home-2-2', 'my-family-my-home-2', '“বাথরুমটি কোথায়?” — ইংরেজি কোনটি?',
        ['Where is the kitchen?', 'Where is the bedroom?', 'Where is the garden?', 'Where is the bathroom?'], 3,
        'বাড়ির ঘর: bedroom, kitchen, bathroom, living room, dining room। "There is" দিয়ে ঘরে কী আছে বলি — "There is a bed, a table and a chair in the room."।',
        'Rooms of the house: bedroom, kitchen, bathroom, living room, dining room. Say what is in a room with "There is" — "There is a bed, a table and a chair in the room."'),
      freshQ('final-fresh-my-family-my-home-2-3', 'my-family-my-home-2', 'শোবার ঘরে কী কী আছে?',
        ['A kitchen and a bathroom.', 'A father and a mother.', 'A bed, a table and a chair.', 'A bedroom and a garden.'], 2,
        'বাড়ির ঘর: bedroom, kitchen, bathroom, living room, dining room। "There is" দিয়ে ঘরে কী আছে বলি — "There is a bed, a table and a chair in the room."।',
        'Rooms of the house: bedroom, kitchen, bathroom, living room, dining room. Say what is in a room with "There is" — "There is a bed, a table and a chair in the room."'),
      freshQ('final-fresh-my-family-my-home-2-4', 'my-family-my-home-2', '“In the bedroom” — কোথায়?',
        ['রান্নাঘরে', 'শোবার ঘরে', 'গোসলখানায়', 'বাগানে'], 1,
        'বাড়ির ঘর: bedroom, kitchen, bathroom, living room, dining room। "There is" দিয়ে ঘরে কী আছে বলি — "There is a bed, a table and a chair in the room."।',
        'Rooms of the house: bedroom, kitchen, bathroom, living room, dining room. Say what is in a room with "There is" — "There is a bed, a table and a chair in the room."'),
      freshQ('final-fresh-my-family-my-home-2-5', 'my-family-my-home-2', '“This is my kitchen.” — “kitchen” মানে কী?',
        ['শোবার ঘর', 'গোসলখানা', 'বসার ঘর', 'রান্নাঘর'], 3,
        'বাড়ির ঘর: bedroom, kitchen, bathroom, living room, dining room। "There is" দিয়ে ঘরে কী আছে বলি — "There is a bed, a table and a chair in the room."।',
        'Rooms of the house: bedroom, kitchen, bathroom, living room, dining room. Say what is in a room with "There is" — "There is a bed, a table and a chair in the room."'),
      freshQ('final-fresh-my-family-my-home-2-6', 'my-family-my-home-2', '“There ___ a table and four chairs in the room.” — কোন শব্দটি বসবে?',
        ['are', 'am', 'is', 'have'], 2,
        'বাড়ির ঘর: bedroom, kitchen, bathroom, living room, dining room। "There is" দিয়ে ঘরে কী আছে বলি — "There is a bed, a table and a chair in the room."।',
        'Rooms of the house: bedroom, kitchen, bathroom, living room, dining room. Say what is in a room with "There is" — "There is a bed, a table and a chair in the room."'),
      freshQ('final-fresh-my-family-my-home-2-7', 'my-family-my-home-2', '“খাওয়ার ঘরটি রান্নাঘরের পাশে” — ইংরেজি কোনটি?',
        ['The kitchen is next to the dining room.', 'The dining room is next to the kitchen.', 'The dining room is in the kitchen.', 'The kitchen is in the dining room.'], 1,
        'বাড়ির ঘর: bedroom, kitchen, bathroom, living room, dining room। "There is" দিয়ে ঘরে কী আছে বলি — "There is a bed, a table and a chair in the room."।',
        'Rooms of the house: bedroom, kitchen, bathroom, living room, dining room. Say what is in a room with "There is" — "There is a bed, a table and a chair in the room."'),
    ],
    [
      freshQ('final-fresh-my-family-my-home-3-1', 'my-family-my-home-3', 'দূরে বাড়ি দেখিয়ে কী বলি?',
        ['That is my house.', 'There is my house.', 'This is my house.', 'It is my house.'], 0,
        '"This is" দিয়ে কাছের কাউকে পরিচয় করানো হয়, "That is" দিয়ে দূরের কাউকে। "I have" দিয়ে পরিবারে কে কে আছে বলি — "I have two brothers."।',
        '"This is" introduces someone near, "That is" someone farther away. Say who is in your family with "I have" — "I have two brothers."'),
      freshQ('final-fresh-my-family-my-home-3-2', 'my-family-my-home-3', 'কাছে থাকলে শোবার ঘর দেখিয়ে কী বলি?',
        ['That is my bedroom.', 'This is my bedroom.', 'There is my bedroom.', 'It is my bedroom.'], 1,
        '"This is" দিয়ে কাছের কাউকে পরিচয় করানো হয়, "That is" দিয়ে দূরের কাউকে। "I have" দিয়ে পরিবারে কে কে আছে বলি — "I have two brothers."।',
        '"This is" introduces someone near, "That is" someone farther away. Say who is in your family with "I have" — "I have two brothers."'),
      freshQ('final-fresh-my-family-my-home-3-3', 'my-family-my-home-3', 'দূরে বোনকে দেখিয়ে কী বলি?',
        ['This is my sister.', 'There is my sister.', 'It is my sister.', 'That is my sister.'], 3,
        '"This is" দিয়ে কাছের কাউকে পরিচয় করানো হয়, "That is" দিয়ে দূরের কাউকে। "I have" দিয়ে পরিবারে কে কে আছে বলি — "I have two brothers."।',
        '"This is" introduces someone near, "That is" someone farther away. Say who is in your family with "I have" — "I have two brothers."'),
      freshQ('final-fresh-my-family-my-home-3-4', 'my-family-my-home-3', '“There is a table in the room.” — “There is” মানে কী?',
        ['এটি', 'ওটি', 'আছে', 'আমার আছে'], 2,
        '"This is" দিয়ে কাছের কাউকে পরিচয় করানো হয়, "That is" দিয়ে দূরের কাউকে। "I have" দিয়ে পরিবারে কে কে আছে বলি — "I have two brothers."।',
        '"This is" introduces someone near, "That is" someone farther away. Say who is in your family with "I have" — "I have two brothers."'),
      freshQ('final-fresh-my-family-my-home-3-5', 'my-family-my-home-3', '“আমার একটি শোবার ঘর আছে” — ইংরেজি কোনটি?',
        ['This is my bedroom.', 'I have a bedroom.', 'That is my bedroom.', 'There is my bedroom.'], 1,
        '"This is" দিয়ে কাছের কাউকে পরিচয় করানো হয়, "That is" দিয়ে দূরের কাউকে। "I have" দিয়ে পরিবারে কে কে আছে বলি — "I have two brothers."।',
        '"This is" introduces someone near, "That is" someone farther away. Say who is in your family with "I have" — "I have two brothers."'),
      freshQ('final-fresh-my-family-my-home-3-6', 'my-family-my-home-3', '“Hello! This is my sister. Her name is Rina.” — “Rina” কে?',
        ['মা', 'বাবা', 'ভাই', 'বোন'], 3,
        '"This is" দিয়ে কাছের কাউকে পরিচয় করানো হয়, "That is" দিয়ে দূরের কাউকে। "I have" দিয়ে পরিবারে কে কে আছে বলি — "I have two brothers."।',
        '"This is" introduces someone near, "That is" someone farther away. Say who is in your family with "I have" — "I have two brothers."'),
    ],
  ],
  // ——— Unit 5: daily-routine ———
  'daily-routine': [
    [
      freshQ('final-fresh-daily-routine-1-1', 'daily-routine-1', '“I wash my face every morning.” — “wash my face” মানে কী?',
        ['মুখ ধোয়া', 'নাশতা খাওয়া', 'দাঁত মাজা', 'ঘুম থেকে ওঠা'], 0,
        'সকালের কাজ: wake up, brush my teeth, wash my face, eat breakfast। সময় যোগ করি "at" দিয়ে — "I wake up at six o’clock."।',
        'Morning actions: wake up, brush my teeth, wash my face, eat breakfast. Add the time with "at" — "I wake up at six o’clock."'),
      freshQ('final-fresh-daily-routine-1-2', 'daily-routine-1', '“I brush my teeth at six o’clock.” — “brush” মানে কী?',
        ['মাজা', 'ধোয়া', 'খাওয়া', 'ওঠা'], 0,
        'সকালের কাজ: wake up, brush my teeth, wash my face, eat breakfast। সময় যোগ করি "at" দিয়ে — "I wake up at six o’clock."।',
        'Morning actions: wake up, brush my teeth, wash my face, eat breakfast. Add the time with "at" — "I wake up at six o’clock."'),
      freshQ('final-fresh-daily-routine-1-3', 'daily-routine-1', '“প্রতিদিন সকালে তুমি কী করো?” — ইংরেজি কোনটি?',
        ['Where do you live every morning?', 'What is your name every morning?', 'How are you every morning?', 'What do you do every morning?'], 3,
        'সকালের কাজ: wake up, brush my teeth, wash my face, eat breakfast। সময় যোগ করি "at" দিয়ে — "I wake up at six o’clock."।',
        'Morning actions: wake up, brush my teeth, wash my face, eat breakfast. Add the time with "at" — "I wake up at six o’clock."'),
      freshQ('final-fresh-daily-routine-1-4', 'daily-routine-1', '“I wake up at six o’clock. Then I wash my face.” — “Then” মানে কী?',
        ['প্রথমে', 'এরপর', 'তারপর', 'প্রতিদিন'], 2,
        'সকালের কাজ: wake up, brush my teeth, wash my face, eat breakfast। সময় যোগ করি "at" দিয়ে — "I wake up at six o’clock."।',
        'Morning actions: wake up, brush my teeth, wash my face, eat breakfast. Add the time with "at" — "I wake up at six o’clock."'),
      freshQ('final-fresh-daily-routine-1-5', 'daily-routine-1', '“She eats breakfast at seven o’clock.” — “She” কে?',
        ['আমি', 'সে (মেয়ে)', 'আমরা', 'তারা'], 1,
        'সকালের কাজ: wake up, brush my teeth, wash my face, eat breakfast। সময় যোগ করি "at" দিয়ে — "I wake up at six o’clock."।',
        'Morning actions: wake up, brush my teeth, wash my face, eat breakfast. Add the time with "at" — "I wake up at six o’clock."'),
      freshQ('final-fresh-daily-routine-1-6', 'daily-routine-1', '“I eat rice and eggs.” — “eggs” মানে কী?',
        ['ভাত', 'বই', 'ফুটবল', 'ডিম'], 3,
        'সকালের কাজ: wake up, brush my teeth, wash my face, eat breakfast। সময় যোগ করি "at" দিয়ে — "I wake up at six o’clock."।',
        'Morning actions: wake up, brush my teeth, wash my face, eat breakfast. Add the time with "at" — "I wake up at six o’clock."'),
      freshQ('final-fresh-daily-routine-1-7', 'daily-routine-1', '“He does his homework in the evening.” — “evening” মানে কী?',
        ['সকাল', 'রাত', 'সন্ধ্যা', 'দুপুর'], 2,
        'সকালের কাজ: wake up, brush my teeth, wash my face, eat breakfast। সময় যোগ করি "at" দিয়ে — "I wake up at six o’clock."।',
        'Morning actions: wake up, brush my teeth, wash my face, eat breakfast. Add the time with "at" — "I wake up at six o’clock."'),
    ],
    [
      freshQ('final-fresh-daily-routine-2-1', 'daily-routine-2', '“I come home at four o’clock.” — “come home” মানে কী?',
        ['বাড়ি ফেরা', 'স্কুলে যাওয়া', 'ঘুমাতে যাওয়া', 'নাশতা খাওয়া'], 0,
        'দিনের কাজ: go to school, come home, do homework, go to bed। "He/She"-এর সঙ্গে ক্রিয়ায় s যোগ হয় — "She eats breakfast", "He does his homework"।',
        'Day actions: go to school, come home, do homework, go to bed. With he/she the verb takes an s — "She eats breakfast", "He does his homework".'),
      freshQ('final-fresh-daily-routine-2-2', 'daily-routine-2', '“We go to school at eight o’clock.” — “We” মানে কী?',
        ['আমরা', 'সে', 'তারা', 'আমি'], 0,
        'দিনের কাজ: go to school, come home, do homework, go to bed। "He/She"-এর সঙ্গে ক্রিয়ায় s যোগ হয় — "She eats breakfast", "He does his homework"।',
        'Day actions: go to school, come home, do homework, go to bed. With he/she the verb takes an s — "She eats breakfast", "He does his homework".'),
      freshQ('final-fresh-daily-routine-2-3', 'daily-routine-2', '“সে আটটায় স্কুলে যায়” — ইংরেজি কোনটি?',
        ['He go to school at eight o’clock.', 'He going to school at eight o’clock.', 'He goes to school at eight o’clock.', 'He went to school at eight o’clock.'], 2,
        'দিনের কাজ: go to school, come home, do homework, go to bed। "He/She"-এর সঙ্গে ক্রিয়ায় s যোগ হয় — "She eats breakfast", "He does his homework"।',
        'Day actions: go to school, come home, do homework, go to bed. With he/she the verb takes an s — "She eats breakfast", "He does his homework".'),
      freshQ('final-fresh-daily-routine-2-4', 'daily-routine-2', '“I do my homework in the evening.” — “do my homework” মানে কী?',
        ['স্কুলে যাওয়া', 'বাড়ির কাজ করা', 'বাড়ি ফেরা', 'ঘুমাতে যাওয়া'], 1,
        'দিনের কাজ: go to school, come home, do homework, go to bed। "He/She"-এর সঙ্গে ক্রিয়ায় s যোগ হয় — "She eats breakfast", "He does his homework"।',
        'Day actions: go to school, come home, do homework, go to bed. With he/she the verb takes an s — "She eats breakfast", "He does his homework".'),
      freshQ('final-fresh-daily-routine-2-5', 'daily-routine-2', '“তুমি কয়টায় ঘুমাতে যাও?” — ইংরেজি কোনটি?',
        ['What time is it?', 'Where do you go to bed?', 'I go to bed at ten o’clock.', 'What time do you go to bed?'], 3,
        'দিনের কাজ: go to school, come home, do homework, go to bed। "He/She"-এর সঙ্গে ক্রিয়ায় s যোগ হয় — "She eats breakfast", "He does his homework"।',
        'Day actions: go to school, come home, do homework, go to bed. With he/she the verb takes an s — "She eats breakfast", "He does his homework".'),
      freshQ('final-fresh-daily-routine-2-6', 'daily-routine-2', '“They go to school at eight o’clock.” — “They” মানে কী?',
        ['আমরা', 'আমি', 'তারা', 'সে'], 2,
        'দিনের কাজ: go to school, come home, do homework, go to bed। "He/She"-এর সঙ্গে ক্রিয়ায় s যোগ হয় — "She eats breakfast", "He does his homework"।',
        'Day actions: go to school, come home, do homework, go to bed. With he/she the verb takes an s — "She eats breakfast", "He does his homework".'),
      freshQ('final-fresh-daily-routine-2-7', 'daily-routine-2', '“আমি নয়টায় ঘুমাতে যাই” — ইংরেজি কোনটি?',
        ['I go to bed at ten o’clock.', 'I go to bed at nine o’clock.', 'I go to school at nine o’clock.', 'I come home at nine o’clock.'], 1,
        'দিনের কাজ: go to school, come home, do homework, go to bed। "He/She"-এর সঙ্গে ক্রিয়ায় s যোগ হয় — "She eats breakfast", "He does his homework"।',
        'Day actions: go to school, come home, do homework, go to bed. With he/she the verb takes an s — "She eats breakfast", "He does his homework".'),
    ],
    [
      freshQ('final-fresh-daily-routine-3-1', 'daily-routine-3', '“First I brush my teeth. Then I wash my face.” — “First” মানে কী?',
        ['তারপর', 'এরপর', 'প্রতিদিন', 'প্রথমে'], 3,
        'রুটিন বলার সময় ক্রম ঠিক রাখি: first, then, after that — "First I wake up. Then I wash my face. After that I eat breakfast."।',
        'When you tell your routine, keep the order: first, then, after that — "First I wake up. Then I wash my face. After that I eat breakfast."'),
      freshQ('final-fresh-daily-routine-3-2', 'daily-routine-3', '“After that I go to school.” — “After that” মানে কী?',
        ['এরপর', 'তারপর', 'প্রথমে', 'প্রতিদিন'], 0,
        'রুটিন বলার সময় ক্রম ঠিক রাখি: first, then, after that — "First I wake up. Then I wash my face. After that I eat breakfast."।',
        'When you tell your routine, keep the order: first, then, after that — "First I wake up. Then I wash my face. After that I eat breakfast."'),
      freshQ('final-fresh-daily-routine-3-3', 'daily-routine-3', 'রুটিন বলার সময় “এরপর” বলতে কোন শব্দ ব্যবহার করি?',
        ['First', 'After that', 'Then', 'Every day'], 1,
        'রুটিন বলার সময় ক্রম ঠিক রাখি: first, then, after that — "First I wake up. Then I wash my face. After that I eat breakfast."।',
        'When you tell your routine, keep the order: first, then, after that — "First I wake up. Then I wash my face. After that I eat breakfast."'),
      freshQ('final-fresh-daily-routine-3-4', 'daily-routine-3', '“I wake up at six o’clock. I eat breakfast at seven o’clock.” — প্রথমে কী করি?',
        ['Eat breakfast', 'Go to school', 'Go to bed', 'Wake up'], 3,
        'রুটিন বলার সময় ক্রম ঠিক রাখি: first, then, after that — "First I wake up. Then I wash my face. After that I eat breakfast."।',
        'When you tell your routine, keep the order: first, then, after that — "First I wake up. Then I wash my face. After that I eat breakfast."'),
      freshQ('final-fresh-daily-routine-3-5', 'daily-routine-3', '“Every day I go to school.” — “every day” মানে কী?',
        ['প্রতিসকালে', 'প্রতিসন্ধ্যায়', 'প্রতিদিন', 'প্রতিরাতে'], 2,
        'রুটিন বলার সময় ক্রম ঠিক রাখি: first, then, after that — "First I wake up. Then I wash my face. After that I eat breakfast."।',
        'When you tell your routine, keep the order: first, then, after that — "First I wake up. Then I wash my face. After that I eat breakfast."'),
      freshQ('final-fresh-daily-routine-3-6', 'daily-routine-3', '“I go to school at eight o’clock. I come home at four o’clock.” — স্কুল থেকে ফিরি কয়টায়?',
        ['Eight o’clock', 'Four o’clock', 'Ten o’clock', 'Six o’clock'], 1,
        'রুটিন বলার সময় ক্রম ঠিক রাখি: first, then, after that — "First I wake up. Then I wash my face. After that I eat breakfast."।',
        'When you tell your routine, keep the order: first, then, after that — "First I wake up. Then I wash my face. After that I eat breakfast."'),
    ],
  ],
  // ——— Unit 6: simple-present ———
  'simple-present': [
    [
      freshQ('final-fresh-simple-present-1-1', 'simple-present-1', '“They eat rice every day.” — “They” মানে কী?',
        ['তারা', 'আমি', 'আমরা', 'সে'], 0,
        'অভ্যাস বোঝাতে simple present — I/you/we/they-এর সঙ্গে ক্রিয়ার মূল রূপ: I eat, we play, they go। "every day" অভ্যাসের চিহ্ন।',
        'Habits use the simple present — with I/you/we/they the verb stays in its base form: I eat, we play, they go. "every day" marks a habit.'),
      freshQ('final-fresh-simple-present-1-2', 'simple-present-1', '“We read books every night.” — “read books” মানে কী?',
        ['বই পড়া', 'ফুটবল খেলা', 'ভাত খাওয়া', 'স্কুলে যাওয়া'], 0,
        'অভ্যাস বোঝাতে simple present — I/you/we/they-এর সঙ্গে ক্রিয়ার মূল রূপ: I eat, we play, they go। "every day" অভ্যাসের চিহ্ন।',
        'Habits use the simple present — with I/you/we/they the verb stays in its base form: I eat, we play, they go. "every day" marks a habit.'),
      freshQ('final-fresh-simple-present-1-3', 'simple-present-1', '“I ___ to school every day.” — কোন শব্দটি বসবে?',
        ['goes', 'went', 'going', 'go'], 3,
        'অভ্যাস বোঝাতে simple present — I/you/we/they-এর সঙ্গে ক্রিয়ার মূল রূপ: I eat, we play, they go। "every day" অভ্যাসের চিহ্ন।',
        'Habits use the simple present — with I/you/we/they the verb stays in its base form: I eat, we play, they go. "every day" marks a habit.'),
      freshQ('final-fresh-simple-present-1-4', 'simple-present-1', '“They play football on Friday.” — “on Friday” মানে কী?',
        ['প্রতিদিন', 'প্রতিরাতে', 'শুক্রবারে', 'সকালে'], 2,
        'অভ্যাস বোঝাতে simple present — I/you/we/they-এর সঙ্গে ক্রিয়ার মূল রূপ: I eat, we play, they go। "every day" অভ্যাসের চিহ্ন।',
        'Habits use the simple present — with I/you/we/they the verb stays in its base form: I eat, we play, they go. "every day" marks a habit.'),
      freshQ('final-fresh-simple-present-1-5', 'simple-present-1', '“We go to school by bus.” — “by bus” মানে কী?',
        ['হেঁটে', 'বাসে', 'ট্রেনে', 'গাড়িতে'], 1,
        'অভ্যাস বোঝাতে simple present — I/you/we/they-এর সঙ্গে ক্রিয়ার মূল রূপ: I eat, we play, they go। "every day" অভ্যাসের চিহ্ন।',
        'Habits use the simple present — with I/you/we/they the verb stays in its base form: I eat, we play, they go. "every day" marks a habit.'),
      freshQ('final-fresh-simple-present-1-6', 'simple-present-1', '“I play football every day.” — “play” মানে কী?',
        ['খাওয়া', 'পড়া', 'যাওয়া', 'খেলা'], 3,
        'অভ্যাস বোঝাতে simple present — I/you/we/they-এর সঙ্গে ক্রিয়ার মূল রূপ: I eat, we play, they go। "every day" অভ্যাসের চিহ্ন।',
        'Habits use the simple present — with I/you/we/they the verb stays in its base form: I eat, we play, they go. "every day" marks a habit.'),
      freshQ('final-fresh-simple-present-1-7', 'simple-present-1', '“They ___ books every night.” — কোন শব্দটি বসবে?',
        ['reads', 'reading', 'read', 'readed'], 2,
        'অভ্যাস বোঝাতে simple present — I/you/we/they-এর সঙ্গে ক্রিয়ার মূল রূপ: I eat, we play, they go। "every day" অভ্যাসের চিহ্ন।',
        'Habits use the simple present — with I/you/we/they the verb stays in its base form: I eat, we play, they go. "every day" marks a habit.'),
    ],
    [
      freshQ('final-fresh-simple-present-2-1', 'simple-present-2', '“He reads books every night.” — “reads” মানে কী?',
        ['পড়ে', 'খেলে', 'দেখে', 'যায়'], 0,
        'he/she/it-এর সঙ্গে ক্রিয়ায় s বা es যোগ হয়: He plays, She watches, It rains। না-বোধকে does not + মূল ক্রিয়া — "She does not like tea."।',
        'With he/she/it add s or es: He plays, She watches, It rains. Negative: does not + base verb — "She does not like tea."'),
      freshQ('final-fresh-simple-present-2-2', 'simple-present-2', '“She goes to school by bus.” — “goes” মানে কী?',
        ['যায়', 'পড়ে', 'দেখে', 'খেলে'], 0,
        'he/she/it-এর সঙ্গে ক্রিয়ায় s বা es যোগ হয়: He plays, She watches, It rains। না-বোধকে does not + মূল ক্রিয়া — "She does not like tea."।',
        'With he/she/it add s or es: He plays, She watches, It rains. Negative: does not + base verb — "She does not like tea."'),
      freshQ('final-fresh-simple-present-2-3', 'simple-present-2', '“He ___ TV in the evening.” — কোন শব্দটি বসবে?',
        ['watch', 'plays', 'watches', 'reads'], 2,
        'he/she/it-এর সঙ্গে ক্রিয়ায় s বা es যোগ হয়: He plays, She watches, It rains। না-বোধকে does not + মূল ক্রিয়া — "She does not like tea."।',
        'With he/she/it add s or es: He plays, She watches, It rains. Negative: does not + base verb — "She does not like tea."'),
      freshQ('final-fresh-simple-present-2-4', 'simple-present-2', '“She does not like tea.” — “does not” মানে কী?',
        ['পছন্দ করে', 'পছন্দ করে না', 'খেলতে পছন্দ করে', 'চা খায়'], 1,
        'he/she/it-এর সঙ্গে ক্রিয়ায় s বা es যোগ হয়: He plays, She watches, It rains। না-বোধকে does not + মূল ক্রিয়া — "She does not like tea."।',
        'With he/she/it add s or es: He plays, She watches, It rains. Negative: does not + base verb — "She does not like tea."'),
      freshQ('final-fresh-simple-present-2-5', 'simple-present-2', '“Does he play football?” — উত্তরে “হ্যাঁ” বলতে কী বলি?',
        ['Yes, he do.', 'Yes, he is.', 'Yes, he plays.', 'Yes, he does.'], 3,
        'he/she/it-এর সঙ্গে ক্রিয়ায় s বা es যোগ হয়: He plays, She watches, It rains। না-বোধকে does not + মূল ক্রিয়া — "She does not like tea."।',
        'With he/she/it add s or es: He plays, She watches, It rains. Negative: does not + base verb — "She does not like tea."'),
      freshQ('final-fresh-simple-present-2-6', 'simple-present-2', '“She ___ not play cricket.” — কোন শব্দটি বসবে?',
        ['do', 'is', 'does', 'are'], 2,
        'he/she/it-এর সঙ্গে ক্রিয়ায় s বা es যোগ হয়: He plays, She watches, It rains। না-বোধকে does not + মূল ক্রিয়া — "She does not like tea."।',
        'With he/she/it add s or es: He plays, She watches, It rains. Negative: does not + base verb — "She does not like tea."'),
      freshQ('final-fresh-simple-present-2-7', 'simple-present-2', '“She watches TV in the evening.” — “watches” মানে কী?',
        ['খেলে', 'দেখে', 'পড়ে', 'যায়'], 1,
        'he/she/it-এর সঙ্গে ক্রিয়ায় s বা es যোগ হয়: He plays, She watches, It rains। না-বোধকে does not + মূল ক্রিয়া — "She does not like tea."।',
        'With he/she/it add s or es: He plays, She watches, It rains. Negative: does not + base verb — "She does not like tea."'),
    ],
    [
      freshQ('final-fresh-simple-present-3-1', 'simple-present-3', '“The sun shines every day.” — “shines” মানে কী?',
        ['ওঠে', 'অস্ত যায়', 'বৃষ্টি হয়', 'আলো দেয়'], 3,
        'চিরন্তন সত্যেও simple present: "The sun rises in the east."। প্রশ্নে Do/Does + মূল ক্রিয়া: "Do you play?" / "Does he play?" — Does-এর পর play, plays নয়।',
        'Eternal truths also use the simple present: "The sun rises in the east." Questions use Do/Does + base verb: "Do you play?" / "Does he play?" — after Does comes "play", not "plays".'),
      freshQ('final-fresh-simple-present-3-2', 'simple-present-3', '“The sun rises in the east.” — “rises” মানে কী?',
        ['ওঠে', 'আলো দেয়', 'অস্ত যায়', 'বৃষ্টি হয়'], 0,
        'চিরন্তন সত্যেও simple present: "The sun rises in the east."। প্রশ্নে Do/Does + মূল ক্রিয়া: "Do you play?" / "Does he play?" — Does-এর পর play, plays নয়।',
        'Eternal truths also use the simple present: "The sun rises in the east." Questions use Do/Does + base verb: "Do you play?" / "Does he play?" — after Does comes "play", not "plays".'),
      freshQ('final-fresh-simple-present-3-3', 'simple-present-3', '“Do they play football?” — উত্তরে “হ্যাঁ” বলতে কী বলি?',
        ['Yes, they does.', 'Yes, they do.', 'Yes, they is.', 'Yes, they plays.'], 1,
        'চিরন্তন সত্যেও simple present: "The sun rises in the east."। প্রশ্নে Do/Does + মূল ক্রিয়া: "Do you play?" / "Does he play?" — Does-এর পর play, plays নয়।',
        'Eternal truths also use the simple present: "The sun rises in the east." Questions use Do/Does + base verb: "Do you play?" / "Does he play?" — after Does comes "play", not "plays".'),
      freshQ('final-fresh-simple-present-3-4', 'simple-present-3', '“সে কি ইংরেজি বলে?” — ইংরেজি কোনটি?',
        ['Do she speak English?', 'Does she speaks English?', 'Is she speak English?', 'Does she speak English?'], 3,
        'চিরন্তন সত্যেও simple present: "The sun rises in the east."। প্রশ্নে Do/Does + মূল ক্রিয়া: "Do you play?" / "Does he play?" — Does-এর পর play, plays নয়।',
        'Eternal truths also use the simple present: "The sun rises in the east." Questions use Do/Does + base verb: "Do you play?" / "Does he play?" — after Does comes "play", not "plays".'),
      freshQ('final-fresh-simple-present-3-5', 'simple-present-3', '“She does not ___ books.” — কোন শব্দটি বসবে?',
        ['reads', 'reading', 'read', 'readed'], 2,
        'চিরন্তন সত্যেও simple present: "The sun rises in the east."। প্রশ্নে Do/Does + মূল ক্রিয়া: "Do you play?" / "Does he play?" — Does-এর পর play, plays নয়।',
        'Eternal truths also use the simple present: "The sun rises in the east." Questions use Do/Does + base verb: "Do you play?" / "Does he play?" — after Does comes "play", not "plays".'),
      freshQ('final-fresh-simple-present-3-6', 'simple-present-3', '“I eat rice every day. The sun rises in the east.” — কোনটি চিরন্তন সত্য?',
        ['I eat rice every day.', 'The sun rises in the east.', 'She plays football every day.', 'They go to school by bus.'], 1,
        'চিরন্তন সত্যেও simple present: "The sun rises in the east."। প্রশ্নে Do/Does + মূল ক্রিয়া: "Do you play?" / "Does he play?" — Does-এর পর play, plays নয়।',
        'Eternal truths also use the simple present: "The sun rises in the east." Questions use Do/Does + base verb: "Do you play?" / "Does he play?" — after Does comes "play", not "plays".'),
    ],
  ],
  // ——— Unit 7: simple-past ———
  'simple-past': [
    [
      freshQ('final-fresh-simple-past-1-1', 'simple-past-1', '“She played cricket yesterday.” — “played” মানে কী?',
        ['খেলেছিল', 'খেলবে', 'খেলে', 'খেলছে'], 0,
        'শেষ হয়ে যাওয়া কাজে simple past — চিহ্ন: yesterday, last night, last week, ago। নিয়মিত ক্রিয়ায় ed: play → played, watch → watched।',
        'Finished actions use the simple past — signal words: yesterday, last night, last week, ago. Regular verbs add ed: play → played, watch → watched.'),
      freshQ('final-fresh-simple-past-1-2', 'simple-past-1', '“I watched TV last night.” — “watch”-এর past form কীভাবে হলো?',
        ['ed যোগ করে', 's যোগ করে', 'ing যোগ করে', 'কোনো পরিবর্তন ছাড়া'], 0,
        'শেষ হয়ে যাওয়া কাজে simple past — চিহ্ন: yesterday, last night, last week, ago। নিয়মিত ক্রিয়ায় ed: play → played, watch → watched।',
        'Finished actions use the simple past — signal words: yesterday, last night, last week, ago. Regular verbs add ed: play → played, watch → watched.'),
      freshQ('final-fresh-simple-past-1-3', 'simple-past-1', '“He ___ at home yesterday.” — কোন শব্দটি বসবে?',
        ['work', 'works', 'working', 'worked'], 3,
        'শেষ হয়ে যাওয়া কাজে simple past — চিহ্ন: yesterday, last night, last week, ago। নিয়মিত ক্রিয়ায় ed: play → played, watch → watched।',
        'Finished actions use the simple past — signal words: yesterday, last night, last week, ago. Regular verbs add ed: play → played, watch → watched.'),
      freshQ('final-fresh-simple-past-1-4', 'simple-past-1', '“We liked the film.” — “liked” মানে কী?',
        ['পছন্দ করে', 'পছন্দ করবে', 'পছন্দ করেছিল', 'পছন্দ করছে'], 2,
        'শেষ হয়ে যাওয়া কাজে simple past — চিহ্ন: yesterday, last night, last week, ago। নিয়মিত ক্রিয়ায় ed: play → played, watch → watched।',
        'Finished actions use the simple past — signal words: yesterday, last night, last week, ago. Regular verbs add ed: play → played, watch → watched.'),
      freshQ('final-fresh-simple-past-1-5', 'simple-past-1', '“আমি গতকাল ইংরেজি পড়েছিলাম” — ইংরেজি কোনটি?',
        ['I study English yesterday.', 'I studied English yesterday.', 'I studies English yesterday.', 'I studying English yesterday.'], 1,
        'শেষ হয়ে যাওয়া কাজে simple past — চিহ্ন: yesterday, last night, last week, ago। নিয়মিত ক্রিয়ায় ed: play → played, watch → watched।',
        'Finished actions use the simple past — signal words: yesterday, last night, last week, ago. Regular verbs add ed: play → played, watch → watched.'),
      freshQ('final-fresh-simple-past-1-6', 'simple-past-1', '“They played football yesterday.” — “They” কারা?',
        ['আমরা', 'আমি', 'সে', 'তারা'], 3,
        'শেষ হয়ে যাওয়া কাজে simple past — চিহ্ন: yesterday, last night, last week, ago। নিয়মিত ক্রিয়ায় ed: play → played, watch → watched।',
        'Finished actions use the simple past — signal words: yesterday, last night, last week, ago. Regular verbs add ed: play → played, watch → watched.'),
      freshQ('final-fresh-simple-past-1-7', 'simple-past-1', '“Yesterday I played football.” — “Yesterday” মানে কী?',
        ['আজ', 'আগামীকাল', 'গতকাল', 'গতরাতে'], 2,
        'শেষ হয়ে যাওয়া কাজে simple past — চিহ্ন: yesterday, last night, last week, ago। নিয়মিত ক্রিয়ায় ed: play → played, watch → watched।',
        'Finished actions use the simple past — signal words: yesterday, last night, last week, ago. Regular verbs add ed: play → played, watch → watched.'),
    ],
    [
      freshQ('final-fresh-simple-past-2-1', 'simple-past-2', '“He ate rice yesterday.” — “ate” মানে কী?',
        ['খেয়েছিল', 'খায়', 'খাবে', 'খাচ্ছে'], 0,
        'অনিয়মিত ক্রিয়ার past রূপ মুখস্থ করতে হয়: go → went, eat → ate, see → saw, buy → bought, do → did। "goed" বা "eated" বলে কিছু নেই।',
        'Irregular past forms must be memorised: go → went, eat → ate, see → saw, buy → bought, do → did. There is no "goed" or "eated".'),
      freshQ('final-fresh-simple-past-2-2', 'simple-past-2', '“I saw a film last night.” — “saw” মানে কী?',
        ['দেখেছিল', 'দেখবে', 'দেখছে', 'দেখে'], 0,
        'অনিয়মিত ক্রিয়ার past রূপ মুখস্থ করতে হয়: go → went, eat → ate, see → saw, buy → bought, do → did। "goed" বা "eated" বলে কিছু নেই।',
        'Irregular past forms must be memorised: go → went, eat → ate, see → saw, buy → bought, do → did. There is no "goed" or "eated".'),
      freshQ('final-fresh-simple-past-2-3', 'simple-past-2', '“They went to Dhaka last week.” — “went” মানে কী?',
        ['যায়', 'যাবে', 'গিয়েছিল', 'যাচ্ছে'], 2,
        'অনিয়মিত ক্রিয়ার past রূপ মুখস্থ করতে হয়: go → went, eat → ate, see → saw, buy → bought, do → did। "goed" বা "eated" বলে কিছু নেই।',
        'Irregular past forms must be memorised: go → went, eat → ate, see → saw, buy → bought, do → did. There is no "goed" or "eated".'),
      freshQ('final-fresh-simple-past-2-4', 'simple-past-2', '“তুমি কি গতকাল বই কিনেছিলে?” — ইংরেজি কোনটি?',
        ['Did you bought a book yesterday?', 'Did you buy a book yesterday?', 'Do you buy a book yesterday?', 'Did you buy a book tomorrow?'], 1,
        'অনিয়মিত ক্রিয়ার past রূপ মুখস্থ করতে হয়: go → went, eat → ate, see → saw, buy → bought, do → did। "goed" বা "eated" বলে কিছু নেই।',
        'Irregular past forms must be memorised: go → went, eat → ate, see → saw, buy → bought, do → did. There is no "goed" or "eated".'),
      freshQ('final-fresh-simple-past-2-5', 'simple-past-2', '“She bought a new book.” — “buy”-এর past form কোনটি?',
        ['buyed', 'buys', 'buying', 'bought'], 3,
        'অনিয়মিত ক্রিয়ার past রূপ মুখস্থ করতে হয়: go → went, eat → ate, see → saw, buy → bought, do → did। "goed" বা "eated" বলে কিছু নেই।',
        'Irregular past forms must be memorised: go → went, eat → ate, see → saw, buy → bought, do → did. There is no "goed" or "eated".'),
      freshQ('final-fresh-simple-past-2-6', 'simple-past-2', '“I went to Dhaka. She bought a book.” — কে ঢাকা গিয়েছিল?',
        ['She', 'We', 'I', 'They'], 2,
        'অনিয়মিত ক্রিয়ার past রূপ মুখস্থ করতে হয়: go → went, eat → ate, see → saw, buy → bought, do → did। "goed" বা "eated" বলে কিছু নেই।',
        'Irregular past forms must be memorised: go → went, eat → ate, see → saw, buy → bought, do → did. There is no "goed" or "eated".'),
      freshQ('final-fresh-simple-past-2-7', 'simple-past-2', '“তুমি গতকাল কী করেছিলে?” — ইংরেজি কোনটি?',
        ['What do you do yesterday?', 'What did you do yesterday?', 'What did you did yesterday?', 'What you did yesterday?'], 1,
        'অনিয়মিত ক্রিয়ার past রূপ মুখস্থ করতে হয়: go → went, eat → ate, see → saw, buy → bought, do → did। "goed" বা "eated" বলে কিছু নেই।',
        'Irregular past forms must be memorised: go → went, eat → ate, see → saw, buy → bought, do → did. There is no "goed" or "eated".'),
    ],
    [
      freshQ('final-fresh-simple-past-3-1', 'simple-past-3', '“She was happy last night.” — “was” মানে কী?',
        ['আছে', 'হবে', 'হয়', 'ছিল'], 3,
        'was/were হলো be-verb-এর past: I/he/she/it was, we/you/they were — "I was at home yesterday."। না-বোধক: did not + মূল ক্রিয়া — "I did not go." — went নয়।',
        'Was/were is the past of the be-verb: I/he/she/it was, we/you/they were — "I was at home yesterday." Negative: did not + base verb — "I did not go." — not "went".'),
      freshQ('final-fresh-simple-past-3-2', 'simple-past-3', '“They were at home yesterday.” — “They”-এর সঙ্গে কী বসে?',
        ['were', 'is', 'was', 'am'], 0,
        'was/were হলো be-verb-এর past: I/he/she/it was, we/you/they were — "I was at home yesterday."। না-বোধক: did not + মূল ক্রিয়া — "I did not go." — went নয়।',
        'Was/were is the past of the be-verb: I/he/she/it was, we/you/they were — "I was at home yesterday." Negative: did not + base verb — "I did not go." — not "went".'),
      freshQ('final-fresh-simple-past-3-3', 'simple-past-3', '“Two days ago I was in Dhaka.” — “ago” মানে কী?',
        ['পরে', 'আগে', 'গতকাল', 'আজ'], 1,
        'was/were হলো be-verb-এর past: I/he/she/it was, we/you/they were — "I was at home yesterday."। না-বোধক: did not + মূল ক্রিয়া — "I did not go." — went নয়।',
        'Was/were is the past of the be-verb: I/he/she/it was, we/you/they were — "I was at home yesterday." Negative: did not + base verb — "I did not go." — not "went".'),
      freshQ('final-fresh-simple-past-3-4', 'simple-past-3', '“I did not ___ football yesterday.” — কোন শব্দটি বসবে?',
        ['played', 'plays', 'playing', 'play'], 3,
        'was/were হলো be-verb-এর past: I/he/she/it was, we/you/they were — "I was at home yesterday."। না-বোধক: did not + মূল ক্রিয়া — "I did not go." — went নয়।',
        'Was/were is the past of the be-verb: I/he/she/it was, we/you/they were — "I was at home yesterday." Negative: did not + base verb — "I did not go." — not "went".'),
      freshQ('final-fresh-simple-past-3-5', 'simple-past-3', '“He was at home last night.” — “He”-এর সঙ্গে কী বসে?',
        ['were', 'is', 'was', 'are'], 2,
        'was/were হলো be-verb-এর past: I/he/she/it was, we/you/they were — "I was at home yesterday."। না-বোধক: did not + মূল ক্রিয়া — "I did not go." — went নয়।',
        'Was/were is the past of the be-verb: I/he/she/it was, we/you/they were — "I was at home yesterday." Negative: did not + base verb — "I did not go." — not "went".'),
      freshQ('final-fresh-simple-past-3-6', 'simple-past-3', '“Last week I went to Dhaka. Yesterday I was at home.” — গতকাল কোথায় ছিলাম?',
        ['In Dhaka.', 'At home.', 'At school.', 'Last week.'], 1,
        'was/were হলো be-verb-এর past: I/he/she/it was, we/you/they were — "I was at home yesterday."। না-বোধক: did not + মূল ক্রিয়া — "I did not go." — went নয়।',
        'Was/were is the past of the be-verb: I/he/she/it was, we/you/they were — "I was at home yesterday." Negative: did not + base verb — "I did not go." — not "went".'),
    ],
  ],
  // ——— Unit 8: asking-questions ———
  'asking-questions': [
    [
      freshQ('final-fresh-asking-questions-1-1', 'asking-questions-1', '“What is your favourite food?” — “favourite” মানে কী?',
        ['প্রিয়', 'ছোট', 'বড়', 'নতুন'], 0,
        'Wh-প্রশ্ন দিয়ে তথ্য জানতে চাওয়া হয়: What (কী), Where (কোথায়), When (কখন), Who (কে), Why (কেন), How (কেমন/কীভাবে)।',
        'Wh-questions ask for information: What, Where, When, Who, Why, How.'),
      freshQ('final-fresh-asking-questions-1-2', 'asking-questions-1', '“Where is the school?” — “Where” দিয়ে কী জানতে চাওয়া হয়?',
        ['কোথায়', 'কখন', 'কী', 'কে'], 0,
        'Wh-প্রশ্ন দিয়ে তথ্য জানতে চাওয়া হয়: What (কী), Where (কোথায়), When (কখন), Who (কে), Why (কেন), How (কেমন/কীভাবে)।',
        'Wh-questions ask for information: What, Where, When, Who, Why, How.'),
      freshQ('final-fresh-asking-questions-1-3', 'asking-questions-1', '“তুমি কখন ঘুমাতে যাও?” — ইংরেজি কোনটি?',
        ['Where do you go to bed?', 'What do you go to bed?', 'Who do you go to bed?', 'When do you go to bed?'], 3,
        'Wh-প্রশ্ন দিয়ে তথ্য জানতে চাওয়া হয়: What (কী), Where (কোথায়), When (কখন), Who (কে), Why (কেন), How (কেমন/কীভাবে)।',
        'Wh-questions ask for information: What, Where, When, Who, Why, How.'),
      freshQ('final-fresh-asking-questions-1-4', 'asking-questions-1', '“Who is that man?” — “that man” মানে কী?',
        ['এই লোকটি', 'ওই স্কুলটি', 'ওই লোকটি', 'এই স্কুলটি'], 2,
        'Wh-প্রশ্ন দিয়ে তথ্য জানতে চাওয়া হয়: What (কী), Where (কোথায়), When (কখন), Who (কে), Why (কেন), How (কেমন/কীভাবে)।',
        'Wh-questions ask for information: What, Where, When, Who, Why, How.'),
      freshQ('final-fresh-asking-questions-1-5', 'asking-questions-1', '“What is your name?” — “What” দিয়ে কী জানতে চাওয়া হয়?',
        ['কোথায়', 'কী', 'কখন', 'কে'], 1,
        'Wh-প্রশ্ন দিয়ে তথ্য জানতে চাওয়া হয়: What (কী), Where (কোথায়), When (কখন), Who (কে), Why (কেন), How (কেমন/কীভাবে)।',
        'Wh-questions ask for information: What, Where, When, Who, Why, How.'),
      freshQ('final-fresh-asking-questions-1-6', 'asking-questions-1', '“তুমি কোথায় থাকো?” — ইংরেজি কোনটি?',
        ['When do you live?', 'What do you live?', 'Who do you live?', 'Where do you live?'], 3,
        'Wh-প্রশ্ন দিয়ে তথ্য জানতে চাওয়া হয়: What (কী), Where (কোথায়), When (কখন), Who (কে), Why (কেন), How (কেমন/কীভাবে)।',
        'Wh-questions ask for information: What, Where, When, Who, Why, How.'),
      freshQ('final-fresh-asking-questions-1-7', 'asking-questions-1', '“When do you wake up?” — “wake up” মানে কী?',
        ['ঘুমাতে যাওয়া', 'স্কুলে যাওয়া', 'ঘুম থেকে ওঠা', 'বই পড়া'], 2,
        'Wh-প্রশ্ন দিয়ে তথ্য জানতে চাওয়া হয়: What (কী), Where (কোথায়), When (কখন), Who (কে), Why (কেন), How (কেমন/কীভাবে)।',
        'Wh-questions ask for information: What, Where, When, Who, Why, How.'),
    ],
    [
      freshQ('final-fresh-asking-questions-2-1', 'asking-questions-2', '“Why are you late?” — “Why” মানে কী?',
        ['কেন', 'কীভাবে', 'কোথায়', 'কখন'], 0,
        'Yes/No প্রশ্নের উত্তরে Yes বা No আসে। "Do you like tea?" — "Yes, I do."। Does ব্যবহার হয় he/she/it-এর সঙ্গে, আর মূল ক্রিয়া থাকে মূল রূপে: "Does she like tea?" — likes নয়।',
        'Yes/No questions are answered with Yes or No. "Do you like tea?" — "Yes, I do." "Does" is used with he/she/it, and the main verb stays in its base form: "Does she like tea?" — not "likes".'),
      freshQ('final-fresh-asking-questions-2-2', 'asking-questions-2', '“How are you?” — “How” মানে কী?',
        ['কীভাবে', 'কোথায়', 'কখন', 'কেন'], 0,
        'Yes/No প্রশ্নের উত্তরে Yes বা No আসে। "Do you like tea?" — "Yes, I do."। Does ব্যবহার হয় he/she/it-এর সঙ্গে, আর মূল ক্রিয়া থাকে মূল রূপে: "Does she like tea?" — likes নয়।',
        'Yes/No questions are answered with Yes or No. "Do you like tea?" — "Yes, I do." "Does" is used with he/she/it, and the main verb stays in its base form: "Does she like tea?" — not "likes".'),
      freshQ('final-fresh-asking-questions-2-3', 'asking-questions-2', '“Do you like tea?” — উত্তরে “না” বলতে কী বলি?',
        ['No, I does not.', 'No, I am not.', 'No, I do not.', 'No, I like not.'], 2,
        'Yes/No প্রশ্নের উত্তরে Yes বা No আসে। "Do you like tea?" — "Yes, I do."। Does ব্যবহার হয় he/she/it-এর সঙ্গে, আর মূল ক্রিয়া থাকে মূল রূপে: "Does she like tea?" — likes নয়।',
        'Yes/No questions are answered with Yes or No. "Do you like tea?" — "Yes, I do." "Does" is used with he/she/it, and the main verb stays in its base form: "Does she like tea?" — not "likes".'),
      freshQ('final-fresh-asking-questions-2-4', 'asking-questions-2', '“Does he like football?” — উত্তরে “হ্যাঁ” বলতে কী বলি?',
        ['Yes, he do.', 'Yes, he does.', 'Yes, he is.', 'Yes, he likes.'], 1,
        'Yes/No প্রশ্নের উত্তরে Yes বা No আসে। "Do you like tea?" — "Yes, I do."। Does ব্যবহার হয় he/she/it-এর সঙ্গে, আর মূল ক্রিয়া থাকে মূল রূপে: "Does she like tea?" — likes নয়।',
        'Yes/No questions are answered with Yes or No. "Do you like tea?" — "Yes, I do." "Does" is used with he/she/it, and the main verb stays in its base form: "Does she like tea?" — not "likes".'),
      freshQ('final-fresh-asking-questions-2-5', 'asking-questions-2', '“তুমি কি একজন শিক্ষক?” — ইংরেজি কোনটি?',
        ['Do you a teacher?', 'Is you a teacher?', 'Are you a student?', 'Are you a teacher?'], 3,
        'Yes/No প্রশ্নের উত্তরে Yes বা No আসে। "Do you like tea?" — "Yes, I do."। Does ব্যবহার হয় he/she/it-এর সঙ্গে, আর মূল ক্রিয়া থাকে মূল রূপে: "Does she like tea?" — likes নয়।',
        'Yes/No questions are answered with Yes or No. "Do you like tea?" — "Yes, I do." "Does" is used with he/she/it, and the main verb stays in its base form: "Does she like tea?" — not "likes".'),
      freshQ('final-fresh-asking-questions-2-6', 'asking-questions-2', '“তোমার বয়স কত?” — ইংরেজি কোনটি?',
        ['How are you?', 'What old are you?', 'How old are you?', 'When old are you?'], 2,
        'Yes/No প্রশ্নের উত্তরে Yes বা No আসে। "Do you like tea?" — "Yes, I do."। Does ব্যবহার হয় he/she/it-এর সঙ্গে, আর মূল ক্রিয়া থাকে মূল রূপে: "Does she like tea?" — likes নয়।',
        'Yes/No questions are answered with Yes or No. "Do you like tea?" — "Yes, I do." "Does" is used with he/she/it, and the main verb stays in its base form: "Does she like tea?" — not "likes".'),
      freshQ('final-fresh-asking-questions-2-7', 'asking-questions-2', '“Does she ___ cricket?” — কোন শব্দটি বসবে?',
        ['plays', 'play', 'played', 'playing'], 1,
        'Yes/No প্রশ্নের উত্তরে Yes বা No আসে। "Do you like tea?" — "Yes, I do."। Does ব্যবহার হয় he/she/it-এর সঙ্গে, আর মূল ক্রিয়া থাকে মূল রূপে: "Does she like tea?" — likes নয়।',
        'Yes/No questions are answered with Yes or No. "Do you like tea?" — "Yes, I do." "Does" is used with he/she/it, and the main verb stays in its base form: "Does she like tea?" — not "likes".'),
    ],
    [
      freshQ('final-fresh-asking-questions-3-1', 'asking-questions-3', '“Did you see the film?” — “see” মানে কী?',
        ['খাওয়া', 'কেনা', 'যাওয়া', 'দেখা'], 3,
        'অতীতের প্রশ্নে Did + মূল ক্রিয়া: "Did you go?" — went নয়। "What did you eat?" — ate নয়। সংক্ষিপ্ত উত্তর: "Yes, I did." / "No, I did not."।',
        'Past questions use Did + base verb: "Did you go?" — not "went". "What did you eat?" — not "ate". Short answers: "Yes, I did." / "No, I did not."'),
      freshQ('final-fresh-asking-questions-3-2', 'asking-questions-3', '“What did you buy?” — উত্তরে কী বলি?',
        ['I bought a book.', 'I went a book.', 'I buy a book.', 'I saw a book.'], 0,
        'অতীতের প্রশ্নে Did + মূল ক্রিয়া: "Did you go?" — went নয়। "What did you eat?" — ate নয়। সংক্ষিপ্ত উত্তর: "Yes, I did." / "No, I did not."।',
        'Past questions use Did + base verb: "Did you go?" — not "went". "What did you eat?" — not "ate". Short answers: "Yes, I did." / "No, I did not."'),
      freshQ('final-fresh-asking-questions-3-3', 'asking-questions-3', '“Where did you go yesterday?” — উত্তরে কী বলি?',
        ['I go to Dhaka.', 'I went to Dhaka.', 'I went Dhaka.', 'I go Dhaka.'], 1,
        'অতীতের প্রশ্নে Did + মূল ক্রিয়া: "Did you go?" — went নয়। "What did you eat?" — ate নয়। সংক্ষিপ্ত উত্তর: "Yes, I did." / "No, I did not."।',
        'Past questions use Did + base verb: "Did you go?" — not "went". "What did you eat?" — not "ate". Short answers: "Yes, I did." / "No, I did not."'),
      freshQ('final-fresh-asking-questions-3-4', 'asking-questions-3', '“Did you go to school yesterday?” — উত্তরে “হ্যাঁ” বলতে কী বলি?',
        ['Yes, I do.', 'Yes, I does.', 'Yes, I am.', 'Yes, I did.'], 3,
        'অতীতের প্রশ্নে Did + মূল ক্রিয়া: "Did you go?" — went নয়। "What did you eat?" — ate নয়। সংক্ষিপ্ত উত্তর: "Yes, I did." / "No, I did not."।',
        'Past questions use Did + base verb: "Did you go?" — not "went". "What did you eat?" — not "ate". Short answers: "Yes, I did." / "No, I did not."'),
      freshQ('final-fresh-asking-questions-3-5', 'asking-questions-3', '“What did you eat?” — “eat” মানে কী?',
        ['দেখা', 'কেনা', 'খাওয়া', 'যাওয়া'], 2,
        'অতীতের প্রশ্নে Did + মূল ক্রিয়া: "Did you go?" — went নয়। "What did you eat?" — ate নয়। সংক্ষিপ্ত উত্তর: "Yes, I did." / "No, I did not."।',
        'Past questions use Did + base verb: "Did you go?" — not "went". "What did you eat?" — not "ate". Short answers: "Yes, I did." / "No, I did not."'),
      freshQ('final-fresh-asking-questions-3-6', 'asking-questions-3', '“Did you watch TV last night?” — “last night” মানে কী?',
        ['গতকাল', 'গতরাতে', 'গত সপ্তাহে', 'আজ'], 1,
        'অতীতের প্রশ্নে Did + মূল ক্রিয়া: "Did you go?" — went নয়। "What did you eat?" — ate নয়। সংক্ষিপ্ত উত্তর: "Yes, I did." / "No, I did not."।',
        'Past questions use Did + base verb: "Did you go?" — not "went". "What did you eat?" — not "ate". Short answers: "Yes, I did." / "No, I did not."'),
    ],
  ],
  'shopping-market': [
    [
      freshQ('final-fresh-shopping-market-1-1', 'shopping-market-1', 'একটি বইয়ের দাম জানতে কী বলি?',
        ['How much is this book?', 'How much are these books?', 'What is this book?', 'Where is this book?'], 0,
        'দাম জানতে বলি "How much is this?" — একটি জিনিসের দাম। একাধিক জিনিসের দাম জানতে "How much are these?"। উত্তরে বলি "It is five hundred taka."।',
        'Ask the price with "How much is this?" for one thing and "How much are these?" for more than one. The answer gives the price in taka: "It is five hundred taka."'),
      freshQ('final-fresh-shopping-market-1-2', 'shopping-market-1', '“How much are these?” — কখন বলি?',
        ['একটি জিনিসের দাম জানতে', 'একাধিক জিনিসের দাম জানতে', 'দাম বেশি বলতে', 'ছাড় চাইতে'], 1,
        'দাম জানতে বলি "How much is this?" — একটি জিনিসের দাম। একাধিক জিনিসের দাম জানতে "How much are these?"। উত্তরে বলি "It is five hundred taka."।',
        'Ask the price with "How much is this?" for one thing and "How much are these?" for more than one. The answer gives the price in taka: "It is five hundred taka."'),
      freshQ('final-fresh-shopping-market-1-3', 'shopping-market-1', '— How much is this book? — ___',
        ['It is two hundred books.', 'It is two hundred shirts.', 'It is two hundred taka.', 'It is two hundred kilos.'], 2,
        'দাম জানতে বলি "How much is this?" — একটি জিনিসের দাম। একাধিক জিনিসের দাম জানতে "How much are these?"। উত্তরে বলি "It is five hundred taka."।',
        'Ask the price with "How much is this?" for one thing and "How much are these?" for more than one. The answer gives the price in taka: "It is five hundred taka."'),
      freshQ('final-fresh-shopping-market-1-4', 'shopping-market-1', '“I am looking for a book.” — কী চাইছি?',
        ['একটি বই বেচছি', 'একটি বই পড়ছি', 'একটি বই লিখছি', 'একটি বই খুঁজছি'], 3,
        'দাম জানতে বলি "How much is this?" — একটি জিনিসের দাম। একাধিক জিনিসের দাম জানতে "How much are these?"। উত্তরে বলি "It is five hundred taka."।',
        'Ask the price with "How much is this?" for one thing and "How much are these?" for more than one. The answer gives the price in taka: "It is five hundred taka."'),
      freshQ('final-fresh-shopping-market-1-5', 'shopping-market-1', 'দোকানে ঢুকে প্রথমে কী বলা যায়?',
        ['I want to sell a shirt.', 'I want to buy a shirt.', 'Good night.', 'See you tomorrow.'], 1,
        'দাম জানতে বলি "How much is this?" — একটি জিনিসের দাম। একাধিক জিনিসের দাম জানতে "How much are these?"। উত্তরে বলি "It is five hundred taka."।',
        'Ask the price with "How much is this?" for one thing and "How much are these?" for more than one. The answer gives the price in taka: "It is five hundred taka."'),
      freshQ('final-fresh-shopping-market-1-6', 'shopping-market-1', '___ much is this?',
        ['What', 'Where', 'How', 'When'], 2,
        'দাম জানতে বলি "How much is this?" — একটি জিনিসের দাম। একাধিক জিনিসের দাম জানতে "How much are these?"। উত্তরে বলি "It is five hundred taka."।',
        'Ask the price with "How much is this?" for one thing and "How much are these?" for more than one. The answer gives the price in taka: "It is five hundred taka."'),
      freshQ('final-fresh-shopping-market-1-7', 'shopping-market-1', '“It is one thousand taka.” — কত টাকা?',
        ['১০০ টাকা', '৫০০ টাকা', '৪০০ টাকা', '১০০০ টাকা'], 3,
        'দাম জানতে বলি "How much is this?" — একটি জিনিসের দাম। একাধিক জিনিসের দাম জানতে "How much are these?"। উত্তরে বলি "It is five hundred taka."।',
        'Ask the price with "How much is this?" for one thing and "How much are these?" for more than one. The answer gives the price in taka: "It is five hundred taka."'),
    ],
    [
      freshQ('final-fresh-shopping-market-2-1', 'shopping-market-2', '“Please give me a good price.” — কখন বলি?',
        ['দরদাম করতে', 'দাম জানতে', 'টাকা দিতে', 'বিদায় জানাতে'], 0,
        'দরদাম করতে বলি "It is too expensive."। ছাড় চাইতে বলি "Can you give a discount?"। কিনতে রাজি হলে বলি "Okay, I will take it."।',
        'To bargain, say "It is too expensive." Ask for a lower price with "Can you give a discount?" If you agree to buy, say "Okay, I will take it."'),
      freshQ('final-fresh-shopping-market-2-2', 'shopping-market-2', '“It is too cheap.” — কী বোঝায়?',
        ['দাম খুব বেশি।', 'দাম খুব কম।', 'দাম ঠিক আছে।', 'দাম জানি না।'], 1,
        'দরদাম করতে বলি "It is too expensive."। ছাড় চাইতে বলি "Can you give a discount?"। কিনতে রাজি হলে বলি "Okay, I will take it."।',
        'To bargain, say "It is too expensive." Ask for a lower price with "Can you give a discount?" If you agree to buy, say "Okay, I will take it."'),
      freshQ('final-fresh-shopping-market-2-3', 'shopping-market-2', 'দোকানদার “four hundred taka” বলল। তুমি কী বলবে?',
        ['Thank you, I will come again.', 'Good night.', 'Okay, I will take it.', 'See you tomorrow.'], 2,
        'দরদাম করতে বলি "It is too expensive."। ছাড় চাইতে বলি "Can you give a discount?"। কিনতে রাজি হলে বলি "Okay, I will take it."।',
        'To bargain, say "It is too expensive." Ask for a lower price with "Can you give a discount?" If you agree to buy, say "Okay, I will take it."'),
      freshQ('final-fresh-shopping-market-2-4', 'shopping-market-2', '“Can you give a discount?” — “discount” মানে কী?',
        ['দাম', 'টাকা', 'খুচরা', 'ছাড়'], 3,
        'দরদাম করতে বলি "It is too expensive."। ছাড় চাইতে বলি "Can you give a discount?"। কিনতে রাজি হলে বলি "Okay, I will take it."।',
        'To bargain, say "It is too expensive." Ask for a lower price with "Can you give a discount?" If you agree to buy, say "Okay, I will take it."'),
      freshQ('final-fresh-shopping-market-2-5', 'shopping-market-2', 'শার্টের দাম ৫০০ টাকা। তুমি ৪০০ টাকায় কিনতে চাও। কী বলবে?',
        ['It is too expensive. Can you give a discount?', 'It is too cheap.', 'Here is the money.', 'Good morning.'], 0,
        'দরদাম করতে বলি "It is too expensive."। ছাড় চাইতে বলি "Can you give a discount?"। কিনতে রাজি হলে বলি "Okay, I will take it."।',
        'To bargain, say "It is too expensive." Ask for a lower price with "Can you give a discount?" If you agree to buy, say "Okay, I will take it."'),
      freshQ('final-fresh-shopping-market-2-6', 'shopping-market-2', '“Thank you, I will come again.” — কখন বলি?',
        ['কিনে টাকা দেওয়ার সময়', 'না কিনে চলে যাওয়ার সময়', 'দাম জানার সময়', 'ছাড় চাওয়ার সময়'], 1,
        'দরদাম করতে বলি "It is too expensive."। ছাড় চাইতে বলি "Can you give a discount?"। কিনতে রাজি হলে বলি "Okay, I will take it."।',
        'To bargain, say "It is too expensive." Ask for a lower price with "Can you give a discount?" If you agree to buy, say "Okay, I will take it."'),
      freshQ('final-fresh-shopping-market-2-7', 'shopping-market-2', '“I will take it.” — কী বোঝায়?',
        ['নেব না।', 'দেখব।', 'নেব।', 'ভাবব।'], 2,
        'দরদাম করতে বলি "It is too expensive."। ছাড় চাইতে বলি "Can you give a discount?"। কিনতে রাজি হলে বলি "Okay, I will take it."।',
        'To bargain, say "It is too expensive." Ask for a lower price with "Can you give a discount?" If you agree to buy, say "Okay, I will take it."'),
    ],
    [
      freshQ('final-fresh-shopping-market-3-1', 'shopping-market-3', '“Here is the money.” — কী করছি?',
        ['টাকা চাইছি।', 'টাকা গুনছি।', 'টাকা রাখছি।', 'টাকা দিচ্ছি।'], 3,
        'টাকা দেওয়ার সময় বলি "Here is the money."। খুচরা চাইতে বলি "Do you have change?"। ওজনে কিনতে বলি "I will take two kilos of rice."।',
        'When you pay, say "Here is the money." Ask for change with "Do you have change?" To buy by weight, say "I will take two kilos of rice."'),
      freshQ('final-fresh-shopping-market-3-2', 'shopping-market-3', '“Do you have change?” মানে কী?',
        ['খুচরা আছে?', 'ছাড় আছে?', 'দাম কত?', 'বই আছে?'], 0,
        'টাকা দেওয়ার সময় বলি "Here is the money."। খুচরা চাইতে বলি "Do you have change?"। ওজনে কিনতে বলি "I will take two kilos of rice."।',
        'When you pay, say "Here is the money." Ask for change with "Do you have change?" To buy by weight, say "I will take two kilos of rice."'),
      freshQ('final-fresh-shopping-market-3-3', 'shopping-market-3', '“I will take one kilo of potatoes.” মানে কী?',
        ['আমি দুই কেজি আলু নেব।', 'আমি এক কেজি আলু নেব।', 'আমি এক কেজি চাল নেব।', 'আমি এক কেজি আলু বেচব।'], 1,
        'টাকা দেওয়ার সময় বলি "Here is the money."। খুচরা চাইতে বলি "Do you have change?"। ওজনে কিনতে বলি "I will take two kilos of rice."।',
        'When you pay, say "Here is the money." Ask for change with "Do you have change?" To buy by weight, say "I will take two kilos of rice."'),
      freshQ('final-fresh-shopping-market-3-4', 'shopping-market-3', 'দুই কেজি চালের দাম ১০০ টাকা। ইংরেজিতে কী বলি?',
        ['Two kilos of rice is two hundred taka.', 'One kilo of rice is one hundred taka.', 'Two kilos of rice is one hundred taka.', 'Two kilos of rice is five hundred taka.'], 2,
        'টাকা দেওয়ার সময় বলি "Here is the money."। খুচরা চাইতে বলি "Do you have change?"। ওজনে কিনতে বলি "I will take two kilos of rice."।',
        'When you pay, say "Here is the money." Ask for change with "Do you have change?" To buy by weight, say "I will take two kilos of rice."'),
      freshQ('final-fresh-shopping-market-3-5', 'shopping-market-3', '“Do you have change for five hundred taka?” — কী চাইছি?',
        ['৫০০ টাকার ছাড়', '৫০০ টাকার শার্ট', '৫০০ টাকার চাল', '৫০০ টাকার খুচরা'], 3,
        'টাকা দেওয়ার সময় বলি "Here is the money."। খুচরা চাইতে বলি "Do you have change?"। ওজনে কিনতে বলি "I will take two kilos of rice."।',
        'When you pay, say "Here is the money." Ask for change with "Do you have change?" To buy by weight, say "I will take two kilos of rice."'),
      freshQ('final-fresh-shopping-market-3-6', 'shopping-market-3', '“kilo” মানে কী?',
        ['কেজি', 'লিটার', 'মিটার', 'ডজন'], 0,
        'টাকা দেওয়ার সময় বলি "Here is the money."। খুচরা চাইতে বলি "Do you have change?"। ওজনে কিনতে বলি "I will take two kilos of rice."।',
        'When you pay, say "Here is the money." Ask for change with "Do you have change?" To buy by weight, say "I will take two kilos of rice."'),
    ],
  ],
  'directions-places': [
    [
      freshQ('final-fresh-directions-places-1-1', 'directions-places-1', '“Excuse me, where is the market?” — কী জানতে চাইছি?',
        ['বাজারের পথ', 'বাজারের দাম', 'বাজারের সময়', 'বাজারের নাম'], 0,
        'পথ জিজ্ঞাসা করতে প্রথমে বলি "Excuse me" — তারপর "Where is the hospital?"। উত্তর আসে "Go straight.", "Turn left." বা "Turn right."।',
        'To ask the way, first say "Excuse me" — then "Where is the hospital?" The answer is "Go straight.", "Turn left." or "Turn right."'),
      freshQ('final-fresh-directions-places-1-2', 'directions-places-1', '“Turn left.” — কোন দিকে যেতে বলা হয়েছে?',
        ['ডানে', 'বামে', 'সোজা', 'পেছনে'], 1,
        'পথ জিজ্ঞাসা করতে প্রথমে বলি "Excuse me" — তারপর "Where is the hospital?"। উত্তর আসে "Go straight.", "Turn left." বা "Turn right."।',
        'To ask the way, first say "Excuse me" — then "Where is the hospital?" The answer is "Go straight.", "Turn left." or "Turn right."'),
      freshQ('final-fresh-directions-places-1-3', 'directions-places-1', '— Where is the school? — ___',
        ['Good night.', 'I like rice.', 'Go straight.', 'Thank you.'], 2,
        'পথ জিজ্ঞাসা করতে প্রথমে বলি "Excuse me" — তারপর "Where is the hospital?"। উত্তর আসে "Go straight.", "Turn left." বা "Turn right."।',
        'To ask the way, first say "Excuse me" — then "Where is the hospital?" The answer is "Go straight.", "Turn left." or "Turn right."'),
      freshQ('final-fresh-directions-places-1-4', 'directions-places-1', '“Go straight, then turn right.” মানে কী?',
        ['সোজা যান, তারপর বামে যান।', 'বামে যান, তারপর সোজা যান।', 'ডানে যান, তারপর সোজা যান।', 'সোজা যান, তারপর ডানে যান।'], 3,
        'পথ জিজ্ঞাসা করতে প্রথমে বলি "Excuse me" — তারপর "Where is the hospital?"। উত্তর আসে "Go straight.", "Turn left." বা "Turn right."।',
        'To ask the way, first say "Excuse me" — then "Where is the hospital?" The answer is "Go straight.", "Turn left." or "Turn right."'),
      freshQ('final-fresh-directions-places-1-5', 'directions-places-1', 'পথ জিজ্ঞাসার আগে প্রথমে কী বলি?',
        ['Goodbye', 'Excuse me', 'Thank you', 'Good night'], 1,
        'পথ জিজ্ঞাসা করতে প্রথমে বলি "Excuse me" — তারপর "Where is the hospital?"। উত্তর আসে "Go straight.", "Turn left." বা "Turn right."।',
        'To ask the way, first say "Excuse me" — then "Where is the hospital?" The answer is "Go straight.", "Turn left." or "Turn right."'),
      freshQ('final-fresh-directions-places-1-6', 'directions-places-1', '“Where is the bank?” — “bank” মানে কী?',
        ['বাজার', 'ডাকঘর', 'ব্যাংক', 'স্টেশন'], 2,
        'পথ জিজ্ঞাসা করতে প্রথমে বলি "Excuse me" — তারপর "Where is the hospital?"। উত্তর আসে "Go straight.", "Turn left." বা "Turn right."।',
        'To ask the way, first say "Excuse me" — then "Where is the hospital?" The answer is "Go straight.", "Turn left." or "Turn right."'),
      freshQ('final-fresh-directions-places-1-7', 'directions-places-1', '___ straight, then turn left.',
        ['Turn', 'Come', 'Look', 'Go'], 3,
        'পথ জিজ্ঞাসা করতে প্রথমে বলি "Excuse me" — তারপর "Where is the hospital?"। উত্তর আসে "Go straight.", "Turn left." বা "Turn right."।',
        'To ask the way, first say "Excuse me" — then "Where is the hospital?" The answer is "Go straight.", "Turn left." or "Turn right."'),
    ],
    [
      freshQ('final-fresh-directions-places-2-1', 'directions-places-2', '“It is far.” মানে কী?',
        ['এটি দূরে।', 'এটি কাছে।', 'এটি বড়।', 'এটি ছোট।'], 0,
        'দূরত্ব বোঝাতে বলি "It is near." (কাছে) বা "It is far." (দূরে)। পাশে বোঝাতে "next to", সামনে বোঝাতে "in front of", পেছনে বোঝাতে "behind"।',
        'For distance, say "It is near." or "It is far." To say beside, use "next to"; in front, "in front of"; behind, "behind".'),
      freshQ('final-fresh-directions-places-2-2', 'directions-places-2', '“The school is behind the market.” মানে কী?',
        ['স্কুলটি বাজারের সামনে।', 'স্কুলটি বাজারের পেছনে।', 'স্কুলটি বাজারের পাশে।', 'স্কুলটি বাজারের ভেতরে।'], 1,
        'দূরত্ব বোঝাতে বলি "It is near." (কাছে) বা "It is far." (দূরে)। পাশে বোঝাতে "next to", সামনে বোঝাতে "in front of", পেছনে বোঝাতে "behind"।',
        'For distance, say "It is near." or "It is far." To say beside, use "next to"; in front, "in front of"; behind, "behind".'),
      freshQ('final-fresh-directions-places-2-3', 'directions-places-2', '“next to” মানে কী?',
        ['সামনে', 'পেছনে', 'পাশে', 'ভেতরে'], 2,
        'দূরত্ব বোঝাতে বলি "It is near." (কাছে) বা "It is far." (দূরে)। পাশে বোঝাতে "next to", সামনে বোঝাতে "in front of", পেছনে বোঝাতে "behind"।',
        'For distance, say "It is near." or "It is far." To say beside, use "next to"; in front, "in front of"; behind, "behind".'),
      freshQ('final-fresh-directions-places-2-4', 'directions-places-2', '“How far is it?” — কী জানতে চাইছি?',
        ['কত দাম', 'কত সময়', 'কতজন', 'কত দূর'], 3,
        'দূরত্ব বোঝাতে বলি "It is near." (কাছে) বা "It is far." (দূরে)। পাশে বোঝাতে "next to", সামনে বোঝাতে "in front of", পেছনে বোঝাতে "behind"।',
        'For distance, say "It is near." or "It is far." To say beside, use "next to"; in front, "in front of"; behind, "behind".'),
      freshQ('final-fresh-directions-places-2-5', 'directions-places-2', '“It is five minutes on foot.” মানে কী?',
        ['হেঁটে পাঁচ মিনিট।', 'গাড়িতে পাঁচ মিনিট।', 'পাঁচ মিনিট দূরে।', 'পাঁচ মিনিট আগে।'], 0,
        'দূরত্ব বোঝাতে বলি "It is near." (কাছে) বা "It is far." (দূরে)। পাশে বোঝাতে "next to", সামনে বোঝাতে "in front of", পেছনে বোঝাতে "behind"।',
        'For distance, say "It is near." or "It is far." To say beside, use "next to"; in front, "in front of"; behind, "behind".'),
      freshQ('final-fresh-directions-places-2-6', 'directions-places-2', 'হাসপাতালটি স্কুলের সামনে। ইংরেজিতে কী বলি?',
        ['The hospital is behind the school.', 'The hospital is in front of the school.', 'The hospital is next to the school.', 'The hospital is far from the school.'], 1,
        'দূরত্ব বোঝাতে বলি "It is near." (কাছে) বা "It is far." (দূরে)। পাশে বোঝাতে "next to", সামনে বোঝাতে "in front of", পেছনে বোঝাতে "behind"।',
        'For distance, say "It is near." or "It is far." To say beside, use "next to"; in front, "in front of"; behind, "behind".'),
      freshQ('final-fresh-directions-places-2-7', 'directions-places-2', '“in front of” — উল্টোটি কী?',
        ['next to', 'near', 'behind', 'far'], 2,
        'দূরত্ব বোঝাতে বলি "It is near." (কাছে) বা "It is far." (দূরে)। পাশে বোঝাতে "next to", সামনে বোঝাতে "in front of", পেছনে বোঝাতে "behind"।',
        'For distance, say "It is near." or "It is far." To say beside, use "next to"; in front, "in front of"; behind, "behind".'),
    ],
    [
      freshQ('final-fresh-directions-places-3-1', 'directions-places-3', '“station” মানে কী?',
        ['বাজার', 'ডাকঘর', 'সেতু', 'স্টেশন'], 3,
        'জায়গার নাম শিখে পথ জিজ্ঞাসা করি — "Where is the hospital?"। এই ইউনিটে শেখা জায়গা: hospital, school, market, bank, mosque, station, post office, road, bridge।',
        'The place names in this lesson are hospital, school, market, bank, mosque, station, post office, road and bridge. Ask for any of them with "Where is the ...?"'),
      freshQ('final-fresh-directions-places-3-2', 'directions-places-3', '“Excuse me, where is the mosque?” — কী জানতে চাইছি?',
        ['মসজিদের পথ', 'মসজিদের দাম', 'মসজিদের সময়', 'মসজিদের নাম'], 0,
        'জায়গার নাম শিখে পথ জিজ্ঞাসা করি — "Where is the hospital?"। এই ইউনিটে শেখা জায়গা: hospital, school, market, bank, mosque, station, post office, road, bridge।',
        'The place names in this lesson are hospital, school, market, bank, mosque, station, post office, road and bridge. Ask for any of them with "Where is the ...?"'),
      freshQ('final-fresh-directions-places-3-3', 'directions-places-3', '“bridge” মানে কী?',
        ['রাস্তা', 'সেতু', 'বাজার', 'ডাকঘর'], 1,
        'জায়গার নাম শিখে পথ জিজ্ঞাসা করি — "Where is the hospital?"। এই ইউনিটে শেখা জায়গা: hospital, school, market, bank, mosque, station, post office, road, bridge।',
        'The place names in this lesson are hospital, school, market, bank, mosque, station, post office, road and bridge. Ask for any of them with "Where is the ...?"'),
      freshQ('final-fresh-directions-places-3-4', 'directions-places-3', 'কোনটি জায়গার নাম?',
        ['left', 'right', 'hospital', 'straight'], 2,
        'জায়গার নাম শিখে পথ জিজ্ঞাসা করি — "Where is the hospital?"। এই ইউনিটে শেখা জায়গা: hospital, school, market, bank, mosque, station, post office, road, bridge।',
        'The place names in this lesson are hospital, school, market, bank, mosque, station, post office, road and bridge. Ask for any of them with "Where is the ...?"'),
      freshQ('final-fresh-directions-places-3-5', 'directions-places-3', '“post office” মানে কী?',
        ['বাজার', 'ব্যাংক', 'স্টেশন', 'ডাকঘর'], 3,
        'জায়গার নাম শিখে পথ জিজ্ঞাসা করি — "Where is the hospital?"। এই ইউনিটে শেখা জায়গা: hospital, school, market, bank, mosque, station, post office, road, bridge।',
        'The place names in this lesson are hospital, school, market, bank, mosque, station, post office, road and bridge. Ask for any of them with "Where is the ...?"'),
      freshQ('final-fresh-directions-places-3-6', 'directions-places-3', '“Where is the road?” — “road” মানে কী?',
        ['রাস্তা', 'সেতু', 'বাজার', 'মসজিদ'], 0,
        'জায়গার নাম শিখে পথ জিজ্ঞাসা করি — "Where is the hospital?"। এই ইউনিটে শেখা জায়গা: hospital, school, market, bank, mosque, station, post office, road, bridge।',
        'The place names in this lesson are hospital, school, market, bank, mosque, station, post office, road and bridge. Ask for any of them with "Where is the ...?"'),
    ],
  ],
  'picture-description-basics': [
    [
      freshQ('final-fresh-picture-description-basics-1-1', 'picture-description-basics-1', '“There is a bird on the tree.” — কয়টি পাখি?',
        ['একটি', 'দুটি', 'তিনটি', 'অনেকগুলো'], 0,
        'একটি জিনিস থাকলে "There is", একাধিক থাকলে "There are" — "There is a big tree." / "There are three children."। ছবি বর্ণনা শুরু করি "This is a picture of a park." দিয়ে।',
        'Use "There is" for one thing and "There are" for more than one — "There is a big tree." / "There are three children." Start a description with "This is a picture of a park."'),
      freshQ('final-fresh-picture-description-basics-1-2', 'picture-description-basics-1', '“There are two birds on the tree.” মানে কী?',
        ['গাছে একটি পাখি আছে।', 'গাছে দুটি পাখি আছে।', 'গাছে তিনটি পাখি আছে।', 'গাছে কোনো পাখি নেই।'], 1,
        'একটি জিনিস থাকলে "There is", একাধিক থাকলে "There are" — "There is a big tree." / "There are three children."। ছবি বর্ণনা শুরু করি "This is a picture of a park." দিয়ে।',
        'Use "There is" for one thing and "There are" for more than one — "There is a big tree." / "There are three children." Start a description with "This is a picture of a park."'),
      freshQ('final-fresh-picture-description-basics-1-3', 'picture-description-basics-1', '“This is a picture of a village.” — ছবিটি কীসের?',
        ['পার্কের', 'বাজারের', 'গ্রামের', 'স্কুলের'], 2,
        'একটি জিনিস থাকলে "There is", একাধিক থাকলে "There are" — "There is a big tree." / "There are three children."। ছবি বর্ণনা শুরু করি "This is a picture of a park." দিয়ে।',
        'Use "There is" for one thing and "There are" for more than one — "There is a big tree." / "There are three children." Start a description with "This is a picture of a park."'),
      freshQ('final-fresh-picture-description-basics-1-4', 'picture-description-basics-1', 'একাধিক জিনিস থাকলে কী বলি?',
        ['There is', 'This is', 'That is', 'There are'], 3,
        'একটি জিনিস থাকলে "There is", একাধিক থাকলে "There are" — "There is a big tree." / "There are three children."। ছবি বর্ণনা শুরু করি "This is a picture of a park." দিয়ে।',
        'Use "There is" for one thing and "There are" for more than one — "There is a big tree." / "There are three children." Start a description with "This is a picture of a park."'),
      freshQ('final-fresh-picture-description-basics-1-5', 'picture-description-basics-1', '___ is a big tree in the park.',
        ['This', 'There', 'That', 'It'], 1,
        'একটি জিনিস থাকলে "There is", একাধিক থাকলে "There are" — "There is a big tree." / "There are three children."। ছবি বর্ণনা শুরু করি "This is a picture of a park." দিয়ে।',
        'Use "There is" for one thing and "There are" for more than one — "There is a big tree." / "There are three children." Start a description with "This is a picture of a park."'),
      freshQ('final-fresh-picture-description-basics-1-6', 'picture-description-basics-1', '“There are two children.” — “two” মানে কত?',
        ['এক', 'তিন', 'দুই', 'চার'], 2,
        'একটি জিনিস থাকলে "There is", একাধিক থাকলে "There are" — "There is a big tree." / "There are three children."। ছবি বর্ণনা শুরু করি "This is a picture of a park." দিয়ে।',
        'Use "There is" for one thing and "There are" for more than one — "There is a big tree." / "There are three children." Start a description with "This is a picture of a park."'),
      freshQ('final-fresh-picture-description-basics-1-7', 'picture-description-basics-1', '“There is a big tree.” — “big” মানে কী?',
        ['ছোট', 'সুন্দর', 'লাল', 'বড়'], 3,
        'একটি জিনিস থাকলে "There is", একাধিক থাকলে "There are" — "There is a big tree." / "There are three children."। ছবি বর্ণনা শুরু করি "This is a picture of a park." দিয়ে।',
        'Use "There is" for one thing and "There are" for more than one — "There is a big tree." / "There are three children." Start a description with "This is a picture of a park."'),
    ],
    [
      freshQ('final-fresh-picture-description-basics-2-1', 'picture-description-basics-2', '“A girl is reading a book.” — মেয়েটি কী করছে?',
        ['বই পড়ছে।', 'বল দিয়ে খেলছে।', 'ঘুমাচ্ছে।', 'গান গাইছে।'], 0,
        'মানুষ কী করছে বলতে am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book."। পোশাকের কথা: "The boy is wearing a red shirt."।',
        'To say what people are doing, use am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book." For clothes: "The boy is wearing a red shirt."'),
      freshQ('final-fresh-picture-description-basics-2-2', 'picture-description-basics-2', '“He is playing football.” — “playing” কোন রূপ?',
        ['verb + s', 'verb + ing', 'verb + ed', 'verb + er'], 1,
        'মানুষ কী করছে বলতে am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book."। পোশাকের কথা: "The boy is wearing a red shirt."।',
        'To say what people are doing, use am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book." For clothes: "The boy is wearing a red shirt."'),
      freshQ('final-fresh-picture-description-basics-2-3', 'picture-description-basics-2', '“The boy is wearing a green shirt.” — ছেলেটি কী পরেছে?',
        ['লাল শার্ট', 'নীল শার্ট', 'সবুজ শার্ট', 'সাদা শার্ট'], 2,
        'মানুষ কী করছে বলতে am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book."। পোশাকের কথা: "The boy is wearing a red shirt."।',
        'To say what people are doing, use am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book." For clothes: "The boy is wearing a red shirt."'),
      freshQ('final-fresh-picture-description-basics-2-4', 'picture-description-basics-2', '“What is the boy doing?” — কী জানতে চাওয়া হয়েছে?',
        ['ছেলেটি কে?', 'ছেলেটি কোথায়?', 'ছেলেটি কখন আসবে?', 'ছেলেটি কী করছে?'], 3,
        'মানুষ কী করছে বলতে am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book."। পোশাকের কথা: "The boy is wearing a red shirt."।',
        'To say what people are doing, use am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book." For clothes: "The boy is wearing a red shirt."'),
      freshQ('final-fresh-picture-description-basics-2-5', 'picture-description-basics-2', '“She is reading.” — “She” কে?',
        ['মেয়েটি', 'ছেলেটি', 'শিশুটি', 'শিক্ষকটি'], 0,
        'মানুষ কী করছে বলতে am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book."। পোশাকের কথা: "The boy is wearing a red shirt."।',
        'To say what people are doing, use am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book." For clothes: "The boy is wearing a red shirt."'),
      freshQ('final-fresh-picture-description-basics-2-6', 'picture-description-basics-2', '“They are playing.” — কারা খেলছে?',
        ['সে খেলছে।', 'তারা খেলছে।', 'আমি খেলছি।', 'তুমি খেলছ।'], 1,
        'মানুষ কী করছে বলতে am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book."। পোশাকের কথা: "The boy is wearing a red shirt."।',
        'To say what people are doing, use am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book." For clothes: "The boy is wearing a red shirt."'),
      freshQ('final-fresh-picture-description-basics-2-7', 'picture-description-basics-2', '“A boy is playing.” — “is playing” কী বোঝায়?',
        ['খেলেছিল', 'খেলবে', 'খেলছে', 'খেলতে চায়'], 2,
        'মানুষ কী করছে বলতে am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book."। পোশাকের কথা: "The boy is wearing a red shirt."।',
        'To say what people are doing, use am/is/are + verb-ing: "A boy is playing." / "A girl is reading a book." For clothes: "The boy is wearing a red shirt."'),
    ],
    [
      freshQ('final-fresh-picture-description-basics-3-1', 'picture-description-basics-3', '“The sky is green.” — ঠিক না ভুল?',
        ['ঠিক', 'জানি না', 'হয়তো', 'ভুল'], 3,
        'রং যোগ করি বর্ণনায়: "The sky is blue." / "The trees are green."। শেষে নিজের অনুভূতি: "I like this picture very much."।',
        'Add colours to the description: "The sky is blue." / "The trees are green." Finish with your feeling: "I like this picture very much."'),
      freshQ('final-fresh-picture-description-basics-3-2', 'picture-description-basics-3', '“The boy is wearing a blue shirt.” — “blue” মানে কী?',
        ['নীল', 'লাল', 'সবুজ', 'সাদা'], 0,
        'রং যোগ করি বর্ণনায়: "The sky is blue." / "The trees are green."। শেষে নিজের অনুভূতি: "I like this picture very much."।',
        'Add colours to the description: "The sky is blue." / "The trees are green." Finish with your feeling: "I like this picture very much."'),
      freshQ('final-fresh-picture-description-basics-3-3', 'picture-description-basics-3', '“It is a beautiful village.” — “beautiful” মানে কী?',
        ['বড়', 'সুন্দর', 'ছোট', 'পুরনো'], 1,
        'রং যোগ করি বর্ণনায়: "The sky is blue." / "The trees are green."। শেষে নিজের অনুভূতি: "I like this picture very much."।',
        'Add colours to the description: "The sky is blue." / "The trees are green." Finish with your feeling: "I like this picture very much."'),
      freshQ('final-fresh-picture-description-basics-3-4', 'picture-description-basics-3', '“I like this picture.” — কী বোঝায়?',
        ['ছবিটি পছন্দ নয়।', 'ছবিটি দেখিনি।', 'ছবিটি পছন্দ।', 'ছবিটি বুঝিনি।'], 2,
        'রং যোগ করি বর্ণনায়: "The sky is blue." / "The trees are green."। শেষে নিজের অনুভূতি: "I like this picture very much."।',
        'Add colours to the description: "The sky is blue." / "The trees are green." Finish with your feeling: "I like this picture very much."'),
      freshQ('final-fresh-picture-description-basics-3-5', 'picture-description-basics-3', '“The trees are green.” — “trees” কী?',
        ['আকাশ', 'শিশুরা', 'পাখিরা', 'গাছগুলো'], 3,
        'রং যোগ করি বর্ণনায়: "The sky is blue." / "The trees are green."। শেষে নিজের অনুভূতি: "I like this picture very much."।',
        'Add colours to the description: "The sky is blue." / "The trees are green." Finish with your feeling: "I like this picture very much."'),
      freshQ('final-fresh-picture-description-basics-3-6', 'picture-description-basics-3', 'ছবি বর্ণনার শেষে কী বলা যায়?',
        ['I like this picture.', 'Good night.', 'How much is this?', 'Where is the hospital?'], 0,
        'রং যোগ করি বর্ণনায়: "The sky is blue." / "The trees are green."। শেষে নিজের অনুভূতি: "I like this picture very much."।',
        'Add colours to the description: "The sky is blue." / "The trees are green." Finish with your feeling: "I like this picture very much."'),
    ],
  ],
};

/**
 * The 20 final-test questions for a unit, round-robin across its
 * lessons (lesson order, then fresh-question order within the
 * lesson). Returns [] for an unknown unit. Deterministic — the same
 * unit always yields the same 20 questions in the same order.
 */
export function buildSpeakFinalQuestions(
  unitId: string,
): SpeakFinalQuestion[] {
  const perLesson = (
    SPEAK_FRESH_FINALS as Record<string, SpeakFinalQuestion[][]>
  )[unitId];
  if (!perLesson) return [];
  const out: SpeakFinalQuestion[] = [];
  let round = 0;
  while (out.length < SPEAK_FINAL_TOTAL) {
    let added = false;
    for (const list of perLesson) {
      if (out.length >= SPEAK_FINAL_TOTAL) break;
      if (round < list.length) {
        out.push(list[round]);
        added = true;
      }
    }
    if (!added) break;
    round += 1;
  }
  return out;
}

export interface SpeakExamAttempt {
  id: string;
  userId: string;
  courseId: 'speak';
  levelId: SpeakUnitId;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  certificateEligible: boolean;
  /** Firestore server timestamp (may be null until the write lands). */
  attemptedAt: { seconds: number; nanoseconds: number } | null;
  attemptNumber: number;
}

/** Pass mark is 60% (12/20); certificate needs 70% (14/20). */
export function speakExamDerived(
  score: number,
  totalQuestions: number,
): { percentage: number; passed: boolean; certificateEligible: boolean } {
  const percentage =
    totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  return {
    percentage,
    passed: percentage >= 60,
    certificateEligible: percentage >= 70,
  };
}

/** Save one attempt. Returns the new doc id. Never called for guests. */
export async function submitSpeakExamAttempt(args: {
  uid: string;
  unitId: SpeakUnitId;
  score: number;
  totalQuestions: number;
}): Promise<string> {
  const { uid, unitId, score, totalQuestions } = args;
  const derived = speakExamDerived(score, totalQuestions);
  if (!db) throw new Error('not-configured');
  const firestore = db;
  const attemptsRef = collection(firestore, 'users', uid, 'examAttempts');
  const existing = await getDocs(
    query(
      attemptsRef,
      where('courseId', '==', 'speak'),
      where('levelId', '==', unitId),
      orderBy('attemptedAt', 'desc'),
      limit(1),
    ),
  );
  const prevNumber = existing.docs[0]?.data()?.attemptNumber;
  const attemptNumber =
    typeof prevNumber === 'number' && prevNumber >= 1 ? prevNumber + 1 : 1;
  const ref = await addDoc(attemptsRef, {
    userId: uid,
    courseId: 'speak',
    levelId: unitId,
    score,
    totalQuestions,
    percentage: derived.percentage,
    passed: derived.passed,
    certificateEligible: derived.certificateEligible,
    attemptedAt: serverTimestamp(),
    attemptNumber,
  });
  return ref.id;
}

/** All attempts for one unit, newest first. */
export async function listSpeakExamAttempts(
  uid: string,
  unitId: SpeakUnitId,
): Promise<SpeakExamAttempt[]> {
  if (!db) return [];
  const attemptsRef = collection(db, 'users', uid, 'examAttempts');
  const snap = await getDocs(
    query(
      attemptsRef,
      where('courseId', '==', 'speak'),
      where('levelId', '==', unitId),
      orderBy('attemptedAt', 'desc'),
    ),
  );
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      userId: data.userId,
      courseId: data.courseId,
      levelId: data.levelId,
      score: data.score,
      totalQuestions: data.totalQuestions,
      percentage: data.percentage,
      passed: data.passed,
      certificateEligible: data.certificateEligible,
      attemptedAt: data.attemptedAt ?? null,
      attemptNumber: data.attemptNumber,
    } as SpeakExamAttempt;
  });
}

export function bestSpeakAttempt(
  attempts: SpeakExamAttempt[],
): SpeakExamAttempt | null {
  if (attempts.length === 0) return null;
  return attempts.reduce((best, cur) =>
    cur.percentage > best.percentage ? cur : best,
  );
}
