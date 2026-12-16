// Eduvelto — new tools logic tests (16 Dec 2026 tools+guides increment).
//
// Bike mileage, print cost, unit price comparison and exam time per
// question: worked examples beyond the spec headline, plus the error
// paths a user can actually hit.
import { describe, expect, it } from 'vitest';
import { bikeMileageCalculatorSpec } from '../../tools/specs/bikeMileageCalculator';
import { printCostCalculatorSpec } from '../../tools/specs/printCostCalculator';
import { unitPriceComparisonCalculatorSpec } from '../../tools/specs/unitPriceComparisonCalculator';
import { examTimePerQuestionCalculatorSpec } from '../../tools/specs/examTimePerQuestionCalculator';

describe('bike mileage calculator', () => {
  it('computes mileage, cost per km and monthly cost', () => {
    const r = bikeMileageCalculatorSpec.compute({
      distanceKm: 180, fuelLitres: 4, fuelPricePerLitre: 120, monthlyKm: 900,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('45 কিমি/লিটার');
      expect(r.tiles[0].value).toBe('৳2.67');
      expect(r.tiles[2].value).toBe('20 লিটার');
      expect(r.tiles[3].value).toBe('৳2,400');
    }
  });

  it('still shows mileage with no fuel price entered', () => {
    const r = bikeMileageCalculatorSpec.compute({
      distanceKm: 100, fuelLitres: 2.5, fuelPricePerLitre: 0, monthlyKm: 0,
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('40 কিমি/লিটার');
  });

  it('rejects zero fuel used', () => {
    const r = bikeMileageCalculatorSpec.compute({
      distanceKm: 100, fuelLitres: 0, fuelPricePerLitre: 120, monthlyKm: 900,
    });
    expect(r.ok).toBe(false);
  });
});

describe('print cost calculator', () => {
  it('computes per-copy and total cost with binding', () => {
    const r = printCostCalculatorSpec.compute({
      pages: 120, copies: 2, pricePerPage: 3, bindingPerCopy: 50,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('৳820');
      expect(r.tiles[0].value).toBe('৳410');
      expect(r.tiles[3].value).toBe('240');
    }
  });

  it('works with no binding charge', () => {
    const r = printCostCalculatorSpec.compute({
      pages: 50, copies: 1, pricePerPage: 2, bindingPerCopy: 0,
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('৳100');
  });

  it('rejects zero pages', () => {
    const r = printCostCalculatorSpec.compute({
      pages: 0, copies: 1, pricePerPage: 3, bindingPerCopy: 50,
    });
    expect(r.ok).toBe(false);
  });
});

describe('unit price comparison calculator', () => {
  it('finds the cheaper pack and the saving', () => {
    const r = unitPriceComparisonCalculatorSpec.compute({
      priceA: 450, quantityA: 500, priceB: 800, quantityB: 1000, unit: 'gram',
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('প্যাক B');
      expect(r.tiles[0].value).toBe('৳0.9');
      expect(r.tiles[1].value).toBe('৳0.8');
      expect(r.tiles[2].value).toBe('11.11%');
    }
  });

  it('reports equal unit prices as equal', () => {
    const r = unitPriceComparisonCalculatorSpec.compute({
      priceA: 100, quantityA: 1, priceB: 200, quantityB: 2, unit: 'kg',
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('দুটি সমান');
  });

  it('rejects zero quantity', () => {
    const r = unitPriceComparisonCalculatorSpec.compute({
      priceA: 100, quantityA: 0, priceB: 200, quantityB: 2, unit: 'kg',
    });
    expect(r.ok).toBe(false);
  });
});

describe('exam time per question calculator', () => {
  it('divides answering time across questions', () => {
    const r = examTimePerQuestionCalculatorSpec.compute({
      totalMinutes: 180, questionCount: 7, reserveMinutes: 15,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('23.57 মিনিট');
      expect(r.tiles[0].value).toBe('165 মিনিট');
      expect(r.tiles[3].value).toBe('82.5 মিনিটে');
    }
  });

  it('gives seconds per question for MCQ papers', () => {
    const r = examTimePerQuestionCalculatorSpec.compute({
      totalMinutes: 25, questionCount: 25, reserveMinutes: 0,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('1 মিনিট');
      expect(r.tiles[2].value).toBe('60 সেকেন্ড');
    }
  });

  it('rejects revision time covering the whole exam', () => {
    const r = examTimePerQuestionCalculatorSpec.compute({
      totalMinutes: 60, questionCount: 10, reserveMinutes: 60,
    });
    expect(r.ok).toBe(false);
  });
});
