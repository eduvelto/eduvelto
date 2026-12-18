import { describe, expect, it } from 'vitest';
import { marksPercentageCalculatorSpec } from '../../tools/specs/marksPercentageCalculator';
import { medicineDosageCalculatorSpec } from '../../tools/specs/medicineDosageCalculator';
import { mobileBudgetPickerSpec } from '../../tools/specs/mobileBudgetPicker';
import { moonPhaseCalculatorSpec } from '../../tools/specs/moonPhaseCalculator';
import { netWorthCalculatorSpec } from '../../tools/specs/netWorthCalculator';
import { ohmsLawCalculatorSpec } from '../../tools/specs/ohmsLawCalculator';
import { oneRepMaxCalculatorSpec } from '../../tools/specs/oneRepMaxCalculator';
import { onlineClassDataCalculatorSpec } from '../../tools/specs/onlineClassDataCalculator';

// Depth20 slice B: marks-percentage / medicine-dosage / mobile-budget /
// moon-phase / net-worth / ohms-law / one-rep-max / online-class-data.
// Mobile spec tiers and Zoom data rates are dated guidance — untouched;
// guards, validation and display honesty only. Medicine stays pure
// arithmetic on the prescribed figure, never dose advice.

const specs = [
  marksPercentageCalculatorSpec,
  medicineDosageCalculatorSpec,
  mobileBudgetPickerSpec,
  moonPhaseCalculatorSpec,
  netWorthCalculatorSpec,
  ohmsLawCalculatorSpec,
  oneRepMaxCalculatorSpec,
  onlineClassDataCalculatorSpec,
];

describe('depth20B examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
});

describe('depth20B blank/boolean/non-finite are not numbers', () => {
  it('blank is invalid, never 0 with ok:true', () => {
    expect(marksPercentageCalculatorSpec.compute({ obtainedMarks: '', totalMarks: 500 }).ok).toBe(false);
    expect(medicineDosageCalculatorSpec.compute({ weight: '', dosePerKg: 15, dosesPerDay: 3 }).ok).toBe(false);
    expect(mobileBudgetPickerSpec.compute({ budget: '', priority: 'general' }).ok).toBe(false);
    expect(netWorthCalculatorSpec.compute({ totalAssets: '', totalLiabilities: '' }).ok).toBe(false);
    expect(ohmsLawCalculatorSpec.compute({ voltage: '', resistance: 6 }).ok).toBe(false);
    expect(oneRepMaxCalculatorSpec.compute({ weightKg: '', reps: 8 }).ok).toBe(false);
    expect(onlineClassDataCalculatorSpec.compute({ hours: '', quality: '1080', weeks: 4 }).ok).toBe(false);
  });
  it('booleans are not 1', () => {
    expect(marksPercentageCalculatorSpec.compute({ obtainedMarks: true, totalMarks: 500 }).ok).toBe(false);
    expect(medicineDosageCalculatorSpec.compute({ weight: true, dosePerKg: true, dosesPerDay: true }).ok).toBe(false);
    expect(mobileBudgetPickerSpec.compute({ budget: true, priority: 'general' }).ok).toBe(false);
    expect(netWorthCalculatorSpec.compute({ totalAssets: true, totalLiabilities: 0 }).ok).toBe(false);
    expect(ohmsLawCalculatorSpec.compute({ voltage: true, resistance: true }).ok).toBe(false);
    expect(oneRepMaxCalculatorSpec.compute({ weightKg: true, reps: true }).ok).toBe(false);
    expect(onlineClassDataCalculatorSpec.compute({ hours: true, quality: '1080', weeks: true }).ok).toBe(false);
  });
  it('NaN, Infinity and 1e308 are rejected everywhere', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, 1e308]) {
      expect(marksPercentageCalculatorSpec.compute({ obtainedMarks: bad, totalMarks: 500 }).ok).toBe(false);
      expect(medicineDosageCalculatorSpec.compute({ weight: bad, dosePerKg: 15, dosesPerDay: 3 }).ok).toBe(false);
      expect(mobileBudgetPickerSpec.compute({ budget: bad, priority: 'general' }).ok).toBe(false);
      expect(netWorthCalculatorSpec.compute({ totalAssets: bad, totalLiabilities: 0 }).ok).toBe(false);
      expect(ohmsLawCalculatorSpec.compute({ voltage: bad, resistance: 6 }).ok).toBe(false);
      expect(oneRepMaxCalculatorSpec.compute({ weightKg: bad, reps: 8 }).ok).toBe(false);
      expect(onlineClassDataCalculatorSpec.compute({ hours: bad, quality: '1080', weeks: 4 }).ok).toBe(false);
    }
  });
  it('Bangla digits are accepted', () => {
    const marks = marksPercentageCalculatorSpec.compute({ obtainedMarks: '৪২৫', totalMarks: '৫০০' });
    expect(marks.ok && marks.headline).toBe('85%');
    const med = medicineDosageCalculatorSpec.compute({ weight: '২০', dosePerKg: '১৫', dosesPerDay: '৩' });
    expect(med.ok && med.headline).toBe('300 mg');
    const mobile = mobileBudgetPickerSpec.compute({ budget: '২০০০০', priority: 'general' });
    expect(mobile.ok && mobile.headline).toBe('মিড-রেঞ্জ');
    const net = netWorthCalculatorSpec.compute({ totalAssets: '২৫০০০০০', totalLiabilities: '৮০০০০০' });
    expect(net.ok && net.headline).toBe('৳1,700,000');
    const ohms = ohmsLawCalculatorSpec.compute({ voltage: '১২', resistance: '৬' });
    expect(ohms.ok && ohms.headline).toBe('2 A');
    const orm = oneRepMaxCalculatorSpec.compute({ weightKg: '৬০', reps: '৮' });
    expect(orm.ok && orm.headline).toBe('76');
    const data = onlineClassDataCalculatorSpec.compute({ hours: '১০', quality: '1080', weeks: '৪' });
    expect(data.ok && data.headline).toBe('10.8 GB/সপ্তাহ');
  });
});

describe('depth20B tool-specific fixes', () => {
  it('marks: tiny percentage does not display as fake 0%', () => {
    const r = marksPercentageCalculatorSpec.compute({ obtainedMarks: 0.001, totalMarks: 10000 });
    expect(r.ok && r.headline).toBe('0.00001%');
  });
  it('medicine: fractional doses rejected; note warns on decimal point', () => {
    expect(medicineDosageCalculatorSpec.compute({ weight: 20, dosePerKg: 15, dosesPerDay: 2.5 }).ok).toBe(false);
    const r = medicineDosageCalculatorSpec.compute({ weight: 20, dosePerKg: 15, dosesPerDay: 3 });
    if (r.ok) {
      expect(r.tiles[0].value).toBe('900 mg');
      expect(r.note?.en).toContain('decimal point');
      expect(r.note?.en).toContain('exactly as your doctor prescribed');
    }
  });
  it('mobile: prototype-chain priorities rejected, fractional budget tiers by lower bound', () => {
    for (const p of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
      expect(mobileBudgetPickerSpec.compute({ budget: 20000, priority: p }).ok, p).toBe(false);
    }
    // 14,999.50 is real money just under the 15,000 tier bound: it
    // stays in the budget tier and displays the fraction (fix5).
    const frac = mobileBudgetPickerSpec.compute({ budget: 14999.5, priority: 'general' });
    expect(frac.ok && frac.headline).toBe('বাজেট ফোন');
    expect(frac.ok && frac.tiles[5].value).toBe('৳14,999.5');
    const lo = mobileBudgetPickerSpec.compute({ budget: 14999, priority: 'general' });
    expect(lo.ok && lo.headline).toBe('বাজেট ফোন');
    const hi = mobileBudgetPickerSpec.compute({ budget: 15000, priority: 'general' });
    expect(hi.ok && hi.headline).toBe('মিড-রেঞ্জ');
  });
  it('moon: impossible dates and non-string dates rejected; early years work', () => {
    expect(moonPhaseCalculatorSpec.compute({ date: '2026-02-30' }).ok).toBe(false);
    expect(moonPhaseCalculatorSpec.compute({ date: '2026-13-01' }).ok).toBe(false);
    expect(moonPhaseCalculatorSpec.compute({ date: true }).ok).toBe(false);
    const early = moonPhaseCalculatorSpec.compute({ date: '0099-06-15' });
    expect(early.ok).toBe(true);
    if (early.ok) expect(early.tiles[2].value).toMatch(/^0099-/);
  });
  it('net worth: zero is Zero, not Positive; tiny negative shows its sign', () => {
    const zero = netWorthCalculatorSpec.compute({ totalAssets: 500, totalLiabilities: 500 });
    if (zero.ok) expect(zero.tiles[2].value).toBe('শূন্য / Zero');
    const tiny = netWorthCalculatorSpec.compute({ totalAssets: 0, totalLiabilities: 0.001 });
    expect(tiny.ok && tiny.headline).toBe('৳-0.001');
    if (tiny.ok) expect(tiny.tiles[2].value).toBe('ঋণাত্মক / Negative');
  });
  it('ohms: tiny current does not display as 0 A', () => {
    const r = ohmsLawCalculatorSpec.compute({ voltage: 0.001, resistance: 1000000 });
    expect(r.ok && r.headline).toBe('0.000000001 A');
  });
  it('one-rep max: 1 rep is the lifted weight, no Epley uplift', () => {
    const r = oneRepMaxCalculatorSpec.compute({ weightKg: 60, reps: 1 });
    expect(r.ok && r.headline).toBe('60');
    if (r.ok) expect(r.tiles[0].value).toBe('60 kg');
    const tiny = oneRepMaxCalculatorSpec.compute({ weightKg: 0.001, reps: 2 });
    expect(tiny.ok && tiny.headline).toBe('0.001067');
  });
  it('online class: total labelled by weeks, not per month; tiny data shown', () => {
    const r = onlineClassDataCalculatorSpec.compute({ hours: 10, quality: '1080', weeks: 52 });
    if (r.ok) {
      expect(r.tiles[0].label.en).toBe('Total data for 52 weeks');
      expect(r.copyText).toContain('in total');
      expect(r.copyText).not.toContain('/month');
    }
    expect(onlineClassDataCalculatorSpec.compute({ hours: 10, quality: 'constructor', weeks: 4 }).ok).toBe(false);
    expect(onlineClassDataCalculatorSpec.compute({ hours: 10, quality: true, weeks: 4 }).ok).toBe(false);
    const tiny = onlineClassDataCalculatorSpec.compute({ hours: 0.0001, quality: '30', weeks: 1 });
    expect(tiny.ok && tiny.headline).toBe('0.000003 GB/সপ্তাহ');
  });
});
