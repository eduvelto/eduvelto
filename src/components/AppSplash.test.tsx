// Eduvelto app — AppSplash React layer (held bundle, 11 Dec 2026).
//
// The splash renders only on /app* (or localhost), starts in its end
// state (fully visible — the entrance animation belongs to the static
// loader), fades out after the hold, unmounts, and never re-appears.

/** @vitest-environment jsdom */

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act } from 'react-dom/test-utils';
import { createRoot, type Root } from 'react-dom/client';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function goTo(path: string): void {
  window.history.pushState({}, '', path);
}

async function renderSplash(): Promise<{ container: HTMLElement; root: Root }> {
  const { default: AppSplash } = await import('./AppSplash');
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(<AppSplash />);
  });
  return { container, root };
}

async function unmount(container: HTMLElement, root: Root): Promise<void> {
  await act(async () => {
    root.unmount();
  });
  container.remove();
}

describe('AppSplash', () => {
  beforeEach(async () => {
    document.body.innerHTML = '';
    vi.useFakeTimers();
    const { __resetAppSplashForTests } = await import('./AppSplash');
    __resetAppSplashForTests();
    // Fixed mount time (100ms after navigation start) so the hold is
    // deterministic: hold 1100ms, fade 300ms, gone at 1400ms.
    vi.spyOn(performance, 'now').mockReturnValue(100);
    // Default: motion allowed.
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn().mockImplementation(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders the end state on /app (gradient, mark, wordmark, aria-hidden) then fades and unmounts', async () => {
    goTo('/app/scanner');
    const { container, root } = await renderSplash();
    try {
      const splash = container.querySelector('#first-paint-loader');
      expect(splash).not.toBeNull();
      expect(splash?.getAttribute('aria-hidden')).toBe('true');
      expect(splash?.className).toContain('app-intro-static');
      expect((splash as HTMLElement).style.background).toContain('linear-gradient');
      expect((splash as HTMLElement).style.background).toContain('#2563eb');
      expect((splash as HTMLElement).style.background).toContain('#7c3aed');
      expect((splash as HTMLElement).style.opacity).toBe('1');
      expect(splash?.querySelector('#first-paint-mark svg')).not.toBeNull();
      expect(splash?.textContent).toContain('Eduvelto');

      // Hold is 1100ms (mount at 100ms, target 1200ms) — still fully
      // visible just before the fade.
      await act(async () => {
        vi.advanceTimersByTime(1000);
      });
      expect((container.querySelector('#first-paint-loader') as HTMLElement).style.opacity).toBe(
        '1',
      );
      // Fade starts at 1100ms, then it unmounts (hold + 300ms fade).
      await act(async () => {
        vi.advanceTimersByTime(200);
      });
      expect((container.querySelector('#first-paint-loader') as HTMLElement).style.opacity).toBe(
        '0',
      );
      await act(async () => {
        vi.advanceTimersByTime(500);
      });
      expect(container.querySelector('#first-paint-loader')).toBeNull();
    } finally {
      await unmount(container, root);
    }
  });

  // NOTE: a "renders nothing on website routes" component test is
  // not possible here — jsdom's own host IS localhost, so the
  // localhost branch of isAppSplashRoute always matches in this
  // environment. The website-route exclusion is covered by the pure
  // isAppSplashRoute tests in src/lib/__tests__/appSplash.test.ts.
  it('renders on the localhost root too (the APK boots there)', async () => {
    goTo('/');
    const { container, root } = await renderSplash();
    try {
      expect(container.querySelector('#first-paint-loader')).not.toBeNull();
    } finally {
      await unmount(container, root);
    }
  });

  it('never re-appears on a second mount in the same page load', async () => {
    goTo('/app');
    const first = await renderSplash();
    try {
      expect(first.container.querySelector('#first-paint-loader')).not.toBeNull();
    } finally {
      await unmount(first.container, first.root);
    }
    const second = await renderSplash();
    try {
      expect(second.container.querySelector('#first-paint-loader')).toBeNull();
    } finally {
      await unmount(second.container, second.root);
    }
  });

  it('reduced motion: quick fade with no hold', async () => {
    (window.matchMedia as unknown as { mockImplementation: (fn: () => unknown) => void }).mockImplementation(
      () => ({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    );
    goTo('/app');
    const { container, root } = await renderSplash();
    try {
      expect(container.querySelector('#first-paint-loader')).not.toBeNull();
      await act(async () => {
        vi.advanceTimersByTime(10);
      });
      expect((container.querySelector('#first-paint-loader') as HTMLElement).style.opacity).toBe(
        '0',
      );
      await act(async () => {
        vi.advanceTimersByTime(400);
      });
      expect(container.querySelector('#first-paint-loader')).toBeNull();
    } finally {
      await unmount(container, root);
    }
  });
});
