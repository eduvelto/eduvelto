// Eduvelto — deepen next 6 shallow tools bn+en (24 Dec 2026, batch b).
//
// These 6 had neither a TOOL_DETAILS record nor a structured guide
// (shell fallbacks only) on main 1fd92d47, and are distinct from the
// unmerged tools/deepen-next6-20261223 and -20261224 batches. Claims
// were checked against each tool UI/engine: volume US measures and
// litre-based factors, data-storage decimal vs binary systems,
// UTF-8 byte groups both ways (Bangla digits, grouping styles,
// invalid-UTF-8 refusal), the tokenizer SQL formatter (clause lines,
// quoted strings/comments intact, not a parser), and the emoji
// picker's 8 categories / 239 emojis / English-keyword search.
// No browser-processing or no-upload claim is made in the new copy.
import { describe, expect, it } from 'vitest';
import { TOOL_DETAILS } from '../toolsMetaDetails';
import { toolBySlug } from '../toolsMeta';
import {
  convertVolume,
  convertDataStorage,
  formatConverted,
  VOLUME_UNITS,
  DATA_STORAGE_UNITS,
} from '../tools/converterTools';
import { textToBinary, binaryToText, EMOJI_CATEGORIES, searchEmojis } from '../tools/textTools';
import { formatSql } from '../tools/mainTablesTools';

const DEEP_SLUGS = [
  'volume-converter',
  'data-storage-converter',
  'text-to-binary-converter',
  'binary-to-text-converter',
  'sql-formatter',
  'emoji-picker',
];

describe('deepen next 6 shallow tools (24 Dec 2026, batch b)', () => {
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
      expect(flat, slug).not.toContain('ব্রাউজার ছাড়ে না');
    }
  });

  it('related-tool links point at the true neighbours', () => {
    expect(toolBySlug('text-to-binary-converter')?.relatedSlugs).toContain('binary-to-text-converter');
    expect(toolBySlug('binary-to-text-converter')?.relatedSlugs).toContain('text-to-binary-converter');
    expect(toolBySlug('volume-converter')?.relatedSlugs).toContain('cooking-measurement-converter');
    expect(toolBySlug('data-storage-converter')?.relatedSlugs).toContain('data-transfer-speed-converter');
    expect(toolBySlug('sql-formatter')?.relatedSlugs).toContain('json-formatter');
    expect(toolBySlug('emoji-picker')?.relatedSlugs).toContain('hashtag-generator');
    for (const slug of DEEP_SLUGS) {
      for (const rel of toolBySlug(slug)?.relatedSlugs ?? []) {
        expect(toolBySlug(rel), `${slug} -> ${rel}`).toBeTruthy();
      }
    }
  });

  it('worked examples match the engines', () => {
    // Volume: 11 units, US measures, litre-based factors.
    expect(VOLUME_UNITS).toHaveLength(11);
    expect(formatConverted(convertVolume(1, 'litre', 'cup') ?? NaN)).toBe('4.226757');
    expect(formatConverted(convertVolume(500, 'millilitre', 'cup') ?? NaN)).toBe('2.113379');
    expect(convertVolume(1, 'gallon', 'litre')).toBeCloseTo(3.78541, 10);
    expect(convertVolume(1, 'tablespoon', 'millilitre')).toBeCloseTo(14.7868, 10);
    expect(convertVolume(1, 'cubic-metre', 'litre')).toBe(1000);
    expect(convertVolume(-1, 'litre', 'cup')).toBeNull();

    // Data storage: decimal GB vs binary GiB, bits and bytes.
    expect(DATA_STORAGE_UNITS).toHaveLength(11);
    expect(convertDataStorage(1, 'gigabyte', 'megabyte')).toBe(1000);
    expect(convertDataStorage(1, 'gibibyte', 'megabyte')).toBeCloseTo(1073.741824, 10);
    expect(formatConverted(convertDataStorage(1, 'gigabyte', 'gibibyte') ?? NaN)).toBe('0.931323');
    expect(formatConverted(convertDataStorage(500, 'gigabyte', 'gibibyte') ?? NaN)).toBe('465.661287');
    expect(convertDataStorage(1, 'byte', 'bit')).toBe(8);
    expect(convertDataStorage(-1, 'gigabyte', 'megabyte')).toBeNull();

    // Text <-> binary: UTF-8 bytes in 8-bit groups, both directions.
    expect(textToBinary('Hi')).toBe('01001000 01101001');
    expect(textToBinary('A')).toBe('01000001');
    expect(textToBinary(' ')).toBe('00100000');
    expect(textToBinary('\n')).toBe('00001010');
    expect(textToBinary('অ')).toBe('11100000 10100110 10000101');
    expect(binaryToText('01001000 01101001')).toBe('Hi');
    expect(binaryToText('01001000,01101001')).toBe('Hi');
    expect(binaryToText('0100100001101001')).toBe('Hi');
    expect(binaryToText('০১০০১০০০ ০১১০১০০১')).toBe('Hi');
    expect(binaryToText('11100000 10100110 10000101')).toBe('অ');
    expect(binaryToText('1001000')).toBeNull();
    expect(binaryToText('11100000')).toBeNull();
    expect(binaryToText('')).toBe('');

    // SQL formatter: clause lines, commas split, strings intact.
    const example =
      "select id, name, age from students where age >= 18 and city = 'Dhaka' order by name limit 10;";
    expect(formatSql(example)).toBe(
      [
        'SELECT id,',
        'name,',
        'age',
        'FROM students',
        "WHERE age >= 18 AND city = 'Dhaka'",
        'ORDER BY name',
        'LIMIT 10;',
      ].join('\n'),
    );
    expect(formatSql("select * from t where name = 'select from'")).toContain("'select from'");
    expect(formatSql('select `order` from t')).toContain('`order`');
    expect(formatSql('')).toBe('');

    // Emoji picker: 8 categories, 239 distinct, English keyword search.
    expect(EMOJI_CATEGORIES).toHaveLength(8);
    const all = EMOJI_CATEGORIES.flatMap((c) => c.emojis);
    expect(all).toHaveLength(240);
    expect(new Set(all).size).toBe(239);
    expect(searchEmojis('bangladesh')).toEqual(['🇧🇩']);
    expect(searchEmojis('lov')).toEqual(searchEmojis('love'));
    expect(searchEmojis('eid')).toContain('🕌');
    expect(searchEmojis('ভালোবাসা')).toEqual([]);
  });
});
