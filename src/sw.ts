/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import { ExpirationPlugin } from 'workbox-expiration';
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies';

declare const self: ServiceWorkerGlobalScope;

// Take over as soon as the new worker is installed (same behaviour as the
// previous generated worker: skipWaiting + clientsClaim).
self.skipWaiting();
clientsClaim();

// 12 Dec 2026 stale-chunk fix: the v1 runtime cache could hold the SPA
// shell HTML stored under a deleted chunk's URL (Pages' fallback
// answered missing /assets/*.js with 200 text/html, and CacheFirst
// cached it for 30 days — the page then failed forever on that chunk).
// Delete the poisoned v1 cache on activation; v2 below refuses to
// cache HTML responses for asset requests at all.
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.delete('eduvelto-assets-v1'));
});

// Precache the app shell + the branded offline page.
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// Runtime cache for hashed build assets (11 Dec 2026, admin-speed
// fix). The precache used to hold EVERY js/css/png (1,139 files,
// ~48 MB), so each deploy made phones re-download megabytes in the
// background while the owner was trying to use the admin. Asset
// filenames carry a content hash — a URL's bytes never change — so
// CacheFirst is safe: a chunk downloads once, when a page actually
// needs it, then serves from cache. Expiration bounds the cache so
// old-deploy chunks cannot grow it without limit.
registerRoute(
  ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/assets/'),
  new CacheFirst({
    cacheName: 'eduvelto-assets-v2',
    plugins: [
      {
        // Never cache an HTML response under an asset URL (12 Dec 2026):
        // that is the SPA fallback answering for a deleted chunk, not a
        // real asset. Returning null skips the cache write.
        cacheWillUpdate: async ({ response }) => {
          const type = response.headers.get('content-type') ?? '';
          return type.includes('text/html') ? null : response;
        },
      },
      new ExpirationPlugin({
        maxEntries: 400,
        maxAgeSeconds: 60 * 60 * 24 * 30,
        purgeOnQuotaError: true,
      }),
    ],
  }),
);

// Same-origin images outside /assets (hero, logos): serve cached
// instantly, refresh in the background.
registerRoute(
  ({ request, url, sameOrigin }) =>
    sameOrigin && request.destination === 'image' && !url.pathname.startsWith('/assets/'),
  new StaleWhileRevalidate({
    cacheName: 'eduvelto-images-v1',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 60 * 60 * 24 * 30,
        purgeOnQuotaError: true,
      }),
    ],
  }),
);

// Deep-link navigation — BUG FIX (21 Nov 2026):
// The previous generateSW config used `navigateFallback: '/offline.html'`.
// Workbox implements that as `registerRoute(new NavigationRoute(
// createHandlerBoundToURL('/offline.html')))`, and createHandlerBoundToURL
// serves the precached page straight from cache — it NEVER tries the
// network, and with no allowlist/denylist the route matches EVERY
// navigation. So every hard load / refresh of any route (/health,
// /health/medicines, /library, ...) showed the offline page even while
// online. (Only the very first load of / worked, because the worker was
// not controlling the page yet.)
//
// Correct behaviour: try the network FIRST. Firebase Hosting rewrites
// every route to /index.html, so a hard load of a deep link returns the
// app shell and client-side routing renders the page. The branded offline
// page is served ONLY when the network request actually fails — i.e. the
// user is genuinely offline.
registerRoute(
  new NavigationRoute(async ({ request }) => {
    try {
      return await fetch(request);
    } catch (error) {
      return (await matchPrecache('/offline.html')) ?? Response.error();
    }
  }),
);
