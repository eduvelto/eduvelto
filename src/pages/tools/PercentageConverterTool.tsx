// Eduvelto — Percentage Converter tool UI (depth batch 3, slice B).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure logic lives in src/lib/tools/percentageConverter.ts.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, CopyButton, ShareButton, ButtonRow, WorkedSteps, shortInputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import {
  safeCalculatePercentage,
  fractionFromPercent,
  ratioFromPercent,
  percentFromFraction,
  percentFromDecimal,
  formatPercentageResult,
  type PercentageMode,
} from '../../lib/tools/percentageConverter';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };

const MODES: readonly {
  id: PercentageMode; bn: string; en: string;
  xBn: string; xEn: string; yBn: string; yEn: string;
}[] = [
  { id: 'of', bn: 'Y-এর X% কত', en: 'What is X% of Y', xBn: 'শতাংশ (X%)', xEn: 'Percentage (X%)', yBn: 'সংখ্যা (Y)', yEn: 'Number (Y)' },
  { id: 'what-percent', bn: 'X, Y-এর কত %', en: 'X is what % of Y', xBn: 'অংশ (X)', xEn: 'Part (X)', yBn: 'পুরোটা (Y)', yEn: 'Whole (Y)' },
  { id: 'increase', bn: 'X-কে Y% বাড়ালে', en: 'Increase X by Y%', xBn: 'মূল সংখ্যা (X)', xEn: 'Original number (X)', yBn: 'বৃদ্ধির হার (Y%)', yEn: 'Increase by (Y%)' },
  { id: 'decrease', bn: 'X-কে Y% কমালে', en: 'Decrease X by Y%', xBn: 'মূল সংখ্যা (X)', xEn: 'Original number (X)', yBn: 'হ্রাসের হার (Y%)', yEn: 'Decrease by (Y%)' },
];

type ConvertFrom = 'percent' | 'decimal' | 'fraction';

function fmt(n: number): string {
  return formatPercentageResult(n).text;
}

export function PercentageConverterTool() {
  const { t, lang } = useLanguage();
  const [mode, setMode] = useState<PercentageMode>('of');
  const [a, setA] = useState('20');
  const [b, setB] = useState('150');
  const [from, setFrom] = useState<ConvertFrom>('percent');
  const [pct, setPct] = useState('25');
  const [dec, setDec] = useState('0.25');
  const [num, setNum] = useState('1');
  const [den, setDen] = useState('3');

  const av = parseLocalizedNumber(a);
  const bv = parseLocalizedNumber(b);
  const result = av !== null && bv !== null ? safeCalculatePercentage(mode, av, bv) : null;
  const modeLabel = MODES.find((m) => m.id === mode) ?? MODES[0];
  const formatted = result === null ? null : formatPercentageResult(result);
  const numText = (s: string) => (lang === 'bn' ? toBanglaDigits(s) : s);

  const steps = useMemo((): { bn: string[]; en: string[] } | null => {
    if (av === null || bv === null || result === null) return null;
    const r = fmt(result);
    switch (mode) {
      case 'of': return {
        bn: [`${toBanglaDigits(fmt(av))}% মানে ${toBanglaDigits(fmt(av))} ÷ ১০০ = ${toBanglaDigits(fmt(av / 100))}`, `${toBanglaDigits(fmt(av / 100))} × ${toBanglaDigits(fmt(bv))} = ${toBanglaDigits(r)}`],
        en: [`${fmt(av)}% means ${fmt(av)} ÷ 100 = ${fmt(av / 100)}`, `${fmt(av / 100)} × ${fmt(bv)} = ${r}`],
      };
      case 'what-percent': return {
        bn: [`অংশ ÷ পুরোটা = ${toBanglaDigits(fmt(av))} ÷ ${toBanglaDigits(fmt(bv))} = ${toBanglaDigits(fmt(av / bv))}`, `${toBanglaDigits(fmt(av / bv))} × ১০০ = ${toBanglaDigits(r)}%`],
        en: [`Part ÷ whole = ${fmt(av)} ÷ ${fmt(bv)} = ${fmt(av / bv)}`, `${fmt(av / bv)} × 100 = ${r}%`],
      };
      case 'increase': return {
        bn: [`বৃদ্ধির পরিমাণ = ${toBanglaDigits(fmt(av))} × ${toBanglaDigits(fmt(bv))} ÷ ১০০ = ${toBanglaDigits(fmt((av * bv) / 100))}`, `${toBanglaDigits(fmt(av))} + ${toBanglaDigits(fmt((av * bv) / 100))} = ${toBanglaDigits(r)}`],
        en: [`Increase amount = ${fmt(av)} × ${fmt(bv)} ÷ 100 = ${fmt((av * bv) / 100)}`, `${fmt(av)} + ${fmt((av * bv) / 100)} = ${r}`],
      };
      case 'decrease': return {
        bn: [`হ্রাসের পরিমাণ = ${toBanglaDigits(fmt(av))} × ${toBanglaDigits(fmt(bv))} ÷ ১০০ = ${toBanglaDigits(fmt((av * bv) / 100))}`, `${toBanglaDigits(fmt(av))} − ${toBanglaDigits(fmt((av * bv) / 100))} = ${toBanglaDigits(r)}`],
        en: [`Decrease amount = ${fmt(av)} × ${fmt(bv)} ÷ 100 = ${fmt((av * bv) / 100)}`, `${fmt(av)} − ${fmt((av * bv) / 100)} = ${r}`],
      };
      default: return null;
    }
  }, [av, bv, mode, result]);

  const conversion = useMemo(() => {
    if (from === 'percent') {
      const v = parseLocalizedNumber(pct);
      if (v === null) return null;
      return {
        percent: fmt(v),
        decimal: fmt(v / 100),
        fraction: fractionFromPercent(pct) ?? '—',
        ratio: ratioFromPercent(pct) ?? '—',
        note: null as string | null,
      };
    }
    if (from === 'decimal') {
      const v = parseLocalizedNumber(dec);
      const p = v === null ? null : percentFromDecimal(v);
      if (v === null || p === null) return null;
      return {
        percent: fmt(p),
        decimal: fmt(v),
        fraction: fractionFromPercent(String(p)) ?? '—',
        ratio: ratioFromPercent(String(p)) ?? '—',
        note: null as string | null,
      };
    }
    const n = parseLocalizedNumber(num);
    const d = parseLocalizedNumber(den);
    if (n === null || d === null) return null;
    const fp = percentFromFraction(n, d);
    if (!fp) return null;
    return {
      percent: fmt(fp.percent),
      decimal: fmt(n / d),
      fraction: `${fmt(n)}/${fmt(d)}`,
      ratio: `${fmt(n)} : ${fmt(d)}`,
      note: fp.exact ? null : fp.display,
    };
  }, [from, pct, dec, num, den]);

  const summary = result !== null && formatted
    ? `${t({ bn: modeLabel.bn, en: modeLabel.en })}: ${formatted.approximate ? '≈ ' : ''}${numText(formatted.text)}${mode === 'what-percent' ? '%' : ''}`
    : '';

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="শতাংশ কনভার্টার" titleEn="Percentage Converter" descBn="শতাংশের হিসাব করুন এবং শতাংশ, দশমিক, ভগ্নাংশ ও অনুপাতের মধ্যে রূপান্তর করুন। বাংলা সংখ্যাও লেখা যায়।" descEn="Do percentage math and convert between percentages, decimals, fractions and ratios. Bangla digits work too." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="pc-mode">{t({ bn: 'হিসাবের ধরন', en: 'Calculation type' })}</label>
          <select id="pc-mode" style={shortInputStyle} value={mode} onChange={(e) => setMode(e.target.value as PercentageMode)}>
            {MODES.map((m) => (<option key={m.id} value={m.id}>{t({ bn: m.bn, en: m.en })}</option>))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="pc-a">{t({ bn: modeLabel.xBn, en: modeLabel.xEn })}</label>
          <input id="pc-a" style={shortInputStyle} type="text" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} placeholder="20" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="pc-b">{t({ bn: modeLabel.yBn, en: modeLabel.yEn })}</label>
          <input id="pc-b" style={shortInputStyle} type="text" inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} placeholder="150" />
        </div>
      </div>
      {result !== null && formatted ? (
        <>
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 16 }}><strong>{summary}</strong></p>
            {formatted.approximate ? (
              <p style={{ margin: '8px 0 0', fontSize: 14, color: 'var(--heading)' }}>
                {t({ bn: '≈ চিহ্ন মানে ফলাফলটি কাছাকাছি মান — আসল মানের দশমিক আরও চলতে থাকে।', en: '≈ means the result is rounded — the exact decimal continues further.' })}
              </p>
            ) : null}
          </div>
          {steps ? <WorkedSteps stepsBn={steps.bn} stepsEn={steps.en} /> : null}
          <ButtonRow>
            <CopyButton text={summary} />
            <ShareButton text={summary} />
          </ButtonRow>
        </>
      ) : (
        <p style={errorStyle} role="alert">{t({ bn: 'সঠিক সংখ্যা দিন (“X, Y-এর কত %” হিসাবে Y ০ হতে পারবে না; খুব বড় সংখ্যার ফলাফল সীমা ছাড়ালে দেখানো হয় না)।', en: 'Enter valid numbers (in “X is what % of Y”, Y cannot be 0; results too large to represent are not shown).' })}</p>
      )}
      <div style={{ marginTop: 18 }}>
        <p style={{ fontSize: 15, fontWeight: 700, margin: '0 0 8px' }}>{t({ bn: 'শতাংশ ↔ দশমিক ↔ ভগ্নাংশ ↔ অনুপাত', en: 'Percent ↔ decimal ↔ fraction ↔ ratio' })}</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle} htmlFor="pc-from">{t({ bn: 'কী থেকে বদলাবেন', en: 'Convert from' })}</label>
            <select id="pc-from" style={shortInputStyle} value={from} onChange={(e) => setFrom(e.target.value as ConvertFrom)}>
              <option value="percent">{t({ bn: 'শতাংশ (%)', en: 'Percent (%)' })}</option>
              <option value="decimal">{t({ bn: 'দশমিক', en: 'Decimal' })}</option>
              <option value="fraction">{t({ bn: 'ভগ্নাংশ', en: 'Fraction' })}</option>
            </select>
          </div>
          {from === 'percent' ? (
            <div>
              <label style={labelStyle} htmlFor="pc-pct">{t({ bn: 'শতাংশ (%)', en: 'Percent (%)' })}</label>
              <input id="pc-pct" style={shortInputStyle} type="text" inputMode="decimal" value={pct} onChange={(e) => setPct(e.target.value)} placeholder="25" />
            </div>
          ) : null}
          {from === 'decimal' ? (
            <div>
              <label style={labelStyle} htmlFor="pc-dec">{t({ bn: 'দশমিক', en: 'Decimal' })}</label>
              <input id="pc-dec" style={shortInputStyle} type="text" inputMode="decimal" value={dec} onChange={(e) => setDec(e.target.value)} placeholder="0.25" />
            </div>
          ) : null}
          {from === 'fraction' ? (
            <>
              <div>
                <label style={labelStyle} htmlFor="pc-num">{t({ bn: 'লব', en: 'Numerator' })}</label>
                <input id="pc-num" style={shortInputStyle} type="text" inputMode="decimal" value={num} onChange={(e) => setNum(e.target.value)} placeholder="1" />
              </div>
              <div>
                <label style={labelStyle} htmlFor="pc-den">{t({ bn: 'হর (০ নয়)', en: 'Denominator (not 0)' })}</label>
                <input id="pc-den" style={shortInputStyle} type="text" inputMode="decimal" value={den} onChange={(e) => setDen(e.target.value)} placeholder="3" />
              </div>
            </>
          ) : null}
        </div>
        {conversion ? (
          <>
            <Tiles items={[
              { labelBn: 'শতাংশ', labelEn: 'Percent', value: `${numText(conversion.percent)}%` },
              { labelBn: 'দশমিক', labelEn: 'Decimal', value: numText(conversion.decimal) },
              { labelBn: 'ভগ্নাংশ', labelEn: 'Fraction', value: numText(conversion.fraction) },
              { labelBn: 'অনুপাত (অংশ : পুরোটা)', labelEn: 'Ratio (part : whole)', value: numText(conversion.ratio) },
            ]} />
            {conversion.note ? (
              <p style={noteStyle}>{t({ bn: `এই ভগ্নাংশের শতাংশ শেষ হয় না: ${toBanglaDigits(conversion.note)} — বন্ধনীর অঙ্ক বারবার আসে।`, en: `This fraction's percent never ends: ${conversion.note} — the bracketed digit repeats forever.` })}</p>
            ) : null}
          </>
        ) : (
          <p style={errorStyle} role="alert">{t({ bn: 'রূপান্তরের জন্য সঠিক সংখ্যা দিন (ভগ্নাংশের হর ০ হতে পারবে না)।', en: 'Enter a valid number to convert (a fraction denominator cannot be 0).' })}</p>
        )}
      </div>
      <p style={noteStyle}>{t({ bn: 'ছাড়ের হিসাবে শতাংশের সঙ্গে ডিসকাউন্ট-ভ্যাট-প্রফিট টুলটিও দেখতে পারেন।', en: 'For discount math, also see the discount–VAT–profit tool.' })}</p>
    </section>
  );
}
