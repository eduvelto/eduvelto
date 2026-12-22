// Eduvelto — bilingual routing unit tests (Phase 1, SSG + bilingual,
// 25 Nov 2026, feature/ssg-bilingual-support).
//
// Guards the redirect contract the whole migration rests on:
// legacy public URLs -> /bn/... (and the firebase.json 301s must
// agree — see firebaseHosting.test.ts), /:lang parsing, root
// redirect priority, and the getGuideSlugs regex reader returning
// m[1] (correction (c)).

import { describe, expect, it } from 'vitest';
import {
  SUPPORTED_LANGS,
  PHASED_BARE_PATHS,
  alternateLangUrl,
  canonicalUrl,
  getGuideSlugs,
  hreflangUrls,
  hreflangUrlsForPage,
  isSupportedLang,
  langSwitchTarget,
  langsForBarePath,
  legacyRedirectTarget,
  parseLangSegment,
  removedLangRedirectTarget,
  resolveRootLang,
  stripLangPrefix,
  withLangPrefix,
  withoutLangParam,
} from '../langRouting';

describe('SUPPORTED_LANGS — bn/en only (owner order 22 Dec 2026)', () => {
  it('is exactly bn + en, in order', () => {
    expect([...SUPPORTED_LANGS]).toEqual(['bn', 'en']);
  });

  it('removed locales are not supported path segments', () => {
    for (const code of ['hi', 'ar', 'es', 'pt', 'fr', 'id', 'de', 'ja', 'ko', 'xx']) {
      expect(isSupportedLang(code)).toBe(false);
      expect(parseLangSegment(`/${code}/tools`)).toBeNull();
    }
    expect(parseLangSegment('/bn/tools')).toBe('bn');
    expect(parseLangSegment('/en/tools')).toBe('en');
  });

  it('removed-locale URLs map to the English equivalent', () => {
    expect(removedLangRedirectTarget('/es/tools')).toBe('/en/tools');
    expect(removedLangRedirectTarget('/hi')).toBe('/en');
    expect(removedLangRedirectTarget('/ar/tools/pdf-merger')).toBe('/en/tools/pdf-merger');
    expect(removedLangRedirectTarget('/bn/tools')).toBeNull();
    expect(removedLangRedirectTarget('/en/tools')).toBeNull();
    expect(removedLangRedirectTarget('/tools')).toBeNull();
  });

  it('switches a page between bn and en under the same path', () => {
    expect(langSwitchTarget('/bn/tools/pdf-merger', 'en')).toBe('/en/tools/pdf-merger');
    expect(langSwitchTarget('/en/about', 'bn')).toBe('/bn/about');
  });
});

describe('stripLangPrefix / parseLangSegment', () => {
  it('splits /:lang from the bare path', () => {
    expect(stripLangPrefix('/bn/jobs/bcs')).toEqual({ lang: 'bn', path: '/jobs/bcs' });
    expect(stripLangPrefix('/en')).toEqual({ lang: 'en', path: '/' });
    expect(stripLangPrefix('/bn/')).toEqual({ lang: 'bn', path: '/' });
    expect(stripLangPrefix('/jobs/bcs')).toEqual({ lang: null, path: '/jobs/bcs' });
    expect(stripLangPrefix('/')).toEqual({ lang: null, path: '/' });
  });

  it('does not treat a non-language first segment as a lang', () => {
    expect(parseLangSegment('/jobs/bcs')).toBeNull();
    expect(parseLangSegment('/books/hons-211001')).toBeNull();
    expect(parseLangSegment('/bn/books/x')).toBe('bn');
  });
});

describe('withLangPrefix / canonicalUrl / hreflangUrls', () => {
  it('prefixes bare and already-prefixed paths', () => {
    expect(withLangPrefix('/jobs/bcs', 'en')).toBe('/en/jobs/bcs');
    expect(withLangPrefix('/bn/jobs/bcs', 'en')).toBe('/en/jobs/bcs');
    expect(withLangPrefix('/', 'bn')).toBe('/bn');
    expect(withLangPrefix('/bn', 'en')).toBe('/en');
  });

  it('builds lang-prefixed canonicals', () => {
    expect(canonicalUrl('/jobs/bcs', 'bn')).toBe('https://eduvelto.com/bn/jobs/bcs');
    expect(canonicalUrl('/', 'en')).toBe('https://eduvelto.com/en');
  });

  it('emits reciprocal hreflang bn/en only with x-default -> en', () => {
    const h = hreflangUrls('/jobs/bcs', 'en');
    expect(h.bn).toBe('https://eduvelto.com/bn/jobs/bcs');
    expect(h.en).toBe('https://eduvelto.com/en/jobs/bcs');
    for (const code of ['hi', 'ar', 'es', 'pt', 'fr', 'id']) {
      expect(code in h).toBe(false);
    }
    expect(h.xDefault).toBe('https://eduvelto.com/en/jobs/bcs');
  });

  it('swaps the lang segment of an absolute canonical', () => {
    expect(alternateLangUrl('https://eduvelto.com/bn/jobs/bcs', 'en')).toBe(
      'https://eduvelto.com/en/jobs/bcs',
    );
    expect(alternateLangUrl('https://eduvelto.com/en/', 'bn')).toBe('https://eduvelto.com/bn');
  });
});

describe('langsForBarePath / hreflangUrlsForPage (30 Nov 2026, GSC duplicate-canonical fix)', () => {
  it('phased pages advertise only indexable locales (F8, 8 Dec 2026)', () => {
    // hi/ar/pt/fr/id are noindexed by isIndexableLocale, so they must
    // not be advertised as alternates — the sitemap lists bn/en only.
    expect([...langsForBarePath('/')]).toEqual(['bn', 'en']);
    expect([...langsForBarePath('/tools/bmi-calculator')]).toEqual(['bn', 'en']);
    expect([...langsForBarePath('/free-quiz')]).toEqual(['bn', 'en']);
    expect([...langsForBarePath('/privacy-policy')]).toEqual(['bn', 'en']);
    expect([...langsForBarePath('/tools')]).toEqual(['bn', 'en']);
    const h = hreflangUrlsForPage('/tools/bmi-calculator', 'bn');
    expect('hi' in h).toBe(false);
    expect('ar' in h).toBe(false);
    expect(h.bn).toBe('https://eduvelto.com/bn/tools/bmi-calculator');
    expect(h.en).toBe('https://eduvelto.com/en/tools/bmi-calculator');
    expect(h.xDefault).toBe('https://eduvelto.com/en/tools/bmi-calculator');
    const hp = hreflangUrlsForPage('/privacy-policy', 'bn');
    expect('es' in hp).toBe(false);
    const ht = hreflangUrlsForPage('/tools', 'en');
    expect('es' in ht).toBe(false);
    expect(ht.bn).toBe('https://eduvelto.com/bn/tools');
    expect(ht.en).toBe('https://eduvelto.com/en/tools');
    expect(hp.xDefault).toBe('https://eduvelto.com/en/privacy-policy');
  });

  it('non-phased pages advertise bn/en only, x-default -> en', () => {
    expect([...langsForBarePath('/jobs/bcs')]).toEqual(['bn', 'en']);
    // 19 Dec 2026: dictionary entries bn-only (en entry noindex);
    // hub + tabs keep bn/en.
    expect([...langsForBarePath('/dictionary/ability')]).toEqual(['bn']);
    expect(hreflangUrlsForPage('/dictionary/ability', 'bn').xDefault).toBe(
      'https://eduvelto.com/bn/dictionary/ability',
    );
    expect([...langsForBarePath('/dictionary')]).toEqual(['bn', 'en']);
    expect([...langsForBarePath('/dictionary/translator')]).toEqual(['bn', 'en']);
    expect([...langsForBarePath('/library')]).toEqual(['bn', 'en']);
    expect([...langsForBarePath('/guides/bcs-bangla-preparation')]).toEqual(['bn', 'en']);
    // A non-top-20 tool is bn/en even though the tools hub is phased.
    expect([...langsForBarePath('/tools/weather')]).toEqual(['bn', 'en']);
    const h = hreflangUrlsForPage('/jobs/bcs', 'en');
    expect(h.bn).toBe('https://eduvelto.com/bn/jobs/bcs');
    expect(h.en).toBe('https://eduvelto.com/en/jobs/bcs');
    expect('hi' in h).toBe(false);
    expect('ar' in h).toBe(false);
    expect(h.xDefault).toBe('https://eduvelto.com/en/jobs/bcs');
  });

  it('Bangla-only QPG pages advertise bn only, x-default -> bn (Phase 3.1)', () => {
    for (const path of ['/custom-paper', '/pricing', '/question-paper-generator', '/question-maker', '/omr-evaluator']) {
      expect([...langsForBarePath(path)], path).toEqual(['bn']);
      const h = hreflangUrlsForPage(path, 'bn');
      expect(h.bn, path).toBe(`https://eduvelto.com/bn${path}`);
      expect('en' in h, path).toBe(false);
      expect(h.xDefault, path).toBe(`https://eduvelto.com/bn${path}`);
    }
  });

  it('the src phased list matches the prerender sitemap list exactly', async () => {
    // scripts/prerender.mjs is the single source for the sitemap;
    // src/lib/langRouting.ts mirrors it for on-page hreflang. If
    // either list changes without the other, on-page hreflang and
    // the sitemap disagree again.
    const prerender = await import('../../../scripts/prerender.mjs');
    expect([...PHASED_BARE_PATHS].sort()).toEqual([...prerender.PHASED_BARE_PATHS].sort());
  });
});

describe('resolveRootLang', () => {
  it('follows ?lang > localStorage > profile > en (English default, 17 Dec 2026)', () => {
    expect(resolveRootLang({ queryLang: 'bn', storedLang: 'en', profileLang: 'en' })).toBe('bn');
    expect(resolveRootLang({ queryLang: null, storedLang: 'bn', profileLang: 'en' })).toBe('bn');
    expect(resolveRootLang({ queryLang: null, storedLang: null, profileLang: 'bn' })).toBe('bn');
    expect(resolveRootLang({})).toBe('en');
    expect(resolveRootLang({ queryLang: 'de', storedLang: 'xx', profileLang: null })).toBe('en');
  });

  it('browser language no longer overrides the English default', () => {
    expect(resolveRootLang({ browserLang: 'bn-BD' })).toBe('en');
    expect(resolveRootLang({ browserLang: 'hi-IN' })).toBe('en');
    expect(resolveRootLang({ browserLang: 'es-MX' })).toBe('en');
    // A stored choice still beats the default.
    expect(resolveRootLang({ storedLang: 'bn', browserLang: 'es-ES' })).toBe('bn');
    expect(resolveRootLang({ browserLang: null })).toBe('en');
  });
});

describe('legacyRedirectTarget', () => {
  it('redirects legacy public URLs to /en/... (English default)', () => {
    expect(legacyRedirectTarget('/jobs/bcs')).toBe('/en/jobs/bcs');
    expect(legacyRedirectTarget('/jobs/bcs/practice/english')).toBe('/en/jobs/bcs/practice/english');
    expect(legacyRedirectTarget('/learn/bcs-preparation-guide')).toBe('/en/learn/bcs-preparation-guide');
    expect(legacyRedirectTarget('/books/hons-211001/chapters/c1')).toBe('/en/books/hons-211001/chapters/c1');
    expect(legacyRedirectTarget('/about')).toBe('/en/about');
    expect(legacyRedirectTarget('/jobs/bcs', 'en')).toBe('/en/jobs/bcs');
  });

  it('redirects the bare generator/pricing/OMR URLs to /en/... (23:00 check, 25 Nov 2026)', () => {
    // The bare URLs are linked from the homepage; firebase.json
    // 301s them server-side and this is the client-side half of the
    // same contract (see the firebaseHosting agreement test).
    expect(legacyRedirectTarget('/question-maker')).toBe('/en/question-maker');
    expect(legacyRedirectTarget('/question-paper-generator')).toBe('/en/question-paper-generator');
    expect(legacyRedirectTarget('/pricing')).toBe('/en/pricing');
    expect(legacyRedirectTarget('/omr-evaluator')).toBe('/en/omr-evaluator');
    expect(legacyRedirectTarget('/custom-paper')).toBe('/en/custom-paper');
  });

  it('redirects the bare /tools hub and tool pages to /en/... (100-Tools, Phase 1, 26 Nov 2026)', () => {
    // /tools is a real lang-prefixed route now (/bn/tools +
    // /bn/tools/:slug); firebase.json 301s the bare URLs
    // server-side and this is the client-side half of the same
    // contract (see the firebaseHosting agreement test).
    expect(legacyRedirectTarget('/tools')).toBe('/en/tools');
    expect(legacyRedirectTarget('/tools/pdf-merger')).toBe('/en/tools/pdf-merger');
    expect(legacyRedirectTarget('/tools/bmi-calculator', 'en')).toBe('/en/tools/bmi-calculator');
  });

  it('maps the old book hub /library to the canonical /books', () => {
    expect(legacyRedirectTarget('/library')).toBe('/en/books');
    expect(legacyRedirectTarget('/library/hons-211001')).toBe('/en/books/hons-211001');
  });

  it('maps the short aliases to real pages', () => {
    expect(legacyRedirectTarget('/bcs')).toBe('/en/jobs/bcs');
    expect(legacyRedirectTarget('/bank')).toBe('/en/jobs/bank');
    expect(legacyRedirectTarget('/primary')).toBe('/en/jobs/primary-teacher');
    expect(legacyRedirectTarget('/ntrca')).toBe('/en/jobs/ntrca');
    expect(legacyRedirectTarget('/admission')).toBe('/en/admissions');
    expect(legacyRedirectTarget('/guides')).toBe('/en/guides');
    // Phase 3 (25 Nov 2026): /support is a real page now — the old
    // alias to /bn/contact is replaced by the /bn/support route.
    expect(legacyRedirectTarget('/support')).toBe('/en/support');
  });

  it('keeps the pre-existing /jobs/primary 301 target', () => {
    expect(legacyRedirectTarget('/jobs/primary')).toBe('/en/jobs/primary-teacher');
    expect(legacyRedirectTarget('/jobs/primary/')).toBe('/en/jobs/primary-teacher');
  });

  it('never redirects what must not move', () => {
    expect(legacyRedirectTarget('/')).toBeNull();
    expect(legacyRedirectTarget('/bn/jobs/bcs')).toBeNull();
    expect(legacyRedirectTarget('/en/learn')).toBeNull();
    for (const p of ['/admin', '/admin/users', '/ceo', '/login', '/register', '/profile', '/dashboard', '/student', '/teacher', '/guardian', '/directory', '/subjects/x', '/quiz/x', '/exam', '/routine', '/progress', '/social']) {
      expect(legacyRedirectTarget(p)).toBeNull();
    }
    expect(legacyRedirectTarget('/definitely-not-a-route')).toBeNull();
  });
});

describe('langSwitchTarget', () => {
  it('moves public pages, leaves private routes alone', () => {
    expect(langSwitchTarget('/bn/jobs/bcs', 'en')).toBe('/en/jobs/bcs');
    expect(langSwitchTarget('/jobs/bcs', 'en')).toBe('/en/jobs/bcs');
    expect(langSwitchTarget('/login', 'en')).toBeNull();
    expect(langSwitchTarget('/admin/users', 'bn')).toBeNull();
  });
});

describe('getGuideSlugs', () => {
  it('returns the slug strings (m[1]), never the match arrays', () => {
    const src = `  slug: 'bcs-preparation-guide',\n  slug: 'bank-job-preparation',\n  title: 'not a slug',\n`;
    const slugs = getGuideSlugs(src);
    expect(slugs).toEqual(['bcs-preparation-guide', 'bank-job-preparation']);
    for (const slug of slugs) expect(typeof slug).toBe('string');
  });

  it('returns [] when there are no slugs', () => {
    expect(getGuideSlugs('no slugs here')).toEqual([]);
  });
});

describe('withoutLangParam (?lang= fix, 26 Nov 2026)', () => {
  it('strips a lone ?lang= entirely', () => {
    expect(withoutLangParam('?lang=en')).toBe('');
    expect(withoutLangParam('?lang=bn')).toBe('');
  });

  it('keeps other params and drops only lang', () => {
    expect(withoutLangParam('?lang=en&a=1')).toBe('?a=1');
    expect(withoutLangParam('?a=1&lang=bn&b=2')).toBe('?a=1&b=2');
  });

  it('leaves a search without lang untouched', () => {
    expect(withoutLangParam('?a=1')).toBe('?a=1');
    expect(withoutLangParam('')).toBe('');
  });
});
