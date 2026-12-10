// Eduvelto — shared multi-file drop zone for the Files batch
// (6 Dec 2026). Same look as PdfBatchDropZone (gold-dashed zone,
// same CSS classes, which PdfBatchLayout injects) but with a
// `multiple` file input, for the tools that take many files at
// once. Renders inside ToolsDetailPage's PageShell.
import { useState, type CSSProperties, type ReactNode } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { visuallyHiddenStyle } from './toolPageShell';

const zoneLabelStyle: CSSProperties = {
  display: 'block',
  fontSize: 17,
  fontWeight: 700,
  color: 'var(--tool-primary, #0a3d2c)',
  marginBottom: 6,
};

const zoneHintStyle: CSSProperties = {
  display: 'block',
  fontSize: 14,
  lineHeight: 1.6,
  color: 'var(--muted)',
};

export function MultiFileDropZone(props: {
  inputId: string;
  labelBn: string;
  labelEn: string;
  hintBn: string;
  hintEn: string;
  accept?: string;
  onFiles: (files: FileList) => void;
  /** Rendered under the dashed zone (file list, sample button). */
  below?: ReactNode;
}) {
  const { t } = useLanguage();
  const [dragOver, setDragOver] = useState(false);
  return (
    <div>
      <label
        htmlFor={props.inputId}
        className={dragOver ? 'ev-pdf2b-zone ev-pdf2b-zone-drag' : 'ev-pdf2b-zone'}
        style={{ display: 'block' }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files.length > 0) props.onFiles(e.dataTransfer.files);
        }}
      >
        <span style={zoneLabelStyle}>{t({ bn: props.labelBn, en: props.labelEn })}</span>
        <span style={zoneHintStyle}>{t({ bn: props.hintBn, en: props.hintEn })}</span>
        <input
          id={props.inputId}
          style={visuallyHiddenStyle}
          type="file"
          accept={props.accept}
          multiple
          onChange={(e) => {
            if (e.target.files) props.onFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </label>
      {props.below}
    </div>
  );
}
