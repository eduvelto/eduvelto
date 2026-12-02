// Eduvelto — generated-tools registry (tools-generator, 2 Dec 2026).
//
// Every spec in this folder is registered here. The generator
// (scripts/generate-tools.mjs) bundles this file, validates every spec,
// and emits the wiring artifacts (toolsMeta entries, icon entries, the
// parametric test file). The runtime (ToolsDetailPage) renders any spec
// slug through the shared GeneratedToolPage.
//
// To add a tool: write one spec file in this folder, import it below,
// re-run `node scripts/generate-tools.mjs`, then run the gates
// (tsc + vitest + two-slice prerender) as usual.
import type { GeneratedToolSpec } from './types';
import { percentageCalculatorSpec } from './percentageCalculator';
// Batch 02 (2 Dec 2026): finance / health / education specs.
import { vatCalculatorSpec } from './vatCalculator';
import { salaryNetPayCalculatorSpec } from './salaryNetPayCalculator';
import { festivalBonusCalculatorSpec } from './festivalBonusCalculator';
import { gratuityCalculatorSpec } from './gratuityCalculator';
import { providentFundCalculatorSpec } from './providentFundCalculator';
import { loanEligibilityCalculatorSpec } from './loanEligibilityCalculator';
import { calorieBurnCalculatorSpec } from './calorieBurnCalculator';
import { waistToHipRatioCalculatorSpec } from './waistToHipRatioCalculator';
import { oneRepMaxCalculatorSpec } from './oneRepMaxCalculator';
import { vo2MaxEstimatorSpec } from './vo2MaxEstimator';
import { examMarksNeededCalculatorSpec } from './examMarksNeededCalculator';
import { studyHoursPlannerSpec } from './studyHoursPlanner';
// Batch 03 (2 Dec 2026): education / converters / everyday / developer specs.
import { tuitionFeeCalculatorSpec } from './tuitionFeeCalculator';
import { densityConverterSpec } from './densityConverter';
import { forceConverterSpec } from './forceConverter';
import { torqueConverterSpec } from './torqueConverter';
import { aprCalculatorSpec } from './aprCalculator';
import { depreciationCalculatorSpec } from './depreciationCalculator';
import { moonPhaseCalculatorSpec } from './moonPhaseCalculator';
import { workHoursCalculatorSpec } from './workHoursCalculator';
import { contrastRatioCheckerSpec } from './contrastRatioChecker';
import { colorPaletteGeneratorSpec } from './colorPaletteGenerator';
import { hourlyToSalaryConverterSpec } from './hourlyToSalaryConverter';

export const GENERATED_TOOL_SPECS: GeneratedToolSpec[] = [
  percentageCalculatorSpec,
  vatCalculatorSpec,
  salaryNetPayCalculatorSpec,
  festivalBonusCalculatorSpec,
  gratuityCalculatorSpec,
  providentFundCalculatorSpec,
  loanEligibilityCalculatorSpec,
  calorieBurnCalculatorSpec,
  waistToHipRatioCalculatorSpec,
  oneRepMaxCalculatorSpec,
  vo2MaxEstimatorSpec,
  examMarksNeededCalculatorSpec,
  studyHoursPlannerSpec,
  tuitionFeeCalculatorSpec,
  densityConverterSpec,
  forceConverterSpec,
  torqueConverterSpec,
  aprCalculatorSpec,
  depreciationCalculatorSpec,
  moonPhaseCalculatorSpec,
  workHoursCalculatorSpec,
  contrastRatioCheckerSpec,
  colorPaletteGeneratorSpec,
  hourlyToSalaryConverterSpec,
];

export function generatedToolBySlug(slug: string): GeneratedToolSpec | undefined {
  return GENERATED_TOOL_SPECS.find((spec) => spec.slug === slug);
}
