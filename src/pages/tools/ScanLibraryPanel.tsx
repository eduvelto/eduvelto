// Eduvelto — Doc Scanner library panel (v0.2.8, audit Phase 3 / S7).
//
// The web tool's view of the on-device Document Library (the same
// IndexedDB store the app's My Files reads): Recent / Favorites /
// Folders tabs, title search, favorite toggle, move-to-folder,
// rename, delete, open-in-scanner (PDFs), clear-library control.
// No login, no upload, nothing leaves the device.
//
// The panel loads on mount and whenever `refreshSignal` changes (the
// tool bumps it after a "Save to library"). Every mutation reloads
// its own lists, so the panel never shows a stale row.

import { useEffect, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  clearLibrary,
  createFolder,
  deleteFolder,
  deleteScannedDocument,
  filterLibraryDocuments,
  listFolders,
  listScannedDocuments,
  renameScannedDocument,
  setDocumentFavorite,
  setDocumentFolder,
  type LibraryFolder,
  type ScannedDocument,
} from '../../lib/appDocumentLibrary';
import { formatFileSize } from '../../lib/tools/pdfSample';
import { noteStyle } from './toolUi';

const smallButtonStyle: CSSProperties = {
  minHeight: 36,
  padding: '0 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--heading)',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 13,
};

const inputStyle: CSSProperties = {
  minHeight: 40,
  padding: '0 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 14,
  boxSizing: 'border-box',
};

type LibraryTab = 'recent' | 'favorites' | 'folders';

export default function ScanLibraryPanel(props: {
  /** Bumped by the parent after a save, to reload the lists. */
  refreshSignal: number;
  /** A library PDF the user wants back in the scanner as pages. */
  onImportPdf?: (blob: Blob, name: string) => void;
}) {
  const { refreshSignal, onImportPdf } = props;
  const { t } = useLanguage();
  const [tab, setTab] = useState<LibraryTab>('recent');
  const [query, setQuery] = useState('');
  const [docs, setDocs] = useState<ScannedDocument[]>([]);
  const [folders, setFolders] = useState<LibraryFolder[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDeleteFolderId, setConfirmDeleteFolderId] = useState<string | null>(null);
  const [note, setNote] = useState('');

  async function reload(): Promise<void> {
    const [d, f] = await Promise.all([listScannedDocuments(), listFolders()]);
    setDocs(d);
    setFolders(f);
    setLoaded(true);
  }

  useEffect(() => {
    let alive = true;
    void reload().catch(() => {
      if (alive) setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [refreshSignal]);

  const shown = filterLibraryDocuments(docs, {
    query,
    favoritesOnly: tab === 'favorites',
    folderId: tab === 'folders' ? selectedFolderId : undefined,
  });

  async function toggleFavorite(doc: ScannedDocument): Promise<void> {
    const ok = await setDocumentFavorite(doc.id, !doc.favorite);
    if (ok) {
      setDocs((prev) => prev.map((d) => (d.id === doc.id ? { ...d, favorite: !d.favorite } : d)));
    } else {
      setNote(t({ bn: 'পছন্দ বদলানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not change the favorite — try again.' }));
    }
  }

  async function moveToFolder(doc: ScannedDocument, folderId: string | null): Promise<void> {
    const ok = await setDocumentFolder(doc.id, folderId);
    if (ok) {
      setDocs((prev) => prev.map((d) => (d.id === doc.id ? { ...d, folderId } : d)));
    } else {
      setNote(t({ bn: 'ফোল্ডারে নেওয়া যায়নি — আবার চেষ্টা করুন।', en: 'Could not move to the folder — try again.' }));
    }
  }

  async function doRename(doc: ScannedDocument): Promise<void> {
    const ok = await renameScannedDocument(doc.id, renameDraft);
    if (ok) {
      setDocs((prev) => prev.map((d) => (d.id === doc.id ? { ...d, name: renameDraft } : d)));
      setNote(t({ bn: `নাম বদলে হয়েছে: ${renameDraft}`, en: `Renamed to ${renameDraft}.` }));
    } else {
      setNote(t({ bn: 'নাম বদলানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not rename — try again.' }));
    }
    setRenamingId(null);
  }

  async function doDelete(doc: ScannedDocument): Promise<void> {
    const ok = await deleteScannedDocument(doc.id);
    if (ok) {
      setDocs((prev) => prev.filter((d) => d.id !== doc.id));
      setNote(t({ bn: `${doc.name} মুছে ফেলা হয়েছে।`, en: `Deleted ${doc.name}.` }));
    } else {
      setNote(t({ bn: 'মোছা যায়নি — আবার চেষ্টা করুন।', en: 'Could not delete — try again.' }));
    }
    setConfirmDeleteId(null);
  }

  async function doCreateFolder(): Promise<void> {
    const folder = await createFolder(newFolderName);
    if (folder) {
      setFolders((prev) => [...prev, folder]);
      setNewFolderName('');
      setNote(t({ bn: `ফোল্ডার তৈরি হয়েছে: ${folder.name}`, en: `Folder created: ${folder.name}.` }));
    } else {
      setNote(t({ bn: 'ফোল্ডার তৈরি হয়নি — আবার চেষ্টা করুন।', en: 'Could not create the folder — try again.' }));
    }
  }

  async function doDeleteFolder(folder: LibraryFolder): Promise<void> {
    const ok = await deleteFolder(folder.id);
    if (ok) {
      setFolders((prev) => prev.filter((f) => f.id !== folder.id));
      setDocs((prev) => prev.map((d) => (d.folderId === folder.id ? { ...d, folderId: null } : d)));
      if (selectedFolderId === folder.id) setSelectedFolderId(null);
      setNote(t({ bn: `${folder.name} ফোল্ডার মুছে ফেলা হয়েছে — ভেতরের ফাইলগুলো আছে।`, en: `Deleted the ${folder.name} folder — its files are still here.` }));
    } else {
      setNote(t({ bn: 'ফোল্ডার মোছা যায়নি — আবার চেষ্টা করুন।', en: 'Could not delete the folder — try again.' }));
    }
    setConfirmDeleteFolderId(null);
  }

  async function doClear(): Promise<void> {
    const ok = await clearLibrary();
    if (ok) {
      setDocs([]);
      setFolders([]);
      setSelectedFolderId(null);
      setNote(t({ bn: 'লাইব্রেরি খালি করা হয়েছে।', en: 'The library is cleared.' }));
    } else {
      setNote(t({ bn: 'খালি করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not clear the library — try again.' }));
    }
    setConfirmClear(false);
  }

  function openDoc(doc: ScannedDocument): void {
    if (doc.type === 'application/pdf' && onImportPdf) {
      onImportPdf(doc.bytes, doc.name);
      return;
    }
    window.open(URL.createObjectURL(doc.bytes), '_blank');
  }

  const tabButton = (id: LibraryTab, label: string) => (
    <button
      key={id}
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => setTab(id)}
      style={{
        ...smallButtonStyle,
        background: tab === id ? 'var(--tool-primary, #0a3d2c)' : 'var(--surface)',
        color: tab === id ? '#ffffff' : 'var(--heading)',
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={{ marginTop: 18, padding: '16px', borderRadius: 12, border: '1px solid var(--line)', background: 'var(--surface)' }}>
      <p style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 800 }}>
        {t({ bn: 'লাইব্রেরি', en: 'Library' })}
      </p>
      <p style={noteStyle}>
        {t({
          bn: 'আপনার সংরক্ষিত স্ক্যান এই ব্রাউজারেই থাকে — কোথাও আপলোড হয় না। PDF খুললে সেটি আবার স্ক্যানারে পাতা হিসেবে আসে।',
          en: 'Your saved scans stay in this browser — nothing is uploaded. Opening a PDF brings it back into the scanner as pages.',
        })}
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }} role="tablist" aria-label={t({ bn: 'লাইব্রেরি ট্যাব', en: 'Library tabs' })}>
        {tabButton('recent', t({ bn: 'সাম্প্রতিক', en: 'Recent' }))}
        {tabButton('favorites', t({ bn: 'পছন্দের', en: 'Favorites' }))}
        {tabButton('folders', t({ bn: 'ফোল্ডার', en: 'Folders' }))}
      </div>
      <div style={{ marginTop: 10 }}>
        <input
          style={{ ...inputStyle, width: '100%' }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t({ bn: 'নাম দিয়ে খুঁজুন…', en: 'Search by name…' })}
          aria-label={t({ bn: 'নাম দিয়ে খুঁজুন', en: 'Search by name' })}
        />
      </div>
      {tab === 'folders' ? (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              style={{ ...inputStyle, flex: 1, minWidth: 160 }}
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder={t({ bn: 'নতুন ফোল্ডারের নাম', en: 'New folder name' })}
              aria-label={t({ bn: 'নতুন ফোল্ডারের নাম', en: 'New folder name' })}
            />
            <button type="button" style={smallButtonStyle} onClick={() => void doCreateFolder()}>
              {t({ bn: 'ফোল্ডার তৈরি করুন', en: 'Create folder' })}
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            <button
              type="button"
              style={{ ...smallButtonStyle, background: selectedFolderId === null ? 'var(--tool-primary, #0a3d2c)' : 'var(--surface)', color: selectedFolderId === null ? '#ffffff' : 'var(--heading)' }}
              onClick={() => setSelectedFolderId(null)}
            >
              {t({ bn: 'ফোল্ডার ছাড়া', en: 'No folder' })}
            </button>
            {folders.map((f) => (
              <span key={f.id} style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                <button
                  type="button"
                  style={{ ...smallButtonStyle, background: selectedFolderId === f.id ? 'var(--tool-primary, #0a3d2c)' : 'var(--surface)', color: selectedFolderId === f.id ? '#ffffff' : 'var(--heading)' }}
                  onClick={() => setSelectedFolderId(f.id)}
                >
                  {f.name}
                </button>
                {confirmDeleteFolderId === f.id ? (
                  <button type="button" style={{ ...smallButtonStyle, color: '#b3261e', borderColor: '#b3261e' }} onClick={() => void doDeleteFolder(f)}>
                    {t({ bn: 'নিশ্চিত করুন', en: 'Confirm' })}
                  </button>
                ) : (
                  <button type="button" style={{ ...smallButtonStyle, color: '#b3261e', borderColor: '#b3261e' }} onClick={() => setConfirmDeleteFolderId(f.id)} aria-label={t({ bn: `${f.name} ফোল্ডার মুছুন`, en: `Delete folder ${f.name}` })}>
                    ✕
                  </button>
                )}
              </span>
            ))}
          </div>
        </div>
      ) : null}
      {note ? <p style={noteStyle} role="status">{note}</p> : null}
      {!loaded ? (
        <p style={noteStyle}>{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</p>
      ) : shown.length === 0 ? (
        <p style={noteStyle}>
          {t({ bn: 'এখানে এখনো কিছু নেই — PDF বানিয়ে "লাইব্রেরিতে সংরক্ষণ করুন" চাপুন।', en: 'Nothing here yet — make a PDF and press “Save to library”.' })}
        </p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 8 }}>
          {shown.map((doc) => (
            <li key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid var(--line)', borderRadius: 8, padding: '8px 10px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 14, flex: 1, minWidth: 140, wordBreak: 'break-word' }}>
                {doc.favorite ? '★ ' : ''}
                {doc.name} · {formatFileSize(doc.size)}
              </span>
              {renamingId === doc.id ? (
                <>
                  <input style={{ ...inputStyle, flex: 1, minWidth: 140 }} value={renameDraft} onChange={(e) => setRenameDraft(e.target.value)} aria-label={t({ bn: 'নতুন নাম', en: 'New name' })} />
                  <button type="button" style={smallButtonStyle} onClick={() => void doRename(doc)}>{t({ bn: 'সংরক্ষণ', en: 'Save' })}</button>
                  <button type="button" style={smallButtonStyle} onClick={() => setRenamingId(null)}>{t({ bn: 'বাতিল', en: 'Cancel' })}</button>
                </>
              ) : confirmDeleteId === doc.id ? (
                <>
                  <button type="button" style={{ ...smallButtonStyle, color: '#b3261e', borderColor: '#b3261e' }} onClick={() => void doDelete(doc)}>{t({ bn: 'মোছা নিশ্চিত করুন', en: 'Confirm delete' })}</button>
                  <button type="button" style={smallButtonStyle} onClick={() => setConfirmDeleteId(null)}>{t({ bn: 'রাখুন', en: 'Keep it' })}</button>
                </>
              ) : (
                <>
                  <button type="button" style={smallButtonStyle} onClick={() => openDoc(doc)}>
                    {doc.type === 'application/pdf' ? t({ bn: 'স্ক্যানারে খুলুন', en: 'Open in scanner' }) : t({ bn: 'খুলুন', en: 'Open' })}
                  </button>
                  <button type="button" style={smallButtonStyle} onClick={() => void toggleFavorite(doc)} aria-label={doc.favorite ? t({ bn: 'পছন্দ থেকে সরান', en: 'Remove from favorites' }) : t({ bn: 'পছন্দের করুন', en: 'Add to favorites' })}>
                    {doc.favorite ? '★' : '☆'}
                  </button>
                  <select
                    style={{ ...inputStyle, minHeight: 36, fontSize: 13, width: 'auto' }}
                    value={doc.folderId ?? ''}
                    onChange={(e) => void moveToFolder(doc, e.target.value === '' ? null : e.target.value)}
                    aria-label={t({ bn: 'ফোল্ডার', en: 'Folder' })}
                  >
                    <option value="">{t({ bn: 'ফোল্ডার ছাড়া', en: 'No folder' })}</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                  <button type="button" style={smallButtonStyle} onClick={() => { setRenamingId(doc.id); setRenameDraft(doc.name); setNote(''); }}>
                    {t({ bn: 'নাম বদলান', en: 'Rename' })}
                  </button>
                  <button type="button" style={{ ...smallButtonStyle, color: '#b3261e', borderColor: '#b3261e' }} onClick={() => setConfirmDeleteId(doc.id)}>
                    {t({ bn: 'মুছুন', en: 'Delete' })}
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {docs.length > 0 || folders.length > 0 ? (
        <div style={{ marginTop: 14 }}>
          {confirmClear ? (
            <span style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 14, color: '#b3261e' }}>{t({ bn: 'সব ফাইল ও ফোল্ডার মুছে যাবে — ফেরানো যাবে না।', en: 'Every file and folder will be deleted — this cannot be undone.' })}</span>
              <button type="button" style={{ ...smallButtonStyle, color: '#b3261e', borderColor: '#b3261e' }} onClick={() => void doClear()}>{t({ bn: 'সব মুছে ফেলুন', en: 'Clear everything' })}</button>
              <button type="button" style={smallButtonStyle} onClick={() => setConfirmClear(false)}>{t({ bn: 'বাতিল', en: 'Cancel' })}</button>
            </span>
          ) : (
            <button type="button" style={{ ...smallButtonStyle, color: '#b3261e', borderColor: '#b3261e' }} onClick={() => setConfirmClear(true)}>
              {t({ bn: 'লাইব্রেরি খালি করুন', en: 'Clear library' })}
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
