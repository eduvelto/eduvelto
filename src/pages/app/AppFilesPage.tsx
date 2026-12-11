// Eduvelto app — My Files & Projects, the Document Library
// (owner-sent mockup 6, 10 Dec 2026).
//
// Search + tabs (All Files, Scanned PDFs, Studio Designs, Shared) +
// folders + recent files + "+ Upload/Scan".
//
// v0.2.8 (Studio): the library is REAL — exported scanner files
// AND Studio designs are stored on-device in IndexedDB
// `eduvelto-scanner` (see appDocumentLibrary.ts) and listed here
// with open / rename / delete / share. The "Studio Designs" tab
// lists source 'design' files; "Shared" stays honestly empty and
// folders stay honestly coming-soon (no folders exist yet).
// The tab name follows the owner naming decision (10 Dec 06:49):
// "Studio Designs", not "Canva Designs".

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { APP_COLORS, APP_GRADIENT_MAIN } from './appStyles';
import {
  deleteScannedDocument,
  listScannedDocuments,
  renameScannedDocument,
  sanitizeLibraryFileName,
  type ScannedDocument,
} from '../../lib/appDocumentLibrary';
import { downloadBlobInApp } from '../../lib/nativeFileDownload';
import { isNativeApp } from '../../lib/isNativeApp';
import { downloadBlob, formatFileSize } from '../../lib/tools/pdfSample';

const TABS = ['All Files', 'Scanned PDFs', 'Studio Designs', 'Shared'] as const;

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

/** Per-file kind label — never the hardcoded "Scanned PDF". */
export function fileKindLabel(doc: ScannedDocument): string {
  if (doc.source === 'design') return 'Studio design';
  if (doc.source === 'image') return 'Scanned image';
  return 'Scanned PDF';
}

export default function AppFilesPage() {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<(typeof TABS)[number]>('All Files');
  const [folderNote, setFolderNote] = useState(false);
  const [docs, setDocs] = useState<ScannedDocument[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionNote, setActionNote] = useState('');

  useEffect(() => {
    let alive = true;
    void listScannedDocuments()
      .then((list) => {
        if (alive) setDocs(list);
      })
      .catch(() => undefined)
      .finally(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  // "Studio Designs" lists source 'design' files; "Shared" stays
  // honestly empty (nothing is shared yet). "Scanned PDFs" / "All
  // Files" list the real library rows, never faked rows.
  const tabDocs =
    tab === 'Studio Designs'
      ? docs.filter((d) => d.source === 'design')
      : tab === 'Shared'
        ? []
        : docs;
  const shown = tabDocs.filter((d) => d.name.toLowerCase().includes(query.trim().toLowerCase()));

  function openDoc(doc: ScannedDocument): void {
    // In-app a blob: URL cannot be opened in the WebView — send the
    // PDF through the native share sheet (the user picks a PDF viewer).
    // In the browser it opens in a new tab.
    if (isNativeApp()) {
      void downloadBlobInApp(doc.bytes, doc.name);
    } else {
      window.open(URL.createObjectURL(doc.bytes), '_blank');
    }
  }

  function shareDoc(doc: ScannedDocument): void {
    if (isNativeApp()) {
      void downloadBlobInApp(doc.bytes, doc.name);
    } else {
      downloadBlob(doc.name, doc.bytes);
    }
  }

  async function doRename(doc: ScannedDocument): Promise<void> {
    const ok = await renameScannedDocument(doc.id, renameDraft);
    if (ok) {
      // Mirror the library rename: the file keeps its own extension
      // ("photo.jpg" -> "new name" is "new name.jpg", never ".pdf").
      const currentExt = doc.name.split('.').pop()?.toLowerCase() ?? 'pdf';
      const savedName = sanitizeLibraryFileName(renameDraft, currentExt);
      setDocs((prev) =>
        prev.map((d) => (d.id === doc.id ? { ...d, name: savedName } : d)),
      );
      setActionNote(`Renamed to ${savedName}.`);
    } else {
      setActionNote('Could not rename — try again.');
    }
    setRenamingId(null);
  }

  async function doDelete(doc: ScannedDocument): Promise<void> {
    const ok = await deleteScannedDocument(doc.id);
    if (ok) {
      setDocs((prev) => prev.filter((d) => d.id !== doc.id));
      setActionNote(`Deleted ${doc.name}.`);
    } else {
      setActionNote('Could not delete — try again.');
    }
    setConfirmDeleteId(null);
  }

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
        {actionNote ? (
          <div role="status" style={{ marginTop: 10, fontSize: 13, color: APP_COLORS.muted }}>
            {actionNote}
          </div>
        ) : null}
        {!loaded ? (
          <div style={{ marginTop: 10, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 16, fontSize: 14, color: APP_COLORS.muted }}>
            Loading your files…
          </div>
        ) : shown.length === 0 ? (
          <div style={{ marginTop: 10, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 16, fontSize: 14, color: APP_COLORS.muted }}>
            No files yet{tab === 'All Files' ? '' : ` — nothing in “${tab}” yet`}.
            <div style={{ marginTop: 12 }}>
              <Link to="/app/scanner" style={{ display: 'inline-block', background: 'linear-gradient(135deg, #7c3aed, #2563eb)', color: '#ffffff', fontWeight: 700, fontSize: 14, padding: '10px 18px', borderRadius: 10, textDecoration: 'none' }}>
                + Upload/Scan
              </Link>
            </div>
          </div>
        ) : (
          <ul style={{ listStyle: 'none', margin: '10px 0 0', padding: 0, display: 'grid', gap: 8 }}>
            {shown.map((doc) => (
              <li
                key={doc.id}
                style={{ background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 12 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span aria-hidden="true" style={{ fontSize: 22 }}>📄</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {renamingId === doc.id ? (
                      <input
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        aria-label="New file name"
                        style={{ width: '100%', fontSize: 15, fontWeight: 700, padding: '6px 8px', borderRadius: 8, border: `1px solid ${APP_COLORS.blue}`, outline: 'none', boxSizing: 'border-box' }}
                      />
                    ) : (
                      <div style={{ fontSize: 15, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {doc.name}
                      </div>
                    )}
                    <div style={{ fontSize: 12, color: APP_COLORS.muted, marginTop: 2 }}>
                      {formatFileSize(doc.size)} • {formatDate(doc.createdAt)} • {fileKindLabel(doc)}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  {renamingId === doc.id ? (
                    <>
                      <button type="button" onClick={() => void doRename(doc)} style={{ flex: 1, minHeight: 40, borderRadius: 8, border: 'none', background: APP_COLORS.blue, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                        Save name
                      </button>
                      <button type="button" onClick={() => setRenamingId(null)} style={{ flex: 1, minHeight: 40, borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: 'transparent', color: APP_COLORS.ink, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                        Cancel
                      </button>
                    </>
                  ) : confirmDeleteId === doc.id ? (
                    <>
                      <button type="button" onClick={() => void doDelete(doc)} style={{ flex: 1, minHeight: 40, borderRadius: 8, border: 'none', background: '#b3261e', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                        Confirm delete
                      </button>
                      <button type="button" onClick={() => setConfirmDeleteId(null)} style={{ flex: 1, minHeight: 40, borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: 'transparent', color: APP_COLORS.ink, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                        Keep it
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" onClick={() => openDoc(doc)} style={{ flex: 1, minHeight: 40, borderRadius: 8, border: 'none', background: APP_COLORS.blue, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                        Open
                      </button>
                      <button type="button" onClick={() => shareDoc(doc)} style={{ flex: 1, minHeight: 40, borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: 'transparent', color: APP_COLORS.ink, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                        Share
                      </button>
                      <button type="button" onClick={() => { setRenamingId(doc.id); setRenameDraft(doc.name); setActionNote(''); }} style={{ flex: 1, minHeight: 40, borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: 'transparent', color: APP_COLORS.ink, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                        Rename
                      </button>
                      <button type="button" onClick={() => { setConfirmDeleteId(doc.id); setActionNote(''); }} style={{ flex: 1, minHeight: 40, borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: 'transparent', color: '#b3261e', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
