// Eduvelto app — separate camera page + shared scan session (v0.2.6,
// owner 10 Dec 2026 16:58).
//
// The owner ordered: "when the camera turns on, the phone's camera
// must open on a SEPARATE page (like the native camera), NOT embedded
// inside the Edu Scanner page." These tests drive the real component
// in jsdom (camera + canvas + Image stubbed, as in
// ScanCaptureFeedback.test.tsx) and prove:
//  1. the scanner page (hideCamera) shows NO embedded viewfinder —
//     no <video>, no "Start camera" — only the entry panel, and NO
//     "Open camera" link any more (held bundle, 11 Dec 2026: the
//     scanner page goes straight to the camera page, so there is
//     nothing to tap here — only the native scanner button remains);
//  2. the dedicated camera route (cameraOnly) auto-starts the camera
//     and shows ONLY the capture UI — no options column, no export;
//  3. pages captured on the camera route survive the trip back to the
//     scanner page (shared session): the filmstrip + count are intact,
//     Done opens review with a "Back to scanner" button, and leaving
//     review does NOT restart an embedded camera on the scanner page;
//  4. the delete × on a hydrated thumbnail works and the count drops.

/** @vitest-environment jsdom */

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act } from 'react-dom/test-utils';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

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
    (b) => b.textContent === text,
  ) as HTMLButtonElement | undefined;
}

type ToolProps = {
  autoStartCamera?: boolean;
  compact?: boolean;
  hideCamera?: boolean;
  cameraOnly?: boolean;
  shareSession?: boolean;
  onDoneCapture?: () => void;
};

async function renderTool(props: ToolProps): Promise<{ container: HTMLElement; root: Root }> {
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
          <ScanToPdfTool {...props} />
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

describe('ScanToPdfTool separate camera page (v0.2.6)', () => {
  beforeEach(async () => {
    document.body.innerHTML = '';
    window.localStorage.clear();
    window.sessionStorage.clear();
    const { clearScanSessionPages } = await import('../ScanToPdfTool');
    clearScanSessionPages();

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
      strokeRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      arc: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      getImageData: () => ({ width: 480, height: 360, data: new Uint8ClampedArray(480 * 360 * 4) }),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fakeCtx as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/jpeg;base64,/9j/FAKE');

    if (typeof Blob.prototype.arrayBuffer !== 'function') {
      Blob.prototype.arrayBuffer = function (this: Blob): Promise<ArrayBuffer> {
        return new Promise((resolve, reject) => {
          const fr = new FileReader();
          fr.onload = () => resolve(fr.result as ArrayBuffer);
          fr.onerror = () => reject(fr.error ?? new Error('read failed'));
          fr.readAsArrayBuffer(this);
        });
      };
    }
    if (typeof (globalThis as unknown as { btoa?: unknown }).btoa !== 'function') {
      (globalThis as unknown as { btoa: (s: string) => string }).btoa = (s: string) =>
        Buffer.from(s, 'binary').toString('base64');
    }

    const stream = { getTracks: () => [] as MediaStreamTrack[] };
    Object.defineProperty(HTMLMediaElement.prototype, 'srcObject', {
      configurable: true,
      get(this: HTMLMediaElement) {
        return (this as unknown as { _srcObject: MediaStream | null })._srcObject ?? null;
      },
      set(this: HTMLMediaElement, v: MediaStream | null) {
        (this as unknown as { _srcObject: MediaStream | null })._srcObject = v;
      },
    });
    Object.defineProperty(window.navigator, 'mediaDevices', {
      value: { getUserMedia: vi.fn().mockResolvedValue(stream) },
      configurable: true,
    });
    Object.defineProperty(HTMLVideoElement.prototype, 'videoWidth', { configurable: true, get: () => 640 });
    Object.defineProperty(HTMLVideoElement.prototype, 'videoHeight', { configurable: true, get: () => 480 });
    vi.spyOn(HTMLVideoElement.prototype, 'play').mockResolvedValue(undefined as unknown as void);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('scanner page (hideCamera): no embedded viewfinder, no Open camera link', async () => {
    const { container, root } = await renderTool({
      compact: true,
      hideCamera: true,
      shareSession: true,
    });
    try {
      expect(container.querySelector('video')).toBeNull();
      expect(container.textContent).toContain('Scan a page');
      // Held bundle (11 Dec 2026): the "Open camera" link is gone —
      // the scanner page navigates straight to the camera page.
      expect(container.querySelector('a[href="/app/scan/camera"]')).toBeNull();
      expect(container.textContent).not.toContain('Open camera');
      expect(findButton(container, 'Start camera')).toBeUndefined();
      expect(findButton(container, 'Capture page')).toBeUndefined();
    } finally {
      await unmount(container, root);
    }
  });

  it('camera route (cameraOnly): auto-starts the camera, capture UI only', async () => {
    const { container, root } = await renderTool({
      autoStartCamera: true,
      cameraOnly: true,
      shareSession: true,
    });
    try {
      await waitFor(() => container.querySelector('video'));
      expect(findButton(container, 'Capture page')).not.toBeUndefined();
      // No options column / export step on the camera page.
      expect(container.textContent).not.toContain('Set your options');
      expect(container.textContent).not.toContain('Save as PDF');
    } finally {
      await unmount(container, root);
    }
  });

  it('pages captured on the camera route survive back to the scanner page', async () => {
    // Pass 1 — the dedicated camera route: capture one page.
    const cam = await renderTool({
      autoStartCamera: true,
      cameraOnly: true,
      shareSession: true,
    });
    try {
      await waitFor(() => findButton(cam.container, 'Capture page'));
      click(findButton(cam.container, 'Capture page') ?? null);
      await waitFor(() => cam.container.querySelector('.ev-scan-thumb-del'));
      expect(cam.container.textContent).toContain('1 page · one PDF');
    } finally {
      await unmount(cam.container, cam.root);
    }

    // Pass 2 — back on the scanner page: same session, no viewfinder.
    const scan = await renderTool({
      compact: true,
      hideCamera: true,
      shareSession: true,
    });
    try {
      await waitFor(() => scan.container.querySelector('.ev-scan-thumb-del'));
      expect(scan.container.querySelector('video')).toBeNull();
      expect(scan.container.textContent).toContain('1 page · one PDF');
      expect(scan.container.querySelector('.ev-scan-thumb-del')?.getAttribute('aria-label')).toBe(
        'Delete page 1',
      );

      // Done opens review with a "Back to scanner" button (not camera),
      // and leaving review does NOT restart an embedded camera here.
      click(findButton(scan.container, 'Done (1 page)') ?? null);
      await waitFor(() => findButton(scan.container, '← Back to scanner'));
      expect(scan.container.querySelector('video')).toBeNull();
      click(findButton(scan.container, '← Back to scanner') ?? null);
      await waitFor(() => scan.container.querySelector('.ev-scan-thumb-del'));
      expect(scan.container.querySelector('video')).toBeNull();
      expect(scan.container.textContent).toContain('1 page · one PDF');

      // The hydrated thumbnail's × deletes the page at once.
      click(scan.container.querySelector('.ev-scan-thumb-del'));
      await waitFor(() => !scan.container.textContent?.includes('one PDF'));
      expect(scan.container.querySelector('.ev-scan-strip')).toBeNull();
    } finally {
      await unmount(scan.container, scan.root);
    }
  });
});
