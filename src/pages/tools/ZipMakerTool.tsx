// Eduvelto — ZIP Maker tool UI (3 Dec 2026, missing world-top
// tools batch 2).
//
// Pick files, list them with sizes, remove any, and download one
// valid .zip — everything in the browser with JSZip, nothing
// uploaded. Entry names are sanitised and de-duplicated by the
// pure helpers in lib/tools/zipMaker.ts.
import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolSection, noteStyle, resultStyle, errorStyle, inputStyle, labelStyle } from './eduToolUi';
import { formatBytes } from '../../lib/tools/videoCommon';
import { dedupeEntryNames, defaultZipName, safeZipFileName } from '../../lib/tools/zipMaker';

interface PickedFile {
  file: File;
  entryName: string;
}

export function ZipMakerTool() {
  const { t } = useLanguage();
  const [files, setFiles] = useState<PickedFile[]>([]);
  const [zipName, setZipName] = useState(defaultZipName());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [doneUrl, setDoneUrl] = useState('');
  const [doneSize, setDoneSize] = useState(0);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    setError('');
    setDoneUrl('');
    const incoming = Array.from(list);
    const newTotal = files.reduce((sum, f) => sum + f.file.size, 0) + incoming.reduce((sum, f) => sum + f.size, 0);
    if (newTotal > 200 * 1024 * 1024) {
      setError(t({ bn: 'সব ফাইল মিলে ২০০ MB-এর বেশি — কম ফাইল বাছুন, নইলে ট্যাব আটকে যেতে পারে।', en: 'The files together are over 200 MB — pick fewer files so the tab does not freeze.' }));
      return;
    }
    setFiles((prev) => {
      const all = [...prev.map((p) => p.file), ...incoming];
      const names = dedupeEntryNames(all.map((f) => f.name));
      return all.map((file, i) => ({ file, entryName: names[i] }));
    });
  }

  function removeAt(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setDoneUrl('');
  }

  const totalBytes = files.reduce((sum, f) => sum + f.file.size, 0);

  async function makeZip() {
    if (files.length === 0) return;
    setBusy(true);
    setError('');
    setDoneUrl('');
    try {
      const zip = new JSZip();
      for (const { file, entryName } of files) {
        zip.file(entryName, file);
      }
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
      const url = URL.createObjectURL(blob);
      urlsRef.current.push(url);
      setDoneSize(blob.size);
      setDoneUrl(url);
      // The button promises "Make & download" — start the download
      // immediately instead of silently requiring a second click on
      // the result link (which stays as a fallback). Verified by
      // browser-e2e 21 Dec 2026: make-click alone downloaded nothing.
      const a = document.createElement('a');
      a.href = url;
      a.download = safeZipFileName(zipName);
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      setError(t({ bn: 'ZIP বানানো যায়নি। ফাইলগুলো আবার বেছে চেষ্টা করুন।', en: 'The ZIP could not be made. Pick the files again and try once more.' }));
    } finally {
      setBusy(false);
    }
  }

  const safeZipName = safeZipFileName(zipName);

  return (
    <ToolSection id="zip-maker-title" titleBn="জিপ মেকার" titleEn="ZIP Maker"
      descBn="একাধিক ফাইল বেছে একটি ZIP ফাইল বানান"
      descEn="Pick several files and make one ZIP file">
      <div>
        <label htmlFor="zip-files" style={labelStyle}>{t({ bn: 'ফাইল বাছুন', en: 'Choose files' })}</label>
        <input
          id="zip-files"
          type="file"
          multiple
          style={inputStyle}
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <p style={noteStyle}>{t({ bn: 'একসাথে অনেক ফাইল বাছতে পারেন। ছবি, ডকুমেন্ট, যেকোনো ফাইলই চলবে। সব মিলে সর্বোচ্চ ২০০ MB।', en: 'You can pick many files at once. Images, documents, any file works. Up to 200 MB in total.' })}</p>
      </div>

      {files.length > 0 ? (
        <div style={{ marginTop: 14 }}>
          <p style={{ margin: '0 0 8px', fontWeight: 700 }}>
            {t({ bn: 'ফাইল', en: 'Files' })} ({files.length}) • {t({ bn: 'মোট', en: 'Total' })} {formatBytes(totalBytes)}
          </p>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {files.map((f, i) => (
              <li key={`${f.entryName}-${i}`} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={f.file.name}>
                  {f.entryName}
                </span>
                <span style={{ color: 'var(--muted)', fontSize: 13, whiteSpace: 'nowrap' }}>{formatBytes(f.file.size)}</span>
                <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 32, padding: '4px 10px', fontSize: 13 }}
                  onClick={() => removeAt(i)} aria-label={t({ bn: `${f.entryName} সরান`, en: `Remove ${f.entryName}` })}>
                  {t({ bn: 'সরান', en: 'Remove' })}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div style={{ marginTop: 14 }}>
        <label htmlFor="zip-name" style={labelStyle}>{t({ bn: 'ZIP ফাইলের নাম', en: 'ZIP file name' })}</label>
        <input id="zip-name" type="text" style={inputStyle} value={zipName}
          onChange={(e) => setZipName(e.target.value)} />
      </div>

      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="ev-btn ev-btn-primary" style={{ minHeight: 44 }}
          onClick={() => void makeZip()} disabled={files.length === 0 || busy}>
          {busy
            ? t({ bn: 'বানানো হচ্ছে…', en: 'Making…' })
            : t({ bn: '⬇ ZIP বানান ও ডাউনলোড করুন', en: '⬇ Make & download ZIP' })}
        </button>
        {files.length > 0 ? (
          <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
            onClick={() => { setFiles([]); setDoneUrl(''); setError(''); }}>
            {t({ bn: 'সব মুছুন', en: 'Clear all' })}
          </button>
        ) : null}
      </div>

      {error ? <p style={errorStyle} role="alert">{error}</p> : null}

      {doneUrl ? (
        <div style={resultStyle}>
          <p style={{ margin: '0 0 8px' }}>
            <strong>{t({ bn: 'ZIP তৈরি!', en: 'ZIP ready!' })}</strong> — {safeZipName} • {formatBytes(doneSize)}
          </p>
          <a className="ev-btn ev-btn-primary" style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
            href={doneUrl} download={safeZipName}>
            {t({ bn: '⬇ ZIP ডাউনলোড করুন', en: '⬇ Download ZIP' })}
          </a>
        </div>
      ) : null}
    </ToolSection>
  );
}
