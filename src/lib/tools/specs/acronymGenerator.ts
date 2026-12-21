// Eduvelto — Acronym Generator (generated tool, tools-generator batch 07, 3 Dec 2026).
//
// Take the first letter of each word, uppercased. The small words
// "of", "and", "the", "a" and "an" are skipped. English input only.
import type { GeneratedToolSpec } from './types';

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

const SKIP_WORDS = new Set(['of', 'and', 'the', 'a', 'an']);

export const acronymGeneratorSpec: GeneratedToolSpec = {
  slug: 'acronym-generator',
  category: 'text',
  titleBn: 'সংক্ষিপ্ত নাম জেনারেটর',
  titleEn: 'Acronym Generator',
  descriptionBn: 'বড় নাম বা বাক্যাংশ বসিয়ে তার সংক্ষিপ্ত রূপটি সহজেই তৈরি করুন।',
  descriptionEn: 'Enter a long name or phrase and turn it into a short acronym in one step.',
  crumbBn: 'সংক্ষিপ্ত নাম',
  crumbEn: 'Acronym',
  relatedSlugs: ['slug-generator', 'fancy-text-generator', 'text-case-converter'],
  icon: 'paragraph',
  keywords: [
    'acronym generator', 'make acronym from phrase', 'abbreviation generator',
    'সংক্ষিপ্ত নাম জেনারেটর', 'নামের সংক্ষিপ্ত রূপ',
  ],
  sourceNote: {
    bn: 'পদ্ধতি: ব্যবহারকারীর দেওয়া ইংরেজি লেখা — প্রতিটি শব্দের প্রথম অক্ষর বড় হাতের করে নেওয়া হয়; of, and, the, a, an বাদ দেওয়া হয় (ডিসেম্বর ২০২৬)।',
    en: 'Method: user-entered English text — the first letter of each word is uppercased; of, and, the, a and an are skipped (December 2026).',
  },
  fields: [
    {
      key: 'text',
      kind: 'text',
      label: { bn: 'নাম বা বাক্যাংশ (ইংরেজিতে)', en: 'Name or phrase (in English)' },
      defaultText: 'Bangladesh University of Engineering and Technology',
      placeholder: { bn: 'যেমন: Bangladesh University of Engineering and Technology', en: 'e.g. Bangladesh University of Engineering and Technology' },
      hint: { bn: 'শুধু ইংরেজি লেখা দিন।', en: 'English input only.' },
    },
  ],
  example: { inputs: { text: 'Bangladesh University of Engineering and Technology' }, headline: 'BUET' },
  compute: (inputs) => {
    const text = (typeof inputs.text === 'string' ? inputs.text : '').trim();
    const words = text.split(/\s+/).filter((w) => w.length > 0);
    if (words.length === 0) {
      return {
        ok: false,
        error: {
          bn: 'নাম বা বাক্যাংশের ঘরে কিছু লিখুন।',
          en: 'Enter a name or phrase first.',
        },
      };
    }
    // Hyphenated parts count separately (State-of-the-Art -> SA,
    // Mother-in-Law -> MIL); accented first letters count as their
    // base letter (École -> E, not C).
    const parts = text.split(/[\s\-\u2013\u2014]+/).filter((w) => w.length > 0);
    const baseLetters = (w: string): string =>
      w
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^A-Za-z]/g, '');
    const used = parts.filter(
      (w) => !SKIP_WORDS.has(baseLetters(w).toLowerCase()) && baseLetters(w).length > 0,
    );
    // A word in another script (e.g. Bangla) must not be silently
    // dropped while the rest still produces an acronym.
    if (parts.some((w) => baseLetters(w).length === 0 && /\p{L}/u.test(w))) {
      return {
        ok: false,
        error: {
          bn: 'ইংরেজি অক্ষর দিয়ে নাম বা বাক্যাংশ লিখুন — অন্য ভাষার শব্দ বাদ দিয়ে সংক্ষিপ্ত নাম বানানো হয় না।',
          en: 'Write the name or phrase in English letters — words in another script are not silently dropped.',
        },
      };
    }
    if (used.length === 0 && !parts.some((w) => baseLetters(w).length > 0)) {
      return {
        ok: false,
        error: {
          bn: 'ইংরেজি অক্ষর দিয়ে নাম বা বাক্যাংশ লিখুন — সংখ্যা বা চিহ্ন দিয়ে সংক্ষিপ্ত নাম হয় না।',
          en: 'Write the name or phrase in English letters — numbers or symbols cannot make an acronym.',
        },
      };
    }
    if (used.length === 0) {
      return {
        ok: false,
        error: {
          bn: 'শুধু ছোট শব্দ (of, and, the, a, an) দিয়ে সংক্ষিপ্ত নাম হয় না — আরও শব্দ যোগ করুন।',
          en: 'An acronym cannot be made from only small words (of, and, the, a, an) — add more words.',
        },
      };
    }
    const acronym = used.map((w) => baseLetters(w).charAt(0).toUpperCase()).join('');
    if (acronym.length === 0) {
      return {
        ok: false,
        error: {
          bn: 'ইংরেজি অক্ষর দিয়ে নাম বা বাক্যাংশ লিখুন — সংখ্যা বা চিহ্ন দিয়ে সংক্ষিপ্ত নাম হয় না।',
          en: 'Write the name or phrase in English letters — numbers or symbols cannot make an acronym.',
        },
      };
    }
    return {
      ok: true,
      headline: acronym,
      headlineLabel: { bn: 'সংক্ষিপ্ত নাম', en: 'Acronym' },
      tiles: [
        { label: { bn: 'সংক্ষিপ্ত নাম', en: 'Acronym' }, value: acronym },
        { label: { bn: 'শব্দের সংখ্যা', en: 'Word count' }, value: fmt(words.length) },
        { label: { bn: 'ব্যবহৃত অক্ষর', en: 'Letters used' }, value: fmt(acronym.length) },
      ],
      note: {
        bn: 'of, and, the, a ও an শব্দগুলো বাদ দেওয়া হয়েছে। শুধু ইংরেজি লেখার জন্য কাজ করে।',
        en: 'The words of, and, the, a and an were skipped. Works for English input only.',
      },
      copyText: `Acronym for "${text}": ${acronym} (${acronym.length} letters from ${words.length} words).`,
    };
  },
};
