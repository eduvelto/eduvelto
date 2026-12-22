// Eduvelto — tools QA batch guards (22 Dec 2026, lane tools-qa-20261222b).
// The earlier currency guard covered the ৳ sign only; the word "taka"
// still leaked into generic English guides whose examples already
// price in dollars. These guards pin the batch fixed in this lane:
// generic guides price in dollars, Bangladesh-specific guides keep
// taka, and two lowercase sentence starts stay capitalised.
import { describe, expect, it } from 'vitest';
import { TOOL_GUIDE_SECTIONS } from '../toolsGuides';
import { toolBySlug } from '../toolsMeta';
import { TOOL_DETAILS } from '../toolsMetaDetails';

function enText(slug: string): string {
  const en = TOOL_GUIDE_SECTIONS[slug]?.en;
  if (!en) return '';
  return [
    en.title,
    en.intro,
    ...en.howTo,
    en.formula,
    en.example,
    ...en.faq.flatMap((item) => [item.q, item.a]),
  ].join('\n');
}

// Generic (worldwide) tools fixed in this batch: no "taka" word left
// in the English guide, examples priced with $ and numbers unchanged.
const GENERIC_FIXED = [
  'tip-calculator',
  'number-to-words-converter',
  'simple-interest-calculator',
  'savings-goal-calculator',
  'loan-emi-calculator',
  'proportion-calculator',
  'roi-calculator',
  'gst-calculator',
  'down-payment-calculator',
  'auto-loan-calculator',
  'inflation-calculator',
  'cpm-calculator',
  'unit-price-comparison-calculator',
  'pdf-page-counter',
  'library-fine-calculator',
  'receipt-maker',
  'rent-receipt-generator',
];

describe('tools QA 20261222b', () => {
  it('generic English guides in this batch contain no taka word', () => {
    for (const slug of GENERIC_FIXED) {
      expect(enText(slug), slug).not.toMatch(/\btaka\b/i);
      expect(enText(slug), slug).not.toMatch(/\bpaisa\b/i);
    }
  });

  it('worked examples price in dollars, numbers unchanged', () => {
    expect(enText('tip-calculator')).toContain('$2,200');
    expect(enText('roi-calculator')).toContain('$10,000');
    expect(enText('library-fine-calculator')).toContain('$50');
    expect(enText('receipt-maker')).toContain('$5,000');
  });

  it('Bangladesh-specific English guides keep taka', () => {
    expect(enText('bkash-nagad-calculator')).toMatch(/\btaka\b/i);
    expect(enText('sanchayapatra-calculator')).toContain('৳');
  });

  it('pdf-to-word carries an SEO title suffix like its PDF siblings', () => {
    const tool = toolBySlug('pdf-to-word');
    expect(tool?.seoTitleEn).toBe('PDF to Word Converter Online — Free');
    expect(tool?.seoTitleBn).toContain('ওয়ার্ড');
    // Display title/crumb unchanged (no URL or index churn).
    expect(tool?.titleEn).toBe('PDF to Word');
  });

  it('word-counter FAQ and extract-zip about have no lowercase sentence start', () => {
    const wc = TOOL_DETAILS['word-counter']?.faqs ?? [];
    for (const faq of wc) expect(faq.aEn).not.toMatch(/\. [a-z]/);
    expect(TOOL_DETAILS['extract-zip']?.aboutEn).toContain('Each file is checked');
  });
});
