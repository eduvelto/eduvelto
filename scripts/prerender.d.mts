// Type declarations for scripts/prerender.mjs (Phase 1, SSG +
// bilingual, 25 Nov 2026). The script itself is plain JS (it runs
// under node); this file types its exported API for the vitest
// suite + `tsc -b`. Keep the two in sync.

export const SITE_URL: string;
export const LANGS: string[];
export const PHASED_LANGS: string[];
export const TOP_20_TOOL_SLUGS: string[];
export const PHASED_BARE_PATHS: string[];
export const DEFAULT_PROJECT_ID: string;
export const PRERENDER_STATIC_PATHS: string[];
export const SITEMAP_EXCLUDE_PATHS: Set<string>;
export function isSitemapExcludedThinPath(barePath: string): boolean;
export const RISKY_TOOL_SLUGS: string[];
export const UNPUBLISHED_TOOL_SLUGS: string[];
export const UNDER_150_WORD_NOINDEX_PATHS: string[];
export const PRERENDER_EXCLUDED_TOOL_SLUGS: Set<string>;
export const DICTIONARY_PRERENDER_LIMIT: number;
export const LINK_REWRITE_SEGMENTS: string[];

export type PrerenderBook = {
  id: string;
  title: string;
  subject?: string;
  classLevel?: string;
  board?: string;
  program?: string;
  department?: string;
  paperCode?: string;
  chapterCount?: number;
  questionCount?: number;
  /** Set by buildBookPayload only (boolean, never a count). */
  hasMoreChapters?: boolean;
  bilingual?: boolean;
  educationType?: string;
  credit?: number;
  marks?: number;
  hasPdf?: boolean;
  sourceType?: string;
  sourceUrl?: string;
};

export type PrerenderChapter = {
  id: string;
  bookId: string;
  title: string;
  part?: string;
  set?: number;
  order?: number;
  questionCount?: number;
  reviewStatus?: string;
  isPreview: boolean;
};

export type PayloadClassLevel = {
  slug: string;
  bookCount: number;
  subjectCount: number;
};

export type PayloadHomePopularBook = {
  id: string;
  title: string;
  questionCount?: number;
  classLevel?: string;
  department?: string;
  subject?: string;
  chapterCount?: number;
};

export type PayloadClassSubject = {
  name: string;
  bookCount: number;
  questionCount?: number;
  chapterCount?: number;
};

export type InitialDataPayload =
  | { kind: 'book'; path: string; book: PrerenderBook; chapters: PrerenderChapter[] }
  | { kind: 'library'; path: string; books: PrerenderBook[]; lastDocId: string | null; hasMore: boolean }
  | { kind: 'class-index'; path: string; levels: PayloadClassLevel[] }
  | {
      kind: 'class-detail';
      path: string;
      slug: string;
      books: PrerenderBook[];
      bookCount: number;
      totalQuestions?: number;
      totalChapters?: number;
      subjects: PayloadClassSubject[];
    }
  | {
      kind: 'home';
      path: string;
      countsByType: Record<string, number>;
      honoursCount: number;
      mastersCount: number;
      totalCount: number;
      popular: PayloadHomePopularBook[];
    };

export function stripSuspenseDiagnosticTemplates(html: string): string;
export function escapeHtml(value: unknown): string;
export function getGuideSlugs(source: string): string[];
export function getGuidePaths(source: string): string[];
export function getAcademicPracticePaths(source: string): string[];
export function getToolPaths(source: string): string[];
export function getPracticeGroupPaths(source: string): string[];
export function getOpportunityDetailPaths(
  seedSource: string,
  guideSources: Array<[string, string]>,
  nowMs?: number,
): { paths: string[]; excluded: Array<{ docId: string; reason: string }> };
export function getDictionaryWordPaths(wordsJson: unknown): string[];
export function getThinDictionarySlugs(thinWordsSource: string): Set<string>;
export function getIndexableDictionarySlugs(thinWordsSource: string): Set<string>;
export function getConvertPairPaths(source: string, options?: { all?: boolean }): string[];
export function getAllConvertPairPaths(source: string): string[];
export function isPhasedPath(barePath: string): boolean;
export function langsForPath(barePath: string): string[];
// 5 Dec 2026 (locale-noindex build): the locales a path is
// indexable in — bn always; en except the five Bangla-only QPG
// pages; es only for /privacy-policy; hi/ar/pt/fr/id none yet.
// Mirrors isIndexableLocale() in src/lib/seo.ts; the two are
// asserted to agree in seo.test.ts.
export function indexableLangsForPath(barePath: string): string[];
export function withLangPrefix(path: string, lang: string): string;
export function canonicalUrl(path: string, lang: string): string;
export function normalizeBooksFixture(data: unknown): { books: PrerenderBook[]; skipped: number };
export function parseFirestoreRestDoc(doc: unknown): PrerenderBook;
export function normalizeChaptersFixture(data: unknown): { chapters: PrerenderChapter[]; skipped: number };
export function parseChapterRestDoc(doc: unknown): PrerenderChapter;
export const CLASS_LEVEL_BOOK_FILTERS: Array<{ slug: string; educationType: string | null; classLevels: string[] }>;
export function buildClassLevelCounts(books: PrerenderBook[]): PayloadClassLevel[];
export function fetchCollectionFromRest(
  projectId: string,
  collection: string,
  parseDoc: (doc: unknown) => unknown,
  fetchImpl?: (
    url: string,
    init?: { method?: string; headers?: Record<string, string>; body?: string },
  ) => Promise<{ status: number; ok: boolean; json: () => Promise<unknown> }>,
  extraFieldFilters?: Array<{ fieldPath: string; op: string; value: unknown }>,
): Promise<unknown[]>;
export function fetchBooksFromRest(
  projectId: string,
  fetchImpl?: (
    url: string,
    init?: { method?: string; headers?: Record<string, string>; body?: string },
  ) => Promise<{ status: number; ok: boolean; json: () => Promise<unknown> }>,
): Promise<PrerenderBook[]>;
export function fetchChaptersFromRest(
  projectId: string,
  fetchImpl?: (
    url: string,
    init?: { method?: string; headers?: Record<string, string>; body?: string },
  ) => Promise<{ status: number; ok: boolean; json: () => Promise<unknown> }>,
): Promise<PrerenderChapter[]>;
export function safeJsonForInlineScript(value: unknown): string;
export function buildInitialDataScriptTag(payload: InitialDataPayload): string;
export function insertInitialDataScript(html: string, tag: string): string;
export function toPayloadBook(book: PrerenderBook): PrerenderBook;
export function toPayloadChapter(chapter: PrerenderChapter): PrerenderChapter;
export function buildBookPayload(path: string, book: PrerenderBook, previewChapters?: PrerenderChapter[]): Extract<InitialDataPayload, { kind: 'book' }>;
export function buildLibraryPayload(path: string, books: PrerenderBook[]): Extract<InitialDataPayload, { kind: 'library' }>;
export function buildClassIndexPayload(path: string, books: PrerenderBook[]): Extract<InitialDataPayload, { kind: 'class-index' }>;
export function booksForClassLevel(books: PrerenderBook[], slug: string): PrerenderBook[];
export function buildClassDetailPayload(
  path: string,
  slug: string,
  books: PrerenderBook[],
): Extract<InitialDataPayload, { kind: 'class-detail' }> | null;
export function buildHomePayload(path: string, books: PrerenderBook[]): Extract<InitialDataPayload, { kind: 'home' }>;
export function buildBookHead(book: PrerenderBook, lang: string): string;
export function buildBookSummary(book: PrerenderBook, lang: string): string;
export function buildBookSummaryHtml(book: PrerenderBook, lang: string, chapters?: PrerenderChapter[]): string;
export function previewChaptersByBook(chapters: PrerenderChapter[]): Map<string, PrerenderChapter[]>;
export function rewriteInternalHrefs(html: string, lang: string): string;
// Sitemap input entries are one per bare path, keyed by the bn
// canonical, with a locale key ONLY for locales the page is
// indexable in (see indexableLangsForPath — 5 Dec 2026,
// locale-noindex build). buildSitemapXml expands each entry to one
// <loc> per indexable locale (21 Dec 2026, lane E), every version
// carrying the same reciprocal hreflang alternate set. Noindexed
// locales get neither a <loc> nor an alternate.
// bn is optional: an en-only non-tool entry must still partition
// into sitemap-bd.xml (23 Dec 2026 dedupe — the union file is no
// longer advertised, so dropping it would lose submission).
export type SitemapEntry = { loc: string; bn?: string; en?: string; lastmod?: string; [lang: string]: string | undefined };
export function expandSitemapEntries(urls: SitemapEntry[]): SitemapEntry[];
export function buildSitemapXml(urls: SitemapEntry[]): string;
export function splitSitemapUrls(urls: SitemapEntry[]): { tools: SitemapEntry[]; bd: SitemapEntry[] };
export function buildSitemapIndexXml(): string;
export function parseSlugVerifiedDates(text: string): Map<string, string>;
export function loadSitemapLastmods(root: string): Map<string, string>;
export function buildRobotsTxt(): string;
export function stripShellSeo(headInner: string): string;
export function buildHubLinksHtml(barePath: string, lang: string): string | undefined;
export type DictionaryEnrichment = [
  string,
  Array<[string, string]>,
  Array<[string, string]>,
  string,
  string[],
  string[],
  // Stage A ex2 / ex2Bn / usageBn (quality-v7); optional so
  // pre-existing 6-tuples in tests stay valid.
  string?,
  string?,
  string?,
  // Curated related words (synonyms batch 156, 21 Dec 2026).
  Array<[string, string]>?,
];
export function buildDictionaryWordsData(
  words: Array<{ w: string; pos?: string; def?: string; bn?: string; ex?: string; ipa?: string }>,
  thinSlugs: Set<string>,
  enrichment?: Map<string, DictionaryEnrichment> | null,
): Record<
  string,
  [string, string, string, string, string, string, number, DictionaryEnrichment | null]
>;
export function buildDictionaryEnrichment(
  root: string,
  words: Array<{ w: string; bn?: string }>,
): Map<string, DictionaryEnrichment>;
export function buildDictionaryShell(template: string): string;

export function buildNotFoundShell(template: string): string;
