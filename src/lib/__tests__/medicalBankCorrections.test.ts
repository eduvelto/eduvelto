// Medical bank correction regression (22 Dec 2026, store audit lane).
//
// The 17 Dec 2026 owner-forwarded audit found 13 flawed items in the
// medical Suggestions PDF; those were fixed in that PDF only, and the
// same wrong wording/options/keys stayed in the source bank and in
// the public practice-question files the site serves (and any future
// store-note rebuild would re-import them). This pins the corrected
// key + correct-option text for all 13 IDs in BOTH copies, so a
// re-import of the old bank data fails loudly instead of silently
// re-shipping wrong answers. Correct values are the verified
// 17 Dec correction pass, unchanged.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '../../..');

/** id -> [correctLetter, correct option text] after correction. */
const CORRECTED: Record<string, [string, string]> = {
  'PYQ-MED-194': ['B', 'ফসফোলিপিড কোষঝিল্লির দ্বিস্তর গঠন করে'],
  'PYQ-MED-151': ['B', 'দুটি সিস্টার ক্রোমাটিডকে যুক্ত রাখে'],
  'PYQ-MED-167': ['B', 'ছত্রাক ও শৈবাল/সায়ানোব্যাকটেরিয়া মিলে লাইকেন গঠন করে'],
  'PYQ-MED-166': ['C', '4'],
  'PYQ-MED-165': ['B', '6.023 × 10²²'],
  'PYQ-MED-061': ['D', '0.94'],
  'PYQ-MED-054': ['A', '2H₂S + SO₂ → 2H₂O + 3S'],
  'PYQ-MED-137': ['A', 'তড়িৎ বিভব'],
  'PYQ-MED-100': ['D', 'স্থিতিস্থাপকতা'],
  'PYQ-MED-096': ['B', 'গ্যালভানোমিটারকে অ্যামিটারে রূপান্তর করে বেশি তড়িৎপ্রবাহ মাপা'],
  'PYQ-MED-041': ['D', 'made a good speech'],
  'PYQ-MED-150': ['A', 'He advised me to see a doctor'],
  'PYQ-MED-002': ['B', 'ষাট গম্বুজ মসজিদ'],
};

function collect(node: unknown, out: Map<string, Record<string, unknown>>): void {
  if (Array.isArray(node)) {
    for (const item of node) collect(item, out);
  } else if (node && typeof node === 'object') {
    const rec = node as Record<string, unknown>;
    if (typeof rec.id === 'string' && rec.id in CORRECTED) out.set(rec.id, rec);
    for (const value of Object.values(rec)) collect(value, out);
  }
}

function load(rel: string): Map<string, Record<string, unknown>> {
  const out = new Map<string, Record<string, unknown>>();
  collect(JSON.parse(readFileSync(resolve(root, rel), 'utf8')), out);
  return out;
}

const PUBLIC_FILES = [
  'public/practice-questions/admission-medical-biology.json',
  'public/practice-questions/admission-medical-chemistry.json',
  'public/practice-questions/admission-medical-english.json',
  'public/practice-questions/admission-medical-general-knowledge.json',
  'public/practice-questions/admission-medical-physics.json',
];
const DRAFT_FILES = [
  'banks/admission-questions-drafts/pyq-mbbs-2023-24.json',
  'banks/admission-questions-drafts/pyq-mbbs-2024-25.json',
];

describe('medical bank: 13 audit corrections hold in every copy', () => {
  it('public practice files carry the corrected key and option', () => {
    const found = new Map<string, Record<string, unknown>>();
    for (const f of PUBLIC_FILES) for (const [k, v] of load(f)) found.set(k, v);
    expect([...found.keys()].sort()).toEqual(Object.keys(CORRECTED).sort());
    for (const [id, [letter, text]] of Object.entries(CORRECTED)) {
      const q = found.get(id)!;
      expect(q.correctLetter, id).toBe(letter);
      const options = q.options as { letter: string; text: string }[];
      expect(options.find((o) => o.letter === letter)?.text, id).toBe(text);
      // No duplicate options (the PYQ-MED-137 defect class).
      expect(new Set(options.map((o) => o.text.replace(/\s+/g, ''))).size, id).toBe(4);
    }
  });

  it('draft bank files carry the same corrected key and option', () => {
    const found = new Map<string, Record<string, unknown>>();
    for (const f of DRAFT_FILES) for (const [k, v] of load(f)) found.set(k, v);
    expect([...found.keys()].sort()).toEqual(Object.keys(CORRECTED).sort());
    for (const [id, [letter, text]] of Object.entries(CORRECTED)) {
      const q = found.get(id)!;
      expect(q.correctOptionIndex, id).toBe('ABCD'.indexOf(letter));
      expect(q.correctAnswer, id).toBe(text);
      expect((q.options as string[])[q.correctOptionIndex as number], id).toBe(text);
    }
  });
});
