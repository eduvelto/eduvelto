// Academy redirects (Speak Batch 6, 3 Dec 2026).
//
// Replaces englishCourse.test.ts + englishCourseDay3.test.ts: the
// Academy (Levels 1–2, grammar hub, Academy certificate,
// picture-description, challenges, Academy exams, Academy lessons)
// is deleted — Speak IS the English course. Every old Academy route
// must 301 to its target (server 301 in functions/[[path]].js;
// the client router Navigate-redirects them too), and the new Speak
// route set is asserted by count (25 units × 6 routes = 150).
import { describe, expect, it } from 'vitest';
import { isKnownRoute, onRequest } from '../../../functions/[[path]].js';
import { SPEAK_UNITS } from '../speakCourse';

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
          if (String(u).endsWith('/index.html')) {
            return new Response('<html>shell</html>', { status: 200 });
          }
          return new Response('not found', { status: 404 });
        },
      },
    },
  } as any;
}

/** [old Academy route, redirect target] — bare form; /bn/ and /en/ variants follow the same map. */
const HUB_REDIRECTS = [
  '/english-course/speak',
  '/english-course/level-1',
  '/english-course/level-2',
  '/english-course/grammar',
  '/english-course/certificate',
  '/english-course/level-1/picture-description',
  '/english-course/level-1/challenges',
  '/english-course/level-1/exam',
  '/english-course/level-2/exam',
  '/english-course/level-1/lesson',
] as const;

const LESSON_REDIRECTS: ReadonlyArray<readonly [string, string]> = [
  ['/english-course/level-1/lesson/alphabet-sounds', '/english-course/speak/unit/alphabet-sounds'],
  ['/english-course/level-1/lesson/greetings', '/english-course/speak/unit/greetings'],
  ['/english-course/level-1/lesson/introducing-yourself', '/english-course/speak/unit/introducing-yourself'],
  ['/english-course/level-1/lesson/numbers-time-days', '/english-course/speak/unit/numbers-time-days'],
  ['/english-course/level-1/lesson/my-family-my-home', '/english-course/speak/unit/my-family-my-home'],
  ['/english-course/level-1/lesson/daily-routine', '/english-course/speak/unit/daily-routine'],
  ['/english-course/level-1/lesson/simple-present', '/english-course/speak/unit/simple-present'],
  ['/english-course/level-1/lesson/simple-past', '/english-course/speak/unit/simple-past'],
  ['/english-course/level-1/lesson/asking-questions', '/english-course/speak/unit/asking-questions'],
  ['/english-course/level-1/lesson/shopping-market', '/english-course/speak/unit/shopping-market'],
  ['/english-course/level-1/lesson/directions-places', '/english-course/speak/unit/directions-places'],
  ['/english-course/level-1/lesson/picture-description-basics', '/english-course/speak/unit/picture-description-basics'],
  ['/english-course/level-2/lesson/present-continuous', '/english-course/speak/unit/present-continuous'],
  ['/english-course/level-2/lesson/future-plans', '/english-course/speak/unit/plans-and-future'],
  ['/english-course/level-2/lesson/making-comparisons', '/english-course/speak/unit/making-comparisons'],
  ['/english-course/level-2/lesson/giving-opinions', '/english-course/speak/unit/polite-requests-opinions'],
  ['/english-course/level-2/lesson/talking-on-the-phone', '/english-course/speak/unit/small-talk-conversations'],
  ['/english-course/level-2/lesson/invitations-suggestions', '/english-course/speak/unit/small-talk-conversations'],
  ['/english-course/level-2/lesson/past-experiences', '/english-course/speak/unit/past-experiences'],
  ['/english-course/level-2/lesson/everyday-problems', '/english-course/speak/unit/everyday-problems'],
  ['/english-course/level-2/lesson/ordering-food', '/english-course/speak/unit/ordering-food'],
  ['/english-course/level-2/lesson/talking-about-travel', '/english-course/speak/unit/talking-about-travel'],
  ['/english-course/level-2/lesson/talking-about-weather', '/english-course/speak/unit/talking-about-weather'],
  ['/english-course/level-2/lesson/short-story', '/english-course/speak/unit/short-story'],
];

const ALL_REDIRECTS: ReadonlyArray<readonly [string, string]> = [
  ...HUB_REDIRECTS.map((src) => [src, '/english-course'] as const),
  ...LESSON_REDIRECTS,
];

describe('Academy routes 301 to Speak (Batch 6)', () => {
  it('covers all 33 old Academy routes', () => {
    expect(ALL_REDIRECTS).toHaveLength(34);
  });

  it.each(
    ALL_REDIRECTS.flatMap(([src, target]) =>
      (['', '/bn', '/en'] as const).map((prefix) => [`${prefix}${src}`, `${prefix || '/en'}${target}`] as const),
    ),
  )('%s 301s to %s', async (src, target) => {
    const res = await onRequest(mockContext(`https://eduvelto.com${src}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(`https://eduvelto.com${target}`);
  });

  it('unknown Academy lesson slugs 404 (no silent redirect to a unit)', async () => {
    for (const src of ['/english-course/level-1/lesson/foo', '/english-course/level-2/lesson/foo']) {
      const res = await onRequest(mockContext(`https://eduvelto.com${src}`));
      expect(res.status, src).toBe(404);
    }
  });

  it('the new Speak route set is 25 units × 6 routes = 150, all known to the matcher', () => {
    expect(SPEAK_UNITS).toHaveLength(25);
    const routes: string[] = [];
    for (const unit of SPEAK_UNITS) {
      routes.push(
        `/english-course/speak/unit/${unit.slug}`,
        ...unit.lessons.map((l) => `/english-course/speak/lesson/${l.slug}`),
        `/english-course/speak/guidebook/${unit.slug}`,
        `/english-course/speak/exam/${unit.slug}`,
      );
    }
    expect(routes).toHaveLength(150);
    expect(new Set(routes).size).toBe(150);
    for (const r of routes) {
      expect(isKnownRoute(`/bn${r}`), r).toBe(true);
      expect(isKnownRoute(`/en${r}`), r).toBe(true);
    }
  });
});
