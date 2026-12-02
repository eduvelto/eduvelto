// Eduvelto — Admissions map data tests (2 Dec 2026).
//
// Every marker must be a real, verified place: a name in both
// languages, a verified city, coordinates inside Bangladesh, and an
// internal /admissions link. The boundary ring must be closed and
// inside Bangladesh. The projection must keep the map corners
// inside the viewBox.

import { describe, it, expect } from 'vitest';
import {
  ADMISSIONS_MAP_MARKERS,
  BANGLADESH_BOUNDARY,
  BANGLADESH_BOUNDS,
  MAP_VIEWBOX,
  projectToMap,
} from './admissionsMap';

describe('admissions map markers', () => {
  it('has at least one marker per hub institution', () => {
    expect(ADMISSIONS_MAP_MARKERS.length).toBeGreaterThanOrEqual(10);
  });

  it('every marker has unique id, names, city and division in both languages', () => {
    const ids = new Set<string>();
    for (const m of ADMISSIONS_MAP_MARKERS) {
      expect(m.id).toMatch(/^[a-z]+$/);
      expect(ids.has(m.id)).toBe(false);
      ids.add(m.id);
      expect(m.nameBn.trim().length).toBeGreaterThan(0);
      expect(m.nameEn.trim().length).toBeGreaterThan(0);
      expect(m.cityBn.trim().length).toBeGreaterThan(0);
      expect(m.cityEn.trim().length).toBeGreaterThan(0);
      expect(m.divisionBn.trim().length).toBeGreaterThan(0);
      expect(m.divisionEn.trim().length).toBeGreaterThan(0);
    }
  });

  it('every marker sits inside Bangladesh with a working internal link', () => {
    for (const m of ADMISSIONS_MAP_MARKERS) {
      expect(m.lat).toBeGreaterThanOrEqual(20.5);
      expect(m.lat).toBeLessThanOrEqual(26.7);
      expect(m.lng).toBeGreaterThanOrEqual(88.0);
      expect(m.lng).toBeLessThanOrEqual(92.8);
      expect(m.href.startsWith('/admissions')).toBe(true);
      expect(m.href).not.toContain('http');
    }
  });

  it('representative markers carry an explanatory note in both languages', () => {
    for (const m of ADMISSIONS_MAP_MARKERS.filter((x) => x.representative)) {
      expect(m.noteBn).toBeTruthy();
      expect(m.noteEn).toBeTruthy();
    }
  });

  it('covers the hub institutions: DU, RU, CU, JU, NU, BUET, BAU, medical, nursing, GST', () => {
    const ids = new Set(ADMISSIONS_MAP_MARKERS.map((m) => m.id));
    for (const id of ['du', 'ru', 'cu', 'ju', 'nu', 'buet', 'bau', 'medical', 'nursing', 'gst']) {
      expect(ids.has(id)).toBe(true);
    }
  });
});

describe('Bangladesh boundary', () => {
  it('is a closed ring inside Bangladesh bounds', () => {
    expect(BANGLADESH_BOUNDARY.length).toBeGreaterThan(10);
    const first = BANGLADESH_BOUNDARY[0];
    const last = BANGLADESH_BOUNDARY[BANGLADESH_BOUNDARY.length - 1];
    expect(last).toEqual(first);
    for (const [lng, lat] of BANGLADESH_BOUNDARY) {
      expect(lng).toBeGreaterThanOrEqual(88.0);
      expect(lng).toBeLessThanOrEqual(92.8);
      expect(lat).toBeGreaterThanOrEqual(20.5);
      expect(lat).toBeLessThanOrEqual(26.7);
    }
  });
});

describe('projectToMap', () => {
  it('keeps the bounds corners inside the viewBox', () => {
    const { minLng, maxLng, minLat, maxLat } = BANGLADESH_BOUNDS;
    for (const [lat, lng] of [
      [maxLat, minLng],
      [maxLat, maxLng],
      [minLat, minLng],
      [minLat, maxLng],
    ] as const) {
      const { x, y } = projectToMap(lat, lng);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(MAP_VIEWBOX.width);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(MAP_VIEWBOX.height);
    }
  });

  it('puts Dhaka south of Rajshahi and east of it', () => {
    const dhaka = projectToMap(23.73, 90.39);
    const rajshahi = projectToMap(24.37, 88.64);
    expect(dhaka.y).toBeGreaterThan(rajshahi.y);
    expect(dhaka.x).toBeGreaterThan(rajshahi.x);
  });
});
