import type { CapacitorConfig } from '@capacitor/cli';

// Eduvelto Android wrapper — Capacitor / WebView (NOT TWA).
//
// Owner decision 23 Nov 2026: NO offline, NO service worker ("offline dite
// hobe na", "sob online"). A TWA package requires a registered service
// worker, so TWA is out. This wrapper loads the LIVE site over the
// internet on every launch; there is no offline cache and no service
// worker involved. If the device is offline, the WebView shows the
// network error and the bundled www/index.html fallback explains that
// internet is required.
//
// Package name is permanent: changing it later breaks updates under that
// name. Do NOT change com.eduvelto.app after the first store upload.
const config: CapacitorConfig = {
  appId: 'com.eduvelto.app',
  appName: 'Eduvelto',
  webDir: 'www',
  server: {
    // Load the live production site. The app has no bundled content
    // beyond the www/ fallback page.
    // Start URL is the app's own entry (10 Dec 2026, owner order:
    // the app must NOT look like the website — "website ar moto kno?").
    // /app renders the app's own screens (Home / Edu Scanner /
    // Edu Dictionary / Edu Tools / Edu Studio / Files / AI Art) with
    // the mockups' design; the website header/footer/nav never render
    // there. Job / Admission / News stay web-only and are not in the
    // app at all; Spoken is out of the app by the owner's decision.
    url: 'https://eduvelto.com/app',
    cleartext: false,
    // Stay inside the WebView only on Eduvelto's own hosts; every other
    // link (YouTube, Facebook, LinkedIn, payment pages) opens in the
    // system browser.
    allowNavigation: ['eduvelto.com', 'www.eduvelto.com'],
    // Offline routing (audit fix, 24 Nov 2026): when the main-frame load
    // of https://eduvelto.com fails (no internet), Capacitor's
    // BridgeWebViewClient routes the error to server.errorPath, served
    // from the bundled webDir at https://localhost/<errorPath>. Without
    // this line getErrorUrl() is null and the user sees the stock
    // Android WebView network-error page instead of our Connection
    // Required screen. www/index.html IS that screen (Retry +
    // auto-reconnect); it stores no content offline — the app is
    // online-only by the owner's 09:55 brief.
    errorPath: 'index.html',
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
