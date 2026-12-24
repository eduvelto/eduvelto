import { describe, expect, it } from 'vitest';
import { summarizeHisab, totalSavings, toCsv, validateEntry, type HisabEntry } from '../../tools/hisabTracker';

const e = (p: Partial<HisabEntry>): HisabEntry => ({ id: 'x', type: 'income', amount: 0, category: 'salary', note: '', date: '2026-12-01', createdAt: 1, ...p });
const rows = [
  e({ type: 'income', amount: 40000 }),
  e({ type: 'expense', amount: 10000, category: 'rent', date: '2026-12-02' }),
  e({ type: 'expense', amount: 18000, category: 'food', date: '2026-12-03' }),
  e({ type: 'savings', amount: 8000, category: 'bank', date: '2026-12-04' }),
  e({ type: 'savings', amount: 5000, category: 'cash', date: '2026-11-04' }),
];
describe('hisabTracker', () => {
  it('summarises a month', () => {
    const s = summarizeHisab(rows, '2026-12');
    expect(s).toMatchObject({ income: 40000, expense: 28000, savings: 8000, inHand: 4000, count: 4 });
    expect(s.savingsRate).toBe(20);
    expect(s.byCategory).toEqual({ rent: 10000, food: 18000 });
  });
  it('all-time savings and validation and csv', () => {
    expect(totalSavings(rows)).toBe(13000);
    expect(validateEntry({ type: 'income', amount: 0, date: '2026-12-01' })).toBe('amount');
    expect(validateEntry({ type: 'savings', amount: 100, date: '2026-12-01' })).toBeNull();
    expect(toCsv(rows).split('\n')).toHaveLength(6);
  });
});
