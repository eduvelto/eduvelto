// Eduvelto — Loan EMI Calculator tool UI (landed 27 Nov 2026, A-tools).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// D-02 fix (preferred): standalone page reusing calculateEmi() in src/lib/lifeCalculators.ts. Pure logic in src/lib/lifeCalculators.ts.
// Depth upgrade 17 Dec 2026: Bangla-digit text inputs, step-by-step
// working, month-by-month amortisation schedule + CSV download
// (shared buildSchedule/buildScheduleCsv from loanEmiComparison.ts —
// previously only the comparison tool had them), share summary.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, CopyButton, ShareButton, WorkedSteps, ButtonRow, inputStyle, labelStyle, cardStyle, noteStyle, buttonStyle } from './toolUi';
import { calculateEmi } from '../../lib/lifeCalculators';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { buildSchedule, buildScheduleCsv, type ScheduleRow } from '../../lib/tools/loanEmiComparison';

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const tableWrapStyle: CSSProperties = {
  marginTop: 10,
  maxHeight: 360,
  overflowY: 'auto',
  border: '1px solid var(--line)',
  borderRadius: 12,
};

const thStyle: CSSProperties = {
  position: 'sticky',
  top: 0,
  padding: '8px 10px',
  fontSize: 13,
  textAlign: 'right',
  background: 'var(--surface)',
  color: 'var(--heading)',
  borderBottom: '1px solid var(--line)',
};

const tdStyle: CSSProperties = {
  padding: '6px 10px',
  fontSize: 13,
  textAlign: 'right',
  color: 'var(--heading)',
  borderBottom: '1px solid var(--line)',
  whiteSpace: 'nowrap',
};

const fmtMoneyBase = (n: number, cur = '৳'): string =>
  Number.isFinite(n) ? `${cur}${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : '—';

const fmtNum = (n: number): string =>
  Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '—';

export function LoanEmiCalculatorTool() {
  const { t, lang } = useLanguage();
  // Hybrid silo (22 Dec 2026): generic tool — BDT on /bn, USD on /en.
  const cur = lang === 'bn' ? '৳' : '$';
  const fmtMoney = (n: number): string => fmtMoneyBase(n, cur);

  const [principal, setPrincipal] = useState('100000');
  const [rate, setRate] = useState('12');
  const [months, setMonths] = useState('12');
  const [showSchedule, setShowSchedule] = useState(false);
  const p = parseLocalizedNumber(principal);
  const r = parseLocalizedNumber(rate);
  const m = parseLocalizedNumber(months);
  const result = useMemo(
    () => (p !== null && r !== null && m !== null ? calculateEmi(p, r, m) : null),
    [p, r, m],
  );
  const schedule = useMemo<ScheduleRow[] | null>(() => {
    if (!result || p === null || r === null || m === null) return null;
    try {
      const rows = buildSchedule(p, r, m);
      return rows.every((row) => Number.isFinite(row.emi) && Number.isFinite(row.remainingBalance))
        ? rows
        : null;
    } catch {
      return null;
    }
  }, [result, p, r, m]);

  const downloadCsv = () => {
    if (!schedule) return;
    const blob = new Blob([buildScheduleCsv(schedule)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'loan-emi-schedule.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const monthlyRate = r !== null ? r / 100 / 12 : 0;
  const summary =
    result && p !== null && r !== null && m !== null
      ? `Loan EMI: ${fmtMoney(p)} at ${r}% for ${m} months — EMI ${fmtMoney(result.emi)}/month, total ${fmtMoney(result.totalPayment)}, interest ${fmtMoney(result.totalInterest)} (estimate).`
      : '';

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="লোন ইএমআই ক্যালকুলেটর" titleEn="Loan EMI Calculator" descBn="লোনের পরিমাণ, সুদের হার ও মেয়াদ দিয়ে মাসিক কিস্তি (EMI) হিসাব করুন।" descEn="Calculate the monthly instalment (EMI) from a loan amount, interest rate and term." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="emi-principal">{t({ bn: 'ঋণের পরিমাণ (টাকা)', en: 'Loan amount (taka)' })}</label>
          <input id="emi-principal" style={inputStyle} type="text" inputMode="decimal" autoComplete="off" value={principal} onChange={(e) => setPrincipal(e.target.value)} placeholder="100000" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="emi-rate">{t({ bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' })}</label>
          <input id="emi-rate" style={inputStyle} type="text" inputMode="decimal" autoComplete="off" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="12" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="emi-months">{t({ bn: 'মেয়াদ (মাস)', en: 'Tenure (months)' })}</label>
          <input id="emi-months" style={inputStyle} type="text" inputMode="numeric" autoComplete="off" value={months} onChange={(e) => setMonths(e.target.value)} placeholder="12" />
        </div>
      </div>
      {result && p !== null && r !== null && m !== null ? (
        <>
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t({ bn: 'মাসিক কিস্তি (EMI)', en: 'Monthly EMI' })}</p>
            <p style={{ margin: 0, fontSize: '2rem', fontFamily: 'var(--font-head)', color: 'var(--teal-text)' }}>{fmtMoney(result.emi)}</p>
            <p style={{ margin: '8px 0 0', fontSize: 14, color: 'var(--muted)' }}>{t({ bn: 'সূত্র: EMI = P × r × (1+r)ⁿ ÷ ((1+r)ⁿ − 1); এখানে r = মাসিক সুদের হার, n = মাসের সংখ্যা।', en: 'Formula: EMI = P × r × (1+r)ⁿ ÷ ((1+r)ⁿ − 1), where r = monthly rate, n = number of months.' })}</p>
          </div>
          <Tiles items={[
            { labelBn: 'মোট পরিশোধ', labelEn: 'Total payment', value: fmtMoney(result.totalPayment) },
            { labelBn: 'মোট সুদ', labelEn: 'Total interest', value: fmtMoney(result.totalInterest) },
            { labelBn: 'মেয়াদ', labelEn: 'Tenure', value: `${m} ${t({ bn: 'মাস', en: 'months' })}` },
          ]} />
          <WorkedSteps
            stepsBn={[
              `মাসিক সুদের হার r = ${r}% ÷ 100 ÷ 12 = ${monthlyRate.toFixed(6)}`,
              r === 0
                ? `সুদের হার ০% — EMI = ঋণ ÷ মাস = ${fmtNum(p)} ÷ ${m} = ${fmtMoney(result.emi)}`
                : `EMI = ${fmtNum(p)} × ${monthlyRate.toFixed(6)} × (1+${monthlyRate.toFixed(6)})^${m} ÷ ((1+${monthlyRate.toFixed(6)})^${m} − 1) = ${fmtMoney(result.emi)}`,
              `মোট পরিশোধ = ${fmtMoney(result.emi)} × ${m} মাস = ${fmtMoney(result.totalPayment)}`,
              `মোট সুদ = মোট পরিশোধ − ঋণ = ${fmtMoney(result.totalPayment)} − ${fmtMoney(p)} = ${fmtMoney(result.totalInterest)}`,
            ]}
            stepsEn={[
              `Monthly rate r = ${r}% ÷ 100 ÷ 12 = ${monthlyRate.toFixed(6)}`,
              r === 0
                ? `Rate is 0% — EMI = loan ÷ months = ${fmtNum(p)} ÷ ${m} = ${fmtMoney(result.emi)}`
                : `EMI = ${fmtNum(p)} × ${monthlyRate.toFixed(6)} × (1+${monthlyRate.toFixed(6)})^${m} ÷ ((1+${monthlyRate.toFixed(6)})^${m} − 1) = ${fmtMoney(result.emi)}`,
              `Total payment = ${fmtMoney(result.emi)} × ${m} months = ${fmtMoney(result.totalPayment)}`,
              `Total interest = total payment − loan = ${fmtMoney(result.totalPayment)} − ${fmtMoney(p)} = ${fmtMoney(result.totalInterest)}`,
            ]}
          />
          <ButtonRow>
            <CopyButton text={summary} labelBn="ফলাফল কপি করুন" labelEn="Copy result" />
            <ShareButton text={summary} />
            {schedule ? (
              <button type="button" style={buttonStyle} aria-expanded={showSchedule} onClick={() => setShowSchedule((v) => !v)}>
                {showSchedule
                  ? t({ bn: 'কিস্তির তালিকা লুকান', en: 'Hide schedule' })
                  : t({ bn: 'মাস অনুযায়ী কিস্তির তালিকা দেখুন', en: 'Show month-by-month schedule' })}
              </button>
            ) : null}
            {schedule ? (
              <button type="button" style={buttonStyle} onClick={downloadCsv}>
                {t({ bn: 'CSV ডাউনলোড করুন', en: 'Download CSV' })}
              </button>
            ) : null}
          </ButtonRow>
          {schedule && showSchedule ? (
            <div style={tableWrapStyle}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={thStyle}>{t({ bn: 'মাস', en: 'Month' })}</th>
                    <th style={thStyle}>{t({ bn: 'কিস্তি', en: 'EMI' })}</th>
                    <th style={thStyle}>{t({ bn: 'আসল', en: 'Principal' })}</th>
                    <th style={thStyle}>{t({ bn: 'সুদ', en: 'Interest' })}</th>
                    <th style={thStyle}>{t({ bn: 'বাকি ঋণ', en: 'Balance' })}</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((row) => (
                    <tr key={row.month}>
                      <td style={tdStyle}>{row.month}</td>
                      <td style={tdStyle}>{fmtNum(row.emi)}</td>
                      <td style={tdStyle}>{fmtNum(row.principalPart)}</td>
                      <td style={tdStyle}>{fmtNum(row.interestPart)}</td>
                      <td style={tdStyle}>{fmtNum(row.remainingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </>
      ) : (
        <p style={errorStyle} role="alert">{t({ bn: 'সঠিক মান দিন — পরিমাণ ০-এর বেশি, মেয়াদ পূর্ণ মাসে ১–৬০০ হতে হবে (ভগ্নাংশ মাস নয়), সুদের হার ০ বা তার বেশি। বাংলা সংখ্যাও লেখা যাবে।', en: 'Enter valid values — amount above 0, tenure a whole number of months from 1 to 600 (no fractional months), rate 0 or above. Bangla digits work too.' })}</p>
      )}
      <p style={noteStyle}>{t({ bn: 'এটি একটি আনুমানিক হিসাব — ব্যাংকের আসল কিস্তি প্রসেসিং ফি, বীমা বা অন্যান্য চার্জে আলাদা হতে পারে। ঋণ নেওয়ার আগে ব্যাংকের শর্ত যাচাই করুন।', en: 'This is an estimate — a bank actual instalment can differ with processing fees, insurance or other charges. Check the bank terms before borrowing.' })}</p>
    </section>
  );
}
