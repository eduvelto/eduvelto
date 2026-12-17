// Eduvelto — Image format converter tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Converts images the browser can decode (JPG/PNG/WebP/AVIF/JFIF/BMP/GIF)
// to JPG, PNG, WebP or ICO via canvas. Depth batch 17 Dec 2026: several
// images at once (per-file downloads plus one ZIP), drag-and-drop / paste,
// per-file honest errors (HEIC points at the dedicated HEIC tools),
// progress, clear-all, stale results invalidated on file/option change.

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  buildConvertedZip, convertImageBatch, isHeicInput, OUTPUT_FORMATS,
  type BatchConvertItem, type ConvertOutputFormat,
} from '../../lib/tools/imageFormatConverter';
import { formatBytes } from '../../lib/tools/imageCanvas';
import { ToolSection } from './eduToolUi';
import {
  inputStyle, labelStyle, gridStyle, errorStyle, resultStyle, noteStyle,
  Tile, tileGridStyle, PrivacyNote, isOverLimit, previewStyle,
} from './toolShared';

const FORMATS: { value: ConvertOutputFormat; bn: string; en: string }[] = [
  { value: 'jpg', bn: 'JPG', en: 'JPG' },
  { value: 'png', bn: 'PNG', en: 'PNG' },
  { value: 'webp', bn: 'WebP', en: 'WebP' },
  { value: 'ico', bn: 'ICO (আইকন)', en: 'ICO (icon)' },
];
const MAX_BATCH = 20;

interface ResultRow extends BatchConvertItem {
  url: string | null;
  inputBytes: number;
}

export function ImageFormatConverterTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<ConvertOutputFormat>('png');
  const [quality, setQuality] = useState(92);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<ResultRow[]>([]);
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [zipBytes, setZipBytes] = useState(0);
  const [resultFormat, setResultFormat] = useState<ConvertOutputFormat | null>(null);
  const rowRefs = useRef(new Map<string, HTMLAnchorElement>());
  const zipRef = useRef<HTMLAnchorElement | null>(null);
  const urlsRef = useRef<string[]>([]);

  function revokeAll(): void {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
  }
  function clearResults(): void {
    revokeAll();
    setRows([]);
    setZipUrl(null);
    setResultFormat(null);
  }
  useEffect(() => revokeAll, []);

  function addFiles(list: FileList | File[] | null): void {
    if (!list || list.length === 0) return;
    clearResults();
    setError(null);
    const accepted: File[] = [];
    let problem: string | null = null;
    for (const next of Array.from(list)) {
      if (isHeicInput(next)) { problem = 'heic'; continue; }
      if (!next.type.startsWith('image/') && !/\.(jpe?g|png|webp|avif|jfif|bmp|gif)$/i.test(next.name)) {
        problem = 'not-image'; continue;
      }
      if (isOverLimit(next)) { problem = 'too-big'; continue; }
      accepted.push(next);
    }
    setFiles((prev) => {
      const merged = [...prev, ...accepted];
      if (merged.length > MAX_BATCH) {
        setError('too-many');
        return merged.slice(0, MAX_BATCH);
      }
      if (problem) setError(problem);
      return merged;
    });
  }

  async function handleConvert(): Promise<void> {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    clearResults();
    setProgress({ done: 0, total: files.length });
    try {
      const items = await convertImageBatch(files, { format, quality: quality / 100 }, {},
        (done, total) => setProgress({ done, total }));
      const nextRows: ResultRow[] = items.map((item, i) => {
        const url = item.ok && item.result ? URL.createObjectURL(item.result.blob) : null;
        if (url) urlsRef.current.push(url);
        return { ...item, url, inputBytes: files[i].size };
      });
      setRows(nextRows);
      setResultFormat(format);
      const okCount = nextRows.filter((r) => r.ok).length;
      if (okCount === 0) {
        setError(nextRows.some((r) => r.error === 'heic') ? 'heic' : 'failed');
      } else if (okCount > 1) {
        const zip = await buildConvertedZip(items);
        const url = URL.createObjectURL(zip);
        urlsRef.current.push(url);
        setZipBytes(zip.size);
        setZipUrl(url);
      }
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  const showsQuality = OUTPUT_FORMATS[format].supportsQuality;
  const okRows = rows.filter((r) => r.ok);
  const btnStyle = { minHeight: 36, padding: '0 12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', cursor: 'pointer' } as const;

  return (
    <ToolSection
      id="image-format-converter-title"
      titleBn="ছবির ধরন বদলান"
      titleEn="Convert image format"
      descBn="এক বা একাধিক ছবি JPG, PNG, WebP বা ICO-তে রূপান্তর করুন — ব্রাউজার যে ছবি খুলতে পারে, সেটাই চলবে।"
      descEn="Convert one or more images to JPG, PNG, WebP or ICO — anything the browser can open works."
    >
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
        onPaste={(e) => { if (e.clipboardData.files.length > 0) addFiles(e.clipboardData.files); }}
      >
        <div style={gridStyle}>
          <div>
            <label style={labelStyle} htmlFor="format-converter-file">{t({ bn: 'ছবির ফাইল', en: 'Image file' })}</label>
            <input id="format-converter-file" style={inputStyle} type="file" accept="image/*" multiple onChange={(e) => addFiles(e.target.files)} />
            <p style={noteStyle}>{t({ bn: `একসঙ্গে সর্বোচ্চ ${MAX_BATCH}টি ছবি — টেনে ছাড়া বা পেস্টও করা যায়।`, en: `Up to ${MAX_BATCH} images at once — drag-and-drop or paste works too.` })}</p>
          </div>
          <div>
            <label style={labelStyle} htmlFor="format-converter-output">{t({ bn: 'নতুন ধরন', en: 'New format' })}</label>
            <select id="format-converter-output" style={inputStyle} value={format} onChange={(e) => { setFormat(e.target.value as ConvertOutputFormat); clearResults(); }}>
              {FORMATS.map((f) => (
                <option key={f.value} value={f.value}>{t({ bn: f.bn, en: f.en })}</option>
              ))}
            </select>
          </div>
        </div>
        {files.length > 0 ? (
          <div style={{ marginTop: 10 }}>
            <p style={noteStyle}>
              {t({ bn: `${files.length}টি ছবি বাছা হয়েছে: `, en: `${files.length} image(s) chosen: ` })}
              {files.map((f) => f.name).join(', ')}
            </p>
            <button type="button" style={btnStyle} onClick={() => { setFiles([]); clearResults(); setError(null); }}>
              {t({ bn: 'সব সরান', en: 'Clear all' })}
            </button>
          </div>
        ) : null}
        {showsQuality ? (
          <div style={{ marginTop: 12 }}>
            <label style={labelStyle} htmlFor="format-converter-quality">
              {t({ bn: 'কোয়ালিটি', en: 'Quality' })} — {quality}%
            </label>
            <input id="format-converter-quality" style={{ width: '100%' }} type="range" min={10} max={100} value={quality} onChange={(e) => { setQuality(Number(e.target.value)); clearResults(); }} />
          </div>
        ) : null}
        <div style={{ marginTop: 14 }}>
          <Button onClick={() => void handleConvert()} loading={busy} disabled={files.length === 0}>
            {t({ bn: 'রূপান্তর করুন', en: 'Convert' })}
          </Button>
          {progress ? (
            <p style={noteStyle} role="status">
              {t({ bn: `রূপান্তর হচ্ছে: ${progress.done}/${progress.total}`, en: `Converting: ${progress.done}/${progress.total}` })}
            </p>
          ) : null}
        </div>
      </div>
      <PrivacyNote />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image'
            ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP, AVIF, BMP বা GIF)।', en: 'Choose an image file (JPG, PNG, WebP, AVIF, BMP or GIF).' })
            : error === 'heic'
              ? t({ bn: 'HEIC/HEIF ছবি এই টুলে খোলে না — HEIC থেকে JPG টুলটি ব্যবহার করুন।', en: 'HEIC/HEIF photos do not open in this tool — use the HEIC to JPG tool.' })
              : error === 'too-big'
                ? t({ bn: 'একটি ছবি ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'One photo is over 10 MB — choose a smaller photo.' })
                : error === 'too-many'
                  ? t({ bn: `একসঙ্গে সর্বোচ্চ ${MAX_BATCH}টি ছবি রাখা হয়েছে — বাকিগুলো বাদ গেছে।`, en: `Only the first ${MAX_BATCH} images were kept — the rest were skipped.` })
                  : t({ bn: 'রূপান্তর করা যায়নি — ছবিটি নষ্ট হতে পারে বা ব্রাউজার এই ধরন খুলতে পারে না।', en: 'Could not convert — the image may be corrupt or in a format this browser cannot open.' })}
        </p>
      ) : null}
      {rows.length > 0 && okRows.length > 0 ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: `তৈরি হয়েছে: ${okRows.length}টি `, en: `Ready: ${okRows.length} ` })}
              {OUTPUT_FORMATS[resultFormat ?? format].ext.toUpperCase()}
              {rows.length > okRows.length
                ? t({ bn: ` (${rows.length - okRows.length}টি হয়নি)`, en: ` (${rows.length - okRows.length} failed)` })
                : ''}
            </strong>
          </p>
          {zipUrl ? (
            <div style={{ marginBottom: 12 }}>
              <div style={tileGridStyle}>
                <Tile label={t({ bn: 'ZIP-এর আকার', en: 'ZIP size' })} value={formatBytes(zipBytes)} />
                <Tile label={t({ bn: 'ছবির সংখ্যা', en: 'Images' })} value={okRows.length} />
              </div>
              <a ref={zipRef} href={zipUrl} download={`converted-images-${OUTPUT_FORMATS[resultFormat ?? format].ext}.zip`} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
              <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => zipRef.current?.click()} />
            </div>
          ) : null}
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10 }}>
            {rows.map((row) => (
              <li key={row.outputName} style={{ border: '1px solid var(--line)', borderRadius: 8, padding: '10px 12px', background: 'var(--surface)' }}>
                {row.ok && row.result && row.url ? (
                  <>
                    <p style={{ margin: '0 0 6px', fontSize: 14, wordBreak: 'break-word' }}>
                      <strong>{row.outputName}</strong> — {row.result.width}×{row.result.height}
                      {t({ bn: ' পিক্সেল', en: ' px' })} · {formatBytes(row.inputBytes)} → {formatBytes(row.result.blob.size)}
                    </p>
                    {(resultFormat ?? format) !== 'ico' && rows.length === 1 ? (
                      <img src={row.url} alt={t({ bn: 'রূপান্তর করা ছবির প্রিভিউ', en: 'Preview of the converted image' })} style={previewStyle} />
                    ) : null}
                    <a ref={(el) => { if (el) rowRefs.current.set(row.outputName, el); }} href={row.url} download={row.outputName} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
                    <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => rowRefs.current.get(row.outputName)?.click()} />
                  </>
                ) : (
                  <p style={{ margin: 0, fontSize: 14, wordBreak: 'break-word' }}>
                    {row.inputName} — {row.error === 'heic'
                      ? t({ bn: 'HEIC/HEIF — HEIC থেকে JPG টুল ব্যবহার করুন।', en: 'HEIC/HEIF — use the HEIC to JPG tool.' })
                      : t({ bn: 'রূপান্তর হয়নি — ফাইলটি নষ্ট বা অসমর্থিত হতে পারে।', en: 'Could not convert — the file may be corrupt or unsupported.' })}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </ToolSection>
  );
}
