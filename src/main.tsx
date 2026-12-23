import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import './index.css';
import App from './App';
import { AuthProvider } from './lib/auth';
import { LanguageProvider } from './i18n/LanguageContext';
import { ThemeProvider } from './lib/theme';
import { isNativeApp } from './lib/isNativeApp';
import { ADSENSE_CLIENT_ID } from './lib/ads';
import { ErrorBoundary } from './components/ErrorBoundary';
import { reloadForStaleChunk } from './lib/chunkReload';

// Fonts (12 Dec 2026 perf): index.html preloads the Google Fonts
// stylesheet instead of blocking first paint on it; flip it to a
// real stylesheet now that the bundle is running. display=swap
// keeps fallback text visible until the webfonts arrive.
if (typeof document !== 'undefined') {
  const fontLink = document.querySelector<HTMLLinkElement>('link[data-ev-fonts]');
  if (fontLink) fontLink.rel = 'stylesheet';
}

// Stale-chunk recovery (12 Dec 2026): Vite fires vite:preloadError when
// a dynamic import's chunk 404s / returns HTML after a new deploy
// replaced the hashed files. Reload once (guarded) to fetch the
// current build instead of leaving the user on the error fallback.
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    reloadForStaleChunk();
  });
}

// Service worker registration is BROWSER-ONLY (app audit, 24 Nov 2026,
// owner brief item 8: the native app is fully online-only, no service
// worker IN THE NATIVE APP). Browsers DO register the Workbox worker
// (offline page only — no offline content; Firestore data is not
// cached). D-04 (QA 27 Nov 2026): the old wording here ("the app is
// fully online-only, no service worker") misled readers into thinking
// no worker ships at all.
// vite-plugin-pwa's auto-registration is disabled (injectRegister: false
// in vite.config.ts); the browser registers here with the same
// autoUpdate semantics as before (immediate takeover), while the
// Capacitor app never registers — it must not precache the shell or
// serve the worker's offline page instead of its own Connection
// Required screen. Registration failure is swallowed: the site works
// fully without the worker.
// Speed (15 Dec 2026): register after load + idle — SW install
// precaches the shell and must not compete with the first page's
// own downloads on a slow connection. Repeat visits are unaffected
// (the worker is already installed by then).
function registerServiceWorkerDeferred(): void {
  import('virtual:pwa-register')
    .then(({ registerSW }) => {
      registerSW({
        immediate: true,
        // Check for a new worker hourly and when the tab regains focus
        // (12 Dec 2026): with many deploys a day, a long-open tab must
        // pick up the new shell instead of navigating with stale chunk
        // names. skipWaiting + clientsClaim in sw.ts make it take over.
        onRegisteredSW(_swUrl, registration) {
          if (!registration) return;
          const check = () => void registration.update().catch(() => undefined);
          window.setInterval(check, 60 * 60 * 1000);
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') check();
          });
        },
      });
    })
    .catch(() => undefined);
}

if (!isNativeApp() && typeof window !== 'undefined') {
  const schedule = (): void => {
    const idle = (
      window as unknown as {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void;
      }
    ).requestIdleCallback;
    if (idle) idle(registerServiceWorkerDeferred, { timeout: 20000 });
    else setTimeout(registerServiceWorkerDeferred, 12000);
  };
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule);
}

// Admin chunk prefetch (11 Dec 2026, admin-speed fix): on an /admin
// deep link the shell renders, AdminGuard waits for auth+profile,
// and only then do the lazy AdminLayout/page chunks start
// downloading — a serial waterfall on the owner's phone. Kick the
// layout + dashboard + circulars chunks off immediately, in
// parallel with the auth check; React.lazy reuses the same module
// promises when the routes mount.
if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
  void import('./components/AdminLayout').catch(() => undefined);
  void import('./pages/AdminPage').catch(() => undefined);
  void import('./pages/AdminJobCircularsPage').catch(() => undefined);
  void import('./pages/AdminJobCircularEditPage').catch(() => undefined);
}

// AdSense library — DEFERRED (6 Dec 2026, performance work). The
// static <script> in index.html used to load adsbygoogle.js on every
// page before first paint, competing with the app bundle for
// bandwidth and main-thread time. It now loads only after the page's
// load event (idle callback, 2s timeout), or earlier when an AdSlot
// mounts with state 'ad' via the gated loader in AdSlot.tsx —
// whichever comes first. The google-adsense-account meta tag stays
// in index.html; Auto ads stays OFF; ADS_MASTER_ENABLED gating is
// unchanged (this injection is the same ungated verification load
// the static tag used to do, only later). The double-load guard
// mirrors AdSlot's loadAdsenseScript, so the two paths never load
// the library twice.
function injectDeferredAdsense(): void {
  if (typeof document === 'undefined') return;
  // No ads library on owner/app surfaces (11 Dec 2026, admin-speed
  // fix): /admin, /ceo, /login and /app never show ads, but the
  // deferred verification load still pulled ~200 KB of AdSense JS
  // onto the owner's phone while he was approving circulars.
  // Public pages keep the exact same deferred load as before.
  const path = window.location.pathname;
  if (
    path.startsWith('/admin') ||
    path.startsWith('/ceo') ||
    path.startsWith('/app') ||
    path === '/login' ||
    path.endsWith('/login') ||
    // 13 Dec 2026 (SEO Phase 6): /store is the checkout/download
    // surface — no ads library there either (adsConfig 'store').
    /(^|\/)store(\/|$)/.test(path) ||
    /(^|\/)(pricing|my-orders|question-paper-generator|dashboard|profile|register)(\/|$)/.test(path) ||
    /(^|\/)(exam|mock|model-test|syllabus-mock|live-exam)(\/|$)/.test(path)
  ) {
    return;
  }
  if (
    document.querySelector(
      'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]',
    )
  ) {
    return;
  }
  // The static tag hardcoded this publisher ID; the build env
  // (VITE_ADSENSE_CLIENT_ID) is the primary source — fall back to
  // the hardcoded ID so the verification load still happens if the
  // env is ever unset.
  const clientId = ADSENSE_CLIENT_ID || 'ca-pub-6571267788512484';
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);
}

if (typeof window !== 'undefined') {
  const scheduleDeferredAdsense = (): void => {
    // PageSpeed batch 3 (17 Dec 2026, owner order): load only on
    // first scroll/interaction or 10 s after load — idle-with-6 s
    // still landed in the mobile trace (TBT + unused JS). AdSlot's
    // own push is gated the same way (8 s), so whichever path
    // fires first loads the library exactly once.
    let done = false;
    const run = (): void => {
      if (done) return;
      done = true;
      cleanup();
      injectDeferredAdsense();
    };
    const timer = window.setTimeout(run, 10000);
    const cleanup = (): void => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', run);
      window.removeEventListener('pointerdown', run);
      window.removeEventListener('keydown', run);
      window.removeEventListener('touchstart', run);
    };
    window.addEventListener('scroll', run, { passive: true });
    window.addEventListener('pointerdown', run, { passive: true });
    window.addEventListener('keydown', run);
    window.addEventListener('touchstart', run, { passive: true });
  };
  if (document.readyState === 'complete') {
    scheduleDeferredAdsense();
  } else {
    window.addEventListener('load', scheduleDeferredAdsense);
  }
}

// hydrateRoot evaluation (Phase 2b, 25 Nov 2026 — DECIDED: keep
// createRoot). With __INITIAL_DATA__ present the payload-fed first
// render could in principle hydrate the prerendered HTML — but the
// prerendered #root contains two things the client tree does not
// produce: (a) the book-summary <section data-prerender> that
// scripts/prerender.mjs prepends into #root, and (b) SSR loading /
// skeleton states (renderToString runs no effects, so data pages
// SSR-render their loading state) while the payload-fed client
// renders real content immediately. hydrateRoot requires the client
// render to match the server HTML exactly; both (a) and (b) would
// mismatch, so React would discard the SSR DOM and client-render
// anyway (losing the benefit) with hydration warnings. Adopting
// hydrateRoot needs the summary block moved out of #root AND full
// data-awaiting SSR — both out of scope for this task. The
// __INITIAL_DATA__ benefit (zero reads, instant content after JS
// loads) is delivered without hydration, and the prerendered
// summary stays visible before JS loads.

// React-wipe hold (20 Dec 2026): createRoot discards prerendered #root
// before the lazy route chunk arrives (Slow-3G news: ~14s shell).
// hydrateRoot is not viable (see below: prerender summary/loading
// states mismatch the client tree). Instead, on news routes keep a
// visual clone of the prerendered content on top until React has
// rendered real content, then remove it. Clone is aria-hidden +
// inert so AT/keyboard see only the live tree; links become live
// when the real tree replaces it. Hard timeout shows Retry instead
// of holding stale content forever.
function holdPrerenderUntilReactReady(): void {
  if (typeof document === 'undefined') return;
  if (!/^\/(bn|en)\/news(\/|$)/.test(window.location.pathname)) return;
  const rootEl = document.getElementById('root');
  if (!rootEl || (rootEl.innerText || '').length < 3000) return;
  const hold = rootEl.cloneNode(true) as HTMLElement;
  hold.id = 'ev-prerender-hold';
  hold.setAttribute('aria-hidden', 'true');
  hold.setAttribute('inert', '');
  hold.style.cssText =
    'position:fixed;inset:0;overflow:auto;z-index:9990;background:' +
    (getComputedStyle(document.body).backgroundColor || '#fff');
  document.body.appendChild(hold);
  const started = Date.now();
  const timer = window.setInterval(() => {
    const ready =
      (rootEl.innerText || '').length > 3000 &&
      !!rootEl.querySelector('a[href*="/news/"]');
    if (ready) {
      window.clearInterval(timer);
      hold.remove();
    } else if (Date.now() - started > 30000) {
      window.clearInterval(timer);
      const bar = document.createElement('div');
      bar.setAttribute('role', 'alert');
      bar.style.cssText =
        'position:fixed;left:16px;right:16px;bottom:16px;z-index:9991;padding:12px 16px;border-radius:12px;background:#0a3d2c;color:#fff;font-size:15px';
      bar.textContent = 'লোড হতে দেরি হচ্ছে। ';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'আবার চেষ্টা করুন';
      btn.style.cssText = 'min-height:44px;padding:8px 16px;cursor:pointer';
      btn.onclick = () => window.location.reload();
      bar.appendChild(btn);
      document.body.appendChild(bar);
    }
  }, 250);
}
holdPrerenderUntilReactReady();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* ErrorBoundary (P0-3, 27 Nov 2026): outermost, so a crash in any
        provider or route shows the fallback UI instead of a blank page.
        The fallback uses no providers/hooks, so it works even when a
        provider is what crashed. */}
    <ErrorBoundary>
      {/* HelmetProvider (Phase 1, 25 Nov 2026): <SeoHead /> renders
          through react-helmet-async; the same provider wraps the SSR
          entry (src/entry-server.tsx). */}
      <HelmetProvider>
        <BrowserRouter>
          <AuthProvider>
            <ThemeProvider>
              <LanguageProvider>
                <App />
              </LanguageProvider>
            </ThemeProvider>
          </AuthProvider>
        </BrowserRouter>
      </HelmetProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
