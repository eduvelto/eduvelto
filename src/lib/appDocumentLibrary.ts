// Eduvelto app — Document Library (v0.2.7, A2 / Phase 4; v0.2.8
// Phase 3: folders / favorites / search).
//
// IndexedDB `eduvelto-scanner`, stores `files` + `folders` (v2):
// exported scanner PDFs (bytes + metadata) live ON-DEVICE only —
// no upload, no Firebase Storage, no login, nothing leaves the
// phone. My Files lists them with open / rename / delete / share.
//
// v2 migration (DB version 1 → 2): onupgradeneeded creates the
// `folders` store and a `folderId` index on `files`; existing v1
// records are kept as-is and read back with folderId null +
// favorite false (read-time normalisation), so no saved file is lost.
//
// The website scanner never writes here: saves are guarded by the
// /app pathname (same rule as recordAppScan in appRecentFiles.ts) —
// the website shares the ScanToPdfTool code, so the guard is what
// keeps website exports out of the app library. The ONE exception
// is an explicit user tap on "Save to library" in the web tool
// (saveLibraryFile with { explicit: true }) — a deliberate save,
// never an automatic one.
//
// A failed or unavailable IndexedDB must NEVER break the export:
// saveScannedDocument() returns null and the caller carries on with
// the share sheet. My Files then simply shows the honest empty state.
export const SCANNER_DB = 'eduvelto-scanner';
export const SCANNER_STORE = 'files';
export const SCANNER_FOLDERS_STORE = 'folders';
/** v3 (held bundle, 11 Dec 2026): a `brand` store holds the Studio
 *  Brand Kit logo (one record, id 'brand-logo') — same on-device
 *  database, no new collection, invisible to My Files (which reads
 *  only the `files` store). */
export const SCANNER_BRAND_STORE = 'brand';
export const SCANNER_DB_VERSION = 3;

export interface ScannedDocument {
  /** Unique id (timestamp + random). */
  id: string;
  /** File name as saved, e.g. "scan.pdf" or "scan-page-1.jpg". */
  name: string;
  /** Size in bytes. */
  size: number;
  /** MIME type — "application/pdf" for scanner exports, image/zip for the rest. */
  type: string;
  /** ISO date-time of the export. */
  createdAt: string;
  /** Where the file came from — 'scan' (v0.2.7) / 'image' (scanner
   *  image export, v0.2.8) / 'design' (Edu Studio export, v0.2.8). */
  source: 'scan' | 'design' | 'image';
  /** The file bytes. */
  bytes: Blob;
  /** Folder this file lives in (v0.2.8); null = no folder. */
  folderId: string | null;
  /** Starred by the user (v0.2.8). */
  favorite: boolean;
}

/** One library folder (v0.2.8). */
export interface LibraryFolder {
  id: string;
  name: string;
  createdAt: string;
}

export interface SaveLibraryFileOptions {
  /** Explicit user tap on "Save to library" (web tool): bypasses
   *  the /app-path guard. Automatic saves never pass this. */
  explicit?: boolean;
  /** Folder to file this save under (default: no folder). */
  folderId?: string | null;
}

function indexedDbAvailable(): boolean {
  try {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
  } catch {
    return false;
  }
}

/** App-only guard (same rule as recordAppScan). */
function isAppPath(): boolean {
  try {
    return typeof window !== 'undefined' && window.location.pathname.startsWith('/app');
  } catch {
    return false;
  }
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(SCANNER_DB, SCANNER_DB_VERSION);
    req.onupgradeneeded = () => {
      // v1 → v2 migration: keep every saved file; only ADD the
      // folders store and the folderId index. Existing v1 records
      // have no folderId/favorite fields — they read back as
      // folderId null + favorite false (see normalizeScannedDocument).
      if (!req.result.objectStoreNames.contains(SCANNER_STORE)) {
        const store = req.result.createObjectStore(SCANNER_STORE, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
        store.createIndex('folderId', 'folderId', { unique: false });
      } else {
        const store = req.transaction?.objectStore(SCANNER_STORE);
        if (store && typeof store.createIndex === 'function') {
          try {
            store.createIndex('folderId', 'folderId', { unique: false });
          } catch {
            // Index already exists (re-run upgrade) — keep going.
          }
        }
      }
      if (!req.result.objectStoreNames.contains(SCANNER_FOLDERS_STORE)) {
        req.result.createObjectStore(SCANNER_FOLDERS_STORE, { keyPath: 'id' });
      }
      if (!req.result.objectStoreNames.contains(SCANNER_BRAND_STORE)) {
        req.result.createObjectStore(SCANNER_BRAND_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open failed'));
  });
}

function idbTx<T>(
  storeName: string,
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const req = run(tx.objectStore(storeName));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error ?? new Error('IndexedDB request failed'));
        tx.oncomplete = () => db.close();
        tx.onerror = () => db.close();
      }),
  );
}

/** Extensions the library keeps as-is on a file name. */
const LIBRARY_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'zip'];

/**
 * "a/b.pdf" -> "a-b.pdf"; keeps a known extension (.pdf/.jpg/.png/
 * .zip), otherwise appends `.{fallbackExt}`; never empty. Pure.
 * v0.2.8: the PDF-only sanitizeDocumentName is this with 'pdf'.
 */
export function sanitizeLibraryFileName(name: string, fallbackExt = 'pdf'): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
  const base = cleaned || 'scan';
  const lower = base.toLowerCase();
  if (LIBRARY_EXTENSIONS.some((ext) => lower.endsWith(`.${ext}`))) return base;
  return `${base}.${fallbackExt}`;
}

/** "a/b.pdf" -> "a-b.pdf"; guarantees a .pdf suffix; never empty. */
export function sanitizeDocumentName(name: string): string {
  return sanitizeLibraryFileName(name, 'pdf');
}

function extensionForMime(mime: string): string {
  if (mime === 'image/jpeg') return 'jpg';
  if (mime === 'image/png') return 'png';
  if (mime === 'application/zip') return 'zip';
  return 'pdf';
}

function makeId(source: ScannedDocument['source']): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${source}-${Date.now()}-${crypto.randomUUID()}`;
    }
  } catch {
    // Fall through to the Math.random id below.
  }
  return `${source}-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

function makeFolderId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `folder-${Date.now()}-${crypto.randomUUID()}`;
    }
  } catch {
    // Fall through to the Math.random id below.
  }
  return `folder-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

/** Folder name: trimmed, separators stripped, 1–60 chars, never empty. Pure. */
export function sanitizeFolderName(name: string): string {
  const cleaned = (name || '')
    .trim()
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
  return (cleaned || 'New folder').slice(0, 60);
}

/**
 * Save any exported file into the library (PDF, image, ZIP, design).
 * Returns the new id, or null when the save did not happen (not the
 * app, no IndexedDB, or a storage error) — callers must treat null as
 * "not saved" and carry on with the export. Never throws.
 */
export async function saveLibraryFile(
  name: string,
  blob: Blob,
  source: ScannedDocument['source'],
  options: SaveLibraryFileOptions = {},
): Promise<string | null> {
  if (!options.explicit && !isAppPath()) return null;
  if (!indexedDbAvailable()) return null;
  try {
    const doc: ScannedDocument = {
      id: makeId(source),
      name: sanitizeLibraryFileName(name, extensionForMime(blob.type)),
      size: blob.size,
      type: blob.type || 'application/pdf',
      createdAt: new Date().toISOString(),
      source,
      bytes: blob,
      folderId: options.folderId ?? null,
      favorite: false,
    };
    await idbTx(SCANNER_STORE, 'readwrite', (s) => s.add(doc));
    return doc.id;
  } catch {
    return null;
  }
}

/**
 * Save an exported scanner PDF into the library. Returns the new id,
 * or null when the save did not happen (not the app, no IndexedDB, or
 * a storage error) — callers must treat null as "not saved" and carry
 * on with the export. Never throws.
 */
export async function saveScannedDocument(name: string, blob: Blob): Promise<string | null> {
  return saveLibraryFile(name, blob, 'scan');
}

/** All saved documents, newest first. Empty array when none / unavailable. Never throws. */
export async function listScannedDocuments(): Promise<ScannedDocument[]> {
  if (!indexedDbAvailable()) return [];
  try {
    const all = await idbTx(SCANNER_STORE, 'readonly', (s) => s.getAll());
    const docs = (Array.isArray(all) ? all : []).filter(isScannedDocument).map(normalizeScannedDocument);
    docs.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
    return docs;
  } catch {
    return [];
  }
}

/** One document by id, or null. Never throws. */
export async function getScannedDocument(id: string): Promise<ScannedDocument | null> {
  if (!indexedDbAvailable()) return null;
  try {
    const doc = await idbTx(SCANNER_STORE, 'readonly', (s) => s.get(id));
    return isScannedDocument(doc) ? normalizeScannedDocument(doc) : null;
  } catch {
    return null;
  }
}

/** Rename a saved document. The file keeps its own extension when
 *  the new name has none ("scan.pdf" -> "report" is "report.pdf";
 *  "scan-page-1.jpg" -> "photo" is "photo.jpg"). Returns false when
 *  the id is unknown or the rename failed. */
export async function renameScannedDocument(id: string, name: string): Promise<boolean> {
  if (!indexedDbAvailable()) return false;
  try {
    const doc = await getScannedDocument(id);
    if (!doc) return false;
    const currentExt = doc.name.split('.').pop()?.toLowerCase() ?? 'pdf';
    const fallbackExt = LIBRARY_EXTENSIONS.includes(currentExt) ? currentExt : 'pdf';
    await idbTx(SCANNER_STORE, 'readwrite', (s) =>
      s.put({ ...doc, name: sanitizeLibraryFileName(name, fallbackExt) }),
    );
    return true;
  } catch {
    return false;
  }
}

/** Delete a saved document. Returns false when the id is unknown or the delete failed. */
export async function deleteScannedDocument(id: string): Promise<boolean> {
  if (!indexedDbAvailable()) return false;
  try {
    const doc = await getScannedDocument(id);
    if (!doc) return false;
    await idbTx(SCANNER_STORE, 'readwrite', (s) => s.delete(id));
    return true;
  } catch {
    return false;
  }
}

/** Star / unstar a saved document. Returns false when the id is unknown or the update failed. */
export async function setDocumentFavorite(id: string, favorite: boolean): Promise<boolean> {
  if (!indexedDbAvailable()) return false;
  try {
    const doc = await getScannedDocument(id);
    if (!doc) return false;
    await idbTx(SCANNER_STORE, 'readwrite', (s) => s.put({ ...doc, favorite }));
    return true;
  } catch {
    return false;
  }
}

/** Move a saved document into a folder (or out, with null). Returns
 *  false when the id is unknown, the folder does not exist, or the
 *  update failed. */
export async function setDocumentFolder(id: string, folderId: string | null): Promise<boolean> {
  if (!indexedDbAvailable()) return false;
  try {
    const doc = await getScannedDocument(id);
    if (!doc) return false;
    if (folderId !== null && !(await getFolder(folderId))) return false;
    await idbTx(SCANNER_STORE, 'readwrite', (s) => s.put({ ...doc, folderId }));
    return true;
  } catch {
    return false;
  }
}

/** Create a folder. Returns the new folder, or null on failure. Never throws. */
export async function createFolder(name: string): Promise<LibraryFolder | null> {
  if (!indexedDbAvailable()) return null;
  try {
    const folder: LibraryFolder = {
      id: makeFolderId(),
      name: sanitizeFolderName(name),
      createdAt: new Date().toISOString(),
    };
    await idbTx(SCANNER_FOLDERS_STORE, 'readwrite', (s) => s.add(folder));
    return folder;
  } catch {
    return null;
  }
}

/** All folders, oldest first. Empty array when none / unavailable. Never throws. */
export async function listFolders(): Promise<LibraryFolder[]> {
  if (!indexedDbAvailable()) return [];
  try {
    const all = await idbTx(SCANNER_FOLDERS_STORE, 'readonly', (s) => s.getAll());
    const folders = (Array.isArray(all) ? all : []).filter(isLibraryFolder);
    folders.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
    return folders;
  } catch {
    return [];
  }
}

/** One folder by id, or null. Never throws. */
export async function getFolder(id: string): Promise<LibraryFolder | null> {
  if (!indexedDbAvailable()) return null;
  try {
    const folder = await idbTx(SCANNER_FOLDERS_STORE, 'readonly', (s) => s.get(id));
    return isLibraryFolder(folder) ? folder : null;
  } catch {
    return null;
  }
}

/** Rename a folder. Returns false when the id is unknown or the rename failed. */
export async function renameFolder(id: string, name: string): Promise<boolean> {
  if (!indexedDbAvailable()) return false;
  try {
    const folder = await getFolder(id);
    if (!folder) return false;
    await idbTx(SCANNER_FOLDERS_STORE, 'readwrite', (s) =>
      s.put({ ...folder, name: sanitizeFolderName(name) }),
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Delete a folder. Files inside it are NOT deleted — they move back
 * to "no folder". Returns false when the id is unknown or the delete
 * failed.
 */
export async function deleteFolder(id: string): Promise<boolean> {
  if (!indexedDbAvailable()) return false;
  try {
    const folder = await getFolder(id);
    if (!folder) return false;
    const docs = await listScannedDocuments();
    for (const doc of docs) {
      if (doc.folderId === id) {
        await idbTx(SCANNER_STORE, 'readwrite', (s) => s.put({ ...doc, folderId: null }));
      }
    }
    await idbTx(SCANNER_FOLDERS_STORE, 'readwrite', (s) => s.delete(id));
    return true;
  } catch {
    return false;
  }
}

/**
 * Delete EVERYTHING in the library — all files and all folders.
 * Returns false when the clear failed. The caller must confirm with
 * the user first; there is no undo.
 */
export async function clearLibrary(): Promise<boolean> {
  if (!indexedDbAvailable()) return false;
  try {
    await idbTx(SCANNER_STORE, 'readwrite', (s) => s.clear());
    await idbTx(SCANNER_FOLDERS_STORE, 'readwrite', (s) => s.clear());
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Studio Brand Kit logo (held bundle, 11 Dec 2026) — one record in
// the `brand` store of this same database. The small brand fields
// (name, colours, fonts) live in localStorage (see appBrandKit.ts);
// only the logo bytes need IndexedDB. Never throws.
// ---------------------------------------------------------------------------

export const BRAND_LOGO_RECORD_ID = 'brand-logo';

export interface BrandLogoRecord {
  id: string;
  /** Original file name, for display only. */
  name: string;
  /** The logo bytes. */
  blob: Blob;
  createdAt: string;
}

/** Save (or replace) the Brand Kit logo. Returns false on failure. */
export async function saveBrandLogo(blob: Blob, name: string): Promise<boolean> {
  if (!indexedDbAvailable()) return false;
  try {
    const record: BrandLogoRecord = {
      id: BRAND_LOGO_RECORD_ID,
      name: name || 'logo',
      blob,
      createdAt: new Date().toISOString(),
    };
    await idbTx(SCANNER_BRAND_STORE, 'readwrite', (s) => s.put(record));
    return true;
  } catch {
    return false;
  }
}

/** The saved Brand Kit logo, or null. */
export async function loadBrandLogo(): Promise<BrandLogoRecord | null> {
  if (!indexedDbAvailable()) return null;
  try {
    const record = await idbTx(SCANNER_BRAND_STORE, 'readonly', (s) =>
      s.get(BRAND_LOGO_RECORD_ID),
    );
    const r = record as unknown as BrandLogoRecord | undefined;
    if (!r || typeof r !== 'object' || !(r.blob instanceof Blob)) return null;
    return r;
  } catch {
    return null;
  }
}

/** Delete the Brand Kit logo. Returns false when the delete failed. */
export async function clearBrandLogo(): Promise<boolean> {
  if (!indexedDbAvailable()) return false;
  try {
    await idbTx(SCANNER_BRAND_STORE, 'readwrite', (s) => s.delete(BRAND_LOGO_RECORD_ID));
    return true;
  } catch {
    return false;
  }
}

export interface LibraryFilter {
  /** Case-insensitive substring match on the file name. */
  query?: string;
  /** Only starred files. */
  favoritesOnly?: boolean;
  /** Only files in this folder (null = only files with no folder). */
  folderId?: string | null;
  /** Only files from this source ('scan' | 'image' | 'design'). */
  source?: ScannedDocument['source'];
}

/** Filter library rows by title search / favorites / folder / source. Pure. */
export function filterLibraryDocuments(docs: ScannedDocument[], filter: LibraryFilter): ScannedDocument[] {
  const q = (filter.query ?? '').trim().toLowerCase();
  return docs.filter((d) => {
    if (q && !d.name.toLowerCase().includes(q)) return false;
    if (filter.favoritesOnly && !d.favorite) return false;
    if (filter.folderId !== undefined && d.folderId !== filter.folderId) return false;
    if (filter.source !== undefined && d.source !== filter.source) return false;
    return true;
  });
}

function isLibraryFolder(v: unknown): v is LibraryFolder {
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof (v as LibraryFolder).id === 'string' &&
    typeof (v as LibraryFolder).name === 'string' &&
    typeof (v as LibraryFolder).createdAt === 'string'
  );
}

/**
 * v1 records have no folderId/favorite — read them back as
 * folderId null + favorite false, so the v2 migration keeps every
 * saved file working. Pure.
 */
export function normalizeScannedDocument(doc: ScannedDocument): ScannedDocument {
  return {
    ...doc,
    folderId: typeof doc.folderId === 'string' ? doc.folderId : null,
    favorite: doc.favorite === true,
  };
}

function isScannedDocument(v: unknown): v is ScannedDocument {
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof (v as ScannedDocument).id === 'string' &&
    typeof (v as ScannedDocument).name === 'string' &&
    typeof (v as ScannedDocument).size === 'number' &&
    typeof (v as ScannedDocument).createdAt === 'string' &&
    (v as ScannedDocument).bytes instanceof Blob
  );
}

