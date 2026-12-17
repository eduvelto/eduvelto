// Eduvelto — Wedding Budget Planner logic (2 Dec 2026).
//
// Food cost = guests × per-plate cost. Contingency = a percentage of
// the subtotal (food + venue + decoration + photography + attire +
// other). Total = subtotal + contingency. Cost per guest = total ÷ guests.
// All figures are BDT, all entered by the user — this tool claims no
// "standard" wedding prices. Pure logic: no React, no network, no storage.

export interface WeddingBudgetInput {
  /** Number of guests. Must be >= 0. */
  guests: number;
  /** Food cost per plate, in BDT. Must be >= 0. */
  perPlateCost: number;
  /** Venue cost, in BDT. Must be >= 0. */
  venueCost: number;
  /** Decoration cost, in BDT. Must be >= 0. */
  decorationCost: number;
  /** Photography / videography cost, in BDT. Must be >= 0. */
  photographyCost: number;
  /** Attire cost, in BDT. Must be >= 0. */
  attireCost: number;
  /** Other costs, in BDT. Optional, default 0. */
  otherCost?: number;
  /** Contingency as a percentage of the subtotal (default 10). Must be >= 0. */
  contingencyPercent?: number;
}

/** Default contingency: 10% of the subtotal, for unexpected costs. */
export const DEFAULT_CONTINGENCY_PERCENT = 10;

export interface WeddingCategory {
  /** Stable key for the category. */
  id: string;
  /** Amount in BDT. */
  amount: number;
}

export interface WeddingBudgetResult {
  /** Per-category amounts, in the order shown on the page. */
  categories: WeddingCategory[];
  /** Food cost alone (guests × per-plate). */
  foodCost: number;
  /** Sum of all categories before contingency. */
  subtotal: number;
  /** Contingency amount, in BDT. */
  contingencyAmount: number;
  /** Subtotal + contingency. */
  total: number;
  /** Total ÷ guests (0 when there are no guests). */
  costPerGuest: number;
  /** Contingency percent actually used. */
  contingencyPercent: number;
}

/** Round money to two decimals (half away from zero via Math.round). */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Plan a wedding budget from guests and per-category costs.
 *
 * Hand-check: 300 guests × ৳800 per plate = ৳240,000 food.
 * With venue ৳150,000, decoration ৳80,000, photography ৳60,000,
 * attire ৳50,000, other ৳20,000 and 10% contingency:
 * subtotal = 240,000 + 150,000 + 80,000 + 60,000 + 50,000 + 20,000
 * = ৳600,000; contingency = ৳60,000; total = ৳660,000;
 * cost per guest = 660,000 ÷ 300 = ৳2,200.
 */
export function planWeddingBudget(input: WeddingBudgetInput): WeddingBudgetResult {
  const otherCost = input.otherCost ?? 0;
  const contingencyPercent = input.contingencyPercent ?? DEFAULT_CONTINGENCY_PERCENT;
  for (const [name, value] of [
    ['guests', input.guests],
    ['perPlateCost', input.perPlateCost],
    ['venueCost', input.venueCost],
    ['decorationCost', input.decorationCost],
    ['photographyCost', input.photographyCost],
    ['attireCost', input.attireCost],
    ['otherCost', otherCost],
    ['contingencyPercent', contingencyPercent],
  ] as const) {
    if (!Number.isFinite(value) || value < 0) {
      throw new Error(`${name} must be a number of 0 or more`);
    }
  }
  if (!Number.isInteger(input.guests)) {
    throw new Error('guests must be a whole number');
  }
  if (contingencyPercent > 100) {
    throw new Error('contingencyPercent must be between 0 and 100');
  }
  const foodCost = input.guests * input.perPlateCost;
  const categories: WeddingCategory[] = [
    { id: 'food', amount: roundMoney(foodCost) },
    { id: 'venue', amount: roundMoney(input.venueCost) },
    { id: 'decoration', amount: roundMoney(input.decorationCost) },
    { id: 'photography', amount: roundMoney(input.photographyCost) },
    { id: 'attire', amount: roundMoney(input.attireCost) },
    { id: 'other', amount: roundMoney(otherCost) },
  ];
  const subtotal = categories.reduce((sum, c) => sum + c.amount, 0);
  const contingencyAmount = roundMoney((subtotal * contingencyPercent) / 100);
  const total = roundMoney(subtotal + contingencyAmount);
  if (![foodCost, subtotal, contingencyAmount, total].every(Number.isFinite)) {
    throw new Error('result is too large to show exactly');
  }
  return {
    categories,
    foodCost: roundMoney(foodCost),
    subtotal: roundMoney(subtotal),
    contingencyAmount,
    total,
    costPerGuest: input.guests > 0 ? roundMoney(total / input.guests) : 0,
    contingencyPercent,
  };
}
