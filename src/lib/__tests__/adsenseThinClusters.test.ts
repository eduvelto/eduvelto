// AdSense Low Value final audit batch (19 Dec 2026, Part B
// blockers 2/3/4): thin interactive clusters stay live but carry
// noindex, follow + self-canonical and leave the sitemap; book
// detail pages likewise; dictionary core pages render their
// existing enrichment (CEFR/synonyms/Bangla example/family/
// collocations) into the static body; empire/device/guidance/
// internal/maintenance senses are consistent.
import { describe, expect, it } from 'vitest';
import { buildDictionaryWordPage, isNoindexPath } from '../../../functions/[[path]].js';
import {
  buildBookHead,
  buildDictionaryEnrichment,
  buildDictionaryWordsData,
  isSitemapExcludedThinPath,
} from '../../../scripts/prerender.mjs';
import { bookSeoData, isNoindexThinClusterPath, NOINDEX_COMPOSITE_NEWS_PATHS, resolveRouteSeo } from '../seo';
import { SITEMAP_EXCLUDE_PATHS } from '../../../scripts/prerender.mjs';
import { dictionaryWordBySlug } from '../dictionary';

// Speak unit/exam pages are THIN, not kept: the 21 Dec 2026
// "english thin noindex" decision (a5702dd1) deliberately added
// unit/*, exam/*, daily, review, roleplay and shop to
// isNoindexThinClusterPath and both mirrors (prerender sitemap
// exclusion + edge isNoindexPath), superseding the 19 Dec
// "units/guidebooks/exams stay indexable" line. Guidebooks were
// NOT added (real static body) and stay indexable below.
// Quality gate: thin interactive shell = noindex, follow,
// self-canonical, out of sitemap until it carries real unique
// static body — do not move unit/exam back to KEPT_PATHS without
// that body and a matching change in all three mirrors.
const THIN_PATHS = [
  '/english-course/speak/lesson/greetings-1',
  '/english-course/speak/unit/greetings',
  '/english-course/speak/exam/greetings',
  '/english-course/speak/placement',
  '/english-course/speak/daily',
  '/english-course/speak/review',
  '/english-course/speak/roleplay',
  '/english-course/speak/shop',
  '/english-course/speak/games/spelling',
];
const KEPT_PATHS = [
  '/english-course',
  '/english-course/speak/guidebook/greetings',
  '/english-course/speak/games',
  '/books',
];
// Retired 22 Dec 2026 (owner order, 1b53bec6): /learn/practice[...]
// 301s to /{lang}/admissions at the edge (Navigate fallback in
// App.tsx), so resolveRouteSeo must return null — a retired route
// never presents SEO. The subject-hub shape stays in the thin
// noindex predicates as defence-in-depth if the redirect is ever
// bypassed, but it is no longer a live noindex page.
const RETIRED_PRACTICE_PATHS = [
  '/learn/practice',
  '/learn/practice/class-6/bangla',
  '/learn/practice/class-9/biology',
];

describe('thin clusters noindex (audit Part B blocker 4)', () => {
  it.each(THIN_PATHS)('%s is a noindex thin cluster path', (path) => {
    expect(isNoindexThinClusterPath(path)).toBe(true);
    expect(isSitemapExcludedThinPath(path)).toBe(true);
    expect(isNoindexPath(`/bn${path}`)).toBe(true);
    expect(isNoindexPath(`/en${path}`)).toBe(true);
  });

  it.each(KEPT_PATHS)('%s stays indexable + in the sitemap', (path) => {
    expect(isNoindexThinClusterPath(path)).toBe(false);
    expect(isSitemapExcludedThinPath(path)).toBe(false);
    expect(isNoindexPath(`/bn${path}`)).toBe(false);
  });

  it('resolveRouteSeo carries noindex, follow + self-canonical in bn + en', () => {
    for (const path of THIN_PATHS) {
      for (const lang of ['bn', 'en'] as const) {
        const seo = resolveRouteSeo(path, lang);
        expect(seo, `${path} ${lang}`).not.toBeNull();
        expect(seo!.robots).toBe('noindex, follow');
        expect(seo!.canonical).toBe(`https://eduvelto.com/${lang}${path}`);
      }
    }
    for (const path of KEPT_PATHS) {
      const seo = resolveRouteSeo(path, 'bn');
      expect(seo, path).not.toBeNull();
      expect(seo!.robots).toBeUndefined();
    }
  });

  it.each(RETIRED_PRACTICE_PATHS)('%s is retired: no SEO resolution (301 to admissions)', (path) => {
    for (const lang of ['bn', 'en'] as const) {
      expect(resolveRouteSeo(path, lang), `${path} ${lang}`).toBeNull();
    }
  });

  it.each(RETIRED_PRACTICE_PATHS.slice(1))(
    '%s subject hub stays thin-noindex in all mirrors if the 301 is bypassed',
    (path) => {
      expect(isNoindexThinClusterPath(path)).toBe(true);
      expect(isSitemapExcludedThinPath(path)).toBe(true);
      expect(isNoindexPath(`/bn${path}`)).toBe(true);
      expect(isNoindexPath(`/en${path}`)).toBe(true);
    },
  );
});

describe('book detail noindex (audit Part B blocker 2)', () => {
  const book = { id: 'c8-bangla', title: 'Bangla', subject: 'Bangla', classLevel: 'Class 8' };

  it('bookSeoData carries noindex, follow + self-canonical', () => {
    for (const lang of ['bn', 'en'] as const) {
      const seo = bookSeoData(book, lang);
      expect(seo.robots).toBe('noindex, follow');
      expect(seo.canonical).toBe(`https://eduvelto.com/${lang}/books/c8-bangla`);
    }
  });

  it('prerendered book head carries robots meta and no hreflang', () => {
    const head = buildBookHead(book, 'bn');
    expect(head).toContain('name="robots" content="noindex, follow"');
    expect(head).toContain('rel="canonical" href="https://eduvelto.com/bn/books/c8-bangla"');
    expect(head).not.toContain('hreflang=');
  });

  it('book detail is sitemap-excluded + edge-noindex; hub is not', () => {
    expect(isSitemapExcludedThinPath('/books/c8-bangla')).toBe(true);
    expect(isSitemapExcludedThinPath('/books')).toBe(false);
    expect(isNoindexPath('/bn/books/c8-bangla')).toBe(true);
    // Chapter reader (login-gated) — same signal as book detail;
    // it previously served the home shell with no robots at all.
    expect(isNoindexPath('/bn/books/c8-bangla/chapters/chapter-1')).toBe(true);
    expect(isNoindexPath('/en/books/c8-bangla/chapters/xyz')).toBe(true);
    expect(isNoindexPath('/bn/books')).toBe(false);
    expect(isNoindexPath('/bn/jobs/practice-drafts/job-bcs-english')).toBe(true);
    expect(isNoindexPath('/bn/jobs/practice-drafts')).toBe(true);
  });
});

describe('dictionary static enrichment (audit Part B blocker 3)', () => {
  it('enrichment loads from the real data files for a core word', () => {
    const words = [{ w: 'childhood', bn: 'শৈশব' }, { w: 'empire', bn: 'সাম্রাজ্য' }];
    const enrichment = buildDictionaryEnrichment(process.cwd(), words);
    const childhood = enrichment.get('childhood');
    expect(childhood).toBeDefined();
    expect(childhood![0]).toBe('B1'); // CEFR
    expect(childhood![1].map(([w]) => w)).toContain('youth'); // synonyms
    expect(childhood![3]).toContain('শৈশব'); // Bangla example translation
    // Stage A ex2/usage embedded statically (quality-v7): childhood
    // is enrichment batch 01, so tuple[6..8] must carry them.
    expect(childhood![6]).toBeTruthy();
    expect(childhood![7]).toMatch(/[\u0980-\u09FF]/);
    expect(childhood![8]).toMatch(/[\u0980-\u09FF]/);
  });

  it('only core words carry enrichment in dictionary-words data', () => {
    const enrichment = new Map([
      ['time', ['A1', [['period', 'সময়কাল']], [], 'সময়', [], []] as never],
      ['xyz', ['A1', [], [], '', [], []] as never],
    ]);
    const data = buildDictionaryWordsData(
      [
        { w: 'time', pos: 'n', def: 'def', bn: 'সময়', ex: 'Time flies.', ipa: '/t/' },
        { w: 'xyz', pos: 'n', def: 'def', bn: 'অর্থ', ex: '', ipa: '' },
      ],
      new Set(['xyz']),
      enrichment,
    );
    expect(data.time[7]).not.toBeNull();
    expect(data.xyz[7]).toBeNull();
  });

  it('Function body renders CEFR, synonyms, Bangla example in raw HTML', () => {
    const shell = '<html lang="bn"><head><!--DICT_HEAD--></head><body><!--DICT_BODY--></body></html>';
    const entry: Parameters<typeof buildDictionaryWordPage>[3] = [
      'childhood', 'n', 'The state of being a child.', 'শৈশব',
      'She had a happy childhood.', '/ˈtʃaɪldhʊd/', 0,
      ['B1', [['youth', 'যৌবন']], [], 'তার শৈশবটি বেশ সুখের ছিল।', [], [],
        'She spent her childhood in a village.', 'সে গ্রামে তার শৈশব কাটিয়েছিল।',
        'childhood uncountable; in childhood গঠন চলে।'],
    ];
    const bn = buildDictionaryWordPage(shell, 'bn', 'childhood', entry);
    expect(bn).toContain('CEFR B1');
    expect(bn).toContain('সমার্থক শব্দ');
    expect(bn).toContain('href="/bn/dictionary/youth"');
    expect(bn).toContain('তার শৈশবটি বেশ সুখের ছিল।');
    expect(bn).toContain('She spent her childhood in a village.');
    expect(bn).toContain('ব্যবহার: ');
    expect(bn).toContain('বিশেষ্য');
    expect(bn).not.toContain('name="robots"');
    const en = buildDictionaryWordPage(shell, 'en', 'childhood', entry);
    expect(en).toContain('Synonyms');
    expect(en).toContain('Bangla translation');
    // 19 Dec 2026 owner decision: en entries noindex, follow, live,
    // self-canonical, no hreflang; bn core indexable bn-only hreflang.
    expect(en).toContain('name="robots" content="noindex, follow"');
    expect(en).toContain('rel="canonical" href="https://eduvelto.com/en/dictionary/childhood"');
    expect(en).not.toContain('hreflang=');
    expect(bn).toContain('hreflang="x-default" href="https://eduvelto.com/bn/dictionary/childhood"');
    expect(bn).not.toContain('hreflang="en"');
  });
});

describe('dictionary sense fixes (audit Part B blocker 3)', () => {
  it('empire definition matches the সাম্রাজ্য sense, not the apple sense', () => {
    const empire = dictionaryWordBySlug('empire')!;
    expect(empire.def).not.toContain('apple');
    expect(empire.def.toLowerCase()).toContain('countries');
    expect(empire.ex.toLowerCase()).toContain('empire');
  });

  it('device Bangla meaning is the equipment sense', () => {
    const device = dictionaryWordBySlug('device')!;
    expect(device.bn).toContain('যন্ত্র');
    expect(device.bn).not.toContain('উপা');
  });

  it.each(['guidance', 'internal', 'maintenance'])(
    '%s example sentence contains the headword',
    (slug) => {
      const word = dictionaryWordBySlug(slug)!;
      expect(word.ex.toLowerCase()).toContain(slug);
    },
  );

  // Phase 1 sense pass (19 Dec 2026): 36 core entries whose
  // definition/Bangla meaning/example described different senses
  // (airline = "a hose that carries air", cope = priest's garment,
  // flour example about flowers, …) were aligned to the main
  // learner sense with an original example containing the headword
  // (Bangla example translation updated to match).
  it.each([
    'airline', 'arrest', 'band', 'bath', 'beef', 'biscuit', 'cafe',
    'chase', 'circuit', 'closure', 'cope', 'demand', 'fare',
    'fascinating', 'flour', 'headache', 'knife', 'mall', 'occupation',
    'outlet', 'pan', 'passenger', 'personnel', 'perspective',
    'premise', 'resort', 'runner', 'signature', 'sock', 'source',
    'spot', 'terminal', 'tower', 'tv', 'viewer', 'worst',
  ])('%s example contains the headword after the sense pass', (slug) => {
    const word = dictionaryWordBySlug(slug)!;
    expect(word.ex.toLowerCase()).toContain(slug);
    expect(word.def.trim().length).toBeGreaterThan(0);
    expect(word.bn.trim().length).toBeGreaterThan(0);
  });


  // Sense pass batch 2 (19 Dec 2026): the remaining ~106 core
  // entries from the Phase 1 blocker list (plus centre/firstly/
  // goods/labour/latest/nearly/ok/policeman/programme/vary/widely,
  // whose examples used a US spelling or a near-stem only) aligned
  // the same way. Short function words and irregular inflections
  // (be/is, find/found, foot/feet, leaf/leaves, meet/met,
  // tooth/teeth, tv/TV, spy/spies) already contain the headword
  // in a valid form and were left unchanged.
  it.each([
    'acceptance', 'accusation', 'alternative', 'amazed', 'annually', 'anyway',
    'approximately', 'argument', 'arise', 'assemble', 'assistance', 'attain',
    'authority', 'await', 'ballot', 'beginning', 'brand', 'centre',
    'characteristic', 'confident', 'confine', 'conflict', 'considerably', 'constraint',
    'correspondence', 'corruption', 'culture', 'currently', 'deem', 'deliberately',
    'descend', 'disastrous', 'displace', 'dressed', 'electricity', 'embark',
    'embed', 'endeavour', 'engage', 'enquiry', 'ensure', 'equality',
    'error', 'establish', 'evoke', 'evolution', 'extend', 'figure',
    'finding', 'firstly', 'fixture', 'formulate', 'goods', 'hell',
    'illustration', 'imagery', 'imply', 'imprisonment', 'ingredient', 'inherent',
    'input', 'inspector', 'integration', 'interpret', 'interval', 'introduction',
    'judgement', 'labour', 'latest', 'limitation', 'lost', 'make-up',
    'manufacturing', 'misleading', 'mostly', 'nearly', 'ok', 'opinion',
    'overwhelm', 'overwhelming', 'policeman', 'practise', 'precision', 'prevention',
    'programme', 'prove', 'province', 'publicity', 'railway', 'recognize',
    'refuge', 'regret', 'reply', 'roughly', 'satisfy', 'scheme',
    'script', 'settlement', 'shape', 'shelter', 'speculate', 'stability',
    'stair', 'substitute', 'sue', 'technology', 'theft', 'therapy',
    'threaten', 'tolerate', 'tragedy', 'unfold', 'vary', 'widely',
    'workplace',
  ])('%s example contains the headword after sense pass batch 2', (slug) => {
    const word = dictionaryWordBySlug(slug)!;
    expect(word.ex.toLowerCase()).toContain(slug);
    expect(word.def.trim().length).toBeGreaterThan(0);
    expect(word.bn.trim().length).toBeGreaterThan(0);
  });

  it('airline/cope/fare definitions match their Bangla sense', () => {
    expect(dictionaryWordBySlug('airline')!.def).not.toContain('hose');
    expect(dictionaryWordBySlug('cope')!.bn).toContain('সামলানো');
    expect(dictionaryWordBySlug('fare')!.def.toLowerCase()).toContain('travel');
    expect(dictionaryWordBySlug('mall')!.bn).toContain('শপিং মল');
  });
});

describe('composite news noindex (20 Dec 2026, AdSense Low Value)', () => {
  it.each([...NOINDEX_COMPOSITE_NEWS_PATHS])('%s noindex + sitemap-excluded + edge mirror', (path) => {
    expect(isNoindexThinClusterPath(path)).toBe(true);
    expect(SITEMAP_EXCLUDE_PATHS.has(path)).toBe(true);
    expect(isNoindexPath(`/bn${path}`)).toBe(true);
    expect(isNoindexPath(`/en${path}`)).toBe(true);
    for (const lang of ['bn', 'en'] as const) {
      const seo = resolveRouteSeo(path, lang);
      expect(seo!.robots).toBe('noindex, follow');
      expect(seo!.canonical).toBe(`https://eduvelto.com/${lang}${path}`);
    }
  });
  it('verified composite news stays indexable', () => {
    for (const path of ['/news/current-government-circulars-december-2026', '/news/medical-du-admission-tests-17-19-december-2026']) {
      expect(isNoindexThinClusterPath(path)).toBe(false);
      expect(SITEMAP_EXCLUDE_PATHS.has(path)).toBe(false);
      expect(isNoindexPath(`/bn${path}`)).toBe(false);
    }
  });
});
