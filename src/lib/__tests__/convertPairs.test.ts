// Eduvelto — converter pair pages tests (28 Nov 2026).
//
// (a) every CONVERT_PAIRS slug parses back to its pair;
// (b) exact total count 244 with per-category counts;
// (c) convertUnit round-trip for every pair (there and back ≈
//     original within 1e-9 relative);
// (d) the prerender derivation matches the runtime SITEMAP list
//     exactly (same registry, same order — getConvertPairPaths
//     regex-parses src/lib/lifeConverters.ts, incl. the
//     SITEMAP_FROM_UNITS tier sets); the sitemap lists 74 pairs,
//     the route still renders all 244.
// (e) temperature spot checks.
// Plus: unknown slugs (incl. currency pairs — deliberately never
// built, see convertPairs.ts) parse to null, and relatedPairs
// stays same-category, shared-unit, ≤ 8.

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  CONVERT_ENRICHMENT_BY_SLUG,
  CONVERT_PAIRS,
  CONVERT_PAIR_COUNTS,
  SITEMAP_PAIRS,
  UNIT_SLUG_ALIASES,
  parseConvertPair,
  relatedPairs,
  resolveConvertPairSlug,
} from '../convertPairs';
import { SITEMAP_FROM_UNITS, convertUnit, unitsForCategory } from '../lifeConverters';
import { getAllConvertPairPaths, getConvertPairPaths } from '../../../scripts/prerender.mjs';
import { isKnownRoute, isNoindexPath, resolveConvertPairEdge } from '../../../functions/[[path]].js';

describe('CONVERT_PAIRS', () => {
  it('has the exact expected total and per-category counts', () => {
    expect(CONVERT_PAIRS).toHaveLength(244);
    expect(CONVERT_PAIR_COUNTS).toEqual({
      length: 56,
      weight: 72,
      temperature: 6,
      volume: 42,
      area: 56,
      speed: 12,
    });
  });

  it('every slug is unique and parses back to its pair', () => {
    const slugs = CONVERT_PAIRS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const pair of CONVERT_PAIRS) {
      expect(parseConvertPair(pair.slug)).toEqual(pair);
    }
  });

  it('round-trips every pair within 1e-9 relative', () => {
    for (const pair of CONVERT_PAIRS) {
      const there = convertUnit(pair.category, 7.5, pair.from, pair.to);
      expect(there).not.toBeNull();
      const back = convertUnit(pair.category, there as number, pair.to, pair.from);
      expect(back).not.toBeNull();
      expect(Math.abs((back as number) - 7.5) / 7.5).toBeLessThan(1e-9);
    }
  });

  it('temperature spot checks', () => {
    expect(convertUnit('temperature', 0, 'c', 'f')).toBeCloseTo(32, 9);
    expect(convertUnit('temperature', 100, 'c', 'f')).toBeCloseTo(212, 9);
    expect(convertUnit('temperature', 0, 'c', 'k')).toBeCloseTo(273.15, 9);
    expect(convertUnit('temperature', 32, 'f', 'c')).toBeCloseTo(0, 9);
  });

  it('speed factors are exact', () => {
    expect(convertUnit('speed', 1, 'kmh', 'ms')).toBeCloseTo(1 / 3.6, 12);
    expect(convertUnit('speed', 1, 'mph', 'ms')).toBeCloseTo(0.44704, 12);
    expect(convertUnit('speed', 1, 'knot', 'ms')).toBeCloseTo(0.514444, 12);
    expect(convertUnit('speed', 3.6, 'kmh', 'ms')).toBeCloseTo(1, 12);
  });

  it('prerender derivation matches the runtime SITEMAP list exactly', () => {
    const source = readFileSync(join(process.cwd(), 'src', 'lib', 'lifeConverters.ts'), 'utf8');
    const paths = getConvertPairPaths(source);
    expect(paths).toHaveLength(74);
    expect(paths).toEqual(SITEMAP_PAIRS.map((p) => `/convert/${p.slug}`));
  });

  it('prerenders ALL 244 pairs; long-tail 92 noindex at the edge, unknown pairs 404 (accel-v7 lane2)', () => {
    const source = readFileSync(join(process.cwd(), 'src', 'lib', 'lifeConverters.ts'), 'utf8');
    const all = getAllConvertPairPaths(source);
    expect(all).toHaveLength(244);
    expect(new Set(all)).toEqual(new Set(CONVERT_PAIRS.map((p) => `/convert/${p.slug}`)));
    // Edge mirror agrees pair-for-pair with the runtime registry.
    for (const pair of CONVERT_PAIRS) {
      const edge = resolveConvertPairEdge(pair.slug);
      expect(edge).not.toBeNull();
      expect(edge!.sitemap).toBe(SITEMAP_PAIRS.some((p) => p.slug === pair.slug));
      expect(isKnownRoute(`/bn/convert/${pair.slug}`)).toBe(true);
      expect(isNoindexPath(`/bn/convert/${pair.slug}`)).toBe(!edge!.sitemap);
    }
    // Alias spellings stay known (client redirects to canonical).
    expect(isKnownRoute('/bn/convert/kilograms-to-pounds')).toBe(true);
    // Unknown / same-unit / currency pairs are NOT known routes.
    expect(isKnownRoute('/bn/convert/zzz-to-yyy')).toBe(false);
    expect(isKnownRoute('/bn/convert/kg-to-kg')).toBe(false);
    expect(isKnownRoute('/bn/convert/usd-to-bdt')).toBe(false);
    expect(isKnownRoute('/en/convert/mm-to-cm')).toBe(true);
    expect(isNoindexPath('/en/convert/mm-to-cm')).toBe(true);
    expect(isNoindexPath('/bn/convert/cm-to-mm')).toBe(true);
    expect(isNoindexPath('/bn/convert/kg-to-lb')).toBe(false);
  });

  it('sitemap subset: 74 enriched pairs, marquee pairs in', () => {
    expect(SITEMAP_PAIRS).toHaveLength(74);
    const counts: Record<string, number> = {};
    for (const p of SITEMAP_PAIRS) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
      expect(SITEMAP_FROM_UNITS[p.category]).toContain(p.from);
    }
    expect(counts).toEqual({ length: 18, weight: 16, volume: 12, area: 20, speed: 4, temperature: 4 });
    // Marquee pairs (owner's example + the most-searched conversions).
    for (const slug of [
      'kg-to-lb',
      'lb-to-kg',
      'kg-to-g',
      'm-to-ft',
      'ft-to-m',
      'km-to-mi',
      'mi-to-km',
      'cm-to-in',
      'in-to-cm',
      'c-to-f',
      'f-to-c',
      'c-to-k',
      'l-to-ml',
      'ml-to-l',
      'l-to-gal',
      'gal-to-l',
      'acre-to-decimal',
      'bigha-to-katha',
      'kmh-to-mph',
      'mph-to-kmh',
    ]) {
      expect(SITEMAP_PAIRS.some((p) => p.slug === slug)).toBe(true);
    }
    // Non-sitemap pairs still exist on the route (just not listed):
    // the dynamic /convert/:pair template renders all 244.
    expect(parseConvertPair('mg-to-g')).not.toBeNull();
    expect(SITEMAP_PAIRS.some((p) => p.slug === 'mg-to-g')).toBe(false);
    expect(parseConvertPair('mm-to-yd')).not.toBeNull();
    expect(SITEMAP_PAIRS.some((p) => p.slug === 'mm-to-yd')).toBe(false);
    expect(SITEMAP_PAIRS.length).toBeLessThan(CONVERT_PAIRS.length);
  });

  it('relatedPairs returns up to 8 same-category pairs sharing from or to', () => {
    const pair = parseConvertPair('kg-to-lb');
    expect(pair).not.toBeNull();
    const rel = relatedPairs(pair as NonNullable<typeof pair>);
    expect(rel.length).toBeGreaterThan(0);
    expect(rel.length).toBeLessThanOrEqual(8);
    for (const r of rel) {
      expect(r.category).toBe(pair?.category);
      expect(r.from === pair?.from || r.to === pair?.to).toBe(true);
      expect(r.slug).not.toBe(pair?.slug);
    }
  });

  it('rejects unknown, same-unit and currency slugs', () => {
    expect(parseConvertPair('')).toBeNull();
    expect(parseConvertPair('not-a-pair')).toBeNull();
    expect(parseConvertPair('kg-to-kg')).toBeNull();
    expect(parseConvertPair('kg-to-xyz')).toBeNull();
    // No currency pair pages: no live exchange-rate source.
    expect(parseConvertPair('usd-to-bdt')).toBeNull();
    expect(parseConvertPair('usd-to-inr')).toBeNull();
  });

  it('colloquial aliases resolve to the canonical pair (aliased: true)', () => {
    // Canonical slugs are not aliases.
    expect(resolveConvertPairSlug('kg-to-lb')).toEqual({ pair: parseConvertPair('kg-to-lb'), aliased: false });
    // The owner's example URL form.
    const lbs = resolveConvertPairSlug('kg-to-lbs');
    expect(lbs?.aliased).toBe(true);
    expect(lbs?.pair.slug).toBe('kg-to-lb');
    expect(resolveConvertPairSlug('feet-to-meters')?.pair.slug).toBe('ft-to-m');
    expect(resolveConvertPairSlug('miles-to-km')?.pair.slug).toBe('mi-to-km');
    expect(resolveConvertPairSlug('inches-to-cm')?.pair.slug).toBe('in-to-cm');
    expect(resolveConvertPairSlug('gallons-to-liters')?.pair.slug).toBe('gal-to-l');
    expect(resolveConvertPairSlug('pounds-to-kilograms')?.pair.slug).toBe('lb-to-kg');
    // Alias on one side + unknown unit on the other is still null,
    // and currency stays excluded even in alias form.
    expect(resolveConvertPairSlug('lbs-to-xyz')).toBeNull();
    expect(resolveConvertPairSlug('usd-to-lbs')).toBeNull();
    expect(resolveConvertPairSlug('lbs-to-lbs')).toBeNull();
  });

  it('every alias value is a real registry unit id', () => {
    const allIds = new Set(
      (['length', 'weight', 'volume', 'area', 'speed', 'temperature'] as const).flatMap((c) =>
        unitsForCategory(c).map((u) => u.id),
      ),
    );
    for (const [alias, id] of Object.entries(UNIT_SLUG_ALIASES)) {
      expect(allIds.has(id)).toBe(true);
      expect(alias).not.toBe(id);
    }
  });


  it('every registry unit has a usage profile and every category a practical note (22 Dec 2026 lane 1)', () => {
    // Convert pair pages were all under 300 main words in the
    // 22 Dec 2026 thin audit (74 sitemap pairs x bn/en). The page
    // now renders a factual usage profile for both units in the
    // pair, a per-category practical note, and a worked
    // self-check — guard that no registry unit lacks a profile.
    const page = readFileSync(join(process.cwd(), 'src/pages/ConvertPairPage.tsx'), 'utf8');
    const profiles = page.slice(page.indexOf('const UNIT_PROFILES'), page.indexOf('const CATEGORY_NOTES'));
    const allIds = (['length', 'weight', 'volume', 'area', 'speed', 'temperature'] as const).flatMap((c) =>
      unitsForCategory(c).map((u) => u.id),
    );
    expect(allIds.length).toBeGreaterThan(0);
    for (const id of allIds) {
      expect(profiles, id).toContain(`\n  ${id}: {`);
    }
    const notes = page.slice(page.indexOf('const CATEGORY_NOTES'), page.indexOf('export default function ConvertPairPage'));
    for (const category of ['length', 'weight', 'volume', 'area', 'speed', 'temperature']) {
      expect(notes, category).toContain(`\n  ${category}: {`);
    }
    expect(page).toContain('pair-units-title');
    expect(page).toContain('pair-check-title');
  });

  it('enriched pairs carry pair-specific examples, use notes and cautions (22 Dec 2026 lane 2)', () => {
    // Audit at HEAD 02d31a47: 61 of 74 sitemap pairs shared one
    // generic caution, all 74 second examples were the same
    // 'Another calculation gives...' sentence, 61 use notes shared
    // the 'fixed constants, not an estimate' template, and several
    // first examples used unrealistic values (a 0.05 m room, a
    // 250 in screen, 75 cups of flour). Lane 2 rewrites both
    // examples with realistic pair-specific situations, a specific
    // use note and a specific caution for every pair.
    const entries = [...CONVERT_ENRICHMENT_BY_SLUG.values()];
    expect(entries).toHaveLength(74);
    for (const field of ['cautionEn', 'cautionBn', 'useNoteEn', 'useNoteBn'] as const) {
      const values = entries.map((e) => e[field]);
      expect(new Set(values).size, field).toBe(values.length);
    }
    const scenariosEn = entries.flatMap((e) => e.examples.map((x) => x.scenarioEn));
    const scenariosBn = entries.flatMap((e) => e.examples.map((x) => x.scenarioBn));
    expect(new Set(scenariosEn).size).toBe(scenariosEn.length);
    expect(new Set(scenariosBn).size).toBe(scenariosBn.length);
    for (const e of entries) {
      expect(e.cautionEn.startsWith('Check both units'), e.slug).toBe(false);
      expect(e.useNoteEn.includes('fixed constants'), e.slug).toBe(false);
      for (const ex of e.examples) {
        expect(ex.scenarioEn.startsWith('Another calculation'), e.slug).toBe(false);
        // Work lines must be arithmetically correct (6 significant
        // digits, so allow rounding tolerance).
        const m = /^([0-9.]+) × ([0-9.]+) = ([0-9.]+) /.exec(ex.workEn);
        if (m) {
          const expected = Number(m[1]) * Number(m[2]);
          expect(Math.abs(Number(m[3]) - expected) / expected, e.slug).toBeLessThan(1e-4);
        } else {
          expect(ex.workEn, e.slug).toContain('Using ');
        }
      }
    }
  });
});
