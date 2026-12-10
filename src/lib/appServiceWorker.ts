// Eduvelto app — service-worker cleanup (v0.2.3).
//
// The owner decided 23 Nov 2026 "NO service worker". v0.2.2 shipped a
// cache-only worker (public/app-sw.js, scope /app/); v0.2.3 removes it
// (file deleted, registration code removed). This cleanup unregisters
// ONLY that worker if an older version installed it — the owner's
// phone already has it from v0.2.2, so it drops on next /app load.
//
// Scoped on purpose: the website's own PWA worker (sw.js, scope /)
// is a browser feature and must keep working in browsers. In the
// Capacitor app it never registers at all (main.tsx gates it on
// isNativeApp()), so the app ends up with no service worker at all.
// A registration is the v0.2.2 app worker when its script URL ends
// in /app-sw.js or its scope is the /app/ scope.
export async function unregisterAppServiceWorker(
  sw: ServiceWorkerContainer | undefined,
): Promise<void> {
  if (!sw || typeof sw.getRegistrations !== 'function') return;
  let regs: readonly ServiceWorkerRegistration[];
  try {
    regs = await sw.getRegistrations();
  } catch {
    return;
  }
  await Promise.all(
    regs.map((r) => {
      const script =
        r.active?.scriptURL ?? r.installing?.scriptURL ?? r.waiting?.scriptURL ?? '';
      if (script.endsWith('/app-sw.js') || r.scope.endsWith('/app/')) {
        return r.unregister().catch(() => undefined);
      }
      return Promise.resolve();
    }),
  );
}
