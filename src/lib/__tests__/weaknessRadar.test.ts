// Eduvelto — Weakness Radar tests (Phase 5, 29 Nov 2026).
// Guards the radar's contract: it extends the Phase 3 per-topic
// stats (never recomputes counts), orders weakest first, flags a
// weak topic only at >= 2 attempted and under 50%, and reports only
// the student's own attempt — no percentile, no rank.

import { describe, expect, it } from 'vitest';
import { buildWeaknessRadar } from '../weaknessRadar';

describe('weakness radar (Phase 5)', () => {
  it('orders topics weakest first with a percentage per topic', () => {
    const radar = buildWeaknessRadar([
      { topic: 'grammar', attempted: 10, correct: 9 },
      { topic: 'vocabulary', attempted: 10, correct: 2 },
      { topic: 'reading', attempted: 5, correct: 3 },
    ]);
    expect(radar.rows.map((r) => r.topic)).toEqual(['vocabulary', 'reading', 'grammar']);
    expect(radar.rows.map((r) => r.pct)).toEqual([20, 60, 90]);
    expect(radar.overallPct).toBe(56); // 14 / 25
    expect(radar.attempted).toBe(25);
    expect(radar.correct).toBe(14);
  });

  it('flags weak topics only at >= 2 attempted and under 50%', () => {
    const radar = buildWeaknessRadar([
      { topic: 'one-miss', attempted: 1, correct: 0 }, // 0% but only 1 attempted — not weak
      { topic: 'half', attempted: 2, correct: 1 }, // exactly 50% — not weak
      { topic: 'weak', attempted: 4, correct: 1 }, // 25% — weak
      { topic: 'never-tried', attempted: 0, correct: 0 }, // no attempts — not weak
    ]);
    expect(radar.weakest.map((r) => r.topic)).toEqual(['weak']);
  });

  it('marks below-30% topics with the stronger advice level', () => {
    const radar = buildWeaknessRadar([
      { topic: 'very-low', attempted: 10, correct: 2 }, // 20%
      { topic: 'mid', attempted: 10, correct: 4 }, // 40%
    ]);
    expect(radar.rows.find((r) => r.topic === 'very-low')?.adviceLevel).toBe('low');
    expect(radar.rows.find((r) => r.topic === 'mid')?.adviceLevel).toBe('moderate');
  });

  it('reports null overall when nothing was attempted', () => {
    const radar = buildWeaknessRadar([{ topic: 'grammar', attempted: 0, correct: 0 }]);
    expect(radar.overallPct).toBeNull();
    expect(radar.rows[0].pct).toBe(0);
    expect(radar.weakest).toEqual([]);
  });

  it('handles an empty attempt with no rows and no weakest topics', () => {
    const radar = buildWeaknessRadar([]);
    expect(radar.rows).toEqual([]);
    expect(radar.weakest).toEqual([]);
    expect(radar.overallPct).toBeNull();
  });
});
