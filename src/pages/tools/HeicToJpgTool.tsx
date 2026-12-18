// Eduvelto — HEIC to JPG tool UI (27 Nov 2026).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/heicToJpg.ts (heic2any 0.0.4, lazy).
// Depth-4 (17 Dec 2026): drag/drop + paste and clear/reset, quality
// change invalidates a stale result, real file-size formatting,
// Bangla-digit quality.
// Batch (18 Dec 2026, Phase 2 final): several HEIC photos at once
// at the same quality, per-file downloads plus one ZIP, progress,
// per-file honest errors, remove-one and clear-all.

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  buildHeicZip, convertHeicBatch, isHeicFile, validateHeicQuality,
  HEIC_MAX_BATCH, HEIC_MAX_MB, type BatchHeicItem,
} from '../../lib/tools/heicToJpg';
import {
  cardStyle, errorStyle, fmtBytes, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, inputStyle, isOverLimit, labelStyle,
  noteStyle, PrivacyNote, resultStyle, Tile, tileGridStyle, trustChipStyle,
} from './toolShared';
import { ClearButton, DropArea, localNum, usePasteFiles } from './imageToolShared';

type HeicError = 'not-heic' | 'too-big' | 'too-many' | 'failed' | null;

interface ResultRow extends BatchHeicItem {
  url: string | null;
  inputBytes: number;
  dims: { width: number; height: number } | null;
}

const smallButtonStyle: CSSProperties = {
  minHeight: 36,
  padding: '6px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--heading)',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
};

/** Real JPG dimensions, or null when they cannot be read — the
 *  converted file is still delivered either way. */
function readDims(url: string): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export function HeicToJpgTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState(0.92);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<HeicError>(null);
  const [rows, setRows] = useState<ResultRow[]>([]);
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [zipBytes, setZipBytes] = useState(0);
  const rowRefs = useRef(new Map<string, HTMLAnchorElement>());
  const zipRef = useRef<HTMLAnchorElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const urlsRef = useRef<string[]>([]);

  function revokeAll(): void {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
  }

  function clearResult(): void {
    revokeAll();
    setRows([]);
    setZipUrl(null);
    setZipBytes(0);
  }

  useEffect(() => revokeAll, []);

  /** Add photos to the batch; rejected ones get an honest error line
   *  while the accepted ones stay. */
  function addFiles(list: FileList | File[] | null): void {
    if (!list || list.length === 0) return;
    clearResult();
    const accepted: File[] = [];
    let problem: HeicError = null;
    for (const next of Array.from(list)) {
      if (!isHeicFile(next, next.name)) {
        problem = 'not-heic';
        continue;
      }
      if (isOverLimit(next, HEIC_MAX_MB)) {
        problem = 'too-big';
        continue;
      }
      accepted.push(next);
    }
    setFiles((prev) => {
      const merged = [...prev, ...accepted];
      if (merged.length > HEIC_MAX_BATCH) {
        setError('too-many');
        return merged.slice(0, HEIC_MAX_BATCH);
      }
      setError(problem);
      return merged;
    });
  }

  function removeFile(index: number): void {
    clearResult();
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  usePasteFiles((pasted) => addFiles(pasted));

  function handleClear(): void {
    clearResult();
    setFiles([]);
    setError(null);
    setQuality(0.92);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleConvert(): Promise<void> {
    if (files.length === 0) return;
    try {
      validateHeicQuality(quality);
    } catch {
      setError('failed');
      return;
    }
    setBusy(true);
    setError(null);
    clearResult();
    setProgress({ done: 0, total: files.length });
    try {
      const items = await convertHeicBatch(files, quality, {}, (done, total) =>
        setProgress({ done, total }),
      );
      const nextRows: ResultRow[] = await Promise.all(
        items.map(async (item, i) => {
          const url = item.ok && item.blob ? URL.createObjectURL(item.blob) : null;
          if (url) urlsRef.current.push(url);
          return {
            ...item,
            url,
            inputBytes: files[i].size,
            dims: url ? await readDims(url) : null,
          };
        }),
      );
      setRows(nextRows);
      const okCount = nextRows.filter((r) => r.ok).length;
      if (okCount === 0) {
        setError('failed');
      } else if (okCount > 1) {
        const zip = await buildHeicZip(items);
        const url = URL.createObjectURL(zip);
        urlsRef.current.push(url);
        setZipBytes(zip.size);
        setZipUrl(url);
      }
    } catch {
      clearResult();
      setError('failed');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  const okRows = rows.filter((r) => r.ok && r.blob && r.url);

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="heic-to-jpg-title">
      <div style={heroStyle}>
        <h2 id="heic-to-jpg-title" style={heroTitleStyle}>{t({ bn: 'এইচইআইসি থেকে জেপিজি', en: 'HEIC to JPG' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'আইফোনের এক বা একাধিক HEIC ছবিকে JPG-তে রূপান্তর করুন, যাতে সব জায়গায় খোলা যায়।', en: 'Convert one or more iPhone HEIC photos to JPG so they open everywhere.' })}</p>
        <span style={trustChipStyle}>heic2any (libheif) • 0.0.4</span>
        <span style={trustChipStyle}>{t({ bn: '১০ MB পর্যন্ত', en: 'Up to 10 MB' })}</span>
      </div>
      <DropArea multiple onFiles={(dropped) => addFiles(dropped)}>
        <label style={labelStyle} htmlFor="heic-jpg-file">{t({ bn: 'HEIC ছবি', en: 'HEIC photo' })}</label>
        <input id="heic-jpg-file" ref={fileInputRef} style={inputStyle} type="file" accept=".heic,.heif,image/heic,image/heif" multiple onChange={(e) => addFiles(e.target.files)} />
        <p style={noteStyle}>
          {t({
            bn: `একসঙ্গে সর্বোচ্চ ${localNum(lang, HEIC_MAX_BATCH)}টি ছবি, প্রতিটি সর্বোচ্চ ${localNum(lang, HEIC_MAX_MB)} MB।`,
            en: `Up to ${HEIC_MAX_BATCH} photos at once, each at most ${HEIC_MAX_MB} MB.`,
          })}
        </p>
      </DropArea>
      {files.length > 0 ? (
        <div style={{ marginTop: 10 }}>
          <p style={noteStyle} role="status">
            {t({
              bn: `${localNum(lang, files.length)}টি ছবি বাছা হয়েছে`,
              en: `${files.length} photo(s) chosen`,
            })}
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0', display: 'grid', gap: 6 }}>
            {files.map((f, i) => (
              <li
                key={`${f.name}-${f.size}-${i}`}
                style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: 'var(--heading)' }}
              >
                <span style={{ flex: 1, wordBreak: 'break-word' }}>
                  {f.name} — {fmtBytes(f.size)}
                </span>
                <button
                  type="button"
                  style={smallButtonStyle}
                  onClick={() => removeFile(i)}
                  disabled={busy}
                  aria-label={t({ bn: `${f.name} সরান`, en: `Remove ${f.name}` })}
                >
                  {t({ bn: 'সরান', en: 'Remove' })}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {files.length > 0 ? (
        <div style={{ marginTop: 12 }}>
          <label style={labelStyle} htmlFor="heic-jpg-quality">
            {t({ bn: 'JPG কোয়ালিটি', en: 'JPG quality' })} — {localNum(lang, Math.round(quality * 100))}%
          </label>
          <input
            id="heic-jpg-quality"
            style={{ width: '100%', minHeight: 44 }}
            type="range"
            min={50}
            max={100}
            value={Math.round(quality * 100)}
            onChange={(e) => { clearResult(); setQuality(Number(e.target.value) / 100); }}
          />
          <p style={noteStyle}>
            {t({
              bn: 'একই মান সব ছবিতে প্রযোজ্য হবে।',
              en: 'The same quality applies to every photo.',
            })}
          </p>
        </div>
      ) : null}
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleConvert()} loading={busy} disabled={files.length === 0}>
          {t({ bn: 'JPG-তে রূপান্তর করুন', en: 'Convert to JPG' })}
        </Button>
        {files.length > 0 ? <ClearButton onClear={handleClear} /> : null}
      </div>
      {progress ? (
        <p style={noteStyle} role="status">
          {t({
            bn: `রূপান্তর হচ্ছে: ${localNum(lang, progress.done)}/${localNum(lang, progress.total)}`,
            en: `Converting: ${progress.done}/${progress.total}`,
          })}
        </p>
      ) : null}
      <PrivacyNote limitMb={HEIC_MAX_MB} />
      <p style={noteStyle}>
        {t({
          bn: 'আইফোনে নতুন ছবি সরাসরি JPG-তে তুলতে চাইলে সেটিংসে ক্যামেরা ফরম্যাট "Most Compatible" করে নিন। লাইভ ছবির ক্ষেত্রে শুধু মূল স্থির ছবিটিই বদলানো হয়।',
          en: 'To take new iPhone photos directly as JPG, set the camera format to "Most Compatible" in Settings. For a live photo, only the main still photo is converted.',
        })}
      </p>
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-heic'
            ? t({
                bn: 'একটি ফাইল HEIC/HEIF নয় — সেটি বাদ গেছে। শুধু .heic বা .heif ছবি চলবে।',
                en: 'One file is not HEIC/HEIF — it was skipped. Only .heic or .heif photos work.',
              })
            : error === 'too-big'
              ? t({
                  bn: `একটি ছবি ${localNum(lang, HEIC_MAX_MB)} MB-এর বেশি — সেটি বাদ গেছে, বাকিগুলো রাখা হয়েছে।`,
                  en: `One photo is over ${HEIC_MAX_MB} MB — it was skipped and the rest were kept.`,
                })
              : error === 'too-many'
                ? t({
                    bn: `একসঙ্গে সর্বোচ্চ ${localNum(lang, HEIC_MAX_BATCH)}টি ছবি রাখা হয়েছে — বাকিগুলো বাদ গেছে।`,
                    en: `Only the first ${HEIC_MAX_BATCH} photos were kept — the rest were skipped.`,
                  })
                : t({
                    bn: 'রূপান্তর করা যায়নি — ছবিগুলো নষ্ট হতে পারে বা HEIC নয়। আবার চেষ্টা করুন।',
                    en: 'Could not convert — the photos may be corrupt or not HEIC files. Please try again.',
                  })}
        </p>
      ) : null}
      {rows.length > 0 && okRows.length > 0 ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'JPG তৈরি হয়েছে', en: 'JPG created' })}</p>
          <p style={headlineStyle}>JPG</p>
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({
                bn: `তৈরি হয়েছে: ${localNum(lang, okRows.length)}টি JPG`,
                en: `Ready: ${okRows.length} JPG(s)`,
              })}
              {rows.length > okRows.length
                ? t({
                    bn: ` (${localNum(lang, rows.length - okRows.length)}টি হয়নি)`,
                    en: ` (${rows.length - okRows.length} failed)`,
                  })
                : ''}
            </strong>
          </p>
          {zipUrl ? (
            <div style={{ marginBottom: 12 }}>
              <div style={tileGridStyle}>
                <Tile label={t({ bn: 'ZIP-এর আকার', en: 'ZIP size' })} value={fmtBytes(zipBytes)} />
                <Tile label={t({ bn: 'ছবির সংখ্যা', en: 'Photos' })} value={localNum(lang, okRows.length)} />
              </div>
              <a ref={zipRef} href={zipUrl} download="heic-photos-jpg.zip" style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
              <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => zipRef.current?.click()} />
            </div>
          ) : null}
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10 }}>
            {rows.map((row, i) => (
              <li
                key={`${row.inputName}-${i}`}
                style={{ border: '1px solid var(--line)', borderRadius: 8, padding: '10px 12px', background: 'var(--surface)' }}
              >
                {row.ok && row.blob && row.url ? (
                  <>
                    <p style={{ margin: '0 0 6px', fontSize: 15, wordBreak: 'break-word' }}>
                      <strong>{row.outputName}</strong>
                    </p>
                    <div style={tileGridStyle}>
                      <Tile label={t({ bn: 'আগের আকার', en: 'Original size' })} value={fmtBytes(row.inputBytes)} />
                      <Tile label={t({ bn: 'JPG আকার', en: 'JPG size' })} value={fmtBytes(row.blob.size)} />
                      <Tile
                        label={t({ bn: 'আকার (পিক্সেল)', en: 'Dimensions (px)' })}
                        value={row.dims ? `${localNum(lang, row.dims.width)}×${localNum(lang, row.dims.height)}` : '—'}
                      />
                    </div>
                    {rows.length === 1 ? (
                      <img src={row.url} alt={row.outputName} style={{ width: '100%', maxWidth: 320, borderRadius: 8, marginTop: 12, display: 'block' }} />
                    ) : null}
                    <a
                      ref={(el) => {
                        if (el) rowRefs.current.set(row.outputName, el);
                      }}
                      href={row.url}
                      download={row.outputName}
                      style={{ display: 'none' }}
                      aria-hidden="true"
                      tabIndex={-1}
                    />
                    <RewardedAdButton
                      lang={lang}
                      durationSeconds={15}
                      onFreeDownload={() => rowRefs.current.get(row.outputName)?.click()}
                    />
                  </>
                ) : (
                  <p style={{ margin: 0, fontSize: 14, wordBreak: 'break-word' }}>
                    {row.inputName} —{' '}
                    {row.error === 'not-heic'
                      ? t({ bn: 'HEIC/HEIF ছবি নয়।', en: 'Not a HEIC/HEIF photo.' })
                      : row.error === 'too-big'
                        ? t({
                            bn: `ছবিটি ${localNum(lang, HEIC_MAX_MB)} MB-এর বেশি।`,
                            en: `The photo is over ${HEIC_MAX_MB} MB.`,
                          })
                        : t({
                            bn: 'রূপান্তর হয়নি — ছবিটি নষ্ট হতে পারে বা HEIC নয়।',
                            en: 'Could not convert — the photo may be corrupt or not a HEIC file.',
                          })}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
