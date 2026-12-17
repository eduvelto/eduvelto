import { describe, it, expect } from 'vitest';
import { calculateCreditCardPayoff, requiredMonthlyPayment } from '../../tools/creditCardPayoff';
import { calculateFreelanceFee } from '../../tools/freelanceFee';
import { calculateOutwardRemittance, calculateRemittance } from '../../tools/remittance';
import { calculateWalking, estimateStrideCm, parseWalkingField } from '../../tools/walkingGoal';
import { calculateIeltsBand } from '../../tools/ieltsBand';
import { parseMarksList } from '../../tools/gradeAnalyzer';
import { analyzeMarks, gradeForMarks, parseStudentRows } from '../../tools/gradeEngine';
import { buildMeritSheet } from '../../tools/meritRank';
import { analyzePassFail } from '../../tools/passFail';

describe('depth12B credit card payoff', () => {
  it('overflow throws instead of returning Infinity figures', () => {
    expect(() =>
      calculateCreditCardPayoff({ balance: 1e308, annualRatePercent: 24, monthlyPayment: 1e308 }),
    ).toThrow();
    expect(() =>
      requiredMonthlyPayment({ balance: 1e308, annualRatePercent: 1e6, months: 12 }),
    ).toThrow();
  });
  it('distinguishes payment-too-low from over-1200-months', () => {
    const low = calculateCreditCardPayoff({ balance: 100000, annualRatePercent: 24, monthlyPayment: 2000 });
    expect(low.payoffPossible).toBe(false);
    expect(low.impossibleReason).toBe('payment-too-low');
    const slow = calculateCreditCardPayoff({ balance: 1e12, annualRatePercent: 24, monthlyPayment: 2e10 + 0.01 });
    expect(slow.payoffPossible).toBe(false);
    expect(slow.impossibleReason).toBe('over-1200-months');
    const ok = calculateCreditCardPayoff({ balance: 100000, annualRatePercent: 24, monthlyPayment: 5000 });
    expect(ok.impossibleReason).toBeNull();
    expect(ok.months).toBe(26);
  });
});

describe('depth12B freelance fee', () => {
  const base = { grossUsd: 100, feePercent: 20, withdrawalFeeUsd: 0, usdToBdt: 120, targetNetUsd: 0 };
  it('withdrawal fee above the after-fee amount throws instead of a negative keep', () => {
    expect(() => calculateFreelanceFee({ ...base, grossUsd: 10, withdrawalFeeUsd: 20 })).toThrow();
  });
  it('money is rounded to cents and the target price is rounded up so the target is met', () => {
    const r = calculateFreelanceFee({ ...base, grossUsd: 33.33, feePercent: 10, targetNetUsd: 100 });
    expect(r.platformFeeUsd).toBe(3.33);
    expect(r.netUsd).toBe(30);
    const t = calculateFreelanceFee({ ...base, feePercent: 33, targetNetUsd: 100 });
    expect(t.chargeForTargetUsd).toBe(149.26);
    expect((t.chargeForTargetUsd as number) * 0.67).toBeGreaterThanOrEqual(100);
  });
});

describe('depth12B remittance', () => {
  it('overflow and unrepresentable reverse rate throw instead of Infinity', () => {
    expect(() => calculateRemittance({ amount: 1e308, rate: 1e308 })).toThrow();
    expect(() => calculateRemittance({ amount: 100, rate: 5e-324 })).toThrow();
    expect(() => calculateOutwardRemittance({ amount: 1e308, rate: 5e-324 })).toThrow();
  });
  it('received uses the rounded fee so the tiles add up', () => {
    const r = calculateRemittance({ amount: 1, rate: 100, fee: 10.005 });
    expect(r.fee).toBe(10.01);
    expect(r.received).toBe(89.99);
    expect(r.converted - r.fee + r.incentive).toBeCloseTo(r.received, 10);
  });
});

describe('depth12B walking goal', () => {
  it('fractional steps and overflow throw', () => {
    expect(() => calculateWalking({ steps: 10000.5, strideCm: 76, weightKg: 60, speedKmh: 5 })).toThrow();
    expect(() => calculateWalking({ steps: 1e308, strideCm: 76, weightKg: 60, speedKmh: 5 })).toThrow();
    expect(() => estimateStrideCm(1e308)).toThrow();
  });
  it('field parser accepts Bangla digits and separators, rejects hex', () => {
    expect(parseWalkingField('১০,০০০', true)).toBe(10000);
    expect(parseWalkingField('0x10', true)).toBeNull();
  });
});

describe('depth12B IELTS band', () => {
  it('reports the mean behind the overall band', () => {
    const r = calculateIeltsBand({ listeningRaw: 35, readingRaw: 30, readingModule: 'academic', writingBand: 6.5, speakingBand: 7 });
    expect(r.mean).toBeCloseTo(7.125, 10);
    expect(r.overall).toBe(7);
    const low = calculateIeltsBand({ listeningRaw: 5, readingRaw: 30, readingModule: 'academic', writingBand: 6.5, speakingBand: 7 });
    expect(low.mean).toBeNull();
  });
  it('an unknown reading module throws instead of silently using General', () => {
    expect(() =>
      calculateIeltsBand({ listeningRaw: 35, readingRaw: 30, readingModule: 'bogus' as never, writingBand: 6.5, speakingBand: 7 }),
    ).toThrow();
  });
});

describe('depth12B grade / merit / pass-fail', () => {
  it('pass mark must be a real number from 1 to 100', () => {
    expect(() => gradeForMarks(85, Number.NaN)).toThrow();
    expect(() => gradeForMarks(0, 0)).toThrow();
    expect(() => gradeForMarks(85, 101)).toThrow();
    expect(() => analyzePassFail('Rahim, 85, 72', 0)).toThrow();
  });
  it('decimal marks total without float dust; danda separates marks', () => {
    expect(analyzeMarks([85.1, 72.2]).total).toBe(157.3);
    expect(parseMarksList('৮৫। ৭২')).toEqual([85, 72]);
  });
  it('a student line with an out-of-range or trailing junk mark throws instead of vanishing', () => {
    expect(() => parseStudentRows('Rahim, 85, 72\nKarim, 90, 150')).toThrow();
    expect(() => parseStudentRows('Rahim, 85, abc')).toThrow();
    expect(() => parseStudentRows('85, 72')).toThrow();
    // A spreadsheet header with no numbers is still skipped.
    expect(parseStudentRows('Name, Bangla, English\nRahim, 85, 72')).toEqual([{ name: 'Rahim', marks: [85, 72] }]);
  });
  it('merit topper is the highest passed student; differing subject counts are flagged', () => {
    const sheet = buildMeritSheet('Rahim, 100, 20\nKarim, 90, 88');
    expect(sheet.topper?.name).toBe('Karim');
    expect(buildMeritSheet('Rahim, 20, 25').topper).toBeNull();
    expect(buildMeritSheet('Rahim, 85, 72\nKarim, 90').subjectCountsDiffer).toBe(true);
    expect(buildMeritSheet('Rahim, 85, 72\nKarim, 90, 88').subjectCountsDiffer).toBe(false);
  });
});
