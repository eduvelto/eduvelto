// Eduvelto — per-page SEO (21 Nov 2026 founder-profile hook; extended
// 22 Nov 2026 for site-wide route SEO, feature/seo-visibility).
//
// A tiny hook, no new dependency. Sets document.title, the meta
// description, Open Graph tags and the canonical link on route change,
// and injects JSON-LD script tags. Everything is removed on cleanup so
// no stale tags leak between routes. The static index.html keeps its
// existing home fallback title/meta.
//
// Structured data rules followed (Google's general guidelines): the
// JSON-LD describes only information that is visible on the page —
// never hidden or unpublished facts — and no rich-result appearance
// is guaranteed.
//
// HONESTY (22 Nov 2026, owner order: "Bangladesh number 1 education
// channel" search must find Eduvelto; REVISED 24 Nov 2026, brand-SEO
// wave 1, F-01 — the "সেরা" framing was itself quoted back by
// Google's AI Overview as self-promotion, so it is gone):
//  - No title/description here claims "সেরা" (best), "best", or a
//    verified "#1" rank. The homepage title/description state plainly
//    what Eduvelto is — a free Bangladeshi education and life-services
//    platform. /why-eduvelto keeps its ambition only as an explicit
//    goal ("আমাদের লক্ষ্য — …আস্থার প্ল্যাটফর্ম হওয়া"), never as a
//    rank. A unit test enforces this (see __tests__/seo.test.ts).
//  - Only routes that really exist are listed. Auth/admin/app routes
//    resolve to null and keep the static home fallback.
//  - SEO is per language (language system, 24 Nov 2026): every
//    static route carries titleEn/descriptionEn/crumbEn; useSeo()
//    emits the title/meta/canonical/hreflang for the selected
//    language. Lesson/question/guide BODIES stay in their source
//    language (content data, not UI chrome).
//  - Founder name in structured data (owner 22 Nov 18:24): the
//    Organization JSON-LD names Ali Hasan Mohammed Mizan, Founder &
//    CEO (the Person on /founder carries the full profile incl. the
//    approved DOB). No private detail (no DOB, address, phone) in the
//    homepage JSON-LD.
//  - Plans in SEO (owner 22 Nov 18:24): copy reflects the plans
//    running NOW (Job Preparation + University Admission, NU first).
//    Future plans enter the SEO only when they launch — never
//    described as live before then. Adding a plan = one STATIC_ROUTES
//    (or jobExamEntry) record + one sitemap <url> + one test line.

import { useEffect } from 'react';
import { JOB_EXAMS, JOB_TABS, jobExamBySlug, jobPatternStatus, jobRulesConfig } from './jobExams';
import { grade1120FamilyBySlug } from './jobGrade1120';
import { jobSubjectById } from './jobContent';
import { nuSyllabusSubjectBySlug } from './nuSyllabus';
import { NU_GROUPS } from './nuProfile';
import {
  OPPORTUNITY_GUIDE_ENRICHED_IDS,
  OPPORTUNITY_SEED,
  opportunityIndexability,
} from './opportunitySeed';
import { isPublished } from './opportunities';
import { PUBLIC_GUIDE_META } from './publicGuideMeta';
import { SITE_URL, SUPPORTED_LANGS, canonicalUrl, hreflangUrlsForPage, stripLangPrefix, type SupportedLang } from './langRouting';
import {
  publicAcademicChaptersFor,
} from './publicAcademicChaptersSlim';
import { QPG_GENERAL_CLASSES, qpgSubjectsFor } from './qpgTaxonomy';
import { toolBySlug } from './toolsMeta';
import { toolCategoryHubBySlug, toolCategoryHubForCategory } from './toolCategoryHubs';
import { SITEMAP_PAIR_SLUGS, findUnitDef, resolveConvertPairSlug } from './convertPairs';
import { COMPLETE_DICTIONARY_WORDS, INDEXABLE_DICTIONARY_WORDS, THIN_DICTIONARY_WORDS } from './dictionaryThinWords';
import { verifiedAnswerSlimBySlug } from './verifiedAnswersSlim';
import { practiceGroupBySlug } from './practiceGroupSeo';
import { newsBySlug } from './news';
import { serviceBySlug } from './services';
import { isStoreProductOnSale, STORE_BDT, STORE_PRODUCTS } from './store';
import {
  hasUsdCheckout,
  storeLandingFaq,
  storeLandingMeta,
  storeLandingPath,
  storeLandingSeoDescription,
  storeLandingSeoTitle,
  storeProductByLandingSlug,
} from './storeLanding';
import { routeSeoForLang, toolMetaForLang, TOOL_DESC_SUFFIX, TOOLS_CRUMB } from './toolsMetaI18n';
import { isPhasedLang } from '../i18n/phasedStrings';
import { bnEn } from '../i18n/strings';
import { toolWebApplicationJsonLd } from './toolSeo';
import { isRiskyToolPath, isRiskyToolSlug, isUnder150WordNoindexPath } from './riskyTools';

export { RISKY_TOOL_SLUGS, UNPUBLISHED_TOOL_SLUGS, UNDER_150_WORD_NOINDEX_PATHS } from './riskyTools';
import { FAQ_CONTENT, faqPageJsonLdFor } from './faqContent';
import { HOLIDAYS_FAQ } from './holidays2026';
import { LOGO_URL, OG_IMAGE_URL, OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT, OG_LOCALE_FOR_LANG, dictionaryBnForSlug, ogLocaleForLang, type SeoData } from './seoCore';

export { LOGO_URL, OG_IMAGE_URL, OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT, OG_LOCALE_FOR_LANG, ogLocaleForLang };
export type { SeoData };

export { SITE_URL };

/** Trim a meta description to <=160 chars at a word boundary,
 *  keeping the trailing source/verified suffix intact. */
function newsMetaDescription(summary: string, suffix: string): string {
  const full = `${summary} ${suffix}`;
  if (full.length <= 160) return full;
  const budget = 160 - suffix.length - 2; // space + ellipsis
  const cut = summary.slice(0, budget);
  const atWord = cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:।.]+$/, '');
  return `${atWord}… ${suffix}`;
}


/** Shared Organization structured data (visible on every public page).
 *  sameAs lists the Eduvelto organization's own profiles ONLY:
 *  YouTube @EduveltoBD (created 22 Nov 2026), LinkedIn
 *  linkedin.com/company/eduvelto (created by the owner 22 Nov 2026),
 *  and Facebook facebook.com/EduveltoBD (verified to exist
 *  22 Nov 2026). The founder's personal profiles
 *  (facebook.com/ahmmmizan etc.) belong to the Person, not to the
 *  Organization, so they are NOT listed here. Slogan: the brand
 *  tagline (owner brief, 17 Dec 2026), mirrored in
 *  scripts/prerender.mjs ORGANIZATION_JSON_LD. */
export const ORGANIZATION_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://eduvelto.com#organization',
  name: 'Eduvelto',
  alternateName: 'এডুভেল্টো',
  url: SITE_URL,
  logo: LOGO_URL,
  slogan: 'Learn Without Limits, Grow Beyond Horizons',
  description:
    'A Smarter World of Learning — a free platform from Bangladesh with online tools for everyone (PDF, image, text, calculator and developer tools in English and Bangla) and digital education and life services: a digital library, job and admission preparation with MCQ practice, career guidance and everyday life services, for students from Class 9 to HSC (SSC and HSC, plus Madrasa and Technical streams).',
  foundingDate: '2026',
  foundingLocation: {
    '@type': 'Place',
    address: { '@type': 'PostalAddress', addressCountry: 'BD', addressLocality: "Cox's Bazar" },
  },
  founder: {
    '@type': 'Person',
    '@id': 'https://eduvelto.com/founder#person',
    name: 'Ali Hasan Mohammed Mizan',
    jobTitle: 'Founder & CEO',
  },
  areaServed: { '@type': 'Country', name: 'Bangladesh' },
  knowsAbout: [
    'Free online tools',
    'PDF tools',
    'Image tools',
    'Bangla Bijoy and Unicode conversion',
    'Free education in Bangladesh',
    'BCS preparation',
    'Bank job preparation',
    'Primary teacher recruitment preparation',
    'NTRCA teacher registration preparation',
    'National University admission preparation',
  ],
  sameAs: [
    'https://www.youtube.com/@EduveltoBD',
    'https://www.linkedin.com/company/eduvelto',
    'https://www.facebook.com/EduveltoBD',
  ],
};

/** Shared WebSite structured data. No SearchAction / potentialAction
 * (SEO review IMP-32, 24 Nov 2026): Google deprecated the sitelinks
 * search box (Nov 2024), and /search is robots-disallowed + noindex
 * by design — the markup must not advertise a URL crawlers may not
 * fetch. /search itself is a real site-wide search; only the
 * structured-data pointer to it is removed. */
export const WEBSITE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': 'https://eduvelto.com#website',
  name: 'Eduvelto',
  alternateName: 'এডুভেল্টো',
  url: SITE_URL,
  description: 'A Smarter World of Learning — a free digital education platform from Bangladesh.',
  inLanguage: ['bn', 'en'], // bn/en only (owner order 22 Dec 2026)
  publisher: { '@id': 'https://eduvelto.com#organization' },
};

/** Founder Person structured data — moved here from FounderPage
 *  (Phase 2, 25 Nov 2026) so /founder SEO lives in SeoHead data
 *  and the page can be prerendered. Verbatim from the page: DOB
 *  21 February 2005 is owner-approved for publication (21 Nov
 *  07:24); birthplace is NOT approved (no birthPlace field);
 *  sameAs lists the founder's PERSONAL profiles only — Instagram
 *  @ahmmmizan is NOT listed (suspended 23 Nov 2026, appeal
 *  exhausted; restore only if reinstated). */
export const PERSON_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': 'https://eduvelto.com/founder#person',
  name: 'Ali Hasan Mohammed Mizan',
  alternateName: ['আলী হাসান মোহাম্মদ মিজান', 'AHM Mizan'],
  description:
    'Founder and CEO of Eduvelto, a free digital education platform from Bangladesh. English teacher at Tahsinul Ummah International Madrasa since 2023. Honours 3rd year English, National University.',
  birthDate: '2005-02-21',
  image: 'https://eduvelto.com/founder-photo.jpg',
  jobTitle: 'Founder & CEO, Eduvelto',
  worksFor: { '@type': 'Organization', name: 'Eduvelto', url: 'https://eduvelto.com' },
  alumniOf: [
    { '@type': 'EducationalOrganization', name: 'National University, Bangladesh' },
    { '@type': 'EducationalOrganization', name: "Cox's Bazar City College" },
  ],
  knowsLanguage: ['bn', 'en'],
  homeLocation: {
    '@type': 'Place',
    address: { '@type': 'PostalAddress', addressCountry: 'BD', addressLocality: "Cox's Bazar" },
  },
  url: 'https://eduvelto.com/founder',
  sameAs: [
    'https://www.facebook.com/ahmmmizan',
    'https://www.youtube.com/@alihasanmdmizan',
    'https://www.tiktok.com/@ahmmizan',
  ],
};

/** Founder ProfilePage structured data — moved here from
 *  FounderPage (Phase 2, 25 Nov 2026). The English reference copy;
 *  resolveRouteSeo overrides @id/url/name/description/inLanguage
 *  per language, so the Bn page never carries English JSON-LD.
 *  The @id here is the BARE founder URL; the resolver uses the
 *  lang-prefixed canonical (#webpage) like every other page. */
export const PROFILE_PAGE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  '@id': 'https://eduvelto.com/founder#webpage',
  url: 'https://eduvelto.com/founder',
  name: 'Ali Hasan Mohammed Mizan — Founder & CEO, Eduvelto',
  description:
    'Official profile of Ali Hasan Mohammed Mizan, Founder & CEO of Eduvelto — biography, founder story, vision, and official links.',
  inLanguage: ['bn', 'en'],
  mainEntity: { '@id': 'https://eduvelto.com/founder#person' },
  about: { '@type': 'Organization', name: 'Eduvelto', url: 'https://eduvelto.com' },
  isPartOf: { '@type': 'WebSite', name: 'Eduvelto', url: 'https://eduvelto.com' },
};

function setMetaByName(name: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMetaByName(name: string): void {
  document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)?.remove();
}

function setMetaByPropertyAll(property: string, contents: string[]): void {
  document
    .querySelectorAll<HTMLMetaElement>(`meta[property="${property}"]`)
    .forEach((el) => el.remove());
  for (const content of contents) {
    const el = document.createElement('meta');
    el.setAttribute('property', property);
    el.setAttribute('content', content);
    document.head.appendChild(el);
  }
}

function setMetaByProperty(property: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string): void {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function setLink(rel: string, hreflang: string, href: string): void {
  let el = document.querySelector<HTMLLinkElement>(
    `link[rel="${rel}"][hreflang="${hreflang}"]`,
  );
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}


/** Cap a meta description at a word boundary (Lane C P-C2, 21 Dec 2026):
 *  answers descriptions built from the first answer paragraph ran past
 *  160 chars on 175 pages. Trim to <=155 chars, never mid-word. */
export function capMetaDescription(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).replace(/[।.,;:]+$/, '')}…`;
}

export function useSeo(seo: SeoData, lang: SupportedLang = 'bn'): void {
  useEffect(() => {
    document.title = seo.title;
    setMetaByName('description', seo.description);
    setMetaByProperty('og:title', seo.title);
    setMetaByProperty('og:description', seo.description);
    setMetaByProperty('og:type', seo.ogType ?? 'website');
    if (seo.canonical) setMetaByProperty('og:url', seo.canonical);
    else document.querySelector('meta[property="og:url"]')?.remove();
    // OG locale follows the page language (IMP-34): setMetaByProperty
    // updates the static shell tags in place (bn_BD + en_US alternate
    // for the default bn home shell; swapped on EN pages). The other
    // seven languages are emitted as further og:locale:alternate tags.
    const ogLocale = ogLocaleForLang(lang);
    setMetaByProperty('og:locale', ogLocale.locale);
    setMetaByPropertyAll('og:locale:alternate', ogLocale.alternates);
    if (seo.ogImage) {
      setMetaByProperty('og:image', seo.ogImage);
      setMetaByProperty('og:image:width', String(OG_IMAGE_WIDTH));
      setMetaByProperty('og:image:height', String(OG_IMAGE_HEIGHT));
    }
    // Twitter cards were static home values before (23 Nov 2026):
    // on route change they stayed stale. Set them per route now.
    setMetaByName('twitter:card', 'summary_large_image');
    setMetaByName('twitter:title', seo.title);
    setMetaByName('twitter:description', seo.description);
    if (seo.ogImage) setMetaByName('twitter:image', seo.ogImage);
    // Robots: set when the page must not be indexed; REMOVE on
    // route change when the next page is indexable — a stale
    // noindex leaking onto a real page would hide it from Google.
    if (seo.robots) setMetaByName('robots', seo.robots);
    else removeMetaByName('robots');
    if (seo.canonical) setCanonical(seo.canonical);
    else document.querySelector('link[rel="canonical"]')?.remove();
    // hreflang (Phase 1, 25 Nov 2026, SSG + bilingual; widened to 8
    // languages 28 Nov 2026; scoped 30 Nov 2026): reciprocal URLs
    // only for the languages the page exists in as static content
    // (phased → all 8, else bn/en), x-default -> the English URL (default language).
    // Stale alternate links for non-advertised languages are removed,
    // so a route change from a phased page cannot leave hi/ar/…
    // links behind on a bn/en-only page. The canonical itself is
    // already lang-prefixed (see resolveRouteSeo).
    // Slice D (18 Dec 2026): noindexed pages (phased locales, thin
    // pages) carry no hreflang — the indexable twins do not list
    // them back, so the cluster was non-reciprocal. Mirrors SeoHead.
    if (seo.canonical && !(seo.robots && seo.robots.includes('noindex'))) {
      const hreflang = hreflangUrlsForPage(seo.canonical, lang);
      for (const [l, href] of Object.entries(hreflang)) {
        if (l === 'xDefault') continue;
        setLink('alternate', l, href);
      }
      setLink('alternate', 'x-default', hreflang.xDefault);
      for (const l of SUPPORTED_LANGS) {
        if (!(l in hreflang)) {
          document.querySelector(`link[rel="alternate"][hreflang="${l}"]`)?.remove();
        }
      }
    } else {
      // No canonical (noindex fallback): no hreflang either, and
      // stale alternates from the previous route are removed.
      for (const l of [...SUPPORTED_LANGS, 'x-default']) {
        document.querySelector(`link[rel="alternate"][hreflang="${l}"]`)?.remove();
      }
    }

    const scripts: HTMLScriptElement[] = [];
    for (const obj of seo.jsonLd ?? []) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.setAttribute('data-seo', 'eduvelto');
      s.textContent = JSON.stringify(obj);
      document.head.appendChild(s);
      scripts.push(s);
    }
    return () => {
      for (const s of scripts) s.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seo.title, seo.canonical, lang]);
}

// ---------------------------------------------------------------------------
// Route → SEO map (22 Nov 2026, feature/seo-visibility).
// Only public routes that really exist. Auth (/login, /register),
// admin (/admin, /ceo), dashboards and app-internal routes
// (/quiz/, /books/, /lessons/, /exam, /progress, /directory, …)
// resolve to null — they are disallowed in robots.txt and keep the
// static home fallback, so they never present themselves as content.
// /founder resolves here too (Phase 2, 25 Nov 2026): its SEO moved
// from FounderPage's client-side useSeo into this map + the Person /
// ProfilePage JSON-LD above, so the page can be prerendered.
// ---------------------------------------------------------------------------

type RouteSeoEntry = {
  title: string;
  description: string;
  crumb: string;
  titleEn: string;
  descriptionEn: string;
  crumbEn: string;
  /** 5 Dec 2026 (locale-noindex build): Spanish title/description/
   *  crumb for the one page with a real Spanish translation
   *  (/privacy-policy). Any other locale falls back to the English
   *  branch — and the locale-completeness rule below noindexes it. */
  titleEs?: string;
  descriptionEs?: string;
  crumbEs?: string;
  /** Phase 2 (25 Nov 2026): only /founder sets these — ogType
   *  'profile' + founder-photo.jpg. Everything else keeps the
   *  defaults (ogType 'website', og-image.jpg). */
  ogType?: string;
  ogImage?: string;
  /** 23:00 check (25 Nov 2026): app routes whose canonical is the
   *  BARE URL — /exam and /progress live outside /:lang by standing
   *  decision, so /bn/exam and /bn/progress REDIRECT to them and
   *  must never be the canonical. A bare-canonical page has no
   *  language variants, so SeoHead emits no hreflang for it and
   *  resolveRouteSeo emits no BreadcrumbList (its crumb item would
   *  point at the redirecting /bn/... URL). */
  bareCanonical?: boolean;
};

const STATIC_ROUTES: Record<string, RouteSeoEntry> = {
  '/': {
    title: 'Eduvelto — সীমা ছাড়িয়ে শিখুন, দিগন্ত পেরিয়ে এগিয়ে যান',
    description:
      'Eduvelto — সীমা ছাড়িয়ে শিখুন, দিগন্ত পেরিয়ে এগিয়ে যান। PDF ও ছবির টুল, ডিকশনারি, BCS, ব্যাংক, NTRCA ও ভর্তি প্রস্তুতি এক জায়গায়।',
    crumb: 'হোম',
    titleEn: 'Eduvelto — Learn Without Limits, Grow Beyond Horizons',
    descriptionEn:
      'Eduvelto — Learn Without Limits, Grow Beyond Horizons. Free PDF and image tools, dictionary, and BCS, Bank, NTRCA and admission preparation.',
    crumbEn: 'Home',
  },
  '/why-eduvelto': {
    title: 'কেন Eduvelto — বাংলাদেশের ফ্রি শিক্ষা প্ল্যাটফর্ম',
    description:
      'কেন Eduvelto — আস্থার প্ল্যাটফর্ম হওয়ার লক্ষ্যে: BCS, ব্যাংক, NTRCA ও জাতীয় বিশ্ববিদ্যালয় ভর্তি, MCQ পরীক্ষা ও ডিজিটাল লাইব্রেরি — বিনামূল্যে।',
    crumb: 'কেন Eduvelto',
    titleEn: 'Why Eduvelto — Bangladesh\'s Free Education Platform',
    descriptionEn:
      'Why Eduvelto aims to be Bangladesh\'s trusted free education platform — BCS, Bank, NTRCA preparation, MCQ exams and a digital library — core learning is free.',
    crumbEn: 'Why Eduvelto',
  },
  '/jobs': {
    title: 'চাকরি প্রস্তুতি — BCS, ব্যাংক, NTRCA | Eduvelto',
    description:
      'BCS, ব্যাংক, প্রাথমিক শিক্ষক ও NTRCA প্রস্তুতি — ধরন, সিলেবাস, বিষয়ভিত্তিক অনুশীলন ও সিলেবাস-ভিত্তিক মক টেস্ট, উত্তর ও ব্যাখ্যাসহ। সম্পূর্ণ ফ্রি।',
    crumb: 'চাকরি প্রস্তুতি',
    titleEn: 'Job Preparation — BCS, Bank, NTRCA | Eduvelto',
    descriptionEn:
      'BCS, Bank, Primary Teacher and NTRCA preparation — patterns, syllabuses, subject practice and syllabus-based mock tests with explanations. Free.',
    crumbEn: 'Job Preparation',
  },
  '/jobs/common': {
    title: 'কমন বিষয় — চাকরি প্রস্তুতি | Eduvelto',
    description:
      'চাকরি পরীক্ষার কমন বিষয় — বাংলা, ইংরেজি, গণিত ও সাধারণ জ্ঞান অনুশীলন, উত্তর ও ব্যাখ্যাসহ। BCS, ব্যাংক, প্রাথমিক ও NTRCA-র জন্য সম্পূর্ণ ফ্রি।',
    crumb: 'কমন বিষয়',
    titleEn: 'Common Subjects — Job Preparation | Eduvelto',
    descriptionEn:
      'Common job-exam subjects — Bangla, English, Maths and General Knowledge practice with answers and explanations for BCS, Bank, Primary and NTRCA candidates.',
    crumbEn: 'Common Subjects',
  },
  '/jobs/circulars': {
    title: 'চাকরির বিজ্ঞপ্তি — যাচাইকৃত সার্কুলার | Eduvelto',
    description:
      'চাকরির বিজ্ঞপ্তি — যাচাইকৃত ও অযাচাইকৃত বিজ্ঞপ্তি, আবেদনের তারিখ ও অফিসিয়াল উৎস। যাচাই না হলে তা লেখা থাকে; অযাচাইকৃত তারিখ কখনো দেখানো হয় না।',
    crumb: 'বিজ্ঞপ্তি',
    titleEn: 'Job Circulars — Verified Circulars & Application Dates | Eduvelto',
    descriptionEn:
      'Job circulars — verified and unverified notices, application dates and official sources. Unverified ones are marked as such; unverified dates are never shown. Eduvelto.',
    crumbEn: 'Circulars',
  },
  '/opportunities': {
    title: 'সুযোগ হাব — চাকরি, স্কলারশিপ ও সুযোগ | Eduvelto',
    description:
      'যাচাইকৃত সুযোগ — চাকরি, ফ্রিল্যান্সিং, ইন্টার্নশিপ, স্কলারশিপ। প্রতিটি সুযোগ অফিসিয়াল উৎস থেকে যাচাই করা; শেষ তারিখ না জানা থাকলে অনুমান করা হয় না।',
    crumb: 'সুযোগ হাব',
    titleEn: 'Opportunity Hub — Verified Jobs & Scholarships | Eduvelto',
    descriptionEn:
      'Verified opportunities — jobs, remote work, freelancing, internships, scholarships, all verified from official sources; unknown deadlines are never guessed.',
    crumbEn: 'Opportunity Hub',
  },
  '/opportunities/interview-prep': {
    title: 'ইন্টারভিউ প্রস্তুতি — সাধারণ প্রশ্ন ও STAR পদ্ধতি | Eduvelto',
    description:
      'ইন্টারভিউ প্রস্তুতির সাধারণ নির্দেশনা — আগের প্রস্তুতি, সাধারণ প্রশ্ন, STAR পদ্ধতিতে উত্তর ও ইন্টারভিউর দিনের চেকলিস্ট। কোনো চাকরির নিশ্চয়তা নয়। Eduvelto।',
    crumb: 'ইন্টারভিউ প্রস্তুতি',
    titleEn: 'Interview Preparation — Questions & STAR Method | Eduvelto',
    descriptionEn:
      'Interview preparation — common questions, answering with the STAR method, and a checklist for interview day. General guidance, no job guarantee.',
    crumbEn: 'Interview Preparation',
  },
  '/opportunities/career-guidance': {
    title: 'ক্যারিয়ার গাইড — পেশা বেছে নেওয়া ও দক্ষতার পথ | Eduvelto',
    description:
      'ক্যারিয়ার গাইড — পেশা বেছে নেওয়া, দক্ষতার পথ, সরকারি–বেসরকারি–ফ্রিল্যান্সিংয়ের সৎ তুলনা। সাধারণ নির্দেশনা, কোনো অফিসিয়াল সিলেবাস নয়। Eduvelto।',
    crumb: 'ক্যারিয়ার গাইড',
    titleEn: 'Career Guide — Choosing a Profession | Eduvelto',
    descriptionEn:
      'Career guide — choosing a profession and skills, comparing government, private and freelancing work honestly. General guidance, not an official syllabus.',
    crumbEn: 'Career Guide',
  },
  '/opportunities/entrepreneurship': {
    title: 'উদ্যোক্তা গাইড — আইডিয়া যাচাই ও হিসাব রাখা | Eduvelto',
    description:
      'উদ্যোক্তা গাইড — আইডিয়া যাচাই, ছোট করে শুরু, লাভ-ক্ষতির হিসাব ও অনলাইনে সৎভাবে বিক্রি। সাধারণ নির্দেশনা, আয়ের কোনো প্রতিশ্রুতি নয়। Eduvelto।',
    crumb: 'উদ্যোক্তা গাইড',
    titleEn: 'Entrepreneurship Guide — Ideas & Accounts | Eduvelto',
    descriptionEn:
      'Entrepreneurship guide — validating an idea, starting small, tracking profit and loss, and selling honestly online. General guidance, no promise of income.',
    crumbEn: 'Entrepreneurship Guide',
  },
  '/opportunities/income': {
    title: 'বৈধ অনলাইন আয় — বাস্তব পথ ও প্রতারণা চেনা | Eduvelto',
    description:
      'বৈধ অনলাইন আয় — ফ্রিল্যান্সিং, ডিজিটাল পণ্য, কনটেন্ট ও অ্যাফিলিয়েটের বাস্তব চিত্র, প্রতারণা চেনার উপায় ও শুরুর ধাপ। আয়ের কোনো প্রতিশ্রুতি নয়। Eduvelto।',
    crumb: 'বৈধ অনলাইন আয়',
    titleEn: 'Legitimate Online Income — Real Paths & Scams | Eduvelto',
    descriptionEn:
      'Legitimate online income — freelancing, digital products, content and affiliate work, how to spot scams, and the first steps. No promise of income.',
    crumbEn: 'Legitimate Online Income',
  },
  '/jobs/calendar': {
    title: 'চাকরির ক্যালেন্ডার — বিজ্ঞপ্তি ও পরীক্ষার তারিখ | Eduvelto',
    description:
      'যাচাইকৃত বিজ্ঞপ্তি ও মক পরীক্ষার তারিখের ক্যালেন্ডার — নিশ্চিত তারিখ এলে এখানে দেখাবে; অনুমান করা তারিখ কখনো দেখানো হয় না। Eduvelto।',
    crumb: 'ক্যালেন্ডার',
    titleEn: 'Job Calendar — Circular & Exam Dates | Eduvelto',
    descriptionEn:
      'Calendar of verified circular and mock-exam dates — confirmed dates appear here when they arrive; estimated dates are never shown. Eduvelto.',
    crumbEn: 'Calendar',
  },
  // Added 24 Nov 2026 (homepage redesign): the three Step 16 job
  // guides are real public pages on main, so they join the sitemap.
  '/jobs/viva': {
    title: 'ভাইভা প্রস্তুতি — চাকরির ভাইভার নির্দেশিকা | Eduvelto',
    description:
      'চাকরির ভাইভা প্রস্তুতির নির্দেশিকা — সাধারণ প্রশ্ন, নিজের পরিচয়, শরীরী ভাষা ও ভাইভার দিনের চেকলিস্ট। সাধারণ নির্দেশনা, কোনো চাকরির নিশ্চয়তা নয়। Eduvelto।',
    crumb: 'ভাইভা প্রস্তুতি',
    titleEn: 'Viva Preparation — Job Viva Guide | Eduvelto',
    descriptionEn:
      'Guide to job viva preparation — common questions, introducing yourself, body language and a checklist for viva day. General guidance, no job guarantee.',
    crumbEn: 'Viva Preparation',
  },
  '/jobs/career': {
    title: 'ক্যারিয়ার পরিকল্পনা — চাকরির পথ বেছে নেওয়া | Eduvelto',
    description:
      'ক্যারিয়ার পরিকল্পনা — পেশা বেছে নেওয়া, দক্ষতার পথ, সরকারি–বেসরকারি–ফ্রিল্যান্সিংয়ের সৎ তুলনা। সাধারণ নির্দেশনা, কোনো অফিসিয়াল সিলেবাস নয়। Eduvelto।',
    crumb: 'ক্যারিয়ার গাইড',
    titleEn: 'Career Planning — Choosing Your Job Path | Eduvelto',
    descriptionEn:
      'Career planning — choosing a profession and skills, comparing government, private and freelancing work honestly. General guidance, not an official syllabus.',
    crumbEn: 'Career Guide',
  },
  '/jobs/cv': {
    title: 'সিভি লেখা — চাকরির সিভির নির্দেশিকা | Eduvelto',
    description:
      'চাকরির সিভি লেখার নির্দেশিকা — কী লিখবেন, কী লিখবেন না, নমুনা কাঠামো। সাধারণ নির্দেশনা। Eduvelto।',
    crumb: 'সিভি লেখা',
    titleEn: 'Writing a CV — Job CV Guide | Eduvelto',
    descriptionEn:
      'Guide to writing a job CV — what to write, what not to write, and a sample structure. General guidance; Eduvelto.',
    crumbEn: 'Writing a CV',
  },
  // Phase 3 (29 Nov 2026): Job mock + bundle pages — real pages with
  // verified questions only; the no-verified-questions exams say so
  // honestly on the page, so their descriptions say so too.
  '/jobs/recent-repeated': {
    title: 'সাম্প্রতিক ও বহুল পুনরাবৃত্ত প্রশ্ন | Eduvelto',
    description:
      'বিসিএস ইংরেজি ব্যাচ ১ ও ৪৬তম বিসিএস প্রিলিমিনারি PYQ, উত্তর ও ব্যাখ্যাসহ, বিষয় অনুযায়ী। সম্পূর্ণ ফ্রি।',
    crumb: 'সাম্প্রতিক ও বহুল পুনরাবৃত্ত',
    titleEn: 'Recent & Most Repeated Questions | Eduvelto',
    descriptionEn:
      'BCS English Batch 1 and 46th BCS Preliminary PYQs, with answers and explanations, by topic. Completely free.',
    crumbEn: 'Recent & Most Repeated',
  },
  '/jobs/practice-drafts': {
    title: 'চাকরি পরীক্ষার অনুশীলন প্রশ্ন | Eduvelto',
    description:
      'বিসিএস, ব্যাংক, প্রাথমিক শিক্ষক, এনটিআরসিএসহ অনুশীলন প্রশ্ন — উত্তর ও ব্যাখ্যাসহ, বিষয় অনুযায়ী। সম্পূর্ণ ফ্রি, লগইন ছাড়া অনুশীলন করুন।',
    crumb: 'অনুশীলন প্রশ্ন',
    titleEn: 'Job Exam Practice Questions | Eduvelto',
    descriptionEn:
      'Practice questions for BCS, Bank, Primary Teacher, NTRCA and more — with answers and explanations, by subject. Completely free, practise without login.',
    crumbEn: 'Practice Questions',
  },
  '/jobs/syllabus-mock': {
    title: 'সিলেবাসভিত্তিক মক পরীক্ষা — চাকরি প্রস্তুতি | Eduvelto',
    description:
      'সিলেবাসভিত্তিক মক পরীক্ষা — BCS, ব্যাংক, প্রাথমিক শিক্ষক ও NTRCA। যে পরীক্ষায় প্রশ্ন নেই, সেখানে কভারেজ সত্যভাবে দেখানো হয়।',
    crumb: 'সিলেবাসভিত্তিক মক',
    titleEn: 'Syllabus-Based Mock Exams — Job Preparation | Eduvelto',
    descriptionEn:
      'Syllabus-based mock exams — BCS, Bank, Primary Teacher and NTRCA. Exams with no questions yet show their coverage honestly.',
    crumbEn: 'Syllabus-Based Mocks',
  },
  '/jobs/syllabus-mock/bcs': {
    title: 'BCS প্রিলিমিনারি মক পরীক্ষা — বিষয়ভিত্তিক মক | Eduvelto',
    description:
      'BCS প্রিলিমিনারি বিষয়ভিত্তিক মক — ২০০ নম্বর, ১২০ মিনিট, নেগেটিভ −০.৫০। পূর্ণাঙ্গ মকের ঘাটতি পাতায় সত্যভাবে দেখানো হয়।',
    crumb: 'BCS মক',
    titleEn: 'BCS Preliminary Mock Exams — Section Mocks | Eduvelto',
    descriptionEn:
      'BCS Preliminary section mocks — 200 marks, 120 minutes, negative marking −0.50. The full-mock shortfall is shown honestly on the page.',
    crumbEn: 'BCS Mocks',
  },
  '/jobs/syllabus-mock/bank': {
    title: 'ব্যাংক নিয়োগ মক পরীক্ষা — সম্মিলিত ব্যাংক | Eduvelto',
    description:
      'সম্মিলিত ব্যাংক নিয়োগ মক — ১০০ নম্বর, ৬০ মিনিট, নেগেটিভ −০.২৫। বিষয়ভিত্তিক কভারেজ পাতায় স্পষ্টভাবে দেখানো হয়।',
    crumb: 'ব্যাংক মক',
    titleEn: 'Bank Recruitment Mock Exams — Combined Bank | Eduvelto',
    descriptionEn:
      'Combined bank recruitment mocks — 100 marks, 60 minutes, negative marking −0.25. Subject-wise coverage is shown clearly on the page.',
    crumbEn: 'Bank Mocks',
  },
  '/jobs/syllabus-mock/primary-teacher': {
    title: 'প্রাথমিক শিক্ষক নিয়োগ মক পরীক্ষা — DPE | Eduvelto',
    description:
      'প্রাথমিক সহকারী শিক্ষক নিয়োগ মক — ৯০ নম্বর, ৯০ মিনিট, নেগেটিভ −০.২৫ (DPE নিয়োগবিধি ২০২৫)। বিষয়ভিত্তিক কভারেজ পাতায় স্পষ্টভাবে দেখানো হয়।',
    crumb: 'প্রাথমিক শিক্ষক মক',
    titleEn: 'Primary Teacher Recruitment Mock Exams — DPE | Eduvelto',
    descriptionEn:
      'Primary Assistant Teacher recruitment mocks — 90 marks, 90 minutes, negative marking −0.25 (DPE Recruitment Rules 2025). Subject-wise coverage is shown clearly on the page.',
    crumbEn: 'Primary Teacher Mocks',
  },
  '/jobs/syllabus-mock/ntrca': {
    title: 'NTRCA মক পরীক্ষা — ১৮তম শিক্ষক নিবন্ধন | Eduvelto',
    description:
      'NTRCA ১৮তম শিক্ষক নিবন্ধন মক — ১০০ নম্বর, ৬০ মিনিট, নেগেটিভ −০.২৫। বিষয়ভিত্তিক কভারেজ পাতায় স্পষ্টভাবে দেখানো হয়।',
    crumb: 'NTRCA মক',
    titleEn: 'NTRCA Mock Exams — 18th Teacher Registration | Eduvelto',
    descriptionEn:
      'NTRCA 18th teacher registration mocks — 100 marks, 60 minutes, negative marking −0.25. Subject-wise coverage is shown clearly on the page.',
    crumbEn: 'NTRCA Mocks',
  },
  // Worker 4 job UX/SEO audit (23 Dec 2026): the model-test hub is
  // a real public page (linked from analysis/dashboard) but
  // resolved to the noindex HOME fallback. Zero model tests are
  // published, so it stays noindex, follow (isNoindexJobThinPath)
  // and out of the sitemap until a test is published — the entry
  // only gives it its own title/meta/self-canonical.
  '/jobs/model-test': {
    title: 'মডেল টেস্ট — চাকরি প্রস্তুতি | Eduvelto',
    description:
      'চাকরি পরীক্ষার মডেল টেস্ট — অনুশীলন, পূর্বাভাস নয়। প্রকাশিত টেস্ট এলে এখানে আসবে; এখনো কোনো মডেল টেস্ট প্রকাশিত হয়নি। Eduvelto।',
    crumb: 'মডেল টেস্ট',
    titleEn: 'Model Tests — Job Preparation | Eduvelto',
    descriptionEn:
      'Model tests for job exams — practice, not prediction. Published tests will appear here; no model test is published yet. Eduvelto.',
    crumbEn: 'Model Tests',
  },
  '/install': {
    title: 'Eduvelto অ্যাপ ইনস্টল করুন — ফোনে পড়ুন | Eduvelto',
    description:
      'Eduvelto অ্যাপ ইনস্টল ও আপডেট করুন — ফোনের হোম স্ক্রিন থেকে সরাসরি পড়ুন। অনলাইন-ভিত্তিক; অফলাইন পড়া সমর্থিত নয়। Eduvelto — সম্পূর্ণ ফ্রি।',
    crumb: 'অ্যাপ ইনস্টল',
    titleEn: 'Install the Eduvelto App — Study on Your Phone | Eduvelto',
    descriptionEn:
      'Install and update the Eduvelto app — study straight from your phone home screen. Online-based; offline study is not supported. Eduvelto — completely free.',
    crumbEn: 'Install App',
  },
  '/admissions': {
    title: 'ভর্তি প্রস্তুতি — বিশ্ববিদ্যালয় ভর্তি | Eduvelto',
    description:
      'বিশ্ববিদ্যালয় ভর্তি প্রস্তুতির কাঠামো — জাতীয় বিশ্ববিদ্যালয় অনার্সসহ ধরন ও সিলেবাস। ভর্তি পরীক্ষার প্রশ্নের ধরন, নম্বর বণ্টন ও সময় এখানে দেখা যাবে।',
    crumb: 'ভর্তি প্রস্তুতি',
    titleEn: 'Admission Preparation — University Admission | Eduvelto',
    descriptionEn:
      'University admission preparation — patterns and syllabuses, including National University honours. Question patterns, marks and timing. Free on Eduvelto.',
    crumbEn: 'Admission Preparation',
  },
  '/admissions/practice-drafts': {
    title: 'ভর্তি পরীক্ষার অনুশীলন প্রশ্ন | Eduvelto',
    description:
      'ঢাকা, চট্টগ্রাম, রাজশাহী, জাহাঙ্গীরনগর, গুচ্ছ, মেডিকেল ও প্রকৌশল ভর্তি পরীক্ষার অনুশীলন প্রশ্ন — উত্তর ও ব্যাখ্যাসহ, বিষয় অনুযায়ী। সম্পূর্ণ ফ্রি, লগইন ছাড়া অনুশীলন করুন।',
    crumb: 'অনুশীলন প্রশ্ন',
    titleEn: 'Admission Practice Questions | Eduvelto',
    descriptionEn:
      'Practice questions for DU, CU, RU, JU, GST, Medical and Engineering admission tests — with answers and explanations, by subject. Completely free, practise without login.',
    crumbEn: 'Practice Questions',
  },
  '/admissions/national-university': {
    title: 'জাতীয় বিশ্ববিদ্যালয় ভর্তি — অনার্স ১ম বর্ষ | Eduvelto',
    description:
      'জাতীয় বিশ্ববিদ্যালয় অনার্স ১ম বর্ষ ভর্তি — ১০০ MCQ, ১ ঘণ্টা, নেগেটিভ মার্কিং নেই। বাংলা, ইংরেজি ও সাধারণ জ্ঞান থেকে প্রশ্ন আসে।',
    crumb: 'জাতীয় বিশ্ববিদ্যালয়',
    titleEn: 'National University Admission — Honours 1st Year | Eduvelto',
    descriptionEn:
      'National University Honours admission: 100 MCQ, 1 hour, no negative marking. Bangla, English and General Knowledge questions.',
    crumbEn: 'National University',
  },
  '/admissions/national-university/humanities': {
    title: 'মানবিক শাখা — জাতীয় বিশ্ববিদ্যালয় ভর্তি | Eduvelto',
    description:
      'জাতীয় বিশ্ববিদ্যালয় ভর্তির মানবিক শাখা — বাংলা, ইংরেজি ও মানবিক সিলেবাস।',
    crumb: 'মানবিক শাখা',
    titleEn: 'Humanities — National University Admission | Eduvelto',
    descriptionEn:
      'Humanities group — National University admission: Bangla, English, General Knowledge and the Humanities syllabus.',
    crumbEn: 'Humanities Group',
  },
  '/admissions/national-university/science': {
    title: 'বিজ্ঞান শাখা — জাতীয় বিশ্ববিদ্যালয় ভর্তি | Eduvelto',
    description:
      'জাতীয় বিশ্ববিদ্যালয় ভর্তির বিজ্ঞান শাখা — বাংলা, ইংরেজি ও বিজ্ঞান সিলেবাস।',
    crumb: 'বিজ্ঞান শাখা',
    titleEn: 'Science — National University Admission | Eduvelto',
    descriptionEn:
      'Science group — National University admission: Bangla, English, General Knowledge and the Science syllabus.',
    crumbEn: 'Science Group',
  },
  '/admissions/national-university/business': {
    title: 'ব্যবসায় শিক্ষা — জাতীয় বিশ্ববিদ্যালয় ভর্তি | Eduvelto',
    description:
      'জাতীয় বিশ্ববিদ্যালয় ভর্তির ব্যবসায় শিক্ষা শাখা — বাংলা, ইংরেজি ও ব্যবসায় সিলেবাস।',
    crumb: 'ব্যবসায় শিক্ষা শাখা',
    titleEn: 'Business Studies — National University Admission | Eduvelto',
    descriptionEn:
      'Business Studies group — National University admission: Bangla, English, General Knowledge and the Business syllabus.',
    crumbEn: 'Business Studies Group',
  },
  // Phase 3 (29 Nov 2026): Admission unit pages — structure + syllabus
  // + honest verified-question coverage. Patterns are shown as the
  // official circular states them; where the pattern is not yet
  // wired into the engine, the page says so, so the descriptions
  // here assert no specific marks.
  '/admissions/du/ka': {
    title: 'ঢাকা বিশ্ববিদ্যালয় ক ইউনিট — বিজ্ঞান ভর্তি | Eduvelto',
    description:
      'ঢাকা বিশ্ববিদ্যালয় ক ইউনিট (বিজ্ঞান) ভর্তি প্রস্তুতির কাঠামো — সিলেবাস, প্রশ্নের ধরন ও প্রশ্নের অবস্থা সত্যভাবে দেখানো হয়।',
    crumb: 'ঢাবি ক ইউনিট',
    titleEn: 'Dhaka University Ka Unit — Science Admission | Eduvelto',
    descriptionEn:
      'Dhaka University Ka Unit (Science) admission preparation — syllabus, question pattern and verified-question coverage, shown honestly.',
    crumbEn: 'DU Ka Unit',
  },
  '/admissions/du/kha': {
    title: 'ঢাকা বিশ্ববিদ্যালয় খ ইউনিট — মানবিক ভর্তি | Eduvelto',
    description:
      'ঢাকা বিশ্ববিদ্যালয় খ ইউনিট (মানবিক) ভর্তি প্রস্তুতির কাঠামো — সিলেবাস, প্রশ্নের ধরন ও প্রশ্নের অবস্থা সত্যভাবে দেখানো হয়।',
    crumb: 'ঢাবি খ ইউনিট',
    titleEn: 'Dhaka University Kha Unit — Arts Admission | Eduvelto',
    descriptionEn:
      'Dhaka University Kha Unit (Arts) admission preparation — syllabus, question pattern and verified-question coverage, shown honestly.',
    crumbEn: 'DU Kha Unit',
  },
  '/admissions/du/ga': {
    title: 'ঢাকা বিশ্ববিদ্যালয় গ ইউনিট — ব্যবসায় ভর্তি | Eduvelto',
    description:
      'ঢাকা বিশ্ববিদ্যালয় গ ইউনিট (ব্যবসায় শিক্ষা) ভর্তি প্রস্তুতির কাঠামো — সিলেবাস, প্রশ্নের ধরন ও প্রশ্নের অবস্থা সত্যভাবে দেখানো হয়।',
    crumb: 'ঢাবি গ ইউনিট',
    titleEn: 'Dhaka University Ga Unit — Business Admission | Eduvelto',
    descriptionEn:
      'Dhaka University Ga Unit (Business Studies) admission preparation — syllabus, question pattern and verified-question coverage, shown honestly.',
    crumbEn: 'DU Ga Unit',
  },
  '/admissions/medical/mbbs': {
    title: 'মেডিকেল ভর্তি MBBS — মেডিকেল ও ডেন্টাল | Eduvelto',
    description:
      'মেডিকেল ভর্তি MBBS প্রস্তুতির কাঠামো — সিলেবাস, প্রশ্নের ধরন ও প্রশ্নের অবস্থা সত্যভাবে দেখানো হয়।',
    crumb: 'MBBS ভর্তি',
    titleEn: 'Medical Admission MBBS — Medical & Dental | Eduvelto',
    descriptionEn:
      'Medical admission MBBS preparation — syllabus, question pattern and verified-question coverage, shown honestly.',
    crumbEn: 'MBBS Admission',
  },
  '/admissions/medical/bds': {
    title: 'ডেন্টাল ভর্তি BDS — মেডিকেল ও ডেন্টাল | Eduvelto',
    description:
      'ডেন্টাল ভর্তি BDS প্রস্তুতির কাঠামো — সিলেবাস, প্রশ্নের ধরন ও প্রশ্নের অবস্থা সত্যভাবে দেখানো হয়।',
    crumb: 'BDS ভর্তি',
    titleEn: 'Dental Admission BDS — Medical & Dental | Eduvelto',
    descriptionEn:
      'Dental admission BDS preparation — syllabus, question pattern and verified-question coverage, shown honestly.',
    crumbEn: 'BDS Admission',
  },
  '/admissions/nursing/bsc': {
    title: 'নার্সিং ভর্তি বিএসসি — নার্সিং ও মিডওয়াইফারি | Eduvelto',
    description:
      'বিএসসি ইন নার্সিং ভর্তি পরীক্ষার যাচাইকৃত ধরন — BNMC ২০২৫-২৬ সার্কুলার অনুযায়ী ১০০ MCQ, ৭৫ মিনিট, নম্বর-বণ্টন, যোগ্যতা ও অনুশীলন মক।',
    crumb: 'বিএসসি নার্সিং ভর্তি',
    titleEn: 'Nursing Admission BSc — Nursing & Midwifery | Eduvelto',
    descriptionEn:
      'BSc in Nursing admission test — verified pattern per the BNMC 2025-26 circular: 100 MCQs, 75 minutes, marks, eligibility and practice mock.',
    crumbEn: 'BSc Nursing Admission',
  },
  '/admissions/nursing/diploma': {
    title: 'নার্সিং ভর্তি ডিপ্লোমা — নার্সিং ও মিডওয়াইফারি | Eduvelto',
    description:
      'ডিপ্লোমা ইন নার্সিং ও মিডওয়াইফারি ভর্তি পরীক্ষার যাচাইকৃত ধরন — BNMC ২০২৫-২৬ সার্কুলার অনুযায়ী ১০০ MCQ, ৭৫ মিনিট, নম্বর-বণ্টন, যোগ্যতা ও অনুশীলন মক।',
    crumb: 'ডিপ্লোমা নার্সিং ভর্তি',
    titleEn: 'Nursing Admission Diploma — Nursing & Midwifery | Eduvelto',
    descriptionEn:
      'Diploma in Nursing & Midwifery admission test — verified pattern per the BNMC 2025-26 circular: 100 MCQs, 75 minutes, marks, eligibility and practice mock.',
    crumbEn: 'Diploma Nursing Admission',
  },
  '/admissions/nursing/mock': {
    title: 'নার্সিং অনুশীলন মক — BNMC ধরন অনুযায়ী | Eduvelto',
    description:
      'নার্সিং ভর্তি অনুশীলন মক — বিএসসি ও ডিপ্লোমা, ৫০ প্রশ্ন, অফিসিয়াল অনুপাতে। উত্তর ও ব্যাখ্যাসহ অনুশীলন করুন।',
    crumb: 'নার্সিং মক',
    titleEn: 'Nursing Practice Mock — Per the BNMC Pattern | Eduvelto',
    descriptionEn:
      'Nursing admission practice mock — BSc and Diploma, 50 questions in the official proportions. Practise with answers and explanations.',
    crumbEn: 'Nursing Mock',
  },
  '/admissions/engineering/buet': {
    title: 'বুয়েট ভর্তি — প্রকৌশল ভর্তি | Eduvelto',
    description:
      'বুয়েট ভর্তি প্রস্তুতির কাঠামো — সিলেবাস, প্রশ্নের ধরন ও প্রশ্নের অবস্থা সত্যভাবে দেখানো হয়।',
    crumb: 'বুয়েট ভর্তি',
    titleEn: 'BUET Admission — Engineering Admission | Eduvelto',
    descriptionEn:
      'BUET admission preparation — syllabus, question pattern and verified-question coverage, shown honestly.',
    crumbEn: 'BUET Admission',
  },
  '/admissions/engineering/ruet': {
    title: 'RUET ভর্তি — রাজশাহী প্রকৌশল | Eduvelto',
    description:
      'RUET ভর্তি পরীক্ষা ২০২৫–২৬ — ৪০০ নম্বরের MCQ, গণিত/পদার্থবিজ্ঞান/রসায়ন ১২০ করে, ইংরেজি ৪০; অফিসিয়াল সার্কুলার অনুযায়ী যাচাইকৃত ধরন।',
    crumb: 'RUET ভর্তি',
    titleEn: 'RUET Admission — Rajshahi Engineering | Eduvelto',
    descriptionEn:
      'RUET admission test 2025–26 — 400-mark MCQ, Mathematics/Physics/Chemistry 120 each, English 40; pattern verified against the official circular.',
    crumbEn: 'RUET Admission',
  },
  '/admissions/engineering/cuet': {
    title: 'CUET ভর্তি — চট্টগ্রাম প্রকৌশল | Eduvelto',
    description:
      'CUET ভর্তি পরীক্ষা ২০২৫–২৬ — ৫০০ নম্বরের MCQ, গণিত/পদার্থবিজ্ঞান/রসায়ন ১৫০ করে, ইংরেজি ৫০; অফিসিয়াল সার্কুলার অনুযায়ী যাচাইকৃত ধরন।',
    crumb: 'CUET ভর্তি',
    titleEn: 'CUET Admission — Chittagong Engineering | Eduvelto',
    descriptionEn:
      'CUET admission test 2025–26 — 500-mark MCQ, Mathematics/Physics/Chemistry 150 each, English 50; pattern verified against the official circular.',
    crumbEn: 'CUET Admission',
  },
  '/admissions/engineering/kuet': {
    title: 'KUET ভর্তি — খুলনা প্রকৌশল | Eduvelto',
    description:
      'KUET ভর্তি পরীক্ষা ২০২৫–২৬ — ৫০০ নম্বরের MCQ, গণিত/পদার্থবিজ্ঞান/রসায়ন ১৫০ করে, ইংরেজি ৫০; অফিসিয়াল সার্কুলার অনুযায়ী যাচাইকৃত ধরন।',
    crumb: 'KUET ভর্তি',
    titleEn: 'KUET Admission — Khulna Engineering | Eduvelto',
    descriptionEn:
      'KUET admission test 2025–26 — 500-mark MCQ, Mathematics/Physics/Chemistry 150 each, English 50; pattern verified against the official circular.',
    crumbEn: 'KUET Admission',
  },
  '/admissions/engineering/ckruet': {
    title: 'CKRUET ভর্তি পরীক্ষা বন্ধ — RUET, CUET, KUET আলাদা পরীক্ষা | Eduvelto',
    description:
      'CKRUET সম্মিলিত ভর্তি পরীক্ষা ২০২৫–২৬ থেকে আর হয় না — RUET, CUET ও KUET এখন আলাদা পরীক্ষা নেয়। তিনটি পাতার লিংক এখানে।',
    crumb: 'CKRUET ভর্তি',
    titleEn: 'CKRUET Admission Test Discontinued — RUET, CUET, KUET Hold Separate Tests | Eduvelto',
    descriptionEn:
      'The combined CKRUET admission test no longer runs from 2025–26 — RUET, CUET and KUET now hold separate tests. Links to all three pages are here.',
    crumbEn: 'CKRUET Admission',
  },
  '/admissions/gst/a': {
    title: 'GST গুচ্ছ A ইউনিট — বিজ্ঞান ভর্তি | Eduvelto',
    description:
      'GST গুচ্ছ A ইউনিট (বিজ্ঞান) ভর্তি প্রস্তুতির কাঠামো — সিলেবাস, প্রশ্নের ধরন ও প্রশ্নের অবস্থা সত্যভাবে দেখানো হয়।',
    crumb: 'GST A ইউনিট',
    titleEn: 'GST Cluster A Unit — Science Admission | Eduvelto',
    descriptionEn:
      'GST cluster A Unit (Science) admission preparation — syllabus, question pattern and verified-question coverage, shown honestly.',
    crumbEn: 'GST A Unit',
  },
  '/admissions/gst/b': {
    title: 'GST গুচ্ছ B ইউনিট — মানবিক ভর্তি | Eduvelto',
    description:
      'GST গুচ্ছ B ইউনিট (মানবিক) ভর্তি প্রস্তুতির কাঠামো — সিলেবাস, প্রশ্নের ধরন ও প্রশ্নের অবস্থা সত্যভাবে দেখানো হয়।',
    crumb: 'GST B ইউনিট',
    titleEn: 'GST Cluster B Unit — Arts Admission | Eduvelto',
    descriptionEn:
      'GST cluster B Unit (Arts) admission preparation — syllabus, question pattern and verified-question coverage, shown honestly.',
    crumbEn: 'GST B Unit',
  },
  '/admissions/gst/c': {
    title: 'GST গুচ্ছ C ইউনিট — ব্যবসায় ভর্তি | Eduvelto',
    description:
      'GST গুচ্ছ C ইউনিট (ব্যবসায় শিক্ষা) ভর্তি প্রস্তুতির কাঠামো — সিলেবাস, প্রশ্নের ধরন ও প্রশ্নের অবস্থা সত্যভাবে দেখানো হয়।',
    crumb: 'GST C ইউনিট',
    titleEn: 'GST Cluster C Unit — Business Admission | Eduvelto',
    descriptionEn:
      'GST cluster C Unit (Business Studies) admission preparation — syllabus, question pattern and verified-question coverage, shown honestly.',
    crumbEn: 'GST C Unit',
  },
  '/admissions/agriculture/agriculture': {
    title: 'কৃষি গুচ্ছ ভর্তি — কৃষি বিশ্ববিদ্যালয় | Eduvelto',
    description:
      'কৃষি গুচ্ছ ভর্তি প্রস্তুতির কাঠামো — সিলেবাস, প্রশ্নের ধরন ও প্রশ্নের অবস্থা সত্যভাবে দেখানো হয়।',
    crumb: 'কৃষি গুচ্ছ ভর্তি',
    titleEn: 'Agriculture Cluster Admission — Agricultural Universities | Eduvelto',
    descriptionEn:
      'Agriculture cluster admission preparation — syllabus, question pattern and verified-question coverage, shown honestly.',
    crumbEn: 'Agriculture Cluster',
  },
  '/library': {
    title: 'ডিজিটাল লাইব্রেরি — বিনামূল্যে বই ও প্রশ্নব্যাংক | Eduvelto',
    description:
      'Eduvelto ডিজিটাল লাইব্রেরি — শ্রেণি ও বিষয়ভিত্তিক বই, পাঠ ও প্রশ্নোত্তর — সম্পূর্ণ বিনামূল্যে।',
    crumb: 'লাইব্রেরি',
    titleEn: 'Digital Library — Free Books & Question Bank | Eduvelto',
    descriptionEn: 'The Eduvelto digital library — books, lessons and Q&A by class and subject — completely free.',
    crumbEn: 'Library',
  },
  // Phase 1 (25 Nov 2026): /books is the canonical library hub
  // (book pages canonicalise to /books/:id; /library renders the
  // same page as an alias). /books carries its OWN title/description
  // (26 Nov 2026, Day 1 audit fix): it must differ from /library's
  // — the sitemap lists both, and titles must be unique per URL.
  '/books': {
    title: 'সব বই — ডিজিটাল লাইব্রেরি | Eduvelto',
    description:
      'Eduvelto ডিজিটাল লাইব্রেরি — সব বই এক জায়গায়: শ্রেণি ও বিষয়ভিত্তিক বই, পাঠ ও প্রশ্নোত্তর — সম্পূর্ণ বিনামূল্যে।',
    crumb: 'লাইব্রেরি',
    titleEn: 'All Books — Digital Library | Eduvelto',
    descriptionEn: 'The Eduvelto digital library — all books in one place: books, lessons and Q&A by class and subject — completely free.',
    crumbEn: 'Library',
  },
  '/class': {
    title: 'শ্রেণিভিত্তিক পড়াশোনা — বই, পাঠ ও পরীক্ষা | Eduvelto',
    description:
      'শ্রেণি অনুযায়ী বই, পাঠ ও MCQ পরীক্ষা — সম্পূর্ণ বিনামূল্যে। Eduvelto — বাংলাদেশের ফ্রি শিক্ষা প্ল্যাটফর্ম।',
    crumb: 'শ্রেণি',
    titleEn: 'Study by Class — Books, Lessons & Exams | Eduvelto',
    descriptionEn:
      'Books, lessons and MCQ exams by class — completely free. Eduvelto — the free education platform of Bangladesh.',
    crumbEn: 'Classes',
  },
  // Class level pages (23 Nov 2026, feature/seo-50-100-pages). Slugs
  // and names mirror CLASS_LEVELS in lib/classLevels.ts (cross-checked
  // by unit test). HONESTY: Class 6–8 now HAS books in the library
  // (12 Class 8 books, imported Dec 2026) — its description says so;
  // Classes 6–7 still have no books.
  '/class/class-6-8': {
    title: 'শ্রেণি ৬–৮ — নিম্ন মাধ্যমিক | Eduvelto',
    description:
      'শ্রেণি ৬–৮ (নিম্ন মাধ্যমিক) — ৮ম শ্রেণির বই, পাঠ ও পরীক্ষার প্রস্তুতি। Eduvelto — বাংলাদেশের ফ্রি শিক্ষা প্ল্যাটফর্ম।',
    crumb: 'শ্রেণি ৬–৮',
    titleEn: 'Classes 6–8 — Lower Secondary | Eduvelto',
    descriptionEn:
      'Classes 6–8 (Lower Secondary) — Class 8 books, lessons and exam preparation. Eduvelto — the free education platform of Bangladesh.',
    crumbEn: 'Classes 6–8',
  },
  '/class/class-9-10': {
    title: 'শ্রেণি ৯–১০ (SSC) — বই, পাঠ ও পরীক্ষা | Eduvelto',
    description:
      'শ্রেণি ৯–১০ (মাধ্যমিক, SSC) — শ্রেণিভিত্তিক বই, পাঠ ও MCQ পরীক্ষা — সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'শ্রেণি ৯–১০',
    titleEn: 'Classes 9–10 (SSC) — Books, Lessons & Exams | Eduvelto',
    descriptionEn: 'Classes 9–10 (Secondary, SSC) — class-wise books, lessons and MCQ exams — completely free. Eduvelto.',
    crumbEn: 'Classes 9–10',
  },
  '/class/hsc': {
    title: 'HSC — বই, পাঠ ও পরীক্ষা | Eduvelto',
    description:
      'HSC (উচ্চ মাধ্যমিক) — শ্রেণিভিত্তিক বই, পাঠ ও MCQ পরীক্ষা — সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'HSC',
    titleEn: 'HSC — Books, Lessons & Exams | Eduvelto',
    descriptionEn: 'HSC (Higher Secondary) — class-wise books, lessons and MCQ exams — completely free. Eduvelto.',
    crumbEn: 'HSC',
  },
  // Audit M12 (24 Nov 2026): Technical + Madrasa levels added —
  // 72 Technical books and 35 Madrasa books are live in the library.
  // No "MCQ পরীক্ষা" wording here: both levels have 0 MCQ quizzes
  // (Technical 144 written, Madrasa 70 written) — "পরীক্ষা" only.
  '/class/technical': {
    title: 'কারিগরি — বই, পাঠ ও পরীক্ষা | Eduvelto',
    description:
      'কারিগরি শিক্ষা — শ্রেণিভিত্তিক বই, পাঠ ও পরীক্ষা — সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'কারিগরি',
    titleEn: 'Technical — Books, Lessons & Exams | Eduvelto',
    descriptionEn:
      'Technical education — class-wise books, lessons and exams — completely free. Eduvelto.',
    crumbEn: 'Technical',
  },
  '/class/madrasa': {
    title: 'মাদ্রাসা — বই, পাঠ ও পরীক্ষা | Eduvelto',
    description:
      'মাদ্রাসা শিক্ষা — শ্রেণিভিত্তিক বই, পাঠ ও পরীক্ষা — সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'মাদ্রাসা',
    titleEn: 'Madrasa — Books, Lessons & Exams | Eduvelto',
    descriptionEn:
      'Madrasa education — class-wise books, lessons and exams — completely free. Eduvelto.',
    crumbEn: 'Madrasa',
  },
  '/about': {
    title: 'Eduvelto সম্পর্কে — বাংলাদেশের ফ্রি শিক্ষা প্ল্যাটফর্ম',
    description:
      'Eduvelto বাংলাদেশের শিক্ষার্থীদের জন্য একটি বিনামূল্যের ডিজিটাল শিক্ষা প্ল্যাটফর্ম — পাঠ, পরীক্ষা ও ডিজিটাল লাইব্রেরি এক জায়গায়।',
    crumb: 'আমাদের সম্পর্কে',
    titleEn: 'About Eduvelto — the Free Education Platform of Bangladesh',
    descriptionEn:
      'Eduvelto is a free digital education platform for the students of Bangladesh — lessons, exams and a digital library in one place.',
    crumbEn: 'About Us',
  },
  // Founder profile (Phase 2, 25 Nov 2026): SEO moved here from
  // FounderPage's client-side useSeo (title/description are that
  // owner-approved copy). The Bn description is trimmed to fit the
  // <=160-char search-result limit — the page copy is unchanged.
  // ogType 'profile' + founder-photo.jpg (was hardcoded in useSeo).
  '/founder': {
    title: 'আলী হাসান মোহাম্মদ মিজান — প্রতিষ্ঠাতা ও সিইও, Eduvelto',
    description:
      'আলী হাসান মোহাম্মদ মিজান Eduvelto-র প্রতিষ্ঠাতা ও সিইও — বাংলাদেশের শিক্ষার্থীদের জন্য বিনামূল্যের ডিজিটাল শিক্ষা প্ল্যাটফর্ম। ইংরেজি শিক্ষক ও অনার্স শিক্ষার্থী',
    crumb: 'প্রতিষ্ঠাতা',
    titleEn: 'Ali Hasan Mohammed Mizan — Founder & CEO, Eduvelto',
    descriptionEn:
      'Ali Hasan Mohammed Mizan is the Founder & CEO of Eduvelto, a free digital education platform from Bangladesh. English teacher, Honours student, and founder.',
    crumbEn: 'Founder',
    ogType: 'profile',
    ogImage: 'https://eduvelto.com/founder-photo.jpg',
  },
  '/contact': {
    title: 'যোগাযোগ — Eduvelto',
    description:
      'Eduvelto-র সঙ্গে যোগাযোগ করুন — ahmmizan23@gmail.com। বাংলাদেশের ফ্রি শিক্ষা প্ল্যাটফর্ম সম্পর্কে জানতে লিখুন।',
    crumb: 'যোগাযোগ',
    titleEn: 'Contact — Eduvelto',
    descriptionEn:
      'Contact Eduvelto — ahmmizan23@gmail.com. Write to learn more about the free education platform of Bangladesh.',
    crumbEn: 'Contact',
  },
  // Phase 3 (25 Nov 2026): /support is a real page now — the old
  // 301 to /bn/contact is replaced by the /bn/support route (see
  // langRouting.ts + firebase.json). The page invites voluntary
  // support for the 100% free site; it promises nothing in return.
  '/support': {
    title: 'Eduvelto-কে সহায়তা করুন — Eduvelto',
    description:
      'Eduvelto সম্পূর্ণ বিনামূল্যে — স্বেচ্ছায় সহায়তা করুন। বিকাশ/নগদে পাঠান, TrxID দিয়ে নাম লিখুন। আপনার সহায়তা ফ্রি শিক্ষা চালিয়ে যেতে সাহায্য করে।',
    crumb: 'সহায়তা করুন',
    titleEn: 'Support Eduvelto — Eduvelto',
    descriptionEn:
      'Eduvelto core learning is free — support it voluntarily. Send via bKash/Nagad and record your name with the TrxID. Your support keeps free education going.',
    crumbEn: 'Support',
  },
  // 7-day sprint, Day 6 (26 Nov 2026): /suggestions is a real page
  // now — the Suggestion PDF Store (see langRouting.ts +
  // firebase.json). Honest entry: the Ministries Recruitment
  // Suggestion PDF (৳149) is for sale since 5 Dec 2026 (owner
  // approved); other PDFs appear here only after verification.
  '/suggestions': {
    title: 'সাজেশন PDF — Eduvelto',
    description:
      'মন্ত্রণালয় নিয়োগ সাজেশন ও মডেল টেস্ট PDF — ৳১৪৯। বিকাশ/নগদে পেমেন্ট করে TrxID দিয়ে অর্ডার করুন।',
    crumb: 'সাজেশন PDF',
    titleEn: 'Suggestion PDFs — Eduvelto',
    descriptionEn:
      'Ministries recruitment suggestion & model test PDF with free sample. Buying from Bangladesh? Open the Bangla page for local payment.',
    crumbEn: 'Suggestion PDFs',
  },
  // Digital Store (owner order 29 Nov 2026, 06:32): paid digital
  // products sold in BDT — bKash/Nagad TrxID verify + download.
  // /digital-products 301-redirects here (see
  // functions/[[path]].js). Eduvelto's own tools and questions
  // stay free. Store SEO (5 Dec 2026, owner order 5 Dec 07:35 —
  // the sellable Job + Admission PDFs first): the meta leads with
  // the 20 sellable question banks (p10 Primary 720 + the 14 MCQ
  // banks + the 5 written banks, every one ৳150); the other 6
  // products run from ৳49. Prices as listed in lib/store.ts —
  // nothing invented, no verification label, no competitor name.
  '/store': {
    title: 'ডিজিটাল স্টোর — নিয়োগ নোট ও প্রশ্নব্যাংক ৳১৫০ | Eduvelto',
    description:
      'নিয়োগ নোট ও প্রশ্নব্যাংক ৳১৫০ — BRRI, LGED, ভূমি সার্ভেয়ার, দুদক, সাধারণ বীমা, বিয়াম, পুলিশ SI, ব্যাংক AD, বিসিএস। ফ্রি স্যাম্পলসহ, বিকাশ/নগদে PDF ডাউনলোড।',
    crumb: 'ডিজিটাল স্টোর',
    // English store copy carries no BDT price / local payment
    // names (23 Dec 2026 payment separation): USD checkout exists
    // only on selected products, so no single en price is honest.
    titleEn: 'Digital Store — Recruitment Notes | Eduvelto',
    descriptionEn:
      'Recruitment notes & question banks with free samples — BRRI, LGED, Land Surveyor, ACC, Sadharan Bima, BIAM, Police SI, Bank AD, BCS. Selected products in USD.',
    crumbEn: 'Digital Store',
  },
  // Medical last-minute note landing page (owner 14 Dec 2026): the
  // note's own link shows that note only — sample preview, exam
  // info and the same buy flow, without the whole store grid.
  // Kept on sale for next year's candidates (owner 22 Dec 2026),
  // with the original 18 Dec 2026 exam date stated honestly.
  '/store/medical-last-minute-note': {
    title: 'মেডিকেল ভর্তি শেষ মুহূর্তের নোট MBBS/BDS | Eduvelto',
    description:
      '১৮ ডিসেম্বর ২০২৬-এর MBBS/BDS পরীক্ষার জন্য তৈরি শেষ মুহূর্তের নোট, আগামী বছরের প্রস্তুতির জন্য রাখা — উত্তর-ব্যাখ্যাসহ বাছাই প্রশ্ন ও ফ্রি নমুনা।',
    crumb: 'মেডিকেল শেষ মুহূর্তের নোট',
    titleEn: 'Medical Admission Last-Minute Note MBBS/BDS | Eduvelto',
    descriptionEn:
      'Last-minute MBBS/BDS note made for the 18 Dec 2026 test, kept for next year’s preparation — selected questions with answers and a free sample.',
    crumbEn: 'Medical Last-Minute Note',
  },
  // Phase 2 (25 Nov 2026): canonical URL is /privacy-policy; the old
  // /privacy URL 301-redirects to it (see langRouting.ts).
  '/privacy-policy': {
    title: 'গোপনীয়তা নীতি — Eduvelto',
    description: 'Eduvelto-র গোপনীয়তা নীতি — কোন তথ্য সংগ্রহ হয়, AI সেবায় কী পাঠানো হয়, কুকি ও বিজ্ঞাপন কীভাবে কাজ করে এবং আপনার তথ্য মুছে ফেলার অধিকার সম্পর্কে জানুন।',
    crumb: 'গোপনীয়তা নীতি',
    titleEn: 'Privacy Policy — Eduvelto',
    descriptionEn: 'Eduvelto privacy policy — what data is collected, what is sent to AI services, how cookies and advertising work, and your right to have your data deleted.',
    crumbEn: 'Privacy Policy',
    // 5 Dec 2026 (locale-noindex build): real Spanish policy page
    // (PrivacyPage renders a full Spanish translation for lang=es).
    titleEs: 'Política de privacidad — Eduvelto',
    descriptionEs:
      'La política de privacidad de Eduvelto: cómo se usa su información.',
    crumbEs: 'Política de privacidad',
  },
  // Android app privacy policy (25 Dec 2026, Google Play listing).
  '/tools-app-privacy': {
    title: 'প্রাইভেসি পলিসি — Eduvelto Tools (Android অ্যাপ)',
    description: 'Eduvelto Tools Android অ্যাপের প্রাইভেসি পলিসি — অ্যাকাউন্ট ছাড়াই টুল, AI টুলে লেখা কীভাবে পাঠানো হয় এবং আপনার পছন্দ সম্পর্কে জানুন।',
    crumb: 'অ্যাপ প্রাইভেসি পলিসি',
    titleEn: 'Privacy Policy — Eduvelto Tools (Android app)',
    descriptionEn: 'Privacy policy for the Eduvelto Tools Android app — no account needed, how AI tool text is sent, and your choices.',
    crumbEn: 'App Privacy Policy',
  },
  // APPROVED by the owner 23 Nov 2026 06:57 ("onomoti dilam"), after a
  // full parent check of the text for mistakes (none found). /terms
  // joins the sitemap at merge time (added to sitemap.xml +
  // SITEMAP_URLS in the same commit).
  '/terms': {
    title: 'শর্তাবলী — Eduvelto',
    description:
      'Eduvelto-র শর্তাবলী — ফ্রি শিক্ষা প্ল্যাটফর্ম ও ডিজিটাল স্টোর ব্যবহারের নিয়ম, অ্যাকাউন্ট ও লগইন, পেমেন্ট এবং গোপনীয়তা সম্পর্কে জানুন।',
    crumb: 'শর্তাবলী',
    titleEn: 'Terms — Eduvelto',
    descriptionEn:
      'Eduvelto terms — the rules for using the free education platform and digital store: accounts, login, payments and privacy.',
    crumbEn: 'Terms',
  },
  // Trust pages (24 Nov 2026, brand-SEO wave 1, F-08): the four
  // policy pages Google expects — editorial policy, content
  // accuracy, certificate policy (which certificates Eduvelto
  // issues — quiz, Academy, Speak — and that none is a
  // government/academic credential) and disclaimer. Each has a
  // real page + footer link.
  '/editorial-policy': {
    title: 'সম্পাদকীয় নীতি | Eduvelto',
    description:
      'Eduvelto-র সম্পাদকীয় নীতি — পাঠ, প্রশ্ন ও খবর কীভাবে তৈরি হয়, কোন উৎস ব্যবহার হয়, AI কোথায় ব্যবহৃত হয় এবং ভুল সংশোধনের প্রক্রিয়া সম্পর্কে জানুন।',
    crumb: 'সম্পাদকীয় নীতি',
    titleEn: 'Editorial Policy | Eduvelto',
    descriptionEn:
      'Eduvelto editorial policy — how lessons, questions and news are prepared, which sources are used, where AI is used, and how errors are corrected.',
    crumbEn: 'Editorial Policy',
  },
  '/content-accuracy': {
    title: 'বিষয়বস্তুর নির্ভুলতা নীতি | Eduvelto',
    description:
      'Eduvelto-র তথ্য কতটা নির্ভরযোগ্য, "যাচাইকৃত" মানে কী এবং গুরুত্বপূর্ণ তারিখ ও ফি কোথায় যাচাই করবেন।',
    crumb: 'বিষয়বস্তুর নির্ভুলতা',
    titleEn: 'Content Accuracy Policy | Eduvelto',
    descriptionEn:
      'How reliable Eduvelto’s information is, what “verified” means, and where to check important dates and fees.',
    crumbEn: 'Content Accuracy',
  },
  '/certificate-policy': {
    title: 'সার্টিফিকেট নীতি | Eduvelto',
    description:
      'Eduvelto কোন কোন সার্টিফিকেট দেয় — কুইজ, ইংরেজি কোর্স ও Speak কোর্স-সমাপনী সার্টিফিকেট — এবং এর কোনোটিই সরকারি বা একাডেমিক সার্টিফিকেট নয়।',
    crumb: 'সার্টিফিকেট নীতি',
    titleEn: 'Certificate Policy | Eduvelto',
    descriptionEn:
      'Which certificates Eduvelto issues — quiz, English Course and Speak course-completion certificates — and that none is a government or academic credential.',
    crumbEn: 'Certificate Policy',
  },
  '/disclaimer': {
    title: 'দায়বর্জন | Eduvelto',
    description:
      'Eduvelto-র তথ্য শুধু শিক্ষামূলক — এটি পেশাদার পরামর্শ নয়। গুরুত্বপূর্ণ তথ্য অফিসিয়াল উৎস থেকে যাচাই করুন।',
    crumb: 'দায়বর্জন',
    titleEn: 'Disclaimer | Eduvelto',
    descriptionEn:
      'Eduvelto’s information is educational only — it is not professional advice. Verify important information against official sources.',
    crumbEn: 'Disclaimer',
  },
  // Mission (8 Dec 2026): the three missing static pages — copyright
  // policy, FAQ, accessibility statement. Each has a real page +
  // footer link, following the privacy-policy entry shape (bn/en only;
  // the drafts carry no Spanish translation).
  '/copyright-policy': {
    title: 'কপিরাইট নীতি | Eduvelto',
    description:
      'Eduvelto-র কনটেন্টের মালিকানা, স্টোরের PDF ব্যবহারের নিয়ম আর কপিরাইট সমস্যা জানানোর উপায়।',
    crumb: 'কপিরাইট নীতি',
    titleEn: 'Copyright Policy | Eduvelto',
    descriptionEn:
      'Who owns Eduvelto content, the rules for store PDFs, and how to report a copyright problem.',
    crumbEn: 'Copyright Policy',
  },
  '/faq': {
    title: 'সচরাচর প্রশ্ন | Eduvelto',
    description:
      'Eduvelto সম্পর্কে সবচেয়ে বেশি জিজ্ঞাসিত প্রশ্নের উত্তর — ফ্রি সুবিধা, প্রশ্নপত্র, স্টোর ও লাইব্রেরি।',
    crumb: 'সচরাচর প্রশ্ন',
    titleEn: 'Frequently Asked Questions | Eduvelto',
    descriptionEn:
      'Answers to the most-asked questions about Eduvelto — free features, question papers, store and library.',
    crumbEn: 'FAQ',
  },
  // Phase 3.1 (18 Dec 2026): BD government holidays 2026 — a real
  // content page (not a tool), bn+en, FAQPage schema from the same
  // shared items the page renders (lib/holidays2026.ts).
  '/holidays': {
    title: 'সরকারি ছুটির তালিকা ২০২৬ — আজকে কি সরকারি ছুটি? | Eduvelto',
    description:
      'বাংলাদেশ সরকারের ঘোষিত ২০২৬ সালের সরকারি ছুটির তালিকা — সাধারণ ছুটি ও নির্বাহী আদেশে ছুটি, আজ ছুটি কি না ও পরের ছুটি কবে।',
    crumb: 'সরকারি ছুটি ২০২৬',
    titleEn: 'Bangladesh Holidays 2026 — Is Today a Holiday? | Eduvelto',
    descriptionEn:
      'Bangladesh government holidays 2026 as announced — general holidays and holidays by executive order, whether today is a holiday and when the next one falls.',
    crumbEn: 'Holidays 2026',
  },
  '/creator': {
    title: 'ক্রিয়েটর হাব — থাম্বনেইল, কেস, শব্দ গণনা | Eduvelto',
    description:
      'ক্রিয়েটর হাব — YouTube থাম্বনেইল ডাউনলোড, কেস বদল, শব্দ গণনা আর ঘুমের চক্র এক পেজে, ট্যাবে ট্যাবে।',
    crumb: 'ক্রিয়েটর হাব',
    titleEn: 'Creator Hub — Thumbnail, Case, Word Count | Eduvelto',
    descriptionEn:
      'Creator Hub — YouTube thumbnail download, case converter, word counter and sleep cycle on one tabbed page.',
    crumbEn: 'Creator Hub',
  },
  '/accessibility': {
    title: 'অ্যাক্সেসিবিলিটি বিবৃতি | Eduvelto',
    description:
      'Eduvelto সাইটটি সবার ব্যবহারের জন্য কী করে, কী এখনো সীমিত, আর সমস্যা জানাবেন কীভাবে।',
    crumb: 'অ্যাক্সেসিবিলিটি',
    titleEn: 'Accessibility Statement | Eduvelto',
    descriptionEn:
      'What Eduvelto does to make the site usable for everyone, what is still limited, and how to report a problem.',
    crumbEn: 'Accessibility',
  },
  '/health': {
    title: 'স্বাস্থ্য — সচেতনতামূলক তথ্য | Eduvelto',
    description:
      'স্বাস্থ্য সচেতনতামূলক তথ্য — ঔষধ, রোগ ও হাসপাতালের তথ্য। Eduvelto।',
    crumb: 'স্বাস্থ্য',
    titleEn: 'Health — Awareness Information | Eduvelto',
    descriptionEn: 'Health awareness information — medicines, diseases and hospital information. Eduvelto.',
    crumbEn: 'Health',
  },
  '/health/medicines': {
    title: 'ঔষধ নির্দেশিকা — ব্যবহার ও সতর্কতা | Eduvelto',
    description:
      'সাধারণ ঔষধের ব্যবহার, ধরন, পার্শ্বপ্রতিক্রিয়া ও সতর্কতা — যাচাইকৃত উৎস থেকে; অযাচাইকৃত তথ্য আলাদাভাবে চিহ্নিত। এখানে কোনো ডোজ দেওয়া হয় না; ডোজ শুধু ডাক্তারের পরামর্শে।',
    crumb: 'ঔষধ নির্দেশিকা',
    titleEn: 'Medicine Guide — Uses, Side Effects & Warnings | Eduvelto',
    descriptionEn:
      'Uses, types, side effects and warnings for common medicines — from verified sources; unverified information is marked separately. No dosages are given here; dosages only on a doctor’s advice. Eduvelto.',
    crumbEn: 'Medicine Guide',
  },
  '/health/diseases': {
    title: 'রোগের তথ্য — লক্ষণ ও প্রতিরোধ | Eduvelto',
    description:
      'সাধারণ রোগের লক্ষণ, প্রতিরোধ ও কখন ডাক্তার দেখাবেন — সাধারণ তথ্য, রোগ নির্ণয় নয়। Eduvelto।',
    crumb: 'রোগের তথ্য',
    titleEn: 'Disease Information — Symptoms, Prevention & When to See a Doctor | Eduvelto',
    descriptionEn:
      'Symptoms, prevention and when to see a doctor for common diseases — general information, not a diagnosis. Eduvelto.',
    crumbEn: 'Disease Information',
  },
  '/health/doctors': {
    title: 'ডাক্তার নির্দেশিকা — যাচাইকৃত ডাক্তার | Eduvelto',
    description:
      'যাচাইকৃত ডাক্তারদের তালিকা — এখনো কেউ তালিকাভুক্ত হয়নি; ডাক্তার যাচাই হলে এখানে দেখা যাবে। যাচাই ছাড়া কেউ "ভেরিফায়েড" হিসেবে দেখানো হয় না। Eduvelto।',
    crumb: 'ডাক্তার নির্দেশিকা',
    titleEn: 'Doctor Directory — Verified Doctors | Eduvelto',
    descriptionEn:
      'List of verified doctors — nobody is listed yet; doctors will appear here once verified. Nobody is shown as “verified” without verification. Eduvelto.',
    crumbEn: 'Doctor Directory',
  },
  '/health/hospitals': {
    title: 'হাসপাতাল ও ফার্মেসি — তথ্য | Eduvelto',
    description:
      'হাসপাতাল ও ফার্মেসির তথ্য — ঠিকানা ও যোগাযোগ। Eduvelto।',
    crumb: 'হাসপাতাল ও ফার্মেসি',
    titleEn: 'Hospitals & Pharmacies — Information | Eduvelto',
    descriptionEn: 'Hospital and pharmacy information — addresses and contact details. Eduvelto.',
    crumbEn: 'Hospitals & Pharmacies',
  },
  // Everyday Life Services (§3C, 23 Nov 2026): public tools, no login.
  // Personal entries (budget, planner) stay in the browser's
  // localStorage only — nothing is sent to a server.
  '/life': {
    // Title/description tightened 24 Nov 2026 (SEO pass): the old
    // title (68 chars) and description (180 chars) truncated in
    // search results; same meaning, shorter wording.
    title: 'দৈনন্দিন জীবন সেবা — বাজেট, ক্যালকুলেটর ও গাইড | Eduvelto',
    description:
      'প্রতিদিনের বিনামূল্যের টুল — বাজেট, EMI ও সুদের হিসাব, মুদ্রা ও একক রূপান্তর, প্ল্যানার, PDF টুলস, স্বাস্থ্য ও সরকারি সেবার গাইড। Eduvelto।',
    crumb: 'জীবন সেবা',
    titleEn: 'Everyday Life Services — Budget & Calculators | Eduvelto',
    descriptionEn:
      'Free everyday tools — budget, EMI and interest calculations, currency and unit conversion, planner, PDF tools, and health and government-service guides.',
    crumbEn: 'Life Services',
  },
  // Eduvelto Sports (2 Dec 2026): live cricket + football scores
  // hub. Match pages are dynamic (/sports/match/:sport/:id, ids are
  // TheSportsDB event ids) — their generic SEO lives in the
  // resolveRouteSeo fallback below, not here.
  '/sports': {
    title: 'Eduvelto Sports — লাইভ ক্রিকেট ও ফুটবল স্কোর | Eduvelto',
    description:
      'লাইভ ক্রিকেট ও ফুটবল স্কোর — চলমান ম্যাচ, আসন্ন ম্যাচ ও ফলাফল। ফ্রি ফিড থেকে স্কোর আসে, লগইন ছাড়াই দেখা যায়।',
    crumb: 'লাইভ স্কোর',
    titleEn: 'Eduvelto Sports — Live Cricket & Football Scores | Eduvelto',
    descriptionEn:
      'Live cricket and football scores — matches in progress, upcoming fixtures and results. Free feed, no login needed.',
    crumbEn: 'Live Score',
  },
  // Eduvelto Games (2 Dec 2026): Brain Games hub — Wordle + Draw a
  // Perfect Circle first. No login to play; streaks live in
  // localStorage.
  '/games': {
    title: 'Eduvelto Games — মস্তিষ্কের খেলা: ওয়ার্ডল, নিখুঁত বৃত্ত',
    description:
      'Eduvelto Games — ওয়ার্ডল ও নিখুঁত বৃত্ত আঁকার খেলা। লগইন ছাড়াই খেলুন, ফলাফল শেয়ার করুন।',
    crumb: 'গেমস',
    titleEn: 'Eduvelto Games — Brain Games: Wordle, Perfect Circle',
    descriptionEn:
      'Eduvelto Games — Wordle and Draw a Perfect Circle. Play without login, share your result.',
    crumbEn: 'Games',
  },
  '/games/wordle': {
    title: 'ওয়ার্ডল — ৫ অক্ষরের শব্দের খেলা | Eduvelto Games',
    description:
      'Eduvelto Wordle — ৫ অক্ষরের শব্দটি ৬ চেষ্টায় ধরুন। শব্দগুলো Eduvelto অভিধান থেকে নেওয়া। প্রতিদিন নতুন শব্দ।',
    crumb: 'ওয়ার্ডল',
    titleEn: 'Wordle — 5-Letter Word Game | Eduvelto Games',
    descriptionEn:
      'Eduvelto Wordle — guess the 5-letter word in 6 tries. Words come from the Eduvelto dictionary. A new word every day.',
    crumbEn: 'Wordle',
  },
  '/games/amar-jibon': {
    title: 'আমার জীবন: শূন্য থেকে শিখরে | Eduvelto Games',
    description:
      'আমার জীবন — ছোট চায়ের দোকান থেকে সাম্রাজ্য। প্রতি সেকেন্ডে আয় করুন, বাবা-মায়ের সেবা করুন, বিয়ে করুন, সন্তান লালন করুন, বাড়ি কিনুন আর দেশের সেবা করুন। লগইন ছাড়াই খেলুন।',
    crumb: 'আমার জীবন',
    titleEn: 'My Life: Zero to Empire | Real-Life Tycoon Simulator - Eduvelto',
    descriptionEn:
      'My Life — from a small tea shop to an empire. Earn every second, care for your parents, marry, raise children, buy a home and serve the country. Play without login.',
    crumbEn: 'My Life',
  },
  '/games/amar-jibon-3d': {
    title: 'আমার জীবন থ্রিডি — হাঁটুন, গাড়ি চালান, জীবন গড়ুন | Eduvelto Games',
    description:
      'আমার জীবন থ্রিডি — ছোট্ট পাড়ায় হাঁটুন বা গাড়ি চালান। বাড়িতে বিশ্রাম, কাজে আয়, পড়াশোনায় দক্ষতা, বাজারে খাবার আর জ্বালানি। দিন-রাত বদলায়, লগইন ছাড়াই খেলুন।',
    crumb: 'আমার জীবন থ্রিডি',
    titleEn: 'My Life 3D — Walk, Drive, Build a Life | Eduvelto Games',
    descriptionEn:
      'My Life 3D — walk or drive a small neighbourhood. Rest at home, earn at work, study, buy food and fuel at the market. Day turns to night; play without login.',
    crumbEn: 'My Life 3D',
  },
  '/games/2048': {
    title: '২০৪৮ — টাইল মেলানোর খেলা | Eduvelto Games',
    description:
      '২০৪৮ — টাইল সরিয়ে একই সংখ্যা মেলান, ২০৪৮ বানান। কীবোর্ড, টাচ বা বোতামে খেলুন, লগইন ছাড়াই।',
    crumb: '২০৪৮',
    titleEn: '2048 — Sliding Tile Puzzle Game | Eduvelto Games',
    descriptionEn:
      '2048 — slide the tiles, merge matching numbers, reach 2048. Play with keyboard, touch or buttons, no login needed.',
    crumbEn: '2048',
  },
  '/games/sudoku': {
    title: 'সুডোকু — ৯×৯ সংখ্যার ধাঁধা | Eduvelto Games',
    description:
      'সুডোকু — সহজ, মাঝারি, কঠিন — তিন মাত্রায় খেলুন। প্রতিটি ধাঁধা এখানেই তৈরি, একটাই সমাধান। লগইন ছাড়াই খেলুন।',
    crumb: 'সুডোকু',
    titleEn: 'Sudoku — 9×9 Number Puzzle | Eduvelto Games',
    descriptionEn:
      'Sudoku — easy, medium, hard. Every puzzle is generated here with exactly one solution. Play without login.',
    crumbEn: 'Sudoku',
  },
  '/games/reaction': {
    title: 'রিঅ্যাকশন টাইম — প্রতিক্রিয়ার গতি মাপুন | Eduvelto Games',
    description:
      'রিঅ্যাকশন টাইম — সবুজ হলেই চাপ দিন, ৫ রাউন্ডের গড় দেখুন। আপনার প্রতিক্রিয়া কত মিলিসেকেন্ড? লগইন ছাড়াই খেলুন।',
    crumb: 'রিঅ্যাকশন টাইম',
    titleEn: 'Reaction Time — Test Your Reflexes | Eduvelto Games',
    descriptionEn:
      'Reaction Time — tap as soon as it turns green and see your 5-round average. How fast are your reflexes? Play without login.',
    crumbEn: 'Reaction Time',
  },
  '/games/math-duel': {
    title: 'গণিতের লড়াই — ৬০ সেকেন্ডের অঙ্কের খেলা | Eduvelto Games',
    description:
      'গণিতের লড়াই — ৬০ সেকেন্ডে যত বেশি অঙ্ক পারো। ধারাবাহিক সঠিক উত্তরে বোনাস। লগইন ছাড়াই খেলুন।',
    crumb: 'গণিতের লড়াই',
    titleEn: 'Math Duel — 60-Second Arithmetic Sprint | Eduvelto Games',
    descriptionEn:
      'Math Duel — how many sums can you solve in 60 seconds? Streaks earn bonus points. Play without login.',
    crumbEn: 'Math Duel',
  },
  '/games/perfect-circle': {
    title: 'পারফেক্ট সার্কেল — নিখুঁত বৃত্ত আঁকুন | Eduvelto Games',
    description:
      'পারফেক্ট সার্কেল চ্যালেঞ্জ — মাঝের ডট ঘিরে হাতে বৃত্ত আঁকুন আর তাৎক্ষণিক নিখুঁততার শতাংশ দেখুন। স্কোর সংরক্ষিত থাকে। লগইন ছাড়াই খেলুন।',
    crumb: 'পারফেক্ট সার্কেল',
    titleEn: 'Draw a Perfect Circle — Free Viral Brain Game | Eduvelto',
    descriptionEn:
      'Can you draw a 99% perfect circle freehand? Test your precision and challenge your friends on Eduvelto!',
    crumbEn: 'Perfect Circle',
  },
  '/games/infinite-alchemy': {
    title: 'ইনফিনিট অ্যালকেমি — মৌল মিলিয়ে আবিষ্কার | Eduvelto Games',
    description:
      'ইনফিনিট অ্যালকেমি — পানি, আগুন, মাটি আর বাতাস মিলিয়ে জীবন, প্রযুক্তি, সাম্রাজ্যসহ লুকানো মৌল আবিষ্কার করুন। লগইন ছাড়াই খেলুন।',
    crumb: 'ইনফিনিট অ্যালকেমি',
    titleEn: 'Infinite Alchemy — Craft Everything from Scratch | Eduvelto',
    descriptionEn:
      'Combine Water, Fire, Earth, and Wind to discover Life, Technology, Empire, and 80+ hidden items in Infinite Alchemy!',
    crumbEn: 'Infinite Alchemy',
  },
  '/games/human-benchmark': {
    title: 'হিউম্যান বেঞ্চমার্ক — মস্তিষ্কের পরীক্ষা | Eduvelto Games',
    description:
      'হিউম্যান বেঞ্চমার্ক — প্রতিক্রিয়ার গতি, সংখ্যার স্মৃতি, চিম্প টেস্ট আর লক্ষ্যভেদের নিখুঁততা এক পেজে মাপুন। লগইন ছাড়াই খেলুন।',
    crumb: 'হিউম্যান বেঞ্চমার্ক',
    titleEn: 'Human Benchmark — 4-in-1 Brain & Memory Test | Eduvelto',
    descriptionEn:
      'Measure your brain speed, reaction time, number memory, and visual reflexes. Challenge your friends on Eduvelto!',
    crumbEn: 'Human Benchmark',
  },
  '/games/spend-billionaire-money': {
    title: '১০০ বিলিয়ন ডলার খরচ করুন | Eduvelto Games',
    description:
      '১০০ বিলিয়ন ডলার খরচ করুন — সুপারকার, জেট, দ্বীপ কিনুন আর অফিসিয়াল রসিদ দেখুন। মজার সিমুলেটর, লগইন ছাড়াই খেলুন।',
    crumb: '১০০ বিলিয়ন ডলার',
    titleEn: 'Spend $100 Billion — Billionaire Money Simulator | Eduvelto',
    descriptionEn:
      'What would you buy with $100,000,000,000? Buy supercars, mansions, jets, and sports teams in this fun simulator on Eduvelto!',
    crumbEn: 'Spend $100 Billion',
  },
  // Eduvelto Games no-code batch (2 Dec 2026, turn-8 blueprints):
  // Suika + Password Game + Higher or Lower + Map Pin + Runner +
  // Color Blind — all real public pages. Sitemap grows by 12 URLs
  // (6 routes × bn/en).
  '/games/suika': {
    title: 'সুইকা — ফল মেলান | Eduvelto Games',
    description:
      'ফল ফেলে মেলান — চেরি থেকে তরমুজ বানাতে পারবেন? লাল দাগ ছুঁয়ে ৩ সেকেন্ড থাকলে খেলা শেষ! লগইন ছাড়াই খেলুন।',
    crumb: 'সুইকা',
    titleEn: 'Suika — Fruit Merge Game | Eduvelto',
    descriptionEn:
      'Drop and merge fruits — can you go from a cherry to a watermelon? Touch the red line for 3 seconds and it is over! Play free, no login.',
    crumbEn: 'Suika',
  },
  '/games/password-game': {
    title: 'পাসওয়ার্ড গেম | Eduvelto Games',
    description:
      'এমন পাসওয়ার্ড বানান যা ১৮টি শর্ত মানে — সংখ্যার যোগফল ২৫, জেলার নাম, রোমান সংখ্যা… পারবেন? লগইন ছাড়াই খেলুন।',
    crumb: 'পাসওয়ার্ড গেম',
    titleEn: 'The Password Game — Free Viral Brain Game | Eduvelto',
    descriptionEn:
      'Build a password that satisfies 18 rules — digits adding to 25, a district name, a Roman numeral… Can you win? Play free, no login.',
    crumbEn: 'Password Game',
  },
  '/games/higher-or-lower': {
    title: 'বেশি না কম | Eduvelto Games',
    description:
      'বামের মান দেখে ডানেরটি বেশি না কম, আন্দাজ করুন — জনসংখ্যা, উচ্চতা, দৈর্ঘ্য, আয়তন! লগইন ছাড়াই খেলুন।',
    crumb: 'বেশি না কম',
    titleEn: 'Higher or Lower — Free Viral Brain Game | Eduvelto',
    descriptionEn:
      'See the left value and guess whether the right one is higher or lower — population, height, length, area! Play free, no login.',
    crumbEn: 'Higher or Lower',
  },
  '/games/map-pin': {
    title: 'ম্যাপ পিন | Eduvelto Games',
    description:
      'জায়গার নাম দেখে মানচিত্রে পিন বসান — আসল জায়গার যত কাছে, তত পয়েন্ট! বাংলাদেশ আর বিশ্বের ৫০টি জায়গা, ৫ রাউন্ড।',
    crumb: 'ম্যাপ পিন',
    titleEn: 'Map Pin — GeoGuessr Lite | Eduvelto',
    descriptionEn:
      'Read the place name and drop a pin on the map — the closer to the real spot, the more points! 50 places in Bangladesh and the world, 5 rounds.',
    crumbEn: 'Map Pin',
  },
  '/games/runner': {
    title: 'রানার | Eduvelto Games',
    description:
      'ট্যাপ করে ছোট্ট বইটি উড়ান — বাধা পেরোলেই পয়েন্ট, প্রতি ১০ পয়েন্টে দিন থেকে সন্ধ্যা, তারপর রাত! লগইন ছাড়াই খেলুন।',
    crumb: 'রানার',
    titleEn: 'Runner — Flappy Book Game | Eduvelto',
    descriptionEn:
      'Tap to flap the little book — every obstacle passed is a point, and the sky changes from day to sunset to night every 10 points! Play free, no login.',
    crumbEn: 'Runner',
  },
  '/games/color-blind': {
    title: 'কালার ব্লাইন্ড | Eduvelto Games',
    description:
      'সব রঙের মধ্যে একটিই একটু হালকা — ৬০ সেকেন্ডে খুঁজে বের করুন! ভুল চাপে ৩ সেকেন্ড কাটা যাবে। লগইন ছাড়াই খেলুন।',
    crumb: 'কালার ব্লাইন্ড',
    titleEn: 'Color Blind — Odd One Out Game | Eduvelto',
    descriptionEn:
      'One square is just slightly lighter than the rest — find it in 60 seconds! A wrong tap costs 3 seconds. Play free, no login.',
    crumbEn: 'Color Blind',
  },
  '/games/drive-3d': {
    title: 'থ্রিডি ড্রাইভ | Eduvelto Games',
    description:
      'থ্রিডি শহরে গাড়ি চালান — ফুটপাথের যাত্রী তুলে নামিয়ে ভাড়া আয় করুন, ট্রাফিক এড়িয়ে যান। কিবোর্ড বা মোবাইল বাটনে খেলুন, লগইন ছাড়াই।',
    crumb: 'থ্রিডি ড্রাইভ',
    titleEn: '3D Drive — Driving Game | Eduvelto',
    descriptionEn:
      'Drive a 3D city — pick up sidewalk passengers, earn fares and dodge traffic. Play with keyboard or touch buttons, no login.',
    crumbEn: '3D Drive',
  },
  '/games/number-memory': {
    title: 'নাম্বার মেমোরি — সংখ্যা মনে রাখার খেলা | Eduvelto Games',
    description:
      'নাম্বার মেমোরি — সংখ্যাটি দেখে মনে রাখুন, লুকিয়ে গেলে হুবহু লিখুন। প্রতিটি ধাপে এক অঙ্ক বাড়ে। লগইন ছাড়াই খেলুন।',
    crumb: 'নাম্বার মেমোরি',
    titleEn: 'Number Memory — Remember the Digits | Eduvelto Games',
    descriptionEn:
      'Number Memory — memorise the number, then type it back when it hides. One more digit every level. Play without login.',
    crumbEn: 'Number Memory',
  },
  '/games/word-scramble': {
    title: 'ওয়ার্ড স্ক্র্যাম্বল — অক্ষর সাজিয়ে শব্দ | Eduvelto Games',
    description:
      'ওয়ার্ড স্ক্র্যাম্বল — এলোমেলো অক্ষর সাজিয়ে ইংরেজি শব্দ বের করুন, ইঙ্গিতসহ ১০ রাউন্ড। লগইন ছাড়াই খেলুন।',
    crumb: 'ওয়ার্ড স্ক্র্যাম্বল',
    titleEn: 'Word Scramble — Unscramble the Letters | Eduvelto Games',
    descriptionEn:
      'Word Scramble — rearrange the scrambled letters to find the English word, 10 rounds with hints. Play without login.',
    crumbEn: 'Word Scramble',
  },
  // 100-tools project, Phase 1 (26 Nov 2026) + batch 2 (27 Nov 2026):
  // the Tools hub. The tool pages are dynamic (resolveRouteSeo
  // /tools/:slug below) — only the hub gets a STATIC_ROUTES entry.
  // No tool count in the meta (owner no-numbers rule, 1 Dec 2026) —
  // the old live count went stale the way the hardcoded "১৪১টি"
  // did (28 Nov 2026: registry at 275, meta at 141).
  '/tools': {
    title: 'ফ্রি টুলস — PDF, ছবি, হিসাব ও পড়াশোনা | Eduvelto',
    description:
      `ফ্রি টুল — PDF, ছবি, হিসাব, স্বাস্থ্য, পড়াশোনা ও চাকরির প্রস্তুতি। Eduvelto।`,
    crumb: 'টুলস',
    titleEn: 'Free Tools — PDF, Images, Calculators & Study | Eduvelto',
    descriptionEn:
      `Free tools — PDF, images, calculators, health, study and job preparation. Eduvelto.`,
    crumbEn: 'Tools',
  },
  '/tools/math-calculators': {
    title: 'গণিত ক্যালকুলেটর — গুণনীয়ক, মৌলিক সংখ্যা, সমানুপাত, লসাগু ও গসাগু | Eduvelto',
    description:
      'গুণনীয়ক, মৌলিক সংখ্যা পরীক্ষক, সমানুপাত ও লসাগু-গসাগু (GCF/HCF) ক্যালকুলেটর এক জায়গায় — ধাপে ধাপে উদাহরণসহ, ফ্রি। Eduvelto।',
    crumb: 'গণিত ক্যালকুলেটর',
    titleEn: 'Math Calculators — Factors, Primes, Proportion, LCM & GCF | Eduvelto',
    descriptionEn:
      'Factor calculator, prime number checker, proportion calculator and LCM & GCF/HCF calculator in one place — step-by-step examples, free. Eduvelto.',
    crumbEn: 'Math Calculators',
  },
  '/free-quiz': {
    title: 'ফ্রি কুইজ — ১০টি প্রশ্ন, প্রশ্নভাণ্ডার | Eduvelto',
    description:
      'Eduvelto-র ফ্রি কুইজ — ১০টি প্রশ্ন, ৫ মিনিট, প্রশ্নভাণ্ডার থেকে। সম্পূর্ণ বিনামূল্যে।',
    crumb: 'ফ্রি কুইজ',
    titleEn: 'Free Quiz — 10 Questions | Eduvelto',
    descriptionEn:
      'Eduvelto free quiz — 10 questions, 5 minutes, from the question bank. Completely free.',
    crumbEn: 'Free Quiz',
  },
  '/life/budget': {
    title: 'বাজেট প্ল্যানার — আয়-ব্যয়ের হিসাব | Eduvelto',
    description:
      'মাসিক আয়-ব্যয়ের হিসাব রাখুন — বাসা ভাড়া, খাবার, যাতায়াত, পড়াশোনা ও স্বাস্থ্য খরচের হিসাব, সঞ্চয়ের লক্ষ্য। Eduvelto।',
    crumb: 'বাজেট প্ল্যানার',
    titleEn: 'Budget Planner — Income & Expense Tracking | Eduvelto',
    descriptionEn:
      'Track monthly income and expenses — rent, food, transport, study and health costs, plus savings goals. Your information stays only on your device. Eduvelto.',
    crumbEn: 'Budget Planner',
  },
  '/life/calculators': {
    title: 'ক্যালকুলেটর — EMI, সুদ, শতাংশ, বয়স ও BMI | Eduvelto',
    description:
      'EMI, সরল ও চক্রবৃদ্ধি সুদ, শতাংশ, বয়স ও BMI ক্যালকুলেটর — সূত্রসহ ফলাফল, সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'ক্যালকুলেটর',
    titleEn: 'EMI, Interest, Percentage, Age & BMI Calculators | Eduvelto',
    descriptionEn:
      'EMI, simple and compound interest, percentage, age and BMI calculators — results with formulas, completely free. Eduvelto.',
    crumbEn: 'Calculators',
  },
  '/life/converters': {
    title: 'কনভার্টার — মুদ্রা ও একক রূপান্তর | Eduvelto',
    description:
      'মুদ্রা রূপান্তর (নির্দেশক হার) ও একক রূপান্তর — দৈর্ঘ্য, ওজন, তাপমাত্রা, আয়তন, ক্ষেত্রফল, মণ-সের-তোলা-কাঠা-বিঘা সহ। Eduvelto।',
    crumb: 'কনভার্টার',
    titleEn: 'Converters — Currency & Unit Conversion | Eduvelto',
    descriptionEn:
      'Currency conversion (indicative rates) and unit conversion — length, weight, temperature, volume, area, including mon-ser-tola-katha-bigha. Eduvelto.',
    crumbEn: 'Converters',
  },
  '/life/planner': {
    title: 'দৈনিক প্ল্যানার — পড়াশোনা ও কাজের পরিকল্পনা | Eduvelto',
    description:
      'দিনের কাজ সাজান — পড়াশোনা, কাজ ও ব্যক্তিগত কাজের তালিকা, আজকের কাজ ও আগামী কাজ। Eduvelto।',
    crumb: 'দৈনিক প্ল্যানার',
    titleEn: 'Daily Planner — Study & Work Planning | Eduvelto',
    descriptionEn:
      'Plan your day — study, work and personal task lists, today’s tasks and upcoming tasks. Your list stays only on your device. Eduvelto.',
    crumbEn: 'Daily Planner',
  },
  '/life/pdf-tools': {
    title: 'PDF টুলস — টেক্সট থেকে PDF ও PDF মার্জ | Eduvelto',
    description:
      'লেখা থেকে PDF, একাধিক PDF একসাথে মার্জ করুন। Eduvelto।',
    crumb: 'PDF টুলস',
    titleEn: 'PDF Tools — Text to PDF & PDF Merge | Eduvelto',
    descriptionEn:
      'Create PDFs — from text to PDF, and merge several PDFs into one. Eduvelto.',
    crumbEn: 'PDF Tools',
  },
  '/life/health': {
    title: 'স্বাস্থ্য সচেতনতা — খাবার, ব্যায়াম ও ঘুম | Eduvelto',
    description:
      'স্বাস্থ্য সচেতনতামূলক সাধারণ তথ্য — সুষম খাবার, শারীরিক পরিশ্রম, ঘুম ও হাত ধোয়া, কখন ডাক্তার দেখাবেন। সাধারণ তথ্য, চিকিৎসকের বিকল্প নয়। Eduvelto।',
    crumb: 'স্বাস্থ্য সচেতনতা',
    titleEn: 'Health Awareness — Food, Exercise & Sleep | Eduvelto',
    descriptionEn:
      'General health awareness — balanced food, activity, sleep and handwashing, and when to see a doctor. General information, not a substitute for a doctor.',
    crumbEn: 'Health Awareness',
  },
  '/life/government': {
    title: 'সরকারি সেবা গাইড — NID, পাসপোর্ট, জন্ম নিবন্ধন | Eduvelto',
    description:
      'জাতীয় পরিচয়পত্র, ই-পাসপোর্ট, জন্ম নিবন্ধন ও ড্রাইভিং লাইসেন্স — আবেদনের ধাপ, প্রয়োজনীয় কাগজপত্র ও অফিসিয়াল পোর্টালের লিংক। Eduvelto।',
    crumb: 'সরকারি সেবা',
    titleEn: 'NID, Passport & Birth Registration Guide | Eduvelto',
    descriptionEn:
      'National ID card, e-passport, birth registration and driving licence — application steps, required documents and links to the official portals. Eduvelto.',
    crumbEn: 'Government Services',
  },
  '/life/travel': {
    title: 'ভ্রমণ তথ্য — জরুরি নম্বর ও দৈনন্দিন প্রয়োজন | Eduvelto',
    description:
      'জরুরি নম্বর ৯৯৯ সহ প্রয়োজনীয় যোগাযোগ, জরুরি অবস্থায় করণীয়, ট্রেন-বিমান-বাস ভ্রমণের তথ্য ও ভ্রমণের আগের চেকলিস্ট। Eduvelto।',
    crumb: 'ভ্রমণ তথ্য',
    titleEn: 'Travel Information — Emergency Numbers | Eduvelto',
    descriptionEn:
      'Essential contacts including emergency number 999, what to do in an emergency, train, flight and bus travel information, and a pre-travel checklist. Eduvelto.',
    crumbEn: 'Travel Information',
  },
  '/life/services': {
    title: 'সেবা নির্দেশিকা — প্রয়োজনীয় সেবা খুঁজুন | Eduvelto',
    description:
      'সরকারি সেবা, স্বাস্থ্য, শিক্ষা, চাকরি, অর্থ, ভ্রমণ ও দৈনন্দিন প্রয়োজন — অফিসিয়াল পোর্টাল ও Eduvelto-র টুল এক জায়গায়। Eduvelto।',
    crumb: 'সেবা নির্দেশিকা',
    titleEn: 'Services Directory — Find the Service You Need | Eduvelto',
    descriptionEn:
      'Government services, health, education, jobs, finance, travel and everyday needs — official portals and Eduvelto’s tools in one place. Eduvelto.',
    crumbEn: 'Services Directory',
  },
  // 28 Nov 2026 (completeness audit): /ai-teacher is a scripted
  // demonstration, not live AI — the title/description say so
  // plainly instead of "coming soon".
  '/ai-teacher': {
    title: 'AI শিক্ষক — নমুনা প্রদর্শন | Eduvelto',
    description:
      'Eduvelto-র ব্যক্তিগত AI শিক্ষকের স্ক্রিপ্ট করা নমুনা প্রদর্শন — আসল এআই নয়। লাইভ AI উত্তরের জন্য AI সহায়ক ব্যবহার করুন।',
    crumb: 'AI শিক্ষক',
    titleEn: 'AI Teacher — Sample Demonstration | Eduvelto',
    descriptionEn:
      'A scripted sample demonstration of Eduvelto’s personal AI teacher — not live AI. For live AI answers, use the AI Assistant.',
    crumbEn: 'AI Teacher',
  },
  '/ai-assistant': {
    title: 'AI সহায়ক — হিসাব, চিঠি ও দরকারি টুল | Eduvelto',
    description:
      'Eduvelto-র AI সহায়ক — হিসাব, রূপান্তর, বাজেট, পরিকল্পনা ও চিঠি — এখনই বিনামূল্যে। লাইভ AI উত্তর এখন চালু। ব্যক্তিগত তথ্য লিখবেন না।',
    crumb: 'AI সহায়ক',
    titleEn: 'AI Assistant — Everyday Calculations & Letters | Eduvelto',
    descriptionEn:
      'Eduvelto\'s AI Assistant — calculations, converters, budget, planning and letters — free to use now. Live AI answers are on. Do not share personal information.',
    crumbEn: 'AI Assistant',
  },
  // 28 Nov 2026 (completeness audit): the '/skills' entry is
  // removed — the route now 301-redirects to /tools (the section
  // does not exist) and the nav no longer lists it.
  // BCS English practice + lessons (23 Nov 2026, AdSense Part 1):
  // the first live practice on the site — verified questions
  // (hub copy) — and the first two public BCS English lessons.
  // These stay INDEXABLE (no robots flag): they have real content,
  // unlike the other subject pages. No question counts are claimed
  // here (owner no-numbers rule, 1 Dec 2026). Full mocks are still
  // in preparation — the hub says so plainly.
  // Question Paper Generator (Milestone 2.5, 25 Nov 2026): public SEO
  // landing page + the generator tool itself. Honest counts only —
  // the 35 verified BCS English questions, never a full mock claim.
  '/question-maker': {
    title: 'প্রশ্নপত্র তৈরি করুন — ফ্রি প্রশ্নপত্র জেনারেটর | Eduvelto',
    description:
      // (Phase 5D, 29 Nov 2026: 'যাচাইকৃত অনুশীলন প্রশ্ন' -> 'অনুশীলন
      // প্রশ্ন' — the pool is original practice questions, not verified;
      // wave-12 caps descriptions at 160 chars.)
      'অধ্যায়ভিত্তিক প্রশ্নপত্র তৈরি করুন — সাধারণ (NCTB), মাদ্রাসা ও চাকরি-ভর্তি কোচিং। শুধু অনুশীলন প্রশ্ন দিয়ে, বিনামূল্যে (মাসে ৩টি পেপার)। Eduvelto।',
    crumb: 'প্রশ্নপত্র তৈরি',
    titleEn: 'Make Question Papers — Free Generator | Eduvelto',
    descriptionEn:
      // (157 chars — Phase 5D, 29 Nov 2026: 'Verified practice questions
      // only' -> 'Practice questions only' — the pool is original practice
      // questions, not verified; wave-12 caps descriptions at 160.)
      'Create chapter-based question papers — General (NCTB), Madrasah, Job & Admission Coaching. Practice questions only, free (3 papers/month). Eduvelto.',
    crumbEn: 'Question Maker',
  },
  '/question-paper-generator': {
    // BN title was 64 chars (wave-12 caps titles at 60);
    // 'প্রশ্নপত্র বানান' dropped, meaning unchanged.
    title: 'প্রশ্নপত্র জেনারেটর — অধ্যায়ভিত্তিক | Eduvelto',
    description:
      'শ্রেণি → বিষয় → অধ্যায় বেছে প্রশ্নপত্র বানান — অনুশীলন প্রশ্ন দিয়ে। ফ্রি ৩টি পেপার/মাস, জলছাপসহ PDF ডাউনলোড। Eduvelto।',
    crumb: 'জেনারেটর',
    // EN title was 64 chars (wave-12 caps titles at 60); 'Build'
    // dropped, meaning unchanged.
    titleEn: 'Question Paper Generator — Chapter-Based Papers | Eduvelto',
    descriptionEn:
      'Pick class → subject → chapter and build a question paper — practice questions only. Free 3 papers/month, watermarked PDF download. Eduvelto.',
    crumbEn: 'Generator',
  },
  // Pricing (PRICING FINAL, owner 25 Nov 09:34) + OMR evaluator (Turn 32).
  '/pricing': {
    title: 'মূল্য — প্রশ্নপত্র জেনারেটর Pro | Eduvelto',
    description:
      'মূল্য — ফ্রি ৳০ (মাসে ৩টি পেপার), প্রতি পেপার ৳৪৯, মাসিক ৳১৯৯, ক্লাসভিত্তিক বার্ষিক ৳৩০০ থেকে। Eduvelto।',
    crumb: 'মূল্য',
    titleEn: 'Pricing — Question Paper Generator Pro | Eduvelto',
    descriptionEn:
      // English descriptions must carry no Bangla-block characters
      // (26 Nov 2026, Day 1 audit fix): ৳ (U+09F3) is in the Bengali
      // block, so prices here use BDT instead.
      'Pricing — Free BDT 0 (3 papers/month), per paper BDT 49, monthly BDT 199, class-based annual from BDT 300. Eduvelto.',
    crumbEn: 'Pricing',
  },
  '/omr-evaluator': {
    title: 'OMR মূল্যায়ন — MCQ উত্তরপত্রের ফল | Eduvelto',
    description:
      'OMR মূল্যায়ন — সবার জন্য ফ্রি। ১০–১০০টি MCQ, নেগেটিভ মার্কিং, সঙ্গে সঙ্গে স্কোর। মোবাইল ক্যামেরা স্ক্যান Phase 2-এ আসবে। Eduvelto।',
    crumb: 'OMR মূল্যায়ন',
    titleEn: 'OMR Evaluator — Score MCQ Answer Sheets | Eduvelto',
    descriptionEn:
      'OMR evaluation — free for everyone. 10–100 MCQs, negative marking, instant score. Mobile camera scanning comes in Phase 2. Eduvelto.',
    crumbEn: 'OMR Evaluator',
  },
  // Custom paper service (owner 25 Nov 10:50): human-made paper, ৳49.
  '/custom-paper': {
    title: 'কাস্টম প্রশ্নপত্র — আমরা বানিয়ে দিই | Eduvelto',
    description:
      'কাস্টম প্রশ্নপত্র — নম্বর বণ্টন + যা যা লাগবে লিখে WhatsApp-এ অর্ডার করুন, আমরা হাতে বানিয়ে PDF পাঠিয়ে দিই। ৳৪৯/পেপার। Eduvelto।',
    crumb: 'কাস্টম প্রশ্নপত্র',
    titleEn: 'Custom Question Paper — We Make It For You | Eduvelto',
    descriptionEn:
      // (173 chars before — the wave-12 length test caps descriptions
      // at 160; 'and requirements' dropped, meaning unchanged. ৳ is
      // in the Bengali block, so the price here uses BDT instead —
      // English descriptions must carry no Bangla-block characters.)
      'Custom question paper — send your mark distribution on WhatsApp, we build it by hand and deliver the PDF. BDT 49/paper. Eduvelto.',
    crumbEn: 'Custom Paper',
  },
  // App routes (23:00 check, 25 Nov 2026; routes fix 8fdd9d1):
  // /exam and /progress are login-gated pages whose canonical is
  // the bare URL (bareCanonical: true below). They render under both
  // the bare path and /{bn,en}/... (App.tsx duplicate routes) —
  // NOT in the sitemap (login-gated, robots-disallowed).
  '/exam': {
    title: 'পরীক্ষা — MCQ পরীক্ষা ও ফলাফল | Eduvelto',
    description:
      'পরীক্ষা — Eduvelto-তে আপনার MCQ পরীক্ষা ও কুইজ দিন, ফলাফল এক জায়গায় দেখুন — সম্পূর্ণ বিনামূল্যে।',
    crumb: 'পরীক্ষা',
    titleEn: 'Exam — MCQ Exams and Results | Eduvelto',
    descriptionEn:
      'Exam — take MCQ exams and quizzes on Eduvelto and see all your results in one place, completely free.',
    crumbEn: 'Exam',
    bareCanonical: true,
  },
  '/progress': {
    title: 'অগ্রগতি — আপনার শেখার অগ্রগতি | Eduvelto',
    description:
      'অগ্রগতি — আপনার পড়াশোনার অগ্রগতি, সম্পন্ন অধ্যায় ও পরীক্ষার ফলাফল এক জায়গায় দেখুন — Eduvelto।',
    crumb: 'অগ্রগতি',
    titleEn: 'Progress — Your Learning Progress | Eduvelto',
    descriptionEn:
      'Progress — track your learning progress, completed chapters and exam results in one place — Eduvelto.',
    crumbEn: 'Progress',
    bareCanonical: true,
  },
  '/jobs/bcs/practice/english': {
    title: 'বিসিএস ইংরেজি অনুশীলন | Eduvelto',    description:
      'বিসিএস ইংরেজি অনুশীলন — ব্যাকরণ, শব্দভান্ডার ও রিডিং, উত্তর ও ব্যাখ্যাসহ সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'ইংরেজি',
    titleEn: 'BCS English Practice | Eduvelto',
    descriptionEn:
      'BCS English practice — grammar, vocabulary and reading with answers and explanations, completely free. Eduvelto.',
    crumbEn: 'English',
  },
  '/jobs/bcs/practice/english/grammar': {
    title: 'বিসিএস ইংরেজি ব্যাকরণ অনুশীলন | Eduvelto',
    description:
      'বিসিএস ইংরেজি অনুশীলনের ব্যাকরণ অংশ — বিনামূল্যে অনুশীলন করুন। Eduvelto।',
    crumb: 'ব্যাকরণ',
    titleEn: 'BCS English Grammar Practice | Eduvelto',
    descriptionEn: 'The grammar part of BCS English practice — practise free. Eduvelto.',
    crumbEn: 'Grammar',
  },
  '/jobs/bcs/practice/english/vocabulary': {
    title: 'বিসিএস ইংরেজি শব্দভান্ডার অনুশীলন | Eduvelto',
    description:
      'বিসিএস ইংরেজি অনুশীলনের শব্দভান্ডার অংশ — বিনামূল্যে অনুশীলন করুন। Eduvelto।',
    crumb: 'শব্দভান্ডার',
    titleEn: 'BCS English Vocabulary Practice | Eduvelto',
    descriptionEn: 'The vocabulary part of BCS English practice — practise free. Eduvelto.',
    crumbEn: 'Vocabulary',
  },
  '/jobs/bcs/practice/english/reading': {
    title: 'বিসিএস ইংরেজি রিডিং অনুশীলন | Eduvelto',
    description:
      'বিসিএস ইংরেজি অনুশীলনের রিডিং অংশ — বিনামূল্যে অনুশীলন করুন। Eduvelto।',
    crumb: 'রিডিং',
    titleEn: 'BCS English Reading Practice | Eduvelto',
    descriptionEn: 'The reading part of BCS English practice — practise free. Eduvelto.',
    crumbEn: 'Reading',
  },
  '/learn/bcs-english-tense': {
    title: 'বিসিএস ইংরেজি টেন্স — পাঠ | Eduvelto',
    description:
      'বিসিএস ইংরেজি প্রস্তুতির জন্য টেন্সের পাঠ — Present, Past, Future ও Present Perfect উদাহরণসহ। সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'টেন্স',
    titleEn: 'BCS English Tense — Lesson | Eduvelto',
    descriptionEn:
      'A lesson on tense for BCS English preparation — present, past, future and the present perfect, with examples. Completely free. Eduvelto.',
    crumbEn: 'Tense',
  },
  '/learn/bcs-english-preposition': {
    title: 'বিসিএস ইংরেজি প্রিপোজিশন — পাঠ | Eduvelto',
    description:
      'বিসিএস ইংরেজি প্রস্তুতির জন্য প্রিপোজিশনের পাঠ — সময়, স্থান ও মুখস্থ করার মতো জোড়া উদাহরণসহ। সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'প্রিপোজিশন',
    titleEn: 'BCS English Preposition — Lesson | Eduvelto',
    descriptionEn:
      'A lesson on prepositions for BCS English preparation — time, place and fixed pairs, with examples. Completely free. Eduvelto.',
    crumbEn: 'Preposition',
  },
  // AdSense Part 1 (integration): /learn hub — the breadcrumb target
  // for the two lesson pages. REVISED 24 Nov 2026 (brand-SEO wave 1):
  // the hub now also lists the 10 public guides, so the title/crumb
  // cover guides + lessons (the lesson breadcrumbs pinned by
  // seo.test.ts still start with 'বিসিএস ইংরেজি' via STATIC_CRUMBS).
  '/learn': {
    title: 'পাঠ ও গাইড — ফ্রি প্রস্তুতি | Eduvelto',
    description:
      'ফ্রি পাঠ ও গাইড — চাকরি ও ভর্তি প্রস্তুতি, ইংরেজি, CV, পড়ার কৌশল ও জীবনদক্ষতা। বিসিএস ইংরেজি প্রশ্ন।',
    crumb: 'পাঠ',
    titleEn: 'Lessons & Guides — Free Preparation | Eduvelto',
    descriptionEn:
      'Free lessons and guides — job preparation, English, CV and study techniques. BCS English questions.',
    crumbEn: 'Lessons',
  },
  // Study hub pilot (Phase 3.5, 18 Dec 2026): reuses class /
  // library / guides / English surfaces, no new content system.
  '/study': {
    title: 'পড়াশোনা — শ্রেণি, বই ও গাইড | Eduvelto',
    description:
      'শ্রেণিভিত্তিক পড়াশোনা, ডিজিটাল লাইব্রেরি, স্টাডি গাইড ও ইংরেজি কোর্স — এক জায়গা থেকে শুরু করুন, সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'পড়াশোনা',
    titleEn: 'Study — Classes, Books & Guides | Eduvelto',
    descriptionEn:
      'Class-wise study, the digital library, study guides and the English course — start in one place, completely free. Eduvelto.',
    crumbEn: 'Study',
  },
  // World Dictionary (30 Nov 2026): 12-tab dictionary hub + word
  // pages. Static strings only — never import word data into seo.ts.
  '/dictionary': {
    title: 'ওয়ার্ল্ড ডিকশনারি — ইংরেজি–বাংলা অভিধান | Eduvelto',
    description:
      'ইংরেজি শব্দের বাংলা অর্থ, সংজ্ঞা, উদাহরণ বাক্য, উচ্চারণ, সমার্থক ও বিপরীত শব্দ এবং ইডিয়ম — সম্পূর্ণ বিনামূল্যে ইংরেজি–বাংলা অভিধান। Eduvelto।',
    crumb: 'অভিধান',
    titleEn: 'English–Bengali Dictionary — Meaning in Bangla | Eduvelto',
    descriptionEn:
      'Meaning in Bengali (Bangla) for English words — definitions, example sentences, pronunciation, synonyms, antonyms and idioms. Completely free. Eduvelto.',
    crumbEn: 'Dictionary',
  },
  '/dictionary/translator': {
    title: 'ইংরেজি–বাংলা অনুবাদক — অর্থ, উচ্চারণ ও উদাহরণ | Eduvelto',
    description: 'ইংরেজি শব্দের সব রেকর্ড করা বাংলা অর্থ, IPA উচ্চারণ ও উদাহরণ বাক্য — অভিধান থেকে শব্দ ধরে ধরে অনুবাদ, ফ্রি। Eduvelto।',
    crumb: 'অনুবাদক',
    titleEn: 'English–Bangla Translator — IPA & Examples | Eduvelto',
    descriptionEn: 'Every recorded Bangla meaning of an English word, with IPA pronunciation and an example sentence — word-by-word dictionary translation, free. Eduvelto.',
    crumbEn: 'Translator',
  },
  '/dictionary/pronunciation': {
    title: 'উচ্চারণ — IPA ও শোনা | Eduvelto',
    description: 'ইংরেজি শব্দের উচ্চারণ — IPA, সিলেবল, ধ্বনিচিহ্ন ও শুনে অনুশীলন। সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'উচ্চারণ',
    titleEn: 'Pronunciation — IPA and Listening | Eduvelto',
    descriptionEn: 'English word pronunciation — IPA, syllables, stress and listen-and-repeat practice. Completely free. Eduvelto.',
    crumbEn: 'Pronunciation',
  },
  '/dictionary/explorer': {
    title: 'শব্দ অন্বেষণ — অর্থ ও ব্যবহার | Eduvelto',
    description: 'শব্দের অর্থ, ব্যবহার ও পরিবার — অর্থভেদে শব্দ খুঁজুন। সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'শব্দ অন্বেষণ',
    titleEn: 'Word Explorer — Meanings and Usage | Eduvelto',
    descriptionEn: 'Word meanings, usage and word families — explore words by meaning. Completely free. Eduvelto.',
    crumbEn: 'Word Explorer',
  },
  '/dictionary/synonyms': {
    title: 'সমার্থক ও বিপরীত শব্দ | Eduvelto',
    description: 'ইংরেজি শব্দের সমার্থক ও বিপরীত শব্দ — যাচাইকৃত জোড়া ধীরে ধীরে যোগ হচ্ছে। Eduvelto।',
    crumb: 'সমার্থক ও বিপরীত শব্দ',
    titleEn: 'Synonyms & Antonyms | Eduvelto',
    descriptionEn: 'English synonyms and antonyms — verified pairs are being added gradually. Eduvelto.',
    crumbEn: 'Synonyms & Antonyms',
  },
  '/dictionary/idioms': {
    title: 'বাগধারা ও বাক্যাংশ | Eduvelto',
    description: 'ইংরেজি বাগধারা ও বাক্যাংশ — অর্থ, উদাহরণ ও ব্যবহার। সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'বাগধারা ও বাক্যাংশ',
    titleEn: 'Idioms & Phrases | Eduvelto',
    descriptionEn: 'English idioms and phrases — meanings, examples and usage. Completely free. Eduvelto.',
    crumbEn: 'Idioms & Phrases',
  },
  '/dictionary/academic-dictionary': {
    title: 'একাডেমিক অভিধান | Eduvelto',
    description: 'একাডেমিক ইংরেজি শব্দ — পড়াশোনা ও পরীক্ষার জন্য প্রয়োজনীয় শব্দ। সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'একাডেমিক অভিধান',
    titleEn: 'Academic Dictionary | Eduvelto',
    descriptionEn: 'Academic English words — essential words for study and exams. Completely free. Eduvelto.',
    crumbEn: 'Academic Dictionary',
  },
  '/dictionary/my-vocabulary': {
    title: 'আমার শব্দভাণ্ডার | Eduvelto',
    description: 'আপনার সংরক্ষিত শব্দ — তালিকা, ফ্ল্যাশকার্ড ও পুনরাবৃত্তি অনুশীলন। Eduvelto।',
    crumb: 'আমার শব্দভাণ্ডার',
    titleEn: 'My Vocabulary | Eduvelto',
    descriptionEn: 'Your saved words — lists, flashcards and revision practice. Eduvelto.',
    crumbEn: 'My Vocabulary',
  },
  '/dictionary/my-history': {
    title: 'শব্দের ইতিহাস | Eduvelto',
    description: 'আপনি যেসব শব্দ খুঁজেছেন — সাম্প্রতিক খোঁজার ইতিহাস। Eduvelto।',
    crumb: 'শব্দের ইতিহাস',
    titleEn: 'Word History | Eduvelto',
    descriptionEn: 'Words you have looked up — your recent search history. Eduvelto.',
    crumbEn: 'Word History',
  },
  '/dictionary/word-of-the-day': {
    title: 'আজকের শব্দ | Eduvelto',
    description: 'প্রতিদিন একটি নতুন ইংরেজি শব্দ — অর্থ, উদাহরণ ও উচ্চারণসহ। সম্পূর্ণ বিনামূল্যে। Eduvelto।',
    crumb: 'আজকের শব্দ',
    titleEn: 'Word of the Day | Eduvelto',
    descriptionEn: 'A new English word every day — with meaning, example and pronunciation. Completely free. Eduvelto.',
    crumbEn: 'Word of the Day',
  },
  '/dictionary/voice-search': {
    title: 'ভয়েসে খুঁজুন | Eduvelto',
    description: 'মুখে বলে শব্দ খুঁজুন — ভয়েস সার্চ। ডিভাইস সমর্থন করলে কাজ করবে। Eduvelto।',
    crumb: 'ভয়েসে খুঁজুন',
    titleEn: 'Voice Search | Eduvelto',
    descriptionEn: 'Search words by speaking — voice search. Works where your device supports it. Eduvelto.',
    crumbEn: 'Voice Search',
  },
  '/dictionary/specialized-dictionaries': {
    title: 'বিশেষায়িত অভিধান | Eduvelto',
    description: 'বিষয়ভিত্তিক অভিধান — একাডেমিক, ব্যবসা, চিকিৎসা, আইন ও আরও অনেক। Eduvelto।',
    crumb: 'বিশেষায়িত অভিধান',
    titleEn: 'Specialized Dictionaries | Eduvelto',
    descriptionEn: 'Subject dictionaries — academic, business, medical, legal and more. Eduvelto.',
    crumbEn: 'Specialized Dictionaries',
  },
  '/dictionary/submit-word': {
    title: 'শব্দ জমা দিন | Eduvelto',
    description: 'অভিধানে নেই এমন শব্দ জমা দিন — যাচাইয়ের পর যোগ করা হবে। Eduvelto।',
    crumb: 'শব্দ জমা দিন',
    titleEn: 'Submit a Word | Eduvelto',
    descriptionEn: 'Submit a word missing from the dictionary — it will be added after review. Eduvelto.',
    crumbEn: 'Submit a Word',
  },
  // English Course (Batch 6, 3 Dec 2026): Speak IS the course —
  // 25 units, 75 lessons. Static strings only.
  '/english-course': {
    title: 'ইংরেজি কোর্স — Eduvelto Speak | Eduvelto',
    description:
      'ইংরেজি কোর্স — Eduvelto Speak: খেলে শেখা — ২৫টি ইউনিট, ৭৫টি ছোট পাঠ ও চূড়ান্ত পরীক্ষা। বাংলায় ব্যাখ্যাসহ, সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'ইংরেজি কোর্স',
    titleEn: 'English Course — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'English Course — Eduvelto Speak: learn by playing — 25 units, 75 tiny lessons and final tests. With Bangla explanations. Free. Eduvelto.',
    crumbEn: 'English Course',
  },
  '/english-course/speak/unit/alphabet-sounds': {
    title: 'বর্ণমালা ও উচ্চারণ — Eduvelto Speak | Eduvelto',
    description: 'বর্ণমালা ও উচ্চারণ ইউনিট — ২৬টি বর্ণ, স্বরধ্বনি ও ব্যঞ্জনধ্বনি, আর নিজের নামের বানান বলা। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'বর্ণমালা ও উচ্চারণ',
    titleEn: 'Alphabet and Sounds — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Alphabet and Sounds unit — The 26 letters, vowel and consonant sounds, and spelling your own name. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Alphabet and Sounds',
  },
  '/english-course/speak/lesson/alphabet-sounds-1': {
    title: 'বর্ণমালা A থেকে Z — Eduvelto Speak | Eduvelto',
    description: '২৬টি বর্ণ — বড় হাতের ও ছোট হাতের রূপ। খেলে শিখুন। Eduvelto।',
    crumb: 'বর্ণমালা A থেকে Z',
    titleEn: 'The Alphabet from A to Z — Eduvelto Speak | Eduvelto',
    descriptionEn: 'The 26 letters — capital and small forms. Learn by playing. Eduvelto.',
    crumbEn: 'The Alphabet from A to Z',
  },
  '/english-course/speak/lesson/alphabet-sounds-2': {
    title: 'স্বরধ্বনি ও ব্যঞ্জনধ্বনি — Eduvelto Speak | Eduvelto',
    description: 'পাঁচটি স্বরধ্বনি — A, E, I, O, U — আর ২১টি ব্যঞ্জনধ্বনি। খেলে শিখুন। Eduvelto।',
    crumb: 'স্বরধ্বনি ও ব্যঞ্জনধ্বনি',
    titleEn: 'Vowels and Consonants — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Five vowels — A, E, I, O, U — and 21 consonants. Learn by playing. Eduvelto.',
    crumbEn: 'Vowels and Consonants',
  },
  '/english-course/speak/lesson/alphabet-sounds-3': {
    title: 'নামের বানান বলা — Eduvelto Speak | Eduvelto',
    description: '"My name is Rina. R-I-N-A." — বানান করে বলা। খেলে শিখুন। Eduvelto।',
    crumb: 'নামের বানান বলা',
    titleEn: 'Spelling Your Name — Eduvelto Speak | Eduvelto',
    descriptionEn: '"My name is Rina. R-I-N-A." — spelling it out. Learn by playing. Eduvelto.',
    crumbEn: 'Spelling Your Name',
  },
  '/english-course/speak/guidebook/alphabet-sounds': {
    title: 'গাইডবুক · বর্ণমালা ও উচ্চারণ — Eduvelto Speak | Eduvelto',
    description: 'বর্ণমালা ও উচ্চারণ ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Alphabet and Sounds — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Alphabet and Sounds unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/alphabet-sounds': {
    title: 'চূড়ান্ত পরীক্ষা — বর্ণমালা ও উচ্চারণ — Eduvelto Speak',
    description: 'বর্ণমালা ও উচ্চারণ ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Alphabet and Sounds — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Alphabet and Sounds unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/greetings': {
    title: 'শুভেচ্ছা জানানো — Eduvelto Speak | Eduvelto',
    description:
      'শুভেচ্ছা ইউনিট — হ্যালো বলা, কেমন আছো জিজ্ঞাসা করা, ধন্যবাদ ও বিদায়। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'শুভেচ্ছা জানানো',
    titleEn: 'Greetings — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Greetings unit — saying hello, asking how someone is, thanking and saying goodbye. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Greetings',
  },
  '/english-course/speak/lesson/greetings-1': {
    title: 'হ্যালো বলা — Eduvelto Speak | Eduvelto',
    description:
      'দিনের সময় অনুযায়ী শুভেচ্ছা — Good morning, Good afternoon, Good evening, Good night। খেলে শিখুন। Eduvelto।',
    crumb: 'হ্যালো বলা',
    titleEn: 'Saying Hello — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Greetings for the time of day — Good morning, Good afternoon, Good evening, Good night. Learn by playing. Eduvelto.',
    crumbEn: 'Saying Hello',
  },
  '/english-course/speak/lesson/greetings-2': {
    title: 'কেমন আছো? — Eduvelto Speak | Eduvelto',
    description:
      '"How are you?" জিজ্ঞাসা করা ও উত্তর দেওয়া — "I am fine, thank you. And you?"। খেলে শিখুন। Eduvelto।',
    crumb: 'কেমন আছো?',
    titleEn: 'How Are You? — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Asking "How are you?" and answering — "I am fine, thank you. And you?" Learn by playing. Eduvelto.',
    crumbEn: 'How Are You?',
  },
  '/english-course/speak/lesson/greetings-3': {
    title: 'ধন্যবাদ ও বিদায় — Eduvelto Speak | Eduvelto',
    description:
      'Thank you, You are welcome, Sorry, Excuse me, Goodbye — ভদ্র ভাষা ও বিদায় নেওয়া। খেলে শিখুন। Eduvelto।',
    crumb: 'ধন্যবাদ ও বিদায়',
    titleEn: 'Thanks and Goodbye — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Thank you, You are welcome, Sorry, Excuse me, Goodbye — polite words and saying goodbye. Learn by playing. Eduvelto.',
    crumbEn: 'Thanks and Goodbye',
  },
  '/english-course/speak/guidebook/greetings': {
    title: 'গাইডবুক · শুভেচ্ছা জানানো — Eduvelto Speak | Eduvelto',
    description:
      'শুভেচ্ছা ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Greetings — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Greetings unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/unit/introducing-yourself': {
    title: 'নিজের পরিচয় — Eduvelto Speak | Eduvelto',
    description:
      'নিজের পরিচয় ইউনিট — নাম বলা, কোথায় থাকেন, কী করেন আর কী পছন্দ করেন। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'নিজের পরিচয়',
    titleEn: 'Introducing Yourself — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Introducing Yourself unit — saying your name, where you live, what you do and what you like. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Introducing Yourself',
  },
  '/english-course/speak/lesson/introducing-yourself-1': {
    title: 'আমার নাম — Eduvelto Speak | Eduvelto',
    description:
      'নিজের নাম বলা আর অন্যের নাম জানা — My name is, What is your name? খেলে শিখুন। Eduvelto।',
    crumb: 'আমার নাম',
    titleEn: 'My Name — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Say your own name and ask someone else’s — My name is, What is your name? Learn by playing. Eduvelto.',
    crumbEn: 'My Name',
  },
  '/english-course/speak/lesson/introducing-yourself-2': {
    title: 'আমি কোথায় থাকি — Eduvelto Speak | Eduvelto',
    description:
      'নিজের বাড়ি, শহর আর দেশের কথা বলা — I live in, Where do you live? খেলে শিখুন। Eduvelto।',
    crumb: 'আমি কোথায় থাকি',
    titleEn: 'Where I Live — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Say where you live — your home, your town, your country. I live in, Where do you live? Learn by playing. Eduvelto.',
    crumbEn: 'Where I Live',
  },
  '/english-course/speak/lesson/introducing-yourself-3': {
    title: 'আমি কী করি, কী পছন্দ করি — Eduvelto Speak | Eduvelto',
    description:
      'নিজের কাজ আর পছন্দের কথা বলে পরিচয় শেষ করা — I am a teacher, I like reading books। খেলে শিখুন। Eduvelto।',
    crumb: 'আমি কী করি, কী পছন্দ করি',
    titleEn: 'What I Do and What I Like — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Finish your introduction with what you do and what you like — I am a teacher, I like reading books. Learn by playing. Eduvelto.',
    crumbEn: 'What I Do and What I Like',
  },
  '/english-course/speak/guidebook/introducing-yourself': {
    title: 'গাইডবুক · নিজের পরিচয় — Eduvelto Speak | Eduvelto',
    description:
      'নিজের পরিচয় ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Introducing Yourself — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Introducing Yourself unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/review': {
    title: 'ভুলগুলো আবার — Eduvelto Speak | Eduvelto',
    description:
      'ভুল করা প্রশ্নগুলো আবার আসে — ঠিক করলে তালিকা থেকে যায়। Eduvelto Speak-এর ভুলের অনুশীলন। Eduvelto।',
    crumb: 'ভুলগুলো আবার',
    titleEn: 'Mistake Review — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Questions you got wrong come back — answer them right and they leave the list. Eduvelto Speak mistake review. Eduvelto.',
    crumbEn: 'Mistake Review',
  },
  '/english-course/speak/placement': {
    title: 'প্লেসমেন্ট পরীক্ষা — Eduvelto Speak | Eduvelto',
    description:
      'শুভেচ্ছা ইউনিটের প্লেসমেন্ট পরীক্ষা — পাস করলে শুভেচ্ছা ইউনিট সম্পূর্ণ হবে। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'প্লেসমেন্ট পরীক্ষা',
    titleEn: 'Placement Test — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Greetings unit placement test — pass and the Greetings unit is complete. Completely free. Eduvelto.',
    crumbEn: 'Placement Test',
  },
  // Spoken certificate (2 Dec 2026): final test + certificate page.
  '/english-course/speak/exam/greetings': {
    title: 'চূড়ান্ত পরীক্ষা — শুভেচ্ছা — Eduvelto Speak | Eduvelto',
    description:
      'শুভেচ্ছা ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Greetings — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Greetings unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/exam/introducing-yourself': {
    title: 'চূড়ান্ত পরীক্ষা — নিজের পরিচয় — Eduvelto Speak | Eduvelto',
    description:
      'নিজের পরিচয় ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Introducing Yourself — Eduvelto Speak',
    descriptionEn:
      'Introducing Yourself unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  // Speak Batch 2 (2 Dec 2026): Units 3–5 — Numbers, Time and Days;
  // My Family, My Home; Daily Routine. Level 2 (Elementary).
  '/english-course/speak/unit/numbers-time-days': {
    title: 'সংখ্যা, সময় ও দিন — Eduvelto Speak | Eduvelto',
    description:
      'সংখ্যা, সময় ও দিন ইউনিট — ১–১০০ সংখ্যা, ঘড়ির সময়, সপ্তাহের দিন ও মাসের নাম। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'সংখ্যা, সময় ও দিন',
    titleEn: 'Numbers, Time and Days — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Numbers, Time and Days unit — numbers 1–100, telling the time, days of the week and months. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Numbers, Time and Days',
  },
  '/english-course/speak/lesson/numbers-time-days-1': {
    title: 'সংখ্যা গোনা — Eduvelto Speak | Eduvelto',
    description:
      '১ থেকে ১০০ পর্যন্ত সংখ্যা গোনা আর লেখা — one, two, twenty-five। খেলে শিখুন। Eduvelto।',
    crumb: 'সংখ্যা গোনা',
    titleEn: 'Counting Numbers — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Count and write the numbers from 1 to 100 — one, two, twenty-five. Learn by playing. Eduvelto.',
    crumbEn: 'Counting Numbers',
  },
  '/english-course/speak/lesson/numbers-time-days-2': {
    title: 'সময় বলা — Eduvelto Speak | Eduvelto',
    description:
      'ঘড়ির সময় বলা আর জিজ্ঞাসা করা — It is five o’clock, half past, quarter past। খেলে শিখুন। Eduvelto।',
    crumb: 'সময় বলা',
    titleEn: 'Telling the Time — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Tell the time and ask what time it is — It is five o’clock, half past, quarter past. Learn by playing. Eduvelto.',
    crumbEn: 'Telling the Time',
  },
  '/english-course/speak/lesson/numbers-time-days-3': {
    title: 'দিন ও মাস — Eduvelto Speak | Eduvelto',
    description:
      'সপ্তাহের দিন, মাসের নাম আর জন্মদিনের কথা — Today is Monday, My birthday is in January। খেলে শিখুন। Eduvelto।',
    crumb: 'দিন ও মাস',
    titleEn: 'Days and Months — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Days of the week, months of the year and birthdays — Today is Monday, My birthday is in January. Learn by playing. Eduvelto.',
    crumbEn: 'Days and Months',
  },
  '/english-course/speak/guidebook/numbers-time-days': {
    title: 'গাইডবুক · সংখ্যা, সময় ও দিন — Eduvelto Speak | Eduvelto',
    description:
      'সংখ্যা, সময় ও দিন ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Numbers, Time, Days — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Numbers, Time and Days unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/numbers-time-days': {
    title: 'চূড়ান্ত পরীক্ষা — সংখ্যা ও সময় — Eduvelto Speak | Eduvelto',
    description:
      'সংখ্যা, সময় ও দিন ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Numbers, Time and Days — Eduvelto Speak',
    descriptionEn:
      'Numbers, Time and Days unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/my-family-my-home': {
    title: 'আমার পরিবার, আমার বাড়ি — Eduvelto Speak | Eduvelto',
    description:
      'আমার পরিবার, আমার বাড়ি ইউনিট — পরিবারের সদস্য, বাড়ির ঘর ও জিনিসপত্র। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'আমার পরিবার, আমার বাড়ি',
    titleEn: 'My Family, My Home — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'My Family, My Home unit — family members, rooms of the house and things in it. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'My Family, My Home',
  },
  '/english-course/speak/lesson/my-family-my-home-1': {
    title: 'আমার পরিবার — Eduvelto Speak | Eduvelto',
    description:
      'পরিবারের সদস্যদের নাম আর পরিচয় — This is my father, I have two brothers। খেলে শিখুন। Eduvelto।',
    crumb: 'আমার পরিবার',
    titleEn: 'My Family — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Name the members of your family and introduce them — This is my father, I have two brothers. Learn by playing. Eduvelto.',
    crumbEn: 'My Family',
  },
  '/english-course/speak/lesson/my-family-my-home-2': {
    title: 'বাড়ির ঘর — Eduvelto Speak | Eduvelto',
    description:
      'শোবার ঘর, রান্নাঘর, বসার ঘর — ঘরের নাম বলা। খেলে শিখুন। Eduvelto।',
    crumb: 'বাড়ির ঘর',
    titleEn: 'Rooms of the House — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Name the rooms of a house — bedroom, kitchen, living room. Learn by playing. Eduvelto.',
    crumbEn: 'Rooms of the House',
  },
  '/english-course/speak/lesson/my-family-my-home-3': {
    title: 'This is / That is — পরিচয় করানো — Eduvelto Speak | Eduvelto',
    description:
      'কাছের ও দূরের জিনিসের পরিচয় দেওয়া — This is my sister, That is my house। খেলে শিখুন। Eduvelto।',
    crumb: 'This is / That is — পরিচয় করানো',
    titleEn: 'This Is / That Is — Introducing — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Introduce things near and far — This is my sister, That is my house. Learn by playing. Eduvelto.',
    crumbEn: 'This Is / That Is',
  },
  '/english-course/speak/guidebook/my-family-my-home': {
    title: 'গাইডবুক · পরিবার ও বাড়ি — Eduvelto Speak | Eduvelto',
    description:
      'আমার পরিবার, আমার বাড়ি ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · My Family, My Home — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'My Family, My Home unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/my-family-my-home': {
    title: 'চূড়ান্ত পরীক্ষা — পরিবার — Eduvelto Speak | Eduvelto',
    description:
      'আমার পরিবার, আমার বাড়ি ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — My Family, My Home — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'My Family, My Home unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/daily-routine': {
    title: 'প্রতিদিনের রুটিন — Eduvelto Speak | Eduvelto',
    description:
      'প্রতিদিনের রুটিন ইউনিট — ঘুম থেকে ওঠা থেকে ঘুমাতে যাওয়া। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'প্রতিদিনের রুটিন',
    titleEn: 'Daily Routine — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Daily Routine unit — from waking up to going to bed. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Daily Routine',
  },
  '/english-course/speak/lesson/daily-routine-1': {
    title: 'সকালে যা করি — Eduvelto Speak | Eduvelto',
    description:
      'ঘুম থেকে ওঠা, দাঁত মাজা, নাশতা খাওয়া — I wake up at six o’clock। খেলে শিখুন। Eduvelto।',
    crumb: 'সকালে যা করি',
    titleEn: 'My Morning — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Waking up, brushing teeth, eating breakfast — I wake up at six o’clock. Learn by playing. Eduvelto.',
    crumbEn: 'My Morning',
  },
  '/english-course/speak/lesson/daily-routine-2': {
    title: 'দিনের বাকি সময় — Eduvelto Speak | Eduvelto',
    description:
      'স্কুলে যাওয়া, বাড়ি ফেরা, বাড়ির কাজ আর ঘুম — I go to school at eight o’clock। খেলে শিখুন। Eduvelto।',
    crumb: 'দিনের বাকি সময়',
    titleEn: 'The Rest of My Day — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Going to school, coming home, homework and bed — I go to school at eight o’clock. Learn by playing. Eduvelto.',
    crumbEn: 'The Rest of My Day',
  },
  '/english-course/speak/lesson/daily-routine-3': {
    title: 'আমার রুটিন বলি — Eduvelto Speak | Eduvelto',
    description:
      'first, then, after that দিয়ে পুরো রুটিন বলা। খেলে শিখুন। Eduvelto।',
    crumb: 'আমার রুটিন বলি',
    titleEn: 'Telling My Routine — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Tell the whole routine with first, then, after that. Learn by playing. Eduvelto.',
    crumbEn: 'Telling My Routine',
  },
  '/english-course/speak/guidebook/daily-routine': {
    title: 'গাইডবুক · প্রতিদিনের রুটিন — Eduvelto Speak | Eduvelto',
    description:
      'প্রতিদিনের রুটিন ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Daily Routine — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Daily Routine unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/daily-routine': {
    title: 'চূড়ান্ত পরীক্ষা — রুটিন — Eduvelto Speak | Eduvelto',
    description:
      'প্রতিদিনের রুটিন ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Daily Routine — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Daily Routine unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  // Speak Batch 3 (3 Dec 2026): Units 6–8 — Simple Present;
  // Simple Past; Asking Questions. Level 2 (Elementary).
  '/english-course/speak/unit/simple-present': {
    title: 'সাধারণ বর্তমান কাল — Eduvelto Speak | Eduvelto',
    description:
      'সাধারণ বর্তমান কাল ইউনিট — প্রতিদিনের অভ্যাস, he/she-এর সঙ্গে s/es আর চিরন্তন সত্য। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'সাধারণ বর্তমান কাল',
    titleEn: 'Simple Present — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Simple Present unit — daily habits, he/she + s/es and eternal truths. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Simple Present',
  },
  '/english-course/speak/lesson/simple-present-1': {
    title: 'অভ্যাসের বাক্য — Eduvelto Speak | Eduvelto',
    description:
      'I/We/They-এর সঙ্গে অভ্যাসের বাক্য — I eat rice every day, They play football। খেলে শিখুন। Eduvelto।',
    crumb: 'অভ্যাসের বাক্য',
    titleEn: 'Habits — I, We, They — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Habits with I, We, They — I eat rice every day, They play football. Learn by playing. Eduvelto.',
    crumbEn: 'Habits — I, We, They',
  },
  '/english-course/speak/lesson/simple-present-2': {
    title: 'সে + s/es — Eduvelto Speak | Eduvelto',
    description:
      'he/she/it-এর সঙ্গে s/es — She plays, He watches, It rains। খেলে শিখুন। Eduvelto।',
    crumb: 'সে + s/es',
    titleEn: 'He, She, It + s/es — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'He, She, It + s/es — She plays, He watches, It rains. Learn by playing. Eduvelto.',
    crumbEn: 'He, She, It + s/es',
  },
  '/english-course/speak/lesson/simple-present-3': {
    title: 'চিরন্তন সত্য ও রুটিন — Eduvelto Speak | Eduvelto',
    description:
      'চিরন্তন সত্য আর Do/Does দিয়ে প্রশ্ন — The sun rises in the east, Does he play?। খেলে শিখুন। Eduvelto।',
    crumb: 'চিরন্তন সত্য ও রুটিন',
    titleEn: 'Facts and Routines — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Eternal truths and Do/Does questions — The sun rises in the east, Does he play? Learn by playing. Eduvelto.',
    crumbEn: 'Facts and Routines',
  },
  '/english-course/speak/guidebook/simple-present': {
    title: 'গাইডবুক · সাধারণ বর্তমান কাল — Eduvelto Speak | Eduvelto',
    description:
      'সাধারণ বর্তমান কাল ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Simple Present — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Simple Present unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/simple-present': {
    title: 'চূড়ান্ত পরীক্ষা — বর্তমান কাল — Eduvelto Speak | Eduvelto',
    description:
      'সাধারণ বর্তমান কাল ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Simple Present — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Simple Present unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/simple-past': {
    title: 'সাধারণ অতীত কাল — Eduvelto Speak | Eduvelto',
    description:
      'সাধারণ অতীত কাল ইউনিট — গতকালের কথা, was/were আর yesterday, last night, ago। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'সাধারণ অতীত কাল',
    titleEn: 'Simple Past — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Simple Past unit — yesterday’s stories, was/were, yesterday, last night, ago. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Simple Past',
  },
  '/english-course/speak/lesson/simple-past-1': {
    title: 'গতকাল — নিয়মিত ক্রিয়া — Eduvelto Speak | Eduvelto',
    description:
      'নিয়মিত ক্রিয়ায় -ed — played, watched, liked, studied। খেলে শিখুন। Eduvelto।',
    crumb: 'গতকাল — নিয়মিত ক্রিয়া',
    titleEn: 'Yesterday — Regular Verbs — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Regular past verbs with -ed — played, watched, liked, studied. Learn by playing. Eduvelto.',
    crumbEn: 'Yesterday — Regular Verbs',
  },
  '/english-course/speak/lesson/simple-past-2': {
    title: 'অনিয়মিত ক্রিয়া — Eduvelto Speak | Eduvelto',
    description:
      'অনিয়মিত past রূপ — went, ate, saw, bought, did। খেলে শিখুন। Eduvelto।',
    crumb: 'অনিয়মিত ক্রিয়া',
    titleEn: 'Irregular Verbs — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Irregular past forms — went, ate, saw, bought, did. Learn by playing. Eduvelto.',
    crumbEn: 'Irregular Verbs',
  },
  '/english-course/speak/lesson/simple-past-3': {
    title: 'was/were আর সময় — Eduvelto Speak | Eduvelto',
    description:
      'was/were আর সময়ের কথা — I was at home yesterday, They were happy। খেলে শিখুন। Eduvelto।',
    crumb: 'was/were আর সময়',
    titleEn: 'Was/Were + Time Words — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Was/were and time words — I was at home yesterday, They were happy. Learn by playing. Eduvelto.',
    crumbEn: 'Was/Were + Time Words',
  },
  '/english-course/speak/guidebook/simple-past': {
    title: 'গাইডবুক · সাধারণ অতীত কাল — Eduvelto Speak | Eduvelto',
    description:
      'সাধারণ অতীত কাল ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Simple Past — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Simple Past unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/simple-past': {
    title: 'চূড়ান্ত পরীক্ষা — অতীত কাল — Eduvelto Speak | Eduvelto',
    description:
      'সাধারণ অতীত কাল ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Simple Past — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Simple Past unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/asking-questions': {
    title: 'প্রশ্ন করা — Eduvelto Speak | Eduvelto',
    description:
      'প্রশ্ন করা ইউনিট — What, Where, When, Who, Why, How আর do/does/did। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'প্রশ্ন করা',
    titleEn: 'Asking Questions — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Asking Questions unit — What, Where, When, Who, Why, How and do/does/did. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Asking Questions',
  },
  '/english-course/speak/lesson/asking-questions-1': {
    title: 'Wh-প্রশ্ন — Eduvelto Speak | Eduvelto',
    description:
      'Wh-প্রশ্ন — What, Where, When, Who দিয়ে তথ্য জানতে চাওয়া। খেলে শিখুন। Eduvelto।',
    crumb: 'Wh-প্রশ্ন',
    titleEn: 'Wh-Questions — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Wh-questions — ask for information with What, Where, When, Who. Learn by playing. Eduvelto.',
    crumbEn: 'Wh-Questions',
  },
  '/english-course/speak/lesson/asking-questions-2': {
    title: 'কেন/কীভাবে + Do/Does — Eduvelto Speak | Eduvelto',
    description:
      'Why, How আর Do/Does দিয়ে হ্যাঁ/না প্রশ্ন — Do you like tea? Does she play?। খেলে শিখুন। Eduvelto।',
    crumb: 'কেন/কীভাবে + Do/Does',
    titleEn: 'Why/How + Do/Does — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Why, How and Do/Does Yes/No questions — Do you like tea? Does she play? Learn by playing. Eduvelto.',
    crumbEn: 'Why/How + Do/Does',
  },
  '/english-course/speak/lesson/asking-questions-3': {
    title: 'Did + অতীতের প্রশ্ন — Eduvelto Speak | Eduvelto',
    description:
      'Did + মূল ক্রিয়া দিয়ে অতীতের প্রশ্ন — Did you go? What did you eat?। খেলে শিখুন। Eduvelto।',
    crumb: 'Did + অতীতের প্রশ্ন',
    titleEn: 'Did + Past Questions — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Past questions with Did + base verb — Did you go? What did you eat? Learn by playing. Eduvelto.',
    crumbEn: 'Did + Past Questions',
  },
  '/english-course/speak/guidebook/asking-questions': {
    title: 'গাইডবুক · প্রশ্ন করা — Eduvelto Speak | Eduvelto',
    description:
      'প্রশ্ন করা ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Asking Questions — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Asking Questions unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/asking-questions': {
    title: 'চূড়ান্ত পরীক্ষা — প্রশ্ন করা — Eduvelto Speak | Eduvelto',
    description:
      'প্রশ্ন করা ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Asking Questions — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Asking Questions unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/shopping-market': {
    title: 'বাজার ও কেনাকাটা — Eduvelto Speak | Eduvelto',
    description:
      'বাজার ও কেনাকাটা ইউনিট — দাম জানা, দরদাম করা, টাকা দেওয়া। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'বাজার ও কেনাকাটা',
    titleEn: 'Shopping & Market — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Shopping & Market unit — ask prices, bargain, pay. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Shopping & Market',
  },
  '/english-course/speak/lesson/shopping-market-1': {
    title: 'দাম জিজ্ঞাসা — Eduvelto Speak | Eduvelto',
    description:
      'দাম জানা — How much is this? How much are these? দিয়ে দাম জিজ্ঞাসা। খেলে শিখুন। Eduvelto।',
    crumb: 'দাম জিজ্ঞাসা',
    titleEn: 'Asking the Price — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Asking prices — ask how much with How much is this? How much are these? Learn by playing. Eduvelto.',
    crumbEn: 'Asking the Price',
  },
  '/english-course/speak/lesson/shopping-market-2': {
    title: 'দরদাম করা — Eduvelto Speak | Eduvelto',
    description:
      'দরদাম — It is too expensive. Can you give a discount? দিয়ে ছাড় চাওয়া। খেলে শিখুন। Eduvelto।',
    crumb: 'দরদাম করা',
    titleEn: 'Bargaining — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Bargaining — ask for a lower price with It is too expensive. Can you give a discount? Learn by playing. Eduvelto.',
    crumbEn: 'Bargaining',
  },
  '/english-course/speak/lesson/shopping-market-3': {
    title: 'টাকা দেওয়া — Eduvelto Speak | Eduvelto',
    description:
      'টাকা দেওয়া — Here is the money. Do you have change? কেজিতে কেনা। খেলে শিখুন। Eduvelto।',
    crumb: 'টাকা দেওয়া',
    titleEn: 'Paying — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Paying — Here is the money. Do you have change? Buy by the kilo. Learn by playing. Eduvelto.',
    crumbEn: 'Paying',
  },
  '/english-course/speak/guidebook/shopping-market': {
    title: 'গাইডবুক · বাজার ও কেনাকাটা — Eduvelto Speak | Eduvelto',
    description:
      'বাজার ও কেনাকাটা ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Shopping & Market — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Shopping & Market unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/shopping-market': {
    title: 'চূড়ান্ত পরীক্ষা — বাজার ও কেনাকাটা — Eduvelto Speak',
    description:
      'বাজার ও কেনাকাটা ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Shopping & Market — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Shopping & Market unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/directions-places': {
    title: 'পথ ও জায়গা — Eduvelto Speak | Eduvelto',
    description:
      'পথ ও জায়গা ইউনিট — Where is the...? পথ জিজ্ঞাসা, কাছে-দূরে, জায়গার নাম। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'পথ ও জায়গা',
    titleEn: 'Directions & Places — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Directions & Places unit — ask Where is the...? Near, far and place names. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Directions & Places',
  },
  '/english-course/speak/lesson/directions-places-1': {
    title: 'পথ জিজ্ঞাসা — Eduvelto Speak | Eduvelto',
    description:
      'পথ জিজ্ঞাসা — Excuse me, where is the hospital? Go straight. Turn left. Turn right.। খেলে শিখুন। Eduvelto।',
    crumb: 'পথ জিজ্ঞাসা',
    titleEn: 'Asking the Way — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Asking the way — Excuse me, where is the hospital? Go straight. Turn left. Turn right. Learn by playing. Eduvelto.',
    crumbEn: 'Asking the Way',
  },
  '/english-course/speak/lesson/directions-places-2': {
    title: 'কাছে না দূরে — Eduvelto Speak | Eduvelto',
    description:
      'কাছে-দূরে — It is near. It is far. next to, in front of, behind দিয়ে অবস্থান। খেলে শিখুন। Eduvelto।',
    crumb: 'কাছে না দূরে',
    titleEn: 'Near or Far — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Near and far — It is near. It is far. Positions with next to, in front of, behind. Learn by playing. Eduvelto.',
    crumbEn: 'Near or Far',
  },
  '/english-course/speak/lesson/directions-places-3': {
    title: 'জায়গার নাম — Eduvelto Speak | Eduvelto',
    description:
      'জায়গার নাম — hospital, school, market, bank, mosque, station, post office। খেলে শিখুন। Eduvelto।',
    crumb: 'জায়গার নাম',
    titleEn: 'Place Names — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Place names — hospital, school, market, bank, mosque, station, post office. Learn by playing. Eduvelto.',
    crumbEn: 'Place Names',
  },
  '/english-course/speak/guidebook/directions-places': {
    title: 'গাইডবুক · পথ ও জায়গা — Eduvelto Speak | Eduvelto',
    description:
      'পথ ও জায়গা ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Directions & Places — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Directions & Places unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/directions-places': {
    title: 'চূড়ান্ত পরীক্ষা — পথ ও জায়গা — Eduvelto Speak | Eduvelto',
    description:
      'পথ ও জায়গা ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Directions & Places — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Directions & Places unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/picture-description-basics': {
    title: 'ছবি বর্ণনা — Eduvelto Speak | Eduvelto',
    description:
      'ছবি বর্ণনা ইউনিট — There is/There are, কী করছে, রং ও আকার। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'ছবি বর্ণনা',
    titleEn: 'Describing Pictures — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Describing Pictures unit — There is/There are, what people are doing, colours and sizes. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Describing Pictures',
  },
  '/english-course/speak/lesson/picture-description-basics-1': {
    title: 'There is / There are — Eduvelto Speak | Eduvelto',
    description:
      'There is/There are — একটি জিনিস থাকলে There is, একাধিক থাকলে There are। খেলে শিখুন। Eduvelto।',
    crumb: 'There is / There are',
    titleEn: 'There Is / There Are — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'There is / There are — one thing There is, more than one There are. Learn by playing. Eduvelto.',
    crumbEn: 'There Is / There Are',
  },
  '/english-course/speak/lesson/picture-description-basics-2': {
    title: 'মানুষ কী করছে — Eduvelto Speak | Eduvelto',
    description:
      'কী করছে — am/is/are + verb-ing দিয়ে বলা: A boy is playing.। খেলে শিখুন। Eduvelto।',
    crumb: 'মানুষ কী করছে',
    titleEn: 'What People Are Doing — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'What they are doing — am/is/are + verb-ing: A boy is playing. Learn by playing. Eduvelto.',
    crumbEn: 'What People Are Doing',
  },
  '/english-course/speak/lesson/picture-description-basics-3': {
    title: 'রং আর অনুভূতি — Eduvelto Speak | Eduvelto',
    description:
      'রং ও শেষকথা — The sky is blue. The trees are green. I like this picture.। খেলে শিখুন। Eduvelto।',
    crumb: 'রং আর অনুভূতি',
    titleEn: 'Colours & Feelings — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Colours and finishing — The sky is blue. The trees are green. I like this picture. Learn by playing. Eduvelto.',
    crumbEn: 'Colours & Feelings',
  },
  '/english-course/speak/guidebook/picture-description-basics': {
    title: 'গাইডবুক · ছবি বর্ণনা — Eduvelto Speak | Eduvelto',
    description:
      'ছবি বর্ণনা ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Describing Pictures — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Describing Pictures unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/picture-description-basics': {
    title: 'চূড়ান্ত পরীক্ষা — ছবি বর্ণনা — Eduvelto Speak | Eduvelto',
    description:
      'ছবি বর্ণনা ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Describing Pictures — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Describing Pictures unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/plans-and-future': {
    title: 'ভবিষ্যৎ পরিকল্পনা — Eduvelto Speak | Eduvelto',
    description:
      'ভবিষ্যৎ পরিকল্পনা ইউনিট — will, going to, tomorrow, next week। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'ভবিষ্যৎ পরিকল্পনা',
    titleEn: 'Plans and the Future — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Plans and the Future unit — will, going to, tomorrow, next week. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Plans and the Future',
  },
  '/english-course/speak/lesson/plans-and-future-1': {
    title: 'will দিয়ে ভবিষ্যৎ — Eduvelto Speak | Eduvelto',
    description:
      'will দিয়ে ভবিষ্যৎ — I will go to Dhaka tomorrow.। খেলে শিখুন। Eduvelto।',
    crumb: 'will দিয়ে ভবিষ্যৎ',
    titleEn: 'The Future with "will" — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'The future with "will" — I will go to Dhaka tomorrow. Learn by playing. Eduvelto.',
    crumbEn: 'The Future with "will"',
  },
  '/english-course/speak/lesson/plans-and-future-2': {
    title: 'going to দিয়ে পরিকল্পনা — Eduvelto Speak | Eduvelto',
    description:
      'going to দিয়ে পরিকল্পনা — I am going to visit my grandmother.। খেলে শিখুন। Eduvelto।',
    crumb: 'going to দিয়ে পরিকল্পনা',
    titleEn: 'Plans with "going to" — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Plans with "going to" — I am going to visit my grandmother. Learn by playing. Eduvelto.',
    crumbEn: 'Plans with "going to"',
  },
  '/english-course/speak/lesson/plans-and-future-3': {
    title: 'পরিকল্পনা করা — Eduvelto Speak | Eduvelto',
    description:
      'পরিকল্পনা করা — tomorrow, next week, next Friday। খেলে শিখুন। Eduvelto।',
    crumb: 'পরিকল্পনা করা',
    titleEn: 'Making Plans — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Making plans — tomorrow, next week, next Friday. Learn by playing. Eduvelto.',
    crumbEn: 'Making Plans',
  },
  '/english-course/speak/guidebook/plans-and-future': {
    title: 'গাইডবুক · ভবিষ্যৎ পরিকল্পনা — Eduvelto Speak | Eduvelto',
    description:
      'ভবিষ্যৎ পরিকল্পনা ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Plans and the Future — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Plans and the Future unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/plans-and-future': {
    title: 'চূড়ান্ত পরীক্ষা — ভবিষ্যৎ পরিকল্পনা — Eduvelto Speak',
    description:
      'ভবিষ্যৎ পরিকল্পনা ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Plans and the Future — Eduvelto Speak',
    descriptionEn:
      'Plans and the Future unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/polite-requests-opinions': {
    title: 'ভদ্র অনুরোধ ও মতামত — Eduvelto Speak | Eduvelto',
    description:
      'ভদ্র অনুরোধ ও মতামত ইউনিট — Could you...?, Please, I think...। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'ভদ্র অনুরোধ ও মতামত',
    titleEn: 'Polite Requests and Opinions — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Polite Requests and Opinions unit — Could you...?, Please, I think... Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Polite Requests and Opinions',
  },
  '/english-course/speak/lesson/polite-requests-opinions-1': {
    title: 'Could you...? দিয়ে অনুরোধ — Eduvelto Speak | Eduvelto',
    description:
      'Could you...? দিয়ে অনুরোধ — Could you help me, please?। খেলে শিখুন। Eduvelto।',
    crumb: 'Could you...? দিয়ে অনুরোধ',
    titleEn: 'Asking Politely with "Could you...?" — Eduvelto Speak',
    descriptionEn:
      'Asking politely with "Could you...?" — Could you help me, please? Learn by playing. Eduvelto.',
    crumbEn: 'Asking Politely with "Could you...?"',
  },
  '/english-course/speak/lesson/polite-requests-opinions-2': {
    title: 'ভদ্র শব্দ — Eduvelto Speak | Eduvelto',
    description:
      'ভদ্র শব্দ — Please, Thank you, Sorry, Excuse me। খেলে শিখুন। Eduvelto।',
    crumb: 'ভদ্র শব্দ',
    titleEn: 'Please, Thank You, Sorry — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Please, Thank You, Sorry — polite words for every day. Learn by playing. Eduvelto.',
    crumbEn: 'Please, Thank You, Sorry',
  },
  '/english-course/speak/lesson/polite-requests-opinions-3': {
    title: 'মতামত — Eduvelto Speak | Eduvelto',
    description:
      'মতামত — I think it is good. What do you think?। খেলে শিখুন। Eduvelto।',
    crumb: 'মতামত',
    titleEn: 'Sharing Opinions — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Sharing opinions — I think it is good. What do you think? Learn by playing. Eduvelto.',
    crumbEn: 'Sharing Opinions',
  },
  '/english-course/speak/guidebook/polite-requests-opinions': {
    title: 'গাইডবুক · ভদ্র অনুরোধ ও মতামত — Eduvelto Speak | Eduvelto',
    description:
      'ভদ্র অনুরোধ ও মতামত ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Polite Requests and Opinions — Eduvelto Speak',
    descriptionEn:
      'Polite Requests and Opinions unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/polite-requests-opinions': {
    title: 'চূড়ান্ত পরীক্ষা — ভদ্র অনুরোধ ও মতামত — Eduvelto Speak',
    description:
      'ভদ্র অনুরোধ ও মতামত ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Polite Requests and Opinions — Eduvelto Speak',
    descriptionEn:
      'Polite Requests and Opinions unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/small-talk-conversations': {
    title: 'ছোট কথা ও আসল কথোপকথন — Eduvelto Speak | Eduvelto',
    description:
      'ছোট কথা ও আসল কথোপকথন ইউনিট — ফোন, দাওয়াত, বিদায়। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'ছোট কথা ও আসল কথোপকথন',
    titleEn: 'Small Talk and Real Conversations — Eduvelto Speak',
    descriptionEn:
      'Small Talk and Real Conversations unit — phones, invitations, goodbyes. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Small Talk and Real Conversations',
  },
  '/english-course/speak/lesson/small-talk-conversations-1': {
    title: 'ফোনে কথা — Eduvelto Speak | Eduvelto',
    description:
      'ফোনে কথা — Hello, this is Rina. May I speak to Karim?। খেলে শিখুন। Eduvelto।',
    crumb: 'ফোনে কথা',
    titleEn: 'On the Phone — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'On the phone — Hello, this is Rina. May I speak to Karim? Learn by playing. Eduvelto.',
    crumbEn: 'On the Phone',
  },
  '/english-course/speak/lesson/small-talk-conversations-2': {
    title: 'দাওয়াত ও সময় — Eduvelto Speak | Eduvelto',
    description:
      'দাওয়াত ও সময় — Come to my house tomorrow.। খেলে শিখুন। Eduvelto।',
    crumb: 'দাওয়াত ও সময়',
    titleEn: 'Invitations and Appointments — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Invitations and appointments — Come to my house tomorrow. Learn by playing. Eduvelto.',
    crumbEn: 'Invitations and Appointments',
  },
  '/english-course/speak/lesson/small-talk-conversations-3': {
    title: 'দেখা ও বিদায় — Eduvelto Speak | Eduvelto',
    description:
      'দেখা ও বিদায় — How is your family? Goodbye, see you soon.। খেলে শিখুন। Eduvelto।',
    crumb: 'দেখা ও বিদায়',
    titleEn: 'Meeting People and Saying Goodbye — Eduvelto Speak',
    descriptionEn:
      'Meeting people and saying goodbye — How is your family? Goodbye, see you soon. Learn by playing. Eduvelto.',
    crumbEn: 'Meeting People and Saying Goodbye',
  },
  '/english-course/speak/guidebook/small-talk-conversations': {
    title: 'গাইডবুক · ছোট কথা ও আসল কথোপকথন — Eduvelto Speak | Eduvelto',
    description:
      'ছোট কথা ও আসল কথোপকথন ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Small Talk and Real Conversations — Eduvelto',
    descriptionEn:
      'Small Talk and Real Conversations unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/small-talk-conversations': {
    title: 'চূড়ান্ত পরীক্ষা — ছোট কথা ও আসল কথোপকথন — Eduvelto Speak',
    description:
      'ছোট কথা ও আসল কথোপকথন ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Small Talk and Real Conversations | Eduvelto',
    descriptionEn:
      'Small Talk and Real Conversations unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/present-continuous': {
    title: 'বর্তমান চলমান কাল — Eduvelto Speak | Eduvelto',
    description: 'বর্তমান চলমান কাল ইউনিট — এখন যা চলছে — am/is/are + verb-ing। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'বর্তমান চলমান কাল',
    titleEn: 'Present Continuous — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Present Continuous unit — What is happening now — am/is/are + verb-ing. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Present Continuous',
  },
  '/english-course/speak/lesson/present-continuous-1': {
    title: 'এখন কী করছি — Eduvelto Speak | Eduvelto',
    description: 'am/is/are + verb-ing — এখন যা চলছে। খেলে শিখুন। Eduvelto।',
    crumb: 'এখন কী করছি',
    titleEn: 'What I Am Doing Now — Eduvelto Speak | Eduvelto',
    descriptionEn: 'am/is/are + verb-ing — what is happening now. Learn by playing. Eduvelto.',
    crumbEn: 'What I Am Doing Now',
  },
  '/english-course/speak/lesson/present-continuous-2': {
    title: '-ing বানানো — Eduvelto Speak | Eduvelto',
    description: 'play → playing, make → making, run → running। খেলে শিখুন। Eduvelto।',
    crumb: '-ing বানানো',
    titleEn: 'Making the -ing Form — Eduvelto Speak | Eduvelto',
    descriptionEn: 'play → playing, make → making, run → running. Learn by playing. Eduvelto.',
    crumbEn: 'Making the -ing Form',
  },
  '/english-course/speak/lesson/present-continuous-3': {
    title: 'না-বোধক ও প্রশ্ন — Eduvelto Speak | Eduvelto',
    description: 'I am not sleeping. Are you reading? খেলে শিখুন। Eduvelto।',
    crumb: 'না-বোধক ও প্রশ্ন',
    titleEn: 'Negatives and Questions — Eduvelto Speak | Eduvelto',
    descriptionEn: 'I am not sleeping. Are you reading? Learn by playing. Eduvelto.',
    crumbEn: 'Negatives and Questions',
  },
  '/english-course/speak/guidebook/present-continuous': {
    title: 'গাইডবুক · বর্তমান চলমান কাল — Eduvelto Speak | Eduvelto',
    description: 'বর্তমান চলমান কাল ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Present Continuous — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Present Continuous unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/present-continuous': {
    title: 'চূড়ান্ত পরীক্ষা — বর্তমান চলমান কাল — Eduvelto Speak',
    description: 'বর্তমান চলমান কাল ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Present Continuous — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Present Continuous unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/making-comparisons': {
    title: 'তুলনা করা — Eduvelto Speak | Eduvelto',
    description: 'তুলনা করা ইউনিট — -er, more, the most দিয়ে তুলনা। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'তুলনা করা',
    titleEn: 'Making Comparisons — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Making Comparisons unit — Comparing with -er, more and the most. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Making Comparisons',
  },
  '/english-course/speak/lesson/making-comparisons-1': {
    title: '-er দিয়ে তুলনা — Eduvelto Speak | Eduvelto',
    description: 'tall → taller, big → bigger + than। খেলে শিখুন। Eduvelto।',
    crumb: '-er দিয়ে তুলনা',
    titleEn: 'Comparing with -er — Eduvelto Speak | Eduvelto',
    descriptionEn: 'tall → taller, big → bigger + than. Learn by playing. Eduvelto.',
    crumbEn: 'Comparing with -er',
  },
  '/english-course/speak/lesson/making-comparisons-2': {
    title: 'more দিয়ে তুলনা — Eduvelto Speak | Eduvelto',
    description: 'more beautiful, more interesting। খেলে শিখুন। Eduvelto।',
    crumb: 'more দিয়ে তুলনা',
    titleEn: 'Comparing with more — Eduvelto Speak | Eduvelto',
    descriptionEn: 'more beautiful, more interesting. Learn by playing. Eduvelto.',
    crumbEn: 'Comparing with more',
  },
  '/english-course/speak/lesson/making-comparisons-3': {
    title: 'সবচেয়ে বেশি — Eduvelto Speak | Eduvelto',
    description: 'the tallest, the most interesting — superlative রূপ। খেলে শিখুন। Eduvelto।',
    crumb: 'সবচেয়ে বেশি',
    titleEn: 'The Most of All — Eduvelto Speak | Eduvelto',
    descriptionEn: 'the tallest, the most interesting — the superlative form. Learn by playing. Eduvelto.',
    crumbEn: 'The Most of All',
  },
  '/english-course/speak/guidebook/making-comparisons': {
    title: 'গাইডবুক · তুলনা করা — Eduvelto Speak | Eduvelto',
    description: 'তুলনা করা ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Making Comparisons — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Making Comparisons unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/making-comparisons': {
    title: 'চূড়ান্ত পরীক্ষা — তুলনা করা — Eduvelto Speak | Eduvelto',
    description: 'তুলনা করা ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Making Comparisons — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Making Comparisons unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/ordering-food': {
    title: 'খাবার অর্ডার করা — Eduvelto Speak | Eduvelto',
    description: 'খাবার অর্ডার করা ইউনিট — I would like … Can I have …? বিল চাওয়া। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'খাবার অর্ডার করা',
    titleEn: 'Ordering Food — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Ordering Food unit — I would like … Can I have …? Asking for the bill. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Ordering Food',
  },
  '/english-course/speak/lesson/ordering-food-1': {
    title: 'I would like… — Eduvelto Speak | Eduvelto',
    description: 'I would like a plate of rice, please. খেলে শিখুন। Eduvelto।',
    crumb: 'I would like…',
    titleEn: 'I Would Like… — Eduvelto Speak | Eduvelto',
    descriptionEn: 'I would like a plate of rice, please. Learn by playing. Eduvelto.',
    crumbEn: 'I Would Like…',
  },
  '/english-course/speak/lesson/ordering-food-2': {
    title: 'খাবার সম্পর্কে জানা — Eduvelto Speak | Eduvelto',
    description: 'Is it spicy? What do you have today? খেলে শিখুন। Eduvelto।',
    crumb: 'খাবার সম্পর্কে জানা',
    titleEn: 'Asking About the Food — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Is it spicy? What do you have today? Learn by playing. Eduvelto.',
    crumbEn: 'Asking About the Food',
  },
  '/english-course/speak/lesson/ordering-food-3': {
    title: 'বিল চাওয়া — Eduvelto Speak | Eduvelto',
    description: 'Can I have the bill, please? The food was delicious! খেলে শিখুন। Eduvelto।',
    crumb: 'বিল চাওয়া',
    titleEn: 'Asking for the Bill — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Can I have the bill, please? The food was delicious! Learn by playing. Eduvelto.',
    crumbEn: 'Asking for the Bill',
  },
  '/english-course/speak/guidebook/ordering-food': {
    title: 'গাইডবুক · খাবার অর্ডার করা — Eduvelto Speak | Eduvelto',
    description: 'খাবার অর্ডার করা ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Ordering Food — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Ordering Food unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/ordering-food': {
    title: 'চূড়ান্ত পরীক্ষা — খাবার অর্ডার করা — Eduvelto Speak',
    description: 'খাবার অর্ডার করা ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Ordering Food — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Ordering Food unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/talking-about-travel': {
    title: 'ভ্রমণের কথা বলা — Eduvelto Speak | Eduvelto',
    description: 'ভ্রমণের কথা বলা ইউনিট — by bus/train, টিকিট, কতদিন থাকবেন। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'ভ্রমণের কথা বলা',
    titleEn: 'Talking About Travel — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Talking About Travel unit — By bus/train, tickets, and how long you will stay. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Talking About Travel',
  },
  '/english-course/speak/lesson/talking-about-travel-1': {
    title: 'কোথায় যাবো — Eduvelto Speak | Eduvelto',
    description: 'going to visit, by bus / by train। খেলে শিখুন। Eduvelto।',
    crumb: 'কোথায় যাবো',
    titleEn: 'Where I Am Going — Eduvelto Speak | Eduvelto',
    descriptionEn: 'going to visit, by bus / by train. Learn by playing. Eduvelto.',
    crumbEn: 'Where I Am Going',
  },
  '/english-course/speak/lesson/talking-about-travel-2': {
    title: 'টিকিট কেনা — Eduvelto Speak | Eduvelto',
    description: 'two tickets, How much is the ticket? খেলে শিখুন। Eduvelto।',
    crumb: 'টিকিট কেনা',
    titleEn: 'Buying Tickets — Eduvelto Speak | Eduvelto',
    descriptionEn: 'two tickets, How much is the ticket? Learn by playing. Eduvelto.',
    crumbEn: 'Buying Tickets',
  },
  '/english-course/speak/lesson/talking-about-travel-3': {
    title: 'ভ্রমণের গল্প — Eduvelto Speak | Eduvelto',
    description: 'The sea was beautiful. We stayed for three days. খেলে শিখুন। Eduvelto।',
    crumb: 'ভ্রমণের গল্প',
    titleEn: 'Telling a Trip Story — Eduvelto Speak | Eduvelto',
    descriptionEn: 'The sea was beautiful. We stayed for three days. Learn by playing. Eduvelto.',
    crumbEn: 'Telling a Trip Story',
  },
  '/english-course/speak/guidebook/talking-about-travel': {
    title: 'গাইডবুক · ভ্রমণের কথা বলা — Eduvelto Speak | Eduvelto',
    description: 'ভ্রমণের কথা বলা ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Talking About Travel — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Talking About Travel unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/talking-about-travel': {
    title: 'চূড়ান্ত পরীক্ষা — ভ্রমণের কথা বলা — Eduvelto Speak',
    description: 'ভ্রমণের কথা বলা ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Talking About Travel — Eduvelto Speak',
    descriptionEn: 'Talking About Travel unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/talking-about-weather': {
    title: 'আবহাওয়া নিয়ে কথা — Eduvelto Speak | Eduvelto',
    description: 'আবহাওয়া নিয়ে কথা ইউনিট — It is sunny/raining — আবহাওয়া ও ঋতু। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'আবহাওয়া নিয়ে কথা',
    titleEn: 'Talking About the Weather — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Talking About the Weather unit — It is sunny/raining — weather and seasons. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Talking About the Weather',
  },
  '/english-course/speak/lesson/talking-about-weather-1': {
    title: 'আজকের আবহাওয়া — Eduvelto Speak | Eduvelto',
    description: 'It is sunny / cloudy / raining। খেলে শিখুন। Eduvelto।',
    crumb: 'আজকের আবহাওয়া',
    titleEn: 'Today\'s Weather — Eduvelto Speak | Eduvelto',
    descriptionEn: 'It is sunny / cloudy / raining. Learn by playing. Eduvelto.',
    crumbEn: 'Today\'s Weather',
  },
  '/english-course/speak/lesson/talking-about-weather-2': {
    title: 'ঋতু ও পোশাক — Eduvelto Speak | Eduvelto',
    description: 'summer / winter, umbrella, drink more water। খেলে শিখুন। Eduvelto।',
    crumb: 'ঋতু ও পোশাক',
    titleEn: 'Seasons and Clothes — Eduvelto Speak | Eduvelto',
    descriptionEn: 'summer / winter, umbrella, drink more water. Learn by playing. Eduvelto.',
    crumbEn: 'Seasons and Clothes',
  },
  '/english-course/speak/lesson/talking-about-weather-3': {
    title: 'আগামীকালের আবহাওয়া — Eduvelto Speak | Eduvelto',
    description: 'It will rain tomorrow. What will the weather be like? খেলে শিখুন। Eduvelto।',
    crumb: 'আগামীকালের আবহাওয়া',
    titleEn: 'Tomorrow\'s Weather — Eduvelto Speak | Eduvelto',
    descriptionEn: 'It will rain tomorrow. What will the weather be like? Learn by playing. Eduvelto.',
    crumbEn: 'Tomorrow\'s Weather',
  },
  '/english-course/speak/guidebook/talking-about-weather': {
    title: 'গাইডবুক · আবহাওয়া নিয়ে কথা — Eduvelto Speak | Eduvelto',
    description: 'আবহাওয়া নিয়ে কথা ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Talking About the Weather — Eduvelto Speak',
    descriptionEn: 'Talking About the Weather unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/talking-about-weather': {
    title: 'চূড়ান্ত পরীক্ষা — আবহাওয়া নিয়ে কথা — Eduvelto Speak',
    description: 'আবহাওয়া নিয়ে কথা ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Talking About the Weather — Eduvelto Speak',
    descriptionEn: 'Talking About the Weather unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/everyday-problems': {
    title: 'দৈনন্দিন সমস্যা ও সমাধান — Eduvelto Speak | Eduvelto',
    description: 'দৈনন্দিন সমস্যা ও সমাধান ইউনিট — সমস্যা বলা, সাহায্য চাওয়া, You should …। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'দৈনন্দিন সমস্যা ও সমাধান',
    titleEn: 'Everyday Problems and Solutions — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Everyday Problems and Solutions unit — Describing a problem, asking for help, and You should …. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Everyday Problems and Solutions',
  },
  '/english-course/speak/lesson/everyday-problems-1': {
    title: 'সমস্যা বলা — Eduvelto Speak | Eduvelto',
    description: 'I have a problem. My phone is not working. খেলে শিখুন। Eduvelto।',
    crumb: 'সমস্যা বলা',
    titleEn: 'Saying the Problem — Eduvelto Speak | Eduvelto',
    descriptionEn: 'I have a problem. My phone is not working. Learn by playing. Eduvelto.',
    crumbEn: 'Saying the Problem',
  },
  '/english-course/speak/lesson/everyday-problems-2': {
    title: 'সাহায্য চাওয়া ও পরামর্শ — Eduvelto Speak | Eduvelto',
    description: 'Can you help me, please? You should… খেলে শিখুন। Eduvelto।',
    crumb: 'সাহায্য চাওয়া ও পরামর্শ',
    titleEn: 'Asking for Help and Advice — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Can you help me, please? You should… Learn by playing. Eduvelto.',
    crumbEn: 'Asking for Help and Advice',
  },
  '/english-course/speak/lesson/everyday-problems-3': {
    title: 'সমস্যা মিটে গেছে — Eduvelto Speak | Eduvelto',
    description: 'Thank you! The problem is solved. খেলে শিখুন। Eduvelto।',
    crumb: 'সমস্যা মিটে গেছে',
    titleEn: 'The Problem Is Solved — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Thank you! The problem is solved. Learn by playing. Eduvelto.',
    crumbEn: 'The Problem Is Solved',
  },
  '/english-course/speak/guidebook/everyday-problems': {
    title: 'গাইডবুক · দৈনন্দিন সমস্যা ও সমাধান — Eduvelto Speak',
    description: 'দৈনন্দিন সমস্যা ও সমাধান ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Everyday Problems and Solutions — Eduvelto Speak',
    descriptionEn: 'Everyday Problems and Solutions unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/everyday-problems': {
    title: 'চূড়ান্ত পরীক্ষা — দৈনন্দিন সমস্যা ও সমাধান — Eduvelto Speak',
    description: 'দৈনন্দিন সমস্যা ও সমাধান ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Everyday Problems and Solutions | Eduvelto',
    descriptionEn: 'Everyday Problems and Solutions unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/articles': {
    title: 'Articles — a, an, the — Eduvelto Speak | Eduvelto',
    description: 'Articles — a, an, the ইউনিট — a/an অনির্দিষ্ট একটি, the নির্দিষ্ট কিছু। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'Articles — a, an, the',
    titleEn: 'Articles — a, an, the — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Articles — a, an, the unit — a/an for one, not specific; the for something specific. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Articles — a, an, the',
  },
  '/english-course/speak/lesson/articles-1': {
    title: 'a নাকি an — Eduvelto Speak | Eduvelto',
    description: 'স্বরধ্বনি হলে an, ব্যঞ্জনধ্বনি হলে a। খেলে শিখুন। Eduvelto।',
    crumb: 'a নাকি an',
    titleEn: 'a or an — Eduvelto Speak | Eduvelto',
    descriptionEn: 'A vowel sound takes an, a consonant sound takes a. Learn by playing. Eduvelto.',
    crumbEn: 'a or an',
  },
  '/english-course/speak/lesson/articles-2': {
    title: 'the কখন — Eduvelto Speak | Eduvelto',
    description: 'নির্দিষ্ট কিছু — the sun, the book on the table। খেলে শিখুন। Eduvelto।',
    crumb: 'the কখন',
    titleEn: 'When to Use the — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Something specific — the sun, the book on the table. Learn by playing. Eduvelto.',
    crumbEn: 'When to Use the',
  },
  '/english-course/speak/lesson/articles-3': {
    title: 'তিনটি একসঙ্গে — Eduvelto Speak | Eduvelto',
    description: 'a, an, the — ঠিকটি বেছে নেওয়া। খেলে শিখুন। Eduvelto।',
    crumb: 'তিনটি একসঙ্গে',
    titleEn: 'a, an, the Together — Eduvelto Speak | Eduvelto',
    descriptionEn: 'a, an, the — picking the right one. Learn by playing. Eduvelto.',
    crumbEn: 'a, an, the Together',
  },
  '/english-course/speak/guidebook/articles': {
    title: 'গাইডবুক · Articles — a, an, the — Eduvelto Speak | Eduvelto',
    description: 'Articles — a, an, the ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Articles — a, an, the — Eduvelto Speak',
    descriptionEn: 'Articles — a, an, the unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/articles': {
    title: 'চূড়ান্ত পরীক্ষা — Articles — a, an, the — Eduvelto Speak',
    description: 'Articles — a, an, the ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Articles — a, an, the — Eduvelto Speak',
    descriptionEn: 'Articles — a, an, the unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/prepositions': {
    title: 'Prepositions — in, on, at — Eduvelto Speak | Eduvelto',
    description: 'Prepositions — in, on, at ইউনিট — জায়গা ও সময়ে in, on, at। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'Prepositions — in, on, at',
    titleEn: 'Prepositions — in, on, at — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Prepositions — in, on, at unit — in, on, at for places and time. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Prepositions — in, on, at',
  },
  '/english-course/speak/lesson/prepositions-1': {
    title: 'জায়গা বোঝাতে — Eduvelto Speak | Eduvelto',
    description: 'in Dhaka, on the table, at school। খেলে শিখুন। Eduvelto।',
    crumb: 'জায়গা বোঝাতে',
    titleEn: 'Places — Eduvelto Speak | Eduvelto',
    descriptionEn: 'in Dhaka, on the table, at school. Learn by playing. Eduvelto.',
    crumbEn: 'Places',
  },
  '/english-course/speak/lesson/prepositions-2': {
    title: 'সময় বোঝাতে — Eduvelto Speak | Eduvelto',
    description: 'in January, on Friday, at 8 o’clock। খেলে শিখুন। Eduvelto।',
    crumb: 'সময় বোঝাতে',
    titleEn: 'Time — Eduvelto Speak | Eduvelto',
    descriptionEn: 'in January, on Friday, at 8 o’clock. Learn by playing. Eduvelto.',
    crumbEn: 'Time',
  },
  '/english-course/speak/lesson/prepositions-3': {
    title: 'স্থির বাক্যাংশ — Eduvelto Speak | Eduvelto',
    description: 'in front of, next to, behind। খেলে শিখুন। Eduvelto।',
    crumb: 'স্থির বাক্যাংশ',
    titleEn: 'Fixed Phrases — Eduvelto Speak | Eduvelto',
    descriptionEn: 'in front of, next to, behind. Learn by playing. Eduvelto.',
    crumbEn: 'Fixed Phrases',
  },
  '/english-course/speak/guidebook/prepositions': {
    title: 'গাইডবুক · Prepositions — in, on, at — Eduvelto Speak',
    description: 'Prepositions — in, on, at ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Prepositions — in, on, at — Eduvelto Speak',
    descriptionEn: 'Prepositions — in, on, at unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/prepositions': {
    title: 'চূড়ান্ত পরীক্ষা — Prepositions — in, on, at | Eduvelto',
    description: 'Prepositions — in, on, at ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Prepositions — in, on, at — Eduvelto Speak',
    descriptionEn: 'Prepositions — in, on, at unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/past-experiences': {
    title: 'অতীতের অভিজ্ঞতা বলা — Eduvelto Speak | Eduvelto',
    description: 'অতীতের অভিজ্ঞতা বলা ইউনিট — first, then, finally দিয়ে অতীতের গল্প। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'অতীতের অভিজ্ঞতা বলা',
    titleEn: 'Talking About Past Experiences — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Talking About Past Experiences unit — Past stories with first, then, finally. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Talking About Past Experiences',
  },
  '/english-course/speak/lesson/past-experiences-1': {
    title: 'গল্পের ক্রম — Eduvelto Speak | Eduvelto',
    description: 'first, then, after that, finally। খেলে শিখুন। Eduvelto।',
    crumb: 'গল্পের ক্রম',
    titleEn: 'The Order of a Story — Eduvelto Speak | Eduvelto',
    descriptionEn: 'first, then, after that, finally. Learn by playing. Eduvelto.',
    crumbEn: 'The Order of a Story',
  },
  '/english-course/speak/lesson/past-experiences-2': {
    title: 'কেমন ছিল — Eduvelto Speak | Eduvelto',
    description: 'was/were, wonderful day, very happy। খেলে শিখুন। Eduvelto।',
    crumb: 'কেমন ছিল',
    titleEn: 'How It Was — Eduvelto Speak | Eduvelto',
    descriptionEn: 'was/were, wonderful day, very happy. Learn by playing. Eduvelto.',
    crumbEn: 'How It Was',
  },
  '/english-course/speak/lesson/past-experiences-3': {
    title: 'কখনো যাইনি — Eduvelto Speak | Eduvelto',
    description: 'I have never been to Dhaka. I have visited Cox’s Bazar. খেলে শিখুন। Eduvelto।',
    crumb: 'কখনো যাইনি',
    titleEn: 'I Have Never Been — Eduvelto Speak | Eduvelto',
    descriptionEn: 'I have never been to Dhaka. I have visited Cox’s Bazar. Learn by playing. Eduvelto.',
    crumbEn: 'I Have Never Been',
  },
  '/english-course/speak/guidebook/past-experiences': {
    title: 'গাইডবুক · অতীতের অভিজ্ঞতা বলা — Eduvelto Speak | Eduvelto',
    description: 'অতীতের অভিজ্ঞতা বলা ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Talking About Past Experiences — Eduvelto Speak',
    descriptionEn: 'Talking About Past Experiences unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/past-experiences': {
    title: 'চূড়ান্ত পরীক্ষা — অতীতের অভিজ্ঞতা বলা — Eduvelto Speak',
    description: 'অতীতের অভিজ্ঞতা বলা ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Talking About Past Experiences — Eduvelto Speak',
    descriptionEn: 'Talking About Past Experiences unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/unit/short-story': {
    title: 'ছোট গল্প পড়া ও বলা — Eduvelto Speak | Eduvelto',
    description: 'ছোট গল্প পড়া ও বলা ইউনিট — Once there was … — গল্পের ছক ও পুনরায় বলা। তিনটি ছোট পাঠ। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'ছোট গল্প পড়া ও বলা',
    titleEn: 'Reading and Telling a Short Story — Eduvelto Speak',
    descriptionEn: 'Reading and Telling a Short Story unit — Once there was … — the story frame and retelling. Three tiny lessons. Completely free. Eduvelto.',
    crumbEn: 'Reading and Telling a Short Story',
  },
  '/english-course/speak/lesson/short-story-1': {
    title: 'গল্পের শুরু — Eduvelto Speak | Eduvelto',
    description: 'Once there was a boy named Rahim. খেলে শিখুন। Eduvelto।',
    crumb: 'গল্পের শুরু',
    titleEn: 'Starting a Story — Eduvelto Speak | Eduvelto',
    descriptionEn: 'Once there was a boy named Rahim. Learn by playing. Eduvelto.',
    crumbEn: 'Starting a Story',
  },
  '/english-course/speak/lesson/short-story-2': {
    title: 'তারপর কী হলো — Eduvelto Speak | Eduvelto',
    description: 'One day he went to the market. He saw a small bird. খেলে শিখুন। Eduvelto।',
    crumb: 'তারপর কী হলো',
    titleEn: 'What Happened Then — Eduvelto Speak | Eduvelto',
    descriptionEn: 'One day he went to the market. He saw a small bird. Learn by playing. Eduvelto.',
    crumbEn: 'What Happened Then',
  },
  '/english-course/speak/lesson/short-story-3': {
    title: 'গল্পের শেষ ও মতামত — Eduvelto Speak | Eduvelto',
    description: 'The bird flew away happily. I liked the story because… খেলে শিখুন। Eduvelto।',
    crumb: 'গল্পের শেষ ও মতামত',
    titleEn: 'Ending and Opinion — Eduvelto Speak | Eduvelto',
    descriptionEn: 'The bird flew away happily. I liked the story because… Learn by playing. Eduvelto.',
    crumbEn: 'Ending and Opinion',
  },
  '/english-course/speak/guidebook/short-story': {
    title: 'গাইডবুক · ছোট গল্প পড়া ও বলা — Eduvelto Speak | Eduvelto',
    description: 'ছোট গল্প পড়া ও বলা ইউনিটের গাইডবুক — মূল বাক্য, নিয়ম ও মনে রাখার কথা। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'গাইডবুক',
    titleEn: 'Guidebook · Reading and Telling a Short Story | Eduvelto',
    descriptionEn: 'Reading and Telling a Short Story unit guidebook — key phrases, rules and things to remember. Completely free. Eduvelto.',
    crumbEn: 'Guidebook',
  },
  '/english-course/speak/exam/short-story': {
    title: 'চূড়ান্ত পরীক্ষা — ছোট গল্প পড়া ও বলা — Eduvelto Speak',
    description: 'ছোট গল্প পড়া ও বলা ইউনিটের চূড়ান্ত পরীক্ষা — ২০টি MCQ। ৭০% পেলে Spoken সার্টিফিকেটের জন্য যোগ্য হবেন। সম্পূর্ণ ফ্রি। Eduvelto।',
    crumb: 'চূড়ান্ত পরীক্ষা',
    titleEn: 'Final Test — Reading and Telling a Short Story | Eduvelto',
    descriptionEn: 'Reading and Telling a Short Story unit final test — 20 MCQs. Score 70% to qualify for the Spoken certificate. Completely free. Eduvelto.',
    crumbEn: 'Final Test',
  },
  '/english-course/speak/certificate': {
    title: 'Spoken সার্টিফিকেট — Eduvelto Speak | Eduvelto',
    description:
      'Eduvelto Speak-এর অফিসিয়াল কোর্স-সমাপনী সার্টিফিকেট — সব পাঠ শেষ করে চূড়ান্ত পরীক্ষায় ৭০% পেলেই পাবেন। সরকারি বা একাডেমিক সার্টিফিকেট নয়। Eduvelto।',
    crumb: 'সার্টিফিকেট',
    titleEn: 'Spoken Certificate — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Eduvelto Speak course-completion certificate — finish all lessons and score 70% in the final test. Not a government or academic credential. Eduvelto.',
    crumbEn: 'Certificate',
  },
  // Eduvelto Speak Phase B (1 Dec 2026): Daily Challenge, roleplay,
  // shop, games hub + 8 games. Static strings only.
  '/english-course/speak/daily': {
    title: 'আজকের চ্যালেঞ্জ — Eduvelto Speak | Eduvelto',
    description:
      'প্রতিদিন একটি ছোট মিশ্র অনুশীলন — ৫টি প্রশ্ন, +১০ XP ও ধারার দিন। Eduvelto Speak দৈনিক চ্যালেঞ্জ। Eduvelto।',
    crumb: 'আজকের চ্যালেঞ্জ',
    titleEn: 'Daily Challenge — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'One short mixed drill a day — 5 questions, +10 XP and a streak day. Eduvelto Speak daily challenge. Eduvelto.',
    crumbEn: 'Daily Challenge',
  },
  '/english-course/speak/roleplay': {
    title: 'রোলপ্লে — Eduvelto Speak | Eduvelto',
    description:
      'বাস্তব পরিস্থিতিতে সঠিক উত্তর বেছে নিয়ে মাইকে বলে শোনান — স্কুলে, নতুন বন্ধুর সঙ্গে, বিদায়ে। Eduvelto।',
    crumb: 'রোলপ্লে',
    titleEn: 'Roleplay — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Pick the right reply in a real situation and say it aloud — at school, with a new friend, at goodbye. Eduvelto.',
    crumbEn: 'Roleplay',
  },
  '/english-course/speak/shop': {
    title: 'মিঠুর সাজ — Eduvelto Speak | Eduvelto',
    description:
      'অর্জিত রত্ন দিয়ে মিঠুর জন্য সাজ কিনুন — টুপি, স্কার্ফ, হেডফোন। টাকা নয়, শুধু শেখা। Eduvelto।',
    crumb: 'মিঠুর সাজ',
    titleEn: 'Mithu’s Shop — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Spend earned gems on outfits for Mithu — cap, scarf, headphones. Not money, only learning. Eduvelto.',
    crumbEn: 'Mithu’s Shop',
  },
  '/english-course/speak/games': {
    title: 'খেলার ঘর — Eduvelto Speak | Eduvelto',
    description:
      'খেলতে খেলতে ইংরেজি — শব্দ মেলানো, বানান, বাক্য গঠন, শুনে বেছে নেওয়া, জ্ঞান অভিযান আরও অনেক কিছু। Eduvelto।',
    crumb: 'খেলার ঘর',
    titleEn: 'Games — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Learn English by playing — word matching, spelling, sentence building, listen & choose, knowledge quest and more. Eduvelto.',
    crumbEn: 'Games',
  },
  '/english-course/speak/games/word-matching': {
    title: 'শব্দ মেলানো — Eduvelto Speak | Eduvelto',
    description:
      'ইংরেজি শব্দের সঙ্গে তার বাংলা অর্থ মেলান — ৩ রাউন্ড, ১৮ জোড়া। খেলে শিখুন। Eduvelto।',
    crumb: 'শব্দ মেলানো',
    titleEn: 'Word Matching — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Match English words with their Bangla meanings — 3 rounds, 18 pairs. Learn by playing. Eduvelto.',
    crumbEn: 'Word Matching',
  },
  '/english-course/speak/games/spelling': {
    title: 'বানান চ্যালেঞ্জ — Eduvelto Speak | Eduvelto',
    description:
      'এলোমেলো অক্ষর সাজিয়ে সঠিক বানান লেখুন — ১০ রাউন্ড। খেলে শিখুন। Eduvelto।',
    crumb: 'বানান চ্যালেঞ্জ',
    titleEn: 'Spelling Challenge — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Arrange the jumbled letters into the right spelling — 10 rounds. Learn by playing. Eduvelto.',
    crumbEn: 'Spelling Challenge',
  },
  '/english-course/speak/games/sentence-builder': {
    title: 'বাক্য গঠন — Eduvelto Speak | Eduvelto',
    description:
      'শব্দগুলো সঠিক ক্রমে সাজিয়ে বাক্য বানান — ৫ রাউন্ড। খেলে শিখুন। Eduvelto।',
    crumb: 'বাক্য গঠন',
    titleEn: 'Sentence Builder — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Put the words in the right order to build the sentence — 5 rounds. Learn by playing. Eduvelto.',
    crumbEn: 'Sentence Builder',
  },
  '/english-course/speak/games/listen-choose': {
    title: 'শুনে বেছে নাও — Eduvelto Speak | Eduvelto',
    description:
      'বাক্যটি শুনে সঠিক লেখাটি বেছে নিন — ৫ রাউন্ড। খেলে শিখুন। Eduvelto।',
    crumb: 'শুনে বেছে নাও',
    titleEn: 'Listen & Choose — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Hear a sentence, then pick the right written one — 5 rounds. Learn by playing. Eduvelto.',
    crumbEn: 'Listen & Choose',
  },
  '/english-course/speak/games/knowledge-quest': {
    title: 'জ্ঞান অভিযান — Eduvelto Speak | Eduvelto',
    description:
      'প্রশ্নের উত্তর দিয়ে ১০টি ধাপ খুলুন। খেলে শিখুন। Eduvelto।',
    crumb: 'জ্ঞান অভিযান',
    titleEn: 'Knowledge Quest — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Answer questions to unlock 10 steps. Learn by playing. Eduvelto.',
    crumbEn: 'Knowledge Quest',
  },
  '/english-course/speak/games/word-catch': {
    title: 'শব্দ ধরা — Eduvelto Speak | Eduvelto',
    description:
      'সঠিক শব্দটি পড়ে যাওয়ার আগেই ধরে ফেলুন — ৬০ সেকেন্ড, ৩টি জীবন। খেলে শিখুন। Eduvelto।',
    crumb: 'শব্দ ধরা',
    titleEn: 'Word Catch — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Catch the right falling word before it hits the ground — 60 seconds, 3 lives. Learn by playing. Eduvelto.',
    crumbEn: 'Word Catch',
  },
  '/english-course/speak/games/speed-quiz': {
    title: 'দ্রুত প্রশ্ন দৌড় — Eduvelto Speak | Eduvelto',
    description:
      'দ্রুত উত্তর দিয়ে মিঠুকে দৌড়ে এগিয়ে নিন — ১০ প্রশ্ন, প্রতিটি ১০ সেকেন্ড। খেলে শিখুন। Eduvelto।',
    crumb: 'দ্রুত প্রশ্ন দৌড়',
    titleEn: 'Speed Quiz Race — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Answer fast to race Mithu along the track — 10 questions, 10 seconds each. Learn by playing. Eduvelto.',
    crumbEn: 'Speed Quiz Race',
  },
  '/english-course/speak/games/adventure-path': {
    title: 'অভিযান পথ — Eduvelto Speak | Eduvelto',
    description:
      '১২টি থাম পেরিয়ে গুপ্তধনের কাছে পৌঁছান — প্রশ্ন, তারকা থামে বোনাস। Eduvelto।',
    crumb: 'অভিযান পথ',
    titleEn: 'Adventure Path — Eduvelto Speak | Eduvelto',
    descriptionEn:
      'Cross 12 stops to reach the treasure — questions, bonus XP at star stops. Eduvelto.',
    crumbEn: 'Adventure Path',
  },
  // Public guides (24 Nov 2026, brand-SEO wave 1; EXTENDED wave 2
  // and wave 3: 23 original static guides, no login, zero Firestore
  // reads (see src/lib/publicGuides.ts). No guide carries a
  // team/verified badge (removed 16 Dec 2026, owner rule: no
  // verification-status label or author byline anywhere public).
  // GST + DU admission were the last guides recording
  // review-needed passages (needsReview); completed 22 Dec 2026
  // (circular checklist + routine/error-notebook sections added,
  // warning box kept — no dates/fees/marks are asserted), so no
  // guide carries draft wording any more. The two BCS English
  // lessons were completed the same day and likewise lost their
  // draft meta wording. Neither claims teacher verification.
  '/learn/bcs-preparation-guide': {
    title: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড | Eduvelto',
    description:
      'বিসিএস প্রিলিমিনারি প্রস্তুতি কীভাবে শুরু করবেন — পরীক্ষার ধরণ, পড়ার পরিকল্পনা ও সাধারণ ভুল। Eduvelto-র ফ্রি গাইড।',
    crumb: 'বিসিএস প্রস্তুতি',
    titleEn: 'BCS Examination Preparation Guide (Bangladesh) | Eduvelto',
    descriptionEn:
      'Prepare for the Bangladesh Civil Service (BCS) examination — Preliminary pattern and study plan.',
    crumbEn: 'BCS Preparation',
  },
  '/learn/bank-job-preparation': {
    title: 'ব্যাংক চাকরির প্রস্তুতি গাইড | Eduvelto',
    description:
      'ব্যাংকে চাকরির পরীক্ষার প্রস্তুতি কীভাবে নেবেন — পরীক্ষার ধরণ, পড়ার পরিকল্পনা ও সাধারণ ভুল নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'ব্যাংক চাকরি',
    titleEn: 'Bank Job Preparation Guide | Eduvelto',
    descriptionEn:
      'How to prepare for bank job exams — the exam pattern, a study plan and common mistakes, in Eduvelto’s free guide.',
    crumbEn: 'Bank Jobs',
  },
  '/learn/primary-teacher-preparation': {
    title: 'প্রাথমিক সহকারী শিক্ষক নিয়োগ প্রস্তুতি গাইড | Eduvelto',
    description:
      'প্রাথমিক সহকারী শিক্ষক নিয়োগ প্রস্তুতি কীভাবে নেবেন — পরীক্ষার ধরণ, পড়ার পরিকল্পনা ও ভুল। Eduvelto-র ফ্রি গাইড।',
    crumb: 'প্রাথমিক শিক্ষক',
    titleEn: 'Primary Teacher Preparation Guide | Eduvelto',
    descriptionEn:
      'How to prepare for the primary assistant teacher exam — exam pattern and study plan, in Eduvelto’s free guide.',
    crumbEn: 'Primary Teacher',
  },
  '/learn/ntrca-preparation': {
    title: 'NTRCA শিক্ষক নিবন্ধন পরীক্ষার প্রস্তুতি গাইড | Eduvelto',
    description:
      'NTRCA শিক্ষক নিবন্ধন পরীক্ষার প্রস্তুতি কীভাবে নেবেন — পরীক্ষার ধরণ, পড়ার পরিকল্পনা ও ভুল। Eduvelto-র ফ্রি গাইড।',
    crumb: 'NTRCA প্রস্তুতি',
    titleEn: 'NTRCA Teacher Registration Exam Preparation Guide | Eduvelto',
    descriptionEn:
      'How to prepare for the NTRCA teacher registration exam — exam pattern and study plan, in Eduvelto’s free guide.',
    crumbEn: 'NTRCA Preparation',
  },
  '/learn/nu-admission-guide': {
    title: 'জাতীয় বিশ্ববিদ্যালয় ভর্তি গাইড | Eduvelto',
    description:
      'জাতীয় বিশ্ববিদ্যালয় ভর্তি — ধরণ, মেধাতালিকা ও প্রস্তুতি। ২০২৬–২৭ শিক্ষাবর্ষের বিজ্ঞপ্তি এখনো প্রকাশিত হয়নি।',
    crumb: 'জাতীয় বিশ্ববিদ্যালয় ভর্তি',
    titleEn: 'National University Admission Guide | Eduvelto',
    descriptionEn:
      'National University admission — pattern, merit list and preparation. The 2026–27 circular is not published yet.',
    crumbEn: 'National University Admission',
  },
  '/learn/english-grammar-basics': {
    title: 'ইংরেজি ব্যাকরণ — Parts of Speech ও Tense | Eduvelto',
    description:
      'ইংরেজি ব্যাকরণের মৌলিক বিষয় সহজ বাংলায় — Parts of Speech, Tense ও বাক্য গঠন। Eduvelto-র ফ্রি গাইড।',
    crumb: 'ইংরেজি ব্যাকরণ',
    titleEn: 'English Grammar Basics — Parts of Speech & Tense | Eduvelto',
    descriptionEn:
      'English grammar basics in simple Bangla — Parts of Speech, Tense and sentence structure.',
    crumbEn: 'English Grammar',
  },
  '/learn/scholarship-guide': {
    title: 'বৃত্তি গাইড — আবেদন, কাগজপত্র ও সময়সীমা | Eduvelto',
    description:
      'স্কলারশিপ কীভাবে কাজ করে, আবেদন ও কাগজপত্র — Commonwealth Shared Scholarships-এর উদাহরণসহ Eduvelto-র ফ্রি গাইড।',
    crumb: 'বৃত্তি গাইড',
    titleEn: 'Scholarship Guide — Applications & Documents | Eduvelto',
    descriptionEn:
      'How scholarships work — applications and documents, with the Commonwealth Shared Scholarships as an example.',
    crumbEn: 'Scholarship Guide',
  },
  '/learn/what-is-ai': {
    title: 'AI কী? শিক্ষার্থীদের জন্য সহজ ব্যাখ্যা | Eduvelto',
    description:
      'AI বা কৃত্রিম বুদ্ধিমত্তা কী, পড়াশোনায় AI কীভাবে ব্যবহার করবেন, আর এর সীমা ও সততার নিয়ম — Eduvelto-র ফ্রি গাইড।',
    crumb: 'AI কী?',
    titleEn: 'What Is AI? A Simple Explanation for Students | Eduvelto',
    descriptionEn:
      'What AI is, how to use it in your studies, and its limits and honesty rules.',
    crumbEn: 'What Is AI?',
  },
  '/learn/cv-writing-guide': {
    title: 'CV লেখার গাইড — বাংলাদেশি চাকরির জন্য | Eduvelto',
    description:
      'বাংলাদেশে চাকরির জন্য ভালো CV কীভাবে লিখবেন — গঠন, প্রয়োজনীয় তথ্য ও সাধারণ ভুল নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'CV লেখা',
    titleEn: 'CV Writing Guide — For Jobs in Bangladesh | Eduvelto',
    descriptionEn:
      'How to write a good CV for jobs in Bangladesh — structure and essential information.',
    crumbEn: 'CV Writing',
  },
  '/learn/budget-planner-guide': {
    title: 'শিক্ষার্থীর মাসিক বাজেট পরিকল্পনা গাইড | Eduvelto',
    description:
      'শিক্ষার্থী হিসেবে মাসের খরচ কীভাবে পরিকল্পনা করবেন — আয়, জরুরি খরচ ও সঞ্চয়ের সহজ নিয়ম নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'মাসিক বাজেট',
    titleEn: 'Student Monthly Budget Planning Guide | Eduvelto',
    descriptionEn:
      'How to plan a month’s expenses as a student — income, essential spending and saving.',
    crumbEn: 'Monthly Budget',
  },
  // Public guides, wave 2 (24 Nov 2026, brand-SEO wave 2): 7 more
  // original static guides — revision, note-taking, time
  // management, English writing, online safety, Bangla spelling
  // and computer basics. Same draft treatment as wave 1.
  '/learn/revision-strategy': {
    title: 'পরীক্ষার আগে পুনরালোচনার কৌশল | Eduvelto',
    description:
      'পরীক্ষার আগে পুনরালোচনা কীভাবে করবেন — পরিকল্পনা, নিজের নোট ও নিজেকে যাচাই নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'পুনরালোচনার কৌশল',
    titleEn: 'Revision Strategy Before Exams | Eduvelto',
    descriptionEn:
      'How to revise before an exam — planning, your own notes and self-testing.',
    crumbEn: 'Revision Strategy',
  },
  '/learn/note-taking-guide': {
    title: 'কার্যকর নোট নেওয়ার কৌশল | Eduvelto',
    description:
      'কার্যকর নোট কীভাবে নেবেন — নিজের ভাষায় লেখা, মূল ধারণা, চিহ্ন ও নিয়মিত ঝালিয়ে নেওয়া নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'নোট নেওয়ার কৌশল',
    titleEn: 'Effective Note-Taking Techniques | Eduvelto',
    descriptionEn:
      'How to take notes — writing in your own words, main ideas, marks and regular review, in Eduvelto’s free guide.',
    crumbEn: 'Note-Taking Techniques',
  },
  '/learn/time-management-students': {
    title: 'শিক্ষার্থীদের সময় ব্যবস্থাপনা | Eduvelto',
    description:
      'শিক্ষার্থী হিসেবে সময় কীভাবে ব্যবস্থাপনা করবেন — রুটিন, ছোট ভাগে পড়া ও বিশ্রাম নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'সময় ব্যবস্থাপনা',
    titleEn: 'Time Management for Students | Eduvelto',
    descriptionEn:
      'How to manage time as a student — a routine, short study blocks and rest.',
    crumbEn: 'Time Management',
  },
  '/learn/english-writing-basics': {
    title: 'ইংরেজি লেখার মৌলিক নিয়ম | Eduvelto',
    description:
      'ইংরেজি লেখার মৌলিক নিয়ম — ছোট বাক্য, Subject-Verb মিল ও যতিচিহ্ন, নিজের লেখা উদাহরণসহ। Eduvelto-র ফ্রি গাইড।',
    crumb: 'ইংরেজি লেখা',
    titleEn: 'English Writing Basics | Eduvelto',
    descriptionEn:
      'English writing basics in simple Bangla — short sentences, subject-verb agreement and punctuation.',
    crumbEn: 'English Writing',
  },
  '/learn/online-safety-guide': {
    title: 'অনলাইনে নিরাপদ থাকার নিয়ম | Eduvelto',
    description:
      'অনলাইনে নিরাপদ থাকার নিয়ম — শক্তিশালী পাসওয়ার্ড, OTP না দেওয়া ও অচেনা লিংক নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'অনলাইন নিরাপত্তা',
    titleEn: 'Online Safety Guide for Students | Eduvelto',
    descriptionEn:
      'How to stay safe online — strong passwords, never sharing OTP codes and unknown links.',
    crumbEn: 'Online Safety',
  },
  '/learn/bangla-spelling-common-mistakes': {
    title: 'বাংলা বানানের সাধারণ ভুল | Eduvelto',
    description:
      'বাংলা বানানের সাধারণ ভুল — কি-কী, ণ-ন, ষ-স ও আধুনিক বানানের নিয়ম, নিজের লেখা উদাহরণসহ। Eduvelto-র ফ্রি গাইড।',
    crumb: 'বাংলা বানান',
    titleEn: 'Common Bangla Spelling Mistakes | Eduvelto',
    descriptionEn:
      'Common Bangla spelling mistakes and the simple rules that prevent them.',
    crumbEn: 'Bangla Spelling',
  },
  '/learn/computer-basics-students': {
    title: 'কম্পিউটার ও ইন্টারনেটের মৌলিক ধারণা | Eduvelto',
    description:
      'কম্পিউটার ও ইন্টারনেটের মৌলিক ধারণা — ফাইল ও ফোল্ডার, লেখালেখি, ব্রাউজার ও ইমেইল নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'কম্পিউটারের মৌলিক ধারণা',
    titleEn: 'Computer and Internet Basics for Students | Eduvelto',
    descriptionEn:
      'Computer and internet basics for students — files and folders, word processing and browsers.',
    crumbEn: 'Computer Basics',
  },
  // Public guides, wave 3 (24 Nov 2026, brand-SEO wave 3): 6 more
  // original static guides — exam day, MCQ techniques, memory
  // techniques, job-seeker routine, healthy habits and digital
  // skills. Same draft treatment as waves 1–2. Money management
  // was SKIPPED: /learn/budget-planner-guide already covers student
  // budgeting and /life/budget is the budget tool.
  '/learn/exam-day-strategy': {
    title: 'পরীক্ষার দিনের কৌশল | Eduvelto',
    description:
      'পরীক্ষার দিন কী করবেন — আগের রাতের প্রস্তুতি, সকালের পরিকল্পনা ও উত্তর দেওয়ার নিয়ম নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'পরীক্ষার দিনের কৌশল',
    titleEn: 'Exam Day Strategy | Eduvelto',
    descriptionEn:
      'What to do on exam day — the night-before preparation, the morning plan and answering rules.',
    crumbEn: 'Exam Day Strategy',
  },
  '/learn/mcq-answering-techniques': {
    title: 'MCQ উত্তর দেওয়ার কৌশল | Eduvelto',
    description:
      'MCQ প্রশ্নের উত্তর দেওয়ার কৌশল — পুরো প্রশ্ন পড়া, ভুল অপশন বাদ দেওয়া ও সময়ের হিসাব নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'MCQ উত্তর দেওয়ার কৌশল',
    titleEn: 'MCQ Answering Techniques | Eduvelto',
    descriptionEn:
      'Techniques for answering MCQ questions — reading the full question, eliminating wrong options and managing time.',
    crumbEn: 'MCQ Answering Techniques',
  },
  '/learn/memory-techniques-students': {
    title: 'মনে রাখার কৌশল | Eduvelto',
    description:
      'পড়া মনে রাখার কৌশল — বুঝে পড়া, সংযোগ তৈরি করা ও নিজেকে যাচাই করা নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'মনে রাখার কৌশল',
    titleEn: 'Memory Techniques for Students | Eduvelto',
    descriptionEn:
      'Techniques for remembering what you study — understanding first, making connections and self-testing.',
    crumbEn: 'Memory Techniques',
  },
  '/learn/study-routine-job-seekers': {
    title: 'চাকরিপ্রার্থীদের পড়ার রুটিন | Eduvelto',
    description:
      'চাকরিপ্রার্থীদের পড়ার রুটিন — কাজের পাশে পড়ার সময় বের করা ও সপ্তাহের পরিকল্পনা নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'চাকরিপ্রার্থীদের রুটিন',
    titleEn: 'Study Routine for Job Seekers | Eduvelto',
    descriptionEn:
      'A study routine for job seekers — finding study time beside work and a weekly plan.',
    crumbEn: 'Job Seeker Routine',
  },
  '/learn/healthy-habits-students': {
    title: 'শিক্ষার্থীদের সুস্থ অভ্যাস | Eduvelto',
    description:
      'শিক্ষার্থীদের সুস্থ অভ্যাস — নিয়মিত ঘুম, খাওয়া, নড়াচড়া ও মনের চাপ সামলানো নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'সুস্থ অভ্যাস',
    titleEn: 'Healthy Habits for Students | Eduvelto',
    descriptionEn:
      'Healthy habits for students — regular sleep, meals, movement and handling stress.',
    crumbEn: 'Healthy Habits',
  },
  '/learn/digital-skills-basics': {
    title: 'ডিজিটাল দক্ষতার মৌলিক ধারণা | Eduvelto',
    description:
      'ডিজিটাল দক্ষতার মৌলিক ধারণা — টাইপ করা, লেখালেখি, স্প্রেডশিটে হিসাব ও তথ্য খোঁজা নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'ডিজিটাল দক্ষতা',
    titleEn: 'Digital Skills Basics for Students | Eduvelto',
    descriptionEn:
      'Digital skills basics for students — typing, word processing, spreadsheets and searching for information.',
    crumbEn: 'Digital Skills',
  },
  '/learn/exam-anxiety-management': {
    title: 'পরীক্ষার উদ্বেগ সামলানো | Eduvelto',
    description:
      'পরীক্ষার উদ্বেগ সামলানো — কারণ চেনা, প্রস্তুতি শক্ত করা ও হলে শান্ত থাকার নিয়ম নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'পরীক্ষার উদ্বেগ',
    titleEn: 'Exam Anxiety Management | Eduvelto',
    descriptionEn:
      'Exam anxiety management — causes of worry, stronger preparation, breathing and staying calm in the exam hall.',
    crumbEn: 'Exam Anxiety',
  },
  '/learn/presentation-skills': {
    title: 'উপস্থাপনা দক্ষতা | Eduvelto',
    description:
      'উপস্থাপনা দক্ষতা — বিষয় জানা, গঠন সাজানো, অনুশীলন, শরীরের ভাষা ও প্রশ্নের উত্তর নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'উপস্থাপনা দক্ষতা',
    titleEn: 'Presentation Skills for Students | Eduvelto',
    descriptionEn:
      'Presentation skills for students — topic, structure, practice, body language and answering questions.',
    crumbEn: 'Presentation Skills',
  },
  '/learn/group-study-guide': {
    title: 'দলগত পড়াশোনা | Eduvelto',
    description:
      'দলগত পড়াশোনা — দল গঠন, নিয়ম, একে অন্যকে শেখানো, প্রশ্নোত্তর ও মনোযোগ নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'দলগত পড়াশোনা',
    titleEn: 'Group Study Guide | Eduvelto',
    descriptionEn:
      'Group study guide — forming a group, setting rules, teaching each other and staying focused.',
    crumbEn: 'Group Study',
  },
  '/learn/english-vocabulary-building': {
    title: 'ইংরেজি শব্দভান্ডার গড়া | Eduvelto',
    description:
      'ইংরেজি শব্দভান্ডার গড়া — প্রতিদিন নতুন শব্দ, বাক্যে ব্যবহার, শব্দের খাতা ও ঝালিয়ে নেওয়া নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'ইংরেজি শব্দভান্ডার',
    titleEn: 'English Vocabulary Building | Eduvelto',
    descriptionEn:
      'English vocabulary building — a few new words daily, using them in sentences, a word notebook and revision.',
    crumbEn: 'English Vocabulary',
  },
  '/learn/effective-reading-habits': {
    title: 'কার্যকর পড়ার অভ্যাস | Eduvelto',
    description:
      'কার্যকর পড়ার অভ্যাস — উদ্দেশ্য, শান্ত পরিবেশ, নোট নেওয়া, প্রশ্ন করা ও ভাগে ভাগে পড়া নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'পড়ার অভ্যাস',
    titleEn: 'Effective Reading Habits | Eduvelto',
    descriptionEn:
      'Effective reading habits — purpose, quiet place, notes, quizzing yourself and reading in parts.',
    crumbEn: 'Reading Habits',
  },
  '/learn/self-motivation-students': {
    title: 'নিজেকে অনুপ্রাণিত রাখা | Eduvelto',
    description:
      'নিজেকে অনুপ্রাণিত রাখা — লক্ষ্য মনে রাখা, ছোট ধাপে ভাগ করা, রুটিন ও অগ্রগতি নিয়ে Eduvelto-র ফ্রি গাইড।',
    crumb: 'নিজেকে অনুপ্রাণিত রাখা',
    titleEn: 'Self-Motivation for Students | Eduvelto',
    descriptionEn:
      'Self-motivation for students — your goal, small steps, a routine and tracking progress.',
    crumbEn: 'Self-Motivation',
  },
  '/learn/how-to-use-free-library': {
    title: 'ফ্রি লাইব্রেরি ব্যবহার করা | Eduvelto',
    description:
      'Eduvelto-র ফ্রি লাইব্রেরি কীভাবে ব্যবহার করবেন — বই খোঁজা, অধ্যায় পড়া, বুকমার্ক ও অগ্রগতি।',
    crumb: 'ফ্রি লাইব্রেরি',
    titleEn: 'How to Use the Free Library | Eduvelto',
    descriptionEn:
      'How to use Eduvelto’s free library — finding books, reading chapters, bookmarks and progress.',
    crumbEn: 'Free Library',
  },
  '/learn/how-to-use-job-practice': {
    title: 'চাকরির অনুশীলন ব্যবহার করা | Eduvelto',
    description:
      'Eduvelto-তে চাকরির অনুশীলন কীভাবে করবেন — বিষয়ভিত্তিক অনুশীলন, ভুল উত্তর দেখা ও পরিকল্পনা।',
    crumb: 'চাকরির অনুশীলন',
    titleEn: 'How to Use Job Practice | Eduvelto',
    descriptionEn:
      'How to practise for job exams on Eduvelto — subject-wise practice, reviewing wrong answers and planning.',
    crumbEn: 'Job Practice',
  },
  '/learn/how-to-use-ai-assistant': {
    title: 'AI লাইফ অ্যাসিস্ট্যান্ট ব্যবহার করা | Eduvelto',
    description:
      'Eduvelto-র AI লাইফ অ্যাসিস্ট্যান্ট কীভাবে ব্যবহার করবেন — হিসাব, রূপান্তর, পরিকল্পনা ও চিঠি লেখার সরঞ্জাম।',
    crumb: 'AI অ্যাসিস্ট্যান্ট',
    titleEn: 'How to Use the AI Life Assistant | Eduvelto',
    descriptionEn:
      'How to use Eduvelto’s AI Life Assistant — calculators, converters, planners and letter-writing tools.',
    crumbEn: 'AI Assistant',
  },
  '/learn/how-to-use-opportunity-hub': {
    title: 'অপরচুনিটি হাব ব্যবহার করা | Eduvelto',
    description:
      'Eduvelto-র অপরচুনিটি হাব কীভাবে ব্যবহার করবেন — সুযোগ খোঁজা, CV তৈরি ও সাক্ষাৎকারের প্রস্তুতি।',
    crumb: 'অপরচুনিটি হাব',
    titleEn: 'How to Use the Opportunity Hub | Eduvelto',
    descriptionEn:
      'How to use Eduvelto’s Opportunity Hub — finding opportunities, building a CV and preparing for interviews.',
    crumbEn: 'Opportunity Hub',
  },
  '/learn/how-to-use-life-services': {
    title: 'লাইফ সার্ভিস ব্যবহার করা | Eduvelto',
    description:
      'Eduvelto-র লাইফ সার্ভিস কীভাবে ব্যবহার করবেন — বাজেট, হিসাব, রূপান্তর, পরিকল্পনা ও দরকারি তথ্য।',
    crumb: 'লাইফ সার্ভিস',
    titleEn: 'How to Use Everyday Life Services | Eduvelto',
    descriptionEn:
      'How to use Eduvelto’s Everyday Life Services — budget, calculators, converters, planning and useful information.',
    crumbEn: 'Life Services',
  },
  '/learn/spoken-english-practice': {
    title: 'ইংরেজিতে কথা বলার অনুশীলন | Eduvelto',
    description:
      'ইংরেজিতে কথা বলার অনুশীলন কীভাবে করবেন — প্রতিদিন বলা, আয়নার সামনে অনুশীলন ও ভুলকে ভয় না পাওয়া।',
    crumb: 'ইংরেজিতে কথা বলা',
    titleEn: 'Spoken English Practice | Eduvelto',
    descriptionEn:
      'How to practise speaking English — speaking every day, mirror practice and not fearing mistakes.',
    crumbEn: 'Spoken English',
  },
  '/learn/goal-setting-students': {
    title: 'শিক্ষার্থীদের লক্ষ্য নির্ধারণ | Eduvelto',
    description:
      'শিক্ষার্থীদের লক্ষ্য নির্ধারণ কীভাবে করবেন — ছোট লক্ষ্য, পরিকল্পনা ও অগ্রগতি দেখা।',
    crumb: 'লক্ষ্য নির্ধারণ',
    titleEn: 'Goal Setting for Students | Eduvelto',
    descriptionEn:
      'How students can set goals — small goals, planning and tracking progress.',
    crumbEn: 'Goal Setting',
  },
  '/learn/staying-focused-studying': {
    title: 'পড়ায় মনোযোগ ধরে রাখা | Eduvelto',
    description:
      'পড়ায় মনোযোগ ধরে রাখার উপায় — মনোযোগ নষ্ট হয় যেসব কারণে, সেগুলো সামলানো ও বিরতি নেওয়া।',
    crumb: 'মনোযোগ ধরে রাখা',
    titleEn: 'Staying Focused While Studying | Eduvelto',
    descriptionEn:
      'How to stay focused while studying — handling distractions and taking breaks.',
    crumbEn: 'Staying Focused',
  },
  '/learn/sleep-and-study': {
    title: 'ঘুম ও পড়াশোনা | Eduvelto',
    description:
      'ঘুম ও পড়াশোনার সম্পর্ক — নিয়মিত ঘুমের অভ্যাস, পরীক্ষার আগের রাত ও বিশ্রাম।',
    crumb: 'ঘুম ও পড়াশোনা',
    titleEn: 'Sleep and Study | Eduvelto',
    descriptionEn:
      'Sleep and study — regular sleep habits, the night before an exam and rest.',
    crumbEn: 'Sleep and Study',
  },
  '/learn/reading-comprehension-strategies': {
    title: 'পড়া বুঝে পড়ার কৌশল | Eduvelto',
    description:
      'পড়া বুঝে পড়ার কৌশল — প্রশ্ন করা, সারাংশ লেখা ও নিজের ভাষায় বোঝানো।',
    crumb: 'পড়া বুঝে পড়া',
    titleEn: 'Reading Comprehension Strategies | Eduvelto',
    descriptionEn:
      'Reading comprehension strategies — asking questions, summarising and explaining in your own words.',
    crumbEn: 'Reading Comprehension',
  },
  '/learn/learning-with-phone': {
    title: 'ফোন দিয়ে পড়াশোনা | Eduvelto',
    description:
      'ফোন দিয়ে পড়াশোনা — নোট, সময় ধরে পড়া, ভিডিও দেখা ও মনোযোগ নষ্ট না করা।',
    crumb: 'ফোন দিয়ে পড়া',
    titleEn: 'Learning with Your Phone | Eduvelto',
    descriptionEn:
      'Learning with your phone — notes, timed study, watching lessons and avoiding distractions.',
    crumbEn: 'Learning with Phone',
  },
  '/learn/asking-questions-class': {
    title: 'ক্লাসে প্রশ্ন করা | Eduvelto',
    description:
      'ক্লাসে প্রশ্ন করার উপায় — কখন প্রশ্ন করবেন, কীভাবে গুছিয়ে বলবেন ও ভয় কাটাবেন।',
    crumb: 'ক্লাসে প্রশ্ন করা',
    titleEn: 'Asking Questions in Class | Eduvelto',
    descriptionEn:
      'How to ask questions in class — when to ask, how to phrase it and how to lose the fear.',
    crumbEn: 'Asking Questions',
  },  // Study Guides blog (Phase 2, 25 Nov 2026): the 15 long-form
  // bilingual guides in src/lib/publicGuides.ts (path /guides/<slug>).
  // Same data file, same detail page, same Article JSON-LD as the
  // /learn guides — NOT a parallel system. Same review state as
  // the /learn guides: no badge, no draft wording, no verification
  // claim (GST + DU admission completed 22 Dec 2026, needsReview
  // now empty like every other guide).
  '/guides': {
    title: 'স্টাডি গাইড | Eduvelto',
    description:
      'বিসিএস, প্রাথমিক শিক্ষক, ব্যাংক, NTRCA, ভর্তি পরীক্ষা ও NCTB বই দিয়ে পড়ার বিস্তারিত গাইড — আর PDF ফাইল নিয়ে গাইড — বাংলায় ও ইংরেজিতে, সম্পূর্ণ বিনামূল্যে।',
    crumb: 'গাইড',
    titleEn: 'Study Guides | Eduvelto',
    descriptionEn:
      'In-depth guides for BCS, primary teacher, bank, NTRCA, admission tests and NCTB study — plus PDF file guides — in Bangla and English, completely free.',
    crumbEn: 'Guides',
  },
  '/guides/bcs-bangla-preparation': {
    title: 'বিসিএস বাংলা প্রস্তুতি — সাহিত্য ও ব্যাকরণ | Eduvelto',
    description:
      'বিসিএস প্রিলিমিনারিতে বাংলা ৩০ নম্বর — সাহিত্য ও ব্যাকরণের প্রস্তুতির গাইড।',
    crumb: 'বিসিএস বাংলা',
    titleEn: 'BCS Bangla Preparation — Literature & Grammar | Eduvelto',
    descriptionEn:
      'Bangla carries 30 marks in the BCS Preliminary — a guide to preparing literature and grammar.',
    crumbEn: 'BCS Bangla',
  },
  '/guides/bcs-english-preparation': {
    title: 'বিসিএস ইংরেজি প্রস্তুতি — ব্যাকরণ ও শব্দভান্ডার | Eduvelto',
    description:
      'বিসিএস প্রিলিমিনারিতে ইংরেজি ৩০ নম্বর — ব্যাকরণ, শব্দভান্ডার ও পড়ে বোঝার প্রস্তুতির গাইড।',
    crumb: 'বিসিএস ইংরেজি',
    titleEn: 'BCS English Preparation — Grammar & Vocabulary | Eduvelto',
    descriptionEn:
      'English carries 30 marks in the BCS Preliminary — a guide to grammar, vocabulary and reading.',
    crumbEn: 'BCS English',
  },
  '/guides/bcs-math-mental-ability': {
    title: 'বিসিএস গণিত ও মানসিক দক্ষতা প্রস্তুতি | Eduvelto',
    description:
      'বিসিএস প্রিলিমিনারিতে গাণিতিক যুক্তি ২০ ও মানসিক দক্ষতা ১৫ নম্বর — দুই অংশের প্রস্তুতির গাইড।',
    crumb: 'বিসিএস গণিত',
    titleEn: 'BCS Maths & Mental Ability Preparation | Eduvelto',
    descriptionEn:
      'Mathematical Reasoning 20 and Mental Ability 15 in the BCS Preliminary — a guide to both.',
    crumbEn: 'BCS Math & Mental Ability',
  },
  '/guides/bcs-science-ict-preparation': {
    title: 'বিসিএস বিজ্ঞান ও আইসিটি প্রস্তুতি | Eduvelto',
    description:
      'বিসিএস প্রিলিমিনারিতে সাধারণ বিজ্ঞান ১৫ ও কম্পিউটার ও আইসিটি ১৫ নম্বর — দুই অংশের প্রস্তুতির গাইড।',
    crumb: 'বিসিএস বিজ্ঞান',
    titleEn: 'BCS Science & ICT Preparation | Eduvelto',
    descriptionEn:
      'General Science 15 and Computer & ICT 15 in the BCS Preliminary — a guide to both.',
    crumbEn: 'BCS Science & ICT',
  },
  '/guides/primary-bangla-english-preparation': {
    title: 'প্রাথমিক শিক্ষক বাংলা ও ইংরেজি প্রস্তুতি | Eduvelto',
    description:
      'প্রাথমিক সহকারী শিক্ষক নিয়োগে বাংলা ২৫ ও ইংরেজি ২৫ নম্বর — দুই অংশের প্রস্তুতির গাইড।',
    crumb: 'প্রাথমিক বাংলা-ইংরেজি',
    titleEn: 'Primary Teacher Bangla & English Preparation | Eduvelto',
    descriptionEn:
      'Bangla 25 and English 25 in the Primary Assistant Teacher exam — a guide to both.',
    crumbEn: 'Primary Bangla & English',
  },
  '/guides/primary-math-gk-preparation': {
    title: 'প্রাথমিক শিক্ষক গণিত ও সাধারণ জ্ঞান প্রস্তুতি | Eduvelto',
    description:
      'প্রাথমিক সহকারী শিক্ষক নিয়োগে গণিত ২০ ও সাধারণ জ্ঞান ২০ নম্বর — দুই অংশের প্রস্তুতির গাইড।',
    crumb: 'প্রাথমিক গণিত-জিকে',
    titleEn: 'Primary Teacher Maths & GK Preparation | Eduvelto',
    descriptionEn:
      'Mathematics 20 and General Knowledge 20 in the Primary Assistant Teacher exam — a guide to both.',
    crumbEn: 'Primary Math & GK',
  },
  '/guides/primary-viva-preparation': {
    title: 'প্রাথমিক শিক্ষক ভাইভা প্রস্তুতি | Eduvelto',
    description:
      'প্রাথমিক সহকারী শিক্ষক নিয়োগের মৌখিক পরীক্ষা ১০ নম্বরের — ভাইভার প্রস্তুতির গাইড।',
    crumb: 'প্রাথমিক ভাইভা',
    titleEn: 'Primary Teacher Viva Preparation | Eduvelto',
    descriptionEn:
      'The Primary Assistant Teacher viva is 10 marks — a guide to preparing for it.',
    crumbEn: 'Primary Viva',
  },
  '/guides/bank-math-preparation': {
    title: 'ব্যাংক চাকরির গণিত প্রস্তুতি | Eduvelto',
    description:
      'ব্যাংক নিয়োগ পরীক্ষায় গণিত ২০ নম্বর — ৬০ মিনিটের পরীক্ষায় গণিতে ভালো করার গাইড।',
    crumb: 'ব্যাংক গণিত',
    titleEn: 'Bank Job Maths Preparation | Eduvelto',
    descriptionEn:
      'Mathematics carries 20 marks in bank recruitment exams — a guide to doing well in 60 minutes.',
    crumbEn: 'Bank Math',
  },
  '/guides/bank-english-gk-preparation': {
    title: 'ব্যাংক ইংরেজি ও সাধারণ জ্ঞান প্রস্তুতি | Eduvelto',
    description:
      'ব্যাংক নিয়োগ পরীক্ষায় ইংরেজি ২৫, সাধারণ জ্ঞান ২০ ও কম্পিউটার ১০ নম্বর — তিন অংশের প্রস্তুতির গাইড।',
    crumb: 'ব্যাংক ইংরেজি-জিকে',
    titleEn: 'Bank English & GK Preparation | Eduvelto',
    descriptionEn:
      'English 25, General Knowledge 20 and Computer 10 in bank recruitment exams — a guide to all three.',
    crumbEn: 'Bank English & GK',
  },
  '/guides/ntrca-written-exam-preparation': {
    title: 'NTRCA লিখিত পরীক্ষার প্রস্তুতি | Eduvelto',
    description:
      'NTRCA শিক্ষক নিবন্ধনের লিখিত পরীক্ষা ১০০ নম্বর, ৩ ঘণ্টা — নিজের বিষয়ে লিখিত প্রস্তুতির গাইড।',
    crumb: 'NTRCA লিখিত',
    titleEn: 'NTRCA Written Exam Preparation | Eduvelto',
    descriptionEn:
      'The NTRCA written exam is 100 marks in 3 hours — a guide to preparing it in your own subject.',
    crumbEn: 'NTRCA Written',
  },
  '/guides/ntrca-viva-subject-preparation': {
    title: 'NTRCA ভাইভা ও বিষয়ভিত্তিক প্রস্তুতি | Eduvelto',
    description:
      'NTRCA-র মৌখিক পরীক্ষা ২০ নম্বরের — ভাইভা ও নিজের বিষয়ের প্রস্তুতির গাইড।',
    crumb: 'NTRCA ভাইভা',
    titleEn: 'NTRCA Viva & Subject Preparation | Eduvelto',
    descriptionEn:
      'The NTRCA viva is 20 marks — a guide to the viva and your own subject.',
    crumbEn: 'NTRCA Viva',
  },
  '/guides/gst-admission-preparation': {
    title: 'GST গুচ্ছ ভর্তি প্রস্তুতি গাইড | Eduvelto',
    description:
      'GST গুচ্ছভুক্ত বিশ্ববিদ্যালয়ে ভর্তির প্রস্তুতি — পাঠ্যবই-ভিত্তিক পড়া, বিজ্ঞপ্তি চেকলিস্ট ও সময়-পরিকল্পনার গাইড।',
    crumb: 'GST ভর্তি',
    titleEn: 'GST Cluster Admission Preparation Guide | Eduvelto',
    descriptionEn:
      'Preparing for admission to GST cluster universities — a guide to textbook study, the circular checklist and time planning.',
    crumbEn: 'GST Admission',
  },
  '/guides/du-admission-preparation': {
    title: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি | Eduvelto',
    description:
      'ঢাকা বিশ্ববিদ্যালয়ে ভর্তির প্রস্তুতি — পাঠ্যবই-ভিত্তিক পড়া, বিজ্ঞপ্তি চেকলিস্ট ও সময়-পরিকল্পনার গাইড।',
    crumb: 'ঢাবি ভর্তি',
    titleEn: 'Dhaka University Admission Preparation | Eduvelto',
    descriptionEn:
      'Preparing for admission to the University of Dhaka — a guide to textbook study, the circular checklist and time planning.',
    crumbEn: 'DU Admission',
  },
  '/guides/nctb-books-study-method': {
    title: 'NCTB বই দিয়ে পড়ার পদ্ধতি | Eduvelto',
    description:
      'NCTB-র পাঠ্যবই দিয়ে কীভাবে পড়বেন — অধ্যায় পড়া, নোট বানানো ও পুনরালোচনার গাইড।',
    crumb: 'NCTB বই',
    titleEn: 'How to Study with NCTB Books | Eduvelto',
    descriptionEn:
      'How to study with NCTB textbooks — a guide to reading chapters, making notes and revising.',
    crumbEn: 'NCTB Study Method',
  },
  '/guides/nctb-revision-before-exams': {
    title: 'NCTB বই দিয়ে পরীক্ষার আগে পুনরালোচনা | Eduvelto',
    description:
      'পরীক্ষার আগে NCTB-র বই দিয়ে পুনরালোচনা — নোট, প্রশ্ন সমাধান ও সময়-পরিকল্পনার গাইড।',
    crumb: 'NCTB পুনরালোচনা',
    titleEn: 'NCTB Revision Before Exams | Eduvelto',
    descriptionEn:
      'Revising with NCTB books before an exam — a guide to notes, question practice and time planning.',
    crumbEn: 'NCTB Revision',
  },
  // Trust/content batch (owner order 28 Nov 2026): 10 new tool-tied
  // Study Guides — same wording policy as every other guide in
  // this file (no badge, no draft wording, no verification claim).
  '/guides/ssc-hsc-gpa-calculation-guide': {
    title: 'SSC/HSC GPA হিসাবের নিয়ম — গ্রেড পয়েন্ট ও চতুর্থ বিষয় | Eduvelto',
    description:
      'SSC ও HSC-তে GPA কীভাবে হিসাব হয় — গ্রেড পয়েন্ট তালিকা, ৬টি মূল বিষয় ও চতুর্থ বিষয়ের অতিরিক্ত নম্বরের নিয়ম।',
    crumb: 'GPA হিসাব',
    titleEn: 'SSC/HSC GPA Calculation Rules — Grade Points & the 4th Subject | Eduvelto',
    descriptionEn:
      'How GPA is calculated in SSC and HSC — the grade-point table, 6 main subjects and 4th-subject extra points.',
    crumbEn: 'GPA Calculation',
  },
  '/guides/nu-cgpa-calculation-guide': {
    title: 'জাতীয় বিশ্ববিদ্যালয় CGPA হিসাবের গাইড — ক্রেডিট ও গ্রেড | Eduvelto',
    description:
      'জাতীয় বিশ্ববিদ্যালয়ে CGPA কীভাবে হিসাব হয় — ৪.০০ স্কেল, ক্রেডিট-ওজনযুক্ত গড় ও গ্রেড পয়েন্ট তালিকা।',
    crumb: 'NU CGPA',
    titleEn: 'National University CGPA Guide — Credits & Grades | Eduvelto',
    descriptionEn:
      'How CGPA is calculated at National University — the 4.00 scale, credit-weighted average and grade-point table.',
    crumbEn: 'NU CGPA',
  },
  '/guides/land-measurement-bangladesh-guide': {
    title: 'জমি মাপার হিসাব — শতক, কাঠা, বিঘা, একর | Eduvelto',
    description:
      'বাংলাদেশের জমির একক — শতক, কাঠা, বিঘা, একর, হেক্টর ও বর্গফুটের মধ্যে রূপান্তরের নিয়ম ও হিসাব।',
    crumb: 'জমি মাপা',
    titleEn: 'Land Measurement in Bangladesh — Decimal, Katha, Bigha, Acre | Eduvelto',
    descriptionEn:
      'Bangladesh land units — how to convert between decimal, katha, bigha, acre, hectare and square feet.',
    crumbEn: 'Land Measurement',
  },
  '/guides/govt-job-age-calculation-guide': {
    title: 'সরকারি চাকরিতে বয়স হিসাব — বয়সসীমা ও যোগ্যতা | Eduvelto',
    description:
      'সরকারি চাকরির আবেদনে বয়স কীভাবে হিসাব হয় — সাধারণ সীমা ৩০ বছর, মুক্তিযোদ্ধা কোটা ৩২ বছর ও আবেদনের নিয়ম।',
    crumb: 'চাকরির বয়স',
    titleEn: 'Government Job Age Calculation — Age Limits & Eligibility | Eduvelto',
    descriptionEn:
      'How age is counted for government job applications — 30-year limit, 32-year freedom-fighter quota and rules.',
    crumbEn: 'Job Age',
  },
  '/guides/bcs-exam-pattern-strategy-guide': {
    title: 'বিসিএস পরীক্ষার ধরন ও প্রস্তুতির কৌশল — ৫০তম সিলেবাস | Eduvelto',
    description:
      '৫০তম BCS সিলেবাসের পরীক্ষার ধরন — প্রিলিমিনারি ২০০ নম্বর, লিখিত ৯০০ নম্বর ও প্রস্তুতির কৌশল।',
    crumb: 'BCS ধরন',
    titleEn: 'BCS Examination Pattern & Strategy (Bangladesh) — 50th Syllabus | Eduvelto',
    descriptionEn:
      'Bangladesh Civil Service (BCS) examination pattern — 50th syllabus: Preliminary 200, Written 900 marks.',
    crumbEn: 'BCS Pattern',
  },
  // Lane E (22 Dec 2026): BCS written marks distribution — split
  // from BPSC's 50th BCS written schedule notices (18 Feb + 2 Mar
  // 2026). crumb must match crumbBn in publicGuideMeta.ts.
  '/guides/bcs-written-marks-distribution-guide': {
    title: 'বিসিএস লিখিত পরীক্ষার নম্বর বণ্টন — সাধারণ ও কারিগরি ক্যাডার | Eduvelto',
    description:
      'বিসিএস লিখিত পরীক্ষার বিষয়ভিত্তিক নম্বর বণ্টন — সাধারণ ক্যাডার ৯০০, কারিগরি/পেশাগত ক্যাডার ৯০০, উভয় ক্যাডারে কোন কোন পত্র দিতে হয়, ৫০তম বিসিএসের অফিসিয়াল সময়সূচি অনুযায়ী।',
    crumb: 'BCS লিখিত নম্বর',
    titleEn: 'BCS Written Exam Marks Distribution — General & Technical Cadres | Eduvelto',
    descriptionEn:
      'BCS written examination marks distribution by subject — general cadre 900, technical/professional cadre 900, and the papers for candidates choosing both, from the official 50th BCS schedule.',
    crumbEn: 'BCS Written Marks',
  },
  '/guides/safe-pdf-usage-guide': {
    title: 'নিরাপদে PDF ব্যবহারের নিয়ম — পাসওয়ার্ড, ভাগ করা ও চাপা | Eduvelto',
    description:
      'PDF ফাইল নিরাপদে ব্যবহারের নিয়ম — AES-২৫৬ পাসওয়ার্ড সুরক্ষা, ফাইল ভাগ করা, একত্র করা ও আকার কমানো।',
    crumb: 'নিরাপদ PDF',
    titleEn: 'Safe PDF Usage Rules — Passwords, Splitting & Compressing | Eduvelto',
    descriptionEn:
      'Rules for using PDF files safely — AES-256 password protection, splitting, merging and compressing.',
    crumbEn: 'Safe PDF Use',
  },
  '/guides/loan-emi-calculation-guide': {
    title: 'লোন EMI হিসাবের গাইড — কিস্তি, সুদ ও মোট খরচ | Eduvelto',
    description:
      'লোনের মাসিক কিস্তি (EMI) কীভাবে হিসাব হয় — সূত্র, সুদের হার, মেয়াদ ও মোট পরিশোধের হিসাব।',
    crumb: 'EMI হিসাব',
    titleEn: 'Loan EMI Calculation Guide — Instalment, Interest & Total Cost | Eduvelto',
    descriptionEn:
      'How a loan EMI is calculated — the formula, the interest rate, the term and the total amount paid.',
    crumbEn: 'EMI Calculation',
  },
  '/guides/bmi-healthy-weight-guide': {
    title: 'BMI ও সুস্থ ওজন — হিসাব, সীমা ও স্বাস্থ্যকর ওজন | Eduvelto',
    description:
      'BMI কীভাবে হিসাব হয় — WHO-র সীমা (১৮.৫–২৪.৯), সুস্থ ওজনের পরিসর ও ওজন নিয়ে সঠিক ধারণা।',
    crumb: 'BMI ও ওজন',
    titleEn: 'BMI & Healthy Weight — Calculation, Ranges & Healthy Weight | Eduvelto',
    descriptionEn:
      'How BMI is calculated — the WHO ranges (18.5–24.9), the healthy range and the right way to think about weight.',
    crumbEn: 'BMI & Weight',
  },
  '/guides/age-calculation-guide': {
    title: 'বয়স হিসাবের নিয়ম — বছর, মাস, দিন ও মোট দিন | Eduvelto',
    description:
      'জন্মতারিখ থেকে বয়স কীভাবে হিসাব হয় — বছর-মাস-দিনের নিয়ম, অধিবর্ষ ও বয়সসীমার হিসাব।',
    crumb: 'বয়স হিসাব',
    titleEn: 'Age Calculation Rules — Years, Months, Days & Total Days | Eduvelto',
    descriptionEn:
      'How age is calculated from a date of birth — the years-months-days rule, leap years and age-limit checks.',
    crumbEn: 'Age Calculation',
  },
  '/guides/qr-code-image-tools-guide': {
    title: 'QR কোড ও ছবির টুল ব্যবহারের গাইড — তৈরি, পড়া ও কম্প্রেস | Eduvelto',
    description:
      'QR কোড তৈরি ও পড়া এবং ছবি কম্প্রেস করার নিয়ম — লিংক, Wi-Fi, যোগাযোগের তথ্য ও নিরাপদ ব্যবহার।',
    crumb: 'QR ও ছবি',
    titleEn: 'QR Code & Image Tools Guide — Create, Scan & Compress | Eduvelto',
    descriptionEn:
      'How to create and scan QR codes and compress images — links, Wi-Fi, contact details and safe use.',
    crumbEn: 'QR & Images',
  },
  // Eleventh guide (owner order 28 Nov 2026, 11:44): Negative
  // Sentences — Class 3, general version, no personal name.
  '/guides/negative-sentences-class-3': {
    title: 'না-বোধক বাক্য — Negative Sentences (Class 3) | Eduvelto',
    description:
      'না-বোধক বাক্য কী, do not / does not / did not কখন বসে — তৃতীয় শ্রেণির সহজ গাইড, উদাহরণ ও অনুশীলনসহ।',
    crumb: 'না-বোধক বাক্য',
    titleEn: 'Negative Sentences — না-বোধক বাক্য (Class 3) | Eduvelto',
    descriptionEn:
      'Negative sentences: when to use do not / does not / did not — a simple Class 3 guide with examples.',
    crumbEn: 'Negative Sentences',
  },
  // FINISH BATCH 28 NOV — GUIDES A (1–5): 5 new tool-tied Study
  // Guides — PDF compress, CV for freshers, cover letter,
  // typing speed, compound interest.
  '/guides/pdf-compress-guide': {
    title: 'PDF ফাইল ছোট করার নিয়ম | Eduvelto',
    description:
      'PDF ফাইলের আকার ছোট করার নিয়ম — কম্প্রেসের মাত্রা, ছবি চাপা, লক্ষ্য আকার ও মান ধরে রাখার উপায়।',
    crumb: 'PDF ছোট করা',
    titleEn: 'How to Compress a PDF File | Eduvelto',
    descriptionEn:
      'How to make a PDF file smaller — compression levels, image downsampling, target size and keeping quality.',
    crumbEn: 'Compress a PDF',
  },
  // PDF guides (owner order 6 Dec 2026): PDF merge guide.
  '/guides/pdf-merge-guide': {
    title: 'PDF ফাইল একত্র করার নিয়ম | Eduvelto',
    description:
      'কয়েকটি PDF ফাইল একত্র করে একটি PDF বানানোর নিয়ম — ফাইলের ক্রম, পাতা বাছাই, ঘোরানো আর মান ধরে রাখার উপায়।',
    crumb: 'PDF একত্র করা',
    titleEn: 'How to Merge PDF Files | Eduvelto',
    descriptionEn:
      'How to combine several PDF files into one — file order, page ranges, rotation and keeping quality.',
    crumbEn: 'Merge PDFs',
  },
  // PDF guides (owner order 6 Dec 2026): PDF split guide.
  '/guides/pdf-split-guide': {
    title: 'PDF ভাগ করার নিয়ম | Eduvelto',
    description:
      'একটি PDF থেকে দরকারি পাতা আলাদা করে PDF বানানোর নিয়ম — পাতার পরিসর, প্রতি N পাতা, প্রতি পাতা আলাদা আর ZIP ডাউনলোড।',
    crumb: 'PDF ভাগ করা',
    titleEn: 'How to Split a PDF File | Eduvelto',
    descriptionEn:
      'How to split a PDF into smaller files — page ranges, every N pages, one file per page, and ZIP download.',
    crumbEn: 'Split a PDF',
  },
  // PDF guides (owner order 6 Dec 2026): PDF to Word guide.
  '/guides/pdf-to-word-guide': {
    title: 'PDF থেকে Word করার নিয়ম | Eduvelto',
    description:
      'PDF-এর লেখা Word (.docx) ফাইলে রূপান্তরের নিয়ম — বাংলা ও ইংরেজি ফন্ট বাছাই, অনুচ্ছেদ ও পাতার বিরতি আর সীমা।',
    crumb: 'PDF থেকে Word',
    titleEn: 'How to Convert PDF to Word | Eduvelto',
    descriptionEn:
      'How to convert a PDF into a Word (.docx) file — Bangla and English fonts, page breaks and limits.',
    crumbEn: 'Convert PDF to Word',
  },
  // PDF guides (owner order 6 Dec 2026): Image to PDF guide.
  '/guides/image-to-pdf-guide': {
    title: 'ছবি থেকে PDF বানানোর নিয়ম | Eduvelto',
    description:
      'ছবি থেকে PDF বানানোর নিয়ম — পাতার আকার, ছবি বসানো, মার্জিন আর images.pdf ডাউনলোড।',
    crumb: 'ছবি থেকে PDF',
    titleEn: 'How to Turn Images into a PDF | Eduvelto',
    descriptionEn:
      'How to turn images into a PDF — page size, fit, margin and the images.pdf download.',
    crumbEn: 'Images to PDF',
  },
  // PDF guides (owner order 6 Dec 2026): PDF to JPG guide.
  '/guides/pdf-to-jpg-guide': {
    title: 'PDF-এর পাতা JPG করার নিয়ম | Eduvelto',
    description:
      'PDF-এর পাতা JPG বা PNG ছবি করার নিয়ম — DPI, কোয়ালিটি, পাতা বাছাই আর ZIP ডাউনলোড।',
    crumb: 'PDF থেকে JPG',
    titleEn: 'How to Convert PDF Pages to JPG | Eduvelto',
    descriptionEn:
      'How to turn PDF pages into JPG or PNG pictures — DPI, quality, page ranges and ZIP download.',
    crumbEn: 'PDF to JPG',
  },
  '/guides/pdf-rotate-guide': {
    title: 'PDF-এর পাতা ঘোরানোর নিয়ম | Eduvelto',
    description:
      'PDF-এর পাতা ৯০°/১৮০°/২৭০° ঘোরানোর নিয়ম — সব পাতা একসাথে, বাছা পাতা আলাদা করে, আর আসল ফাইল অপরিবর্তিত রাখা।',
    crumb: 'PDF ঘোরানো',
    titleEn: 'How to Rotate PDF Pages | Eduvelto',
    descriptionEn:
      'How to rotate PDF pages by 90°/180°/270° — all pages at once, selected pages on their own, and keep the original file unchanged.',
    crumbEn: 'PDF Rotate',
  },
  '/guides/pdf-remove-pages-guide': {
    title: 'PDF থেকে পাতা সরানোর নিয়ম | Eduvelto',
    description:
      'PDF থেকে অপ্রয়োজনীয় পাতা সরিয়ে নতুন PDF বানানোর নিয়ম — টিক দিয়ে পাতা বাছা, কমপক্ষে একটি পাতা রাখা, আর আসল ফাইল অপরিবর্তিত রাখা।',
    crumb: 'পাতা সরানো',
    titleEn: 'How to Remove Pages from a PDF | Eduvelto',
    descriptionEn:
      'How to remove unwanted pages from a PDF and save a new file — tick the pages to drop, keep at least one page, and leave the original unchanged.',
    crumbEn: 'Remove Pages',
  },
  '/guides/pdf-watermark-guide': {
    title: 'PDF-এ ওয়াটারমার্ক বসানোর নিয়ম | Eduvelto',
    description:
      'PDF-এর পাতায় নাম বা লেখা ওয়াটারমার্ক বসানোর নিয়ম — অবস্থান, রং, অস্বচ্ছতা আর বাছা পাতা। বাংলা লেখার সীমাটিও জানুন।',
    crumb: 'ওয়াটারমার্ক',
    titleEn: 'How to Add a Watermark to a PDF | Eduvelto',
    descriptionEn:
      'How to put a name or text watermark on PDF pages — position, colour, opacity and chosen pages. Includes the Bangla-text limit.',
    crumbEn: 'Watermark',
  },
  '/guides/pdf-protect-guide': {
    title: 'PDF-এ পাসওয়ার্ড দেওয়ার নিয়ম | Eduvelto',
    description:
      'PDF ফাইলে পাসওয়ার্ড বসানোর নিয়ম — AES-256 সুরক্ষা, খোলার ও মালিকের পাসওয়ার্ড, আর সুরক্ষা যাচাই।',
    crumb: 'পাসওয়ার্ড',
    titleEn: 'How to Password-Protect a PDF | Eduvelto',
    descriptionEn:
      'How to password-protect a PDF — AES-256 encryption, open and owner passwords, and verifying the protection.',
    crumbEn: 'Password',
  },
  '/guides/scan-to-pdf-guide': {
    title: 'স্ক্যান করে PDF বানানোর নিয়ম | Eduvelto',
    description:
      'ফোনের ক্যামেরা বা ছবি দিয়ে স্ক্যান করে PDF বানানোর নিয়ম — পাতা সাজানো, সাদা-কালো ও অটো-কনট্রাস্ট, আর পাতার আকার।',
    crumb: 'ডক স্ক্যানার',
    titleEn: 'How to Scan to PDF | Eduvelto',
    descriptionEn:
      'How to scan pages with a phone camera or photos into a PDF — arranging pages, greyscale and auto-contrast, and page size.',
    crumbEn: 'Doc Scanner',
  },
  '/guides/pdf-sign-guide': {
    title: 'PDF-এ স্বাক্ষর করার নিয়ম | Eduvelto',
    description:
      'PDF-এ স্বাক্ষর করার নিয়ম — আঁকা, টাইপ করা বা আপলোড করা স্বাক্ষর, পাতায় বসানো, তারিখ যোগ করা। এটি ডিজিটাল স্বাক্ষর নয়।',
    crumb: 'PDF স্বাক্ষর',
    titleEn: 'How to Sign a PDF | Eduvelto',
    descriptionEn:
      'How to sign a PDF — drawn, typed or uploaded signatures, placing them on a page, adding a date. It is not a digital signature.',
    crumbEn: 'Sign PDF',
  },
  '/guides/pdf-ocr-guide': {
    title: 'PDF থেকে লেখা বের করার নিয়ম (OCR) | Eduvelto',
    description:
      'স্ক্যান করা PDF থেকে লেখা বের করার নিয়ম — লেখার স্তর, OCR, ভাষা বাছাই, আর .txt ডাউনলোড।',
    crumb: 'OCR PDF',
    titleEn: 'How to Extract Text from a PDF (OCR) | Eduvelto',
    descriptionEn:
      'How to extract text from a scanned PDF — text layers, OCR, choosing the language, and .txt download.',
    crumbEn: 'OCR PDF',
  },
  '/guides/vwb-application-guide': {
    title: 'ভিডব্লিউবি কার্ডের আবেদন: ৩০ কেজি চাল পাওয়ার নিয়ম | Eduvelto',
    description:
      'ভিডব্লিউবি আবেদন চলছে, শেষ ৩১ ডিসেম্বর ২০২৬ — মাসে ৩০ কেজি চাল, বয়স ২০–৫০, এনআইডি আবশ্যক; dwavwb.gov.bd।',
    crumb: 'ভিডব্লিউবি আবেদন',
    titleEn: 'How to Apply for the VWB Card: 30 kg of Rice a Month | Eduvelto',
    descriptionEn:
      'VWB applications open until 31 December 2026 — 30 kg rice a month, age 20–50, NID required; dwavwb.gov.bd.',
    crumbEn: 'VWB Application',
  },
  '/guides/cv-writing-freshers-guide': {
    title: 'CV লেখার নিয়ম — ফ্রেশারদের জন্য | Eduvelto',
    description:
      'অভিজ্ঞতা ছাড়া CV লেখার নিয়ম — গঠন, শিক্ষা, দক্ষতা, প্রকল্প ও এক পাতার বিন্যাসের সহজ গাইড।',
    crumb: 'ফ্রেশারদের CV',
    titleEn: 'How to Write a CV — For Freshers | Eduvelto',
    descriptionEn:
      'How to write a CV with no work experience — structure, education, skills, projects and a one-page layout.',
    crumbEn: 'CV for Freshers',
  },
  '/guides/cover-letter-writing-guide': {
    title: 'Cover Letter লেখার নিয়ম | Eduvelto',
    description:
      'চাকরির আবেদনের Cover Letter লেখার নিয়ম — গঠন, ভূমিকা, মূল অংশ, সমাপনী ও সাধারণ ভুল এড়ানোর উপায়।',
    crumb: 'Cover Letter লেখা',
    titleEn: 'How to Write a Cover Letter | Eduvelto',
    descriptionEn:
      'How to write a job-application cover letter — structure, opening, main part, closing and avoiding common mistakes.',
    crumbEn: 'Writing a Cover Letter',
  },
  '/guides/typing-speed-improve-guide': {
    title: 'টাইপিং স্পিড বাড়ানোর উপায় | Eduvelto',
    description:
      'টাইপিং স্পিড বাড়ানোর উপায় — WPM হিসাব, হোম রো পদ্ধতি, বাংলা ও ইংরেজি অনুশীলন এবং নিয়মিত মাপার নিয়ম।',
    crumb: 'টাইপিং স্পিড',
    titleEn: 'How to Increase Your Typing Speed | Eduvelto',
    descriptionEn:
      'How to increase your typing speed — WPM, the home-row method, Bangla and English practice, and regular testing.',
    crumbEn: 'Typing Speed',
  },
  '/guides/compound-interest-calculation-guide': {
    title: 'চক্রবৃদ্ধি সুদ হিসাবের নিয়ম | Eduvelto',
    description:
      'চক্রবৃদ্ধি সুদ হিসাবের নিয়ম — সূত্র, মাসিক চক্রবৃদ্ধি, মাসিক কিস্তি ও উদাহরণসহ পুরো হিসাব।',
    crumb: 'চক্রবৃদ্ধি সুদ',
    titleEn: 'How to Calculate Compound Interest | Eduvelto',
    descriptionEn:
      'How to calculate compound interest — the formula, monthly compounding, monthly contributions and worked examples.',
    crumbEn: 'Compound Interest',
  },
  // Finish batch, 28 Nov 2026 (guides 1–10): static entries follow the
  // morning-batch pattern. Wording aligned 28 Nov 2026 (SEO/meta batch,
  // item 3): these ten entries carry the verified wording, matching
  // their editorial badge and empty needsReview.
  '/guides/discount-vat-profit-calculation-guide': {
    title: 'ছাড় ও ভ্যাট হিসাবের নিয়ম — দাম, লাভ ও মার্জিন | Eduvelto',
    description:
      'ছাড়, ভ্যাট ও লাভের হিসাব কীভাবে হয় — ২,০০০ টাকায় ২৫% ছাড়, ভ্যাটসহ ও ভ্যাটছাড়া দাম, আর মার্জিন ও মার্কআপের পার্থক্য।',
    crumb: 'ছাড় ও ভ্যাট',
    titleEn: 'Discount & VAT Calculation Rules — Price, Profit & Margin | Eduvelto',
    descriptionEn:
      'Discount, VAT and profit calculation — 25% off 2,000 taka, prices with and without VAT, and margin vs markup.',
    crumbEn: 'Discount & VAT',
  },
  '/guides/image-compress-resize-guide': {
    title: 'ছবি ছোট ও resize করার নিয়ম — কম্প্রেস ও আকার বদলানো | Eduvelto',
    description:
      'ছবির ফাইল ছোট করা ও আকার বদলানোর নিয়ম — মানের সেটিং, টেলিটক ও পাসপোর্ট ছবির প্রিসেট।',
    crumb: 'ছবি ছোট করা',
    titleEn: 'How to Compress & Resize Images — Smaller Files, Right Size | Eduvelto',
    descriptionEn:
      'How to shrink an image file and resize it — quality settings, Teletalk and passport photo presets.',
    crumbEn: 'Image Compression',
  },
  '/guides/percentage-calculation-guide': {
    title: 'শতকরা হিসাবের নিয়ম — শতাংশ, দশমিক ও ভগ্নাংশ | Eduvelto',
    description:
      'শতকরা হিসাবের নিয়ম — X-এর Y% কত, X, Y-এর কত %, বাড়ানো-কমানো, আর শতাংশ, দশমিক ও ভগ্নাংশের মধ্যে রূপান্তর।',
    crumb: 'শতকরা হিসাব',
    titleEn: 'Percentage Calculation Rules — Percent, Decimal & Fraction | Eduvelto',
    descriptionEn:
      'Percentage rules — Y% of X, X as a percent of Y, increases and decreases, and percent–decimal–fraction conversion.',
    crumbEn: 'Percentage',
  },
  '/guides/bmr-tdee-calorie-guide': {
    title: 'BMR/TDEE — দিনে কত ক্যালরি দরকার | Eduvelto',
    description:
      'BMR ও TDEE কীভাবে হিসাব হয় — Mifflin-St Jeor সূত্র, কাজের ধরন অনুযায়ী গুণক, আর দৈনিক ক্যালোরির চাহিদা বের করার নিয়ম।',
    crumb: 'BMR ও ক্যালোরি',
    titleEn: 'BMR/TDEE — How Many Calories You Need in a Day | Eduvelto',
    descriptionEn:
      'How BMR and TDEE are calculated — the Mifflin-St Jeor equation, activity multipliers, and your daily calorie need.',
    crumbEn: 'BMR & Calories',
  },
  '/guides/digital-signature-maker-guide': {
    title: 'ডিজিটাল স্বাক্ষর বানানো ও ব্যবহারের নিয়ম | Eduvelto',
    description:
      'আঁকা বা টাইপ করা স্বাক্ষর বানিয়ে PDF-এ বসানোর নিয়ম — কোথায় ব্যবহার করা যায়, আর কেন এটি প্রত্যয়িত স্বাক্ষর নয়।',
    crumb: 'ডিজিটাল স্বাক্ষর',
    titleEn: 'How to Make & Use a Digital Signature | Eduvelto',
    descriptionEn:
      'Making a drawn or typed signature for a PDF — where to use it, and why it is not a certified digital signature.',
    crumbEn: 'Digital Signature',
  },
};

// ---------------------------------------------------------------------------
// Noindex (23 Nov 2026, AdSense Part 1) — pages with no real public
// content. They STAY LIVE for users (no deletion, no redirect) but
// carry robots 'noindex, nofollow' and leave the sitemap, so Google
// stops indexing thin/empty pages:
//  - every job subject page EXCEPT /jobs/bcs/subjects/english (the
//    one subject with live practice behind it);
//  - every NU subject page (draft content);
//  - /health + its 4 sub-pages (empty / unverified);
//  - /jobs/circulars (re-checked 23 Dec 2026: 3 published
//    circulars exist, so the old "none published" reason is gone,
//    but it STAYS noindex — the prerendered HTML is a filter/
//    skeleton shell with no listing in it, and all 3 stored
//    officialUrl values point at aggregator domains, not the
//    recruiting organisations, while the page claims official-
//    source verification. Revisit only when officialUrl values
//    are official AND the listings are crawlable in the static
//    HTML; then remove it here, in scripts/prerender.mjs
//    SITEMAP_EXCLUDE_PATHS and in functions/[[path]].js together);
//  - /jobs/calendar — noindexed UNTIL a confirmed event exists; when
//    the first confirmed date lands, remove it from this set AND
//    put it back in the sitemap (it is a real page once it has one);
//  - /ai-teacher (92-word demo notice, no real teacher yet).
// /skills is NOT here: it is already robots-disallowed (robots.txt)
// and out of the sitemap, and resolveRouteSeo still returns its
// coming-soon entry for the in-app page.
// ---------------------------------------------------------------------------

/** Locale completeness (5 Dec 2026, locale-noindex build, owner
 *  order 16:11): a URL whose language the page body is NOT written
 *  in serves mixed-language content and must not be indexed until
 *  it is translated in that language. Verified live 5 Dec 2026:
 *  - bn is complete everywhere (canonical language).
 *  - en is complete everywhere EXCEPT the Bangla-only QPG pages
 *    below — live probes show an English h1/title with a fully
 *    Bangla body on /en/custom-paper, /en/pricing,
 *    /en/question-paper-generator, /en/question-maker and
 *    /en/omr-evaluator. (Real English body verified on /en/store,
 *    /en/support, /en/about, /en/contact, /en/free-quiz, /en/tools,
 *    /en/tools/printable-paper-generator and /en/privacy-policy.)
 *  - es is indexable for /privacy-policy (real Spanish policy) and,
 *    from 15 Dec 2026 (owner order), the /tools hub: its SEO, hero,
 *    search, category headings/blurbs and top-tool card descriptions
 *    are Spanish; tool names stay English by the display-name rule
 *    and the remaining card descriptions still fall back to English.
 *    Every other /es/ page mixes Spanish chrome with an English body
 *    (e.g. /es/tools/printable-paper-generator) — noindex until
 *    translated.
 *  - hi, ar, pt, fr, id have NO complete page yet: their chrome is
 *    translated (phasedStrings) but every body is English/Bangla,
 *    so every URL in those languages is noindexed for now.
 *  Job/admission/library/learn pages stay indexable in en: their
 *  content is Bangla exam/book content by design (book original
 *  names are never translated), with English UI — that is the
 *  product, not a language mix-up.
 *  Mirror: scripts/prerender.mjs indexableLangsForPath() must match
 *  this rule (it drives the sitemap hreflang alternates); a vitest
 *  test asserts the two agree (see __tests__/seo.test.ts). */
const BANGLA_ONLY_PATHS = new Set([
  '/custom-paper',
  '/pricing',
  '/question-paper-generator',
  '/question-maker',
  '/omr-evaluator',
]);

/** True when the page at this bare path is genuinely written in the
 *  URL's language and may be indexed in it. */
export function isIndexableLocale(path: string, lang: SupportedLang): boolean {
  if (lang === 'bn') return true;
  if (lang === 'en') return !BANGLA_ONLY_PATHS.has(path);
  // Removed locales (22 Dec 2026): never indexable, URLs 301 to /en.
  return false;
}

/** Thin practice chapters (5 Dec 2026, locale-noindex build): a
 *  chapter practice page with fewer than 3 questions is too thin
 *  to index — it stays live for students but carries noindex until
 *  more questions land or it is consolidated into its subject hub.
 *  (Measured: 751 of 936 academic chapters hold <3 questions; 291
 *  hold exactly 1. The pages leave the sitemap while thin and
 *  re-enter when they gain questions or are consolidated into their
 *  subject hub. (Google reports a sitemap-listed noindex URL as a
 *  warning, not an error — but a noindexed page must not be
 *  submitted at all, F1, 8 Dec 2026.) */
export const THIN_PRACTICE_MIN_QUESTIONS = 3;

const NOINDEX_STATIC = new Set([
  // Personal dictionary pages (12 Dec 2026 audit): saved words /
  // search history are per-user, thin for crawlers — noindex and
  // out of the sitemap (prerender SITEMAP_EXCLUDE_PATHS mirrors).
  '/dictionary/my-vocabulary',
  '/dictionary/my-history',
  '/health',
  '/health/medicines',
  '/health/diseases',
  '/health/doctors',
  '/health/hospitals',
  '/jobs/circulars',
  '/jobs/calendar',
  '/ai-teacher',
  // Brand-SEO wave 1, F-06 (24 Nov 2026): /class/class-6-8 was thin
  // (~118 words, no books yet) — it stayed live for visitors with
  // honest coming-soon content, but left the sitemap and carried
  // noindex until Classes 6–8 had real books.
  // Books landed 5 Dec 2026 (12 Class 8 books): removed from this
  // set and back in the sitemap in the same commit, per the note.
  // (Class 1–5 was removed from the platform 27 Nov 2026, owner order.)
  // (no entry here for class-6-8 anymore)
]);

/** True for a subject page that must not be indexed: any job
 *  subject page except BCS English, and any NU subject page. */
function isNoindexedSubjectPage(path: string): boolean {
  if (/^\/jobs\/[^/]+\/subjects\/[^/]+$/.test(path)) {
    return path !== '/jobs/bcs/subjects/english';
  }
  if (
    /^\/admissions\/national-university\/(humanities|science|business)\/subjects\/[^/]+$/.test(
      path,
    )
  ) {
    return true;
  }
  return false;
}

/** True for a dictionary word page that is thin (item H, 7 Dec 2026):
 *  the word is missing 2+ of IPA / synonyms / CEFR / Bangla example /
 *  word family (generated set in ./dictionaryThinWords.ts — regenerate
 *  after every enrichment batch). Thin word pages stay LIVE, carry
 *  robots noindex, and stay out of the sitemap until enrichment
 *  lifts the word out of the set. Unknown slugs are not in the set,
 *  so this never noindexes a word that is not a real dictionary entry. */
/** True for a real dictionary word page OUTSIDE the strong core set
 *  (owner indexation cut, 19 Dec 2026): thin + weak/incomplete words
 *  stay LIVE with their own self-canonical, carry robots
 *  'noindex, follow', and stay out of the sitemap. Unknown slugs are
 *  not real entries, so they never match here. */
/** True for practice-drafts hubs + group pages (AdSense Low Value
 *  audit Part B blocker 1, 19 Dec 2026): static HTML is a ~108-word
 *  template with a loading placeholder and no questions (client/
 *  login-loaded), and the URL itself says "drafts". Pages stay LIVE
 *  for students with self-canonical, carry robots 'noindex, follow',
 *  and leave the sitemap (scripts/prerender.mjs mirrors) until they
 *  carry real public sample Q&A. */
/** True for an opportunity detail that must not be indexed
 * (23 Dec 2026, Worker 6 audit of all 57 seed listings): closed,
 * unknown-deadline or thin (no guide section) listings stay LIVE
 * on the hub with self-canonical, carry robots 'noindex, follow'
 * and leave the sitemap (scripts/prerender.mjs derives the same
 * gate; functions/[[path]].js mirrors it at the edge so the
 * X-Robots-Tag matches on the non-prerendered shell). Only the
 * rolling guide-enriched platforms stay indexable. Unknown ids
 * resolve to null earlier and never match here. */
function isNoindexOpportunityDetailPath(path: string): boolean {
  const m = path.match(/^\/opportunities\/([^/]+)$/);
  if (!m) return false;
  const seed = OPPORTUNITY_SEED.find((o) => o.docId === m[1]);
  if (!seed) return false;
  return (
    opportunityIndexability(seed, {
      guideEnriched: OPPORTUNITY_GUIDE_ENRICHED_IDS.has(seed.docId),
    }) !== 'indexable'
  );
}

function isPracticeDraftPath(path: string): boolean {
  return /^\/(jobs|admissions)\/practice-drafts(\/[^/]+)?$/.test(path);
}

/** True for public job pages that are thin/empty today (Worker 4
 *  job UX/SEO audit, 23 Dec 2026): grade 11–20 post-family pages
 *  (~190 Bangla words, pattern unverified), the model-test hub
 *  (zero published tests), per-exam written indexes (draft
 *  questions), and unknown hub tabs (the UI redirects them to the
 *  hub home, so an indexable self-canonical would be a duplicate).
 *  They stay LIVE with their own title/meta/self-canonical, carry
 *  robots 'noindex, follow', and stay out of the sitemap (they are
 *  not in PRERENDER_STATIC_PATHS) until they carry real public
 *  content. Known tabs and exam hubs stay indexable. */
function isNoindexJobThinPath(path: string): boolean {
  if (path === '/jobs/model-test') return true;
  if (/^\/jobs\/grade-11-20\/posts\/[^/]+$/.test(path)) return true;
  const m = path.match(/^\/jobs\/([^/]+)\/([^/]+)$/);
  if (!m || !jobExamBySlug(m[1])) return false;
  return !(JOB_TABS as readonly { slug: string }[]).some((t) => t.slug === m[2]);
}

/** True for thin interactive clusters noindexed 19 Dec 2026
 *  (AdSense Low Value final audit, Part B blocker 4): learn
 *  practice SUBJECT hubs (chapter list + login prompt, 108-184
 *  main words) and english-course lessons / placement / game
 *  detail pages (interactive value invisible in static HTML,
 *  39-91 words). Superseded in part 21 Dec 2026 ("english thin
 *  noindex", a5702dd1): speak unit/*, exam/*, daily, review,
 *  roleplay and shop joined the noindex set in this function
 *  AND both mirrors — units/exams no longer stay indexable;
 *  only the course hub, guidebooks (real static body) and the
 *  games hub do. /learn/practice[...] was then retired 22 Dec
 *  2026 (301 to admissions; resolveRouteSeo returns null) — the
 *  subject-hub pattern below is defence-in-depth only. Pages
 *  stay LIVE for students with their own self-canonical, carry
 *  robots 'noindex, follow', and leave the sitemap until they
 *  carry real unique static body. Mirrors: scripts/prerender.mjs
 *  isSitemapExcludedThinPath() and functions/[[path]].js
 *  isNoindexPath(). Book detail pages: bookSeoData() below. */
export const NOINDEX_COMPOSITE_NEWS_PATHS = new Set([
  // Composite news noindexed 20 Dec 2026 (AdSense Low Value):
  // roundup 9 claims 0 corroborated; admission-deadlines JU claim
  // contradicted by verified extension. Pages stay LIVE for readers
  // with self-canonical, robots 'noindex, follow', out of sitemap
  // until every claim is verified against an official source.
  // Mirrors scripts/prerender.mjs SITEMAP_EXCLUDE_PATHS and
  // functions/[[path]].js isNoindexFollowPath.
  '/news/government-circulars-mid-december-2026-roundup',
  '/news/bangladesh-admission-deadlines-15-december-2026',
]);

// Thin / weak-source answers noindexed 21 Dec 2026 (AdSense final
// audit lane 4 sample, then lane D full-corpus audit of all 209
// answers: word count + source quality). Pages stay live for
// readers; out of sitemap until enriched with authoritative
// sources. Mirrors scripts/prerender.mjs SITEMAP_EXCLUDE_PATHS +
// functions/[[path]].js isNoindexFollowPath — keep all three in sync.
export const NOINDEX_THIN_ANSWER_PATHS = new Set([
  '/answers/answer-tell-me-about-yourself-interview',
  '/answers/apply-visa-visit-bangladesh',
  '/answers/store-eggs-last-longer',
  '/answers/bank-statement-need-show-uk-student-visa',
  '/answers/find-job-bangladesh-fresher',
  '/answers/open-bo-account-bangladesh-online',
  // Full-corpus audit 21 Dec 2026 (lane D, all 209 answers):
  // the 35 below are clearly thin (<=135 Bangla words incl.
  // details/warning; 136-145 for the last four) AND sourced
  // from a non-authoritative site (aggregator/blog/commercial
  // content, incl. visa/passport/finance claims and one
  // mismatched source: verify-birth-certificate-online).
  // Thin answers with an official/primary source were enriched
  // instead (exam patterns, UK visa, apostille, website safety,
  // data deletion, Perplexity) and stay indexable.
  '/answers/passport-with-only-birth-certificate',
  '/answers/check-passport-application-status',
  '/answers/find-government-job-circulars-bangladesh',
  '/answers/difference-cv-resume',
  '/answers/difference-between-chatgpt-gemini',
  '/answers/verify-birth-certificate-online',
  '/answers/calculate-percentage',
  '/answers/peel-boiled-egg-easily',
  '/answers/send-money-bangladesh-from-abroad',
  '/answers/clean-washing-machine-musty-smell',
  '/answers/where-see-yourself-5-years',
  '/answers/why-should-we-hire-you',
  '/answers/explain-employment-gap',
  '/answers/difference-full-scholarship-partial-scholarship',
  '/answers/unclog-drain-without-plumber',
  '/answers/remove-limescale-showerhead',
  '/answers/questions-to-ask-interviewer',
  '/answers/handle-difficult-situation-work',
  '/answers/remove-virus-phone-computer',
  '/answers/sudden-large-deposit-bank-statement-cause-visa-refusal',
  '/answers/open-nagad-account',
  '/answers/australian-student-visa-refusal-rate-bangladeshi-students',
  '/answers/lost-passport-abroad',
  '/answers/what-to-wear-job-interview',
  '/answers/open-stuck-jar',
  '/answers/why-leave-current-company',
  '/answers/get-rid-of-fruit-flies-fast',
  '/answers/apply-chevening-scholarship-bangladesh',
  '/answers/spot-fake-bkash-nagad-agent-scam',
  '/answers/stipendium-hungaricum-scholarship-apply',
  '/answers/documents-needed-bangladeshi-passport',
  '/answers/renew-bangladeshi-passport',
  '/answers/ielts-band-needed-uk-university',
  '/answers/how-to-make-money-online',
  '/answers/get-trade-licence-online-bangladesh',
]);

export function isNoindexThinClusterPath(path: string): boolean {
  return (
    /^\/learn\/practice\/[^/]+\/[^/]+$/.test(path) ||
    /^\/english-course\/speak\/(lesson\/[^/]+|unit\/[^/]+|exam\/[^/]+|placement|daily|review|roleplay|shop|games\/[^/]+)$/.test(path) ||
    NOINDEX_COMPOSITE_NEWS_PATHS.has(path) ||
    NOINDEX_THIN_ANSWER_PATHS.has(path)
  );
}

/** True for a real converter pair OUTSIDE the 74-pair sitemap subset
 *  (20 Dec 2026, accel-v7 lane2): the 92 long-tail pairs stay LIVE
 *  and prerendered with self-canonical, carry robots 'noindex,
 *  follow', and stay out of the sitemap. Before this they had no
 *  prerender file, so the edge served the /bn home shell with the
 *  home canonical and no robots signal (soft-duplicate homepage).
 *  Unknown pairs resolve to null here and keep the noindex fallback.
 *  Mirrors: scripts/prerender.mjs sitemap exclusion and
 *  functions/[[path]].js isNoindexFollowPath. */
export function isNoindexConvertPairPath(path: string): boolean {
  const m = path.match(/^\/convert\/([^/]+)$/);
  if (!m) return false;
  const resolved = resolveConvertPairSlug(m[1]);
  return resolved !== null && !SITEMAP_PAIR_SLUGS.has(resolved.pair.slug);
}

function isNoindexDictionaryWord(path: string, lang: SupportedLang): boolean {
  const m = path.match(/^\/dictionary\/([^/]+)$/);
  if (!m) return false;
  const slug = m[1].toLowerCase();
  const isRealWord = COMPLETE_DICTIONARY_WORDS.has(slug) || THIN_DICTIONARY_WORDS.has(slug);
  if (!isRealWord) return false;
  // Owner decision 19 Dec 2026: every English dictionary ENTRY is
  // noindex, follow (bn/en near-identical twin); canonical en->bn
  // rejected. The en hub/tab pages are not word entries and keep
  // their own indexability. Mirrors functions/[[path]].js.
  if (lang === 'en') return true;
  return !INDEXABLE_DICTIONARY_WORDS.has(slug);
}

/** Explicit breadcrumb trails for routes whose URL segments are
 *  not page names: crumbsForStatic would render the raw slugs
 *  ('bcs', 'practice', 'learn', 'bcs-english-tense').
 *  The /learn hub exists (AdSense Part 1 integration) — the first
 *  crumb ('বিসিএস ইংরেজি') points at it. */
const STATIC_CRUMBS: Record<string, string[]> = {
  '/question-maker': ['প্রশ্নপত্র তৈরি'],
  '/question-paper-generator': ['প্রশ্নপত্র তৈরি', 'জেনারেটর'],
  '/pricing': ['মূল্য'],
  '/omr-evaluator': ['OMR মূল্যায়ন'],
  '/custom-paper': ['প্রশ্নপত্র তৈরি', 'কাস্টম প্রশ্নপত্র'],
  '/jobs/bcs/practice/english': ['চাকরি প্রস্তুতি', 'বিসিএস', 'অনুশীলন', 'ইংরেজি'],
  '/jobs/bcs/practice/english/grammar': ['চাকরি প্রস্তুতি', 'বিসিএস', 'অনুশীলন', 'ইংরেজি', 'ব্যাকরণ'],
  '/jobs/bcs/practice/english/vocabulary': [
    'চাকরি প্রস্তুতি',
    'বিসিএস',
    'অনুশীলন',
    'ইংরেজি',
    'শব্দভান্ডার',
  ],
  '/jobs/bcs/practice/english/reading': ['চাকরি প্রস্তুতি', 'বিসিএস', 'অনুশীলন', 'ইংরেজি', 'রিডিং'],
  '/learn/bcs-english-tense': ['বিসিএস ইংরেজি', 'টেন্স'],
  '/learn/bcs-english-preposition': ['বিসিএস ইংরেজি', 'প্রিপোজিশন'],
};

/** English trails for STATIC_CRUMBS (24 Nov 2026, language system). */
const STATIC_CRUMBS_EN: Record<string, string[]> = {
  '/question-maker': ['Question Maker'],
  '/question-paper-generator': ['Question Maker', 'Generator'],
  '/pricing': ['Pricing'],
  '/omr-evaluator': ['OMR Evaluator'],
  '/custom-paper': ['Question Maker', 'Custom Paper'],
  '/jobs/bcs/practice/english': ['Job Preparation', 'BCS', 'Practice', 'English'],
  '/jobs/bcs/practice/english/grammar': ['Job Preparation', 'BCS', 'Practice', 'English', 'Grammar'],
  '/jobs/bcs/practice/english/vocabulary': [
    'Job Preparation',
    'BCS',
    'Practice',
    'English',
    'Vocabulary',
  ],
  '/jobs/bcs/practice/english/reading': ['Job Preparation', 'BCS', 'Practice', 'English', 'Reading'],
  '/learn/bcs-english-tense': ['BCS English', 'Tense'],
  '/learn/bcs-english-preposition': ['BCS English', 'Preposition'],
};

// Bangla digits, e.g. 200 -> '২০০', 0.5 -> '০.৫'.
function bnDigits(n: number | string): string {
  return String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

function timeBn(minutes: number): string {
  if (minutes % 60 === 0) {
    const h = minutes / 60;
    return h === 1 ? '১ ঘণ্টা' : `${bnDigits(h)} ঘণ্টা`;
  }
  return `${bnDigits(minutes)} মিনিট`;
}

function timeEn(minutes: number): string {
  if (minutes % 60 === 0) {
    const h = minutes / 60;
    return h === 1 ? '1 hour' : `${h} hours`;
  }
  return `${minutes} minutes`;
}

function jobExamEntry(slug: string, tab?: string): RouteSeoEntry | null {
  const exam = jobExamBySlug(slug);
  if (!exam) return null;
  // Tab suffix uses the verified Bangla tab name; an unknown tab slug
  // falls back to the plain exam title (never a raw English slug).
  const tabBn = tab ? JOB_TABS.find((t) => t.slug === tab)?.bn : undefined;
  const tabEn = tab ? JOB_TABS.find((t) => t.slug === tab)?.en : undefined;
  const tabSuffix = tabBn ? ` — ${tabBn}` : '';
  const tabSuffixEn = tabEn ? ` — ${tabEn}` : '';

  // Honest per-exam description (22 Nov 2026, current plan): practice
  // and mocks are NOT live — the descriptions say so plainly
  // ("এখনো চালু হয়নি", 28 Nov 2026 completeness audit) — so no
  // description may present them as available. Verified pattern facts
  // come from jobRulesConfig; anything unverified says so plainly.
  const cfg = jobRulesConfig(slug);
  const status = jobPatternStatus(slug);
  // Brand-SEO wave 12: descriptions must fit <=160 chars, so the body
  // no longer repeats the (already long) full exam name — the title
  // carries it. Verified facts stay: pattern, MCQ count, time,
  // negative marking, pass mark (pinned by seo.test.ts per exam).
  let body: string;
  if (
    cfg &&
    cfg.questionCount !== null &&
    cfg.timeMinutes !== null &&
    (status === 'verified' || status === 'last_verified')
  ) {
    const pattern =
      status === 'last_verified'
        ? 'শেষ যাচাইকৃত ধরন (১৮তম)'
        : 'যাচাইকৃত ধরন';
    const neg =
      cfg.negativeMarking === null || cfg.negativeMarking === undefined
        ? 'নেগেটিভ মার্কিং নেই'
        : `নেগেটিভ মার্কিং −${bnDigits(Math.abs(cfg.negativeMarking).toFixed(2))}`;
    const pass =
      cfg.passMark !== null && cfg.passMark !== undefined
        ? `, পাস ${bnDigits(cfg.passMark)} নম্বর`
        : '';
    body = `প্রস্তুতির কাঠামো — ${pattern}: ${bnDigits(cfg.questionCount)} MCQ, ${timeBn(cfg.timeMinutes)}, ${neg}${pass}।`;
  } else if (slug === 'it-professional') {
    // Scope undecided (owner decision 13.8) — Step 6 builds no syllabus.
    body = `প্রস্তুতির কাঠামো — পরিধি নির্ধারণ বাকি।`;
  } else {
    body = `প্রস্তুতির কাঠামো — পরীক্ষার ধরন যাচাই বাকি (সর্বশেষ বিজ্ঞপ্তি দেখে নিন)।`;
  }
  // English body — mirrors the Bangla chain above (same conditions,
  // same verified facts, Western digits).
  let bodyEn: string;
  if (slug === 'bank' && cfg && cfg.questionCount !== null && cfg.timeMinutes !== null) {
    bodyEn = `Bank Preliminary — verified split: ${cfg.questionCount} MCQ, ${timeEn(cfg.timeMinutes)} (Officer, Cash); negative marking unverified.`;
  } else if (
    cfg &&
    cfg.questionCount !== null &&
    cfg.timeMinutes !== null &&
    (status === 'verified' || status === 'last_verified')
  ) {
    const patternEn =
      status === 'last_verified'
        ? 'Last verified pattern (18th exam)'
        : 'Verified pattern';
    const negEn =
      cfg.negativeMarking === null || cfg.negativeMarking === undefined
        ? 'No negative marking'
        : `Negative marking −${Math.abs(cfg.negativeMarking).toFixed(2)}`;
    const passEn =
      cfg.passMark !== null && cfg.passMark !== undefined
        ? `, pass ${cfg.passMark} marks`
        : '';
    bodyEn = `${patternEn}: ${cfg.questionCount} MCQ, ${timeEn(cfg.timeMinutes)}, ${negEn}${passEn}.`;
  } else if (slug === 'it-professional') {
    bodyEn = `Scope not yet decided.`;
  } else {
    bodyEn = `Exam pattern not yet verified (check the latest circular).`;
  }
  // AdSense Part 1 (integration): BCS English practice is live — say
  // so for the BCS hub only; every other exam keeps the honest
  // "not live yet" wording (28 Nov 2026 completeness audit — the
  // old "শীঘ্রই আসছে" phrase is removed; the guard in seo.test.ts
  // now pins "এখনো চালু হয়নি", same intent: never presents
  // practice as live).
  const practiceNote =
    slug === 'bcs'
      ? 'BCS English অনুশীলন চালু; বাকি মক টেস্ট এখনো চালু হয়নি।'
      : 'MCQ ও মক টেস্ট এখনো চালু হয়নি।';
  const practiceNoteEn =
    slug === 'bcs'
      ? 'BCS English MCQ practice is live; other MCQ and mock tests are not live yet.'
      : 'MCQ and mock tests are not live yet.';
  // Brand-SEO wave 12: titles must fit search-result length (<=60).
  // Keep the full exam name when it fits (BCS/Bank keep their pinned
  // full names); otherwise drop the middle full-name segment, and if
  // still over (long exam + long tab), drop 'প্রস্তুতি' too. A hub
  // whose name cannot fit even then gets a short form here (like
  // SUBJECT_SEO_SHORT below) — page copy keeps the full name.
  const short = EXAM_SEO_SHORT[slug];
  const nameBn = short?.bn ?? exam.bn;
  const nameEn = short?.en ?? exam.en;
  const titleBnCandidates = [
    `${nameBn} প্রস্তুতি — ${exam.fullBn}${tabSuffix} | Eduvelto`,
    `${nameBn} প্রস্তুতি${tabSuffix} | Eduvelto`,
    `${nameBn}${tabSuffix} | Eduvelto`,
  ];
  const titleEnCandidates = [
    `${nameEn} Preparation — ${exam.fullEn}${tabSuffixEn} | Eduvelto`,
    `${nameEn} Preparation${tabSuffixEn} | Eduvelto`,
    `${nameEn}${tabSuffixEn} | Eduvelto`,
  ];
  const titleBn = titleBnCandidates.find((t) => t.length <= 60) ?? titleBnCandidates[2];
  const titleEn = titleEnCandidates.find((t) => t.length <= 60) ?? titleEnCandidates[2];
  return {
    title: titleBn,
    description: `${body} ${practiceNote} Eduvelto-তে সম্পূর্ণ ফ্রি।`,
    crumb: exam.bn,
    titleEn,
    descriptionEn: `${bodyEn} ${practiceNoteEn} Free on Eduvelto.`,
    crumbEn: exam.en,
  };
}

/** Short <title> forms for the two subject names that cannot fit
 *  <=60 chars even without 'প্রস্তুতি/Preparation' (brand-SEO wave
 *  12). Page copy (heading, breadcrumb, description) keeps the
 *  full name. */
const SUBJECT_SEO_SHORT: Record<string, { bn: string; en: string }> = {
  'bcs/geography': { bn: 'ভূগোল ও পরিবেশ', en: 'Geography & Environment' },
  'primary-teacher/general-knowledge': { bn: 'সাধারণ জ্ঞান', en: 'General Knowledge' },
};

/** Short <title> forms for exam hubs whose full name cannot fit
 *  <=60 chars even on the shortest candidate (24 Nov 2026, Job
 *  Preparation System: grade-11-20 + the 'previous' tab is 62
 *  chars with the full name). Page copy keeps the full name. */
const EXAM_SEO_SHORT: Record<string, { bn: string; en: string }> = {
  'grade-11-20': { bn: 'সরকারি চাকরি (১১–২০ গ্রেড)', en: 'Govt Jobs (Grades 11–20)' },
};

function jobSubjectEntry(examSlug: string, subjectSlug: string): RouteSeoEntry | null {
  const exam = jobExamBySlug(examSlug);
  if (!exam) return null;
  // Subjects exist ONLY for the 4 verified exams (jobContent.ts).
  // Anything else (incl. a subject from another exam) is not a page.
  const subj = jobSubjectById(`${examSlug}__${subjectSlug}`);
  if (!subj) return null;
  // marks is null only for a subject whose marks are not verified
  // (jobContent.ts) — the description's core claim IS the verified
  // mark count, so such a subject is not a page. All 23 subjects
  // today carry verified marks (pinned by seo.test.ts).
  if (subj.marks === null) return null;
  // AdSense Part 1 (integration): BCS English practice is live — the
  // subject description says so for this subject only. "৩৫ নম্বর"
  // (via bnDigits) and "এখনো চালু হয়নি" (mocks) stay, pinned by
  // seo.test.ts for all 23 subject pages (28 Nov 2026 completeness
  // audit — was "শীঘ্রই আসছে" before).
  if (examSlug === 'bcs' && subjectSlug === 'english') {
    return {
      title: `${subj.nameBn} — ${exam.bn} প্রস্তুতি | Eduvelto`,
      description: `${subj.nameBn} — যাচাইকৃত সিলেবাসে ${bnDigits(subj.marks)} নম্বর। MCQ অনুশীলন চালু আছে; মক টেস্ট এখনো চালু হয়নি। Eduvelto-তে ফ্রি।`,
      crumb: subj.nameBn,
      titleEn: `${subj.nameEn} — ${exam.en} Preparation | Eduvelto`,
      descriptionEn: `${subj.nameEn} — ${subj.marks} marks in the verified syllabus. MCQ practice is live; mock tests are not live yet. Free on Eduvelto.`,
      crumbEn: subj.nameEn,
    };
  }
  // Brand-SEO wave 12: titles must fit <=60. Long subject names
  // (BCS Geography, Primary General Knowledge) overflow with the
  // full 'প্রস্তুতি/Preparation' form, so pick the first fitting
  // candidate: full name + Preparation, full name without it, then
  // the short name (parenthetical stripped, or the map below) with
  // and without Preparation. The full name always stays in the
  // breadcrumb + description + page heading.
  const shortBn =
    SUBJECT_SEO_SHORT[`${examSlug}/${subjectSlug}`]?.bn ?? subj.nameBn.replace(/\s*\(.*\)\s*$/, '');
  const shortEn =
    SUBJECT_SEO_SHORT[`${examSlug}/${subjectSlug}`]?.en ?? subj.nameEn.replace(/\s*\(.*\)\s*$/, '');
  const titleBnCandidates = [
    `${subj.nameBn} — ${exam.bn} প্রস্তুতি | Eduvelto`,
    `${subj.nameBn} — ${exam.bn} | Eduvelto`,
    `${shortBn} — ${exam.bn} প্রস্তুতি | Eduvelto`,
    `${shortBn} — ${exam.bn} | Eduvelto`,
  ];
  const titleEnCandidates = [
    `${subj.nameEn} — ${exam.en} Preparation | Eduvelto`,
    `${subj.nameEn} — ${exam.en} | Eduvelto`,
    `${shortEn} — ${exam.en} Preparation | Eduvelto`,
    `${shortEn} — ${exam.en} | Eduvelto`,
  ];
  const titleBn = titleBnCandidates.find((t) => t.length <= 60) ?? titleBnCandidates[3];
  const titleEn = titleEnCandidates.find((t) => t.length <= 60) ?? titleEnCandidates[3];
  return {
    title: titleBn,
    description: `${subj.nameBn} — যাচাইকৃত সিলেবাসে ${bnDigits(subj.marks)} নম্বর। টপিক ও অনুশীলন এখনো চালু হয়নি। Eduvelto-তে সম্পূর্ণ ফ্রি।`,
    crumb: subj.nameBn,
    titleEn,
    descriptionEn: `${subj.nameEn} — ${subj.marks} marks in the verified syllabus. Topics and practice are not live yet. Free on Eduvelto.`,
    crumbEn: subj.nameEn,
  };
}

function nuSubjectEntry(groupSlug: string, subjectSlug: string): RouteSeoEntry | null {
  const group = NU_GROUPS.find((g) => g.slug === groupSlug);
  if (!group) return null;
  const subj = nuSyllabusSubjectBySlug(subjectSlug);
  // Group-block subjects (group-*) render the not-found card by design
  // (NuSubjectPage) — they are not pages. Only the 3 common subjects
  // (bangla/english/general-knowledge, 20 marks each, verified from
  // the circular) have subject pages, per group.
  if (!subj || subj.isGroupBlock || !subj.groupIds.includes(group.slug)) return null;
  // group.bn is 'মানবিক শাখা' / 'বিজ্ঞান শাখা' / 'ব্যবসায় শিক্ষা
  // শাখা' — strip the trailing 'শাখা' before writing '…শাখার',
  // or the description reads 'শাখা শাখার' (copy nit, 23 Nov 2026).
  const groupShort = group.bn.replace(/ শাখা$/, '');
  // Brand-SEO wave 12: titles must fit <=60. The old titles repeated
  // the full 'জাতীয় বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি' phrase (70–91
  // chars). The group name (pinned by seo.test.ts) and subject stay;
  // the university context lives in the breadcrumb + description.
  // English keeps the group in parentheses when it fits; the longest
  // subject (General Knowledge) drops it — the description still
  // names the group.
  const titleEnCandidates = [
    `${subj.nameEn} — National University (${group.en}) | Eduvelto`,
    `${subj.nameEn} — National University | Eduvelto`,
  ];
  const titleEn = titleEnCandidates.find((t) => t.length <= 60) ?? titleEnCandidates[1];
  return {
    title: `${subj.nameBn} — ${group.bn} | Eduvelto`,
    description: `${groupShort} শাখার ভর্তি পরীক্ষায় ${subj.nameBn} ${bnDigits(subj.marks)} নম্বর — বিজ্ঞপ্তি থেকে যাচাইকৃত। অধ্যায় ও টপিক খসড়া হিসেবে দেওয়া আছে। Eduvelto-তে সম্পূর্ণ ফ্রি।`,
    crumb: subj.nameBn,
    titleEn,
    descriptionEn: `In the ${group.en} admission test, ${subj.nameEn} carries ${subj.marks} marks — verified from the circular. Chapters and topics are drafts. Free on Eduvelto.`,
    crumbEn: subj.nameEn,
  };
}

/** Breadcrumb names for a static path, by walking its prefixes. */
function crumbsForStatic(path: string, lang: SupportedLang = 'bn'): string[] {
  const segs = path.split('/').filter(Boolean);
  const out: string[] = [];
  let acc = '';
  for (const seg of segs) {
    acc += `/${seg}`;
    const entry = STATIC_ROUTES[acc];
    out.push(entry ? (lang === 'bn' ? entry.crumb : lang === 'es' && entry.crumbEs ? entry.crumbEs : entry.crumbEn) : seg);
  }
  return out;
}

function breadcrumbFor(
  path: string,
  crumbs: string[],
  lang: SupportedLang = 'bn',
  crumbPaths?: string[],
): unknown {
  // Phased 8-language rollout (28 Nov 2026): the "Home" root crumb
  // uses the translated home crumb when one exists.
  const homeName = routeSeoForLang('/', lang)?.crumb ?? (lang === 'bn' ? 'হোম' : 'Home');
  const items: unknown[] = [
    // No trailing slash (23 Dec 2026): /{lang}/ 301s to /{lang},
    // which is the canonical home — the crumb must point there.
    { '@type': 'ListItem', position: 1, name: homeName, item: `${SITE_URL}/${lang}` },
  ];
  const parts = path.split('/').filter(Boolean);
  let acc = '';
  crumbs.forEach((name, i) => {
    acc += `/${parts[i] ?? ''}`;
    items.push({
      '@type': 'ListItem',
      position: i + 2,
      name,
      item: `${SITE_URL}/${lang}${crumbPaths?.[i] ?? acc}`,
    });
  });
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items };
}

/** Short reworded titles for opportunity detail pages (brand-SEO wave
 *  12): the seed titles are long display titles for the page itself;
 *  only the <title> uses these short forms so it fits <=60 chars.
 *  Page copy (hub cards, detail h1) is untouched. */
const OPPORTUNITY_SEO_TITLES: Record<string, { bn: string; en: string }> = {
  'bpsc-non-cadre-2026': { bn: 'বিপিএসসি নন-ক্যাডার নিয়োগ ২০২৬', en: 'BPSC Non-Cadre Recruitment 2026' },
  'unicef-writer-editor-2026': { bn: 'রাইটার/এডিটর — ইউনিসেফ বাংলাদেশ', en: 'Writer/Editor — UNICEF Bangladesh' },
  'undrr-intern-pm-2026': { bn: 'ইন্টার্ন — UNDRR, জেনেভা', en: 'Intern — UNDRR, Geneva' },
  'commonwealth-shared-2027': { bn: 'কমনওয়েলথ শেয়ার্ড স্কলারশিপ ২০২৭/২৮', en: 'Commonwealth Shared Scholarships 2027/28' },
  'kaggle-learn': { bn: 'Kaggle Learn — ফ্রি মাইক্রো-কোর্স', en: 'Kaggle Learn — Free Micro-Courses' },
  'google-skillshop': { bn: 'Google Skillshop — ফ্রি প্রশিক্ষণ', en: 'Google Skillshop — Free Training' },
  upwork: { bn: 'Upwork — ফ্রিল্যান্স মার্কেটপ্লেস', en: 'Upwork — Freelance Marketplace' },
  'epfl-excellence-fellowship-2027': { bn: 'EPFL Excellence Fellowship ২০২৭', en: 'EPFL Excellence Fellowship 2027' },
  'ens-paris-international-selection-2027': { bn: 'ENS Paris International Selection ২০২৭', en: 'ENS Paris International Selection 2027' },
  'ntu-taiwan-admissions-september-2027': { bn: 'NTU Taiwan ভর্তি সেপ্টেম্বর ২০২৭', en: 'NTU Taiwan Admissions September 2027' },
  'erasmus-mundus-joint-masters-2027': { bn: 'Erasmus Mundus Joint Masters ২০২৭', en: 'Erasmus Mundus Joint Masters 2027' },
  'global-ugrad-2027': { bn: 'Global UGRAD এক্সচেঞ্জ প্রোগ্রাম ২০২৭-২৮', en: 'Global UGRAD Exchange Program 2027–2028' },
  'cern-openlab-summer-2027': { bn: 'CERN openlab গ্রীষ্মকালীন প্রোগ্রাম ২০২৭', en: 'CERN openlab Summer Student Programme 2027' },
  'oxford-clarendon-2027': { bn: 'অক্সফোর্ড ক্ল্যারেনডন ফান্ড বৃত্তি ২০২৭', en: 'Oxford Clarendon Fund Scholarships 2027' },
  // 23 Dec 2026 daily-update listings (seed display titles >60
  // with the brand suffix; short SEO forms only, page copy kept).
  'isdb-icf-undergraduate-scholarship-2027': { bn: 'IsDB ICF স্নাতক বৃত্তি ২০২৭–২৮', en: 'IsDB ICF Undergraduate Scholarship 2027-28' },
  'aspire-leaders-program-2027': { bn: 'Aspire Leaders Program ২০২৭', en: 'Aspire Leaders Program 2027' },
  'hansen-leadership-institute-2027': { bn: 'Hansen Leadership Institute ২০২৭', en: 'Hansen Leadership Institute 2027' },
  'ernst-mach-grant-austria-2027': { bn: 'Ernst Mach Grant ২০২৭/২৮ — অস্ট্রিয়া', en: 'Ernst Mach Grant 2027/28 — Austria' },
  'tue-scholarship-for-excellence-2027': { bn: 'TU/e Scholarship for Excellence ২০২৭', en: 'TU/e Scholarship for Excellence 2027' },
  'waseda-gsaps-mext-2027': { bn: 'Waseda GSAPS MEXT বৃত্তি ২০২৭', en: 'Waseda GSAPS MEXT Scholarship 2027' },
  // 24 Dec 2026 daily-update listings (same short-form rule).
  'erasmus-mundus-floodrisk-2027': { bn: 'Erasmus Mundus FloodRISK বৃত্তি ২০২৭', en: 'Erasmus Mundus FloodRISK Scholarship 2027' },
  'erasmus-mundus-groundwatch-2027': { bn: 'Erasmus Mundus GroundwatCH বৃত্তি ২০২৭', en: 'Erasmus Mundus GroundwatCH Scholarship 2027' },
  'erasmus-mundus-each-2027': { bn: 'Erasmus Mundus EACH বৃত্তি ২০২৭', en: 'Erasmus Mundus EACH Scholarship 2027' },
};

/**
 * Resolve SEO for a pathname. Returns null for routes that must not
 * present themselves as indexed content (auth/admin/app routes are
 * not content pages). /founder resolves here since Phase 2
 * (25 Nov 2026) — its SEO moved from FounderPage's useSeo.
 */
export function resolveRouteSeo(pathname: string, lang: SupportedLang = 'bn'): SeoData | null {
  // Phase 1 (25 Nov 2026): public routes live under /:lang. A lang
  // prefix in the URL is the source of truth for the page language;
  // a bare legacy path keeps the passed lang (back-compat for the
  // old ?lang= links + the sitemap-drift test).
  const stripped = stripLangPrefix(pathname.replace(/\/+$/, '') || '/');
  if (stripped.lang) lang = stripped.lang;
  const path = stripped.path;

  // Alias consolidation (16 Dec 2026): retired hub URLs 301 to their
  // canonical tools — never present SEO for them if the Function
  // redirect is bypassed (dev/preview).
  if (path === '/jobs/grade-11-20/typing' || path === '/opportunities/cv-builder') return null;
  // Class pages removed (owner order 22 Dec 2026): /class[...] and
  // /learn/practice[...] 301 to admissions — never present SEO for
  // them if the Function redirect is bypassed (dev/preview). The old
  // STATIC_ROUTES class entries below stay as backup data only.
  if (path === '/class' || path.startsWith('/class/') ||
      path === '/learn/practice' || path.startsWith('/learn/practice/')) return null;

  let entry: RouteSeoEntry | null = STATIC_ROUTES[path] ?? null;
  let crumbs: string[] = [];
  let crumbPaths: string[] | undefined;
  // Thin practice chapter (see the locale-completeness rule above):
  // set in the /learn/practice branch when the chapter holds fewer
  // than THIN_PRACTICE_MIN_QUESTIONS questions.
  let thinPractice = false;

  if (!entry) {
    // /verified-answers + /verified-answers/:slug (Day 4, 1 Dec 2026).
    // Dynamic from the static answer list — a new verified answer gets
    // SEO automatically, no entry per answer. An unknown slug resolves
    // to null (not a page — it must never look indexable).
    if (path === '/answers') {
      entry = {
        title: 'প্রশ্নোত্তর — উৎসসহ উত্তর | Eduvelto',
        description:
          'যে প্রশ্নগুলোর উত্তর খুঁজে পাওয়া কঠিন — সেগুলোর উত্তর এক জায়গায়। প্রতিটি উত্তরের সঙ্গে আছে উৎসের লিংক। Eduvelto।',
        crumb: 'প্রশ্নোত্তর',
        titleEn: 'Question Answers — Answers with Source Links | Eduvelto',
        descriptionEn:
          'Answers to the questions that are hard to find answers for. Every answer carries its source link. Eduvelto.',
        crumbEn: 'Question Answers',
      };
      crumbs = lang === 'bn' ? ['প্রশ্নোত্তর'] : ['Question Answers'];
    } else {
      const vaMatch = path.match(/^\/answers\/([^/]+)$/);
      if (vaMatch) {
        // Slim lookup (6 Dec 2026, performance split): seo.ts needs
        // only the question, first answer paragraph, source and date —
        // the full bodies stay in verifiedAnswers.ts (lazy routes).
        const ans = verifiedAnswerSlimBySlug(vaMatch[1]);
        if (ans) {
          entry = {
            title: `${ans.questionBn} | Eduvelto`,
            description: capMetaDescription(`${ans.answerBn[0]} উৎস: ${ans.sourceNameBn}।`),
            crumb: ans.questionBn,
            titleEn: `${ans.questionEn} | Eduvelto`,
            descriptionEn: capMetaDescription(`${ans.answerEn[0]} Source: ${ans.sourceNameEn}.`),
            crumbEn: ans.questionEn,
          };
          crumbs =
            lang === 'bn'
              ? ['প্রশ্নোত্তর', ans.categoryBn]
              : ['Question Answers', ans.categoryEn];
        }
      }
    }
  }

  if (!entry) {
    // /news + /news/:slug (Eduvelto News, 2 Dec 2026). Dynamic
    // from the static news list — a new story gets SEO
    // automatically, no entry per story. An unknown slug resolves
    // to null (not a page — it must never look indexable).
    if (path === '/news') {
      entry = {
        title: 'Eduvelto News — শিক্ষার খবর, পরীক্ষা ও ভর্তির আপডেট',
        description:
          'শিক্ষার খবর — পরীক্ষার তারিখ ও ফল, ভর্তির বিজ্ঞপ্তি, বৃত্তি ও ভর্তির আপডেট। Eduvelto-র নিজের লেখা, উৎসের লিংক ও যাচাইয়ের তারিখসহ।',
        crumb: 'Eduvelto News',
        titleEn: 'Eduvelto News — Education News, Exams & Admission Updates',
        descriptionEn:
          'Education news — exam dates and results, admission circulars, scholarships and admission updates. Original Eduvelto writing with source links and verification dates.',
        crumbEn: 'Eduvelto News',
      };
      crumbs = ['Eduvelto News'];
    } else {
      const newsMatch = path.match(/^\/news\/([^/]+)$/);
      if (newsMatch) {
        const item = newsBySlug(newsMatch[1]);
        if (item) {
          entry = {
            // Short editorial seoTitle when the headline would push
            // the search title past 60 chars (17 Dec 2026 pass);
            // the full headline stays the on-page H1 / crumb.
            title: `${item.seoTitleBn ?? item.headlineBn} | Eduvelto`,
            description: newsMetaDescription(
              item.summaryBn,
              `উৎস: ${item.sourceNameBn}। যাচাই: ${item.verifiedDate}।`,
            ),
            crumb: item.headlineBn,
            titleEn: `${item.seoTitleEn ?? item.headlineEn} | Eduvelto`,
            descriptionEn: newsMetaDescription(
              item.summaryEn,
              `Source: ${item.sourceNameEn}. Verified: ${item.verifiedDate}.`,
            ),
            crumbEn: item.headlineEn,
            ogType: 'article',
          };
          crumbs =
            lang === 'bn' ? ['Eduvelto News', item.categoryBn] : ['Eduvelto News', item.categoryEn];
        }
      }
    }
  }

  if (!entry) {
    // /services + /services/:slug (Bangladesh Services hub, 3 Dec
    // 2026). Dynamic from the static services list — a new guide
    // gets SEO automatically, no entry per guide. An unknown slug
    // resolves to null (not a page — it must never look indexable).
    if (path === '/services') {
      entry = {
        title: 'সেবা — বাংলাদেশের মানুষ যা খোঁজে | Eduvelto',
        description:
          'সরকারি সেবা, বেসরকারি সেবা ও জরুরি সেবা এক জায়গায় — ধাপ, কাগজপত্র, ফি ও অফিসিয়াল লিংকসহ। Eduvelto।',
        crumb: 'সেবা',
        titleEn: 'Services — What Bangladesh Searches For | Eduvelto',
        descriptionEn:
          'Government, private and emergency services in one place — steps, documents, fees and official links. Eduvelto.',
        crumbEn: 'Services',
      };
      crumbs = ['সেবা'];
    } else {
      const serviceMatch = path.match(/^\/services\/([^/]+)$/);
      if (serviceMatch) {
        const guide = serviceBySlug(serviceMatch[1]);
        if (guide) {
          entry = {
            title: `${guide.titleBn} | Eduvelto`,
            description: `${guide.summaryBn} অফিসিয়াল লিংকসহ।`,
            crumb: guide.titleBn,
            titleEn: `${guide.titleEn} | Eduvelto`,
            descriptionEn: `${guide.summaryEn} With official links.`,
            crumbEn: guide.titleEn,
          };
          crumbs =
            lang === 'bn'
              ? ['সেবা', guide.category === 'government' ? 'সরকারি' : guide.category === 'emergency' ? 'জরুরি' : 'বেসরকারি']
              : ['Services', guide.category === 'government' ? 'Government' : guide.category === 'emergency' ? 'Emergency' : 'Private'];
        }
      }
    }
  }

  if (!entry) {
    // /store/:slug (one landing page per store product, owner order
    // 15 Dec 2026). Dynamic from STORE_LANDING — a new product gets
    // SEO automatically. The medical note keeps its static entry
    // above; an unknown slug resolves to null (not a page — it must
    // never look indexable).
    const storeMatch = path.match(/^\/store\/([^/]+)$/);
    if (storeMatch) {
      const product = storeProductByLandingSlug(storeMatch[1]);
      if (product) {
        const meta = storeLandingMeta(product);
        entry = {
          title: storeLandingSeoTitle(product, 'bn'),
          description: storeLandingSeoDescription(product, 'bn'),
          crumb: meta.titleBn,
          titleEn: storeLandingSeoTitle(product, 'en'),
          descriptionEn: storeLandingSeoDescription(product, 'en'),
          crumbEn: meta.titleEn,
        };
        crumbs =
          lang === 'bn'
            ? ['ডিজিটাল স্টোর', meta.titleBn]
            : ['Digital Store', meta.titleEn];
      }
    }
  }

  if (!entry) {
    // /sports/match/:sport/:id (Eduvelto Sports, 2 Dec 2026).
    // Generic SEO — match ids are TheSportsDB event ids, not
    // content slugs, so there is no per-match entry. An unknown
    // sport resolves to null (not a page — it must never look
    // indexable).
    const sportsMatch = path.match(/^\/sports\/match\/(cricket|soccer)\/([^/]+)$/);
    if (sportsMatch) {
      entry = {
        title: 'ম্যাচের স্কোর — লাইভ স্কোর | Eduvelto',
        description:
          'ম্যাচের লাইভ স্কোর — দল, লিগ, ভেন্যু ও শুরুর সময়সহ। ফ্রি ফিড থেকে স্কোর আসে, লগইন ছাড়াই দেখা যায়।',
        crumb: 'ম্যাচের স্কোর',
        titleEn: 'Match Score — Live Score | Eduvelto',
        descriptionEn:
          'Live match score — teams, league, venue and start time. Free feed, no login needed.',
        crumbEn: 'Match Score',
      };
      crumbs = lang === 'bn' ? ['লাইভ স্কোর', 'ম্যাচের স্কোর'] : ['Live Score', 'Match Score'];
    }
  }

  if (!entry) {
    // /jobs/:exam/subjects/:subject (Step 6 subject pages — ONLY the
    // 4 verified exams have subjects; anything else is not a page).
    const jobSubjectMatch = path.match(/^\/jobs\/([^/]+)\/subjects\/([^/]+)$/);
    if (jobSubjectMatch) {
      const exam = jobExamBySlug(jobSubjectMatch[1]);
      entry = jobSubjectEntry(jobSubjectMatch[1], jobSubjectMatch[2]);
      if (entry && exam)
        crumbs =
          lang === 'bn' ? ['চাকরি প্রস্তুতি', exam.bn, entry.crumb] : ['Job Preparation', exam.en, entry.crumbEn];
    }
  }

  if (!entry) {
    // /admissions/national-university/:group/subjects/:subject — ONLY
    // the 3 common subjects per group (bangla/english/general-
    // knowledge). Group-block slugs render the not-found card by
    // design and must not resolve. This branch MUST come before the
    // group-prefix branch below, whose regex would also match.
    const nuSubjectMatch = path.match(
      /^\/admissions\/national-university\/(humanities|science|business)\/subjects\/([^/]+)$/,
    );
    if (nuSubjectMatch) {
      const group = NU_GROUPS.find((g) => g.slug === nuSubjectMatch[1]);
      entry = nuSubjectEntry(nuSubjectMatch[1], nuSubjectMatch[2]);
      if (entry && group) {
        crumbs =
          lang === 'bn'
            ? ['ভর্তি প্রস্তুতি', 'জাতীয় বিশ্ববিদ্যালয়', group.bn, entry.crumb]
            : ['Admission Preparation', 'National University', group.en, entry.crumbEn];
      }
    }
  }

  if (!entry) {
    // /jobs/practice-drafts/:group + /admissions/practice-drafts/:group
    // (Question SEO Phase B, 4 Dec 2026). Dynamic from the committed
    // practice-group table — a new group gets SEO automatically, no
    // entry per group. An unknown slug (or a slug from the other bank)
    // resolves to null (not a page — the page renders the hub with a
    // not-found note, never a fake group page, and must never look
    // indexable). JSON-LD is WebPage + BreadcrumbList only — NO
    // QAPage/FAQPage: the answers are drafts that "may be wrong", so
    // an acceptedAnswer would misrepresent them. This branch MUST come
    // before the /jobs/:exam branch below, whose regex would also
    // match (exam='practice-drafts') and return null.
    const pgMatch = path.match(/^\/(jobs|admissions)\/practice-drafts\/([^/]+)$/);
    if (pgMatch) {
      const group = practiceGroupBySlug(pgMatch[2]);
      if (group && group.bank === (pgMatch[1] === 'jobs' ? 'job' : 'admission')) {
        const hubEntry =
          STATIC_ROUTES[pgMatch[1] === 'jobs' ? '/jobs/practice-drafts' : '/admissions/practice-drafts'];
        entry = {
          title: group.titleBn,
          description: group.descriptionBn,
          crumb: group.subjectBn,
          titleEn: group.titleEn,
          descriptionEn: group.descriptionEn,
          crumbEn: group.subjectEn,
        };
        crumbs =
          lang === 'bn'
            ? [hubEntry.crumb, group.examBn, group.subjectBn]
            : [hubEntry.crumbEn, group.examEn, group.subjectEn];
      }
    }
  }

  if (!entry) {
    // /jobs/grade-11-20/posts/:postSlug (Worker 4, 23 Dec 2026):
    // the 6 post-family pages are real public pages linked from
    // the grade hub, but resolved to the HOME fallback. Dynamic
    // from the family table; an unknown slug resolves to null.
    // No pattern claim: every family's pattern is unverified and
    // depends on the specific circular (jobGrade1120 hard rule).
    const postMatch = path.match(/^\/jobs\/grade-11-20\/posts\/([^/]+)$/);
    if (postMatch) {
      const family = grade1120FamilyBySlug(postMatch[1]);
      if (!family) return null;
      const titleEnCandidates = [
        `${family.nameEn} Preparation | Eduvelto`,
        `${family.nameEn} | Eduvelto`,
      ];
      entry = {
        title: `${family.nameBn} প্রস্তুতি | Eduvelto`,
        description: `${family.nameBn} — সম্ভাব্য ধাপ, ব্যবহারিক দক্ষতা ও কমন অনুশীলন। ধরন নির্ভর করে নির্দিষ্ট বিজ্ঞপ্তির ওপর। Eduvelto।`,
        crumb: family.nameBn,
        titleEn: titleEnCandidates.find((t) => t.length <= 60) ?? titleEnCandidates[1],
        descriptionEn: `${family.nameEn} — possible stages, practical skills, common-subject practice. Pattern depends on the specific circular.`,
        crumbEn: family.nameEn,
      };
      crumbs =
        lang === 'bn'
          ? ['চাকরি প্রস্তুতি', 'সরকারি চাকরি (১১–২০ গ্রেড)', family.nameBn]
          : ['Job Preparation', 'Govt Jobs (Grades 11–20)', family.nameEn];
    }
  }

  if (!entry) {
    // /jobs/:exam/written (Worker 4, 23 Dec 2026): the per-exam
    // written index is public reading material linked from the
    // hub/post pages, but 'written' is not a JOB_TABS slug, so it
    // fell into the jobMatch branch below and inherited the plain
    // exam title as an indexable duplicate. Own entry now;
    // noindex, follow via isNoindexJobThinPath (draft questions).
    // Must come before the /jobs/:exam/:tab branch.
    const writtenMatch = path.match(/^\/jobs\/([^/]+)\/written$/);
    if (writtenMatch) {
      const exam = jobExamBySlug(writtenMatch[1]);
      if (!exam) return null;
      entry = {
        title: `${exam.bn} লিখিত প্রস্তুতি | Eduvelto`,
        description: `${exam.bn} লিখিত পরীক্ষার প্রস্তুতি — প্রশ্ন কী চাইছে, উত্তরের গঠন, নমুনা উত্তর ও নিজে লিখে স্ব-যাচাই। Eduvelto-তে ফ্রি।`,
        crumb: 'লিখিত প্রস্তুতি',
        titleEn: `${exam.en} Written Preparation | Eduvelto`,
        descriptionEn: `${exam.en} written-exam preparation — what the question asks, answer structure, sample answers and self-check writing. Free on Eduvelto.`,
        crumbEn: 'Written Preparation',
      };
      crumbs =
        lang === 'bn'
          ? ['চাকরি প্রস্তুতি', exam.bn, 'লিখিত প্রস্তুতি']
          : ['Job Preparation', exam.en, 'Written Preparation'];
    }
  }

  if (!entry) {
    // /jobs/:exam and /jobs/:exam/:tab (dynamic, from the real exam list).
    const jobMatch = path.match(/^\/jobs\/([^/]+)(?:\/([^/]+))?$/);
    if (jobMatch) {
      const tab = jobMatch[2];
      entry = jobExamEntry(jobMatch[1], tab);
      if (!entry) return null;
      crumbs = lang === 'bn' ? ['চাকরি প্রস্তুতি', entry.crumb] : ['Job Preparation', entry.crumbEn];
      const tabName = tab ? JOB_TABS.find((t) => t.slug === tab)?.[bnEn(lang)] : undefined;
      if (tabName) crumbs.push(tabName);
    }
  }
  if (!entry) {
    // /learn/practice[/:classId/:subjectId[/:chapterId]] — Academic
    // chapter practice (Education Hub, 26 Nov 2026). Dynamic SEO from
    // the verified Academic pool: an unknown class/subject/chapter
    // resolves to null (not a page — the UI shows the honest empty
    // state, but it must never look indexable). New verified batches
    // get SEO here automatically — no entry per chapter.
    const practiceMatch = path.match(
      /^\/learn\/practice(?:\/([^/]+)\/([^/]+)(?:\/([^/]+))?)?$/,
    );
    if (practiceMatch) {
      const [, classId, subjectId, chapterId] = practiceMatch;
      if (!classId) {
        // No question total in the meta (owner no-numbers rule,
        // 1 Dec 2026).
        entry = {
          title: 'অধ্যায়ভিত্তিক অনুশীলন — অনুশীলন প্রশ্ন | Eduvelto',
          description: `NCTB পাঠের অনুশীলন প্রশ্ন দিয়ে অধ্যায়ভিত্তিক অনুশীলন। উত্তর দিলেই সঠিক উত্তর ও ব্যাখ্যা। সম্পূর্ণ বিনামূল্যে। Eduvelto।`,
          crumb: 'অনুশীলন',
          titleEn: 'Chapter-wise Practice — Practice Questions | Eduvelto',
          descriptionEn: `Chapter-wise practice with NCTB practice questions. See the correct answer and explanation as soon as you answer. Completely free. Eduvelto.`,
          crumbEn: 'Practice',
        };
        crumbs =
          lang === 'bn' ? ['শিক্ষা কার্যক্রম', 'অনুশীলন'] : ['Academic Learning', 'Practice'];
      } else {
        const chapters = publicAcademicChaptersFor(classId, subjectId);
        if (chapters.length === 0) return null;
        const cls = QPG_GENERAL_CLASSES.find((x) => x.id === classId);
        const subj = qpgSubjectsFor('general', classId).find((x) => x.id === subjectId);
        const classBn = cls?.nameBn ?? classId;
        const classEn = cls?.nameEn ?? classId;
        const subjBn = subj?.nameBn ?? subjectId;
        const subjEn = subj?.nameEn ?? subjectId;
        if (!chapterId) {
          entry = {
            title: `${classBn} ${subjBn} অনুশীলন | Eduvelto`,
            description: `${classBn} ${subjBn} — অধ্যায় বেছে নিন, উত্তর দিন, সাথে সাথে সঠিক উত্তর ও ব্যাখ্যা দেখুন। সম্পূর্ণ বিনামূল্যে। Eduvelto।`,
            crumb: `${classBn} ${subjBn}`,
            titleEn: `${classEn} ${subjEn} Practice | Eduvelto`,
            descriptionEn: `${classEn} ${subjEn} — pick a chapter, answer, and see the correct answer and explanation right away. Completely free. Eduvelto.`,
            crumbEn: `${classEn} ${subjEn}`,
          };
          crumbs =
            lang === 'bn'
              ? ['শিক্ষা কার্যক্রম', 'অনুশীলন', `${classBn} ${subjBn}`]
              : ['Academic Learning', 'Practice', `${classEn} ${subjEn}`];
        } else {
          const ch = chapters.find((c) => c.id === chapterId);
          if (!ch) return null;
          // AdSense P0 (19 Dec 2026): EVERY chapter practice page is
          // noindexed + sitemap-excluded. The questions themselves
          // are login-gated studying content, so the public static
          // HTML can only carry the chapter title + login wall
          // (~30 words, measured 19 Dec) — hundreds of near-identical
          // thin pages in the sitemap. The hub and subject pages
          // (real chapter listings) stay indexable; chapter pages
          // stay live for students. Supersedes the <3-questions
          // thin rule (THIN_PRACTICE_MIN_QUESTIONS, kept for history).
          thinPractice = true;
          entry = {
            title: `${ch.name} — অনুশীলন | Eduvelto`,
            description: `${classBn} ${subjBn} — ${ch.name}। উত্তর দিলেই সঠিক উত্তর ও ব্যাখ্যা। সম্পূর্ণ বিনামূল্যে। Eduvelto।`,
            crumb: ch.name,
            titleEn: `${ch.name} — Practice | Eduvelto`,
            descriptionEn: `${classEn} ${subjEn} — ${ch.name}. See the correct answer and explanation as soon as you answer. Completely free. Eduvelto.`,
            crumbEn: ch.name,
          };
          crumbs =
            lang === 'bn'
              ? ['শিক্ষা কার্যক্রম', 'অনুশীলন', `${classBn} ${subjBn}`, ch.name]
              : ['Academic Learning', 'Practice', `${classEn} ${subjEn}`, ch.name];
        }
      }
    }
  }
  if (!entry) {
    // /opportunities/:oppId — ONLY the verified seed listings get
    // real SEO (23 Nov 2026, Global Opportunity Hub). The lookup is
    // synchronous over the static seed: a Firestore-only or
    // unpublished doc resolves to null here and falls back to the
    // noindex home SEO — an unknown/unpublished detail must never
    // look indexable.
    const oppMatch = path.match(/^\/opportunities\/([^/]+)$/);
    if (oppMatch) {
      const seed = OPPORTUNITY_SEED.find((o) => o.docId === oppMatch[1]);
      if (seed && isPublished(seed)) {
        // Brand-SEO wave 12: description budgets leave room for the
        // verification suffix — bn suffix is 37 chars (max body 123),
        // en suffix 46 (max body 114) — so the total stays <=160.
        const desc =
          seed.descriptionBn.length > 123 ? `${seed.descriptionBn.slice(0, 122)}…` : seed.descriptionBn;
        const descEn =
          seed.descriptionEn.length > 114 ? `${seed.descriptionEn.slice(0, 113)}…` : seed.descriptionEn;
        const short = OPPORTUNITY_SEO_TITLES[seed.docId];
        entry = {
          title: `${short?.bn ?? seed.titleBn} | Eduvelto`,
          description: `${desc.replace(/[.।]+$/, '')} — অফিসিয়াল উৎসে যাচাইকৃত। Eduvelto।`,
          crumb: seed.titleBn,
          titleEn: `${short?.en ?? seed.titleEn} | Eduvelto`,
          descriptionEn: `${descEn.replace(/[.।]+$/, '')} — verified from an official source. Eduvelto.`,
          crumbEn: seed.titleEn,
        };
        crumbs = lang === 'bn' ? ['সুযোগ হাব', seed.titleBn] : ['Opportunity Hub', seed.titleEn];
      } else {
        return null;
      }
    }
  }
  if (!entry) {
    // /dictionary/:word (World Dictionary, 30 Nov 2026) — one page
    // per word in src/lib/dictionary/words-batch-01.json. The word
    // list itself is never imported here (it would bloat this
    // chunk); since Phase 3 (13 Dec 2026) the Bangla meaning comes
    // from the lookup lib/dictionary.ts registers in seoCore when
    // its chunk loads (entry-server registers it for prerender).
    // Without the lookup — or when the meaning would push the
    // title past 60 chars — the slug-only formula stands.
    // Unknown/non-slug words resolve to null (not a page — the UI
    // shows the honest not-found state, but it must never look
    // indexable).
    const dictMatch = path.match(/^\/dictionary\/([^/]+)$/);
    if (dictMatch) {
      const word = dictMatch[1];
      if (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(word)) {
        const bnSense = dictionaryBnForSlug(word);
        // GSC 13 Dec 2026: India/global searchers use the exact
        // phrase "<word> meaning in bengali" (infection/humble/
        // administrator…) — the EN title matches that query wording,
        // with the Bangla meaning itself in brackets when it fits
        // (Phase 3): searchers see the answer in the result title.
        const titleEnWithBn = bnSense
          ? `${word} Meaning in Bengali (${bnSense}) | Eduvelto`
          : null;
        const descriptionEnWithBn = bnSense
          ? `Meaning of "${word}" in Bengali (Bangla): ${bnSense} — definition, example sentence and pronunciation. Free Eduvelto Dictionary.`
          : null;
        const descriptionBnWithBn = bnSense
          ? `${word} শব্দের বাংলা অর্থ: ${bnSense}। সংজ্ঞা, উদাহরণ বাক্য ও উচ্চারণ — Eduvelto অভিধান। সম্পূর্ণ বিনামূল্যে।`
          : null;
        entry = {
          title: `${word} meaning — বাংলা অর্থ ও উচ্চারণ | Eduvelto`,
          description:
            descriptionBnWithBn && descriptionBnWithBn.length <= 160
              ? descriptionBnWithBn
              : `${word} শব্দের বাংলা অর্থ, সংজ্ঞা, উদাহরণ বাক্য ও উচ্চারণ — Eduvelto অভিধান। সম্পূর্ণ বিনামূল্যে।`,
          crumb: word,
          titleEn:
            titleEnWithBn && titleEnWithBn.length <= 60
              ? titleEnWithBn
              : `${word} Meaning in Bengali | Eduvelto`,
          descriptionEn:
            descriptionEnWithBn && descriptionEnWithBn.length <= 160
              ? descriptionEnWithBn
              : `Meaning of "${word}" in Bengali (Bangla), with definition, example sentence and pronunciation — free Eduvelto Dictionary.`,
          crumbEn: word,
        };
        crumbs = lang === 'bn' ? ['অভিধান', word] : ['Dictionary', word];
      } else {
        return null;
      }
    }
  }
  if (!entry) {
    // /convert/:pair — converter pair pages (8 Dec 2026, F5). Dynamic
    // SEO from the convertPairs registry: an unknown pair resolves to
    // null and falls back to the noindex home SEO — an unknown pair
    // must never look indexable. Currency pairs are never in the
    // registry (no live rate source), so they can never resolve here.
    // Aliased slugs never reach this branch with the alias: the page
    // redirects them to the canonical pair.slug first
    // (ConvertPairPage.tsx), so the canonical built from `path`
    // below is always the canonical slug.
    const convertMatch = path.match(/^\/convert\/([^/]+)$/);
    if (convertMatch) {
      const resolved = resolveConvertPairSlug(convertMatch[1]);
      if (!resolved) return null;
      const { pair } = resolved;
      const fromDef = findUnitDef(pair.category, pair.from);
      const toDef = findUnitDef(pair.category, pair.to);
      if (fromDef && toDef) {
        entry = {
          title: `${fromDef.bn} থেকে ${toDef.bn} | Eduvelto`,
          description: `${fromDef.bn} থেকে ${toDef.bn} রূপান্তর করুন — বিনামূল্যের কনভার্টার। Eduvelto।`,
          crumb: `${fromDef.bn} থেকে ${toDef.bn}`,
          titleEn: `${fromDef.en} to ${toDef.en} | Eduvelto`,
          descriptionEn: `Convert ${fromDef.en} to ${toDef.en} — free online converter. Eduvelto.`,
          crumbEn: `${fromDef.en} to ${toDef.en}`,
        };
        // Breadcrumb (23 Dec 2026): the pair lives under Tools →
        // Unit Converter (the trail the page itself renders), not
        // Everyday Life → category — the old generic crumbs pointed
        // at /convert and at the page itself. Explicit crumbPaths
        // because the trail segments are not part of the pair URL.
        // This is the single BreadcrumbList source; ConvertPairPage
        // must not emit its own (duplicate, 23 Dec audit).
        crumbs =
          lang === 'bn'
            ? ['টুলস', 'একক কনভার্টার', entry.crumb]
            : ['Tools', 'Unit Converter', entry.crumbEn];
        crumbPaths = ['/tools', '/tools/unit-converter', path];
      }
    }
  }
  if (!entry) {
    // /tools/<category-hub> (17 Dec 2026): one landing page per
    // tool category. Must resolve before the /tools/:slug branch,
    // which would otherwise treat a hub slug as an unknown tool.
    const hubMatch = path.match(/^\/tools\/([^/]+)$/);
    const hub = hubMatch ? toolCategoryHubBySlug(hubMatch[1]) : undefined;
    if (hub) {
      entry = {
        title: hub.seoTitleBn,
        description: hub.descriptionBn,
        crumb: hub.titleBn,
        titleEn: hub.seoTitleEn,
        descriptionEn: hub.descriptionEn,
        crumbEn: hub.titleEn,
      };
      crumbs = lang === 'bn' ? ['টুলস', hub.titleBn] : ['Tools', hub.titleEn];
    }
  }
  if (!entry) {
    // /tools/:slug — 100-tools project (26 Nov 2026). Dynamic SEO
    // from the toolsMeta source of truth: an unknown slug resolves
    // to null here and falls back to the noindex home SEO — an
    // unknown tool must never look indexable. New tools get SEO
    // here automatically — no entry per tool.
    const toolMatch = path.match(/^\/tools\/([^/]+)$/);
    if (toolMatch) {
      const tool = toolBySlug(toolMatch[1]);
      if (tool) {
        // Brand-SEO wave 12: descriptions must fit <=160 chars, and
        // the sitemap sweep needs >40 — 16 meta descriptions are
        // shorter than 40, so every tool description carries the
        // same short free-tool suffix (mirrors the /opportunities
        // verification suffix above). Longest meta description is
        // 99 chars, so the suffixed total stays <=128 (bn) / <=123 (en).
        // Phased 8-language rollout (28 Nov 2026): the top-20 tools
        // resolve their title/description/crumb through the overlay
        // (toolsMetaI18n.ts); other tools fall back to English.
        // Strip the description's own terminal punctuation before
        // the dash suffix — most descriptions end in '.'/'।', which
        // produced "...preparation. — a free Eduvelto tool." (Phase 3
        // SEO, 18 Dec 2026). Descriptions without terminal
        // punctuation are unchanged.
        const stripTerminal = (s: string) => s.replace(/[.।]+$/, '');
        entry = {
          title: `${tool.seoTitleBn ?? tool.titleBn} | Eduvelto`,
          description: `${stripTerminal(tool.descriptionBn)} — বিনামূল্যের টুল। Eduvelto।`,
          crumb: tool.crumbBn,
          titleEn: `${tool.seoTitleEn ?? tool.titleEn} | Eduvelto`,
          descriptionEn: `${stripTerminal(tool.descriptionEn)} — a free Eduvelto tool.`,
          crumbEn: tool.crumbEn,
        };
        if (isPhasedLang(lang)) {
          const tm = toolMetaForLang(tool, lang);
          const displayTitle = `${tm.title} | Eduvelto`;
          const displayDesc = `${stripTerminal(tm.description)}${TOOL_DESC_SUFFIX[lang]}`;
          entry = {
            title: displayTitle,
            description: displayDesc,
            crumb: tm.crumb,
            titleEn: displayTitle,
            descriptionEn: displayDesc,
            crumbEn: tm.crumb,
          };
          crumbs = [TOOLS_CRUMB[lang], tm.crumb];
        } else {
          // Category hub (17 Dec 2026): the breadcrumb trail goes
          // Tools → category hub → tool, with explicit crumb paths
          // because the hub segment is not part of the tool URL.
          const hub = toolCategoryHubForCategory(tool.category);
          if (hub) {
            crumbs =
              lang === 'bn'
                ? ['টুলস', hub.titleBn, tool.crumbBn]
                : ['Tools', hub.titleEn, tool.crumbEn];
            crumbPaths = ['/tools', `/tools/${hub.slug}`, path];
          } else {
            crumbs = lang === 'bn' ? ['টুলস', tool.crumbBn] : ['Tools', tool.crumbEn];
          }
        }
      } else {
        return null;
      }
    }
  }
  if (!entry && path.startsWith('/admissions/national-university/')) {
    // Direct subject pages (/subjects/<slug>) were already decided by
    // the nuSubject branch above: null there means "not a page"
    // (group-block slug or unknown subject) — never resurrect it as
    // group SEO (23 Nov 2026, seo.test.ts guard). Deeper paths
    // (/subjects/<subject>/<topic>) still share the group SEO below.
    const directSubject =
      /^\/admissions\/national-university\/(?:humanities|science|business)\/subjects\/[^/]+$/.test(
        path,
      );
    if (directSubject) return null;
    // Hub tabs (/admissions/national-university/:tab) and group subject
    // pages share the hub/group SEO — never a 404-style fallback title.
    const groupMatch = path.match(
      /^\/admissions\/national-university\/(humanities|science|business)(?:\/|$)/,
    );
    if (groupMatch) {
      entry = STATIC_ROUTES[`/admissions/national-university/${groupMatch[1]}`] ?? null;
      crumbs =
        lang === 'bn'
          ? ['ভর্তি প্রস্তুতি', 'জাতীয় বিশ্ববিদ্যালয়', entry?.crumb ?? groupMatch[1]]
          : ['Admission Preparation', 'National University', entry?.crumbEn ?? groupMatch[1]];
    } else {
      entry = STATIC_ROUTES['/admissions/national-university'];
      crumbs = lang === 'bn' ? ['ভর্তি প্রস্তুতি', entry.crumb] : ['Admission Preparation', entry.crumbEn];
    }
  }
  if (!entry) return null;
  if (crumbs.length === 0)
    crumbs = (lang === 'bn' ? STATIC_CRUMBS[path] : STATIC_CRUMBS_EN[path]) ?? crumbsForStatic(path, lang);

  // Phased 8-language rollout (28 Nov 2026): the 6 phased core pages
  // carry translated titles/descriptions/crumbs (toolsMetaI18n.ts).
  // The overlay also replaces the page's own (last) breadcrumb.
  const phasedRoute = routeSeoForLang(path, lang);
  if (phasedRoute) {
    entry = {
      ...entry,
      title: phasedRoute.title,
      description: phasedRoute.description,
      crumb: phasedRoute.crumb,
      titleEn: phasedRoute.title,
      descriptionEn: phasedRoute.description,
      crumbEn: phasedRoute.crumb,
    };
    if (crumbs.length > 0) crumbs = [...crumbs.slice(0, -1), phasedRoute.crumb];
  }

  const canonical = entry.bareCanonical
    ? `${SITE_URL}${path}`
    : `${SITE_URL}/${lang}${path === '/' ? '' : path}`;
  // Spanish pick (5 Dec 2026, locale-noindex build): when the entry
  // carries Es strings and the URL language is es, the title and
  // description are Spanish; every other non-Bangla language falls
  // back to English (and the locale rule below noindexes it).
  const title =
    lang === 'bn' ? entry.title : lang === 'es' && entry.titleEs ? entry.titleEs : entry.titleEn;
  const description =
    lang === 'bn'
      ? entry.description
      : lang === 'es' && entry.descriptionEs
        ? entry.descriptionEs
        : entry.descriptionEn;
  const webPage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: title,
    description,
    inLanguage: [lang],
    isPartOf: { '@id': 'https://eduvelto.com#website' },
  };
  // Founder (Phase 2, 25 Nov 2026): the generic WebPage is replaced
  // by the lang-aware ProfilePage + the Person — never both, or the
  // page would carry two objects with the same `#webpage` @id.
  // Bare-canonical pages (/exam, /progress — 23:00 check, 25 Nov
  // 2026) carry no BreadcrumbList: the crumb item would point at
  // the redirecting /bn/... URL instead of the canonical bare URL.
  const jsonLd: unknown[] =
    path === '/founder'
      ? [
          ORGANIZATION_JSON_LD,
          WEBSITE_JSON_LD,
          {
            ...PROFILE_PAGE_JSON_LD,
            '@id': `${canonical}#webpage`,
            url: canonical,
            name: lang === 'bn' ? entry.title : entry.titleEn,
            description: lang === 'bn' ? entry.description : entry.descriptionEn,
            inLanguage: [lang],
          },
          PERSON_JSON_LD,
          breadcrumbFor(path, crumbs, lang, crumbPaths),
        ]
      : entry.bareCanonical
        ? [ORGANIZATION_JSON_LD, WEBSITE_JSON_LD, webPage]
        : [ORGANIZATION_JSON_LD, WEBSITE_JSON_LD, webPage, breadcrumbFor(path, crumbs, lang, crumbPaths)];
  if (path.startsWith('/tools/')) {
    // Tool-SEO program (27 Nov 2026): every tool page carries a
    // WebApplication object built from its toolsMeta entry — name,
    // description, category and free offer. The description is the
    // same lang-resolved text as the meta description above, so head
    // and JSON-LD never disagree. FAQPage lives in ToolsDetailPage
    // (it needs the guide FAQs, which seo.ts must not import — the
    // prose is lazy-loaded and must not download on first paint).
    const toolMatch = path.match(/^\/tools\/([^/]+)$/);
    const tool = toolMatch ? toolBySlug(toolMatch[1]) : undefined;
    if (tool) {
      jsonLd.push(
        toolWebApplicationJsonLd(
          tool,
          canonical,
          lang,
          lang === 'bn' ? entry.description : entry.descriptionEn,
          toolMetaForLang(tool, lang).title,
        ),
      );
    }
  }
  const categoryHubMatch = path.match(/^\/tools\/([^/]+)$/);
  const categoryHub = categoryHubMatch
    ? toolCategoryHubBySlug(categoryHubMatch[1])
    : undefined;
  if (categoryHub) {
    // CollectionPage + featured ItemList: only tools named in the
    // visible "which tool for which job" section, so the schema
    // describes content the visitor actually sees.
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${canonical}#collection`,
      url: canonical,
      name: title,
      description,
      inLanguage: [lang],
      isPartOf: { '@id': 'https://eduvelto.com#website' },
      mainEntity: {
        '@type': 'ItemList',
        // Risky tools (20 Dec 2026 owner decision) are delinked
        // from the visible task cards, so they leave the ItemList
        // too — schema must describe visible content only.
        itemListElement: categoryHub.tasks
          .filter((task) => !isRiskyToolSlug(task.slug))
          .map((task, i) => {
            const taskTool = toolBySlug(task.slug);
            if (!taskTool) return null;
            return {
              '@type': 'ListItem',
              position: i + 1,
              name: lang === 'bn' ? taskTool.titleBn : taskTool.titleEn,
              url: `${SITE_URL}/${lang}/tools/${task.slug}`,
            };
          })
          .filter(Boolean),
      },
    });
  }
  const dictSlugMatch = path.match(/^\/dictionary\/([^/]+)$/);
  if (dictSlugMatch && INDEXABLE_DICTIONARY_WORDS.has(dictSlugMatch[1].toLowerCase())) {
    // DefinedTerm (12 Dec 2026, owner SEO order): complete, indexable
    // word pages only — the generated complete set gates it, so a
    // thin or unknown slug never emits schema. Description is the
    // page's own meta description (slug formula; word data itself
    // stays out of this chunk by design).
    const word = dictSlugMatch[1].toLowerCase();
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'DefinedTerm',
      '@id': `${canonical}#term`,
      name: word,
      description,
      inLanguage: lang,
      url: canonical,
      inDefinedTermSet: {
        '@type': 'DefinedTermSet',
        name: lang === 'bn' ? 'Eduvelto অভিধান' : 'Eduvelto Dictionary',
        url: `${SITE_URL}/${lang}/dictionary`,
      },
    });
  }
  const newsSlugMatch = path.match(/^\/news\/([^/]+)$/);
  if (newsSlugMatch) {
    // NewsArticle (12 Dec 2026, owner SEO order): original Eduvelto
    // story, real headline/summary/category from the static news
    // list, 1200x630 og-image, official source as citation URL.
    // datePublished/dateModified = verifiedDate (when Eduvelto
    // verified + published the item); item.date is the event date
    // and is never presented as the publish date.
    const item = newsBySlug(newsSlugMatch[1]);
    if (item) {
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        '@id': `${canonical}#newsarticle`,
        headline: lang === 'bn' ? item.headlineBn : item.headlineEn,
        description: lang === 'bn' ? item.summaryBn : item.summaryEn,
        image: [OG_IMAGE_URL],
        inLanguage: lang,
        articleSection: lang === 'bn' ? item.categoryBn : item.categoryEn,
        datePublished: item.verifiedDate,
        dateModified: item.verifiedDate,
        author: { '@id': 'https://eduvelto.com#organization' },
        publisher: { '@id': 'https://eduvelto.com#organization' },
        mainEntityOfPage: { '@id': `${canonical}#webpage` },
        citation: item.sourceUrl,
      });
    // JobPosting (13 Dec 2026, owner SEO order): real current
    // circulars only — verified deadline/organisation from the
    // static news item; apply link is the official Teletalk portal
    // named in the story, never Eduvelto (directApply false).
    // street/postal = hiring organisation's head-office address
    // (official site/letterhead); salary = monthly basic-pay range
    // across the circular's grades under the National Pay Scale
    // 2026 (lowest grade minimum to highest grade maximum).
    const JOB_POSTINGS: Record<string, { validThrough: string; localityBn: string; localityEn: string; employmentType: string; applyUrl: string; street: string; postalCode: string; salaryMin: number; salaryMax: number }> = {
      'acc-constable-office-support-recruitment-2026': { validThrough: '2027-01-14T17:00:00+06:00', localityBn: 'ঢাকা', localityEn: 'Dhaka', employmentType: 'TEMPORARY', applyUrl: 'https://acc.teletalk.com.bd', street: '1 Segunbagicha', postalCode: '1000', salaryMin: 20000, salaryMax: 51900 },
      'brri-scientific-officer-recruitment-2026': { validThrough: '2027-01-11T17:00:00+06:00', localityBn: 'গাজীপুর', localityEn: 'Gazipur', employmentType: 'FULL_TIME', applyUrl: 'https://brri.teletalk.com.bd', street: 'Joydebpur', postalCode: '1701', salaryMin: 44000, salaryMax: 105900 },
      'brri-recruitment-circular-02-2026': { validThrough: '2027-01-11T17:00:00+06:00', localityBn: 'গাজীপুর', localityEn: 'Gazipur', employmentType: 'FULL_TIME', applyUrl: 'https://brri.teletalk.com.bd', street: 'Joydebpur', postalCode: '1701', salaryMin: 20000, salaryMax: 77300 },
      'sadharan-bima-corporation-recruitment-2026': { validThrough: '2027-01-05T17:00:00+06:00', localityBn: 'ঢাকা', localityEn: 'Dhaka', employmentType: 'TEMPORARY', applyUrl: 'https://sbc.teletalk.com.bd', street: '33 Dilkusha Commercial Area', postalCode: '1000', salaryMin: 20000, salaryMax: 52900 },
      'lged-recruitment-263-posts-2026': { validThrough: '2027-01-14T17:00:00+06:00', localityBn: 'ঢাকা', localityEn: 'Dhaka', employmentType: 'FULL_TIME', applyUrl: 'https://lged.teletalk.com.bd', street: 'LGED Bhaban, Agargaon, Sher-e-Bangla Nagar', postalCode: '1207', salaryMin: 21900, salaryMax: 56800 },
      'pmo-directorate-recruitment-746-posts-2026': { validThrough: '2026-12-23T20:00:00+06:00', localityBn: 'ঢাকা', localityEn: 'Dhaka', employmentType: 'FULL_TIME', applyUrl: 'https://ndr.teletalk.com.bd', street: 'Old Sangsad Bhaban, Tejgaon', postalCode: '1215', salaryMin: 20000, salaryMax: 105900 },
      'bangladesh-bank-assistant-director-recruitment-2026': { validThrough: '2026-12-27T23:59:00+06:00', localityBn: 'ঢাকা', localityEn: 'Dhaka', employmentType: 'FULL_TIME', applyUrl: 'https://erecruitment.bb.org.bd', street: 'Motijheel Commercial Area', postalCode: '1000', salaryMin: 44000, salaryMax: 105900 },
      'bwdb-recruitment-879-posts-2026': { validThrough: '2027-01-04T16:00:00+06:00', localityBn: 'ঢাকা', localityEn: 'Dhaka', employmentType: 'FULL_TIME', applyUrl: 'https://jobs.bwdb.gov.bd', street: 'WAPDA Building, Motijheel Commercial Area', postalCode: '1000', salaryMin: 20000, salaryMax: 105900 },
      'acc-recruitment-159-posts-2026': { validThrough: '2026-12-31T17:00:00+06:00', localityBn: 'ঢাকা', localityEn: 'Dhaka', employmentType: 'FULL_TIME', applyUrl: 'https://acc.teletalk.com.bd', street: '1 Segunbagicha', postalCode: '1000', salaryMin: 21900, salaryMax: 60500 },
      'bepza-recruitment-332-posts-2026': { validThrough: '2026-12-24T17:00:00+06:00', localityBn: 'ঢাকা', localityEn: 'Dhaka', employmentType: 'FULL_TIME', applyUrl: 'https://bepza.teletalk.com.bd', street: 'BEPZA Complex, House 19/D, Road 6, Dhanmondi', postalCode: '1205', salaryMin: 20000, salaryMax: 105900 },
      'postal-central-circle-recruitment-490-posts-2026': { validThrough: '2026-12-30T17:00:00+06:00', localityBn: 'ঢাকা', localityEn: 'Dhaka', employmentType: 'FULL_TIME', applyUrl: 'https://pmgcc.teletalk.com.bd', street: 'Old Postal Building, Dhaka GPO Campus', postalCode: '1000', salaryMin: 20000, salaryMax: 56800 },
      'land-ministry-surveyor-recruitment-2026': { validThrough: '2027-01-12T17:00:00+06:00', localityBn: 'ঢাকা', localityEn: 'Dhaka', employmentType: 'FULL_TIME', applyUrl: 'https://minlandir.teletalk.com.bd', street: 'Building 4, Bangladesh Secretariat', postalCode: '1000', salaryMin: 23500, salaryMax: 56800 },
      'bbs-recruitment-196-posts-2026': { validThrough: '2026-12-31T17:00:00+06:00', localityBn: 'ঢাকা', localityEn: 'Dhaka', employmentType: 'FULL_TIME', applyUrl: 'https://bbs.teletalk.com.bd', street: 'Parishankhan Bhaban, E-27/A, Agargaon', postalCode: '1207', salaryMin: 20000, salaryMax: 58000 },
    };
    const job = JOB_POSTINGS[item.slug];
    if (job) {
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        '@id': `${canonical}#jobposting`,
        title: lang === 'bn' ? item.headlineBn : item.headlineEn,
        description: (lang === 'bn' ? [item.summaryBn, ...item.storyBn] : [item.summaryEn, ...item.storyEn]).join(' '),
        inLanguage: lang,
        datePosted: item.date,
        validThrough: job.validThrough,
        employmentType: job.employmentType,
        hiringOrganization: {
          '@type': 'Organization',
          name: lang === 'bn' ? item.sourceNameBn : item.sourceNameEn,
          sameAs: item.sourceUrl,
        },
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            streetAddress: job.street,
            addressLocality: lang === 'bn' ? job.localityBn : job.localityEn,
            addressRegion: job.localityEn,
            postalCode: job.postalCode,
            addressCountry: 'BD',
          },
        },
        baseSalary: {
          '@type': 'MonetaryAmount',
          currency: 'BDT',
          value: {
            '@type': 'QuantitativeValue',
            minValue: job.salaryMin,
            maxValue: job.salaryMax,
            unitText: 'MONTH',
          },
        },
        directApply: false,
        url: job.applyUrl,
      });
    }
    }
  }
  const vaSlugMatch = path.match(/^\/answers\/([^/]+)$/);
  if (vaSlugMatch) {
    // FAQPage (12 Dec 2026, owner SEO order): the page's own real
    // question + answer text (slim first paragraphs, exactly as
    // rendered) — no invented Q&A, no rating, no label fields.
    const ans = verifiedAnswerSlimBySlug(vaSlugMatch[1]);
    if (ans) {
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${canonical}#faq`,
        inLanguage: lang,
        mainEntity: [
          {
            '@type': 'Question',
            name: lang === 'bn' ? ans.questionBn : ans.questionEn,
            acceptedAnswer: {
              '@type': 'Answer',
              text: (lang === 'bn' ? ans.answerBn : ans.answerEn).join(' '),
            },
          },
        ],
      });
    }
  }
  if (path === '/faq' || path === '/holidays') {
    // FAQPage (Phase 3.1, 18 Dec 2026): built from the SAME shared
    // items the page renders (lib/faqContent.ts FAQ_CONTENT /
    // lib/holidays2026.ts HOLIDAYS_FAQ), so schema and visible
    // questions/answers match word for word in both languages.
    jsonLd.push(faqPageJsonLdFor(path === '/faq' ? FAQ_CONTENT : HOLIDAYS_FAQ, lang, canonical));
  }
  if (path === '/jobs') {
    // ItemList (23 Nov 2026, Gemini fold-in): the hub renders a real
    // card grid of all 15 exam hubs — list them with their real URLs.
    // Only the jobs hub gets an ItemList; other hub lists are dynamic
    // (circulars — Firestore-loaded, absent from static HTML) or
    // login-gated, so no list is emitted.
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: lang === 'bn' ? 'চাকরি প্রস্তুতি — পরীক্ষা' : 'Job Preparation — Exams',
      itemListElement: JOB_EXAMS.map((exam, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: lang === 'bn' ? `${exam.bn} প্রস্তুতি` : `${exam.en} Preparation`,
        url: `${SITE_URL}/${lang}/jobs/${exam.slug}`,
      })),
    });
  }
  if (path === '/jobs/bcs/practice/english') {
    // ItemList (23 Nov 2026, AdSense Part 1): the hub renders the
    // three real practice sections — list them with their real URLs,
    // like the /jobs ItemList above.
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: lang === 'bn' ? 'বিসিএস ইংরেজি অনুশীলন' : 'BCS English Practice',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: lang === 'bn' ? 'ব্যাকরণ অনুশীলন' : 'Grammar Practice',
          url: `${SITE_URL}/${lang}/jobs/bcs/practice/english/grammar`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: lang === 'bn' ? 'শব্দভান্ডার অনুশীলন' : 'Vocabulary Practice',
          url: `${SITE_URL}/${lang}/jobs/bcs/practice/english/vocabulary`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: lang === 'bn' ? 'রিডিং অনুশীলন' : 'Reading Practice',
          url: `${SITE_URL}/${lang}/jobs/bcs/practice/english/reading`,
        },
      ],
    });
  }
  if (path === '/learn') {
    // ItemList (24 Nov 2026, SEO pass; EXTENDED brand-SEO wave 1,
    // wave 2, wave 3, wave 4, wave 5 and wave 10; Phase 2, 25 Nov
    // 2026: 56 guides; trust/content batch, 28 Nov 2026: 66 guides;
    // eleventh guide, 28 Nov 2026: 67 guides; finish batches A + B,
    // 28 Nov 2026: 77 guides):
    // the hub lists the 82 public guides, the two real lessons and
    // the BCS English practice hub — the same links the page renders,
    // in the same order.
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: lang === 'bn' ? 'পাঠ ও গাইড' : 'Lessons & Guides',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: lang === 'bn' ? 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড' : 'BCS Preliminary Preparation Guide',
          url: `${SITE_URL}/${lang}/learn/bcs-preparation-guide`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: lang === 'bn' ? 'ব্যাংক চাকরির প্রস্তুতি গাইড' : 'Bank Job Preparation Guide',
          url: `${SITE_URL}/${lang}/learn/bank-job-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: lang === 'bn' ? 'প্রাথমিক সহকারী শিক্ষক নিয়োগ প্রস্তুতি গাইড' : 'Primary Assistant Teacher Recruitment Preparation Guide',
          url: `${SITE_URL}/${lang}/learn/primary-teacher-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: lang === 'bn' ? 'NTRCA শিক্ষক নিবন্ধন পরীক্ষার প্রস্তুতি গাইড' : 'NTRCA Teacher Registration Exam Preparation Guide',
          url: `${SITE_URL}/${lang}/learn/ntrca-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 5,
          name: lang === 'bn' ? 'জাতীয় বিশ্ববিদ্যালয় ভর্তি গাইড' : 'National University Admission Guide',
          url: `${SITE_URL}/${lang}/learn/nu-admission-guide`,
        },
        {
          '@type': 'ListItem',
          position: 6,
          name: lang === 'bn' ? 'ইংরেজি ব্যাকরণের মৌলিক বিষয়' : 'English Grammar Basics',
          url: `${SITE_URL}/${lang}/learn/english-grammar-basics`,
        },
        {
          '@type': 'ListItem',
          position: 7,
          name: lang === 'bn' ? 'বৃত্তি (স্কলারশিপ) গাইড' : 'Scholarship Guide',
          url: `${SITE_URL}/${lang}/learn/scholarship-guide`,
        },
        {
          '@type': 'ListItem',
          position: 8,
          name: lang === 'bn' ? 'AI কী? শিক্ষার্থীরা কীভাবে AI ব্যবহার করবে' : 'What Is AI? How Students Should Use AI',
          url: `${SITE_URL}/${lang}/learn/what-is-ai`,
        },
        {
          '@type': 'ListItem',
          position: 9,
          name: lang === 'bn' ? 'CV লেখার গাইড' : 'CV Writing Guide',
          url: `${SITE_URL}/${lang}/learn/cv-writing-guide`,
        },
        {
          '@type': 'ListItem',
          position: 10,
          name: lang === 'bn' ? 'শিক্ষার্থী হিসেবে মাসিক বাজেট পরিকল্পনা' : 'Monthly Budget Planning as a Student',
          url: `${SITE_URL}/${lang}/learn/budget-planner-guide`,
        },
        {
          '@type': 'ListItem',
          position: 11,
          name: lang === 'bn' ? 'পরীক্ষার আগে পুনরালোচনার কৌশল' : 'Revision Strategy Before Exams',
          url: `${SITE_URL}/${lang}/learn/revision-strategy`,
        },
        {
          '@type': 'ListItem',
          position: 12,
          name: lang === 'bn' ? 'কার্যকর নোট নেওয়ার কৌশল' : 'Effective Note-Taking Techniques',
          url: `${SITE_URL}/${lang}/learn/note-taking-guide`,
        },
        {
          '@type': 'ListItem',
          position: 13,
          name: lang === 'bn' ? 'শিক্ষার্থীদের সময় ব্যবস্থাপনা' : 'Time Management for Students',
          url: `${SITE_URL}/${lang}/learn/time-management-students`,
        },
        {
          '@type': 'ListItem',
          position: 14,
          name: lang === 'bn' ? 'ইংরেজি লেখার মৌলিক নিয়ম' : 'English Writing Basics',
          url: `${SITE_URL}/${lang}/learn/english-writing-basics`,
        },
        {
          '@type': 'ListItem',
          position: 15,
          name: lang === 'bn' ? 'অনলাইনে নিরাপদ থাকার নিয়ম' : 'Online Safety Guide for Students',
          url: `${SITE_URL}/${lang}/learn/online-safety-guide`,
        },
        {
          '@type': 'ListItem',
          position: 16,
          name: lang === 'bn' ? 'বাংলা বানানের সাধারণ ভুল' : 'Common Bangla Spelling Mistakes',
          url: `${SITE_URL}/${lang}/learn/bangla-spelling-common-mistakes`,
        },
        {
          '@type': 'ListItem',
          position: 17,
          name: lang === 'bn' ? 'কম্পিউটার ও ইন্টারনেটের মৌলিক ধারণা' : 'Computer and Internet Basics for Students',
          url: `${SITE_URL}/${lang}/learn/computer-basics-students`,
        },
        {
          '@type': 'ListItem',
          position: 18,
          name: lang === 'bn' ? 'পরীক্ষার দিনের কৌশল' : 'Exam Day Strategy',
          url: `${SITE_URL}/${lang}/learn/exam-day-strategy`,
        },
        {
          '@type': 'ListItem',
          position: 19,
          name: lang === 'bn' ? 'MCQ উত্তর দেওয়ার কৌশল' : 'MCQ Answering Techniques',
          url: `${SITE_URL}/${lang}/learn/mcq-answering-techniques`,
        },
        {
          '@type': 'ListItem',
          position: 20,
          name: lang === 'bn' ? 'মনে রাখার কৌশল' : 'Memory Techniques for Students',
          url: `${SITE_URL}/${lang}/learn/memory-techniques-students`,
        },
        {
          '@type': 'ListItem',
          position: 21,
          name: lang === 'bn' ? 'চাকরিপ্রার্থীদের পড়ার রুটিন' : 'Study Routine for Job Seekers',
          url: `${SITE_URL}/${lang}/learn/study-routine-job-seekers`,
        },
        {
          '@type': 'ListItem',
          position: 22,
          name: lang === 'bn' ? 'শিক্ষার্থীদের সুস্থ অভ্যাস' : 'Healthy Habits for Students',
          url: `${SITE_URL}/${lang}/learn/healthy-habits-students`,
        },
        {
          '@type': 'ListItem',
          position: 23,
          name: lang === 'bn' ? 'ডিজিটাল দক্ষতার মৌলিক ধারণা' : 'Digital Skills Basics for Students',
          url: `${SITE_URL}/${lang}/learn/digital-skills-basics`,
        },
        {
          '@type': 'ListItem',
          position: 24,
          name: lang === 'bn' ? 'পরীক্ষার উদ্বেগ সামলানো' : 'Exam Anxiety Management',
          url: `${SITE_URL}/${lang}/learn/exam-anxiety-management`,
        },
        {
          '@type': 'ListItem',
          position: 25,
          name: lang === 'bn' ? 'উপস্থাপনা দক্ষতা' : 'Presentation Skills for Students',
          url: `${SITE_URL}/${lang}/learn/presentation-skills`,
        },
        {
          '@type': 'ListItem',
          position: 26,
          name: lang === 'bn' ? 'দলগত পড়াশোনা' : 'Group Study Guide',
          url: `${SITE_URL}/${lang}/learn/group-study-guide`,
        },
        {
          '@type': 'ListItem',
          position: 27,
          name: lang === 'bn' ? 'ইংরেজি শব্দভান্ডার গড়া' : 'English Vocabulary Building',
          url: `${SITE_URL}/${lang}/learn/english-vocabulary-building`,
        },
        {
          '@type': 'ListItem',
          position: 28,
          name: lang === 'bn' ? 'কার্যকর পড়ার অভ্যাস' : 'Effective Reading Habits',
          url: `${SITE_URL}/${lang}/learn/effective-reading-habits`,
        },
        {
          '@type': 'ListItem',
          position: 29,
          name: lang === 'bn' ? 'নিজেকে অনুপ্রাণিত রাখা' : 'Self-Motivation for Students',
          url: `${SITE_URL}/${lang}/learn/self-motivation-students`,
        },
        {
          '@type': 'ListItem',
          position: 30,
          name: lang === 'bn' ? 'ফ্রি লাইব্রেরি ব্যবহার করা' : 'How to Use the Free Library',
          url: `${SITE_URL}/${lang}/learn/how-to-use-free-library`,
        },
        {
          '@type': 'ListItem',
          position: 31,
          name: lang === 'bn' ? 'চাকরির অনুশীলন ব্যবহার করা' : 'How to Use Job Practice',
          url: `${SITE_URL}/${lang}/learn/how-to-use-job-practice`,
        },
        {
          '@type': 'ListItem',
          position: 32,
          name: lang === 'bn' ? 'AI লাইফ অ্যাসিস্ট্যান্ট ব্যবহার করা' : 'How to Use the AI Life Assistant',
          url: `${SITE_URL}/${lang}/learn/how-to-use-ai-assistant`,
        },
        {
          '@type': 'ListItem',
          position: 33,
          name: lang === 'bn' ? 'অপরচুনিটি হাব ব্যবহার করা' : 'How to Use the Opportunity Hub',
          url: `${SITE_URL}/${lang}/learn/how-to-use-opportunity-hub`,
        },
        {
          '@type': 'ListItem',
          position: 34,
          name: lang === 'bn' ? 'লাইফ সার্ভিস ব্যবহার করা' : 'How to Use Everyday Life Services',
          url: `${SITE_URL}/${lang}/learn/how-to-use-life-services`,
        },
        {
          '@type': 'ListItem',
          position: 35,
          name: lang === 'bn' ? 'ইংরেজিতে কথা বলার অনুশীলন' : 'Spoken English Practice',
          url: `${SITE_URL}/${lang}/learn/spoken-english-practice`,
        },
        {
          '@type': 'ListItem',
          position: 36,
          name: lang === 'bn' ? 'শিক্ষার্থীদের লক্ষ্য নির্ধারণ' : 'Goal Setting for Students',
          url: `${SITE_URL}/${lang}/learn/goal-setting-students`,
        },
        {
          '@type': 'ListItem',
          position: 37,
          name: lang === 'bn' ? 'পড়ায় মনোযোগ ধরে রাখা' : 'Staying Focused While Studying',
          url: `${SITE_URL}/${lang}/learn/staying-focused-studying`,
        },
        {
          '@type': 'ListItem',
          position: 38,
          name: lang === 'bn' ? 'ঘুম ও পড়াশোনা' : 'Sleep and Study',
          url: `${SITE_URL}/${lang}/learn/sleep-and-study`,
        },
        {
          '@type': 'ListItem',
          position: 39,
          name: lang === 'bn' ? 'পড়া বুঝে পড়ার কৌশল' : 'Reading Comprehension Strategies',
          url: `${SITE_URL}/${lang}/learn/reading-comprehension-strategies`,
        },
        {
          '@type': 'ListItem',
          position: 40,
          name: lang === 'bn' ? 'ফোন দিয়ে পড়াশোনা' : 'Learning with Your Phone',
          url: `${SITE_URL}/${lang}/learn/learning-with-phone`,
        },
        {
          '@type': 'ListItem',
          position: 41,
          name: lang === 'bn' ? 'ক্লাসে প্রশ্ন করা' : 'Asking Questions in Class',
          url: `${SITE_URL}/${lang}/learn/asking-questions-class`,
        },
        {
          '@type': 'ListItem',
          position: 42,
          name: lang === 'bn' ? 'বিসিএস বাংলা প্রস্তুতি — সাহিত্য ও ব্যাকরণ' : 'BCS Bangla Preparation — Literature & Grammar',
          url: `${SITE_URL}/${lang}/guides/bcs-bangla-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 43,
          name: lang === 'bn' ? 'বিসিএস ইংরেজি প্রস্তুতি — ব্যাকরণ ও শব্দভান্ডার' : 'BCS English Preparation — Grammar & Vocabulary',
          url: `${SITE_URL}/${lang}/guides/bcs-english-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 44,
          name: lang === 'bn' ? 'বিসিএস গণিত ও মানসিক দক্ষতা প্রস্তুতি' : 'BCS Maths & Mental Ability Preparation',
          url: `${SITE_URL}/${lang}/guides/bcs-math-mental-ability`,
        },
        {
          '@type': 'ListItem',
          position: 45,
          name: lang === 'bn' ? 'বিসিএস বিজ্ঞান ও আইসিটি প্রস্তুতি' : 'BCS Science & ICT Preparation',
          url: `${SITE_URL}/${lang}/guides/bcs-science-ict-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 46,
          name: lang === 'bn' ? 'প্রাথমিক শিক্ষক বাংলা ও ইংরেজি প্রস্তুতি' : 'Primary Teacher Bangla & English Preparation',
          url: `${SITE_URL}/${lang}/guides/primary-bangla-english-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 47,
          name: lang === 'bn' ? 'প্রাথমিক শিক্ষক গণিত ও সাধারণ জ্ঞান প্রস্তুতি' : 'Primary Teacher Maths & GK Preparation',
          url: `${SITE_URL}/${lang}/guides/primary-math-gk-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 48,
          name: lang === 'bn' ? 'প্রাথমিক শিক্ষক ভাইভা প্রস্তুতি' : 'Primary Teacher Viva Preparation',
          url: `${SITE_URL}/${lang}/guides/primary-viva-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 49,
          name: lang === 'bn' ? 'ব্যাংক চাকরির গণিত প্রস্তুতি' : 'Bank Job Maths Preparation',
          url: `${SITE_URL}/${lang}/guides/bank-math-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 50,
          name: lang === 'bn' ? 'ব্যাংক ইংরেজি ও সাধারণ জ্ঞান প্রস্তুতি' : 'Bank English & GK Preparation',
          url: `${SITE_URL}/${lang}/guides/bank-english-gk-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 51,
          name: lang === 'bn' ? 'NTRCA লিখিত পরীক্ষার প্রস্তুতি' : 'NTRCA Written Exam Preparation',
          url: `${SITE_URL}/${lang}/guides/ntrca-written-exam-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 52,
          name: lang === 'bn' ? 'NTRCA ভাইভা ও বিষয়ভিত্তিক প্রস্তুতি' : 'NTRCA Viva & Subject Preparation',
          url: `${SITE_URL}/${lang}/guides/ntrca-viva-subject-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 53,
          name: lang === 'bn' ? 'GST গুচ্ছ ভর্তি প্রস্তুতি গাইড' : 'GST Cluster Admission Preparation Guide',
          url: `${SITE_URL}/${lang}/guides/gst-admission-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 54,
          name: lang === 'bn' ? 'ঢাকা বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি' : 'Dhaka University Admission Preparation',
          url: `${SITE_URL}/${lang}/guides/du-admission-preparation`,
        },
        {
          '@type': 'ListItem',
          position: 55,
          name: lang === 'bn' ? 'NCTB বই দিয়ে পড়ার পদ্ধতি' : 'How to Study with NCTB Books',
          url: `${SITE_URL}/${lang}/guides/nctb-books-study-method`,
        },
        {
          '@type': 'ListItem',
          position: 56,
          name: lang === 'bn' ? 'NCTB বই দিয়ে পরীক্ষার আগে পুনরালোচনা' : 'NCTB Revision Before Exams',
          url: `${SITE_URL}/${lang}/guides/nctb-revision-before-exams`,
        },
        {
          '@type': 'ListItem',
          position: 57,
          name: lang === 'bn' ? 'SSC/HSC GPA হিসাবের নিয়ম — গ্রেড পয়েন্ট ও চতুর্থ বিষয়' : 'SSC/HSC GPA Calculation Rules — Grade Points & the 4th Subject',
          url: `${SITE_URL}/${lang}/guides/ssc-hsc-gpa-calculation-guide`,
        },
        {
          '@type': 'ListItem',
          position: 58,
          name: lang === 'bn' ? 'জাতীয় বিশ্ববিদ্যালয় CGPA হিসাবের গাইড — ক্রেডিট ও গ্রেড' : 'National University CGPA Guide — Credits & Grades',
          url: `${SITE_URL}/${lang}/guides/nu-cgpa-calculation-guide`,
        },
        {
          '@type': 'ListItem',
          position: 59,
          name: lang === 'bn' ? 'জমি মাপার হিসাব — শতক, কাঠা, বিঘা, একর' : 'Land Measurement in Bangladesh — Decimal, Katha, Bigha, Acre',
          url: `${SITE_URL}/${lang}/guides/land-measurement-bangladesh-guide`,
        },
        {
          '@type': 'ListItem',
          position: 60,
          name: lang === 'bn' ? 'সরকারি চাকরিতে বয়স হিসাব — বয়সসীমা ও যোগ্যতা' : 'Government Job Age Calculation — Age Limits & Eligibility',
          url: `${SITE_URL}/${lang}/guides/govt-job-age-calculation-guide`,
        },
        {
          '@type': 'ListItem',
          position: 61,
          name: lang === 'bn' ? 'বিসিএস পরীক্ষার ধরন ও প্রস্তুতির কৌশল — ৫০তম সিলেবাস' : 'BCS Exam Pattern & Preparation Strategy — 50th Syllabus',
          url: `${SITE_URL}/${lang}/guides/bcs-exam-pattern-strategy-guide`,
        },
        {
          '@type': 'ListItem',
          position: 62,
          name: lang === 'bn' ? 'নিরাপদে PDF ব্যবহারের নিয়ম — পাসওয়ার্ড, ভাগ করা ও চাপা' : 'Safe PDF Usage Rules — Passwords, Splitting & Compressing',
          url: `${SITE_URL}/${lang}/guides/safe-pdf-usage-guide`,
        },
        {
          '@type': 'ListItem',
          position: 63,
          name: lang === 'bn' ? 'লোন EMI হিসাবের গাইড — কিস্তি, সুদ ও মোট খরচ' : 'Loan EMI Calculation Guide — Instalment, Interest & Total Cost',
          url: `${SITE_URL}/${lang}/guides/loan-emi-calculation-guide`,
        },
        {
          '@type': 'ListItem',
          position: 64,
          name: lang === 'bn' ? 'BMI ও সুস্থ ওজন — হিসাব, সীমা ও স্বাস্থ্যকর ওজন' : 'BMI & Healthy Weight — Calculation, Ranges & Healthy Weight',
          url: `${SITE_URL}/${lang}/guides/bmi-healthy-weight-guide`,
        },
        {
          '@type': 'ListItem',
          position: 65,
          name: lang === 'bn' ? 'বয়স হিসাবের নিয়ম — বছর, মাস, দিন ও মোট দিন' : 'Age Calculation Rules — Years, Months, Days & Total Days',
          url: `${SITE_URL}/${lang}/guides/age-calculation-guide`,
        },
        {
          '@type': 'ListItem',
          position: 66,
          name: lang === 'bn' ? 'QR কোড ও ছবির টুল ব্যবহারের গাইড — তৈরি, পড়া ও কম্প্রেস' : 'QR Code & Image Tools Guide — Create, Scan & Compress',
          url: `${SITE_URL}/${lang}/guides/qr-code-image-tools-guide`,
        },
        {
          '@type': 'ListItem',
          position: 67,
          name: lang === 'bn' ? 'না-বোধক বাক্য — Negative Sentences (Class 3)' : 'Negative Sentences — না-বোধক বাক্য (Class 3)',
          url: `${SITE_URL}/${lang}/guides/negative-sentences-class-3`,
        },
        {
          '@type': 'ListItem',
          position: 68,
          name: lang === 'bn' ? 'PDF ফাইল ছোট করার নিয়ম' : 'How to Compress a PDF File',
          url: `${SITE_URL}/${lang}/guides/pdf-compress-guide`,
        },
        {
          '@type': 'ListItem',
          position: 69,
          name: lang === 'bn' ? 'PDF ফাইল একত্র করার নিয়ম' : 'How to Merge PDF Files',
          url: `${SITE_URL}/${lang}/guides/pdf-merge-guide`,
        },
        {
          '@type': 'ListItem',
          position: 70,
          name: lang === 'bn' ? 'PDF ভাগ করার নিয়ম' : 'How to Split a PDF File',
          url: `${SITE_URL}/${lang}/guides/pdf-split-guide`,
        },
        {
          '@type': 'ListItem',
          position: 71,
          name: lang === 'bn' ? 'PDF থেকে Word করার নিয়ম' : 'How to Convert PDF to Word',
          url: `${SITE_URL}/${lang}/guides/pdf-to-word-guide`,
        },
        {
          '@type': 'ListItem',
          position: 72,
          name: lang === 'bn' ? 'ছবি থেকে PDF বানানোর নিয়ম' : 'How to Turn Images into a PDF',
          url: `${SITE_URL}/${lang}/guides/image-to-pdf-guide`,
        },
        {
          '@type': 'ListItem',
          position: 73,
          name: lang === 'bn' ? 'PDF-এর পাতা JPG করার নিয়ম' : 'How to Convert PDF Pages to JPG',
          url: `${SITE_URL}/${lang}/guides/pdf-to-jpg-guide`,
        },
        {
          '@type': 'ListItem',
          position: 74,
          name: lang === 'bn' ? 'PDF-এর পাতা ঘোরানোর নিয়ম' : 'How to Rotate PDF Pages',
          url: `${SITE_URL}/${lang}/guides/pdf-rotate-guide`,
        },
        {
          '@type': 'ListItem',
          position: 75,
          name: lang === 'bn' ? 'PDF থেকে পাতা সরানোর নিয়ম' : 'How to Remove Pages from a PDF',
          url: `${SITE_URL}/${lang}/guides/pdf-remove-pages-guide`,
        },
        {
          '@type': 'ListItem',
          position: 76,
          name: lang === 'bn' ? 'PDF-এ ওয়াটারমার্ক বসানোর নিয়ম' : 'How to Add a Watermark to a PDF',
          url: `${SITE_URL}/${lang}/guides/pdf-watermark-guide`,
        },
        {
          '@type': 'ListItem',
          position: 77,
          name: lang === 'bn' ? 'PDF-এ পাসওয়ার্ড দেওয়ার নিয়ম' : 'How to Password-Protect a PDF',
          url: `${SITE_URL}/${lang}/guides/pdf-protect-guide`,
        },
        {
          '@type': 'ListItem',
          position: 78,
          name: lang === 'bn' ? 'স্ক্যান করে PDF বানানোর নিয়ম' : 'How to Scan to PDF',
          url: `${SITE_URL}/${lang}/guides/scan-to-pdf-guide`,
        },
        {
          '@type': 'ListItem',
          position: 79,
          name: lang === 'bn' ? 'PDF-এ স্বাক্ষর করার নিয়ম' : 'How to Sign a PDF',
          url: `${SITE_URL}/${lang}/guides/pdf-sign-guide`,
        },
        {
          '@type': 'ListItem',
          position: 80,
          name: lang === 'bn' ? 'PDF থেকে লেখা বের করার নিয়ম (OCR)' : 'How to Extract Text from a PDF (OCR)',
          url: `${SITE_URL}/${lang}/guides/pdf-ocr-guide`,
        },
        {
          '@type': 'ListItem',
          position: 81,
          name: lang === 'bn' ? 'CV লেখার নিয়ম — ফ্রেশারদের জন্য' : 'How to Write a CV — For Freshers',
          url: `${SITE_URL}/${lang}/guides/cv-writing-freshers-guide`,
        },
        {
          '@type': 'ListItem',
          position: 82,
          name: lang === 'bn' ? 'Cover Letter লেখার নিয়ম' : 'How to Write a Cover Letter',
          url: `${SITE_URL}/${lang}/guides/cover-letter-writing-guide`,
        },
        {
          '@type': 'ListItem',
          position: 83,
          name: lang === 'bn' ? 'টাইপিং স্পিড বাড়ানোর উপায়' : 'How to Increase Your Typing Speed',
          url: `${SITE_URL}/${lang}/guides/typing-speed-improve-guide`,
        },
        {
          '@type': 'ListItem',
          position: 84,
          name: lang === 'bn' ? 'চক্রবৃদ্ধি সুদ হিসাবের নিয়ম' : 'How to Calculate Compound Interest',
          url: `${SITE_URL}/${lang}/guides/compound-interest-calculation-guide`,
        },
        {
          '@type': 'ListItem',
          position: 85,
          name: lang === 'bn' ? 'ছাড় ও ভ্যাট হিসাবের নিয়ম — দাম, লাভ ও মার্জিন' : 'Discount & VAT Calculation Rules — Price, Profit & Margin',
          url: `${SITE_URL}/${lang}/guides/discount-vat-profit-calculation-guide`,
        },
        {
          '@type': 'ListItem',
          position: 86,
          name: lang === 'bn' ? 'ছবি ছোট ও resize করার নিয়ম — কম্প্রেস ও আকার বদলানো' : 'How to Compress & Resize Images — Smaller Files, Right Size',
          url: `${SITE_URL}/${lang}/guides/image-compress-resize-guide`,
        },
        {
          '@type': 'ListItem',
          position: 87,
          name: lang === 'bn' ? 'শতকরা হিসাবের নিয়ম — শতাংশ, দশমিক ও ভগ্নাংশ' : 'Percentage Calculation Rules — Percent, Decimal & Fraction',
          url: `${SITE_URL}/${lang}/guides/percentage-calculation-guide`,
        },
        {
          '@type': 'ListItem',
          position: 88,
          name: lang === 'bn' ? 'BMR/TDEE — দিনে কত ক্যালরি দরকার' : 'BMR/TDEE — How Many Calories You Need in a Day',
          url: `${SITE_URL}/${lang}/guides/bmr-tdee-calorie-guide`,
        },
        {
          '@type': 'ListItem',
          position: 89,
          name: lang === 'bn' ? 'ডিজিটাল স্বাক্ষর বানানো ও ব্যবহারের নিয়ম' : 'How to Make & Use a Digital Signature',
          url: `${SITE_URL}/${lang}/guides/digital-signature-maker-guide`,
        },
        {
          '@type': 'ListItem',
          position: 90,
          name: lang === 'bn' ? 'ভিডব্লিউবি কার্ডের আবেদন: ৩০ কেজি চাল পাওয়ার নিয়ম' : 'How to Apply for the VWB Card: 30 kg of Rice a Month',
          url: `${SITE_URL}/${lang}/guides/vwb-application-guide`,
        },
        {
          // Lane E (22 Dec 2026): BCS written marks distribution.
          '@type': 'ListItem',
          position: 91,
          name: lang === 'bn' ? 'বিসিএস লিখিত পরীক্ষার নম্বর বণ্টন — সাধারণ ও কারিগরি ক্যাডার' : 'BCS Written Exam Marks Distribution — General & Technical Cadres',
          url: `${SITE_URL}/${lang}/guides/bcs-written-marks-distribution-guide`,
        },
        {
          '@type': 'ListItem',
          position: 92,
          name: lang === 'bn' ? 'টেন্স — পাঠ' : 'Tense — Lesson',
          url: `${SITE_URL}/${lang}/learn/bcs-english-tense`,
        },
        {
          '@type': 'ListItem',
          position: 93,
          name: lang === 'bn' ? 'প্রিপোজিশন — পাঠ' : 'Preposition — Lesson',
          url: `${SITE_URL}/${lang}/learn/bcs-english-preposition`,
        },
        {
          '@type': 'ListItem',
          position: 94,
          name: lang === 'bn' ? 'বিসিএস ইংরেজি অনুশীলন' : 'BCS English Practice',
          url: `${SITE_URL}/${lang}/jobs/bcs/practice/english`,
        },
      ],
    });
  }
  if (path === '/guides') {
    // ItemList (Phase 2, 25 Nov 2026; trust/content batch, 28 Nov
    // 2026; eleventh guide, 28 Nov 2026: 26 guides; finish batch,
    // 28 Nov 2026 (guides 6–10): 31 guides): the Study Guides hub lists the long-form
    // bilingual guides — built from the same data the page renders,
    // in the same order, so the JSON-LD can never drift from the page.
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: lang === 'bn' ? 'স্টাডি গাইড' : 'Study Guides',
      itemListElement: PUBLIC_GUIDE_META.filter((g) => g.path.startsWith('/guides/')).map((g, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: lang === 'bn' ? g.titleBn : g.titleEn,
        url: `${SITE_URL}/${lang}${g.path}`,
      })),
    });
  }
  if (path === '/opportunities') {
    // ItemList (24 Nov 2026, SEO pass): the hub renders exactly the
    // published seed listings — build the list from the same seed
    // the detail resolver uses, so the JSON-LD never lists an
    // unpublished opportunity. (Firestore Published docs take
    // precedence on the page itself; the seed is the v1 source of
    // truth and the only list this resolver can see.)
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: lang === 'bn' ? 'যাচাইকৃত সুযোগ' : 'Verified Opportunities',
      itemListElement: OPPORTUNITY_SEED.filter((o) => isPublished(o)).map((o, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: lang === 'bn' ? o.titleBn : o.titleEn,
        url: `${SITE_URL}/opportunities/${o.docId}`,
      })),
    });
  }
  if (path === '/store') {
    // ItemList, not 99 Product blocks (23 Dec 2026 audit): the hub
    // used to emit one full Product per product (99 blocks,
    // ~264 KB HTML). Listing-page Product markup rarely earns
    // product rich results — those belong to each product's own
    // landing page, which keeps its Product + offer below — so
    // the hub now lists name + landing URL per product, like the
    // jobs/learn hubs. Built from the same STORE_PRODUCTS the
    // page renders, so it cannot drift; the name stays English
    // on both languages, like the page cards.
    // FAQPage (12 Dec 2026, circular notes): mirrors the FAQ
    // section StorePage renders — same Q&A, both languages.
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      inLanguage: lang,
      mainEntity: [
        {
          '@type': 'Question',
          name: lang === 'bn' ? 'চলমান নিয়োগের নোটগুলোতে কী আছে?' : 'What do the current recruitment notes contain?',
          acceptedAnswer: { '@type': 'Answer', text: lang === 'bn' ? 'চলমান নিয়োগের প্রতিটি নোটে বিষয়ভিত্তিক দ্রুত নোট ও প্রশ্ন আছে, প্রতিটির উত্তর ও সংক্ষিপ্ত ব্যাখ্যাসহ — BRRI সাইন্টিফিক অফিসার, BRRI বিজ্ঞপ্তি নং-০২, LGED সার্ভেয়ার, ভূমি মন্ত্রণালয় সার্ভেয়ার, দুদক, সাধারণ বীমা, বিয়াম, পুলিশ SI ও বাংলাদেশ ব্যাংক AD।' : 'Each current recruitment note contains subject quick notes and questions, every one with its answer and a short explanation — BRRI Scientific Officer, BRRI Circular No. 02, LGED Surveyor, Ministry of Land Surveyor, ACC, Sadharan Bima, BIAM, Police SI and Bangladesh Bank AD.' },
        },
        {
          '@type': 'Question',
          name: lang === 'bn' ? 'নোটগুলোর দাম কত এবং কীভাবে পাবো?' : 'How much do the notes cost and how do I get them?',
          acceptedAnswer: { '@type': 'Answer', text: lang === 'bn' ? 'বেশিরভাগ নোট ৳১৫০; প্রতিটি পণ্যের দাম তার নিজের পাতায় দেওয়া আছে। বিকাশ/নগদে Send Money করে TrxID দিলে যাচাই শেষে PDF তৎক্ষণাৎ ডাউনলোড করা যায়।' : 'Selected products show a USD price and can be bought through international checkout for instant download. Products without a USD price yet can be ordered by messaging us on WhatsApp. Buying from Bangladesh? Open the Bangla store for local payment.' },
        },
        {
          '@type': 'Question',
          name: lang === 'bn' ? 'আবেদনের শেষ তারিখ কবে?' : 'What are the application deadlines?',
          acceptedAnswer: { '@type': 'Answer', text: lang === 'bn' ? 'বিয়াম ২৪, পুলিশ SI ২৬ ও বাংলাদেশ ব্যাংক AD ২৭ ডিসেম্বর ২০২৬; সাধারণ বীমা ৫, BRRI ১১, ভূমি মন্ত্রণালয় সার্ভেয়ার ১২ এবং দুদক ও LGED ১৪ জানুয়ারি ২০২৭। আবেদনের আগে অফিসিয়াল বিজ্ঞপ্তি যাচাই করুন।' : 'BIAM 24, Police SI 26 and Bangladesh Bank AD 27 December 2026; Sadharan Bima 5, BRRI 11, Ministry of Land Surveyor 12, and ACC and LGED 14 January 2027. Check the official circular before applying.' },
        },
      ],
    });
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: lang === 'bn' ? 'ডিজিটাল স্টোরের পণ্য' : 'Digital Store Products',
      itemListElement: STORE_PRODUCTS.map((product, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: product.nameEn,
        // Each product's own landing page (15 Dec 2026) is its URL.
        url: `${SITE_URL}/${lang}${storeLandingPath(product)}`,
      })),
    });
  }
  const storeLandingMatch = path.match(/^\/store\/([^/]+)$/);
  const storeLandingProduct = storeLandingMatch
    ? storeProductByLandingSlug(storeLandingMatch[1])
    : null;
  if (storeLandingProduct) {
    // Product + FAQPage (medical note 14 Dec 2026; every product
    // 15 Dec 2026): built from the same STORE_PRODUCTS row the page
    // renders, so name/price can never drift; FAQ mirrors the
    // page's own FAQ (the medical page keeps its richer FAQ below,
    // every other page uses the shared storeLandingFaq builder).
    const product = storeLandingProduct;
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.nameEn,
      description: lang === 'bn' ? product.lineBn : product.lineEn,
      url: canonical,
      image: OG_IMAGE_URL,
      brand: { '@type': 'Brand', name: 'Eduvelto' },
      sku: product.id,
      // Payment separation (23 Dec 2026): bn offer is the BDT
      // price; en offer is USD only where a real USD (Gumroad)
      // checkout exists — otherwise offers is omitted entirely
      // rather than advertising a BDT price to en readers or
      // inventing a USD one. Withdrawn: no offer either language.
      ...(isStoreProductOnSale(product) && lang === 'bn'
        ? {
            offers: {
              '@type': 'Offer',
              url: canonical,
              priceCurrency: 'BDT',
              price: STORE_BDT[product.id],
              availability: 'https://schema.org/InStock',
            },
          }
        : isStoreProductOnSale(product) && hasUsdCheckout(product)
          ? {
              offers: {
                '@type': 'Offer',
                url: canonical,
                priceCurrency: 'USD',
                price: product.priceUsd,
                availability: 'https://schema.org/InStock',
              },
            }
          : {}),
    });
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      inLanguage: lang,
      mainEntity: product.id !== 'p46'
        ? storeLandingFaq(product).map((item) => ({
            '@type': 'Question',
            name: lang === 'bn' ? item.q.bn : item.q.en,
            acceptedAnswer: {
              '@type': 'Answer',
              text: lang === 'bn' ? item.a.bn : item.a.en,
            },
          }))
        : [
        {
          '@type': 'Question',
          name: lang === 'bn' ? 'নোটটি কি আগামী বছরের পরীক্ষায় কাজে লাগবে?' : 'Is this note useful for next year’s test?',
          acceptedAnswer: { '@type': 'Answer', text: lang === 'bn' ? 'নোটটি ১৮ ডিসেম্বর ২০২৬-এর পরীক্ষার জন্য তৈরি হয়েছিল এবং আগামী বছরের প্রস্তুতির জন্য রাখা হয়েছে। নতুন পরীক্ষার সিলেবাস, মানবণ্টন ও তারিখ অফিসিয়াল বিজ্ঞপ্তি থেকে মিলিয়ে নিন; কমন পড়ার গ্যারান্টি দেওয়া হয় না।' : 'The note was made for the 18 December 2026 test and is kept for next year’s preparation. Check the new syllabus, marks and dates against the official circular; no question is guaranteed to appear.' },
        },
        {
          '@type': 'Question',
          name: lang === 'bn' ? 'নোটটির নমুনা দেখা যাবে?' : 'Can I see a sample of the note?',
          acceptedAnswer: { '@type': 'Answer', text: lang === 'bn' ? 'হ্যাঁ — এই পেজেই ফ্রি নমুনা পৃষ্ঠা দেখা যাচ্ছে, “ফ্রি নমুনা দেখুন” বোতামে আলাদাভাবেও খোলা যায়।' : 'Yes — the free sample pages are shown on this page, and the “View free sample” button opens them separately.' },
        },
        {
          '@type': 'Question',
          name: lang === 'bn' ? 'প্রশ্নগুলো কি পরীক্ষায় কমন পড়েছিল?' : 'Did these questions appear in the test?',
          acceptedAnswer: { '@type': 'Answer', text: lang === 'bn' ? 'কমন পড়ার গ্যারান্টি কেউ দিতে পারে না, আমরাও দিইনি। নোটের প্রশ্ন বিগত বছরের ধারায় বেশি-আসা অধ্যায় থেকে বাছাই করা হয়েছিল, যাতে শেষ মুহূর্তের অনুশীলন সবচেয়ে কাজের জায়গায় হয়।' : 'Nobody can guarantee that, and we never did. The questions were selected from the chapters that had appeared most in past years, so last-minute practice went where it helped most.' },
        },
        {
          '@type': 'Question',
          name: lang === 'bn' ? 'এটি কার তৈরি?' : 'Who made this?',
          acceptedAnswer: { '@type': 'Answer', text: lang === 'bn' ? 'এটি Eduvelto-র নিজের তৈরি ডিজিটাল পণ্য — কোনো বোর্ড, বিশ্ববিদ্যালয় বা সরকারি কর্তৃপক্ষের প্রকাশনা নয় এবং Eduvelto তাদের সঙ্গে সম্পৃক্ত নয়।' : 'This is Eduvelto’s own digital product — not a publication of any board, university or government authority, and Eduvelto is not affiliated with them.' },
        },
        {
          '@type': 'Question',
          name: lang === 'bn' ? 'ফেরত পাওয়া যাবে?' : 'Can I get a refund?',
          acceptedAnswer: { '@type': 'Answer', text: lang === 'bn' ? 'ডাউনলোডে সমস্যা, ভুল ফাইল বা নষ্ট ফাইল হলে “অভিযোগ করুন” বোতামে পেমেন্টের প্রমাণসহ জানান — যাচাইয়ের পর সঠিক ফাইল আবার দেওয়া হবে; সঠিক ফাইল দেওয়া সম্ভব না হলে ওই প্রোডাক্টের দাম ফেরত দেওয়া হবে। ডাউনলোড হয়ে যাওয়া ডিজিটাল ফাইলের ক্ষেত্রে মন বদলের কারণে ফেরত দেওয়া হয় না।' : 'For a download problem, wrong file or damaged file, use the “File a Complaint” button with payment proof — after checking, we will provide the correct file again; if that is not possible, the price of that product will be refunded. Refunds are not given for a change of mind after a digital file has been downloaded.' },
        },
        {
          '@type': 'Question',
          name: lang === 'bn' ? 'ডাউনলোডে সমস্যা হলে কী করবো?' : 'What if the download fails?',
          acceptedAnswer: { '@type': 'Answer', text: lang === 'bn' ? 'এই পেজের “অভিযোগ করুন” বোতামে পেমেন্টের প্রমাণসহ জানান অথবা WhatsApp-এ মেসেজ করুন — যাচাইয়ের পর সঠিক ফাইল আবার দেওয়া হবে।' : 'Use the “File a Complaint” button on this page with payment proof, or message us on WhatsApp — after checking, we will provide the correct file again.' },
        },
      ],
    });
  }
  if (path === '/learn/bcs-english-tense' || path === '/learn/bcs-english-preposition') {
    // Article (24 Nov 2026, SEO pass): the two lesson pages are real
    // article-length texts. datePublished is the real publish date
    // (AdSense Part 1 merged 23 Nov 2026). The lesson pages carry
    // no review label and no editorial badge — nothing on them
    // claims review, and the markup never claims it either
    // (lessons completed 22 Dec 2026; draft meta wording removed).
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: lang === 'bn' ? entry.title : entry.titleEn,
      description: lang === 'bn' ? entry.description : entry.descriptionEn,
      inLanguage: lang,
      datePublished: '2026-11-23',
      author: { '@id': 'https://eduvelto.com#organization' },
      publisher: { '@id': 'https://eduvelto.com#organization' },
      mainEntityOfPage: { '@id': `${canonical}#webpage` },
    });
  }
  if (PUBLIC_GUIDE_META.some((g) => g.path === path)) {
    // Article (24 Nov 2026, brand-SEO wave 1; waves 2–5 keep the
    // same date — the 41 guides are published articles, 24 Nov
    // 2026); no guide carries a badge or draft wording (GST + DU
    // admission completed 22 Dec 2026, needsReview empty).
    // Audit m17: lang-aware headline/description/language, like
    // the lessons branch just above — the EN page must not carry
    // Bangla JSON-LD.
    // Phase 2 (25 Nov 2026): the 15 Study Guides are free
    // (isAccessibleForFree) and carry their own updatedAt as
    // datePublished/dateModified; the 41 older guides keep
    // 2026-11-24 and no dateModified.
    const guide = PUBLIC_GUIDE_META.find((g) => g.path === path)!;
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: lang === 'bn' ? entry.title : entry.titleEn,
      description: lang === 'bn' ? entry.description : entry.descriptionEn,
      inLanguage: lang,
      isAccessibleForFree: true,
      datePublished: guide.updatedAt ?? '2026-11-24',
      ...(guide.updatedAt ? { dateModified: guide.updatedAt } : {}),
      author: { '@id': 'https://eduvelto.com#organization' },
      publisher: { '@id': 'https://eduvelto.com#organization' },
      mainEntityOfPage: { '@id': `${canonical}#webpage` },
    });
  }
  return {
    title,
    description,
    canonical,
    ogType: entry.ogType ?? 'website',
    ogImage: entry.ogImage ?? OG_IMAGE_URL,
    // Noindex (23 Nov 2026, AdSense Part 1): thin/empty pages stay
    // live but must not be indexed. Absent = indexable.
    // + 5 Dec 2026 (locale-noindex build): a URL whose language the
    // page is not written in is noindexed too. + 19 Dec 2026
    // (AdSense P0): every learn-practice CHAPTER page is noindexed
    // (login-gated questions, ~30-word public shell).
    // + 7 Dec 2026 (item H): a thin dictionary word page is noindexed
    // too — the sitemap builder excludes it (F1), only the meta changes.
    // + 20 Dec 2026 (owner decision, AdSense Step 1 section M):
    // the 13 risky tools (src/lib/riskyTools.ts) and any measured
    // <150-unique-word non-dictionary page are noindex, follow,
    // self-canonical, no hreflang (SeoHead/useSeo suppress
    // hreflang on noindex), out of the sitemap (prerender mirror)
    // and delinked from menu/home/footer/tools hub. The 3
    // unpublished health tools redirect at the edge; this meta is
    // the belt-and-braces signal if the SPA is reached directly.
    ...(isPracticeDraftPath(path) ||
    isNoindexJobThinPath(path) ||
    isNoindexOpportunityDetailPath(path) ||
    isNoindexThinClusterPath(path) ||
    // en/learn articles: body is Bangla (median 88% Bangla chars,
    // 21 Dec audit) — duplicate of bn twin until truly translated.
    (lang === 'en' && /^\/learn\/(?!practice$)[^/]+$/.test(path)) ||
    isNoindexConvertPairPath(path) ||
    isRiskyToolPath(path) ||
    isUnder150WordNoindexPath(path)
      ? { robots: 'noindex, follow' as const }
      : NOINDEX_STATIC.has(path) ||
    path.startsWith('/sports/match/') ||
    isNoindexedSubjectPage(path) ||
    thinPractice ||
    !isIndexableLocale(path, lang)
      ? { robots: 'noindex, nofollow' as const }
      : isNoindexDictionaryWord(path, lang)
        ? { robots: 'noindex, follow' as const }
        : {}),
    jsonLd,
  };
}

/**
 * Fallback SEO for paths that are NOT content pages (23 Nov 2026,
 * feature/seo-50-100-pages, Gemini fold-in — soft-404 handling).
 *
 * The SPA catch-all renders HomePage for ANY unknown path with HTTP
 * 200 (WEB-001), so a junk URL like /jobs/not-an-exam or /class/class-9
 * would otherwise keep the previous route's title/meta — or the
 * static home tags — and look indexable. This fallback gives such a
 * URL the HOME title/description/canonical (it IS rendering the
 * homepage) plus robots noindex, nofollow, so Google never indexes
 * the junk URL. RouteSeo applies it whenever resolveRouteSeo returns
 * null. It never changes what the user sees.
 */
export function resolveFallbackSeo(pathname: string, lang: SupportedLang = 'bn'): SeoData | null {
  const stripped = stripLangPrefix(pathname.replace(/\/+$/, '') || '/');
  if (stripped.lang) lang = stripped.lang;
  const home = STATIC_ROUTES['/'];
  // Phased 8-language rollout (28 Nov 2026): the fallback is the HOME
  // title/description — in the page's own language when translated.
  const homeOverlay = routeSeoForLang('/', lang);
  return {
    title: homeOverlay?.title ?? (lang === 'bn' ? home.title : home.titleEn),
    description: homeOverlay?.description ?? (lang === 'bn' ? home.description : home.descriptionEn),
    // Phase 3.1 (18 Dec 2026): NO canonical — an unknown URL must
    // not canonicalise to the homepage (the clean not-found shell
    // carries no canonical/hreflang/OG either). SeoHead omits the
    // canonical link, hreflang and og:url when it is absent.
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    robots: 'noindex, nofollow',
    jsonLd: [],
  };
}

// ---------------------------------------------------------------------------
// Book pages (Phase 1, 25 Nov 2026, SSG + bilingual).
//
// Book URLs use the Firestore document id — there is NO slug,
// titleBn or titleEn field in the `books` collection (verified
// against the 24 Nov 2026 backup: doc `id` + the single `title`
// field). The canonical book URL is /{lang}/books/{id}.
// bookSeoData() builds the same SeoHead props the prerender script
// emits into static HTML (scripts/prerender.mjs mirrors these
// formulas in plain JS). Only fields present on the doc are used —
// counts are omitted when absent, never invented. The book's own
// title is never translated.
// ---------------------------------------------------------------------------

export type BookSeoDoc = {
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
  /** 'nctb-official' for NCTB textbook listings (metadata only — the
   *  official PDF lives on nctb.gov.bd). Absent on question banks. */
  sourceType?: string;
};

export function bookSeoData(
  book: BookSeoDoc,
  lang: SupportedLang = 'bn',
): {
  title: string;
  description: string;
  canonical: string;
  path: string;
  robots: string;
  jsonLd: unknown[];
} {
  const path = `/books/${book.id}`;
  const title = `${book.title} | Eduvelto`;
  const parts: string[] = [];
  if (book.subject) parts.push(book.subject);
  if (book.classLevel) parts.push(book.classLevel);
  if (book.board) parts.push(book.board);
  if (book.program) parts.push(book.program);
  if (book.paperCode) parts.push(`Code ${book.paperCode}`);
  const description =
    book.sourceType === 'nctb-official'
      ? lang === 'bn'
        ? `${book.title} — ${parts.length > 0 ? `${parts.join(' · ')}। ` : ''}NCTB পাঠ্যবই — Eduvelto-তেই বিনামূল্যে পড়ুন, কৃতিত্ব: জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)।`
        : `${book.title} — ${parts.length > 0 ? `${parts.join(' · ')}. ` : ''}An NCTB textbook — read it free on Eduvelto, credit: National Curriculum and Textbook Board (NCTB).`
      : lang === 'bn'
        ? `${book.title} — ${parts.length > 0 ? `${parts.join(' · ')}। ` : ''}Eduvelto ডিজিটাল লাইব্রেরির বই — বিনামূল্যে পড়ুন (সম্পূর্ণ বই ফ্রি লগইনে)।`
        : `${book.title} — ${parts.length > 0 ? `${parts.join(' · ')}. ` : ''}A book in the Eduvelto digital library — free to read (full book with a free sign-in).`;
  const canonical = canonicalUrl(path, lang);
  const jsonLd: unknown[] = [
    ORGANIZATION_JSON_LD,
    WEBSITE_JSON_LD,
    {
      '@context': 'https://schema.org',
      '@type': 'Book',
      '@id': `${canonical}#book`,
      url: canonical,
      name: book.title,
      inLanguage: ['bn', 'en'],
      isAccessibleForFree: true,
      isPartOf: { '@id': 'https://eduvelto.com#website' },
      ...(book.subject ? { about: book.subject } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: title,
      description,
      inLanguage: [lang],
      isPartOf: { '@id': 'https://eduvelto.com#website' },
    },
  ];
  // AdSense final audit 19 Dec 2026 (Part B blocker 2): book
  // detail pages are login previews - median 148 main words,
  // 73.6% boilerplate, unique content is title + code. They stay
  // LIVE with their own self-canonical but carry noindex and
  // leave the sitemap until each carries a real unique body
  // (chapter list / syllabus topics / sample content). The
  // books/library hub stays indexable. Mirrors: buildBookHead()
  // in scripts/prerender.mjs + isNoindexPath() in the Function.
  return { title, description, canonical, path, robots: 'noindex, follow', jsonLd };
}

// ---------------------------------------------------------------------------
// Book summary paragraph (Phase 2, 25 Nov 2026).
//
// ONE formula, two renderers: the client-side BookPage renders this
// text in the book Card, and the prerender script mirrors it in
// plain JS (buildBookSummary in scripts/prerender.mjs) inside
// buildBookSummaryHtml, so the prerendered and client-rendered
// pages carry the SAME paragraph. Only fields present on the doc
// are used — counts are omitted when absent, never invented.
// The book's own title is never translated.
// ---------------------------------------------------------------------------

export function buildBookSummary(book: BookSeoDoc, lang: SupportedLang = 'bn'): string {
  const facts: string[] = [];
  if (book.subject) facts.push(book.subject);
  if (book.classLevel) facts.push(book.classLevel);
  if (book.board) facts.push(book.board);
  if (book.program) facts.push(book.program);
  if (book.department && book.department !== book.subject) facts.push(book.department);
  if (book.paperCode) facts.push(lang === 'bn' ? `কোড ${book.paperCode}` : `Code ${book.paperCode}`);
  // NCTB textbook listing (Dec 2026): never "read free in the library" —
  // the book cannot be read on Eduvelto; the official PDF is downloaded
  // free from NCTB's website. Keep in sync with the plain-JS mirror in
  // scripts/prerender.mjs (buildBookSummary).
  if (book.sourceType === 'nctb-official') {
    if (lang === 'bn') {
      const lead = facts.length > 0 ? `${book.title} — ${facts.join(' · ')}। ` : `${book.title}। `;
      return `${lead}এই NCTB পাঠ্যবইটি Eduvelto-তেই পড়ুন — কৃতিত্ব: জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)।`;
    }
    const lead = facts.length > 0 ? `${book.title} — ${facts.join(' · ')}. ` : `${book.title}. `;
    return `${lead}Read this NCTB textbook on Eduvelto — credit: National Curriculum and Textbook Board (NCTB).`;
  }
  // No chapter/question counts (owner no-numbers rule, 1 Dec 2026).
  if (lang === 'bn') {
    const lead = facts.length > 0 ? `${book.title} — ${facts.join(' · ')}। ` : `${book.title}। `;
    return `${lead}এই বইটি Eduvelto ডিজিটাল লাইব্রেরিতে বিনামূল্যে পড়ুন — অতিথি প্রাকদর্শন, সম্পূর্ণ বই ফ্রি লগইনে।`;
  }
  const lead = facts.length > 0 ? `${book.title} — ${facts.join(' · ')}. ` : `${book.title}. `;
  return `${lead}Read this book free in the Eduvelto digital library — guest preview, full book with a free sign-in.`;
}
