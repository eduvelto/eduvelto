// Eduvelto app — v0.2.3 service-worker cleanup (owner decision
// 23 Nov 2026 "NO service worker"; v0.2.2's /app-sw.js removed).
//
// The cleanup must unregister ONLY the v0.2.2 app worker
// (/app-sw.js, scope /app/) and must leave the website's own PWA
// worker (sw.js, scope /) alone — that is a browser feature, and in
// the Capacitor app it never registers (main.tsx gates it on
// isNativeApp()).
import { describe, expect, it, vi } from 'vitest';
import { unregisterAppServiceWorker } from '../../../lib/appServiceWorker';

function fakeReg(scriptURL: string, scope: string) {
  return {
    active: { scriptURL },
    installing: null,
    waiting: null,
    scope,
    unregister: vi.fn(() => Promise.resolve(true)),
  } as unknown as ServiceWorkerRegistration;
}

describe('unregisterAppServiceWorker', () => {
  it('unregisters the v0.2.2 /app-sw.js worker and leaves sw.js alone', async () => {
    const appWorker = fakeReg('https://eduvelto.com/app-sw.js', 'https://eduvelto.com/app/');
    const pwaWorker = fakeReg('https://eduvelto.com/sw.js', 'https://eduvelto.com/');
    const sw = {
      getRegistrations: vi.fn(() => Promise.resolve([appWorker, pwaWorker])),
    } as unknown as ServiceWorkerContainer;
    await unregisterAppServiceWorker(sw);
    expect(appWorker.unregister).toHaveBeenCalledTimes(1);
    expect(pwaWorker.unregister).not.toHaveBeenCalled();
  });

  it('matches by /app/ scope even when no worker is active yet', async () => {
    const installing = {
      active: null,
      installing: { scriptURL: 'https://eduvelto.com/app-sw.js' },
      waiting: null,
      scope: 'https://eduvelto.com/app/',
      unregister: vi.fn(() => Promise.resolve(true)),
    } as unknown as ServiceWorkerRegistration;
    const sw = {
      getRegistrations: vi.fn(() => Promise.resolve([installing])),
    } as unknown as ServiceWorkerContainer;
    await unregisterAppServiceWorker(sw);
    expect(installing.unregister).toHaveBeenCalledTimes(1);
  });

  it('does nothing when there is no service worker container', async () => {
    await expect(unregisterAppServiceWorker(undefined)).resolves.toBeUndefined();
  });
});
