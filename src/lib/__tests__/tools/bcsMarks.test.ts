import { describe, it, expect } from 'vitest';
import { BCS_STRUCTURE, calculateBcsMarks } from '../../tools/bcsMarks';

describe('calculateBcsMarks', () => {
  it('prelim 150 correct/30 wrong -> 135; full written + viva 80 -> 1115/1200', () => {
    const r = calculateBcsMarks({
      prelimCorrect: 150,
      prelimWrong: 30,
      written: { bangla: 200, english: 200, bangladeshAffairs: 200, internationalAffairs: 100, mathMental: 100, scienceTech: 100 },
      viva: 80,
    });
    expect(r.prelimScore).toBe(135);
    expect(r.writtenTotal).toBe(900);
    expect(r.grandTotal).toBe(1115);
    expect(r.overallPct).toBe(92.9);
  });
  it('structure totals: prelim 200, written 900, viva 100, grand 1200', () => {
    expect(BCS_STRUCTURE.prelimTotal).toBe(200);
    expect(BCS_STRUCTURE.writtenTotal).toBe(900);
    expect(BCS_STRUCTURE.vivaTotal).toBe(100);
    expect(BCS_STRUCTURE.grandTotal).toBe(1200);
    expect(BCS_STRUCTURE.writtenSubjects.reduce((s, x) => s + x.max, 0)).toBe(900);
  });
  it('breakdown: per-subject marks/max/%/lost, stage percentages, unattempted', () => {
    const r = calculateBcsMarks({
      prelimCorrect: 150,
      prelimWrong: 30,
      written: { bangla: 150, english: 140, bangladeshAffairs: 160, internationalAffairs: 70, mathMental: 80, scienceTech: 75 },
      viva: 80,
    });
    // Prelim 135/200 = 67.5%, unattempted 200-150-30 = 20.
    expect(r.prelimUnattempted).toBe(20);
    expect(r.prelimPct).toBe(67.5);
    // Written 675/900 = 75%, viva 80/100 = 80%, grand 890/1200 = 74.2%.
    expect(r.writtenTotal).toBe(675);
    expect(r.writtenPct).toBe(75);
    expect(r.vivaPct).toBe(80);
    expect(r.grandTotal).toBe(890);
    expect(r.overallPct).toBe(74.2);
    expect(r.breakdown).toHaveLength(8);
    expect(r.breakdown[0]).toMatchObject({ key: 'prelim', marks: 135, max: 200, pct: 67.5, lost: 65 });
    const bangla = r.breakdown.find((row) => row.key === 'bangla');
    expect(bangla).toMatchObject({ marks: 150, max: 200, pct: 75, lost: 50 });
    const science = r.breakdown.find((row) => row.key === 'scienceTech');
    expect(science).toMatchObject({ marks: 75, max: 100, pct: 75, lost: 25 });
    expect(r.breakdown[7]).toMatchObject({ key: 'viva', marks: 80, max: 100, pct: 80, lost: 20 });
    // Breakdown marks add up to the grand total.
    expect(r.breakdown.reduce((s, row) => s + row.marks, 0)).toBe(r.grandTotal);
  });
  it('throws when prelim correct+wrong exceeds 200', () => {
    expect(() => calculateBcsMarks({ prelimCorrect: 180, prelimWrong: 30, written: {}, viva: 0 })).toThrow();
  });
});
