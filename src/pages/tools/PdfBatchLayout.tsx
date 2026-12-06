// Eduvelto — side-by-side tool layout for the PDF batch (6 Dec 2026,
// slice 2b). STRUCTURE ONLY follows PrintxPDF's Merge PDF page
// (drop zone left, "Set your options" panel right, stacked on
// mobile); the VISUAL design is Eduvelto's own — white cards on the
// warm-cream page, dark green #0a3d2c text, gold #d9a441 as the single
// accent. No dark-green page background, no orange buttons, no orange
// accents. The Run button is GOLD with dark-green text.
//
// Used by the four slice-2b tools (blank-page-remover,
// grayscale-converter, image-extractor, pdf-to-markdown). The Batch 0
// shell (ToolsDetailPage) still renders the H1, trust badges and the
// 1-2-3 steps strip above this layout.
import { useState, type CSSProperties, type ReactNode } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { visuallyHiddenStyle } from './toolPageShell';

const LAYOUT_CSS = `
.ev-pdf2b-cols{display:flex;gap:20px;align-items:flex-start}
.ev-pdf2b-drop{flex:1.15 1 0;min-width:0}
.ev-pdf2b-opts{flex:1 1 0;min-width:0}
@media (max-width:860px){
  .ev-pdf2b-cols{flex-direction:column}
  .ev-pdf2b-drop,.ev-pdf2b-opts{width:100%}
}
.ev-pdf2b-zone{border:2px dashed #d9a441;border-radius:16px;padding:40px 20px;min-height:180px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:#ffffff;cursor:pointer;transition:background .15s ease,border-color .15s ease}
.ev-pdf2b-zone:hover{background:#fdf9ef}
.ev-pdf2b-zone-drag{background:#faf3dd;border-color:#0a3d2c}
`;

// The drop-zone rules, self-contained (6 Dec 2026, owner video
// gap-fix — measured on the live merger page: PdfBatchDropZone
// renders WITHOUT PdfBatchLayout on some tools, so the zone rules
// must live here, not only in LAYOUT_CSS. Without them the label
// falls back to the inline display:flex row and the label/hint
// overlap side by side).
const ZONE_CSS = `
.ev-pdf2b-zone{border:2px dashed #d9a441;border-radius:16px;padding:40px 20px;min-height:180px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:#ffffff;cursor:pointer;transition:background .15s ease,border-color .15s ease}
.ev-pdf2b-zone:hover{background:#fdf9ef}
.ev-pdf2b-zone-drag{background:#faf3dd;border-color:#0a3d2c}
`;

const optionsPanelStyle: CSSProperties = {
  background: '#ffffff',
  border: '1px solid var(--line)',
  borderRadius: 16,
  padding: '20px 18px',
  boxShadow: 'var(--shadow-sm)',
};

const optionsTitleStyle: CSSProperties = {
  margin: '0 0 14px',
  fontSize: 17,
  fontWeight: 700,
  color: '#0a3d2c',
};

const runButtonStyle: CSSProperties = {
  width: '100%',
  minHeight: 48,
  padding: '0 18px',
  borderRadius: 10,
  border: 'none',
  background: '#d9a441',
  color: '#0a3d2c',
  fontSize: 16,
  fontWeight: 700,
  cursor: 'pointer',
};

const removeButtonStyle: CSSProperties = {
  minHeight: 44,
  padding: '0 16px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: '#0a3d2c',
  fontSize: 15,
  fontWeight: 600,
  cursor: 'pointer',
};

const noteStyle: CSSProperties = {
  margin: '10px 0 0',
  fontSize: 13,
  lineHeight: 1.6,
  color: 'var(--muted)',
};

/** Shared "About / How-to / FAQ" section styles for the batch-2b tools. */
export const infoSectionStyle: CSSProperties = {
  marginTop: 24,
  paddingTop: 20,
  borderTop: '1px solid var(--line)',
};

export const infoTitleStyle: CSSProperties = {
  margin: '18px 0 8px',
  fontSize: 16,
  fontWeight: 700,
  color: '#0a3d2c',
};

export const infoTextStyle: CSSProperties = {
  margin: '0 0 10px',
  fontSize: 15,
  lineHeight: 1.8,
  color: 'var(--heading)',
};

export const infoListStyle: CSSProperties = {
  margin: '0 0 10px',
  paddingLeft: 22,
  fontSize: 15,
  lineHeight: 1.9,
  color: 'var(--heading)',
};

export const faqSummaryStyle: CSSProperties = {
  fontSize: 15,
  fontWeight: 600,
  color: '#0a3d2c',
  cursor: 'pointer',
  padding: '6px 0',
};

export const faqAnswerStyle: CSSProperties = {
  margin: '2px 0 12px',
  fontSize: 15,
  lineHeight: 1.8,
  color: 'var(--heading)',
};

export function PdfBatchLayout(props: {
  /** Left column: the file drop zone (and anything under it). */
  dropZone: ReactNode;
  /** Right column: the option rows. */
  options: ReactNode;
  /** Show the "Remove files" button (a file is loaded). */
  hasFile: boolean;
  onRemoveFiles: () => void;
  onRun: () => void;
  runDisabled?: boolean;
  busy?: boolean;
  runLabelBn: string;
  runLabelEn: string;
  busyLabelBn: string;
  busyLabelEn: string;
  /** Small note under the Run button. */
  noteBn?: string;
  noteEn?: string;
  /** Result area, rendered below the two columns. */
  children?: ReactNode;
}) {
  const { t } = useLanguage();
  const busy = props.busy ?? false;
  const runDisabled = props.runDisabled ?? !props.hasFile;
  return (
    <div>
      <style>{LAYOUT_CSS}</style>
      <div className="ev-pdf2b-cols">
        <div className="ev-pdf2b-drop">{props.dropZone}</div>
        <div className="ev-pdf2b-opts" style={optionsPanelStyle}>
          <h3 style={optionsTitleStyle}>
            {t({ bn: 'সেটিংস ঠিক করুন', en: 'Set your options' })}
          </h3>
          {props.options}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
            {props.hasFile ? (
              <button type="button" style={removeButtonStyle} onClick={props.onRemoveFiles}>
                {t({ bn: 'ফাইল সরান', en: 'Remove files' })}
              </button>
            ) : null}
            <button
              type="button"
              style={{ ...runButtonStyle, flex: 1, opacity: runDisabled || busy ? 0.55 : 1 }}
              onClick={props.onRun}
              disabled={runDisabled || busy}
            >
              {busy
                ? t({ bn: props.busyLabelBn, en: props.busyLabelEn })
                : t({ bn: props.runLabelBn, en: props.runLabelEn })}
            </button>
          </div>
          {props.noteBn || props.noteEn ? (
            <p style={noteStyle}>{t({ bn: props.noteBn ?? '', en: props.noteEn ?? '' })}</p>
          ) : null}
        </div>
      </div>
      {props.children}
    </div>
  );
}

/**
 * Prominent gold-dashed drop zone: click to browse or drag files
 * onto it — the big zone (6 Dec 2026, owner video gap-fix) is the
 * shared file input for the batch tools: min-height 180px, centred
 * label + hint, drag-over state. The file input stays in the DOM
 * (with its id) for accessibility and tests; the visible zone is
 * its label. Pass multiple for multi-file tools (merger).
 */
export function PdfBatchDropZone(props: {
  inputId: string;
  labelBn: string;
  labelEn: string;
  hintBn: string;
  hintEn: string;
  accept?: string;
  multiple?: boolean;
  onFiles: (files: FileList) => void;
  /** Rendered under the dashed zone (file info, sample button). */
  below?: ReactNode;
}) {
  const { t } = useLanguage();
  const [dragOver, setDragOver] = useState(false);
  return (
    <div>
      <style>{ZONE_CSS}</style>
      <label
        htmlFor={props.inputId}
        className={dragOver ? 'ev-pdf2b-zone ev-pdf2b-zone-drag' : 'ev-pdf2b-zone'}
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
        <span
          style={{
            display: 'block',
            fontSize: 19,
            fontWeight: 700,
            color: '#0a3d2c',
            marginBottom: 6,
          }}
        >
          {t({ bn: props.labelBn, en: props.labelEn })}
        </span>
        <span style={{ display: 'block', fontSize: 14, lineHeight: 1.6, color: 'var(--muted)' }}>
          {t({ bn: props.hintBn, en: props.hintEn })}
        </span>
        <input
          id={props.inputId}
          style={visuallyHiddenStyle}
          type="file"
          accept={props.accept ?? 'application/pdf,.pdf'}
          multiple={props.multiple ?? false}
          onChange={(e) => {
            if (e.target.files) props.onFiles(e.target.files);
          }}
        />
      </label>
      {props.below}
    </div>
  );
}
