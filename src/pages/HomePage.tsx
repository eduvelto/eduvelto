// Eduvelto — homepage (owner-approved order, 22 Dec 2026 evening;
// UX fix 23 Dec 2026). One component for desktop and mobile; every
// section appears ONCE, in this order:
//   hero (photo, headline, search + typeahead, CTAs, popular pills;
//   on /en one Bangla-version line) -> AnnouncementTicker ->
//   11 direct-link cards (HomeTabs, owner order: Tools, Store, Job
//   Preparation, Admission Preparation, World Dictionary, Language
//   Academy, Question Maker, Library, News, Opportunity Hub, AI &
//   Services — card click goes straight to that page, no tab panel)
//   -> Current Affairs -> Daily Quiz -> Popular Tools (+ Popular
//   Preparation strip) -> Digital Store -> Free Lessons & Guides ->
//   Games -> top-banner ad slot -> Why Eduvelto -> Founder message.
// The old tab panels were removed 23 Dec 2026: HomeTabs had ignored
// them since 22 Dec, so they were invisible duplicate sections that
// still cost bundle size and Firestore reads on every visit.
//
// NO-NUMBERS RULE (owner 1 Dec 2026, binding) — no displayed
// catalogue/statistic counts anywhere on this page: no tool, word,
// question, book or lesson totals. ChatGPT's invented figures —
// 550 lessons, 1,100 words, 9,850+ questions — are FORBIDDEN and
// must never appear here, in any language.
//
// HONESTY — the mockups contain sample/fake content; NONE of it ships:
//  - CONTENT RULE (owner mockups 2 + 3, 30 Nov 2026): the mockups'
//    labels are NOT all real — every card, course, update and link
//    on this page is one of his REAL sections (Language Academy,
//    World Dictionary, Job, Admission, Tools, Library, Question
//    Maker). The mockup's invented labels (Education Hub / Health /
//    Video / Social / Opportunity Hub / AI Life Assistant /
//    Everyday Life Services, invented update lines, invented
//    courses) NEVER ship.
//  - Hero photo (30 Nov 2026, owner mockups 2 + 3): the hero now
//    carries a full-bleed photo — generated for the mockup design
//    (public/hero-campus.jpg: globe + campus + student with a green
//    book + glowing open book). It is illustrative, not a photo of
//    real Eduvelto students; nothing in the copy claims it is. The
//    promo card reuses the graduation-cap photo
//    (public/hero-graduation.jpg). The old 24 Nov "NO photos" rule
//    is superseded by the owner's 30 Nov mockups.
//  - Stats section DELETED (owner 30 Nov 2026 21:08: "ata lagbe na
//    ata delate daw") — the "সংখ্যায় Eduvelto" strip is gone from
//    this page. No displayed counts remain on this page at all
//    (owner no-numbers rule, 1 Dec 2026).
//  - Headline (owner 30 Nov 2026): "Learn Without Limits, Grow
//    Beyond Horizons."
//  - Testimonials: OMITTED — no real testimonial exists.
//  - /skills redirects to /tools (28 Nov 2026 audit) — no Coming
//    Soon page remains in the public site.
//  - One top-banner ad slot below the hero (ads placement plan 22 Nov
//    2026). It renders nothing until AdSense is configured; the global
//    bottom banner in App.tsx still applies. No ads above the fold.

import { lazy, Suspense, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
// AdSlot is lazy: ad code must not block first paint (PageSpeed, 16 Dec 2026).
const AdSlot = lazy(() => import('../components/AdSlot'));
// Audit fix (5 Dec 2026, slow pages): the ticker pulls TOOLS_META
// (~489 tool entries) into the main bundle, but it renders only here
// and below the hero — lazy-load it so the first paint does not wait
// for the tools metadata.
const AnnouncementTicker = lazy(() => import('../components/AnnouncementTicker'));
// DailyQuizWidget stays a static import (17 Dec 2026): lazy
// components render their Suspense fallback in renderToString, so
// the prerendered homepage would lose the quiz HTML. The chunk is
// tiny, so a static import wins.
import DailyQuizWidget from '../components/DailyQuizWidget';
import HomeTabs, { HOME_TABS } from '../components/HomeTabs';
import HomeLineIcon, { type HomeIconName } from '../components/HomeLineIcon';
import CurrentAffairsSection from '../components/CurrentAffairsSection';
import { useLanguage } from '../i18n/LanguageContext';
// Verified live counts (30 Nov 2026, verified per-page plan) —
// imported from their sources, never hard-coded in copy. FORBIDDEN
// figures (ChatGPT's inventions): 550 lessons, 1,100 words, 9,850+
// questions — they must never appear on this page.
// Perf (12 Dec 2026): slim homepage rows only — full news/guide
// data (168 KB + 137 KB) stays in lazy routes, out of entry bundle.
import { HOME_GAMES, HOME_STORE } from '../lib/homeSlim';
import '../components/home-redesign.css';


function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}

// NOTE (Day-2 no-numbers, 1 Dec 2026): the old VERIFIED COUNTS block
// (tool / lesson / question / word / book totals) was removed with
// the rendered stat strings — counts are no longer displayed here.

// Popular Tools (23 Dec 2026 UX fix): the SAME first eight tools, in
// the same order, as the tools hub's POPULAR_TOOL_SLUGS
// (ToolsHubPage.tsx, owner 23 Dec "popular tools first") — homepage
// and hub now tell one story, and the high-demand global PDF/image
// tools get homepage exposure. Hard-coded here on purpose: importing
// ToolsHubPage would pull TOOLS_META into the homepage bundle.
// Display-name rule: English tool name on /bn and /en alike; only the
// one-line description is localised. No tool count is displayed
// (owner no-numbers rule, 1 Dec 2026).
const USEFUL_TOOLS: { slug: string; icon: HomeIconName; name: string; descBn: string; descEn: string }[] = [
  { slug: 'pdf-merger', icon: 'file', name: 'PDF Merger', descBn: 'একাধিক PDF এক ফাইলে জোড়া দিন', descEn: 'Combine several PDFs into one file' },
  { slug: 'pdf-compressor', icon: 'file', name: 'PDF Compressor', descBn: 'PDF ফাইলের সাইজ ছোট করুন', descEn: 'Make a PDF file smaller' },
  { slug: 'pdf-splitter', icon: 'file', name: 'PDF Splitter', descBn: 'PDF থেকে দরকারি পেজ আলাদা করুন', descEn: 'Split out the pages you need from a PDF' },
  { slug: 'image-compressor', icon: 'image', name: 'Image Compressor', descBn: 'ছবির সাইজ ছোট করুন', descEn: 'Make an image file smaller' },
  { slug: 'certificate-maker', icon: 'grad', name: 'Certificate Maker', descBn: 'সার্টিফিকেট তৈরি করুন', descEn: 'Create a certificate' },
  { slug: 'age-calculator', icon: 'cake', name: 'Age Calculator', descBn: 'জন্মতারিখ থেকে বয়স হিসাব করুন', descEn: 'Calculate age from a date of birth' },
  { slug: 'bmi-calculator', icon: 'health', name: 'BMI Calculator', descBn: 'উচ্চতা ও ওজন থেকে BMI জানুন', descEn: 'Check BMI from height and weight' },
  { slug: 'word-counter', icon: 'pencil', name: 'Word Counter', descBn: 'শব্দ ও অক্ষর গণনা করুন', descEn: 'Count words and characters' },
];

// Why Eduvelto — the 6 reasons (verified per-page plan, Q1). Static
// copy only; no user counts, ratings or testimonials (none exist).
const WHY_EDUVELTO: { icon: HomeIconName; bn: string; en: string; descBn: string; descEn: string }[] = [
  { icon: 'book', bn: 'আসল ডেটা', en: 'Real Data', descBn: 'যা আছে, তা-ই দেখানো হয় — ভুয়া সংখ্যা নয়।', descEn: 'What exists is what you see — no invented numbers.' },
  { icon: 'ban', bn: 'উৎস দেখে লেখা', en: 'Source-checked writing', descBn: 'খবর ও তথ্যে উৎস দেওয়া থাকে; অনুশীলনী উপকরণের যাচাই ধাপে ধাপে চলমান।', descEn: 'News and facts carry their source; practice material is checked in stages.' },
  { icon: 'tag', bn: 'শেখা ফ্রি', en: 'Free Learning', descBn: 'শেখা ও অনুশীলন ফ্রি — বেশিরভাগ টুলে সাইন-আপও লাগে না। স্টোরের PDF আলাদা করে কিনতে হয়।', descEn: 'Learning and practice are free — most tools need no sign-up. Store PDFs are bought separately.' },
  { icon: 'steps', bn: 'ধাপে ধাপে শেখা', en: 'Structured Learning', descBn: 'সহজ থেকে কঠিন — পরিষ্কার ধাপে সাজানো পাঠ।', descEn: 'Clear steps from basics to advanced.' },
  { icon: 'target', bn: 'পরীক্ষাকেন্দ্রিক অনুশীলন', en: 'Exam-Focused Practice', descBn: 'বাস্তব পরীক্ষার ধরন অনুযায়ী অনুশীলন।', descEn: 'Practice built around real exam patterns.' },
  { icon: 'phone', bn: 'মোবাইল-বান্ধব', en: 'Mobile Friendly', descBn: 'যেকোনো ফোনে, যেকোনো জায়গা থেকে শিখুন।', descEn: 'Learn from any phone, anywhere.' },
];


// Popular Preparation strip — job/admission destinations, NOT tools;
// labelled separately under Popular Tools (23 Dec 2026 UX fix).
const POPULAR_PREPARATION = [
  { bn: 'BCS', to: '/jobs' },
  { bn: 'DU ভর্তি', en: 'DU Admission', to: '/admissions' },
  { bn: 'মেডিকেল ভর্তি', en: 'Medical Admission', to: '/admissions' },
  { bn: 'ব্যাংক চাকরি', en: 'Bank Jobs', to: '/jobs' },
  { bn: 'NTRCA', to: '/jobs' },
  { bn: 'অন্যান্য ভর্তি', en: 'Other Admissions', to: '/admissions' },
];


// Hero popular pills (owner mockups 2 + 3, 30 Nov 2026) — each pill
// links to a REAL destination, never a dead link. গণিত / বিজ্ঞান go
// to the real search (books + tools); ইংরেজি to the real course;
// স্বাস্থ্য to the health hub; চাকরি প্রস্তুতি to Jobs.
const POPULAR_HERO: { bn: string; en: string; to: string }[] = [
  { bn: 'গণিত', en: 'Mathematics', to: '/search?q=গণিত' },
  { bn: 'ইংরেজি', en: 'English', to: '/english-course' },
  { bn: 'ডিকশনারি', en: 'Dictionary', to: '/dictionary' },
  { bn: 'চাকরি প্রস্তুতি', en: 'Job Preparation', to: '/jobs' },
  { bn: 'ভর্তি প্রস্তুতি', en: 'Admission Preparation', to: '/admissions' },
];

// Digital Store highlight (owner 4 Dec 2026, "store ta highlight
// korp"): the three newest products — since 4 Dec 2026 the first
// three of the 5 written banks (p26–p28, store listing order); short factual
// names for the homepage cards; prices come from STORE_BDT at render
// time, never hard-coded here.
const STORE_NEW: { id: string; bn: string; en: string }[] = [
  { id: 'p34', bn: 'চলমান নিয়োগ নোট বান্ডল', en: 'Current Recruitment Notes Bundle' },
  { id: 'p32', bn: 'পুলিশ ক্যাডেট SI নোট', en: 'Police Cadet SI Note' },
  { id: 'p33', bn: 'বাংলাদেশ ব্যাংক AD নোট', en: 'Bangladesh Bank AD Note' },
];

const GAME_ICONS: Record<string, HomeIconName> = { wordle: 'letters', sudoku: 'grid', 'math-duel': 'divide', 'map-pin': 'pin' };

function bnNum(n: number): string {
  return n.toLocaleString('bn-BD');
}


export default function HomePage() {
  const { t, lang } = useLanguage();
  // Sections audit (24 Nov 2026): return here after sign-in.
  const [searchText, setSearchText] = useState('');
  // Typeahead (12 Dec 2026): real catalogue matches while typing,
  // loaded lazily so search code stays out of the entry bundle.
  const [suggestions, setSuggestions] = useState<{ to: string; titleBn: string; titleEn: string; metaBn: string; metaEn: string }[]>([]);
  useEffect(() => {
    const q = searchText.trim();
    if (q.length < 2) { setSuggestions([]); return; }
    let alive = true;
    const handle = window.setTimeout(() => {
      void import('../lib/globalSearch').then((m) => {
        if (alive) setSuggestions(m.searchStatic(q).slice(0, 6));
      }).catch(() => { if (alive) setSuggestions([]); });
    }, 250);
    return () => { alive = false; window.clearTimeout(handle); };
  }, [searchText]);
  const navigate = useNavigate();

  function runSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchText.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  }

  return (
    <>
      {/* Announcement ticker: mounted BELOW the hero (owner 30 Nov
          2026 21:43) — see the comment at its mount, after the hero
          section. Home-only: only HomePage mounts it. */}
      {/* Hero (owner mockups 2 + 3, 30 Nov 2026): full-bleed photo
          (globe + campus + student + glowing open book) with the
          owner's headline, real search and popular pills. The photo
          is generated illustrative imagery (see file header) — the
          copy never claims it shows real students. Full viewport
          width, outside the PageShell. The old hero (headline +
          CTAs + hero-learners.jpg + 5 chips) is retired with
          mockup 1 (21:36). */}
      <section className="ev-hero3" aria-label={t({ bn: 'Eduvelto', en: 'Eduvelto' })}>
        {/* Responsive hero (12 Dec 2026): WebP + width variants so
            phones stop downloading the 1600px JPEG; fetchPriority
            high because this is the LCP image. JPEG stays the
            fallback src/srcSet. */}
        <picture>
          <source
            type="image/webp"
            srcSet="/hero-campus-480.webp 480w, /hero-campus-640.webp 640w, /hero-campus-800.webp 800w, /hero-campus-960.webp 960w, /hero-campus-1200.webp 1200w, /hero-campus.webp 1600w"
            sizes="100vw"
          />
          <img
            className="ev-hero3-bg"
            src="/hero-campus.jpg"
            srcSet="/hero-campus-800.jpg 800w, /hero-campus-1200.jpg 1200w, /hero-campus.jpg 1600w"
            sizes="100vw"
            width={1600}
            height={686}
            alt={t({
              bn: 'Eduvelto — বাংলাদেশের শিক্ষার্থীদের জন্য ফ্রি শিক্ষা প্ল্যাটফর্মের ক্যাম্পাস চিত্র',
              en: 'Eduvelto — campus illustration for the free education platform for students in Bangladesh',
            })}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <div className="ev-hero3-overlay" aria-hidden="true" />
        <span className="ev-hero3-swoosh ev-hero3-swoosh-left" aria-hidden="true" />
        <span className="ev-hero3-swoosh ev-hero3-swoosh-left-gold" aria-hidden="true" />
        <span className="ev-hero3-swoosh ev-hero3-swoosh-right" aria-hidden="true" />
        <span className="ev-hero3-swoosh ev-hero3-swoosh-right-gold" aria-hidden="true" />
        <div className="ev-hero3-inner">
          <h1 className="ev-hero3-title">
            <span className="ev-hero3-title-green">{t({ bn: 'ফ্রি বিসিএস, ব্যাংক ও বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি', en: 'Free Online Tools & Learning' })}</span>
          </h1>
          <p className="ev-hero3-sub">
            {/* Brand tagline (owner brief, 17 Dec 2026) as the hero
                subheading, under the owner's headline. */}
                        {/* Niche statement (owner brief, 22 Dec 2026): the
                homepage opens by saying plainly what Eduvelto is —
                Bangladesh's free platform for university admission
                and government & private job preparation. The four
                core categories below the hero carry the same
                niche; store, tools and dictionary remain on the
                homepage after them. */}
            <span className="ev-hero3-niche">
              {t({
                bn: 'অনুশীলন ও টুলস ফ্রি · ঐচ্ছিক PDF নোট ৳৪৯–৩৯৯। প্রশ্ন ব্যাংক, খবর, স্টোর, টুলস, World Dictionary ও Language Academy এক জায়গায়।',
                en: 'Practice & tools free · Optional PDF notes ৳49–399. Admission, jobs, question bank, news, store, dictionary and spoken English in one place.',
              })}
            </span>
          </p>
          <form className="ev-hero3-search" onSubmit={runSearch} role="search" aria-label={t({ bn: 'হোমপেজে খুঁজুন', en: 'Homepage search' })}>
            <label htmlFor="ev-hero3-search" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
              {t({ bn: 'যে কোনো বিষয়, টপিক বা সার্ভিস খুঁজুন', en: 'Search any subject, topic or service' })}
            </label>
            <SearchIcon />
            <input
              id="ev-hero3-search"
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={t({ bn: 'বিষয় বা টুল খুঁজুন...', en: 'Search topics or tools...' })}
            />
            <button type="submit"><HomeLineIcon name="search" size={16} /> {t({ bn: 'খুঁজুন', en: 'Search' })}</button>
          </form>
          {suggestions.length === 0 && (<div style={{display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap',marginTop:14}}><Link to="/jobs" className="ev-btn ev-btn-gold">{t({bn:'ফ্রি অনুশীলন শুরু করুন',en:'Start free practice'})}</Link><Link to="/tools" className="ev-btn ev-btn-primary">{t({bn:'টুলস দেখুন',en:'Explore tools'})}</Link></div>)}
          {suggestions.length > 0 && (
            <ul
              aria-label={t({ bn: 'খোঁজার পরামর্শ', en: 'Search suggestions' })}
              style={{ listStyle: 'none', margin: '8px auto 0', padding: 6, maxWidth: 640, background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 14, textAlign: 'left', boxShadow: '0 12px 30px rgba(0,0,0,0.12)' }}
            >
              {suggestions.map((r) => (
                <li key={r.to + r.titleEn}>
                  <Link
                    to={r.to}
                    style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '9px 12px', borderRadius: 10, color: 'var(--ink)', textDecoration: 'none', fontWeight: 600 }}
                  >
                    <span>{t({ bn: r.titleBn, en: r.titleEn })}</span>
                    <span style={{ opacity: 0.7, fontSize: 13 }}>{t({ bn: r.metaBn, en: r.metaEn })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {lang === 'en' ? (
            <p style={{ margin: '12px 0 0', fontSize: 14, fontWeight: 700 }}>
              <Link to="/bn">বাংলাদেশের শিক্ষার্থীদের জন্য: বাংলা সংস্করণ →</Link>
            </p>
          ) : null}
          <div className="ev-hero3-popular">
            <span className="ev-hero3-popular-label"><HomeLineIcon name="star" size={14} /> {t({ bn: 'জনপ্রিয় বিষয়:', en: 'Popular topics:' })}</span>
            {POPULAR_HERO.map((p) => (
              <Link key={p.to} to={p.to} className="ev-hero3-pill">
                {t({ bn: p.bn, en: p.en })}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Announcement ticker (owner 25 Nov 2026 10:03) — MOVED below
          the hero (owner 30 Nov 2026 21:43; it used to sit directly
          below the nav). Mockup 4 design (21:46): dark-green
          Spotlight strip. Full viewport width, home-only: only
          HomePage mounts it. Lazy (5 Dec 2026, audit fix #3) — the
          strip pops in once its chunk loads; nothing shows before. */}
      <Suspense fallback={null}>
        <AnnouncementTicker />
      </Suspense>
      <PageShell titleBn="হোম" titleEn="Home" wide hideHomeLink hideTitle maxWidth={1240}>

        {/* Owner 22 Dec 17:51: sob tab upore, tar niche current
            affairs. Tabs first, each section once; duplicate cards
            below removed. AdSense review running: no URL/index/
            sitemap change, homepage order only. */}
        <HomeTabs tabs={HOME_TABS} />

        {/* Daily Current Affairs (22 Dec 2026): dated, sourced list
            right after the four core categories; same component as
            the News hub, slim static data (no news-bank import). */}
        <CurrentAffairsSection />
        {/* Phase 4: Daily 5-Question Free Quiz — no login. Draws
            ONLY from the 35 verified public BCS English questions
            (see src/lib/dailyQuiz.ts); never a real exam or a mock. */}
        <Suspense fallback={<div aria-hidden="true" style={{ minHeight: 320 }} />}>
          <DailyQuizWidget />
        </Suspense>



        {/* Popular Tools (23 Dec 2026 UX fix): tools only, same first
            eight as the tools hub, icon + English name + one-line
            description. The BCS/DU/Medical/Bank/NTRCA tiles are NOT
            tools — they sit under their own "Popular Preparation"
            label below, and the grid now renders on mobile too (it
            was display:none at <=768px with no replacement). */}
        <section className="ev-rd-section" aria-label={t({ bn: 'জনপ্রিয় টুলস', en: 'Popular Tools' })}>
          <div className="ev-rd-head"><h2>{t({ bn: 'জনপ্রিয় টুলস', en: 'Popular Tools' })}</h2><Link to="/tools">{t({ bn: 'সব টুলস →', en: 'All tools →' })}</Link></div>
          <div className="ev-home-popular-tools">
            {USEFUL_TOOLS.map((tool) => (
              <Link key={tool.slug} to={`/tools/${tool.slug}`} className="ev-home-popular-tool">
                <span className="ev-home-popular-tool-icon" aria-hidden="true"><HomeLineIcon name={tool.icon} size={22} /></span>
                <span className="ev-home-popular-tool-title">{tool.name}</span>
                <span className="ev-home-popular-tool-desc">{t({ bn: tool.descBn, en: tool.descEn })}</span>
                <span className="ev-home-popular-tool-cta">{t({ bn: 'খুলুন →', en: 'Open →' })}</span>
              </Link>
            ))}
          </div>
          <h3 className="ev-home-popular-prep-head">{t({ bn: 'জনপ্রিয় প্রস্তুতি', en: 'Popular Preparation' })}</h3>
          <div className="ev-home-popular-grid">{POPULAR_PREPARATION.map((p) => (<Link key={p.bn} to={p.to} className="ev-home-popular-tile">{t({ bn: p.bn, en: p.en ?? p.bn })}</Link>))}</div>
        </section>

        {/* Digital Store (owner 4 Dec 2026, "store ta highlight
            korp"): a store section everyone can see, like the News
            and Games sections — the three newest products (Batch 1,
            live 4 Dec 2026) with their real prices, linking to the
            store. Prices come from STORE_BDT (single source). Placed
            after Explore, before the trio and above News (SEO
            Phase 4, 13 Dec 2026: tools and store above news). */}
        <section className="ev-rd-section" aria-label={t({ bn: 'ডিজিটাল স্টোর', en: 'Digital Store' })}>
          <div className="ev-rd-head">
            <h2><HomeLineIcon name="bag" /> {t({ bn: 'ডিজিটাল স্টোর', en: 'Digital Store' })}</h2>
            <Link to="/store">{t({ bn: 'সব প্রোডাক্ট →', en: 'All products →' })}</Link>
          </div>
          <p className="ev-rd-sub">
            {t({
              bn: 'ডিজিটাল প্রোডাক্ট — নতুনগুলো সহ। বিকাশ/নগদে কিনুন, কিনলেই ডাউনলোড।',
              en: 'Digital products — including the new ones. Download right away after purchase.',
            })}
          </p>
          <div className="ev-home-store">
            {STORE_NEW.map((p) => (
              <Link key={p.id} to={HOME_STORE[p.id].path} className="ev-home-store-item">
                <span className="ev-home-store-new">{t({ bn: 'নতুন', en: 'New' })}</span>
                <span className="ev-home-store-title">{t({ bn: p.bn, en: p.en })}</span>
                <span className="ev-home-store-price">
                  {lang === 'bn' ? `৳${bnNum(HOME_STORE[p.id].price)}` : `৳${HOME_STORE[p.id].price}`}
                </span>
                <span className="ev-home-store-cta">{t({ bn: 'স্টোরে দেখুন →', en: 'See in store →' })}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Free public lessons/guides (AdSense checklist Priority 3,
            22 Dec 2026): direct homepage links to original articles a
            logged-out reader can open in full — the homepage already
            linked news + tool guides, but no lesson/article. Bangla
            links the indexable /bn/learn articles; English links the
            indexable English guides/answers (en/learn article bodies
            are Bangla and noindexed, so they are not linked here).
            No counts (owner no-numbers rule). */}
        <section className="ev-rd-section" aria-label={t({ bn: 'ফ্রি পাঠ ও গাইড', en: 'Free Lessons and Guides' })}>
          <div className="ev-rd-head">
            <h2><HomeLineIcon name="books" /> {t({ bn: 'ফ্রি পাঠ ও গাইড — লগইন ছাড়াই পড়ুন', en: 'Free Lessons & Guides — Read Without Login' })}</h2>
            <Link to="/learn">{t({ bn: 'সব পাঠ ও গাইড →', en: 'All lessons & guides →' })}</Link>
          </div>
          <div className="ev-home-news">
            {(lang === 'bn'
              ? [
                  { to: '/learn/bcs-english-tense', title: 'বিসিএস ইংরেজি টেন্স — পাঠ' },
                  { to: '/learn/english-grammar-basics', title: 'ইংরেজি ব্যাকরণ — Parts of Speech ও Tense' },
                  { to: '/learn/bcs-preparation-guide', title: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড' },
                  { to: '/learn/exam-day-strategy', title: 'পরীক্ষার দিনের কৌশল' },
                ]
              : [
                  { to: '/guides/bcs-exam-pattern-strategy-guide', title: 'BCS Examination Pattern & Strategy' },
                  { to: '/answers/bank-job-exam-pattern', title: 'Bank Job Exam Pattern' },
                  { to: '/guides/nctb-books-study-method', title: 'How to Study NCTB Books' },
                  { to: '/learn', title: 'Lessons & Guides — Free Preparation' },
                ]
            ).map((item) => (
              <Link key={item.to} to={item.to} className="ev-home-news-item">
                <span className="ev-home-news-title">{item.title}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Eduvelto Games on the homepage (owner 2 Dec 2026 09:12:
            "Eduvelto games highlights korte hobe website a" — a
            Games section everyone can see, like the News section).
            Only games that exist are linked — never a dead link.
            Placed after News (Phase 4 order: store/tools above news).
            5 Dec 2026 redesign (owner-verified Gemini audit): the
            homepage shows only the 4 brain games below — the full
            17-game list lives on /games (link in the section head).
            HOMEPAGE_GAMES is the allow-list; the hub is untouched. */}
        <section className="ev-rd-section" aria-label={t({ bn: 'Eduvelto গেমস', en: 'Eduvelto Games' })}>
          <div className="ev-rd-head">
            <h2><HomeLineIcon name="gamepad" /> {t({ bn: 'Eduvelto গেমস', en: 'Eduvelto Games' })}</h2>
            <Link to="/games">{t({ bn: 'সব গেম →', en: 'All games →' })}</Link>
          </div>
          <div className="ev-home-games">
            {HOME_GAMES.map((g) => (
              <Link key={g.id} to={g.path} className="ev-home-game-item">
                <span className="ev-home-game-icon" aria-hidden="true">
                  <HomeLineIcon name={GAME_ICONS[g.id] ?? 'gamepad'} size={28} />
                </span>
                <span className="ev-home-game-title">{t({ bn: g.nameBn, en: g.nameEn })}</span>
                <span className="ev-home-game-desc">{t({ bn: g.descBn, en: g.descEn })}</span>
                <span className="ev-home-game-cta">{t({ bn: 'খেলুন →', en: 'Play →' })}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Top banner ad — home only (ads placement plan 22 Nov 2026).
            Renders nothing until AdSense is configured; in preview it
            shows a labelled placeholder. */}
        <Suspense fallback={null}>
          <AdSlot placement="top-banner" />
        </Suspense>

        {/* Why Eduvelto (verified per-page plan, Q1) — 6 reasons.
            Static copy only; no user counts, ratings or
            testimonials (none exist). */}
        <section className="ev-rd-section" aria-label={t({ bn: 'কেন Eduvelto', en: 'Why Eduvelto' })}>
          <h2 className="ev-rd-center-head">{t({ bn: 'কেন Eduvelto?', en: 'Why Eduvelto?' })}</h2>
          <div className="ev-home-why-grid">
            {WHY_EDUVELTO.map((reason) => (
              <article key={reason.en} className="ev-home-why-card">
                <span className="ev-home-why-icon" aria-hidden="true"><HomeLineIcon name={reason.icon} size={22} /></span>
                <h3>{t({ bn: reason.bn, en: reason.en })}</h3>
                <p>{t({ bn: reason.descBn, en: reason.descEn })}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Founder message — founder-profile brand item (23 Nov 2026).
            Copy is the owner-approved draft; photo + /founder link mirror
            the About page founder section. No DOB/age, no private-tuition
            line, no mock/AI-teacher claims. */}
        <section
          className="ev-card"
          aria-label={t({ bn: 'প্রতিষ্ঠাতার বার্তা', en: "Founder's message" })}
          style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start', padding: 20, marginTop: 24, background: 'var(--card)' }}
        >
          <picture style={{ display: 'contents' }}>
            <source
              type="image/webp"
              srcSet="/founder-photo-240.webp 240w, /founder-photo-360.webp 360w"
              sizes="120px"
            />
            <img
              src="/founder-photo.jpg"
              width={120}
              height={120}
              alt="Ali Hasan Mohammed Mizan, Founder & CEO, Eduvelto"
              loading="lazy"
              decoding="async"
              style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: '50%', border: '3px solid #D9A441' }}
            />
          </picture>
          <div style={{ flex: '1 1 320px', minWidth: 'min(260px, 100%)' }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 20 }}>{t({ bn: 'প্রতিষ্ঠাতার বার্তা', en: "Founder's message" })}</h2>
            <p style={{ lineHeight: 1.7, margin: 0 }}>
              {t({
                bn: 'আমি Eduvelto গড়েছি একটাই বিশ্বাস থেকে — মানসম্মত শিক্ষা বাংলাদেশের প্রত্যেক শিক্ষার্থীর জন্য বিনামূল্যে পৌঁছে দেওয়া উচিত। আমি নিজে একজন শিক্ষক ও শিক্ষার্থী — আমি জানি, ভালো পড়ার সুযোগ পেতে অনেকের কত কষ্ট হয়। তাই পাঠ, পরীক্ষা, ডিজিটাল লাইব্রেরি আর পড়ার পরিকল্পনা — সব এক জায়গায়। শেখা ও অনুশীলন ফ্রি; স্টোরের PDF আলাদা করে কিনতে হয়।',
                en: 'I built Eduvelto from a single belief: quality education should be free and within reach of every student in Bangladesh. I am a teacher and a student myself — I know how hard it can be to get a fair chance to learn. So lessons, exams, a digital library and smart study planning — all in one place. Learning and practice are free; store PDFs are sold separately.',
              })}
            </p>
            <p style={{ margin: '12px 0 0', fontWeight: 600 }}>
              {t({ bn: '— আলী হাসান মোহাম্মদ মিজান, প্রতিষ্ঠাতা ও CEO, Eduvelto', en: '— Ali Hasan Mohammed Mizan, Founder & CEO, Eduvelto' })}
            </p>
            <p style={{ margin: '8px 0 0' }}>
              <Link to="/founder">{t({ bn: 'সম্পূর্ণ প্রতিষ্ঠাতা প্রোফাইল →', en: 'Full founder profile →' })}</Link>
            </p>
          </div>
        </section>

      </PageShell>
    </>
  );
}
