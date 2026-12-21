// Eduvelto — Caesar Cipher Encoder (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Shift each letter by N positions (A–Z and a–z wrap around);
// non-letters stay unchanged. Encode shifts forward by N, decode
// shifts back by N. A cipher for fun and learning — not for real
// security, since anyone can try all 25 shifts.
import type { GeneratedToolSpec } from './types';
import { parseLocalizedNumber } from '../banglaDigits';

function num(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return parseLocalizedNumber(value) ?? Number.NaN;
  return Number.NaN;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function shiftText(text: string, shift: number): string {
  return text
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + shift) % 26 + 26) % 26 + 65);
      if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + shift) % 26 + 26) % 26 + 97);
      return ch;
    })
    .join('');
}

export const caesarCipherEncoderSpec: GeneratedToolSpec = {
  slug: 'caesar-cipher-encoder',
  category: 'developer',
  titleBn: 'সিজার সাইফার এনকোডার',
  titleEn: 'Caesar Cipher Encoder',
  descriptionBn: 'লেখা ও স্থানান্তরের সংখ্যা বসিয়ে সিজার সাইফারে বার্তা লুকান বা খুলুন।',
  descriptionEn: 'Enter text and a shift number to hide or reveal a message with the Caesar cipher.',
  crumbBn: 'সিজার সাইফার',
  crumbEn: 'Caesar Cipher',
  relatedSlugs: ['morse-code-converter', 'base64-encoder-decoder', 'binary-to-text-converter'],
  icon: 'docLock',
  keywords: [
    'caesar cipher encoder', 'caesar cipher decoder', 'shift cipher',
    'সিজার সাইফার', 'সিজার সাইফার এনকোডার',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: ব্যবহারকারীর দেওয়া লেখা ও স্থানান্তর — প্রতিটি অক্ষর N ঘর সরে যায়, এনকোডে সামনে, ডিকোডে পেছনে (ডিসেম্বর ২০২৬)।',
    en: 'Method: user-entered text and shift — each letter moves N places, forward to encode and back to decode (December 2026).',
  },
  fields: [
    {
      key: 'text',
      kind: 'text',
      label: { bn: 'লেখা', en: 'Text' },
      defaultText: 'Hello',
      placeholder: { bn: 'যেমন: Hello', en: 'e.g. Hello' },
    },
    {
      key: 'shift',
      kind: 'number',
      label: { bn: 'স্থানান্তর (১–২৫)', en: 'Shift (1–25)' },
      min: 1,
      max: 25,
      step: 1,
      defaultValue: 3,
    },
    {
      key: 'mode',
      kind: 'select',
      label: { bn: 'ধরন', en: 'Mode' },
      options: [
        { value: 'encode', label: { bn: 'এনকোড (লুকান)', en: 'Encode' } },
        { value: 'decode', label: { bn: 'ডিকোড (খুলুন)', en: 'Decode' } },
      ],
    },
  ],
  example: { inputs: { text: 'Hello', shift: 3, mode: 'encode' }, headline: 'Khoor' },
  compute: (inputs) => {
    const text = typeof inputs.text === 'string' ? inputs.text : '';
    const shift = num(inputs.shift);
    const mode = typeof inputs.mode === 'string' ? inputs.mode : inputs.mode == null ? 'encode' : '';
    if (text.trim().length === 0 || (mode !== 'encode' && mode !== 'decode')) {
      return {
        ok: false,
        error: {
          bn: 'লেখার ঘরে কিছু লিখুন।',
          en: 'Enter some text first.',
        },
      };
    }
    if (!/[A-Za-z]/.test(text)) {
      return {
        ok: false,
        error: {
          bn: 'লেখায় অন্তত একটি ইংরেজি অক্ষর থাকতে হবে — শুধু বাংলা অক্ষর, সংখ্যা বা চিহ্ন সরানো যায় না।',
          en: 'The text needs at least one English letter — Bangla letters, digits and symbols alone cannot be shifted.',
        },
      };
    }
    if (!Number.isFinite(shift) || shift < 1 || shift > 25 || !Number.isInteger(shift)) {
      return {
        ok: false,
        error: {
          bn: 'স্থানান্তর ১ থেকে ২৫-এর মধ্যে পূর্ণ সংখ্যা হতে হবে।',
          en: 'Shift must be a whole number between 1 and 25.',
        },
      };
    }
    const result = shiftText(text, mode === 'decode' ? -shift : shift);
    const modeLabel = mode === 'decode' ? 'Decode' : 'Encode';
    const modeLabelBn = mode === 'decode' ? 'ডিকোড' : 'এনকোড';
    return {
      ok: true,
      headline: result,
      headlineLabel: { bn: 'ফলাফল', en: 'Result' },
      tiles: [
        { label: { bn: 'ফলাফল', en: 'Result text' }, value: result },
        { label: { bn: 'স্থানান্তর', en: 'Shift' }, value: fmt(shift) },
        { label: { bn: 'ধরন', en: 'Mode' }, value: `${modeLabelBn} (${modeLabel})` },
      ],
      note: {
        bn: 'সিজার সাইফার মজা ও শেখার জন্য — আসল নিরাপত্তার কাজে এটি ব্যবহার করবেন না, কারণ মাত্র ২৫টি স্থানান্তর চেষ্টা করলেই যে কেউ বার্তাটি খুলে ফেলতে পারে।',
        en: 'The Caesar cipher is for fun and learning — never use it for real security, since anyone can reveal the message by trying just 25 shifts.',
      },
      copyText: `Caesar cipher (${modeLabel}, shift ${fmt(shift)}): ${text} → ${result}.`,
    };
  },
};
