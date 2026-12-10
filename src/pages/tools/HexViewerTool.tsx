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
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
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
    </section>
  );
}
