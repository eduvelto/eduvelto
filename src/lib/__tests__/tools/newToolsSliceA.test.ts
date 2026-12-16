// Eduvelto — new tools slice A logic tests (17 Dec 2026).
//
// Cash note counter, shared electricity bill splitter, irregular
// plot area and corrugated tin sheet calculator: hand-checked
// worked examples beyond the spec headlines, plus error paths.
import { describe, expect, it } from 'vitest';
import { cashNoteCounterSpec } from '../../tools/specs/cashNoteCounter';
import { sharedElectricityBillSplitterSpec } from '../../tools/specs/sharedElectricityBillSplitter';
import { irregularPlotAreaSpec } from '../../tools/specs/irregularPlotArea';
import { corrugatedTinSheetCalculatorSpec } from '../../tools/specs/corrugatedTinSheetCalculator';

describe('cash note counter', () => {
  it('totals notes and coins by denomination', () => {
    // 2×1000 + 3×500 + 1×200 + 4×100 + 2×50 + 3×20 + 5×10 + 4×5
    // + 3×2 + 6×1 = 4,342 taka in 33 pieces.
    const r = cashNoteCounterSpec.compute({
      count1000: 2, count500: 3, count200: 1, count100: 4, count50: 2,
      count20: 3, count10: 5, count5: 4, count2: 3, count1: 6,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('৳4,342');
      expect(r.tiles[0].value).toBe('33টি');
      expect(r.copyText).toContain('1000 taka x 2 = ৳2,000');
    }
  });

  it('handles an empty purse', () => {
    const r = cashNoteCounterSpec.compute({
      count1000: 0, count500: 0, count200: 0, count100: 0, count50: 0,
      count20: 0, count10: 0, count5: 0, count2: 0, count1: 0,
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('৳0');
  });

  it('rejects fractional and negative counts', () => {
    const base = {
      count1000: 0, count500: 0, count200: 0, count100: 0, count50: 0,
      count20: 0, count10: 0, count5: 0, count2: 0, count1: 0,
    };
    expect(cashNoteCounterSpec.compute({ ...base, count100: 1.5 }).ok).toBe(false);
    expect(cashNoteCounterSpec.compute({ ...base, count100: -1 }).ok).toBe(false);
    expect(cashNoteCounterSpec.compute({ ...base, count100: Number.NaN }).ok).toBe(false);
  });
});

describe('shared electricity bill splitter', () => {
  it('splits by sub-meter units', () => {
    // 120+80+100 = 300 units, 3,000 taka → 10 taka/unit.
    const r = sharedElectricityBillSplitterSpec.compute({
      totalBill: 3000, mode: 'units', unitsList: '120, 80, 100', personCount: 3,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.tiles.map((t) => t.value)).toEqual(['৳1,200.00', '৳800.00', '৳1,000.00']);
    }
  });

  it('accepts Bangla digits in the units list', () => {
    const r = sharedElectricityBillSplitterSpec.compute({
      totalBill: 3000, mode: 'units', unitsList: '১২০, ৮০, ১০০', personCount: 3,
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.tiles[0].value).toBe('৳1,200.00');
  });

  it('equal shares sum exactly to the bill (largest remainder)', () => {
    // 1,000 taka among 3: 333.34 + 333.33 + 333.33 = 1,000.00.
    const r = sharedElectricityBillSplitterSpec.compute({
      totalBill: 1000, mode: 'equal', unitsList: '', personCount: 3,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.tiles.map((t) => t.value)).toEqual(['৳333.34', '৳333.33', '৳333.33']);
    }
  });

  it('rejects zero bill, all-zero units and negative units', () => {
    expect(sharedElectricityBillSplitterSpec.compute({
      totalBill: 0, mode: 'units', unitsList: '10, 10', personCount: 2,
    }).ok).toBe(false);
    expect(sharedElectricityBillSplitterSpec.compute({
      totalBill: 500, mode: 'units', unitsList: '0, 0', personCount: 2,
    }).ok).toBe(false);
    expect(sharedElectricityBillSplitterSpec.compute({
      totalBill: 500, mode: 'units', unitsList: '10, -5', personCount: 2,
    }).ok).toBe(false);
    expect(sharedElectricityBillSplitterSpec.compute({
      totalBill: 500, mode: 'equal', unitsList: '', personCount: 0,
    }).ok).toBe(false);
  });
});

describe('irregular plot area', () => {
  it('adds two Heron triangles and converts units', () => {
    // Two 30-40-50 triangles: 600 + 600 = 1,200 sq ft
    // = 2.7548 decimal, 1.6696 katha, 0.0835 bigha, 0.0275 acre.
    const r = irregularPlotAreaSpec.compute({
      sideA: 30, sideB: 40, sideC: 30, sideD: 40, diagonal: 50,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('1,200 বর্গফুট');
      expect(r.tiles[0].value).toBe('2.7548');
      expect(r.tiles[1].value).toBe('1.6696');
      expect(r.tiles[2].value).toBe('0.0835');
      expect(r.tiles[3].value).toBe('0.0275');
    }
  });

  it('rejects a diagonal that cannot form triangles', () => {
    // Diagonal 100 > 30 + 40: no triangle on either side.
    expect(irregularPlotAreaSpec.compute({
      sideA: 30, sideB: 40, sideC: 30, sideD: 40, diagonal: 100,
    }).ok).toBe(false);
    // Diagonal 5 < 40 − 30: also impossible.
    expect(irregularPlotAreaSpec.compute({
      sideA: 30, sideB: 40, sideC: 30, sideD: 40, diagonal: 5,
    }).ok).toBe(false);
  });

  it('rejects zero or negative sides', () => {
    expect(irregularPlotAreaSpec.compute({
      sideA: 0, sideB: 40, sideC: 30, sideD: 40, diagonal: 50,
    }).ok).toBe(false);
    expect(irregularPlotAreaSpec.compute({
      sideA: 30, sideB: -40, sideC: 30, sideD: 40, diagonal: 50,
    }).ok).toBe(false);
  });
});

describe('corrugated tin sheet calculator', () => {
  it('rounds up in both directions after overlap', () => {
    // Effective 9.5×2.75 ft: ceil(30/9.5)=4, ceil(20/2.75)=8 → 32.
    const r = corrugatedTinSheetCalculatorSpec.compute({
      roofLengthFt: 30, roofWidthFt: 20, sheetLengthFt: 10, sheetWidthFt: 3,
      endOverlapIn: 6, sideOverlapIn: 3, pricePerSheet: 1500,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('32');
      expect(r.tiles[0].value).toBe('4');
      expect(r.tiles[1].value).toBe('8');
      expect(r.tiles[2].value).toBe('600 বর্গফুট');
      expect(r.tiles[4].value).toBe('৳48,000');
    }
  });

  it('shows no cost when no price is entered', () => {
    const r = corrugatedTinSheetCalculatorSpec.compute({
      roofLengthFt: 18, roofWidthFt: 9, sheetLengthFt: 10, sheetWidthFt: 3,
      endOverlapIn: 12, sideOverlapIn: 0, pricePerSheet: 0,
    });
    // Effective 9×3 ft: 18/9=2 along, 9/3=3 across → 6 sheets.
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('6');
      expect(r.tiles[4].value).toBe('—');
    }
  });

  it('rejects overlap at or beyond the sheet size', () => {
    expect(corrugatedTinSheetCalculatorSpec.compute({
      roofLengthFt: 30, roofWidthFt: 20, sheetLengthFt: 10, sheetWidthFt: 3,
      endOverlapIn: 120, sideOverlapIn: 3, pricePerSheet: 0,
    }).ok).toBe(false);
    expect(corrugatedTinSheetCalculatorSpec.compute({
      roofLengthFt: 0, roofWidthFt: 20, sheetLengthFt: 10, sheetWidthFt: 3,
      endOverlapIn: 6, sideOverlapIn: 3, pricePerSheet: 0,
    }).ok).toBe(false);
    expect(corrugatedTinSheetCalculatorSpec.compute({
      roofLengthFt: 30, roofWidthFt: 20, sheetLengthFt: 10, sheetWidthFt: 3,
      endOverlapIn: -1, sideOverlapIn: 3, pricePerSheet: 0,
    }).ok).toBe(false);
  });
});
