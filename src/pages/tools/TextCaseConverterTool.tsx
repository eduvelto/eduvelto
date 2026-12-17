// Eduvelto — Text Case Converter tool UI (depth batch 3, slice B).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure logic lives in src/lib/tools/textCase.ts.
import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, CopyButton, ButtonRow, ClearButton, ExampleButton, inputStyle, labelStyle, cardStyle, buttonStyle, activeButtonStyle, noteStyle } from './toolUi';
import { convertTextCase, CASE_MODES, type CaseMode } from '../../lib/tools/textCase';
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

function downloadText(filename: string, text: string): void {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function TextCaseConverterTool() {
  const { t } = useLanguage();
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<CaseMode>('title');
  const [perLine, setPerLine] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const output = useMemo(() => convertTextCase(input, mode, { perLine }), [input, mode, perLine]);
  const counts = useMemo(() => countText(input), [input]);
  const hasBangla = /[\u0980-\u09FF]/.test(input);
  const modeLabel: Record<CaseMode, { bn: string; en: string }> = {
    upper: { bn: 'বড় হাতের', en: 'UPPER CASE' },
    lower: { bn: 'ছোট হাতের', en: 'lower case' },
    title: { bn: 'শিরোনাম (সব শব্দ)', en: 'Title Case' },
    'title-ap': { bn: 'শিরোনাম (AP ধরন)', en: 'Title Case (AP)' },
    sentence: { bn: 'বাক্য', en: 'Sentence case' },
    capitalized: { bn: 'প্রতিটি শব্দের প্রথম অক্ষর বড়', en: 'Capitalized Words' },
    toggle: { bn: 'উল্টো কেস', en: 'tOGGLE cASE' },
    camel: { bn: 'camelCase', en: 'camelCase' },
    pascal: { bn: 'PascalCase', en: 'PascalCase' },
    snake: { bn: 'snake_case', en: 'snake_case' },
    constant: { bn: 'CONSTANT_CASE', en: 'CONSTANT_CASE' },
    kebab: { bn: 'kebab-case', en: 'kebab-case' },
  };
  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="লেখার কেস কনভার্টার" titleEn="Text Case Converter" descBn="লেখাকে বড় হাতের, ছোট হাতের, শিরোনাম বা কোডের ধরনে বদলান।" descEn="Change text to upper case, lower case, title case or code styles." />
      <div>
        <label style={labelStyle} htmlFor="tc-input">{t({ bn: 'আপনার লেখা', en: 'Your text' })}</label>
        <textarea id="tc-input" style={inputStyle} value={input} onChange={(e) => setInput(e.target.value)} placeholder={t({ bn: 'এখানে লিখুন…', en: 'Type here…' })} />
      </div>
      <p style={noteStyle} aria-live="polite">
        {t({
          bn: `অক্ষর: ${counts.characters} · শব্দ: ${counts.words} · লাইন: ${counts.lines}`,
          en: `Characters: ${counts.characters} · Words: ${counts.words} · Lines: ${counts.lines}`,
        })}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }} role="group" aria-label={t({ bn: 'কেস', en: 'Case' })}>
        {CASE_MODES.map((m) => (
          <button key={m} type="button" style={mode === m ? activeButtonStyle : buttonStyle} aria-pressed={mode === m} onClick={() => setMode(m)}>
            {t(modeLabel[m])}
          </button>
        ))}
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, marginTop: 8, fontSize: 14, color: 'var(--heading)' }}>
        <input type="checkbox" checked={perLine} onChange={(e) => setPerLine(e.target.checked)} />
        {t({ bn: 'প্রতি লাইন আলাদাভাবে বদলান (লাইন ভাঙা থাকবে)', en: 'Convert each line separately (keep line breaks)' })}
      </label>
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="tc-output">{t({ bn: 'ফলাফল', en: 'Result' })}</label>
        <textarea id="tc-output" style={outputStyle} value={output} readOnly aria-readonly="true" />
      </div>
      {hasBangla && (mode === 'camel' || mode === 'pascal') ? (
        <p style={noteStyle}>{t({ bn: 'বাংলায় বড়-ছোট হাতের অক্ষর নেই, তাই camelCase/PascalCase-এ বাংলা শব্দগুলো ফাঁকা দিয়ে আলাদা রাখা হয় — জোড়া লাগানো হয় না। snake_case বা kebab-case-এ আন্ডারস্কোর/হাইফেন হয়।', en: 'Bangla has no capital letters, so in camelCase/PascalCase Bangla words stay space-separated instead of being glued together. snake_case and kebab-case use underscores/hyphens.' })}</p>
      ) : null}
      <ButtonRow>
        <CopyButton text={output} />
        <button type="button" style={buttonStyle} disabled={output === ''} onClick={() => downloadText('eduvelto-case.txt', output)}>
          {t({ bn: '.txt ডাউনলোড করুন', en: 'Download .txt' })}
        </button>
        <button type="button" style={buttonStyle} onClick={() => fileRef.current?.click()}>
          {t({ bn: '.txt ফাইল খুলুন', en: 'Load .txt file' })}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".txt,text/plain"
          aria-label={t({ bn: '.txt ফাইল বাছুন', en: 'Choose a .txt file' })}
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void file.text().then(setInput);
            e.target.value = '';
          }}
        />
        <button type="button" style={buttonStyle} disabled={output === ''} onClick={() => setInput(output)}>
          {t({ bn: 'ফলাফল আবার লেখা হিসেবে নিন', en: 'Use result as input' })}
        </button>
        <ExampleButton onLoad={() => setInput('the lord of the rings\nNASA launched it. i saw it!')} />
        <ClearButton onClear={() => setInput('')} disabled={input === ''} />
      </ButtonRow>
    </section>
  );
}
