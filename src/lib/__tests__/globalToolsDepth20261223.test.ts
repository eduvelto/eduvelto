// Eduvelto — global-tools depth vs TinyWow/iLovePDF (23 Dec 2026).
//
// The popular 24 already carry deep records; this batch deepens the
// next global tier that was shallow or missing a record entirely:
// pdf-page-remover (guide link only), png-to-jpg and pdf-to-excel
// (2 FAQs), json-formatter, password-generator and
// currency-converter (no record). Claims were checked against each
// tool UI/engine; no details FAQ repeats a structured-guide FAQ.
import { describe, expect, it } from 'vitest';
import { TOOL_DETAILS } from '../toolsMetaDetails';
import { toolGuideSectionsBySlug } from '../toolsGuides';
import { ORGANIZATION_JSON_LD } from '../seo';

const DEEP_SLUGS = [
  'pdf-page-remover',
  'png-to-jpg',
  'pdf-to-excel',
  'json-formatter',
  'password-generator',
  'currency-converter',
];

describe('global tools depth (23 Dec 2026)', () => {
  it('each of the 6 has 5 bilingual FAQs, topics and a deep what-it-does', () => {
    for (const slug of DEEP_SLUGS) {
      const d = TOOL_DETAILS[slug];
      expect(d, slug).toBeTruthy();
      expect(d.faqs, slug).toHaveLength(5);
      for (const f of d.faqs ?? []) {
        expect(f.qBn.length, slug).toBeGreaterThan(0);
        expect(f.qEn.length, slug).toBeGreaterThan(0);
        expect(f.aBn.length, slug).toBeGreaterThan(20);
        expect(f.aEn.length, slug).toBeGreaterThan(20);
      }
      expect(d.topicsBn?.length, slug).toBeGreaterThanOrEqual(4);
      expect(d.topicsEn?.length, slug).toBeGreaterThanOrEqual(4);
      expect((d.whatItDoesEn ?? '').length, slug).toBeGreaterThan(400);
      expect((d.whatItDoesBn ?? '').length, slug).toBeGreaterThan(300);
      expect(d.howToStepsBn?.length, slug).toBe(d.howToStepsEn?.length);
      expect(d.whyBn?.length, slug).toBe(d.whyEn?.length);
    }
  });

  it('no details FAQ repeats a structured-guide FAQ question', () => {
    for (const slug of DEEP_SLUGS) {
      const guide = toolGuideSectionsBySlug(slug);
      expect(guide, slug).toBeTruthy();
      const guideQs = new Set([
        ...(guide?.bn.faq.map((f) => f.q) ?? []),
        ...(guide?.en.faq.map((f) => f.q) ?? []),
      ]);
      for (const f of TOOL_DETAILS[slug].faqs ?? []) {
        expect(guideQs.has(f.qBn), `${slug}: ${f.qBn}`).toBe(false);
        expect(guideQs.has(f.qEn), `${slug}: ${f.qEn}`).toBe(false);
      }
    }
  });

  it('currency copy never claims a fetched or live rate', () => {
    const d = TOOL_DETAILS['currency-converter'];
    const flat = JSON.stringify(d).toLowerCase();
    expect(flat).toContain('no rates fetched');
    expect(flat).not.toContain('live rate');
    expect(flat).not.toContain('real-time rate');
  });

  it('Organization schema names the global tools, not only BD education', () => {
    const org = ORGANIZATION_JSON_LD as unknown as Record<string, unknown>;
    const knows = org['knowsAbout'] as string[];
    expect(knows).toContain('Free online tools');
    expect(knows).toContain('PDF tools');
    expect(String(org['description'])).toContain('online tools for everyone');
    // Honest scope kept: education detail and areaServed unchanged.
    expect(String(org['description'])).toContain('Class 9');
    expect((org['areaServed'] as Record<string, unknown>)['name']).toBe('Bangladesh');
  });
});
