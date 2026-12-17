// Eduvelto — shared UI helpers for the Education / Job / Teacher tools
// (Batch 3, 27 Nov 2026). Small building blocks so every tool shares
// the same look: light lead hero, headline result + tiles,
// formula line, copy button, "Load example" button. No business logic
// lives here — each tool's pure logic stays in src/lib/tools/*.
// (Unified shell, 5 Dec 2026: the page headline + trust badges +
// steps live in ToolsDetailPage's ToolPageHeader; ToolHero here is
// only the per-tool description lead line.)

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { toolDisplayName, visuallyHiddenStyle } from './toolPageShell';

export const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
};

export const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--heading)',
  marginBottom: 6,
};

export const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: 12,
};

export const cardStyle: CSSProperties = {
  marginTop: 16,
  padding: '18px 16px',
};

export const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '14px 16px',
  borderRadius: 10,
  background: 'var(--teal-soft)',
};

export const formulaStyle: CSSProperties = {
  margin: '10px 0 0',
  fontSize: 13,
  color: 'var(--heading)',
};

export const noteStyle: CSSProperties = {
  margin: '10px 0 0',
  fontSize: 13,
  color: 'var(--heading)',
};

export const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

export const heroStyle: CSSProperties = {
  // Unified shell (5 Dec 2026, PrintxPDF build): the hero is a
  // LIGHT lead block inside the tool card — no dark gradient band.
  // The page headline lives in ToolsDetailPage's ToolPageHeader
  // above; this hero only carries the per-tool description as a
  // lead line (its title is rendered visually-hidden so the
  // section stays labelled for assistive tech).
  margin: '0 0 16px',
  padding: '0 0 14px',
  borderBottom: '1px solid var(--line)',
};

export const trustChipStyle: CSSProperties = {
  // Light badge (gold border, dark-green text) — readable in both
  // themes. No longer rendered by ToolHero (the unified header
  // carries the two trust badges); kept for any direct importer.
  display: 'inline-block',
  marginTop: 10,
  padding: '5px 12px',
  borderRadius: 999,
  border: '1px solid var(--amber)',
  background: 'var(--amber-soft)',
  color: 'var(--brand-green)',
  fontSize: 13,
  fontWeight: 600,
};

const tilesStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
  gap: 10,
  marginTop: 12,
};

const tileStyle: CSSProperties = {
  padding: '10px 12px',
  borderRadius: 8,
  background: 'var(--surface)',
  border: '1px solid var(--line)',
};

export function ToolHero({
  id,
  titleEn,
  descBn,
  descEn,
}: {
  id: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
}) {
  const { t } = useLanguage();
  // Unified shell (5 Dec 2026): the visible headline is the
  // ToolPageHeader above (English display name, both locales).
  // This hero renders the per-tool description as a lead line only;
  // the title stays in the DOM, visually hidden, as the section's
  // accessible heading (ToolSection's aria-labelledby points at
  // it). titleBn is intentionally not destructured — the
  // display-name rule shows the English name everywhere.
  return (
    <div style={heroStyle}>
      <h2 id={id} style={visuallyHiddenStyle}>
        {toolDisplayName({ titleEn })}
      </h2>
      <p style={{ color: 'var(--heading)', fontSize: 15, lineHeight: 1.7, margin: 0 }}>
        {t({ bn: descBn, en: descEn })}
      </p>
    </div>
  );
}

export function Tiles({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div style={tilesStyle}>
      {items.map((item) => (
        <div key={item.label} style={tileStyle}>
          <div style={{ fontSize: 12, color: 'var(--heading)' }}>{item.label}</div>
          <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--heading)' }}>{item.value}</div>
        </div>
      ))}
    </div>
  );
}

export function CopyBtn({ text, labelBn, labelEn }: { text: string; labelBn: string; labelEn: string }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  // A changed result must not keep the old "Copied" label (stale
  // state, depth-5) — the clipboard still holds the previous text.
  useEffect(() => { setCopied(false); }, [text]);
  return (
    <button
      type="button"
      className="ev-btn ev-btn-outline"
      style={{ minHeight: 36, padding: '6px 12px', fontSize: 14 }}
      onClick={() => {
        if (!navigator.clipboard) { setCopied(false); return; }
        void navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => setCopied(false),
        );
      }}
    >
      {copied ? t({ bn: 'কপি হয়েছে', en: 'Copied' }) : t({ bn: labelBn, en: labelEn })}
    </button>
  );
}

export function ClearBtn({ onClear, disabled }: { onClear: () => void; disabled?: boolean }) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      className="ev-btn ev-btn-outline"
      style={{ minHeight: 36, padding: '6px 12px', fontSize: 14 }}
      disabled={disabled}
      onClick={onClear}
    >
      {t({ bn: 'মুছে ফেলুন', en: 'Clear' })}
    </button>
  );
}

export function LoadExampleBtn({ onLoad }: { onLoad: () => void }) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      className="ev-btn ev-btn-outline"
      style={{ minHeight: 36, padding: '6px 12px', fontSize: 14 }}
      onClick={onLoad}
    >
      {t({ bn: 'উদাহরণ বসান', en: 'Load example' })}
    </button>
  );
}

export function PdfBanglaNote() {
  const { t } = useLanguage();
  return (
    <p style={noteStyle}>
      {t({
        bn: 'পিডিএফে বাংলা অক্ষর দেখা যায় না (পিডিএফের ফন্টে বাংলা নেই) — বাংলা লেখা পর্দার প্রিভিউতেই ঠিকভাবে দেখাবে, পিডিএফে ইংরেজি/লাতিন অক্ষরে লিখুন।',
        en: 'Bangla script does not render inside the PDF (the PDF font has no Bangla glyphs) — Bangla text shows correctly in the on-screen preview; write PDF fields in English/Latin letters.',
      })}
    </p>
  );
}

export function ToolSection({
  id,
  titleBn,
  titleEn,
  descBn,
  descEn,
  children,
}: {
  id: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  children: ReactNode;
}) {
  return (
    <section className="ev-card" style={cardStyle} aria-labelledby={id}>
      <ToolHero id={id} titleBn={titleBn} titleEn={titleEn} descBn={descBn} descEn={descEn} />
      {children}
    </section>
  );
}
