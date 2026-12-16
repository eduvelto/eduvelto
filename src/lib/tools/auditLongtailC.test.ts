// Audit long-tail slice C regressions (17 Dec 2026): generated specs
// presentationTimeCalculator..zodiacSignCalculator. Each case below was
// a live bug found by probing compute() with zero/negative/NaN/huge/
// fractional/beyond-field-bound inputs.
import { describe, expect, it } from 'vitest';
import type { GeneratedToolSpec, SpecInputs } from './specs/types';
import { presentationTimeCalculatorSpec } from './specs/presentationTimeCalculator';
import { printCostCalculatorSpec } from './specs/printCostCalculator';
import { providentFundCalculatorSpec } from './specs/providentFundCalculator';
import { readingSpeedCalculatorSpec } from './specs/readingSpeedCalculator';
import { realSalaryIncreaseCalculatorSpec } from './specs/realSalaryIncreaseCalculator';
import { receiptMakerSpec } from './specs/receiptMaker';
import { recurringDepositCalculatorSpec } from './specs/recurringDepositCalculator';
import { rentReceiptGeneratorSpec } from './specs/rentReceiptGenerator';
import { rentVsBuyCalculatorSpec } from './specs/rentVsBuyCalculator';
import { retirementCorpusCalculatorSpec } from './specs/retirementCorpusCalculator';
import { revisionSchedulerSpec } from './specs/revisionScheduler';
import { ringSizeConverterSpec } from './specs/ringSizeConverter';
import { ruleOf72CalculatorSpec } from './specs/ruleOf72Calculator';
import { salaryBreakdownCalculatorSpec } from './specs/salaryBreakdownCalculator';
import { salaryGrowthProjectorSpec } from './specs/salaryGrowthProjector';
import { salaryIncrementCalculatorSpec } from './specs/salaryIncrementCalculator';
import { salaryNetPayCalculatorSpec } from './specs/salaryNetPayCalculator';
import { sanchayapatraCalculatorSpec } from './specs/sanchayapatraCalculator';
import { savingsRateCalculatorSpec } from './specs/savingsRateCalculator';
import { sentenceCounterSpec } from './specs/sentenceCounter';
import { sipCalculatorSpec } from './specs/sipCalculator';
import { sleepDebtCalculatorSpec } from './specs/sleepDebtCalculator';
import { smokingCostCalculatorSpec } from './specs/smokingCostCalculator';
import { solarPanelCalculatorSpec } from './specs/solarPanelCalculator';
import { steelWeightCalculatorSpec } from './specs/steelWeightCalculator';
import { stepsToDistanceCalculatorSpec } from './specs/stepsToDistanceCalculator';
import { stockAverageCalculatorSpec } from './specs/stockAverageCalculator';
import { studyHoursPlannerSpec } from './specs/studyHoursPlanner';
import { subnetCalculatorSpec } from './specs/subnetCalculator';
import { syllableCounterSpec } from './specs/syllableCounter';
import { tileCalculatorSpec } from './specs/tileCalculator';
import { torqueConverterSpec } from './specs/torqueConverter';
import { tuitionFeeCalculatorSpec } from './specs/tuitionFeeCalculator';
import { tyreSizeCalculatorSpec } from './specs/tyreSizeCalculator';
import { unitPriceComparisonCalculatorSpec } from './specs/unitPriceComparisonCalculator';
import { upsBackupCalculatorSpec } from './specs/upsBackupCalculator';
import { vatCalculatorSpec } from './specs/vatCalculator';
import { videoFileSizeCalculatorSpec } from './specs/videoFileSizeCalculator';
import { vo2MaxEstimatorSpec } from './specs/vo2MaxEstimator';
import { vocabularyGoalCalculatorSpec } from './specs/vocabularyGoalCalculator';
import { waistToHeightRatioCalculatorSpec } from './specs/waistToHeightRatioCalculator';
import { waistToHipRatioCalculatorSpec } from './specs/waistToHipRatioCalculator';
import { windChillCalculatorSpec } from './specs/windChillCalculator';

const bad: Array<[GeneratedToolSpec, SpecInputs, string]> = [
  // Overflow used to print ৳∞ / ৳NaN headlines.
  [providentFundCalculatorSpec, { monthlyBasic: 1e308, employeePct: 10, employerPct: 10, annualRate: 8, years: 10 }, 'pf overflow'],
  [providentFundCalculatorSpec, { monthlyBasic: 30000, employeePct: 150, employerPct: 10, annualRate: 8, years: 10 }, 'pf pct>100'],
  [providentFundCalculatorSpec, { monthlyBasic: 30000, employeePct: 10, employerPct: 10, annualRate: 8, years: 100 }, 'pf years>40'],
  [recurringDepositCalculatorSpec, { monthlyDeposit: 1e308, annualRate: 7, tenureMonths: 12 }, 'rd overflow'],
  [recurringDepositCalculatorSpec, { monthlyDeposit: 100, annualRate: 7, tenureMonths: 12 }, 'rd below declared min'],
  [recurringDepositCalculatorSpec, { monthlyDeposit: 5000, annualRate: 7, tenureMonths: 6.5 }, 'rd fractional months'],
  [rentVsBuyCalculatorSpec, { rent: 25000, price: 1e308, downPct: 20, rate: 12, tenure: 20, maintenance: 3000, years: 5 }, 'rent-vs-buy NaN'],
  [retirementCorpusCalculatorSpec, { annualExpenses: 1e308, withdrawalRate: 4 }, 'retirement overflow'],
  [salaryGrowthProjectorSpec, { currentSalary: 1e308, incrementPct: 8, years: 5 }, 'growth overflow'],
  [salaryIncrementCalculatorSpec, { oldSalary: 50000, percent: 1e308 }, 'increment overflow'],
  [salaryNetPayCalculatorSpec, { monthlyGross: 1e308 }, 'net pay threw instead of error'],
  [sipCalculatorSpec, { monthly: 1e308, rate: 12, years: 10 }, 'sip overflow'],
  [smokingCostCalculatorSpec, { perDay: 1e308, price: 12, years: 5, sex: 'male' }, 'smoking overflow'],
  [solarPanelCalculatorSpec, { dailyKwh: 1e308, sunHours: 4.5, panelWatts: 400 }, 'solar overflow'],
  [solarPanelCalculatorSpec, { dailyKwh: 10, sunHours: 100, panelWatts: 400 }, 'solar sun hours >24'],
  [stepsToDistanceCalculatorSpec, { steps: 1e308, height: 170, sex: 'male' }, 'steps overflow'],
  [stockAverageCalculatorSpec, { shares1: 1e308, price1: 1e308, shares2: 5, price2: 120, shares3: 0, price3: 0 }, 'stock NaN'],
  [studyHoursPlannerSpec, { totalChapters: 20, completedChapters: 8, daysLeft: 6, hoursPerChapter: 1e308 }, 'study overflow tile'],
  [studyHoursPlannerSpec, { totalChapters: 20.5, completedChapters: 8, daysLeft: 6, hoursPerChapter: 2 }, 'study fractional chapters'],
  [tileCalculatorSpec, { length: 1e308, width: 3, tileLength: 60, tileWidth: 60, wastage: 10 }, 'tile overflow'],
  [tileCalculatorSpec, { length: 4, width: 3, tileLength: 60, tileWidth: 60, wastage: 500 }, 'tile wastage 500%'],
  [torqueConverterSpec, { value: 1e308, from: 'kN·m', to: 'ozf·in' }, 'torque overflow'],
  [tuitionFeeCalculatorSpec, { perCreditFee: 1e308, credits: 12, admissionFee: 10000, semesterFee: 5000 }, 'tuition overflow'],
  [tyreSizeCalculatorSpec, { width: 1e308, aspect: 55, rim: 16 }, 'tyre overflow'],
  [upsBackupCalculatorSpec, { voltage: 1e308, capacityAh: 100, loadWatts: 200, dod: 50, efficiency: 85 }, 'ups overflow'],
  [vatCalculatorSpec, { mode: 'add', amount: 1e308, rate: 15 }, 'vat overflow'],
  [vatCalculatorSpec, { mode: 'add', amount: 1000, rate: 500 }, 'vat rate beyond declared max'],
  [vatCalculatorSpec, { mode: 'bogus', amount: 1000, rate: 15 }, 'vat bogus mode'],
  [videoFileSizeCalculatorSpec, { bitrate: 1e308, duration: 10 }, 'video overflow'],
  [vocabularyGoalCalculatorSpec, { words: 1e308, days: 0.001 }, 'vocab overflow'],
  [presentationTimeCalculatorSpec, { mode: 'slides', words: 650, slides: 1e308, minutesPerSlide: 2 }, 'presentation overflow'],
  [presentationTimeCalculatorSpec, { mode: 'bogus', words: 650, slides: 10, minutesPerSlide: 2 }, 'presentation bogus mode'],
  [presentationTimeCalculatorSpec, { mode: 'words', words: 650.5, slides: 10, minutesPerSlide: 2 }, 'presentation fractional words'],
  // Declared field bounds were not enforced in compute().
  [readingSpeedCalculatorSpec, { passage: 'one two three four five', minutes: 0.001 }, 'reading 5000 wpm'],
  [realSalaryIncreaseCalculatorSpec, { salary: 50000, raise: 10, inflation: -99 }, 'real salary inflation -99%'],
  [receiptMakerSpec, { payerName: 'A', receiverName: 'B', amount: 1e12, receiptDate: '2026-12-03', purpose: 'x' }, 'receipt amount beyond max'],
  [receiptMakerSpec, { payerName: 'A', receiverName: 'B', amount: 100, receiptDate: '2026-13-45', purpose: 'x' }, 'receipt impossible date'],
  [rentReceiptGeneratorSpec, { tenantName: 'A', landlordName: 'B', rentMonth: 'Dec', amount: 100, receiptDate: '2026-02-29' }, 'rent receipt non-leap Feb 29'],
  [ringSizeConverterSpec, { circumference: 40 }, 'ring below table mislabelled US 3'],
  [ringSizeConverterSpec, { circumference: 75 }, 'ring above table mislabelled US 13'],
  [ruleOf72CalculatorSpec, { rate: 0.001 }, 'rule72 tiny rate'],
  [sanchayapatraCalculatorSpec, { scheme: 'paribar', amount: 100 }, 'sanchayapatra below minimum'],
  [savingsRateCalculatorSpec, { monthlyIncome: 60000, monthlyExpenses: 1e12 }, 'savings expenses beyond max'],
  [unitPriceComparisonCalculatorSpec, { priceA: 450, quantityA: 0.001, priceB: 800, quantityB: 1000, unit: 'gram' }, 'unit price qty below min'],
  [vo2MaxEstimatorSpec, { age: 25, restingHr: 1 }, 'vo2 resting hr 1 = 2914 excellent'],
  [waistToHeightRatioCalculatorSpec, { waistCm: 8, heightCm: 170 }, 'waist 8cm called healthy'],
  [waistToHipRatioCalculatorSpec, { waistCm: 85, hipCm: 8, sex: 'male' }, 'hip 8cm'],
  [windChillCalculatorSpec, { tempC: -100, windKmh: 20 }, 'wind chill -131C'],
  [windChillCalculatorSpec, { tempC: 0, windKmh: 1e12 }, 'wind chill huge wind'],
  // Fractional counts.
  [printCostCalculatorSpec, { pages: 1.5, copies: 2, pricePerPage: 3, bindingPerCopy: 50 }, 'print fractional pages'],
  [revisionSchedulerSpec, { startDate: '2026-12-03', topics: 2.5 }, 'revision fractional topics'],
  [steelWeightCalculatorSpec, { diameterMm: '12', lengthM: 12, quantity: 1.5 }, 'steel fractional bars'],
  [sleepDebtCalculatorSpec, { hours: 6, nights: 7.5, target: '8' }, 'sleep fractional nights'],
  // Negative net pay.
  [salaryBreakdownCalculatorSpec, { basicPay: 30000, houseRent: 0, medicalAllowance: 0, conveyanceAllowance: 0, otherAllowances: 0, taxDeduction: 40000, pfDeduction: 0 }, 'negative net pay'],
  // Ambiguous leading-zero IP octet.
  [subnetCalculatorSpec, { ip: '010.0.0.1', prefix: 24 }, 'subnet leading zero'],
  // Letter-less text counted as 0 syllables instead of an error.
  [syllableCounterSpec, { text: '123 456' }, 'syllable digits only'],
];

describe('audit long-tail C regressions', () => {
  it.each(bad.map(([spec, inputs, label]) => [label, spec, inputs] as const))(
    'rejects %s',
    (_label, spec, inputs) => {
      const r = spec.compute({ ...inputs });
      expect(r.ok).toBe(false);
    },
  );

  it('rent-vs-buy stops EMI at the end of the loan tenure', () => {
    // 1-year loan inside a 5-year comparison: EMI paid for 12 months,
    // not 60. Old buy cost was ৳22,503,709.28.
    const r = rentVsBuyCalculatorSpec.compute({
      rent: 25000, price: 5000000, downPct: 20, rate: 12, tenure: 1, maintenance: 3000, years: 5,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      const buy = Number(r.tiles[1].value.replace(/[৳,]/g, ''));
      // down 1,000,000 + EMI 355,395.15×12 + maintenance 3,000×60
      expect(buy).toBeCloseTo(5444741.8, 0);
    }
  });

  it('sentence counter ignores decimals and abbreviations', () => {
    const r = sentenceCounterSpec.compute({
      text: 'The price is 3.50 taka. Mr. Rahman paid it! Really?',
    });
    expect(r.ok && r.headline).toBe('3');
  });

  it('syllable counter ignores number tokens and caps the breakdown', () => {
    const r = syllableCounterSpec.compute({ text: `Education 123 opens doors ${'word '.repeat(60)}` });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.tiles[0].value).toBe('63');
      expect(r.tiles[2].value.length).toBeLessThan(400);
      expect(r.tiles[2].value.endsWith('…')).toBe(true);
    }
  });

  it('examples still compute to their headlines', () => {
    for (const [spec] of bad) {
      const r = spec.compute({ ...spec.example.inputs });
      expect(r.ok, spec.slug).toBe(true);
      if (r.ok) expect(r.headline, spec.slug).toBe(spec.example.headline);
    }
  });
});
