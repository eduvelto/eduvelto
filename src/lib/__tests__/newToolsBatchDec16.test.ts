// Eduvelto — new tools batch (16 Dec 2026): mess meal rate,
// freelance platform fee, IELTS/PTE/TOEFL/Duolingo score
// converter, application deadline tracker. Engine logic only.
import { describe, expect, it } from 'vitest';
import { calculateMessMeal } from '../tools/messMeal';
import { calculateFreelanceFee } from '../tools/freelanceFee';
import { convertEnglishTestScore } from '../tools/englishTestScore';
import { evaluateDeadlines, todayString } from '../tools/deadlineTracker';

describe('calculateMessMeal', () => {
  it('divides bazar by total meals and settles each deposit', () => {
    const r = calculateMessMeal({
      bazarCost: 18000,
      sharedCost: 3000,
      members: [
        { name: 'A', meals: 60, deposit: 4000 },
        { name: 'B', meals: 50, deposit: 4000 },
        { name: 'C', meals: 40, deposit: 4000 },
      ],
    });
    expect(r.totalMeals).toBe(150);
    expect(r.mealRate).toBe(120);
    expect(r.sharedSharePerMember).toBe(1000);
    expect(r.members[0].totalCost).toBe(8200);
    expect(r.members[0].balance).toBe(-4200);
    expect(r.members[2].totalCost).toBe(5800);
    expect(r.members[2].balance).toBe(-1800);
  });

  it('refunds a member who ate less than their deposit covers', () => {
    const r = calculateMessMeal({
      bazarCost: 9000,
      sharedCost: 0,
      members: [
        { name: 'A', meals: 30, deposit: 5000 },
        { name: 'B', meals: 60, deposit: 5000 },
      ],
    });
    expect(r.mealRate).toBe(100);
    expect(r.members[0].balance).toBe(2000);
    expect(r.members[1].balance).toBe(-1000);
  });

  it('rejects empty members, zero meals and negative amounts', () => {
    expect(() =>
      calculateMessMeal({ bazarCost: 100, sharedCost: 0, members: [] }),
    ).toThrow();
    expect(() =>
      calculateMessMeal({
        bazarCost: 100,
        sharedCost: 0,
        members: [{ name: 'A', meals: 0, deposit: 0 }],
      }),
    ).toThrow('total meals');
    expect(() =>
      calculateMessMeal({
        bazarCost: -1,
        sharedCost: 0,
        members: [{ name: 'A', meals: 1, deposit: 0 }],
      }),
    ).toThrow();
  });
});

describe('calculateFreelanceFee', () => {
  it('keeps 80% of a Fiverr order before withdrawal', () => {
    const r = calculateFreelanceFee({
      grossUsd: 100,
      feePercent: 20,
      withdrawalFeeUsd: 0,
      usdToBdt: 120,
      targetNetUsd: 0,
    });
    expect(r.platformFeeUsd).toBe(20);
    expect(r.netUsd).toBe(80);
    expect(r.netBdt).toBe(9600);
    expect(r.keepPercent).toBe(80);
    expect(r.chargeForTargetUsd).toBeNull();
  });

  it('subtracts the withdrawal fee and prices a take-home target', () => {
    const r = calculateFreelanceFee({
      grossUsd: 500,
      feePercent: 10,
      withdrawalFeeUsd: 5,
      usdToBdt: 122,
      targetNetUsd: 400,
    });
    expect(r.netAfterFeeUsd).toBe(450);
    expect(r.netUsd).toBe(445);
    expect(r.netBdt).toBe(445 * 122);
    expect(r.chargeForTargetUsd).toBeCloseTo(450, 6);
  });

  it('rejects a zero order, a fee above 90% and a bad rate', () => {
    const base = {
      grossUsd: 100,
      feePercent: 20,
      withdrawalFeeUsd: 0,
      usdToBdt: 120,
      targetNetUsd: 0,
    };
    expect(() => calculateFreelanceFee({ ...base, grossUsd: 0 })).toThrow();
    expect(() => calculateFreelanceFee({ ...base, feePercent: 95 })).toThrow();
    expect(() => calculateFreelanceFee({ ...base, usdToBdt: 0 })).toThrow();
  });
});

describe('convertEnglishTestScore', () => {
  it('matches IELTS 6.5 to PTE 55–62, TOEFL 4.5 / 81–90, Duolingo 120–125', () => {
    const row = convertEnglishTestScore('ielts', 6.5);
    expect(row.pte).toEqual([55, 62]);
    expect(row.toeflNew).toBe(4.5);
    expect(row.toeflOld).toEqual([81, 90]);
    expect(row.duolingo).toEqual([120, 125]);
    expect(row.cefr).toBe('B2–C1');
  });

  it('reads a PTE, TOEFL and Duolingo score back to its IELTS band', () => {
    expect(convertEnglishTestScore('pte', 66).ielts).toBe(7.0);
    expect(convertEnglishTestScore('toeflOld', 85).ielts).toBe(6.5);
    expect(convertEnglishTestScore('duolingo', 110).ielts).toBe(6.0);
    expect(convertEnglishTestScore('toeflNew', 5.0).ielts).toBe(7.0);
  });

  it('clamps scores past the table ends and rejects impossible scores', () => {
    expect(convertEnglishTestScore('pte', 90).ielts).toBe(9.0);
    expect(convertEnglishTestScore('pte', 10).ielts).toBe(4.0);
    expect(convertEnglishTestScore('toeflNew', 6.0).ielts).toBe(8.0);
    expect(() => convertEnglishTestScore('ielts', 9.5)).toThrow();
    expect(() => convertEnglishTestScore('pte', 95)).toThrow();
    expect(() => convertEnglishTestScore('duolingo', 5)).toThrow();
  });
});

describe('evaluateDeadlines', () => {
  it('sorts soonest first and labels each status', () => {
    const r = evaluateDeadlines(
      [
        { title: 'Scholarship', date: '2026-12-31' },
        { title: 'Job circular', date: '2026-12-20' },
        { title: 'Admission', date: '2026-12-16' },
        { title: 'Old circular', date: '2026-12-10' },
      ],
      '2026-12-16',
    );
    expect(r.map((x) => x.title)).toEqual([
      'Admission',
      'Job circular',
      'Scholarship',
      'Old circular',
    ]);
    expect(r.map((x) => x.daysLeft)).toEqual([0, 4, 15, -6]);
    expect(r.map((x) => x.status)).toEqual(['today', 'soon', 'open', 'overdue']);
  });

  it('counts whole calendar days across months and years', () => {
    const r = evaluateDeadlines([{ title: 'A', date: '2027-01-05' }], '2026-12-16');
    expect(r[0].daysLeft).toBe(20);
    expect(todayString(new Date(2026, 11, 16))).toBe('2026-12-16');
  });

  it('rejects invalid dates and empty titles', () => {
    expect(() =>
      evaluateDeadlines([{ title: 'A', date: '2026-02-30' }], '2026-12-16'),
    ).toThrow('invalid date');
    expect(() =>
      evaluateDeadlines([{ title: ' ', date: '2026-12-20' }], '2026-12-16'),
    ).toThrow('title required');
  });
});
