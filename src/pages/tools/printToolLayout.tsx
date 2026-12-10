// Eduvelto — shared side-by-side layout for the print-layout family
// (PDF batch, slice 2a, 6 Dec 2026).
//
// STRUCTURE ONLY (owner order 6 Dec 00:00/00:05): drop zone on the
// left, "Set your options" panel on the right on desktop; stacked
// vertically on mobile (flex-wrap does the stacking — no media
// query needed). The VISUAL design is Eduvelto's own: warm-cream
// page, theme-aware cards, dark green #0a3d2c, gold #d9a441 as the single
// accent. No orange anywhere, no dark-green page background, no
// PrintxPDF visual copy. The Run button is GOLD with dark-green
// text, not orange.
import type { CSSProperties } from 'react';

/** Flex row that wraps into a vertical stack on narrow screens. */
export const printLayoutStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 16,
  alignItems: 'stretch',
  marginTop: 16,
};

/** Left cell: the file drop zone. */
export const printDropCellStyle: CSSProperties = {
  flex: '1 1 300px',
  minWidth: 0,
  display: 'flex',
};

/**
 * The drop zone itself: a prominent dashed GOLD frame on white, with
 * generous padding. The file input + sample button live inside.
 */
export const printDropZoneStyle: CSSProperties = {
  flex: 1,
  border: '2px dashed #d9a441',
  borderRadius: 14,
  // Theme-aware surface (6 Dec 2026, colour-correction follow-up):
  // a hardcoded white zone would make dark-mode theme-token text
  // inside it vanish. Light var(--surface) IS #ffffff.
  background: 'var(--surface)',
  padding: '20px 18px',
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
};

export const printDropZoneActiveStyle: CSSProperties = {
  ...printDropZoneStyle,
  background: 'var(--amber-soft)',
  borderStyle: 'solid',
};

/** Right cell: the options panel. */
export const printOptionsPanelStyle: CSSProperties = {
  flex: '1 1 320px',
  minWidth: 0,
  background: 'var(--surface)',
  border: '1px solid var(--line)',
  borderRadius: 14,
  padding: '18px 16px',
  boxShadow: 'var(--shadow-sm)',
  display: 'flex',
  flexDirection: 'column',
};

/** Panel heading with a gold rule underneath (Eduvelto accent). */
export const printOptionsTitleStyle: CSSProperties = {
  margin: '0 0 14px',
  paddingBottom: 10,
  borderBottom: '2px solid #d9a441',
  fontSize: 17,
  fontWeight: 700,
  color: 'var(--brand-green)',
};

/** One option row inside the panel. */
export const printOptionRowStyle: CSSProperties = {
  marginBottom: 14,
};

/** Two small inputs side by side (e.g. width/height, margins). */
export const printOptionPairStyle: CSSProperties = {
  display: 'flex',
  gap: 10,
  flexWrap: 'wrap',
};

export const printOptionPairCellStyle: CSSProperties = {
  flex: '1 1 120px',
  minWidth: 0,
};

/** Checkbox row inside the panel. */
export const printCheckRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 8,
  fontSize: 14,
  lineHeight: 1.6,
  color: 'var(--heading)',
  cursor: 'pointer',
  marginBottom: 14,
};

/**
 * The Run button: GOLD (#d9a441) with dark-green (#0a3d2c) text —
 * the single Eduvelto accent. Full width, at the bottom of the
 * options panel, above its small note.
 */
export const goldRunButtonStyle: CSSProperties = {
  width: '100%',
  minHeight: 48,
  padding: '0 22px',
  borderRadius: 10,
  border: 'none',
  background: 'var(--tool-accent, #d9a441)',
  color: 'var(--tool-primary, #0a3d2c)',
  fontWeight: 800,
  fontSize: 16,
  cursor: 'pointer',
  marginTop: 4,
};

export const goldRunButtonDisabledStyle: CSSProperties = {
  ...goldRunButtonStyle,
  opacity: 0.55,
  cursor: 'not-allowed',
};

/** Small note directly under the Run button. --heading (owner
 * 6 Dec 08:08: no faint grey text) — the panel is theme-aware,
 * so it reads in both themes. */
export const printRunNoteStyle: CSSProperties = {
  margin: '8px 0 0',
  fontSize: 13,
  lineHeight: 1.6,
  color: 'var(--heading)',
  textAlign: 'center',
};

/** File info line inside the drop zone. */
export const printFileInfoStyle: CSSProperties = {
  margin: 0,
  fontSize: 14,
  lineHeight: 1.6,
  color: 'var(--heading)',
  wordBreak: 'break-word',
};

/* ------------------------------------------- info sections ------- */
/* "How to use" steps, About text and FAQ — added below the result
 * area of every print-layout tool (owner order 6 Dec 00:16: mirror
 * the matching PrintxPDF page's content ground in Bangla, same
 * order — steps, about, FAQ — Eduvelto visuals only). */

export const printInfoSectionStyle: CSSProperties = {
  marginTop: 20,
  paddingTop: 16,
  borderTop: '1px solid var(--line)',
};

export const printInfoTitleStyle: CSSProperties = {
  margin: '0 0 10px',
  fontSize: 16,
  fontWeight: 700,
  color: 'var(--brand-green)',
};

export const printStepsStyle: CSSProperties = {
  margin: '0 0 4px',
  paddingLeft: 20,
  fontSize: 14,
  lineHeight: 1.9,
  color: 'var(--heading)',
};

export const printAboutTextStyle: CSSProperties = {
  margin: '0 0 8px',
  fontSize: 14,
  lineHeight: 1.8,
  color: 'var(--heading)',
};

export const printAboutListStyle: CSSProperties = {
  margin: '0 0 4px',
  paddingLeft: 20,
  fontSize: 14,
  lineHeight: 1.9,
  color: 'var(--heading)',
};

export const printFaqStyle: CSSProperties = {
  border: '1px solid var(--line)',
  borderRadius: 10,
  background: 'var(--surface)',
  padding: '10px 12px',
  marginBottom: 8,
};

export const printFaqSummaryStyle: CSSProperties = {
  cursor: 'pointer',
  fontWeight: 700,
  fontSize: 14,
  lineHeight: 1.6,
  color: 'var(--heading)',
};

export const printFaqBodyStyle: CSSProperties = {
  margin: '8px 0 0',
  fontSize: 14,
  lineHeight: 1.8,
  // --heading — the FAQ card is theme-aware (printFaqStyle).
  color: 'var(--heading)',
};
