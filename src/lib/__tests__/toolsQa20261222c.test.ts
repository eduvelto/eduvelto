// Eduvelto — tools QA batch guards (22 Dec 2026, lane fast3-tools).
// Remaining English-guide "taka" audit (133 occurrences): 50 in
// generic (worldwide) tools were neutralised — numbers and defaults
// unchanged, no dollar claim added because the spec-driven UI still
// labels amounts with ৳ in both languages (compute is
// language-agnostic, so a $ guide would contradict the result).
// The 83 that remain sit in 28 Bangladesh-specific guides (bKash,
// sanchayapatra, pension, remittance, fitra, cash denominations…),
// taka-or-dollar choice tools, Tk-sign PDF notes and one Bangla-digit
// sample — those correctly keep taka in English.
import { describe, expect, it } from 'vitest';
import { TOOL_GUIDE_SECTIONS } from '../toolsGuides';
import { TOOLS_META } from '../toolsMeta';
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

// Generic tools fixed in this batch: no "taka" word left in the
// English guide.
const GENERIC_FIXED = [
  'youtube-money-calculator',
  'adsense-revenue-calculator',
  'sip-calculator',
  'bike-loan-emi-calculator',
  'credit-card-emi-calculator',
  'depreciation-calculator',
  'dividend-yield-calculator',
  'gold-loan-calculator',
  'loan-affordability-calculator',
  'personal-loan-emi-calculator',
  'rent-increase-calculator',
  'smoking-cost-calculator',
  'wedding-budget-planner',
  'rent-vs-buy-calculator',
  'child-education-fund-calculator',
  'real-salary-increase-calculator',
  'retirement-corpus-calculator',
  'education-loan-emi-calculator',
  'salary-growth-projector',
  'shared-electricity-bill-splitter',
  'corrugated-tin-sheet-calculator',
];

describe('tools QA 20261222c (fast3)', () => {
  it('generic English guides in this batch contain no taka word', () => {
    for (const slug of GENERIC_FIXED) {
      expect(enText(slug), slug).not.toBe('');
      expect(enText(slug), slug).not.toMatch(/\btaka\b/i);
    }
  });

  it('worked-example numbers and defaults are unchanged', () => {
    expect(enText('wedding-budget-planner')).toContain('660,000');
    expect(enText('rent-vs-buy-calculator')).toContain('44,043.45');
    expect(enText('child-education-fund-calculator')).toContain('215,892.5');
    expect(enText('real-salary-increase-calculator')).toContain('50,925.93');
    expect(enText('real-salary-increase-calculator')).toContain("today's money");
    expect(enText('youtube-money-calculator')).toContain(
      'Are earnings shown in dollars?',
    );
  });

  it('Bangladesh-specific English guides keep taka', () => {
    for (const slug of [
      'bkash-nagad-calculator',
      'sanchayapatra-calculator',
      'currency-remittance-calculator',
      'fitra-calculator',
      'cash-note-counter',
      'mess-meal-rate-calculator',
    ]) {
      expect(enText(slug), slug).toMatch(/\btaka\b/i);
    }
  });

  it('related-tool links resolve, with no self or duplicate links', () => {
    const slugs = new Set(TOOLS_META.map((tool) => tool.slug));
    expect(slugs.size).toBe(TOOLS_META.length);
    for (const tool of TOOLS_META) {
      expect(tool.relatedSlugs.length, tool.slug).toBeGreaterThan(0);
      expect(new Set(tool.relatedSlugs).size, tool.slug).toBe(
        tool.relatedSlugs.length,
      );
      for (const related of tool.relatedSlugs) {
        expect(slugs.has(related), `${tool.slug} -> ${related}`).toBe(true);
        expect(related, tool.slug).not.toBe(tool.slug);
      }
    }
  });

  it('decrypt-text FAQ is phrased as a question', () => {
    const faqs = TOOL_DETAILS['decrypt-text']?.faqs ?? [];
    expect(faqs.length).toBeGreaterThan(0);
    for (const faq of faqs) expect(faq.qEn.trim().endsWith('?')).toBe(true);
    expect(TOOL_DETAILS['decrypt-text']?.aboutEn).toContain(
      'A wrong password is reported clearly.',
    );
  });
});
