// Eduvelto — RootRedirect in the native app (v0.2.4 local-assets APK).
//
// The bundled app boots at https://localhost/ with no network and no
// /app prefix. Inside the native app the root IS the app entry, so "/"
// must go straight to /app — otherwise the local bundle would first
// paint the website home (and, on a slow first load, the offline
// screen) before reaching the app. Browsers keep the language-home
// redirect. The live proof is the first-open Playwright probe (local
// bundle + injected Capacitor bridge); this file pins the routing
// decision itself.
//
// jsdom: importing App.tsx pulls the whole app graph, so lib/auth is
// mocked the same way the other tool tests mock it.

/** @vitest-environment jsdom */

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act } from 'react-dom/test-utils';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, loading: false, saveProfile: vi.fn(() => Promise.resolve()) }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  clearStoredRoleSetupHold: vi.fn(),
  releaseProfileCreationHold: vi.fn(),
  isRoleSetupHoldStored: () => false,
}));

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
}

async function renderAtRoot(native: boolean): Promise<{ container: HTMLElement; root: Root }> {
  if (native) {
    (window as unknown as { Capacitor: { isNativePlatform: () => boolean } }).Capacitor = {
      isNativePlatform: () => true,
    };
  } else {
    delete (window as unknown as { Capacitor?: unknown }).Capacitor;
  }
  window.localStorage.setItem('eduvelto-language', 'en');
  const { RootRedirect } = await import('../../../App');
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/app" element={<LocationProbe />} />
          <Route path="/:lang" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>,
    );
  });
  return { container, root };
}

describe('RootRedirect (v0.2.4 native entry)', () => {
  beforeEach(() => {
    vi.resetModules();
    document.body.innerHTML = '';
    window.localStorage.clear();
  });

  afterEach(() => {
    delete (window as unknown as { Capacitor?: unknown }).Capacitor;
  });

  it('inside the native app, "/" goes straight to /app', async () => {
    const { container, root } = await renderAtRoot(true);
    try {
      expect(container.querySelector('[data-testid="location"]')?.textContent).toBe('/app');
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });

  it('in a browser, "/" keeps the language-home redirect (never /app)', async () => {
    const { container, root } = await renderAtRoot(false);
    try {
      const path = container.querySelector('[data-testid="location"]')?.textContent ?? '';
      expect(path).not.toBe('/app');
      expect(path).toMatch(/^\/[a-z]{2}$/);
    } finally {
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });
});
