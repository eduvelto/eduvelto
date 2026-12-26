// Eduvelto — prerender script tests (Phase 1, SSG + bilingual,
// 25 Nov 2026, feature/ssg-bilingual-support).
//
// Tests the script against the committed fixture
// (scripts/fixtures/books.json — real data, never invented) and
// against stubbed Firestore REST responses. Batch3 (18 Dec 2026):
// these tests used to read ../backups/eduvelto-backup-20261124-*.json
// outside the repo; that file rotated away and 10 tests died with
// ENOENT in every worktree. The committed fixture is the only book
// source a test may depend on.

import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  PHASED_BARE_PATHS,
  PHASED_LANGS,
  PRERENDER_STATIC_PATHS,
  SITEMAP_EXCLUDE_PATHS,
  TOP_20_TOOL_SLUGS,
  buildBookHead,
  buildBookSummary,
  buildBookSummaryHtml,
  buildDictionaryShell,
  buildDictionaryWordsData,
  buildHubLinksHtml,
  buildClassDetailPayload,
  buildClassIndexPayload,
  buildClassLevelCounts,
  buildInitialDataScriptTag,
  buildLibraryPayload,
  buildBookPayload,
  buildRobotsTxt,
  buildSitemapXml,
  buildSitemapIndexXml,
  splitSitemapUrls,
  parseSlugVerifiedDates,
  loadSitemapLastmods,
  fetchBooksFromRest,
  fetchChaptersFromRest,
  getAcademicPracticePaths,
  DICTIONARY_PRERENDER_LIMIT,
  getConvertPairPaths,
  getDictionaryWordPaths,
  getThinDictionarySlugs,
  getIndexableDictionarySlugs,
  getGuidePaths,
  getGuideSlugs,
  getOpportunityDetailPaths,
  getPracticeGroupPaths,
  getToolPaths,
  indexableLangsForPath,
  insertInitialDataScript,
  isPhasedPath,
  isSitemapExcludedThinPath,
  langsForPath,
  normalizeBooksFixture,
  normalizeChaptersFixture,
  parseChapterRestDoc,
  parseFirestoreRestDoc,
  rewriteInternalHrefs,
  safeJsonForInlineScript,
  stripSuspenseDiagnosticTemplates,
} from '../../../scripts/prerender.mjs';
import { CLASS_LEVELS, booksForClass, classFilterFromParam, matchesClassFilter, subjectsForClass } from '../classLevels';
import { PRACTICE_GROUPS } from '../practiceGroupSeo';
import { TOOLS_META } from '../toolsMeta';
import { DICTIONARY_PRERENDER_LIMIT as TS_DICTIONARY_PRERENDER_LIMIT } from '../dictionary';
import type { Book } from '../content';
import { bookSeoData, buildBookSummary as buildBookSummaryTs } from '../seo';

// The prerender's live book source (30 Nov 2026 Honours deletion): the
// committed fixture — every test below derives from the same books
// the prerender renders, never from an uncommitted backup file.
const FIXTURE_PATH = join(process.cwd(), 'scripts', 'fixtures', 'books.json');

function readSitemapPaths(): string[] {
  const xml = readFileSync(join(process.cwd(), 'public', 'sitemap.xml'), 'utf8');
  return [...xml.matchAll(/<loc>https:\/\/eduvelto\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
}

describe('PRERENDER_STATIC_PATHS', () => {
  it('covers every committed-sitemap URL, plus the new /books hub', () => {
    const sitemapPaths = readSitemapPaths();
    // 27 Nov 2026: the committed sitemap is the PRERENDER-GENERATED
    // one (bn canonicals, 2,629 locs as of 28 Nov 2026, incl. the
    // /free-quiz entry + the 10 global-batch tools + the sibling's
    // convert-pair tools), not the old hand-maintained 283-URL static
    // list. Derive the expected set the same way scripts/prerender.mjs
    // builds it: static paths + academic practice paths + tool paths,
    // plus one page per book — from the prerender FIXTURE (the live
    // library after the 30 Nov 2026 Honours deletion), not the 24 Nov
    // backup.
    // Tool paths are DERIVED from toolsMeta.ts (like the Academic
    // practice paths) — they are prerendered + sitemapped via
    // getToolPaths(), not hand-listed in PRERENDER_STATIC_PATHS.
    const toolsSource = readFileSync(join(process.cwd(), 'src', 'lib', 'toolsMeta.ts'), 'utf8');
    const practiceGroupSource = readFileSync(join(process.cwd(), 'src', 'lib', 'practiceGroupSeo.ts'), 'utf8');
    // Class-wise practice removed 22 Dec 2026 — academic pool no longer sitemapped.
    // F1 (8 Dec 2026): the sitemap must NOT list noindexed pages.
    // Practice chapter pages (all of them, 19 Dec 2026; derived from
    // publicAcademicChaptersSlim.ts the same way prerender.mjs does)
    // and thin dictionary words leave the expected set.
    const thinPracticePaths = new Set<string>();
    const slimSource = readFileSync(join(process.cwd(), 'src', 'lib', 'publicAcademicChaptersSlim.ts'), 'utf8');
    for (const m of slimSource.matchAll(/id:\s*'([^']+)',\s*classId:\s*'([^']+)',\s*subjectId:\s*'([^']+)'[\s\S]*?questionCount:\s*(\d+)/g)) {
      const [, chapterId, classId, subjectId] = m;
      // 19 Dec 2026 (AdSense P0): every chapter page is excluded.
      thinPracticePaths.add(`/learn/practice/${classId}/${subjectId}/${chapterId}`);
      if (classId === 'class-9') thinPracticePaths.add(`/learn/practice/class-10/${subjectId}/${chapterId}`);
      if (classId === 'class-11') thinPracticePaths.add(`/learn/practice/class-12/${subjectId}/${chapterId}`);
    }
    const coreSlugs = getIndexableDictionarySlugs(readFileSync(join(process.cwd(), 'src', 'lib', 'dictionaryThinWords.ts'), 'utf8'));
    const prerendered = new Set([
      ...PRERENDER_STATIC_PATHS,
      // Class-wise practice removed 22 Dec 2026: getAcademicPracticePaths
      // paths are no longer prerendered/sitemapped (301 to admissions).
      ...getToolPaths(toolsSource),
      // Question SEO Phase B (4 Dec 2026): one prerendered + sitemapped
      // page per practice group, derived from the committed table the
      // same way prerender.mjs derives them.
      ...getPracticeGroupPaths(practiceGroupSource),
      // World Dictionary (30 Nov 2026; Batch 02 + Batch 03 + Batch 04, 1 Dec 2026):
      // ALL 6,795 word pages (prerender cap, owner decision
      // 7 Dec 2026) are derived from the word batch JSONs the same way
      // prerender.mjs derives them — but since F1 (8 Dec 2026) only
      // COMPLETE words are sitemapped; thin words stay live with
      // noindex and render client-side.
      ...getDictionaryWordPaths([
        ...JSON.parse(readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-01.json'), 'utf8')),
        ...JSON.parse(readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-02.json'), 'utf8')),
        ...JSON.parse(readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-03.json'), 'utf8')),
        ...JSON.parse(readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-04.json'), 'utf8')),
        ...JSON.parse(readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-05.json'), 'utf8')),
        ...JSON.parse(readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-06.json'), 'utf8')),
        ...JSON.parse(readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-07.json'), 'utf8')),
      ])
        .slice(0, DICTIONARY_PRERENDER_LIMIT)
        .filter((p) => coreSlugs.has(p.slice('/dictionary/'.length))),
      // F5 (8 Dec 2026): convert pair pages join the sitemap now that
      // they have real SEO — sitemap-only, never prerendered.
      ...getConvertPairPaths(readFileSync(join(process.cwd(), 'src', 'lib', 'lifeConverters.ts'), 'utf8')),
      // Opportunity details (23 Dec 2026): derived from the seed +
      // guide sources the same way prerender.mjs derives them — only
      // valid indexable listings (open/rolling + guide-enriched);
      // closed / unknown-deadline / thin stay out of the sitemap.
      ...getOpportunityDetailPaths(
        readFileSync(join(process.cwd(), 'src', 'lib', 'opportunitySeed.ts'), 'utf8'),
        [
          [readFileSync(join(process.cwd(), 'src', 'lib', 'thinRemainingLane3Guides.ts'), 'utf8'), 'OPPORTUNITY_GUIDES'],
          [readFileSync(join(process.cwd(), 'src', 'lib', 'thinBorderline20261222.ts'), 'utf8'), 'OPPORTUNITY_BORDERLINE_GUIDES'],
        ],
      ).paths,
    ]);
    const { books } = normalizeBooksFixture(JSON.parse(readFileSync(FIXTURE_PATH, 'utf8')));
    const bookPaths = new Set(books.map((b) => `/books/${b.id}`));
    // Personal/noindex static pages are prerendered but deliberately
    // excluded from the sitemap (SITEMAP_EXCLUDE_PATHS, 12 Dec 2026:
    // /dictionary/my-vocabulary + /dictionary/my-history) — the
    // derived expected set must subtract them, and they must stay out.
    // AdSense final audit 19 Dec 2026: practice-drafts detail
    // pages, learn practice subject hubs, english-course
    // lessons/placement/games and book detail pages are noindex
    // and leave the sitemap (pages stay live) — subtract them.
    const practiceGroupPaths = new Set(getPracticeGroupPaths(practiceGroupSource));
    const expected = new Set(
      [...prerendered, ...bookPaths].filter(
        (p) =>
          !SITEMAP_EXCLUDE_PATHS.has(p) &&
          !practiceGroupPaths.has(p) &&
          !isSitemapExcludedThinPath(p),
      ),
    );
    // One <loc> per indexable locale (lane E, 21 Dec 2026): the
    // loc count is the bare-path count expanded by
    // indexableLangsForPath (bn everywhere, en where indexable,
    // es on the two Spanish pages).
    const expectedLocCount = [...expected].reduce(
      (n, p) => n + indexableLangsForPath(p).length,
      0,
    );
    expect(sitemapPaths.length).toBe(expectedLocCount);
    expect(new Set(sitemapPaths).size).toBe(sitemapPaths.length);
    for (const excluded of SITEMAP_EXCLUDE_PATHS) {
      expect(sitemapPaths).not.toContain(`/bn${excluded}`);
      expect(sitemapPaths).not.toContain(`/en${excluded}`);
      expect(sitemapPaths).not.toContain(excluded);
    }
    for (const p of sitemapPaths) {
      // Sitemap locs are locale canonicals (/bn/about, /en/about,
      // /bn + /en for home) — strip the locale prefix to get the
      // bare path the prerender renders.
      const bare = /^\/(bn|en|es)$/.test(p) ? '/' : p.replace(/^\/(bn|en|es)/, '');
      // Every committed-sitemap URL is a prerendered static path or a
      // book page (login-gated /exam + /progress stay OUT of the
      // sitemap — Day 1 audit fix, 26 Nov 2026).
      expect([...expected], `sitemap path missing from prerender list: ${p}`).toContain(bare);
    }
    expect(PRERENDER_STATIC_PATHS).toContain('/books');
    // /founder IS prerendered since Phase 2 (25 Nov 2026): its SEO
    // moved from FounderPage's client-side useSeo into seo.ts.
    expect(PRERENDER_STATIC_PATHS).toContain('/founder');
    // /support IS prerendered since Phase 3 (25 Nov 2026): it is a
    // real route now (/bn/support) with its SEO in src/lib/seo.ts.
    expect(PRERENDER_STATIC_PATHS).toContain('/support');
    // /suggestions IS prerendered since Day 6 (26 Nov 2026): the
    // Suggestion PDF Store, a real route now (/bn/suggestions)
    // with its SEO in src/lib/seo.ts.
    expect(PRERENDER_STATIC_PATHS).toContain('/suggestions');
    expect(PRERENDER_STATIC_PATHS).not.toContain('/ai-teacher'); // noindexed by design
    expect(new Set(PRERENDER_STATIC_PATHS).size).toBe(PRERENDER_STATIC_PATHS.length);
  });

  it('covers every guide path from PUBLIC_GUIDES (regex returns m[1])', () => {
    // The guide slugs/paths live in publicGuideMeta.ts since the
    // 25 Nov 2026 entry-chunk split (publicGuides.ts is only the
    // join now — reading it here would find 0 slugs).
    const source = readFileSync(join(process.cwd(), 'src', 'lib', 'publicGuideMeta.ts'), 'utf8');
    const slugs = getGuideSlugs(source);
    // 82 + 8 new guides from coordinator #7 (6–7 Dec 2026): the 7 PDF
    // guides (rotate, remove pages, watermark, protect, scan-to-pdf,
    // sign, OCR) + the VWB application guide.
    expect(slugs.length).toBe(91); // + Lane E BCS written marks guide (22 Dec 2026)
    for (const slug of slugs) expect(typeof slug).toBe('string');
    // Phase 2 (25 Nov 2026) + trust/content batch (28 Nov 2026) +
    // finish batches A + B (28 Nov 2026):
    // the 41 Study Guides live at /guides/<slug>, not /learn/<slug>
    // — the coverage check uses each guide's own path.
    const paths = getGuidePaths(source);
    expect(paths.length).toBe(91);
    expect(new Set(paths).size).toBe(91);
    for (const p of paths) {
      expect(PRERENDER_STATIC_PATHS, `guide not prerendered: ${p}`).toContain(p);
    }
  });
});

describe('normalizeBooksFixture (committed fixture)', () => {
  it('loads all 319 real books (182 + 137 NCTB Class 1-12), skips none, uses doc id + single title', () => {
    const raw = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'));
    const { books, skipped } = normalizeBooksFixture(raw);
    expect(books.length).toBe(319);
    expect(skipped).toBe(0);
    const first = books.find((b) => b.id === 'c8-agriculture');
    expect(first?.title).toBe('কৃষিশিক্ষা');
    expect(first?.subject).toBe('কৃষিশিক্ষা');
    expect(first?.chapterCount).toBe(6);
    expect(first?.questionCount).toBe(106);
    for (const b of books) {
      expect(b.id).toBeTruthy();
      expect(b.title).toBeTruthy();
      expect(b).not.toHaveProperty('slug');
      expect(b).not.toHaveProperty('titleBn');
    }
  });

  it('skips docs without id/title instead of inventing them', () => {
    const { books, skipped } = normalizeBooksFixture([
      { id: 'ok-1', title: 'Real Book' },
      { id: 'no-title' },
      { title: 'No id' },
      null,
    ]);
    expect(books).toEqual([{ id: 'ok-1', title: 'Real Book' }]);
    expect(skipped).toBe(3);
  });
});

describe('buildBookHead agrees with bookSeoData', () => {
  it('produces the same title, description and canonical as src/lib/seo.ts', () => {
    const raw = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'));
    const { books } = normalizeBooksFixture(raw);
    const book = books.find((b) => b.id === 'c8-agriculture');
    expect(book).toBeDefined();
    for (const lang of ['bn', 'en'] as const) {
      const expected = bookSeoData(book!, lang);
      const head = buildBookHead(book!, lang);
      expect(head).toContain(`<title>${expected.title}</title>`);
      expect(head).toContain(`content="${expected.description}"`);
      expect(head).toContain(`rel="canonical" href="${expected.canonical}"`);
      // Book detail pages are noindex, follow with no hreflang
      // (AdSense audit Part B blocker 2, 19 Dec 2026).
      expect(expected.robots).toBe('noindex, follow');
      expect(head).toContain('name="robots" content="noindex, follow"');
      expect(head).not.toContain('hreflang=');
      expect(head).toContain('"@type":"Book"');
      expect(head).toContain('"isAccessibleForFree":true');
      expect(head).toContain('কৃষিশিক্ষা');
    }
  });

  it('prerendered summary HTML carries the same paragraph as lib/seo.ts', () => {
    const raw = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'));
    const { books } = normalizeBooksFixture(raw);
    const book = books.find((b) => b.id === 'c8-agriculture');
    expect(book).toBeDefined();
    for (const lang of ['bn', 'en'] as const) {
      const html = buildBookSummaryHtml(book!, lang);
      expect(html).toContain('data-prerender="book-summary"');
      // The prerendered paragraph IS the client-side paragraph:
      // same formula in src/lib/seo.ts (buildBookSummary) and here.
      expect(html).toContain(buildBookSummaryTs(book!, lang));
      expect(html).toContain(buildBookSummary(book!, lang));
    }
  });

  it('buildBookSummary (mjs) agrees with buildBookSummary (seo.ts)', () => {
    const book = { id: 'x-1', title: 'Bare Book', chapterCount: 5 };
    expect(buildBookSummary(book, 'bn')).toBe(buildBookSummaryTs(book, 'bn'));
    expect(buildBookSummary(book, 'en')).toBe(buildBookSummaryTs(book, 'en'));
    expect(buildBookSummary({ id: 'x-2', title: 'No Counts' }, 'bn')).toBe(
      buildBookSummaryTs({ id: 'x-2', title: 'No Counts' }, 'bn'),
    );
  });

  it('omits counts it does not have', () => {
    const head = buildBookHead({ id: 'x-1', title: 'Bare Book' }, 'bn');
    expect(head).not.toContain('Chapters');
    expect(head).not.toContain('Questions');
  });
});

describe('Firestore REST parsing', () => {
  it('parses a REST book document (doc id from the resource name)', () => {
    const doc = {
      name: 'projects/eduvelto/databases/(default)/documents/books/hons-211001',
      fields: {
        title: { stringValue: 'Some Title' },
        subject: { stringValue: 'Bangla' },
        chapterCount: { integerValue: '3' },
        questionCount: { integerValue: '26' },
      },
    };
    expect(parseFirestoreRestDoc(doc)).toEqual({
      id: 'hons-211001',
      title: 'Some Title',
      subject: 'Bangla',
      chapterCount: 3,
      questionCount: 26,
    });
  });

  it('fails fast on 429 instead of retrying into the quota', async () => {
    const stubFetch = async () => ({ status: 429, ok: false, json: async () => ({}) });
    await expect(fetchBooksFromRest('eduvelto', stubFetch)).rejects.toThrow(/429/);
  });

  it('pages through REST results via runQuery (Published filter, __name__ cursor)', async () => {
    const doc = (id: string) => ({
      name: `projects/p/databases/(default)/documents/books/${id}`,
      fields: { title: { stringValue: id } },
    });
    // A full 300-doc page triggers the cursor fetch; the last page is partial.
    const page1 = Array.from({ length: 300 }, (_, i) => ({ document: doc(`b-${String(i).padStart(3, '0')}`) }));
    const page2 = [{ document: doc('b-999') }];
    const calls: Array<{ url: string; init: unknown }> = [];
    const stubFetch = async (url: string, init: unknown) => {
      calls.push({ url, init });
      return { status: 200, ok: true, json: async () => (calls.length === 1 ? page1 : page2) };
    };
    const books = await fetchBooksFromRest('eduvelto', stubFetch);
    expect(books.length).toBe(301);
    expect(books[0].id).toBe('b-000');
    expect(books[300].id).toBe('b-999');
    expect(calls).toHaveLength(2);
    for (const { url, init } of calls) {
      // Regression guard for the 25 Nov 403: never the list endpoint.
      expect(url).toContain(':runQuery');
      expect(url).not.toContain('/documents/books?');
      const body = JSON.parse((init as { body: string }).body);
      expect(body.structuredQuery.from).toEqual([{ collectionId: 'books' }]);
      expect(body.structuredQuery.where.fieldFilter).toEqual({
        field: { fieldPath: 'reviewStatus' },
        op: 'EQUAL',
        value: { stringValue: 'Published' },
      });
      expect(body.structuredQuery.limit).toBe(300);
      // Cursor paging (P0-1): no offset — offset bills one read per
      // skipped doc. The first page has no cursor; the second starts
      // after the last doc of page 1.
      expect(body.structuredQuery.offset).toBeUndefined();
    }
    expect(JSON.parse((calls[0].init as { body: string }).body).structuredQuery.startAfter).toBeUndefined();
    expect(JSON.parse((calls[1].init as { body: string }).body).structuredQuery.startAfter).toEqual({
      values: [{ referenceValue: 'projects/p/databases/(default)/documents/books/b-299' }],
    });
  });
});

describe('rewriteInternalHrefs', () => {
  it('prefixes public hrefs, leaves assets and prefixed hrefs alone', () => {
    const html = '<a href="/jobs/bcs">x</a><a href="/library">y</a><a href="/">h</a><link href="/manifest.webmanifest"><img src="/og-image.jpg">';
    const out = rewriteInternalHrefs(html, 'bn');
    expect(out).toContain('href="/bn/jobs/bcs"');
    expect(out).toContain('href="/bn/library"');
    expect(out).toContain('href="/bn"');
    expect(out).toContain('href="/manifest.webmanifest"');
    expect(out).toContain('src="/og-image.jpg"');
    expect(rewriteInternalHrefs('<a href="/en/jobs">x</a>', 'bn')).toContain('href="/en/jobs"');
  });
});

describe('buildHubLinksHtml (12 Dec 2026 SEO audit)', () => {
  it('hubs get crawlable contextual links in the page language', () => {
    const bn = buildHubLinksHtml('/tools', 'bn')!;
    expect(bn).toContain('href="/bn/tools/pdf-merger"');
    expect(bn).toContain('href="/bn/dictionary"');
    const en = buildHubLinksHtml('/dictionary', 'en')!;
    expect(en).toContain('href="/en/dictionary/translator"');
    for (const hub of ['/tools', '/dictionary', '/jobs', '/admissions', '/news', '/question-maker', '/library']) {
      const html = buildHubLinksHtml(hub, 'bn')!;
      const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
      expect(hrefs.length).toBeGreaterThanOrEqual(6);
      expect(hrefs.every((h) => h.startsWith('/bn/'))).toBe(true);
    }
  });

  it('non-hub pages get no link block', () => {
    expect(buildHubLinksHtml('/tools/pdf-merger', 'bn')).toBeUndefined();
    expect(buildHubLinksHtml('/', 'bn')).toBeUndefined();
  });
});

describe('jobs/admissions hub prerender templates (17 Dec 2026)', () => {
  it('SSR preloads every jobs/admissions page component and retries shell renders', () => {
    const entryServer = readFileSync(join(process.cwd(), 'src', 'entry-server.tsx'), 'utf8');
    for (const page of [
      'JobsPage',
      'JobHubPage',
      'JobsCommonPage',
      'JobGuidePage',
      'PublicBcsEnglishPage',
      'RecentRepeatedPage',
      'PracticeDraftsPage',
      'SyllabusMockPage',
      'AdmissionsIndexPage',
      'AdmissionUnitPage',
      'NursingMockPage',
      'NuHubPage',
      'NuGroupPage',
    ]) {
      expect(entryServer, `${page} missing from ssrReady preloads`).toContain(`import('./pages/${page}')`);
    }
    const prerender = readFileSync(join(process.cwd(), 'scripts', 'prerender.mjs'), 'utf8');
    // 19 Dec 2026 (AdSense P0): the shell-retry covers EVERY url
    // (the old section allowlist left trust/class/games/life shells),
    // and a retry that gains the H1 is accepted even when shorter.
    expect(prerender).toContain("retry.html.includes('<h1')");
    expect(prerender).not.toContain('dictionary|jobs|admissions');
    expect(PRERENDER_STATIC_PATHS).toContain('/jobs');
    expect(PRERENDER_STATIC_PATHS).toContain('/admissions');
  });
});

describe('dictionary Function-serving data + shell (15 Dec 2026, 20k file limit)', () => {
  it('buildDictionaryWordsData keys by slug with the thin flag', () => {
    const data = buildDictionaryWordsData(
      [
        { w: 'infection', pos: 'n', def: 'spread of disease', bn: 'সংক্রমণ', ex: 'It spread.', ipa: '/x/' },
        { w: 'ice cream', pos: 'n', def: 'frozen dessert', bn: 'আইসক্রিম', ex: '', ipa: '' },
      ],
      new Set(['ice-cream']),
    );
    expect(data.infection).toEqual(['infection', 'n', 'spread of disease', 'সংক্রমণ', 'It spread.', '/x/', 0, null]);
    expect(data['ice-cream'][6]).toBe(1);
  });

  it('buildDictionaryShell strips home SEO and leaves both markers', () => {
    const template =
      '<!doctype html>\n<html lang="bn">\n  <head>\n    <title>Home</title>\n    <link rel="canonical" href="https://eduvelto.com/" />\n  </head>\n  <body>\n    <div id="root">loader</div>\n    <script>var x = 1;</script>\n    <script type="module" src="/assets/index.js"></script>\n  </body>\n</html>';
    const shell = buildDictionaryShell(template);
    expect(shell).toContain('<!--DICT_HEAD-->');
    expect(shell).toContain('<!--DICT_BODY-->');
    expect(shell).not.toContain('<title>Home</title>');
    expect(shell).not.toContain('rel="canonical"');
    expect(shell).toContain('/assets/index.js');
  });
});

describe('buildSitemapXml / buildRobotsTxt', () => {
  it('emits one <loc> per indexable locale, each with reciprocal hreflang (lane E, 21 Dec 2026)', () => {
    const xml = buildSitemapXml([
      { loc: 'https://eduvelto.com/bn/jobs/bcs', bn: 'https://eduvelto.com/bn/jobs/bcs', en: 'https://eduvelto.com/en/jobs/bcs' },
      { loc: 'https://eduvelto.com/bn/books/hons-211001', bn: 'https://eduvelto.com/bn/books/hons-211001', en: 'https://eduvelto.com/en/books/hons-211001' },
      // No en key = en not indexable (en dictionary entry /
      // Bangla-only page): bn loc only, x-default falls back to bn.
      { loc: 'https://eduvelto.com/bn/dictionary/be', bn: 'https://eduvelto.com/bn/dictionary/be' },
    ]);
    // bn + en for the first two, bn only for the third.
    expect(xml.match(/<loc>/g)?.length).toBe(5);
    expect(xml).toContain('<loc>https://eduvelto.com/en/jobs/bcs</loc>');
    expect(xml).not.toContain('https://eduvelto.com/en/dictionary/be');
    expect(xml).not.toMatch(/<loc>https:\/\/eduvelto\.com\/(jobs|books)\//);
    expect(xml).toContain('hreflang="x-default" href="https://eduvelto.com/en/jobs/bcs"');
    expect(xml).toContain('hreflang="x-default" href="https://eduvelto.com/bn/dictionary/be"');
    // Every loc lists itself among its own alternates.
    for (const block of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
      const loc = /<loc>([^<]+)<\/loc>/.exec(block[1])![1];
      expect(block[1]).toContain(`href="${loc}"`);
    }
  });

  it('emits <lastmod> only for entries with a real verifiedDate (21 Dec 2026)', () => {
    const xml = buildSitemapXml([
      { loc: 'https://eduvelto.com/bn/news/x', bn: 'https://eduvelto.com/bn/news/x', en: 'https://eduvelto.com/en/news/x', lastmod: '2026-12-20' },
      { loc: 'https://eduvelto.com/bn/dictionary/ability', bn: 'https://eduvelto.com/bn/dictionary/ability', en: 'https://eduvelto.com/en/dictionary/ability' },
      { loc: 'https://eduvelto.com/bn/tools/pdf-compressor', bn: 'https://eduvelto.com/bn/tools/pdf-compressor', en: 'https://eduvelto.com/en/tools/pdf-compressor', lastmod: 'not-a-date' },
    ]);
    // One per locale version of the news entry (bn + en locs).
    expect(xml.match(/<lastmod>/g)?.length).toBe(2);
    expect(xml).toContain('<lastmod>2026-12-20</lastmod>');
  });

  it('splitSitemapUrls partitions tools vs bd with no overlap; index lists only the two (23 Dec 2026 dedupe)', () => {
    const urls = [
      { loc: 'https://eduvelto.com/bn/tools/word-counter', bn: 'https://eduvelto.com/bn/tools/word-counter', en: 'https://eduvelto.com/en/tools/word-counter' },
      { loc: 'https://eduvelto.com/bn/jobs/bcs', bn: 'https://eduvelto.com/bn/jobs/bcs', en: 'https://eduvelto.com/en/jobs/bcs' },
      { loc: 'https://eduvelto.com/bn/dictionary/be', bn: 'https://eduvelto.com/bn/dictionary/be' },
      // En-only non-tool entry must still land in bd — the index no
      // longer lists the union sitemap.xml, so a dropped entry here
      // would leave submission entirely.
      { loc: 'https://eduvelto.com/en/guides/x', en: 'https://eduvelto.com/en/guides/x' },
    ];
    const { tools, bd } = splitSitemapUrls(urls);
    expect(tools.map((u) => u.loc)).toEqual(['https://eduvelto.com/bn/tools/word-counter']);
    expect(bd.map((u) => u.loc)).toEqual([
      'https://eduvelto.com/bn/jobs/bcs',
      'https://eduvelto.com/bn/dictionary/be',
      'https://eduvelto.com/en/guides/x',
    ]);
    // Partition: union is the whole set, intersection empty — no
    // URL is submitted twice.
    expect(tools.length + bd.length).toBe(urls.length);
    const index = buildSitemapIndexXml();
    for (const n of ['sitemap-tools.xml', 'sitemap-bd.xml']) {
      expect(index).toContain(`<loc>https://eduvelto.com/${n}</loc>`);
    }
    expect(index).not.toContain('<loc>https://eduvelto.com/sitemap.xml</loc>');
  });

  it('parseSlugVerifiedDates never borrows the next entry date', () => {
    const map = parseSlugVerifiedDates(
      "slug: 'a', verifiedDate: '2026-12-01', slug: 'b', headline: 'x', slug: 'c', verifiedDate: '2026-12-19'",
    );
    expect(map.get('a')).toBe('2026-12-01');
    expect(map.has('b')).toBe(false);
    expect(map.get('c')).toBe('2026-12-19');
  });

  it('loadSitemapLastmods covers news + answers only, from real data', () => {
    const map = loadSitemapLastmods(process.cwd());
    const news = [...map.keys()].filter((k) => k.startsWith('/news/'));
    const answers = [...map.keys()].filter((k) => k.startsWith('/answers/'));
    expect(news.length).toBeGreaterThan(90);
    expect(answers.length).toBeGreaterThan(200);
    expect(map.size).toBe(news.length + answers.length);
    for (const date of map.values()) expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('allows / and disallows /app/, with a Sitemap line, and does not block /books/ or /login', () => {
    // Slice D (18 Dec 2026): /login + /register are crawlable so
    // crawlers can see their noindex header/meta — a disallowed URL
    // can still be indexed URL-only.
    const robots = buildRobotsTxt();
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Disallow: /app/');
    expect(robots).not.toContain('Disallow: /login');
    expect(robots).not.toContain('Disallow: /register');
    // Only the index is advertised (23 Dec 2026): naming the
    // children or the union sitemap.xml submitted every URL twice.
    expect(robots).toContain('Sitemap: https://eduvelto.com/sitemap-index.xml');
    expect(robots).not.toContain('Sitemap: https://eduvelto.com/sitemap.xml');
    expect(robots).not.toContain('Sitemap: https://eduvelto.com/sitemap-tools.xml');
    expect(robots).not.toContain('Sitemap: https://eduvelto.com/sitemap-bd.xml');
    expect(robots.match(/^Sitemap:/gm)).toHaveLength(1);
    expect(robots).not.toContain('Disallow: /books/');
  });

  it('disallows the login-gated /exam + /progress + /routine (not in the sitemap — Day 1 audit fix, 26 Nov 2026)', () => {
    // /exam + /progress are login-gated and stay OUT of the sitemap
    // (duplicate routes render them under /:lang too — no redirect),
    // so robots.txt disallows them, as it does /routine.
    const robots = buildRobotsTxt();
    expect(robots).toContain('Disallow: /exam');
    expect(robots).toContain('Disallow: /progress');
    expect(robots).toContain('Disallow: /routine');
    // 16 Dec 2026: lang-prefixed twins too (robots is prefix-from-root).
    expect(robots).toContain('Disallow: /bn/exam');
    expect(robots).toContain('Disallow: /en/progress');
    expect(robots).not.toContain('Disallow: /bn/tools');
    expect(robots).not.toContain('Disallow: /bn/dictionary');
  });
});

describe('bn/en-only prerender (owner order 22 Dec 2026)', () => {
  it('PHASED_LANGS is exactly bn + en', () => {
    expect([...PHASED_LANGS]).toEqual(['bn', 'en']);
  });

  it('PHASED_BARE_PATHS is the 6 core pages + the top-20 tools (26 paths)', () => {
    expect(PHASED_BARE_PATHS).toHaveLength(26);
    for (const p of ['/', '/tools', '/free-quiz', '/about', '/support', '/contact']) {
      expect(PHASED_BARE_PATHS).toContain(p);
    }
    expect(TOP_20_TOOL_SLUGS).toHaveLength(20);
    for (const slug of TOP_20_TOOL_SLUGS) {
      expect(PHASED_BARE_PATHS).toContain(`/tools/${slug}`);
    }
  });

  it('langsForPath gives bn/en to every path, no removed locale', () => {
    expect(langsForPath('/')).toEqual(PHASED_LANGS);
    expect(langsForPath('/tools/pdf-merger')).toEqual(PHASED_LANGS);
    expect(langsForPath('/free-quiz')).toEqual(PHASED_LANGS);
    expect(isPhasedPath('/tools/pdf-merger')).toBe(true);
    expect(isPhasedPath('/jobs/bcs')).toBe(false);
    expect(isPhasedPath('/tools/word-counter')).toBe(true);
    expect(isPhasedPath('/tools/sql-formatter')).toBe(false);
    expect(langsForPath('/jobs/bcs')).toEqual(['bn', 'en']);
    expect(langsForPath('/tools/sql-formatter')).toEqual(['bn', 'en']);
    // 22 Dec 2026: Spanish/Arabic/Portuguese extras removed with the
    // locales themselves; those URLs 301 to /en at the edge.
    expect(langsForPath('/privacy-policy')).toEqual(['bn', 'en']);
    expect(langsForPath('/tools/unicode-to-bijoy-converter')).toEqual(['bn', 'en']);
    expect(langsForPath('/tools/bijoy-to-unicode-converter')).toEqual(['bn', 'en']);
    expect(indexableLangsForPath('/tools/unicode-to-bijoy-converter')).toEqual(['bn', 'en']);
  });

  it('indexableLangsForPath matches the seo.ts locale rule (5 Dec 2026, locale-noindex build)', () => {
    // bn everywhere; en everywhere except the Bangla-only QPG pages;
    // es for the real Spanish policy and the tools hub (15 Dec 2026);
    // the other phased languages have no complete page yet.
    expect(indexableLangsForPath('/')).toEqual(['bn', 'en']);
    expect(indexableLangsForPath('/tools/printable-paper-generator')).toEqual(['bn', 'en']);
    expect(indexableLangsForPath('/privacy-policy')).toEqual(['bn', 'en']);
    expect(indexableLangsForPath('/tools')).toEqual(['bn', 'en']);
    for (const p of [
      '/custom-paper',
      '/pricing',
      '/question-paper-generator',
      '/question-maker',
      '/omr-evaluator',
    ]) {
      expect(indexableLangsForPath(p)).toEqual(['bn']);
    }
    expect(indexableLangsForPath('/store')).toEqual(['bn', 'en']);
  });

  it('buildSitemapXml emits bn/en alternates only, never a removed locale', () => {
    const xml = buildSitemapXml([
      {
        loc: 'https://eduvelto.com/bn/free-quiz',
        bn: 'https://eduvelto.com/bn/free-quiz',
        en: 'https://eduvelto.com/en/free-quiz',
        hi: 'https://eduvelto.com/hi/free-quiz',
        ar: 'https://eduvelto.com/ar/free-quiz',
        es: 'https://eduvelto.com/es/free-quiz',
        pt: 'https://eduvelto.com/pt/free-quiz',
        fr: 'https://eduvelto.com/fr/free-quiz',
        id: 'https://eduvelto.com/id/free-quiz',
      },
      { loc: 'https://eduvelto.com/bn/jobs/bcs', bn: 'https://eduvelto.com/bn/jobs/bcs', en: 'https://eduvelto.com/en/jobs/bcs' },
    ]);
    for (const lang of ['bn', 'en']) {
      expect(xml).toContain(`hreflang="${lang}" href="https://eduvelto.com/${lang}/free-quiz"`);
    }
    for (const lang of ['hi', 'ar', 'es', 'pt', 'fr', 'id']) {
      expect(xml).not.toContain(`hreflang="${lang}"`);
    }
    expect(xml).toContain('hreflang="x-default" href="https://eduvelto.com/en/free-quiz"');
    // The bn/en-only URL must NOT gain phased alternates.
    expect(xml).not.toContain('https://eduvelto.com/hi/jobs/bcs');
  });
});

// ---------------------------------------------------------------------------
// Phase 2b — __INITIAL_DATA__ payload (25 Nov 2026).
// ---------------------------------------------------------------------------

describe('normalizeBooksFixture carries the payload fields', () => {
  it('c8-agriculture carries bilingual/educationType/marks', () => {
    const raw = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'));
    const { books } = normalizeBooksFixture(raw);
    const first = books.find((b) => b.id === 'c8-agriculture');
    expect(first?.bilingual).toBe(false);
    expect(first?.educationType).toBe('Class 8');
    expect(first?.marks).toBe(100);
    expect(books.filter((b) => b.bilingual === true).length).toBe(42);
  });
});

describe('normalizeChaptersFixture (committed fixture)', () => {
  it('loads all 991 real chapters, skips none', () => {
    const raw = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'));
    const { chapters, skipped } = normalizeChaptersFixture(raw);
    expect(chapters.length).toBe(991);
    expect(skipped).toBe(0);
    expect(chapters.filter((c) => c.reviewStatus === 'Published').length).toBe(991);
    expect(chapters.filter((c) => c.reviewStatus === 'Under Review').length).toBe(0);
    // The fixture carries NO isPreview flags:
    // guest payloads honestly carry zero chapters until the loader
    // sets isPreview on live rows.
    expect(chapters.filter((c) => c.isPreview === true).length).toBe(0);
    const agri = chapters.filter((c) => c.bookId === 'c8-agriculture');
    expect(agri.map((c) => c.id)).toEqual([
      'c8-agriculture--ch-01', 'c8-agriculture--ch-02', 'c8-agriculture--ch-03',
      'c8-agriculture--ch-04', 'c8-agriculture--ch-05', 'c8-agriculture--ch-06',
    ]);
    expect(agri.map((c) => c.order)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('skips docs without id/bookId/title instead of inventing them', () => {
    const { chapters, skipped } = normalizeChaptersFixture([
      { id: 'c-1', bookId: 'b-1', title: 'Real Chapter' },
      { id: 'no-book' },
      { bookId: 'b-1', title: 'No id' },
      null,
    ]);
    expect(chapters).toEqual([
      { id: 'c-1', bookId: 'b-1', title: 'Real Chapter', isPreview: false },
    ]);
    expect(skipped).toBe(3);
  });
});

describe('parseChapterRestDoc / fetchChaptersFromRest', () => {
  it('parses a REST chapter document', () => {
    const doc = {
      name: 'projects/eduvelto/databases/(default)/documents/chapters/hons-211001--part-a',
      fields: {
        bookId: { stringValue: 'hons-211001' },
        title: { stringValue: '10 Short Questions (1 mark each)' },
        part: { stringValue: 'A' },
        set: { integerValue: '1' },
        order: { integerValue: '1' },
        questionCount: { integerValue: '10' },
        reviewStatus: { stringValue: 'Published' },
        isPreview: { booleanValue: true },
      },
    };
    expect(parseChapterRestDoc(doc)).toEqual({
      id: 'hons-211001--part-a',
      bookId: 'hons-211001',
      title: '10 Short Questions (1 mark each)',
      part: 'A',
      set: 1,
      order: 1,
      questionCount: 10,
      reviewStatus: 'Published',
      isPreview: true,
    });
  });

  it('fails fast on 429 instead of retrying into the quota', async () => {
    const stubFetch = async () => ({ status: 429, ok: false, json: async () => ({}) });
    await expect(fetchChaptersFromRest('eduvelto', stubFetch)).rejects.toThrow(/429/);
  });

  it('chapters query is a Published + isPreview composite filter (gatedContentRead)', async () => {
    const page = [
      {
        document: {
          name: 'projects/p/databases/(default)/documents/chapters/c-1',
          fields: {
            bookId: { stringValue: 'b-1' },
            title: { stringValue: 'Ch 1' },
            order: { integerValue: '1' },
            reviewStatus: { stringValue: 'Published' },
            isPreview: { booleanValue: true },
          },
        },
      },
    ];
    let captured: unknown = null;
    const stubFetch = async (_url: string, init: unknown) => {
      captured = init;
      return { status: 200, ok: true, json: async () => page };
    };
    const chapters = await fetchChaptersFromRest('eduvelto', stubFetch);
    expect(chapters.map((c) => c.id)).toEqual(['c-1']);
    const body = JSON.parse((captured as { body: string }).body);
    expect(body.structuredQuery.where).toEqual({
      compositeFilter: {
        op: 'AND',
        filters: [
          {
            fieldFilter: {
              field: { fieldPath: 'reviewStatus' },
              op: 'EQUAL',
              value: { stringValue: 'Published' },
            },
          },
          {
            fieldFilter: {
              field: { fieldPath: 'isPreview' },
              op: 'EQUAL',
              value: { booleanValue: true },
            },
          },
        ],
      },
    });
  });
});

describe('buildClassLevelCounts (committed fixture)', () => {
  it('counts all six levels from the books (loader stats cover only four)', () => {
    const raw = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'));
    const { books } = normalizeBooksFixture(raw);
    const counts = buildClassLevelCounts(books);
    expect(counts).toEqual([
      { slug: 'class-1-5', bookCount: 33, subjectCount: 9 },
      { slug: 'class-6-8', bookCount: 78, subjectCount: 26 },
      { slug: 'class-9-10', bookCount: 59, subjectCount: 34 },
      { slug: 'hsc', bookCount: 42, subjectCount: 6 },
      { slug: 'technical', bookCount: 72, subjectCount: 3 },
      { slug: 'madrasa', bookCount: 35, subjectCount: 1 },
    ]);
    // Every fixture book belongs to exactly one level (Honours was
    // removed 30 Nov 2026 and is not in the fixture), so the level
    // total is the whole fixture: 319.
    expect(counts.reduce((s, c) => s + c.bookCount, 0)).toBe(319);
  });

  it('agrees with the TS booksForClass / subjectsForClass formulas', () => {
    // The .mjs mirror table (CLASS_LEVEL_BOOK_FILTERS) must stay in
    // sync with CLASS_LEVELS — this cross-check fails the suite on
    // drift instead of shipping wrong counts.
    const raw = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'));
    const { books } = normalizeBooksFixture(raw);
    const counts = buildClassLevelCounts(books);
    const tsBooks = books as unknown as Book[];
    expect(CLASS_LEVELS.map((d) => d.slug)).toEqual(counts.map((c) => c.slug));
    for (const def of CLASS_LEVELS) {
      const c = counts.find((x) => x.slug === def.slug);
      expect(c?.bookCount, `${def.slug} bookCount`).toBe(booksForClass(tsBooks, def).length);
      expect(c?.subjectCount, `${def.slug} subjectCount`).toBe(subjectsForClass(tsBooks, def).length);
    }
  });
});

describe('__INITIAL_DATA__ payload builders', () => {
  it('buildBookPayload carries the book + preview chapters only', () => {
    const raw = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'));
    const { books } = normalizeBooksFixture(raw);
    const { chapters } = normalizeChaptersFixture(raw);
    const book = books.find((b) => b.id === 'c8-agriculture');
    const preview = chapters.filter(
      (c) => c.bookId === 'c8-agriculture' && c.reviewStatus === 'Published' && c.isPreview === true,
    );
    expect(book).toBeDefined();
    if (!book) throw new Error('fixture book c8-agriculture missing');
    const payload = buildBookPayload('/bn/books/c8-agriculture', book, preview);
    expect(payload.kind).toBe('book');
    expect(payload.path).toBe('/bn/books/c8-agriculture');
    expect(payload.book.title).toBe(book?.title);
    expect(payload.book.marks).toBe(100);
    expect(payload.chapters).toEqual([]);
    // No lesson/question content ever rides in a payload.
    expect(JSON.stringify(payload)).not.toContain('questions');
  });

  it('buildLibraryPayload carries the first 50 in NCTB-first order (26 Dec 2026)', () => {
    const raw = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'));
    const { books } = normalizeBooksFixture(raw);
    const payload = buildLibraryPayload('/bn/books', books);
    expect(payload.kind).toBe('library');
    expect(payload.books).toHaveLength(50);
    expect(payload.hasMore).toBe(true);
    // NCTB textbooks first: all 50 payload books are NCTB listings,
    // starting from Class 1; lastDocId is the last payload book.
    expect(payload.books.every((b) => b.sourceType === 'nctb-official')).toBe(true);
    expect(payload.books[0].classLevel).toBe('Class 1');
    expect(payload.lastDocId).toBe(payload.books[49].id);
    // Never the whole library on one page.
    expect(payload.books.length).toBeLessThan(books.length);
  });

  it('buildClassIndexPayload carries all six levels', () => {
    const raw = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'));
    const { books } = normalizeBooksFixture(raw);
    const payload = buildClassIndexPayload('/bn/class', books);
    expect(payload?.kind).toBe('class-index');
    expect(payload?.levels).toHaveLength(6);
    expect(payload?.levels.reduce((s, l) => s + l.bookCount, 0)).toBe(319);
  });

  it('buildClassDetailPayload carries first book page + aggregates (19 Dec 2026)', () => {
    const raw = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'));
    const { books } = normalizeBooksFixture(raw);
    const payload = buildClassDetailPayload('/bn/class/hsc', 'hsc', books);
    expect(payload?.kind).toBe('class-detail');
    expect(payload?.slug).toBe('hsc');
    expect(payload?.bookCount).toBe(42);
    expect(payload?.books).toHaveLength(20); // dashboard page size
    expect(payload?.subjects.reduce((s, x) => s + x.bookCount, 0)).toBe(42);
    // No counts in public payloads (23 Dec 2026).
    expect(payload).not.toHaveProperty('totalChapters');
    expect(JSON.stringify(payload)).not.toContain('questionCount');
    // Every carried book belongs to the level; no question content.
    for (const b of payload?.books ?? []) {
      expect(b.educationType).toBe('HSC');
      expect(b.classLevel).toBe('HSC');
    }
    expect(JSON.stringify(payload)).not.toContain('"questions"');
    // Unknown slug: no payload (page loads live, never a fake seed).
    expect(buildClassDetailPayload('/bn/class/nope', 'nope', books)).toBeNull();
    // Class 6–8 matches on classLevel alone (NCTB rows carry mixed
    // educationType) — mirror of levelMatchesRow in classLevels.ts.
    const mixed = [
      { id: 'c6-bangla', title: 'Class 6 Bangla', educationType: 'NCTB', classLevel: 'Class 6', department: 'Bangla', questionCount: 0, chapterCount: 5 },
      ...books,
      { id: 'ssc-leak', title: 'SSC leak', educationType: 'NCTB', classLevel: 'SSC', department: 'Bangla', questionCount: 0, chapterCount: 5 },
    ];
    const c68 = buildClassDetailPayload('/bn/class/class-6-8', 'class-6-8', mixed as never);
    expect(c68?.bookCount).toBe(79); // 78 fixture Class 6-8 + 1 mixed NCTB row
    expect(c68?.books.map((b) => b.id)).toContain('c6-bangla');
    expect(c68?.books.map((b) => b.id)).not.toContain('ssc-leak');
  });
});

describe('__INITIAL_DATA__ script tag (CSP-safe carrier)', () => {
  it('safeJsonForInlineScript escapes </script> and U+2028/2029', () => {
    const out = safeJsonForInlineScript({ t: 'a</script>b c d' });
    expect(out).not.toContain('</script>');
    expect(out).toContain('\\u003c/script\\u003e');
    expect(out).toContain('\\u2028');
    expect(out).toContain('\\u2029');
    expect(JSON.parse(out)).toEqual({ t: 'a</script>b c d' });
  });

  it('the tag is a JSON data block, never an executable inline script', () => {
    const tag = buildInitialDataScriptTag({
      kind: 'book',
      path: '/bn/books/hons-211001',
      book: { id: 'hons-211001', title: 'T' },
      chapters: [],
    });
    expect(tag).toContain('id="__INITIAL_DATA__"');
    expect(tag).toContain('type="application/json"');
    // No executable assignment: the hash-only script-src CSP would
    // block `window.__INITIAL_DATA__ = ...` in production.
    expect(tag).not.toContain('window.__INITIAL_DATA__ =');
    expect(tag).toContain('hons-211001');
  });

  it('insertInitialDataScript places the tag after #root, before the bundle script', () => {
    const html =
      '<html><body><div id="root">\napp\n    </div>\n    <script>\ntheme\n</script>\n    <script type="module" src="/assets/index-abc.js"></script></body></html>';
    const out = insertInitialDataScript(html, '<script id="__INITIAL_DATA__" type="application/json">{}</script>');
    expect(out.indexOf('__INITIAL_DATA__')).toBeGreaterThan(out.indexOf('</div>'));
    expect(out.indexOf('__INITIAL_DATA__')).toBeLessThan(out.indexOf('type="module"'));
    expect(out).toContain('app');
  });

  it('insertInitialDataScript leaves unknown template shapes unchanged', () => {
    expect(insertInitialDataScript('<html>no root here</html>', '<script id="x"></script>')).toBe(
      '<html>no root here</html>',
    );
  });
});

describe('getAcademicPracticePaths — Education Hub (26 Nov 2026)', () => {
  it('derives hub + subject + chapter paths from EVERY per-subject pool file (1,588: 1 hub + 118 subjects + 1,469 chapters)', () => {
    // Same directory scan the prerender script uses. A hardcoded
    // 6-file list silently dropped the six Class 6 subject files
    // (BanglaGrammar, MathDepth, ScienceDepth, Ict, Agriculture,
    // HomeScience) — 68 paths were neither prerendered nor sitemapped.
    // This pins the count so a future missed file fails loudly.
    const files = readdirSync(join(process.cwd(), 'src', 'lib'))
      .filter(
        (f) =>
          f.startsWith('publicAcademic') &&
          !f.startsWith('publicAcademicCq') &&
          f.endsWith('.ts') &&
          f !== 'publicAcademic.ts' &&
          // Derived chapters lookup (6 Dec 2026, performance split) —
          // not a pool file; its chapters are already in the files above.
          f !== 'publicAcademicChaptersSlim.ts',
      )
      .sort();
    expect(files).toHaveLength(35);
    const source = files
      .map((f) => readFileSync(join(process.cwd(), 'src', 'lib', f), 'utf8'))
      .join('\n');
    const paths = getAcademicPracticePaths(source);
    expect(paths).toHaveLength(1588);
    expect(paths[0]).toBe('/learn/practice');
    for (const s of [
      'bangla-grammar',
      'math-depth',
      'science-depth',
      'ict',
      'agriculture',
      'home-science',
    ]) {
      expect(paths).toContain(`/learn/practice/class-6/${s}`);
      expect(paths).toContain(`/learn/practice/class-7/${s}`);
      expect(paths).toContain(`/learn/practice/class-8/${s}`);
    }
    expect(paths).toContain(
      '/learn/practice/class-6/math-depth/acad-class-6-mat-depth-chapter-1',
    );
    expect(paths).toContain('/learn/practice/class-6/ict/acad-class-6-ict-chapter-1');
    expect(paths).toContain('/learn/practice/class-6/english/acad-class-6-eng-lesson-27');
    expect(paths).toContain('/learn/practice/class-7/english/acad-class-7-eng-unit-1');
    expect(paths).toContain(
      '/learn/practice/class-7/math-depth/acad-class-7-mat-depth-chapter-1',
    );
    // Class 7 Science has no regular chapter 3 (both its questions
    // are REJECTED) — but the depth pool does, so only the depth
    // chapter 3 path exists.
    expect(paths).not.toContain('/learn/practice/class-7/science/acad-class-7-sci-chapter-3');
    expect(paths).toContain(
      '/learn/practice/class-7/science-depth/acad-class-7-sci-depth-chapter-3',
    );
    // Class 8: all twelve subjects have paths, including the edge-case
    // chapter ids (dotted grammar sub-number, Agriculture পাঠ-level
    // chapter, unnumbered Bangla lesson).
    expect(paths).toContain('/learn/practice/class-8/english/acad-class-8-eng-unit-1');
    expect(paths).toContain(
      '/learn/practice/class-8/math-depth/acad-class-8-mat-depth-chapter-1',
    );
    expect(paths).toContain(
      '/learn/practice/class-8/bangla-grammar/acad-class-8-bgr-chapter-1-1',
    );
    expect(paths).toContain(
      '/learn/practice/class-8/agriculture/acad-class-8-agr-chapter-3-lesson-6',
    );
    expect(paths).toContain('/learn/practice/class-8/bangla/acad-class-8-ban-lesson-1');
    // Class 9: all twenty-four subjects have paths, including the
    // topical chapters (ICT has no canonical chapter titles, so its
    // chapters are topic-keyed) and the depth subjects with their own
    // titles (physics-depth Ch6 keeps its own wording).
    expect(paths).toContain('/learn/practice/class-9/math');
    expect(paths).toContain('/learn/practice/class-9/bangla-1st');
    expect(paths).toContain('/learn/practice/class-9/physics-depth');
    expect(paths).toContain('/learn/practice/class-9/math/acad-class-9-mat-chapter-1');
    expect(paths).toContain('/learn/practice/class-9/ict/acad-class-9-ict-topic-1');
    expect(paths).toContain(
      '/learn/practice/class-9/bangla-1st/acad-class-9-ban-1st-topic-1',
    );
    expect(paths).toContain(
      '/learn/practice/class-9/physics-depth/acad-class-9-phy-depth-chapter-6',
    );
    // Class 10 shares the Class 9 pool — the same paths exist under
    // class-10 (same chapter IDs, no separate Class 10 set).
    expect(paths).toContain('/learn/practice/class-10/math');
    expect(paths).toContain('/learn/practice/class-10/bangla-1st');
    expect(paths).toContain('/learn/practice/class-10/math/acad-class-9-mat-chapter-1');
    expect(paths).toContain('/learn/practice/class-10/ict/acad-class-9-ict-topic-1');
    expect(paths.filter((p) => p.startsWith('/learn/practice/class-9'))).toHaveLength(347);
    expect(paths.filter((p) => p.startsWith('/learn/practice/class-10'))).toHaveLength(347);
    // Class 11 (26 Nov 2026): all seventeen subjects have paths,
    // including the four new subjects (islamic-history, logic,
    // psychology, statistics), the English Units, and the 1st/2nd
    // paper chapter distinction (Chemistry and Physics units 2/3/4/5
    // exist in both papers with different titles).
    expect(paths).toContain('/learn/practice/class-11/physics');
    expect(paths).toContain('/learn/practice/class-11/english/acad-class-11-eng-unit-1');
    expect(paths).toContain('/learn/practice/class-11/english/acad-class-11-eng-unit-6');
    expect(paths).toContain('/learn/practice/class-11/english/acad-class-11-eng-unit-12');
    expect(paths).toContain('/learn/practice/class-11/islamic-history');
    expect(paths).toContain('/learn/practice/class-11/logic');
    expect(paths).toContain('/learn/practice/class-11/psychology');
    expect(paths).toContain('/learn/practice/class-11/statistics');
    expect(paths).toContain(
      '/learn/practice/class-11/chemistry/acad-class-11-che-p1-chapter-3',
    );
    expect(paths).toContain(
      '/learn/practice/class-11/chemistry/acad-class-11-che-p2-chapter-3',
    );
    expect(paths).toContain(
      '/learn/practice/class-11/physics/acad-class-11-phy-p1-chapter-2',
    );
    expect(paths).toContain(
      '/learn/practice/class-11/physics/acad-class-11-phy-p2-chapter-1',
    );
    expect(paths.filter((p) => p.startsWith('/learn/practice/class-11'))).toHaveLength(227);
    // Class 12 shares the Class 11 pool — the same 227 paths exist
    // under class-12 (same chapter IDs, no separate Class 12 set).
    expect(paths).toContain('/learn/practice/class-12/physics');
    expect(paths).toContain('/learn/practice/class-12/english/acad-class-11-eng-unit-1');
    expect(paths).toContain('/learn/practice/class-12/islamic-history');
    expect(paths).toContain(
      '/learn/practice/class-12/chemistry/acad-class-11-che-p2-chapter-3',
    );
    expect(paths.filter((p) => p.startsWith('/learn/practice/class-12'))).toHaveLength(227);
    // Unverified classes never get a path — the honest empty moved to
    // Honours (no verified practice questions yet).
    expect(paths.filter((p) => p.startsWith('/learn/practice/honours'))).toEqual([]);
  });
});

describe('getToolPaths — 100-tools project (26 Nov 2026)', () => {
  it('derives the hub + one path per tool from toolsMeta.ts (/tools + every live tool)', () => {
    // Same source the prerender script reads. A future tool adds its
    // path here automatically — no prerender-list edit per tool.
    // 2 Dec 2026: 312 handwritten slugs (288 + 24 tools batch) +
    // the tools-generator specs, INCLUDING the Lab Test Result Checker — owner
    // lifted the MBBS-review gate 12:13, so PRERENDER_EXCLUDED_TOOL_SLUGS
    // is empty and the checker prerenders + sitemaps like every other
    // tool — and PDF to Word, the 172nd tool, added the same day.
    // (The 2 owner-approved duplicate tools, pdf-page-extractor and
    // jpg-to-pdf, were removed 28 Nov 2026: 267 -> 265.)
    const source = readFileSync(join(process.cwd(), 'src', 'lib', 'toolsMeta.ts'), 'utf8');
    const paths = getToolPaths(source);
    // 20 Dec 2026 Stage A: 3 unpublished health tools excluded from prerender.
    expect(paths).toHaveLength(TOOLS_META.length + 1 - 3);
    expect(paths[0]).toBe('/tools');
    expect(paths).not.toContain('/tools/lab-test-result-checker');
    expect(paths).not.toContain('/tools/medicine-dosage-calculator');
    expect(paths).not.toContain('/tools/blood-alcohol-calculator');
    expect(new Set(paths).size).toBe(paths.length);
    for (const slug of [
      'pdf-merger',
      'loan-emi-calculator',
      'bmi-calculator',
      'cv-builder',
      'zakat-calculator',
      'video-compressor',
      'music-player',
      'bkash-nagad-calculator',
      'certificate-maker',
      'background-remover',
      'pdf-to-word',
    ]) {
      expect(paths).toContain(`/tools/${slug}`);
    }
  });
});

describe('getPracticeGroupPaths — Question SEO Phase B (4 Dec 2026)', () => {
  it('derives one /jobs|admissions/practice-drafts/<slug> per table group', () => {
    // Same source the prerender script reads (the committed table, NOT
    // the uncommitted manifest). A future group adds its pages here
    // automatically — no prerender-list edit per group.
    const source = readFileSync(join(process.cwd(), 'src', 'lib', 'practiceGroupSeo.ts'), 'utf8');
    const paths = getPracticeGroupPaths(source);
    expect(paths).toHaveLength(PRACTICE_GROUPS.length);
    expect(new Set(paths).size).toBe(paths.length);
    for (const g of PRACTICE_GROUPS) {
      const hub = g.bank === 'job' ? 'jobs' : 'admissions';
      expect(paths).toContain(`/${hub}/practice-drafts/${g.slug}`);
    }
    expect(paths).toContain('/jobs/practice-drafts/job-bcs-bangla');
    expect(paths).toContain('/admissions/practice-drafts/admission-du-bangla');
    // Hubs are NOT in this list — they live in PRERENDER_STATIC_PATHS.
    expect(paths).not.toContain('/jobs/practice-drafts');
    expect(paths).not.toContain('/admissions/practice-drafts');
  });
});

describe('getDictionaryWordPaths — World Dictionary (30 Nov 2026)', () => {
  it('derives one /dictionary/<slug> per word in the batch JSONs (5,858 words)', () => {
    // Same sources the prerender script reads. A future batch adds its
    // pages by adding its file — no prerender-list edit per word. The slug
    // formula must match dictionarySlug in src/lib/dictionary.ts
    // exactly (lowercase, spaces → hyphens); capitalised headwords
    // (I, English, Monday, May) resolve to lowercase slugs.
    const wordsJson = [
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-01.json'), 'utf8'),
      ),
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-02.json'), 'utf8'),
      ),
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-03.json'), 'utf8'),
      ),
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-04.json'), 'utf8'),
      ),
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-05.json'), 'utf8'),
      ),
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-06.json'), 'utf8'),
      ),
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-07.json'), 'utf8'),
      ),
    ];
    const paths = getDictionaryWordPaths(wordsJson);
    expect(paths).toHaveLength(6865);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toContain('/dictionary/the');
    expect(paths).toContain('/dictionary/international');
    expect(paths).toContain('/dictionary/english');
    expect(paths).toContain('/dictionary/monday');
    // Batch 03 (NGSL): a new word, and the three unshadowed word pages.
    expect(paths).toContain('/dictionary/behavior');
    expect(paths).toContain('/dictionary/academic');
    expect(paths).toContain('/dictionary/specialized');
    expect(paths).toContain('/dictionary/submit');
    // Batch 05 (COCA): a new word, and a capitalised headword (CEO)
    // resolving to its lowercase slug.
    expect(paths).toContain('/dictionary/american');
    // Batch 06 (BNC): a new word, and a capitalised headword (London)
    // resolving to its lowercase slug.
    expect(paths).toContain('/dictionary/brake');
    expect(paths).toContain('/dictionary/london');
    expect(paths).toContain('/dictionary/ceo');
    expect(paths).toContain('/dictionary/dna');
    // The modal verb "may" and the adjective "best" are both plain
    // seed words here — the month "May" is not a separate entry, so
    // there is no may/May slug collision in this batch (B2 recovery).
    expect(paths).toContain('/dictionary/may');
    expect(paths).toContain('/dictionary/best');
    for (const p of paths) expect(p).toMatch(/^\/dictionary\/[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('prerender cap agrees with the app constant (6,795, owner decision 7 Dec 2026)', () => {
    expect(DICTIONARY_PRERENDER_LIMIT).toBe(6865);
    expect(DICTIONARY_PRERENDER_LIMIT).toBe(TS_DICTIONARY_PRERENDER_LIMIT);
  });

  it('thin words are sitemap-only: getThinDictionarySlugs parses the generated thin set (coordinator #13, 7 Dec 2026)', () => {
    // Cloudflare Pages allows 20,000 files per deployment and the
    // 3,398-word prerender slices OOM-killed the build at the 6,795
    // cap (deployment 8519c301) — so only COMPLETE words are rendered
    // and thin words stay sitemap-only + client-rendered. The render
    // split below must match dictionaryPrerenderRoutes() exactly.
    const thinSource = readFileSync(join(process.cwd(), 'src', 'lib', 'dictionaryThinWords.ts'), 'utf8');
    const thinSlugs = getThinDictionarySlugs(thinSource);
    const coreSlugs = getIndexableDictionarySlugs(thinSource);
    // The header's by-missing counts ("0".."5") are NOT words — the
    // parser reads only the Set block.
    // 5,086 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-46 (+25) lifted 25 more words out of thin.
    // 5,061 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-47 (+25) lifted 25 more words out of thin.
    // 5,036 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-48 (+25) lifted 25 more words out of thin.
    // 5,011 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-49 (+25) lifted 25 more words out of thin.
    // 4,986 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-50 (+25) lifted 25 more words out of thin.
    // 4,961 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-51 (+25) lifted 25 more words out of thin.
    // 4,936 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-52 (+25) lifted 25 more words out of thin.
    // 4,911 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-53 (+25) lifted 25 more words out of thin.
    // 4,886 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-54 (+25) lifted 25 more words out of thin.
    // 4,861 after the 10 Dec 2026 ranking-push Bangla-examples
    // batch-55 (+25) lifted 25 more words out of thin.
    // 4,836 after the 10 Dec 2026 ranking-push Bangla-examples
    // batch-56 (+25) lifted 25 more words out of thin.
    // 4,811 after the 10 Dec 2026 ranking-push Bangla-examples
    // batch-57 (+25) lifted 25 more words out of thin.
    // 4,786 after the 10 Dec 2026 ranking-push Bangla-examples
    // batch-58 (+25) lifted 25 more words out of thin.
    // 4,761 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-59 (+25) lifted 25 more words out of thin.
    // 4,736 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-60 (+25) lifted 25 more words out of thin.
    // 4,711 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-61 (+25) lifted 25 more words out of thin.
    // 4,686 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-62 (+25) lifted 25 more words out of thin.
    // 4,661 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-63 (+25) lifted 25 more words out of thin.
    // 4,636 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-64 (+25) lifted 25 more words out of thin.
    // 4,611 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-65 (+25) lifted 25 more words out of thin.
    // 4,586 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-66 (+25) lifted 25 more words out of thin.
    // 4,561 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-67 (+25) lifted 25 more words out of thin.
    // 4,536 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-68 (+25) lifted 25 more words out of thin.
    // 4,511 after the 12 Dec 2026 ranking-push Bangla-examples
    // batch-69 (+25) lifted 25 more words out of thin.
    // 4,486 after the 12 Dec 2026 ranking-push Bangla-examples
    // batch-70 (+25) lifted 25 more words out of thin.
    // 4,461 after batch-71 (+25) lifted 25 more words out of thin.
    // 4,436 after batch-72 (+25) lifted 25 more words out of thin.
    // 4,411 after batch-73 (+25) lifted 25 more words out of thin.
    // 4,386 after batch-74 (+25) lifted 25 more words out of thin.
    // 4,361 after batch-75 (+25) lifted 25 more words out of thin.
    // 4,336 after batch-76 (+25) lifted 25 more words out of thin.
    // 4,311 after batch-77 (+25) lifted 25 more words out of thin.
    // 4,286 after batch-78 (+25) lifted 25 more words out of thin.
    // 4,236 after batch-80 (+25) lifted 25 more words out of thin.
    // 4,211 after batch-81 (+25) lifted 25 more words out of thin.
    // 4,186 after batch-82 (+25) lifted 25 more words out of thin.
    // 4,161 after batch-83 (+25) lifted 25 more words out of thin.
    // 4,136 after batch-84 (+25, pool transition) lifted 25 more.
    // 89 after word-family batch-03 (19 Dec 2026, -4 thin).
    // 85 after cefr batch-03 + word-family batch-04 (19 Dec 2026, -4 thin).
    // 83 after whichever/thou verified synonyms (19 Dec 2026).
    // 13 after the 22 Dec 2026 enrichment batches (generated
    // dictionaryThinWords.ts: 13 thin of 6,865, all proper nouns
    // Allan...Sara; fatigue/gastric/etc. below are complete now).
    // 1 after collocations batch 99 (23 Dec 2026): genuine fixed
    // phrases lifted 12 of the 13 proper names; only Du stays thin
    // (no IPA — pronunciation varies by origin, not invented).
    expect(thinSlugs.size).toBe(1);
    expect(thinSlugs.has('color')).toBe(false);
    expect(thinSlugs.has('communist')).toBe(false);
    expect(thinSlugs.has('developed')).toBe(false);
    expect(thinSlugs.has('fatigue')).toBe(false);
    expect(thinSlugs.has('gastric')).toBe(false);
    expect(thinSlugs.has('increasing')).toBe(false);
    expect(thinSlugs.has('locker')).toBe(false);
    expect(thinSlugs.has('nuisance')).toBe(false);
    expect(thinSlugs.has('privately')).toBe(false);
    expect(thinSlugs.has('rightly')).toBe(false);
    expect(thinSlugs.has('sometime')).toBe(false);
    expect(thinSlugs.has('teen')).toBe(false);
    expect(thinSlugs.has('upward')).toBe(false);
    // aah/the were thin in the 83 set; both are complete in the
    // 22 Dec generated set — the 13 remaining thin are proper nouns.
    expect(thinSlugs.has('aah')).toBe(false);
    // Batch 99 (23 Dec 2026) lifted allan/sara; only du stays thin.
    expect(thinSlugs.has('allan')).toBe(false);
    expect(thinSlugs.has('sara')).toBe(false);
    expect(thinSlugs.has('du')).toBe(true);
    expect(thinSlugs.has('academic')).toBe(false);
    expect(thinSlugs.has('across')).toBe(false);
    expect(thinSlugs.has('after')).toBe(false);
    expect(thinSlugs.has('all')).toBe(false);
    expect(thinSlugs.has('book')).toBe(false);
    expect(thinSlugs.has('the')).toBe(false);
    expect(thinSlugs.has('abandon')).toBe(false);
    expect(thinSlugs.has('be')).toBe(false);
    const wordsJson = [
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-01.json'), 'utf8'),
      ),
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-02.json'), 'utf8'),
      ),
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-03.json'), 'utf8'),
      ),
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-04.json'), 'utf8'),
      ),
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-05.json'), 'utf8'),
      ),
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-06.json'), 'utf8'),
      ),
      ...JSON.parse(
        readFileSync(join(process.cwd(), 'src', 'lib', 'dictionary', 'words-batch-07.json'), 'utf8'),
      ),
    ];
    const allPaths = getDictionaryWordPaths(wordsJson).slice(0, DICTIONARY_PRERENDER_LIMIT);
    const rendered = allPaths.filter((p) => coreSlugs.has(p.slice('/dictionary/'.length)));
    // 6702 complete words at the 14 Dec 2026 thin count (93 thin after
    // the ranking-push Bangla-examples batch-03, batch-04, batch-05,
    // batch-06, batch-07, batch-08, batch-09, batch-10, batch-11, batch-12, batch-13, batch-14, batch-15, batch-16, batch-17, batch-18, batch-19, batch-20, batch-21, batch-22, batch-23, batch-24, batch-25, batch-26, batch-27, batch-28, batch-29, batch-30, batch-31, batch-32, batch-33, batch-34, batch-35, batch-36, batch-37, batch-38, batch-39, batch-40, batch-41, batch-42, batch-43, batch-44, batch-45, batch-46, batch-47, batch-48, batch-49, batch-50, batch-51, batch-52, batch-53, batch-54, batch-55, batch-56, batch-57, batch-58, batch-59, batch-60, batch-61, batch-62, batch-63, batch-64, batch-65, batch-66, batch-67, batch-68, batch-69 and batch-70 and batch-71 and batch-72 and batch-73 and batch-74 and batch-75 and batch-76 each lifted 25 words); the number grows as enrichment
    // batches lift words out of the thin set — update this (and
    // dictionary.test.ts) when it moves.
    // 6706 after word-family batch-03 (19 Dec 2026, +4 complete).
    // 6710 after cefr batch-03 + word-family batch-04 (19 Dec 2026, +4 complete).
    // 6782 after words batch-07 (+70) + whichever/thou lift (19 Dec 2026).
    expect(rendered).toHaveLength(0); // drastic depth cut 21 Dec 2026 night
    expect(rendered).not.toContain('/dictionary/abandon'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/ability'); // below 150-word depth floor
    expect(rendered).not.toContain('/dictionary/color'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/communist'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/developed'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/fatigue'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/gastric'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/increasing'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/locker'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/nuisance'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/privately'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/rightly'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/sometime'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/teen'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/upward'); // non-core: live + noindex, follow
    expect(rendered).not.toContain('/dictionary/aah');
    
  });
});

describe('NCTB textbook payload + summary (Dec 2026)', () => {
  const nctbDoc = {
    id: 'nctb-c6-bangla-anandapath',
    title: 'আনন্দপাঠ',
    subject: 'বাংলা',
    classLevel: 'Class 6',
    board: 'Board of Intermediate and Secondary Education',
    program: 'বাংলা',
    department: 'বাংলা',
    paperCode: 'NCTB-C6-BANGLA-ANANDAPATH',
    sourceType: 'nctb-official',
    sourceUrl: 'https://nctb.gov.bd/textbooks/class-6/anandapath.pdf',
  };
  const nctbBook = { ...nctbDoc, educationType: 'Class 8' };

  it('normalizeBooksFixture carries sourceType/sourceUrl (and leaves them undefined when absent)', () => {
    const { books } = normalizeBooksFixture([nctbDoc, { id: 'x', title: 'X' }]);
    expect(books.find((b) => b.id === nctbDoc.id)?.sourceType).toBe('nctb-official');
    expect(books.find((b) => b.id === nctbDoc.id)?.sourceUrl).toBe(
      'https://nctb.gov.bd/textbooks/class-6/anandapath.pdf',
    );
    expect(books.find((b) => b.id === 'x')?.sourceType).toBeUndefined();
  });

  it('parseFirestoreRestDoc carries sourceType/sourceUrl', () => {
    const doc = {
      name: 'projects/eduvelto/databases/(default)/documents/books/nctb-c6-bangla-anandapath',
      fields: {
        title: { stringValue: 'আনন্দপাঠ' },
        sourceType: { stringValue: 'nctb-official' },
        sourceUrl: { stringValue: 'https://nctb.gov.bd/textbooks/class-6/anandapath.pdf' },
      },
    };
    const parsed = parseFirestoreRestDoc(doc);
    expect(parsed.sourceType).toBe('nctb-official');
    expect(parsed.sourceUrl).toBe('https://nctb.gov.bd/textbooks/class-6/anandapath.pdf');
  });

  it('prerender-mirror buildBookSummary matches the TS one for NCTB books (bn + en)', () => {
    for (const lang of ['bn', 'en'] as const) {
      const mirror = buildBookSummary(nctbBook, lang);
      const ts = buildBookSummaryTs(nctbBook, lang);
      expect(mirror).toBe(ts);
      expect(mirror).toContain('NCTB');
      expect(mirror).not.toContain('সম্পূর্ণ ফ্রিতে পড়ুন');
      expect(mirror).not.toContain('completely free in the Eduvelto digital library');
    }
  });

  it('booksForClass returns Class 6/7 books under class-6-8 (and Class 8 still returns)', () => {
    const def = CLASS_LEVELS.find((d) => d.slug === 'class-6-8');
    expect(def).toBeDefined();
    if (!def) throw new Error('class-6-8 def missing');
    const c6 = { ...nctbBook, classLevel: 'Class 6' } as unknown as Book;
    const c7 = { ...nctbBook, id: 'nctb-c7-x', classLevel: 'Class 7' } as unknown as Book;
    const c8 = { ...nctbBook, id: 'ssc-x', classLevel: 'Class 8' } as unknown as Book;
    const ssc = { ...nctbBook, id: 'ssc-y', educationType: 'SSC', classLevel: 'SSC' } as unknown as Book;
    const got = booksForClass([c6, c7, c8, ssc], def);
    expect(got.map((b) => b.id)).toEqual(['nctb-c6-bangla-anandapath', 'nctb-c7-x', 'ssc-x']);
  });

  it('matchesClassFilter / classFilterFromParam round-trip for level:class-6-8 and raw ?class=Class 6', () => {
    expect(matchesClassFilter({ educationType: 'Class 8', classLevel: 'Class 6' }, 'level:class-6-8')).toBe(true);
    expect(matchesClassFilter({ educationType: 'Class 8', classLevel: 'Class 7' }, 'level:class-6-8')).toBe(true);
    expect(matchesClassFilter({ educationType: 'SSC', classLevel: 'SSC' }, 'level:class-6-8')).toBe(false);
    // Batch 2 taxonomy fix: NCTB Class 6/7 rows carry a different
    // educationType than Class 8 banks — classLevel alone decides.
    expect(matchesClassFilter({ educationType: 'NCTB', classLevel: 'Class 6' }, 'level:class-6-8')).toBe(true);
    expect(matchesClassFilter({ educationType: '', classLevel: 'Class 7' }, 'level:class-6-8')).toBe(true);
    // Other levels still require their educationType.
    expect(matchesClassFilter({ educationType: 'Technical', classLevel: 'SSC' }, 'level:class-9-10')).toBe(false);
    expect(matchesClassFilter({ educationType: 'Class 8', classLevel: 'Class 6' }, 'Class 6')).toBe(true);
    expect(classFilterFromParam('level:class-6-8')).toBe('level:class-6-8');
    expect(classFilterFromParam('Class 6')).toBe('Class 6');
  });
});

describe('stripSuspenseDiagnosticTemplates (18 Dec 2026)', () => {
  it('removes the React Suspense diagnostic template, keeps the fallback', () => {
    const html =
      '<div><template data-msg="The server did not finish this Suspense boundary: ' +
      'The content was replaced with the fallback content" ' +
      'data-stck="Error: file:///opt/buildhome/repo/dist-ssr/assets/ToolsDetailPage-x.js"></template>' +
      '<p>লোড হচ্ছে…</p></div>';
    const out = stripSuspenseDiagnosticTemplates(html);
    expect(out).not.toContain('data-stck');
    expect(out).not.toContain('did not finish this Suspense');
    expect(out).toContain('লোড হচ্ছে…');
  });

  it('also removes render-error diagnostic templates (window is not defined)', () => {
    const html =
      '<div><template data-msg="window is not defined" ' +
      'data-stck="\n    at InstallPage (file:///home/x/dist-ssr/assets/InstallPage-y.js:1:1)"></template>' +
      '<p>Install</p></div>';
    const out = stripSuspenseDiagnosticTemplates(html);
    expect(out).not.toContain('data-stck');
    expect(out).toContain('<p>Install</p>');
  });

  it('leaves ordinary templates and markup untouched', () => {
    const html = '<template id="x"><p>hi</p></template><h1>Title</h1>';
    expect(stripSuspenseDiagnosticTemplates(html)).toBe(html);
  });
});

describe('getOpportunityDetailPaths — seed-derived, expiry-aware (23 Dec 2026)', () => {
  const DEC_23 = Date.UTC(2026, 11, 23, 3, 34, 50); // 23 Dec 2026, 09:34 Dhaka
  const derive = (nowMs: number) =>
    getOpportunityDetailPaths(
      readFileSync(join(process.cwd(), 'src', 'lib', 'opportunitySeed.ts'), 'utf8'),
      [
        [readFileSync(join(process.cwd(), 'src', 'lib', 'thinRemainingLane3Guides.ts'), 'utf8'), 'OPPORTUNITY_GUIDES'],
        [readFileSync(join(process.cwd(), 'src', 'lib', 'thinBorderline20261222.ts'), 'utf8'), 'OPPORTUNITY_BORDERLINE_GUIDES'],
      ],
      nowMs,
    );

  it('at 23 Dec 2026 the 23 guide-enriched listings are indexable (3 rolling + 20 nearest-deadline batches)', () => {
    const { paths, excluded } = derive(DEC_23);
    expect(paths).toEqual([
      '/opportunities/kaggle-learn',
      '/opportunities/google-skillshop',
      '/opportunities/upwork',
      '/opportunities/eiffel-excellence-scholarship-2027',
      '/opportunities/gates-cambridge-2027',
      '/opportunities/stipendium-hungaricum-2027',
      '/opportunities/queen-elizabeth-commonwealth-2027',
      '/opportunities/au-emerging-global-leader-2027',
      '/opportunities/kth-scholarship-2027',
      '/opportunities/ku-leuven-inspiring-outstanding-2027',
      '/opportunities/chinese-government-scholarship-2027',
      '/opportunities/global-ugrad-2027',
      '/opportunities/itm-antwerp-dgd-scholarship-2027',
      '/opportunities/unfccc-remote-internship-2027',
      '/opportunities/aalto-excellence-scholarship-2027',
      '/opportunities/minnesota-global-excellence-2027',
      '/opportunities/paris-cite-smarts-up-2027',
      '/opportunities/unesco-internship-pool-2026',
      '/opportunities/kaust-fellowship-fall-2027',
      '/opportunities/isdb-icf-undergraduate-scholarship-2027',
      '/opportunities/aspire-leaders-program-2027',
      '/opportunities/tue-scholarship-for-excellence-2027',
      '/opportunities/waseda-gsaps-mext-2027',
    ]);
    // 61 since the 24 Dec daily update (+4 listings, all thin —
    // no guide yet, so they stay out of the sitemap).
    expect(paths.length + excluded.length).toBe(61);
    const count = (reason: string) => excluded.filter((e) => e.reason === reason).length;
    expect(count('closed')).toBe(10);
    expect(count('unknown-deadline')).toBe(4);
    expect(count('thin')).toBe(24);
    // The four expired originals leave the sitemap automatically.
    for (const id of ['bpsc-non-cadre-2026', 'unicef-writer-editor-2026', 'undrr-intern-pm-2026', 'commonwealth-shared-2027']) {
      expect(excluded).toContainEqual({ docId: id, reason: 'closed' });
    }
  });

  it('agrees with the seed helper (opportunityIndexability) at the same instant', async () => {
    const { indexableOpportunityPaths } = await import('../opportunitySeed');
    const { OPPORTUNITY_GUIDES } = await import('../thinRemainingLane3Guides');
    const { OPPORTUNITY_BORDERLINE_GUIDES } = await import('../thinBorderline20261222');
    const guideIds = new Set([
      ...Object.keys(OPPORTUNITY_GUIDES),
      ...Object.keys(OPPORTUNITY_BORDERLINE_GUIDES),
    ]);
    expect(derive(DEC_23).paths).toEqual(indexableOpportunityPaths(guideIds, DEC_23));
  });

  it('detail pages are never hand-listed in PRERENDER_STATIC_PATHS', () => {
    const details = PRERENDER_STATIC_PATHS.filter(
      (p) => p.startsWith('/opportunities/') && !['interview-prep', 'career-guidance', 'entrepreneurship', 'income'].includes(p.slice('/opportunities/'.length)),
    );
    expect(details).toEqual([]);
  });
});
