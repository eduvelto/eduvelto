// Pages Function bare-route 301s (Day-2, M-AUDIT-2, 1 Dec 2026).
// Bare (locale-less) URLs of live sections must 301 to /bn/... instead
// of 404ing to search engines. Unknown bare paths must still 404, and
// isKnownRoute itself is untouched (bare paths stay "unknown" to the
// matcher — the redirect fires first).
import { describe, expect, it } from 'vitest';
import { isKnownRoute, onRequest } from '../../../functions/[[path]].js';

function mockContext(url: string) {
  return {
    request: {
      url,
      headers: { get: () => '' },
      cf: {},
    },
    env: {
      ASSETS: {
        fetch: async (u: URL) => {
          // Prerender lookup misses; SPA shell for the 404 branch.
          if (String(u).endsWith('/index.html')) {
            return new Response('<html>shell</html>', { status: 200 });
          }
          return new Response('not found', { status: 404 });
        },
      },
    },
  } as any;
}

describe('bare-route 301s (Day-2 M-AUDIT-2)', () => {
  it.each([
    ['/pricing', '/bn/pricing'],
    ['/pricing/', '/bn/pricing'],
    ['/question-paper-generator', '/bn/question-paper-generator'],
    ['/question-maker', '/bn/question-maker'],
    ['/omr-evaluator', '/bn/omr-evaluator'],
    ['/custom-paper', '/bn/custom-paper'],
    ['/sheet-builder', '/bn/sheet-builder'],
    ['/contribute', '/bn/contribute'],
    ['/my-orders', '/bn/my-orders'],
    ['/whatsapp', '/bn/whatsapp'],
    ['/store', '/bn/store'],
    ['/dictionary', '/bn/dictionary'],
    ['/dictionary/time', '/bn/dictionary/time'],
    ['/dictionary/academic-dictionary', '/bn/dictionary/academic-dictionary'],
    ['/english-course', '/bn/english-course'],
    ['/english-course/level-2', '/bn/english-course/level-2'],
    ['/english-course/level-1/exam', '/bn/english-course/level-1/exam'],
    ['/english-course/level-1/lesson/foo', '/bn/english-course/level-1/lesson/foo'],
    ['/smartboard', '/bn/smartboard'],
    ['/smartboard/abc123', '/bn/smartboard/abc123'],
    ['/guides/bcs-bangla-preparation', '/bn/guides/bcs-bangla-preparation'],
  ])('%s 301s to %s', async (bare, target) => {
    const res = await onRequest(mockContext(`https://eduvelto.com${bare}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(`https://eduvelto.com${target}`);
  });

  it('preserves the query string on the redirect', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/pricing?x=1'));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://eduvelto.com/bn/pricing?x=1');
  });

  it.each([
    '/dictionary/a/b/c',
    '/english-course/level-6',
    '/english-course/level-2/exam',
    '/english-course/level-1/lesson',
    '/guides/no-such-guide',
    '/asdfgh',
    '/pricingg',
  ])('%s still 404s (no redirect)', async (bare) => {
    const res = await onRequest(mockContext(`https://eduvelto.com${bare}`));
    expect(res.status).toBe(404);
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex');
  });

  it('does not redirect lang-prefixed routes', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/bn/pricing'));
    expect(res.status).toBe(200);
  });

  it('isKnownRoute is unchanged (bare paths stay unknown to the matcher)', () => {
    expect(isKnownRoute('/pricing')).toBe(false);
    expect(isKnownRoute('/dictionary')).toBe(false);
    expect(isKnownRoute('/bn/pricing')).toBe(true);
  });
});
