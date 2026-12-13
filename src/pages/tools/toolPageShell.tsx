// Eduvelto — unified tool-page shell (5 Dec 2026, PrintxPDF build).
//
// ONE shared header for every tool page, rendered by ToolsDetailPage
// above the tool UI (hand-built, generated, or coming-soon) so all
// 500+ tools share the same PrintxPDF-style structure in the
// Eduvelto brand — without touching any tool file:
//
//   big serif display headline (the English tool name, both langs)
//   → localised description → two trust badges → numbered steps 1-2-3
//
// DISPLAY-NAME RULE (same build): a tool's displayed name is its
// ENGLISH name on both /bn and /en (and every other locale) —
// `toolDisplayName()` is the single place that decides it. It is
// used here, in ToolsDetailPage (page H1 + related cards), in
// GeneratedToolPage, in the tools hub card titles, and in
// EmbedToolPage. toolsMeta.ts keeps both titles; nothing there is
// rewritten.
//
// BRAND: white header/card surface, warm-cream page background
// (#f4f1e9, the site --bg), dark green #0a3d2c (--brand-green,
// with a light dark-mode twin) and gold #d9a441 (var(--amber))
// as the SINGLE accent in this shell. No orange, no dark-green
// page background. Dark mode stays readable: headline/badges use
// theme-aware tokens, never raw hex on a dark surface.
//
// No counts, no statistics, no verification labels, no author
// names anywhere in this shell — the steps' 1-2-3 are the only
// numbers, and they are the required step markers.

import type { CSSProperties, ReactNode } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { HowToImage, ToolFaq } from '../../lib/toolsMeta';
import type { FullToolMeta } from '../../lib/toolsMetaDetails';
import { PUBLIC_GUIDE_META } from '../../lib/publicGuideMeta';
import { langUrl } from '../../lib/langRouting';

/** Display-name rule: the tool name shown on the page is always
 *  the English name, whatever the page language is. */
export function toolDisplayName(meta: { titleEn: string }): string {
  return meta.titleEn;
}

/** Slugs outside the pdf/image/video categories that still take a
 *  file as their primary input (surveyed 5 Dec 2026 from the
 *  `type="file"` inputs across src/pages/tools/*.tsx). */
export const FILE_TOOL_SLUGS: ReadonlySet<string> = new Set([
  'audio-converter',
  'qr-code-reader',
  'zip-maker',
  'csv-to-excel',
  'excel-to-csv',
  'flashcard-maker',
]);

/** Which 1-2-3 strip a tool page shows: file tools go
 *  file → options → result/download; every other tool goes
 *  values → options → result. */
export function toolStepsKind(meta: { category: string; slug: string }): 'file' | 'form' {
  if (meta.category === 'pdf' || meta.category === 'image' || meta.category === 'video') {
    return 'file';
  }
  return FILE_TOOL_SLUGS.has(meta.slug) ? 'file' : 'form';
}

/** Visually-hidden (screen-reader-only) style. The shared heroes
 *  keep their h2 in the DOM with this style so each tool section
 *  stays labelled for assistive tech (aria-labelledby) without a
 *  second visible title under the page headline above. */
export const visuallyHiddenStyle: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  margin: 0,
  padding: 0,
  border: 0,
};

const headerStyle: CSSProperties = {
  background: 'var(--surface)',
  border: '1px solid var(--line)',
  borderRadius: 16,
  padding: '16px 20px 12px',
  marginBottom: 16,
  boxShadow: 'var(--shadow-sm)',
};

const headlineStyle: CSSProperties = {
  fontFamily: 'var(--font-head)',
  // Eduvelto's own scale (6 Dec 2026, owner order): a calm, premium
  // headline — deliberately NOT the oversized display type of the
  // reference site. No italic accent, no orange anywhere.
  fontSize: 'clamp(28px, 5vw, 40px)',
  lineHeight: 1.2,
  fontWeight: 700,
  color: 'var(--brand-green)',
  margin: 0,
  overflowWrap: 'break-word',
};

const goldBarStyle: CSSProperties = {
  width: 48,
  height: 4,
  borderRadius: 2,
  background: 'var(--amber)',
  margin: '8px 0 0',
};

const descStyle: CSSProperties = {
  fontSize: 16,
  lineHeight: 1.7,
  // Owner 6 Dec 08:08 ("likha golar colour kuv patla"): body text
  // is --heading, never --muted — 14.60:1 on the white header card
  // (light), 11.64:1 on the dark surface. No max-width cap: the
  // header card is full-width (owner 6 Dec 08:10), so the
  // description spans the card like the reference design.
  color: 'var(--heading)',
  margin: '8px 0 0',
};

const badgesStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
  marginTop: 10,
};

const badgeStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '6px 12px',
  borderRadius: 999,
  border: '1px solid var(--amber)',
  background: 'var(--amber-soft)',
  color: 'var(--brand-green)',
  fontSize: 13,
  fontWeight: 700,
  whiteSpace: 'nowrap',
};

const stepsStyle: CSSProperties = {
  listStyle: 'none',
  display: 'flex',
  flexWrap: 'wrap',
  gap: 12,
  margin: '12px 0 0',
  padding: '10px 0 0',
  borderTop: '1px solid var(--line)',
};

const stepStyle: CSSProperties = {
  flex: '1 1 100px',
  minWidth: 100,
  display: 'flex',
  alignItems: 'flex-start',
  gap: 8,
};

const stepNumStyle: CSSProperties = {
  flex: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 28,
  height: 28,
  borderRadius: '50%',
  background: 'var(--amber)',
  color: 'var(--heading)',
  fontSize: 15,
  fontWeight: 800,
  lineHeight: 1,
};

const stepLabelStyle: CSSProperties = {
  fontSize: 14,
  fontWeight: 700,
  color: 'var(--heading)',
  lineHeight: 1.45,
  paddingTop: 4,
  overflowWrap: 'break-word',
};

/** The two trust badges under every tool headline. Localised;
 *  the same two lines on every tool page. */
/** Tools that genuinely call a network service — the universal
 *  "nothing is uploaded" badge would be false for these, so they
 *  carry an honest online-service badge instead (12 Dec 2026). */
export const NETWORK_TOOL_SLUGS: ReadonlySet<string> = new Set([
  'translate',
  'ai-pdf-summarizer',
  'ai-grammar-checker',
  'ai-math-solver',
  'ai-resume-tailor',
  'weather',
  'crypto-converter',
  'ip-checker',
  'internet-speed-test',
  'currency-converter',
]);

export function TrustBadges({ slug }: { slug?: string }) {
  const { t } = useLanguage();
  return (
    <div style={badgesStyle}>
      <span style={badgeStyle}>
        {t({ bn: '✓ ব্রাউজারেই চলে', en: '✓ Runs in your browser' })}
      </span>
      <span style={badgeStyle}>
        {slug && NETWORK_TOOL_SLUGS.has(slug)
          ? t({ bn: '✓ অনলাইন সেবা ব্যবহার হয় — নিচে বিস্তারিত', en: '✓ Uses an online service — details below' })
          : t({ bn: '✓ কিছুই আপলোড হয় না', en: '✓ Nothing is uploaded' })}
      </span>
    </div>
  );
}

/** Numbered 1-2-3 strip: what to do first, second, third. */
export function ToolSteps({ kind }: { kind: 'file' | 'form' }) {
  const { t } = useLanguage();
  const steps =
    kind === 'file'
      ? [
          t({ bn: 'ফাইল বাছুন', en: 'Choose a file' }),
          t({ bn: 'সেটিংস ঠিক করুন', en: 'Set the options' }),
          t({ bn: 'ফলাফল ডাউনলোড করুন', en: 'Download the result' }),
        ]
      : [
          t({ bn: 'মান বসান', en: 'Enter the values' }),
          t({ bn: 'বিকল্প বাছুন', en: 'Choose the options' }),
          t({ bn: 'ফলাফল দেখুন', en: 'See the result' }),
        ];
  return (
    <ol style={stepsStyle} aria-label={t({ bn: 'ধাপগুলো', en: 'Steps' })}>
      {steps.map((label, i) => (
        <li key={label} style={stepStyle}>
          <span style={stepNumStyle} aria-hidden="true">
            {i + 1}
          </span>
          <span style={stepLabelStyle}>{label}</span>
        </li>
      ))}
    </ol>
  );
}

/** The unified tool-page header: display headline + description +
 *  trust badges + steps. Rendered once per tool page by
 *  ToolsDetailPage (and, compact, by EmbedToolPage via its own
 *  markup — this component is the full-page version). */
export function ToolPageHeader({
  displayName,
  description,
  kind,
  slug,
}: {
  displayName: string;
  description: string;
  kind: 'file' | 'form';
  slug?: string;
}) {
  return (
    <div style={headerStyle}>
      <h1 style={headlineStyle}>{displayName}</h1>
      <div aria-hidden="true" style={goldBarStyle} />
      <p style={descStyle}>{description}</p>
      <TrustBadges slug={slug} />
      <ToolSteps kind={kind} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Below-the-fold tool-page sections (6 Dec 2026, owner order).
//
// STRUCTURE only is taken from the reference site (About, what it
// does, why in the browser, step-by-step, FAQ, related tools, guide
// cards). The VISUAL design is Eduvelto's own: white cards on the
// warm-cream page background, dark green headings, gold as the
// single accent — no dark page background, no oversized display
// type, no orange, nothing copied from their cards.
//
// Content comes from the OPTIONAL fields on FullToolMeta
// (toolsMetaDetails.ts — the heavy half, split out of toolsMeta.ts
// 6 Dec 2026 so the first-paint bundle stays slim).
// Fallbacks when a tool has no content yet: About = the tool
// description; why-in-browser = the universal bullets below;
// how-to = the shell's 1-2-3 steps; FAQ and guide cards are
// omitted. Nothing here invents a claim, a count or a feature.
// ---------------------------------------------------------------------------

const sectionCardStyle: CSSProperties = {
  background: 'var(--surface)',
  border: '1px solid var(--line)',
  borderRadius: 16,
  padding: '24px',
  marginTop: 20,
  boxShadow: 'var(--shadow-sm)',
};

const sectionTitleStyle: CSSProperties = {
  fontSize: 22,
  lineHeight: 1.35,
  fontWeight: 700,
  color: 'var(--brand-green)',
  margin: '0 0 4px',
  overflowWrap: 'break-word',
};

const sectionBarStyle: CSSProperties = {
  width: 32,
  height: 3,
  borderRadius: 2,
  background: 'var(--amber)',
  margin: '10px 0 14px',
};

const sectionTextStyle: CSSProperties = {
  fontSize: 16,
  lineHeight: 1.75,
  // Owner 6 Dec 08:08: --heading, not --muted (14.60:1 light /
  // 11.64:1 dark on the section card).
  color: 'var(--heading)',
  margin: 0,
};

const whyListStyle: CSSProperties = {
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'grid',
  gap: 10,
};

const whyItemStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  fontSize: 16,
  lineHeight: 1.6,
  color: 'var(--heading)',
};

const whyTickStyle: CSSProperties = {
  flex: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 24,
  height: 24,
  borderRadius: '50%',
  background: 'var(--amber-soft)',
  color: 'var(--brand-green)',
  fontSize: 14,
  fontWeight: 800,
  lineHeight: 1,
};

const howListStyle: CSSProperties = {
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'grid',
  gap: 12,
};

const howItemStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 12,
  fontSize: 16,
  lineHeight: 1.65,
  color: 'var(--heading)',
};

/** FAQ question — a heading, always visible (6 Dec 2026,
 *  content-alignment gap B: the counterpart shows the full
 *  answers under each question, so the answers are rendered as
 *  plain text, never behind a collapsed accordion). */
const faqQuestionStyle: CSSProperties = {
  margin: '0 0 4px',
  fontSize: 16,
  fontWeight: 700,
  lineHeight: 1.5,
  color: 'var(--heading)',
};

const faqAnswerStyle: CSSProperties = {
  fontSize: 15,
  lineHeight: 1.75,
  // Owner 6 Dec 08:08: --heading, not --muted.
  color: 'var(--heading)',
  margin: 0,
};

/** "Looking for the long version?" line (6 Dec 2026,
 *  content-alignment gap C): links to OUR guides hub
 *  (/bn/guides, a real route) — never to the reference site. */
const guidesLineStyle: CSSProperties = {
  marginTop: 20,
  fontSize: 15,
  lineHeight: 1.75,
  // Owner 6 Dec 08:08: --heading, not --muted.
  color: 'var(--heading)',
};

const guideGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
  gap: 12,
};

const guideCardStyle: CSSProperties = {
  display: 'block',
  textDecoration: 'none',
  color: 'var(--heading)',
  background: 'var(--surface)',
  border: '1px solid var(--line)',
  borderRadius: 16,
  padding: '18px',
  boxShadow: 'var(--shadow-sm)',
};

/** Universal why-in-browser reasons — true for every Eduvelto
 *  tool: files never leave the browser, free, no sign-up, and no
 *  watermark is added to any output. (Calendar Maker discloses its
 *  own Eduvelto.com footer on every page — a footer credit, not a
 *  watermark.) */
export function whyInBrowserBullets(lang: string, slug?: string): string[] {
  const bn = lang === 'bn';
  if (slug && NETWORK_TOOL_SLUGS.has(slug)) {
    return bn
      ? [
          'এই টুলটি অনলাইন সেবা ব্যবহার করে — যা পাঠানো হয় তা টুলের ভেতরেই বলা আছে',
          'সম্পূর্ণ বিনামূল্যে',
          'কোনো সাইন-আপ লাগে না',
          'ফলাফলে কোনো ওয়াটারমার্ক বসে না',
        ]
      : [
          'This tool uses an online service — what is sent is stated inside the tool',
          'Completely free',
          'No sign-up needed',
          'No watermark is added to the result',
        ];
  }
  return bn
    ? [
        'ফাইল কখনো ব্রাউজার ছাড়ে না — ব্যক্তিগতভাবেই নিরাপদ',
        'সম্পূর্ণ বিনামূল্যে',
        'কোনো সাইন-আপ লাগে না',
        'ফলাফলে কোনো ওয়াটারমার্ক বসে না',
      ]
    : [
        'Your files never leave your browser — private by design',
        'Completely free',
        'No sign-up needed',
        'No watermark is added to the result',
      ];
}

/** The 1-2-3 fallback steps, in the page language. Same wording
 *  as the ToolSteps strip above. */
export function fallbackHowToSteps(kind: 'file' | 'form', lang: string): string[] {
  const bn = lang === 'bn';
  if (kind === 'file') {
    return bn
      ? ['ফাইল বাছুন', 'সেটিংস ঠিক করুন', 'ফলাফল ডাউনলোড করুন']
      : ['Choose a file', 'Set the options', 'Download the result'];
  }
  return bn
    ? ['মান বসান', 'বিকল্প বাছুন', 'ফলাফল দেখুন']
    : ['Enter the values', 'Choose the options', 'See the result'];
}

function Section({
  title,
  children,
  id,
}: {
  title: string;
  children: ReactNode;
  /** Anchor target for the "On this page" nav (6 Dec 2026). */
  id?: string;
}) {
  return (
    <section id={id} style={{ ...sectionCardStyle, scrollMarginTop: 12 }}>
      <h2 style={sectionTitleStyle}>{title}</h2>
      <div aria-hidden="true" style={sectionBarStyle} />
      {children}
    </section>
  );
}

const navStyle: CSSProperties = {
  background: 'var(--surface)',
  border: '1px solid var(--line)',
  borderRadius: 16,
  padding: '16px 20px',
  marginTop: 20,
  boxShadow: 'var(--shadow-sm)',
};

const navTitleStyle: CSSProperties = {
  fontSize: 15,
  fontWeight: 800,
  color: 'var(--brand-green)',
  margin: '0 0 10px',
};

const navListStyle: CSSProperties = {
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
};

const navChipStyle: CSSProperties = {
  display: 'inline-block',
  padding: '7px 12px',
  borderRadius: 999,
  border: '1px solid var(--amber)',
  background: 'var(--amber-soft)',
  color: 'var(--brand-green)',
  fontSize: 14,
  fontWeight: 700,
  textDecoration: 'none',
  lineHeight: 1.4,
};

const topicsStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: 'none',
};

const topicChipStyle: CSSProperties = {
  display: 'inline-block',
  padding: '6px 12px',
  borderRadius: 999,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--heading)',
  fontSize: 14,
  fontWeight: 600,
  lineHeight: 1.4,
};

const carriedGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
  gap: 16,
};

const carriedTitleStyle: CSSProperties = {
  fontSize: 16,
  fontWeight: 700,
  color: 'var(--brand-green)',
  margin: '0 0 8px',
};

const carriedListStyle: CSSProperties = {
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'grid',
  gap: 8,
};

const carriedItemStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 8,
  fontSize: 15,
  lineHeight: 1.6,
  color: 'var(--heading)',
};

const stepImageStyle: CSSProperties = {
  display: 'block',
  maxWidth: '100%',
  width: 640,
  marginTop: 10,
  border: '1px solid var(--line)',
  borderRadius: 12,
};

/** How-to screenshot caption (6 Dec 2026, csv-viewer gap A):
 *  the counterpart labels its screenshot; the caption is dark
 *  body text (owner 6 Dec 08:08: no faint grey text on tool
 *  pages, contrast ≥ 4.5:1), never var(--muted) at small size. */
const stepImageCaptionStyle: CSSProperties = {
  margin: '6px 0 0',
  fontSize: 14,
  lineHeight: 1.6,
  color: 'var(--heading)',
};

/** Normalise a how-to image entry: a plain path, or a path with
 *  a bilingual caption. */
function howToImageSrc(image: HowToImage): string {
  return typeof image === 'string' ? image : image.src;
}

function howToImageCaption(image: HowToImage, bn: boolean): string | undefined {
  if (typeof image === 'string') return undefined;
  return bn ? image.captionBn : image.captionEn;
}

/** "On this page" jump navigation (6 Dec 2026, owner video
 *  gap-fix): anchor chips to the sections below. Only sections
 *  that actually render get a chip. */
export function ToolPageNav({
  meta,
}: {
  meta: FullToolMeta;
}) {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const items: { id: string; label: string }[] = [
    { id: 'about', label: t({ bn: 'এই টুলটি সম্পর্কে', en: 'About this tool' }) },
  ];
  if (bn ? meta.whatItDoesBn : meta.whatItDoesEn) {
    items.push({ id: 'what-it-does', label: t({ bn: 'এটি কী করে?', en: 'What does it do?' }) });
  }
  if ((bn ? meta.carriedOverKeptBn : meta.carriedOverKeptEn) || (bn ? meta.carriedOverLostBn : meta.carriedOverLostEn)) {
    items.push({ id: 'carried-over', label: t({ bn: 'কী থাকে, কী থাকে না', en: 'What carries over' }) });
  }
  items.push({ id: 'why-browser', label: t({ bn: 'ব্রাউজারেই কেন?', en: 'Why in the browser?' }) });
  items.push({ id: 'how-to', label: t({ bn: 'ধাপে ধাপে', en: 'How to, step by step' }) });
  if ((meta.faqs ?? []).length > 0) {
    items.push({ id: 'faq', label: t({ bn: 'প্রশ্নোত্তর', en: 'FAQ' }) });
  }
  if (meta.relatedSlugs.length > 0) {
    items.push({ id: 'related-tools', label: t({ bn: 'সম্পর্কিত টুলস', en: 'Related tools' }) });
  }
  const guides = (meta.guideSlugs ?? [])
    .map((slug) => PUBLIC_GUIDE_META.find((g) => g.slug === slug))
    .filter(Boolean);
  if (guides.length > 0) {
    items.push({ id: 'guides', label: t({ bn: 'সম্পর্কিত গাইড', en: 'Related guides' }) });
  }
  return (
    <nav aria-label={t({ bn: 'এই পাতায়', en: 'On this page' })} style={navStyle}>
      <p style={navTitleStyle}>{t({ bn: 'এই পাতায়', en: 'On this page' })}</p>
      <ul style={navListStyle}>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} style={navChipStyle}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Below-the-fold sections for a tool page: About, What does it
 *  do, Why in the browser, How to (step by step), FAQ (questions
 *  as headings, answers as visible text — never a collapsed
 *  accordion), then the "long version" line linking to the guides
 *  hub. Rendered by ToolsDetailPage below the tool UI. Guide cards
 *  live in ToolGuideCards (rendered after Related tools, per the
 *  page order); the global footer already carries the site's link
 *  columns, so no tool-page footer block is rendered here. */
export function ToolPageSections({
  meta,
  kind,
}: {
  meta: FullToolMeta;
  kind: 'file' | 'form';
}) {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';

  const about = bn
    ? meta.aboutBn ?? meta.descriptionBn
    : meta.aboutEn ?? meta.descriptionEn;
  const whatItDoes = bn ? meta.whatItDoesBn : meta.whatItDoesEn;
  const howTo =
    (bn ? meta.howToStepsBn : meta.howToStepsEn) ??
    fallbackHowToSteps(kind, lang);
  const faqs: ToolFaq[] = meta.faqs ?? [];
  // Per-tool why bullets when the tool has them (mirrored from
  // its reference page); otherwise the universal bullets.
  const why = NETWORK_TOOL_SLUGS.has(meta.slug)
    ? whyInBrowserBullets(lang, meta.slug)
    : (bn ? meta.whyBn : meta.whyEn) ?? whyInBrowserBullets(lang, meta.slug);
  const topics = bn ? meta.topicsBn : meta.topicsEn;
  const kept = bn ? meta.carriedOverKeptBn : meta.carriedOverKeptEn;
  const lost = bn ? meta.carriedOverLostBn : meta.carriedOverLostEn;
  const images = meta.howToImages ?? [];

  return (
    <>
      <ToolPageNav meta={meta} />

      {topics && topics.length > 0 ? (
        <Section
          id="topics"
          title={t({ bn: 'আলোচ্য বিষয়', en: 'Topics covered' })}
        >
          <ul style={topicsStyle}>
            {topics.map((topic) => (
              <li key={topic} style={topicChipStyle}>
                {topic}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section
        id="about"
        title={t({ bn: 'এই টুলটি সম্পর্কে', en: 'About this tool' })}
      >
        <p style={sectionTextStyle}>{about}</p>
      </Section>

      {whatItDoes ? (
        <Section
          id="what-it-does"
          title={t({ bn: 'এটি কী করে?', en: 'What does it do?' })}
        >
          <p style={sectionTextStyle}>{whatItDoes}</p>
        </Section>
      ) : null}

      {kept || lost ? (
        <Section
          id="carried-over"
          title={t({ bn: 'কী থাকে আর কী থাকে না', en: 'What is carried over and what is not' })}
        >
          <div style={carriedGridStyle}>
            {kept && kept.length > 0 ? (
              <div>
                <h3 style={carriedTitleStyle}>
                  {t({ bn: 'যা থাকে', en: 'What carries over' })}
                </h3>
                <ul style={carriedListStyle}>
                  {kept.map((item) => (
                    <li key={item} style={carriedItemStyle}>
                      <span aria-hidden="true" style={whyTickStyle}>
                        ✓
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {lost && lost.length > 0 ? (
              <div>
                <h3 style={carriedTitleStyle}>
                  {t({ bn: 'যা থাকে না', en: 'What does not carry over' })}
                </h3>
                <ul style={carriedListStyle}>
                  {lost.map((item) => (
                    <li key={item} style={carriedItemStyle}>
                      <span
                        aria-hidden="true"
                        style={{ ...whyTickStyle, background: 'var(--amber-soft)', color: '#b3261e' }}
                      >
                        ✗
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </Section>
      ) : null}

      <Section
        id="why-browser"
        title={t({ bn: 'ব্রাউজারেই কেন করবেন?', en: 'Why do it in the browser?' })}
      >
        <ul style={whyListStyle}>
          {why.map((reason) => (
            <li key={reason} style={whyItemStyle}>
              <span aria-hidden="true" style={whyTickStyle}>
                ✓
              </span>
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="how-to"
        title={t({ bn: 'ধাপে ধাপে কীভাবে করবেন', en: 'How to do it, step by step' })}
      >
        <ol style={howListStyle}>
          {howTo.map((step, i) => (
            <li key={`${i}-${step}`} style={howItemStyle}>
              <span style={stepNumStyle} aria-hidden="true">
                {i + 1}
              </span>
              <span style={{ paddingTop: 4, minWidth: 0 }}>
                {step}
                {images[i] ? (
                  <>
                    <img
                      src={howToImageSrc(images[i])}
                      alt={step}
                      loading="lazy"
                      style={stepImageStyle}
                    />
                    {howToImageCaption(images[i], bn) ? (
                      <p style={stepImageCaptionStyle}>
                        {howToImageCaption(images[i], bn)}
                      </p>
                    ) : null}
                  </>
                ) : null}
              </span>
            </li>
          ))}
        </ol>
      </Section>

      {faqs.length > 0 ? (
        <Section
          id="faq"
          title={t({ bn: 'প্রায়শই জিজ্ঞাসিত প্রশ্ন', en: 'Frequently asked questions' })}
        >
          <div style={{ display: 'grid', gap: 16 }}>
            {faqs.map((faq) => {
              const q = bn ? faq.qBn : faq.qEn;
              const a = bn ? faq.aBn : faq.aEn;
              return (
                <div key={q}>
                  <h3 style={faqQuestionStyle}>{q}</h3>
                  <p style={faqAnswerStyle}>{a}</p>
                </div>
              );
            })}
          </div>
        </Section>
      ) : null}

      <p style={guidesLineStyle}>
        {t({ bn: 'দীর্ঘ সংস্করণ খুঁজছেন? ', en: 'Looking for the long version? ' })}
        <a href={langUrl('/guides', lang)}>
          {t({ bn: 'গাইডগুলো প্রতিটি কাজ বিস্তারিতভাবে বোঝায়।', en: 'The guides cover each of these jobs in depth.' })}
        </a>
      </p>
    </>
  );
}

/** Guide cards — ONLY where a real matching Eduvelto public guide
 *  exists (meta.guideSlugs, looked up in PUBLIC_GUIDE_META). No
 *  match → renders nothing. Cards link to /guides/<slug>.
 *  At most 4 cards (6 Dec 2026, owner video gap-fix). */
export function ToolGuideCards({ meta }: { meta: FullToolMeta }) {
  const { t, lang } = useLanguage();
  const guides = (meta.guideSlugs ?? [])
    .map((slug) => PUBLIC_GUIDE_META.find((g) => g.slug === slug))
    .filter((g): g is (typeof PUBLIC_GUIDE_META)[number] => Boolean(g))
    .slice(0, 4);
  if (guides.length === 0) return null;
  return (
    <section id="guides" style={{ ...sectionCardStyle, scrollMarginTop: 12 }}>
      <h2 style={sectionTitleStyle}>
        {t({ bn: 'সম্পর্কিত গাইড', en: 'Related guides' })}
      </h2>
      <div aria-hidden="true" style={sectionBarStyle} />
      <div style={guideGridStyle}>
        {guides.map((guide) => {
          const title = lang === 'bn' ? guide.titleBn : guide.titleEn;
          const desc =
            lang === 'bn' ? guide.descriptionBn : guide.descriptionEn;
          return (
            <a
              key={guide.slug}
              href={langUrl(guide.path, lang)}
              style={guideCardStyle}
            >
              <strong style={{ display: 'block', fontSize: 16, lineHeight: 1.5 }}>
                {title}
              </strong>
              {desc ? (
                <span
                  style={{ display: 'block', color: 'var(--heading)', fontSize: 14, lineHeight: 1.6, marginTop: 8 }}
                >
                  {desc}
                </span>
              ) : null}
              <span
                style={{ display: 'block', color: 'var(--brand-green)', fontSize: 14, fontWeight: 700, marginTop: 10 }}
              >
                {t({ bn: 'গাইডটি পড়ুন →', en: 'Read the guide →' })}
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
