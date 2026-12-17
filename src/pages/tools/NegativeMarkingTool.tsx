// Eduvelto — Negative Marking Calculator tool UI.
// Pure logic in src/lib/tools/negativeMarking.ts. The 0.5 default is
// the published BCS prelim rule (Nov 2026) and stays editable.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { BCS_PRELIM_NEGATIVE, calculateNegativeMarking } from '../../lib/tools/negativeMarking';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import {
  ClearBtn, CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, formulaStyle,
  gridStyle, inputStyle, labelStyle, noteStyle, resultStyle,
} from './eduToolUi';

export function NegativeMarkingTool() {
  const { t, lang } = useLanguage();
  const [total, setTotal] = useState('');
  const [attempted, setAttempted] = useState('');
  const [correct, setCorrect] = useState('');
  const [perQ, setPerQ] = useState('1');
  const [negative, setNegative] = useState(String(BCS_PRELIM_NEGATIVE));

  // Bangla-digit friendly parsing (depth-5): type="number" inputs
  // silently rejected ০-৯, so fields are text + parseLocalizedNumber.
  const nums = [total, attempted, correct, perQ, negative].map((v) => parseLocalizedNumber(v));
  const result = useMemo(() => {
    if (total.trim() === '' || attempted.trim() === '' || correct.trim() === '') return null;
    if (nums.some((n) => n === null)) return null;
    try {
      return calculateNegativeMarking({
        totalQuestions: nums[0] as number,
        attempted: nums[1] as number,
        correct: nums[2] as number,
        marksPerQuestion: nums[3] as number,
        negativePerWrong: nums[4] as number,
      });
    } catch { return null; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, attempted, correct, perQ, negative]);
  const num = (n: number | string) => (lang === 'bn' ? toBanglaDigits(n) : String(n));
  const negExceedsMarks = nums[3] !== null && nums[4] !== null && (nums[4] as number) > (nums[3] as number);

  return (
    <ToolSection id="neg-marking-title" titleBn="নেগেটিভ মার্কিং ক্যালকুলেটর" titleEn="Negative Marking Calculator"
      descBn="ভুল উত্তরের জন্য কাটা নম্বরসহ চূড়ান্ত নম্বর হিসাব করুন।"
      descEn="Calculate a final score after deducting marks for wrong answers.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="neg-total">{t({ bn: 'মোট প্রশ্ন', en: 'Total questions' })}</label>
          <input id="neg-total" style={inputStyle} type="text" inputMode="decimal" value={total} onChange={(e) => setTotal(e.target.value)} placeholder="200" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="neg-attempted">{t({ bn: 'উত্তর দিয়েছেন', en: 'Attempted' })}</label>
          <input id="neg-attempted" style={inputStyle} type="text" inputMode="decimal" value={attempted} onChange={(e) => setAttempted(e.target.value)} placeholder="180" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="neg-correct">{t({ bn: 'সঠিক উত্তর', en: 'Correct' })}</label>
          <input id="neg-correct" style={inputStyle} type="text" inputMode="decimal" value={correct} onChange={(e) => setCorrect(e.target.value)} placeholder="150" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="neg-perq">{t({ bn: 'প্রতি প্রশ্নে নম্বর', en: 'Marks per question' })}</label>
          <input id="neg-perq" style={inputStyle} type="text" inputMode="decimal" value={perQ} onChange={(e) => setPerQ(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="neg-neg">{t({ bn: 'প্রতি ভুলে কাটা নম্বর', en: 'Negative per wrong' })}</label>
          <input id="neg-neg" style={inputStyle} type="text" inputMode="decimal" value={negative} onChange={(e) => setNegative(e.target.value)} />
        </div>
      </div>
      <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <LoadExampleBtn onLoad={() => { setTotal('200'); setAttempted('180'); setCorrect('150'); setPerQ('1'); setNegative('0.5'); }} />
        <ClearBtn onClear={() => { setTotal(''); setAttempted(''); setCorrect(''); setPerQ('1'); setNegative(String(BCS_PRELIM_NEGATIVE)); }} disabled={total === '' && attempted === '' && correct === ''} />
      </div>
      {negExceedsMarks ? (
        <p style={noteStyle} role="status">{t({ bn: 'খেয়াল করুন: প্রতি ভুলে কাটা নম্বর প্রতি প্রশ্নের নম্বরের চেয়ে বেশি — আপনার পরীক্ষার নিয়ম এমন হলে ঠিক আছে।', en: 'Note: the deduction per wrong answer is larger than the marks per question — fine if your exam really works that way.' })}</p>
      ) : null}
      {result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}><strong>{t({ bn: 'চূড়ান্ত নম্বর: ', en: 'Final score: ' })}{num(result.finalScore)} / {num(result.maxScore)}</strong></p>
          <Tiles items={[
            { label: t({ bn: 'চূড়ান্ত নম্বর', en: 'Final score' }), value: num(result.finalScore) },
            { label: t({ bn: 'ভুল', en: 'Wrong' }), value: num(result.wrong) },
            { label: t({ bn: 'কাটা গেছে', en: 'Deducted' }), value: num(result.deduction) },
            { label: t({ bn: 'নির্ভুলতা', en: 'Accuracy' }), value: (nums[1] as number) === 0 ? '—' : `${num(result.accuracy)}%` },
            { label: t({ bn: 'উত্তর দেননি', en: 'Unattempted' }), value: num(result.unattempted) },
          ]} />
          <p style={formulaStyle}>{t({
            bn: `ধাপ: সঠিক ${num(nums[2] as number)} × ${num(nums[3] as number)} = ${num(result.rawScore)}; ভুল ${num(result.wrong)} × ${num(nums[4] as number)} = ${num(result.deduction)} কাটা; চূড়ান্ত = ${num(result.rawScore)} − ${num(result.deduction)} = ${num(result.finalScore)}।`,
            en: `Steps: correct ${nums[2]} × ${nums[3]} = ${result.rawScore}; wrong ${result.wrong} × ${nums[4]} = ${result.deduction} deducted; final = ${result.rawScore} − ${result.deduction} = ${result.finalScore}.`,
          })}</p>
          <p style={noteStyle}>{t({ bn: 'বিসিএস প্রিলিতে প্রতি ভুলে ০.৫ নম্বর কাটা যায় (প্রকাশিত নিয়ম, নভেম্বর ২০২৬) — অন্য পরীক্ষায় ভিন্ন হতে পারে।', en: 'BCS prelim deducts 0.5 per wrong answer (published rule, Nov 2026) — other exams may differ.' })}</p>
          <div style={{ marginTop: 12 }}>
            <CopyBtn text={t({
              bn: `চূড়ান্ত নম্বর: ${num(result.finalScore)}/${num(result.maxScore)}। সঠিক ${num(nums[2] as number)}, ভুল ${num(result.wrong)}, কাটা ${num(result.deduction)}।`,
              en: `Final score: ${result.finalScore}/${result.maxScore}. Correct ${nums[2]}, wrong ${result.wrong}, deducted ${result.deduction}, accuracy ${result.accuracy}%.`,
            })} labelBn="ফল কপি করুন" labelEn="Copy result" />
          </div>
        </div>
      ) : total !== '' || attempted !== '' || correct !== '' ? (
        <p style={errorStyle} role="alert">{t({ bn: 'সঠিক সংখ্যা দিন — সঠিক উত্তর, উত্তর দেওয়া প্রশ্নের বেশি হতে পারে না।', en: 'Enter valid numbers — correct answers cannot exceed attempted.' })}</p>
      ) : null}
    </ToolSection>
  );
}
