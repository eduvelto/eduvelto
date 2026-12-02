import { describe, it, expect } from 'vitest';
import {
  INITIAL_MONEY,
  SPEND_ITEMS,
  formatSpendMoney,
  spendTotalSpent,
  spendTotalFromQuantities,
  spendSetExactQty,
  spendShareText,
} from '../spendBillion';

describe('SPEND_ITEMS (AI code order — do NOT re-sort)', () => {
  it('has exactly 15 items starting at $100,000,000,000', () => {
    expect(INITIAL_MONEY).toBe(100000000000);
    expect(SPEND_ITEMS).toHaveLength(15);
  });

  it('keeps the code order: rocket (id 12) BEFORE island (13) and movie (14)', () => {
    expect(SPEND_ITEMS.map((i) => i.id)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14,
    ]);
    expect(SPEND_ITEMS[12].name).toBe('Space Rocket Mission');
    expect(SPEND_ITEMS[12].price).toBe(5000000000);
    expect(SPEND_ITEMS[13].name).toBe('Private Tropical Island');
    expect(SPEND_ITEMS[13].price).toBe(150000000);
    expect(SPEND_ITEMS[14].name).toBe('Hollywood Blockbuster Movie');
    expect(SPEND_ITEMS[14].price).toBe(250000000);
  });

  it('has the cheapest item first ($5 burger) and every item priced', () => {
    expect(SPEND_ITEMS[0].price).toBe(5);
    for (const item of SPEND_ITEMS) {
      expect(item.price).toBeGreaterThan(0);
      expect(item.name.length).toBeGreaterThan(0);
      expect(item.nameBn.length).toBeGreaterThan(0);
      expect(item.emoji.length).toBeGreaterThan(0);
    }
  });
});

describe('formatSpendMoney', () => {
  it('formats with $ and en-US grouping', () => {
    expect(formatSpendMoney(100000000000)).toBe('$100,000,000,000');
    expect(formatSpendMoney(5)).toBe('$5');
    expect(formatSpendMoney(2500000)).toBe('$2,500,000');
  });
});

describe('spend totals', () => {
  it('TOTAL SPENT = INITIAL_MONEY − balance, and agrees with quantities', () => {
    expect(spendTotalSpent(99999995000)).toBe(5000);
    expect(spendTotalSpent(INITIAL_MONEY)).toBe(0);
    const quantities = { 0: 2, 2: 1, 7: 1 };
    // 2×$5 + 1×$1200 + 1×$850,000 = $851,210
    expect(spendTotalFromQuantities(quantities)).toBe(851210);
    expect(spendTotalSpent(INITIAL_MONEY - 851210)).toBe(851210);
  });
});

describe('spendSetExactQty', () => {
  it('caps the quantity at what the balance affords', () => {
    // Balance $1,000, own 0 burgers at $5: at most 200.
    expect(spendSetExactQty(1000, 0, 5, 500)).toEqual({ qty: 200, balance: 0 });
    // Own 2 burgers ($10 tied up), balance $1,000, ask 500: afford 202, balance $0.
    expect(spendSetExactQty(1000, 2, 5, 500)).toEqual({ qty: 202, balance: 0 });
    // Asking less than affordable just sets it.
    expect(spendSetExactQty(1000, 0, 5, 3)).toEqual({ qty: 3, balance: 985 });
    // Negative / garbage requests clamp to 0 and refund the current stock.
    expect(spendSetExactQty(1000, 2, 5, -4)).toEqual({ qty: 0, balance: 1010 });
  });
});

describe('spendShareText', () => {
  it('names the spent amount and the first bought items', () => {
    const text = spendShareText(851210, ['2x Street Burger & Soda', '1x Modern Family Home'], 'en');
    expect(text).toContain('$851,210');
    expect(text).toContain('Modern Family Home');
    expect(text).toContain('games/spend-billionaire-money');
  });
});
