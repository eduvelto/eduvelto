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
// lists source 'design' files; "Shared" stays honestly empty.
// v0.2.8 (Phase 3): folders, favorites and title search are real
// too — create folders, star files, move files between folders,
// filter by folder, clear the whole library (with confirm).
// The tab name follows the owner naming decision (10 Dec 06:49):
// "Studio Designs", not "Canva Designs".

import { useEffect, useState } from 'react';
import { Link } from '../../components/LangLink';
import { APP_COLORS, APP_GRADIENT_MAIN } from './appStyles';
import {
  clearLibrary,
  createFolder,
  deleteFolder,
  deleteScannedDocument,
  filterLibraryDocuments,
  listFolders,
  listScannedDocuments,
  renameScannedDocument,
  sanitizeLibraryFileName,
  setDocumentFavorite,
  setDocumentFolder,
  type LibraryFolder,
  type ScannedDocument,
} from '../../lib/appDocumentLibrary';
import { downloadBlobInApp } from '../../lib/nativeFileDownload';
import { isNativeApp } from '../../lib/isNativeApp';
import { downloadBlob, formatFileSize } from '../../lib/tools/pdfSample';

const TABS = ['All Files', 'Scanned PDFs', 'Studio Designs', 'Favorites', 'Shared'] as const;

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
  const [docs, setDocs] = useState<ScannedDocument[]>([]);
  const [folders, setFolders] = useState<LibraryFolder[]>([]);
  const [folderFilter, setFolderFilter] = useState<string | null>('all');
  const [newFolderName, setNewFolderName] = useState('');
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [confirmDeleteFolderId, setConfirmDeleteFolderId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionNote, setActionNote] = useState('');

  useEffect(() => {
    let alive = true;
    void Promise.all([listScannedDocuments(), listFolders()])
      .then(([list, folderList]) => {
        if (alive) {
          setDocs(list);
          setFolders(folderList);
        }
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
  // honestly empty (nothing is shared yet). "Favorites" lists starred
  // files. "Scanned PDFs" / "All Files" list the real library rows,
  // never faked rows. The folder chips filter inside the current tab.
  const shown =
    tab === 'Shared'
      ? []
      : filterLibraryDocuments(docs, {
          query,
          favoritesOnly: tab === 'Favorites',
          folderId: folderFilter === 'all' ? undefined : folderFilter,
          source: tab === 'Studio Designs' ? 'design' : undefined,
        });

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

  async function toggleFavorite(doc: ScannedDocument): Promise<void> {
    const ok = await setDocumentFavorite(doc.id, !doc.favorite);
    if (ok) {
      setDocs((prev) => prev.map((d) => (d.id === doc.id ? { ...d, favorite: !d.favorite } : d)));
    } else {
      setActionNote('Could not change the favorite — try again.');
    }
  }

  async function moveToFolder(doc: ScannedDocument, folderId: string | null): Promise<void> {
    const ok = await setDocumentFolder(doc.id, folderId);
    if (ok) {
      setDocs((prev) => prev.map((d) => (d.id === doc.id ? { ...d, folderId } : d)));
    } else {
      setActionNote('Could not move to the folder — try again.');
    }
  }

  async function doCreateFolder(): Promise<void> {
    const folder = await createFolder(newFolderName);
    if (folder) {
      setFolders((prev) => [...prev, folder]);
      setNewFolderName('');
      setShowNewFolder(false);
      setActionNote(`Folder created: ${folder.name}.`);
    } else {
      setActionNote('Could not create the folder — try again.');
    }
  }

  async function doDeleteFolder(folder: LibraryFolder): Promise<void> {
    const ok = await deleteFolder(folder.id);
    if (ok) {
      setFolders((prev) => prev.filter((f) => f.id !== folder.id));
      setDocs((prev) => prev.map((d) => (d.folderId === folder.id ? { ...d, folderId: null } : d)));
      if (folderFilter === folder.id) setFolderFilter('all');
      setActionNote(`Deleted the ${folder.name} folder — its files are still here.`);
    } else {
      setActionNote('Could not delete the folder — try again.');
    }
    setConfirmDeleteFolderId(null);
  }

  async function doClear(): Promise<void> {
    const ok = await clearLibrary();
    if (ok) {
      setDocs([]);
      setFolders([]);
      setFolderFilter('all');
      setActionNote('The library is cleared.');
    } else {
      setActionNote('Could not clear the library — try again.');
    }
    setConfirmClear(false);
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
          onClick={() => setShowNewFolder((v) => !v)}
          style={{ background: APP_GRADIENT_MAIN, color: '#ffffff', border: 'none', borderRadius: 10, padding: '10px 14px', fontSize: 13, fontWeight: 800, cursor: 'pointer', minHeight: 44 }}
        >
          + New Folder
        </button>
      </header>
      {showNewFolder ? (
        <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Folder name"
            aria-label="New folder name"
            style={{ flex: 1, minWidth: 160, border: `1px solid ${APP_COLORS.border}`, borderRadius: 10, padding: '10px 12px', fontSize: 15, outline: 'none', background: APP_COLORS.surface, color: APP_COLORS.ink }}
          />
          <button
            type="button"
            onClick={() => void doCreateFolder()}
            style={{ background: APP_COLORS.blue, color: '#ffffff', border: 'none', borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 800, cursor: 'pointer', minHeight: 44 }}
          >
            Create
          </button>
        </div>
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
        {folders.length === 0 ? (
          <div style={{ marginTop: 10, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 14, fontSize: 14, color: APP_COLORS.muted }}>
            No folders yet — tap “+ New Folder” to make one, then move files into it.
          </div>
        ) : (
          <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setFolderFilter('all')}
              style={{
                background: folderFilter === 'all' ? APP_COLORS.blue : APP_COLORS.surface,
                color: folderFilter === 'all' ? '#ffffff' : APP_COLORS.ink,
                border: `1px solid ${folderFilter === 'all' ? APP_COLORS.blue : APP_COLORS.border}`,
                borderRadius: 20, padding: '8px 14px', fontSize: 13, fontWeight: 700, cursor: 'pointer', minHeight: 40,
              }}
            >
              All folders
            </button>
            {folders.map((f) => (
              <span key={f.id} style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setFolderFilter(f.id)}
                  style={{
                    background: folderFilter === f.id ? APP_COLORS.blue : APP_COLORS.surface,
                    color: folderFilter === f.id ? '#ffffff' : APP_COLORS.ink,
                    border: `1px solid ${folderFilter === f.id ? APP_COLORS.blue : APP_COLORS.border}`,
                    borderRadius: 20, padding: '8px 14px', fontSize: 13, fontWeight: 700, cursor: 'pointer', minHeight: 40,
                  }}
                >
                  📁 {f.name} ({docs.filter((d) => d.folderId === f.id).length})
                </button>
                {confirmDeleteFolderId === f.id ? (
                  <button
                    type="button"
                    onClick={() => void doDeleteFolder(f)}
                    style={{ minHeight: 40, borderRadius: 8, border: 'none', background: '#b3261e', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', padding: '0 10px' }}
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteFolderId(f.id)}
                    aria-label={`Delete folder ${f.name}`}
                    style={{ minHeight: 40, minWidth: 36, borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: 'transparent', color: '#b3261e', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
                  >
                    ✕
                  </button>
                )}
              </span>
            ))}
            <button
              type="button"
              onClick={() => setFolderFilter(null)}
              style={{
                background: folderFilter === null ? APP_COLORS.blue : APP_COLORS.surface,
                color: folderFilter === null ? '#ffffff' : APP_COLORS.ink,
                border: `1px solid ${folderFilter === null ? APP_COLORS.blue : APP_COLORS.border}`,
                borderRadius: 20, padding: '8px 14px', fontSize: 13, fontWeight: 700, cursor: 'pointer', minHeight: 40,
              }}
            >
              No folder
            </button>
          </div>
        )}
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
                        {doc.favorite ? '★ ' : ''}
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
                      <button
                        type="button"
                        onClick={() => void toggleFavorite(doc)}
                        aria-label={doc.favorite ? 'Remove from favorites' : 'Add to favorites'}
                        style={{ minHeight: 40, minWidth: 44, borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: 'transparent', color: doc.favorite ? '#d9a441' : APP_COLORS.ink, fontSize: 16, fontWeight: 700, cursor: 'pointer' }}
                      >
                        {doc.favorite ? '★' : '☆'}
                      </button>
                      <button type="button" onClick={() => { setConfirmDeleteId(doc.id); setActionNote(''); }} style={{ flex: 1, minHeight: 40, borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: 'transparent', color: '#b3261e', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                        Delete
                      </button>
                    </>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center' }}>
                  <label style={{ fontSize: 13, color: APP_COLORS.muted }}>Folder</label>
                  <select
                    value={doc.folderId ?? ''}
                    onChange={(e) => void moveToFolder(doc, e.target.value === '' ? null : e.target.value)}
                    aria-label={`Folder for ${doc.name}`}
                    style={{ flex: 1, minWidth: 0, border: `1px solid ${APP_COLORS.border}`, borderRadius: 8, padding: '8px 10px', fontSize: 13, background: APP_COLORS.surface, color: APP_COLORS.ink, minHeight: 40 }}
                  >
                    <option value="">No folder</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
              </li>
            ))}
          </ul>
        )}
        {(docs.length > 0 || folders.length > 0) && (
          <div style={{ marginTop: 16 }}>
            {confirmClear ? (
              <span style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: '#b3261e' }}>Every file and folder will be deleted — this cannot be undone.</span>
                <button type="button" onClick={() => void doClear()} style={{ minHeight: 40, borderRadius: 8, border: 'none', background: '#b3261e', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', padding: '0 14px' }}>
                  Clear everything
                </button>
                <button type="button" onClick={() => setConfirmClear(false)} style={{ minHeight: 40, borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: 'transparent', color: APP_COLORS.ink, fontSize: 13, fontWeight: 700, cursor: 'pointer', padding: '0 14px' }}>
                  Cancel
                </button>
              </span>
            ) : (
              <button type="button" onClick={() => setConfirmClear(true)} style={{ minHeight: 40, borderRadius: 8, border: `1px solid ${APP_COLORS.border}`, background: 'transparent', color: '#b3261e', fontSize: 13, fontWeight: 700, cursor: 'pointer', padding: '0 14px' }}>
                Clear library
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
