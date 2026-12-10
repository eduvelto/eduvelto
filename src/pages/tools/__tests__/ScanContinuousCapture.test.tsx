// Eduvelto — scanner continuous auto-capture + thumbnail delete +
// app-mode English (v0.2.5, owner 10 Dec 2026).
//
// The owner tested v0.2.4 on his phone: "camera te click korle camera
// te duke pic tulbe sorasori pic auto uttea thake, r pic ja utbe pic
// ar konai delate button takbe" — entering the camera must keep
// auto-capturing page after page, and every taken photo needs a delete
// button on its corner. His screenshot also showed the scanner UI in
// BANGLA inside the app ("পাতা ক্যাপচার করুন", "সম্পন্ন (2 পাতা)" …)
// even though the app is English-only — the bundled APK starts at `/`,
// so the provider had already initialised Bangla before the redirect
// to /app. These tests drive the real component in jsdom (camera +
// canvas + Image stubbed) and prove:
//  1. continuous auto-capture: a stable quad captures, the SAME
//     held-still scene does NOT capture again, and a NEW scene (the
//     quad moved) captures the next page — no manual taps;
//  2. every filmstrip thumbnail has a × delete button on its corner;
//     deleting updates the count at once, and deleting the last page
//     (filmstrip, review list, or editor) returns cleanly to the
//     camera with an empty filmstrip;
//  3. scanner strings are English in app mode (Capacitor bridge
//     present, first url `/`, stored Bangla) and stay Bangla on the
//     website (no bridge, stored Bangla).
//
// The vision detector is mocked with controllable quads — headless
// Chromium has no real camera either, so the live probe covers the
// same flow with a synthetic document video instead.

/** @vitest-environment jsdom */

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act } from 'react-dom/test-utils';
import { createRoot, type Root } from 'react-dom/client';
import type { VisionQuad } from '../../../lib/tools/scanVision';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

/** Controllable detector output — the test moves the "document". */
const mockQuadState: { quad: VisionQuad | null } = { quad: null };
vi.mock('../../../lib/tools/scanVision', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../../lib/tools/scanVision')>();
  return { ...orig, detectDocumentQuad: () => mockQuadState.quad };
});

const QUAD_A: VisionQuad = {
  tl: { x: 0.2, y: 0.15 },
  tr: { x: 0.8, y: 0.15 },
  br: { x: 0.8, y: 0.85 },
  bl: { x: 0.2, y: 0.85 },
};
/** Same document, clearly moved (drift 0.15 > the 0.08 re-arm bar). */
const QUAD_B: VisionQuad = {
  tl: { x: 0.35, y: 0.15 },
  tr: { x: 0.95, y: 0.15 },
  br: { x: 0.95, y: 0.85 },
  bl: { x: 0.35, y: 0.85 },
};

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

function filmstripCount(container: HTMLElement): number {
  const m = /(\d+) pages? · one PDF/.exec(container.textContent ?? '');
  return m ? Number(m[1]) : 0;
}

async function renderTool(props: {
  autoStartCamera?: boolean;
  compact?: boolean;
  storedLang?: string;
  capacitor?: boolean;
}): Promise<{ container: HTMLElement; root: Root }> {
  window.localStorage.setItem('eduvelto-language', props.storedLang ?? 'en');
  if (props.capacitor) {
    (window as unknown as { Capacitor: unknown }).Capacitor = {
      isNativePlatform: () => true,
    };
  }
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

describe('ScanToPdfTool continuous auto-capture + delete (v0.2.5)', () => {
  beforeEach(() => {
    vi.resetModules();
    document.body.innerHTML = '';
    window.localStorage.clear();
    mockQuadState.quad = null;

    // jsdom has no requestAnimationFrame in some versions — the
    // vision loop needs it; stub it only when it is missing.
    if (typeof globalThis.requestAnimationFrame !== 'function') {
      (globalThis as unknown as { requestAnimationFrame: (cb: (t: number) => void) => number }).requestAnimationFrame = (
        cb,
      ) => setTimeout(() => cb(Date.now()), 16) as unknown as number;
      (globalThis as unknown as { cancelAnimationFrame: (id: number) => void }).cancelAnimationFrame = (id) => {
        clearTimeout(id);
      };
    }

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
    // The vision loop needs readyState >= 2 (HAVE_CURRENT_DATA) before
    // it runs a detection frame — jsdom leaves it at 0, so the loop
    // would never fire. A playing fake camera is ready.
    vi.spyOn(HTMLVideoElement.prototype, 'readyState', 'get').mockReturnValue(4);
    vi.spyOn(HTMLVideoElement.prototype, 'play').mockResolvedValue(undefined as unknown as void);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    delete (window as unknown as { Capacitor?: unknown }).Capacitor;
  });

  it('auto-capture fires once per scene: same page never duplicates, a moved page captures next', async () => {
    mockQuadState.quad = QUAD_A;
    const { container, root } = await renderTool({ autoStartCamera: true, compact: true });
    try {
      await waitFor(() => container.querySelector('video'));
      await waitFor(() => Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Capture page'));

      // No taps: the stable quad captures on its own.
      await waitFor(() => filmstripCount(container) === 1, 8000);
      expect(textOf(container, '.ev-scan-toast')).toBe('Page 1 saved');
      expect(container.textContent).toContain('1 page · one PDF');

      // Hold the SAME page still for ~3.5 s (past the 2 s cooldown):
      // it must NOT capture again — no duplicates.
      await act(async () => {
        await sleep(3500);
      });
      expect(filmstripCount(container)).toBe(1);

      // Present a NEW page (the quad moved): it captures on its own.
      mockQuadState.quad = QUAD_B;
      await waitFor(() => filmstripCount(container) === 2, 8000);
      expect(textOf(container, '.ev-scan-toast')).toBe('Page 2 saved');
      expect(container.textContent).toContain('2 pages · one PDF');
      expect(Array.from(container.querySelectorAll('button')).some((b) => b.textContent === 'Done (2 pages)')).toBe(true);
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });

  it('every thumbnail has a × delete on its corner; deleting updates the count, and deleting the last page returns to the camera', async () => {
    mockQuadState.quad = QUAD_A;
    const { container, root } = await renderTool({ autoStartCamera: true, compact: true });
    try {
      await waitFor(() => filmstripCount(container) === 1, 8000);
      mockQuadState.quad = QUAD_B;
      await waitFor(() => filmstripCount(container) === 2, 8000);

      // × on every thumbnail corner.
      const dels = Array.from(container.querySelectorAll('.ev-scan-thumb-del'));
      expect(dels.length).toBe(2);
      expect(dels[0].getAttribute('aria-label')).toBe('Delete page 1');
      expect(dels[1].getAttribute('aria-label')).toBe('Delete page 2');

      // Delete page 1: count drops at once, the other page stays.
      click(dels[0]);
      await waitFor(() => filmstripCount(container) === 1);
      expect(container.textContent).toContain('1 page · one PDF');
      expect(container.querySelectorAll('.ev-scan-thumb-del').length).toBe(1);

      // Delete the last page from the review list: clean return to
      // the camera (no stuck empty review screen). Stop the detector
      // first so the restarted camera cannot re-capture mid-assert.
      mockQuadState.quad = null;
      click(Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Done (1 page)') ?? null);
      await waitFor(() => Array.from(container.querySelectorAll('button')).find((b) => b.textContent?.includes('Back to camera')));
      click(container.querySelector('button[aria-label="Remove"]'));
      await waitFor(() =>
        Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Capture page'),
      );
      expect(container.querySelector('.ev-scan-strip')).toBeNull();
      expect(container.textContent).not.toContain('1 page · one PDF');
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });

  it('editor delete removes the page and returns to the camera when it was the last one', async () => {
    const { container, root } = await renderTool({ autoStartCamera: true, compact: true });
    try {
      await waitFor(() => Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Capture page'));
      click(Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Capture page') ?? null);
      await waitFor(() => filmstripCount(container) === 1);

      // Open the editor from the thumbnail, then delete from inside it.
      mockQuadState.quad = null;
      click(container.querySelector('.ev-scan-thumb-open'));
      await waitFor(() => container.textContent?.includes('Edit page'));
      const del = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Delete page');
      expect(del).not.toBeUndefined();
      click(del ?? null);
      await waitFor(() =>
        Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Capture page'),
      );
      expect(container.querySelector('.ev-scan-strip')).toBeNull();
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });

  it('scanner strings are English in app mode (bridge present, first url /, stored Bangla) and Bangla on the website', async () => {
    // App mode: the bundled APK starts at `/` with a stored Bangla
    // choice — the Capacitor bridge is what makes it English.
    {
      const { container, root } = await renderTool({
        autoStartCamera: true,
        compact: true,
        storedLang: 'bn',
        capacitor: true,
      });
      try {
        await waitFor(() => Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Capture page'));
        expect(container.textContent).toContain('Capture page');
        expect(container.textContent).toContain('START WITH A FILE');
        expect(/[\u0980-\u09FF]/.test(container.textContent ?? '')).toBe(false);
      } finally {
        await act(async () => {
          root.unmount();
        });
        container.remove();
      }
    }
    // The bridge stub must not leak into the website-mode render below.
    delete (window as unknown as { Capacitor?: unknown }).Capacitor;
    // Website mode: no bridge, stored Bangla — the website tool stays Bangla.
    {
      const { container, root } = await renderTool({
        autoStartCamera: true,
        compact: true,
        storedLang: 'bn',
      });
      try {
        await waitFor(() =>
          Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'পাতা ক্যাপচার করুন'),
        );
        expect(container.textContent).toContain('পাতা ক্যাপচার করুন');
      } finally {
        await act(async () => {
          root.unmount();
        });
        container.remove();
      }
    }
  });

  it('enforceAppEnglish switches the provider to English without touching the stored choice', async () => {
    window.localStorage.setItem('eduvelto-language', 'bn');
    const { LanguageProvider, useLanguage } = await import('../../../i18n/LanguageContext');
    const React = await import('react');
    function Probe() {
      const { lang, t, enforceAppEnglish } = useLanguage();
      React.useEffect(() => {
        enforceAppEnglish();
      }, [enforceAppEnglish]);
      return <span data-lang={lang}>{t({ bn: 'হোম', en: 'Home' })}</span>;
    }
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(React.createElement(LanguageProvider, null, React.createElement(Probe)));
    });
    try {
      await waitFor(() => container.querySelector('[data-lang="en"]'));
      expect(container.textContent).toBe('Home');
      // The stored website choice is untouched.
      expect(window.localStorage.getItem('eduvelto-language')).toBe('bn');
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });
});
