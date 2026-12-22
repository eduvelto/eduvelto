// Eduvelto app — Edu Tools screen (owner-sent mockup 5, 10 Dec 2026).
//
// Header "Edu Tools / 300+ Utility Tools" (decided section name —
// owner order 10 Dec; the mockup's "All Tools" label became "Edu Tools"
// with the 4-name decision; subtitle keeps the mockup text),
// search, category chips, grouped sections with FREE/AI/NEW badges.
// Every card links to a REAL tool in the app (/app/tools/:slug) —
// the sections list only tools that exist in TOOLS_META. The mockup
// shows "AI Art Generator" and "Image Enhancer" cards: neither tool
// exists on Eduvelto, so they are NOT listed as working cards; the
// AI Magic Studio section lists the real AI tools instead
// (background-remover, blur-background, ascii-art-generator). AI Art
// generation itself is a later phase (needs a free inference route or
// owner-approved spend) — see AppAiArtPage.

import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from '../../components/LangLink';
import { TOOLS_META, type ToolCategory, type ToolMeta } from '../../lib/toolsMeta';
import { APP_SECTION_NAMES } from './appLabels';
import { APP_COLORS } from './appStyles';
import { isHubDelistedToolSlug } from '../../lib/riskyTools';

type ChipKey = 'all' | 'pdf' | 'image' | 'ai' | 'calc' | 'education' | 'text';

const CHIPS: { key: ChipKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pdf', label: 'PDF Tools' },
  { key: 'image', label: 'Image Tools' },
  { key: 'ai', label: 'AI Magic' },
  { key: 'calc', label: 'Calculators' },
  { key: 'education', label: 'Education' },
  { key: 'text', label: 'Text Tools' },
];

const AI_TOOL_SLUGS = new Set(['background-remover', 'blur-background', 'ascii-art-generator']);
const NEW_TOOL_SLUGS = new Set(['scan-to-pdf']);

function sectionTools(key: ChipKey, query: string): ToolMeta[] {
  const q = query.trim().toLowerCase();
  const matches = (t: ToolMeta) =>
    !isHubDelistedToolSlug(t.slug) &&
    (!q ||
    t.titleEn.toLowerCase().includes(q) ||
    t.titleBn.includes(q) ||
    t.descriptionEn.toLowerCase().includes(q));
  switch (key) {
    case 'pdf':
      return TOOLS_META.filter((t) => t.category === 'pdf' && matches(t));
    case 'image':
      return TOOLS_META.filter((t) => t.category === 'image' && matches(t));
    case 'ai':
      return TOOLS_META.filter((t) => AI_TOOL_SLUGS.has(t.slug) && matches(t));
    case 'calc':
      return TOOLS_META.filter((t) => (t.category === 'calc' || t.category === 'finance') && matches(t));
    case 'education':
      return TOOLS_META.filter((t) => t.category === 'education' && matches(t));
    case 'text':
      return TOOLS_META.filter((t) => t.category === 'text' && matches(t));
    default:
      return [];
  }
}

const SECTIONS: { key: Exclude<ChipKey, 'all'>; title: string; color: string }[] = [
  { key: 'pdf', title: 'PDF & Document Tools', color: '#dc2626' },
  { key: 'image', title: 'Image & Media Tools', color: APP_COLORS.blue },
  { key: 'ai', title: 'AI Magic Studio', color: APP_COLORS.violet },
  { key: 'calc', title: 'Calculators & Utilities', color: '#047857' },
];

function categoryIcon(category: ToolCategory, slug: string): string {
  if (AI_TOOL_SLUGS.has(slug)) return '✨';
  if (category === 'pdf') return '📄';
  if (category === 'image') return '🖼️';
  if (category === 'calc' || category === 'finance') return '🧮';
  if (category === 'education') return '🎓';
  if (category === 'text') return '📝';
  return '🧰';
}

function ToolCard({ tool, color }: { tool: ToolMeta; color: string }) {
  const isAi = AI_TOOL_SLUGS.has(tool.slug);
  const isNew = NEW_TOOL_SLUGS.has(tool.slug);
  return (
    <Link
      to={`/app/tools/${tool.slug}`}
      style={{
        flexShrink: 0,
        width: 148,
        background: APP_COLORS.surface,
        border: `1px solid ${APP_COLORS.border}`,
        borderRadius: 14,
        padding: 12,
        textDecoration: 'none',
        color: APP_COLORS.ink,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: `${color}1a`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 22,
        }}
      >
        {categoryIcon(tool.category, tool.slug)}
      </div>
      <div style={{ fontSize: 13, fontWeight: 800, marginTop: 8, lineHeight: 1.3 }}>{tool.titleEn}</div>
      <div style={{ fontSize: 11, color: APP_COLORS.muted, marginTop: 2, lineHeight: 1.35 }}>
        {tool.descriptionEn.length > 52 ? `${tool.descriptionEn.slice(0, 52)}…` : tool.descriptionEn}
      </div>
      <div style={{ display: 'flex', gap: 4, marginTop: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 10, fontWeight: 800, color: '#047857', background: '#ecfdf5', borderRadius: 8, padding: '2px 7px' }}>FREE</span>
        {isAi ? <span style={{ fontSize: 10, fontWeight: 800, color: APP_COLORS.violet, background: '#f5f3ff', borderRadius: 8, padding: '2px 7px' }}>AI</span> : null}
        {isNew ? <span style={{ fontSize: 10, fontWeight: 800, color: '#b45309', background: '#fffbeb', borderRadius: 8, padding: '2px 7px' }}>NEW</span> : null}
      </div>
    </Link>
  );
}

export default function AppToolsPage() {
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [chip, setChip] = useState<ChipKey>('all');
  const [sortAZ, setSortAZ] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS_META.filter(
      (t) =>
        !isHubDelistedToolSlug(t.slug) &&
        (!q ||
        t.titleEn.toLowerCase().includes(q) ||
        t.titleBn.includes(q) ||
        t.descriptionEn.toLowerCase().includes(q)),
    );
  }, [query]);

  const visibleSections = useMemo(() => {
    if (chip === 'all') {
      return SECTIONS.map((s) => ({ ...s, tools: sectionTools(s.key, query) })).filter((s) => s.tools.length > 0);
    }
    const section = SECTIONS.find((s) => s.key === chip) ??
      (chip === 'education'
        ? { key: 'education' as const, title: 'Education Tools', color: '#0e7490' }
        : { key: 'text' as const, title: 'Text Tools', color: '#3f6212' });
    const tools = sectionTools(chip, query);
    return tools.length > 0 ? [{ ...section, tools }] : [];
  }, [chip, query]);

  const sorted = (tools: ToolMeta[]) =>
    sortAZ ? [...tools].sort((a, b) => a.titleEn.localeCompare(b.titleEn)) : tools;

  return (
    <div style={{ padding: '14px 16px 0' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>{APP_SECTION_NAMES.tools}</h1>
          <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '2px 0 0' }}>300+ Utility Tools</p>
        </div>
        <button
          type="button"
          aria-label={sortAZ ? 'Sort by category order' : 'Sort A to Z'}
          onClick={() => setSortAZ((v) => !v)}
          style={{ background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 10, padding: 8, cursor: 'pointer', minHeight: 44, minWidth: 44 }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={APP_COLORS.ink} strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
        </button>
      </header>

      <form
        onSubmit={(e) => e.preventDefault()}
        style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: '4px 6px 4px 12px' }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={APP_COLORS.muted} strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 300+ tools... (e.g. merge, compress, convert)"
          aria-label="Search tools"
          style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: 15, padding: '10px 0', background: 'transparent', color: APP_COLORS.ink }}
        />
      </form>

      {/* Category chips */}
      <div role="tablist" aria-label="Tool categories" style={{ display: 'flex', gap: 8, marginTop: 12, overflowX: 'auto', paddingBottom: 4 }}>
        {CHIPS.map((c) => (
          <button
            key={c.key}
            type="button"
            role="tab"
            aria-selected={chip === c.key}
            onClick={() => setChip(c.key)}
            style={{
              flexShrink: 0,
              background: chip === c.key ? APP_COLORS.blue : APP_COLORS.surface,
              color: chip === c.key ? '#ffffff' : APP_COLORS.ink,
              border: `1px solid ${chip === c.key ? APP_COLORS.blue : APP_COLORS.border}`,
              borderRadius: 20,
              padding: '8px 14px',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              minHeight: 40,
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ marginTop: 14, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 16, fontSize: 14, color: APP_COLORS.muted }}>
          “{query}” — no tool found. Try something else.
        </div>
      ) : (
        visibleSections.map((section) => (
          <section key={section.key} aria-label={section.title} style={{ marginTop: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>{section.title}</h2>
              {chip === 'all' && section.tools.length > 4 ? (
                <button
                  type="button"
                  onClick={() => setChip(section.key)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, color: APP_COLORS.blue, padding: 6 }}
                >
                  See All &gt;
                </button>
              ) : null}
            </div>
            {chip === 'all' ? (
              <div style={{ display: 'flex', gap: 10, marginTop: 10, overflowX: 'auto', paddingBottom: 4 }}>
                {sorted(section.tools).slice(0, 6).map((t) => (
                  <ToolCard key={t.slug} tool={t} color={section.color} />
                ))}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
                {sorted(section.tools).map((t) => (
                  <ToolCard key={t.slug} tool={t} color={section.color} />
                ))}
              </div>
            )}
          </section>
        ))
      )}
    </div>
  );
}
