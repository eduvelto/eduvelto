// Eduvelto — dictionary paths + POS labels (split-safe).
//
// The tiny pure helpers every dictionary page needs (URL slug, word
// page path, part-of-speech labels) WITHOUT importing the 198 KB word
// data. `src/lib/dictionary.ts` (B2) cannot be imported by a search
// or hub page: importing anything from it executes its top-level
// `import WORDS_BATCH_01 …` and puts the whole DB in the page chunk.
// This module is the single choke point for the split — pages import
// paths/labels from HERE, and full entries only via the dynamic
// import in dictionaryEntryLoader.ts.
//
// The POS label map is a small deliberate copy of
// DICTIONARY_POS_LABELS in dictionary.ts (the canonical copy for
// B2's word pages). If a label changes, change it in both places.

/** URL slug for a word: lowercase, spaces become hyphens, anything
 *  else that is not a–z, 0–9 or hyphen is dropped. */
export function dictionarySlug(word: string): string {
  return word
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Path of one word page, e.g. '/dictionary/book'. */
export function dictionaryWordPath(word: string): string {
  return `/dictionary/${dictionarySlug(word)}`;
}

/** Part-of-speech labels, Bangla + English. */
export const DICTIONARY_POS_LABELS: Record<string, { bn: string; en: string }> = {
  n: { bn: 'বিশেষ্য', en: 'noun' },
  v: { bn: 'ক্রিয়া', en: 'verb' },
  adj: { bn: 'বিশেষণ', en: 'adjective' },
  adv: { bn: 'ক্রিয়া বিশেষণ', en: 'adverb' },
  pron: { bn: 'সর্বনাম', en: 'pronoun' },
  prep: { bn: 'অব্যয়', en: 'preposition' },
  det: { bn: 'নির্দেশক', en: 'determiner' },
  num: { bn: 'সংখ্যা', en: 'number' },
  conj: { bn: 'সংযোজক', en: 'conjunction' },
  aux: { bn: 'সহায়ক ক্রিয়া', en: 'auxiliary verb' },
  interj: { bn: 'বিস্ময়বোধক', en: 'interjection' },
};

export function dictionaryPosLabel(pos: string, lang: string): string {
  const label = DICTIONARY_POS_LABELS[pos];
  if (!label) return pos;
  return lang === 'bn' ? label.bn : label.en;
}
