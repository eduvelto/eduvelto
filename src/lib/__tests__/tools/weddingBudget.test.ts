// Wedding Budget Planner — unit tests.
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import { DEFAULT_CONTINGENCY_PERCENT, planWeddingBudget } from '../../tools/weddingBudget';

describe('planWeddingBudget — worked example from the spec', () => {
  it('300 guests × ৳800 plate = ৳240,000 food; categories sum to ৳660,000 total', () => {
    // Food = 300 × 800 = ৳240,000.
    // Subtotal = 240,000 + 150,000 + 80,000 + 60,000 + 50,000 + 20,000 = ৳600,000.
    // Contingency (10%) = ৳60,000. Total = ৳660,000. Per guest = 660,000 ÷ 300 = ৳2,200.
    const r = planWeddingBudget({
      guests: 300,
      perPlateCost: 800,
      venueCost: 150000,
      decorationCost: 80000,
      photographyCost: 60000,
      attireCost: 50000,
      otherCost: 20000,
    });
    expect(r.foodCost).toBe(240000);
    expect(r.categories).toEqual([
      { id: 'food', amount: 240000 },
      { id: 'venue', amount: 150000 },
      { id: 'decoration', amount: 80000 },
      { id: 'photography', amount: 60000 },
      { id: 'attire', amount: 50000 },
      { id: 'other', amount: 20000 },
    ]);
    expect(r.subtotal).toBe(600000);
    expect(r.contingencyAmount).toBe(60000);
    expect(r.total).toBe(660000);
    expect(r.costPerGuest).toBe(2200);
    expect(r.contingencyPercent).toBe(10);
  });

  it('zero contingency gives total = subtotal', () => {
    const r = planWeddingBudget({
      guests: 100,
      perPlateCost: 500,
      venueCost: 50000,
      decorationCost: 0,
      photographyCost: 0,
      attireCost: 0,
      contingencyPercent: 0,
    });
    expect(r.subtotal).toBe(100000);
    expect(r.contingencyAmount).toBe(0);
    expect(r.total).toBe(100000);
    expect(r.costPerGuest).toBe(1000);
  });

  it('zero guests gives cost per guest 0 instead of dividing by zero', () => {
    const r = planWeddingBudget({
      guests: 0,
      perPlateCost: 800,
      venueCost: 10000,
      decorationCost: 0,
      photographyCost: 0,
      attireCost: 0,
    });
    expect(r.foodCost).toBe(0);
    expect(r.total).toBe(11000);
    expect(r.costPerGuest).toBe(0);
  });
});

describe('wedding constants', () => {
  it('the default contingency is 10%', () => {
    expect(DEFAULT_CONTINGENCY_PERCENT).toBe(10);
  });
});

describe('planWeddingBudget validation', () => {
  it('rejects any negative input', () => {
    const base = {
      guests: 100, perPlateCost: 500, venueCost: 50000,
      decorationCost: 10000, photographyCost: 10000, attireCost: 10000,
    };
    expect(() => planWeddingBudget({ ...base, guests: -1 })).toThrow(/guests/);
    expect(() => planWeddingBudget({ ...base, perPlateCost: -1 })).toThrow(/perPlateCost/);
    expect(() => planWeddingBudget({ ...base, venueCost: -1 })).toThrow(/venueCost/);
    expect(() => planWeddingBudget({ ...base, contingencyPercent: -5 })).toThrow(/contingencyPercent/);
  });
});
