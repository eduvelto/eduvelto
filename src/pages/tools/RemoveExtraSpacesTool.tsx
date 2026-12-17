// Eduvelto — Remove Extra Spaces tool UI.
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure logic lives in src/lib/tools — this file is presentation only.

import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, CopyButton, Tiles, ButtonRow, ClearButton, ExampleButton, inputStyle, labelStyle, cardStyle, buttonStyle, noteStyle } from './toolUi';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';
import { cleanExtraSpaces } from '../../lib/tools/removeExtraSpaces';
import { countText } from '../../lib/tools/textUtils';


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

export function RemoveExtraSpacesTool() {
  const { t, lang } = useLanguage();
  const num = (n: number) => (lang === 'bn' ? toBanglaDigits(n) : String(n));
  const [input, setInput] = useState('');
  const [removeBlank, setRemoveBlank] = useState(false);
  const output = useMemo(() => cleanExtraSpaces(input, removeBlank), [input, removeBlank]);
  const before = useMemo(() => countText(input), [input]);
  const after = useMemo(() => countText(output), [output]);
  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="অতিরিক্ত ফাঁকা জায়গা সরান" titleEn="Remove Extra Spaces" descBn="লেখার অতিরিক্ত ফাঁকা জায়গা ও খালি লাইন সরিয়ে লেখা পরিষ্কার করুন।" descEn="Clean up text by removing extra spaces and blank lines." />
      <div>
        <label style={labelStyle} htmlFor="rs-input">{t({ bn: 'আপনার লেখা', en: 'Your text' })}</label>
        <textarea id="rs-input" style={inputStyle} value={input} onChange={(e) => setInput(e.target.value)} placeholder={t({ bn: 'এখানে লিখুন…', en: 'Type here…' })} />
      </div>
      <div style={{ marginTop: 12 }}>
        <label style={{ fontSize: 15 }}><input type="checkbox" checked={removeBlank} onChange={(e) => setRemoveBlank(e.target.checked)} /> {t({ bn: 'খালি লাইনও সরান', en: 'Also remove blank lines' })}</label>
      </div>
      <Tiles items={[
        { labelBn: 'আগে অক্ষর', labelEn: 'Chars before', value: num(before.characters) },
        { labelBn: 'পরে অক্ষর', labelEn: 'Chars after', value: num(after.characters) },
        { labelBn: 'সরানো হয়েছে', labelEn: 'Removed', value: num(Math.max(0, before.characters - after.characters)) },
      ]} />
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="rs-output">{t({ bn: 'পরিষ্কার লেখা', en: 'Cleaned text' })}</label>
        <textarea id="rs-output" style={outputStyle} value={output} readOnly aria-readonly="true" />
      </div>
      <ButtonRow>
        <CopyButton text={output} disabled={output === ''} />
        <button type="button" style={buttonStyle} disabled={output === ''} onClick={() => download('eduvelto-cleaned.txt', output)}>{t({ bn: 'ডাউনলোড (.txt)', en: 'Download (.txt)' })}</button>
        <ExampleButton onLoad={() => setInput('Hello    world!\n\n\nThis   is   a    test.\n\nGoodbye.')} />
        <ClearButton onClear={() => setInput('')} disabled={input === ''} />
      </ButtonRow>
      <p style={noteStyle}>{t({ bn: 'কপি করা লেখার নন-ব্রেকিং স্পেসসহ সব ধরনের বাড়তি ফাঁকা জায়গা একটি স্পেসে বদলে যায়; লাইনের শুরু-শেষের ফাঁকা জায়গা চলে যায়।', en: 'All kinds of extra space, including non-breaking spaces from copied text, become one space; spaces at line ends are removed.' })}</p>
    </section>
  );
}
