// Eduvelto — scanner capture feedback (v0.2.4, owner 10 Dec 2026).
//
// The owner reported a taken picture gave no sign it had saved — it
// vanished below the fold. These tests drive the real component in
// jsdom (camera + canvas + Image stubbed, as headless Chromium has no
// real camera either) and prove:
//  1. a camera shot shows a shutter flash + "Page N saved" toast that
//     dismisses itself, and the filmstrip appears with the count;
//  2. "Done (N pages)" ends capture and shows the pages list
//     (review/edit + export) in place of the camera;
//  3. tapping a filmstrip thumbnail opens that page for review/edit;
//  4. dropped photos confirm the same way (filmstrip + toast).
//
// renderToString cannot drive clicks, so this file runs under jsdom;
// the website tool's static rendering stays covered by
// ScanToPdfTool.test.tsx.

/** @vitest-environment jsdom */

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act } from 'react-dom/test-utils';
import { createRoot, type Root } from 'react-dom/client';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Poll `fn` until it returns a truthy value (or the timeout hits). */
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

function textOf(root: HTMLElement, selector: string): string | null {
  return root.querySelector(selector)?.textContent ?? null;
}

function click(el: Element | null): void {
  if (!el) throw new Error('click target missing');
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
}

async function renderTool(props: { autoStartCamera?: boolean; compact?: boolean }): Promise<{ container: HTMLElement; root: Root }> {
  window.localStorage.setItem('eduvelto-language', 'en');
  const { ScanToPdfTool } = await import('../ScanToPdfTool');
  const { LanguageProvider } = await import('../../../i18n/LanguageContext');
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <LanguageProvider>
        <ScanToPdfTool autoStartCamera={props.autoStartCamera} compact={props.compact} />
      </LanguageProvider>,
    );
  });
  return { container, root };
}

describe('ScanToPdfTool capture feedback (v0.2.4)', () => {
  beforeEach(() => {
    vi.resetModules();
    document.body.innerHTML = '';
    window.localStorage.clear();

    // --- Fake Image: jsdom never loads data URLs ---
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

    // --- Fake 2D canvas context + toDataURL (no node-canvas here) ---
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

    // --- jsdom gaps: Blob.arrayBuffer / btoa (fileToDataUrl needs both) ---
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

    // --- Fake camera: getUserMedia + video dimensions + play() ---
    // (this jsdom has no MediaStream; the component only needs a
    // getTracks() object, and srcObject is stubbed to accept it.)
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

  it('camera shot: flash + "Page 1 saved" toast + filmstrip, then Done shows the review list', async () => {
    const { container, root } = await renderTool({ autoStartCamera: true, compact: true });
    try {
      await waitFor(() => container.querySelector('video'));
      await waitFor(() => Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Capture page'));

      click(Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Capture page') ?? null);

      // Immediate feedback: flash overlay + toast + counter + filmstrip.
      expect(container.querySelector('.ev-scan-flash')).not.toBeNull();
      expect(textOf(container, '.ev-scan-toast')).toBe('Page 1 saved');
      expect(container.textContent).toContain('1 page · one PDF');
      expect(container.querySelector('.ev-scan-strip')).not.toBeNull();
      expect(Array.from(container.querySelectorAll('button')).some((b) => b.textContent === 'Done (1 page)')).toBe(true);

      // The toast dismisses itself after ~2 s; the filmstrip stays.
      await act(async () => {
        await sleep(2300);
      });
      expect(container.querySelector('.ev-scan-toast')).toBeNull();
      expect(container.querySelector('.ev-scan-strip')).not.toBeNull();

      // Done ends capture: camera view gone, review list in its place.
      click(Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Done (1 page)') ?? null);
      await waitFor(() => Array.from(container.querySelectorAll('button')).find((b) => b.textContent?.includes('Back to camera')));
      expect(container.querySelector('.ev-scan-strip')).toBeNull();
      expect(container.textContent).toContain('Page 1');
      expect(container.textContent).toContain('Save as PDF');
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });

  it('filmstrip thumbnail tap opens that page for review/edit', async () => {
    const { container, root } = await renderTool({ autoStartCamera: true, compact: true });
    try {
      await waitFor(() => Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Capture page'));
      click(Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Capture page') ?? null);
      await waitFor(() => container.querySelector('.ev-scan-thumb-open'));

      // v0.2.5: the thumbnail is a wrapper span now — the open button
      // inside it carries the review/edit action (the × delete button
      // sits beside it, never nested inside it).
      click(container.querySelector('.ev-scan-thumb-open'));
      await waitFor(() => container.textContent?.includes('Edit page'));
      expect(container.textContent).toContain('Back to camera');
      expect(container.textContent).toContain('Page 1');
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });

  it('dropped photo: filmstrip + toast confirm the add', async () => {
    const { container, root } = await renderTool({ compact: true });
    try {
      const input = container.querySelector('#scan-pdf-files') as HTMLInputElement | null;
      expect(input).not.toBeNull();
      const file = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'page.jpg', { type: 'image/jpeg' });
      Object.defineProperty(input, 'files', { value: [file], configurable: true });
      await act(async () => {
        input?.dispatchEvent(new Event('change', { bubbles: true }));
        await sleep(100);
      });
      await waitFor(() => container.querySelector('.ev-scan-strip'));
      expect(container.textContent).toContain('1 page · one PDF');
      expect(textOf(container, '.ev-scan-toast')).toBe('1 photo added — 1 page total');
      expect(Array.from(container.querySelectorAll('button')).some((b) => b.textContent === 'Done (1 page)')).toBe(true);
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });
});
