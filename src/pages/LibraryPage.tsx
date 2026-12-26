// Eduvelto — digital library (Phase 2, Step 2 + Step 3; pagination 21 Nov 2026).
//
// Eduvelto — Digital Library (Phase 2, Step 2; pagination 21 Nov 2026; class-wise design 21 Nov 2026).
//
// Server-side pagination: 50 books per page (limit + startAfter), filters
// run server-side — opening the Library no longer downloads all 609 books
// (was ~0.48 MiB + 609 reads; now one page of 50, ~0.04 MiB + 50 reads).
// No exact total is shown: getCountFromServer fails on live Firestore
// right now (resource-exhausted), so the page shows "showing X–Y" +
// Previous/Next only. Filter dropdowns come from the static taxonomy.
// Substring search cannot run server-side, so searching loads the full
// Published DIRECTORY once per session (module-level cache in
// lib/content.ts) and searches it client-side. The directory rows are
// slim (title / subject / paperCode only — no PDF bytes), so a search
// stays cheap even now that every book carries a read-only PDF: the
// old path loaded the full book documents (getAllPublishedBooksCached)
// and would have downloaded ~80 MB once all 170 PDFs are uploaded
// (audit fix #3, 5 Dec 2026). Search cards therefore show no
// "বাংলা উত্তরসহ" line — the directory does not carry that flag;
// browse cards (paginated book reads) still show it.
// the Library's usual order (class, department, title); the GLOBAL order
// across pages is document-ID order — restoring the old global order
// needs a composite index (owner follow-up, not built here).
//
// Class filter (owner brief 21 Nov 13:20): the dropdown lists EVERY class
// level first (level:<slug> options from lib/classLevels, including
// Class 1–5 with zero books) plus raw extras found in live
// data. (Class 6–8 had zero books until 12 Class 8 books landed
// 5 Dec 2026.) A level with no books shows an honest coming-soon card, never
// fake books. Deep links (?q=, ?type=, ?class=, ?dept=) from the homepage
// and class dashboards initialise the filters.
// (ui/premium-polish: filter card, book cards, skeletons, retry on error.)

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useSearchParams } from 'react-router-dom';
import { Link } from '../components/LangLink';
import StudyEcosystemLinks from '../components/StudyEcosystemLinks';
import { PageShell, EmptyState } from '../components/PageShell';
import { AlertBox, Button, Card, Chip, SkeletonCards } from '../components/ui';
import AdSlot from '../components/AdSlot';
import {
  getAllPublishedDirectoryCached,
  isNctbBook,
  listPublishedDirectoryPage,
  listPublishedDirectoryPageById,
  PAGE_SIZE,
  type BookFilters,
  type DirectoryFilters,
  type DirectoryRow,
  type PageResult,
} from '../lib/content';
import { takeLibraryInitialData } from '../lib/initialData';
import {
  ALL_CLASS_LEVELS,
  EDUCATION_TYPES,
  LIBRARY_DEPARTMENTS,
  libraryDepartmentOptions,
} from '../lib/taxonomy';
import {
  classFilterFromParam,
  classFilterOptions,
  levelOfClassFilter,
} from '../lib/classLevels';

const SEARCH_PAGE_SIZE = 20;

// Bangla display labels for raw taxonomy values (filter options +
// card badges) — values stay unchanged for queries.
const LABEL_BN: Record<string, string> = {
  Commerce: 'ব্যবসায় শিক্ষা (Commerce)',
  Science: 'বিজ্ঞান (Science)',
  Humanities: 'মানবিক (Humanities)',
  Madrasa: 'মাদ্রাসা (Madrasa)',
  Bmt: 'বিএমটি (BMT)',
  'Hsc Vocational': 'এইচএসসি ভোকেশনাল',
  'Ssc Vocational': 'এসএসসি ভোকেশনাল',
  General: 'সাধারণ (General)',
  Technical: 'কারিগরি (Technical)',
  Primary: 'প্রাথমিক (Primary)',
  'Class 1': 'শ্রেণি ১ (Class 1)',
  'Class 2': 'শ্রেণি ২ (Class 2)',
  'Class 3': 'শ্রেণি ৩ (Class 3)',
  'Class 4': 'শ্রেণি ৪ (Class 4)',
  'Class 5': 'শ্রেণি ৫ (Class 5)',
  'Class 6': 'শ্রেণি ৬ (Class 6)',
  'Class 7': 'শ্রেণি ৭ (Class 7)',
  'Class 8': 'শ্রেণি ৮ (Class 8)',
  Alim: 'আলিম',
  Dakhil: 'দাখিল',
  Fazil: 'ফাজিল',
  Kamil: 'কামিল',
};
function labelBn(v: string): string {
  return LABEL_BN[v] ?? v.replace(/([a-z])([A-Z])/g, '$1 $2');
}
// Language-aware label: English pages must not leak Bangla labels.
function labelFor(v: string, lang: string): string {
  return lang === 'bn' ? labelBn(v) : v.replace(/([a-z])([A-Z])/g, '$1 $2');
}

export default function LibraryPage() {
  const { t, lang } = useLanguage();
  // Deep links from the homepage (search box, subject + level chips) and
  // from class dashboards (?type= education type):
  // ?q= text search, ?type= education type, ?class= class/level, ?dept= department. Absent
  // params behave exactly as before (empty filters).
  const [params] = useSearchParams();
  // __INITIAL_DATA__ (Phase 2b): a prerendered /books or /library
  // page carries page 1 (50 books, default filters) — render it
  // with zero Firestore reads. Only the DEFAULT view (no ?q= /
  // ?type= / ?class= / ?dept=) may use it; any filter/search param
  // falls back to the live fetch. Consumed once, on mount.
  const [initialLibrary] = useState(() => {
    const d = takeLibraryInitialData();
    if (!d) return null;
    if (params.get('q') || params.get('type') || params.get('class') || params.get('dept')) return null;
    return d;
  });
  // Browse reads SLIM directory rows, never full `books` docs: each book
  // doc carries its PDF as base64, so a 50-book page cost ~17 MB on the
  // wire (signed-in QA, 18 Dec 2026). The prerender seed is mapped to
  // the same row shape.
  const [pages, setPages] = useState<PageResult<DirectoryRow>[]>(() =>
    initialLibrary
      ? [{
          items: initialLibrary.books.map((b) => ({
            id: b.id, bookId: b.id, type: b.educationType, board: b.board,
            program: b.program, classLevel: b.classLevel, department: b.department,
            subject: b.subject, paperCode: b.paperCode, paperTitle: b.title,
            title: b.title, reviewStatus: b.reviewStatus, sourceType: b.sourceType,
            bilingual: b.bilingual || undefined,
          })),
          lastDoc: null,
          hasMore: initialLibrary.hasMore,
        }]
      : [],
  );
  const [pageIndex, setPageIndex] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(!initialLibrary);
  // Document-ID cursor after a payload-seeded page (the payload
  // carries lastDocId, not a snapshot). Updated after every
  // id-cursor fetch so the Next chain keeps working.
  const [nextIdCursor, setNextIdCursor] = useState<string | null>(initialLibrary?.lastDocId ?? null);
  const seededRef = useRef(!!initialLibrary);
  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const [typeFilter, setTypeFilter] = useState(() => params.get('type') ?? '');
  // `?class=` accepts a level slug (class-6-8, hsc, …) or a raw classLevel
  // value (SSC, 1st Year, …) — see lib/classLevels.
  const [classFilter, setClassFilter] = useState(() => classFilterFromParam(params.get('class')));
  const [deptFilter, setDeptFilter] = useState(() => params.get('dept') ?? '');

  // Search mode: substring search needs the whole list, loaded once per session.
  const [searchBooks, setSearchBooks] = useState<DirectoryRow[] | null>(null);
  const [searchPage, setSearchPage] = useState(1);

  // The level behind the selected class option, if any — used for the
  // honest coming-soon empty state (never fake books).
  const selectedLevel = levelOfClassFilter(classFilter);
  // Levels with no books yet (Class 1–5): no server query —
  // the coming-soon card is the whole result. (Class 6–8 had no
  // books until 5 Dec 2026, when 12 Class 8 books landed.)
  const levelEmpty = !!selectedLevel && !selectedLevel.educationType;

  // Translate the class filter into server-side BookFilters. A level with
  // one classLevel maps to that value; a level with several maps to
  // educationType only.
  const filters: BookFilters = useMemo(() => {
    if (classFilter.startsWith('level:')) {
      const def = levelOfClassFilter(classFilter);
      if (!def || !def.educationType) {
        return { educationType: typeFilter || undefined, department: deptFilter || undefined };
      }
      if (def.classLevels.length === 1) {
        return { educationType: def.educationType, classLevel: def.classLevels[0], department: deptFilter || undefined };
      }
      return { educationType: def.educationType, department: deptFilter || undefined };
    }
    return {
      educationType: typeFilter || undefined,
      classLevel: classFilter || undefined,
      department: deptFilter || undefined,
    };
  }, [typeFilter, classFilter, deptFilter]);
  const searching = query.trim().length > 0;

  const loadPage = useCallback(
    async (f: BookFilters, cursor: PageResult<DirectoryRow>['lastDoc']) => {
      const df: DirectoryFilters = {
        type: f.educationType,
        classLevel: f.classLevel,
        department: f.department,
      };
      return listPublishedDirectoryPage(df, cursor);
    },
    [],
  );

  // Reload the first page — retry target for the error AlertBox.
  function reloadFirst() {
    setError('');
    setLoading(true);
    loadPage(filters, null)
      .then((first) => {
        setPages([first]);
        setPageIndex(0);
        setNextIdCursor(null);
        setLoading(false);
      })
      .catch(() => {
        setError(t({ bn: 'লাইব্রেরি লোড করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not load the library — please try again.' }));
        setLoading(false);
      });
  }

  // (Re)load page 1 whenever the filters change.
  // NOTE: no exact total is shown — getCountFromServer fails on live
  // Firestore right now (resource-exhausted), so the page shows
  // "showing X–Y" + Previous/Next only (see pagination-test-report §5).
  useEffect(() => {
    // __INITIAL_DATA__ (Phase 2b): the first page is already seeded
    // — skip the initial fetch once. Any later filter change fetches.
    if (seededRef.current) {
      seededRef.current = false;
      return;
    }
    if (levelEmpty) {
      setPages([]);
      setPageIndex(0);
      setLoading(false);
      setError('');
      return;
    }
    let live = true;
    setLoading(true);
    setError('');
    setPages([]);
    setPageIndex(0);
    loadPage(filters, null)
      .then((first) => {
        if (!live) return;
        setPages([first]);
        setLoading(false);
      })
      .catch(() => {
        if (!live) return;
        setError(t({ bn: 'লাইব্রেরি লোড করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not load the library — please try again.' }));
        setLoading(false);
      });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.educationType, filters.classLevel, filters.department, levelEmpty]);

  // Load the slim directory once, only when the user starts searching
  // (audit fix #3, 5 Dec 2026 — see the file header: the old full-book
  // load would download every book's PDF bytes once all 170 are up).
  useEffect(() => {
    if (!searching) {
      setSearchBooks(null);
      return;
    }
    let live = true;
    getAllPublishedDirectoryCached()
      .then((rows) => {
        if (live) setSearchBooks(rows);
      })
      .catch(() => {
        if (live) setSearchBooks([]);
      });
    return () => {
      live = false;
    };
  }, [searching]);

  // Class options list levels that have live books. A level with no
  // educationType and no classLevels (Class 1–5) has zero books
  // and is hidden from the filter (28 Nov 2026 AdSense cleanup) —
  // levels are offered as `level:<slug>` options; any extra classLevel
  // found in live data that no level covers stays as a raw option.
  const classes = classFilterOptions(ALL_CLASS_LEVELS, typeFilter || null);
  const departments = useMemo(() => {
    if (classFilter.startsWith('level:')) {
      const def = levelOfClassFilter(classFilter);
      if (!def || !def.educationType) return [];
      const out = new Set<string>();
      for (const cl of def.classLevels) {
        for (const d of LIBRARY_DEPARTMENTS[def.educationType]?.[cl] ?? []) out.add(d);
      }
      return [...out].sort();
    }
    return libraryDepartmentOptions(typeFilter, classFilter);
  }, [typeFilter, classFilter]);

  const currentPage = pages[pageIndex];
  const pageBooks = currentPage?.items ?? [];

  async function nextPage() {
    if (!currentPage || !currentPage.hasMore) return;
    setLoading(true);
    try {
      let next: PageResult<DirectoryRow>;
      if (currentPage.lastDoc) {
        next = await loadPage(filters, currentPage.lastDoc);
      } else if (nextIdCursor) {
        // Payload-seeded page (or a page fetched by id cursor):
        // resume by document id — the same orderBy(documentId())
        // shape, no snapshot needed. hasMore mirrors the snapshot
        // path (a full page means a next page may exist).
        const res = await listPublishedDirectoryPageById(
          { type: filters.educationType, classLevel: filters.classLevel, department: filters.department },
          nextIdCursor,
          PAGE_SIZE,
        );
        next = { items: res.items, lastDoc: null, hasMore: res.items.length === PAGE_SIZE };
        setNextIdCursor(res.lastDocId);
      } else {
        return;
      }
      setPages((p) => [...p, next]);
      setPageIndex((i) => i + 1);
    } catch {
      setError(t({ bn: 'পরের পাতা লোড করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not load the next page — please try again.' }));
    } finally {
      setLoading(false);
    }
  }

  function prevPage() {
    setPageIndex((i) => Math.max(0, i - 1));
  }

  const searchFiltered = useMemo(() => {
    if (!searching) return [];
    const q = query.trim().toLowerCase();
    // Search must respect the type/class/department filters too —
    // before this fix searching ignored them entirely.
    const levelClasses = classFilter.startsWith('level:')
      ? (levelOfClassFilter(classFilter)?.classLevels ?? [])
      : [];
    return (searchBooks ?? []).filter((b) => {
      if (filters.educationType && b.type !== filters.educationType) return false;
      if (filters.classLevel && b.classLevel !== filters.classLevel) return false;
      if (levelClasses.length > 0 && !levelClasses.includes(b.classLevel)) return false;
      if (filters.department && b.department !== filters.department) return false;
      const hay = `${b.title} ${b.paperCode} ${b.department} ${b.subject}`.toLowerCase();
      return hay.includes(q);
    });
  }, [searching, searchBooks, query, filters.educationType, filters.classLevel, filters.department, classFilter]);

  const searchPageCount = Math.max(1, Math.ceil(searchFiltered.length / SEARCH_PAGE_SIZE));
  const safeSearchPage = Math.min(searchPage, searchPageCount);
  const searchPageBooks = searchFiltered.slice((safeSearchPage - 1) * SEARCH_PAGE_SIZE, safeSearchPage * SEARCH_PAGE_SIZE);

  return (
    <PageShell titleBn="ডিজিটাল লাইব্রেরি" titleEn="Digital Library" wide>
      {error ? (
        <AlertBox tone="error" onRetry={reloadFirst}>
          {error}
        </AlertBox>
      ) : null}
      {/* 27 Nov 2026 (landing/content, worker D spec §C): 0/609 books are
          syllabus-verified — say so plainly until the per-book fix lands
          and a book earns its own label. Present tense only
          (28 Nov 2026 AdSense cleanup): no "once review is complete"
          promise. */}
      <AlertBox tone="info">
        {t({
          bn: 'বইয়ের প্রশ্নগুলো অনুশীলনের জন্য ব্যবহার করুন — নিজের পরীক্ষার সিলেবাসের সঙ্গে মিলিয়ে পড়লে সবচেয়ে ভালো ফল পাবেন।',
          en: 'Use the questions for practice — matching them to your own exam syllabus gives the best result.',
        })}
      </AlertBox>
      {/* Source note (AdSense checklist Priority 2, 22 Dec 2026):
          whose books these are, in one strip, before the list. */}
      <p style={{ margin: '0 0 16px', fontSize: 14, lineHeight: 1.7, color: 'var(--muted)' }}>
        {t({
          bn: 'এই লাইব্রেরির প্রশ্নব্যাংকগুলো Eduvelto-র নিজের তৈরি — কোনো বোর্ডের প্রশ্নপত্র নয়। NCTB পাঠ্যবই Eduvelto-র নয়; কোনো NCTB বই তালিকায় থাকলে তা শুধু বইয়ের তথ্য ও NCTB-র অফিসিয়াল লিংক হিসেবে থাকে, বইটি এখানে হোস্ট করা হয় না। বিস্তারিত: ',
          en: 'The question banks in this library are Eduvelto’s own work — not any board’s question papers. NCTB textbooks are not Eduvelto’s; if an NCTB book is listed, it appears only as book information with a link to NCTB’s official source, and the book itself is not hosted here. Details: ',
        })}
        <Link to="/copyright-policy" style={{ fontWeight: 600 }}>
          {t({ bn: 'কপিরাইট নীতি', en: 'Copyright Policy' })}
        </Link>
        {t({ bn: '। স্বত্বাধিকারীর যোগাযোগ: ahmmizan23@gmail.com।', en: '. Rights-holder contact: ahmmizan23@gmail.com.' })}
      </p>
      {/* 5 Dec 2026 (library rollout): the 28 Nov sentence saying
          Class 6–8 books had not arrived was removed — 12 Class 8
          books are live in the library now. */}
      {/* Audit m04 (24 Nov 2026): skeletons alone read as "not
          built yet" — say plainly that the library is loading. */}
      {loading && pages.length === 0 && !error && !levelEmpty ? (
        <>
          <p style={{ margin: '0 0 12px', color: 'var(--muted)', fontSize: 15 }} aria-live="polite">
            {t({ bn: 'লাইব্রেরি লোড হচ্ছে…', en: 'Loading the library…' })}
          </p>
          <SkeletonCards count={4} />
        </>
      ) : null}
      {!loading && pages.length > 0 && pageBooks.length === 0 && pageIndex === 0 && !searching && !levelEmpty ? (
        <EmptyState bn="এই বাছাইয়ে কোনো বই পাওয়া যায়নি। ফিল্টার বদলে আবার চেষ্টা করুন।" en="No books match these filters. Try different filters." />
      ) : null}
      {pages.length > 0 || levelEmpty ? (
        <>
          <Card style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchPage(1);
                }}
                placeholder={t({ bn: 'খুঁজুন — বইয়ের নাম, কোড বা বিষয়', en: 'Search title, code or subject' })}
                aria-label={t({ bn: 'বই খুঁজুন', en: 'Search books' })}
                className="ev-input"
                style={{ flex: '1 1 240px' }}
              />
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setClassFilter('');
                  setDeptFilter('');
                }}
                aria-label={t({ bn: 'শিক্ষার ধারা', en: 'Education type' })}
                className="ev-select"
                style={{ flex: '1 1 160px' }}
              >
                <option value="">{t({ bn: 'সব ধারা', en: 'All types' })}</option>
                {EDUCATION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {labelFor(t, lang)}
                  </option>
                ))}
              </select>
              <select
                value={classFilter}
                onChange={(e) => {
                  setClassFilter(e.target.value);
                  setDeptFilter('');
                }}
                aria-label={t({ bn: 'শ্রেণি', en: 'Class' })}
                className="ev-select"
                style={{ flex: '1 1 160px' }}
              >
                <option value="">{t({ bn: 'সব শ্রেণি', en: 'All classes' })}</option>
                {classes.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.value.startsWith('level:')
                      ? t(levelOfClassFilter(c.value) ?? { bn: c.labelBn, en: c.labelEn })
                      : t({ bn: c.labelBn, en: c.labelEn })}
                  </option>
                ))}
              </select>
              <select
                value={deptFilter}
                onChange={(e) => {
                  setDeptFilter(e.target.value);
                }}
                aria-label={t({ bn: 'বিষয়', en: 'Department' })}
                className="ev-select"
                style={{ flex: '1 1 160px' }}
              >
                <option value="">{t({ bn: 'সব বিষয়', en: 'All subjects' })}</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {labelFor(d, lang)}
                  </option>
                ))}
              </select>
            </div>
          </Card>
          {levelEmpty && selectedLevel ? (
            <Card>
              <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
                {t({ bn: `${selectedLevel.bn}`, en: `${selectedLevel.en}` })}
              </div>
              <p style={{ margin: '8px 0 12px', color: 'var(--muted)', fontSize: 15, lineHeight: 1.7 }}>
                {t({ bn: `${selectedLevel.bn}-এর কোনো বই লাইব্রেরিতে নেই।`, en: `No books for ${selectedLevel.en} are in the library.` })}
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Link to="/admissions" style={{ fontWeight: 600 }}>
                  {t({ bn: 'ভর্তি প্রস্তুতি →', en: 'Admission preparation →' })}
                </Link>
                <Link
                  to="/library"
                  onClick={() => {
                    setTypeFilter('');
                    setClassFilter('');
                    setDeptFilter('');
                  }}
                  style={{ fontWeight: 600 }}
                >
                  {t({ bn: 'সব বই দেখুন →', en: 'See all books →' })}
                </Link>
              </div>
            </Card>
          ) : searching ? (
            <>
              {searchBooks === null ? (
                <p style={{ color: 'var(--ink-soft)', margin: '0 0 12px' }}>
                  {t({ bn: 'খুঁজছি…', en: 'Searching…' })}
                </p>
              ) : null}
              {searchBooks !== null && searchFiltered.length === 0 ? (
                <p>{t({ bn: 'এই খোঁজে কোনো বই পাওয়া যায়নি — ফিল্টার বদলে আবার চেষ্টা করুন।', en: 'No books match — try different filters.' })}</p>
              ) : null}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                {searchPageBooks.map((b) => (
                  <Link key={b.bookId || b.id} to={`/books/${b.bookId || b.id}`} style={{ display: 'block', textDecoration: 'none', color: 'inherit' }} aria-label={b.title}>
                  <Card hover style={{ height: '100%', cursor: 'pointer' }}>
                    <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--heading)', lineHeight: 1.5 }}>{b.title}</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      {isNctbBook(b) ? <Chip tone="gold">{t({ bn: 'NCTB পাঠ্যবই', en: 'NCTB textbook' })}</Chip> : null}
                      <Chip>{labelFor(b.department, lang)}</Chip>
                      <Chip tone="outline">{labelFor(b.classLevel, lang)}</Chip>
                      {b.paperCode ? <Chip tone="outline" className="ev-chip-wrap">{t({ bn: `কোড ${b.paperCode}`, en: `Code ${b.paperCode}` })}</Chip> : null}
                    </div>
                    <span style={{ display: 'inline-flex', marginTop: 12, minHeight: 44, alignItems: 'center', fontWeight: 700, color: 'var(--link)' }}>{t({ bn: 'বইটি খুলুন →', en: 'Open book →' })}</span>
                  </Card>
                  </Link>
                ))}
              </div>
              {searchPageCount > 1 ? (
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 16 }}>
                  <Button variant="outline" onClick={() => setSearchPage((p) => Math.max(1, p - 1))} disabled={safeSearchPage <= 1}>
                    {t({ bn: '← আগের', en: '← Previous' })}
                  </Button>
                  <span>
                    {t({ bn: `পাতা ${safeSearchPage} / ${searchPageCount}`, en: `Page ${safeSearchPage} of ${searchPageCount}` })}
                  </span>
                  <Button variant="outline" onClick={() => setSearchPage((p) => Math.min(searchPageCount, p + 1))} disabled={safeSearchPage >= searchPageCount}>
                    {t({ bn: 'পরের →', en: 'Next →' })}
                  </Button>
                </div>
              ) : null}
            </>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                {pageBooks.map((b) => (
                  <Link key={b.bookId || b.id} to={`/books/${b.bookId || b.id}`} style={{ display: 'block', textDecoration: 'none', color: 'inherit' }} aria-label={b.title}>
                  <Card hover style={{ height: '100%', cursor: 'pointer' }}>
                    <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--heading)', lineHeight: 1.5 }}>{b.title}</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      {isNctbBook(b) ? <Chip tone="gold">{t({ bn: 'NCTB পাঠ্যবই', en: 'NCTB textbook' })}</Chip> : null}
                      <Chip>{labelFor(b.department, lang)}</Chip>
                      <Chip tone="outline">{labelFor(b.classLevel, lang)}</Chip>
                      {b.paperCode ? <Chip tone="outline" className="ev-chip-wrap">{t({ bn: `কোড ${b.paperCode}`, en: `Code ${b.paperCode}` })}</Chip> : null}
                    </div>
                    {b.bilingual ? (
                      <p style={{ margin: '10px 0 0', color: 'var(--muted)', fontSize: 14 }}>
                        {t({ bn: 'বাংলা উত্তরসহ', en: 'with Bangla answers' })}
                      </p>
                    ) : null}
                    <span style={{ display: 'inline-flex', marginTop: 12, minHeight: 44, alignItems: 'center', fontWeight: 700, color: 'var(--link)' }}>{t({ bn: 'বইটি খুলুন →', en: 'Open book →' })}</span>
                  </Card>
                  </Link>
                ))}
              </div>
              {currentPage?.hasMore || pageIndex > 0 ? (
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 16 }}>
                  <Button variant="outline" onClick={prevPage} disabled={pageIndex <= 0}>
                    {t({ bn: '← আগের', en: '← Previous' })}
                  </Button>
                  <span>
                    {t({ bn: `পাতা ${pageIndex + 1}`, en: `Page ${pageIndex + 1}` })}
                  </span>
                  <Button variant="outline" onClick={nextPage} disabled={!currentPage?.hasMore || loading}>
                    {t({ bn: 'পরের →', en: 'Next →' })}
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </>
      ) : null}
      {/* First in-feed ad slot (library list page). Renders nothing until AdSense is configured. */}
      <AdSlot placement="in-feed" />
      {/* Audit m04 (24 Nov 2026): the old line read as "not built
          yet" ("যোগ করা হবে"). While loading, say so. No displayed
          counts (owner no-numbers rule, 1 Dec 2026). */}
      <p style={{ marginTop: 16, color: 'var(--muted)', fontSize: 14 }}>
        {loading
          ? t({ bn: 'লাইব্রেরি লোড হচ্ছে…', en: 'Loading the library…' })
          : t({ bn: 'আরও বই দেখতে নিচের পরের পাতা বাটন ব্যবহার করুন।', en: 'Use the Next page button below to see more books.' })}
      </p>
      {/* Second in-feed ad slot, lower down the list — revealed on scroll. Renders nothing until AdSense is configured. */}
      <AdSlot placement="in-feed-2" />
      <StudyEcosystemLinks exclude={['/library']} />
    </PageShell>
  );
}
