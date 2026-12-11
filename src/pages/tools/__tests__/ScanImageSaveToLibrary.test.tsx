// Eduvelto app — scanner image "Save to library" (held bundle, 11 Dec 2026).
//
// The per-page JPG/PNG and all-pages ZIP exports each get an explicit
// "Save to library" button that saves the SAME file with
// { explicit: true } (bypassing the /app-path guard, like the PDF
// button). The automatic save on export is UNCHANGED — website image
// exports still do not auto-save. These tests drive the real
// ScanToPdfTool in jsdom with one seeded session page and prove the
// explicit call (and that the plain export still calls without it).

/** @vitest-environment jsdom */

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act } from 'react-dom/test-utils';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

vi.mock('../../../lib/appDocumentLibrary', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../../lib/appDocumentLibrary')>();
  return { ...actual, saveLibraryFile: vi.fn().mockResolvedValue('lib-id-1') };
});

vi.mock('../../../lib/tools/scanExport', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../lib/tools/scanExport')>();
  return {
    ...actual,
    pageImageBlob: vi.fn(async () => new Blob(['fake-image'], { type: 'image/jpeg' })),
    exportScanPagesZip: vi.fn(async () => new Blob(['fake-zip'], { type: 'application/zip' })),
  };
});

// jsdom has no URL.createObjectURL, so the plain export's anchor
// download would throw — stub the download, not the export.
vi.mock('../../../lib/tools/pdfSample', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../lib/tools/pdfSample')>();
  return { ...actual, downloadBlob: vi.fn() };
});

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function waitFor(fn: () => unknown, timeoutMs = 5000): Promise<void> {
  const start = Date.now();
  for (;;) {
    let value: unknown;
    await act(async () => {
      await sleep(50);
    });
    value = fn();
    if (value) return;
    if (Date.now() - start > timeoutMs) throw new Error('waitFor timed out');
  }
}

function click(el: Element | null): void {
  if (!el) throw new Error('click target missing');
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
}

function findButton(container: HTMLElement, text: string): HTMLButtonElement | undefined {
  return Array.from(container.querySelectorAll('button')).find(
    (b) => (b.textContent ?? '').trim() === text,
  ) as HTMLButtonElement | undefined;
}

const TINY_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

async function renderTool(): Promise<{ container: HTMLElement; root: Root }> {
  window.localStorage.setItem('eduvelto-language', 'en');
  const { ScanToPdfTool } = await import('../ScanToPdfTool');
  const { LanguageProvider } = await import('../../../i18n/LanguageContext');
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <MemoryRouter>
        <LanguageProvider>
          <ScanToPdfTool compact hideCamera shareSession />
        </LanguageProvider>
      </MemoryRouter>,
    );
  });
  return { container, root };
}

async function unmount(container: HTMLElement, root: Root): Promise<void> {
  await act(async () => {
    root.unmount();
  });
  container.remove();
}

describe('ScanToPdfTool image Save to library (held bundle)', () => {
  beforeEach(async () => {
    document.body.innerHTML = '';
    window.localStorage.clear();
    window.sessionStorage.clear();
    const { clearScanSessionPages, setScanSessionPages } = await import('../ScanToPdfTool');
    const { DEFAULT_SCAN_EDIT } = await import('../../../lib/tools/scanToPdf');
    clearScanSessionPages();
    setScanSessionPages([
      {
        id: 'page-1',
        dataUrl: TINY_PNG,
        name: 'scan-page-1.jpg',
        width: 800,
        height: 1000,
        edit: DEFAULT_SCAN_EDIT,
      },
    ]);
    const { saveLibraryFile } = await import('../../../lib/appDocumentLibrary');
    vi.mocked(saveLibraryFile).mockClear();

    class FakeImage {
      naturalWidth = 800;
      naturalHeight = 1000;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      private _src = '';
      set src(v: string) {
        this._src = v;
        setTimeout(() => this.onload?.(), 0);
      }
      get src(): string {
        return this._src;
      }
    }
    vi.stubGlobal('Image', FakeImage);
    const fakeCtx = {
      drawImage: vi.fn(),
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      getImageData: () => ({ width: 480, height: 360, data: new Uint8ClampedArray(480 * 360 * 4) }),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      fakeCtx as unknown as CanvasRenderingContext2D,
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(TINY_PNG);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('per-page "JPG to library" saves with { explicit: true } and shows the note', async () => {
    const { container, root } = await renderTool();
    try {
      await waitFor(() => findButton(container, 'JPG to library'));
      click(findButton(container, 'JPG to library') ?? null);
      const { saveLibraryFile } = await import('../../../lib/appDocumentLibrary');
      await waitFor(() => vi.mocked(saveLibraryFile).mock.calls.length > 0);
      const call = vi.mocked(saveLibraryFile).mock.calls[0];
      expect(call[0]).toBe('scan-page-1.jpg');
      expect(call[1]).toBeInstanceOf(Blob);
      expect(call[2]).toBe('image');
      expect(call[3]).toEqual({ explicit: true });
      await waitFor(() => container.textContent?.includes('Saved to the library.'));
    } finally {
      await unmount(container, root);
    }
  });

  it('per-page "PNG to library" saves the PNG name with { explicit: true }', async () => {
    const { container, root } = await renderTool();
    try {
      await waitFor(() => findButton(container, 'PNG to library'));
      click(findButton(container, 'PNG to library') ?? null);
      const { saveLibraryFile } = await import('../../../lib/appDocumentLibrary');
      await waitFor(() => vi.mocked(saveLibraryFile).mock.calls.length > 0);
      const call = vi.mocked(saveLibraryFile).mock.calls[0];
      expect(call[0]).toBe('scan-page-1.png');
      expect(call[2]).toBe('image');
      expect(call[3]).toEqual({ explicit: true });
    } finally {
      await unmount(container, root);
    }
  });

  it('"JPG ZIP to library" saves the ZIP with { explicit: true }', async () => {
    const { container, root } = await renderTool();
    try {
      await waitFor(() => findButton(container, 'JPG ZIP to library'));
      click(findButton(container, 'JPG ZIP to library') ?? null);
      const { saveLibraryFile } = await import('../../../lib/appDocumentLibrary');
      await waitFor(() => vi.mocked(saveLibraryFile).mock.calls.length > 0);
      const call = vi.mocked(saveLibraryFile).mock.calls[0];
      expect(call[0]).toBe('scan-all-jpg.zip');
      expect(call[2]).toBe('image');
      expect(call[3]).toEqual({ explicit: true });
    } finally {
      await unmount(container, root);
    }
  });

  it('plain JPG export still auto-saves WITHOUT explicit (behaviour unchanged)', async () => {
    const { container, root } = await renderTool();
    try {
      await waitFor(() => findButton(container, 'JPG'));
      click(findButton(container, 'JPG') ?? null);
      const { saveLibraryFile } = await import('../../../lib/appDocumentLibrary');
      await waitFor(() => vi.mocked(saveLibraryFile).mock.calls.length > 0);
      const call = vi.mocked(saveLibraryFile).mock.calls[0];
      expect(call[0]).toBe('scan-page-1.jpg');
      expect(call[2]).toBe('image');
      // No options object — the website guard still blocks auto-save.
      expect(call.length).toBe(3);
      expect(call[3]).toBeUndefined();
    } finally {
      await unmount(container, root);
    }
  });
});
