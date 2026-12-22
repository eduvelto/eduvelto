// Thin-page reader-guide enrichment invariants (22 Dec 2026 lane 2):
// every news item and admission unit gets a substantive bn+en guide,
// with no invented dates/counts and no guarantee language.
import { describe, expect, it } from 'vitest';
import { NEWS_ITEMS } from '../news';
import { ADMISSION_STRUCTURE } from '../jobAdmissionPrep';
import {
  admissionUnitGuide,
  admissionsHubGuide,
  ckruetGuide,
  newsReaderGuide,
} from '../thinGuideEnrichment';

const words = (ps: string[]) => ps.join(' ').split(/\s+/).filter(Boolean).length;

describe('news reader guides', () => {
  it('every news item gets a substantive bn+en guide naming its own source', () => {
    for (const item of NEWS_ITEMS) {
      const g = newsReaderGuide(item);
      expect(words(g.paragraphsBn)).toBeGreaterThanOrEqual(110);
      expect(words(g.paragraphsEn)).toBeGreaterThanOrEqual(110);
      expect(g.paragraphsBn.join(' ')).toContain(item.sourceNameBn);
      expect(g.paragraphsEn.join(' ')).toContain(item.sourceNameEn);
      expect(g.paragraphsEn.join(' ')).toContain(item.verifiedDate);
    }
  });

  it('guides differ by category (not one boilerplate for all)', () => {
    const firstParas = new Set(
      NEWS_ITEMS.map((n) => newsReaderGuide(n).paragraphsEn[0]),
    );
    // 6 named categories + fallback present in the data set.
    expect(firstParas.size).toBeGreaterThanOrEqual(6);
  });
});

describe('admission guides', () => {
  it('every admission unit gets a substantive bn+en guide naming the unit', () => {
    let units = 0;
    for (const inst of ADMISSION_STRUCTURE) {
      for (const u of inst.units) {
        units += 1;
        const g = admissionUnitGuide(inst.slug, `${inst.bn} — ${u.bn}`, `${inst.en} — ${u.en}`);
        expect(words(g.paragraphsBn)).toBeGreaterThanOrEqual(90);
        expect(words(g.paragraphsEn)).toBeGreaterThanOrEqual(90);
        expect(g.paragraphsBn[0]).toContain(u.bn);
        expect(g.paragraphsEn[0]).toContain(u.en);
      }
    }
    expect(units).toBeGreaterThanOrEqual(15);
  });

  it('hub and CKRUET guides are substantive in both languages', () => {
    for (const g of [admissionsHubGuide(), ckruetGuide()]) {
      expect(words(g.paragraphsBn)).toBeGreaterThanOrEqual(90);
      expect(words(g.paragraphsEn)).toBeGreaterThanOrEqual(90);
    }
  });

  it('no guide promises an outcome', () => {
    const all = [
      ...NEWS_ITEMS.slice(0, 20).map((n) => newsReaderGuide(n).paragraphsEn.join(' ')),
      admissionsHubGuide().paragraphsEn.join(' '),
      ckruetGuide().paragraphsEn.join(' '),
    ].join(' ');
    expect(all.toLowerCase()).not.toContain('guarantee');
    expect(all).not.toContain('100%');
  });
});
