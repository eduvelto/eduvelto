// Eduvelto — Image DPI checker tool UI (pi7 image-tools build, 5 Dec 2026).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Reads the DPI written in a JPG/PNG file and rewrites it — the pixels
// are untouched, so the image looks identical. The file is read with a
// FileReader into an ArrayBuffer and the result downloads via
// downloadBlob. WebP/GIF carry no DPI field this tool can rewrite, so
// they get an honest error. All processing is 100% in the browser; the
// file never leaves the device.

import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  DPI_PRESETS, validateDpi, detectDpiFileKind, isSupportedDpiFile, readDpi, setDpi, dpiFileName,
} from '../../lib/tools/imageDpi';
import { downloadBlob, formatBytes } from '../../lib/tools/imageCanvas';
import { ToolSection } from './eduToolUi';
import {
  inputStyle, labelStyle, gridStyle, noteStyle, errorStyle, resultStyle,
  Tile, tileGridStyle, PrivacyNote, isOverLimit,
} from './toolShared';

export function ImageDpiTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [currentDpi, setCurrentDpi] = useState<number | null>(null);
  const [currentKnown, setCurrentKnown] = useState(false);
  const [newDpi, setNewDpi] = useState('300');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultDpi, setResultDpi] = useState<number | null>(null);
  const [resultBytes, setResultBytes] = useState(0);

  function handleFile(next: File | null): void {
    setResultBlob(null);
    setResultDpi(null);
    setCurrentKnown(false);
    setCurrentDpi(null);
    setBytes(null);
    setError(null);
    if (!next) {
      setFile(null);
      return;
    }
    if (isOverLimit(next)) {
      setFile(null);
      setError('too-big');
      return;
    }
    if (!isSupportedDpiFile(next)) {
      setFile(null);
      setError('unsupported');
      return;
    }
    setFile(next);
    // Read the file into an ArrayBuffer (FileReader, per the brief).
    const reader = new FileReader();
    reader.onload = () => {
      const buf = reader.result as ArrayBuffer | null;
      if (!buf) {
        setError('failed');
        return;
      }
      const data = new Uint8Array(buf);
      setBytes(data);
      if (!detectDpiFileKind(data)) {
        setError('unsupported');
        return;
      }
      setCurrentDpi(readDpi(data));
      setCurrentKnown(true);
    };
    reader.onerror = () => setError('failed');
    reader.readAsArrayBuffer(next);
  }

  function handleSetDpi(): void {
    if (!file || !bytes) return;
    const dpi = Number(newDpi);
    try {
      validateDpi(dpi);
    } catch {
      setError('bad-dpi');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const out = setDpi(bytes, dpi);
      const blob = new Blob([out as BlobPart], { type: file.type });
      setResultBlob(blob);
      setResultBytes(blob.size);
      setResultDpi(dpi);
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  const downloadName = file && resultDpi !== null ? dpiFileName(file.name, resultDpi) : 'photo.jpg';

  return (
    <ToolSection
      id="image-dpi-title"
      titleBn="ছবির DPI দেখুন ও বদলান"
      titleEn="Check & change image DPI"
      descBn="JPG বা PNG ছবির DPI দেখুন এবং নতুন DPI বসান — শুধু ফাইলের হেডার বদলায়, ছবির পিক্সেল একটুও বদলায় না। ফাইল আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।"
      descEn="See a JPG or PNG image's DPI and set a new one — only the file header changes, the pixels stay exactly the same. The file stays on your device and is never uploaded."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="image-dpi-file">{t({ bn: 'ছবির ফাইল (JPG/PNG)', en: 'Image file (JPG/PNG)' })}</label>
          <input id="image-dpi-file" style={inputStyle} type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="image-dpi-new">{t({ bn: 'নতুন DPI', en: 'New DPI' })}</label>
          <input id="image-dpi-new" style={inputStyle} type="number" min="1" max="10000" step="1" inputMode="numeric" value={newDpi} onChange={(e) => setNewDpi(e.target.value)} placeholder="300" />
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        {DPI_PRESETS.map((dpi) => (
          <button
            key={dpi}
            type="button"
            style={{ minHeight: 44, padding: '8px 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
            onClick={() => setNewDpi(String(dpi))}
          >
            {dpi} DPI
          </button>
        ))}
      </div>
      {file && currentKnown ? (
        <p style={noteStyle}>
          {t({ bn: 'এখনকার DPI: ', en: 'Current DPI: ' })}
          <strong>{currentDpi === null ? t({ bn: 'লেখা নেই', en: 'Not written' }) : `${currentDpi} DPI`}</strong>
          {t({ bn: ' — ফাইলের আকার: ', en: ' — File size: ' })}
          {formatBytes(file.size)}
        </p>
      ) : null}
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleSetDpi()} loading={busy} disabled={!file || !bytes}>
          {t({ bn: 'DPI বদলান', en: 'Change DPI' })}
        </Button>
      </div>
      <PrivacyNote />
      <p style={noteStyle}>
        {t({
          bn: 'DPI বদলালে ছবির চেহারা বদলায় না — শুধু প্রিন্ট/প্রকাশনার জন্য লেখা DPI মানটি বদলায়।',
          en: 'Changing the DPI does not change how the image looks — it only changes the DPI value written for printing/publishing.',
        })}
      </p>
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'unsupported'
            ? t({ bn: 'শুধু JPG ও PNG ফাইলের DPI বদলানো যায় — WebP, GIF বা অন্য ধরনের ফাইলে DPI লেখার জায়গা নেই।', en: 'Only JPG and PNG files support DPI changes — WebP, GIF and other formats have no DPI field to rewrite.' })
            : error === 'too-big'
              ? t({ bn: 'ছবিটি ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'The photo is over 10 MB — choose a smaller photo.' })
              : error === 'bad-dpi'
                ? t({ bn: 'DPI ১ থেকে ১০০০০-এর মধ্যে পূর্ণসংখ্যা দিন।', en: 'Enter a whole-number DPI between 1 and 10000.' })
                : t({ bn: 'DPI পড়া বা বদলানো যায়নি — ফাইলটি নষ্ট হতে পারে।', en: 'Could not read or change the DPI — the file may be corrupt.' })}
        </p>
      ) : null}
      {resultBlob && resultDpi !== null ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'নতুন DPI: ', en: 'New DPI: ' })}
              {resultDpi} DPI
            </strong>
          </p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'আগের DPI', en: 'Previous DPI' })} value={currentDpi === null ? t({ bn: 'লেখা নেই', en: 'Not written' }) : `${currentDpi} DPI`} />
            <Tile label={t({ bn: 'নতুন DPI', en: 'New DPI' })} value={`${resultDpi} DPI`} />
            <Tile label={t({ bn: 'ফাইলের আকার', en: 'File size' })} value={formatBytes(resultBytes)} />
          </div>
          <RewardedAdButton
            lang={lang}
            durationSeconds={15}
            onFreeDownload={() => {
              if (resultBlob) downloadBlob(resultBlob, downloadName);
            }}
          />
        </div>
      ) : null}
    </ToolSection>
  );
}
