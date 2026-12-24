// Eduvelto — Income, Expense & Savings (আয়-ব্যয় ও জমা) tracker logic.
// Pure functions; storage lives in the component (localStorage), so the
// same tool works on the website and inside the Android app.
export type HisabType = 'income' | 'expense' | 'savings';
export interface HisabEntry {
  id: string;
  type: HisabType;
  amount: number; // taka, > 0
  category: string;
  note: string;
  date: string; // YYYY-MM-DD
  createdAt: number;
}
export const HISAB_CATEGORIES: Record<HisabType, string[]> = {
  income: ['salary', 'business', 'tuition', 'remittance', 'other-income'],
  expense: ['rent', 'food', 'transport', 'education', 'health', 'bills', 'shopping', 'other-expense'],
  savings: ['bank', 'bkash-nagad', 'cash', 'dps', 'other-savings'],
};
const clean = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0);
export function monthOf(date: string): string { return date.slice(0, 7); }
export interface HisabSummary {
  income: number; expense: number; savings: number;
  /** income - expense - savings: cash still in hand for the month */
  inHand: number;
  savingsRate: number; // % of income saved
  byCategory: Record<string, number>;
  count: number;
}
export function summarizeHisab(entries: HisabEntry[], month: string): HisabSummary {
  const rows = entries.filter((e) => monthOf(e.date) === month);
  const sum = (t: HisabType) => rows.filter((e) => e.type === t).reduce((s, e) => s + clean(e.amount), 0);
  const income = sum('income'), expense = sum('expense'), savings = sum('savings');
  const byCategory: Record<string, number> = {};
  for (const e of rows) if (e.type === 'expense') byCategory[e.category] = (byCategory[e.category] ?? 0) + clean(e.amount);
  return {
    income, expense, savings,
    inHand: income - expense - savings,
    savingsRate: income > 0 ? (savings / income) * 100 : 0,
    byCategory, count: rows.length,
  };
}
/** All-time savings (জমা) total across every month. */
export function totalSavings(entries: HisabEntry[]): number {
  return entries.filter((e) => e.type === 'savings').reduce((s, e) => s + clean(e.amount), 0);
}
export function validateEntry(input: { type: string; amount: number; date: string }): string | null {
  if (!['income', 'expense', 'savings'].includes(input.type)) return 'type';
  if (!Number.isFinite(input.amount) || input.amount <= 0) return 'amount';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) return 'date';
  return null;
}
export function toCsv(entries: HisabEntry[]): string {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = ['date,type,category,amount,note'];
  for (const e of [...entries].sort((a, b) => a.date.localeCompare(b.date))) {
    lines.push([e.date, e.type, esc(e.category), String(clean(e.amount)), esc(e.note)].join(','));
  }
  return lines.join('\n');
}
