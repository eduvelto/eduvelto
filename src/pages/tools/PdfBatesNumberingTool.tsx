// Eduvelto — Bates Numbering tool UI (6 Dec 2026, PDF batch final edit quintet).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: stampBatesNumbers() in src/lib/tools/pdfBatesNumbering.ts
// (pdf-lib, Helvetica — Latin letters only; non-Latin prefix/suffix
// becomes '?' and the UI warns). Numbering is continuous across
// files, in list order; each file downloads with "-bates" in its
// name; the result gives the first and last number on each file
// (production log). 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import { visuallyHiddenStyle } from './toolPageShell';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import {
  stampBatesNumbers,
  type BatesFileResult,
  type StampPosition,
} from '../../lib/tools/pdfBatesNumbering';
import { downloadBlob, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';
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
  color: '#0a3d2c',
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
  const [firstNumber, setFirstNumber] = useState(1);
  const [digits, setDigits] = useState(6);
  const [suffix, setSuffix] = useState('');
  const [position, setPosition] = useState<StampPosition>('bottom-right');
  const [fontSize, setFontSize] = useState(12);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [results, setResults] = useState<BatesFileResult[]>([]);
  const [hadNonLatin, setHadNonLatin] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResults([]);
    setHadNonLatin(false);
    setProgress('');
  }

  async function addFiles(list: FileList | null): Promise<void> {
    const picked = list ? Array.from(list) : [];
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
  const exampleNumber = `${prefix}${String(Math.max(0, firstNumber)).padStart(digits, '0')}${suffix}`;

  async function handleStamp(): Promise<void> {
    if (files.length === 0) return;
    clearResults();
    setBusy(true);
    try {
      setProgress(t({ bn: `নম্বর বসানো হচ্ছে…`, en: `Stamping numbers…` }));
      const out = await stampBatesNumbers(
        files.map((f) => ({ blob: f.file, name: f.file.name })),
        { prefix, firstNumber, digits, suffix, position, fontSize },
      );
      setProgress('');
      setResults(out.files);
      setHadNonLatin(out.hadNonLatin);
      setDone(
        t({
          bn: `${out.totalPages} পাতায় বেটস নম্বর বসানো হয়েছে — ${out.files.length} ফাইলে। নিচে প্রতিটি ফাইল আলাদা করে ডাউনলোড করুন।`,
          en: `Bates numbers stamped on ${out.totalPages} page(s) across ${out.files.length} file(s). Download each file separately below.`,
        }),
      );
    } catch (e) {
      setProgress('');
      setError(e instanceof Error ? e.message : t({ bn: 'বেটস নম্বর বসানো যায়নি — ফাইলগুলো সঠিক PDF কি না দেখুন।', en: 'Could not stamp Bates numbers — check the files are valid PDFs.' }));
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
              <span style={{ display: 'block', fontSize: 17, fontWeight: 700, color: '#0a3d2c', marginBottom: 6 }}>
                {t({ bn: 'PDF ফাইলগুলো এখানে ছাড়ুন', en: 'Drop your PDFs here' })}
              </span>
              <span style={{ display: 'block', fontSize: 14, lineHeight: 1.6, color: 'var(--muted)' }}>
                {t({ bn: 'অথবা ক্লিক করে একাধিক ফাইল বাছুন — প্রতিটি সর্বোচ্চ ৫০ MB। নম্বর তালিকার ক্রমেই বসবে। ফাইল আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।', en: 'Or click to choose several files — each at most 50 MB. Numbering follows the list order. Files stay on your device; nothing is uploaded.' })}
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
              onChange={(e) => setPrefix(e.target.value)}
            />
            <label style={optionLabelStyle} htmlFor="bates-first">
              {t({ bn: 'প্রথম নম্বর', en: 'First number' })}
            </label>
            <input
              id="bates-first"
              style={inputStyle}
              type="number"
              min={0}
              step={1}
              value={firstNumber}
              onChange={(e) => setFirstNumber(Number(e.target.value))}
            />
            <label style={optionLabelStyle} htmlFor="bates-digits">
              {t({ bn: 'অঙ্ক (শূন্য দিয়ে ভরাট, ১–১২)', en: 'Digits (zero padding, 1–12)' })}
            </label>
            <input
              id="bates-digits"
              style={inputStyle}
              type="number"
              min={1}
              max={12}
              step={1}
              value={digits}
              onChange={(e) => setDigits(Number(e.target.value))}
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
              onChange={(e) => setSuffix(e.target.value)}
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
              onChange={(e) => setPosition(e.target.value as StampPosition)}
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
              type="number"
              min={6}
              max={24}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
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
                {results.map((r) => (
                  <li key={r.name}>
                    {r.name}: {latinSafeText(`${prefix}${String(r.firstNumber).padStart(digits, '0')}${suffix}`)} – {latinSafeText(`${prefix}${String(r.lastNumber).padStart(digits, '0')}${suffix}`)}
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
            {results.map((r) => (
              <RewardedAdButton
                key={r.name}
                lang={lang}
                onFreeDownload={() => downloadBlob(pdfOutputName(r.name, 'bates'), r.blob)}
              />
            ))}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'PDF ফাইলগুলো সেটের ক্রমে ছাড়ুন — নম্বর এই ক্রমেই বসবে।', en: 'Drop the PDF files in production order — numbering follows this order.' })}</li>
          <li>{t({ bn: 'উপসর্গ, প্রথম নম্বর, অঙ্ক ও প্রত্যয় লিখুন; অবস্থান ও অক্ষরের আকার বাছুন।', en: 'Write the prefix, first number, digits and suffix; choose the position and text size.' })}</li>
          <li>{t({ bn: 'চালান — প্রতিটি ফাইলের প্রথম ও শেষ নম্বর দেখে নিন, তারপর প্রতিটি ফাইল আলাদা করে ডাউনলোড করুন।', en: 'Run it — check the first and last number of each file, then download each file separately.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'আইনি নথি ও প্রমাণের সেটে ধারাবাহিক বেটস নম্বর ছাপে — যেমন SMITH000001। নম্বর ফাইলের তালিকার ক্রমে একটানা চলে: প্রথম ফাইল যেখানে শেষ হয়, পরের ফাইল সেখান থেকেই শুরু করে। ছয়টি অবস্থানের যেকোনোটিতে (সাধারণত নিচে ডানে) বসানো যায়। পাতা ঘোরানো থাকলেও নম্বর পর্দায় যেমন দেখায়, তেমন জায়গাতেই বসে। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Stamps sequential Bates numbers on legal productions and evidence sets — for example SMITH000001. Numbering runs continuously in file-list order: the next file starts where the previous one ended. It can go in any of six positions (usually bottom-right). Even on rotated pages, the number lands where it appears on screen. Your original files stay unchanged.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আগের সেটের ধারাবাহিকতা কীভাবে রাখব?', en: 'How do I continue an earlier production?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'প্রথম নম্বরে পরের অব্যবহৃত নম্বরটি বসান — যেমন আগের সেট ১২০-এ শেষ হলে প্রথম নম্বর ১২১ দিন।', en: 'Set the first number to the next unused number — if the earlier set ended at 120, start at 121.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'নম্বর কি পাতার লেখা ঢেকে ফেলতে পারে?', en: 'Can a stamp cover the page text?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — কিনারার লেখা ঢেকে যেতে পারে। তখন আরেকটি কোণা বাছুন, অথবা আগে মার্জিন যোগ করে জায়গা করে নিন।', en: 'Yes — text near the edge can be covered. Choose another corner, or add margins first to make room.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'অঙ্ক (digits) মানে কী?', en: 'What do the digits mean?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'নম্বরটি কত অঙ্কের হবে — ৬ অঙ্কে ১ হয় 000001। ১২ পর্যন্ত দেওয়া যায়।', en: 'How many digits the number has — with 6 digits, 1 becomes 000001. Up to 12 is allowed.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ফাইলগুলো একটিই ফাইলে মিশিয়ে নম্বর বসানো যায়?', en: 'Can the files be merged into one before numbering?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — প্রতিটি ফাইল আলাদা থাকে, নম্বর শুধু একটানা চলে। একটিই ফাইল চাইলে আগে PDF মার্জার দিয়ে মিশিয়ে নিন।', en: 'No — each file stays separate; only the numbering continues. To get a single file, merge them first with the PDF merger.' })}</p>
        </details>
      </div>
    </section>
  );
}
