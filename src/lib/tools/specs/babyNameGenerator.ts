// Eduvelto — Baby Name Generator (generated tool, tools-generator batch 05, 3 Dec 2026).
//
// Deterministic pick: the gender + starting letter are hashed
// (h = h * 31 + code) to index a built-in list of Bangladeshi and
// English names. Same inputs always give the same name — no randomness.
import type { GeneratedToolSpec } from './types';

interface BabyName {
  name: string;
  meaning: string;
}

const GIRL_NAMES: BabyName[] = [
  { name: 'Aisha', meaning: 'Happy, blessed' },
  { name: 'Anika', meaning: 'Grace' },
  { name: 'Amira', meaning: 'Princess' },
  { name: 'Ananya', meaning: 'Unique' },
  { name: 'Afsana', meaning: 'Tale, story' },
  { name: 'Ayesha', meaning: 'Living, alive' },
  { name: 'Arifa', meaning: 'Wise' },
  { name: 'Adiba', meaning: 'Cultured, polite' },
  { name: 'Amina', meaning: 'Trustworthy' },
  { name: 'Anisa', meaning: 'Friendly' },
  { name: 'Nusrat', meaning: 'Help, support' },
  { name: 'Nabila', meaning: 'Noble' },
  { name: 'Nadia', meaning: 'Hope' },
  { name: 'Nafisa', meaning: 'Precious' },
  { name: 'Priya', meaning: 'Beloved' },
  { name: 'Riya', meaning: 'Melody' },
  { name: 'Sara', meaning: 'Pure' },
  { name: 'Samira', meaning: 'Companion' },
  { name: 'Taniya', meaning: 'Fairy queen' },
  { name: 'Zara', meaning: 'Blooming flower' },
  { name: 'Farah', meaning: 'Joy' },
  { name: 'Hania', meaning: 'Happiness' },
  { name: 'Jannat', meaning: 'Paradise' },
  { name: 'Maliha', meaning: 'Beautiful' },
];

const BOY_NAMES: BabyName[] = [
  { name: 'Aarav', meaning: 'Peaceful' },
  { name: 'Arif', meaning: 'Wise' },
  { name: 'Adnan', meaning: 'Settler' },
  { name: 'Anik', meaning: 'Soldier' },
  { name: 'Bilal', meaning: 'New moon' },
  { name: 'Fahim', meaning: 'Wise, understanding' },
  { name: 'Hasan', meaning: 'Handsome' },
  { name: 'Imran', meaning: 'Prosperity' },
  { name: 'Kabir', meaning: 'Great' },
  { name: 'Mahmud', meaning: 'Praised' },
  { name: 'Nabil', meaning: 'Noble' },
  { name: 'Omar', meaning: 'Long-lived' },
  { name: 'Rafid', meaning: 'Supporter' },
  { name: 'Rakib', meaning: 'Watchful' },
  { name: 'Rifat', meaning: 'High, exalted' },
  { name: 'Sakib', meaning: 'Patient' },
  { name: 'Tanvir', meaning: 'Enlightened' },
  { name: 'Yasin', meaning: 'A prophet’s name' },
  { name: 'Zayan', meaning: 'Beautiful' },
  { name: 'Farhan', meaning: 'Happy' },
  { name: 'Hridoy', meaning: 'Heart' },
  { name: 'Joy', meaning: 'Victory' },
  { name: 'Mehedi', meaning: 'Henna' },
  { name: 'Nahid', meaning: 'Star' },
];

const LETTER_OPTIONS = ['any', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];

function hashIndex(seed: string, size: number): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = ((h * 31 + seed.charCodeAt(i)) >>> 0);
  }
  return h % size;
}

export const babyNameGeneratorSpec: GeneratedToolSpec = {
  slug: 'baby-name-generator',
  category: 'utility',
  titleBn: 'শিশুর নাম জেনারেটর',
  titleEn: 'Baby Name Generator',
  descriptionBn: 'ছেলে বা মেয়ের জন্য শুরুর অক্ষর বেছে বাংলাদেশি ও ইংরেজি নামের তালিকা থেকে অর্থসহ নাম বের করুন।',
  descriptionEn: 'Pick a gender and a starting letter to get a Bangladeshi or English baby name with its meaning.',
  crumbBn: 'শিশুর নাম',
  crumbEn: 'Baby Name',
  relatedSlugs: ['business-name-generator', 'bio-username-generator', 'random-name-picker'],
  icon: 'sparkles',
  keywords: [
    'baby name generator', 'bangladeshi baby names', 'baby name meaning',
    'শিশুর নাম জেনারেটর', 'বাংলাদেশি শিশুর নাম', 'শিশুর নামের অর্থ',
  ],
  sourceNote: {
    bn: 'তালিকার নাম ও অর্থ সাধারণভাবে প্রচলিত অর্থ অনুযায়ী দেওয়া (ডিসেম্বর ২০২৬)। একই পছন্দে সবসময় একই নাম আসে।',
    en: 'Names and meanings follow their commonly used meanings (December 2026). The same choices always give the same name.',
  },
  fields: [
    {
      key: 'gender',
      kind: 'select',
      label: { bn: 'ছেলে না মেয়ে', en: 'Gender' },
      options: [
        { value: 'girl', label: { bn: 'মেয়ে', en: 'Girl' } },
        { value: 'boy', label: { bn: 'ছেলে', en: 'Boy' } },
        { value: 'any', label: { bn: 'যেকোনো', en: 'Any' } },
      ],
    },
    {
      key: 'letter',
      kind: 'select',
      label: { bn: 'শুরুর অক্ষর', en: 'Starting letter' },
      options: LETTER_OPTIONS.map((letter) => ({
        value: letter,
        label: { bn: letter === 'any' ? 'যেকোনো' : letter, en: letter === 'any' ? 'Any' : letter },
      })),
    },
  ],
  example: { inputs: { gender: 'girl', letter: 'A' }, headline: 'Anisa' },
  compute: (inputs) => {
    const gender = typeof inputs.gender === 'string' ? inputs.gender : inputs.gender == null ? 'any' : '';
    const rawLetter = typeof inputs.letter === 'string' ? inputs.letter : inputs.letter == null ? 'any' : '';
    const letter = rawLetter === 'any' ? 'any' : rawLetter.toUpperCase();
    if (!['girl', 'boy', 'any'].includes(gender) || (letter !== 'any' && !/^[A-Z]$/.test(letter))) {
      return {
        ok: false,
        error: {
          bn: 'ছেলে-মেয়ে ও শুরুর অক্ষর ঠিকভাবে বাছুন।',
          en: 'Choose the gender and starting letter correctly.',
        },
      };
    }
    const pool = gender === 'girl' ? GIRL_NAMES : gender === 'boy' ? BOY_NAMES : [...GIRL_NAMES, ...BOY_NAMES];
    let list = pool;
    if (letter !== 'any') {
      const filtered = pool.filter((entry) => entry.name.startsWith(letter));
      if (filtered.length > 0) list = filtered;
    }
    const index = hashIndex(`${gender}|${letter}`, list.length);
    const picked = list[index];
    // A one- or two-name filtered list must not repeat the picked
    // name as its own "more names" (e.g. girl + P has only Priya).
    const more = [1, 2]
      .map((off) => list[(index + off) % list.length])
      .filter((entry, i, arr) => entry.name !== picked.name && arr.findIndex((e) => e.name === entry.name) === i);
    const genderLabel = gender === 'girl' ? 'Girl' : gender === 'boy' ? 'Boy' : 'Any';
    return {
      ok: true,
      headline: picked.name,
      headlineLabel: { bn: 'নামের পরামর্শ', en: 'Suggested name' },
      tiles: [
        { label: { bn: 'অর্থ', en: 'Meaning' }, value: picked.meaning },
        { label: { bn: 'ছেলে / মেয়ে', en: 'Gender' }, value: genderLabel },
        { label: { bn: 'আরও নাম', en: 'More names' }, value: more.length > 0 ? more.map((e) => e.name).join(', ') : '—' },
      ],
      note: {
        bn: 'একই পছন্দে সবসময় একই নাম আসে। অক্ষর বদলালে অন্য নাম পাবেন; কোনো অক্ষরে নাম না থাকলে পুরো তালিকা থেকে নাম দেওয়া হয়।',
        en: 'The same choices always give the same name. Change the letter to see another name; if no name starts with a letter, the full list is used.',
      },
      copyText: `Baby name suggestion (${genderLabel}): ${picked.name} — ${picked.meaning}.${more.length > 0 ? ` Also: ${more.map((e) => e.name).join(', ')}.` : ''}`,
    };
  },
};
