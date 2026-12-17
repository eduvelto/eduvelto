import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// PWA: the manifest lives in public/manifest.webmanifest (manifest: false
// stops the plugin generating its own). The service worker is a custom
// injectManifest worker (src/sw.ts): the app shell is precached, and
// deep-link navigation is network-first with the branded offline page as
// the fallback ONLY when the network request actually fails.
//
// DO NOT re-add `navigateFallback: '/offline.html'` here. Workbox's
// generateSW implements navigateFallback as a NavigationRoute bound to
// the precached offline page, which serves offline.html for EVERY hard
// load / refresh of any route even while online (verified 21 Nov 2026:
// /health and /health/medicines showed "অফলাইনে আছেন" on an online
// browser; the server itself returns HTTP 200 for those routes).
// isSsrBuild (Phase 1, 25 Nov 2026): the SSR bundle (entry-server)
// externalises React/Firebase, so manualChunks MUST NOT list them
// there — Rollup fails the SSR build ("react cannot be included in
// manualChunks because it is resolved as an external module").
// The vendor split stays client-only.
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      manifest: false,
      // NO AUTO-REGISTRATION (app audit, 24 Nov 2026, owner brief item 8:
      // the native app is fully online-only, no service worker IN THE
      // NATIVE APP). Browsers DO register the Workbox worker (offline
      // page only, no offline content). D-04 (QA 27 Nov 2026): the old
      // wording here misled readers into thinking no worker ships at all.
      // With injectRegister: false the plugin does NOT inject registerSW.js
      // into index.html; src/main.tsx registers the worker manually and
      // ONLY in a browser (isNativeApp() gate). The Capacitor app must
      // never precache the shell or serve the worker's offline page
      // instead of its own Connection Required screen. Browser behaviour
      // is unchanged: main.tsx calls registerSW({ immediate: true }),
      // the same semantics as the old auto-registration.
      injectRegister: false,
      // Precache limit (26 Nov 2026, Class 9 pool): the entry chunk
      // holds the whole verified Academic pool inline, so it grew
      // past Workbox's 2 MiB default (2.26 MB at 1,944 questions)
      // and the build failed. 5 MiB leaves headroom for the
      // remaining planned pools (Class 11–12, Honours, Madrasa);
      // revisit if the entry chunk approaches it.
      // RAISED 5 → 8 MiB (6 Dec 2026, files batch 65e53dd): the
      // ToolsDetailPage chunk holds EVERY tool component statically
      // imported, so it grows ~0.3–0.5 MB per 8–9-tool batch and
      // reached 5.36 MB, failing the Cloudflare build (Workbox
      // refuses to precache above the limit). 8 MiB buys headroom
      // for the remaining PrintxPDF batches. DURABLE FIX DONE
      // 6 Dec 2026: ToolsDetailPage code-split (one React.lazy
      // entry per tool slug in src/pages/tools/toolComponents.ts)
      // so the chunk stops growing with every batch.
      injectManifest: {
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        // Precache glob (27 Nov 2026, A-tools ONNX): workbox-build's
        // DEFAULT glob is '**/*.{js,wasm,css,html}' — it includes
        // .wasm, and the onnxruntime-web wasm would then exceed the
        // 5 MB limit and fail the build. The repo's workbox
        // globPatterns above is NOT passed to injectManifest by
        // vite-plugin-pwa (buildSW passes only injectManifest), so
        // the set must be stated here too. Wasm is deliberately NOT
        // precached: the ONNX + qpdf wasm files are fetched on demand
        // when their tool runs, and 14.8 MB on service-worker install
        // would be unacceptable. (The wasm is the 14.8 MB plain
        // threaded build since the 27 Nov 2026 Pages fix — the
        // 29.5 MB jsep variant is no longer emitted; see
        // bgRemoverOnnx.ts. The old 29.5 MB figure here hid the
        // Pages 25 MiB deployment limit until it failed the deploy.)
        // Precache ONLY the app shell (11 Dec 2026, admin-speed fix).
        // The previous '**/*.{js,css,html,ico,png,svg,woff2}' glob
        // precached 1,139 files (~48 MB of assets) on SW install —
        // and re-downloaded every changed chunk after each deploy.
        // On the owner's phone that background flood competed with
        // the admin dashboard's own requests ("14 ghonta loading").
        // Route chunks are content-hashed/immutable, so sw.ts
        // runtime-caches /assets/* CacheFirst on first use instead:
        // repeat visits stay fast, first visits download only what
        // the page actually needs. Wasm stays unprecached (above).
        globPatterns: [
          'index.html',
          'offline.html',
          'manifest.webmanifest',
          'favicon.ico',
          'favicon.svg',
          'favicon.png',
          'apple-touch-icon.png',
          'assets/index-*.js',
          'assets/vendor-*.js',
          'assets/index-*.css',
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  // SSR (Phase 1, 25 Nov 2026): react-helmet-async ships CJS, and
  // Node ESM cannot take its named exports from the externalised
  // CJS module ("Named export 'Helmet' not found") — bundle it
  // into the SSR output instead.
  ssr: {
    noExternal: ['react-helmet-async'],
  },
  // PageSpeed batch 3 (17 Dec 2026): strip license/legal comments
  // from the minified output — vendor-firebase alone carried
  // ~38.7 KiB of Apache license blocks that PSI flagged as
  // unminified JS. (Licenses remain in node_modules / source.)
  esbuild: { legalComments: 'none' },
  build: {
    minify: 'esbuild',
    cssMinify: 'esbuild',
    // SCALE (10k users): split the vendor code out of the app bundle so
    // repeat visits reuse the cached vendor chunk (React + Firebase change
    // far less often than app code). Measured before/after in the
    // scalability report (team/scalability-10k-report.md).
    // NOTE: manualChunks must NOT split the PWA service worker (src/sw.ts
    // is built separately by vite-plugin-pwa); these chunks cover the app
    // entry only.
    rollupOptions: {
      output: {
        ...(isSsrBuild
          ? {}
          : {
              manualChunks: {
                'vendor-react': ['react', 'react-dom', 'react-router-dom'],
                'vendor-firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
              },
            }),
      },
    },
  },
}));
