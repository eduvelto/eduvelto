import { describe, expect, it } from 'vitest';
import { stepsToDistanceCalculatorSpec } from '../../tools/specs/stepsToDistanceCalculator';
import { studyHoursPlannerSpec } from '../../tools/specs/studyHoursPlanner';
import { subnetCalculatorSpec } from '../../tools/specs/subnetCalculator';
import { syllableCounterSpec } from '../../tools/specs/syllableCounter';
import { torqueConverterSpec } from '../../tools/specs/torqueConverter';
import { tuitionFeeCalculatorSpec } from '../../tools/specs/tuitionFeeCalculator';

// Depth22 slice A: steps-to-distance / study-hours / subnet /
// syllable / torque / tuition-fee. No dated rates in this slice
// (all fees user-entered; torque factors are exact definitions).

const specs = [
  stepsToDistanceCalculatorSpec,
  studyHoursPlannerSpec,
  subnetCalculatorSpec,
  syllableCounterSpec,
  torqueConverterSpec,
  tuitionFeeCalculatorSpec,
];

describe('depth22A examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
});

describe('depth22A blank/boolean/non-finite are not numbers', () => {
  it('blank is invalid, never 0 with ok:true', () => {
    expect(stepsToDistanceCalculatorSpec.compute({ steps: '', height: 170, sex: 'average' }).ok).toBe(false);
    expect(stepsToDistanceCalculatorSpec.compute({ steps: 100, height: '', sex: 'average' }).ok).toBe(false);
    expect(studyHoursPlannerSpec.compute({ totalChapters: 20, completedChapters: '', daysLeft: 6, hoursPerChapter: 2 }).ok).toBe(false);
    expect(studyHoursPlannerSpec.compute({ totalChapters: 20, completedChapters: 8, daysLeft: 6, hoursPerChapter: '' }).ok).toBe(false);
    expect(subnetCalculatorSpec.compute({ ip: '192.168.1.10', prefix: '' }).ok).toBe(false);
    expect(syllableCounterSpec.compute({ text: '' }).ok).toBe(false);
    expect(torqueConverterSpec.compute({ value: '', from: 'N·m', to: 'lbf·ft' }).ok).toBe(false);
    expect(tuitionFeeCalculatorSpec.compute({ perCreditFee: '', credits: 12, admissionFee: 0, semesterFee: 0 }).ok).toBe(false);
    expect(tuitionFeeCalculatorSpec.compute({ perCreditFee: 5000, credits: 12, admissionFee: '', semesterFee: 5000 }).ok).toBe(false);
  });
  it('booleans are not 1, and non-string text/select values are rejected', () => {
    expect(stepsToDistanceCalculatorSpec.compute({ steps: true, height: 170, sex: 'average' }).ok).toBe(false);
    expect(stepsToDistanceCalculatorSpec.compute({ steps: 100, height: true, sex: 'average' }).ok).toBe(false);
    expect(studyHoursPlannerSpec.compute({ totalChapters: true, completedChapters: 0, daysLeft: 6, hoursPerChapter: 2 }).ok).toBe(false);
    expect(subnetCalculatorSpec.compute({ ip: '192.168.1.10', prefix: true }).ok).toBe(false);
    expect(subnetCalculatorSpec.compute({ ip: ['192.168.1.10'] as unknown as string, prefix: 24 }).ok).toBe(false);
    expect(syllableCounterSpec.compute({ text: true }).ok).toBe(false);
    expect(syllableCounterSpec.compute({ text: ['hello'] as unknown as string }).ok).toBe(false);
    expect(torqueConverterSpec.compute({ value: true, from: 'N·m', to: 'lbf·ft' }).ok).toBe(false);
    expect(tuitionFeeCalculatorSpec.compute({ perCreditFee: true, credits: 12, admissionFee: 0, semesterFee: 0 }).ok).toBe(false);
  });
  it('NaN/Infinity and overflow are rejected', () => {
    expect(stepsToDistanceCalculatorSpec.compute({ steps: Infinity, height: 170, sex: 'male' }).ok).toBe(false);
    expect(stepsToDistanceCalculatorSpec.compute({ steps: 1e308, height: 300, sex: 'male' }).ok).toBe(false);
    expect(studyHoursPlannerSpec.compute({ totalChapters: 20, completedChapters: 8, daysLeft: 6, hoursPerChapter: Infinity }).ok).toBe(false);
    expect(subnetCalculatorSpec.compute({ ip: '192.168.1.10', prefix: NaN }).ok).toBe(false);
    expect(torqueConverterSpec.compute({ value: 1e308, from: 'kN·m', to: 'ozf·in' }).ok).toBe(false);
    expect(torqueConverterSpec.compute({ value: Infinity, from: 'N·m', to: 'lbf·ft' }).ok).toBe(false);
    expect(tuitionFeeCalculatorSpec.compute({ perCreditFee: 1e308, credits: 12, admissionFee: 0, semesterFee: 0 }).ok).toBe(false);
  });
  it('Bangla digits are accepted like Latin digits', () => {
    const steps = stepsToDistanceCalculatorSpec.compute({ steps: '১০০০০', height: '১৭০', sex: 'average' });
    expect(steps.ok && steps.headline).toBe('7.04 km');
    const study = studyHoursPlannerSpec.compute({ totalChapters: '২০', completedChapters: '৮', daysLeft: '৬', hoursPerChapter: '২' });
    expect(study.ok && study.headline).toBe('2');
    const subnet = subnetCalculatorSpec.compute({ ip: '১৯২.১৬৮.১.১০', prefix: '২৪' });
    expect(subnet.ok && subnet.headline).toBe('192.168.1.0');
    expect(subnet.ok && subnet.copyText).toContain('192.168.1.10/24');
    const torque = torqueConverterSpec.compute({ value: '১০০', from: 'N·m', to: 'lbf·ft' });
    expect(torque.ok && torque.headline).toBe('73.76');
    const tuition = tuitionFeeCalculatorSpec.compute({ perCreditFee: '৫০০০', credits: '১২', admissionFee: '১০০০০', semesterFee: '৫০০০' });
    expect(tuition.ok && tuition.headline).toBe('৳75,000');
  });
});

describe('depth22A prototype-chain select values are rejected', () => {
  it('steps sex and torque units', () => {
    for (const bad of ['constructor', '__proto__', 'toString', 'hasOwnProperty', ['male'] as unknown as string, undefined as unknown as string]) {
      expect(stepsToDistanceCalculatorSpec.compute({ steps: 100, height: 170, sex: bad }).ok).toBe(false);
    }
    for (const bad of ['constructor', '__proto__', 'toString', 'hasOwnProperty', ['N·m'] as unknown as string, undefined as unknown as string]) {
      expect(torqueConverterSpec.compute({ value: 100, from: bad, to: 'lbf·ft' }).ok).toBe(false);
      expect(torqueConverterSpec.compute({ value: 100, from: 'N·m', to: bad }).ok).toBe(false);
    }
  });
});

describe('depth22A per-tool fixes', () => {
  it('steps: fractional steps rejected, 0 steps is a real 0, tiny distance is not fake 0', () => {
    expect(stepsToDistanceCalculatorSpec.compute({ steps: 1.5, height: 170, sex: 'male' }).ok).toBe(false);
    expect(stepsToDistanceCalculatorSpec.compute({ steps: -1, height: 170, sex: 'male' }).ok).toBe(false);
    const zero = stepsToDistanceCalculatorSpec.compute({ steps: 0, height: 170, sex: 'male' });
    expect(zero.ok && zero.headline).toBe('0 km');
    const tiny = stepsToDistanceCalculatorSpec.compute({ steps: 1, height: 170, sex: 'average' });
    expect(tiny.ok && tiny.headline).toBe('0.000704 km');
  });
  it('study: fractional/huge days and 0 hours-per-chapter rejected; all-done still 0', () => {
    const base = { totalChapters: 20, completedChapters: 8, daysLeft: 6, hoursPerChapter: 2 };
    expect(studyHoursPlannerSpec.compute({ ...base, daysLeft: 1.5 }).ok).toBe(false);
    expect(studyHoursPlannerSpec.compute({ ...base, daysLeft: 100001 }).ok).toBe(false);
    expect(studyHoursPlannerSpec.compute({ ...base, hoursPerChapter: 0 }).ok).toBe(false);
    expect(studyHoursPlannerSpec.compute({ ...base, daysLeft: 0 }).ok).toBe(false);
    const done = studyHoursPlannerSpec.compute({ totalChapters: 20, completedChapters: 20, daysLeft: 0, hoursPerChapter: 0 });
    expect(done.ok && done.headline).toBe('0');
    const tiny = studyHoursPlannerSpec.compute({ totalChapters: 1, completedChapters: 0, daysLeft: 100000, hoursPerChapter: 1 });
    expect(tiny.ok && tiny.headline).toBe('0.00001');
  });
  it('subnet: leading zeros, bad octets and fractional prefix rejected; /30 hosts = 2', () => {
    expect(subnetCalculatorSpec.compute({ ip: '192.168.01.10', prefix: 24 }).ok).toBe(false);
    expect(subnetCalculatorSpec.compute({ ip: '192.168.1.256', prefix: 24 }).ok).toBe(false);
    expect(subnetCalculatorSpec.compute({ ip: '192.168.1', prefix: 24 }).ok).toBe(false);
    expect(subnetCalculatorSpec.compute({ ip: '192.168.1.10', prefix: 24.5 }).ok).toBe(false);
    expect(subnetCalculatorSpec.compute({ ip: '192.168.1.10', prefix: 31 }).ok).toBe(false);
    const r = subnetCalculatorSpec.compute({ ip: '192.168.1.10', prefix: 30 });
    expect(r.ok && r.headline).toBe('192.168.1.8');
    expect(r.ok && r.tiles[0].value).toBe('192.168.1.11');
    expect(r.ok && r.tiles[2].value).toBe('2');
  });
  it('syllable: consonant+le is its own syllable; numbers/Bangla-only not counted', () => {
    const le = syllableCounterSpec.compute({ text: 'table apple people syllable' });
    expect(le.ok && le.headline).toBe('9'); // 2+2+2+3
    const mixed = syllableCounterSpec.compute({ text: 'hello 123 world' });
    expect(mixed.ok && mixed.headline).toBe('3');
    expect(mixed.ok && mixed.tiles[0].value).toBe('2');
    expect(syllableCounterSpec.compute({ text: 'আমি পড়ি' }).ok).toBe(false);
    const cafe = syllableCounterSpec.compute({ text: 'café' });
    expect(cafe.ok && cafe.headline).toBe('1');
  });
  it('torque: tiny result/factor are not fake 0; negative rejected; 0 is real', () => {
    const tiny = torqueConverterSpec.compute({ value: 0.001, from: 'N·m', to: 'kN·m' });
    expect(tiny.ok && tiny.headline).toBe('0.000001');
    const factor = torqueConverterSpec.compute({ value: 1, from: 'ozf·in', to: 'kN·m' });
    expect(factor.ok && factor.tiles[2].value).toContain('0.00000706');
    expect(torqueConverterSpec.compute({ value: -5, from: 'N·m', to: 'lbf·ft' }).ok).toBe(false);
    const zero = torqueConverterSpec.compute({ value: 0, from: 'N·m', to: 'lbf·ft' });
    expect(zero.ok && zero.headline).toBe('0');
  });
  it('tuition: fractional credits accepted, tiny fee not fake 0, negatives rejected', () => {
    const frac = tuitionFeeCalculatorSpec.compute({ perCreditFee: 5000, credits: 1.5, admissionFee: 0, semesterFee: 0 });
    expect(frac.ok && frac.headline).toBe('৳7,500');
    const tiny = tuitionFeeCalculatorSpec.compute({ perCreditFee: 0.001, credits: 1, admissionFee: 0, semesterFee: 0 });
    expect(tiny.ok && tiny.headline).toBe('৳0.001');
    expect(tuitionFeeCalculatorSpec.compute({ perCreditFee: -1, credits: 12, admissionFee: 0, semesterFee: 0 }).ok).toBe(false);
    const zero = tuitionFeeCalculatorSpec.compute({ perCreditFee: 0, credits: 0, admissionFee: 0, semesterFee: 0 });
    expect(zero.ok && zero.headline).toBe('৳0');
  });
});
