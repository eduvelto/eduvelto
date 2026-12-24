// Eduvelto — deepen next 6 zero-content tools bn+en (24 Dec 2026, batch c).
//
// On main 1537a955, 70 of 644 registry tools were in the lane's
// zero-content cohort: no TOOL_DETAILS record, so their About /
// What-it-does / How-to / Why / FAQ sections fell back to the shell.
// 18 of those 70
// were already deepened on the unmerged 23/24 Dec batches, leaving 52.
// This batch takes the next 6 untouched tools in registry order:
// random-word-generator, zalgo-text-generator, small-text-generator,
// prefix-suffix-adder, list-to-csv-converter, ascii-art-generator.
// Claims were checked against each tool UI and the textTools engine:
// word draw sizes/no-repeat-in-set, Zalgo mark counts per intensity and
// deterministic output, small-text q/Q gap and Bangla digits,
// prefix/suffix blank-line handling, CSV quoting/formula guard/
// unclosed-quote refusal, and the ASCII font coverage/blank blocks.
// No browser-processing or no-upload claim is made in the new copy.
import { describe, expect, it } from 'vitest';
import { TOOL_DETAILS } from '../toolsMetaDetails';
import { TOOLS_META, toolBySlug } from '../toolsMeta';
import {
  pickRandomWords,
  zalgoText,
  smallText,
  addPrefixSuffix,
  listToCsv,
  csvToList,
  asciiArt,
  ASCII_ART_COVERED,
} from '../tools/textTools';

const DEEP_SLUGS = [
  'random-word-generator',
  'zalgo-text-generator',
  'small-text-generator',
  'prefix-suffix-adder',
  'list-to-csv-converter',
  'ascii-art-generator',
];

describe('deepen next 6 zero-content tools (24 Dec 2026, batch c)', () => {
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

  it('related-tool links resolve to real neighbours', () => {
    expect(toolBySlug('random-word-generator')?.relatedSlugs).toContain('dictionary');
    expect(toolBySlug('list-to-csv-converter')?.relatedSlugs).toContain('json-to-csv');
    for (const slug of DEEP_SLUGS) {
      for (const rel of toolBySlug(slug)?.relatedSlugs ?? []) {
        expect(toolBySlug(rel), `${slug} -> ${rel}`).toBeTruthy();
      }
    }
  });

  it('registry stays 644 and details records are 209 after wave-2 integration', () => {
    expect(TOOLS_META).toHaveLength(644);
    expect(Object.keys(TOOL_DETAILS)).toHaveLength(209);
    const noDetails = TOOLS_META.filter((t) => !TOOL_DETAILS[t.slug]);
    expect(noDetails).toHaveLength(435);
    for (const slug of DEEP_SLUGS) {
      expect(noDetails.map((t) => t.slug)).not.toContain(slug);
    }
  });

  it('engine examples in the copy are true', () => {
    // Random words: capped at 20, no repeat within one draw.
    const draw = pickRandomWords(100);
    expect(draw).toHaveLength(20);
    expect(new Set(draw.map((w) => w.word)).size).toBe(20);
    expect(pickRandomWords(0)).toEqual([]);

    // Zalgo: light = 2 marks/char, medium = 5, heavy = 10; spaces bare;
    // deterministic; Bangla grapheme kept together.
    expect(zalgoText('ab', 'light')).toHaveLength(2 + 2 * 2);
    expect(zalgoText('ab', 'medium')).toHaveLength(2 + 2 * 5);
    expect(zalgoText('ab', 'heavy')).toHaveLength(2 + 2 * 10);
    expect(zalgoText('a b', 'light')).toContain(' ');
    expect(zalgoText('Hello', 'medium')).toBe(zalgoText('Hello', 'medium'));
    expect(zalgoText('কি', 'medium').startsWith('কি')).toBe(true);

    // Small text: headline example, q/Q gap, Bangla digits, formula.
    expect(smallText('Hello 123')).toBe('ᴴᵉˡˡᵒ ¹²³');
    expect(smallText('qQ')).toBe('qQ');
    expect(smallText('২০২৬')).toBe('²⁰²⁶');
    expect(smallText('x2')).toBe('ˣ²');

    // Prefix/suffix: worked example, blank lines, trailing newline.
    expect(addPrefixSuffix('apple\nbanana\nmango', '- ', ',')).toBe(
      '- apple,\n- banana,\n- mango,',
    );
    expect(addPrefixSuffix('a\n\nb', '- ', '')).toBe('- a\n- \n- b');
    expect(addPrefixSuffix('a\n\nb', '- ', '', { skipBlankLines: true })).toBe('- a\n\n- b');
    expect(addPrefixSuffix('a\n', '- ', '')).toBe('- a');

    // List/CSV: joining, quoting, formula guard, reverse, bad quote.
    expect(listToCsv('apple\nbanana\nmango')).toBe('apple,banana,mango');
    expect(listToCsv('Dhaka, Bangladesh\nKhulna')).toBe('"Dhaka, Bangladesh",Khulna');
    expect(listToCsv('=SUM(A1)\n-5')).toBe("'=SUM(A1),-5");
    expect(csvToList('"Dhaka, Bangladesh",Khulna')).toEqual(['Dhaka, Bangladesh', 'Khulna']);
    expect(csvToList('"unclosed')).toBeNull();

    // ASCII art: 5 rows, lowercase = uppercase, Bangla digit, blank block.
    expect(asciiArt('HI').split('\n')).toHaveLength(5);
    expect(asciiArt('hi')).toBe(asciiArt('HI'));
    expect(asciiArt('৫')).toBe(asciiArt('5'));
    expect(asciiArt('ক').split('\n').every((row) => row.trim() === '')).toBe(true);
    expect(ASCII_ART_COVERED).toContain('A–Z, 0–9');
  });
});
