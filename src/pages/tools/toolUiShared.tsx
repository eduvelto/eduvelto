/**
 * Shared UI bits for the Batch-3 tools (Daily Life / Islamic /
 * Utility, 27 Nov 2026). Same look as the Batch 2 tools
 * (BudgetPlannerTool): light lead hero, headline result + tiles,
 * copy button on every output. Pure presentational helpers
 * — no logic, no storage.
 * (Unified shell, 5 Dec 2026: the page headline + trust badges +
 * steps live in ToolsDetailPage's ToolPageHeader; ToolHero here is
 * only the per-tool description lead line.)
 */

import { useState, type CSSProperties, type ReactNode } from 'react';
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
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: 12,
};

export const cardStyle: CSSProperties = {
  marginTop: 16,
  padding: '18px 16px',
};

export const heroStyle: CSSProperties = {
  // Unified shell (5 Dec 2026, PrintxPDF build): LIGHT lead block
  // — no dark gradient band. The page headline lives in
  // ToolsDetailPage's ToolPageHeader above; this hero only carries
  // the per-tool description as a lead line (its title is rendered
  // visually-hidden so the section stays labelled).
  margin: '0 0 16px',
  padding: '0 0 14px',
  borderBottom: '1px solid var(--line)',
};

export const heroTitleStyle: CSSProperties = {
  ...visuallyHiddenStyle,
};

export const heroDescStyle: CSSProperties = {
  color: 'var(--heading)',
  fontSize: 15,
  lineHeight: 1.7,
  margin: 0,
};

export const trustChipStyle: CSSProperties = {
  // Light badge (gold border, dark-green text). No longer rendered
  // by ToolHero — the unified header carries the two trust badges.
  display: 'inline-block',
  fontSize: 13,
  fontWeight: 600,
  color: 'var(--brand-green)',
  background: 'var(--amber-soft)',
  border: '1px solid var(--amber)',
  borderRadius: 999,
  padding: '5px 12px',
};

export const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

export const headlineStyle: CSSProperties = {
  fontFamily: 'var(--font-head)',
  fontSize: '2rem',
  lineHeight: 1.2,
  color: 'var(--teal-text)',
  margin: '4px 0 0',
};

export const headlineLabelStyle: CSSProperties = {
  fontSize: 13,
  fontWeight: 600,
  color: 'var(--heading)',
  margin: 0,
};

export const tileGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
  gap: 10,
  marginTop: 14,
};

export const tileStyle: CSSProperties = {
  background: 'var(--card)',
  border: '1px solid var(--line)',
  borderRadius: 12,
  padding: '12px',
  boxShadow: 'var(--shadow-sm)',
};

export const tileLabelStyle: CSSProperties = {
  fontSize: 12,
  color: 'var(--heading)',
  margin: '0 0 4px',
};

export const tileValueStyle: CSSProperties = {
  fontSize: 18,
  fontWeight: 700,
  color: 'var(--heading)',
  margin: 0,
};

export const tileSubStyle: CSSProperties = {
  fontSize: 12,
  color: 'var(--heading)',
  margin: '4px 0 0',
};

export const noteStyle: CSSProperties = {
  margin: '12px 0 0',
  fontSize: 13,
  color: 'var(--heading)',
};

export const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

export const buttonRowStyle: CSSProperties = {
  display: 'flex',
  gap: 8,
  flexWrap: 'wrap',
  marginTop: 14,
};

export function presetChipStyle(active: boolean): CSSProperties {
  return {
    borderRadius: 999,
    padding: '6px 14px',
    minHeight: 36,
    border: '1px solid var(--teal)',
    background: active ? 'var(--teal)' : 'var(--card)',
    color: active ? '#ffffff' : 'var(--teal-deep)',
    fontWeight: 600,
    fontSize: 14,
    cursor: 'pointer',
  };
}

/** Copy-to-clipboard button with a "Copied" state. */
export function CopyButton({ text, labelBn, labelEn }: { text: string; labelBn: string; labelEn: string }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  async function copy(): Promise<void> {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      setCopied(false);
    }
  }
  return (
    <button type="button" className="ev-btn-outline" onClick={() => void copy()}>
      {copied ? t({ bn: 'কপি হয়েছে', en: 'Copied' }) : t({ bn: labelBn, en: labelEn })}
    </button>
  );
}

/** Light lead block: per-tool description under the unified page
 *  header above (title is visually hidden, kept for a11y). */
export function ToolHero({
  titleEn,
  descBn,
  descEn,
  titleId,
}: {
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  chipBn?: string;
  chipEn?: string;
  titleId: string;
}) {
  const { t } = useLanguage();
  // Unified shell (5 Dec 2026): the visible headline is the
  // ToolPageHeader above (English display name, both locales).
  // This hero renders the per-tool description as a lead line only;
  // the title stays in the DOM, visually hidden, as the section's
  // accessible heading. The per-tool chip is dropped — the unified
  // header carries the two trust badges. titleBn / chipBn / chipEn
  // are intentionally not destructured (display-name rule; see
  // toolPageShell.tsx).
  return (
    <div style={heroStyle}>
      <h2 id={titleId} style={heroTitleStyle}>
        {toolDisplayName({ titleEn })}
      </h2>
      <p style={heroDescStyle}>{t({ bn: descBn, en: descEn })}</p>
    </div>
  );
}

/** One supporting tile (label + value + optional sub-line). */
export function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div style={tileStyle}>
      <p style={tileLabelStyle}>{label}</p>
      <p style={tileValueStyle}>{value}</p>
      {sub ? <p style={tileSubStyle}>{sub}</p> : null}
    </div>
  );
}

export function useCopyState(): [boolean, (text: string) => Promise<void>] {
  const [copied, setCopied] = useState(false);
  async function copy(text: string): Promise<void> {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      setCopied(false);
    }
  }
  return [copied, copy];
}

export type { ReactNode };
