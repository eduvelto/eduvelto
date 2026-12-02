// Eduvelto Games — Higher or Lower logic tests (2 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  formatHLValue,
  HIGHER_LOWER_ITEMS,
  higherLowerPercentile,
  higherLowerShareText,
  judgeHLGuess,
  loadHigherLowerBest,
  pickFirstHLItem,
  pickNextHLItem,
  type HLItem,
} from '../higherLower';

describe('higher or lower dataset', () => {
  it('has 100–200 items', () => {
    expect(HIGHER_LOWER_ITEMS.length).toBeGreaterThanOrEqual(100);
    expect(HIGHER_LOWER_ITEMS.length).toBeLessThanOrEqual(200);
  });

  it('every item has a unique id, both language labels and a positive value', () => {
    const ids = new Set<string>();
    for (const item of HIGHER_LOWER_ITEMS) {
      expect(item.id).toMatch(/^[a-z0-9-]+$/);
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.labelEn.trim().length).toBeGreaterThan(0);
      expect(item.labelBn.trim().length).toBeGreaterThan(0);
      expect(item.value).toBeGreaterThan(0);
      expect(Number.isFinite(item.value)).toBe(true);
    }
  });

  it('covers all four unit groups with at least 20 items each', () => {
    const counts: Record<string, number> = {};
    for (const item of HIGHER_LOWER_ITEMS) {
      counts[item.group] = (counts[item.group] ?? 0) + 1;
    }
    for (const group of ['population', 'height', 'length', 'area']) {
      expect(counts[group]).toBeGreaterThanOrEqual(20);
    }
  });

  it('includes Bangladesh in population and area', () => {
    const bdPop = HIGHER_LOWER_ITEMS.find((i) => i.id === 'pop-bangladesh');
    expect(bdPop?.value).toBe(173);
    const bdArea = HIGHER_LOWER_ITEMS.find((i) => i.id === 'a-bangladesh');
    expect(bdArea?.value).toBe(147570);
  });

  it('the Padma Bridge is shorter than the Great Wall', () => {
    const padma = HIGHER_LOWER_ITEMS.find((i) => i.id === 'l-padma');
    const wall = HIGHER_LOWER_ITEMS.find((i) => i.id === 'l-great-wall');
    expect(padma?.value).toBeLessThan(wall?.value ?? 0);
  });
});

describe('higher or lower judging', () => {
  it('higher wins when the next value is bigger', () => {
    expect(judgeHLGuess(100, 200, 'higher')).toBe(true);
    expect(judgeHLGuess(100, 200, 'lower')).toBe(false);
  });

  it('lower wins when the next value is smaller', () => {
    expect(judgeHLGuess(200, 100, 'lower')).toBe(true);
    expect(judgeHLGuess(200, 100, 'higher')).toBe(false);
  });

  it('an exact tie counts as correct either way', () => {
    expect(judgeHLGuess(100, 100, 'higher')).toBe(true);
    expect(judgeHLGuess(100, 100, 'lower')).toBe(true);
  });

  it('the next card is from the same group, unused, and ≥2% away', () => {
    const first = HIGHER_LOWER_ITEMS.find((i) => i.id === 'pop-bangladesh') as HLItem;
    const used = new Set<string>([first.id]);
    for (let i = 0; i < 50; i++) {
      const next = pickNextHLItem(first, used);
      if (next === null) break;
      expect(next.group).toBe(first.group);
      expect(next.id).not.toBe(first.id);
      expect(Math.abs(next.value - first.value) / first.value).toBeGreaterThan(0.02);
      used.add(next.id);
    }
  });

  it('picking exhausts a group eventually and then returns null', () => {
    const first = HIGHER_LOWER_ITEMS.find((i) => i.id === 'pop-bangladesh') as HLItem;
    const used = new Set<string>(
      HIGHER_LOWER_ITEMS.filter((i) => i.group === first.group).map((i) => i.id),
    );
    expect(pickNextHLItem(first, used)).toBeNull();
  });

  it('the first card is a dataset item', () => {
    expect(HIGHER_LOWER_ITEMS).toContain(pickFirstHLItem(() => 0));
  });
});

describe('higher or lower formatting and share', () => {
  it('formats a large population in crore (bn) and billion (en)', () => {
    const india = HIGHER_LOWER_ITEMS.find((i) => i.id === 'pop-india') as HLItem;
    expect(formatHLValue(india, 'bn')).toContain('কোটি');
    expect(formatHLValue(india, 'en')).toContain('billion');
  });

  it('formats a height in metres and an area in km²', () => {
    const everest = HIGHER_LOWER_ITEMS.find((i) => i.id === 'h-everest') as HLItem;
    expect(formatHLValue(everest, 'en')).toContain('m');
    const russia = HIGHER_LOWER_ITEMS.find((i) => i.id === 'a-russia') as HLItem;
    expect(formatHLValue(russia, 'en')).toContain('km²');
  });

  it('loads 0 when there is no saved best (node has no window)', () => {
    expect(loadHigherLowerBest()).toBe(0);
  });

  it('percentile rises with the streak', () => {
    expect(higherLowerPercentile(0)).toBe(50);
    expect(higherLowerPercentile(25)).toBe(99);
  });

  it('share text carries the streak and the game link', () => {
    const text = higherLowerShareText(7, 12, 'en');
    expect(text).toContain('7');
    expect(text).toContain('eduvelto.com/games/higher-or-lower');
  });
});
