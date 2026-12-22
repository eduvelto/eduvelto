// Eduvelto — tool loading skeleton (22 Dec 2026, empty-card flash fix).
//
// The Suspense fallback for every lazy tool UI (ToolsDetailPage +
// EmbedToolPage). It used to be one centred "… লোড হচ্ছে…" line, so
// the prerendered HTML — and the first paint before hydration —
// showed a near-empty card that then jumped to the full tool UI
// (layout shift on every tool page). This skeleton keeps the tool
// name + loading text (bn/en) and reserves a tool-shaped area
// (title bar, big input/drop-zone block, field bars, button bar)
// with a min-height, so the swap to the real UI shifts as little
// as possible. Shimmer comes from .ev-skeleton in index.css
// (theme-aware, reduced-motion safe).
import type { CSSProperties } from 'react';

const wrapStyle: CSSProperties = {
  minHeight: 320,
  padding: '8px 0 16px',
  boxSizing: 'border-box',
};

export function ToolLoadingFallback({ name, lang }: { name: string; lang: string }) {
  const loadingText = lang === 'bn' ? `${name} লোড হচ্ছে…` : `Loading ${name}…`;
  return (
    <div role="status" aria-label={loadingText} style={wrapStyle}>
      <p style={{ fontSize: 16, lineHeight: 1.7, margin: '0 0 16px', fontWeight: 700 }}>
        {loadingText}
      </p>
      {/* Decorative bars only — the status text above is the
          accessible announcement. Heights mirror a typical tool:
          a heading row, the 120px file/drop-zone area
          (.ev-tool-shell input[type=file] min-height), two field
          rows and the primary button row. */}
      <div aria-hidden="true">
        <div className="ev-skeleton" style={{ height: 22, width: '42%', marginBottom: 14 }} />
        <div className="ev-skeleton" style={{ height: 120, width: '100%', marginBottom: 14 }} />
        <div className="ev-skeleton" style={{ height: 44, width: '100%', marginBottom: 12 }} />
        <div className="ev-skeleton" style={{ height: 44, width: '68%', marginBottom: 16 }} />
        <div className="ev-skeleton" style={{ height: 44, width: 180, maxWidth: '60%' }} />
      </div>
    </div>
  );
}
