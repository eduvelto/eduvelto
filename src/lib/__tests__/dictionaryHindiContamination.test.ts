// Eduvelto — dictionary Bangla meanings must be Bangla, not Hindi.
//
// Follow-up 1 from the batch-03 review (1 Dec 2026): the SKNahin
// en2bn dataset mixes Hindi translations into Bangla meanings (batch 03
// found "ঠিক হ্যায়" — Hindi है — inside a Bangla meaning). The sweep
// (dict-expansion-batch04/hindi_sweep.py) dropped 67 contaminated
// candidates from the en2bn map and fixed 3 shipped meanings that
// carried numbered multi-sense strings (feather/spell/strike). This test
// pins the sweep: every shipped Bangla meaning must contain no Hindi
// word, no Devanagari letter, and no "। 2." numbering artifact.
//
// The token list is deliberately conservative — only tokens that are
// Hindi and NOT Bangla. Shared words are NOT listed: সব, কম, জানা,
// আনা, খানা, দেনা, হয়, হ্যাঁ, না, তো, মত, আচ্ছা, দোস্ত, মতলব,
// দেখো/বোলো imperatives, and "করতে" (the genuine Bangla infinitive —
// an early draft of the list flagged it and produced 56 false
// positives in the map + 3 in the shipped data; hand review removed
// it). The Devanagari check excludes the dandas U+0964/U+0965, which
// the dataset types interchangeably with the Bengali danda.

import { describe, expect, it } from 'vitest';
import { DICTIONARY_WORDS } from '../dictionary';
import SEARCH_INDEX from '../dictionary/search-index.json';

// Hindi-only tokens transliterated into Bengali script (exact-token match).
const HINDI_TOKENS = new Set(
  ('হ্যায় হ্যায়ঁ হো হোগা হোগি হোগে হোতা হোতি হোতে থা থি থে হুঁ ' +
    'কেয়া কিউঁ কিউ ক্যায়সে কৈসে ক্যাসে কব কাঁহা কাহাঁ কিধর কৌন কিসনে কিসকা কিসকি কিসকো ' +
    'উসকা উসকি উসকো ইসকা ইসকি ইসকো জিসকা জিসকো কিস জিস উস ইস ইনহে উনহে ইনকা উনকা ইনকো উনকো ' +
    'মেরা মেরি মেরে তেরা তেরি তেরে হামারা হামারি হামারে তুমহারা তুমহারি তুমহারে আপনা ' +
    'মুঝে তুঝে মুঝকো তুঝকো হাম তুম আপ মুঝ তুঝ ' +
    'নেহি নহি নেহী বিলকুল জরুর শায়দ লেকিন অগর মগর ফির অব তব কুছ বহুত ' +
    'থোড়া থোড়ি থোড়ে জ্যাদা জিয়াদা ভি ইয়ে ওহ ঔর অউর ভী হী ' +
    'করনা হোনা লেনা রহা রহি রহে গয়া গয়ি গয়ে আয়া আয়ি আয়ে জায়েগা খায়েগা ' +
    'চাহিয়ে চাহতা চাহতি করতা করতি করনে হোনে'
  ).split(' '),
);

// Devanagari letters/digits — dandas U+0964/U+0965 excluded (see header).
const DEVANAGARI_LETTERS = /[\u0900-\u0963\u0966-\u097F]/u;
// Numbering artifact from the dataset: "। 2." / ". 2." mid-string.
const NUMBERING_ARTIFACT = /[।.]\s*[০-৯0-9]+\s*[।.]/;

const STRIP_PUNCT = /[।,;:!?"'“”‘’()[\]{}]/g;

function violations(bn: string): string[] {
  const found: string[] = [];
  for (const raw of bn.split(/\s+/)) {
    const tok = raw.replace(STRIP_PUNCT, '');
    if (tok && HINDI_TOKENS.has(tok)) found.push(`Hindi token "${tok}"`);
  }
  if (DEVANAGARI_LETTERS.test(bn)) found.push('Devanagari letter');
  if (NUMBERING_ARTIFACT.test(bn)) found.push('numbering artifact');
  return found;
}

describe('dictionary Bangla meanings — no Hindi contamination', () => {
  it('no shipped bn contains a Hindi word, Devanagari letter, or numbering artifact', () => {
    const bad: string[] = [];
    for (const entry of DICTIONARY_WORDS) {
      const v = violations(entry.bn);
      if (v.length > 0) bad.push(`${entry.w}: ${entry.bn} [${v.join(', ')}]`);
    }
    expect(bad, bad.join('\n')).toEqual([]);
  });

  it('search-index bn matches the word bn, and is equally clean', () => {
    const byWord = new Map(DICTIONARY_WORDS.map((e) => [e.w, e.bn]));
    const bad: string[] = [];
    for (const row of SEARCH_INDEX as { w: string; bn: string }[]) {
      if (byWord.get(row.w) !== row.bn) {
        bad.push(`${row.w}: index bn "${row.bn}" != word bn "${byWord.get(row.w)}"`);
      }
      const v = violations(row.bn);
      if (v.length > 0) bad.push(`${row.w} (index): ${row.bn} [${v.join(', ')}]`);
    }
    expect(bad, bad.join('\n')).toEqual([]);
  });
});
