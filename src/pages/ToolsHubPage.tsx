// Eduvelto — Tools hub (26 Nov 2026, 100-Tools Project, Phase 1;
// redesigned 27 Nov 2026, Batch 2 — eye-catching hero, search,
// colour-coded category headers, picture-tile tool cards).
//
// /:lang/tools — the hub for all 140 free tools, driven from the
// single source of truth in src/lib/toolsMeta.ts (TOOLS_META),
// grouped by category. Same card-grid pattern as LifeHubPage.
// The tool pages themselves are one slug-driven component
// (ToolsDetailPage); the 8 already-built tools render their
// existing page via the aliasPage dispatch there.
//
// BEHAVIOUR: same tool list (TOOLS_META), same links
// (/tools/:slug), same locale handling via t(). The search box is
// new in this redesign (the hub had none before) — it filters the
// same list client-side by title/description in BOTH Bangla and
// English (plus the slug words): card titles are shown in English
// on /bn too, so searching "binary", "bkash" or "gst" on the
// Bangla hub must find those tools, not an empty directory
// (13 Dec 2026 fix). Empty categories hide while searching. No tool in
// toolsMeta.ts carries a coming-soon flag, so no card is marked
// coming soon. No emoji icons anywhere: every tool tile shows a
// function-matching picture (ToolIcon, src/components/ToolIcon.tsx)
// on a gradient 3D-style tile — never a letter.

import { useEffect, useMemo, useState } from 'react';
import { Link } from '../components/LangLink';
import { useLanguage } from '../i18n/LanguageContext';
import { PageShell } from '../components/PageShell';
import { ToolIcon, ToolIconSprite, toolIconFor, type ToolIconName } from '../components/ToolIcon';
import { TOOLS_META, TOOL_CATEGORY_META, type ToolMeta } from '../lib/toolsMeta';
import { toolMetaForLang } from '../lib/toolsMetaI18n';
import { toolDisplayName } from './tools/toolPageShell';
import { langUrl } from '../lib/langRouting';
import { readRecentTools } from '../lib/recentTools';
import { toolCategoryHubPath } from '../lib/toolCategoryHubSlugs';
import { isHubDelistedToolSlug } from '../lib/riskyTools';

// Category order follows the order in toolsMeta.ts (10 categories
// x 10 tools + 5 video/music tools).
const CATEGORIES = TOOL_CATEGORY_META;

// Owner order 23 Dec 2026: popular tools first on entering hub.
export const POPULAR_TOOL_SLUGS = [
  'pdf-merger','pdf-compressor','pdf-splitter','image-compressor',
  'certificate-maker','age-calculator','bmi-calculator','word-counter',
  'qr-code-generator','unit-converter','typing-speed-test','cv-builder',
  'pdf-to-word','image-resizer','background-remover','loan-emi-calculator',
  'ssc-hsc-gpa-calculator','nu-cgpa-calculator','land-measurement',
  'bkash-nagad-calculator','govt-job-age-calculator','cover-letter-builder',
  'image-to-pdf','jpg-to-png',
] as const;
const POPULAR_SET = new Set<string>(POPULAR_TOOL_SLUGS);

// Spanish hub copy (15 Dec 2026, owner order: /es/tools indexable).
// The phased dictionary requires identical key sets in all six phased
// languages, so the Spanish-only hub strings live here instead.
// Tool names stay English (display-name rule); card descriptions use
// the Spanish overlay where one exists (toolsMetaI18n) and otherwise
// fall back to English.
const CATEGORY_ES: Record<string, { title: string; blurb: string }> = {
  pdf: { title: 'PDF y documentos', blurb: 'Unir, dividir, comprimir: todo para tus PDF' },
  image: { title: 'Imágenes y gráficos', blurb: 'Comprime, cambia el tamaño y quita fondos' },
  finance: { title: 'Finanzas y préstamos', blurb: 'Préstamos, cuotas, ahorros y presupuestos' },
  health: { title: 'Salud y forma física', blurb: 'IMC, calorías y bienestar diario' },
  education: { title: 'Educación y estudiantes', blurb: 'GPA, CGPA y cálculos de estudio' },
  job: { title: 'Empleo y carrera', blurb: 'Currículums, mecanografía y preparación laboral' },
  teacher: { title: 'Docentes e instituciones', blurb: 'Certificados, resultados y trabajo en clase' },
  text: { title: 'Texto, idioma y escritura', blurb: 'Bijoy–Unicode, contadores y herramientas de escritura' },
  developer: { title: 'Desarrollo y web', blurb: 'JSON, colores y pequeñas tareas web' },
  data: { title: 'Datos y conversión de archivos', blurb: 'CSV, JSON, Excel y conversión de datos' },
  design: { title: 'Diseño e imágenes', blurb: 'Imágenes de relleno y pequeñas tareas de diseño' },
  business: { title: 'Negocios y documentos', blurb: 'Presupuestos, facturas y documentos comerciales' },
  privacy: { title: 'Privacidad y seguridad', blurb: 'Contraseñas, cifrado y texto seguro' },
  social: { title: 'Redes sociales', blurb: 'Textos, hilos y ayuda con enlaces' },
  calc: { title: 'Calculadora de fechas', blurb: 'Suma días a fechas y calcula tiempos' },
  utility: { title: 'Vida diaria y utilidades', blurb: 'Horarios de oración, números de emergencia y ayuda diaria' },
  video: { title: 'Vídeo y música', blurb: 'Comprime, recorta y extrae audio de vídeos' },
};

// Accent cycles teal → forest → amber (palette only, no new colours).
// Each entry: gradient underline + count-badge colours. Badge text
// uses theme-aware vars (--teal-text / --heading / --amber-dark-text)
// so it stays readable in the dark theme too.
const ACCENTS = [
  { bar: 'linear-gradient(90deg, var(--teal), var(--teal-deep))', badgeBg: 'var(--teal-soft)', badgeText: 'var(--teal-text)' },
  { bar: 'linear-gradient(90deg, var(--forest), var(--teal))', badgeBg: 'var(--teal-softer)', badgeText: 'var(--heading)' },
  { bar: 'linear-gradient(90deg, var(--amber), var(--teal))', badgeBg: 'var(--amber-soft)', badgeText: 'var(--amber-dark-text)' },
] as const;

/** Hub search match (13 Dec 2026): a tool matches when every word
 *  of the query appears in its Bangla OR English title/description,
 *  its slug words, its displayed (English) card name, or its
 *  localised overlay title/description. Matching only the current
 *  language made English searches ("binary", "bkash", "gst") return
 *  an empty directory on /bn even though the cards themselves are
 *  titled in English there. Same haystack as globalSearch. */
export function toolMatchesHubQuery(tool: ToolMeta, lang: string, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase().replace(/-/g, ' ');
  if (q === '') return true;
  const localised = toolMetaForLang(tool, lang);
  const haystack = [
    tool.titleBn,
    tool.titleEn,
    tool.descriptionBn,
    tool.descriptionEn,
    tool.slug.replace(/-/g, ' '),
    toolDisplayName(tool),
    localised.title,
    localised.description,
  ]
    .join(' ')
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

export default function ToolsHubPage() {
  const { lang, t } = useLanguage();
  // Spanish hub strings (see CATEGORY_ES above); every other language
  // keeps the existing bn/en + phased-dictionary behaviour.
  const tx = (bn: string, en: string, es: string) =>
    lang === 'es' ? es : t({ bn, en });
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  // Recent tools (12 Dec 2026): read after mount (browser-only
  // storage, so SSR/prerender stays identical for everyone).
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  useEffect(() => {
    setRecentSlugs(readRecentTools());
  }, []);
  // Risky tools (owner decision 20 Dec 2026) are delinked from
  // the hub entirely — category sections, hub search and the
  // recent-tools row. They stay reachable by direct URL (the 3
  // unpublished health tools redirect to their category hub).
  const recentTools = recentSlugs
    .map((slug) => TOOLS_META.find((tool) => tool.slug === slug))
    .filter(
      (tool): tool is (typeof TOOLS_META)[number] =>
        Boolean(tool) && !isHubDelistedToolSlug(tool!.slug),
    );

  // Client-side filter over the same TOOLS_META list, matching the
  // title + description in Bangla AND English (plus slug words and
  // the localised overlay) — see toolMatchesHubQuery.
  const sections = useMemo(
    () =>
      CATEGORIES.map((category) => ({
        category,
        tools: TOOLS_META.filter(
          (tool) =>
            tool.category === category.key &&
            !isHubDelistedToolSlug(tool.slug) &&
            (q !== '' || !POPULAR_SET.has(tool.slug)) &&
            toolMatchesHubQuery(tool, lang, q),
        ),
      })).filter((section) => section.tools.length > 0),
    [q, lang],
  );

  const popularTools = POPULAR_TOOL_SLUGS
    .map((slug) => TOOLS_META.find((tool) => tool.slug === slug))
    .filter((tool): tool is ToolMeta => Boolean(tool) && !isHubDelistedToolSlug(tool!.slug));

  // Icon sprite (23 Dec 2026 perf): every glyph any hub card can
  // show — popular, recent, all categories AND any search result —
  // defined once; cards reference it with <use>. Computed from the
  // full non-delisted list (not the filtered sections) so a search
  // can never surface a card whose glyph is missing. Every tool
  // stays linked in the initial HTML exactly as before; only the
  // per-card markup shrinks.
  const spriteNames = useMemo<ToolIconName[]>(() => {
    const names = new Set<ToolIconName>();
    for (const tool of TOOLS_META) {
      if (!isHubDelistedToolSlug(tool.slug)) names.add(toolIconFor(tool.slug, tool.category));
    }
    return [...names];
  }, []);

  const renderToolCard = (tool: ToolMeta) => {
    const tm = toolMetaForLang(tool, lang);
    return (
      <Link key={tool.slug} to={langUrl(`/tools/${tool.slug}`, lang)} className="ev-card tools-hub-card-link">
        <ToolIcon slug={tool.slug} category={tool.category} sprite />
        <strong className="tools-hub-card-title">{toolDisplayName(tool)}</strong>
        <span className="tools-hub-desc">{t({ bn: tool.descriptionBn, en: tm.description })}</span>
      </Link>
    );
  };

  return (
    <PageShell titleBn="ফ্রি অনলাইন টুলস" titleEn="Free Online Tools" wide hideTitle>
      {/* Perf (23 Dec 2026): glyph sprite defined once for all
          ~630 cards (see spriteNames above). */}
      <ToolIconSprite names={spriteNames} />
      <style>{`
        .tools-hub-search:focus { border-color: var(--teal) !important; box-shadow: 0 0 0 3px var(--teal-soft); outline: none; }
        /* Slice D (18 Dec 2026): card chrome as classes, not per-card
           inline styles — inline style attributes were ~406KB of the
           ~830KB prerendered /en/tools HTML (643 cards). Same look,
           same links, every tool still in the static HTML.
           Perf (23 Dec 2026): one class per element (was two-three),
           sprite <use> icons sized here (no per-card inline style),
           and the "Open" label is ::after content set once below
           instead of a span repeated on every card. The label text
           is a fixed bn/en string with no quotes/backslashes, safe
           to interpolate into the CSS content value. */
        .tools-hub-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 14px; }
        .tools-hub-card-link { display: block; text-decoration: none; color: var(--heading); min-height: 44px; }
        /* .tools-hub-card = recent-tools chips (few, inline-styled). */
        .tools-hub-card-link, .tools-hub-card { transition: box-shadow 180ms ease, transform 180ms ease, border-color 180ms ease; }
        .tools-hub-card-link:hover, .tools-hub-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); border-color: var(--line-strong); }
        .tools-hub-card-link:focus-visible, .tools-hub-card:focus-visible { outline: 2px solid var(--teal); outline-offset: 2px; }
        .tools-hub-card-link::after { content: "${t({ bn: 'খুলুন →', en: 'Open →' })}"; display: block; color: var(--teal-text); font-weight: 700; font-size: 14px; margin-top: 10px; }
        .tools-hub-card-link .ev-tool-tile { width: 44px; height: 44px; border-radius: 12px; margin-bottom: 10px; }
        .tools-hub-card-link .ev-tool-tile svg { width: 26px; height: 26px; fill: none; stroke: #fff; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; color: #fff; }
        .tools-hub-card-title { display: block; font-size: 16px; font-family: var(--font-head); }
        /* display:-webkit-box must stay or the 2-line clamp does
           nothing (the old inline display:block broke the clamp). */
        .tools-hub-desc { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; color: var(--muted); font-size: 14px; margin-top: 6px; line-height: 1.5; }
        .tools-hub-cat-head { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 12px; margin: 28px 0 4px; }
        .tools-hub-cat-title { font-family: var(--font-head); font-size: 20px; color: var(--heading); margin: 0; }
        .tools-hub-cat-link { color: var(--teal-text); font-weight: 700; font-size: 14px; }
        .tools-hub-cat-bar { width: 48px; height: 4px; border-radius: 2px; margin: 0 0 6px; }
        .tools-hub-cat-blurb { color: var(--muted); font-size: 14px; margin: 0 0 12px; }
        /* Offscreen category sections skip layout/paint until near
           the viewport (content-visibility:auto keeps them in the
           DOM, find-in-page and anchor jumps still work). The
           intrinsic-size estimate is set inline per section from
           its tool count; "auto" makes the browser remember the
           real height after first render. */
        .tools-hub-section { content-visibility: auto; }
      `}</style>

      {/* Hero band */}
      <section
        aria-labelledby="tools-hub-title"
        style={{
          background: 'linear-gradient(135deg, var(--forest), var(--teal-deep))',
          borderRadius: 12,
          padding: '28px 24px',
          color: '#fff',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        {/* 5 Dec 2026, owner order (screenshot of /bn/tools): the
            "" pill is
            removed — the hero starts cleanly at the heading. */}
        <h1
          id="tools-hub-title"
          style={{ fontFamily: 'var(--font-head)', fontSize: 30, fontWeight: 700, margin: '0 0 8px', lineHeight: 1.3, color: '#fff' }}
        >
          {t({ bn: 'ফ্রি অনলাইন টুলস', en: 'Free Online Tools' })}
        </h1>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, opacity: 0.95, maxWidth: 640 }}>
          {tx(
            'পড়াশোনা, চাকরির প্রস্তুতি আর দৈনন্দিন জীবনের দরকারি কাজের জন্য ফ্রি টুল এক জায়গায় — পিডিএফ, ছবি, হিসাব, স্বাস্থ্য, সিভি, লেখা ও আরও অনেক কিছু।',
            'Free tools in one place for study, job preparation and everyday life — PDF, images, calculators, health, CVs, writing and more.',
            'Herramientas gratis en un solo lugar para estudiar, preparar el empleo y la vida diaria: PDF, imágenes, calculadoras, salud, currículums, escritura y más.',
          )}
        </p>
        <p style={{ margin: '10px 0 0', fontSize: 14, lineHeight: 1.6, opacity: 0.85, maxWidth: 640 }}>
          {tx(
            'সব টুল সম্পূর্ণ বিনামূল্যে, লগইন ছাড়াই ব্যবহার করা যায়।',
            'All tools are completely free and need no login.',
            'Todas las herramientas son totalmente gratis y no necesitan inicio de sesión.',
          )}
        </p>
      </section>

      {/* Search — filters the same list client-side */}
      <div role="search" aria-label={t({ bn: 'সব টুল খুঁজুন', en: 'Search all tools' })} style={{ marginTop: 20 }}>
        <label htmlFor="tools-hub-search" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>
          {t({ bn: 'টুল খুঁজুন', en: 'Search tools' })}
        </label>
        <input
          id="tools-hub-search"
          className="tools-hub-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t({ bn: 'টুল খুঁজুন — যেমন: পিডিএফ মার্জ, বিএমআই, সিভি…', en: 'Search tools — e.g. PDF merge, BMI, CV…' })}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            fontFamily: 'var(--font-body)',
            fontSize: 17,
            padding: '14px 18px',
            borderRadius: 12,
            border: '1px solid var(--line-strong)',
            background: 'var(--card)',
            color: 'var(--ink)',
            boxShadow: 'var(--shadow-sm)',
          }}
        />
        {q !== '' && (
          <p style={{ color: 'var(--muted)', fontSize: 14, margin: '10px 2px 0' }}>
            <button
              type="button"
              onClick={() => setQuery('')}
              style={{ background: 'none', border: 'none', padding: 0, color: 'var(--teal-text)', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
            >
              {t({ bn: 'মুছুন', en: 'Clear' })}
            </button>
          </p>
        )}
      </div>

      {q === '' && (
        <p style={{ margin: '18px 2px 0', fontSize: 15, lineHeight: 1.7, color: 'var(--ink)' }}>
          {tx(
            'গণিতের হিসাব এক জায়গায়: ',
            'Mathematics in one place: ',
            'Matemáticas en un solo lugar: ',
          )}
          <Link to="/tools/math-calculators" style={{ color: 'var(--teal-text)', fontWeight: 700 }}>
            {tx(
              'গণিত ক্যালকুলেটর — গুণনীয়ক, মৌলিক সংখ্যা, সমানুপাত, লসাগু ও গসাগু',
              'Math Calculators — factors, primes, proportion, LCM & GCF',
              'Calculadoras de matemáticas: factores, primos, proporción, MCM y MCD',
            )}
          </Link>
        </p>
      )}

      {q === '' && recentTools.length > 0 && (
        <section aria-labelledby="tools-recent">
          <h2 id="tools-recent" style={{ fontFamily: 'var(--font-head)', fontSize: 20, color: 'var(--heading)', margin: '28px 0 10px' }}>
            {tx('সাম্প্রতিক ব্যবহৃত টুল', 'Recently used tools', 'Herramientas usadas recientemente')}
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {recentTools.map((tool) => (
              <Link
                key={tool.slug}
                to={langUrl(`/tools/${tool.slug}`, lang)}
                className="ev-card tools-hub-card"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'var(--heading)', minHeight: 44, padding: '10px 14px' }}
              >
                <ToolIcon slug={tool.slug} category={tool.category} size={28} />
                <strong style={{ fontSize: 15, fontFamily: 'var(--font-head)' }}>{toolDisplayName(tool)}</strong>
              </Link>
            ))}
          </div>
        </section>
      )}

      {q === '' && popularTools.length > 0 && (
        <section aria-labelledby="tools-popular">
          <div className="tools-hub-cat-head">
            <h2 id="tools-popular" className="tools-hub-cat-title">{tx('জনপ্রিয় টুল', 'Popular tools', 'Herramientas populares')}</h2>
          </div>
          <div aria-hidden="true" className="tools-hub-cat-bar" style={{ background: ACCENTS[0].bar }} />
          <p className="tools-hub-cat-blurb">{tx('সবচেয়ে বেশি দরকারি টুলগুলো সবার উপরে।', 'The most-needed tools, right at the top.', 'Las herramientas más necesarias, arriba del todo.')}</p>
          <div className="tools-hub-grid">{popularTools.map(renderToolCard)}</div>
        </section>
      )}

      {sections.length === 0 ? (
        <p style={{ color: 'var(--muted)', fontSize: 16, margin: '28px 2px', textAlign: 'center' }}>
          {tx(
            'দুঃখিত, এই নামে কোনো টুল পাওয়া যায়নি। অন্য কিছু লিখে খুঁজে দেখুন।',
            'Sorry, no tool matches that name. Try a different search.',
            'Lo siento, ninguna herramienta coincide con ese nombre. Prueba otra búsqueda.',
          )}
        </p>
      ) : (
        sections.map(({ category, tools }, index) => {
          const accent = ACCENTS[index % ACCENTS.length];
          return (
            <section
              key={category.key}
              aria-labelledby={`tools-${category.key}`}
              className={q === '' ? 'tools-hub-section' : undefined}
              // Rough height estimate (heading + ~3 cards/row at
              // ~190px) so the scrollbar stays sane while offscreen
              // sections are skipped; search results render eagerly.
              style={q === '' ? { containIntrinsicSize: `auto ${120 + Math.ceil(tools.length / 3) * 190}px` } : undefined}
            >
              <div className="tools-hub-cat-head">
                <h2 id={`tools-${category.key}`} className="tools-hub-cat-title">
                  {tx(category.titleBn, category.titleEn, CATEGORY_ES[category.key]?.title ?? category.titleEn)}
                </h2>
                {q === '' && (
                  <Link to={toolCategoryHubPath(category.key)} className="tools-hub-cat-link">
                    {tx('বিভাগের পাতা →', 'Category page →', 'Página de la categoría →')}
                  </Link>
                )}
              </div>
              <div aria-hidden="true" className="tools-hub-cat-bar" style={{ background: accent.bar }} />
              <p className="tools-hub-cat-blurb">
                {tx(category.blurbBn, category.blurbEn, CATEGORY_ES[category.key]?.blurb ?? category.blurbEn)}
              </p>
              <div className="tools-hub-grid">
                {tools.map(renderToolCard)}
              </div>
            </section>
          );
        })
      )}
    </PageShell>
  );
}
