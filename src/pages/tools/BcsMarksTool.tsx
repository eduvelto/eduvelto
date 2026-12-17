// Eduvelto — BCS Marks Calculator tool UI.
// Pure logic in src/lib/tools/bcsMarks.ts. The structure is editable
// data with source + date (BPSC published structure, Nov 2026).
// Bangla-digit text inputs, per-subject breakdown, stage
// percentages, unattempted prelim count. Depth upgrade 17 Dec 2026.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { BCS_STRUCTURE, calculateBcsMarks } from '../../lib/tools/bcsMarks';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import {
  ToolSection, errorStyle, formulaStyle, gridStyle, inputStyle,
  labelStyle, noteStyle, resultStyle,
} from './eduToolUi';
import { ButtonRow, ClearButton, CopyButton, ExampleButton, ShareButton, Tiles, WorkedSteps } from './toolUi';

const EXAMPLE_WRITTEN: Record<string, string> = {
  bangla: '150', english: '140', bangladeshAffairs: '160',
  internationalAffairs: '70', mathMental: '80', scienceTech: '75',
};

const thStyle: CSSProperties = {
  textAlign: 'left', padding: '8px 10px', fontSize: 13,
  color: 'var(--heading)', borderBottom: '1px solid var(--line)',
};
const tdStyle: CSSProperties = {
  padding: '8px 10px', fontSize: 14,
  color: 'var(--heading)', borderBottom: '1px solid var(--line)',
};

export function BcsMarksTool() {
  const { t, lang } = useLanguage();
  const [correct, setCorrect] = useState('');
  const [wrong, setWrong] = useState('');
  const [written, setWritten] = useState<Record<string, string>>({});
  const [viva, setViva] = useState('');

  const num = (n: number | string) => (lang === 'bn' ? toBanglaDigits(n) : String(n));

  const fields = [correct, wrong, viva, ...BCS_STRUCTURE.writtenSubjects.map((s) => written[s.key] ?? '')];
  const anyEntered = fields.some((f) => f.trim() !== '');
  const anyInvalid = fields.some((f) => f.trim() !== '' && parseLocalizedNumber(f) === null);

  const result = useMemo(() => {
    if (!anyEntered || anyInvalid) return null;
    try {
      const w: Record<string, number> = {};
      for (const s of BCS_STRUCTURE.writtenSubjects) w[s.key] = parseLocalizedNumber(written[s.key] ?? '') ?? 0;
      return calculateBcsMarks({
        prelimCorrect: parseLocalizedNumber(correct) ?? 0,
        prelimWrong: parseLocalizedNumber(wrong) ?? 0,
        written: w,
        viva: parseLocalizedNumber(viva) ?? 0,
      });
    } catch { return null; }
  }, [anyEntered, anyInvalid, correct, wrong, written, viva]);

  const setWrittenMark = (key: string, value: string) =>
    setWritten((prev) => ({ ...prev, [key]: value }));

  const clear = () => { setCorrect(''); setWrong(''); setWritten({}); setViva(''); };

  const correctNum = parseLocalizedNumber(correct) ?? 0;
  const wrongNum = parseLocalizedNumber(wrong) ?? 0;

  const shareText = result
    ? lang === 'bn'
      ? `বিসিএস মোট নম্বর: ${num(result.grandTotal)}/${num(BCS_STRUCTURE.grandTotal)} (${num(result.overallPct)}%)। প্রিলি ${num(result.prelimScore)}/${num(200)} (${num(result.prelimPct)}%), লিখিত ${num(result.writtenTotal)}/${num(900)} (${num(result.writtenPct)}%), ভাইভা ${num(result.viva)}/${num(100)} (${num(result.vivaPct)}%)। প্রিলিতে উত্তর দেওয়া হয়নি ${num(result.prelimUnattempted)}টি।`
      : `BCS total: ${result.grandTotal}/${BCS_STRUCTURE.grandTotal} (${result.overallPct}%). Prelim ${result.prelimScore}/200 (${result.prelimPct}%), Written ${result.writtenTotal}/900 (${result.writtenPct}%), Viva ${result.viva}/100 (${result.vivaPct}%). Prelim unattempted: ${result.prelimUnattempted}.`
    : '';

  return (
    <ToolSection id="bcs-marks-title" titleBn="বিসিএস নম্বর ক্যালকুলেটর" titleEn="BCS Marks Calculator"
      descBn="বিসিএস পরীক্ষার বিষয়ভিত্তিক নম্বর যোগ করে মোট নম্বর হিসাব করুন।"
      descEn="Add up subject-wise marks to work out a total BCS score.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="bcs-correct">{t({ bn: 'প্রিলি সঠিক উত্তর (২০০-এর মধ্যে)', en: 'Prelim correct (of 200)' })}</label>
          <input id="bcs-correct" style={inputStyle} type="text" inputMode="numeric" autoComplete="off" value={correct} onChange={(e) => setCorrect(e.target.value)} placeholder="150" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="bcs-wrong">{t({ bn: 'প্রিলি ভুল উত্তর', en: 'Prelim wrong' })}</label>
          <input id="bcs-wrong" style={inputStyle} type="text" inputMode="numeric" autoComplete="off" value={wrong} onChange={(e) => setWrong(e.target.value)} placeholder="30" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="bcs-viva">{t({ bn: 'ভাইভা (১০০-এর মধ্যে)', en: 'Viva (of 100)' })}</label>
          <input id="bcs-viva" style={inputStyle} type="text" inputMode="decimal" autoComplete="off" value={viva} onChange={(e) => setViva(e.target.value)} placeholder="80" />
        </div>
        {BCS_STRUCTURE.writtenSubjects.map((s) => (
          <div key={s.key}>
            <label style={labelStyle} htmlFor={`bcs-${s.key}`}>{t({ bn: s.bn, en: s.en })} ({num(s.max)})</label>
            <input id={`bcs-${s.key}`} style={inputStyle} type="text" inputMode="decimal" autoComplete="off" value={written[s.key] ?? ''}
              onChange={(e) => setWrittenMark(s.key, e.target.value)} placeholder="0" />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <ExampleButton onLoad={() => { setCorrect('150'); setWrong('30'); setViva('80'); setWritten({ ...EXAMPLE_WRITTEN }); }} />
        <ClearButton onClear={clear} />
      </div>
      {result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}><strong>{t({ bn: 'মোট নম্বর: ', en: 'Total marks: ' })}{num(result.grandTotal)} / {num(BCS_STRUCTURE.grandTotal)} ({num(result.overallPct)}%)</strong></p>
          <Tiles items={[
            { labelBn: 'প্রিলি', labelEn: 'Prelim', value: `${num(result.prelimScore)} / ${num(200)} (${num(result.prelimPct)}%)` },
            { labelBn: 'লিখিত', labelEn: 'Written', value: `${num(result.writtenTotal)} / ${num(900)} (${num(result.writtenPct)}%)` },
            { labelBn: 'ভাইভা', labelEn: 'Viva', value: `${num(result.viva)} / ${num(100)} (${num(result.vivaPct)}%)` },
            { labelBn: 'মোট', labelEn: 'Total', value: `${num(result.grandTotal)} / ${num(1200)} (${num(result.overallPct)}%)` },
            { labelBn: 'প্রিলিতে উত্তর দেওয়া হয়নি', labelEn: 'Prelim unattempted', value: num(result.prelimUnattempted) },
          ]} />
          <div style={{ overflowX: 'auto', marginTop: 14 }}>
            <table style={{ width: '100%', minWidth: 300, borderCollapse: 'collapse', background: 'var(--surface)', borderRadius: 8 }}>
              <thead>
                <tr>
                  <th style={thStyle}>{t({ bn: 'বিষয় / ধাপ', en: 'Subject / stage' })}</th>
                  <th style={thStyle}>{t({ bn: 'নম্বর', en: 'Marks' })}</th>
                  <th style={thStyle}>{t({ bn: 'শতাংশ', en: 'Percent' })}</th>
                  <th style={thStyle}>{t({ bn: 'হারানো নম্বর', en: 'Marks lost' })}</th>
                </tr>
              </thead>
              <tbody>
                {result.breakdown.map((row) => (
                  <tr key={row.key}>
                    <td style={tdStyle}>{t({ bn: row.bn, en: row.en })}</td>
                    <td style={tdStyle}>{num(row.marks)} / {num(row.max)}</td>
                    <td style={tdStyle}>{num(row.pct)}%</td>
                    <td style={tdStyle}>{num(row.lost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={formulaStyle}>{t({ bn: `প্রিলি: ${num(correctNum)} সঠিক − ${num(wrongNum)} ভুল × ০.৫ = ${num(result.prelimScore)}; উত্তর দেওয়া হয়নি ${num(200)} − ${num(correctNum)} − ${num(wrongNum)} = ${num(result.prelimUnattempted)}টি। লিখিত ${num(result.writtenTotal)} + ভাইভা ${num(result.viva)} = মোট ${num(result.grandTotal)}`, en: `Prelim: ${correctNum} correct − ${wrongNum} wrong × 0.5 = ${result.prelimScore}; unattempted ${200} − ${correctNum} − ${wrongNum} = ${result.prelimUnattempted}. Written ${result.writtenTotal} + viva ${result.viva} = total ${result.grandTotal}` })}</p>
          <WorkedSteps
            stepsBn={[
              `প্রিলি নম্বর = সঠিক ${toBanglaDigits(correctNum)} − ভুল ${toBanglaDigits(wrongNum)} × ০.৫ = ${toBanglaDigits(result.prelimScore)} (২০০-এর মধ্যে ${toBanglaDigits(result.prelimPct)}%)।`,
              `উত্তর দেওয়া হয়নি = ২০০ − ${toBanglaDigits(correctNum)} − ${toBanglaDigits(wrongNum)} = ${toBanglaDigits(result.prelimUnattempted)}টি প্রশ্ন।`,
              `লিখিত মোট = ছয় বিষয়ের যোগফল = ${toBanglaDigits(result.writtenTotal)} (৯০০-এর মধ্যে ${toBanglaDigits(result.writtenPct)}%)।`,
              `সর্বমোট = প্রিলি ${toBanglaDigits(result.prelimScore)} + লিখিত ${toBanglaDigits(result.writtenTotal)} + ভাইভা ${toBanglaDigits(result.viva)} = ${toBanglaDigits(result.grandTotal)} / ১২০০ (${toBanglaDigits(result.overallPct)}%)।`,
            ]}
            stepsEn={[
              `Prelim score = ${correctNum} correct − ${wrongNum} wrong × 0.5 = ${result.prelimScore} (${result.prelimPct}% of 200).`,
              `Unattempted = 200 − ${correctNum} − ${wrongNum} = ${result.prelimUnattempted} questions.`,
              `Written total = sum of the six subjects = ${result.writtenTotal} (${result.writtenPct}% of 900).`,
              `Grand total = prelim ${result.prelimScore} + written ${result.writtenTotal} + viva ${result.viva} = ${result.grandTotal} / 1200 (${result.overallPct}%).`,
            ]}
          />
          <p style={noteStyle}>{t({ bn: BCS_STRUCTURE.sourceBn, en: BCS_STRUCTURE.sourceEn })}</p>
          <ButtonRow>
            <CopyButton text={shareText} labelBn="ফলাফল কপি করুন" labelEn="Copy result" />
            <ShareButton text={shareText} />
          </ButtonRow>
        </div>
      ) : (
        <p style={noteStyle}>{t({ bn: 'প্রিলি ২০০, লিখিত ৯০০, ভাইভা ১০০ — মোট ১২০০ নম্বর।', en: 'Prelim 200, Written 900, Viva 100 — 1200 marks in total.' })}</p>
      )}
      {result === null && anyEntered ? (
        <p style={errorStyle} role="alert">{t({ bn: 'নম্বর সীমার মধ্যে দিন — প্রিলি সঠিক+ভুল ২০০-এর বেশি হতে পারে না, প্রতিটি বিষয়ের নম্বর তার পূর্ণমানের মধ্যে রাখুন (বাংলা সংখ্যাও চলবে)।', en: 'Keep marks within range — prelim correct + wrong cannot exceed 200, and each subject mark must fit its maximum (Bangla digits work too).' })}</p>
      ) : null}
    </ToolSection>
  );
}
