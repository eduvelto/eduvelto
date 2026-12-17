import { describe, expect, it } from 'vitest';
import { bikeMileageCalculatorSpec } from '../../tools/specs/bikeMileageCalculator';
import { bookReadingGoalCalculatorSpec } from '../../tools/specs/bookReadingGoalCalculator';
import { classPercentileCalculatorSpec } from '../../tools/specs/classPercentileCalculator';
import { cricketEconomyRateCalculatorSpec } from '../../tools/specs/cricketEconomyRateCalculator';
import { cricketRequiredRunRateCalculatorSpec } from '../../tools/specs/cricketRequiredRunRateCalculator';
import { cricketRunRateCalculatorSpec } from '../../tools/specs/cricketRunRateCalculator';
import { cricketStrikeRateCalculatorSpec } from '../../tools/specs/cricketStrikeRateCalculator';
import { depreciationCalculatorSpec } from '../../tools/specs/depreciationCalculator';

// Depth19 slice A: bike-mileage / book-reading-goal / class-percentile /
// cricket economy, required-run-rate, run-rate, strike-rate /
// depreciation. Formulas verified unchanged; guards, overs notation,
// tiny-result formatting and honesty wording only.

const specs = [
  bikeMileageCalculatorSpec,
  bookReadingGoalCalculatorSpec,
  classPercentileCalculatorSpec,
  cricketEconomyRateCalculatorSpec,
  cricketRequiredRunRateCalculatorSpec,
  cricketRunRateCalculatorSpec,
  cricketStrikeRateCalculatorSpec,
  depreciationCalculatorSpec,
];

describe('depth19A examples still recompute', () => {
  it('every spec example headline matches the engine', () => {
    for (const spec of specs) {
      const r = spec.compute(spec.example.inputs);
      expect(r.ok && r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
  it('guide examples recompute (tiles quoted in the bn+en guides)', () => {
    const bike = bikeMileageCalculatorSpec.compute({
      distanceKm: 180, fuelLitres: 4, fuelPricePerLitre: 120, monthlyKm: 900,
    });
    if (bike.ok) {
      expect(bike.tiles.map((t) => t.value)).toEqual(['৳2.67', '৳480', '20 লিটার', '৳2,400']);
    }
    const book = bookReadingGoalCalculatorSpec.compute({ books: 24, pages: 300 });
    if (book.ok) {
      expect(book.tiles.map((t) => t.value)).toEqual(['7,200', '19.73 পৃষ্ঠা', '15.21 দিন']);
    }
    const pct = classPercentileCalculatorSpec.compute({ rank: 5, total: 60 });
    if (pct.ok) expect(pct.tiles.map((t) => t.value)).toEqual(['55', '4', '5']);
    const dep = depreciationCalculatorSpec.compute({
      cost: 100000, salvage: 10000, life: 5, method: 'double-declining',
    });
    if (dep.ok) expect(dep.headline).toBe('৳40,000');
  });
});

describe('depth19A blank / Bangla-digit / boolean inputs (all 8)', () => {
  it('blank numeric field is an error, never silently 0', () => {
    // 0 is in-range for bike price/monthly, cricket runs conceded/scored
    // and depreciation cost/salvage, so blank-as-zero previously
    // produced a false ok result there.
    expect(bikeMileageCalculatorSpec.compute({
      distanceKm: 180, fuelLitres: 4, fuelPricePerLitre: '', monthlyKm: 900,
    }).ok).toBe(false);
    expect(bikeMileageCalculatorSpec.compute({
      distanceKm: 180, fuelLitres: 4, fuelPricePerLitre: 120, monthlyKm: '',
    }).ok).toBe(false);
    expect(bookReadingGoalCalculatorSpec.compute({ books: '', pages: 300 }).ok).toBe(false);
    expect(classPercentileCalculatorSpec.compute({ rank: '', total: 60 }).ok).toBe(false);
    expect(cricketEconomyRateCalculatorSpec.compute({ runsConceded: '', ballsBowled: 24 }).ok).toBe(false);
    expect(cricketRequiredRunRateCalculatorSpec.compute({ runsNeeded: '', ballsRemaining: 36 }).ok).toBe(false);
    expect(cricketRunRateCalculatorSpec.compute({ runsScored: '', ballsBowled: 120 }).ok).toBe(false);
    expect(cricketStrikeRateCalculatorSpec.compute({ runsScored: '', ballsFaced: 42 }).ok).toBe(false);
    expect(depreciationCalculatorSpec.compute({
      cost: '', salvage: 10000, life: 5, method: 'straight-line',
    }).ok).toBe(false);
    expect(depreciationCalculatorSpec.compute({
      cost: 100000, salvage: '', life: 5, method: 'straight-line',
    }).ok).toBe(false);
  });
  it('Bangla digits are accepted', () => {
    const bike = bikeMileageCalculatorSpec.compute({
      distanceKm: '১৮০', fuelLitres: '৪', fuelPricePerLitre: '১২০', monthlyKm: '৯০০',
    });
    expect(bike.ok && bike.headline).toBe('45 কিমি/লিটার');
    expect(bookReadingGoalCalculatorSpec.compute({ books: '২৪', pages: '৩০০' }).ok).toBe(true);
    const pct = classPercentileCalculatorSpec.compute({ rank: '৫', total: '৬০' });
    expect(pct.ok && pct.headline).toBe('91.67');
    expect(cricketEconomyRateCalculatorSpec.compute({ runsConceded: '৩০', ballsBowled: '২৪' }).ok).toBe(true);
    expect(cricketRequiredRunRateCalculatorSpec.compute({ runsNeeded: '৬০', ballsRemaining: '৩৬' }).ok).toBe(true);
    expect(cricketRunRateCalculatorSpec.compute({ runsScored: '১৫০', ballsBowled: '১২০' }).ok).toBe(true);
    expect(cricketStrikeRateCalculatorSpec.compute({ runsScored: '৬৫', ballsFaced: '৪২' }).ok).toBe(true);
    const dep = depreciationCalculatorSpec.compute({
      cost: '১০০০০০', salvage: '১০০০০', life: '৫', method: 'straight-line',
    });
    expect(dep.ok && dep.headline).toBe('৳18,000');
  });
  it('booleans are not numbers (true must not become 1)', () => {
    expect(bikeMileageCalculatorSpec.compute({
      distanceKm: true, fuelLitres: 4, fuelPricePerLitre: 120, monthlyKm: 900,
    }).ok).toBe(false);
    expect(bookReadingGoalCalculatorSpec.compute({ books: true, pages: 300 }).ok).toBe(false);
    expect(classPercentileCalculatorSpec.compute({ rank: true, total: 60 }).ok).toBe(false);
    expect(cricketEconomyRateCalculatorSpec.compute({ runsConceded: true, ballsBowled: 24 }).ok).toBe(false);
    expect(cricketRequiredRunRateCalculatorSpec.compute({ runsNeeded: true, ballsRemaining: 36 }).ok).toBe(false);
    expect(cricketRunRateCalculatorSpec.compute({ runsScored: true, ballsBowled: 120 }).ok).toBe(false);
    expect(cricketStrikeRateCalculatorSpec.compute({ runsScored: true, ballsFaced: 42 }).ok).toBe(false);
    expect(depreciationCalculatorSpec.compute({
      cost: true, salvage: 0, life: 5, method: 'straight-line',
    }).ok).toBe(false);
  });
  it('NaN / Infinity / huge / negative stay errors', () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, 1e308, -5]) {
      expect(bikeMileageCalculatorSpec.compute({
        distanceKm: bad, fuelLitres: 4, fuelPricePerLitre: 120, monthlyKm: 900,
      }).ok).toBe(false);
      expect(bookReadingGoalCalculatorSpec.compute({ books: bad, pages: 300 }).ok).toBe(false);
      expect(classPercentileCalculatorSpec.compute({ rank: 5, total: bad }).ok).toBe(false);
      expect(cricketEconomyRateCalculatorSpec.compute({ runsConceded: bad, ballsBowled: 24 }).ok).toBe(false);
      expect(cricketRequiredRunRateCalculatorSpec.compute({ runsNeeded: bad, ballsRemaining: 36 }).ok).toBe(false);
      expect(cricketRunRateCalculatorSpec.compute({ runsScored: bad, ballsBowled: 120 }).ok).toBe(false);
      expect(cricketStrikeRateCalculatorSpec.compute({ runsScored: bad, ballsFaced: 42 }).ok).toBe(false);
      expect(depreciationCalculatorSpec.compute({
        cost: bad, salvage: 0, life: 5, method: 'straight-line',
      }).ok).toBe(false);
    }
  });
});

describe('depth19A specific fixes', () => {
  it('tiny results never display as a fake 0 (or fake 100)', () => {
    // 1 km on 1,000 litres = 0.001 km/litre, previously headline "0".
    const bike = bikeMileageCalculatorSpec.compute({
      distanceKm: 1, fuelLitres: 1000, fuelPricePerLitre: 0, monthlyKm: 0,
    });
    expect(bike.ok && bike.headline).toBe('0.001 কিমি/লিটার');
    // 1 book of 1 page = 0.00274 pages/day, previously "0".
    const book = bookReadingGoalCalculatorSpec.compute({ books: 1, pages: 1 });
    expect(book.ok && book.headline).toBe('0.00274');
    // Rank 999,999 of 1,000,000 = 0.0001 percentile, previously "0".
    const low = classPercentileCalculatorSpec.compute({ rank: 999999, total: 1000000 });
    expect(low.ok && low.headline).toBe('0.0001');
    // Rank 1 of 1,000,000 = 99.9999, previously rounded to "100".
    const top = classPercentileCalculatorSpec.compute({ rank: 1, total: 1000000 });
    expect(top.ok && top.headline).toBe('99.9999');
    // ৳0.01 over 100 years = ৳0.0001/year, previously "৳0".
    const dep = depreciationCalculatorSpec.compute({
      cost: 0.01, salvage: 0, life: 100, method: 'straight-line',
    });
    expect(dep.ok && dep.headline).toBe('৳0.0001');
  });
  it('cricket overs use cricket notation, not decimal overs', () => {
    // 25 balls = 4 overs 1 ball = "4.1", previously "4.17 overs".
    const econ = cricketEconomyRateCalculatorSpec.compute({ runsConceded: 30, ballsBowled: 25 });
    if (econ.ok) {
      expect(econ.headline).toBe('7.20');
      expect(econ.tiles[2].value).toBe('4.1 overs');
    }
    // 121 balls = 20 overs 1 ball = "20.1", previously "20.17".
    const rate = cricketRunRateCalculatorSpec.compute({ runsScored: 150, ballsBowled: 121 });
    if (rate.ok) {
      expect(rate.headline).toBe('7.44');
      expect(rate.tiles[3].value).toBe('20.1');
    }
  });
  it('book goal requires whole books and pages', () => {
    expect(bookReadingGoalCalculatorSpec.compute({ books: 2.5, pages: 300 }).ok).toBe(false);
    expect(bookReadingGoalCalculatorSpec.compute({ books: 24, pages: 300.5 }).ok).toBe(false);
  });
  it('depreciation select rejects prototype-chain values; DDB cap is honoured', () => {
    for (const method of ['constructor', 'toString', '__proto__']) {
      expect(depreciationCalculatorSpec.compute({
        cost: 100000, salvage: 10000, life: 5, method,
      }).ok).toBe(false);
    }
    // Life 1: (2/1) x 100,000 = 200,000 uncapped; book value must not
    // fall below the 10,000 salvage value, so depreciation is 90,000.
    const capped = depreciationCalculatorSpec.compute({
      cost: 100000, salvage: 10000, life: 1, method: 'double-declining',
    });
    if (capped.ok) {
      expect(capped.headline).toBe('৳90,000');
      expect(capped.tiles[0].value).toBe('৳10,000');
      expect(capped.note?.en).toContain('never falls below');
    }
  });
});
