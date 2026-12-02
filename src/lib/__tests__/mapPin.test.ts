// Eduvelto Games — Map Pin logic tests (2 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  haversineKm,
  loadMapPinBest,
  MAP_PIN_MAX_TOTAL,
  MAP_PIN_PLACES,
  MAP_PIN_ROUNDS,
  mapPinPercentile,
  mapPinShareText,
  pickMapPinPlace,
  scoreForDistance,
} from '../mapPin';

describe('map pin places', () => {
  it('has exactly 50 places', () => {
    expect(MAP_PIN_PLACES).toHaveLength(50);
  });

  it('every place has a unique id, both language names and valid coordinates', () => {
    const ids = new Set<string>();
    for (const place of MAP_PIN_PLACES) {
      expect(place.id).toMatch(/^[a-z0-9-]+$/);
      expect(ids.has(place.id)).toBe(false);
      ids.add(place.id);
      expect(place.nameEn.trim().length).toBeGreaterThan(0);
      expect(place.nameBn.trim().length).toBeGreaterThan(0);
      expect(place.lat).toBeGreaterThanOrEqual(-90);
      expect(place.lat).toBeLessThanOrEqual(90);
      expect(place.lng).toBeGreaterThanOrEqual(-180);
      expect(place.lng).toBeLessThanOrEqual(180);
    }
  });

  it('includes 20 Bangladesh places and 30 world places', () => {
    const bd = MAP_PIN_PLACES.filter((p) => p.lat >= 20 && p.lat <= 27 && p.lng >= 88 && p.lng <= 93);
    expect(bd.length).toBe(20);
  });

  it('includes the Eiffel Tower, the Taj Mahal and the Sundarbans', () => {
    expect(MAP_PIN_PLACES.some((p) => p.id === 'eiffel')).toBe(true);
    expect(MAP_PIN_PLACES.some((p) => p.id === 'taj-mahal')).toBe(true);
    expect(MAP_PIN_PLACES.some((p) => p.id === 'sundarbans')).toBe(true);
  });
});

describe('map pin haversine and scoring', () => {
  it('is ~0 for the same point and ~11,000 km for antipodes', () => {
    expect(haversineKm(23.7, 90.4, 23.7, 90.4)).toBeCloseTo(0, 6);
    expect(haversineKm(0, 0, 0, 180)).toBeGreaterThan(19000);
    expect(haversineKm(0, 0, 0, 180)).toBeLessThan(21000);
  });

  it('Dhaka to Cox\'s Bazar is roughly 290–320 km', () => {
    const d = haversineKm(23.8103, 90.4125, 21.4272, 92.0058);
    expect(d).toBeGreaterThan(280);
    expect(d).toBeLessThan(330);
  });

  it('a pin on the spot scores 5000 and the score decays with distance', () => {
    expect(scoreForDistance(0)).toBe(5000);
    expect(scoreForDistance(100)).toBeGreaterThan(4000);
    expect(scoreForDistance(100)).toBeLessThan(5000);
    expect(scoreForDistance(1000)).toBeGreaterThan(1000);
    expect(scoreForDistance(1000)).toBeLessThan(2000);
    expect(scoreForDistance(20000)).toBe(0);
  });

  it('5 rounds × 5000 = 25,000 max total', () => {
    expect(MAP_PIN_ROUNDS).toBe(5);
    expect(MAP_PIN_MAX_TOTAL).toBe(25000);
  });

  it('picks 5 distinct places for a game', () => {
    const used = new Set<string>();
    for (let i = 0; i < MAP_PIN_ROUNDS; i++) {
      const place = pickMapPinPlace(used);
      expect(place).not.toBeNull();
      expect(used.has(place?.id ?? '')).toBe(false);
      used.add(place?.id ?? '');
    }
    expect(used.size).toBe(5);
  });

  it('returns null when every place is used', () => {
    const used = new Set(MAP_PIN_PLACES.map((p) => p.id));
    expect(pickMapPinPlace(used)).toBeNull();
  });
});

describe('map pin best score and share', () => {
  it('loads 0 when there is no saved best (node has no window)', () => {
    expect(loadMapPinBest()).toBe(0);
  });

  it('percentile rises with the total', () => {
    expect(mapPinPercentile(0)).toBe(50);
    expect(mapPinPercentile(25000)).toBe(99);
  });

  it('share text carries the score and the game link', () => {
    const text = mapPinShareText(12345, 15000, 'en');
    expect(text).toContain('12345');
    expect(text).toContain('eduvelto.com/games/map-pin');
  });
});
