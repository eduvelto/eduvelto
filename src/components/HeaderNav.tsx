// Eduvelto — site header (homepage redesign, 21 Nov 2026).
//
// Owner-approved mockups (desktop + mobile, "same arokom hobe"):
// a LIGHT header — white background, forest text — replacing the old
// forest-navy header. Nav: Home (blue pill), Tools — 282 free tools
// (blue pill, 28 Nov 2026 AdSense-readiness), Job Preparation,
// Admission Preparation, Academic Learning, Professional Skills
// (dropdowns), search icon, dark-mode toggle, Login / Register
// (signed out) or profile + Dashboard + Log out (signed in).
// Mobile (≤860px): logo + notification bell + avatar (signed in) +
// hamburger opening the full menu (sections as accordions + secondary
// links). The header is shared chrome, so the new nav appears on every
// page, not only the homepage. A language dropdown (globe icon +
// current language's native name) sits at the top-right beside the
// profile on desktop and mobile alike — it switches the WHOLE website
// between the 8 live languages (phased rollout, 28 Nov 2026;
// supersedes the 24 Nov 2026 two-language toggle).
//
// HONESTY: there is NO notifications system in this codebase — the
// bell was removed entirely (28 Nov 2026 completeness audit) rather
// than show a "coming soon" note. Dark mode IS real since 22 Nov
// 2026 (lib/theme.tsx): the moon icon toggles the theme and the
// choice persists per device. Unbuilt sections are not listed in
// the nav at all (/skills is hidden and redirects to /tools);
// /jobs and /admissions have been LIVE since 22 Nov 2026. The
// header search is a real input now (Global Search, /search) — it
// used to be a plain link to /library.

import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { loginState } from '../lib/loginReturn';
import { useAuth } from '../lib/auth';
import { useTheme } from '../lib/theme';
import { useLanguage } from '../i18n/LanguageContext';
import { LIVE_LANGS, languageDef } from '../i18n/languages';
import { langSwitchTarget, langUrl, withoutLangParam } from '../lib/langRouting';
import SupportButton from './SupportModal';
import type { Lang } from '../i18n/strings';
import './home-redesign.css';

type MenuItem = { to: string; bn: string; en: string };
type Menu = { id: string; bn: string; en: string; icon: React.ReactNode; items: MenuItem[] };

function BriefcaseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  );
}
function CapIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 10L12 5 2 10l10 5 10-5z" />
      <path d="M6 12.5V17c0 1.66 2.69 3 6 3s6-1.34 6-3v-4.5" />
      <path d="M22 10v6" />
    </svg>
  );
}
function BookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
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
function ToolsIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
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

/**
 * Header language dropdown (phased 8-language rollout, 28 Nov 2026 —
 * SUPERSEDES the 24 Nov 2026 two-language toggle): a globe-icon button
 * at the top-right, beside the profile, showing the CURRENT language's
 * native name, opening a menu of all 8 live languages (native name +
 * English name). Picking one switches the WHOLE website to that
 * language — same page under the new /:lang prefix. It reads/writes
 * the same `lang` as the Settings language selector, so the two stay
 * in sync. Rendered twice (desktop actions + mobile actions) — CSS
 * shows exactly one per viewport.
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
        <div className="ev-hnav-panel" role="menu" style={{ left: 'auto', right: 0, minWidth: 220 }}>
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

const MENUS: Menu[] = [
  {
    // 30 Nov 2026 (owner order + master plan Main Navigation):
    // Spoken English and World Dictionary are top-level nav items.
    // Only LIVE destinations — English L2–L5 are titles-only, never
    // listed; every dictionary page below is live.
    id: 'spoken',
    bn: 'স্পোকেন ও ভাষা একাডেমি',
    en: 'Spoken & Language Academy',
    icon: <LanguageIcon />,
    items: [
      { to: '/english-course', bn: 'ইংলিশ কোর্স', en: 'English Course' },
      { to: '/english-course/level-1', bn: 'লেভেল ১ — শিখতে শুরু করুন', en: 'Level 1 — Start Learning' },
    ],
  },
  {
    id: 'dictionary',
    bn: 'ওয়ার্ল্ড ডিকশনারি',
    en: 'World Dictionary',
    icon: <BookIcon />,
    items: [
      { to: '/dictionary', bn: 'ডিকশনারি', en: 'Dictionary' },
      { to: '/dictionary/translator', bn: 'অনুবাদক', en: 'Translator' },
      { to: '/dictionary/pronunciation', bn: 'উচ্চারণ', en: 'Pronunciation' },
      { to: '/dictionary/explorer', bn: 'শব্দ এক্সপ্লোরার', en: 'Word Explorer' },
      { to: '/dictionary/vocabulary', bn: 'আমার শব্দভাণ্ডার', en: 'My Vocabulary' },
      { to: '/dictionary/word-of-the-day', bn: 'আজকের শব্দ', en: 'Word of the Day' },
      { to: '/dictionary/synonyms', bn: 'সমার্থক শব্দ', en: 'Synonyms' },
      { to: '/dictionary/idioms', bn: 'বাগধারা', en: 'Idioms & Phrases' },
      { to: '/dictionary/academic', bn: 'একাডেমিক', en: 'Academic' },
      { to: '/dictionary/specialized', bn: 'বিশেষায়িত', en: 'Specialized' },
      { to: '/dictionary/voice-search', bn: 'ভয়েস সার্চ', en: 'Voice Search' },
      { to: '/dictionary/submit', bn: 'শব্দ জমা দিন', en: 'Submit a Word' },
    ],
  },
  {
    id: 'jobs',
    bn: 'চাকরি প্রস্তুতি',
    en: 'Job Preparation',
    icon: <BriefcaseIcon />,
    items: [
      // LIVE since 22 Nov 2026 — no "শীঘ্রই আসছে" chips (removed
      // 24 Nov 2026 homepage redesign; the audit's P0-2).
      { to: '/jobs', bn: 'চাকরি প্রস্তুতি', en: 'Job Preparation' },
      { to: '/jobs', bn: 'BCS প্রস্তুতি', en: 'BCS Preparation' },
      { to: '/jobs', bn: 'ব্যাংক চাকরি', en: 'Bank Jobs' },
      { to: '/jobs', bn: 'প্রাইমারি শিক্ষক', en: 'Primary Teacher' },
      { to: '/jobs', bn: 'NTRCA প্রস্তুতি', en: 'NTRCA Preparation' },
      { to: '/opportunities', bn: 'সুযোগ হাব', en: 'Opportunity Hub' },
      { to: '/exam', bn: 'মডেল টেস্ট', en: 'Model Tests' },
    ],
  },
  {
    id: 'admissions',
    bn: 'ভর্তি প্রস্তুতি',
    en: 'Admission Preparation',
    icon: <CapIcon />,
    items: [
      // LIVE since 22 Nov 2026 — no "শীঘ্রই আসছে" chips (removed
      // 24 Nov 2026 homepage redesign; the audit's P0-2).
      { to: '/admissions', bn: 'ভর্তি প্রস্তুতি', en: 'Admission Preparation' },
      { to: '/admissions', bn: 'বিশ্ববিদ্যালয় ভর্তি', en: 'University Admission' },
      { to: '/admissions', bn: 'মেডিকেল ভর্তি', en: 'Medical Admission' },
      { to: '/admissions', bn: 'ইঞ্জিনিয়ারিং ভর্তি', en: 'Engineering Admission' },
      { to: '/admissions/nursing/bsc', bn: 'নার্সিং ভর্তি', en: 'Nursing Admission' },
      { to: '/exam', bn: 'মডেল টেস্ট', en: 'Model Tests' },
    ],
  },
  {
    id: 'academic',
    bn: 'শিক্ষা কার্যক্রম',
    en: 'Academic Learning',
    icon: <BookIcon />,
    items: [
      { to: '/class', bn: 'শ্রেণি বেছে নিন', en: 'Choose Your Class' },
      { to: '/class/class-6-8', bn: 'শ্রেণি ৬–৮', en: 'Class 6–8' },
      { to: '/class/class-9-10', bn: 'শ্রেণি ৯–১০', en: 'Class 9–10' },
      { to: '/class/hsc', bn: 'HSC', en: 'HSC' },
      { to: '/library', bn: 'লাইব্রেরি', en: 'Library' },
      { to: '/directory', bn: 'শিক্ষা নির্দেশিকা', en: 'Education Directory' },
    ],
  },
  // 28 Nov 2026 (completeness audit): the Professional Skills menu
  // group is hidden — the /skills section does not exist yet and
  // every item in it showed a "coming soon" chip.
];

// Secondary pages — reachable from the mobile menu (and the footer).
const SECONDARY: MenuItem[] = [
  { to: '/directory', bn: 'শিক্ষা নির্দেশিকা', en: 'Education Directory' },
  { to: '/library', bn: 'লাইব্রেরি', en: 'Library' },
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
 * Header actions: search + theme + language + Support + auth controls.
 *
 * Rendered TWICE — once as a direct <header> child (desktop, >=861px)
 * and once inside the <nav> (mobile menu, <=860px) — CSS shows exactly
 * one per viewport (same pattern as LangDropdown). The `suffix`
 * keeps the search input id unique across the two copies.
 *
 * bn/en layout parity (27 Nov 2026, Image Compressor report): these
 * actions must sit on the LOGO row, not inside the wrapping nav —
 * with the actions inside the nav, the English nav labels (~250px
 * wider than Bangla) pushed the nav to a second row at 1280px, so
 * the header was 168px in English vs 122px in Bangla and every tool
 * + result preview sat 46px lower in English. Each copy keeps its
 * own search-query state (only one copy is ever visible).
 */
function HeaderActions({ suffix }: { suffix: string }) {
  const { t, tTab } = useLanguage();
  const { user, profile, loading, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  // Sections audit (24 Nov 2026): return here after sign-in.
  const back = loginState(location.pathname + location.search);
  const [headerQuery, setHeaderQuery] = useState('');

  // Header Global Search — a real input (24 Nov 2026 redesign). The
  // magnifier used to be a plain link to /library; it now navigates
  // to /search, which searches books + jobs + opportunities + services.
  function runHeaderSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = headerQuery.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  }

  return (
    <span className="ev-header-actions">
      <form className="ev-header-search" onSubmit={runHeaderSearch} role="search">
        <label htmlFor={`ev-header-search${suffix}`} style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
          {t({ bn: 'খুঁজুন', en: 'Search' })}
        </label>
        <input
          id={`ev-header-search${suffix}`}
          type="search"
          value={headerQuery}
          onChange={(e) => setHeaderQuery(e.target.value)}
          placeholder={t({ bn: 'খুঁজুন…', en: 'Search…' })}
          aria-label={t({ bn: 'বই, চাকরি, সুযোগ বা সেবা খুঁজুন', en: 'Search books, jobs, opportunities or services' })}
        />
        <button type="submit" aria-label={t({ bn: 'খুঁজুন', en: 'Search' })}>
          <SearchIcon />
        </button>
      </form>
      <button
        type="button"
        className="ev-header-icon-btn"
        aria-label={theme === 'dark' ? t({ bn: 'লাইট মোড', en: 'Light mode' }) : t({ bn: 'ডার্ক মোড', en: 'Dark mode' })}
        aria-pressed={theme === 'dark'}
        title={theme === 'dark' ? t({ bn: 'লাইট মোড', en: 'Light mode' }) : t({ bn: 'ডার্ক মোড', en: 'Dark mode' })}
        onClick={() => {
          toggleTheme();
        }}
      >
        {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      </button>
      {/* Language dropdown — top-right, beside the profile (8 live languages, 28 Nov 2026). */}
      <LangDropdown />
      {/* Phase 3 (25 Nov 2026): prominent gold Support button —
          opens the quick donate modal (full page at /:lang/support). */}
      <SupportButton />
      {loading ? null : user ? (
        <>
          <NavLink to="/dashboard" className={({ isActive }) => `ev-navlink${isActive ? ' ev-navlink-active' : ''}`}>
            {tTab({ bn: 'ড্যাশবোর্ড', en: 'Dashboard' })}
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => `ev-navlink${isActive ? ' ev-navlink-active' : ''}`}>
            {profile?.displayName ?? tTab({ bn: 'প্রোফাইল', en: 'Profile' })}
          </NavLink>
          <button type="button" onClick={() => void signOut()} className="ev-btn ev-btn-sm ev-header-btn-outline">
            {t({ bn: 'লগআউট', en: 'Log out' })}
          </button>
        </>
      ) : (
        <>
          <NavLink to="/login" state={back} className="ev-btn ev-btn-sm ev-header-btn-login">
            {t({ bn: 'লগইন', en: 'Log in' })}
          </NavLink>
          <NavLink to="/register" state={back} className="ev-btn ev-btn-sm ev-header-btn-register">
            {t({ bn: 'রেজিস্টার', en: 'Register' })}
          </NavLink>
        </>
      )}
    </span>
  );
}

export default function HeaderNav() {
  const { t, tTab, tabLang } = useLanguage();
  const { user, profile, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  // Close every open menu on navigation.
  useEffect(() => {
    setMenuOpen(false);
    setOpenMenu(null);
  }, [location.pathname]);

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

  const initial = (profile?.displayName ?? user?.email ?? '?').trim().charAt(0).toUpperCase() || '?';

  return (
    <header className="ev-header" ref={navRef}>
      <Link to={langUrl('/', tabLang)} style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none', flex: 'none' }} aria-label={t({ bn: 'Eduvelto — হোম', en: 'Eduvelto — Home' })}>
        <img src={theme === 'dark' ? '/logo-white.png' : '/logo.png'} alt="Eduvelto" style={{ height: 44, width: 'auto', display: 'block' }} />
      </Link>

      {/* Mobile-only: theme toggle + avatar (signed in). The
          notifications bell is hidden (28 Nov 2026 completeness
          audit) — notifications do not exist yet and the bell only
          opened a "coming soon" note. */}
      <span className="ev-header-mobile-actions">
        <button
          type="button"
          className="ev-header-icon-btn"
          aria-label={theme === 'dark' ? t({ bn: 'লাইট মোড', en: 'Light mode' }) : t({ bn: 'ডার্ক মোড', en: 'Dark mode' })}
          aria-pressed={theme === 'dark'}
          onClick={toggleTheme}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
        {/* Language dropdown — top-right, beside the profile (8 live languages, 28 Nov 2026). */}
        <LangDropdown />
        {loading ? null : user ? (
          <Link to="/profile" className="ev-header-avatar" aria-label={t({ bn: 'প্রোফাইল', en: 'Profile' })}>
            {initial}
          </Link>
        ) : null}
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

      {/* Desktop actions (search + theme + language + Support + auth)
          live on the LOGO row as a direct <header> child — NOT inside
          the <nav> (bn/en parity, 27 Nov 2026: inside the wrapping nav
          they pushed the English nav to a second row at 1280px). The
          mobile-menu copy lives inside the <nav> below; CSS shows
          exactly one per viewport. */}
      <HeaderActions suffix="" />

      <nav aria-label={t({ bn: 'প্রধান মেনু', en: 'Main menu' })} id="ev-main-nav" className={`ev-header-nav${menuOpen ? ' ev-header-nav-open' : ''}`}>
        <NavLink to={langUrl('/', tabLang)} end className={({ isActive }) => `ev-hnav-home${isActive ? ' ev-hnav-home-active' : ''}`}>
          <HomeIcon /> {tTab({ bn: 'হোম', en: 'Home' })}
        </NavLink>
        {/* Tools Hub (28 Nov 2026 AdSense-readiness): a prominent
            direct link to /tools — the hub existed but had no link
            anywhere in the header or on the homepage. 282 free tools
            (28 Nov 2026 audit count; TOOLS_META.length). Same blue
            pill as Home; the nav wraps, so a second row at narrow
            widths is acceptable. */}
        <NavLink to={langUrl('/tools', tabLang)} className={({ isActive }) => `ev-hnav-home${isActive ? ' ev-hnav-home-active' : ''}`}>
          <ToolsIcon /> {tTab({ bn: '২৮২টি ফ্রি টুল', en: '282 free tools' })}
        </NavLink>
        {MENUS.map((menu) => {
          const open = openMenu === menu.id;
          return (
            <div key={menu.id} className="ev-hnav-drop">
              <button
                type="button"
                className={`ev-hnav-drop-btn${open ? ' ev-hnav-drop-btn-open' : ''}`}
                aria-expanded={open}
                aria-haspopup="true"
                onClick={() => setOpenMenu(open ? null : menu.id)}
              >
                {menu.icon} {tTab({ bn: menu.bn, en: menu.en })} <ChevronIcon open={open} />
              </button>
              {open ? (
                <div className="ev-hnav-panel" role="menu">
                  {menu.items.map((item) => (
                    <NavLink key={`${item.to}-${item.bn}`} to={item.to} className="ev-hnav-panel-link" role="menuitem">
                      <span>{t({ bn: item.bn, en: item.en })}</span>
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
          {profile?.role === 'owner' ? (
            <NavLink to="/admin" className={({ isActive }) => `ev-navlink${isActive ? ' ev-navlink-active' : ''}`} style={{ color: 'var(--amber-deep)', fontWeight: 700 }}>
              {tTab({ bn: 'অ্যাডমিন', en: 'Admin' })}            </NavLink>
          ) : null}
        </span>

        {/* Mobile-menu copy of the header actions (visible <=860px
            when the menu is open; the desktop copy above is the
            direct <header> child). */}
        <HeaderActions suffix="-m" />
      </nav>
    </header>
  );
}
