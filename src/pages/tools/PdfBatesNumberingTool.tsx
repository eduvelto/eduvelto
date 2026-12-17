// Eduvelto — Bates Numbering tool UI (6 Dec 2026, PDF batch final edit quintet).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: stampBatesNumbers() in src/lib/tools/pdfBatesNumbering.ts
// (pdf-lib, Helvetica — Latin letters only; non-Latin prefix/suffix
// becomes '?' and the UI warns). Numbering is continuous across
// files, in list order; each file downloads with "-bates" in its
// name; the result gives the first and last number on each file
// (production log).
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout } from './PdfBatchLayout';
import { visuallyHiddenStyle } from './toolPageShell';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import {
  stampBatesNumbers,
  type BatesFileResult,
  type StampPosition,
} from '../../lib/tools/pdfBatesNumbering';
import { downloadBlob, formatFileSize, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { localizePdfError } from '../../lib/tools/pdfErrorText';
import { latinSafeText } from '../../lib/tools/pdfPageOps';

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const optionLabelStyle: CSSProperties = {
  display: 'block',
  margin: '12px 0 4px',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--tool-primary, #0a3d2c)',
};

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
};

const smallButtonStyle: CSSProperties = {
  minHeight: 36,
  padding: '0 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 14,
};

const warningStyle: CSSProperties = {
  margin: '8px 0 0',
  fontSize: 14,
  lineHeight: 1.6,
  color: '#8a6d1b',
};

const POSITION_LABELS: Record<StampPosition, { bn: string; en: string }> = {
  'top-left': { bn: 'উপরে বামে', en: 'Top left' },
  'top-center': { bn: 'উপরে মাঝখানে', en: 'Top centre' },
  'top-right': { bn: 'উপরে ডানে', en: 'Top right' },
  'bottom-left': { bn: 'নিচে বামে', en: 'Bottom left' },
  'bottom-center': { bn: 'নিচে মাঝখানে', en: 'Bottom centre' },
  'bottom-right': { bn: 'নিচে ডানে', en: 'Bottom right' },
};

interface BatesFileItem {
  file: File;
  pages: number;
}

export function PdfBatesNumberingTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<BatesFileItem[]>([]);
  const [prefix, setPrefix] = useState('SMITH');
  const [firstNumberText, setFirstNumberText] = useState('1');
  const [digitsText, setDigitsText] = useState('6');
  const [suffix, setSuffix] = useState('');
  const [position, setPosition] = useState<StampPosition>('bottom-right');
  const [fontSizeText, setFontSizeText] = useState('12');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [results, setResults] = useState<BatesFileResult[]>([]);
  // Snapshot of the settings the results were stamped with, so editing
  // the options afterwards cannot relabel the production log.
  const [resultStamp, setResultStamp] = useState<{ prefix: string; digits: number; suffix: string } | null>(null);
  const [hadNonLatin, setHadNonLatin] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResults([]);
    setResultStamp(null);
    setHadNonLatin(false);
    setProgress('');
  }

  const addFilesRef = useRef<(list: FileList | File[] | null) => Promise<void>>(async () => {});
  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        e.preventDefault();
        void addFilesRef.current(Array.from(files));
      }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  async function addFiles(list: FileList | File[] | null): Promise<void> {
    const picked = list ? Array.from(list as File[]) : [];
    if (picked.length === 0) return;
    clearResults();
    const tooBig = picked.find((f) => f.size > 50 * 1024 * 1024);
    if (tooBig) {
      setError(t({ bn: 'একটি ফাইল ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'One file is over 50 MB — choose a smaller file.' }));
      return;
    }
    for (const selected of picked) {
      try {
        const pages = await getPdfPageCount(selected);
        setFiles((prev) => [...prev, { file: selected, pages }]);
      } catch {
        setError(
          t({
            bn: `“${selected.name}” পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।`,
            en: `Could not read “${selected.name}” — check it is a valid PDF. If it is password-protected, unlock it first.`,
          }),
        );
      }
    }
  }

  addFilesRef.current = addFiles;

  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const a = await makeSamplePdf(3);
      const b = await makeSamplePdf(2);
      const fileA = new File([await a.arrayBuffer()], 'sample-a.pdf', { type: 'application/pdf' });
      const fileB = new File([await b.arrayBuffer()], 'sample-b.pdf', { type: 'application/pdf' });
      setFiles([
        { file: fileA, pages: 3 },
        { file: fileB, pages: 2 },
      ]);
      setDone(t({ bn: 'নমুনা ফাইল তৈরি হয়েছে — ৩ পাতা + ২ পাতা, এই ক্রমেই নম্বর বসবে।', en: 'Sample files created — 3 pages + 2 pages; numbering follows this order.' }));
    } catch {
      setError(t({ bn: 'নমুনা ফাইল বানানো যায়নি।', en: 'Could not create the sample files.' }));
    }
  }

  function moveFile(index: number, direction: -1 | 1): void {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    clearResults();
  }

  function removeFile(index: number): void {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    clearResults();
  }

  function removeFiles(): void {
    setFiles([]);
    clearResults();
  }

  const prefixHasNonLatin = latinSafeText(prefix) !== prefix;
  const suffixHasNonLatin = latinSafeText(suffix) !== suffix;
  const firstNumber = parseLocalizedNumber(firstNumberText);
  const digits = parseLocalizedNumber(digitsText);
  const fontSize = parseLocalizedNumber(fontSizeText);
  const exampleNumber =
    firstNumber !== null && digits !== null && digits >= 1 && digits <= 12
      ? `${prefix}${String(Math.max(0, Math.trunc(firstNumber))).padStart(digits, '0')}${suffix}`
      : `${prefix}…${suffix}`;

  async function handleStamp(): Promise<void> {
    if (files.length === 0) return;
    clearResults();
    if (
      firstNumber === null ||
      !Number.isInteger(firstNumber) ||
      firstNumber < 0 ||
      digits === null ||
      !Number.isInteger(digits) ||
      digits < 1 ||
      digits > 12 ||
      fontSize === null ||
      fontSize < 6 ||
      fontSize > 24
    ) {
      setError(
        t({
          bn: 'সেটিংস ঠিক করুন — প্রথম নম্বর পুরো সংখ্যা (০ বা বেশি), অঙ্ক ১–১২, অক্ষরের আকার ৬–২৪ পয়েন্ট (বাংলা সংখ্যাও চলবে)।',
          en: 'Check the settings — whole first number (0 or more), 1–12 digits, text size 6–24 pt (Bangla digits work too).',
        }),
      );
      return;
    }
    setBusy(true);
    try {
      setProgress(t({ bn: `নম্বর বসানো হচ্ছে…`, en: `Stamping numbers…` }));
      const out = await stampBatesNumbers(
        files.map((f) => ({ blob: f.file, name: f.file.name })),
        { prefix, firstNumber, digits, suffix, position, fontSize },
      );
      setProgress('');
      setResults(out.files);
      setResultStamp({ prefix, digits, suffix });
      setHadNonLatin(out.hadNonLatin);
      setDone(
        t({
          bn: `${out.totalPages} পাতায় বেটস নম্বর বসানো হয়েছে — ${out.files.length} ফাইলে। নিচে প্রতিটি ফাইল আলাদা করে ডাউনলোড করুন।`,
          en: `Bates numbers stamped on ${out.totalPages} page(s) across ${out.files.length} file(s). Download each file separately below.`,
        }),
      );
    } catch (e) {
      setProgress('');
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="বেটস নম্বর বসান" titleEn="Bates Numbering" descBn="প্রতিটি পাতায় ধারাবাহিক নম্বর ছাপুন — আইনি নথি ও প্রমাণের সেট সাজানোর জন্য, একাধিক ফাইলে একটানা।" descEn="Stamp sequential numbers on every page — for legal productions and evidence sets, continuing across several files." />
      <PdfBatchLayout
        hasFile={files.length > 0}
        onRemoveFiles={removeFiles}
        onRun={() => void handleStamp()}
        runDisabled={files.length === 0}
        busy={busy}
        runLabelBn="বেটস নম্বর বসান"
        runLabelEn="Stamp Bates numbers"
        busyLabelBn="বসানো হচ্ছে…"
        busyLabelEn="Stamping…"
        noteBn="নম্বর ফাইলের তালিকার ক্রমে বসে — উপরে-নিচে বোতাম দিয়ে ক্রম বদলাতে পারেন।"
        noteEn="Numbering follows the file list order — change the order with the up/down buttons."
        dropZone={
          <div>
            <label
              htmlFor="pdf-bates-files"
              className={dragOver ? 'ev-pdf2b-zone ev-pdf2b-zone-drag' : 'ev-pdf2b-zone'}
              style={{ display: 'block' }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                if (e.dataTransfer.files.length > 0) void addFiles(e.dataTransfer.files);
              }}
            >
              <span style={{ display: 'block', fontSize: 17, fontWeight: 700, color: 'var(--tool-primary, #0a3d2c)', marginBottom: 6 }}>
                {t({ bn: 'PDF ফাইলগুলো এখানে ছাড়ুন', en: 'Drop your PDFs here' })}
              </span>
              <span style={{ display: 'block', fontSize: 14, lineHeight: 1.6, color: 'var(--muted)' }}>
                {t({ bn: 'অথবা ক্লিক করে একাধিক ফাইল বাছুন — প্রতিটি সর্বোচ্চ ৫০ MB। নম্বর তালিকার ক্রমেই বসবে।', en: 'Or click to choose several files — each at most 50 MB. Numbering follows the list order.' })}
              </span>
              <input
                id="pdf-bates-files"
                style={visuallyHiddenStyle}
                type="file"
                accept="application/pdf,.pdf"
                multiple
                onChange={(e) => {
                  void addFiles(e.target.files);
                  e.target.value = '';
                }}
              />
            </label>
            <ButtonRow>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                {t({ bn: 'নমুনা ফাইল দিয়ে চেষ্টা করুন', en: 'Try with sample files' })}
              </button>
            </ButtonRow>
            {files.length > 0 ? (
              <ol style={{ margin: '12px 0 0', paddingLeft: 22, fontSize: 15, lineHeight: 1.9 }}>
                {files.map((item, i) => (
                  <li key={`${item.file.name}-${i}`} style={{ marginBottom: 6 }}>
                    <span style={{ wordBreak: 'break-all' }}>
                      {item.file.name} — {item.pages} {t({ bn: 'পাতা', en: 'page(s)' })}
                    </span>
                    <span style={{ display: 'inline-flex', gap: 6, marginLeft: 8 }}>
                      <button type="button" style={smallButtonStyle} disabled={i === 0} onClick={() => moveFile(i, -1)} aria-label={t({ bn: 'উপরে নিন', en: 'Move up' })}>↑</button>
                      <button type="button" style={smallButtonStyle} disabled={i === files.length - 1} onClick={() => moveFile(i, 1)} aria-label={t({ bn: 'নিচে নিন', en: 'Move down' })}>↓</button>
                      <button type="button" style={smallButtonStyle} onClick={() => removeFile(i)} aria-label={t({ bn: 'সরান', en: 'Remove' })}>×</button>
                    </span>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
        }
        options={
          <>
            <label style={optionLabelStyle} htmlFor="bates-prefix">
              {t({ bn: 'উপসর্গ (Prefix)', en: 'Prefix' })}
            </label>
            <input
              id="bates-prefix"
              style={inputStyle}
              type="text"
              placeholder="SMITH"
              value={prefix}
              onChange={(e) => { setPrefix(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="bates-first">
              {t({ bn: 'প্রথম নম্বর', en: 'First number' })}
            </label>
            <input
              id="bates-first"
              style={inputStyle}
              type="text"
              inputMode="numeric"
              value={firstNumberText}
              onChange={(e) => { setFirstNumberText(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="bates-digits">
              {t({ bn: 'অঙ্ক (শূন্য দিয়ে ভরাট, ১–১২)', en: 'Digits (zero padding, 1–12)' })}
            </label>
            <input
              id="bates-digits"
              style={inputStyle}
              type="text"
              inputMode="numeric"
              value={digitsText}
              onChange={(e) => { setDigitsText(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="bates-suffix">
              {t({ bn: 'প্রত্যয় (ঐচ্ছিক, যেমন -CONF)', en: 'Suffix (optional, e.g. -CONF)' })}
            </label>
            <input
              id="bates-suffix"
              style={inputStyle}
              type="text"
              placeholder="-CONF"
              value={suffix}
              onChange={(e) => { setSuffix(e.target.value); clearResults(); }}
            />
            {(prefixHasNonLatin || suffixHasNonLatin) ? (
              <p style={warningStyle}>{t({ bn: 'সতর্কতা: উপসর্গ বা প্রত্যয়ে বাংলা বা অন্য ভাষার অক্ষর থাকলে ? হয়ে যাবে — ছাপার অক্ষর শুধু ল্যাটিন অক্ষর লিখতে পারে।', en: 'Note: non-Latin letters in the prefix or suffix will print as ? — the stamp font can only write Latin letters.' })}</p>
            ) : null}
            <label style={optionLabelStyle} htmlFor="bates-position">
              {t({ bn: 'অবস্থান', en: 'Position' })}
            </label>
            <select
              id="bates-position"
              style={inputStyle}
              value={position}
              onChange={(e) => { setPosition(e.target.value as StampPosition); clearResults(); }}
            >
              {(Object.keys(POSITION_LABELS) as StampPosition[]).map((key) => (
                <option key={key} value={key}>{t(POSITION_LABELS[key])}</option>
              ))}
            </select>
            <label style={optionLabelStyle} htmlFor="bates-size">
              {t({ bn: 'অক্ষরের আকার (৬–২৪ পয়েন্ট)', en: 'Text size (6–24 pt)' })}
            </label>
            <input
              id="bates-size"
              style={inputStyle}
              type="text"
              inputMode="numeric"
              value={fontSizeText}
              onChange={(e) => { setFontSizeText(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: `প্রথম নম্বরটি দেখতে এমন হবে: ${latinSafeText(exampleNumber)}। আগের কোনো সেটের ধারাবাহিকতা রাখতে প্রথম নম্বরটি পরের অব্যবহৃত নম্বরে বসান।`,
                en: `The first number will look like this: ${latinSafeText(exampleNumber)}. To continue an earlier production, set the first number to the next unused number.`,
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {results.length > 0 ? (
              <ul style={{ margin: '8px 0 0', paddingLeft: 22, fontSize: 14, lineHeight: 1.9 }}>
                {results.map((r, i) => (
                  <li key={`${r.name}-${i}`}>
                    {r.name}: {latinSafeText(`${resultStamp?.prefix ?? ''}${String(r.firstNumber).padStart(resultStamp?.digits ?? 6, '0')}${resultStamp?.suffix ?? ''}`)} – {latinSafeText(`${resultStamp?.prefix ?? ''}${String(r.lastNumber).padStart(resultStamp?.digits ?? 6, '0')}${resultStamp?.suffix ?? ''}`)} — {r.pageCount} {t({ bn: 'পাতা', en: 'page(s)' })}, {formatFileSize(r.blob.size)}
                  </li>
                ))}
              </ul>
            ) : null}
            {hadNonLatin ? (
              <p style={{ margin: '8px 0 0', fontSize: 14 }}>
                {t({ bn: 'উপসর্গ বা প্রত্যয়ের বাংলা/অন্য ভাষার অক্ষর ? হয়ে গেছে।', en: 'Non-Latin letters in the prefix or suffix became ?.' })}
              </p>
            ) : null}
          </div>
        ) : null}
        {done && results.length > 0 ? (
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {results.map((r, i) => (
              <RewardedAdButton
                key={`${r.name}-${i}`}
                lang={lang}
                onFreeDownload={() => downloadBlob(pdfOutputName(r.name, 'bates'), r.blob)}
              />
            ))}
          </div>
        ) : null}
      </PdfBatchLayout>
    </section>
  );
}
