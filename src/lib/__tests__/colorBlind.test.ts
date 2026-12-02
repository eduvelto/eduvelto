// Eduvelto Games — Color Blind logic tests (2 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  COLOR_BLIND_DURATION_SECONDS,
  COLOR_BLIND_WRONG_PENALTY_SECONDS,
  colorBlindColors,
  colorBlindGridSize,
  colorBlindPercentile,
  colorBlindShareText,
  loadColorBlindBest,
  pickOddCell,
} from '../colorBlind';

describe('color blind grid', () => {
  it('grows 2×2 → 8×8 as rounds advance, capped at 8×8', () => {
    expect(colorBlindGridSize(1)).toBe(2);
    expect(colorBlindGridSize(2)).toBe(2);
    expect(colorBlindGridSize(3)).toBe(3);
    expect(colorBlindGridSize(5)).toBe(4);
    expect(colorBlindGridSize(7)).toBe(5);
    expect(colorBlindGridSize(9)).toBe(6);
    expect(colorBlindGridSize(11)).toBe(7);
    expect(colorBlindGridSize(13)).toBe(8);
    expect(colorBlindGridSize(100)).toBe(8);
  });

  it('the odd cell is always inside the grid', () => {
    for (let grid = 2; grid <= 8; grid++) {
      for (let i = 0; i < 20; i++) {
        const cell = pickOddCell(grid);
        expect(cell).toBeGreaterThanOrEqual(0);
        expect(cell).toBeLessThan(grid * grid);
      }
    }
  });

  it('the odd colour is exactly 2% lighter than the base', () => {
    const colors = colorBlindColors(() => 0.5);
    expect(colors.base).toBe('hsl(180, 70%, 50%)');
    expect(colors.odd).toBe('hsl(180, 70%, 52%)');
    expect(colors.hue).toBe(180);
  });

  it('the hue varies between rounds', () => {
    const hues = new Set<number>();
    for (let i = 0; i < 20; i++) {
      hues.add(colorBlindColors().hue);
    }
    expect(hues.size).toBeGreaterThan(1);
  });
});

describe('color blind timer', () => {
  it('is a 60-second game with a 3-second wrong-pick penalty', () => {
    expect(COLOR_BLIND_DURATION_SECONDS).toBe(60);
    expect(COLOR_BLIND_WRONG_PENALTY_SECONDS).toBe(3);
  });
});

describe('color blind best score and share', () => {
  it('loads 0 when there is no saved best (node has no window)', () => {
    expect(loadColorBlindBest()).toBe(0);
  });

  it('percentile rises with the correct count', () => {
    expect(colorBlindPercentile(0)).toBe(50);
    expect(colorBlindPercentile(40)).toBe(99);
  });

  it('share text carries the count and the game link', () => {
    const text = colorBlindShareText(15, 20, 'en');
    expect(text).toContain('15');
    expect(text).toContain('eduvelto.com/games/color-blind');
  });
});
