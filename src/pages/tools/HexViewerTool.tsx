// Eduvelto — Hex Viewer tool UI (6 Dec 2026, Files batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: hexDump() + parseStartOffset() in
// src/lib/tools/hexViewer.ts (hexdump -C layout: offset, sixteen
// bytes in two groups of eight, readable characters between bars).
// Shows 64 KB at a time from any starting byte, so a large file is
// walked through by moving the start position. Read-only: it never
// changes the file. 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle, CopyButton } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { hexDump, parseStartOffset, HEX_VIEW_BYTES, type HexDumpResult } from '../../lib/tools/hexViewer';
import { downloadBlob, formatFileSize } from '../../lib/tools/pdfSample';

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

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const dumpStyle: CSSProperties = {
  margin: '10px 0 0',
  padding: '12px 10px',
  borderRadius: 8,
  background: '#ffffff',
  border: '1px solid var(--line)',
  fontFamily: 'monospace',
  fontSize: 12,
  lineHeight: 1.7,
  whiteSpace: 'pre',
  overflowX: 'auto',
};

export function HexViewerTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [startText, setStartText] = useState('0');
  const [dump, setDump] = useState<HexDumpResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setDump(null);
  }

  function addFile(list: FileList | null): void {
    const picked = list?.[0];
    if (!picked) return;
    clearResults();
    setFile(picked);
  }

  function makeSample(): void {
    clearResults();
    const text = 'Hello, Eduvelto!\nThis is a sample file for the hex viewer.\n';
    setFile(new File([text], 'eduvelto-sample.txt', { type: 'text/plain' }));
  }

  async function handleShow(): Promise<void> {
    clearResults();
    if (!file) return;
    const start = parseStartOffset(startText);
    if (start === null) {
      setError(t({ bn: 'শুরুর বাইটটি সংখ্যায় লিখুন (যেমন 0 বা 0x100)।', en: 'Write the starting byte as a number (for example 0 or 0x100).' }));
      return;
    }
    if (start >= file.size) {
      setError(t({ bn: 'শুরুর বাইটটি ফাইলের আকারের চেয়ে বড় — ছোট সংখ্যা দিন।', en: 'The starting byte is past the end of the file — choose a smaller number.' }));
      return;
    }
    setBusy(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const result = hexDump(bytes, start, HEX_VIEW_BYTES);
      setDump(result);
      setDone(
        t({
          bn: `${formatFileSize(file.size)} ফাইলের ${result.start}–${result.end} বাইট দেখানো হচ্ছে।`,
          en: `Showing bytes ${result.start}–${result.end} of a ${formatFileSize(file.size)} file.`,
        }),
      );
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — আবার চেষ্টা করুন।', en: 'The file could not be read — try again.' }));
    } finally {
      setBusy(false);
    }
  }

  function moveWindow(delta: number): void {
    if (!dump) return;
    const next = Math.max(0, dump.start + delta);
    setStartText(String(next));
    // Re-run with the new start; the file is already loaded.
    void (async () => {
      if (!file) return;
      setBusy(true);
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const result = hexDump(bytes, next, HEX_VIEW_BYTES);
        setDump(result);
        setDone(
          t({
            bn: `${formatFileSize(file.size)} ফাইলের ${result.start}–${result.end} বাইট দেখানো হচ্ছে।`,
            en: `Showing bytes ${result.start}–${result.end} of a ${formatFileSize(file.size)} file.`,
          }),
        );
      } finally {
        setBusy(false);
      }
    })();
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="হেক্স ভিউয়ার" titleEn="Hex Viewer" descBn="যেকোনো ফাইলকে ক্লাসিক হেক্স ডাম্প হিসেবে দেখুন — অফসেট, হেক্স বাইট আর পড়া যায় এমন অক্ষর পাশাপাশি, যেকোনো জায়গা থেকে ৬৪ KB করে।" descEn="Open any file as a classic hex dump: offset, hex bytes and readable characters side by side, 64 KB at a time from any position." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={() => { setFile(null); clearResults(); }}
        onRun={() => void handleShow()}
        runDisabled={file === null}
        busy={busy}
        runLabelBn="বাইটগুলো দেখান"
        runLabelEn="Show the bytes"
        busyLabelBn="পড়া হচ্ছে…"
        busyLabelEn="Reading…"
        noteBn="শুধু দেখার টুল — এটি আপনার ফাইল কখনো বদলায় না।"
        noteEn="This is a viewer. It never changes your file."
        dropZone={
          <PdfBatchDropZone
            inputId="hex-viewer-file"
            labelBn="ফাইল এখানে ছাড়ুন"
            labelEn="Drop a file here"
            hintBn="যেকোনো ধরনের, যেকোনো আকারের ফাইল চলবে।"
            hintEn="Any type and any size."
            accept="*/*"
            onFiles={(list) => addFile(list)}
            below={
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={makeSample}>
                  {t({ bn: 'নমুনা ফাইল দিয়ে চেষ্টা করুন', en: 'Try with a sample file' })}
                </button>
              </div>
            }
          />
        }
        options={
          <>
            <label style={optionLabelStyle} htmlFor="hex-start">
              {t({ bn: 'কোন বাইট থেকে শুরু করবেন', en: 'Start at byte' })}
            </label>
            <input
              id="hex-start"
              style={inputStyle}
              type="text"
              inputMode="numeric"
              value={startText}
              onChange={(e) => { setStartText(e.target.value); clearResults(); }}
              placeholder="0"
            />
            <p style={noteStyle}>
              {t({
                bn: 'শুরুতে 0 রাখুন, অথবা এগিয়ে যেতে চাইলে একটি সংখ্যা দিন — দশমিক (1024) বা হেক্স (0x400) দুটোই চলবে। একবারে ৬৪ KB দেখানো হয়।',
                en: 'Leave Start at byte as 0 for the beginning, or enter a position to jump ahead — decimal (1024) or hex (0x400) both work. 64 KB is shown at a time.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {dump ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={dumpStyle}>{dump.text}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={dump.text} labelBn="ডাম্প কপি করুন" labelEn="Copy dump" />
              <button
                type="button"
                style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }}
                disabled={dump.start === 0}
                onClick={() => moveWindow(-HEX_VIEW_BYTES)}
              >
                {t({ bn: '← আগের ৬৪ KB', en: '← Previous 64 KB' })}
              </button>
              <button
                type="button"
                style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }}
                disabled={dump.end >= dump.total}
                onClick={() => moveWindow(HEX_VIEW_BYTES)}
              >
                {t({ bn: 'পরের ৬৪ KB →', en: 'Next 64 KB →' })}
              </button>
            </div>
            <div style={{ marginTop: 14 }}>
              <RewardedAdButton
                lang={lang}
                onFreeDownload={() => downloadBlob(`${file?.name ?? 'file'}.hex.txt`, new Blob([dump.text], { type: 'text/plain' }))}
              />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'ফাইলটি ড্রপ জোনে ছাড়ুন — যেকোনো ধরন, যেকোনো আকার।', en: 'Drop a file into Hex Viewer. Any type and any size.' })}</li>
          <li>{t({ bn: 'কোথা থেকে শুরু করবেন ঠিক করুন — শুরুতে 0 রাখুন, অথবা এগিয়ে যেতে চাইলে একটি সংখ্যা দিন।', en: 'Choose where to start. Leave Start at byte as 0 for the beginning, or enter a position to jump ahead.' })}</li>
          <li>{t({ bn: '“বাইটগুলো দেখান” চাপুন — ডাম্প কপি করুন বা টেক্সট ফাইল হিসেবে ডাউনলোড করুন।', en: 'Press Show the bytes. Copy the dump or download it as a text file.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'প্রথম কলামটি হলো লাইনের প্রথম বাইটের অবস্থান — ফাইলের শুরু থেকে হেক্সে গোনা। 00000010 মানে ১৬ নম্বর বাইট। মাঝখানে প্রতিটি বাইট দুটি হেক্স অঙ্কে দেখানো হয়, আটটি করে দুই দলে ভাগ করা। ডানদিকে একই বাইটগুলো পড়া যায় এমন অক্ষর হিসেবে দেখা যায় — ছাপা যায় না এমন বাইটের জায়গায় একটি ডট বসে। এই বিন্যাসেই ফাইলের হেডার, সংস্করণ নম্বর আর ফ্ল্যাগগুলো দেখা যায়, আর নিজের প্রোগ্রাম ঠিক কোন বাইটগুলো লিখেছে তাও যাচাই করা যায় — এমনকি বাইট-অর্ডার চিহ্নের মতো অদৃশ্য বাইটগুলোও।', en: 'The first column is the position of the line\u2019s first byte, counted from the start of the file in hexadecimal. 00000010 is byte 16. The middle shows each byte as two hex digits, split into two groups of eight. The right column shows printable bytes as characters and everything else as a dot. This layout shows the signature bytes, version numbers and flags that decide how a file is read, and confirms exactly which bytes your program wrote, including invisible ones such as a byte order mark.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'শুধু ৬৪ KB কেন?', en: 'Why only 64 KB?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ডাম্প দেখানো বাইটের প্রায় চার গুণ বড় হয় — ৬৪ KB-ই ৪,০০০ লাইনের বেশি হয়ে যায়। বড় ফাইলে ঘুরতে শুরুর অবস্থান বদলান, অথবা আগের/পরের ৬৪ KB বোতাম ব্যবহার করুন।', en: 'A dump is about four times the size of the bytes it shows, so 64 KB already makes over 4,000 lines. Change the start position to move through a larger file, or use the previous/next 64 KB buttons.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বাইটগুলো সম্পাদনা করা যায়?', en: 'Can I edit the bytes?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। এটি শুধু দেখার টুল — আপনার ফাইল কখনো বদলায় না।', en: 'No. This is a viewer. It never changes your file.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বিন্যাসটি কি hexdump -C-এর মতো?', en: 'Is the layout the same as hexdump -C?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — একই বিন্যাস: অফসেট, আটটি করে দুই দলে ষোলো বাইট, আর অক্ষরগুলো দুটি দাগের মাঝখানে।', en: 'Yes, it follows the same layout: offset, sixteen bytes in two groups of eight, and the characters between bars.' })}</p>
        </details>
      </div>
    </section>
  );
}
