// Phase 3.5/3.6 batch 4 slice C (18 Dec 2026): content/SEO/branding
// guards — retired slogan stays retired everywhere (incl. the static
// offline page), nav links point at canonical URLs (no redirect hop),
// and dated-rate source notes keep their honest unverified markings.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const read = (rel: string) =>
  readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

describe('retired slogan', () => {
  it('offline page carries the current tagline, not the retired slogan', () => {
    const offline = read('../../../public/offline.html');
    expect(offline).not.toContain('শেখো, এগিয়ে যাও, স্বপ্ন গড়ো');
    expect(offline).not.toContain('Learn, Grow, Achieve');
    expect(offline).toContain('Smart Tools &amp; Learning Hub for Everyone');
  });

  it('README carries no browser-processing claim or stale public counts', () => {
    const readme = read('../../../README.md');
    expect(readme).not.toContain('process everything in your browser');
    expect(readme).not.toContain('never uploaded');
    expect(readme).not.toContain('267 free');
    expect(readme).not.toContain('609 books');
  });
});

describe('canonical nav links', () => {
  it.each([
    '../../components/HeaderNav.tsx',
    '../../components/BottomNav.tsx',
  ])('%s links privacy-policy directly, not the /privacy redirect', (rel) => {
    const src = read(rel);
    expect(src).not.toContain("to: '/privacy',");
    expect(src).toContain("to: '/privacy-policy',");
  });
});

describe('dated-rate source markings', () => {
  it('mobile recharge marks the reported 2025 duty as unconfirmed', () => {
    const spec = read('../tools/specs/mobileRechargeCalculator.ts');
    expect(spec).toContain('has not yet been confirmed against an official NBR notice');
    expect(spec).toContain('অফিসিয়াল NBR বিজ্ঞপ্তির সঙ্গে মিলিয়ে নিশ্চিত করা হয়নি');
  });

  it('e-passport tool names its official source in the UI note', () => {
    const tool = read('../../pages/tools/EPassportFeeCalculatorTool.tsx');
    expect(tool).toContain('Source: Department of Immigration & Passports fee table (epassport.gov.bd)');
    expect(tool).toContain('উৎস: ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তর (epassport.gov.bd)');
  });

  it('festival bonus tells users to check current rules', () => {
    const spec = read('../tools/specs/festivalBonusCalculator.ts');
    expect(spec).toContain('check the current rules and your workplace policy');
  });
});
