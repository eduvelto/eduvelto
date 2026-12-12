// Eduvelto — site header (owner mockups 2 + 3, 30 Nov 2026, 21:36–21:37).
//
// Top utility bar (dark green, above the header, sticky with it):
// dynamic date (Intl, bn-BD / en-GB — rendered from today's real
// date, never hardcoded), centre slogan, right: theme toggle |
// Help (/support) | language switcher (the real 8-language
// LangDropdown — shows the current language's native name,
// "বাংলা" on bn) | gold Register button (signed out only). Header
// (white): symbol.png icon + "Eduvelto" dark-green wordmark +
// italic tagline "Learn Without Limits, Grow Beyond Horizons."
// (two lines; hidden below 1400px so the 8 tabs fit at 1280px in
// both languages). Nav: Home (dark-green pill, active) + News
// (bare link, same pill — 2 Dec 2026) + the 7 dropdown menus
// (Library | English | Dictionary | Jobs | Admission | Tools |
// Question Maker — the verified 8-item nav, now 9 with News).
// Right: real search box (→ /search) + bell (→ /opportunities,
// the real updates feed) + avatar circle (signed in: /profile;
// signed out: /login) + gold diagonal accent at the far right edge.
// Mobile (≤860px): brand + bell + avatar + hamburger; the menu
// holds the search box, the 7 dropdowns as accordions, secondary
// links and auth links. The header is shared chrome — the new nav
// appears on every page, not only the homepage.
//
// HONESTY: there is NO notifications system in this codebase — the
// bell links to /opportunities (the real updates feed) rather than
// opening a fake notifications panel, and its red dot is decorative
// (no unread state exists) — 28 Nov 2026 completeness audit.
// Dark mode IS real since 22 Nov 2026 (lib/theme.tsx): the moon
// icon toggles the theme and the choice persists per device.
// Unbuilt sections are not listed in the nav at all (/skills is
// hidden and redirects to /tools); /jobs and /admissions have been
// LIVE since 22 Nov 2026. The header search is a real input now
// (Global Search, /search).
//
// The mockup's "ফিল্মস" and "সামাজিক" tabs are NOT real sections
// (owner order 21:37) — they are not in the nav. Health tools live
// under Tools (no separate স্বাস্থ্য top tab).

import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { loginState } from '../lib/loginReturn';
import { useAuth } from '../lib/auth';
import { useTheme } from '../lib/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { LIVE_LANGS, languageDef } from '../i18n/languages';
import { langSwitchTarget, langUrl, stripLangPrefix, withoutLangParam } from '../lib/langRouting';
import type { Lang } from '../i18n/strings';
import SupportButton from './SupportModal';
import './home-redesign.css';

type MenuItem = {
  to: string;
  bn: string;
  en: string;
  /** No real content yet — links to the honest status page (/dictionary/specialized-dictionaries). */
  soon?: boolean;
};
type Menu = { id: string; bn: string; en: string; items: MenuItem[] };

/** True when the current route lives under any of the menu's
 *  destinations — the menu button then shows the gold active state
 *  (same identity as the Home pill). */
function menuIsActive(menu: Menu, pathname: string): boolean {
  const { path } = stripLangPrefix(pathname);
  return menu.items.some((item) => path === item.to || path.startsWith(`${item.to}/`));
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform 120ms ease', flex: 'none' }}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}
function SunIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}
function HomeIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z" />
    </svg>
  );
}
function LanguageIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a13.5 13.5 0 0 1 3.5 9 13.5 13.5 0 0 1-3.5 9 13.5 13.5 0 0 1-3.5-9A13.5 13.5 0 0 1 12 3z" />
    </svg>
  );
}
function BellIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

/**
 * Header language dropdown (phased 8-language rollout, 28 Nov 2026 —
 * SUPERSEDES the 24 Nov 2026 two-language toggle): a globe-icon button
 * showing the CURRENT language's native name, opening a menu of all 8
 * live languages (native name + English name). Picking one switches
 * the WHOLE website to that language — same page under the new /:lang
 * prefix. It reads/writes the same `lang` as the Settings language
 * selector, so the two stay in sync. Lives in the top utility bar
 * (owner mockup 2, 30 Nov 2026) — the bar is always visible, so the
 * switcher is reachable on desktop and mobile alike.
 */
function LangDropdown() {
  const { lang, setLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLSpanElement | null>(null);

  // Close on Escape / outside click (same pattern as the nav dropdowns).
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    function onClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open ]);

  function pick(next: Lang) {
    setOpen(false);
    if (next === lang) return;
    setLanguage(next);
    // Phase 1 (25 Nov 2026): the /:lang URL is the source of
    // truth — move the same public page under the new prefix.
    // Private routes have no prefix: there the state change
    // alone applies and the URL is left alone.
    const target = langSwitchTarget(location.pathname, next);
    // ?lang= fix (26 Nov 2026): never carry a legacy ?lang=
    // param into the new URL — the /:lang path is the carrier.
    if (target) navigate(`${target}${withoutLangParam(location.search)}`, { replace: true });
  }

  const current = languageDef(lang);
  return (
    <span ref={wrapRef} style={{ position: 'relative', display: 'inline-flex' }}>
      <button
        type="button"
        className="ev-header-lang-btn"
        aria-label={t({ bn: 'ভাষা বদলান', en: 'Change language' })}
        title={t({ bn: 'ভাষা বদলান', en: 'Change language' })}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
      >
        <LanguageIcon />
        <span>{current.nameNative}</span>
        <ChevronIcon open={open} />
      </button>
      {open ? (
        <div className="ev-hnav-panel ev-lang-panel" role="menu">
          {LIVE_LANGS.map((code) => {
            const def = languageDef(code);
            return (
              <button
                key={code}
                type="button"
                role="menuitem"
                className="ev-hnav-panel-link"
                aria-current={code === lang}
                style={{
                  width: '100%',
                  background: 'none',
                  border: 0,
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontWeight: code === lang ? 700 : 400,
                }}
                onClick={() => pick(code)}
              >
                <span>{def.nameNative}</span>
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>
                  {def.nameEn}
                  {code === lang ? ' ✓' : ''}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </span>
  );
}

/**
 * Top utility bar (owner mockup 2, 30 Nov 2026): dark green, full
 * width, above the header. The date is DYNAMIC — today's real date
 * via Intl (bn-BD gives Bangla digits, "৩০ নভেম্বর, ২০২৬"; en-GB
 * gives "30 November 2026") — never hardcoded, so it changes every
 * day. Help → /support, the language switcher is the real
 * LangDropdown, Register → /register (signed out only).
 */
function TopBar() {
  const { t, lang } = useLanguage();
  const { user, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const today = new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
  return (
    <div className="ev-topbar">
      <span className="ev-topbar-date">
        <CalendarIcon />
        <span className="ev-topbar-date-label">{t({ bn: 'আজকের দিন:', en: 'Today:' })}</span>{' '}
        <span>{today}</span>
      </span>
      <span className="ev-topbar-slogan">🎓 {t({ bn: 'সবার জন্য শিক্ষা, সবার জন্য eduvelto', en: 'Education for everyone, Eduvelto for everyone' })}</span>
      <span className="ev-topbar-right">
        <button
          type="button"
          className="ev-topbar-icon-btn"
          aria-label={theme === 'dark' ? t({ bn: 'লাইট মোড', en: 'Light mode' }) : t({ bn: 'ডার্ক মোড', en: 'Dark mode' })}
          aria-pressed={theme === 'dark'}
          title={theme === 'dark' ? t({ bn: 'লাইট মোড', en: 'Light mode' }) : t({ bn: 'ডার্ক মোড', en: 'Dark mode' })}
          onClick={() => {
            toggleTheme();
          }}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
        <Link to="/support" className="ev-topbar-link">
          <UserIcon /> {t({ bn: 'সাহায্য', en: 'Help' })}
        </Link>
        <span className="ev-topbar-sep" aria-hidden="true">
          |
        </span>
        <LangDropdown />
        {loading || user ? null : (
          <>
            <span className="ev-topbar-sep" aria-hidden="true">
              |
            </span>
            <Link to="/register" className="ev-topbar-register">
              <UserIcon /> {t({ bn: 'রেজিস্টার', en: 'Register' })}
            </Link>
          </>
        )}
      </span>
    </div>
  );
}

/**
 * Bell — links to /opportunities, the real updates feed. There is NO
 * notifications system: no panel, no unread state — the red dot is
 * decorative (28 Nov 2026 completeness audit). Rendered twice
 * (desktop actions + mobile actions) — CSS shows exactly one per
 * viewport, same pattern as LangDropdown.
 */
function BellLink() {
  const { t } = useLanguage();
  return (
    <Link to="/opportunities" className="ev-header-icon-btn ev-header-bell" aria-label={t({ bn: 'সর্বশেষ আপডেট', en: 'Latest updates' })}>
      <BellIcon />
      <span className="ev-header-bell-dot" aria-hidden="true" />
    </Link>
  );
}

/** Avatar circle (owner mockup 2): signed in → initial → /profile;
 *  signed out → user icon → /login. Dashboard + Log out live on the
 *  profile page and in the mobile menu. Rendered twice (desktop
 *  actions + mobile actions) — CSS shows exactly one per viewport. */
function AvatarLink() {
  const { t } = useLanguage();
  const { user, profile, loading } = useAuth();
  const location = useLocation();
  const back = loginState(location.pathname + location.search);
  if (loading) return null;
  if (user) {
    const initial = (profile?.displayName ?? user?.email ?? '?').trim().charAt(0).toUpperCase() || '?';
    return (
      <Link to="/profile" className="ev-header-avatar" aria-label={t({ bn: 'প্রোফাইল', en: 'Profile' })}>
        {initial}
      </Link>
    );
  }
  return (
    <Link to="/login" state={back} className="ev-header-avatar" aria-label={t({ bn: 'লগইন', en: 'Log in' })}>
      <UserIcon />
    </Link>
  );
}

const MENUS: Menu[] = [
  {
    // 30 Nov 2026 (verified per-page plan, Q1+Q8): the 8-item nav is
    // Home | Library | English | Dictionary | Jobs | Admission |
    // Tools | Question Maker — Home is the logo-row link above, the
    // other seven are these menus in this order. Library holds the
    // library hub + class selector; Question Maker holds the
    // generator + its landing page. Only LIVE destinations.
    id: 'library',
    bn: 'লাইব্রেরি',
    en: 'Library',
    items: [
      { to: '/library', bn: 'লাইব্রেরি', en: 'Library' },
      { to: '/class', bn: 'শ্রেণি বেছে নিন', en: 'Choose Your Class' },
    ],
  },
  {
    // 30 Nov 2026 (verified plan): the nav item is "English", not
    // "Language Academy" — the page subtitle carries "English
    // Language Academy". Only LIVE destinations — English L2–L5 are
    // titles-only, never listed; every dictionary page below is live.
    id: 'english',
    bn: 'ইংরেজি',
    en: 'English',
    items: [
      { to: '/english-course', bn: 'ইংলিশ কোর্স', en: 'English Course' },
      { to: '/english-course/speak/lesson/alphabet-sounds-1', bn: 'প্রথম পাঠ — বর্ণমালা', en: 'First Lesson — Alphabet' },
    ],
  },
  {
    // 30 Nov 2026 (owner dictionary brief §2): 16 items exactly.
    // Live destinations link to their pages; the six categories with
    // no real content yet (English to English, Business, Medical,
    // Science, Technology, Phrasal Verbs) link to /dictionary/specialized-dictionaries
    // — the honest status page — with a "শীঘ্রই আসছে" chip, never to
    // an empty or fake list. Pronunciation, Word of the Day and Voice
    // Search stay reachable from the 12-tab bar on every dictionary
    // page and from the hub sidebar.
    id: 'dictionary',
    bn: 'ডিকশনারি',
    en: 'Dictionary',
    items: [
      { to: '/dictionary', bn: 'ডিকশনারি হোম', en: 'Dictionary Home' },
      { to: '/dictionary', bn: 'ইংরেজি থেকে বাংলা', en: 'English to Bangla' },
      { to: '/dictionary/translator', bn: 'বাংলা থেকে ইংরেজি', en: 'Bangla to English' },
      { to: '/dictionary/translator', bn: 'বহুভাষিক অভিধান', en: 'Multilingual Dictionary' },
      { to: '/dictionary/specialized-dictionaries', bn: 'ইংরেজি থেকে ইংরেজি', en: 'English to English', soon: true },
      { to: '/dictionary/academic-dictionary', bn: 'একাডেমিক অভিধান', en: 'Academic Dictionary' },
      { to: '/dictionary/specialized-dictionaries', bn: 'ব্যবসায়িক অভিধান', en: 'Business Dictionary', soon: true },
      { to: '/dictionary/specialized-dictionaries', bn: 'চিকিৎসা অভিধান', en: 'Medical Dictionary', soon: true },
      { to: '/dictionary/specialized-dictionaries', bn: 'বিজ্ঞান অভিধান', en: 'Science Dictionary', soon: true },
      { to: '/dictionary/specialized-dictionaries', bn: 'প্রযুক্তি অভিধান', en: 'Technology Dictionary', soon: true },
      { to: '/dictionary/idioms', bn: 'বাগধারা ও বাক্যাংশ', en: 'Idioms & Phrases' },
      { to: '/dictionary/specialized-dictionaries', bn: 'ফ্রেজাল ভার্ব', en: 'Phrasal Verbs', soon: true },
      { to: '/dictionary/synonyms', bn: 'সমার্থক ও বিপরীত শব্দ', en: 'Synonyms & Antonyms' },
      { to: '/dictionary/explorer', bn: 'শব্দ এক্সপ্লোরার', en: 'Word Explorer' },
      { to: '/dictionary/my-vocabulary', bn: 'আমার শব্দভাণ্ডার', en: 'My Vocabulary' },
      { to: '/dictionary/submit-word', bn: 'নতুন শব্দ জমা দিন', en: 'Submit Missing Word' },
    ],
  },
  {
    id: 'jobs',
    bn: 'চাকরি',
    en: 'Jobs',
    items: [
      // LIVE since 22 Nov 2026 — no "শীঘ্রই আসছে" chips (removed
      // 24 Nov 2026 homepage redesign; the audit's P0-2).
      { to: '/jobs', bn: 'চাকরি প্রস্তুতি', en: 'Job Preparation' },
      { to: '/jobs/bcs', bn: 'BCS প্রস্তুতি', en: 'BCS Preparation' },
      { to: '/jobs/bank', bn: 'ব্যাংক চাকরি', en: 'Bank Jobs' },
      { to: '/jobs/primary-teacher', bn: 'প্রাইমারি শিক্ষক', en: 'Primary Teacher' },
      { to: '/jobs/ntrca', bn: 'NTRCA প্রস্তুতি', en: 'NTRCA Preparation' },
      { to: '/opportunities', bn: 'সুযোগ হাব', en: 'Opportunity Hub' },
      { to: '/exam', bn: 'মডেল টেস্ট', en: 'Model Tests' },
    ],
  },
  {
    id: 'admissions',
    bn: 'ভর্তি',
    en: 'Admission',
    items: [
      // LIVE since 22 Nov 2026 — no "শীঘ্রই আসছে" chips (removed
      // 24 Nov 2026 homepage redesign; the audit's P0-2).
      { to: '/admissions', bn: 'ভর্তি প্রস্তুতি', en: 'Admission Preparation' },
      { to: '/admissions', bn: 'বিশ্ববিদ্যালয় ভর্তি', en: 'University Admission' },
      // 13 Dec 2026 (Gemini/Claude gap audit): Medical/Engineering
      // pointed at the same hub as University — distinct unit pages
      // exist, so link straight to them.
      { to: '/admissions/medical/mbbs', bn: 'মেডিকেল ভর্তি', en: 'Medical Admission' },
      { to: '/admissions/engineering/buet', bn: 'ইঞ্জিনিয়ারিং ভর্তি', en: 'Engineering Admission' },
      { to: '/admissions/nursing/bsc', bn: 'নার্সিং ভর্তি', en: 'Nursing Admission' },
      { to: '/exam', bn: 'মডেল টেস্ট', en: 'Model Tests' },
    ],
  },
  {
    // 30 Nov 2026 (owner mockup): Tools is a dropdown, not a bare
    // link — first item is the hub, then the six Popular Tools
    // (same six as the homepage Popular Tools row; PDF Tools is
    // the live /life/pdf-tools hub page).
    id: 'tools',
    bn: 'টুলস',
    en: 'Tools',
    items: [
      { to: '/tools', bn: 'সব টুল দেখুন', en: 'All Tools' },
      { to: '/tools/ssc-hsc-gpa-calculator', bn: 'জিপিএ ক্যালকুলেটর', en: 'GPA Calculator' },
      { to: '/tools/word-counter', bn: 'শব্দ গণনা', en: 'Word Counter' },
      { to: '/tools/percentage-converter', bn: 'শতাংশ ক্যালকুলেটর', en: 'Percentage Calculator' },
      { to: '/life/pdf-tools', bn: 'পিডিএফ টুলস', en: 'PDF Tools' },
      { to: '/tools/age-calculator', bn: 'বয়স ক্যালকুলেটর', en: 'Age Calculator' },
      { to: '/tools/unit-converter', bn: 'ইউনিট কনভার্টার', en: 'Unit Converter' },
    ],
  },
  {
    // 30 Nov 2026 (verified per-page plan, Q7): Question Maker is a
    // top-level nav item — the full product page first, then the
    // landing page. Both live. Free watermarked paper; clean paper
    // ৳49 via manual bKash/Nagad Send Money + TrxID check.
    id: 'question-maker',
    bn: 'প্রশ্নপত্র তৈরি',
    en: 'Question Maker',
    items: [
      { to: '/question-paper-generator', bn: 'প্রশ্নপত্র জেনারেটর', en: 'Question Paper Generator' },
      { to: '/question-maker', bn: 'প্রশ্নপত্র তৈরি', en: 'Question Maker' },
    ],
  },
  // 30 Nov 2026 (verified per-page plan): the 8-item nav above is
  // the whole top nav — no separate Academic Learning menu. /class
  // and /library live in the Library menu; the homepage sections
  // and the footer link them too.
  // 28 Nov 2026 (completeness audit): the Professional Skills menu
  // group is hidden — the /skills section does not exist yet and
  // every item in it showed a "coming soon" chip.
];

// Secondary pages — reachable from the mobile menu (and the footer).
// /library and /class live in the Library menu above, so they are not
// repeated here.
const SECONDARY: MenuItem[] = [
  { to: '/directory', bn: 'শিক্ষা নির্দেশিকা', en: 'Education Directory' },
  { to: '/opportunities', bn: 'সুযোগ হাব', en: 'Opportunity Hub' },
  { to: '/exam', bn: 'পরীক্ষা', en: 'Exams' },
  { to: '/routine', bn: 'রুটিন', en: 'Study Routine' },
  { to: '/progress', bn: 'অগ্রগতি', en: 'Progress' },
  { to: '/health', bn: 'স্বাস্থ্য', en: 'Health' },
  { to: '/life', bn: 'জীবন সেবা', en: 'Life Services' },
  { to: '/about', bn: 'আমাদের সম্পর্কে', en: 'About' },
  { to: '/founder', bn: 'প্রতিষ্ঠাতা', en: 'Founder' },
  { to: '/contact', bn: 'যোগাযোগ', en: 'Contact' },
  // Phase 3 (25 Nov 2026): Support Eduvelto — real page + quick modal.
  { to: '/support', bn: 'Eduvelto-কে সহায়তা করুন', en: 'Support Eduvelto' },
  { to: '/privacy', bn: 'গোপনীয়তা নীতি', en: 'Privacy Policy' },
];

/**
 * Header actions: real search box + bell + avatar.
 *
 * Rendered TWICE — once as a direct <header> child (desktop, >=861px)
 * and once inside the <nav> (mobile menu, <=860px) — CSS shows exactly
 * one per viewport (same pattern as LangDropdown). The `suffix`
 * keeps the search input id unique across the two copies. Each copy
 * keeps its own search-query state (only one copy is ever visible).
 * The mobile copy also carries the auth links (Dashboard / Profile /
 * Log out, or Log in) — on desktop those live on the profile page.
 */
function HeaderActions({ suffix }: { suffix: 'desktop' | 'mobile' }) {
  const { t, tTab } = useLanguage();
  const { user, profile, loading, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  // Sections audit (24 Nov 2026): return here after sign-in.
  const back = loginState(location.pathname + location.search);
  const [query, setQuery] = useState('');

  function runHeaderSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  }

  return (
    <span className="ev-header-actions">
      {/* Owner mockup 2 (30 Nov 2026): a real search box with a round
          dark-green button — it goes to /search, where the real
          search input lives (books + jobs + opportunities +
          services). */}
      <form className="ev-header-search" onSubmit={runHeaderSearch} role="search">
        <label
          htmlFor={`ev-header-search-${suffix}`}
          style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}
        >
          {t({ bn: 'খুঁজুন', en: 'Search' })}
        </label>
        <input
          id={`ev-header-search-${suffix}`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t({ bn: 'কিছু খুঁজুন...', en: 'Search...' })}
        />
        <button type="submit" aria-label={t({ bn: 'খুঁজুন', en: 'Search' })}>
          <SearchIcon />
        </button>
      </form>
      {suffix === 'desktop' ? (
        <>
          <BellLink />
          <AvatarLink />
        </>
      ) : (
        <>
          {loading ? null : user ? (
            <>
              <NavLink to="/dashboard" className={({ isActive }) => `ev-navlink${isActive ? ' ev-navlink-active' : ''}`}>
                {tTab({ bn: 'ড্যাশবোর্ড', en: 'Dashboard' })}
              </NavLink>
              <NavLink to="/profile" className={({ isActive }) => `ev-navlink${isActive ? ' ev-navlink-active' : ''}`}>
                {tTab({ bn: 'প্রোফাইল', en: 'Profile' })}
              </NavLink>
              {/* CEO Panel (4 Dec 2026, owner order — he could not find
                  /ceo from inside the website): a clear gold link in
                  the signed-in owner/admin profile menu, next to
                  Profile. Owner + admin — AdminGuard admits both, so
                  nobody else ever sees it. */}
              {profile?.role === 'owner' || profile?.role === 'admin' ? (
                <NavLink to="/ceo" className={({ isActive }) => `ev-navlink${isActive ? ' ev-navlink-active' : ''}`} style={{ color: 'var(--amber-deep)', fontWeight: 700 }}>
                  {tTab({ bn: 'সিইও প্যানেল', en: 'CEO Panel' })}
                </NavLink>
              ) : null}
              <button type="button" onClick={() => void signOut()} className="ev-btn ev-btn-sm ev-header-btn-outline">
                {t({ bn: 'লগআউট', en: 'Log out' })}
              </button>
            </>
          ) : (
            <NavLink to="/login" state={back} className="ev-btn ev-btn-sm ev-header-btn-login">
              {t({ bn: 'লগইন', en: 'Log in' })}
            </NavLink>
          )}
        </>
      )}
      {/* Donate (5 Dec 2026, PrintxPDF build): gold "ডোনেট / Donate"
          button with a heart, opening the EXISTING SupportModal
          (bKash/Nagad Send Money to +8801754267001 + DonationForm
          record) — no new payment route. Rendered in BOTH action
          copies: the desktop copy puts it on the header row, the
          mobile copy puts it inside the hamburger menu. Each copy
          owns its own modal state, like the search box. */}
      <SupportButton variant="donate" className="ev-header-donate" />
    </span>
  );
}

export default function HeaderNav() {
  const { t, tTab, tabLang } = useLanguage();
  const { profile } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  // Close every open menu on navigation.
  useEffect(() => {
    setMenuOpen(false);
    setOpenMenu(null);
  }, [location.pathname]);

  // Ctrl/Cmd+K focuses the visible header search (12 Dec 2026
  // audit). The desktop and mobile search inputs share the
  // .ev-search-input class; CSS shows exactly one per viewport.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        const inputs = document.querySelectorAll<HTMLInputElement>('.ev-search-input, input[id^="ev-header-search-"]');
        for (const input of inputs) {
          if (input.offsetParent !== null) {
            e.preventDefault();
            input.focus();
            input.select();
            break;
          }
        }
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Close dropdowns on Escape / outside click.
  useEffect(() => {
    if (!openMenu) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenMenu(null);
      }
    }
    function onClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [openMenu]);

  // EN header hamburger below 1400px (5 Dec 2026, owner: "jerokom
  // sundor laghe"): English nav labels are ~20% wider, so the nav
  // wraps to a second row at 1280px — the `ev-header-en` class lets
  // CSS collapse the EN nav into the hamburger; BN keeps the full row.
  return (
    <div className={`ev-header-wrap${tabLang === 'en' ? ' ev-header-en' : ''}`}>
      <TopBar />
      <header className="ev-header" ref={navRef}>
        <Link to={langUrl('/', tabLang)} className="ev-header-brand" aria-label={t({ bn: 'Eduvelto — হোম', en: 'Eduvelto — Home' })}>
          <img src="/symbol.png" alt="Eduvelto" className="ev-header-symbol" width={41} height={36} decoding="async" />
          <span className="ev-header-brand-text">
            <span className="ev-header-wordmark">Eduvelto</span>
            <span className="ev-header-tagline2">
              Learn Without Limits,
              <br />
              Grow Beyond Horizons.
            </span>
          </span>
        </Link>

        {/* Mobile-only: bell + avatar (signed in). Theme + language
            live in the top bar (always visible); the notifications
            bell links to /opportunities — notifications do not exist
            yet and the bell never opened a "coming soon" note. */}
        <span className="ev-header-mobile-actions">
          <BellLink />
          <AvatarLink />
        </span>

        <button
          type="button"
          className="ev-menu-btn"
          aria-expanded={menuOpen}
          aria-controls="ev-main-nav"
          aria-label={menuOpen ? t({ bn: 'মেনু বন্ধ করুন', en: 'Close menu' }) : t({ bn: 'মেনু খুলুন', en: 'Open menu' })}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? `✕ ${t({ bn: 'বন্ধ', en: 'Close' })}` : `☰ ${t({ bn: 'মেনু', en: 'Menu' })}`}
        </button>

        <nav aria-label={t({ bn: 'প্রধান মেনু', en: 'Main menu' })} id="ev-main-nav" className={`ev-header-nav${menuOpen ? ' ev-header-nav-open' : ''}`}>
          <NavLink to={langUrl('/', tabLang)} end className={({ isActive }) => `ev-hnav-home${isActive ? ' ev-hnav-home-active' : ''}`}>
            <HomeIcon /> {tTab({ bn: 'হোম', en: 'Home' })}
          </NavLink>
          {/* Eduvelto News (2 Dec 2026): a bare tab like Home — the
              news hub is a top-level section, not a dropdown. */}
          <NavLink to={langUrl('/news', tabLang)} className={({ isActive }) => `ev-hnav-home${isActive ? ' ev-hnav-home-active' : ''}`}>
            {tTab({ bn: 'খবর', en: 'News' })}
          </NavLink>
          {/* Eduvelto Sports (2 Dec 2026): a bare tab like News — the
              live-score hub is a top-level section, not a dropdown. */}
          <NavLink to={langUrl('/sports', tabLang)} className={({ isActive }) => `ev-hnav-home${isActive ? ' ev-hnav-home-active' : ''}`}>
            {tTab({ bn: 'লাইভ স্কোর', en: 'Live Score' })}
          </NavLink>
          {/* Eduvelto Games (2 Dec 2026): a bare tab like Sports —
              the Brain Games hub (Wordle + Circle) is a top-level
              section, not a dropdown. */}
          <NavLink to={langUrl('/games', tabLang)} className={({ isActive }) => `ev-hnav-home${isActive ? ' ev-hnav-home-active' : ''}`}>
            {tTab({ bn: 'গেমস', en: 'Games' })}
          </NavLink>
          {/* Digital Store (4 Dec 2026, owner order: highlight the
              store) — a bare tab like News/Sports/Games: the store
              is a top-level section, not a dropdown. */}
          <NavLink to={langUrl('/store', tabLang)} className={({ isActive }) => `ev-hnav-home${isActive ? ' ev-hnav-home-active' : ''}`}>
            {tTab({ bn: 'স্টোর', en: 'Store' })}
          </NavLink>
          {MENUS.map((menu) => {
            const open = openMenu === menu.id;
            const active = menuIsActive(menu, location.pathname);
            return (
              <div key={menu.id} className="ev-hnav-drop">
                <button
                  type="button"
                  className={`ev-hnav-drop-btn${open ? ' ev-hnav-drop-btn-open' : ''}${active ? ' ev-hnav-drop-btn-active' : ''}`}
                  aria-expanded={open}
                  aria-haspopup="true"
                  onClick={() => setOpenMenu(open ? null : menu.id)}
                >
                  {tTab({ bn: menu.bn, en: menu.en })} <ChevronIcon open={open} />
                </button>
                {open ? (
                  <div className="ev-hnav-panel" role="menu">
                    {menu.items.map((item) => (
                      <NavLink key={`${item.to}-${item.bn}`} to={item.to} className="ev-hnav-panel-link" role="menuitem">
                        <span>{t({ bn: item.bn, en: item.en })}</span>
                        {item.soon ? (
                          <span className="ev-hnav-soon-chip">
                            {t({ bn: 'শীঘ্রই আসছে', en: 'Coming soon' })}
                          </span>
                        ) : null}
                      </NavLink>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}

          {/* Secondary pages — desktop keeps them out of the mockup nav;
              they stay reachable from the mobile menu + footer. */}
          <span className="ev-hnav-secondary">
            {SECONDARY.map((item) => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => `ev-navlink${isActive ? ' ev-navlink-active' : ''}`}>
                {tTab({ bn: item.bn, en: item.en })}
              </NavLink>
            ))}
            {profile?.role === 'owner' || profile?.role === 'admin' ? (
              <NavLink to="/admin" className={({ isActive }) => `ev-navlink${isActive ? ' ev-navlink-active' : ''}`} style={{ color: 'var(--amber-deep)', fontWeight: 700 }}>
                {tTab({ bn: 'অ্যাডমিন', en: 'Admin' })}
              </NavLink>
            ) : null}
          </span>

          {/* Mobile-menu copy of the header actions (visible <=860px
              when the menu is open; the desktop copy below is the
              direct <header> child). */}
          <HeaderActions suffix="mobile" />
        </nav>

        {/* Desktop actions (search + bell + avatar) live on the logo
            row as a direct <header> child — NOT inside the <nav>
            (bn/en parity, 27 Nov 2026: inside the wrapping nav they
            pushed the English nav to a second row at 1280px). The
            mobile-menu copy lives inside the <nav> above; CSS shows
            exactly one per viewport. */}
        <HeaderActions suffix="desktop" />

        <span className="ev-header-gold-edge" aria-hidden="true" />
      </header>
    </div>
  );
}
