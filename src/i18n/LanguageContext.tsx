// Eduvelto — language preference.
//
// OWNER RULE (24 Nov 2026, 07:27 — SUPERSEDES the 22 Nov 2026 tabs-only
// rule): the whole site follows the user's selected language — Bangla or
// English. Selecting English changes ALL UI text (headings, buttons,
// navigation, menu, forms, toasts, labels, placeholders), not just the
// navigation tab labels. English is the default (owner order
// 17 Dec 2026); a stored/profile/URL choice still wins.
//
// How this is enforced — a single choke point, do not work around it:
// - `lang` is the selected language (one of the 8 live codes:
//   'bn' | 'en' | 'hi' | 'ar' | 'es' | 'pt' | 'fr' | 'id'). Every
//   existing consumer (`t()`, `<T>`, and all direct `lang === 'bn' ? … : …`
//   ternaries, date locales, number formats) therefore renders in the
//   selected language with no edits at those sites — non-Bangla
//   ternaries fall back to their English branch, and `t()` consults
//   the phased dictionary (./phasedStrings) first for the six new
//   languages, falling back to English, then Bangla.
// - `tabLang` is kept as an alias of `lang` (the header toggle and the
//   greeting bar read it; they now switch the whole site).
// - Persistence, in priority order: the /:lang URL segment (the ONLY
//   language carrier in the URL — ?lang= fix, 26 Nov 2026: `?lang=` is
//   legacy-only, adopted once from old shared links and then STRIPPED
//   from the URL, never written) → account preference
//   `users.language` (adopted at login — survives logout/login and
//   follows the user cross-device; firestore.rules already allow a
//   user to update their own `language` field, so NO rules change was
//   needed — BUT the rules allow only 'bn' | 'en', so the profile
//   save is skipped for the six new languages and the device choice
//   (localStorage + `eduvelto-lang` cookie) carries those) → this
//   browser's localStorage (`eduvelto-language`, the logged-out-visitor
//   fallback) + the `eduvelto-lang` cookie (same value, also read by
//   the server-side first-visit redirect so it never loops) → `'en'`.
// - `t()` / `<T>` fall back to the English string when a phased
//   translation is missing, then to Bangla — never render blank.
// - `document.documentElement.lang` follows `lang` (screen readers, SEO)
//   and `document.documentElement.dir` is 'rtl' for Arabic, 'ltr' otherwise.
// - Book / lesson / exam CONTENT keeps its own language per subject
//   (English-department packs stay English-with-Bangla-explanation);
//   book original names, author names and user-written content are
//   NEVER translated. This context only switches the UI chrome.
//   The Quran ayah's Arabic original never changes; its translation
//   follows the setting (see AnnouncementTicker).

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Lang } from './strings';
import { useAuth } from '../lib/auth';
import { isNativeApp } from '../lib/isNativeApp';
// Spec-09 language architecture (landed 27 Nov 2026): the registry in
// ./languages is the single source of truth for which language codes
// exist. Phased 8-language rollout (28 Nov 2026, owner order): the
// LIVE_LANGS are bn, en, hi, ar, es, pt, fr, id — de/ja stay NOT live.
import { LIVE_LANGS, resolveLang } from './languages';
import { isRtl } from './languages';
import { loadPhasedStrings, onPhasedStringsLoaded, phasedString } from './phasedStrings';
import {
  isSupportedLang,
  langSwitchTarget,
  legacyRedirectTarget,
  parseLangSegment,
  withoutLangParam,
} from '../lib/langRouting';

const STORAGE_KEY = 'eduvelto-language';
/** First-visit geo redirect (functions/[[path]].js) + setLanguage()
 *  write this cookie so the server-side redirect never loops and the
 *  root redirect can honour the choice before localStorage exists. */
export const LANG_COOKIE = 'eduvelto-lang';

export function writeLangCookie(lang: Lang): void {
  try {
    document.cookie = `${LANG_COOKIE}=${lang}; Path=/; Max-Age=31536000; SameSite=Lax`;
  } catch {
    // ignore — localStorage still carries the choice.
  }
}

function readLangCookie(): Lang | null {
  try {
    const m = document.cookie.match(/(?:^|; )eduvelto-lang=([^;]+)/);
    if (!m) return null;
    const resolved = resolveLang(decodeURIComponent(m[1]));
    return (LIVE_LANGS as readonly string[]).includes(resolved) ? (resolved as Lang) : null;
  } catch {
    return null;
  }
}

export function getStoredLanguage(): Lang | null {
  return readStored() ?? readLangCookie();
}

/** Eduvelto app routes (/app*) are English-only (owner decision 10 Dec 2026:
 * world-class/global app, no Bangla in the UI chrome). */
function isAppPath(): boolean {
  try {
    const p = window.location.pathname ?? '';
    return p === '/app' || p.startsWith('/app/');
  } catch {
    return false;
  }
}

function readStored(): Lang | null {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (!v) return null;
    // Via the registry: unknown codes resolve to the default 'en';
    // non-live codes (de/ja) are not accepted yet.
    const resolved = resolveLang(v);
    return (LIVE_LANGS as readonly string[]).includes(resolved) ? (resolved as Lang) : null;
  } catch {
    return null;
  }
}

function readPathLang(): Lang | null {
  try {
    return parseLangSegment(window.location.pathname);
  } catch {
    return null;
  }
}

function readUrlLang(): Lang | null {
  try {
    const v = new URLSearchParams(window.location.search).get('lang');
    if (!v) return null;
    // Via the registry (same live-only rule as readStored).
    const resolved = resolveLang(v);
    return (LIVE_LANGS as readonly string[]).includes(resolved) ? (resolved as Lang) : null;
  } catch {
    return null;
  }
}

/** ?lang= fix (26 Nov 2026): the language switch navigates to the
 *  /:lang path — it NEVER writes ?lang= to the URL. On a public page
 *  the same page is re-addressed under the new /:lang prefix
 *  (replaceState, no extra history entry); on a private/app route,
 *  which has no lang prefix, the path is left alone and any legacy
 *  ?lang= param is stripped. Other query params and the hash are
 *  preserved. */
function navigateToLang(next: Lang): void {
  try {
    const pathname = window.location.pathname ?? '/';
    const search = window.location.search ?? '';
    const hash = window.location.hash ?? '';
    const target = langSwitchTarget(pathname, next);
    const cleanSearch = withoutLangParam(search);
    const nextUrl = target ? `${target}${cleanSearch}${hash}` : `${pathname}${cleanSearch}${hash}`;
    const currentUrl = `${pathname}${search}${hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  } catch {
    // Non-browser environment or blocked history: the in-memory +
    // localStorage choice still applies.
  }
}

/** Strip a legacy ?lang= param from the current URL (in place, no
 *  navigation). Used once at startup for old shared links — EXCEPT
 *  on legacy public paths, where LegacyRedirect (App.tsx) consumes
 *  the param to pick the redirect language first. */
function stripLegacyLangParamAtStartup(): void {
  try {
    const pathname = window.location.pathname ?? '/';
    if (pathname === '/') return; // RootRedirect strips it.
    if (legacyRedirectTarget(pathname)) return; // LegacyRedirect consumes it.
    const search = window.location.search ?? '';
    const cleanSearch = withoutLangParam(search);
    if (cleanSearch !== search) {
      window.history.replaceState(null, '', `${pathname}${cleanSearch}${window.location.hash ?? ''}`);
    }
  } catch {
    // ignore
  }
}

export type LangEntry = { bn: string; en: string };

export type LanguageState = {
  /** Language the UI renders in — the user's selected language. */
  lang: Lang;
  /** Alias of `lang` (kept for the header toggle + greeting bar). */
  tabLang: Lang;
  setLanguage: (next: Lang) => void;
  /** Force English without persisting the choice (app shell only —
   *  see enforceAppEnglish below). */
  enforceAppEnglish: () => void;
  /** Adopt the language from a /:lang URL navigation (LangLayout).
   *  Sets state + localStorage + cookie — it never rewrites the URL and
   *  never saves the profile (the URL is already the choice). */
  syncLanguageFromPath: (next: Lang) => void;
  /** Pick the string in the selected language (Bangla fallback). */
  t: (entry: LangEntry) => string;
  /** Alias of `t` (kept for tab-label callsites). */
  tTab: (entry: LangEntry) => string;
};

export const LanguageContext = createContext<LanguageState>({
  lang: 'en',
  tabLang: 'en',
  setLanguage: () => {},
  enforceAppEnglish: () => {},
  syncLanguageFromPath: () => {},
  t: (entry) => entry.en,
  tTab: (entry) => entry.en,
});

export function LanguageProvider({
  children,
  initialLang,
}: {
  children: ReactNode;
  /** SSR/prerender only (Phase 1, 13 Dec 2026): the language parsed
   *  from the URL being rendered. Without it the server has no
   *  `window`, readPathLang() returns null and EVERY prerendered
   *  page — /en, /ar, … — shipped a Bangla header/footer in its
   *  static HTML (crawlers saw Bangla chrome on English pages).
   *  The client never passes this; it reads the real URL. */
  initialLang?: Lang;
}) {
  const { user, profile, saveProfile } = useAuth();
  const [lang, setLangState] = useState<Lang>(() => {
    // Eduvelto app (/app*) is English-only (owner, 10 Dec 2026) — this
    // check comes first, before the stored choice, so a stored Bangla
    // preference never leaks into the app (app routes carry no /:lang
    // segment).
    //
    // v0.2.5 (owner 10 Dec 13:36 — the app scanner still showed
    // Bangla): the check above only works when the FIRST url is
    // already /app. In the bundled APK the first url is `/` and the
    // RootRedirect moves it to /app only after this provider already
    // initialised from the stored Bangla choice — so the app rendered
    // Bangla. The native app IS the English-only app (its only entry
    // is /app), so a present Capacitor bridge forces English here
    // too. Safe in tests: no window.Capacitor → false.
    if (initialLang) return initialLang;
    if (isAppPath() || isNativeApp()) return 'en';
    // Phase 1 (25 Nov 2026): the /:lang URL segment is the source of
    // truth and outranks ?lang (kept for old shared links).
    const fromPath = readPathLang();
    if (fromPath) {
      // A legacy ?lang= on an already-prefixed URL is stripped at
      // once — the path is the language now.
      stripLegacyLangParamAtStartup();
      return fromPath;
    }
    const fromUrl = readUrlLang();
    if (fromUrl) {
      try {
        window.localStorage.setItem(STORAGE_KEY, fromUrl);
      } catch {
        // ignore
      }
      writeLangCookie(fromUrl);
      // Old shared link: adopt the language, then strip the param
      // (legacy paths are left for LegacyRedirect to consume).
      stripLegacyLangParamAtStartup();
      return fromUrl;
    }
    return readStored() ?? 'en';
  });

  // The selected language is also the tab language (alias, kept so the
  // header toggle and the greeting bar keep working unchanged).
  const tabLang: Lang = lang;

  // Account preference wins at login (cross-device): when a user signs
  // in, adopt their profile's language — so the choice survives
  // logout/login and follows them to another device. Logged out, the
  // device choice (localStorage / ?lang=) is the only source.
  useEffect(() => {
    if (!user || !profile) return;
    // A /:lang URL already states the language — it wins over the
    // profile (Phase 1). The profile is adopted only on legacy
    // (unprefixed) URLs, e.g. right after sign-in from /login.
    if (parseLangSegment(window.location.pathname)) return;
    // The app stays English even if the account preference is Bangla.
    if (isAppPath()) {
      setLangState((current) => (current === 'en' ? current : 'en'));
      return;
    }
    if (profile.language === 'bn' || profile.language === 'en') {
      setLangState((current) => {
        if (current !== profile.language) {
          try {
            window.localStorage.setItem(STORAGE_KEY, profile.language);
          } catch {
            // ignore
          }
          writeLangCookie(profile.language);
          return profile.language;
        }
        return current;
      });
    }
  }, [user?.uid, profile?.language]);

  // Screen readers and search engines see the active language; Arabic
  // pages render right-to-left (28 Nov 2026, phased rollout).
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl(lang) ? 'rtl' : 'ltr';
  }, [lang]);

  // Speed split (15 Dec 2026): phased tables load on demand — only
  // the active language's chunk downloads, never all six. Until it
  // arrives t() falls back to English; the arrival re-renders the
  // tree with the translated chrome. bn/en load nothing.
  const [, setPhasedVersion] = useState(0);
  useEffect(() => onPhasedStringsLoaded(() => setPhasedVersion((v) => v + 1)), []);
  useEffect(() => {
    void loadPhasedStrings(lang);
  }, [lang]);

  /** App shell entry (v0.2.5): force English WITHOUT persisting the
   *  choice — the app is English-only even when the user arrived by
   *  client-side navigation from the website (the provider already
   *  initialised, so the state check above never re-ran). State-only:
   *  localStorage, the cookie and the profile are untouched, so the
   *  website keeps the owner's Bangla choice when they leave the app.
   *  The profile effect below already guards the login path the same
   *  way; this covers the navigation path. */
  const enforceAppEnglish = useCallback(() => {
    setLangState((current) => (current === 'en' ? current : 'en'));
  }, []);

  const syncLanguageFromPath = useCallback((next: Lang) => {
    // The app is English-only; route changes inside /app never switch language.
    if (isAppPath()) return;
    if (!isSupportedLang(next)) return;
    setLangState((current) => {
      if (current === next) return current;
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore
      }
      writeLangCookie(next);
      return next;
    });
  }, []);

  const setLanguage = useCallback(
    (next: Lang) => {
      setLangState(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Private mode / storage blocked: the in-memory choice still applies.
      }
      // Cookie twin of the localStorage choice — the server-side
      // first-visit geo redirect reads it so it never redirects twice.
      writeLangCookie(next);
      // ?lang= fix (26 Nov 2026): navigate the /:lang path, never
      // write ?lang= to the URL.
      navigateToLang(next);
      // Profile save is bn/en ONLY (28 Nov 2026): firestore.rules
      // allow language in ['bn', 'en'] — saving hi/ar/… would be
      // rejected server-side. The device choice (localStorage +
      // cookie) carries the six new languages instead.
      if (user && (next === 'bn' || next === 'en')) {
        // Fire-and-forget: the UI already switched; the profile save only
        // makes the choice follow the user to other devices.
        void saveProfile({ language: next }).catch(() => {});
      }
    },
    [user, saveProfile],
  );

  // Selected language, falling back through the phased dictionary to
  // English, then Bangla, when a string is missing — never blank.
  const t = useCallback(
    (entry: LangEntry) => phasedString(lang, entry.en, entry.bn),
    [lang],
  );

  // Tab labels follow the selected language too (alias of `t`).
  const tTab = t;

  return (
    <LanguageContext.Provider value={{ lang, tabLang, setLanguage, enforceAppEnglish, syncLanguageFromPath, t, tTab }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageState {
  return useContext(LanguageContext);
}

/**
 * Render text in the selected language (phased dictionary → English →
 * Bangla fallback when a string is missing). `<TabT>` is a back-compat
 * alias with the same output.
 */
export function T({ bn, en }: LangEntry) {
  const { lang } = useLanguage();
  return <>{phasedString(lang, en, bn)}</>;
}

/** Render a navigation TAB label in the selected language (alias of `<T>`). */
export function TabT({ bn, en }: LangEntry) {
  const { tabLang } = useLanguage();
  return <>{phasedString(tabLang, en, bn)}</>;
}
