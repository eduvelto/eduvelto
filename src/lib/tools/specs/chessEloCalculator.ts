// Eduvelto — Chess Elo Calculator (generated tool, 17 Dec 2026).
//
// Standard Elo: expected score E = 1 / (1 + 10^(-(player −
// opponent) / 400)); rating change = K × (score − E); new rating =
// player rating + change. The K factor is the user's choice — the
// options explain in plain words that a larger K moves the rating
// faster; each federation or platform sets its own K rules.
import type { GeneratedToolSpec } from './types';

import { parseLocalizedNumber } from '../banglaDigits';

/** Accept numbers and Bangla-digit strings; blank/boolean is invalid, never 0 (depth23A). */
function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  // Tiny non-zero values keep enough decimals so they never display
  // as a fake 0 or -0 (depth23A).
  const a = Math.abs(n);
  const digits =
    n !== 0 && a < 0.01
      ? Math.min(15, Math.max(6, Math.ceil(-Math.log10(a)) + 2))
      : 2;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

function fmtSigned(n: number): string {
  return `${n > 0 ? '+' : ''}${fmt(n)}`;
}

/** Expected score near 0 or 1 keeps extra decimals (depth23A). */
function fmtExpected(e: number): string {
  const digits = e < 0.01 || e > 0.99 ? 12 : 2;
  return e.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export const chessEloCalculatorSpec: GeneratedToolSpec = {
  slug: 'chess-elo-calculator',
  category: 'utility',
  titleBn: 'দাবা ইলো রেটিং ক্যালকুলেটর',
  titleEn: 'Chess Elo Rating Calculator',
  descriptionBn: 'নিজের ও প্রতিপক্ষের রেটিং, খেলার ফল ও K ফ্যাক্টর থেকে নতুন দাবা ইলো রেটিং হিসাব করুন।',
  descriptionEn: 'Work out your new chess Elo rating from both ratings, the game result and the K factor you choose.',
  crumbBn: 'দাবা ইলো রেটিং',
  crumbEn: 'Chess Elo Rating',
  relatedSlugs: ['percentage-calculator', 'cricket-strike-rate-calculator', 'class-percentile-calculator'],
  icon: 'trophy',
  keywords: [
    'chess elo calculator', 'elo rating change calculator', 'expected score elo',
    'দাবা ইলো ক্যালকুলেটর', 'ইলো রেটিং হিসাব', 'দাবা রেটিং কত বাড়বে',
  ],
  sourceNote: {
    bn: 'সূত্র: প্রত্যাশিত স্কোর = ১ ÷ (১ + ১০^(−(নিজের − প্রতিপক্ষের রেটিং) ÷ ৪০০)); পরিবর্তন = K × (স্কোর − প্রত্যাশিত স্কোর) (ডিসেম্বর ২০২৬)।',
    en: 'Formula: expected score = 1 ÷ (1 + 10^(−(your − opponent rating) ÷ 400)); change = K × (score − expected score) (December 2026).',
  },
  fields: [
    {
      key: 'playerRating',
      kind: 'number',
      label: { bn: 'আপনার রেটিং', en: 'Your rating' },
      min: 1,
      max: 4000,
      step: 1,
      defaultValue: 1600,
    },
    {
      key: 'opponentRating',
      kind: 'number',
      label: { bn: 'প্রতিপক্ষের রেটিং', en: 'Opponent rating' },
      min: 1,
      max: 4000,
      step: 1,
      defaultValue: 1600,
    },
    {
      key: 'score',
      kind: 'select',
      label: { bn: 'খেলার ফল', en: 'Game result' },
      options: [
        { value: '1', label: { bn: 'জিতেছেন (স্কোর ১)', en: 'You won (score 1)' } },
        { value: '0.5', label: { bn: 'ড্র (স্কোর ০.৫)', en: 'Draw (score 0.5)' } },
        { value: '0', label: { bn: 'হেরেছেন (স্কোর ০)', en: 'You lost (score 0)' } },
      ],
    },
    {
      key: 'kFactor',
      kind: 'select',
      label: { bn: 'K ফ্যাক্টর', en: 'K factor' },
      hint: {
        bn: 'K যত বড়, এক খেলায় রেটিং তত বেশি বদলায়। কোন K প্রযোজ্য তা আপনার ফেডারেশন বা প্ল্যাটফর্মের নিয়মে দেখুন।',
        en: 'A larger K moves the rating more per game. Check your federation or platform rules for which K applies.',
      },
      options: [
        { value: '10', label: { bn: 'K = ১০ — রেটিং ধীরে বদলায়', en: 'K = 10 — rating moves slowly' } },
        { value: '20', label: { bn: 'K = ২০ — মাঝারি বদল', en: 'K = 20 — moderate change' } },
        { value: '40', label: { bn: 'K = ৪০ — রেটিং দ্রুত বদলায়', en: 'K = 40 — rating moves quickly' } },
      ],
    },
  ],
  example: {
    inputs: { playerRating: 1600, opponentRating: 1600, score: '1', kFactor: '20' },
    headline: '1,610',
  },
  compute: (inputs) => {
    const player = num(inputs.playerRating);
    const opponent = num(inputs.opponentRating);
    const score = num(inputs.score);
    const k = num(inputs.kFactor);
    if (![player, opponent].every(Number.isFinite)) {
      return {
        ok: false,
        error: {
          bn: 'আপনার ও প্রতিপক্ষের রেটিং ঠিকভাবে বসান।',
          en: 'Enter your rating and the opponent rating correctly.',
        },
      };
    }
    if (player < 1 || player > 4000 || opponent < 1 || opponent > 4000
      || !Number.isInteger(player) || !Number.isInteger(opponent)) {
      return {
        ok: false,
        error: {
          bn: 'দুটি রেটিংই ১ থেকে ৪,০০০-এর মধ্যে পূর্ণ সংখ্যায় হতে হবে।',
          en: 'Both ratings must be whole numbers between 1 and 4,000.',
        },
      };
    }
    if (score !== 1 && score !== 0.5 && score !== 0) {
      return {
        ok: false,
        error: {
          bn: 'খেলার ফল বাছুন — জয়, ড্র বা হার।',
          en: 'Choose the game result — win, draw or loss.',
        },
      };
    }
    if (k !== 10 && k !== 20 && k !== 40) {
      return {
        ok: false,
        error: {
          bn: 'K ফ্যাক্টর বাছুন — ১০, ২০ বা ৪০।',
          en: 'Choose a K factor — 10, 20 or 40.',
        },
      };
    }
    const expected = 1 / (1 + Math.pow(10, -(player - opponent) / 400));
    const change = k * (score - expected);
    const newRating = player + change;
    return {
      ok: true,
      headline: fmt(newRating),
      headlineLabel: { bn: 'আপনার নতুন রেটিং', en: 'Your new rating' },
      tiles: [
        { label: { bn: 'প্রত্যাশিত স্কোর', en: 'Expected score' }, value: fmtExpected(expected) },
        { label: { bn: 'রেটিং পরিবর্তন', en: 'Rating change' }, value: fmtSigned(change) },
        { label: { bn: 'আগের রেটিং', en: 'Previous rating' }, value: fmt(player) },
        { label: { bn: 'প্রতিপক্ষের রেটিং', en: 'Opponent rating' }, value: fmt(opponent) },
      ],
      note: {
        bn: 'শক্তিশালী প্রতিপক্ষকে হারালে রেটিং বেশি বাড়ে, কারণ প্রত্যাশিত স্কোর কম থাকে; দুর্বল প্রতিপক্ষের কাছে হারলে বেশি কমে। K বড় হলে এক খেলার প্রভাবও বড় হয় — নতুন খেলোয়াড়দের রেটিং যাতে দ্রুত ঠিক জায়গায় পৌঁছায় সেজন্য অনেক জায়গায় বড় K ব্যবহার হয়, তবে নিয়ম ফেডারেশন ও প্ল্যাটফর্ম অনুযায়ী আলাদা।',
        en: 'Beating a stronger opponent gains more rating because the expected score is low; losing to a weaker opponent costs more. A larger K makes each game count more — many systems use a larger K so a new player rating settles quickly, but the rules differ by federation and platform.',
      },
      copyText: `Chess Elo: ${fmt(player)} vs ${fmt(opponent)}, score ${fmt(score)}, K=${fmt(k)} → expected ${fmtExpected(expected)}, change ${fmtSigned(change)}, new rating ${fmt(newRating)}.`,
    };
  },
};
