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
    url: 'https://eduvelto.com',
    cleartext: false,
    // Stay inside the WebView only on Eduvelto's own hosts; every other
    // link (YouTube, Facebook, LinkedIn, payment pages) opens in the
    // system browser.
    allowNavigation: ['eduvelto.com', 'www.eduvelto.com'],
  },
  android: {
    // Keep the app usable on older phones; Capacitor 8 default is 26+.
    // (minSdkVersion is set in android/variables.gradle if ever needed.)
  },
};

export default config;
