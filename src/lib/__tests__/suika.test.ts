// Eduvelto Games — Suika (Fruit Merge) logic tests (2 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  loadSuikaBest,
  SUIKA_DANGER_SECONDS,
  SUIKA_FRUITS,
  suikaDangerExpired,
  suikaMergeResult,
  suikaMergeScore,
  suikaNextDrop,
  suikaPercentile,
  suikaShareText,
} from '../suika';

describe('suika stages', () => {
  it('has exactly 11 stages, cherry first and watermelon last', () => {
    expect(SUIKA_FRUITS).toHaveLength(11);
    expect(SUIKA_FRUITS[0].nameEn).toBe('Cherry');
    expect(SUIKA_FRUITS[10].nameEn).toBe('Watermelon');
  });

  it('radii strictly increase with stage', () => {
    for (let i = 1; i < SUIKA_FRUITS.length; i++) {
      expect(SUIKA_FRUITS[i].radius).toBeGreaterThan(SUIKA_FRUITS[i - 1].radius);
    }
  });

  it('merge scores strictly increase with stage', () => {
    for (let i = 1; i < SUIKA_FRUITS.length; i++) {
      expect(suikaMergeScore(i)).toBeGreaterThan(suikaMergeScore(i - 1));
    }
  });

  it('every stage has both language names and a fruit emoji', () => {
    for (const stage of SUIKA_FRUITS) {
      expect(stage.nameBn.trim().length).toBeGreaterThan(0);
      expect(stage.nameEn.trim().length).toBeGreaterThan(0);
      expect(stage.emoji.length).toBeGreaterThan(0);
    }
  });

  it('merge scores are triangular (1, 3, 6, 10, …)', () => {
    expect(suikaMergeScore(0)).toBe(1);
    expect(suikaMergeScore(1)).toBe(3);
    expect(suikaMergeScore(2)).toBe(6);
    expect(suikaMergeScore(3)).toBe(10);
    expect(suikaMergeScore(10)).toBe(66);
  });

  it('two equal fruits merge into the next stage; watermelons do not', () => {
    expect(suikaMergeResult(0, 0)).toBe(1);
    expect(suikaMergeResult(9, 9)).toBe(10);
    expect(suikaMergeResult(10, 10)).toBeNull();
    expect(suikaMergeResult(0, 1)).toBeNull();
  });

  it('the next drop is always one of the five small stages', () => {
    for (let i = 0; i < 50; i++) {
      const stage = suikaNextDrop();
      expect(stage).toBeGreaterThanOrEqual(0);
      expect(stage).toBeLessThanOrEqual(4);
    }
  });
});

describe('suika danger line', () => {
  it('is a 3-second grace period', () => {
    expect(SUIKA_DANGER_SECONDS).toBe(3);
  });

  it('expires only after a full 3s above the line', () => {
    expect(suikaDangerExpired(new Map(), 10000)).toBe(false);
    expect(suikaDangerExpired(new Map([['a', 0]]), 2999)).toBe(false);
    expect(suikaDangerExpired(new Map([['a', 0]]), 3000)).toBe(true);
    expect(suikaDangerExpired(new Map([['a', 5000]]), 6000)).toBe(false);
  });
});

describe('suika best score and share', () => {
  it('loads 0 when there is no saved best (node has no window)', () => {
    expect(loadSuikaBest()).toBe(0);
  });

  it('percentile rises with the score', () => {
    expect(suikaPercentile(0)).toBe(50);
    expect(suikaPercentile(100)).toBe(90);
    expect(suikaPercentile(400)).toBe(99);
  });

  it('share text carries the score and the game link', () => {
    const text = suikaShareText(123, 456, 'en');
    expect(text).toContain('123');
    expect(text).toContain('eduvelto.com/games/suika');
    expect(suikaShareText(123, 456, 'bn')).toContain('eduvelto.com/games/suika');
  });
});
