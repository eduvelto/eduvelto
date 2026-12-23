// SEO/thin lane 4 (23 Dec 2026): the next 12 borderline tool pages by
// detail-section word count (prayer-times was lowest at bn 157 / en 178)
// were deepened bn+en with worked examples, use-case notes, two extra
// tool-specific FAQs each and internal links to related tools. Floors
// pinned here: every treated tool's detail sections are 300+ words in
// BOTH languages. Tools still in the 200-299 detail band render 300+
// main-content words with their guide sections; lifting those is a
// later lane, not silently claimed here.
import { describe, expect, it } from 'vitest';
import { TOOL_DETAILS, type ToolDetails } from '../toolsMetaDetails';

const TREATED = [
  'prayer-times',
  'excel-to-json',
  'bcs-marks-calculator',
  'text-repeater',
  'type-scale-generator',
  'http-status-codes',
  'csv-remove-duplicates',
  'bangla-date-converter',
  'css-clamp-generator',
  'xml-to-json',
  'json-diff',
  'zakat-calculator',
];

function detailWords(d: ToolDetails, lang: 'bn' | 'en'): number {
  const parts = lang === 'bn'
    ? [d.aboutBn ?? '', d.whatItDoesBn ?? '', ...(d.howToStepsBn ?? []), ...(d.whyBn ?? []),
       ...(d.faqs ?? []).flatMap((f) => [f.qBn, f.aBn])]
    : [d.aboutEn ?? '', d.whatItDoesEn ?? '', ...(d.howToStepsEn ?? []), ...(d.whyEn ?? []),
       ...(d.faqs ?? []).flatMap((f) => [f.qEn, f.aEn])];
  return parts.join(' ').split(/\s+/).filter(Boolean).length;
}

describe('seo thin lane4 detail floors', () => {
  it('every treated tool is 300+ detail words in both languages', () => {
    for (const slug of TREATED) {
      const details = TOOL_DETAILS[slug];
      expect(details, slug).toBeDefined();
      for (const lang of ['bn', 'en'] as const) {
        const words = detailWords(details, lang);
        expect(words, `${slug} ${lang} words (${words})`).toBeGreaterThanOrEqual(300);
      }
      expect(details.faqs?.length ?? 0, `${slug} faq count`).toBeLessThanOrEqual(6);
      const questions = (details.faqs ?? []).map((f) => f.qEn);
      expect(new Set(questions).size, `${slug} duplicate faq`).toBe(questions.length);
    }
  });
});
