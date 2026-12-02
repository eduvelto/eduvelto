import { describe, it, expect } from 'vitest';
import {
  reactionWaitMs,
  reactionVerdict,
  numberMemoryShowMs,
  randomNumberString,
  chimpPositions,
  aimAverageMs,
  emptyBenchmarkScores,
  benchmarkShareText,
  CHIMP_GRID_CELLS,
} from '../humanBenchmark';

describe('reaction', () => {
  it('waits 1500–4000 ms (1500 + random×2500)', () => {
    expect(reactionWaitMs(() => 0)).toBe(1500);
    expect(reactionWaitMs(() => 1)).toBe(4000);
    expect(reactionWaitMs(() => 0.5)).toBe(2750);
  });

  it('calls <210 ms Pro Gamer, anything else the average line', () => {
    expect(reactionVerdict(180, 'en')).toContain('Pro Gamer');
    expect(reactionVerdict(210, 'en')).toContain('250ms');
    expect(reactionVerdict(300, 'en')).toContain('250ms');
    expect(reactionVerdict(180, 'bn')).toContain('প্রো গেমার');
  });
});

describe('number memory', () => {
  it('shows the number for 1800 + digits×250 ms', () => {
    expect(numberMemoryShowMs(3)).toBe(2550);
    expect(numberMemoryShowMs(7)).toBe(3550);
  });

  it('generates a string of exactly the requested digits', () => {
    const num = randomNumberString(5, () => 0.3);
    expect(num).toHaveLength(5);
    expect(num).toMatch(/^[0-9]{5}$/);
  });
});

describe('chimp test', () => {
  it('places `count` distinct numbers on the 20-cell grid', () => {
    const positions = chimpPositions(4, () => 0.5);
    expect(positions).toHaveLength(4);
    expect(new Set(positions).size).toBe(4);
    for (const p of positions) {
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(CHIMP_GRID_CELLS);
    }
    expect(chimpPositions(9).length).toBe(9);
  });
});

describe('aim trainer', () => {
  it('averages total time over 15 targets, rounded', () => {
    expect(aimAverageMs(4500)).toBe(300);
    expect(aimAverageMs(4510)).toBe(301);
  });
});

describe('benchmarkShareText', () => {
  it('carries all four stats (or --) and the game link', () => {
    const text = benchmarkShareText(
      { reaction: 212, number: 6, chimp: 7, aim: 340 },
      'en',
    );
    expect(text).toContain('212 ms');
    expect(text).toContain('6 digits');
    expect(text).toContain('7 numbers');
    expect(text).toContain('340 ms');
    expect(text).toContain('games/human-benchmark');
    const empty = benchmarkShareText(emptyBenchmarkScores(), 'en');
    expect(empty).toContain('--');
  });
});
