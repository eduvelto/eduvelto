// Eduvelto — Loan & EMI Comparison Calculator tool UI (2 Dec 2026).
//
// Compares up to 3 loans side by side (reducing-balance EMI), with a
// per-loan bank-preset rate picker, Bangladesh Bank processing-fee
// caps, an amortisation schedule and a CSV download. This tool COMPARES
// loans — the existing single-loan 'loan-emi-calculator' does not.
// All figures are estimates, not a bank offer. Bank rates shown are
// indicative — Dec 2026, confirm with the bank.
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import {
  AVERAGE_ADVANCE_RATE_PERCENT,
  INDICATIVE_HOME_LOAN_RATES,
  PROCESSING_FEE_CIRCULAR,
  buildSchedule,
  buildScheduleCsv,
  compareLoans,
  emi,
  flatRateEmi,
  processingFee,
} from '../../lib/tools/loanEmiComparison';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

const tableWrapStyle: CSSProperties = { overflowX: 'auto', marginTop: 12 };

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: 14,
  minWidth: 640,
};

const scheduleTableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: 14,
  minWidth: 480,
};

const thStyle: CSSProperties = {
  textAlign: 'left',
  padding: '8px 10px',
  borderBottom: '2px solid var(--line)',
  color: 'var(--heading)',
};

const tdStyle: CSSProperties = {
  padding: '8px 10px',
  borderBottom: '1px solid var(--line)',
};

const loanCardStyle: CSSProperties = {
  padding: 12,
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
};

function fmtMoney(value: number): string {
  return `৳${value.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;
}

interface LoanForm {
  active: boolean;
  principal: string;
  rate: string;
  years: string;
  useCapFee: boolean;
  customFee: string;
}

const DEFAULT_LOAN: Omit<LoanForm, 'active'> = {
  principal: '1000000',
  rate: String(AVERAGE_ADVANCE_RATE_PERCENT),
  years: '5',
  useCapFee: true,
  customFee: '5000',
};

function initialLoans(): LoanForm[] {
  return [
    { ...DEFAULT_LOAN, active: true },
    { ...DEFAULT_LOAN, active: true, rate: '9.5' },
    { ...DEFAULT_LOAN, active: false },
  ];
}

export function LoanEmiComparisonTool() {
  const { t } = useLanguage();
  const [loans, setLoans] = useState<LoanForm[]>(initialLoans);
  const [selectedLoan, setSelectedLoan] = useState(0);
  const [showFullSchedule, setShowFullSchedule] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  // Carry each loan's original number: removing Loan 1 must not
  // renumber Loan 2 as "Loan 1" in the table/schedule.
  const activeLoans = useMemo(
    () => loans.map((loan, index) => ({ ...loan, index })).filter((loan) => loan.active),
    [loans],
  );

  // Blank/invalid fields must error, not silently become 0
  // (Number('')); Bangla digits are accepted.
  function num(raw: string): number {
    return parseLocalizedNumber(raw) ?? Number.NaN;
  }
  function monthsOf(loan: LoanForm): number {
    const months = num(loan.years) * 12;
    // 5.5 years = 66 months is fine; 5.1 years is not a whole
    // number of months and must not be silently rounded.
    if (!Number.isInteger(months) || months <= 0 || months > 360) {
      throw new Error('tenure must be a whole number of months up to 30 years');
    }
    return months;
  }
  function effectiveFee(loan: LoanForm): number {
    if (!loan.useCapFee) return num(loan.customFee);
    const principal = num(loan.principal);
    if (!Number.isFinite(principal) || principal < 0) return 0;
    return processingFee(principal);
  }

  const comparison = useMemo(() => {
    try {
      const rows = compareLoans(
        activeLoans.map((loan) => {
          const principal = num(loan.principal);
          if (!Number.isFinite(principal) || principal <= 0) {
            throw new Error('principal must be above 0');
          }
          return {
            principal,
            annualRatePercent: num(loan.rate),
            months: monthsOf(loan),
            processingFee: effectiveFee(loan),
          };
        }),
      );
      return { kind: 'ok' as const, rows };
    } catch (err) {
      return { kind: 'error' as const, message: err instanceof Error ? err.message : 'error' };
    }
    // effectiveFee is a pure function of the loans; loans cover it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLoans]);

  const schedule = useMemo(() => {
    if (comparison.kind !== 'ok') return null;
    const loan = activeLoans[Math.min(selectedLoan, activeLoans.length - 1)];
    if (!loan) return null;
    try {
      return buildSchedule(num(loan.principal), num(loan.rate), monthsOf(loan));
    } catch {
      return null;
    }
  }, [comparison, activeLoans, selectedLoan]);

  const selectedFlat = useMemo(() => {
    if (!schedule || comparison.kind !== 'ok') return null;
    const loan = activeLoans[Math.min(selectedLoan, activeLoans.length - 1)];
    if (!loan) return null;
    try {
      return {
        reducingEmi: emi(num(loan.principal), num(loan.rate), monthsOf(loan)),
        flat: flatRateEmi(num(loan.principal), num(loan.rate), monthsOf(loan)),
      };
    } catch {
      return null;
    }
  }, [schedule, comparison, activeLoans, selectedLoan]);

  function updateLoan(index: number, patch: Partial<LoanForm>) {
    setLoans((prev) => prev.map((loan, i) => (i === index ? { ...loan, ...patch } : loan)));
  }

  function addLoan() {
    setLoans((prev) => {
      const next = [...prev];
      const slot = next.findIndex((loan) => !loan.active);
      if (slot >= 0) next[slot] = { ...next[slot], active: true };
      return next;
    });
  }

  function removeLoan(index: number) {
    setLoans((prev) => prev.map((loan, i) => (i === index ? { ...loan, active: false } : loan)));
    setSelectedLoan((prev) => Math.max(0, Math.min(prev, activeLoans.length - 2)));
  }

  function downloadCsv() {
    if (!schedule) return;
    const csv = buildScheduleCsv(schedule);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `loan-${(activeLoans[selectedLoan]?.index ?? selectedLoan) + 1}-schedule.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloaded(true);
  }

  // The "CSV downloaded" note must not outlive an edit.
  useEffect(() => {
    setDownloaded(false);
  }, [loans, selectedLoan]);

  const visibleSchedule = showFullSchedule ? schedule : schedule?.slice(0, 12);
  const cheapest = comparison.kind === 'ok' ? comparison.rows.find((row) => row.cheapestByTotalInterest) : undefined;

  return (
    <ToolSection id="loan-emi-comparison-title" titleBn="লোন ও ইএমআই তুলনা ক্যালকুলেটর" titleEn="Loan & EMI Comparison Calculator"
      descBn="তিনটি লোন পাশাপাশি রেখে তুলনা করুন — মাসিক কিস্তি, মোট সুদ আর মোট খরচ কোনটায় কম, এক নজরে দেখুন।"
      descEn="Compare up to three loans side by side — see at a glance which one has the lowest monthly instalment, total interest and total cost.">
      <p style={noteStyle}>
        {t({
          bn: 'এটি একটি আনুমানিক হিসাব, ব্যাংকের অফার নয় — আসল কিস্তি প্রসেসিং ফি, বীমা বা অন্যান্য চার্জে আলাদা হতে পারে। ঋণ নেওয়ার আগে ব্যাংকের শর্ত যাচাই করুন।',
          en: 'This is an estimate, not a bank offer — the actual instalment can differ with processing fees, insurance or other charges. Check the bank\u2019s terms before borrowing.',
        })}
      </p>

      {loans.map((loan, index) => {
        if (!loan.active) return null;
        const feeValue = loan.useCapFee ? effectiveFee(loan) : num(loan.customFee);
        const presetValue = (() => {
          const rateNum = num(loan.rate);
          if (rateNum === AVERAGE_ADVANCE_RATE_PERCENT) return 'yardstick';
          const match = INDICATIVE_HOME_LOAN_RATES.find((r) => r.ratePercent === rateNum);
          return match ? match.bank : '';
        })();
        return (
          <div key={index} style={{ ...loanCardStyle, marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, fontSize: 16, color: 'var(--heading)' }}>
                {t({ bn: `লোন ${index + 1}`, en: `Loan ${index + 1}` })}
              </h3>
              <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
                disabled={activeLoans.length <= 1}
                onClick={() => removeLoan(index)}>
                {t({ bn: 'সরান', en: 'Remove' })}
              </button>
            </div>
            <div style={{ ...gridStyle, marginTop: 12 }}>
              <div>
                <label style={labelStyle} htmlFor={`lc-principal-${index}`}>{t({ bn: 'ঋণের পরিমাণ (টাকা)', en: 'Loan amount (taka)' })}</label>
                <input id={`lc-principal-${index}`} style={inputStyle} type="text" inputMode="decimal"
                  value={loan.principal} onChange={(e) => updateLoan(index, { principal: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle} htmlFor={`lc-rate-${index}`}>{t({ bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' })}</label>
                <input id={`lc-rate-${index}`} style={inputStyle} type="text" inputMode="decimal"
                  value={loan.rate} onChange={(e) => updateLoan(index, { rate: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle} htmlFor={`lc-years-${index}`}>{t({ bn: 'মেয়াদ (বছর)', en: 'Tenure (years)' })}</label>
                <input id={`lc-years-${index}`} style={inputStyle} type="text" inputMode="decimal"
                  value={loan.years} onChange={(e) => updateLoan(index, { years: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle} htmlFor={`lc-bank-${index}`}>{t({ bn: 'ব্যাংকের হার (ঐচ্ছিক)', en: 'Bank rate preset (optional)' })}</label>
                <select id={`lc-bank-${index}`} style={inputStyle} value={presetValue}
                  onChange={(e) => {
                    if (e.target.value === '') return;
                    if (e.target.value === 'yardstick') {
                      updateLoan(index, { rate: String(AVERAGE_ADVANCE_RATE_PERCENT) });
                      return;
                    }
                    const match = INDICATIVE_HOME_LOAN_RATES.find((r) => r.bank === e.target.value);
                    if (match) updateLoan(index, { rate: String(match.ratePercent) });
                  }}>
                  <option value="">{t({ bn: 'নিজের হার বসান', en: 'Enter your own rate' })}</option>
                  <option value="yardstick">
                    {t({ bn: `গড় হার — ${AVERAGE_ADVANCE_RATE_PERCENT}% (সেপ্টেম্বর ২০২৬)`, en: `Average rate — ${AVERAGE_ADVANCE_RATE_PERCENT}% (Sep 2026)` })}
                  </option>
                  {INDICATIVE_HOME_LOAN_RATES.map((r) => (
                    <option key={r.bank} value={r.bank}>{r.bank} — {r.ratePercent}%</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle} htmlFor={`lc-fee-${index}`}>{t({ bn: 'প্রসেসিং ফি (টাকা)', en: 'Processing fee (taka)' })}</label>
                <input id={`lc-fee-${index}`} style={inputStyle} type="text" inputMode="decimal"
                  value={loan.useCapFee ? String(feeValue) : loan.customFee}
                  disabled={loan.useCapFee}
                  onChange={(e) => updateLoan(index, { customFee: e.target.value })} />
                <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13, fontWeight: 600, color: 'var(--heading)', marginTop: 8 }}>
                  <input type="checkbox" checked={loan.useCapFee}
                    onChange={(e) => updateLoan(index, { useCapFee: e.target.checked })} style={{ marginTop: 3 }} />
                  <span>
                    {t({
                      bn: `বাংলাদেশ ব্যাংকের সর্বোচ্চ সীমা ব্যবহার করুন (${PROCESSING_FEE_CIRCULAR})`,
                      en: `Use the Bangladesh Bank maximum cap (${PROCESSING_FEE_CIRCULAR})`,
                    })}
                  </span>
                </label>
              </div>
            </div>
          </div>
        );
      })}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          disabled={activeLoans.length >= 3}
          onClick={addLoan}>
          {t({ bn: '+ আরেকটি লোন যোগ করুন', en: '+ Add another loan' })}
        </button>
      </div>

      <details style={{ marginTop: 12 }}>
        <summary style={{ fontSize: 14, fontWeight: 700, color: 'var(--heading)', cursor: 'pointer', minHeight: 44, display: 'flex', alignItems: 'center' }}>
          {t({ bn: 'বাড়ি-ঋণের নির্দেশক শুরুর হার — ডিসেম্বর ২০২৬', en: 'Indicative home-loan starting rates — Dec 2026' })}
        </summary>
        <div style={tableWrapStyle}>
          <table style={{ ...tableStyle, minWidth: 320 }}>
            <thead>
              <tr>
                <th style={thStyle}>{t({ bn: 'ব্যাংক', en: 'Bank' })}</th>
                <th style={thStyle}>{t({ bn: 'শুরুর হার', en: 'Starting rate' })}</th>
              </tr>
            </thead>
            <tbody>
              {INDICATIVE_HOME_LOAN_RATES.map((r) => (
                <tr key={r.bank}>
                  <td style={tdStyle}>{r.bank}</td>
                  <td style={tdStyle}>{r.ratePercent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={noteStyle}>
          {t({
            bn: 'সব হারই নির্দেশক — ডিসেম্বর ২০২৬, ব্যাংকের সঙ্গে নিশ্চিত করুন। হার পরিবর্তনশীল (বাংলাদেশ ব্যাংক ২০২৪ সালের মে মাসে SMART রেফারেন্স ব্যবস্থা তুলে দিয়েছে); প্রতিটি ব্যাংক নিজের হার নিজে ঘোষণা করে। ব্যাংকভেদে গড় অগ্রিম হার প্রায় ১১.৮০% (সেপ্টেম্বর ২০২৬, বাংলাদেশ ব্যাংক)।',
            en: 'Every bank rate is indicative — Dec 2026, confirm with the bank. Rates are floating (Bangladesh Bank withdrew the SMART reference system in May 2024); each bank declares its own rates. The average advance rate of scheduled banks is about 11.80% (Sep 2026, Bangladesh Bank).',
          })}
        </p>
      </details>

      <div style={resultStyle} role="status">
        {comparison.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {t({
              bn: 'হিসাব করা যায়নি — সব ঘর পূরণ করুন। পরিমাণ ০-এর বেশি, হার ০–১০০%, ফি ০ বা তার বেশি, আর মেয়াদ পুরো মাসে মেলে এমন বছর (সর্বোচ্চ ৩০ বছর) হতে হবে।',
              en: 'Could not calculate — fill every field. The amount must be above 0, the rate 0–100%, the fee 0 or above, and the tenure a number of years that makes whole months (up to 30 years).',
            })}
          </p>
        ) : (
          <>
            {cheapest && (
              <p style={{ margin: '0 0 6px', fontSize: 16 }}>
                {t({
                  bn: `সবচেয়ে কম মোট সুদ: লোন ${(activeLoans[cheapest.index]?.index ?? cheapest.index) + 1} — ${fmtMoney(cheapest.totalInterest)} সুদ`,
                  en: `Lowest total interest: Loan ${(activeLoans[cheapest.index]?.index ?? cheapest.index) + 1} — ${fmtMoney(cheapest.totalInterest)} interest`,
                })}
              </p>
            )}
            <div style={tableWrapStyle}>
              <table style={tableStyle}>
                <caption style={{ textAlign: 'left', fontWeight: 700, color: 'var(--heading)', padding: '0 0 6px' }}>
                  {t({ bn: 'লোনের তুলনা', en: 'Loan comparison' })}
                </caption>
                <thead>
                  <tr>
                    <th style={thStyle}>{t({ bn: 'লোন', en: 'Loan' })}</th>
                    <th style={thStyle}>{t({ bn: 'পরিমাণ', en: 'Amount' })}</th>
                    <th style={thStyle}>{t({ bn: 'হার', en: 'Rate' })}</th>
                    <th style={thStyle}>{t({ bn: 'মেয়াদ', en: 'Tenure' })}</th>
                    <th style={thStyle}>{t({ bn: 'মাসিক কিস্তি', en: 'Monthly EMI' })}</th>
                    <th style={thStyle}>{t({ bn: 'মোট সুদ', en: 'Total interest' })}</th>
                    <th style={thStyle}>{t({ bn: 'প্রসেসিং ফি', en: 'Processing fee' })}</th>
                    <th style={thStyle}>{t({ bn: 'মোট খরচ', en: 'Total cost' })}</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.rows.map((row) => (
                    <tr key={row.index}>
                      <td style={tdStyle}>
                        {t({ bn: `লোন ${(activeLoans[row.index]?.index ?? row.index) + 1}`, en: `Loan ${(activeLoans[row.index]?.index ?? row.index) + 1}` })}
                        {row.cheapestByTotalInterest ? ` ★ ${t({ bn: 'কম সুদ', en: 'lowest interest' })}` : ''}
                      </td>
                      <td style={tdStyle}>{fmtMoney(row.principal)}</td>
                      <td style={tdStyle}>{row.annualRatePercent}%</td>
                      <td style={tdStyle}>{row.months} {t({ bn: 'মাস', en: 'months' })}</td>
                      <td style={tdStyle}>{fmtMoney(row.emi)}</td>
                      <td style={tdStyle}>{fmtMoney(row.totalInterest)}</td>
                      <td style={tdStyle}>{fmtMoney(row.processingFee)}</td>
                      <td style={tdStyle}>{fmtMoney(row.totalCost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {selectedFlat && (
              <Tiles items={[
                { label: t({ bn: 'নির্বাচিত লোনের কিস্তি (ক্রমহ্রাসমান)', en: 'Selected loan EMI (reducing balance)' }), value: fmtMoney(selectedFlat.reducingEmi) },
                { label: t({ bn: 'একই লোন ফ্ল্যাট রেটে', en: 'Same loan at a flat rate' }), value: fmtMoney(selectedFlat.flat.emi) },
                { label: t({ bn: 'ফ্ল্যাট রেটে মোট সুদ', en: 'Total interest at a flat rate' }), value: fmtMoney(selectedFlat.flat.totalInterest) },
              ]} />
            )}
            <p style={noteStyle}>
              {t({
                bn: 'সূত্র: EMI = P × r × (1+r)ⁿ ÷ ((1+r)ⁿ − 1); এখানে r = মাসিক সুদের হার, n = মাসের সংখ্যা। ফ্ল্যাট রেটে পুরো মেয়াদে পুরো আসলের উপর সুদ ধরা হয়, তাই একই হারে ফ্ল্যাট রেট সবসময় বেশি পড়ে।',
                en: 'Formula: EMI = P × r × (1+r)ⁿ ÷ ((1+r)ⁿ − 1), where r = monthly rate, n = number of months. A flat rate charges interest on the full principal for the whole term, so at the same rate a flat rate always costs more.',
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn
                text={comparison.rows.map((row) => `Loan ${(activeLoans[row.index]?.index ?? row.index) + 1}: EMI ${fmtMoney(row.emi)}/month, total interest ${fmtMoney(row.totalInterest)}, total cost ${fmtMoney(row.totalCost)}`).join(' | ')}
                labelBn="তুলনা কপি করুন" labelEn="Copy comparison" />
            </div>
          </>
        )}
        <p style={noteStyle}>
          {t({
            bn: 'প্রসেসিং ফির সর্বোচ্চ সীমা: ৫০ লাখ টাকা পর্যন্ত ঋণে ০.৫০%, সর্বোচ্চ ১৫,০০০ টাকা; ৫০ লাখের বেশি হলে ০.৩০%, সর্বোচ্চ ২০,০০০ টাকা (বিআরপিডি সার্কুলার নং ১১, ২০২১)। আলাদা আবেদন ফি নেই।',
            en: 'Processing-fee maximums: loans up to ৳50 lakh — 0.50%, max ৳15,000; above ৳50 lakh — 0.30%, max ৳20,000 (BRPD Circular No. 11, 2021). No separate application fee.',
          })}
        </p>
      </div>

      {schedule && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--heading)' }}>
              {t({ bn: 'কিস্তির তালিকা:', en: 'Amortisation schedule:' })}
            </span>
            {activeLoans.map((loan, i) => (
              <button key={loan.index} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
                aria-pressed={selectedLoan === i}
                onClick={() => { setSelectedLoan(i); setShowFullSchedule(false); }}>
                {t({ bn: `লোন ${loan.index + 1}`, en: `Loan ${loan.index + 1}` })}
              </button>
            ))}
          </div>
          <div style={tableWrapStyle}>
            <table style={scheduleTableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>{t({ bn: 'মাস', en: 'Month' })}</th>
                  <th style={thStyle}>{t({ bn: 'কিস্তি', en: 'EMI' })}</th>
                  <th style={thStyle}>{t({ bn: 'আসলের অংশ', en: 'Principal part' })}</th>
                  <th style={thStyle}>{t({ bn: 'সুদের অংশ', en: 'Interest part' })}</th>
                  <th style={thStyle}>{t({ bn: 'বাকি', en: 'Remaining' })}</th>
                </tr>
              </thead>
              <tbody>
                {visibleSchedule?.map((row) => (
                  <tr key={row.month}>
                    <td style={tdStyle}>{row.month}</td>
                    <td style={tdStyle}>{fmtMoney(row.emi)}</td>
                    <td style={tdStyle}>{fmtMoney(row.principalPart)}</td>
                    <td style={tdStyle}>{fmtMoney(row.interestPart)}</td>
                    <td style={tdStyle}>{fmtMoney(row.remainingBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
            {schedule.length > 12 && (
              <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
                onClick={() => setShowFullSchedule((v) => !v)}>
                {showFullSchedule
                  ? t({ bn: 'প্রথম ১২ মাস দেখান', en: 'Show first 12 months' })
                  : t({ bn: `পুরো তালিকা দেখান (${schedule.length} মাস)`, en: `Show full schedule (${schedule.length} months)` })}
              </button>
            )}
            <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} onClick={downloadCsv}>
              {t({ bn: 'তালিকা CSV ডাউনলোড করুন', en: 'Download schedule as CSV' })}
            </button>
          </div>
          {downloaded && (
            <p style={noteStyle} role="status">{t({ bn: 'CSV ডাউনলোড হয়েছে।', en: 'CSV downloaded.' })}</p>
          )}
        </div>
      )}
    </ToolSection>
  );
}
