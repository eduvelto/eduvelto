// Eduvelto Games — logic tests (2 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  canMove2048,
  circleScoreLabel,
  circleShareText,
  emptyWordleStats,
  evaluateGuess,
  fitCircle,
  game2048ShareText,
  gameBySlug,
  GAMES,
  generateMathQuestion,
  hasWon2048,
  load2048Stats,
  mathDuelLevel,
  mathDuelPoints,
  mergeKeyStates,
  move2048,
  newGame2048,
  reactionAverage,
  reactionShareText,
  recordCircleScore,
  record2048Best,
  record2048Start,
  recordMathDuelGame,
  recordReactionGame,
  recordWordleResult,
  scoreCircle,
  slideLine2048,
  spawnTile2048,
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
  it('lists exactly the seventeen built games, with real routes', () => {
    expect(GAMES.map((g) => g.slug)).toEqual([
      'wordle',
      'circle',
      'amar-jibon',
      '2048',
      'sudoku',
      'reaction',
      'math-duel',
      'perfect-circle',
      'infinite-alchemy',
      'human-benchmark',
      'spend-billionaire-money',
      'suika',
      'password-game',
      'higher-or-lower',
      'map-pin',
      'runner',
      'color-blind',
    ]);
    for (const g of GAMES) {
      expect(g.path).toBe(`/games/${g.slug}`);
      expect(g.nameBn.length).toBeGreaterThan(0);
      expect(g.nameEn.length).toBeGreaterThan(0);
      expect(g.descBn.length).toBeGreaterThan(0);
      expect(g.descEn.length).toBeGreaterThan(0);
      expect(['viral', 'simulation', 'brain', 'puzzle']).toContain(g.cat);
      expect(g.tag.length).toBeGreaterThan(0);
      expect(g.tagBn.length).toBeGreaterThan(0);
      expect(g.bg).toContain('linear-gradient');
    }
    expect(gameBySlug('wordle')?.id).toBe('wordle');
    expect(gameBySlug('circle')?.id).toBe('circle');
    expect(gameBySlug('amar-jibon')?.id).toBe('amar-jibon');
    expect(gameBySlug('2048')?.id).toBe('game2048');
    expect(gameBySlug('sudoku')?.id).toBe('sudoku');
    expect(gameBySlug('reaction')?.id).toBe('reaction');
    expect(gameBySlug('math-duel')?.id).toBe('math-duel');
    expect(gameBySlug('perfect-circle')?.id).toBe('perfect-circle');
    expect(gameBySlug('infinite-alchemy')?.id).toBe('infinite-alchemy');
    expect(gameBySlug('human-benchmark')?.id).toBe('human-benchmark');
    expect(gameBySlug('spend-billionaire-money')?.id).toBe('spend-billionaire-money');
    expect(gameBySlug('suika')?.id).toBe('suika');
    expect(gameBySlug('password-game')?.id).toBe('password-game');
    expect(gameBySlug('higher-or-lower')?.id).toBe('higher-or-lower');
    expect(gameBySlug('map-pin')?.id).toBe('map-pin');
    expect(gameBySlug('runner')?.id).toBe('runner');
    expect(gameBySlug('color-blind')?.id).toBe('color-blind');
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
  it('knows the hub and all seven games, in both languages', () => {
    expect(isKnownRoute('/bn/games')).toBe(true);
    expect(isKnownRoute('/en/games')).toBe(true);
    expect(isKnownRoute('/bn/games/wordle')).toBe(true);
    expect(isKnownRoute('/en/games/circle')).toBe(true);
    expect(isKnownRoute('/bn/games/amar-jibon')).toBe(true);
    expect(isKnownRoute('/en/games/2048')).toBe(true);
    expect(isKnownRoute('/bn/games/sudoku')).toBe(true);
    expect(isKnownRoute('/en/games/reaction')).toBe(true);
    expect(isKnownRoute('/bn/games/math-duel')).toBe(true);
  });

  it('404s unknown game shapes — including the removed /games/life', () => {
    expect(isKnownRoute('/bn/games/nope')).toBe(false);
    expect(isKnownRoute('/bn/games/life')).toBe(false);
    expect(isKnownRoute('/en/games/life')).toBe(false);
    expect(isKnownRoute('/bn/games/wordle/x')).toBe(false);
    expect(isKnownRoute('/bn/games/circle/extra')).toBe(false);
    expect(isKnownRoute('/bn/games/wordle/circle')).toBe(false);
    expect(isKnownRoute('/bn/games/2048/x')).toBe(false);
  });
});

describe('2048', () => {
  it('slides and merges a line left, each pair once', () => {
    expect(slideLine2048([2, 2, 0, 0])).toEqual({ line: [4, 0, 0, 0], gained: 4 });
    expect(slideLine2048([2, 2, 2, 2])).toEqual({ line: [4, 4, 0, 0], gained: 8 });
    expect(slideLine2048([4, 4, 8, 8])).toEqual({ line: [8, 16, 0, 0], gained: 24 });
    expect(slideLine2048([2, 0, 4, 0])).toEqual({ line: [2, 4, 0, 0], gained: 0 });
    expect(slideLine2048([0, 0, 0, 0])).toEqual({ line: [0, 0, 0, 0], gained: 0 });
  });

  it('moves the board in all four directions', () => {
    const board = [2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const left = move2048(board, 'left');
    expect(left.board[0]).toBe(4);
    expect(left.gained).toBe(4);
    expect(left.moved).toBe(true);
    const right = move2048(board, 'right');
    expect(right.board[3]).toBe(4);
    expect(right.moved).toBe(true);
    const down = move2048([2, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 'down');
    expect(down.board[12]).toBe(4);
    // A full board with no equal neighbours cannot move.
    const stuck = [2, 4, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 4, 2];
    expect(canMove2048(stuck)).toBe(false);
    expect(move2048(stuck, 'left').moved).toBe(false);
    expect(canMove2048(board)).toBe(true);
  });

  it('spawns a tile and starts a fresh game with two tiles', () => {
    const rng = () => 0.5; // always picks a middle cell, value 2
    const spawned = spawnTile2048(new Array(16).fill(0), rng);
    expect(spawned?.filter((v) => v !== 0)).toEqual([2]);
    expect(spawnTile2048(new Array(16).fill(2), rng)).toBeNull();
    const fresh = newGame2048(rng);
    expect(fresh.filter((v) => v !== 0).length).toBe(2);
  });

  it('detects the 2048 win and tracks stats', () => {
    expect(hasWon2048([2048, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])).toBe(true);
    expect(hasWon2048([1024, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])).toBe(false);
    let s = record2048Start({ played: 0, best: 0 });
    expect(s.played).toBe(1);
    s = record2048Best(s, 120);
    expect(s.best).toBe(120);
    s = record2048Best(s, 40);
    expect(s.best).toBe(120);
    expect(load2048Stats().played).toBeGreaterThanOrEqual(0);
    expect(game2048ShareText(120, 120, 'en')).toContain('120');
    expect(game2048ShareText(120, 120, 'bn')).toContain('১২০');
  });
});

describe('reaction time', () => {
  it('averages rounds and tracks bests', () => {
    expect(reactionAverage([])).toBe(0);
    expect(reactionAverage([200, 250, 300])).toBe(250);
    let s = recordReactionGame({ rounds: 0, bestMs: 0, bestAvgMs: 0 }, [200, 240, 260, 220, 230]);
    expect(s.rounds).toBe(5);
    expect(s.bestMs).toBe(200);
    expect(s.bestAvgMs).toBe(230);
    s = recordReactionGame(s, [300, 310, 320, 330, 340]);
    expect(s.bestMs).toBe(200); // slower set does not beat the best
    expect(s.bestAvgMs).toBe(230);
    expect(reactionShareText(230, 200, 'en')).toContain('230 ms');
    expect(reactionShareText(230, 200, 'bn')).toContain('২৩০');
  });
});

describe('math duel', () => {
  it('generates valid questions with 4 unique choices incl. the answer', () => {
    const rng = () => 0.5;
    for (let streak = 0; streak < 15; streak++) {
      const q = generateMathQuestion(streak, rng);
      const expected = q.op === '+' ? q.a + q.b : q.op === '−' ? q.a - q.b : q.a * q.b;
      expect(q.answer).toBe(expected);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.choices).toHaveLength(4);
      expect(new Set(q.choices).size).toBe(4);
      expect(q.choices).toContain(q.answer);
    }
  });

  it('scales difficulty and points with the streak', () => {
    expect(mathDuelLevel(0)).toBe(1);
    expect(mathDuelLevel(4)).toBe(1);
    expect(mathDuelLevel(5)).toBe(2);
    expect(mathDuelLevel(10)).toBe(3);
    expect(mathDuelPoints(1)).toBe(12);
    expect(mathDuelPoints(5)).toBe(20);
    expect(mathDuelPoints(99)).toBe(20); // capped at +10 bonus
    let s = recordMathDuelGame({ played: 0, best: 0, bestStreak: 0 }, 150, 7);
    expect(s).toEqual({ played: 1, best: 150, bestStreak: 7 });
    s = recordMathDuelGame(s, 100, 9);
    expect(s.best).toBe(150);
    expect(s.bestStreak).toBe(9);
  });
});
