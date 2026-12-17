// Eduvelto — Application Fee Calculator tool UI.
// Pure logic in src/lib/tools/applicationFee.ts. VAT default 15%
// (standard Bangladesh rate) — editable.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { DEFAULT_VAT_RATE, calculateApplicationFee } from '../../lib/tools/applicationFee';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import {
  ClearBtn, CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, formulaStyle,
  gridStyle, inputStyle, labelStyle, noteStyle, resultStyle,
} from './eduToolUi';

export function ApplicationFeeTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const money = (n: number): string =>
    `৳${num(n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))}`;
  const [fee, setFee] = useState('');
  const [copies, setCopies] = useState('1');
  const [vat, setVat] = useState(String(DEFAULT_VAT_RATE));
  const [charge, setCharge] = useState('0');

  const feeN = parseLocalizedNumber(fee);
  const copiesN = parseLocalizedNumber(copies);
  const vatN = parseLocalizedNumber(vat);
  const chargeN = parseLocalizedNumber(charge);
  const result = useMemo(() => {
    // Blank copies/VAT/charge used to become 0 silently (blank VAT
    // meant 0% VAT); every field must now hold a real number.
    if (feeN === null || copiesN === null || vatN === null || chargeN === null) return null;
    try {
      return calculateApplicationFee({
        feePerApplication: feeN,
        copies: copiesN,
        vatRate: vatN,
        serviceCharge: chargeN,
      });
    } catch { return null; }
  }, [feeN, copiesN, vatN, chargeN]);

  const touched = fee !== '' || copies !== '1' || vat !== String(DEFAULT_VAT_RATE) || charge !== '0';
  const clear = () => { setFee(''); setCopies('1'); setVat(String(DEFAULT_VAT_RATE)); setCharge('0'); };

  return (
    <ToolSection id="app-fee-title" titleBn="আবেদন ফি ক্যালকুলেটর" titleEn="Application Fee Calculator"
      descBn="চাকরির আবেদনের ফি ও ভ্যাটসহ মোট খরচ হিসাব করুন।"
      descEn="Work out the total cost of a job application fee including VAT.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="fee-amount">{t({ bn: 'আবেদন ফি (৳)', en: 'Application fee (৳)' })}</label>
          <input id="fee-amount" style={inputStyle} type="text" inputMode="decimal" value={fee} onChange={(e) => setFee(e.target.value)} placeholder="500" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="fee-copies">{t({ bn: 'আবেদনের সংখ্যা', en: 'Number of applications' })}</label>
          <input id="fee-copies" style={inputStyle} type="text" inputMode="numeric" value={copies} onChange={(e) => setCopies(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="fee-vat">{t({ bn: 'ভ্যাট (%)', en: 'VAT (%)' })}</label>
          <input id="fee-vat" style={inputStyle} type="text" inputMode="decimal" value={vat} onChange={(e) => setVat(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="fee-charge">{t({ bn: 'সার্ভিস চার্জ (৳)', en: 'Service charge (৳)' })}</label>
          <input id="fee-charge" style={inputStyle} type="text" inputMode="decimal" value={charge} onChange={(e) => setCharge(e.target.value)} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={() => { setFee('500'); setCopies('2'); setVat('15'); setCharge('50'); }} />
        <ClearBtn onClear={clear} />
      </div>
      {result && feeN !== null && copiesN !== null && vatN !== null ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}><strong>{t({ bn: 'মোট খরচ: ', en: 'Total cost: ' })}{money(result.grandTotal)}</strong></p>
          <Tiles items={[
            { label: t({ bn: 'মূল ফি', en: 'Base fee' }), value: money(result.baseTotal) },
            { label: t({ bn: 'ভ্যাট', en: 'VAT' }), value: money(result.vat) },
            { label: t({ bn: 'সার্ভিস চার্জ', en: 'Service charge' }), value: money(result.serviceCharge) },
            { label: t({ bn: 'মোট', en: 'Total' }), value: money(result.grandTotal) },
          ]} />
          <p style={formulaStyle}>{t({
            bn: `হিসাব: মূল ফি ${money(feeN)} × ${num(copiesN)} = ${money(result.baseTotal)}; ভ্যাট ${num(vatN)}% = ${money(result.vat)}; মোট = ${money(result.baseTotal)} + ${money(result.vat)} + ${money(result.serviceCharge)} = ${money(result.grandTotal)}`,
            en: `Working: base ${money(feeN)} × ${copiesN} = ${money(result.baseTotal)}; VAT ${vatN}% = ${money(result.vat)}; total = ${money(result.baseTotal)} + ${money(result.vat)} + ${money(result.serviceCharge)} = ${money(result.grandTotal)}`,
          })}</p>
          <p style={noteStyle}>{t({ bn: 'ভ্যাট ১৫% বাংলাদেশের সাধারণ হার — বিজ্ঞপ্তি অনুযায়ী বদলে নিন।', en: 'VAT 15% is the standard Bangladesh rate — change it to match the circular.' })}</p>
          <div style={{ marginTop: 12 }}>
            <CopyBtn text={`Application fee total: ৳${result.grandTotal.toFixed(2)} (base ৳${result.baseTotal.toFixed(2)} + VAT ৳${result.vat.toFixed(2)} + charge ৳${result.serviceCharge.toFixed(2)})`} labelBn="ফল কপি করুন" labelEn="Copy result" />
          </div>
        </div>
      ) : touched ? (
        <p style={errorStyle} role="alert">{t({ bn: 'সঠিক সংখ্যা দিন — ফি বা চার্জের একটি ০-এর বেশি, আবেদনের সংখ্যা পূর্ণ সংখ্যা (কমপক্ষে ১), ভ্যাট ০–১০০% হতে হবে। খালি ঘর ০ ধরা হয় না।', en: 'Enter valid numbers — a fee or charge above 0, a whole number of applications (at least 1), VAT 0–100%. A blank field is not read as 0.' })}</p>
      ) : null}
    </ToolSection>
  );
}
