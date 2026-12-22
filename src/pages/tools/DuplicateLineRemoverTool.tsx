// Eduvelto — Duplicate Line Remover tool UI.
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure logic lives in src/lib/tools — this file is presentation only.

import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, CopyButton, Tiles, ButtonRow, ClearButton, ExampleButton, inputStyle, labelStyle, cardStyle, buttonStyle } from './toolUi';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';
import { removeDuplicateLines } from '../../lib/tools/duplicateLines';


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

const download = (name: string, text: string) => downloadBlob(name, new Blob([text], { type: 'text/plain;charset=utf-8' }));

export function DuplicateLineRemoverTool() {
  const { t, lang } = useLanguage();
  const num = (n: number) => (lang === 'bn' ? toBanglaDigits(n) : String(n));
  const [input, setInput] = useState('');
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [sort, setSort] = useState(false);
  const [trimLines, setTrimLines] = useState(true);
  const [removeBlank, setRemoveBlank] = useState(false);
  const result = useMemo(() => removeDuplicateLines(input, { ignoreCase, sort, trimLines, removeBlankLines: removeBlank }), [input, ignoreCase, sort, trimLines, removeBlank]);
  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="ডুপ্লিকেট লাইন রিমুভার" titleEn="Duplicate Line Remover" descBn="লেখা থেকে একই লাইন বারবার থাকলে তা সরিয়ে লাইন সাজান।" descEn="Remove repeated lines from a text and sort the remaining lines." />
      <div>
        <label style={labelStyle} htmlFor="dl-input">{t({ bn: 'আপনার লেখা (প্রতি লাইনে একটি)', en: 'Your text (one item per line)' })}</label>
        <textarea id="dl-input" style={inputStyle} value={input} onChange={(e) => setInput(e.target.value)} placeholder={t({ bn: 'প্রতি লাইনে একটি করে লিখুন — যেমন apple, banana, apple', en: 'One item per line — e.g. apple, banana, apple' })} />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 12 }}>
        <label style={{ fontSize: 15 }}><input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} /> {t({ bn: 'বড়/ছোট হাতের পার্থক্য উপেক্ষা করুন', en: 'Ignore upper/lower case' })}</label>
        <label style={{ fontSize: 15 }}><input type="checkbox" checked={sort} onChange={(e) => setSort(e.target.checked)} /> {t({ bn: 'লাইন সাজান (A–Z)', en: 'Sort lines (A–Z)' })}</label>
        <label style={{ fontSize: 15 }}><input type="checkbox" checked={trimLines} onChange={(e) => setTrimLines(e.target.checked)} /> {t({ bn: 'লাইনের দুই পাশের ফাঁকা জায়গা ছাঁটুন', en: 'Trim spaces at line ends' })}</label>
        <label style={{ fontSize: 15 }}><input type="checkbox" checked={removeBlank} onChange={(e) => setRemoveBlank(e.target.checked)} /> {t({ bn: 'ফাঁকা লাইন সরান', en: 'Remove blank lines' })}</label>
      </div>
      <Tiles items={[
        { labelBn: 'মোট লাইন', labelEn: 'Total lines', value: num(result.originalCount) },
        { labelBn: 'অনন্য লাইন', labelEn: 'Unique lines', value: num(result.uniqueCount) },
        { labelBn: 'সরানো হয়েছে', labelEn: 'Removed', value: num(result.removed) },
      ]} />
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="dl-output">{t({ bn: 'ফলাফল', en: 'Result' })}</label>
        <textarea id="dl-output" style={outputStyle} value={result.result} readOnly aria-readonly="true" />
      </div>
      <ButtonRow>
        <CopyButton text={result.result} disabled={result.result === ''} />
        <button type="button" style={buttonStyle} disabled={result.result === ''} onClick={() => download('eduvelto-unique-lines.txt', result.result)}>{t({ bn: 'ডাউনলোড (.txt)', en: 'Download (.txt)' })}</button>
        <ExampleButton onLoad={() => setInput('apple\nbanana\napple\norange\nbanana\nmango')} />
        <ClearButton onClear={() => setInput('')} disabled={input === ''} />
      </ButtonRow>
    </section>
  );
}
