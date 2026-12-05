// Eduvelto — unified tool-page shell (5 Dec 2026, PrintxPDF build).
//
// ONE shared header for every tool page, rendered by ToolsDetailPage
// above the tool UI (hand-built, generated, or coming-soon) so all
// 500+ tools share the same PrintxPDF-style structure in the
// Eduvelto brand — without touching any tool file:
//
//   big serif display headline (the English tool name, both langs)
//   → localised description → two trust badges → numbered steps 1-2-3
//
// DISPLAY-NAME RULE (same build): a tool's displayed name is its
// ENGLISH name on both /bn and /en (and every other locale) —
// `toolDisplayName()` is the single place that decides it. It is
// used here, in ToolsDetailPage (page H1 + related cards), in
// GeneratedToolPage, in the tools hub card titles, and in
// EmbedToolPage. toolsMeta.ts keeps both titles; nothing there is
// rewritten.
//
// BRAND: white header/card surface, warm-cream page background
// (#f4f1e9, the site --bg), dark green #0a3d2c (--brand-green,
// with a light dark-mode twin) and gold #d9a441 (var(--amber))
// as the SINGLE accent in this shell. No orange, no dark-green
// page background. Dark mode stays readable: headline/badges use
// theme-aware tokens, never raw hex on a dark surface.
//
// No counts, no statistics, no verification labels, no author
// names anywhere in this shell — the steps' 1-2-3 are the only
// numbers, and they are the required step markers.

import type { CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';

/** Display-name rule: the tool name shown on the page is always
 *  the English name, whatever the page language is. */
export function toolDisplayName(meta: { titleEn: string }): string {
  return meta.titleEn;
}

/** Slugs outside the pdf/image/video categories that still take a
 *  file as their primary input (surveyed 5 Dec 2026 from the
 *  `type="file"` inputs across src/pages/tools/*.tsx). */
export const FILE_TOOL_SLUGS: ReadonlySet<string> = new Set([
  'audio-converter',
  'qr-code-reader',
  'zip-maker',
  'csv-to-excel',
  'excel-to-csv',
  'flashcard-maker',
]);

/** Which 1-2-3 strip a tool page shows: file tools go
 *  file → options → result/download; every other tool goes
 *  values → options → result. */
export function toolStepsKind(meta: { category: string; slug: string }): 'file' | 'form' {
  if (meta.category === 'pdf' || meta.category === 'image' || meta.category === 'video') {
    return 'file';
  }
  return FILE_TOOL_SLUGS.has(meta.slug) ? 'file' : 'form';
}

/** Visually-hidden (screen-reader-only) style. The shared heroes
 *  keep their h2 in the DOM with this style so each tool section
 *  stays labelled for assistive tech (aria-labelledby) without a
 *  second visible title under the page headline above. */
export const visuallyHiddenStyle: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  margin: 0,
  padding: 0,
  border: 0,
};

const headerStyle: CSSProperties = {
  background: 'var(--surface)',
  border: '1px solid var(--line)',
  borderRadius: 16,
  padding: '28px 24px 24px',
  marginBottom: 20,
  boxShadow: 'var(--shadow-sm)',
};

const headlineStyle: CSSProperties = {
  fontFamily: 'var(--font-head)',
  fontSize: 'clamp(34px, 6vw, 52px)',
  lineHeight: 1.15,
  fontWeight: 700,
  color: 'var(--brand-green)',
  margin: 0,
  overflowWrap: 'break-word',
};

const goldBarStyle: CSSProperties = {
  width: 56,
  height: 4,
  borderRadius: 2,
  background: 'var(--amber)',
  margin: '14px 0 0',
};

const descStyle: CSSProperties = {
  fontSize: 16,
  lineHeight: 1.7,
  color: 'var(--muted)',
  margin: '14px 0 0',
  maxWidth: 640,
};

const badgesStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
  marginTop: 16,
};

const badgeStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '6px 12px',
  borderRadius: 999,
  border: '1px solid var(--amber)',
  background: 'var(--amber-soft)',
  color: 'var(--brand-green)',
  fontSize: 13,
  fontWeight: 700,
  whiteSpace: 'nowrap',
};

const stepsStyle: CSSProperties = {
  listStyle: 'none',
  display: 'flex',
  gap: 8,
  margin: '20px 0 0',
  padding: '16px 0 0',
  borderTop: '1px solid var(--line)',
};

const stepStyle: CSSProperties = {
  flex: '1 1 0',
  minWidth: 0,
  display: 'flex',
  alignItems: 'flex-start',
  gap: 8,
};

const stepNumStyle: CSSProperties = {
  flex: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 28,
  height: 28,
  borderRadius: '50%',
  background: 'var(--amber)',
  color: '#142b3b',
  fontSize: 15,
  fontWeight: 800,
  lineHeight: 1,
};

const stepLabelStyle: CSSProperties = {
  fontSize: 14,
  fontWeight: 700,
  color: 'var(--heading)',
  lineHeight: 1.45,
  paddingTop: 4,
  overflowWrap: 'break-word',
};

/** The two trust badges under every tool headline. Localised;
 *  the same two lines on every tool page. */
export function TrustBadges() {
  const { t } = useLanguage();
  return (
    <div style={badgesStyle}>
      <span style={badgeStyle}>
        {t({ bn: '✓ ব্রাউজারেই চলে', en: '✓ Runs in your browser' })}
      </span>
      <span style={badgeStyle}>
        {t({ bn: '✓ কিছুই আপলোড হয় না', en: '✓ Nothing is uploaded' })}
      </span>
    </div>
  );
}

/** Numbered 1-2-3 strip: what to do first, second, third. */
export function ToolSteps({ kind }: { kind: 'file' | 'form' }) {
  const { t } = useLanguage();
  const steps =
    kind === 'file'
      ? [
          t({ bn: 'ফাইল বাছুন', en: 'Choose a file' }),
          t({ bn: 'সেটিংস ঠিক করুন', en: 'Set the options' }),
          t({ bn: 'ফলাফল ডাউনলোড করুন', en: 'Download the result' }),
        ]
      : [
          t({ bn: 'মান বসান', en: 'Enter the values' }),
          t({ bn: 'বিকল্প বাছুন', en: 'Choose the options' }),
          t({ bn: 'ফলাফল দেখুন', en: 'See the result' }),
        ];
  return (
    <ol style={stepsStyle} aria-label={t({ bn: 'ধাপগুলো', en: 'Steps' })}>
      {steps.map((label, i) => (
        <li key={label} style={stepStyle}>
          <span style={stepNumStyle} aria-hidden="true">
            {i + 1}
          </span>
          <span style={stepLabelStyle}>{label}</span>
        </li>
      ))}
    </ol>
  );
}

/** The unified tool-page header: display headline + description +
 *  trust badges + steps. Rendered once per tool page by
 *  ToolsDetailPage (and, compact, by EmbedToolPage via its own
 *  markup — this component is the full-page version). */
export function ToolPageHeader({
  displayName,
  description,
  kind,
}: {
  displayName: string;
  description: string;
  kind: 'file' | 'form';
}) {
  return (
    <div style={headerStyle}>
      <h1 style={headlineStyle}>{displayName}</h1>
      <div aria-hidden="true" style={goldBarStyle} />
      <p style={descStyle}>{description}</p>
      <TrustBadges />
      <ToolSteps kind={kind} />
    </div>
  );
}
