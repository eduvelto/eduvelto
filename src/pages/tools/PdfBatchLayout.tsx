// Eduvelto — shared tool shell (PrintxPDF tool-page design,
// owner order 6 Dec 2026 06:57, CORRECTED 6 Dec 08:08).
//
// The 06:57 order was for the PrintxPDF LAYOUT ONLY — never the
// orange ("ami amar browser ar colour rakhte bolcilam, colour
// change korte bolinai"). Colours are Eduvelto's own: dark green
// #0a3d2c (badges, Browse button), gold #d9a441 (Run button,
// drag border) with dark-green text. This RESTORES the 6 Dec
// 00:05 "no orange" lock, now applied to the new layout. NO
// orange anywhere on tool pages.
//
// Layout (kept from the reference design): numbered step cards
// side by side (1 START WITH A FILE drop zone + 2 Set your
// options), dashed-border drop zone, Browse files + Run buttons,
// monospace privacy note. Site header/footer brand colours are
// untouched.
//
// The cards use the theme-aware surface (var(--surface): white
// in light, dark navy in dark mode) — NEVER a hardcoded white:
// every tool's option text (toolUi noteStyle etc.) uses theme
// tokens, so a hardcoded-white card would make dark-mode text
// vanish (caught on the dark screenshot, 6 Dec). Solid fills
// (badges, Browse, Run) keep the prescribed brand hexes — they
// are the same in both themes.
//
// Used by ~30+ tools (PdfBatchLayout and/or PdfBatchDropZone).
// Component API (props) is unchanged — other tools keep working
// as-is; the only addition is the optional `typeChip` on the
// drop zone. The Batch 0 shell (ToolsDetailPage) still renders
// the H1, trust badges and the 1-2-3 steps strip above this
// layout. Below the cards, the Short answer / What-it-does /
// carried-over / Why-in-browser / How-to / FAQ / Related tools /
// guide sections live in toolPageShell.tsx (gap-fix, 6 Dec).
import { useState, type CSSProperties, type ReactNode } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { visuallyHiddenStyle } from './toolPageShell';

/** Dark-green accent (Eduvelto brand) — step badges, Browse button, upload icon.
 * v0.2.2 (10 Dec 2026): a CSS variable so the SAME engine renders
 * app-blue inside /app (.app-tool defines --tool-primary) and stays
 * brand-green on the website (fallback = the original hex). */
export const TOOL_GREEN = 'var(--tool-primary, #0a3d2c)';
/** Gold Run-button background (Eduvelto brand) — the old gold Run pattern.
 * v0.2.2: var() so the app gets its violet accent instead. */
export const TOOL_GOLD = 'var(--tool-accent, #d9a441)';
/** Dark-green text on the gold Run button (5.44:1 on #d9a441).
 * v0.2.2: var() so the app gets white text on its violet Run button. */
export const TOOL_GOLD_TEXT = 'var(--tool-on-accent, #0a3d2c)';

/** Two-column shell: drop zone left, options right, stacked ≤860px. */
export const COLUMNS_CSS = `
.ev-pdf2b-cols{display:flex;gap:20px;align-items:flex-start}
.ev-pdf2b-drop{flex:1.15 1 0;min-width:0}
.ev-pdf2b-opts{flex:1 1 0;min-width:0}
@media (max-width:860px){
  .ev-pdf2b-cols{flex-direction:column}
  .ev-pdf2b-drop,.ev-pdf2b-opts{width:100%}
}
`;

// The drop-zone rules, self-contained (6 Dec 2026, owner video
// gap-fix — measured on the live merger page: PdfBatchDropZone
// renders WITHOUT PdfBatchLayout on some tools, so the zone rules
// must live here, not only in LAYOUT_CSS. Without them the label
// falls back to the inline display:flex row and the label/hint
// overlap side by side).
const ZONE_CSS = `
.ev-pdf2b-zone{border:2px dashed #d9cfc2;border-radius:16px;padding:40px 20px;min-height:180px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:var(--surface);cursor:pointer;transition:background .15s ease,border-color .15s ease}
.ev-pdf2b-zone:hover{background:#fdf9ef}
.ev-pdf2b-zone-drag{background:#fdf8ec;border-color:#d9a441}
html[data-theme="dark"] .ev-pdf2b-zone:hover{background:var(--surface-muted)}
html[data-theme="dark"] .ev-pdf2b-zone-drag{background:var(--amber-soft);border-color:var(--amber)}
`;

// LAYOUT_CSS keeps the zone rules too: MultiFileDropZone renders
// the same .ev-pdf2b-zone class but injects no <style> of its
// own, so it is styled only when this block is on the page.
const LAYOUT_CSS = COLUMNS_CSS + ZONE_CSS;

/** Numbered step badge (dark-green circle, white number). */
const stepBadgeStyle: CSSProperties = {
  flex: '0 0 auto',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 28,
  height: 28,
  borderRadius: '50%',
  background: TOOL_GREEN,
  color: '#ffffff',
  fontSize: 15,
  fontWeight: 800,
  lineHeight: 1,
};

const stepHeaderStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  margin: '2px 0 14px',
};

const stepTitleStyle: CSSProperties = {
  margin: 0,
  fontSize: 17,
  fontWeight: 700,
  color: 'var(--brand-green)',
};

/** Step header shared by the drop-zone card (1) and the options
 * card (2): dark-green number badge + card title. */
export function ToolStepHeader(props: { step: string; titleBn: string; titleEn: string }) {
  const { t } = useLanguage();
  return (
    <div style={stepHeaderStyle}>
      <span style={stepBadgeStyle} aria-hidden="true">
        {props.step}
      </span>
      <h3 style={stepTitleStyle}>{t({ bn: props.titleBn, en: props.titleEn })}</h3>
    </div>
  );
}

/** White card that wraps a step's content (drop zone / options).
 * Theme-aware surface (see the header note) — light #ffffff,
 * dark navy — so theme-token body text stays readable. */
export const toolCardStyle: CSSProperties = {
  background: 'var(--surface)',
  border: '1px solid var(--line)',
  borderRadius: 16,
  padding: '16px',
  boxShadow: 'var(--shadow-sm)',
};

/** Options panel card (same white card, slightly more padding). */
export const optionsCardStyle: CSSProperties = {
  ...toolCardStyle,
  padding: '20px 18px',
};

/** Big gold Run button (the old gold Run pattern: gold bg,
 * dark-green text, 5.44:1). */
export const goldRunButtonStyle: CSSProperties = {
  width: '100%',
  minHeight: 48,
  padding: '0 18px',
  borderRadius: 10,
  border: 'none',
  background: TOOL_GOLD,
  color: TOOL_GOLD_TEXT,
  fontSize: 16,
  fontWeight: 800,
  cursor: 'pointer',
};

/** Plain bordered button beside the Run button (Remove files). */
export const ghostButtonStyle: CSSProperties = {
  minHeight: 44,
  padding: '0 16px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--brand-green)',
  fontSize: 15,
  fontWeight: 600,
  cursor: 'pointer',
};

/** Privacy note under the Run button — monospace, as in the
 * reference design ("Your files stay in this browser tab and are
 * never uploaded"). Theme token --heading: the card is
 * theme-aware, so it reads 14.60:1 (light) / 11.64:1 (dark). */
export const privacyNoteStyle: CSSProperties = {
  margin: '10px 0 0',
  fontSize: 13,
  lineHeight: 1.6,
  color: 'var(--heading)',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
};

const browseButtonStyle: CSSProperties = {
  display: 'inline-block',
  marginTop: 14,
  minHeight: 44,
  padding: '11px 22px',
  borderRadius: 10,
  border: 'none',
  background: TOOL_GREEN,
  color: '#ffffff',
  fontSize: 15,
  fontWeight: 700,
  cursor: 'pointer',
};

const fileTypeChipStyle: CSSProperties = {
  display: 'inline-block',
  marginTop: 12,
  padding: '2px 10px',
  borderRadius: 999,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  fontSize: 13,
  fontWeight: 700,
  color: 'var(--brand-green)',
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
  color: 'var(--brand-green)',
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
  color: 'var(--brand-green)',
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
  /** Override the remove-button label — non-file tools (UTM Builder,
   * Text Redactor) clear typed input, so "Remove files" is a stray,
   * wrong label there; they pass "Clear" instead (13 Dec 2026 QA). */
  removeLabelBn?: string;
  removeLabelEn?: string;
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
        <div className="ev-pdf2b-opts" style={optionsCardStyle}>
          <ToolStepHeader step="2" titleBn="সেটিংস ঠিক করুন" titleEn="Set your options" />
          {props.options}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
            {props.hasFile ? (
              <button type="button" style={ghostButtonStyle} onClick={props.onRemoveFiles}>
                {t({ bn: props.removeLabelBn ?? 'ফাইল সরান', en: props.removeLabelEn ?? 'Remove files' })}
              </button>
            ) : null}
            <button
              type="button"
              style={{ ...goldRunButtonStyle, flex: 1, opacity: runDisabled || busy ? 0.55 : 1 }}
              onClick={props.onRun}
              disabled={runDisabled || busy}
            >
              {busy
                ? t({ bn: props.busyLabelBn, en: props.busyLabelEn })
                : t({ bn: props.runLabelBn, en: props.runLabelEn })}
            </button>
          </div>
          {props.noteBn || props.noteEn ? (
            <p style={privacyNoteStyle}>{t({ bn: props.noteBn ?? '', en: props.noteEn ?? '' })}</p>
          ) : null}
        </div>
      </div>
      {props.children}
    </div>
  );
}

/**
 * Step-1 card: "START WITH A FILE" — big dashed drop zone with an
 * upload icon, headline, hint, file-type chip and a dark-green
 * "Browse files" button; drag-and-drop + click, multi-file where
 * the tool passes `multiple`. The file input stays in the DOM
 * (with its id) for accessibility and tests; the visible zone is
 * its label, so the whole zone (including the Browse button, a
 * styled span) opens the file picker on click. Pass `typeChip`
 * for the file-type pill (e.g. "PDF" on the merger).
 */
export function PdfBatchDropZone(props: {
  inputId: string;
  labelBn: string;
  labelEn: string;
  hintBn: string;
  hintEn: string;
  accept?: string;
  multiple?: boolean;
  /** File-type pill shown between the hint and Browse files. */
  typeChip?: string;
  onFiles: (files: FileList) => void;
  /** Rendered under the dashed zone (file info, sample button). */
  below?: ReactNode;
}) {
  const { t } = useLanguage();
  const [dragOver, setDragOver] = useState(false);
  return (
    <div>
      <style>{ZONE_CSS}</style>
      <div style={toolCardStyle}>
        <ToolStepHeader step="1" titleBn="ফাইল দিয়ে শুরু করুন" titleEn="START WITH A FILE" />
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
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--brand-green)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ marginBottom: 10 }}
          >
            <path d="M12 16V4" />
            <path d="M6 10l6-6 6 6" />
            <path d="M4 20h16" />
          </svg>
          <span
            style={{
              display: 'block',
              fontSize: 19,
              fontWeight: 700,
              color: 'var(--brand-green)',
              marginBottom: 6,
            }}
          >
            {t({ bn: props.labelBn, en: props.labelEn })}
          </span>
          <span style={{ display: 'block', fontSize: 14, lineHeight: 1.6, color: 'var(--heading)' }}>
            {t({ bn: props.hintBn, en: props.hintEn })}
          </span>
          {props.typeChip ? <span style={fileTypeChipStyle}>{props.typeChip}</span> : null}
          <span style={browseButtonStyle}>{t({ bn: 'ফাইল বাছুন', en: 'Browse files' })}</span>
          <input
            id={props.inputId}
            style={visuallyHiddenStyle}
            type="file"
            accept={props.accept ?? 'application/pdf,.pdf'}
            multiple={props.multiple ?? false}
            onChange={(e) => {
              // Snapshot first: resetting the input can empty the live
              // FileList. Reset so picking the SAME file again (after
              // a clear or an error) fires onChange again (depth9).
              const picked = e.target.files ? Array.from(e.target.files) : [];
              e.target.value = '';
              if (picked.length > 0) props.onFiles(picked as unknown as FileList);
            }}
          />
        </label>
      </div>
      {props.below}
    </div>
  );
}
