// Eduvelto — deepen next 6 shallow tools bn+en (24 Dec 2026, lane 1).
//
// These 6 had neither a TOOL_DETAILS record nor a structured guide
// (shell fallbacks only) on main 1fd92d47, and are distinct from the
// unmerged tools/deepen-next6-20261223 batch. Claims were checked
// against each tool UI/engine: hashtag split/camel-case/dedup/30 cap,
// keyword-density whole-word counting + top-8 list, Flesch formulas +
// 10-word minimum + English-only refusal, GST/VAT add/remove maths,
// inflation compounding both directions, CSV header/quoting/delimiter
// rules with string values. No browser-processing or no-upload claim
// is made anywhere in the new copy.
import { describe, expect, it } from 'vitest';
import { TOOL_DETAILS } from '../toolsMetaDetails';
import { toolBySlug } from '../toolsMeta';
import { generateHashtags, keywordDensity, readabilityScore } from '../tools/textTools';
import { calculateGst, calculateInflation } from '../tools/financeHealthTools';
import { csvToJson } from '../tools/mainTablesTools';

const DEEP_SLUGS = [
  'hashtag-generator',
  'keyword-density-checker',
  'readability-score-checker',
  'gst-calculator',
  'inflation-calculator',
  'csv-to-json-converter',
];

describe('deepen next 6 shallow tools (24 Dec 2026)', () => {
  it('each of the 6 resolves in the registry and has a deep bilingual record', () => {
    for (const slug of DEEP_SLUGS) {
      expect(toolBySlug(slug), slug).toBeTruthy();
      const d = TOOL_DETAILS[slug];
      expect(d, slug).toBeTruthy();
      expect((d.aboutBn ?? '').length, slug).toBeGreaterThan(40);
      expect((d.aboutEn ?? '').length, slug).toBeGreaterThan(40);
      expect((d.whatItDoesEn ?? '').length, slug).toBeGreaterThan(400);
      expect((d.whatItDoesBn ?? '').length, slug).toBeGreaterThan(300);
      expect(d.howToStepsBn?.length, slug).toBeGreaterThanOrEqual(4);
      expect(d.howToStepsBn?.length, slug).toBe(d.howToStepsEn?.length);
      expect(d.whyBn?.length, slug).toBeGreaterThanOrEqual(4);
      expect(d.whyBn?.length, slug).toBe(d.whyEn?.length);
      expect(d.topicsBn?.length, slug).toBeGreaterThanOrEqual(4);
      expect(d.topicsEn?.length, slug).toBeGreaterThanOrEqual(4);
    }
  });

  it('each has 5 bilingual FAQs with substantive answers', () => {
    for (const slug of DEEP_SLUGS) {
      const d = TOOL_DETAILS[slug];
      expect(d.faqs, slug).toHaveLength(5);
      for (const f of d.faqs ?? []) {
        expect(f.qBn.length, slug).toBeGreaterThan(0);
        expect(f.qEn.length, slug).toBeGreaterThan(0);
        expect(f.aBn.length, slug).toBeGreaterThan(40);
        expect(f.aEn.length, slug).toBeGreaterThan(40);
      }
    }
  });

  it('no browser-processing or no-upload claim in the new copy', () => {
    for (const slug of DEEP_SLUGS) {
      const flat = JSON.stringify(TOOL_DETAILS[slug]).toLowerCase();
      expect(flat, slug).not.toContain('in your browser');
      expect(flat, slug).not.toContain('in-browser');
      expect(flat, slug).not.toContain('no upload');
      expect(flat, slug).not.toContain('nothing is uploaded');
      expect(flat, slug).not.toContain('আপলোড হয় না');
      expect(flat, slug).not.toContain('ব্রাউজারেই');
    }
  });

  it('worked examples match the engines', () => {
    // Hashtag example quoted in the copy, plus dedup and hyphen rules.
    expect(generateHashtags('bangladesh, cricket, world cup')).toEqual([
      '#bangladesh',
      '#cricket',
      '#worldCup',
    ]);
    expect(generateHashtags('World Cup, world cup')).toEqual(['#worldCup']);
    expect(generateHashtags('world-cup')).toEqual(['#worldcup']);
    expect(generateHashtags('world cup cricket')).toEqual(['#worldCupCricket']);

    // Keyword-density example: 3 in 15 words = 20%; substring not counted.
    const kd = keywordDensity(
      'Bangladesh is a beautiful country. Bangladesh has many rivers. The people of Bangladesh love cricket.',
      'Bangladesh',
    );
    expect(kd).toMatchObject({ count: 3, totalWords: 15, density: 20 });
    expect(keywordDensity('Bangladeshi food is great and Bangladeshi tea too', 'Bangladesh')?.count).toBe(0);

    // Readability example: 24 words, 4 sentences, 25 syllables.
    const rs = readabilityScore(
      'The cat sat on the mat. The dog ran to the park. The sun was warm and bright. The children played all day long.',
    );
    expect(rs).toMatchObject({
      words: 24,
      sentences: 4,
      syllables: 25,
      fleschReadingEase: 112.6,
      fleschKincaidGrade: 0,
      level: 'Very easy',
    });
    expect(readabilityScore('Too short.')).toBeNull();

    // GST/VAT: add 15% to 1000; remove it back from 1150 by division.
    expect(calculateGst(1000, 15, 'add')).toEqual({ base: 1000, tax: 150, total: 1150 });
    expect(calculateGst(1150, 15, 'remove')).toEqual({ base: 1000, tax: 150, total: 1150 });

    // Inflation: 10000 at 6% for 5 years, both directions.
    expect(calculateInflation(10000, 6, 5, 'future')).toEqual({ result: 13382.26, changePercent: 33.82 });
    expect(calculateInflation(10000, 6, 5, 'past')?.result).toBe(7472.58);

    // CSV: values stay strings; quoted comma stays one field.
    const csv = csvToJson('name,age,city\nMizan,24,Dhaka\n"Rahim, Jr.",30,Chittagong');
    expect(csv.error).toBeNull();
    expect(csv.rows).toBe(2);
    expect(JSON.parse(csv.json ?? '[]')).toEqual([
      { name: 'Mizan', age: '24', city: 'Dhaka' },
      { name: 'Rahim, Jr.', age: '30', city: 'Chittagong' },
    ]);
    expect(csvToJson('name;age\nMizan;24').error).toBeNull();
    expect(csvToJson('name,name\nMizan,24').error).toContain('Duplicate header');
  });
});
