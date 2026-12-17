// Eduvelto — Regex Tester tool UI.
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure logic lives in src/lib/tools — this file is presentation only.

import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, CopyButton, Tiles, ButtonRow, ClearButton, ExampleButton, inputStyle, shortInputStyle, labelStyle, cardStyle, noteStyle, buttonStyle } from './toolUi';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { testRegex, replaceWithRegex } from '../../lib/tools/regexTester';


const outputStyle: CSSProperties = {
  width: '100%',
  minHeight: 120,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--teal-soft)',
  color: 'var(--heading)',
  fontFamily: 'inherit',
  resize: 'vertical',
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const errorStyle: CSSProperties = {
  marginTop: 12,
  padding: '10px 12px',
  borderRadius: 8,
  background: '#fef2f2',
  color: '#991b1b',
  fontSize: 14,
};

export function RegexTesterTool() {
  const { t, lang } = useLanguage();
  const num = (n: number) => (lang === 'bn' ? toBanglaDigits(n) : String(n));
  const [pattern, setPattern] = useState('\\d+');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('Call 01712345678 or 01987654321');
  const [replacement, setReplacement] = useState('#');
  const result = useMemo(() => testRegex(pattern, flags, text), [pattern, flags, text]);
  const replaced = useMemo(() => (result.valid ? replaceWithRegex(pattern, flags, text, replacement).result : ''), [result.valid, pattern, flags, text, replacement]);
  const highlighted = useMemo(() => {
    if (!result.valid || result.matches.length === 0) return text;
    let out = '';
    let last = 0;
    for (const m of result.matches) {
      out += text.slice(last, m.index);
      out += `⟦${m.match}⟧`;
      last = m.index + m.match.length;
    }
    return out + text.slice(last);
  }, [result, text]);
  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="রেগেক্স টেস্টার" titleEn="Regex Tester" descBn="রেগুলার এক্সপ্রেশন লিখে লেখার সাথে মিলিয়ে পরীক্ষা করুন।" descEn="Test a regular expression against sample text." chipBn="আপনার কোড চালানো হয় না — শুধু মিল খোঁজা হয়" chipEn="Your code is never run — only matches are found" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="rx-pattern">{t({ bn: 'প্যাটার্ন', en: 'Pattern' })}</label>
          <input id="rx-pattern" style={{ ...shortInputStyle, fontFamily: 'monospace' }} value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="\\d+" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="rx-flags">{t({ bn: 'ফ্ল্যাগ (g i m s u y d v)', en: 'Flags (g i m s u y d v)' })}</label>
          <input id="rx-flags" style={{ ...shortInputStyle, fontFamily: 'monospace' }} value={flags} onChange={(e) => setFlags(e.target.value)} placeholder="g" />
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="rx-text">{t({ bn: 'পরীক্ষার লেখা', en: 'Test text' })}</label>
        <textarea id="rx-text" style={inputStyle} value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      {result.valid ? (
        <Tiles items={[{ labelBn: 'মিল পাওয়া গেছে', labelEn: 'Matches', value: num(result.total) }]} />
      ) : (
        <div style={errorStyle} role="alert">{t({ bn: `প্যাটার্ন বা ফ্ল্যাগে ভুল আছে — বন্ধনী ও ফ্ল্যাগ (g i m s u y d v) মিলিয়ে দেখুন। (${result.error ?? ''})`, en: result.error ?? '' })}</div>
      )}
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle}>{t({ bn: 'মিলগুলো (⟦ ⟧ চিহ্নের ভেতরে)', en: 'Matches (inside ⟦ ⟧)' })}</label>
        <div style={{ ...outputStyle, whiteSpace: 'pre-wrap' }}>{highlighted || '—'}</div>
      </div>
      {result.valid && result.matches.length > 0 ? (
        <div style={{ marginTop: 12 }}>
          <label style={labelStyle}>{t({ bn: 'মিলের তালিকা', en: 'Match list' })}</label>
          <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.8 }}>
            {result.matches.slice(0, 20).map((m, i) => (
              <li key={i}><code>{m.match}</code> {t({ bn: 'অবস্থান', en: 'at' })} {num(m.index)}{m.groups.length > 0 && m.groups.some((g) => g !== '') ? ` — ${t({ bn: 'গ্রুপ', en: 'groups' })}: ${m.groups.join(', ')}` : ''}{Object.keys(m.namedGroups).length > 0 ? ` — ${Object.entries(m.namedGroups).map(([k, v]) => `${k}=${v}`).join(', ')}` : ''}</li>
            ))}
          </ul>
          {result.total > 20 ? <p style={noteStyle}>{t({ bn: `তালিকায় প্রথম ${num(20)}টি মিল দেখানো হয়েছে; মোট মিল ${num(result.total)}টি।`, en: `The list shows the first 20 matches; there are ${result.total} in total.` })}</p> : null}
          {result.truncated ? <p style={noteStyle}>{t({ bn: `মিল অনেক বেশি — প্রথম ${num(result.matches.length)}টি রাখা হয়েছে, তবে মোট সংখ্যা ঠিকই গোনা হয়েছে।`, en: `Very many matches — the first ${result.matches.length} are kept, but the total is counted exactly.` })}</p> : null}
        </div>
      ) : null}
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="rx-replace">{t({ bn: 'বদলে লিখুন (ঐচ্ছিক)', en: 'Replace with (optional)' })}</label>
        <input id="rx-replace" style={shortInputStyle} value={replacement} onChange={(e) => setReplacement(e.target.value)} />
        {result.valid && text !== '' ? <div style={{ ...resultStyle, wordBreak: 'break-word' }}>{replaced === '' ? '—' : replaced}</div> : null}
        {result.valid && replaced !== '' ? <ButtonRow><CopyButton text={replaced} labelBn="বদলানো লেখা কপি করুন" labelEn="Copy replaced text" /></ButtonRow> : null}
      </div>
      <ButtonRow>
        <CopyButton text={result.matches.map((m) => m.match).join('\n')} labelBn="মিলগুলো কপি করুন" labelEn="Copy matches" />
        <button type="button" style={buttonStyle} disabled={result.matches.length === 0} onClick={() => downloadBlob('regex-matches.txt', new Blob([result.matches.map((m) => m.match).join('\n')], { type: 'text/plain;charset=utf-8' }))}>{t({ bn: 'মিলের ফাইল নামান', en: 'Download matches' })}</button>
        <ExampleButton onLoad={() => { setPattern('\\d+'); setFlags('g'); setReplacement('#'); setText('Call 01712345678 or 01987654321'); }} />
        <ClearButton onClear={() => { setPattern(''); setFlags('g'); setText(''); setReplacement(''); }} disabled={pattern === '' && text === ''} />
      </ButtonRow>
      <p style={noteStyle}>{t({ bn: 'ভুল প্যাটার্ন লিখলে স্পষ্ট বার্তা দেখাবে। সীমা: খুব জটিল প্যাটার্ন লম্বা লেখায় ধীর হতে পারে — ছোট লেখা দিয়ে আগে পরীক্ষা করুন।', en: 'An invalid pattern shows a clear message. Limit: a very complex pattern can be slow on long text — test on a short sample first.' })}</p>
    </section>
  );
}
