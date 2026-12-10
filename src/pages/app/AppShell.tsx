// Eduvelto app — app shell (owner-sent mockups, 10 Dec 2026).
//
// A phone-width column (max 480px, centred) with the app's own
// background and the shared bottom navigation. The website header,
// footer, bottom nav, ad banner and cookie banner are hidden on /app*
// by App.tsx (isAppShell) — this shell is the ONLY chrome the app
// screens carry. Colours are the mockup palette (appStyles.ts), NOT
// the website's green/gold.
//
// v0.2.2 speed work (owner 10 Dec 10:46 "lood hote smy laghe kno" +
// 10:49 "ui super fast hote hobe"):
// - The app ALWAYS runs light theme: the mockups are light, and the
//   website's dark-mode tokens would restyle tool engines wrongly.
//   The saved theme is restored when the shell unmounts.
// - After the Home screen paints, the app prefetches the other
//   route chunks on idle time, so the first bottom-nav tap is
//   instant instead of a chunk download. The 1.36 MB dictionary
//   data chunk is prefetched only on a fast connection.
// - NO service worker (v0.2.3): the owner decided 23 Nov 2026 "NO
//   service worker", and v0.2.2's cache-only worker was the only
//   network-affecting change when the app got stuck on the Connection
//   Required screen (its scope /app/ never even controlled the /app
//   Home page). The shell unregisters any worker an older version
//   installed, so the owner's phone drops it on next load. Repeat
//   opens stay fast via the light Home + idle prefetch, not a worker.

import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import AppBottomNav from '../../components/AppBottomNav';
import { unregisterAppServiceWorker } from '../../lib/appServiceWorker';
import { installAppDownloadInterceptor } from '../../lib/appDownloadInterceptor';
import { useLanguage } from '../../i18n/LanguageContext';
import { APP_COLORS } from './appStyles';

let prefetched = false;

function prefetchAppChunks(): void {
  if (prefetched) return;
  prefetched = true;
  const fast =
    typeof navigator === 'undefined' ||
    !('connection' in navigator) ||
    (navigator as Navigator & { connection?: { effectiveType?: string } }).connection?.effectiveType === '4g';
  const warm = (p: Promise<unknown>) => p.catch(() => undefined);
  void warm(import('./AppDictionaryPage'));
  void warm(import('./AppScannerPage'));
  void warm(import('./AppScanCameraPage'));
  void warm(import('./AppToolsPage'));
  void warm(import('./AppFilesPage'));
  void warm(import('./AppStudioPage'));
  void warm(import('./AppAiArtPage'));
  void warm(import('./AppToolPage'));
  void warm(import('../tools/toolComponents'));
  // The dictionary data chunk (~1.36 MB) only on a fast connection —
  // on slow mobile data it waits for the first Dictionary open.
  if (fast) void warm(import('../../lib/dictionary'));
}

export default function AppShell() {
  const { enforceAppEnglish } = useLanguage();
  useEffect(() => {
    // v0.2.5: the app is English-only even when the user arrived by
    // client-side navigation from the website — the provider already
    // initialised (from the stored Bangla choice) before this shell
    // mounted, so force English here. State-only: the website keeps
    // the owner's Bangla choice when they leave the app.
    enforceAppEnglish();
    // Force light theme while the app is open; restore on leave.
    const root = document.documentElement;
    const previous = root.dataset.theme ?? '';
    root.dataset.theme = 'light';
    // v0.2.3: NO service worker — unregister ONLY the v0.2.2 app
    // worker (/app-sw.js, scope /app/) if an older version installed
    // it; the owner's phone already has it. The website's own PWA
    // worker (sw.js, scope /) is left alone — it is a browser
    // feature, and in the Capacitor app it never registers
    // (main.tsx gates it on isNativeApp()).
    try {
      if ('serviceWorker' in navigator) {
        void unregisterAppServiceWorker(navigator.serviceWorker).catch(() => undefined);
      }
    } catch {
      // No service worker (older WebView) — the app still works.
    }
    // v0.2.7 (A1): a stock Android WebView cannot download blob: URLs,
    // so the tools' hidden <a download> anchors silently do nothing
    // in the APK. One capture-phase listener routes those clicks to
    // the native save path (cache + share sheet); app-only, and a
    // failed native attempt leaves the anchor click to run as before.
    const uninstallDownloads = installAppDownloadInterceptor();
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId = 0;
    let usedIdle = false;
    if (typeof w.requestIdleCallback === 'function') {
      usedIdle = true;
      idleId = w.requestIdleCallback(prefetchAppChunks, { timeout: 2000 });
    } else {
      idleId = window.setTimeout(prefetchAppChunks, 1500);
    }
    return () => {
      uninstallDownloads();
      if (usedIdle) w.cancelIdleCallback?.(idleId);
      else window.clearTimeout(idleId);
      root.dataset.theme = previous;
    };
  }, []);

  return (
    <div
      style={{
        maxWidth: 480,
        margin: '0 auto',
        minHeight: '100dvh',
        background: APP_COLORS.background,
        color: APP_COLORS.ink,
        fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
        paddingBottom: 84,
        boxShadow: '0 0 0 1px rgba(15, 23, 42, 0.06)',
      }}
    >
      <Outlet />
      <AppBottomNav />
    </div>
  );
}
