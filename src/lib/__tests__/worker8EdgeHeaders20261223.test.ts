// Worker8 audit (23 Dec 2026): _headers applies to static assets
// only, so Function-served page HTML carried no nosniff /
// Referrer-Policy / Permissions-Policy / COOP. withSecurityHeaders
// now sets the exact _headers values; /embed/:slug stays frameable
// and keeps camera/mic delegation possible (no Permissions-Policy).
// _headers also gains webmanifest no-cache, speedtest.bin
// no-store, and immutable design-tool fonts under /fonts/.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { withSecurityHeaders } from '../../../functions/[[path]].js';

const html = () =>
  new Response('<html><head><title>T</title></head><body>x</body></html>', {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });

describe('worker8 edge security headers', () => {
  it('page HTML carries the full _headers security set', async () => {
    const res = await withSecurityHeaders(html(), '/en/tools');
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('Referrer-Policy')).toBe(
      'strict-origin-when-cross-origin',
    );
    expect(res.headers.get('Permissions-Policy')).toBe(
      'camera=(self), microphone=(self), display-capture=(self), geolocation=(self), payment=(), usb=(), serial=()',
    );
    expect(res.headers.get('Cross-Origin-Opener-Policy')).toBe(
      'same-origin-allow-popups',
    );
    expect(res.headers.get('X-Frame-Options')).toBe('SAMEORIGIN');
  });

  it('redirects carry nosniff + referrer too', async () => {
    const res = await withSecurityHeaders(
      Response.redirect('https://eduvelto.com/en', 301),
      '/',
    );
    expect(res.status).toBe(301);
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('Referrer-Policy')).toBe(
      'strict-origin-when-cross-origin',
    );
  });

  it('/embed/:slug stays frameable, no Permissions-Policy/COOP', async () => {
    const res = await withSecurityHeaders(html(), '/embed/pdf-merger');
    expect(res.headers.get('X-Frame-Options')).toBeNull();
    expect(res.headers.get('Content-Security-Policy')).toBeNull();
    expect(res.headers.get('Permissions-Policy')).toBeNull();
    expect(res.headers.get('Cross-Origin-Opener-Policy')).toBeNull();
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
  });

  it('_headers covers webmanifest, speedtest.bin, /fonts/*.woff2', () => {
    const headers = readFileSync(
      fileURLToPath(new URL('../../../public/_headers', import.meta.url)),
      'utf8',
    );
    expect(headers).toContain('/*.webmanifest\n  Cache-Control: no-cache');
    expect(headers).toContain('/speedtest.bin\n  Cache-Control: no-store');
    expect(headers).toContain(
      '/fonts/*.woff2\n  Cache-Control: public, max-age=31536000, immutable',
    );
    // sw.js must stay no-store (never shadowed by a long-cache rule).
    expect(headers).toContain(
      '/sw.js\n  Cache-Control: no-cache, no-store, must-revalidate',
    );
  });
});
