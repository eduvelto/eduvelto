// Eduvelto — Digital Library.
//
// Owner order 26 Dec 2026: website library like the Eduvelto Books
// app — NCTB textbooks FIRST (credit: National Curriculum and
// Textbook Board (NCTB) · nctb.gov.bd, metadata + official link only,
// never hosted here), Eduvelto Guide Book BELOW, then all other
// books (Madrasa/Technical/…) so nothing live disappears.
//
// Why the full slim directory: the old browse path paged 50 books in
// document-ID order and sorted only inside each page, so page 1 was
// mostly Class 8 / HSC guide books and the NCTB listings were buried
// on later pages ("website a nai"). Section order is global, so the
// page loads the slim directory once per session (the same cached
// load search already used — slim rows, no PDF bytes), filters and
// searches client-side, and renders the three sections with a
// show-more button each. The prerender payload carries the first 50
// books in NCTB-first order, so SSR also shows NCTB first; the seed
// renders immediately and the full directory replaces it on mount.

import { useEffect, useMemo, useState } from 'react';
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
  type DirectoryRow,
} from '../lib/content';
import {
  librarySearchText,
  splitLibrarySections,
  type LibrarySectionKind,
} from '../lib/librarySections';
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
  matchesClassFilter,
} from '../lib/classLevels';

const SECTION_PAGE_SIZE = 24;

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
  // Deep links from the homepage and class dashboards:
  // ?q= text search, ?type= education type, ?class= class/level,
  // ?dept= department. Absent params = default view.
  const [params] = useSearchParams();
  // __INITIAL_DATA__: a prerendered /library page carries the first
  // 50 books in NCTB-first order — render them with zero Firestore
  // reads, then replace with the full directory on mount. Only the
  // DEFAULT view may use the seed.
  const [seedRows] = useState<DirectoryRow[] | null>(() => {
    const d = takeLibraryInitialData();
    if (!d) return null;
    if (params.get('q') || params.get('type') || params.get('class') || params.get('dept')) return null;
    return d.books.map((b) => ({
      id: b.id, bookId: b.id, type: b.educationType, board: b.board,
      program: b.program, classLevel: b.classLevel, department: b.department,
      subject: b.subject, paperCode: b.paperCode, paperTitle: b.title,
      title: b.title, reviewStatus: b.reviewStatus, sourceType: b.sourceType,
      bilingual: b.bilingual || undefined,
    }));
  });
  const [rows, setRows] = useState<DirectoryRow[] | null>(seedRows);
  // True while only the prerender seed is on screen — section-empty
  // notes ("guide being prepared") must wait for the full directory.
  const [partial, setPartial] = useState(!!seedRows);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const [typeFilter, setTypeFilter] = useState(() => params.get('type') ?? '');
  const [classFilter, setClassFilter] = useState(() => classFilterFromParam(params.get('class')));
  const [deptFilter, setDeptFilter] = useState(() => params.get('dept') ?? '');
  const [shown, setShown] = useState<Record<LibrarySectionKind, number>>({
    nctb: SECTION_PAGE_SIZE,
    guide: SECTION_PAGE_SIZE,
    other: SECTION_PAGE_SIZE,
  });

  const selectedLevel = levelOfClassFilter(classFilter);
  const levelEmpty = !!selectedLevel && !selectedLevel.educationType;
  const searching = query.trim().length > 0;

  function loadDirectory() {
    setError('');
    getAllPublishedDirectoryCached()
      .then((all) => {
        setRows(all);
        setPartial(false);
      })
      .catch(() => {
        // Keep the seed on screen if we have one; the alert offers retry.
        setError(t({ bn: 'লাইব্রেরি লোড করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not load the library — please try again.' }));
      });
  }

  useEffect(() => {
    loadDirectory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset show-more whenever the view changes.
  useEffect(() => {
    setShown({ nctb: SECTION_PAGE_SIZE, guide: SECTION_PAGE_SIZE, other: SECTION_PAGE_SIZE });
  }, [query, typeFilter, classFilter, deptFilter]);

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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (rows ?? []).filter((b) => {
      if (typeFilter && b.type !== typeFilter) return false;
      if (!matchesClassFilter(b, classFilter)) return false;
      if (deptFilter && b.department !== deptFilter) return false;
      if (q && !librarySearchText(b).includes(q)) return false;
      return true;
    });
  }, [rows, query, typeFilter, classFilter, deptFilter]);

  const sections = useMemo(() => splitLibrarySections(filtered), [filtered]);
  const loading = rows === null;
  // A class with NCTB books but no guide yet (Class 1–7 today) says
  // so honestly, like the app — never a fake guide, never silence.
  const guidePreparing =
    !partial && !searching && sections.nctb.length > 0 && sections.guide.length === 0;

  function bookCard(b: DirectoryRow, kind: LibrarySectionKind) {
    return (
      <Link key={b.bookId || b.id} to={`/books/${b.bookId || b.id}`} style={{ display: 'block', textDecoration: 'none', color: 'inherit' }} aria-label={b.title}>
        <Card hover style={{ height: '100%', cursor: 'pointer' }}>
          <span style={{ display: 'block', overflowWrap: 'anywhere', fontWeight: 700, fontSize: 16, color: 'var(--heading)', lineHeight: 1.5 }}>{b.title}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
            {isNctbBook(b) ? (
              <Chip tone="gold">{t({ bn: 'NCTB পাঠ্যবই', en: 'NCTB textbook' })}</Chip>
            ) : kind === 'guide' ? (
              <Chip tone="gold">{t({ bn: 'গাইড বই', en: 'Guide Book' })}</Chip>
            ) : null}
            <Chip>{labelFor(b.department, lang)}</Chip>
            <Chip tone="outline">{labelFor(b.classLevel, lang)}</Chip>
            {b.paperCode ? <Chip tone="outline" className="ev-chip-wrap">{t({ bn: `কোড ${b.paperCode}`, en: `Code ${b.paperCode}` })}</Chip> : null}
          </div>
          {isNctbBook(b) ? (
            <p style={{ margin: '10px 0 0', color: 'var(--muted)', fontSize: 14, lineHeight: 1.6 }}>
              {t({ bn: 'কৃতিত্ব: National Curriculum and Textbook Board (NCTB)', en: 'Credit: National Curriculum and Textbook Board (NCTB)' })}
            </p>
          ) : b.bilingual ? (
            <p style={{ margin: '10px 0 0', color: 'var(--muted)', fontSize: 14 }}>
              {t({ bn: 'বাংলা উত্তরসহ', en: 'with Bangla answers' })}
            </p>
          ) : null}
          <span style={{ display: 'inline-flex', marginTop: 12, minHeight: 48, alignItems: 'center', fontWeight: 700, color: 'var(--link)' }}>{t({ bn: 'বইটি খুলুন →', en: 'Open book →' })}</span>
        </Card>
      </Link>
    );
  }

  function sectionBlock(
    kind: LibrarySectionKind,
    heading: { bn: string; en: string },
    note: { bn: string; en: string },
  ) {
    const list = sections[kind];
    if (list.length === 0 && !(kind === 'guide' && guidePreparing)) return null;
    return (
      <section key={kind} aria-label={t(heading)} style={{ marginTop: 28 }}>
        <h2 style={{ margin: '0 0 6px', fontSize: 22, color: 'var(--heading)' }}>{t(heading)}</h2>
        <p style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.7, color: 'var(--muted)' }}>{t(note)}</p>
        {list.length > 0 ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: 12 }}>
              {list.slice(0, shown[kind]).map((b) => bookCard(b, kind))}
            </div>
            {list.length > shown[kind] ? (
              <div style={{ marginTop: 16 }}>
                <Button
                  variant="outline"
                  onClick={() => setShown((s) => ({ ...s, [kind]: s[kind] + SECTION_PAGE_SIZE }))}
                >
                  {t({ bn: 'আরও বই দেখুন', en: 'Show more books' })}
                </Button>
              </div>
            ) : null}
          </>
        ) : (
          <Card>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15, lineHeight: 1.7 }}>
              {t({
                bn: 'এই শ্রেণির গাইড বই তৈরি হচ্ছে। তৈরি হলেই এখানে, NCTB বইয়ের নিচে আসবে।',
                en: 'The guide book for this class is being prepared. It will appear here, below the NCTB books.',
              })}
            </p>
          </Card>
        )}
      </section>
    );
  }

  return (
    <PageShell titleBn="ডিজিটাল লাইব্রেরি" titleEn="Digital Library" wide>
      {error ? (
        <AlertBox tone="error" onRetry={loadDirectory}>
          {error}
        </AlertBox>
      ) : null}
      <AlertBox tone="info">
        {t({
          bn: 'আগে NCTB পাঠ্যবই পড়ুন, তার নিচে Eduvelto গাইড বই। বইয়ের প্রশ্নগুলো অনুশীলনের জন্য ব্যবহার করুন — নিজের পরীক্ষার সিলেবাসের সঙ্গে মিলিয়ে পড়লে সবচেয়ে ভালো ফল পাবেন।',
          en: 'Read the NCTB textbook first, then the Eduvelto Guide Book below it. Use the questions for practice — matching them to your own exam syllabus gives the best result.',
        })}
      </AlertBox>
      {/* Source note: whose books these are, before the list. */}
      <p style={{ margin: '0 0 16px', fontSize: 14, lineHeight: 1.7, color: 'var(--muted)' }}>
        {t({
          bn: 'এই লাইব্রেরির গাইড বইগুলো Eduvelto-র নিজের তৈরি — কোনো বোর্ডের প্রশ্নপত্র নয়। NCTB পাঠ্যবই Eduvelto-র নয়; তা শুধু বইয়ের তথ্য ও NCTB-র অফিসিয়াল লিংক হিসেবে থাকে, বইটি এখানে হোস্ট করা হয় না। বিস্তারিত: ',
          en: 'The guide books in this library are Eduvelto’s own work — not any board’s question papers. NCTB textbooks are not Eduvelto’s; they appear only as book information with a link to NCTB’s official source, and the book itself is not hosted here. Details: ',
        })}
        <Link to="/copyright-policy" style={{ fontWeight: 600 }}>
          {t({ bn: 'কপিরাইট নীতি', en: 'Copyright Policy' })}
        </Link>
        {t({ bn: '। স্বত্বাধিকারীর যোগাযোগ: ahmmizan23@gmail.com।', en: '. Rights-holder contact: ahmmizan23@gmail.com.' })}
      </p>
      {loading && !error ? (
        <>
          <p style={{ margin: '0 0 12px', color: 'var(--muted)', fontSize: 15 }} aria-live="polite">
            {t({ bn: 'লাইব্রেরি লোড হচ্ছে…', en: 'Loading the library…' })}
          </p>
          <SkeletonCards count={4} />
        </>
      ) : null}
      {!loading && !levelEmpty && filtered.length === 0 ? (
        <EmptyState bn="এই বাছাইয়ে কোনো বই পাওয়া যায়নি। ফিল্টার বদলে আবার চেষ্টা করুন।" en="No books match these filters. Try different filters." />
      ) : null}
      {!loading || seedRows ? (
        <>
          <Card style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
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
                {EDUCATION_TYPES.map((tp) => (
                  <option key={tp} value={tp}>
                    {labelFor(tp, lang)}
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
                onChange={(e) => setDeptFilter(e.target.value)}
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
          ) : (
            <>
              {sectionBlock(
                'nctb',
                { bn: '📗 NCTB পাঠ্যবই', en: '📗 NCTB Textbooks' },
                {
                  bn: 'আগে NCTB-র মূল বই পড়ুন। প্রকাশক ও কৃতিত্ব: National Curriculum and Textbook Board (NCTB) · nctb.gov.bd',
                  en: 'Read the NCTB textbook first. Publisher and credit: National Curriculum and Textbook Board (NCTB) · nctb.gov.bd',
                },
              )}
              {sectionBlock(
                'guide',
                { bn: '📘 Eduvelto গাইড বই', en: '📘 Eduvelto Guide Book' },
                {
                  bn: 'পাঠ্যবইয়ের নিচে গাইড বই — সহজ ভাষায় ব্যাখ্যা, ধাপে ধাপে উদাহরণ, প্রশ্নের ঠিক নিচে উত্তর ও ব্যাখ্যা। গণিত ও ইংরেজি খুব সহজ করে বোঝানো।',
                  en: 'Guide book below the textbook — simple explanations, step-by-step examples, answer and explanation under every question. Maths and English made very easy.',
                },
              )}
              {sectionBlock(
                'other',
                { bn: 'আরও বই', en: 'More books' },
                {
                  bn: 'মাদ্রাসা, কারিগরি ও অন্যান্য ধারার বই।',
                  en: 'Books for Madrasa, Technical and other streams.',
                },
              )}
            </>
          )}
        </>
      ) : null}
      <AdSlot placement="in-feed" />
      <p style={{ marginTop: 16, color: 'var(--muted)', fontSize: 14 }}>
        {loading
          ? t({ bn: 'লাইব্রেরি লোড হচ্ছে…', en: 'Loading the library…' })
          : t({ bn: 'আরও বই দেখতে প্রতিটি অংশের নিচের বাটন ব্যবহার করুন।', en: 'Use the button under each section to see more books.' })}
      </p>
      <AdSlot placement="in-feed-2" />
      <StudyEcosystemLinks exclude={['/library']} />
    </PageShell>
  );
}
