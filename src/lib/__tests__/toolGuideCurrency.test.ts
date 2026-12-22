// Eduvelto — tool guide currency guard (22 Dec 2026, live batch 4).
//
// English guides for generic (worldwide) tools must price their
// worked examples in dollars, not taka — the en pages are the
// global-facing version. Bangladesh-specific tools (BD tax slabs,
// BPC fuel prices, sanchayapatra, passport/licence fees, …) keep ৳
// in English too, because the amounts really are taka; those slugs
// are the allowlist below. Bangla guides are untouched by this rule.
import { describe, expect, it } from 'vitest';
import { TOOL_GUIDE_SECTIONS, TOOLS_GUIDES } from '../toolsGuides';

const TAKA = '৳';

// Bangladesh-specific guides whose English text correctly uses ৳.
const TAKA_ALLOWLIST = new Set([
  'electricity-bill-calculator',
  'fuel-cost-calculator',
  'land-tax-calculator',
  'salary-net-pay-calculator',
  'sanchayapatra-calculator',
  'gas-bill-calculator',
  'e-passport-fee-calculator',
  'income-tax-rebate-calculator',
  'vehicle-tax-calculator',
  'driving-licence-fee-calculator',
  'zakat-calculator',
  'festival-bonus-calculator',
  'gratuity-calculator',
  'provident-fund-calculator',
  'overtime-pay-calculator',
  'house-rent-allowance-calculator',
  'leave-encashment-calculator',
  'currency-remittance-calculator',
  'bazar-budget-calculator',
  'mobile-recharge-calculator',
  'bus-fare-calculator',
  'tuition-fee-calculator',
]);

function enText(slug: string): string {
  const sections = TOOL_GUIDE_SECTIONS[slug];
  if (sections) {
    const en = sections.en;
    return [
      en.title,
      en.intro,
      ...en.howTo,
      en.formula,
      en.example,
      ...en.faq.flatMap((item) => [item.q, item.a]),
    ].join('\n');
  }
  return TOOLS_GUIDES[slug]?.guideEn ?? '';
}

describe('tool guide English currency', () => {
  it('generic English guides contain no taka sign (allowlist excluded)', () => {
    const slugs = new Set([
      ...Object.keys(TOOL_GUIDE_SECTIONS),
      ...Object.keys(TOOLS_GUIDES),
    ]);
    const offenders = [...slugs].filter(
      (slug) => !TAKA_ALLOWLIST.has(slug) && enText(slug).includes(TAKA),
    );
    expect(offenders).toEqual([]);
  });

  it('allowlist slugs all still exist (no stale entries)', () => {
    for (const slug of TAKA_ALLOWLIST) {
      expect(TOOL_GUIDE_SECTIONS, slug).toHaveProperty(slug);
    }
  });

  it('generic worked examples now price in dollars, numbers unchanged', () => {
    expect(enText('profit-margin-calculator')).toContain('$800');
    expect(enText('profit-margin-calculator')).toContain('$1,000');
    expect(enText('loan-emi-calculator')).toContain('$100,000');
  });

  it('Bangladesh-specific English guides keep taka', () => {
    expect(enText('electricity-bill-calculator')).toContain(TAKA);
    expect(enText('sanchayapatra-calculator')).toContain(TAKA);
  });
});
