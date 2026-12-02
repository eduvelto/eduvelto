import { describe, it, expect } from 'vitest';
import {
  scorePerfectCircle,
  perfectCircleMessage,
  perfectCircleStrokeColor,
  perfectCircleShareText,
  type PerfectCirclePoint,
} from '../perfectCircle';

/** Points on a circle of radius r around (cx, cy), with optional radial noise. */
function circlePoints(
  cx: number,
  cy: number,
  r: number,
  count: number,
  noise = 0,
  sweep = Math.PI * 2,
): PerfectCirclePoint[] {
  const pts: PerfectCirclePoint[] = [];
  for (let i = 0; i < count; i++) {
    const a = (sweep * i) / count;
    const rr = r + (noise === 0 ? 0 : ((i * 37) % 7) - 3) * (noise / 3);
    pts.push({ x: cx + rr * Math.cos(a), y: cy + rr * Math.sin(a) });
  }
  return pts;
}

describe('scorePerfectCircle (AI code formula)', () => {
  it('scores a clean full circle above 95', () => {
    const out = scorePerfectCircle(circlePoints(200, 200, 120, 120), 200, 200);
    expect(out.status).toBe('scored');
    if (out.status === 'scored') {
      expect(out.score).toBeGreaterThan(95);
      // 120 sampled points: the last point sits one step (2π/120)
      // short of the first, so the closing chord is ~6.3px and the
      // gap penalty is ~1.05 — small, not zero.
      expect(out.gapPenalty).toBeLessThan(2);
    }
  });

  it('rejects fewer than 20 points as too short', () => {
    expect(scorePerfectCircle(circlePoints(200, 200, 120, 10), 200, 200)).toEqual({
      status: 'too-short',
    });
  });

  it('rejects a tiny circle (avg radius < 35) as too small', () => {
    expect(scorePerfectCircle(circlePoints(200, 200, 20, 60), 200, 200)).toEqual({
      status: 'too-small',
    });
  });

  it('rejects a half-drawn circle as incomplete (|angle| < π×1.65)', () => {
    expect(scorePerfectCircle(circlePoints(200, 200, 120, 60, 0, Math.PI), 200, 200)).toEqual({
      status: 'incomplete',
    });
  });

  it('penalises a wide gap between start and end (gapPenalty ≤ 15)', () => {
    // Full sweep but the last point pulled far from the first.
    const pts = circlePoints(200, 200, 120, 120);
    pts[pts.length - 1] = { x: 200, y: 200 };
    const out = scorePerfectCircle(pts, 200, 200);
    expect(out.status).toBe('scored');
    if (out.status === 'scored') {
      expect(out.gapPenalty).toBeGreaterThan(0);
      expect(out.gapPenalty).toBeLessThanOrEqual(15);
      expect(out.score).toBeLessThan(95);
    }
  });

  it('scores a wobbly circle lower than a clean one', () => {
    const clean = scorePerfectCircle(circlePoints(200, 200, 120, 120), 200, 200);
    const wobbly = scorePerfectCircle(circlePoints(200, 200, 120, 120, 18), 200, 200);
    expect(clean.status).toBe('scored');
    expect(wobbly.status).toBe('scored');
    if (clean.status === 'scored' && wobbly.status === 'scored') {
      expect(wobbly.score).toBeLessThan(clean.score);
      expect(wobbly.variance).toBeGreaterThan(clean.variance);
    }
  });

  it('never scores below 0', () => {
    const pts = circlePoints(200, 200, 120, 120, 90);
    const out = scorePerfectCircle(pts, 200, 200);
    expect(out.status).toBe('scored');
    if (out.status === 'scored') expect(out.score).toBeGreaterThanOrEqual(0);
  });
});

describe('perfectCircleMessage bands', () => {
  it('uses the code bands in both languages', () => {
    expect(perfectCircleMessage(98, 'en')).toContain('Godlike');
    expect(perfectCircleMessage(93, 'en')).toContain('Insane');
    expect(perfectCircleMessage(85, 'en')).toContain('Pretty solid');
    expect(perfectCircleMessage(40, 'en')).toContain('potato');
    expect(perfectCircleMessage(98, 'bn')).toContain('অবিশ্বাস্য');
    expect(perfectCircleMessage(40, 'bn')).toContain('আলুর মতো');
  });
});

describe('perfectCircleStrokeColor', () => {
  it('is green < 0.08, yellow < 0.18, red otherwise', () => {
    expect(perfectCircleStrokeColor(0.05)).toBe('#22c55e');
    expect(perfectCircleStrokeColor(0.1)).toBe('#eab308');
    expect(perfectCircleStrokeColor(0.3)).toBe('#ef4444');
  });
});

describe('perfectCircleShareText', () => {
  it('carries the score, the best and the game link', () => {
    const text = perfectCircleShareText(96.4, 98.2, 'en');
    expect(text).toContain('96.4%');
    expect(text).toContain('games/perfect-circle');
  });
});
