// Eduvelto — Attendance Calculator tool UI.
// Pure logic in src/lib/tools/attendance.ts. Default target 75%.
// Depth-5 (17 Dec 2026): Bangla-digit text inputs, clear button,
// worked steps for needed/can-miss, language-aware copy text.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { calculateAttendance } from '../../lib/tools/attendance';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import {
  ClearBtn, CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, formulaStyle,
  gridStyle, inputStyle, labelStyle, resultStyle,
} from './eduToolUi';

export function AttendanceTool() {
  const { t, lang } = useLanguage();
  const [attended, setAttended] = useState('');
  const [total, setTotal] = useState('');
  const [target, setTarget] = useState('75');

  const parsed = useMemo(() => {
    if (attended.trim() === '' || total.trim() === '') return null;
    const a = parseLocalizedNumber(attended);
    const tot = parseLocalizedNumber(total);
    const tg = parseLocalizedNumber(target);
    if (a === null || tot === null || tg === null) return { error: 'invalid' as const };
    if (a > tot) return { error: 'exceeds' as const };
    try {
      return { result: calculateAttendance(a, tot, tg) };
    } catch {
      return { error: 'invalid' as const };
    }
  }, [attended, total, target]);
  const result = parsed && 'result' in parsed ? parsed.result : null;

  const num = (n: number | string) => (lang === 'bn' ? toBanglaDigits(n) : String(n));
  const pct1 = (a: number, b: number) => Math.round((a / b) * 1000) / 10;
  const copyText = result
    ? t({
        bn: `উপস্থিতি: ${num(result.percentage)}% (${num(result.attended)}/${num(result.total)}), লক্ষ্য ${num(result.target)}%। আরও ${num(result.classesNeeded)}টি ক্লাস লাগবে, বাদ দেওয়া যাবে ${num(result.classesCanMiss)}টি।`,
        en: `Attendance: ${result.percentage}% (${result.attended}/${result.total}), target ${result.target}%. Need ${result.classesNeeded} more classes, can miss ${result.classesCanMiss}.`,
      })
    : '';

  return (
    <ToolSection id="attendance-title" titleBn="উপস্থিতি ক্যালকুলেটর" titleEn="Attendance Calculator"
      descBn="লক্ষ্য উপস্থিতি পূরণ করতে আর কত ক্লাস করতে হবে তা হিসাব করুন।"
      descEn="Work out how many more classes to attend to reach your attendance target.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="att-attended">{t({ bn: 'উপস্থিত ক্লাস', en: 'Classes attended' })}</label>
          <input id="att-attended" style={inputStyle} type="text" inputMode="numeric" value={attended} onChange={(e) => setAttended(e.target.value)} placeholder="60" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="att-total">{t({ bn: 'মোট ক্লাস', en: 'Total classes' })}</label>
          <input id="att-total" style={inputStyle} type="text" inputMode="numeric" value={total} onChange={(e) => setTotal(e.target.value)} placeholder="80" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="att-target">{t({ bn: 'লক্ষ্য (%)', en: 'Target (%)' })}</label>
          <input id="att-target" style={inputStyle} type="text" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="75" />
        </div>
      </div>
      <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <LoadExampleBtn onLoad={() => { setAttended('70'); setTotal('100'); setTarget('75'); }} />
        <ClearBtn onClear={() => { setAttended(''); setTotal(''); setTarget('75'); }} disabled={attended === '' && total === ''} />
      </div>
      {result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}><strong>{t({ bn: 'উপস্থিতি: ', en: 'Attendance: ' })}{num(result.percentage)}%</strong></p>
          <Tiles items={[
            { label: t({ bn: 'উপস্থিতি', en: 'Attendance' }), value: `${num(result.percentage)}%` },
            { label: t({ bn: 'আরও ক্লাস লাগবে', en: 'More classes needed' }), value: num(result.classesNeeded) },
            { label: t({ bn: 'বাদ দেওয়া যাবে', en: 'Can miss' }), value: num(result.classesCanMiss) },
            { label: t({ bn: 'লক্ষ্য', en: 'Target' }), value: `${num(result.target)}%` },
          ]} />
          <p style={formulaStyle}>{t({
            bn: `ধাপ: উপস্থিতি = ${num(result.attended)} ÷ ${num(result.total)} × ১০০ = ${num(result.percentage)}%।`,
            en: `Steps: attendance = ${result.attended} ÷ ${result.total} × 100 = ${result.percentage}%.`,
          })}</p>
          {result.classesNeeded > 0 ? (
            <p style={formulaStyle}>{t({
              bn: `আরও ${num(result.classesNeeded)}টি ক্লাসে একটানা গেলে হবে (${num(result.attended)}+${num(result.classesNeeded)}) ÷ (${num(result.total)}+${num(result.classesNeeded)}) = ${num(pct1(result.attended + result.classesNeeded, result.total + result.classesNeeded))}%, যা লক্ষ্য ${num(result.target)}% পূরণ করে।`,
              en: `Attending the next ${result.classesNeeded} classes in a row gives (${result.attended}+${result.classesNeeded}) ÷ (${result.total}+${result.classesNeeded}) = ${pct1(result.attended + result.classesNeeded, result.total + result.classesNeeded)}%, which meets the ${result.target}% target.`,
            })}</p>
          ) : result.classesCanMiss > 0 ? (
            <p style={formulaStyle}>{t({
              bn: `${num(result.classesCanMiss)}টি ক্লাস বাদ দিলেও হার থাকবে ${num(result.attended)} ÷ (${num(result.total)}+${num(result.classesCanMiss)}) = ${num(pct1(result.attended, result.total + result.classesCanMiss))}%, লক্ষ্যের নিচে নয়।`,
              en: `Missing ${result.classesCanMiss} more classes still leaves ${result.attended} ÷ (${result.total}+${result.classesCanMiss}) = ${pct1(result.attended, result.total + result.classesCanMiss)}%, not below target.`,
            })}</p>
          ) : (
            <p style={formulaStyle}>{t({
              bn: 'আপনি ঠিক লক্ষ্যে আছেন — একটি ক্লাস বাদ দিলেই হার লক্ষ্যের নিচে যাবে।',
              en: 'You are exactly at the target — missing one class would drop you below it.',
            })}</p>
          )}
          <div style={{ marginTop: 12 }}>
            <CopyBtn text={copyText} labelBn="ফল কপি করুন" labelEn="Copy result" />
          </div>
        </div>
      ) : parsed && 'error' in parsed ? (
        <p style={errorStyle} role="alert">{parsed.error === 'exceeds'
          ? t({ bn: 'উপস্থিত ক্লাস মোট ক্লাসের বেশি হতে পারে না।', en: 'Attended classes cannot exceed total classes.' })
          : t({ bn: 'সঠিক পূর্ণ সংখ্যা দিন — লক্ষ্য ০-এর বেশি ও ১০০-এর কম হতে হবে।', en: 'Enter valid whole numbers — the target must be above 0 and below 100.' })}</p>
      ) : null}
    </ToolSection>
  );
}
