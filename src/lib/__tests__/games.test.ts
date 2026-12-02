// Eduvelto Games — logic tests (2 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  circleScoreLabel,
  circleShareText,
  emptyWordleStats,
  evaluateGuess,
  fitCircle,
  gameBySlug,
  GAMES,
  mergeKeyStates,
  recordCircleScore,
  recordWordleResult,
  scoreCircle,
  wordleShareText,
  type CirclePoint,
} from '../games';
import { isKnownRoute } from '../../../functions/[[path]].js';

function circlePoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  count = 120,
  noise = 0,
): CirclePoint[] {
  const pts: CirclePoint[] = [];
  for (let i = 0; i < count; i++) {
    const a = (2 * Math.PI * i) / count;
    const nx = noise === 0 ? 0 : (Math.sin(i * 12.9898) * 43758.5453) % 1 * noise;
    const ny = noise === 0 ? 0 : (Math.cos(i * 78.233) * 12543.21) % 1 * noise;
    pts.push({ x: cx + rx * Math.cos(a) + nx, y: cy + ry * Math.sin(a) + ny });
  }
  return pts;
}

describe('game registry', () => {
  it('lists exactly the three built games, with real routes', () => {
    expect(GAMES.map((g) => g.slug)).toEqual(['wordle', 'circle', 'life']);
    for (const g of GAMES) {
      expect(g.path).toBe(`/games/${g.slug}`);
      expect(g.nameBn.length).toBeGreaterThan(0);
      expect(g.nameEn.length).toBeGreaterThan(0);
    }
    expect(gameBySlug('wordle')?.id).toBe('wordle');
    expect(gameBySlug('circle')?.id).toBe('circle');
    expect(gameBySlug('life')?.id).toBe('life');
    expect(gameBySlug('nope')).toBeUndefined();
  });
});

describe('evaluateGuess', () => {
  it('scores all-correct and all-absent', () => {
    expect(evaluateGuess('apple', 'apple')).toEqual([
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
    ]);
    expect(evaluateGuess('fjord', 'apple')).toEqual([
      'absent',
      'absent',
      'absent',
      'absent',
      'absent',
    ]);
  });

  it('handles duplicate letters honestly (paper vs apple)', () => {
    // Only one P is left after the green at index 2, so the first P
    // is present, the second P is the green; A and E are present.
    expect(evaluateGuess('paper', 'apple')).toEqual([
      'present',
      'present',
      'correct',
      'present',
      'absent',
    ]);
  });

  it('does not give two yellows for one answer letter (babes vs abbey)', () => {
    expect(evaluateGuess('babes', 'abbey')).toEqual([
      'present',
      'present',
      'correct',
      'correct',
      'absent',
    ]);
  });

  it('is case-insensitive', () => {
    expect(evaluateGuess('APPLE', 'apple')).toEqual([
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
    ]);
  });
});

describe('mergeKeyStates', () => {
  it('keeps the best state per letter', () => {
    const keys = mergeKeyStates(['paper', 'apple'], 'apple');
    expect(keys.p).toBe('correct');
    expect(keys.a).toBe('correct');
    expect(keys.r).toBe('absent');
    expect(keys.e).toBe('correct');
  });
});

describe('wordle stats', () => {
  it('counts wins, streaks and the guess distribution', () => {
    let s = emptyWordleStats();
    s = recordWordleResult(s, true, 3);
    s = recordWordleResult(s, true, 4);
    expect(s.played).toBe(2);
    expect(s.wins).toBe(2);
    expect(s.currentStreak).toBe(2);
    expect(s.maxStreak).toBe(2);
    expect(s.distribution[2]).toBe(1);
    expect(s.distribution[3]).toBe(1);
    s = recordWordleResult(s, false, 6);
    expect(s.played).toBe(3);
    expect(s.wins).toBe(2);
    expect(s.currentStreak).toBe(0);
    expect(s.maxStreak).toBe(2);
  });
});

describe('wordleShareText', () => {
  it('builds an emoji grid without spoiling the answer', () => {
    const text = wordleShareText({
      guesses: ['paper', 'apple'],
      answer: 'apple',
      dateLabel: '2 Dec 2026',
      won: true,
      streak: 3,
      lang: 'en',
    });
    expect(text).toContain('2/6');
    expect(text).toContain('🟨🟨🟩🟨⬜');
    expect(text).toContain('🟩🟩🟩🟩🟩');
    expect(text).not.toContain('apple');
    expect(text).toContain('Streak: 3');
  });
});

describe('fitCircle / scoreCircle', () => {
  it('fits a perfect circle and scores it near 100', () => {
    const pts = circlePoints(160, 160, 100, 100);
    const fitted = fitCircle(pts);
    expect(fitted).not.toBeNull();
    expect(Math.abs((fitted as { cx: number }).cx - 160)).toBeLessThan(1);
    expect(Math.abs((fitted as { r: number }).r - 100)).toBeLessThan(1);
    const scored = scoreCircle(pts);
    expect(scored).not.toBeNull();
    expect((scored as { score: number }).score).toBeGreaterThanOrEqual(99);
  });

  it('scores a slightly wobbly circle high, an ellipse lower', () => {
    const wobbly = scoreCircle(circlePoints(160, 160, 100, 100, 120, 2));
    expect(wobbly).not.toBeNull();
    expect((wobbly as { score: number }).score).toBeGreaterThanOrEqual(90);
    const ellipse = scoreCircle(circlePoints(160, 160, 100, 55));
    expect(ellipse).not.toBeNull();
    expect((ellipse as { score: number }).score).toBeLessThan(70);
  });

  it('rejects degenerate strokes', () => {
    expect(scoreCircle([])).toBeNull();
    expect(scoreCircle(circlePoints(160, 160, 100, 100, 10))).toBeNull();
    // A straight line cannot be a circle.
    const line: CirclePoint[] = Array.from({ length: 60 }, (_, i) => ({ x: 40 + i * 3, y: 160 }));
    expect(scoreCircle(line)).toBeNull();
    // A tiny doodle is too small to judge.
    expect(scoreCircle(circlePoints(160, 160, 20, 20))).toBeNull();
  });

  it('labels scores in both languages', () => {
    expect(circleScoreLabel(98, 'bn')).toContain('নিখুঁত');
    expect(circleScoreLabel(98, 'en')).toContain('Perfect');
    expect(circleScoreLabel(10, 'bn')).toContain('আবার');
    expect(circleShareText(88, 92, 'en')).toContain('88/100');
    expect(circleShareText(88, 92, 'bn')).toContain('৮৮/১০০');
  });

  it('tracks the best score', () => {
    let s = recordCircleScore({ played: 0, best: 0 }, 70);
    s = recordCircleScore(s, 60);
    expect(s.played).toBe(2);
    expect(s.best).toBe(70);
    s = recordCircleScore(s, 95);
    expect(s.best).toBe(95);
  });
});

describe('games routes (matcher parity)', () => {
  it('knows the hub and the two games, in both languages', () => {
    expect(isKnownRoute('/bn/games')).toBe(true);
    expect(isKnownRoute('/en/games')).toBe(true);
    expect(isKnownRoute('/bn/games/wordle')).toBe(true);
    expect(isKnownRoute('/en/games/circle')).toBe(true);
  });

  it('404s unknown game shapes', () => {
    expect(isKnownRoute('/bn/games/nope')).toBe(false);
    expect(isKnownRoute('/bn/games/wordle/x')).toBe(false);
    expect(isKnownRoute('/bn/games/circle/extra')).toBe(false);
    expect(isKnownRoute('/bn/games/wordle/circle')).toBe(false);
  });
});
