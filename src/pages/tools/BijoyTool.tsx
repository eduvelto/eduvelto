// Eduvelto — Bijoy <-> Unicode converter tool UIs (100-Tools Project, Phase 2, Wave 3).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure conversion lives in src/lib/tools/bijoy.ts: bijoyToUnicode /
// unicodeToBijoy (longest-match tokeniser + reorder pass). Both slugs
// share this one component; the two zero-prop wrappers below are what
// the registry takes (one per slug).

import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { bijoyToUnicode, unicodeToBijoy } from '../../lib/tools/bijoy';

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 120,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
  fontFamily: 'inherit',
  resize: 'vertical',
};

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--heading)',
  marginBottom: 6,
};

const cardStyle: CSSProperties = {
  marginTop: 16,
  padding: '18px 16px',
};

const buttonStyle: CSSProperties = {
  minHeight: 44,
  padding: '10px 16px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  background: 'var(--surface)',
  color: 'var(--heading)',
  cursor: 'pointer',
};

const activeButtonStyle: CSSProperties = {
  ...buttonStyle,
  background: 'var(--teal-soft)',
  fontWeight: 700,
};

const noteStyle: CSSProperties = {
  margin: '10px 0 0',
  fontSize: 13,
  color: 'var(--muted)',
};

export type BijoyDirection = 'toUnicode' | 'toBijoy';

function toUnicodeSwap(d: BijoyDirection): BijoyDirection {
  return d === 'toUnicode' ? 'toBijoy' : 'toUnicode';
}

export function BijoyTool({ initialDirection }: { initialDirection: BijoyDirection }) {
  const { t } = useLanguage();
  const [direction, setDirection] = useState<BijoyDirection>(initialDirection);
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [convertDigits, setConvertDigits] = useState(true);
  const [fileError, setFileError] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const output = useMemo(() => {
    if (input === '') return '';
    try {
      return direction === 'toUnicode'
        ? bijoyToUnicode(input, { convertDigits })
        : unicodeToBijoy(input, { convertDigits });
    } catch {
      return '';
    }
  }, [input, direction, convertDigits]);

  const countWords = (text: string) =>
    text.trim() === '' ? 0 : text.trim().split(/\s+/).length;

  const swap = () => {
    setDirection(toUnicodeSwap(direction));
    setInput(output);
    setCopied(false);
  };

  const loadFile = async (file: File | undefined) => {
    if (!file) return;
    // A multi-MB binary picked by mistake would freeze the tab in
    // the textarea + converter; text files for conversion are far
    // smaller than this (phase2 fix, 18 Dec 2026).
    if (file.size > 5 * 1024 * 1024) {
      setFileError(true);
      return;
    }
    try {
      setInput(await file.text());
      setFileError(false);
    } catch {
      setFileError(true);
    }
  };

  const downloadOutput = () => {
    if (output === '') return;
    const url = URL.createObjectURL(new Blob([output], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = toUnicode ? 'unicode.txt' : 'bijoy.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Revoking immediately can cancel the download in some
    // browsers before it reads the blob (phase2 fix).
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const copyOutput = async () => {
    if (output === '') return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(output);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      setCopied(false);
    }
  };

  const toUnicode = direction === 'toUnicode';
  const inputLabel = toUnicode
    ? t({ bn: 'বিজয় লেখা', en: 'Bijoy text' })
    : t({ bn: 'ইউনিকোড লেখা', en: 'Unicode text' });
  const outputLabel = toUnicode
    ? t({ bn: 'ইউনিকোড লেখা', en: 'Unicode text' })
    : t({ bn: 'বিজয় লেখা', en: 'Bijoy text' });

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="bijoy-title">
      <h2 id="bijoy-title" style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 4px' }}>
        {t({ bn: 'বিজয় ↔ ইউনিকোড কনভার্টার', en: 'Bijoy ↔ Unicode Converter' })}
      </h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 14px' }}>
        {t({
          bn: 'পুরনো বিজয় ফন্টের বাংলা লেখা ইউনিকোডে — বা ইউনিকোড বাংলা বিজয়ে — রূপান্তর করুন।',
          en: 'Convert old Bijoy-font Bangla text to Unicode — or Unicode Bangla to Bijoy.',
        })}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }} role="group" aria-label={t({ bn: 'রূপান্তরের দিক', en: 'Conversion direction' })}>
        <button
          type="button"
          style={toUnicode ? activeButtonStyle : buttonStyle}
          aria-pressed={toUnicode}
          onClick={() => setDirection('toUnicode')}
        >
          {t({ bn: 'বিজয় → ইউনিকোড', en: 'Bijoy → Unicode' })}
        </button>
        <button
          type="button"
          style={!toUnicode ? activeButtonStyle : buttonStyle}
          aria-pressed={!toUnicode}
          onClick={() => setDirection('toBijoy')}
        >
          {t({ bn: 'ইউনিকোড → বিজয়', en: 'Unicode → Bijoy' })}
        </button>
      </div>
      <div>
        <label style={labelStyle} htmlFor="bijoy-input">
          {inputLabel}
        </label>
        <textarea
          id="bijoy-input"
          style={inputStyle}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            toUnicode
              ? 'Avwg'
              : t({ bn: 'ইউনিকোড বাংলা লিখুন', en: 'Type Unicode Bangla' })
          }
        />
      </div>
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="bijoy-output">
          {outputLabel}
        </label>
        <textarea id="bijoy-output" style={inputStyle} value={output} readOnly aria-readonly="true" />
      </div>
      <p style={noteStyle} role="status">
        {t({
          bn: `ইনপুট: ${[...input].length} অক্ষর, ${countWords(input)} শব্দ · ফল: ${[...output].length} অক্ষর, ${countWords(output)} শব্দ`,
          en: `Input: ${[...input].length} characters, ${countWords(input)} words · Result: ${[...output].length} characters, ${countWords(output)} words`,
        })}
      </p>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, fontSize: 14, color: 'var(--heading)', minHeight: 44 }}>
        <input
          type="checkbox"
          checked={convertDigits}
          onChange={(e) => setConvertDigits(e.target.checked)}
          style={{ width: 20, height: 20 }}
        />
        {toUnicode
          ? t({ bn: 'সংখ্যাও বাংলা সংখ্যায় বদলান (2026 → ২০২৬)', en: 'Also convert digits to Bangla digits (2026 → ২০২৬)' })
          : t({ bn: 'বাংলা সংখ্যাও ইংরেজি সংখ্যায় বদলান (২০২৬ → 2026)', en: 'Also convert Bangla digits to English digits (২০২৬ → 2026)' })}
      </label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        <button type="button" style={buttonStyle} onClick={swap} disabled={output === ''}>
          {t({ bn: 'দিক বদলে ফল ইনপুটে নিন', en: 'Swap direction, use result as input' })}
        </button>
        <button type="button" style={buttonStyle} onClick={() => fileRef.current?.click()}>
          {t({ bn: '.txt ফাইল থেকে লেখা নিন', en: 'Load text from a .txt file' })}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".txt,text/plain"
          aria-label={t({ bn: '.txt ফাইল বাছুন', en: 'Choose a .txt file' })}
          style={{ display: 'none' }}
          onChange={(e) => void loadFile(e.target.files?.[0])}
        />
        <button type="button" style={buttonStyle} onClick={downloadOutput} disabled={output === ''}>
          {t({ bn: 'ফল .txt ডাউনলোড করুন', en: 'Download result as .txt' })}
        </button>
        <button type="button" style={buttonStyle} onClick={copyOutput} disabled={output === ''}>
          {copied
            ? t({ bn: 'কপি হয়েছে', en: 'Copied' })
            : t({ bn: 'ফল কপি করুন', en: 'Copy result' })}
        </button>
        <button
          type="button"
          style={buttonStyle}
          onClick={() => {
            setInput('');
            setCopied(false);
          }}
          disabled={input === ''}
        >
          {t({ bn: 'মুছুন', en: 'Clear' })}
        </button>
      </div>
      <p style={noteStyle} role="status">
        {toUnicode
          ? t({
              bn: 'উদাহরণ: Avwg লিখলে আমি হবে।',
              en: 'Example: typing Avwg gives আমি.',
            })
          : t({
              bn: 'উদাহরণ: আমি লিখলে Avwg হবে।',
              en: 'Example: typing আমি gives Avwg.',
            })}
      </p>
      <p style={noteStyle}>
        {toUnicode
          ? t({
              bn: 'খেয়াল করুন: বিজয় লেখায় ইংরেজি অক্ষরই বাংলা অক্ষরের কোড, তাই মিশ্র লেখার ইংরেজি শব্দও বদলে যাবে (যেমন Hello)। যেসব চিহ্নের বিজয় মিল নেই, সেগুলো যেমন আছে তেমনই থাকবে।',
              en: 'Note: in Bijoy text the Latin letters are the Bangla glyph codes, so English words in mixed text will convert too (for example Hello). Symbols with no Bijoy match stay unchanged.',
            })
          : t({
              bn: 'খেয়াল করুন: ইংরেজি শব্দ ও যেসব চিহ্নের বিজয় মিল নেই, সেগুলো যেমন আছে তেমনই থাকবে। বদলানো লেখা দেখতে SutonnyMJ-এর মতো বিজয় ফন্ট লাগবে।',
              en: 'Note: English words and symbols with no Bijoy match stay unchanged. The converted text needs a Bijoy font such as SutonnyMJ to display.',
            })}
      </p>
      {fileError ? (
        <p style={{ ...noteStyle, color: '#b3261e' }} role="alert">
          {t({ bn: 'ফাইলটি পড়া যায়নি — ৫ MB-এর ছোট .txt ফাইল বেছে আবার চেষ্টা করুন।', en: 'That file could not be read — choose a .txt file under 5 MB and try again.' })}
        </p>
      ) : null}
    </section>
  );
}

/** Zero-prop wrapper for the `bijoy-to-unicode-converter` slug. */
export function BijoyToUnicodeTool() {
  return <BijoyTool initialDirection="toUnicode" />;
}

/** Zero-prop wrapper for the `unicode-to-bijoy-converter` slug. */
export function UnicodeToBijoyTool() {
  return <BijoyTool initialDirection="toBijoy" />;
}
