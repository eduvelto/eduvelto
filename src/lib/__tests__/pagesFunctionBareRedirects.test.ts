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
    // Day 3 routes (1 Dec 2026): grammar, certificate, level-2 exam +
    // level-2 lessons were live but missing from the matcher/redirects
    // — they served HTTP 404. Day 4 fixes the matcher; these cases pin it.
    ['/english-course/level-2/exam', '/bn/english-course/level-2/exam'],
    ['/english-course/grammar', '/bn/english-course/grammar'],
    ['/english-course/certificate', '/bn/english-course/certificate'],
    ['/english-course/level-1/lesson/foo', '/bn/english-course/level-1/lesson/foo'],
    ['/english-course/level-2/lesson/foo', '/bn/english-course/level-2/lesson/foo'],
    // Eduvelto Speak (1 Dec 2026): hub, unit/lesson/guidebook,
    // review + placement — bare URLs 301 to /bn/... like the rest
    // of the English course.
    ['/english-course/speak', '/bn/english-course/speak'],
    ['/english-course/speak/unit/greetings', '/bn/english-course/speak/unit/greetings'],
    ['/english-course/speak/lesson/greetings-1', '/bn/english-course/speak/lesson/greetings-1'],
    ['/english-course/speak/guidebook/greetings', '/bn/english-course/speak/guidebook/greetings'],
    ['/english-course/speak/review', '/bn/english-course/speak/review'],
    ['/english-course/speak/placement', '/bn/english-course/speak/placement'],
    // Eduvelto Speak Phase B (1 Dec 2026): daily, roleplay, shop,
    // games hub + 8 games — bare URLs 301 to /bn/... like the rest.
    ['/english-course/speak/daily', '/bn/english-course/speak/daily'],
    ['/english-course/speak/roleplay', '/bn/english-course/speak/roleplay'],
    ['/english-course/speak/shop', '/bn/english-course/speak/shop'],
    ['/english-course/speak/games', '/bn/english-course/speak/games'],
    // Spoken certificate (2 Dec 2026): exam + certificate pages —
    // bare URLs 301 to /bn/... like the rest of the English course.
    ['/english-course/speak/exam/greetings', '/bn/english-course/speak/exam/greetings'],
    ['/english-course/speak/certificate', '/bn/english-course/speak/certificate'],
    ['/english-course/speak/games/word-matching', '/bn/english-course/speak/games/word-matching'],
    ['/english-course/speak/games/spelling', '/bn/english-course/speak/games/spelling'],
    ['/english-course/speak/games/sentence-builder', '/bn/english-course/speak/games/sentence-builder'],
    ['/english-course/speak/games/listen-choose', '/bn/english-course/speak/games/listen-choose'],
    ['/english-course/speak/games/knowledge-quest', '/bn/english-course/speak/games/knowledge-quest'],
    ['/english-course/speak/games/word-catch', '/bn/english-course/speak/games/word-catch'],
    ['/english-course/speak/games/speed-quiz', '/bn/english-course/speak/games/speed-quiz'],
    ['/english-course/speak/games/adventure-path', '/bn/english-course/speak/games/adventure-path'],
    // Day 4 (1 Dec 2026): Verified Answers Hub + known answer slugs.
    ['/verified-answers', '/bn/verified-answers'],
    ['/verified-answers/bcs-preliminary-pattern', '/bn/verified-answers/bcs-preliminary-pattern'],
    // Eduvelto News (2 Dec 2026): hub + known story slugs.
    ['/news', '/bn/news'],
    ['/news/hsc-supplementary-exams-begin-2026', '/bn/news/hsc-supplementary-exams-begin-2026'],
    ['/news/medical-admission-test-18-december-2026', '/bn/news/medical-admission-test-18-december-2026'],
    // Eduvelto Sports (2 Dec 2026): hub + match pages.
    ['/sports', '/bn/sports'],
    ['/sports/match/cricket/2627153', '/bn/sports/match/cricket/2627153'],
    ['/sports/match/soccer/2426842', '/bn/sports/match/soccer/2426842'],
    // Eduvelto Games (2 Dec 2026): hub + Wordle + Circle + Life + 2048 + Sudoku + Reaction + Math Duel.
    ['/games', '/bn/games'],
    ['/games/wordle', '/bn/games/wordle'],
    ['/games/circle', '/bn/games/circle'],
    ['/games/amar-jibon', '/bn/games/amar-jibon'],
    ['/games/2048', '/bn/games/2048'],
    ['/games/sudoku', '/bn/games/sudoku'],
    ['/games/reaction', '/bn/games/reaction'],
    ['/games/math-duel', '/bn/games/math-duel'],
    ['/games/suika', '/bn/games/suika'],
    ['/games/password-game', '/bn/games/password-game'],
    ['/games/higher-or-lower', '/bn/games/higher-or-lower'],
    ['/games/map-pin', '/bn/games/map-pin'],
    ['/games/runner', '/bn/games/runner'],
    ['/games/color-blind', '/bn/games/color-blind'],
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
    '/english-course/level-1/lesson',
    '/english-course/level-2/picture-description',
    '/english-course/speak/nope',
    '/english-course/speak/games/no-such-game',
    '/english-course/speak/unit',
    '/english-course/speak/lesson',
    '/english-course/speak/guidebook',
    '/verified-answers/no-such-answer',
    '/verified-answers/a/b',
    '/news/no-such-story',
    '/news/a/b',
    '/sports/match/tennis/1',
    '/sports/match/soccer',
    '/sports/a/b',
    '/games/nope',
    '/games/wordle/x',
    '/games/circle/extra',
    '/games/a/b',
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

  it('isKnownRoute covers the Day-3 English-course routes (no more HTTP 404)', () => {
    expect(isKnownRoute('/bn/english-course/grammar')).toBe(true);
    expect(isKnownRoute('/bn/english-course/certificate')).toBe(true);
    expect(isKnownRoute('/bn/english-course/level-2/exam')).toBe(true);
    expect(isKnownRoute('/bn/english-course/level-2/lesson/ordering-food')).toBe(true);
    expect(isKnownRoute('/bn/english-course/level-5/lesson/foo')).toBe(true);
    expect(isKnownRoute('/bn/english-course/level-6')).toBe(false);
    expect(isKnownRoute('/bn/english-course/level-6/exam')).toBe(false);
    expect(isKnownRoute('/bn/english-course/level-2/picture-description')).toBe(false);
  });

  it('isKnownRoute covers the Day-4 Verified Answers routes', () => {
    expect(isKnownRoute('/bn/verified-answers')).toBe(true);
    expect(isKnownRoute('/bn/verified-answers/bcs-preliminary-pattern')).toBe(true);
    expect(isKnownRoute('/bn/verified-answers/hsc-gpa-calculation')).toBe(true);
    expect(isKnownRoute('/bn/verified-answers/no-such-answer')).toBe(false);
    expect(isKnownRoute('/bn/verified-answers/a/b')).toBe(false);
  });

  it('isKnownRoute covers the Eduvelto News routes (2 Dec 2026)', () => {
    expect(isKnownRoute('/bn/news')).toBe(true);
    expect(isKnownRoute('/en/news')).toBe(true);
    expect(isKnownRoute('/bn/news/hsc-supplementary-exams-begin-2026')).toBe(true);
    expect(isKnownRoute('/bn/news/pisa-2025-east-asia-leads-global-scores-fall')).toBe(true);
    expect(isKnownRoute('/bn/news/no-such-story')).toBe(false);
    expect(isKnownRoute('/bn/news/a/b')).toBe(false);
    expect(isKnownRoute('/news')).toBe(false);
  });

  it('isKnownRoute covers the Eduvelto Sports routes (2 Dec 2026)', () => {
    expect(isKnownRoute('/bn/sports')).toBe(true);
    expect(isKnownRoute('/en/sports')).toBe(true);
    expect(isKnownRoute('/bn/sports/match/soccer/2426842')).toBe(true);
    expect(isKnownRoute('/bn/sports/match/cricket/2627153')).toBe(true);
    expect(isKnownRoute('/bn/sports/match/tennis/1')).toBe(false);
    expect(isKnownRoute('/bn/sports/match/soccer')).toBe(false);
    expect(isKnownRoute('/bn/sports/a/b')).toBe(false);
    expect(isKnownRoute('/sports')).toBe(false);
  });
});

describe('removed English Course levels 301 to the hub (AdSense fix, 1 Dec 2026)', () => {
  it.each([
    ['/english-course/level-3', '/english-course'],
    ['/bn/english-course/level-3', '/bn/english-course'],
    ['/en/english-course/level-3', '/en/english-course'],
    ['/english-course/level-4', '/english-course'],
    ['/bn/english-course/level-4', '/bn/english-course'],
    ['/en/english-course/level-4', '/en/english-course'],
    ['/english-course/level-5', '/english-course'],
    ['/bn/english-course/level-5', '/bn/english-course'],
    ['/en/english-course/level-5', '/en/english-course'],
  ])('%s 301s to %s', async (from, target) => {
    const res = await onRequest(mockContext(`https://eduvelto.com${from}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(`https://eduvelto.com${target}`);
  });

  it('preserves the query string on the level redirect', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/bn/english-course/level-3?x=1'));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://eduvelto.com/bn/english-course?x=1');
  });
});

describe('removed /games/life 301s to /games/amar-jibon (life-sim rebuild, 2 Dec 2026)', () => {
  it.each([
    ['/games/life', '/bn/games/amar-jibon'],
    ['/bn/games/life', '/bn/games/amar-jibon'],
    ['/en/games/life', '/en/games/amar-jibon'],
  ])('%s 301s to %s', async (from, target) => {
    const res = await onRequest(mockContext(`https://eduvelto.com${from}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(`https://eduvelto.com${target}`);
  });

  it('preserves the query string on the life redirect', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/bn/games/life?x=1'));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://eduvelto.com/bn/games/amar-jibon?x=1');
  });
});
