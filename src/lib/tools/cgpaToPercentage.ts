/**
 * CGPA to Percentage Converter — pure logic.
 * Three clearly-labelled formulas (the user picks one; none is
 * presented as universal): proportional (CGPA/scale x 100), x9.5
 * (the common 10-point Indian formula) and x10. The x9.5 and x10
 * formulas only make sense on the 10-point scale, so they are
 * rejected on other scales instead of returning a misleading
 * percentage (depth-7: 3.5 on a 4.0 scale with x9.5 used to
 * answer 33.25%). Pure functions only.
 */

export type PercentageFormula = 'proportional' | 'x9.5' | 'x10';

export const PERCENTAGE_FORMULAS: Record<PercentageFormula, { bn: string; en: string }> = {
  proportional: { bn: 'আনুপাতিক (সিজিপিএ ÷ স্কেল × ১০০)', en: 'Proportional (CGPA ÷ scale × 100)' },
  'x9.5': { bn: '× ৯.৫ (শুধু ১০-পয়েন্ট স্কেলের সাধারণ সূত্র)', en: '× 9.5 (common formula, 10-point scale only)' },
  x10: { bn: '× ১০ (শুধু ১০-পয়েন্ট স্কেল)', en: '× 10 (10-point scale only)' },
};

export interface CgpaPercentageResult {
  percentage: number;
  formula: PercentageFormula;
  scale: number;
}

/**
 * Hand-checks: CGPA 3.5 on 4.0 proportional -> 87.5%;
 * CGPA 8.5 on 10 with x9.5 -> 80.75%.
 */
export function convertCgpaToPercentage(cgpa: number, scale: number, formula: PercentageFormula): CgpaPercentageResult {
  if (!Number.isFinite(scale) || scale <= 0) throw new Error(`Scale must be positive, got ${scale}`);
  if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > scale) {
    throw new Error(`CGPA must be between 0 and ${scale}, got ${cgpa}`);
  }
  if ((formula === 'x9.5' || formula === 'x10') && scale !== 10) {
    throw new Error(`The ${formula} formula only applies to the 10-point scale, not the ${scale} scale`);
  }
  let percentage: number;
  switch (formula) {
    case 'proportional': percentage = (cgpa / scale) * 100; break;
    case 'x9.5': percentage = cgpa * 9.5; break;
    case 'x10': percentage = cgpa * 10; break;
    default: throw new Error(`Unknown formula: ${formula as string}`);
  }
  // No silent cap: with the scale checks above the result cannot
  // pass 100 (proportional maxes at 100, x9.5 at 95, x10 at 100).
  return { percentage: Math.round(percentage * 100) / 100, formula, scale };
}
