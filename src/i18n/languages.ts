// Owner order 22 Dec 2026: the site runs in Bangla + English ONLY.
// The phased locales (es, ar, hi, pt, fr, id) and the never-live
// de/ja are removed as site languages: contentReady false keeps them
// out of the selector and every live-language list, and their old
// URLs 301 to the English page (functions/[[path]].js). The registry
// entries stay only so old stored choices resolve safely to English.

export type Lang =
  | 'bn' | 'en' | 'es' | 'ar' | 'hi' | 'pt' | 'fr' | 'de' | 'id' | 'ja';

/** Type-level union kept for dormant phased data; live = bn/en only. */
export type LiveLang = Exclude<Lang, 'de' | 'ja'>;

export interface LanguageDef {
  code: Lang;
  nameEn: string;
  nameNative: string;
  rtl: boolean;
  /** BCP 47 locale for Intl formatting. */
  locale: string;
  /** Whether tool meta/guides exist yet for this language. */
  contentReady: boolean;
}

export const SUPPORTED_LANGS: LanguageDef[] = [
  { code: 'bn', nameEn: 'Bengali', nameNative: 'বাংলা', rtl: false, locale: 'bn-BD', contentReady: true },
  { code: 'en', nameEn: 'English', nameNative: 'English', rtl: false, locale: 'en-US', contentReady: true },
  { code: 'es', nameEn: 'Spanish', nameNative: 'Español', rtl: false, locale: 'es-ES', contentReady: false },
  { code: 'ar', nameEn: 'Arabic', nameNative: 'العربية', rtl: true, locale: 'ar-EG', contentReady: false },
  { code: 'hi', nameEn: 'Hindi', nameNative: 'हिन्दी', rtl: false, locale: 'hi-IN', contentReady: false },
  { code: 'pt', nameEn: 'Portuguese', nameNative: 'Português', rtl: false, locale: 'pt-BR', contentReady: false },
  { code: 'fr', nameEn: 'French', nameNative: 'Français', rtl: false, locale: 'fr-FR', contentReady: false },
  { code: 'de', nameEn: 'German', nameNative: 'Deutsch', rtl: false, locale: 'de-DE', contentReady: false },
  { code: 'id', nameEn: 'Indonesian', nameNative: 'Bahasa Indonesia', rtl: false, locale: 'id-ID', contentReady: false },
  { code: 'ja', nameEn: 'Japanese', nameNative: '日本語', rtl: false, locale: 'ja-JP', contentReady: false },
];

/** Owner order 17 Dec 2026: English is the default language. A stored /
 *  profile / URL language choice still wins over this fallback. */
export const DEFAULT_LANG: Lang = 'en';

/** Languages a user may actually pick today (content exists). The cast
 * is safe by construction: exactly the bn/en entries are contentReady
 * (owner order 22 Dec 2026) — see the registry above. */
export const LIVE_LANGS: LiveLang[] = SUPPORTED_LANGS.filter((l) => l.contentReady).map(
  (l) => l.code as LiveLang,
);

export function isSupportedLang(code: string): code is Lang {
  return SUPPORTED_LANGS.some((l) => l.code === code);
}

export function languageDef(code: Lang): LanguageDef {
  return SUPPORTED_LANGS.find((l) => l.code === code) ?? SUPPORTED_LANGS[0];
}

export function isRtl(code: Lang): boolean {
  return languageDef(code).rtl;
}

/** Fallback chain for a missing string: requested -> en -> bn. Never crash. */
export function resolveLang(requested: string): Lang {
  if (isSupportedLang(requested)) return requested;
  return DEFAULT_LANG;
}
