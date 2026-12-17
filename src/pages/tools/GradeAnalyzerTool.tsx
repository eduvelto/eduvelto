// Eduvelto — Grade Analyzer tool UI.
// Pure logic in src/lib/tools/gradeAnalyzer.ts + gradeEngine.ts
// (Bangladesh SSC/HSC marks -> grade scale, pass mark 33).
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { analyzeMarks, parseMarksList } from '../../lib/tools/gradeAnalyzer';
import {
  ClearBtn, CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, formulaStyle,
  gridStyle, inputStyle, labelStyle, noteStyle, resultStyle,
} from './eduToolUi';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';

export function GradeAnalyzerTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const [text, setText] = useState('');

  const result = useMemo(() => {
    if (text.trim() === '') return null;
    try { return analyzeMarks(parseMarksList(text)); } catch { return null; }
  }, [text]);

  const copyText = result
    ? t({
        bn: result.subjects.map((s, i) => `বিষয় ${num(i + 1)}: ${num(s.marks)} — ${s.gradeLetter} (${num(s.gradePoint.toFixed(1))})`).join('\n')
          + `\nমোট: ${num(result.total)}, গড়: ${num(result.average.toFixed(2))}, জিপিএ: ${num(result.gpa.toFixed(2))}, ${result.passed ? 'পাস' : 'ফেল'}`,
        en: result.subjects.map((s, i) => `Subject ${i + 1}: ${s.marks} — ${s.gradeLetter} (${s.gradePoint})`).join('\n')
          + `\nTotal: ${result.total}, Average: ${result.average}, GPA: ${result.gpa}, ${result.passed ? 'Pass' : 'Fail'}`,
      })
    : '';

  return (
    <ToolSection id="grade-analyzer-title" titleBn="গ্রেড বিশ্লেষক" titleEn="Grade Analyzer"
      descBn="নম্বর দিয়ে গ্রেড ও জিপিএ বিশ্লেষণ করুন (বাংলাদেশের এসএসসি/এইচএসসি স্কেল, পাস নম্বর ৩৩)।"
      descEn="Analyse grades and GPA from marks (Bangladesh SSC/HSC scale, pass mark 33).">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="grade-marks">{t({ bn: 'বিষয়ের নম্বর (কমা বা লাইন দিয়ে আলাদা করুন)', en: 'Subject marks (separate with commas or lines)' })}</label>
          <textarea id="grade-marks" style={{ ...inputStyle, minHeight: 90, resize: 'vertical' }} value={text}
            onChange={(e) => setText(e.target.value)} placeholder="85, 72, 65, 90, 78" />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={() => setText('85, 72, 65, 90, 78, 88')} />
        <ClearBtn onClear={() => setText('')} />
      </div>
      {result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>{t({ bn: 'জিপিএ: ', en: 'GPA: ' })}{num(result.gpa.toFixed(2))}</strong> — {result.passed ? t({ bn: 'পাস', en: 'Pass' }) : t({ bn: 'ফেল', en: 'Fail' })}
          </p>
          <Tiles items={[
            { label: t({ bn: 'জিপিএ', en: 'GPA' }), value: num(result.gpa.toFixed(2)) },
            { label: t({ bn: 'মোট নম্বর', en: 'Total' }), value: num(result.total) },
            { label: t({ bn: 'গড়', en: 'Average' }), value: num(result.average.toFixed(2)) },
            { label: t({ bn: 'বিষয়', en: 'Subjects' }), value: num(result.subjects.length) },
          ]} />
          <div style={{ marginTop: 12, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead><tr>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'বিষয়', en: 'Subject' })}</th>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'নম্বর', en: 'Marks' })}</th>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'গ্রেড', en: 'Grade' })}</th>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'পয়েন্ট', en: 'Point' })}</th>
              </tr></thead>
              <tbody>
                {result.subjects.map((s, i) => (
                  <tr key={i}>
                    <td style={{ padding: '6px 8px' }}>{num(i + 1)}</td>
                    <td style={{ padding: '6px 8px' }}>{num(s.marks)}</td>
                    <td style={{ padding: '6px 8px' }}>{s.gradeLetter}</td>
                    <td style={{ padding: '6px 8px' }}>{num(s.gradePoint.toFixed(1))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={formulaStyle}>{t({
            bn: `হিসাব: জিপিএ = (${result.subjects.map((s) => num(s.gradePoint.toFixed(1))).join(' + ')}) ÷ ${num(result.subjects.length)} = ${num(result.gpa.toFixed(2))}; মোট ${num(result.total)} ÷ ${num(result.subjects.length)} = গড় ${num(result.average.toFixed(2))}। স্কেল: ৮০+ = A+ (৫.০), ৭০+ = A (৪.০), ৬০+ = A− (৩.৫), ৫০+ = B (৩.০), ৪০+ = C (২.০), ৩৩+ = D (১.০), ৩৩-এর নিচে F।`,
            en: `Worked steps: GPA = (${result.subjects.map((s) => s.gradePoint.toFixed(1)).join(' + ')}) ÷ ${result.subjects.length} = ${result.gpa.toFixed(2)}; total ${result.total} ÷ ${result.subjects.length} = average ${result.average.toFixed(2)}. Scale: 80+ = A+ (5.0), 70+ = A (4.0), 60+ = A− (3.5), 50+ = B (3.0), 40+ = C (2.0), 33+ = D (1.0), below 33 = F.`,
          })}</p>
          <p style={noteStyle}>{t({ bn: 'কোনো বিষয়ে F থাকলে ফল ফেল।', en: 'Any F in a subject means an overall fail.' })}</p>
          <div style={{ marginTop: 12 }}><CopyBtn text={copyText} labelBn="ফল কপি করুন" labelEn="Copy result" /></div>
        </div>
      ) : text.trim() !== '' ? (
        <p style={errorStyle} role="alert">{t({ bn: '০–১০০ এর মধ্যে নম্বর দিন — কমা, লাইন বা দাঁড়ি (।) দিয়ে আলাদা করুন, বাংলা সংখ্যাও চলবে।', en: 'Enter marks between 0 and 100 — separate with commas, lines or danda (।); Bangla digits work too.' })}</p>
      ) : null}
    </ToolSection>
  );
}
