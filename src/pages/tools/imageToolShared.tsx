// Eduvelto — shared bits for the depth-4 image tools (17 Dec 2026):
// drag/drop + paste file intake, clear/reset button, quality slider,
// honest shared error text and Bangla-digit numbers. Used by the
// cropper, rotate/flip, watermark, join-images and HEIC tools so the
// behaviour stays identical across them instead of copy-pasted.

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';
import { errorStyle, inputStyle, labelStyle, noteStyle } from './toolShared';

/** Extensions browsers can decode as a still image (HEIC excluded). */
export const IMAGE_EXT_RE = /\.(jpe?g|png|webp|avif|jfif|bmp|gif)$/i;

/** HEIC/HEIF by MIME or extension — canvas tools cannot decode these. */
export function isHeicLike(file: File): boolean {
  return (
    file.type === 'image/heic' ||
    file.type === 'image/heif' ||
    /\.hei[cf]$/i.test(file.name)
  );
}

/**
 * Accept an image even when the picker reports an empty MIME type
 * (common on Android downloads) as long as the extension says image.
 * HEIC is rejected here; callers check isHeicLike first for the
 * specific error.
 */
export function isAcceptedImage(file: File): boolean {
  if (isHeicLike(file)) return false;
  return file.type.startsWith('image/') || IMAGE_EXT_RE.test(file.name);
}

/** "photo.JPG" + "-cropped" + "png" -> "photo-cropped.png". */
export function imageOutputName(fileName: string, suffix: string, ext: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  const stem = base.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]/g, '_') || 'image';
  return `${stem}${suffix}.${ext}`;
}

/** Number in the UI language's digits (Bangla digits on /bn). */
export function localNum(lang: string, value: number | string): string {
  return lang === 'bn' ? toBanglaDigits(value) : String(value);
}

/**
 * Paste files anywhere on the tool (Ctrl+V). Only fires when the
 * clipboard actually carries files, so pasting text into inputs
 * (watermark text, gap) keeps working normally.
 */
export function usePasteFiles(onFiles: (files: File[]) => void): void {
  // Latest callback in a ref: callers like join-images read current
  // state (the already-chosen files) inside the handler.
  const handlerRef = useRef(onFiles);
  handlerRef.current = onFiles;
  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const files = e.clipboardData?.files;
      if (!files || files.length === 0) return;
      e.preventDefault();
      handlerRef.current(Array.from(files));
    }
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, []);
}

const dragOutline: CSSProperties = {
  outline: '2px dashed var(--brand-green, #0a3d2c)',
  outlineOffset: 4,
  borderRadius: 8,
};

/** Drag/drop wrapper around a file input, with a paste hint. */
export function DropArea({
  onFiles,
  multiple = false,
  children,
}: {
  onFiles: (files: File[]) => void;
  multiple?: boolean;
  children: ReactNode;
}) {
  const { t } = useLanguage();
  const [dragOver, setDragOver] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1));
      }}
      style={dragOver ? dragOutline : undefined}
    >
      {children}
      <p style={noteStyle}>
        {multiple
          ? t({
              bn: 'ছবি টেনে এনে ছাড়তে বা পেস্টও (Ctrl+V) করতে পারেন।',
              en: 'You can also drag & drop images here, or paste them (Ctrl+V).',
            })
          : t({
              bn: 'ছবি টেনে এনে ছাড়তে বা পেস্টও (Ctrl+V) করতে পারেন।',
              en: 'You can also drag & drop an image here, or paste one (Ctrl+V).',
            })}
      </p>
    </div>
  );
}

const secondaryButtonStyle: CSSProperties = {
  minHeight: 44,
  padding: '8px 16px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--heading)',
  fontWeight: 600,
  cursor: 'pointer',
};

/** Clear/reset back to the empty state. */
export function ClearButton({ onClear }: { onClear: () => void }) {
  const { t } = useLanguage();
  return (
    <button type="button" onClick={onClear} style={secondaryButtonStyle}>
      {t({ bn: 'সব মুছে ফেলুন', en: 'Clear all' })}
    </button>
  );
}

/** JPG/WebP quality slider, 50–100% (PNG is lossless: hide it there). */
export function QualityField({
  id,
  quality,
  onChange,
}: {
  id: string;
  quality: number;
  onChange: (quality: number) => void;
}) {
  const { t, lang } = useLanguage();
  const pct = Math.round(quality * 100);
  return (
    <div style={{ marginTop: 12 }}>
      <label style={labelStyle} htmlFor={id}>
        {t({ bn: 'কোয়ালিটি', en: 'Quality' })} — {localNum(lang, pct)}%
      </label>
      <input
        id={id}
        style={{ ...inputStyle, padding: 0 }}
        type="range"
        min={50}
        max={100}
        step={1}
        value={pct}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
      />
      <p style={noteStyle}>
        {t({
          bn: 'বেশি কোয়ালিটিতে বিবরণ বেশি থাকে, ফাইলও বড় হয়।',
          en: 'Higher quality keeps more detail and makes a larger file.',
        })}
      </p>
    </div>
  );
}

export type ImageToolError =
  | 'not-image'
  | 'heic'
  | 'too-big'
  | 'unreadable'
  | 'failed'
  | null;

/** Shared honest bn+en error line for the image tools. */
export function ImageErrorText({
  error,
  failedBn,
  failedEn,
}: {
  error: ImageToolError;
  failedBn: string;
  failedEn: string;
}) {
  const { t } = useLanguage();
  if (!error) return null;
  return (
    <p style={errorStyle} role="alert">
      {error === 'not-image'
        ? t({
            bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।',
            en: 'Choose an image file (JPG, PNG, WebP or similar).',
          })
        : error === 'heic'
          ? t({
              bn: 'HEIC ছবি এই টুলে সরাসরি খোলে না — আগে HEIC to JPG টুল দিয়ে JPG করে নিন।',
              en: 'HEIC photos do not open directly in this tool — convert to JPG first with the HEIC to JPG tool.',
            })
          : error === 'too-big'
            ? t({
                bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।',
                en: 'The file is over 10 MB — choose a smaller file.',
              })
            : error === 'unreadable'
              ? t({
                  bn: 'ছবিটি পড়া যায়নি — ফাইলটি নষ্ট বা অসমর্থিত হতে পারে।',
                  en: 'The image could not be read — it may be corrupt or unsupported.',
                })
              : t({ bn: failedBn, en: failedEn })}
    </p>
  );
}
