// Eduvelto — Merit Rank & Result Sheet tool UI.
// Pure logic in src/lib/tools/meritRank.ts + gradeEngine.ts.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { buildMeritSheet } from '../../lib/tools/meritRank';
import {
  ClearBtn, CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle,
  inputStyle, labelStyle, noteStyle, resultStyle,
} from './eduToolUi';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';

const EXAMPLE = 'Rahim, 85, 72, 65\nKarim, 90, 88, 92\nSalma, 78, 81, 74\nTanvir, 90, 88, 92\nNusrat, 65, 70, 68';

export function MeritRankTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const [text, setText] = useState('');
  const [passMark, setPassMark] = useState('33');
  const passMarkNum = parseLocalizedNumber(passMark);

  const result = useMemo(() => {
    if (text.trim() === '' || passMarkNum === null) return null;
    try { return buildMeritSheet(text, passMarkNum); } catch { return null; }
  }, [text, passMarkNum]);

  const copyText = result
    ? result.ranked.map((s) => t({
        bn: `#${num(s.rank)} ${s.name} — মোট ${num(s.total)}, গড় ${num(s.average.toFixed(2))} (জিপিএ ${num(s.gpa.toFixed(2))}, ${s.passed ? 'পাস' : 'ফেল'})`,
        en: `#${s.rank} ${s.name} — total ${s.total}, average ${s.average.toFixed(2)} (GPA ${s.gpa.toFixed(2)}, ${s.passed ? 'Pass' : 'Fail'})`,
      })).join('\n')
      + t({
        bn: `\nপাসের হার: ${num(result.summary.passed)} ÷ ${num(result.summary.total)} × ১০০ = ${num(result.summary.passRate)}%`,
        en: `\nPass rate: ${result.summary.passed} ÷ ${result.summary.total} × 100 = ${result.summary.passRate}%`,
      })
    : '';

  return (
    <ToolSection id="merit-title" titleBn="মেধাক্রম ও ফলাফল শিট" titleEn="Merit Rank & Result Sheet"
      descBn="শিক্ষার্থীদের নম্বর দিয়ে মেধাক্রম ও ফলাফল শিট তৈরি করুন। সমান নম্বরে একই মেধাক্রম হয়।"
      descEn="Create a merit ranking and result sheet from student marks. Equal totals share a rank.">
      <div>
        <label style={labelStyle} htmlFor="merit-rows">{t({ bn: 'শিক্ষার্থী ও নম্বর (প্রতি লাইনে: নাম, নম্বর, নম্বর…)', en: 'Students & marks (one line each: name, marks, marks…)' })}</label>
        <textarea id="merit-rows" style={{ ...inputStyle, minHeight: 120, resize: 'vertical' }} value={text}
          onChange={(e) => setText(e.target.value)} placeholder={EXAMPLE} />
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, alignItems: 'flex-end' }}>
        <div>
          <label style={labelStyle} htmlFor="merit-passmark">{t({ bn: 'পাস নম্বর', en: 'Pass mark' })}</label>
          <input id="merit-passmark" style={{ ...inputStyle, width: 120 }} type="text" inputMode="decimal" value={passMark} onChange={(e) => setPassMark(e.target.value)} />
        </div>
        <LoadExampleBtn onLoad={() => setText(EXAMPLE)} />
        <ClearBtn onClear={() => { setText(''); setPassMark('33'); }} />
      </div>
      {result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>{result.topper
              ? `${t({ bn: 'প্রথম স্থান (পাস করা শিক্ষার্থীদের মধ্যে): ', en: 'Topper (among those who passed): ' })}${result.topper.name} (${num(result.topper.total)})`
              : t({ bn: 'কেউ পাস করেনি — প্রথম স্থান নেই', en: 'Nobody passed — there is no topper' })}</strong>
          </p>
          <Tiles items={[
            { label: t({ bn: 'শিক্ষার্থী', en: 'Students' }), value: num(result.summary.total) },
            { label: t({ bn: 'পাস', en: 'Passed' }), value: num(result.summary.passed) },
            { label: t({ bn: 'ফেল', en: 'Failed' }), value: num(result.summary.failed) },
            { label: t({ bn: 'পাসের হার', en: 'Pass rate' }), value: `${num(result.summary.passRate)}%` },
          ]} />
          <div style={{ marginTop: 12, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead><tr>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'মেধাক্রম', en: 'Rank' })}</th>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'নাম', en: 'Name' })}</th>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'মোট', en: 'Total' })}</th>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'গড়', en: 'Average' })}</th>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'জিপিএ', en: 'GPA' })}</th>
                <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'ফল', en: 'Result' })}</th>
              </tr></thead>
              <tbody>
                {result.ranked.map((s, i) => (
                  <tr key={`${s.name}-${i}`}>
                    <td style={{ padding: '6px 8px', fontWeight: 700 }}>{num(s.rank)}</td>
                    <td style={{ padding: '6px 8px' }}>{s.name}</td>
                    <td style={{ padding: '6px 8px' }}>{num(s.total)}</td>
                    <td style={{ padding: '6px 8px' }}>{num(s.average.toFixed(2))}</td>
                    <td style={{ padding: '6px 8px' }}>{num(s.gpa.toFixed(2))}</td>
                    <td style={{ padding: '6px 8px' }}>{s.passed ? t({ bn: 'পাস', en: 'Pass' }) : t({ bn: 'ফেল', en: 'Fail' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={noteStyle}>{t({
            bn: `হিসাব: মেধাক্রম মোট নম্বরে; সমান মোটে একই ক্রম, পরের ক্রম লাফ দেয়। পাসের হার = ${num(result.summary.passed)} ÷ ${num(result.summary.total)} × ১০০ = ${num(result.summary.passRate)}%। গ্রেড স্কেল: ৮০+ A+, ৭০+ A, ৬০+ A−, ৫০+ B, ৪০+ C, পাস নম্বর ${num(passMarkNum as number)} বা তার বেশি হলে D, তার নিচে F। ফেল করা শিক্ষার্থীও তালিকায় ফেল চিহ্নসহ থাকে।`,
            en: `Worked steps: rank is by total marks; equal totals share a rank and the next rank skips. Pass rate = ${result.summary.passed} ÷ ${result.summary.total} × 100 = ${result.summary.passRate}%. Grade scale: 80+ A+, 70+ A, 60+ A−, 50+ B, 40+ C, D at the pass mark ${passMarkNum} or above, F below it. Failed students stay in the list, marked Fail.`,
          })}</p>
          {result.subjectCountsDiffer && (
            <p style={errorStyle} role="alert">{t({
              bn: 'সতর্কতা: সবার বিষয়ের সংখ্যা সমান নয়, তাই মোট নম্বরের তুলনা সমান-সমান নয় — গড়ের ঘরটাও দেখুন।',
              en: 'Warning: students do not all have the same number of subjects, so totals are not like-for-like — check the Average column too.',
            })}</p>
          )}
          <div style={{ marginTop: 12 }}><CopyBtn text={copyText} labelBn="শিট কপি করুন" labelEn="Copy sheet" /></div>
        </div>
      ) : text.trim() !== '' ? (
        <p style={errorStyle} role="alert">{t({ bn: 'প্রতি লাইনে "নাম, নম্বর, নম্বর…" লিখুন — নম্বর ০–১০০, পাস নম্বর ১–১০০ হতে হবে (বাংলা সংখ্যাও চলবে)। ভুল লাইন থাকলে পুরো হিসাব থামে, কোনো শিক্ষার্থী চুপচাপ বাদ যায় না।', en: 'Write "name, marks, marks…" on each line — marks must be 0–100 and the pass mark 1–100 (Bangla digits work). A bad line stops the calculation instead of silently dropping a student.' })}</p>
      ) : null}
    </ToolSection>
  );
}
