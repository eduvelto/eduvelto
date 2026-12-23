// Pages Function bare-route 301s (Day-2, M-AUDIT-2, 1 Dec 2026).
// Bare (locale-less) URLs of live sections must 301 to /en/... (English default, 17 Dec 2026; a stored-language cookie wins) instead
// of 404ing to search engines. Unknown bare paths must still 404, and
// isKnownRoute itself is untouched (bare paths stay "unknown" to the
// matcher — the redirect fires first).
import { describe, expect, it } from 'vitest';
import { __resetDictionaryCacheForTests, isKnownRoute, onRequest } from '../../../functions/[[path]].js';
import { PRACTICE_GROUPS } from '../practiceGroupSeo';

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
    ['/pricing', '/en/pricing'],
    ['/pricing/', '/en/pricing'],
    ['/question-paper-generator', '/en/question-paper-generator'],
    ['/question-maker', '/en/question-maker'],
    ['/omr-evaluator', '/en/omr-evaluator'],
    ['/custom-paper', '/en/custom-paper'],
    ['/sheet-builder', '/en/sheet-builder'],
    ['/contribute', '/en/contribute'],
    ['/my-orders', '/en/my-orders'],
    ['/whatsapp', '/en/whatsapp'],
    ['/store', '/en/store'],
    ['/dictionary', '/en/dictionary'],
    ['/dictionary/time', '/en/dictionary/time'],
    ['/dictionary/academic-dictionary', '/en/dictionary/academic-dictionary'],
    ['/english-course', '/en/english-course'],
    // Batch 6 (3 Dec 2026): the Academy is deleted — its bare URLs
    // 301 to the course hub (TOOL_REDIRECTS), not to /bn/... .
    ['/english-course/level-2', '/en/english-course'],
    ['/english-course/level-1/exam', '/en/english-course'],
    // Day 3 routes (1 Dec 2026): grammar, certificate, level-2 exam +
    // level-2 lessons were live but missing from the matcher/redirects
    // — they served HTTP 404. Day 4 fixes the matcher; these cases pin it.
    ['/english-course/level-2/exam', '/en/english-course'],
    ['/english-course/grammar', '/en/english-course'],
    ['/english-course/certificate', '/en/english-course'],
    // Batch 6: Academy lesson routes 301 to their matching Speak unit.
    ['/english-course/level-1/lesson/greetings', '/en/english-course/speak/unit/greetings'],
    ['/english-course/level-2/lesson/present-continuous', '/en/english-course/speak/unit/present-continuous'],
    // F3 (8 Dec 2026): the 11 LegacyRedirect families serve 200 +
    // shell at bare URLs without this branch — every bare path under
    // them now 301s to /en/... (English default)
    ['/jobs/bcs', '/en/jobs/bcs'],
    ['/tools/weather', '/en/tools/weather'],
    ['/learn/bcs-english-tense', '/en/learn/bcs-english-tense'],
    // Class pages removed (owner order 22 Dec 2026): bare class /
    // class-wise practice URLs 301 to admissions, single hop.
    ['/class', '/en/admissions'],
    ['/class/class-6-8', '/en/admissions'],
    ['/class/hsc/books', '/en/admissions'],
    ['/learn/practice', '/en/admissions'],
    ['/learn/practice/class-9/math', '/en/admissions'],
    ['/bn/class', '/bn/admissions'],
    ['/bn/class/madrasa/subjects/arabic', '/bn/admissions'],
    ['/en/class/technical', '/en/admissions'],
    ['/bn/learn/practice/class-11/physics/ch-1', '/bn/admissions'],
    ['/hi/class/hsc', '/en/admissions'],
    ['/admissions', '/en/admissions'],
    ['/opportunities', '/en/opportunities'],
    ['/library', '/en/library'],
    ['/books', '/en/books'],
    ['/health', '/en/health'],
    ['/life', '/en/life'],
    ['/english-course/level-2/lesson/future-plans', '/en/english-course/speak/unit/plans-and-future'],
    ['/english-course/level-1/lesson/alphabet-sounds', '/en/english-course/speak/unit/alphabet-sounds'],
    // Batch 6: unknown Academy lesson slugs 404 (see the 404 list below).
    // Eduvelto Speak (1 Dec 2026): hub, unit/lesson/guidebook,
    // review + placement — bare URLs 301 to /bn/... like the rest
    // of the English course.
    ['/english-course/speak', '/en/english-course'],
    ['/english-course/speak/unit/greetings', '/en/english-course/speak/unit/greetings'],
    // Batch 6 (3 Dec 2026): new-unit bare URLs 301 to /bn/... .
    ['/english-course/speak/unit/alphabet-sounds', '/en/english-course/speak/unit/alphabet-sounds'],
    ['/english-course/speak/lesson/alphabet-sounds-1', '/en/english-course/speak/lesson/alphabet-sounds-1'],
    ['/english-course/speak/guidebook/articles', '/en/english-course/speak/guidebook/articles'],
    ['/english-course/speak/exam/short-story', '/en/english-course/speak/exam/short-story'],
    ['/english-course/speak/lesson/greetings-1', '/en/english-course/speak/lesson/greetings-1'],
    ['/english-course/speak/guidebook/greetings', '/en/english-course/speak/guidebook/greetings'],
    ['/english-course/speak/review', '/en/english-course/speak/review'],
    ['/english-course/speak/placement', '/en/english-course/speak/placement'],
    // Eduvelto Speak Phase B (1 Dec 2026): daily, roleplay, shop,
    // games hub + 8 games — bare URLs 301 to /bn/... like the rest.
    ['/english-course/speak/daily', '/en/english-course/speak/daily'],
    ['/english-course/speak/roleplay', '/en/english-course/speak/roleplay'],
    ['/english-course/speak/shop', '/en/english-course/speak/shop'],
    ['/english-course/speak/games', '/en/english-course/speak/games'],
    // Spoken certificate (2 Dec 2026): exam + certificate pages —
    // bare URLs 301 to /bn/... like the rest of the English course.
    ['/english-course/speak/exam/greetings', '/en/english-course/speak/exam/greetings'],
    ['/english-course/speak/certificate', '/en/english-course/speak/certificate'],
    ['/english-course/speak/games/word-matching', '/en/english-course/speak/games/word-matching'],
    ['/english-course/speak/games/spelling', '/en/english-course/speak/games/spelling'],
    ['/english-course/speak/games/sentence-builder', '/en/english-course/speak/games/sentence-builder'],
    ['/english-course/speak/games/listen-choose', '/en/english-course/speak/games/listen-choose'],
    ['/english-course/speak/games/knowledge-quest', '/en/english-course/speak/games/knowledge-quest'],
    ['/english-course/speak/games/word-catch', '/en/english-course/speak/games/word-catch'],
    ['/english-course/speak/games/speed-quiz', '/en/english-course/speak/games/speed-quiz'],
    ['/english-course/speak/games/adventure-path', '/en/english-course/speak/games/adventure-path'],
    // Day 4 (1 Dec 2026): Verified Answers Hub + known answer slugs.
    ['/answers', '/en/answers'],
    // 19 Dec 2026 owner decision: old Verified Answers URLs 301 to /answers.
    ['/verified-answers', '/en/answers'],
    ['/bn/verified-answers', '/bn/answers'],
    ['/en/verified-answers/bcs-preliminary-pattern', '/en/answers/bcs-preliminary-pattern'],
    // Duplicate news pairs consolidated (19 Dec 2026).
    ['/bn/news/government-school-admission-applications-close-lottery-2027', '/bn/news/government-school-admission-2027'],
    ['/en/news/sadharan-bima-recruitment-199-posts-2026', '/en/news/sadharan-bima-corporation-recruitment-2026'],
    ['/answers/bcs-preliminary-pattern', '/en/answers/bcs-preliminary-pattern'],
    // Eduvelto News (2 Dec 2026): hub + known story slugs.
    ['/news', '/en/news'],
    ['/news/hsc-supplementary-exams-begin-2026', '/en/news/hsc-supplementary-exams-begin-2026'],
    ['/news/medical-admission-test-18-december-2026', '/en/news/medical-admission-test-18-december-2026'],
    // Bangladesh Services hub (3 Dec 2026): hub + known guide slugs.
    ['/services', '/en/services'],
    ['/services/nid-correction', '/en/services/nid-correction'],
    ['/services/e-passport-guide', '/en/services/e-passport-guide'],
    // Eduvelto Sports (2 Dec 2026): hub + match pages.
    ['/sports', '/en/sports'],
    ['/sports/match/cricket/2627153', '/en/sports/match/cricket/2627153'],
    ['/sports/match/soccer/2426842', '/en/sports/match/soccer/2426842'],
    // Eduvelto Games (2 Dec 2026): hub + Wordle + Life + 2048 + Sudoku + Reaction + Math Duel.
    ['/games', '/en/games'],
    ['/games/wordle', '/en/games/wordle'],
    ['/games/amar-jibon', '/en/games/amar-jibon'],
    ['/games/2048', '/en/games/2048'],
    ['/games/sudoku', '/en/games/sudoku'],
    ['/games/reaction', '/en/games/reaction'],
    ['/games/math-duel', '/en/games/math-duel'],
    ['/games/suika', '/en/games/suika'],
    ['/games/password-game', '/en/games/password-game'],
    ['/games/higher-or-lower', '/en/games/higher-or-lower'],
    ['/games/map-pin', '/en/games/map-pin'],
    ['/games/runner', '/en/games/runner'],
    ['/games/color-blind', '/en/games/color-blind'],
    ['/smartboard', '/en/smartboard'],
    ['/smartboard/abc123', '/en/smartboard/abc123'],
    ['/guides/bcs-bangla-preparation', '/en/guides/bcs-bangla-preparation'],
    // Phase 1 links fix (15 Dec 2026): footer policy pages + store/convert subpaths 404ed bare.
    ['/faq', '/en/faq'],
    ['/accessibility', '/en/accessibility'],
    ['/copyright-policy', '/en/copyright-policy'],
    // AdSense Phase 3 (19 Dec 2026): bare trust URLs served the
    // homepage prerender with 200 (client-side redirect only).
    ['/about', '/en/about'],
    ['/contact', '/en/contact'],
    ['/privacy-policy', '/en/privacy-policy'],
    ['/terms', '/en/terms'],
    ['/editorial-policy', '/en/editorial-policy'],
    ['/founder', '/en/founder'],
    ['/content-accuracy', '/en/content-accuracy'],
    ['/disclaimer', '/en/disclaimer'],
    ['/certificate-policy', '/en/certificate-policy'],
    // AdSense bare-route sweep (19 Dec 2026): remaining legacy
    // single-segment routes + aliases (langRouting.ts mirror).
    ['/support', '/en/support'],
    ['/suggestions', '/en/suggestions'],
    ['/study', '/en/study'],
    ['/why-eduvelto', '/en/why-eduvelto'],
    ['/install', '/en/install'],
    ['/ai-teacher', '/en/ai-teacher'],
    ['/ai-assistant', '/en/ai-assistant'],
    ['/skills', '/en/skills'],
    ['/search', '/en/search'],
    ['/guides', '/en/guides'],
    ['/bcs', '/en/jobs/bcs'],
    ['/bank', '/en/jobs/bank'],
    ['/primary', '/en/jobs/primary-teacher'],
    ['/ntrca', '/en/jobs/ntrca'],
    ['/admission', '/en/admissions'],
    ['/privacy', '/en/privacy-policy'],
    ['/bn/convert', '/bn/tools/unit-converter'],
    ['/en/convert', '/en/tools/unit-converter'],
    ['/store/medical-last-minute-note', '/en/store/medical-last-minute-note'],
    ['/store/bcs-preliminary-question-bank', '/en/store/bcs-preliminary-question-bank'],
    // Alias consolidation (16 Dec 2026): legacy hub URLs 301 to canonical tools.
    ['/jobs/grade-11-20/typing', '/en/tools/typing-speed-test'],
    ['/bn/jobs/grade-11-20/typing', '/bn/tools/typing-speed-test'],
    ['/en/jobs/grade-11-20/typing', '/en/tools/typing-speed-test'],
    ['/opportunities/cv-builder', '/en/tools/cv-builder'],
    ['/bn/opportunities/cv-builder', '/bn/tools/cv-builder'],
    ['/en/opportunities/cv-builder', '/en/tools/cv-builder'],
  ])('%s 301s to %s', async (bare, target) => {
    const res = await onRequest(mockContext(`https://eduvelto.com${bare}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(`https://eduvelto.com${target}`);
  });

  it('preserves the query string on the redirect', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/pricing?x=1'));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://eduvelto.com/en/pricing?x=1');
  });

  it.each([
    '/dictionary/a/b/c',
    '/english-course/level-6',
    '/english-course/level-1/lesson/foo',
    '/english-course/level-2/lesson/foo',
    '/english-course/level-2/picture-description',
    '/english-course/speak/nope',
    '/english-course/speak/games/no-such-game',
    '/english-course/speak/unit',
    '/english-course/speak/lesson',
    '/english-course/speak/guidebook',
    '/answers/no-such-answer',
    '/answers/a/b',
    '/news/no-such-story',
    '/news/a/b',
    '/services/no-such-service',
    '/services/a/b',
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
    expect(isKnownRoute('/bn/opportunities/cv-builder')).toBe(false);
    expect(isKnownRoute('/en/opportunities/cv-builder')).toBe(false);
    expect(isKnownRoute('/bn/jobs/grade-11-20/typing')).toBe(false);
    expect(isKnownRoute('/bn/tools/typing-speed-test')).toBe(true);
    expect(isKnownRoute('/bn/tools/cv-builder')).toBe(true);
    expect(isKnownRoute('/bn/tools/cover-letter-builder')).toBe(true);
    expect(isKnownRoute('/bn/tools/unit-converter')).toBe(true);
    expect(isKnownRoute('/bn/life/converters')).toBe(true);
  });

  it('isKnownRoute covers the policy pages (12 Dec 2026 SEO audit: prerendered + sitemapped, were 404ing)', () => {
    for (const lang of ['bn', 'en']) {
      expect(isKnownRoute(`/${lang}/copyright-policy`)).toBe(true);
      expect(isKnownRoute(`/${lang}/faq`)).toBe(true);
      expect(isKnownRoute(`/${lang}/accessibility`)).toBe(true);
    }
  });

  it('isKnownRoute covers the Batch 6 English-course routes (Academy gone, Speak only)', () => {
    // Deleted Academy routes are NOT known to the matcher — they 301
    // via TOOL_REDIRECTS before the matcher runs, so they must never
    // serve the shell.
    expect(isKnownRoute('/bn/english-course/grammar')).toBe(false);
    expect(isKnownRoute('/bn/english-course/certificate')).toBe(false);
    expect(isKnownRoute('/bn/english-course/level-1')).toBe(false);
    expect(isKnownRoute('/bn/english-course/level-2')).toBe(false);
    expect(isKnownRoute('/bn/english-course/level-2/exam')).toBe(false);
    expect(isKnownRoute('/bn/english-course/level-2/lesson/ordering-food')).toBe(false);
    expect(isKnownRoute('/bn/english-course/level-5/lesson/foo')).toBe(false);
    expect(isKnownRoute('/bn/english-course/speak')).toBe(false);
    // Levels 3–5 stay known on purpose (they 301 to the hub).
    expect(isKnownRoute('/bn/english-course/level-3')).toBe(true);
    expect(isKnownRoute('/bn/english-course/level-4')).toBe(true);
    expect(isKnownRoute('/bn/english-course/level-5')).toBe(true);
    // New Speak routes are known.
    expect(isKnownRoute('/bn/english-course/speak/unit/alphabet-sounds')).toBe(true);
    expect(isKnownRoute('/bn/english-course/speak/lesson/alphabet-sounds-1')).toBe(true);
    expect(isKnownRoute('/bn/english-course/speak/guidebook/articles')).toBe(true);
    expect(isKnownRoute('/bn/english-course/speak/exam/short-story')).toBe(true);
    expect(isKnownRoute('/bn/english-course/level-6')).toBe(false);
    expect(isKnownRoute('/bn/english-course/level-6/exam')).toBe(false);
    expect(isKnownRoute('/bn/english-course/level-2/picture-description')).toBe(false);
  });

  it('isKnownRoute covers the Day-4 Verified Answers routes', () => {
    expect(isKnownRoute('/bn/answers')).toBe(true);
    expect(isKnownRoute('/bn/answers/bcs-preliminary-pattern')).toBe(true);
    expect(isKnownRoute('/bn/answers/hsc-gpa-calculation')).toBe(true);
    expect(isKnownRoute('/bn/answers/no-such-answer')).toBe(false);
    expect(isKnownRoute('/bn/answers/a/b')).toBe(false);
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

  it('isKnownRoute covers the Bangladesh Services hub routes (3 Dec 2026)', () => {
    expect(isKnownRoute('/bn/services')).toBe(true);
    expect(isKnownRoute('/en/services')).toBe(true);
    expect(isKnownRoute('/bn/services/nid-correction')).toBe(true);
    expect(isKnownRoute('/bn/services/e-passport-guide')).toBe(true);
    expect(isKnownRoute('/bn/services/no-such-service')).toBe(false);
    expect(isKnownRoute('/bn/services/a/b')).toBe(false);
    expect(isKnownRoute('/services')).toBe(false);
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

  it('isKnownRoute covers the Eduvelto app routes (10 Dec 2026)', () => {
    expect(isKnownRoute('/app')).toBe(true);
    expect(isKnownRoute('/app/scanner')).toBe(true);
    expect(isKnownRoute('/app/dictionary')).toBe(true);
    expect(isKnownRoute('/app/tools')).toBe(true);
    expect(isKnownRoute('/app/tools/merge-pdf')).toBe(true);
    expect(isKnownRoute('/app/files')).toBe(true);
    expect(isKnownRoute('/app/studio')).toBe(true);
    expect(isKnownRoute('/app/ai-art')).toBe(true);
    expect(isKnownRoute('/appx')).toBe(false);
    expect(isKnownRoute('/application')).toBe(false);
  });
});

describe('removed English Course levels 301 to the hub (AdSense fix, 1 Dec 2026)', () => {
  it.each([
    ['/english-course/level-3', '/en/english-course'],
    ['/bn/english-course/level-3', '/bn/english-course'],
    ['/en/english-course/level-3', '/en/english-course'],
    ['/english-course/level-4', '/en/english-course'],
    ['/bn/english-course/level-4', '/bn/english-course'],
    ['/en/english-course/level-4', '/en/english-course'],
    ['/english-course/level-5', '/en/english-course'],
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
    ['/games/life', '/en/games/amar-jibon'],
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

describe('removed /games/circle 301s to /games/perfect-circle (duplicate removal, 7 Dec 2026)', () => {
  it.each([
    ['/games/circle', '/en/games/perfect-circle'],
    ['/bn/games/circle', '/bn/games/perfect-circle'],
    ['/en/games/circle', '/en/games/perfect-circle'],
  ])('%s 301s to %s', async (from, target) => {
    const res = await onRequest(mockContext(`https://eduvelto.com${from}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(`https://eduvelto.com${target}`);
  });

  it('preserves the query string on the circle redirect', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/bn/games/circle?x=1'));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://eduvelto.com/bn/games/perfect-circle?x=1');
  });
});

describe('old /privacy 301s to the canonical /privacy-policy (policy build, 5 Dec 2026)', () => {
  // Before this, /privacy returned HTTP 200 with the SPA shell and
  // only redirected client-side, so both URLs looked live to crawlers.
  it.each([
    ['/privacy', '/en/privacy-policy'],
    ['/bn/privacy', '/bn/privacy-policy'],
    ['/en/privacy', '/en/privacy-policy'],
  ])('%s 301s to %s', async (from, target) => {
    const res = await onRequest(mockContext(`https://eduvelto.com${from}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(`https://eduvelto.com${target}`);
  });

  it('preserves the query string on the privacy redirect', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/privacy?x=1'));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://eduvelto.com/en/privacy-policy?x=1');
  });
});

describe('practice-group pages — matcher parity (Question SEO Phase B, 4 Dec 2026)', () => {
  it('every table group is a known route (bn + en)', () => {
    for (const g of PRACTICE_GROUPS) {
      const hub = g.bank === 'job' ? 'jobs' : 'admissions';
      expect(isKnownRoute(`/bn/${hub}/practice-drafts/${g.slug}`)).toBe(true);
      expect(isKnownRoute(`/en/${hub}/practice-drafts/${g.slug}`)).toBe(true);
    }
  });

  it('unknown group slugs — and a slug from the other bank — are unknown', () => {
    expect(isKnownRoute('/bn/jobs/practice-drafts/no-such-group')).toBe(false);
    expect(isKnownRoute('/bn/admissions/practice-drafts/no-such-group')).toBe(false);
    expect(isKnownRoute('/bn/admissions/practice-drafts/job-bcs-bangla')).toBe(false);
    expect(isKnownRoute('/bn/jobs/practice-drafts/admission-du-bangla')).toBe(false);
    // The hubs themselves stay known.
    expect(isKnownRoute('/bn/jobs/practice-drafts')).toBe(true);
    expect(isKnownRoute('/bn/admissions/practice-drafts')).toBe(true);
  });

  it('an unknown group URL serves 404 + noindex, not the shell', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/bn/jobs/practice-drafts/no-such-group'));
    expect(res.status).toBe(404);
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex');
  });

  it('a known group URL serves its prerender file, not the shell', async () => {
    const prerenderBody = '<html>prerendered group page</html>';
    const ctx = {
      request: { url: 'https://eduvelto.com/bn/jobs/practice-drafts/job-bcs-bangla', headers: { get: () => '' }, cf: {} },
      env: {
        ASSETS: {
          fetch: async (u: URL) => {
            if (String(u).endsWith('/jobs/practice-drafts/job-bcs-bangla/index.html')) {
              return new Response(prerenderBody, { status: 200 });
            }
            if (String(u).endsWith('/index.html')) {
              return new Response('<html>shell</html>', { status: 200 });
            }
            return new Response('not found', { status: 404 });
          },
        },
      },
    } as any;
    const res = await onRequest(ctx);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe(prerenderBody);
  });

  it('the generic jobs/admissions fall-throughs still work', () => {
    expect(isKnownRoute('/bn/jobs/bcs/mocks')).toBe(true);
    expect(isKnownRoute('/bn/jobs/bcs')).toBe(true);
    expect(isKnownRoute('/bn/admissions/du/ka')).toBe(true);
    expect(isKnownRoute('/bn/admissions/national-university/science')).toBe(true);
  });
});

describe('short links /s/<code> 301 to the static map (mission, 8 Dec 2026)', () => {
  // The map lives in public/short-links.json; the mock serves the same
  // 14 codes so the branch is exercised without a live asset fetch.
  const SHORT_MAP: Record<string, string> = {
    about: '/en/about',
    admission: '/en/admissions',
    answers: '/en/answers',
    cert: '/en/tools/testimonial-certificate-maker',
    contact: '/en/contact',
    dict: '/en/dictionary',
    install: '/en/install',
    jobs: '/en/jobs',
    library: '/en/library',
    news: '/en/news',
    qp: '/en/question-paper-generator',
    speak: '/en/speak',
    store: '/en/store',
    tools: '/en/tools',
  };
  function shortMockContext(url: string) {
    return {
      request: { url, headers: { get: () => '' }, cf: {} },
      env: {
        ASSETS: {
          fetch: async (u: URL) => {
            if (String(u).endsWith('/short-links.json')) {
              return new Response(JSON.stringify(SHORT_MAP), { status: 200 });
            }
            if (String(u).endsWith('/index.html')) {
              return new Response('<html>shell</html>', { status: 200 });
            }
            return new Response('not found', { status: 404 });
          },
        },
      },
    } as any;
  }
  it.each([
    ['/s/tools', '/en/tools'],
    ['/s/admission', '/en/admissions'],
    ['/s/qp', '/en/question-paper-generator'],
    ['/s/cert', '/en/tools/testimonial-certificate-maker'],
  ])('%s 301s to %s', async (from, target) => {
    const res = await onRequest(shortMockContext(`https://eduvelto.com${from}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(target);
  });

  it('unknown code falls through to the 404 branch', async () => {
    const res = await onRequest(shortMockContext('https://eduvelto.com/s/unknown-code'));
    expect(res.status).toBe(404);
  });

  it('/s/ with no code 404s', async () => {
    const res = await onRequest(shortMockContext('https://eduvelto.com/s/'));
    expect(res.status).toBe(404);
  });

  it('multi-segment /s/a/b 404s', async () => {
    const res = await onRequest(shortMockContext('https://eduvelto.com/s/a/b'));
    expect(res.status).toBe(404);
  });

  it('/s/<code> is NOT a known route (no SPA shell with 200)', () => {
    expect(isKnownRoute('/s/tools')).toBe(false);
    expect(isKnownRoute('/s/qp')).toBe(false);
  });
});

describe('trailing-slash duplicates 301 to the clean path (F6, 8 Dec 2026)', () => {
  it.each([
    ['/bn/tools/weather/', '/bn/tools/weather'],
    ['/bn/dictionary/abandon/', '/bn/dictionary/abandon'],
    ['/bn/jobs/bcs/', '/bn/jobs/bcs'],
  ])('%s 301s to %s', async (from, target) => {
    const res = await onRequest(mockContext(`https://eduvelto.com${from}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(`https://eduvelto.com${target}`);
  });

  it('preserves the query string on the trailing-slash redirect', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/bn/tools/weather/?x=1'));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://eduvelto.com/bn/tools/weather?x=1');
  });

  // 19 Dec 2026 (checklist P2): bare known routes and duplicate-
  // slash forms were 200 duplicates / 2-hop chains. All must land
  // on the final canonical URL in ONE 301.
  it.each([
    ['/founder/', '/en/founder'],
    ['/login/', '/login'],
    ['/about/', '/en/about'],
    ['/bn//tools/weather', '/bn/tools/weather'],
    ['/bn/tools/weather//', '/bn/tools/weather'],
    ['/bn//', '/bn'],
    // Bare variant whose final target is lang-prefixed: single hop,
    // never /tools//weather -> /tools/weather -> /en/tools/weather.
    ['/tools//weather', '/en/tools/weather'],
    ['/tools/weather/', '/en/tools/weather'],
  ])('variant %s 301s in one hop to %s', async (from, target) => {
    const res = await onRequest(mockContext(`https://eduvelto.com${from}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(`https://eduvelto.com${target}`);
  });

  it('unknown bare variant still 404s, not 301s', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/foobar-xyz/'));
    expect(res.status).toBe(404);
  });

  // Lane E (21 Dec 2026): remaining double-slash gaps — root,
  // duplicate-host chain, asset spellings, unknown lang-prefixed.
  it('duplicate-slash root: bot 301s to /, first-visit human 302s to /en', async () => {
    const botCtx = mockContext('https://eduvelto.com//');
    botCtx.request.headers = { get: (n: string) => (n === 'user-agent' ? 'Googlebot' : '') };
    const bot = await onRequest(botCtx);
    expect(bot.status).toBe(301);
    expect(bot.headers.get('Location')).toBe('https://eduvelto.com/');
    const human = await onRequest(mockContext('https://eduvelto.com///'));
    expect(human.status).toBe(302);
    expect(human.headers.get('Location')).toBe('/en');
  });

  it.each([
    ['https://www.eduvelto.com//bn/tools/weather?x=1', 'https://eduvelto.com/bn/tools/weather?x=1'],
    ['https://eduvelto.pages.dev//bn//tools/weather/', 'https://eduvelto.com/bn/tools/weather'],
    ['https://eduvelto.com/assets//app.js', 'https://eduvelto.com/assets/app.js'],
    ['https://eduvelto.com//sitemap.xml', 'https://eduvelto.com/sitemap.xml'],
  ])('variant %s 301s in one hop to %s', async (from, target) => {
    const res = await onRequest(mockContext(from));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(target);
  });

  it('unknown lang-prefixed variant 404s directly, no 301 chain', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/bn//unknown-xyz'));
    expect(res.status).toBe(404);
  });

  it('preserves the query string on the bare-variant redirect', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/founder/?x=1'));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe('https://eduvelto.com/en/founder?x=1');
  });

  it('asset paths with a trailing slash are not redirected', async () => {
    // The extension check runs on the slash-stripped path, so a real
    // asset URL is untouched by F6 (it 404s in this mock, like any
    // unknown asset path — the point is it is NOT a 301).
    const res = await onRequest(mockContext('https://eduvelto.com/assets/app.js/'));
    expect(res.status).not.toBe(301);
  });
});

describe('/dictionary/vocabulary tab moved to /dictionary/my-vocabulary (F2, 8 Dec 2026)', () => {
  it.each([
    ['/dictionary/vocabulary', '/en/dictionary/my-vocabulary'],
    ['/bn/dictionary/vocabulary', '/bn/dictionary/my-vocabulary'],
    ['/en/dictionary/vocabulary', '/en/dictionary/my-vocabulary'],
  ])('%s 301s to %s', async (from, target) => {
    const res = await onRequest(mockContext(`https://eduvelto.com${from}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(`https://eduvelto.com${target}`);
  });

  it('the new tab route is a known route', () => {
    expect(isKnownRoute('/bn/dictionary/my-vocabulary')).toBe(true);
    expect(isKnownRoute('/en/dictionary/my-vocabulary')).toBe(true);
  });
});

describe('dictionary word pages served by the Function (15 Dec 2026, 20k file limit)', () => {
  const DATA = {
    infection: ['infection', 'n', 'the spread of a disease', 'সংক্রমণ; সংক্রামণ', 'The infection spread quickly.', '/ɪnˈfekʃn/', 0],
    color: ['color', 'n', 'the appearance of things', 'রং', 'Red is a color.', '/ˈkʌlər/', 1],
  };
  const SHELL =
    '<!doctype html>\n<html lang="bn">\n  <head>\n    <!--DICT_HEAD-->\n  </head>\n  <body>\n    <div id="root">\n<!--DICT_BODY-->\n    </div>\n    <script type="module" src="/assets/index.js"></script>\n  </body>\n</html>';
  function dictContext(url: string) {
    return {
      request: { url, headers: { get: () => '' }, cf: {} },
      env: {
        ASSETS: {
          fetch: async (u: URL) => {
            const p = String(u);
            if (p.endsWith('/dictionary-words.json')) return Response.json(DATA);
            if (p.endsWith('/dictionary-shell.html')) return new Response(SHELL, { status: 200 });
            if (p.endsWith('/index.html')) return new Response('<html>shell</html>', { status: 200 });
            return new Response('not found', { status: 404 });
          },
        },
      },
    } as any;
  }

  it('en complete word: 200, title, self-canonical, noindex follow, no hreflang (19 Dec owner decision)', async () => {
    __resetDictionaryCacheForTests();
    const res = await onRequest(dictContext('https://eduvelto.com/en/dictionary/infection'));
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('<html lang="en"');
    expect(html).toContain('<title>infection Meaning in Bengali (সংক্রমণ) | Eduvelto</title>');
    expect(html).toContain('<link rel="canonical" href="https://eduvelto.com/en/dictionary/infection" />');
    expect(html).not.toContain('hreflang=');
    expect(html).toContain('name="robots" content="noindex, follow"');
    expect(html).toContain('"@type":"DefinedTerm"');
    expect(html).toContain('Bengali meaning: সংক্রমণ; সংক্রামণ');
    expect(html).not.toContain('DICT_HEAD');
  });

  it('bn thin word: 200 with robots noindex and no DefinedTerm', async () => {
    __resetDictionaryCacheForTests();
    const res = await onRequest(dictContext('https://eduvelto.com/bn/dictionary/color'));
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('<meta name="robots" content="noindex, follow" />');
    expect(html).not.toContain('DefinedTerm');
    expect(html).toContain('বাংলা অর্থ: রং');
  });

  it('unknown word slug is a real 404', async () => {
    __resetDictionaryCacheForTests();
    const res = await onRequest(dictContext('https://eduvelto.com/en/dictionary/notawordxyz'));
    expect(res.status).toBe(404);
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex');
  });

  it('dictionary tabs are not treated as words', async () => {
    __resetDictionaryCacheForTests();
    const res = await onRequest(dictContext('https://eduvelto.com/en/dictionary/translator'));
    // Prerender lookup misses in this mock, so the SPA shell serves —
    // the point is it is not a dictionary-word 404.
    expect(res.status).toBe(200);
  });
});

describe('English default language (owner order 17 Dec 2026)', () => {
  function cookieContext(url: string, cookie: string) {
    const ctx = mockContext(url);
    ctx.request.headers = { get: (name: string) => (name.toLowerCase() === 'cookie' ? cookie : '') };
    return ctx;
  }

  it('root with no language cookie 302s to /en and sets the cookie', async () => {
    const res = await onRequest(mockContext('https://eduvelto.com/'));
    expect(res.status).toBe(302);
    expect(res.headers.get('Location')).toBe('/en');
    expect(res.headers.get('Set-Cookie')).toContain('eduvelto-lang=en');
  });

  it('root with a Bangla cookie is not redirected (stored choice wins)', async () => {
    const res = await onRequest(cookieContext('https://eduvelto.com/', 'eduvelto-lang=bn'));
    expect(res.status).not.toBe(302);
  });

  it('bare URL with a Bangla cookie 301s to /bn, without one to /en', async () => {
    const bn = await onRequest(cookieContext('https://eduvelto.com/pricing', 'eduvelto-lang=bn'));
    expect(bn.status).toBe(301);
    expect(bn.headers.get('Location')).toBe('https://eduvelto.com/bn/pricing');
    const en = await onRequest(mockContext('https://eduvelto.com/pricing'));
    expect(en.headers.get('Location')).toBe('https://eduvelto.com/en/pricing');
  });
});
