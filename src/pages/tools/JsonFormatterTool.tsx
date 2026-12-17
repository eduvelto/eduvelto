// Eduvelto — JSON Formatter tool UI.
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure logic lives in src/lib/tools/jsonFormatter.ts — presentation only.
//
// Depth upgrade 17 Dec 2026 (slice B): live error with line/column,
// duplicate-key warning, structure statistics, tab indent, .json
// file load and download.

import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, CopyButton, ButtonRow, ClearButton, ExampleButton, inputStyle, labelStyle, cardStyle, noteStyle, buttonStyle, activeButtonStyle } from './toolUi';
import { validateJson, formatJson, minifyJson, sortJsonKeys, jsonStats, findDuplicateKeys } from '../../lib/tools/jsonFormatter';

const MAX_FILE_BYTES = 2 * 1024 * 1024;

const selectStyle: CSSProperties = {
  minHeight: 44,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
};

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
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  resize: 'vertical',
};

const errorStyle: CSSProperties = {
  marginTop: 12,
  padding: '10px 12px',
  borderRadius: 8,
  background: '#fef2f2',
  color: '#991b1b',
  fontSize: 14,
  overflowWrap: 'anywhere',
};

const warnStyle: CSSProperties = {
  marginTop: 12,
  padding: '10px 12px',
  borderRadius: 8,
  background: '#fef9c3',
  color: '#713f12',
  fontSize: 14,
  overflowWrap: 'anywhere',
};

function downloadText(filename: string, text: string): void {
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type Mode = 'format' | 'minify' | 'sort';

export function JsonFormatterTool() {
  const { t } = useLanguage();
  const [input, setInput] = useState('');
  const [indent, setIndent] = useState<string>('2');
  const [mode, setMode] = useState<Mode>('format');
  const [fileError, setFileError] = useState('');
  const indentValue: number | string = indent === 'tab' ? '\t' : Number(indent);
  const check = useMemo(() => validateJson(input), [input]);
  const stats = useMemo(() => (check.valid ? jsonStats(input) : null), [input, check.valid]);
  const duplicates = useMemo(() => (check.valid ? findDuplicateKeys(input) : []), [input, check.valid]);
  const output = useMemo(() => {
    if (!check.valid) return '';
    try {
      return mode === 'minify' ? minifyJson(input) : mode === 'sort' ? sortJsonKeys(input, indentValue) : formatJson(input, indentValue);
    } catch {
      return '';
    }
  }, [input, indentValue, mode, check.valid]);

  const loadFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setFileError(t({
        bn: 'ফাইলটি ২ MB-এর চেয়ে বড় — ছোট JSON ফাইল দিন।',
        en: 'That file is larger than 2 MB — please choose a smaller JSON file.',
      }));
      return;
    }
    try {
      setInput(await file.text());
      setFileError('');
    } catch {
      setFileError(t({ bn: 'ফাইলটি পড়া যায়নি।', en: 'That file could not be read.' }));
    }
  };

  const rootLabel = stats
    ? t({
        bn: { object: 'অবজেক্ট', array: 'অ্যারে', string: 'লেখা', number: 'সংখ্যা', boolean: 'বুলিয়ান', null: 'null' }[stats.rootType],
        en: stats.rootType,
      })
    : '';

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="জেসন ফরম্যাটার" titleEn="JSON Formatter" descBn="JSON ডেটা সাজিয়ে দেখুন ও যাচাই করুন — ভুল থাকলে লাইন ও কলামসহ দেখায়।" descEn="Format and validate JSON data — errors are shown with their line and column." />
      <div>
        <label style={labelStyle} htmlFor="jf-input">{t({ bn: 'JSON লিখুন বা পেস্ট করুন', en: 'Paste or type JSON' })}</label>
        <textarea id="jf-input" style={{ ...inputStyle, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }} value={input} onChange={(e) => setInput(e.target.value)} placeholder='{"name": "Mizan", "age": 22}' spellCheck={false} />
        <label style={{ display: 'inline-block', marginTop: 8, fontSize: 14, color: 'var(--heading)' }}>
          {t({ bn: 'JSON ফাইল থেকে নিন (.json)', en: 'Load from a JSON file (.json)' })}
          <input
            type="file"
            accept=".json,application/json,text/plain"
            style={{ display: 'block', marginTop: 6, maxWidth: '100%', fontSize: 14 }}
            onChange={(e) => { void loadFile(e.target.files?.[0]); e.target.value = ''; }}
          />
        </label>
      </div>
      {fileError ? <p role="alert" style={{ color: '#991b1b', fontSize: 14, marginTop: 8 }}>{fileError}</p> : null}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
        <button type="button" style={mode === 'format' ? activeButtonStyle : buttonStyle} aria-pressed={mode === 'format'} onClick={() => setMode('format')}>{t({ bn: 'সাজান', en: 'Format' })}</button>
        <button type="button" style={mode === 'minify' ? activeButtonStyle : buttonStyle} aria-pressed={mode === 'minify'} onClick={() => setMode('minify')}>{t({ bn: 'ছোট করুন', en: 'Minify' })}</button>
        <button type="button" style={mode === 'sort' ? activeButtonStyle : buttonStyle} aria-pressed={mode === 'sort'} onClick={() => setMode('sort')}>{t({ bn: 'কি সাজান', en: 'Sort keys' })}</button>
        <label style={{ fontSize: 14, color: 'var(--heading)' }}>{t({ bn: 'ইনডেন্ট', en: 'Indent' })}
          <select style={{ ...selectStyle, marginLeft: 6 }} value={indent} onChange={(e) => setIndent(e.target.value)}>
            <option value="2">2</option>
            <option value="4">4</option>
            <option value="tab">{t({ bn: 'ট্যাব', en: 'Tab' })}</option>
          </select>
        </label>
        <span role="status" style={{ fontSize: 14, fontWeight: 700, color: input.trim() === '' ? 'var(--muted)' : check.valid ? '#166534' : '#991b1b' }}>
          {input.trim() === '' ? '' : check.valid ? t({ bn: 'সঠিক JSON', en: 'Valid JSON' }) : t({ bn: 'ভুল JSON', en: 'Invalid JSON' })}
        </span>
      </div>
      {input.trim() !== '' && !check.valid ? (
        <div style={errorStyle} role="alert">
          {check.line !== undefined
            ? t({
                bn: `ভুল আছে — লাইন ${check.line}, কলাম ${check.column}। ওই জায়গার আশপাশে কমা, বন্ধনী বা উদ্ধৃতি চিহ্ন মিলিয়ে দেখুন।`,
                en: `There is an error at line ${check.line}, column ${check.column}. Check the commas, brackets and quotes around that spot.`,
              })
            : t({ bn: 'JSON-টি সঠিক নয় — কমা, বন্ধনী ও উদ্ধৃতি চিহ্ন মিলিয়ে দেখুন।', en: 'This is not valid JSON — check the commas, brackets and quotes.' })}
        </div>
      ) : null}
      {duplicates.length > 0 ? (
        <div style={warnStyle} role="status">
          {t({
            bn: `সতর্কতা: একই অবজেক্টে এই কি একাধিকবার আছে — ${duplicates.join(', ')}। JSON পড়ার সময় শুধু শেষ মানটি থাকে, আগের মান হারিয়ে যায়।`,
            en: `Warning: these keys appear more than once in the same object — ${duplicates.join(', ')}. When JSON is read, only the last value is kept and the earlier one is lost.`,
          })}
        </div>
      ) : null}
      {stats ? (
        <Tiles items={[
          { labelBn: 'মূল ধরন', labelEn: 'Root type', value: rootLabel },
          { labelBn: 'মোট কি', labelEn: 'Total keys', value: String(stats.keys) },
          { labelBn: 'সর্বোচ্চ গভীরতা', labelEn: 'Max depth', value: String(stats.maxDepth) },
          { labelBn: 'আকার', labelEn: 'Size', value: stats.bytes < 1024 ? `${stats.bytes} B` : `${(stats.bytes / 1024).toFixed(1)} KB` },
        ]} />
      ) : null}
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="jf-output">{t({ bn: 'ফলাফল', en: 'Result' })}</label>
        <textarea id="jf-output" style={outputStyle} value={output} readOnly aria-readonly="true" spellCheck={false} />
      </div>
      <ButtonRow>
        <CopyButton text={output} />
        <button type="button" style={buttonStyle} disabled={output === ''} onClick={() => downloadText('formatted.json', output)}>
          {t({ bn: 'ডাউনলোড (.json)', en: 'Download (.json)' })}
        </button>
        <ExampleButton onLoad={() => { setInput('{"name":"Mizan","city":"Dhaka","skills":["teaching","video"]}'); setMode('format'); }} />
        <ClearButton onClear={() => { setInput(''); setFileError(''); }} disabled={input === ''} />
      </ButtonRow>
      <p style={noteStyle}>{t({ bn: 'কি সাজালে প্রতিটি অবজেক্টের কি বর্ণের ক্রমে আসে — দুটি JSON ফাইল মেলাতে এটি কাজে লাগে।', en: 'Sorting keys puts every object’s keys in alphabetical order — handy for comparing two JSON files.' })}</p>
    </section>
  );
}
