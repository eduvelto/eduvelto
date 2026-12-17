// Eduvelto — Text Diff Checker tool UI.
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure logic lives in src/lib/tools/textDiff.ts — presentation only.
//
// Depth upgrade 17 Dec 2026 (slice B): word-level highlighting in
// changed lines, ignore-case / ignore-whitespace options, similarity
// percentage, swap, .txt file load for each side, copy/download diff.

import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, ButtonRow, ClearButton, ExampleButton, CopyButton, inputStyle, labelStyle, cardStyle, noteStyle, buttonStyle } from './toolUi';
import { lineDiff, diffRows, diffToText, type DiffOp } from '../../lib/tools/textDiff';

const MAX_FILE_BYTES = 1024 * 1024;

const outputStyle: CSSProperties = {
  width: '100%',
  minHeight: 160,
  maxHeight: 480,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
  fontFamily: 'inherit',
  overflowY: 'auto',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
};

const addStyle: CSSProperties = { background: '#dcfce7', color: '#14532d' };
const removeStyle: CSSProperties = { background: '#fee2e2', color: '#7f1d1d' };
const addWordStyle: CSSProperties = { background: '#86efac', color: '#14532d', fontWeight: 700, borderRadius: 3 };
const removeWordStyle: CSSProperties = { background: '#fca5a5', color: '#7f1d1d', fontWeight: 700, borderRadius: 3 };

function downloadText(filename: string, text: string): void {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function WordSpans({ ops, changedStyle }: { ops: DiffOp[]; changedStyle: CSSProperties }) {
  return (
    <>
      {ops.map((op, i) => (
        <span key={i} style={op.type === 'same' ? undefined : changedStyle}>{op.text}</span>
      ))}
    </>
  );
}

export function TextDiffCheckerTool() {
  const { t } = useLanguage();
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [fileError, setFileError] = useState('');
  const opts = useMemo(() => ({ ignoreCase, ignoreWhitespace }), [ignoreCase, ignoreWhitespace]);
  const diff = useMemo(() => lineDiff(a, b, opts), [a, b, opts]);
  const rows = useMemo(() => diffRows(diff, opts), [diff, opts]);
  const bothEmpty = a === '' && b === '';

  const loadFile = (setter: (text: string) => void) => async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setFileError(t({
        bn: 'ফাইলটি ১ MB-এর চেয়ে বড় — ছোট টেক্সট ফাইল দিন।',
        en: 'That file is larger than 1 MB — please choose a smaller text file.',
      }));
      return;
    }
    try {
      setter(await file.text());
      setFileError('');
    } catch {
      setFileError(t({ bn: 'ফাইলটি পড়া যায়নি।', en: 'That file could not be read.' }));
    }
  };

  const side = (
    id: string,
    labelBn: string,
    labelEn: string,
    value: string,
    setter: (text: string) => void,
    placeholderBn: string,
    placeholderEn: string,
  ) => (
    <div>
      <label style={labelStyle} htmlFor={id}>{t({ bn: labelBn, en: labelEn })}</label>
      <textarea id={id} style={inputStyle} value={value} onChange={(e) => setter(e.target.value)} placeholder={t({ bn: placeholderBn, en: placeholderEn })} />
      <label style={{ display: 'inline-block', marginTop: 8, fontSize: 14, color: 'var(--heading)' }}>
        {t({ bn: 'টেক্সট ফাইল থেকে নিন (.txt, .md)', en: 'Load from a text file (.txt, .md)' })}
        <input
          type="file"
          accept=".txt,.md,.csv,.json,text/plain"
          style={{ display: 'block', marginTop: 6, maxWidth: '100%', fontSize: 14 }}
          onChange={(e) => { void loadFile(setter)(e.target.files?.[0]); e.target.value = ''; }}
        />
      </label>
    </div>
  );

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="লেখার পার্থক্য পরীক্ষক" titleEn="Text Diff Checker" descBn="দুটি লেখার মধ্যে কী কী পার্থক্য আছে তা দেখুন — বদলে যাওয়া শব্দও আলাদা করে চিহ্নিত হয়।" descEn="See the differences between two pieces of text — changed words are highlighted too." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: 12 }}>
        {side('td-a', 'প্রথম লেখা', 'First text', a, setA, 'মূল লেখা…', 'Original text…')}
        {side('td-b', 'দ্বিতীয় লেখা', 'Second text', b, setB, 'তুলনা করার লেখা…', 'Text to compare…')}
      </div>
      {fileError ? <p role="alert" style={{ color: '#991b1b', fontSize: 14, marginTop: 8 }}>{fileError}</p> : null}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px', marginTop: 12, fontSize: 14, color: 'var(--heading)' }}>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', minHeight: 32 }}>
          <input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} />
          {t({ bn: 'বড়-ছোট হাতের পার্থক্য উপেক্ষা করুন', en: 'Ignore capital/small letters' })}
        </label>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', minHeight: 32 }}>
          <input type="checkbox" checked={ignoreWhitespace} onChange={(e) => setIgnoreWhitespace(e.target.checked)} />
          {t({ bn: 'ফাঁকা জায়গার পার্থক্য উপেক্ষা করুন', en: 'Ignore extra spaces' })}
        </label>
      </div>
      <Tiles items={[
        { labelBn: 'যোগ হয়েছে', labelEn: 'Added', value: String(diff.added) },
        { labelBn: 'সরানো হয়েছে', labelEn: 'Removed', value: String(diff.removed) },
        { labelBn: 'একই আছে', labelEn: 'Unchanged', value: String(diff.unchanged) },
        { labelBn: 'মিল', labelEn: 'Similarity', value: bothEmpty ? '—' : `${diff.similarity}%` },
      ]} />
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle}>{t({ bn: 'পার্থক্য', en: 'Differences' })}</label>
        <div style={outputStyle} role="status">
          {bothEmpty ? (
            <span style={{ color: 'var(--muted)' }}>{t({ bn: 'দুটি লেখা লিখলে পার্থক্য এখানে দেখাবে।', en: 'Type both texts to see the differences here.' })}</span>
          ) : diff.added === 0 && diff.removed === 0 ? (
            <span>{t({ bn: 'দুটি লেখা হুবহু একই — কোনো পার্থক্য নেই।', en: 'The two texts are identical — no differences.' })}</span>
          ) : (
            rows.map((row, i) => {
              if (row.kind === 'same') return <div key={i}>{'  '}{row.aText || ' '}</div>;
              if (row.kind === 'add') return <div key={i} style={addStyle}>{'+ '}{row.bText || ' '}</div>;
              if (row.kind === 'remove') return <div key={i} style={removeStyle}>{'− '}{row.aText || ' '}</div>;
              return (
                <div key={i}>
                  <div style={removeStyle}>{'− '}{row.aWords ? <WordSpans ops={row.aWords} changedStyle={removeWordStyle} /> : row.aText}</div>
                  <div style={addStyle}>{'+ '}{row.bWords ? <WordSpans ops={row.bWords} changedStyle={addWordStyle} /> : row.bText}</div>
                </div>
              );
            })
          )}
        </div>
      </div>
      <ButtonRow>
        <ExampleButton onLoad={() => { setA('আমি ঢাকা যাব\napple\nbanana\ncherry'); setB('আমি চট্টগ্রাম যাব\napple\nblueberry\ncherry\ndate'); }} />
        <button type="button" style={buttonStyle} disabled={bothEmpty} onClick={() => { setA(b); setB(a); }}>
          {t({ bn: 'দুটি লেখা অদলবদল করুন', en: 'Swap the two texts' })}
        </button>
        <CopyButton text={bothEmpty ? '' : diffToText(diff)} labelBn="পার্থক্য কপি করুন" labelEn="Copy diff" />
        <button type="button" style={buttonStyle} disabled={bothEmpty} onClick={() => downloadText('text-diff.txt', diffToText(diff))}>
          {t({ bn: 'পার্থক্য ডাউনলোড (.txt)', en: 'Download diff (.txt)' })}
        </button>
        <ClearButton onClear={() => { setA(''); setB(''); setFileError(''); }} disabled={bothEmpty} />
      </ButtonRow>
      <p style={noteStyle}>{t({ bn: 'সবুজ = যোগ হয়েছে, লাল = সরানো হয়েছে; বদলে যাওয়া লাইনে ঠিক কোন শব্দ বদলেছে তাও গাঢ় করে দেখানো হয়। তুলনা লাইন ধরে লাইন করা হয়।', en: 'Green = added, red = removed; inside a changed line the exact words that changed are highlighted more strongly. Comparison is line by line.' })}</p>
    </section>
  );
}
