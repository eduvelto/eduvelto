// Phase 6F — date-seeded deterministic live paper: same seed ->
// same paper; slot math in Dhaka time.
import { describe, expect, it } from 'vitest';
import {
  drawSeededLivePaper,
  fnv1a,
  mulberry32,
  nextSeededLiveSlot,
  SEEDED_LIVE_MINUTES,
  SEEDED_LIVE_NEGATIVE_MARKING,
  SEEDED_LIVE_QUESTION_COUNT,
  seededLiveSeed,
  seededShuffle,
} from '../seededLiveExam';

describe('mulberry32 + seededShuffle', () => {
  it('is deterministic per seed and differs across seeds', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    const c = mulberry32(43);
    expect(c()).not.toBe(mulberry32(42)());
    const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(seededShuffle(items, 7)).toEqual(seededShuffle(items, 7));
    expect(seededShuffle(items, 7)).not.toEqual(seededShuffle(items, 8));
    // The input is never mutated.
    expect(items).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('the seed string hashes deterministically', () => {
    expect(fnv1a('2026-11-29:evening')).toBe(fnv1a('2026-11-29:evening'));
    expect(fnv1a('2026-11-29:evening')).not.toBe(fnv1a('2026-11-29:friday-morning'));
    expect(seededLiveSeed('2026-11-29', 'evening')).toBe(fnv1a('2026-11-29:evening'));
  });
});

describe('drawSeededLivePaper', () => {
  // Two small pools standing in for the verified subject chunks.
  const pools = [
    ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10'],
    ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10'],
    ['S1', 'S2', 'S3', 'S4', 'S5'],
  ];

  it('same date + slot -> the identical paper (worked example)', () => {
    const first = drawSeededLivePaper(pools, '2026-11-29', 'evening', 10);
    const second = drawSeededLivePaper(pools, '2026-11-29', 'evening', 10);
    expect(second).toEqual(first);
    expect(first).toHaveLength(10);
    // No repeats within one paper.
    expect(new Set(first).size).toBe(10);
  });

  it('a different date or slot -> a different paper', () => {
    const a = drawSeededLivePaper(pools, '2026-11-29', 'evening', 10);
    const b = drawSeededLivePaper(pools, '2026-11-30', 'evening', 10);
    const c = drawSeededLivePaper(pools, '2026-11-29', 'friday-morning', 10);
    expect(b).not.toEqual(a);
    expect(c).not.toEqual(a);
  });

  it('never pads a small pool with anything else', () => {
    const small = drawSeededLivePaper([['X1', 'X2']], '2026-11-29', 'evening', 30);
    expect(small).toHaveLength(2);
    expect(new Set(small)).toEqual(new Set(['X1', 'X2']));
  });

  it('live paper constants match the official BCS pace', () => {
    expect(SEEDED_LIVE_QUESTION_COUNT).toBe(30);
    expect(SEEDED_LIVE_MINUTES).toBe(18); // 30 × 36 s
    expect(SEEDED_LIVE_NEGATIVE_MARKING).toBe(0.5);
  });
});

describe('nextSeededLiveSlot (Dhaka time)', () => {
  // 2026-11-27 is a Friday, 2026-11-29 a Sunday. Dhaka = UTC+6.
  it('Friday 09:00 Dhaka -> today 10:00', () => {
    const s = nextSeededLiveSlot(new Date('2026-11-27T03:00:00Z'));
    expect(s.dateKey).toBe('2026-11-27');
    expect(s.kind).toBe('friday-morning');
    expect(s.timeDhaka).toBe('10:00');
    expect(s.labelBn).toBe('আজ সকাল ১০:০০');
  });

  it('Friday 10:30 Dhaka -> today 21:00', () => {
    const s = nextSeededLiveSlot(new Date('2026-11-27T04:30:00Z'));
    expect(s.dateKey).toBe('2026-11-27');
    expect(s.kind).toBe('evening');
    expect(s.labelEn).toBe('Today 9:00 PM');
  });

  it('Friday 22:00 Dhaka -> Saturday 21:00 (tomorrow is not Friday)', () => {
    const s = nextSeededLiveSlot(new Date('2026-11-27T16:00:00Z'));
    expect(s.dateKey).toBe('2026-11-28');
    expect(s.kind).toBe('evening');
    expect(s.labelBn).toBe('আগামীকাল রাত ৯:০০');
  });

  it('Thursday 21:30 Dhaka -> Friday 10:00 tomorrow', () => {
    const s = nextSeededLiveSlot(new Date('2026-11-26T15:30:00Z'));
    expect(s.dateKey).toBe('2026-11-27');
    expect(s.kind).toBe('friday-morning');
  });

  it('Saturday 22:00 Dhaka -> Sunday 21:00', () => {
    const s = nextSeededLiveSlot(new Date('2026-11-28T16:00:00Z'));
    expect(s.dateKey).toBe('2026-11-29');
    expect(s.kind).toBe('evening');
  });
});
