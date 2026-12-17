import { describe, expect, it } from 'vitest';
import { babyAgeCalculatorSpec } from '../../tools/specs/babyAgeCalculator';
import { bloodAlcoholCalculatorSpec } from '../../tools/specs/bloodAlcoholCalculator';
import { bloodDonationEligibilityCheckerSpec } from '../../tools/specs/bloodDonationEligibilityChecker';
import { calorieBurnCalculatorSpec } from '../../tools/specs/calorieBurnCalculator';
import { calorieDeficitCalculatorSpec } from '../../tools/specs/calorieDeficitCalculator';
import { cholesterolCheckerSpec } from '../../tools/specs/cholesterolChecker';
import { conceptionDateCalculatorSpec } from '../../tools/specs/conceptionDateCalculator';
import { diabetesRiskCalculatorSpec } from '../../tools/specs/diabetesRiskCalculator';

// Depth18 slice B: baby-age / blood-alcohol / blood-donation /
// calorie-burn / calorie-deficit / cholesterol / conception-date /
// diabetes-risk. Health figures are estimates with disclaimers kept;
// guards, validation and honesty wording only.

const specs = [
  babyAgeCalculatorSpec,
  bloodAlcoholCalculatorSpec,
  bloodDonationEligibilityCheckerSpec,
  calorieBurnCalculatorSpec,
  calorieDeficitCalculatorSpec,
  cholesterolCheckerSpec,
  conceptionDateCalculatorSpec,
  diabetesRiskCalculatorSpec,
];

describe('depth18B examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
  it('guide examples recompute', () => {
    const baby = babyAgeCalculatorSpec.compute({ birthDate: '2025-06-15', asOfDate: '2026-12-03' });
    if (baby.ok) expect(baby.tiles.map((t) => t.value)).toContain('536');
    const bac = bloodAlcoholCalculatorSpec.compute({ standardDrinks: 2, weightKg: 70, gender: 'male', hoursSinceFirst: 1 });
    if (bac.ok) expect(bac.tiles.map((t) => t.value)).toContain('2.92 ঘণ্টা');
    const burn = calorieBurnCalculatorSpec.compute({ activity: 'running', weightKg: 70, durationMinutes: 30 });
    if (burn.ok) expect(burn.tiles.map((t) => t.value)).toContain('686 kcal');
    const deficit = calorieDeficitCalculatorSpec.compute({ tdee: 2200, lossKg: 5, deficit: 500 });
    if (deficit.ok) expect(deficit.tiles.map((t) => t.value)).toContain('1,700 kcal/দিন');
    const diabetes = diabetesRiskCalculatorSpec.compute({ ...diabetesRiskCalculatorSpec.example.inputs });
    if (diabetes.ok) expect(diabetes.tiles.map((t) => t.value)).toContain('29.41');
    const conception = conceptionDateCalculatorSpec.compute({ method: 'last-period', lastPeriod: '2026-01-01', dueDate: '2026-10-08' });
    expect(conception.ok && conception.headline).toBe('15 Jan 2026');
  });
});

describe('depth18B baby age', () => {
  it('month-end borrow never headlines negative days', () => {
    // 31 Jan -> 1 Mar previously borrowed only February: "-2 days".
    const r = babyAgeCalculatorSpec.compute({ birthDate: '2025-01-31', asOfDate: '2025-03-01' });
    expect(r.ok && r.headline).toBe('0 বছর, 0 মাস, 29 দিন');
    const feb = babyAgeCalculatorSpec.compute({ birthDate: '2025-01-31', asOfDate: '2025-02-28' });
    expect(feb.ok && feb.headline).toBe('0 বছর, 0 মাস, 28 দিন');
    const leap = babyAgeCalculatorSpec.compute({ birthDate: '2024-02-29', asOfDate: '2025-03-01' });
    expect(leap.ok && leap.headline).toBe('1 বছর, 0 মাস, 0 দিন');
  });
  it('birth day itself is age zero; before/impossible/far dates error', () => {
    const same = babyAgeCalculatorSpec.compute({ birthDate: '2026-01-01', asOfDate: '2026-01-01' });
    expect(same.ok && same.headline).toBe('0 বছর, 0 মাস, 0 দিন');
    expect(babyAgeCalculatorSpec.compute({ birthDate: '2026-01-02', asOfDate: '2026-01-01' }).ok).toBe(false);
    expect(babyAgeCalculatorSpec.compute({ birthDate: '2025-02-30', asOfDate: '2026-01-01' }).ok).toBe(false);
    expect(babyAgeCalculatorSpec.compute({ birthDate: '2999-01-01', asOfDate: '3000-01-01' }).ok).toBe(false);
    expect(babyAgeCalculatorSpec.compute({ birthDate: '1899-01-01', asOfDate: '1900-01-01' }).ok).toBe(false);
    expect(babyAgeCalculatorSpec.compute({ birthDate: '', asOfDate: '2026-01-01' }).ok).toBe(false);
    expect(babyAgeCalculatorSpec.compute({ birthDate: true, asOfDate: '2026-01-01' }).ok).toBe(false);
  });
  it('Bangla-digit dates compute the same', () => {
    const r = babyAgeCalculatorSpec.compute({ birthDate: '২০২৫-০৬-১৫', asOfDate: '২০২৬-১২-০৩' });
    expect(r.ok && r.headline).toBe('1 বছর, 5 মাস, 18 দিন');
  });
});

describe('depth18B blood alcohol', () => {
  const base = { standardDrinks: 2, weightKg: 70, gender: 'male', hoursSinceFirst: 1 };
  it('blank/boolean never become 0 or 1', () => {
    // Blank hours previously computed as 0 hours since the first drink.
    expect(bloodAlcoholCalculatorSpec.compute({ ...base, hoursSinceFirst: '' }).ok).toBe(false);
    expect(bloodAlcoholCalculatorSpec.compute({ ...base, standardDrinks: '' }).ok).toBe(false);
    expect(bloodAlcoholCalculatorSpec.compute({ ...base, standardDrinks: true }).ok).toBe(false);
    expect(bloodAlcoholCalculatorSpec.compute({ ...base, hoursSinceFirst: true }).ok).toBe(false);
    expect(bloodAlcoholCalculatorSpec.compute({ ...base, weightKg: Number.NaN }).ok).toBe(false);
    expect(bloodAlcoholCalculatorSpec.compute({ ...base, weightKg: Number.POSITIVE_INFINITY }).ok).toBe(false);
  });
  it('Bangla digits compute the same; bogus gender errors', () => {
    const r = bloodAlcoholCalculatorSpec.compute({ standardDrinks: '২', weightKg: '৭০', gender: 'male', hoursSinceFirst: '১' });
    expect(r.ok && r.headline).toBe('0.044%');
    expect(bloodAlcoholCalculatorSpec.compute({ ...base, gender: 'constructor' }).ok).toBe(false);
    expect(bloodAlcoholCalculatorSpec.compute({ ...base, standardDrinks: -1 }).ok).toBe(false);
    expect(bloodAlcoholCalculatorSpec.compute({ ...base, standardDrinks: 1000 }).ok).toBe(false);
  });
  it('extreme BAC carries an emergency warning, not a plain estimate', () => {
    const r = bloodAlcoholCalculatorSpec.compute({ standardDrinks: 20, weightKg: 30, gender: 'female', hoursSinceFirst: 0 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.note?.en).toContain('emergency medical help');
  });
});

describe('depth18B blood donation eligibility', () => {
  const base = { age: 25, weight: 60, sex: 'male', daysSince: 100 };
  it('blank never becomes 0 (blank daysSince was "never donated" -> Eligible)', () => {
    expect(bloodDonationEligibilityCheckerSpec.compute({ ...base, daysSince: '' }).ok).toBe(false);
    expect(bloodDonationEligibilityCheckerSpec.compute({ ...base, age: '' }).ok).toBe(false);
    expect(bloodDonationEligibilityCheckerSpec.compute({ ...base, weight: '' }).ok).toBe(false);
    expect(bloodDonationEligibilityCheckerSpec.compute({ ...base, daysSince: true }).ok).toBe(false);
    expect(bloodDonationEligibilityCheckerSpec.compute({ ...base, age: Number.NaN }).ok).toBe(false);
  });
  it('Bangla digits, fractional age/days and bogus sex', () => {
    const r = bloodDonationEligibilityCheckerSpec.compute({ age: '২৫', weight: '৬০', sex: 'male', daysSince: '১০০' });
    expect(r.ok && r.headline).toBe('Eligible');
    expect(bloodDonationEligibilityCheckerSpec.compute({ ...base, age: 25.5 }).ok).toBe(false);
    expect(bloodDonationEligibilityCheckerSpec.compute({ ...base, daysSince: 100.5 }).ok).toBe(false);
    expect(bloodDonationEligibilityCheckerSpec.compute({ ...base, sex: '__proto__' }).ok).toBe(false);
  });
  it('rules still classify', () => {
    const never = bloodDonationEligibilityCheckerSpec.compute({ ...base, daysSince: 0 });
    expect(never.ok && never.headline).toBe('Eligible');
    const female = bloodDonationEligibilityCheckerSpec.compute({ ...base, sex: 'female' });
    expect(female.ok && female.headline).toBe('Not Eligible');
    const young = bloodDonationEligibilityCheckerSpec.compute({ ...base, age: 17 });
    expect(young.ok && young.headline).toBe('Not Eligible');
    const light = bloodDonationEligibilityCheckerSpec.compute({ ...base, weight: 49.9 });
    expect(light.ok && light.headline).toBe('Not Eligible');
  });
});

describe('depth18B calorie burn', () => {
  const base = { activity: 'running', weightKg: 70, durationMinutes: 30 };
  it('prototype-chain activity values error instead of a NaN headline', () => {
    for (const activity of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'bogus']) {
      expect(calorieBurnCalculatorSpec.compute({ ...base, activity }).ok, activity).toBe(false);
    }
  });
  it('blank/boolean/Bangla digits', () => {
    expect(calorieBurnCalculatorSpec.compute({ ...base, weightKg: '' }).ok).toBe(false);
    expect(calorieBurnCalculatorSpec.compute({ ...base, durationMinutes: '' }).ok).toBe(false);
    expect(calorieBurnCalculatorSpec.compute({ ...base, weightKg: true }).ok).toBe(false);
    expect(calorieBurnCalculatorSpec.compute({ ...base, durationMinutes: true }).ok).toBe(false);
    const r = calorieBurnCalculatorSpec.compute({ activity: 'running', weightKg: '৭০', durationMinutes: '৩০' });
    expect(r.ok && r.headline).toBe('343');
    expect(calorieBurnCalculatorSpec.compute({ ...base, weightKg: -70 }).ok).toBe(false);
    expect(calorieBurnCalculatorSpec.compute({ ...base, durationMinutes: 100000 }).ok).toBe(false);
  });
});

describe('depth18B calorie deficit', () => {
  const base = { tdee: 2200, lossKg: 5, deficit: 500 };
  it('blank/boolean never compute', () => {
    expect(calorieDeficitCalculatorSpec.compute({ ...base, tdee: '' }).ok).toBe(false);
    expect(calorieDeficitCalculatorSpec.compute({ ...base, lossKg: '' }).ok).toBe(false);
    expect(calorieDeficitCalculatorSpec.compute({ ...base, deficit: '' }).ok).toBe(false);
    // Boolean deficit previously became 1 kcal/day -> a 38,500-day plan.
    expect(calorieDeficitCalculatorSpec.compute({ ...base, deficit: true }).ok).toBe(false);
    expect(calorieDeficitCalculatorSpec.compute({ ...base, lossKg: true }).ok).toBe(false);
    expect(calorieDeficitCalculatorSpec.compute({ ...base, tdee: Number.POSITIVE_INFINITY }).ok).toBe(false);
  });
  it('Bangla digits and range guards', () => {
    const r = calorieDeficitCalculatorSpec.compute({ tdee: '২২০০', lossKg: '৫', deficit: '৫০০' });
    expect(r.ok && r.headline).toBe('77 দিন');
    expect(calorieDeficitCalculatorSpec.compute({ ...base, deficit: 2200 }).ok).toBe(false);
    expect(calorieDeficitCalculatorSpec.compute({ ...base, deficit: 0.5 }).ok).toBe(false);
    expect(calorieDeficitCalculatorSpec.compute({ ...base, lossKg: -5 }).ok).toBe(false);
  });
  it('very low target calories carry a supervision warning', () => {
    const r = calorieDeficitCalculatorSpec.compute({ tdee: 2200, lossKg: 5, deficit: 1500 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.note?.en).toContain('medical supervision');
  });
});

describe('depth18B cholesterol', () => {
  const base = { total: 220, ldl: 140, hdl: 45 };
  it('blank/boolean/NaN never classify as desirable or optimal', () => {
    expect(cholesterolCheckerSpec.compute({ ...base, total: '' }).ok).toBe(false);
    // Boolean true previously became 1 mg/dL -> "Desirable"/"Optimal".
    expect(cholesterolCheckerSpec.compute({ total: true, ldl: true, hdl: 45 }).ok).toBe(false);
    expect(cholesterolCheckerSpec.compute({ ...base, ldl: Number.NaN }).ok).toBe(false);
    expect(cholesterolCheckerSpec.compute({ ...base, total: 0, ldl: 0, hdl: 0 }).ok).toBe(false);
    expect(cholesterolCheckerSpec.compute({ ...base, total: 100000 }).ok).toBe(false);
  });
  it('Bangla digits compute the same', () => {
    const r = cholesterolCheckerSpec.compute({ total: '২২০', ldl: '১৪০', hdl: '৪৫' });
    expect(r.ok && r.headline).toBe('সীমান্ত উচ্চ');
  });
  it('inconsistent values (total well below LDL + HDL) error', () => {
    expect(cholesterolCheckerSpec.compute({ total: 100, ldl: 140, hdl: 45 }).ok).toBe(false);
    const edge = cholesterolCheckerSpec.compute({ total: 185, ldl: 140, hdl: 45 });
    expect(edge.ok).toBe(true);
  });
  it('band boundaries still classify', () => {
    const high = cholesterolCheckerSpec.compute({ total: 240, ldl: 190, hdl: 40 });
    expect(high.ok && high.headline).toBe('উচ্চ');
    if (high.ok) expect(high.tiles.map((t) => t.value).join(' ')).toContain('খুব উচ্চ');
  });
});

describe('depth18B conception date', () => {
  const base = { method: 'due-date', dueDate: '2026-10-08', lastPeriod: '2026-01-01' };
  it('unknown method errors instead of falling through to due-date', () => {
    expect(conceptionDateCalculatorSpec.compute({ ...base, method: 'constructor' }).ok).toBe(false);
    expect(conceptionDateCalculatorSpec.compute({ ...base, method: 'bogus' }).ok).toBe(false);
    expect(conceptionDateCalculatorSpec.compute({ ...base, method: true }).ok).toBe(false);
  });
  it('Bangla-digit dates compute the same; impossible/blank error', () => {
    const r = conceptionDateCalculatorSpec.compute({ ...base, dueDate: '২০২৬-১০-০৮' });
    expect(r.ok && r.headline).toBe('15 Jan 2026');
    expect(conceptionDateCalculatorSpec.compute({ ...base, dueDate: '2026-02-30' }).ok).toBe(false);
    expect(conceptionDateCalculatorSpec.compute({ ...base, dueDate: '' }).ok).toBe(false);
    expect(conceptionDateCalculatorSpec.compute({ ...base, dueDate: true }).ok).toBe(false);
    expect(conceptionDateCalculatorSpec.compute({ ...base, dueDate: '1800-10-08' }).ok).toBe(false);
    expect(conceptionDateCalculatorSpec.compute({ method: 'last-period', lastPeriod: '', dueDate: '2026-10-08' }).ok).toBe(false);
  });
});

describe('depth18B diabetes risk', () => {
  const base = { ...diabetesRiskCalculatorSpec.example.inputs };
  it('blank/boolean/NaN never score as low risk', () => {
    expect(diabetesRiskCalculatorSpec.compute({ ...base, age: '' }).ok).toBe(false);
    expect(diabetesRiskCalculatorSpec.compute({ ...base, weightKg: '' }).ok).toBe(false);
    expect(diabetesRiskCalculatorSpec.compute({ ...base, waistCm: true }).ok).toBe(false);
    expect(diabetesRiskCalculatorSpec.compute({ ...base, heightCm: Number.NaN }).ok).toBe(false);
    expect(diabetesRiskCalculatorSpec.compute({ ...base, age: 50.5 }).ok).toBe(false);
  });
  it('Bangla digits compute the same; bogus selects error', () => {
    const r = diabetesRiskCalculatorSpec.compute({
      age: '৫০', sex: 'male', weightKg: '৮৫', heightCm: '১৭০', waistCm: '১০০',
      activity: 'no', familyHistory: 'first', highGlucose: false, bpMedicine: false,
    });
    expect(r.ok && r.headline).toBe('13');
    expect(diabetesRiskCalculatorSpec.compute({ ...base, sex: 'constructor' }).ok).toBe(false);
    expect(diabetesRiskCalculatorSpec.compute({ ...base, activity: '__proto__' }).ok).toBe(false);
    expect(diabetesRiskCalculatorSpec.compute({ ...base, familyHistory: 'bogus' }).ok).toBe(false);
  });
  it('score extremes classify honestly', () => {
    const max = diabetesRiskCalculatorSpec.compute({
      age: 70, sex: 'male', weightKg: 120, heightCm: 170, waistCm: 120,
      activity: 'no', familyHistory: 'first', highGlucose: true, bpMedicine: true,
    });
    expect(max.ok && max.headline).toBe('25');
    if (max.ok) expect(max.headlineLabel.en).toContain('Very high risk');
    const min = diabetesRiskCalculatorSpec.compute({
      age: 30, sex: 'female', weightKg: 55, heightCm: 165, waistCm: 70,
      activity: 'yes', familyHistory: 'none', highGlucose: false, bpMedicine: false,
    });
    expect(min.ok && min.headline).toBe('0');
    if (min.ok) expect(min.note?.en).toContain('not a diagnosis');
  });
});
