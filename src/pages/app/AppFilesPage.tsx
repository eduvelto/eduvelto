// Eduvelto app — My Files & Projects, the Document Library
// (owner-sent mockup 6, 10 Dec 2026).
//
// Search + tabs (All Files, Scanned PDFs, Edu Studio Designs,
// Shared) + folders + recent files + "+ Upload/Scan".
//
// Honesty: the library has no stored documents yet (Phase 4 —
// IndexedDB `eduvelto-scanner` — is not built in this run). So there
// are NO fake file rows and NO fake folders: the tabs and search are
// real controls over the (currently empty) list, the folders area is
// marked coming soon, and "+ Upload/Scan" really opens the scanner.
// The tab name follows the owner naming decision (10 Dec 06:49):
// "Edu Studio Designs", not "Canva Designs".

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { APP_COLORS, APP_GRADIENT_MAIN } from './appStyles';

const TABS = ['All Files', 'Scanned PDFs', 'Studio Designs', 'Shared'] as const;

export default function AppFilesPage() {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<(typeof TABS)[number]>('All Files');
  const [folderNote, setFolderNote] = useState(false);

  // Phase 4 (Document Library) is not built yet: the file list is
  // empty by construction. Tabs + search filter it for real.
  const files: string[] = [];
  const shown = files.filter((f) => f.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div style={{ padding: '14px 16px 0' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>My Files &amp; Projects</h1>
          <p style={{ fontSize: 13, color: APP_COLORS.muted, margin: '2px 0 0' }}>Your scanned documents &amp; designs</p>
        </div>
        <button
          type="button"
          onClick={() => setFolderNote((v) => !v)}
          style={{ background: APP_GRADIENT_MAIN, color: '#ffffff', border: 'none', borderRadius: 10, padding: '10px 14px', fontSize: 13, fontWeight: 800, cursor: 'pointer', minHeight: 44 }}
        >
          + New Folder
        </button>
      </header>
      {folderNote ? (
        <div style={{ marginTop: 10, fontSize: 13, color: APP_COLORS.muted }}>Folders are coming soon (with the Document Library).</div>
      ) : null}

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
          placeholder="Search files & projects..."
          aria-label="Search files and projects"
          style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: 15, padding: '10px 0', background: 'transparent', color: APP_COLORS.ink }}
        />
      </form>

      <div role="tablist" aria-label="File types" style={{ display: 'flex', gap: 8, marginTop: 12, overflowX: 'auto', paddingBottom: 4 }}>
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            style={{
              flexShrink: 0,
              background: tab === t ? APP_COLORS.blue : APP_COLORS.surface,
              color: tab === t ? '#ffffff' : APP_COLORS.ink,
              border: `1px solid ${tab === t ? APP_COLORS.blue : APP_COLORS.border}`,
              borderRadius: 20,
              padding: '8px 14px',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              minHeight: 40,
            }}
          >
            {t}
          </button>
        ))}
      </div>

      <section aria-label="Folders" style={{ marginTop: 18 }}>
        <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Folders</h2>
        <div style={{ marginTop: 10, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 14, fontSize: 14, color: APP_COLORS.muted }}>
          Folders are coming soon — once the Document Library is live, your folders will show here.
        </div>
      </section>

      <section aria-label="Recent files" style={{ marginTop: 18 }}>
        <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Recent Files</h2>
        {shown.length === 0 ? (
          <div style={{ marginTop: 10, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 16, fontSize: 14, color: APP_COLORS.muted }}>
            No files yet{tab === 'All Files' ? '' : ` — nothing in “${tab}” yet`}.
            <div style={{ marginTop: 12 }}>
              <Link to="/app/scanner" style={{ display: 'inline-block', background: 'linear-gradient(135deg, #7c3aed, #2563eb)', color: '#ffffff', fontWeight: 700, fontSize: 14, padding: '10px 18px', borderRadius: 10, textDecoration: 'none' }}>
                + Upload/Scan
              </Link>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
