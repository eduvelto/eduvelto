// Unit tests for the Document Library (v0.2.7, A2): IndexedDB
// `eduvelto-scanner` store. Runs in plain Node (test:unit) with a
// minimal in-memory fake IndexedDB — the wrapper only uses open /
// transaction / add / put / get / getAll / delete, so the fake covers
// exactly that surface, with async (microtask) success callbacks like
// the real API.
// Run: npx vitest run src/lib/__tests__/appDocumentLibrary.test.ts --environment node
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

// ---- Minimal fake IndexedDB (in-memory, async callbacks) ----

type Handler = ((ev: unknown) => void) | null;

class FakeRequest<T> {
  result: T | undefined = undefined;
  error: unknown = null;
  onsuccess: Handler = null;
  onerror: Handler = null;
  _succeed(result: T): void {
    this.result = result;
    queueMicrotask(() => this.onsuccess?.({ target: this }));
  }
  _fail(error: unknown): void {
    this.error = error;
    queueMicrotask(() => this.onerror?.({ target: this }));
  }
}

class FakeObjectStore {
  readonly records = new Map<string, Record<string, unknown>>();
  createIndex(): void {}
  add(value: Record<string, unknown>): FakeRequest<unknown> {
    const req = new FakeRequest<unknown>();
    queueMicrotask(() => {
      const key = String(value.id);
      if (this.records.has(key)) req._fail(new Error('Key already exists'));
      else {
        this.records.set(key, value);
        req._succeed(key);
      }
    });
    return req;
  }
  put(value: Record<string, unknown>): FakeRequest<unknown> {
    const req = new FakeRequest<unknown>();
    queueMicrotask(() => {
      this.records.set(String(value.id), value);
      req._succeed(String(value.id));
    });
    return req;
  }
  get(key: string): FakeRequest<unknown> {
    const req = new FakeRequest<unknown>();
    queueMicrotask(() => req._succeed(this.records.get(key)));
    return req;
  }
  getAll(): FakeRequest<unknown[]> {
    const req = new FakeRequest<unknown[]>();
    queueMicrotask(() => req._succeed([...this.records.values()]));
    return req;
  }
  delete(key: string): FakeRequest<undefined> {
    const req = new FakeRequest<undefined>();
    queueMicrotask(() => {
      this.records.delete(key);
      req._succeed(undefined);
    });
    return req;
  }
  clear(): FakeRequest<undefined> {
    const req = new FakeRequest<undefined>();
    queueMicrotask(() => {
      this.records.clear();
      req._succeed(undefined);
    });
    return req;
  }
}

class FakeTransaction {
  oncomplete: Handler = null;
  onerror: Handler = null;
  constructor(private readonly store: FakeObjectStore) {}
  objectStore(): FakeObjectStore {
    return this.store;
  }
}

class FakeDatabase {
  readonly stores = new Map<string, FakeObjectStore>();
  readonly objectStoreNames = { contains: (n: string) => this.stores.has(n) };
  createObjectStore(name: string): FakeObjectStore {
    const store = new FakeObjectStore();
    this.stores.set(name, store);
    return store;
  }
  transaction(): FakeTransaction {
    const store = this.stores.get('files') ?? new FakeObjectStore();
    const tx = new FakeTransaction(store);
    queueMicrotask(() => tx.oncomplete?.({}));
    return tx;
  }
  close(): void {}
}

class FakeIDBFactory {
  readonly dbs = new Map<string, { db: FakeDatabase; version: number }>();
  open(name: string, version: number): FakeRequest<IDBDatabase> {
    const req = new FakeRequest<IDBDatabase>();
    queueMicrotask(() => {
      let entry = this.dbs.get(name);
      const needsUpgrade = !entry || entry.version < version;
      if (!entry) {
        entry = { db: new FakeDatabase(), version };
        this.dbs.set(name, entry);
      } else {
        entry.version = version;
      }
      if (needsUpgrade) {
        // Real IDB: req.result IS the database during onupgradeneeded —
        // the wrapper reads req.result.objectStoreNames there, so set
        // it before firing the handler.
        (req as unknown as { result: unknown }).result = entry.db;
        (req as unknown as { onupgradeneeded: Handler }).onupgradeneeded?.({});
      }
      req._succeed(entry.db as unknown as IDBDatabase);
    });
    return req as unknown as FakeRequest<IDBDatabase>;
  }
}

// ---- Tests ----

const G = globalThis as unknown as { indexedDB?: unknown; window?: unknown };

function setPath(pathname: string): void {
  G.window = { location: { pathname } };
}

describe('Document Library (IndexedDB)', () => {
  let factory: FakeIDBFactory;

  beforeEach(() => {
    factory = new FakeIDBFactory();
    G.indexedDB = factory as unknown as IDBFactory;
    setPath('/app/files');
  });

  afterEach(() => {
    delete G.indexedDB;
    delete G.window;
  });

  it('saves a scanned PDF and lists it newest-first', async () => {
    const { saveScannedDocument, listScannedDocuments, getScannedDocument } = await import(
      '../appDocumentLibrary'
    );
    const blob = new Blob(['%PDF-fake'], { type: 'application/pdf' });
    const id = await saveScannedDocument('scan.pdf', blob);
    expect(typeof id).toBe('string');
    const docs = await listScannedDocuments();
    expect(docs).toHaveLength(1);
    expect(docs[0].id).toBe(id);
    expect(docs[0].name).toBe('scan.pdf');
    expect(docs[0].size).toBe(blob.size);
    expect(docs[0].source).toBe('scan');
    const one = await getScannedDocument(id as string);
    expect(one?.bytes).toBeInstanceOf(Blob);
    expect(one?.bytes.size).toBe(blob.size);
  });

  it('lists newest first', async () => {
    const { saveScannedDocument, listScannedDocuments } = await import('../appDocumentLibrary');
    await saveScannedDocument('first.pdf', new Blob(['1'], { type: 'application/pdf' }));
    // Ensure a later createdAt for the second save.
    await new Promise((r) => setTimeout(r, 2));
    await saveScannedDocument('second.pdf', new Blob(['2'], { type: 'application/pdf' }));
    const docs = await listScannedDocuments();
    expect(docs.map((d) => d.name)).toEqual(['second.pdf', 'first.pdf']);
  });

  it('does not save outside /app (website scanner shares the code)', async () => {
    setPath('/bn/tools/scan-to-pdf');
    const { saveScannedDocument, listScannedDocuments } = await import('../appDocumentLibrary');
    expect(await saveScannedDocument('scan.pdf', new Blob(['x'], { type: 'application/pdf' }))).toBeNull();
    expect(await listScannedDocuments()).toEqual([]);
  });

  it('renames (sanitized) and deletes; unknown ids return false', async () => {
    const {
      saveScannedDocument,
      renameScannedDocument,
      deleteScannedDocument,
      getScannedDocument,
      listScannedDocuments,
    } = await import('../appDocumentLibrary');
    const id = (await saveScannedDocument('scan.pdf', new Blob(['x'], { type: 'application/pdf' }))) as string;
    expect(await renameScannedDocument('no-such-id', 'y.pdf')).toBe(false);
    expect(await renameScannedDocument(id, 'my/id')).toBe(true);
    expect((await getScannedDocument(id))?.name).toBe('my-id.pdf');
    expect(await deleteScannedDocument('no-such-id')).toBe(false);
    expect(await deleteScannedDocument(id)).toBe(true);
    expect(await listScannedDocuments()).toEqual([]);
  });

  it('sanitizeDocumentName strips separators and guarantees .pdf', async () => {
    const { sanitizeDocumentName } = await import('../appDocumentLibrary');
    expect(sanitizeDocumentName('a/b\\c:d.pdf')).toBe('a-b-c-d.pdf');
    expect(sanitizeDocumentName('  receipt  ')).toBe('receipt.pdf');
    expect(sanitizeDocumentName('')).toBe('scan.pdf');
    expect(sanitizeDocumentName('Report.PDF')).toBe('Report.PDF');
  });

  it('saves image and design files with their own source and extension', async () => {
    const { saveLibraryFile, listScannedDocuments } = await import('../appDocumentLibrary');
    const jpg = new Blob(['fake-jpg'], { type: 'image/jpeg' });
    const png = new Blob(['fake-png'], { type: 'image/png' });
    const id1 = await saveLibraryFile('scan-page-1.jpg', jpg, 'image');
    // Ensure a later createdAt for the second save (same-ms ISO stamps tie).
    await new Promise((r) => setTimeout(r, 2));
    const id2 = await saveLibraryFile('Fest Poster', png, 'design');
    expect(typeof id1).toBe('string');
    expect((id1 as string).startsWith('image-')).toBe(true);
    expect((id2 as string).startsWith('design-')).toBe(true);
    const docs = await listScannedDocuments();
    expect(docs).toHaveLength(2);
    // Newest first: the design save is second, so it lists first.
    expect(docs[0].name).toBe('Fest Poster.png');
    expect(docs[0].source).toBe('design');
    expect(docs[0].type).toBe('image/png');
    expect(docs[1].name).toBe('scan-page-1.jpg');
    expect(docs[1].source).toBe('image');
    expect(docs[1].type).toBe('image/jpeg');
  });

  it('sanitizeLibraryFileName keeps known extensions and appends a fallback', async () => {
    const { sanitizeLibraryFileName } = await import('../appDocumentLibrary');
    expect(sanitizeLibraryFileName('scan-page-1.jpg')).toBe('scan-page-1.jpg');
    expect(sanitizeLibraryFileName('scan-all-png.zip')).toBe('scan-all-png.zip');
    expect(sanitizeLibraryFileName('Fest Poster', 'png')).toBe('Fest Poster.png');
    expect(sanitizeLibraryFileName('')).toBe('scan.pdf');
  });

  it('rename keeps the file extension (jpg stays jpg)', async () => {
    const {
      saveLibraryFile,
      renameScannedDocument,
      getScannedDocument,
    } = await import('../appDocumentLibrary');
    const id = (await saveLibraryFile(
      'scan-page-1.jpg',
      new Blob(['x'], { type: 'image/jpeg' }),
      'image',
    )) as string;
    expect(await renameScannedDocument(id, 'photo')).toBe(true);
    expect((await getScannedDocument(id))?.name).toBe('photo.jpg');
  });

  it('returns empty / null when IndexedDB is unavailable — never throws', async () => {
    delete G.indexedDB;
    const { saveScannedDocument, listScannedDocuments, getScannedDocument } = await import(
      '../appDocumentLibrary'
    );
    expect(await saveScannedDocument('scan.pdf', new Blob(['x'], { type: 'application/pdf' }))).toBeNull();
    expect(await listScannedDocuments()).toEqual([]);
    expect(await getScannedDocument('x')).toBeNull();
  });
});
