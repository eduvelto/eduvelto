// Eduvelto — Fraction Calculator tool UI (Math batch, 27 Nov 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: fractionAdd/Subtract/Multiply/Divide in src/lib/tools/mathTools.ts.
//
// Depth upgrade 17 Dec 2026 (slice B): Bangla digits accepted in all
// four fields (text inputs + parseLocalizedNumber — type="number"
// silently dropped ০-৯), step-by-step working via the LCM, percentage
// form, and share.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, CopyButton, ShareButton, WorkedSteps, ButtonRow, ClearButton, ExampleButton, shortInputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { fractionAdd, fractionSubtract, fractionMultiply, fractionDivide, fractionSteps, fractionToPercent, type FractionOp } from '../../lib/tools/mathTools';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const gridStyle: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(120px, 100%), 1fr))', gap: 12 };

function parseIntOrNull(s: string): number | null {
  const n = parseLocalizedNumber(s);
  return n !== null && Number.isInteger(n) ? n : null;
}

const OP_SYMBOL: Record<FractionOp, string> = { add: '+', sub: '−', mul: '×', div: '÷' };
const OP_LABEL: Record<FractionOp, { bn: string; en: string }> = {
  add: { bn: 'যোগ', en: 'Add' },
  sub: { bn: 'বিয়োগ', en: 'Subtract' },
  mul: { bn: 'গুণ', en: 'Multiply' },
  div: { bn: 'ভাগ', en: 'Divide' },
};

export function FractionCalculatorTool() {
  const { t, lang } = useLanguage();
  const [op, setOp] = useState<FractionOp>('add');
  const [aNum, setANum] = useState('1');
  const [aDen, setADen] = useState('2');
  const [bNum, setBNum] = useState('1');
  const [bDen, setBDen] = useState('3');
  const an = parseIntOrNull(aNum);
  const ad = parseIntOrNull(aDen);
  const bn = parseIntOrNull(bNum);
  const bd = parseIntOrNull(bDen);
  const result = useMemo(() => {
    if (an === null || ad === null || bn === null || bd === null) return null;
    if (op === 'add') return fractionAdd(an, ad, bn, bd);
    if (op === 'sub') return fractionSubtract(an, ad, bn, bd);
    if (op === 'mul') return fractionMultiply(an, ad, bn, bd);
    return fractionDivide(an, ad, bn, bd);
  }, [an, ad, bn, bd, op]);
  const steps = useMemo(() => {
    if (!result || an === null || ad === null || bn === null || bd === null) return null;
    return fractionSteps(op, an, ad, bn, bd);
  }, [result, an, ad, bn, bd, op]);
  const clear = () => { setANum(''); setADen(''); setBNum(''); setBDen(''); };
  const loadExample = () => { const d = lang === 'bn' ? ['১', '২', '১', '৩'] : ['1', '2', '1', '3']; setANum(d[0]); setADen(d[1]); setBNum(d[2]); setBDen(d[3]); setOp('add'); };
  const summary = result && an !== null && ad !== null && bn !== null && bd !== null
    ? `${an}/${ad} ${OP_SYMBOL[op]} ${bn}/${bd} = ${result.text} (${result.decimal}, ${fractionToPercent(result)})`
    : '';

  const field = (id: string, labelBn: string, labelEn: string, value: string, setter: (v: string) => void, placeholder: string) => (
    <div>
      <label style={labelStyle} htmlFor={id}>{t({ bn: labelBn, en: labelEn })}</label>
      <input id={id} style={shortInputStyle} type="text" inputMode="numeric" value={value} onChange={(e) => setter(e.target.value)} placeholder={placeholder} />
    </div>
  );

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="ভগ্নাংশ ক্যালকুলেটর" titleEn="Fraction Calculator" descBn="দুটি ভগ্নাংশ যোগ, বিয়োগ, গুণ বা ভাগ করুন — ফলাফল সরলীকৃত আকারে, মিশ্র ভগ্নাংশে ও ধাপে ধাপে হিসাবে দেখাবে। বাংলা সংখ্যাও চলবে।" descEn="Add, subtract, multiply or divide two fractions — simplified, as a mixed number, and with step-by-step working. Bangla digits work too." />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }} role="group" aria-label={t({ bn: 'ক্রিয়া', en: 'Operation' })}>
        {(['add', 'sub', 'mul', 'div'] as FractionOp[]).map((o) => (
          <button key={o} type="button" aria-pressed={op === o} aria-label={t(OP_LABEL[o])} style={{ ...shortInputStyle, minHeight: 44, width: 'auto', padding: '0 16px', cursor: 'pointer', background: op === o ? 'var(--teal)' : 'var(--surface)', color: op === o ? '#fff' : 'var(--heading)', fontWeight: 600 }} onClick={() => setOp(o)}>{OP_SYMBOL[o]}</button>
        ))}
      </div>
      <div style={gridStyle}>
        {field('frac-a-num', 'প্রথম ভগ্নাংশের লব', 'First fraction numerator', aNum, setANum, '1')}
        {field('frac-a-den', 'প্রথম ভগ্নাংশের হর', 'First fraction denominator', aDen, setADen, '2')}
        {field('frac-b-num', 'দ্বিতীয় ভগ্নাংশের লব', 'Second fraction numerator', bNum, setBNum, '1')}
        {field('frac-b-den', 'দ্বিতীয় ভগ্নাংশের হর', 'Second fraction denominator', bDen, setBDen, '3')}
      </div>
      {result ? (
        <>
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t({ bn: 'ফলাফল', en: 'Result' })}</p>
            <p style={{ margin: 0, fontSize: '2rem', fontFamily: 'var(--font-head)', color: 'var(--teal-text)' }}>{result.text}</p>
            <p style={{ margin: '8px 0 0', fontSize: 15 }}>{t({ bn: `দশমিকে: ${result.decimal} · শতকরায়: ${fractionToPercent(result)}`, en: `As a decimal: ${result.decimal} · As a percentage: ${fractionToPercent(result)}` })}</p>
          </div>
          <Tiles items={[
            { labelBn: 'সরলীকৃত ভগ্নাংশ', labelEn: 'Simplified fraction', value: `${result.num}/${result.den}` },
            { labelBn: 'দশমিক মান', labelEn: 'Decimal value', value: `${result.decimal}` },
            { labelBn: 'শতকরা', labelEn: 'Percentage', value: fractionToPercent(result) },
          ]} />
          {steps ? <WorkedSteps stepsBn={steps.bn} stepsEn={steps.en} /> : null}
          <ButtonRow>
            <CopyButton text={steps ? `${summary}\n${(lang === 'bn' ? steps.bn : steps.en).join('\n')}` : summary} labelBn="ফলাফল ও হিসাব কপি করুন" labelEn="Copy result and working" />
            <ShareButton text={summary} />
            <ClearButton onClear={clear} />
            <ExampleButton onLoad={loadExample} />
          </ButtonRow>
        </>
      ) : (
        <>
          <p style={errorStyle} role="alert">{t({ bn: 'সঠিক পূর্ণসংখ্যা দিন — বাংলা সংখ্যাও চলবে (যেমন ১/২)। হর ০ হতে পারবে না, ভাগের ক্ষেত্রে দ্বিতীয় ভগ্নাংশের লবও ০ হতে পারবে না, আর সংখ্যা খুব বড় হলে ফল ঠিকভাবে দেখানো যায় না।', en: 'Enter whole numbers — Bangla digits work too (for example ১/২). Denominators cannot be 0, for division the second numerator cannot be 0 either, and very large numbers cannot be shown exactly.' })}</p>
          <ButtonRow><ClearButton onClear={clear} /><ExampleButton onLoad={loadExample} /></ButtonRow>
        </>
      )}
      <p style={noteStyle}>{t({ bn: 'ফলাফল সর্বদা সবচেয়ে ছোট আকারে সরল করা হয়। যেমন ২/৪ লিখলে ফলাফলে ১/২ দেখাবে।', en: 'The result is always simplified to lowest terms. For example 2/4 is shown as 1/2.' })}</p>
    </section>
  );
}
