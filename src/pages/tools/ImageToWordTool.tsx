// Eduvelto — Image to Word tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Upload 1+ images -> a .docx with one image per page, built 100% in
// the browser with the `docx` package (dynamic import inside the logic
// module). WebP images are converted to PNG on a canvas first, because
// `docx` cannot embed WebP directly. Files never leave the device.

import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildImagesDocx, docxImageType, type DocxImageEntry } from '../../lib/tools/imageToWord';
import { canvasToBlob, loadImageFromFile } from '../../lib/tools/imageCanvas';
import { ToolSection } from './eduToolUi';
import {
  errorStyle, gridStyle, inputStyle, isOverLimit, labelStyle, noteStyle,
  PrivacyNote, resultStyle,
} from './toolShared';

export function ImageToWordTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [result, setResult] = useState<{ count: number; bytes: number } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  function handleFiles(next: FileList | null): void {
    setResultUrl(null);
    setResult(null);
    setError(null);
    if (!next || next.length === 0) {
      setFiles([]);
      return;
    }
    const list = Array.from(next);
    const bad = list.find((f) => !f.type.startsWith('image/'));
    if (bad) {
      setFiles([]);
      setError('not-image');
      return;
    }
    const big = list.find((f) => isOverLimit(f));
    if (big) {
      setFiles([]);
      setError('too-big');
      return;
    }
    setFiles(list);
  }

  /** Read one file as a `docx` image entry; non-docx types (WebP) go via canvas -> PNG. */
  async function toDocxEntry(file: File): Promise<DocxImageEntry> {
    const direct = docxImageType(file.type);
    const img = await loadImageFromFile(file);
    if (direct) {
      return { data: await file.arrayBuffer(), type: direct, width: img.naturalWidth, height: img.naturalHeight };
    }
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get a 2d canvas context to draw this image');
    ctx.drawImage(img, 0, 0);
    const png = await canvasToBlob(canvas, 'image/png');
    return { data: await png.arrayBuffer(), type: 'png', width: img.naturalWidth, height: img.naturalHeight };
  }

  async function handleBuild(): Promise<void> {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    setResultUrl(null);
    setResult(null);
    try {
      const entries = await Promise.all(files.map((f) => toDocxEntry(f)));
      const blob = await buildImagesDocx(entries);
      setResult({ count: entries.length, bytes: blob.size });
      setResultUrl(URL.createObjectURL(blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolSection
      id="image-to-word-title"
      titleBn="ছবি থেকে Word"
      titleEn="Image to Word"
      descBn="এক বা একাধিক ছবি দিয়ে Word (.docx) ফাইল বানান — প্রতিটি ছবি আলাদা পাতায় থাকবে। ফাইল আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।"
      descEn="Make a Word (.docx) file from one or more images — each image on its own page. Files stay on your device and are never uploaded."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="img-word-files">
            {t({ bn: 'ছবির ফাইল (একাধিক চলবে)', en: 'Image files (several allowed)' })}
          </label>
          <input
            id="img-word-files"
            style={inputStyle}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      </div>
      {files.length > 0 ? (
        <p style={noteStyle}>
          {t({ bn: 'বাছা হয়েছে: ', en: 'Selected: ' })}
          {files.length} {t({ bn: 'টি ছবি', en: 'image(s)' })} — {files.map((f) => f.name).join(', ')}
        </p>
      ) : null}
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleBuild()} loading={busy} disabled={files.length === 0}>
          {t({ bn: 'Word ফাইল বানান', en: 'Build Word file' })}
        </Button>
      </div>
      <PrivacyNote />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image'
            ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG, WebP or similar).' })
            : error === 'too-big'
              ? t({ bn: 'একটি ফাইল ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'One file is over 10 MB — choose a smaller file.' })
              : t({ bn: 'Word ফাইল বানানো যায়নি — ফাইলগুলো নষ্ট বা অসমর্থিত হতে পারে।', en: 'Could not build the Word file — the files may be corrupt or unsupported.' })}
        </p>
      ) : null}
      {resultUrl && result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'Word ফাইল তৈরি — ', en: 'Word file ready — ' })}
              {result.count} {t({ bn: 'টি ছবি, ', en: 'image(s), ' })}
              {(result.bytes / 1024).toFixed(1)} KB
            </strong>
          </p>
          <p style={{ margin: '0 0 6px', fontSize: 14, color: 'var(--muted)' }}>
            {t({
              bn: 'প্রতিটি ছবি আলাদা পাতায় আছে, পাতার মাপের ভেতরে ফিট করা হয়েছে।',
              en: 'Each image is on its own page, fitted inside the page area.',
            })}
          </p>
          <a ref={downloadRef} href={resultUrl} download="images.docx" style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={30} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </ToolSection>
  );
}
