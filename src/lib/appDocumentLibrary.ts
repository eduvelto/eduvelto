// Eduvelto app — Document Library (v0.2.7, A2 / Phase 4).
//
// IndexedDB `eduvelto-scanner`, store `files`: exported scanner PDFs
// (bytes + metadata) live ON-DEVICE only — no upload, no Firebase
// Storage, no login, nothing leaves the phone. My Files lists them
// with open / rename / delete / share.
//
// The website scanner never writes here: saves are guarded by the
// /app pathname (same rule as recordAppScan in appRecentFiles.ts) —
// the website shares the ScanToPdfTool code, so the guard is what
// keeps website exports out of the app library.
//
// A failed or unavailable IndexedDB must NEVER break the export:
// saveScannedDocument() returns null and the caller carries on with
// the share sheet. My Files then simply shows the honest empty state.
export const SCANNER_DB = 'eduvelto-scanner';
export const SCANNER_STORE = 'files';
export const SCANNER_DB_VERSION = 1;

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
      if (!req.result.objectStoreNames.contains(SCANNER_STORE)) {
        const store = req.result.createObjectStore(SCANNER_STORE, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open failed'));
  });
}

function idbTx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(SCANNER_STORE, mode);
        const req = run(tx.objectStore(SCANNER_STORE));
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
): Promise<string | null> {
  if (!isAppPath() || !indexedDbAvailable()) return null;
  try {
    const doc: ScannedDocument = {
      id: makeId(source),
      name: sanitizeLibraryFileName(name, extensionForMime(blob.type)),
      size: blob.size,
      type: blob.type || 'application/pdf',
      createdAt: new Date().toISOString(),
      source,
      bytes: blob,
    };
    await idbTx('readwrite', (s) => s.add(doc));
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
    const all = await idbTx('readonly', (s) => s.getAll());
    const docs = (Array.isArray(all) ? all : []).filter(isScannedDocument);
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
    const doc = await idbTx('readonly', (s) => s.get(id));
    return isScannedDocument(doc) ? doc : null;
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
    await idbTx('readwrite', (s) =>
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
    await idbTx('readwrite', (s) => s.delete(id));
    return true;
  } catch {
    return false;
  }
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

