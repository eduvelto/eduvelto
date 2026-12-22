// Eduvelto — ROI Calculator tool UI.
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: calculateRoi() in src/lib/tools/financeHealthTools.ts.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, CopyButton, ButtonRow, ClearButton, ExampleButton, shortInputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { calculateRoi } from '../../lib/tools/financeHealthTools';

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

// Bangla digits + thousand separators accepted (type="number" would
// silently reject Bangla digits in the browser).
function parseNum(s: string): number | null {
  return parseLocalizedNumber(s);
}

// Rates keep more decimals when tiny, so a real 0.001% never reads 0.00%.
function fmtRate(n: number): string {
  const digits = n !== 0 && Math.abs(n) < 0.01 ? 6 : 2;
  return n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: digits });
}

const fmtMoneyBase = (n: number, cur = '৳'): string => `${cur}${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export function RoiCalculatorTool() {
  const { t, lang } = useLanguage();
  // Hybrid silo (22 Dec 2026): generic tool — BDT on /bn, USD on /en.
  const cur = lang === 'bn' ? '৳' : '$';
  const fmtMoney = (n: number): string => fmtMoneyBase(n, cur);

  const [cost, setCost] = useState('10000');
  const [gain, setGain] = useState('12000');
  const [years, setYears] = useState('2');
  const c = parseNum(cost);
  const g = parseNum(gain);
  const y = parseNum(years);
  const yearsBlank = years.trim() === '';
  const yearsInvalid = !yearsBlank && (y === null || y <= 0);
  const result = useMemo(
    () => (c !== null && g !== null && !yearsInvalid ? calculateRoi(c, g, yearsBlank ? undefined : (y as number)) : null),
    [c, g, y, yearsBlank, yearsInvalid],
  );
  const blank = cost.trim() === '' || gain.trim() === '';
  const loadExample = () => { setCost('10000'); setGain('12000'); setYears('2'); };
  const clear = () => { setCost(''); setGain(''); setYears(''); };

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="আরওআই (ROI) ক্যালকুলেটর" titleEn="ROI Calculator" descBn="বিনিয়োগে কত লাভ বা ক্ষতি হলো, শতকরা হিসাবে দেখুন — সঙ্গে বার্ষিক আরওআই।" descEn="See your profit or loss as a percentage of what you invested — plus the annualized ROI." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="roi-cost">{t({ bn: 'বিনিয়োগের খরচ (টাকা)', en: 'Investment cost (taka)' })}</label>
          <input id="roi-cost" style={shortInputStyle} type="text" inputMode="decimal" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="10000" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="roi-gain">{t({ bn: 'ফেরত পাওয়া টাকা (টাকা)', en: 'Money received back (taka)' })}</label>
          <input id="roi-gain" style={shortInputStyle} type="text" inputMode="decimal" value={gain} onChange={(e) => setGain(e.target.value)} placeholder="12000" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="roi-years">{t({ bn: 'সময় (বছর) — বার্ষিক আরওআইয়ের জন্য', en: 'Time (years) — for annualized ROI' })}</label>
          <input id="roi-years" style={shortInputStyle} type="text" inputMode="decimal" value={years} onChange={(e) => setYears(e.target.value)} placeholder="2" />
        </div>
      </div>
      {result ? (
        <>
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t({ bn: 'আরওআই (ROI)', en: 'Return on investment (ROI)' })}</p>
            <p style={{ margin: 0, fontSize: '2rem', fontFamily: 'var(--font-head)', color: 'var(--teal-text)' }}>{fmtRate(result.roiPercent)}%</p>
            <p style={{ margin: '8px 0 0', fontSize: 15 }}>{result.profit < 0
              ? t({ bn: `ক্ষতি: ${fmtMoney(-result.profit)}`, en: `Loss: ${fmtMoney(-result.profit)}` })
              : t({ bn: `লাভ: ${fmtMoney(result.profit)}`, en: `Profit: ${fmtMoney(result.profit)}` })}</p>
            <p style={{ margin: '8px 0 0', fontSize: 14, color: 'var(--muted)' }}>{t({ bn: `সূত্র: আরওআই = (ফেরত − খরচ) ÷ খরচ × ১০০`, en: 'Formula: ROI = (received − cost) ÷ cost × 100' })}</p>
          </div>
          <Tiles items={[
            { labelBn: 'বিনিয়োগ', labelEn: 'Invested', value: fmtMoney(c ?? 0) },
            { labelBn: 'ফেরত', labelEn: 'Received', value: fmtMoney(g ?? 0) },
            { labelBn: 'বার্ষিক আরওআই', labelEn: 'Annualized ROI', value: result.annualizedRoiPercent !== null ? `${fmtRate(result.annualizedRoiPercent)}%` : '—' },
          ]} />
        </>
      ) : blank && !yearsInvalid ? (
        <p style={noteStyle}>{t({ bn: 'খরচ ও ফেরত পাওয়া টাকা বসালে আরওআই দেখা যাবে।', en: 'Enter the cost and the amount received to see the ROI.' })}</p>
      ) : (
        <p style={errorStyle} role="alert">{t({ bn: 'সঠিক মান দিন — খরচ ০-এর বেশি, ফেরত ০ বা তার বেশি, এবং সময় বসালে তা ০-এর বেশি হতে হবে।', en: 'Enter valid values — cost above 0, received amount 0 or above, and time (if entered) above 0.' })}</p>
      )}
      <ButtonRow>
        {result ? <CopyButton text={`ROI ${fmtRate(result.roiPercent)}%, ${result.profit < 0 ? `loss ${fmtMoney(-result.profit)}` : `profit ${fmtMoney(result.profit)}`}`} labelBn="ফলাফল কপি করুন" labelEn="Copy result" /> : null}
        <ExampleButton onLoad={loadExample} />
        <ClearButton onClear={clear} />
      </ButtonRow>
      <p style={noteStyle}>{t({ bn: 'আরওআই শুধু লাভের হার দেখায় — ঝুঁকি, ফি বা কর এতে ধরা হয় না। বার্ষিক আরওআই দেখতে সময়ের ঘরটি পূরণ করুন।', en: 'ROI shows only the rate of return — it does not include risk, fees or tax. Fill in the time to see the annualized ROI.' })}</p>
    </section>
  );
}
