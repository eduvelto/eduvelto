// Eduvelto app — one tool, rendered inside the app shell
// (/app/tools/:slug). Same ENGINE as the website tool pages
// (TOOL_COMPONENTS registry + generated tools), but the app's OWN
// presentation: the tool renders inside .app-tool (appTool.css),
// which remaps every website colour token to the mockup
// purple/blue palette — never the website's dark-green PrintxPDF
// layout. Alias slugs redirect to their canonical slug, exactly
// like the website tool page.
//
// v0.2.2 (10 Dec 2026, owner: "ata te tw website ar sob kicu
// ache"): the old "Open on the website" link is DELETED — the app
// contains zero website links. A tool with no app component yet
// shows an honest in-app "coming soon" state, never a link out.

import { Suspense, lazy } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Link } from '../../components/LangLink';
import { resolveToolSlug, toolBySlug } from '../../lib/toolsMeta';
import { TOOL_COMPONENTS } from '../tools/toolComponents';
import { hasGeneratedTool } from '../../lib/tools/specs/loaders';
import { isHubDelistedToolSlug } from '../../lib/riskyTools';

// Speed split (15 Dec 2026): see ToolsDetailPage — generated specs
// load per slug only, hand-built tools download none of them.
const GeneratedToolPage = lazy(() =>
  import('../tools/GeneratedToolPage').then((m) => ({ default: m.GeneratedToolPage })),
);
import { APP_COLORS } from './appStyles';
import './appTool.css';

function AppToolLoading() {
  return (
    <div style={{ padding: '16px' }}>
      <div
        style={{
          background: APP_COLORS.surface,
          border: `1px solid ${APP_COLORS.border}`,
          borderRadius: 12,
          padding: 16,
          fontSize: 14,
          color: APP_COLORS.muted,
        }}
      >
        Loading tool…
      </div>
    </div>
  );
}

export default function AppToolPage() {
  const { slug } = useParams<{ slug: string }>();
  if (!slug) return <Navigate to="/app/tools" replace />;

  const canonical = resolveToolSlug(slug);
  if (canonical !== slug) return <Navigate to={`/app/tools/${canonical}`} replace />;

  if (isHubDelistedToolSlug(slug)) return <Navigate to="/app/tools" replace />;
  const meta = toolBySlug(slug); // slim meta is enough in-app (speed, 15 Dec 2026)
  const ToolUI = meta
    ? TOOL_COMPONENTS[meta.slug] ?? (hasGeneratedTool(meta.slug) ? GeneratedToolPage : undefined)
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
          <div style={{ fontSize: 14, lineHeight: 1.5 }}>This tool is not available in the app yet.</div>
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
      <div className="app-tool">
        <Suspense fallback={<AppToolLoading />}>
          <ToolUI />
        </Suspense>
      </div>
    </div>
  );
}
