// Eduvelto — File Type Detector tool UI (6 Dec 2026, Files batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: detectFileType() in src/lib/tools/fileTypeDetector.ts
// (magic bytes, 60+ formats; ZIP-based formats told apart by
// their contents). Drop as many files as you like; each one gets
// its detected type, MIME type, size and whether its extension
// fits. Only the start of each file is read, in your browser.
// Nothing is uploaded. It tells you what kind of file it is — it
// does not scan for viruses.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import { MultiFileDropZone } from './MultiFileDropZone';
import { detectFileType, knownFormatCount, type FileTypeResult } from '../../lib/tools/fileTypeDetector';
import { formatFileSize } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const optionLabelStyle: CSSProperties = {
  display: 'block',
  margin: '12px 0 4px',
  fontSize: 14,
  fontWeight: 600,
  color: '#0a3d2c',
};

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: 14,
  marginTop: 10,
};

const cellStyle: CSSProperties = {
  padding: '8px 6px',
  borderBottom: '1px solid var(--line)',
  textAlign: 'left',
  verticalAlign: 'top',
  wordBreak: 'break-all',
};

const badgeStyle: CSSProperties = {
  display: 'inline-block',
  padding: '2px 8px',
  borderRadius: 20,
  fontSize: 12,
  fontWeight: 700,
  whiteSpace: 'nowrap',
};

const okBadgeStyle: CSSProperties = { ...badgeStyle, background: '#e3f2e6', color: '#0a3d2c' };
const warnBadgeStyle: CSSProperties = { ...badgeStyle, background: '#fdf3d7', color: '#8a6d1b' };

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

interface DetectedItem {
  file: File;
  result: FileTypeResult;
}

function matchLabel(match: FileTypeResult['match'], t: (v: { bn: string; en: string }) => string): { text: string; ok: boolean } {
  switch (match) {
    case 'match':
      return { text: t({ bn: 'মিলেছে', en: 'Matches' }), ok: true };
    case 'mismatch':
      return { text: t({ bn: 'মিলছে না', en: 'Mismatch' }), ok: false };
    case 'no-extension':
      return { text: t({ bn: 'এক্সটেনশন নেই', en: 'No extension' }), ok: false };
    default:
      return { text: t({ bn: 'চেনা যায়নি', en: 'Unknown' }), ok: false };
  }
}

export function FileTypeDetectorTool() {
  const { t } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [showDetails, setShowDetails] = useState(false);
  const [items, setItems] = useState<DetectedItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setItems([]);
  }

  function addFiles(list: FileList | null): void {
    const picked = list ? Array.from(list) : [];
    if (picked.length === 0) return;
    clearResults();
    setFiles((prev) => [...prev, ...picked]);
  }

  function removeFile(index: number): void {
    clearResults();
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function makeSamples(): void {
    clearResults();
    const png = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])],
      'sample.png',
      { type: 'image/png' },
    );
    const renamed = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
      'invoice.pdf',
      { type: 'application/pdf' },
    );
    const text = new File(['Hello, this is a plain text file.\n'], 'notes.txt', { type: 'text/plain' });
    setFiles((prev) => [...prev, png, renamed, text]);
  }

  async function handleIdentify(): Promise<void> {
    clearResults();
    if (files.length === 0) return;
    setBusy(true);
    try {
      const found: DetectedItem[] = [];
      for (const file of files) {
        // Only the start of each file is read — 64 KB is plenty for
        // a signature, and the page never needs the whole file.
        const head = new Uint8Array(await file.slice(0, 64 * 1024).arrayBuffer());
        found.push({ file, result: detectFileType(head, file.name) });
      }
      setItems(found);
      const known = found.filter((i) => i.result.detected).length;
      setDone(
        t({
          bn: `${found.length}টি ফাইলের মধ্যে ${known}টির আসল ফরম্যাট চেনা গেছে।`,
          en: `${known} of ${found.length} file(s) identified.`,
        }),
      );
    } catch {
      setError(t({ bn: 'ফাইলগুলো পড়া যায়নি — আবার চেষ্টা করুন।', en: 'The files could not be read — try again.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ফাইলের আসল ধরন চিনুন" titleEn="File Type Detector" descBn="ফাইলের নাম নয়, প্রথম বাইটগুলো দেখে আসল ফরম্যাট চিনুন — ৬০টির বেশি ফরম্যাট, এক্সটেনশন মিলছে কি না তাও দেখায়।" descEn="Identify what a file really is from its first bytes, not its name — over 60 formats, and whether the extension matches." />
      <PdfBatchLayout
        hasFile={files.length > 0}
        onRemoveFiles={() => { setFiles([]); clearResults(); }}
        onRun={() => void handleIdentify()}
        runDisabled={files.length === 0}
        busy={busy}
        runLabelBn="ফাইলগুলো চিহ্নিত করুন"
        runLabelEn="Identify the files"
        busyLabelBn="চেনা হচ্ছে…"
        busyLabelEn="Identifying…"
        noteBn="শুধু প্রতিটি ফাইলের শুরুটুকু পড়া হয়, ব্রাউজারেই। কিছুই কোথাও পাঠানো হয় না।"
        noteEn="Only the start of each file is read, in your browser. Nothing is sent anywhere."
        dropZone={
          <MultiFileDropZone
            inputId="file-type-files"
            labelBn="ফাইলগুলো এখানে ছাড়ুন"
            labelEn="Drop files here"
            hintBn="একসাথে যতগুলো খুশি যোগ করুন — এক্সটেনশন ছাড়া ফাইলও চলবে।"
            hintEn="Add as many as you like at once — files with no extension work too."
            onFiles={(list) => addFiles(list)}
            below={
              <>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={makeSamples}>
                    {t({ bn: 'নমুনা ফাইল দিয়ে চেষ্টা করুন', en: 'Try with sample files' })}
                  </button>
                </div>
                {files.length > 0 ? (
                  <ol style={{ margin: '12px 0 0', paddingLeft: 22, fontSize: 15, lineHeight: 1.9 }}>
                    {files.map((file, i) => (
                      <li key={`${file.name}-${i}`} style={{ marginBottom: 6 }}>
                        <span style={{ wordBreak: 'break-all' }}>{file.name} — {formatFileSize(file.size)}</span>
                        <button type="button" style={{ ...smallButtonStyle, marginLeft: 8 }} onClick={() => removeFile(i)} aria-label={t({ bn: 'সরান', en: 'Remove' })}>×</button>
                      </li>
                    ))}
                  </ol>
                ) : null}
              </>
            }
          />
        }
        options={
          <>
            <label style={optionLabelStyle}>
              <input
                type="checkbox"
                checked={showDetails}
                onChange={(e) => setShowDetails(e.target.checked)}
                style={{ marginRight: 8 }}
              />
              {t({ bn: 'প্রতিটি ফাইলের প্রথম ৬৪ বাইট হেক্সে দেখান', en: 'Show the first 64 bytes in hex for each file' })}
            </label>
            <p style={noteStyle}>
              {t({
                bn: `এই টুল ${knownFormatCount()}টির বেশি ফরম্যাট চেনে — PDF, JPEG, PNG, GIF, WebP, HEIC, AVIF, TIFF, PSD, MP3, WAV, FLAC, MP4, MOV, MKV, WebM, ZIP, RAR, 7z, DOCX, XLSX, EPUB, ফন্ট, Windows, Linux ও macOS প্রোগ্রাম, SQLite, আর UTF-8 বা UTF-16 লেখা।`,
                en: `This tool knows over ${knownFormatCount()} formats — PDF, JPEG, PNG, GIF, WebP, HEIC, AVIF, TIFF, PSD, MP3, WAV, FLAC, MP4, MOV, MKV, WebM, ZIP, RAR, 7z, DOCX, XLSX, EPUB, fonts, Windows, Linux and macOS programs, SQLite, and text in UTF-8 or UTF-16.`,
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {items.length > 0 ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={cellStyle}>{t({ bn: 'ফাইল', en: 'File' })}</th>
                  <th style={cellStyle}>{t({ bn: 'আসল ধরন', en: 'Real type' })}</th>
                  <th style={cellStyle}>MIME</th>
                  <th style={cellStyle}>{t({ bn: 'এক্সটেনশন', en: 'Extension' })}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) => {
                  const match = matchLabel(item.result.match, t);
                  return (
                    <tr key={`${item.file.name}-${i}`}>
                      <td style={cellStyle}>
                        {item.file.name}
                        <br />
                        <span style={{ color: 'var(--muted)', fontSize: 13 }}>{formatFileSize(item.file.size)}</span>
                        {showDetails ? (
                          <span style={{ display: 'block', fontFamily: 'monospace', fontSize: 12, marginTop: 4 }}>{item.result.hexPreview}</span>
                        ) : null}
                      </td>
                      <td style={cellStyle}>{item.result.detected ? item.result.detected.label : t({ bn: 'চেনা যায়নি', en: 'Unknown' })}</td>
                      <td style={cellStyle}>{item.result.detected ? item.result.detected.mime : '—'}</td>
                      <td style={cellStyle}>
                        <span style={match.ok ? okBadgeStyle : warnBadgeStyle}>{match.text}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'ফাইলগুলো ড্রপ জোনে ছাড়ুন — একসাথে যতগুলো খুশি।', en: 'Drop files into the tool. Add as many as you like at once.' })}</li>
          <li>{t({ bn: '“ফাইলগুলো চিহ্নিত করুন” চাপুন — প্রতিটি ফাইলের আসল ধরন, MIME, আকার আর এক্সটেনশন মিলছে কি না দেখা যাবে।', en: 'Press Identify the files. Each file gets its detected type, MIME type, size and whether its extension fits.' })}</li>
          <li>{t({ bn: 'আরও কাছ থেকে দেখতে চাইলে বিস্তারিত অপশনে টিক দিন — প্রতিটি ফাইলের প্রথম ৬৪ বাইট হেক্সে দেখা যাবে।', en: 'Look closer if you need to. Tick the details option to see the first 64 bytes in hex for each file.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'বেশিরভাগ ফরম্যাটের শুরুতেই একটি নির্দিষ্ট বাইটের ছক থাকে — একে বলে ম্যাজিক বাইট বা ফাইল সিগনেচার। PDF শুরু হয় %PDF- দিয়ে, PNG শুরু হয় 89 50 4E 47 বাইটগুলো দিয়ে। এই ছক পড়লেই নাম বদলে গেলেও আসল ফরম্যাট ধরা পড়ে। DOCX, XLSX, PPTX, EPUB, JAR আর APK ভেতরে আসলে ZIP আর্কাইভ — এই টুল আর্কাইভের ভেতরের তালিকা পড়ে কোনটি কী তা বলে দেয়।', en: 'Most formats begin with a fixed pattern of bytes. A PDF starts with %PDF-, a PNG with the bytes 89 50 4E 47. Reading them reveals the real format even when a file has been renamed. DOCX, XLSX, PPTX, EPUB, JAR and APK files are all ZIP archives inside. The detector reads the archive\u2019s list of contents to tell which one you have.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোন কোন ফরম্যাট চেনে?', en: 'Which formats does it know?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: '৬০টির বেশি — PDF, JPEG, PNG, GIF, WebP, HEIC, AVIF, TIFF, PSD, MP3, WAV, FLAC, MP4, MOV, MKV, WebM, ZIP, RAR, 7z, DOCX, XLSX, EPUB, ফন্ট, Windows, Linux ও macOS প্রোগ্রাম, SQLite, আর UTF-8 বা UTF-16 লেখা।', en: 'Over 60, including PDF, JPEG, PNG, GIF, WebP, HEIC, AVIF, TIFF, PSD, MP3, WAV, FLAC, MP4, MOV, MKV, WebM, ZIP, RAR, 7z, DOCX, XLSX, EPUB, fonts, Windows, Linux and macOS programs, SQLite, and text in UTF-8 or UTF-16.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এটি কি বলতে পারে ফাইলটি নিরাপদ কি না?', en: 'Can it say whether a file is safe?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। এটি বলে ফাইলটি আসলে কী ধরনের — তাতে অমিল ধরা পড়ে — কিন্তু ভাইরাস স্ক্যান করে না।', en: 'No. It tells you what kind of file it is, which helps you spot a mismatch, but it does not scan for viruses.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'সাধারণ লেখার ফাইল “চেনা যায়নি” দেখায় কেন?', en: 'Why does a plain text file show as “Unknown”?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'কোনো সিগনেচার নেই এমন ফরম্যাট — যেমন পুরনো এনকোডিং বা কাঁচা ডেটা — বাইট দেখে চেনা যায় না। লেখা চেনা যায় যখন সেটি বৈধ UTF-8 হয় বা বাইট-অর্ডার চিহ্ন দিয়ে শুরু হয়।', en: 'Formats with no signature, such as some old encodings or raw data, cannot be recognised from their bytes. Text is identified when it is valid UTF-8 or starts with a byte order mark.' })}</p>
        </details>
      </div>
    </section>
  );
}
