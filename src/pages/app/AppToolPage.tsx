// Eduvelto app — one tool, rendered inside the app shell
// (/app/tools/:slug). Same engine as the website tool pages
// (TOOL_COMPONENTS registry + generated tools), without the website
// chrome. Alias slugs redirect to their canonical slug, exactly like
// the website tool page. A tool with no app component yet is stated
// honestly with a link to the website tool — never a dead page.

import { Link, Navigate, useParams } from 'react-router-dom';
import { resolveToolSlug, toolBySlug } from '../../lib/toolsMeta';
import { toolMetaFull } from '../../lib/toolsMetaDetails';
import { TOOL_COMPONENTS } from '../tools/toolComponents';
import { GeneratedToolPage } from '../tools/GeneratedToolPage';
import { generatedToolBySlug } from '../../lib/tools/specs/index';
import { APP_COLORS } from './appStyles';

export default function AppToolPage() {
  const { slug } = useParams<{ slug: string }>();
  if (!slug) return <Navigate to="/app/tools" replace />;

  const canonical = resolveToolSlug(slug);
  if (canonical !== slug) return <Navigate to={`/app/tools/${canonical}`} replace />;

  const meta = toolMetaFull(slug) ?? toolBySlug(slug);
  const ToolUI = meta
    ? TOOL_COMPONENTS[meta.slug] ?? (generatedToolBySlug(meta.slug) ? GeneratedToolPage : undefined)
    : undefined;

  if (!meta) {
    return (
      <div style={{ padding: '16px' }}>
        <div style={{ background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 800 }}>Tool not found</div>
          <div style={{ fontSize: 14, color: APP_COLORS.muted, marginTop: 4 }}>“{slug}” — this tool was not found.</div>
          <Link to="/app/tools" style={{ display: 'inline-block', marginTop: 12, fontSize: 14, fontWeight: 700, color: APP_COLORS.blue, textDecoration: 'none' }}>
            ← Edu Tools
          </Link>
        </div>
      </div>
    );
  }

  if (!ToolUI) {
    return (
      <div style={{ padding: '16px' }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>{meta.titleEn}</h1>
        <div style={{ marginTop: 12, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 14, lineHeight: 1.5 }}>This tool is not in the app yet — you can use it on the website.</div>
          <a
            href={`https://eduvelto.com/bn/tools/${meta.slug}`}
            target="_blank"
            rel="noreferrer"
            style={{ display: 'inline-block', marginTop: 12, fontSize: 14, fontWeight: 700, color: APP_COLORS.blue, textDecoration: 'none' }}
          >
            Open on the website ↗
          </a>
          <div style={{ marginTop: 12 }}>
            <Link to="/app/tools" style={{ fontSize: 14, fontWeight: 700, color: APP_COLORS.blue, textDecoration: 'none' }}>
              ← Edu Tools
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '14px 16px 0' }}>
      <Link to="/app/tools" style={{ fontSize: 13, fontWeight: 700, color: APP_COLORS.blue, textDecoration: 'none' }}>
        ← Edu Tools
      </Link>
      <h1 style={{ fontSize: 20, fontWeight: 800, margin: '8px 0 4px' }}>{meta.titleEn}</h1>
      <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '0 0 14px' }}>{meta.descriptionEn}</p>
      <ToolUI />
    </div>
  );
}
