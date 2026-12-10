import type { CapacitorConfig } from '@capacitor/cli';

// Eduvelto Android wrapper — Capacitor / WebView (NOT TWA).
//
// Owner decision 23 Nov 2026: NO offline cache, NO service worker
// ("offline dite hobe na", "sob online"). A TWA package requires a
// registered service worker, so TWA is out. v0.2.4 (10 Dec 2026):
// the app SHELL is bundled in the APK (www/index.html + www/assets)
// so first paint needs no network — that is not an offline cache
// (nothing is stored from the network, no service worker); live data
// still comes from the internet. If the bundled shell itself ever
// fails to load, the bundled www/offline.html fallback explains that
// internet is required.
//
// Package name is permanent: changing it later breaks updates under that
// name. Do NOT change com.eduvelto.app after the first store upload.
const config: CapacitorConfig = {
  appId: 'com.eduvelto.app',
  appName: 'Eduvelto',
  webDir: 'www',
  server: {
    // v0.2.4 (10 Dec 2026, owner: "apps a dukte smy laghe /
    // protome connection painai bole pore abar duka jai"): the app
    // shell is BUNDLED in the APK (www/index.html + www/assets from
    // the web build) — first paint needs NO network at all, so a
    // transient first-load error can never flash the offline screen.
    // There is NO server.url any more: the WebView boots from local
    // assets at https://localhost/ and the web code redirects "/" to
    // /app when the Capacitor bridge is present (RootRedirect).
    // Capacitor's local server falls back to index.html for every
    // extensionless path (html5mode defaults to true), so /app,
    // /app/scanner etc. all serve the bundled shell and the SPA
    // router takes it from there.
    //
    // Live data still comes from the internet where it needs it
    // (Firestore lists, version check, auth); those paths fail open
    // offline (version gate) or show their own empty states — the app
    // never blocks entry on the network. The bundled shell + tools
    // work offline; this is NOT an offline cache / service worker
    // (the owner's 23 Nov "NO service worker" decision still stands:
    // main.tsx registers sw.js in browsers only, never in the app).
    // Stay inside the WebView only on Eduvelto's own hosts; every other
    // link (YouTube, Facebook, LinkedIn, payment pages) opens in the
    // system browser.
    allowNavigation: ['eduvelto.com', 'www.eduvelto.com'],
    // Offline routing (audit fix, 24 Nov 2026; moved 10 Dec 2026):
    // when the main-frame load fails, Capacitor's BridgeWebViewClient
    // routes the error to server.errorPath, served from the bundled
    // webDir at https://localhost/<errorPath>. With local assets the
    // main-frame load is a local file and cannot fail on the network,
    // so this screen is now only a last-resort fallback (e.g. a
    // damaged bundle) — it can no longer appear on a working
    // connection. www/offline.html IS that screen (Retry +
    // auto-reconnect to the live site); it stores no content offline.
    errorPath: 'offline.html',
  },
  android: {
    // Keep the app usable on older phones; Capacitor 8 default is 26+.
    // (minSdkVersion is set in android/variables.gradle if ever needed.)
  },
  plugins: {
    // Native splash screen (v0.2.2, owner 10 Dec 10:46 "lood hote smy
    // laghe kno / sate sate aste hobe" — the app must open at once):
    // the blue Eduvelto splash shows the instant the app icon is
    // tapped and auto-hides when the WebView finishes loading the
    // live /app page. No spinner — the page itself is the progress.
    // launchAutoHide (default true) hides it on page load, so a slow
    // network keeps the branding up instead of a black screen.
    SplashScreen: {
      launchShowDuration: 0,
      launchAutoHide: true,
      backgroundColor: '#2563eb',
      showSpinner: false,
    },
  },
};

export default config;
