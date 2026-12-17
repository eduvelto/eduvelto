// Eduvelto — International GPA Calculator tool UI.
// Pure logic in src/lib/tools/internationalGpa.ts: credit-weighted GPA
// on the 4.0 (US +/-) and 5.0 scales.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  calculateInternationalGpa,
  convertGpaScale,
  gradePointsForScale,
  type GpaScale,
} from '../../lib/tools/internationalGpa';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import {
  ClearBtn, CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, formulaStyle,
  gridStyle, inputStyle, labelStyle, noteStyle, resultStyle,
} from './eduToolUi';

interface Row { grade: string; credit: string; }

const EXAMPLE: Row[] = [
  { grade: 'A', credit: '3' }, { grade: 'B', credit: '3' },
  { grade: 'A-', credit: '2' }, { grade: 'B+', credit: '3' }, { grade: 'A', credit: '2' },
];

const BLANK_ROWS: Row[] = [{ grade: '', credit: '' }, { grade: '', credit: '' }, { grade: '', credit: '' }];

export function InternationalGpaTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const [scale, setScale] = useState<GpaScale>('4.0');
  const [rows, setRows] = useState<Row[]>(BLANK_ROWS);
  const points = gradePointsForScale(scale);
  const letters = Object.keys(points);

  // A half-filled row (grade without credit, or the reverse) used to
  // be silently dropped while a GPA from the other rows was shown.
  const partial = rows.some((r) => (r.grade === '') !== (r.credit.trim() === ''));
  const result = useMemo(() => {
    if (partial) return null;
    const courses = rows
      .filter((r) => r.grade !== '' && r.credit.trim() !== '')
      .map((r) => ({ gradePoint: points[r.grade], credit: parseLocalizedNumber(r.credit) ?? Number.NaN }));
    if (courses.length === 0) return null;
    try { return calculateInternationalGpa(courses, scale); } catch { return null; }
  }, [rows, scale, points, partial]);

  const filled = rows.some((r) => r.grade !== '' || r.credit.trim() !== '');
  const setRow = (i: number, patch: Partial<Row>) =>
    setRows((prev) => prev.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  function changeScale(next: GpaScale) {
    setScale(next);
    // Keep the user's rows and credits; clear only grades that do
    // not exist on the new scale (switching used to wipe everything
    // and replace it with the example's credits).
    const nextLetters = new Set(Object.keys(gradePointsForScale(next)));
    setRows((prev) => prev.map((r) => ({ ...r, grade: nextLetters.has(r.grade) ? r.grade : '' })));
  }

  const worked = rows
    .filter((r) => r.grade !== '' && r.credit.trim() !== '')
    .map((r) => {
      const credit = parseLocalizedNumber(r.credit) ?? 0;
      return { point: points[r.grade], credit, product: Math.round(points[r.grade] * credit * 100) / 100 };
    });
  const weightedSum = Math.round(worked.reduce((sum, w) => sum + w.product, 0) * 100) / 100;

  return (
    <ToolSection id="intl-gpa-title" titleBn="আন্তর্জাতিক জিপিএ ক্যালকুলেটর" titleEn="International GPA Calculator"
      descBn="৪.০ ও ৫.০ স্কেলে আন্তর্জাতিক জিপিএ হিসাব করুন।"
      descEn="Calculate GPA on the international 4.0 and 5.0 scales.">
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="intl-scale">{t({ bn: 'স্কেল', en: 'Scale' })}</label>
          <select id="intl-scale" style={{ ...inputStyle, width: 140 }} value={scale}
            onChange={(e) => changeScale(e.target.value as GpaScale)}>
            <option value="4.0">{num('4.0')}</option>
            <option value="5.0">{num('5.0')}</option>
          </select>
        </div>
        <div style={{ alignSelf: 'flex-end', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <LoadExampleBtn onLoad={() => { setScale('4.0'); setRows(EXAMPLE.map((r) => ({ ...r }))); }} />
          <ClearBtn onClear={() => setRows(BLANK_ROWS)} />
        </div>
      </div>
      <div style={gridStyle}>
        {rows.map((row, i) => (
          <div key={i} style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle} htmlFor={`intl-grade-${i}`}>{t({ bn: 'গ্রেড', en: 'Grade' })} {num(i + 1)}</label>
              <select id={`intl-grade-${i}`} style={inputStyle} value={row.grade} onChange={(e) => setRow(i, { grade: e.target.value })}>
                <option value="">{t({ bn: 'বেছে নিন', en: 'Choose' })}</option>
                {letters.map((l) => (<option key={l} value={l}>{l} ({num(points[l].toFixed(1))})</option>))}
              </select>
            </div>
            <div style={{ width: 100 }}>
              <label style={labelStyle} htmlFor={`intl-credit-${i}`}>{t({ bn: 'ক্রেডিট', en: 'Credit' })}</label>
              <input id={`intl-credit-${i}`} style={inputStyle} type="text" inputMode="decimal" value={row.credit}
                onChange={(e) => setRow(i, { credit: e.target.value })} placeholder="3" />
            </div>
          </div>
        ))}
      </div>
      <button type="button" className="ev-btn ev-btn-outline" style={{ marginTop: 12, minHeight: 36 }}
        onClick={() => setRows((prev) => [...prev, { grade: '', credit: '' }])}>
        {t({ bn: '+ আরেকটি কোর্স যোগ করুন', en: '+ Add another course' })}
      </button>
      {result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}><strong>{t({ bn: 'জিপিএ: ', en: 'GPA: ' })}{num(result.gpa.toFixed(2))}</strong> {t({ bn: `${num(result.scale)} স্কেলে`, en: `on the ${result.scale} scale` })}</p>
          <Tiles items={[
            { label: t({ bn: 'জিপিএ', en: 'GPA' }), value: num(result.gpa.toFixed(2)) },
            { label: t({ bn: 'মোট ক্রেডিট', en: 'Total credits' }), value: num(result.totalCredits) },
            { label: t({ bn: 'অন্য স্কেলে (আনুপাতিক)', en: 'Other scale (proportional)' }), value: num(convertGpaScale(result.gpa, result.scale, result.scale === '4.0' ? '5.0' : '4.0').toFixed(2)) },
          ]} />
          <p style={formulaStyle}>{t({
            bn: `হিসাব: (${worked.map((w) => `${num(w.point)} × ${num(w.credit)}`).join(' + ')}) ÷ ${num(result.totalCredits)} = ${num(weightedSum)} ÷ ${num(result.totalCredits)} = ${num(result.gpa.toFixed(2))}`,
            en: `Working: (${worked.map((w) => `${w.point} × ${w.credit}`).join(' + ')}) ÷ ${result.totalCredits} = ${weightedSum} ÷ ${result.totalCredits} = ${result.gpa.toFixed(2)}`,
          })}</p>
          <p style={noteStyle}>{t({ bn: 'অন্য স্কেলের মান আনুপাতিক অনুমান — বিশ্ববিদ্যালয়ের নিজস্ব রূপান্তর নিয়ম আলাদা হতে পারে।', en: 'The other-scale figure is a proportional estimate — a university’s own conversion rule may differ.' })}</p>
          <div style={{ marginTop: 12 }}>
            <CopyBtn text={`GPA: ${result.gpa.toFixed(2)} (${result.scale} scale), ${result.totalCredits} credits`} labelBn="ফল কপি করুন" labelEn="Copy result" />
          </div>
        </div>
      ) : filled ? (
        <p style={errorStyle} role="alert">{partial
          ? t({ bn: 'প্রতিটি সারিতে গ্রেড ও ক্রেডিট দুটোই দিন, নয়তো সারিটি খালি রাখুন — অর্ধেক ভরা সারি হিসাবে ধরা হয় না।', en: 'Give both a grade and a credit in each row, or leave the row empty — a half-filled row is not counted.' })
          : t({ bn: 'কমপক্ষে একটি কোর্সের গ্রেড ও সঠিক ক্রেডিট (০-এর বেশি, সর্বোচ্চ ১০০) দিন।', en: 'Enter a grade and a valid credit (above 0, at most 100) for at least one course.' })}</p>
      ) : null}
    </ToolSection>
  );
}
