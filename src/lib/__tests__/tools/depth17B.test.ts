// Depth batch 17 slice B (17 Dec 2026) — regression tests for proven
// bugs in grade-point, scholarship, syllabus, cgpa, baby-name,
// wallpaper, water-tank and bulb-wattage tools.
import { describe, expect, it } from 'vitest';
import { babyNameGeneratorSpec } from '../../tools/specs/babyNameGenerator';
import { bulbWattageConverterSpec } from '../../tools/specs/bulbWattageConverter';
import { cgpaCalculatorSpec } from '../../tools/specs/cgpaCalculator';
import { gradePointCalculatorSpec } from '../../tools/specs/gradePointCalculator';
import { scholarshipEligibilityCheckerSpec } from '../../tools/specs/scholarshipEligibilityChecker';
import { syllabusCompletionCalculatorSpec } from '../../tools/specs/syllabusCompletionCalculator';
import { wallpaperRollsCalculatorSpec } from '../../tools/specs/wallpaperRollsCalculator';
import { waterTankCalculatorSpec } from '../../tools/specs/waterTankCalculator';

describe('depth17B grade-point', () => {
  it('blank marks are rejected, not a false F (0.00)', () => {
    expect(gradePointCalculatorSpec.compute({ marks: '' }).ok).toBe(false);
    expect(gradePointCalculatorSpec.compute({ marks: null as unknown as string }).ok).toBe(false);
    expect(gradePointCalculatorSpec.compute({ marks: true }).ok).toBe(false);
  });
  it('Bangla digits parse; out-of-range still errors', () => {
    const r = gradePointCalculatorSpec.compute({ marks: '৭২' });
    expect(r.ok && r.headline).toBe('A (4.00)');
    expect(gradePointCalculatorSpec.compute({ marks: 101 }).ok).toBe(false);
    expect(gradePointCalculatorSpec.compute({ marks: -1 }).ok).toBe(false);
  });
});

describe('depth17B scholarship', () => {
  it('all-blank inputs are rejected, not a false "Eligible"', () => {
    expect(
      scholarshipEligibilityCheckerSpec.compute({
        applicantGpa: '', minimumGpa: '', familyIncome: '', maximumIncome: '',
      }).ok,
    ).toBe(false);
  });
  it('headline says conditions met, never promises eligibility', () => {
    const r = scholarshipEligibilityCheckerSpec.compute({
      applicantGpa: '৪.৫', minimumGpa: '৪', familyIncome: '২০০০০০', maximumIncome: '৩০০০০০',
    });
    expect(r.ok && r.headline).toBe('Conditions Met');
    expect(r.ok && r.note?.en).toContain('official circular');
    const no = scholarshipEligibilityCheckerSpec.compute({
      applicantGpa: 3.5, minimumGpa: 4, familyIncome: 200000, maximumIncome: 300000,
    });
    expect(no.ok && no.headline).toBe('Conditions Not Met');
  });
});

describe('depth17B syllabus', () => {
  it('blank done is rejected, not a false 0%', () => {
    expect(syllabusCompletionCalculatorSpec.compute({ total: 12, done: '', days: 10 }).ok).toBe(false);
  });
  it('fractional chapters/days are rejected; Bangla digits parse', () => {
    expect(syllabusCompletionCalculatorSpec.compute({ total: 12.5, done: 7, days: 10 }).ok).toBe(false);
    expect(syllabusCompletionCalculatorSpec.compute({ total: 12, done: 7, days: 2.5 }).ok).toBe(false);
    const r = syllabusCompletionCalculatorSpec.compute({ total: '১২', done: '৭', days: '১০' });
    expect(r.ok && r.headline).toBe('58.33%');
  });
});

describe('depth17B cgpa', () => {
  it('blank grade point is rejected, not counted as 0', () => {
    expect(
      cgpaCalculatorSpec.compute({
        credits1: 3, grade1: '', credits2: 3, grade2: 3.5, credits3: 2, grade3: 3,
      }).ok,
    ).toBe(false);
  });
  it('Bangla digits parse and example still computes', () => {
    const r = cgpaCalculatorSpec.compute({
      credits1: '৩', grade1: '৪', credits2: '৩', grade2: '৩.৫', credits3: '২', grade3: '৩',
    });
    expect(r.ok && r.headline).toBe('3.56');
  });
});

describe('depth17B baby-name', () => {
  it('a one-name letter list does not repeat the picked name as "more"', () => {
    const r = babyNameGeneratorSpec.compute({ gender: 'girl', letter: 'P' });
    expect(r.ok && r.headline).toBe('Priya');
    expect(r.ok && r.tiles[2].value).toBe('—');
    expect(r.ok && r.copyText).not.toContain('Also');
  });
  it('lowercase letter works like uppercase; invalid choices error', () => {
    const r = babyNameGeneratorSpec.compute({ gender: 'girl', letter: 'a' });
    expect(r.ok && r.headline).toBe('Anisa');
    expect(r.ok && r.tiles[2].value).toBe('Aisha, Anika');
    expect(babyNameGeneratorSpec.compute({ gender: 'bogus', letter: 'A' }).ok).toBe(false);
    expect(babyNameGeneratorSpec.compute({ gender: 'girl', letter: '1' }).ok).toBe(false);
    expect(babyNameGeneratorSpec.compute({ gender: 'girl', letter: 'AB' }).ok).toBe(false);
  });
});

describe('depth17B wallpaper', () => {
  it('float division does not overbuy a strip (2.1 m / 70 cm = 3 strips)', () => {
    const r = wallpaperRollsCalculatorSpec.compute({
      wallLength: 2.1, height: 2.5, rollWidth: 70, rollLength: 10, repeat: 0,
    });
    expect(r.ok && r.tiles[0].value).toBe('3');
    expect(r.ok && r.headline).toBe('1 রোল');
  });
  it('float division does not lose a strip per roll (3.3 m / 1.1 m = 3)', () => {
    const r = wallpaperRollsCalculatorSpec.compute({
      wallLength: 4, height: 1.1, rollWidth: 53, rollLength: 3.3, repeat: 0,
    });
    expect(r.ok && r.tiles[1].value).toBe('3');
  });
  it('blank repeat is rejected; Bangla digits parse', () => {
    expect(
      wallpaperRollsCalculatorSpec.compute({
        wallLength: 4, height: 2.5, rollWidth: 53, rollLength: 10, repeat: '',
      }).ok,
    ).toBe(false);
    const r = wallpaperRollsCalculatorSpec.compute({
      wallLength: '৪', height: '২.৫', rollWidth: '৫৩', rollLength: '১০', repeat: '৫৩',
    });
    expect(r.ok && r.headline).toBe('3 রোল');
  });
});

describe('depth17B water-tank', () => {
  it('blank diameter is rejected; Bangla digits parse', () => {
    expect(
      waterTankCalculatorSpec.compute({
        shape: 'cylinder', diameter: '', height: 1.5, length: 2, width: 1, dailyUsage: 200,
      }).ok,
    ).toBe(false);
    const r = waterTankCalculatorSpec.compute({
      shape: 'cylinder', diameter: '১', height: '১.৫', length: 2, width: 1, dailyUsage: '২০০',
    });
    expect(r.ok && r.headline).toBe('1,178.1 L');
  });
  it('small tank does not show a false 0 m³ beside non-zero litres', () => {
    const r = waterTankCalculatorSpec.compute({
      shape: 'cylinder', diameter: 0.1, height: 0.1, length: 2, width: 1, dailyUsage: 200,
    });
    expect(r.ok && r.headline).toBe('0.79 L');
    expect(r.ok && r.tiles[0].value).toBe('0.0008 m³');
  });
  it('rectangular shape ignores the unused diameter field', () => {
    const r = waterTankCalculatorSpec.compute({
      shape: 'rectangular', diameter: '', height: 1.5, length: 2, width: 1, dailyUsage: 200,
    });
    expect(r.ok && r.headline).toBe('3,000 L');
  });
});

describe('depth17B bulb-wattage', () => {
  it('blank lumens are rejected; Bangla digits parse', () => {
    expect(bulbWattageConverterSpec.compute({ lumens: '', type: 'led' }).ok).toBe(false);
    const r = bulbWattageConverterSpec.compute({ lumens: '৮০০', type: 'led' });
    expect(r.ok && r.headline).toBe('8.89 W');
  });
  it('invalid type and out-of-range lumens still error', () => {
    expect(bulbWattageConverterSpec.compute({ lumens: 800, type: 'bogus' }).ok).toBe(false);
    expect(bulbWattageConverterSpec.compute({ lumens: 10001, type: 'led' }).ok).toBe(false);
    expect(bulbWattageConverterSpec.compute({ lumens: Number.POSITIVE_INFINITY, type: 'led' }).ok).toBe(false);
  });
});
