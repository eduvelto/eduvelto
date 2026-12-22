// Eduvelto — Auto Loan Calculator tool UI.
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: calculateAutoLoan() in src/lib/tools/financeHealthTools.ts.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, CopyButton, ButtonRow, ClearButton, ExampleButton, WorkedSteps, shortInputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { calculateAutoLoan } from '../../lib/tools/financeHealthTools';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';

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

export function AutoLoanCalculatorTool() {
  const { t, lang } = useLanguage();
  // Hybrid silo (22 Dec 2026): generic tool — BDT on /bn, USD on /en.
  const cur = lang === 'bn' ? '৳' : '$';

  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const fmtMoney = (n: number): string =>
    `${cur}${num(n.toLocaleString('en-IN', { maximumFractionDigits: 2 }))}`;
  const [price, setPrice] = useState('1000000');
  const [down, setDown] = useState('100000');
  const [rate, setRate] = useState('10');
  const [years, setYears] = useState('5');
  const p = parseLocalizedNumber(price);
  const d = parseLocalizedNumber(down);
  const r = parseLocalizedNumber(rate);
  const y = parseLocalizedNumber(years);
  const result = useMemo(
    () => (p !== null && d !== null && r !== null && y !== null ? calculateAutoLoan(p, d, r, y) : null),
    [p, d, r, y],
  );
  const loadExample = () => { setPrice('1000000'); setDown('100000'); setRate('10'); setYears('5'); };
  const clear = () => { setPrice(''); setDown(''); setRate(''); setYears(''); };
  const months = y !== null ? y * 12 : 0;

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="গাড়ির ঋণ ক্যালকুলেটর" titleEn="Auto Loan Calculator" descBn="গাড়ির দাম, ডাউন পেমেন্ট, সুদ ও মেয়াদ থেকে মাসিক কিস্তি ও মোট সুদ দেখুন।" descEn="Work out the monthly payment and total interest for a car loan." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="al-price">{t({ bn: 'গাড়ির দাম (টাকা)', en: 'Car price (taka)' })}</label>
          <input id="al-price" style={shortInputStyle} type="text" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="1000000" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="al-down">{t({ bn: 'ডাউন পেমেন্ট (টাকা)', en: 'Down payment (taka)' })}</label>
          <input id="al-down" style={shortInputStyle} type="text" inputMode="decimal" value={down} onChange={(e) => setDown(e.target.value)} placeholder="100000" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="al-rate">{t({ bn: 'বার্ষিক সুদের হার (%)', en: 'Annual interest rate (%)' })}</label>
          <input id="al-rate" style={shortInputStyle} type="text" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="10" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="al-years">{t({ bn: 'মেয়াদ (বছর, সর্বোচ্চ ৫০)', en: 'Term (years, up to 50)' })}</label>
          <input id="al-years" style={shortInputStyle} type="text" inputMode="decimal" value={years} onChange={(e) => setYears(e.target.value)} placeholder="5" />
        </div>
      </div>
      {result && p !== null && d !== null && r !== null && y !== null ? (
        <>
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t({ bn: 'মাসিক কিস্তি', en: 'Monthly payment' })}</p>
            <p style={{ margin: 0, fontSize: '2rem', fontFamily: 'var(--font-head)', color: 'var(--teal-text)' }}>{fmtMoney(result.monthlyPayment)}</p>
            <p style={{ margin: '8px 0 0', fontSize: 15 }}>{t({ bn: `মোট সুদ: ${fmtMoney(result.totalInterest)}`, en: `Total interest: ${fmtMoney(result.totalInterest)}` })}</p>
          </div>
          <Tiles items={[
            { labelBn: 'ঋণের পরিমাণ', labelEn: 'Loan amount', value: fmtMoney(result.loanAmount) },
            { labelBn: 'মোট পরিশোধ', labelEn: 'Total payment', value: fmtMoney(result.totalPayment) },
            { labelBn: 'মোট সুদ', labelEn: 'Total interest', value: fmtMoney(result.totalInterest) },
          ]} />
          <WorkedSteps
            stepsBn={[
              `ঋণ = ${fmtMoney(p)} − ${fmtMoney(d)} = ${fmtMoney(result.loanAmount)}`,
              `মেয়াদ = ${num(y)} বছর × ১২ = ${num(months)} মাস; বার্ষিক হার ${num(r)}%`,
              `মাসিক কিস্তি = ${fmtMoney(result.monthlyPayment)}; মোট পরিশোধ = ${fmtMoney(result.monthlyPayment)} × ${num(months)} = ${fmtMoney(result.totalPayment)}`,
              `মোট সুদ = ${fmtMoney(result.totalPayment)} − ${fmtMoney(result.loanAmount)} = ${fmtMoney(result.totalInterest)}`,
            ]}
            stepsEn={[
              `Loan = ${fmtMoney(p)} − ${fmtMoney(d)} = ${fmtMoney(result.loanAmount)}`,
              `Term = ${y} years × 12 = ${months} months; annual rate ${r}%`,
              `Monthly payment = ${fmtMoney(result.monthlyPayment)}; total = ${fmtMoney(result.monthlyPayment)} × ${months} = ${fmtMoney(result.totalPayment)}`,
              `Total interest = ${fmtMoney(result.totalPayment)} − ${fmtMoney(result.loanAmount)} = ${fmtMoney(result.totalInterest)}`,
            ]}
          />
          <ButtonRow>
            <CopyButton text={`Auto loan EMI ${fmtMoney(result.monthlyPayment)}/month, total interest ${fmtMoney(result.totalInterest)}`} labelBn="ফলাফল কপি করুন" labelEn="Copy result" />
            <ExampleButton onLoad={loadExample} />
            <ClearButton onClear={clear} />
          </ButtonRow>
        </>
      ) : (
        <>
          <p style={errorStyle} role="alert">{t({ bn: 'সঠিক মান দিন — দাম ০-এর বেশি, ডাউন পেমেন্ট দামের চেয়ে কম, সুদ ০–১০০% ও মেয়াদ ০-এর বেশি (সর্বোচ্চ ৫০ বছর) হতে হবে। খালি ঘর ০ ধরা হয় না।', en: 'Enter valid values — price above 0, down payment below the price, rate 0–100%, term above 0 (up to 50 years). A blank field is not read as 0.' })}</p>
          <ButtonRow>
            <ExampleButton onLoad={loadExample} />
            <ClearButton onClear={clear} />
          </ButtonRow>
        </>
      )}
      <p style={noteStyle}>{t({ bn: 'এটি একটি ধারণামূলক হিসাব — ব্যাংকের আসল সুদ, প্রসেসিং ফি, বীমা ও শর্ত আলাদা হতে পারে। ঋণ নেওয়ার আগে ব্যাংকের কাছ থেকে লিখিত হিসাব নিন।', en: 'This is a guide only — a bank’s real rate, processing fees, insurance and terms may differ. Get a written quote from the bank before borrowing.' })}</p>
    </section>
  );
}
