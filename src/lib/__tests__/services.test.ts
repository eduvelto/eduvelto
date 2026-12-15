// Eduvelto Services hub ("সেবা") data invariants (3 Dec 2026).
//
// Every guide must carry real official links + verification date,
// resolve through the Pages Function matcher, and resolve to real
// SEO. The matcher slug set in functions/[[path]].js must stay in
// parity with this data file — asserted here through isKnownRoute
// behaviour, not by importing the (unexported) set. The hub lists
// the top searches, each separately, plus the one added emergency
// entry (999) which is not a top search. 5 Dec 2026 (owner order):
// the 10 entertainment searches (cricket/BPL/FIFA/Pakistan match,
// Shakib/Borbaad, Bachelor Point, songs, natok, movies, cartoons)
// were removed, so the hub holds 40 — ranks keep their original
// numbers (ordering only), hence the gaps.
import { describe, expect, it } from 'vitest';
import { isKnownRoute } from '../../../functions/[[path]].js';
import {
  SERVICE_EMERGENCY_EXTRA, SERVICE_GUIDES, SERVICE_HUB_ITEMS, SERVICE_ROUTES,
  serviceBySlug, servicePath,
} from '../services';
import { resolveRouteSeo } from '../seo';

describe('Eduvelto Services hub data', () => {
  it('lists all 40 top searches plus govt school admission, each separately, plus the 999 emergency entry', () => {
    expect(SERVICE_HUB_ITEMS.length).toBe(41);
    const ranks = SERVICE_HUB_ITEMS.map((s) => s.rank);
    expect(new Set(ranks).size).toBe(41);
    expect(Math.min(...ranks)).toBe(1);
    expect(Math.max(...ranks)).toBe(51);
    const names = SERVICE_HUB_ITEMS.map((s) => s.nameBn);
    expect(new Set(names).size).toBe(41);
    expect(SERVICE_EMERGENCY_EXTRA.rank).toBe(0);
    expect(SERVICE_EMERGENCY_EXTRA.category).toBe('emergency');
  });

  it('every hub entry has bn/en names + descriptions and a valid target', () => {
    for (const item of [...SERVICE_HUB_ITEMS, SERVICE_EMERGENCY_EXTRA]) {
      expect(item.nameBn.trim().length).toBeGreaterThan(0);
      expect(item.nameEn.trim().length).toBeGreaterThan(0);
      expect(item.descBn.trim().length).toBeGreaterThan(0);
      expect(item.descEn.trim().length).toBeGreaterThan(0);
      expect(['government', 'private', 'emergency']).toContain(item.category);
      expect(['guide', 'tool', 'internal', 'external']).toContain(item.kind);
      if (item.external) {
        expect(item.href).toMatch(/^https:\/\//);
      } else {
        expect(item.href).toMatch(/^\/(services|tools|sports|news|admissions)/);
      }
      if (item.kind === 'guide') {
        expect(serviceBySlug(item.href.replace('/services/', ''))).toBeDefined();
      }
    }
  });

  it('has 19 guides with unique slugs and resolves every route', () => {
    expect(SERVICE_GUIDES.length).toBe(19);
    const slugs = SERVICE_GUIDES.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(SERVICE_ROUTES).toContain('/services');
    for (const g of SERVICE_GUIDES) {
      expect(SERVICE_ROUTES).toContain(servicePath(g.slug));
      expect(serviceBySlug(g.slug)).toBe(g);
    }
    expect(serviceBySlug('no-such-service')).toBeUndefined();
  });

  it('every guide has steps, documents, fees, official links and a verification date', () => {
    for (const g of SERVICE_GUIDES) {
      expect(g.titleBn.trim().length).toBeGreaterThan(0);
      expect(g.titleEn.trim().length).toBeGreaterThan(0);
      expect(g.summaryBn.trim().length).toBeGreaterThan(0);
      expect(g.summaryEn.trim().length).toBeGreaterThan(0);
      expect(g.stepsBn.length).toBeGreaterThanOrEqual(3);
      expect(g.stepsEn.length).toBe(g.stepsBn.length);
      expect(g.documentsBn.length).toBeGreaterThanOrEqual(2);
      expect(g.documentsEn.length).toBe(g.documentsBn.length);
      expect(g.feesBn.length).toBeGreaterThanOrEqual(1);
      expect(g.feesEn.length).toBe(g.feesBn.length);
      expect(g.officialLinks.length).toBeGreaterThanOrEqual(1);
      for (const link of g.officialLinks) {
        expect(link.url).toMatch(/^https:\/\//);
        expect(link.labelBn.trim().length).toBeGreaterThan(0);
        expect(link.labelEn.trim().length).toBeGreaterThan(0);
      }
      expect(g.relatedTools.length).toBeGreaterThanOrEqual(1);
      expect(g.verifiedDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(g.verifiedDate))).toBe(false);
      expect(g.sourceNoteBn.trim().length).toBeGreaterThan(0);
      expect(g.sourceNoteEn.trim().length).toBeGreaterThan(0);
    }
  });

  it('every guide route is known to the Pages Function matcher (parity)', () => {
    expect(isKnownRoute('/bn/services')).toBe(true);
    expect(isKnownRoute('/en/services')).toBe(true);
    for (const g of SERVICE_GUIDES) {
      expect(isKnownRoute(`/bn${servicePath(g.slug)}`)).toBe(true);
      expect(isKnownRoute(`/en${servicePath(g.slug)}`)).toBe(true);
    }
    expect(isKnownRoute('/bn/services/no-such-service')).toBe(false);
  });

  it('every guide route resolves to real SEO', () => {
    const hubBn = resolveRouteSeo('/services', 'bn');
    expect(hubBn).not.toBeNull();
    expect(hubBn?.title).toContain('সেবা');
    for (const g of SERVICE_GUIDES) {
      const bn = resolveRouteSeo(servicePath(g.slug), 'bn');
      expect(bn).not.toBeNull();
      expect(bn?.title).toContain(g.titleBn);
      const en = resolveRouteSeo(servicePath(g.slug), 'en');
      expect(en).not.toBeNull();
      expect(en?.title).toContain(g.titleEn);
    }
    expect(resolveRouteSeo('/services/no-such-service', 'bn')).toBeNull();
  });

  it('never shows a count and never uses the forbidden label', () => {
    const text = JSON.stringify(SERVICE_GUIDES) + JSON.stringify(SERVICE_HUB_ITEMS);
    expect(text).not.toContain('যাচাইকৃত');
    expect(text).not.toContain('Verified');
  });
});
