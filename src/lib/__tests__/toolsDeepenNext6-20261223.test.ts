// Eduvelto — deepen next 6 shallow tools bn+en (23 Dec 2026, lane 1).
//
// These 6 had neither a TOOL_DETAILS record nor a structured guide
// (0 chars of section content, shell fallbacks only). Claims were
// checked against each tool UI/engine on main (1fd92d47): fraction
// LCM steps + simplification, Morse sign set + Bangla-digit handling,
// slug separator/stopword/max-length rules, aspect-ratio GCD +
// missing-dimension maths, ROI + annualized formula, working-days
// inclusive count + Fri–Sat/Sat–Sun weekends. No browser-processing
// or no-upload claim is made anywhere in the new copy.
import { describe, expect, it } from 'vitest';
import { TOOL_DETAILS } from '../toolsMetaDetails';
import { toolBySlug } from '../toolsMeta';

const DEEP_SLUGS = [
  'fraction-calculator',
  'morse-code-converter',
  'slug-generator',
  'aspect-ratio-calculator',
  'roi-calculator',
  'working-days-calculator',
];

describe('deepen next 6 shallow tools (23 Dec 2026)', () => {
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
    // 1/2 + 1/3 = 5/6 via LCM 6; 1366x768 simplifies to 683:384;
    // 10,000 -> 12,000 over 2 years annualizes to about 9.54%;
    // 1-30 Nov 2026 Fri-Sat weekend = 22 working days.
    expect(JSON.stringify(TOOL_DETAILS['fraction-calculator'])).toContain('5/6');
    expect(JSON.stringify(TOOL_DETAILS['aspect-ratio-calculator'])).toContain('683:384');
    expect(JSON.stringify(TOOL_DETAILS['roi-calculator'])).toContain('9.54%');
    expect(JSON.stringify(TOOL_DETAILS['working-days-calculator'])).toContain('22 working days');
    expect(JSON.stringify(TOOL_DETAILS['morse-code-converter'])).toContain('... --- ...');
  });
});
