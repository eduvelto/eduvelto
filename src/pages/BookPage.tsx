// Eduvelto — one book: its published chapters (Phase 2, Step 2 + Step 3).
// (ui/premium-polish: book hero card, chapter cards, skeletons, retry.)

import { Fragment, useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { loginState } from '../lib/loginReturn';
import { PageShell } from '../components/PageShell';
import AdSlot from '../components/AdSlot';
import { AlertBox, Card, Chip, Skeleton, SkeletonCards } from '../components/ui';
import { getPublishedBook, listPublishedChapters, isNctbBook, type Book, type Chapter } from '../lib/content';
import { takeBookInitialData } from '../lib/initialData';
import { useAuth } from '../lib/auth';
import { useLanguage } from '../i18n/LanguageContext';
import { SeoHead } from '../components/SeoHead';
import SuggestionPdfCard from '../components/SuggestionPdfCard';
import LastMomentSection from '../components/LastMomentSection';
import BookPdfViewer from '../components/BookPdfViewer';
import { bookSeoData, buildBookSummary } from '../lib/seo';
import { langUrl } from '../lib/langRouting';

export default function BookPage() {
  const { t, lang } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const location = useLocation();
  // Sections audit (24 Nov 2026): return here after sign-in.
  const back = loginState(location.pathname + location.search);
  const { bookId } = useParams<{ bookId: string }>();
  const [initialBook] = useState(() => (bookId ? takeBookInitialData(bookId) : null));
  // AdSense P0 (19 Dec 2026): initialise from the payload so the
  // prerendered static HTML (and the first client paint) shows the
  // real book instead of the loading shell; load() below is
  // unchanged and still refreshes signed-in chapter lists.
  const [book, setBook] = useState<Book | null>(() => initialBook?.book ?? null);
  const [chapters, setChapters] = useState<Chapter[] | null>(() => initialBook?.chapters ?? null);
  const [error, setError] = useState('');
  // __INITIAL_DATA__ (Phase 2b): captured ONCE at first render, like
  // the hubs do — the reader is consume-once, so a later effect
  // re-run (auth settling) must reuse the captured payload instead of
  // falling through to the live fetch and wiping a good render with
  // an error. The payload's chapters are the PUBLIC preview list, so
  // no auth decision is needed to take it; the signed-in full-list
  // fetch still happens in load() below.

  function load() {
    if (!bookId || authLoading) return;
    setError('');
    // Keep the payload-initialised book on screen (19 Dec 2026);
    // only a payload-less load starts from the loading state.
    if (!initialBook) {
      setBook(null);
      setChapters(null);
    }
    // __INITIAL_DATA__ first (Phase 2b): a prerendered book page
    // carries the book + its public preview chapters — zero
    // Firestore reads. Signed-in users still fetch the FULL chapter
    // list (login-gated content the payload must never carry);
    // guests read nothing at all. The payload was captured at first
    // render (see above), so a re-run reuses it instead of falling
    // back to the live fetch.
    const initial = initialBook;
    if (initial) {
      setBook(initial.book);
      setChapters(initial.chapters);
      if (user) {
        listPublishedChapters(bookId)
          .then((ch) => setChapters(ch))
          .catch(() => {
            // Keep the preview list — the book itself already rendered.
          });
      }
      return;
    }
    // AUTH GATING (owner instruction 22 Nov 2026): a signed-out visitor
    // lists ONLY the book's preview chapter (isPreview). The book itself
    // (title, info, counts) stays public. The effect re-runs when auth
    // settles, so a signed-in user gets the full list.
    Promise.all([getPublishedBook(bookId), listPublishedChapters(bookId, { previewOnly: !user })])
      .then(([b, ch]) => {
        setBook(b);
        setChapters(ch);
        if (!b) setError(t({ bn: 'এই বইটি পাওয়া যায়নি বা এখনো প্রকাশিত হয়নি।', en: 'This book was not found or is not published yet.' }));
      })
      .catch(() => {
        setError(t({ bn: 'বইটি লোড করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not load the book — please try again.' }));
      });
  }

  useEffect(load, [bookId, authLoading, user, initialBook]);

  return (
    <PageShell titleBn={book ? book.title : 'বই'} titleEn={book ? book.title : 'Book'}>
      {/* Phase 1 (25 Nov 2026): per-book SEO once the book loads — the
          prerendered static page carries the same tags (see
          scripts/prerender.mjs + bookSeoData in lib/seo.ts). */}
      {book ? <SeoHead {...bookSeoData(book, lang)} lang={lang} /> : null}
      <p style={{ margin: '0 0 16px' }}>
        <Link to={langUrl('/books', lang)} style={{ fontWeight: 600 }}>
          {t({ bn: '← লাইব্রেরি', en: '← Library' })}
        </Link>
      </p>
      {error ? (
        <AlertBox tone="error" onRetry={load}>
          {error}
        </AlertBox>
      ) : null}
      {/* 27 Nov 2026 (landing/content, worker D spec §C): 0/609 books are
          syllabus-verified — say so plainly until this book's fix lands
          and it earns its own label. */}
      <AlertBox tone="info">
        {t({
          bn: 'সিলেবাস যাচাই চলছে — এখনো কোনো বই সিলেবাস-যাচাইকৃত নয়। লাইব্রেরির বইগুলোর সিলেবাস যাচাই চলছে। এখনো কোনো বইকে সিলেবাস-যাচাইকৃত বলা হয় না — বইয়ের প্রশ্নগুলো অনুশীলনের জন্য ব্যবহার করুন, পরীক্ষার সিলেবাসের সঙ্গে নিজে মিলিয়ে নিন। যাচাই শেষ হলে প্রতিটি বইয়ে ‘সিলেবাস-যাচাইকৃত’ লেখা থাকবে।',
          en: 'Syllabus review in progress — no book is syllabus-verified yet. Syllabus review of the library books is in progress. No book is labelled syllabus-verified yet — use the questions for practice and check them against your exam syllabus. Verified books will carry a ‘Syllabus-verified’ label once review is complete.',
        })}
      </AlertBox>
      {/* Audit m04: skeletons alone read as "not built yet" — say
          plainly that the book is loading. */}
      {book === null && !error ? (
        <>
          <p style={{ margin: '0 0 12px', color: 'var(--muted)', fontSize: 15 }} aria-live="polite">
            {t({ bn: 'বইটি লোড হচ্ছে…', en: 'Loading the book…' })}
          </p>
          <Skeleton lines={3} />
        </>
      ) : null}
      {book ? (
        <>
          <Card style={{ marginBottom: 24, borderTop: '4px solid #D9A441' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {isNctbBook(book) ? <Chip tone="gold">{t({ bn: 'NCTB পাঠ্যবই', en: 'NCTB textbook' })}</Chip> : null}
              <Chip>{book.department}</Chip>
              <Chip tone="outline">{book.classLevel}</Chip>
              {book.editionYear ? <Chip tone="outline">{t({ bn: `সংস্করণ ${book.editionYear}`, en: `Edition ${book.editionYear}` })}</Chip> : null}
              <Chip tone="outline">{t({ bn: `কোড ${book.paperCode}`, en: `Code ${book.paperCode}` })}</Chip>
              {book.credit ? <Chip tone="gold">{t({ bn: `ক্রেডিট ${book.credit}`, en: `Credit ${book.credit}` })}</Chip> : null}
              {book.marks ? <Chip tone="gold">{t({ bn: `নম্বর ${book.marks}`, en: `Marks ${book.marks}` })}</Chip> : null}
              {book.bilingual ? <Chip tone="gold">{t({ bn: 'বাংলা উত্তরসহ', en: 'With Bangla answers' })}</Chip> : null}
            </div>
            {/* Phase 2 (25 Nov 2026): the same auto-generated rich
                summary paragraph the prerender script emits into
                static HTML (buildBookSummary in lib/seo.ts, mirrored
                in scripts/prerender.mjs) — from the book's own
                metadata only, never invented. */}
            <p style={{ margin: '12px 0 0', fontSize: 15, lineHeight: 1.7 }}>
              {buildBookSummary(book, lang)}
            </p>
            {/* Source note for Eduvelto's own books (Priority 2,
                22 Dec 2026): own-work claim ONLY when the row says
                sourceType 'original-eduvelto'; an unlabelled row
                gets a neutral note with no ownership claim. */}
            {!isNctbBook(book) ? (
              <p style={{ margin: '12px 0 0', fontSize: 14, lineHeight: 1.7, color: 'var(--muted)' }}>
                {book.sourceType === 'original-eduvelto'
                  ? t({
                      bn: 'উৎস: এটি Eduvelto-র নিজের তৈরি প্রশ্নব্যাংক/অনুশীলনী বই — কোনো বোর্ডের প্রশ্নপত্র বা NCTB পাঠ্যবই নয়। অতিথি হিসেবে প্রাকদর্শন পড়া যায়; সম্পূর্ণ বই ফ্রি অ্যাকাউন্টে লগইন করে বিনামূল্যে পড়ুন। স্বত্ব নিয়ে কোনো প্রশ্ন থাকলে লিখুন: ahmmizan23@gmail.com।',
                      en: 'Source: this is Eduvelto’s own question bank / practice book — not a board question paper and not an NCTB textbook. Guests can read a preview; the full book is free to read with a free account sign-in. Questions about rights: ahmmizan23@gmail.com.',
                    })
                  : t({
                      bn: 'উৎস: এই বইয়ের প্রকাশক সম্পর্কে নিশ্চিত তথ্য এই পাতায় নেই, তাই Eduvelto এর মালিকানা দাবি করে না। আপনি স্বত্বাধিকারী হলে লিখুন: ahmmizan23@gmail.com।',
                      en: 'Source: confirmed publisher information for this book is not shown on this page, so Eduvelto does not claim ownership of it. If you are the rights holder, contact us: ahmmizan23@gmail.com.',
                    })}
              </p>
            ) : null}
            {isNctbBook(book) ? (
              <Card style={{ marginTop: 16, borderTop: '4px solid #D9A441' }}>
                <p style={{ margin: '0 0 8px', fontWeight: 700 }}>
                  {t({ bn: 'অফিসিয়াল NCTB PDF', en: 'Official NCTB PDF' })}
                </p>
                {/* Source note (AdSense checklist Priority 2, 22 Dec
                    2026): publisher ownership + metadata-only +
                    rights-holder contact. The official link renders
                    ONLY when the stored sourceUrl is on the official
                    NCTB host — never a constructed or third-party URL. */}
                <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.7 }}>
                  {t({
                    bn: 'উৎস: এই পাঠ্যবইটি জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ডের (NCTB) প্রকাশনা। Eduvelto এই বইয়ের মালিকানা দাবি করে না এবং বইটি এখানে হোস্ট করা হয়নি — এই পাতায় শুধু বইয়ের তথ্য ও অফিসিয়াল উৎসের লিংক দেওয়া আছে, যেখান থেকে বইটি বিনামূল্যে ডাউনলোড করা যায়। আপনি স্বত্বাধিকারী হলে এবং এই তালিকা বদলাতে বা সরাতে চাইলে লিখুন: ahmmizan23@gmail.com।',
                    en: 'Source: this textbook is published by the National Curriculum and Textbook Board (NCTB). Eduvelto does not claim ownership of this book and does not host it — this page lists only the book’s information with a link to the official source, where the book can be downloaded free. If you are the rights holder and want this listing changed or removed, contact us: ahmmizan23@gmail.com.',
                  })}
                </p>
                {/^https:\/\/(www\.)?nctb\.gov\.bd\//.test(book.sourceUrl) ? (
                  <a href={book.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700 }}>
                    {t({ bn: 'nctb.gov.bd থেকে ডাউনলোড করুন ↗', en: 'Download from nctb.gov.bd ↗' })}
                  </a>
                ) : null}
              </Card>
            ) : null}
          </Card>
          {/* Library pilot (4 Dec 2026): free last-moment section
              (topic-wise) then the read-only book PDF viewer — both
              above the ৳149 suggestion card, which stays below and
              sales-gated as today. */}
          <LastMomentSection chapters={chapters} />
          {book.hasPdf ? <BookPdfViewer bookId={book.id} /> : null}
          {/* Phase 3 (25 Nov 2026): ৳149 suggestion-PDF card — UI-only
              until verified content exists (sales gate in lib/orders.ts). */}
          <SuggestionPdfCard examName={book.title} />
          {/* 28 Nov 2026 (completeness audit): the "Buy Printed
              Hardcopy" affiliate slot is hidden — it only ever showed
              a "coming soon" placeholder (no affiliate URL set). */}
          {/* NCTB textbook (Dec 2026): an NCTB book never has lessons
              on Eduvelto — the "no lessons yet" / sign-in-to-read
              messages would both be false, so the whole Lessons
              section is replaced by one honest line. */}
          {isNctbBook(book) ? (
            <p style={{ margin: '0 0 12px', color: 'var(--muted)', fontSize: 15 }}>
              {t({
                bn: 'এই বইয়ের কোনো পাঠ Eduvelto-তে নেই — উপরের অফিসিয়াল লিংক থেকে PDF ডাউনলোড করে পড়ুন।',
                en: 'This book has no lessons on Eduvelto — download the PDF from the official link above to read it.',
              })}
            </p>
          ) : (
            <>
          <h2 style={{ fontFamily: "'EduDigits','Poppins','Hind Siliguri',system-ui,sans-serif", fontSize: 20, color: 'var(--heading)', margin: '0 0 12px' }}>
            {t({ bn: 'পাঠসমূহ', en: 'Lessons' })}
          </h2>
          {chapters === null ? (
            <>
              <p style={{ margin: '0 0 12px', color: 'var(--muted)', fontSize: 15 }} aria-live="polite">
                {t({ bn: 'পাঠ লোড হচ্ছে…', en: 'Loading the lessons…' })}
              </p>
              <SkeletonCards count={3} />
            </>
          ) : null}
          {chapters !== null && chapters.length === 0 && user ? (
            <p>{t({ bn: 'এই বইয়ের কোনো পাঠ এখনো প্রকাশিত হয়নি।', en: 'No lessons from this book are published yet.' })}</p>
          ) : null}
          {chapters !== null && chapters.length === 0 && !user ? (
            <Card style={{ borderTop: '4px solid #D9A441' }}>
              <p style={{ margin: '0 0 8px' }}>
                {t({ bn: 'এই বইয়ের পাঠ পড়তে লগইন করুন।', en: 'Sign in to read this book.' })}
              </p>
              <p style={{ margin: 0 }}>
                <Link to="/login" state={back} style={{ fontWeight: 600 }}>{t({ bn: 'লগইন করুন', en: 'Sign in' })}</Link>
                {' · '}
                <Link to="/register" state={back} style={{ fontWeight: 600 }}>{t({ bn: 'রেজিস্ট্রেশন করুন', en: 'Register' })}</Link>
              </p>
            </Card>
          ) : null}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
            {(chapters ?? []).map((c: Chapter, i: number) => (
              <Fragment key={c.id}>
                <Link to={`/books/${book.id}/chapters/${c.id}`} style={{ display: 'block', textDecoration: 'none', color: 'var(--heading)' }}>
                  <Card hover>
                    <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--heading)', lineHeight: 1.5 }}>
                      <span style={{ color: 'var(--link)', marginRight: 6 }}>{i + 1}.</span>
                      {c.title}
                    </span>
                  </Card>
                </Link>
                {/* In-list in-feed ad (Hybrid Ad Strategy, 23 Nov 2026):
                    mid-grid, only on books with a real list (> 10
                    chapters). Guests see only the preview chapter, so the
                    slot stays hidden for them. Renders nothing until
                    AdSense is configured; a labelled placeholder on
                    preview hosts. */}
                {i === 9 && (chapters?.length ?? 0) > 10 ? <AdSlot placement="in-feed" /> : null}
              </Fragment>
            ))}
          </div>
          {/* End-of-list in-feed-2 ad (Hybrid Ad Strategy, 23 Nov 2026). */}
          {chapters !== null && chapters.length > 0 ? <AdSlot placement="in-feed-2" /> : null}
          {chapters !== null && !user && chapters.length > 0 && book.chapterCount > chapters.length ? (
            <Card style={{ marginTop: 16, borderTop: '4px solid #D9A441' }}>
              <p style={{ margin: '0 0 8px' }}>
                {t({ bn: 'এই বইয়ের বাকি পাঠ পড়তে লগইন করুন। প্রথম পাঠটি অতিথি হিসেবে পড়া যায়।', en: 'Sign in to read the rest of this book. The first lesson can be read as a guest.' })}
              </p>
              <p style={{ margin: 0 }}>
                <Link to="/login" state={back} style={{ fontWeight: 600 }}>{t({ bn: 'লগইন করুন', en: 'Sign in' })}</Link>
                {' · '}
                <Link to="/register" state={back} style={{ fontWeight: 600 }}>{t({ bn: 'রেজিস্ট্রেশন করুন', en: 'Register' })}</Link>
              </p>
            </Card>
          ) : null}
            </>
          )}
        </>
      ) : null}
    </PageShell>
  );
}
