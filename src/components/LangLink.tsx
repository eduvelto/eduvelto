// Language-aware Link/NavLink (Phase 1 links fix, 15 Dec 2026).
// Bare public targets (to="/dictionary") used to drop the visitor's
// language: the router redirected them to /bn/... even from /en pages.
// This wrapper prefixes public targets with the current language at
// render time, so prerendered HTML also carries /bn/... or /en/...
// hrefs. App/auth/admin targets (/login, /admin, /app, /profile ...)
// and already-prefixed or external targets pass through unchanged.
import { forwardRef } from 'react';
import {
  Link as RouterLink,
  NavLink as RouterNavLink,
  type LinkProps,
  type NavLinkProps,
  type To,
} from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { LEGACY_PUBLIC_SEGMENTS, parseLangSegment, withLangPrefix, type SupportedLang } from '../lib/langRouting';

// Public segments that also render under /:lang (duplicate routes in
// App.tsx) — prefixing keeps the language instead of bouncing to bn.
const LANG_CHILD_SEGMENTS = new Set([
  ...LEGACY_PUBLIC_SEGMENTS,
  'exam', 'progress', 'routine', 'social', 'free-quiz', 'mock-exam', 'live-exam', 'whatsapp',
]);

export function langAwareTo(to: To, lang: SupportedLang): To {
  if (typeof to === 'string') {
    if (!to.startsWith('/') || to.startsWith('//')) return to;
    const cut = to.search(/[?#]/);
    const path = cut === -1 ? to : to.slice(0, cut);
    const suffix = cut === -1 ? '' : to.slice(cut);
    if (path === '/') return `/${lang}${suffix}`;
    if (parseLangSegment(path)) return to;
    const seg = path.split('/').filter(Boolean)[0] ?? '';
    if (!LANG_CHILD_SEGMENTS.has(seg)) return to;
    return `${withLangPrefix(path, lang)}${suffix}`;
  }
  if (to && typeof to === 'object' && typeof to.pathname === 'string') {
    const pathname = langAwareTo(to.pathname, lang);
    return typeof pathname === 'string' ? { ...to, pathname } : to;
  }
  return to;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function LangLink(props, ref) {
  const { lang } = useLanguage();
  return <RouterLink ref={ref} {...props} to={langAwareTo(props.to, lang)} />;
});

export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function LangNavLink(props, ref) {
  const { lang } = useLanguage();
  return <RouterNavLink ref={ref} {...props} to={langAwareTo(props.to, lang)} />;
});
