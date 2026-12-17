// Blood pressure + blood sugar checkers — unit tests.
// Every expected value below is hand-computed from the AHA / ADA ranges.
import { describe, it, expect } from 'vitest';
import {
  BP_CATEGORY_LABELS,
  BP_CATEGORY_MEANINGS,
  MG_DL_PER_MMOL_L,
  SUGAR_CATEGORY_LABELS,
  classifyBloodPressure,
  classifyBloodSugar,
  mgDlToMmolL,
  mmolLToMgDl,
} from '../../tools/healthVitals';

describe('classifyBloodPressure', () => {
  it('118/76 is normal', () => {
    expect(classifyBloodPressure(118, 76)).toEqual({ systolic: 118, diastolic: 76, category: 'normal', pulsePressure: 42, meanArterialPressure: 90 });
  });

  it('135/85 is stage 1 (diastolic 85)', () => {
    expect(classifyBloodPressure(135, 85).category).toBe('stage1');
  });

  it('185/110 is a crisis (systolic above 180)', () => {
    expect(classifyBloodPressure(185, 110).category).toBe('crisis');
  });

  it('120/79 is elevated; 119/79 is normal', () => {
    expect(classifyBloodPressure(120, 79).category).toBe('elevated');
    expect(classifyBloodPressure(119, 79).category).toBe('normal');
  });

  it('the higher category wins when systolic and diastolic disagree', () => {
    // Systolic 118 alone is normal, diastolic 92 alone is stage 2.
    expect(classifyBloodPressure(118, 92).category).toBe('stage2');
    // Systolic 145 alone is stage 2, diastolic 78 alone is normal.
    expect(classifyBloodPressure(145, 78).category).toBe('stage2');
  });

  it('stage boundaries: 130/80 stage 1, 140/90 stage 2, 181/121 crisis', () => {
    expect(classifyBloodPressure(130, 80).category).toBe('stage1');
    expect(classifyBloodPressure(140, 90).category).toBe('stage2');
    expect(classifyBloodPressure(181, 121).category).toBe('crisis');
    // Diastolic above 120 alone is a crisis even with systolic 150.
    expect(classifyBloodPressure(150, 125).category).toBe('crisis');
  });

  it('every category has a BN/EN label and meaning', () => {
    const categories = ['normal', 'elevated', 'stage1', 'stage2', 'crisis'] as const;
    for (const category of categories) {
      expect(BP_CATEGORY_LABELS[category].bn.length).toBeGreaterThan(0);
      expect(BP_CATEGORY_LABELS[category].en.length).toBeGreaterThan(0);
      expect(BP_CATEGORY_MEANINGS[category].bn.length).toBeGreaterThan(0);
      expect(BP_CATEGORY_MEANINGS[category].en.length).toBeGreaterThan(0);
    }
  });

  it('rejects readings of 0 or below', () => {
    expect(() => classifyBloodPressure(0, 80)).toThrow(/systolic/);
    expect(() => classifyBloodPressure(120, 0)).toThrow(/diastolic/);
  });
});

describe('classifyBloodSugar', () => {
  it('fasting 110 mg/dL is prediabetes', () => {
    const r = classifyBloodSugar('fasting', 110);
    expect(r.category).toBe('prediabetes');
    expect(r.valueMgDl).toBe(110);
    // 110 ÷ 18 = 6.11 mmol/L.
    expect(r.valueMmolL).toBe(6.11);
  });

  it('fasting boundaries: 99 normal, 100 prediabetes, 126 diabetes', () => {
    expect(classifyBloodSugar('fasting', 99).category).toBe('normal');
    expect(classifyBloodSugar('fasting', 100).category).toBe('prediabetes');
    expect(classifyBloodSugar('fasting', 125).category).toBe('prediabetes');
    expect(classifyBloodSugar('fasting', 126).category).toBe('diabetes');
  });

  it('OGTT boundaries: 139 normal, 140 prediabetes, 200 diabetes', () => {
    expect(classifyBloodSugar('ogtt', 139).category).toBe('normal');
    expect(classifyBloodSugar('ogtt', 140).category).toBe('prediabetes');
    expect(classifyBloodSugar('ogtt', 199).category).toBe('prediabetes');
    expect(classifyBloodSugar('ogtt', 200).category).toBe('diabetes');
  });

  it('HbA1c 6.5% is diabetes; 5.6% normal, 5.7% prediabetes', () => {
    expect(classifyBloodSugar('hba1c', 6.5).category).toBe('diabetes');
    expect(classifyBloodSugar('hba1c', 5.6).category).toBe('normal');
    expect(classifyBloodSugar('hba1c', 5.7).category).toBe('prediabetes');
    expect(classifyBloodSugar('hba1c', 6.4).category).toBe('prediabetes');
    // HbA1c has no mmol/L figure.
    expect(classifyBloodSugar('hba1c', 6.5).valueMmolL).toBeNull();
  });

  it('mmol/L input is converted before classifying', () => {
    // 7 mmol/L × 18 = 126 mg/dL -> diabetes (fasting).
    const r = classifyBloodSugar('fasting', 7, 'mmolL');
    expect(r.valueMgDl).toBe(126);
    expect(r.category).toBe('diabetes');
  });

  it('every sugar category has a BN/EN label', () => {
    const categories = ['normal', 'prediabetes', 'diabetes'] as const;
    for (const category of categories) {
      expect(SUGAR_CATEGORY_LABELS[category].bn.length).toBeGreaterThan(0);
      expect(SUGAR_CATEGORY_LABELS[category].en.length).toBeGreaterThan(0);
    }
  });

  it('rejects a negative value', () => {
    expect(() => classifyBloodSugar('fasting', -1)).toThrow(/value/);
  });
});

describe('mg/dL <-> mmol/L conversion', () => {
  it('the factor is 18', () => {
    expect(MG_DL_PER_MMOL_L).toBe(18);
  });

  it('180 mg/dL is 10 mmol/L and back', () => {
    expect(mgDlToMmolL(180)).toBe(10);
    expect(mmolLToMgDl(10)).toBe(180);
  });

  it('rejects negative inputs', () => {
    expect(() => mgDlToMmolL(-1)).toThrow(/mg\/dL/);
    expect(() => mmolLToMgDl(-1)).toThrow(/mmol\/L/);
  });
});
