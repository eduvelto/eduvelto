// Eduvelto — আয়-ব্যয় ও জমা হিসাব (Income, Expense & Savings Tracker).
// Data stays on the device (localStorage `eduvelto.hisab.v1`) — works the
// same on eduvelto.com and inside the Android app; no login needed.
import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import {
  HISAB_CATEGORIES, summarizeHisab, totalSavings, toCsv, validateEntry,
  type HisabEntry, type HisabType,
} from '../../lib/tools/hisabTracker';

const KEY = 'eduvelto.hisab.v1';
const CAT_LABELS: Record<string, { bn: string; en: string }> = {
  salary: { bn: 'বেতন', en: 'Salary' }, business: { bn: 'ব্যবসা', en: 'Business' },
  tuition: { bn: 'টিউশনি/ফ্রিল্যান্স', en: 'Tuition/Freelance' }, remittance: { bn: 'প্রবাসী আয়', en: 'Remittance' },
  'other-income': { bn: 'অন্যান্য আয়', en: 'Other income' },
  rent: { bn: 'বাসা ভাড়া', en: 'House rent' }, food: { bn: 'খাবার/বাজার', en: 'Food/Groceries' },
  transport: { bn: 'যাতায়াত', en: 'Transport' }, education: { bn: 'পড়াশোনা', en: 'Education' },
  health: { bn: 'চিকিৎসা', en: 'Health' }, bills: { bn: 'বিল (বিদ্যুৎ/মোবাইল)', en: 'Bills' },
  shopping: { bn: 'কেনাকাটা', en: 'Shopping' }, 'other-expense': { bn: 'অন্যান্য ব্যয়', en: 'Other expense' },
  bank: { bn: 'ব্যাংক', en: 'Bank' }, 'bkash-nagad': { bn: 'বিকাশ/নগদ', en: 'bKash/Nagad' },
  cash: { bn: 'নগদ জমা', en: 'Cash saved' }, dps: { bn: 'ডিপিএস/সমিতি', en: 'DPS/Society' },
  'other-savings': { bn: 'অন্যান্য জমা', en: 'Other savings' },
};
const TYPE_LABELS: Record<HisabType, { bn: string; en: string }> = {
  income: { bn: 'আয়', en: 'Income' }, expense: { bn: 'ব্যয়', en: 'Expense' }, savings: { bn: 'জমা', en: 'Savings' },
};
const input: CSSProperties = { width: '100%', minHeight: 44, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', fontSize: 15, boxSizing: 'border-box', background: 'var(--surface)', color: 'var(--heading)' };
const label: CSSProperties = { display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--heading)', marginBottom: 6 };
const today = () => new Date().toISOString().slice(0, 10);
const fmt = (n: number) => `৳${Math.round(n).toLocaleString('en-IN')}`;

function load(): HisabEntry[] {
  try { const p = JSON.parse(window.localStorage.getItem(KEY) ?? '[]'); return Array.isArray(p) ? p : []; }
  catch { return []; }
}

export function HisabTrackerTool() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [entries, setEntries] = useState<HisabEntry[]>(load);
  const [month, setMonth] = useState(today().slice(0, 7));
  const [type, setType] = useState<HisabType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(HISAB_CATEGORIES.expense[1]);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(today());
  const [error, setError] = useState('');

  useEffect(() => { try { window.localStorage.setItem(KEY, JSON.stringify(entries)); } catch { /* session only */ } }, [entries]);
  const s = useMemo(() => summarizeHisab(entries, month), [entries, month]);
  const allSavings = useMemo(() => totalSavings(entries), [entries]);
  const rows = useMemo(() => entries.filter((e) => e.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt), [entries, month]);

  const pickType = (t: HisabType) => { setType(t); setCategory(HISAB_CATEGORIES[t][0]); };
  const add = (ev: FormEvent) => {
    ev.preventDefault();
    const amt = parseLocalizedNumber(amount) ?? Number.NaN;
    if (validateEntry({ type, amount: amt, date })) { setError(bn ? 'সঠিক টাকার পরিমাণ ও তারিখ দিন।' : 'Enter a valid amount and date.'); return; }
    setError('');
    setEntries((prev) => [...prev, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, type, amount: amt, category, note: note.trim(), date, createdAt: Date.now() }]);
    setAmount(''); setNote(''); setMonth(date.slice(0, 7));
  };
  const downloadCsv = () => {
    const url = URL.createObjectURL(new Blob([toCsv(entries)], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'eduvelto-hisab.csv'; a.click();
    URL.revokeObjectURL(url);
  };
  const tile = (title: string, value: string, sub?: string) => (
    <div style={{ flex: '1 1 140px', padding: '14px 12px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--line)' }}>
      <div style={{ fontSize: 13, color: 'var(--muted, #555)' }}>{title}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--heading)' }}>{value}</div>
      {sub ? <div style={{ fontSize: 12, color: 'var(--muted, #555)' }}>{sub}</div> : null}
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }} role="group" aria-label={bn ? 'ধরন' : 'Type'}>
        {(Object.keys(TYPE_LABELS) as HisabType[]).map((t) => (
          <button key={t} type="button" onClick={() => pickType(t)} aria-pressed={type === t}
            style={{ flex: 1, minHeight: 48, borderRadius: 10, border: '1px solid var(--line)', cursor: 'pointer', fontSize: 16, fontWeight: 700,
              background: type === t ? 'var(--forest, #0a3d2c)' : 'var(--surface)', color: type === t ? '#fff' : 'var(--heading)' }}>
            {bn ? TYPE_LABELS[t].bn : TYPE_LABELS[t].en}
          </button>
        ))}
      </div>
      <form onSubmit={add} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12 }}>
        <div><label style={label} htmlFor="hisab-amount">{bn ? 'টাকার পরিমাণ (৳)' : 'Amount (৳)'}</label>
          <input id="hisab-amount" style={input} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="500" /></div>
        <div><label style={label} htmlFor="hisab-cat">{bn ? 'খাত' : 'Category'}</label>
          <select id="hisab-cat" style={input} value={category} onChange={(e) => setCategory(e.target.value)}>
            {HISAB_CATEGORIES[type].map((c) => <option key={c} value={c}>{bn ? CAT_LABELS[c].bn : CAT_LABELS[c].en}</option>)}
          </select></div>
        <div><label style={label} htmlFor="hisab-date">{bn ? 'তারিখ' : 'Date'}</label>
          <input id="hisab-date" style={input} type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <div><label style={label} htmlFor="hisab-note">{bn ? 'নোট (ঐচ্ছিক)' : 'Note (optional)'}</label>
          <input id="hisab-note" style={input} value={note} onChange={(e) => setNote(e.target.value)} /></div>
        <div style={{ alignSelf: 'end' }}>
          <button type="submit" style={{ width: '100%', minHeight: 48, borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 16, fontWeight: 700, background: 'var(--gold, #d9a441)', color: '#0a3d2c' }}>
            {bn ? '+ হিসাব যোগ করুন' : '+ Add entry'}
          </button></div>
      </form>
      {error ? <p role="alert" style={{ color: '#b00020' }}>{error}</p> : null}

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0 10px' }}>
        <label style={{ ...label, margin: 0 }} htmlFor="hisab-month">{bn ? 'মাস' : 'Month'}</label>
        <input id="hisab-month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} style={{ ...input, width: 'auto' }} />
        {entries.length ? <button type="button" onClick={downloadCsv} style={{ minHeight: 44, padding: '8px 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer' }}>{bn ? 'CSV ডাউনলোড' : 'Download CSV'}</button> : null}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {tile(bn ? 'মোট আয়' : 'Total income', fmt(s.income))}
        {tile(bn ? 'মোট ব্যয়' : 'Total expense', fmt(s.expense))}
        {tile(bn ? 'এই মাসের জমা' : 'Saved this month', fmt(s.savings), bn ? `আয়ের ${s.savingsRate.toFixed(1)}%` : `${s.savingsRate.toFixed(1)}% of income`)}
        {tile(bn ? 'হাতে আছে' : 'In hand', fmt(s.inHand))}
        {tile(bn ? 'সব মিলিয়ে মোট জমা' : 'All-time savings', fmt(allSavings))}
      </div>

      {rows.length === 0 ? (
        <p style={{ marginTop: 18, color: 'var(--muted, #555)' }}>{bn ? 'এই মাসে এখনো কোনো হিসাব যোগ করা হয়নি। উপরে আয়, ব্যয় বা জমা যোগ করুন।' : 'No entries this month yet. Add income, expense or savings above.'}</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, marginTop: 18 }}>
          {rows.map((e) => (
            <li key={e.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', borderBottom: '1px solid var(--line)' }}>
              <span style={{ fontWeight: 700, color: 'var(--heading)', minWidth: 64 }}>{bn ? TYPE_LABELS[e.type].bn : TYPE_LABELS[e.type].en}</span>
              <span style={{ flex: 1, color: 'var(--heading)' }}>{bn ? CAT_LABELS[e.category]?.bn ?? e.category : CAT_LABELS[e.category]?.en ?? e.category}{e.note ? ` — ${e.note}` : ''}<br /><small>{e.date}</small></span>
              <span style={{ fontWeight: 700, color: 'var(--heading)' }}>{fmt(e.amount)}</span>
              <button type="button" aria-label={bn ? 'মুছুন' : 'Delete'} onClick={() => setEntries((p) => p.filter((x) => x.id !== e.id))}
                style={{ minWidth: 44, minHeight: 44, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: '#b00020', cursor: 'pointer' }}>✕</button>
            </li>
          ))}
        </ul>
      )}
      <p style={{ marginTop: 16, fontSize: 13, color: 'var(--muted, #555)' }}>
        {bn ? 'আপনার হিসাব এই ডিভাইসেই সংরক্ষিত থাকে। ব্রাউজার/অ্যাপের ডেটা মুছলে হিসাবও মুছে যাবে — মাঝে মাঝে CSV ডাউনলোড করে রাখুন।'
            : 'Your records are saved on this device. Clearing browser/app data removes them — download the CSV now and then as a backup.'}
      </p>
    </div>
  );
}
