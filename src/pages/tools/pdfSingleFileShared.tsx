// Eduvelto — shared single-PDF file picker + output-name field
// (depth batch 4, 17 Dec 2026). Used by the PDF page remover,
// extractor, watermark, page-number and metadata-remover tools,
// which previously had a bare <input type="file">: no drag-and-drop,
// no paste, no way to clear the file, and re-picking the same file
// after an error did nothing (the input value never reset).
// Colours: Eduvelto brand — dark green #0a3d2c, gold #d9a441, NO orange.

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatFileSize } from '../../lib/tools/pdfSample';
import { inputStyle, labelStyle, noteStyle } from './toolShared';

const dropStyle: CSSProperties = {
  border: '2px dashed var(--line)',
  borderRadius: 12,
  padding: '14px 12px',
  background: 'var(--surface)',
};

const dropActiveStyle: CSSProperties = {
  ...dropStyle,
  border: '2px dashed #d9a441',
  background: 'var(--amber-soft)',
};

const clearButtonStyle: CSSProperties = {
  minHeight: 40,
  padding: '0 14px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--heading)',
  cursor: 'pointer',
  fontWeight: 600,
};

export interface PdfFilePickerProps {
  id: string;
  labelBn: string;
  labelEn: string;
  file: File | null;
  pageCount?: number | null;
  maxMb: number;
  onFile: (file: File) => void;
  onClear: () => void;
  /** Turn the paste listener off (second picker on a two-file tool,
   *  so one paste does not fill both slots with the same file). */
  disablePaste?: boolean;
}

export function PdfFilePicker(props: PdfFilePickerProps) {
  const { t } = useLanguage();
  const [dragging, setDragging] = useState(false);
  const onFileRef = useRef(props.onFile);
  onFileRef.current = props.onFile;

  // Paste a copied PDF file anywhere on the tool page. Only hijacks
  // the paste when the clipboard actually carries a file, so pasting
  // text into the option fields keeps working.
  const disablePaste = props.disablePaste ?? false;
  useEffect(() => {
    if (disablePaste) return;
    function onPaste(e: ClipboardEvent): void {
      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        e.preventDefault();
        onFileRef.current(files[0]);
      }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [disablePaste]);

  return (
    <div>
      <label style={labelStyle} htmlFor={props.id}>
        {t({ bn: props.labelBn, en: props.labelEn })}
      </label>
      <div
        style={dragging ? dropActiveStyle : dropStyle}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) props.onFile(dropped);
        }}
      >
        <input
          id={props.id}
          style={inputStyle}
          type="file"
          accept="application/pdf,.pdf"
          aria-describedby={`${props.id}-hint`}
          onChange={(e) => {
            const picked = e.target.files?.[0] ?? null;
            // Reset so picking the SAME file again (after an error or
            // a clear) fires onChange again.
            e.target.value = '';
            if (picked) props.onFile(picked);
          }}
        />
        <p id={`${props.id}-hint`} style={noteStyle}>
          {t({
            bn: disablePaste
              ? `ফাইলটি এখানে টেনে ছাড়তেও পারেন — সর্বোচ্চ ${props.maxMb} MB।`
              : `ফাইলটি এখানে টেনে ছাড়তে বা পেস্টও করতে পারেন — সর্বোচ্চ ${props.maxMb} MB।`,
            en: disablePaste
              ? `You can also drag the file here — at most ${props.maxMb} MB.`
              : `You can also drag the file here or paste it — at most ${props.maxMb} MB.`,
          })}
        </p>
        {props.file ? (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
            <p style={{ ...noteStyle, margin: 0 }} role="status">
              {t({ bn: 'ফাইল: ', en: 'File: ' })}
              <strong>{props.file.name}</strong>
              {` — ${formatFileSize(props.file.size)}`}
              {props.pageCount ? t({ bn: `, ${props.pageCount} পাতা`, en: `, ${props.pageCount} page(s)` }) : ''}
            </p>
            <button type="button" style={clearButtonStyle} onClick={props.onClear}>
              {t({ bn: 'ফাইল সরান', en: 'Remove file' })}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export interface PdfOutputNameFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
}

/** Editable download name. Sanitised at download time with
 *  sanitizePdfFileName(); changing the name does not invalidate a
 *  finished result, it only renames the download. */
export function PdfOutputNameField(props: PdfOutputNameFieldProps) {
  const { t } = useLanguage();
  return (
    <div style={{ marginTop: 12, maxWidth: 420 }}>
      <label style={labelStyle} htmlFor={props.id}>
        {t({ bn: 'নতুন ফাইলের নাম', en: 'New file name' })}
      </label>
      <input
        id={props.id}
        style={inputStyle}
        type="text"
        value={props.value}
        maxLength={110}
        onChange={(e) => props.onChange(e.target.value)}
        placeholder="document.pdf"
      />
    </div>
  );
}
