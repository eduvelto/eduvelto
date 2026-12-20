// Tools metadata (second batch, 27 Nov 2026) — integrity tests.
//
// Guards the TOOLS_META contract in src/lib/toolsMeta.ts: 171 slugs,
// every related slug resolves, no self-references, no duplicates, and
// every entry has non-empty Bangla/English titles and descriptions.
// Also guards the three second-batch Finance/Health guides in
// src/lib/toolsGuides.ts: each guide is 300-400 words in both languages.
import { describe, it, expect } from 'vitest';
import { TOOLS_META } from '../toolsMeta';
import { GENERATED_TOOL_SPECS } from '../tools/specs/index';
import { TOOLS_GUIDES } from '../toolsGuides';
import { toolIconFor, TOOL_ICON_NAMES, TOOL_ICON_BY_SLUG, CATEGORY_ICON } from '../../components/ToolIcon';
import { TOOL_CATEGORY_HUBS } from '../toolCategoryHubs';
import { isKnownRoute } from '../../../functions/[[path]].js';

const ALLOWED_CATEGORIES = new Set([
  'pdf',
  'image',
  'finance',
  'health',
  'education',
  'job',
  'teacher',
  'text',
  'developer',
  'data',
  'design',
  'business',
  'privacy',
  'social',
  'calc',
  'utility',
  'video',
]);

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

describe('TOOLS_META', () => {
  it('has exactly 434 handwritten slugs plus every generated spec', () => {
    // 434 handwritten (3 Dec 2026: 316 + 3 missing world-top tools
    // batch 2 — zip maker, audio converter, daily horoscope — + 18 pi7
    // image tools, 5 Dec 2026 + calendar-maker, 5 Dec 2026 + 10 PDF
    // batch-1 tools, 5 Dec 2026 + 8 PDF batch-2 tools, 6 Dec 2026
    // + 5 step-5 tools + 4 canvas editors, 6 Dec 2026 + 8 final PDF
    // tools (convert trio + edit quintet), 6 Dec 2026 + 8 image tools,
    // 6 Dec 2026 + 9 files tools, 6 Dec 2026 + 6 text tools,
    // 6 Dec 2026 + 7 developer tools, 6 Dec 2026 + 14 data tools,
    // 6 Dec 2026 + 1 design tool (placeholder-image-generator, scope
    // change 6 Dec 2026 — the other 8 design tools are skipped-by-scope)
    // + 16 business/privacy/social/calc tools, 6 Dec 2026 + 5 media
    // tools (audio-trimmer, audio-volume-booster, audio-speed-changer,
    // noise-generator, video-to-gif), 6 Dec 2026
    // + the spec-driven
    // tools from the tools-generator — the count grows with
    // GENERATED_TOOL_SPECS, so a future batch needs no test edit. A dropped
    // handwritten slug still fails here (448 is the handwritten baseline).
    // 8 Dec 2026: +1 testimonial-certificate-maker (school প্রত্যয়নপত্র).
    // 12 Dec 2026: +2 pdf-to-excel, pdf-to-ppt (S12 audit gap).
    // 15 Dec 2026: +1 time-use-calculator (owner order, time test).
    // 16 Dec 2026: +4 new tools batch (mess meal rate, freelance
    // platform fee, IELTS/PTE/TOEFL converter, deadline tracker).
    // 16 Dec 2026 duplicate fix: reverse-text-generator merged into
    // reverse-text (handwritten 455 -> 454); readability calculator
    // spec merged into checker (generated count drops by one too).
    expect(TOOLS_META.length).toBe(455 + GENERATED_TOOL_SPECS.length); // 20 Dec 2026: + caption-maker (owner-ordered Caption Lab MVP)
  });

  it('has no duplicate slugs', () => {
    const slugs = TOOLS_META.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('uses only allowed categories', () => {
    for (const tool of TOOLS_META) {
      expect(ALLOWED_CATEGORIES.has(tool.category)).toBe(true);
    }
  });

  it('gives every tool a non-empty bn/en title and description', () => {
    for (const tool of TOOLS_META) {
      expect(tool.titleBn.trim().length, `${tool.slug} titleBn`).toBeGreaterThan(0);
      expect(tool.titleEn.trim().length, `${tool.slug} titleEn`).toBeGreaterThan(0);
      expect(tool.descriptionBn.trim().length, `${tool.slug} descriptionBn`).toBeGreaterThan(0);
      expect(tool.descriptionEn.trim().length, `${tool.slug} descriptionEn`).toBeGreaterThan(0);
      expect(tool.crumbBn.trim().length, `${tool.slug} crumbBn`).toBeGreaterThan(0);
      expect(tool.crumbEn.trim().length, `${tool.slug} crumbEn`).toBeGreaterThan(0);
    }
  });

  it('gives every tool unique SEO titles/descriptions within Google length limits (27 Nov 2026 SEO pass)', () => {
    // Mirrors seo.ts tool SEO exactly: title `${title} | Eduvelto`,
    // description `${description} — বিনামূল্যের টুল। Eduvelto।` (bn) /
    // `${description} — a free Eduvelto tool.` (en). Titles must fit
    // ~60 chars; descriptions must be >40 (sitemap sweep) and <=160.
    // No competitor names, no "verified" wording, no #1/best claims.
    const BN_DESC_SUFFIX = ' — বিনামূল্যের টুল। Eduvelto।';
    const EN_DESC_SUFFIX = ' — a free Eduvelto tool.';
    const FORBIDDEN = [
      'proshnobanai', 'প্রশ্নবানাই', 'eproshnobank', 'remove.bg',
      'smallpdf', 'ilovepdf', 'যাচাইকৃত', 'verified', 'সেরা', '#1', 'নম্বর ১',
    ];
    const seen = {
      titleBn: new Map<string, string>(),
      titleEn: new Map<string, string>(),
      descriptionBn: new Map<string, string>(),
      descriptionEn: new Map<string, string>(),
    };
    for (const tool of TOOLS_META) {
      const bnTitle = `${tool.titleBn} | Eduvelto`;
      const enTitle = `${tool.titleEn} | Eduvelto`;
      const bnDesc = `${tool.descriptionBn}${BN_DESC_SUFFIX}`;
      const enDesc = `${tool.descriptionEn}${EN_DESC_SUFFIX}`;
      expect(bnTitle.length, `${tool.slug} bn title (${bnTitle})`).toBeLessThanOrEqual(60);
      expect(enTitle.length, `${tool.slug} en title (${enTitle})`).toBeLessThanOrEqual(60);
      expect(bnDesc.length, `${tool.slug} bn desc`).toBeGreaterThan(40);
      expect(bnDesc.length, `${tool.slug} bn desc`).toBeLessThanOrEqual(160);
      expect(enDesc.length, `${tool.slug} en desc`).toBeGreaterThan(40);
      expect(enDesc.length, `${tool.slug} en desc`).toBeLessThanOrEqual(160);
      for (const word of FORBIDDEN) {
        for (const [field, value] of [
          ['titleBn', tool.titleBn], ['titleEn', tool.titleEn],
          ['descriptionBn', tool.descriptionBn], ['descriptionEn', tool.descriptionEn],
        ] as const) {
          expect(value.toLowerCase().includes(word.toLowerCase()), `${tool.slug} ${field} contains "${word}"`).toBe(false);
        }
      }
      for (const [key, value] of [
        ['titleBn', bnTitle], ['titleEn', enTitle],
        ['descriptionBn', bnDesc], ['descriptionEn', enDesc],
      ] as const) {
        const map = seen[key as keyof typeof seen];
        expect(map.has(value), `${key} "${value}" duplicated by ${tool.slug} (first: ${map.get(value)})`).toBe(false);
        map.set(value, tool.slug);
      }
    }
  });

  it('gives every tool exactly 3 related slugs', () => {
    for (const tool of TOOLS_META) {
      expect(tool.relatedSlugs.length, `${tool.slug} relatedSlugs`).toBe(3);
    }
  });

  it('resolves every related slug to a real slug', () => {
    const slugs = new Set(TOOLS_META.map((t) => t.slug));
    for (const tool of TOOLS_META) {
      for (const related of tool.relatedSlugs) {
        expect(slugs.has(related), `${tool.slug} -> ${related}`).toBe(true);
      }
    }
  });

  it('never lists a slug as related to itself', () => {
    for (const tool of TOOLS_META) {
      expect(tool.relatedSlugs, tool.slug).not.toContain(tool.slug);
    }
  });

  it('contains all 35 second-batch slugs', () => {
    const slugs = new Set(TOOLS_META.map((t) => t.slug));
    for (const slug of [
      'tip-calculator',
      'invoice-generator',
      'budget-planner',
      'expense-splitter',
      'break-even-calculator',
      'meeting-time-planner',
      'world-date-converter',
      'meme-generator',
      'exif-viewer-remover',
      'emergency-numbers',
      'govt-service-links',
      'results-hub',
      'dictionary',
      'text-to-speech',
      'notes-todo',
      'tasbih-counter',
      'bkash-nagad-calculator',
      'image-rotate-flip',
      'image-to-base64',
      'image-filter',
      'pdf-password-protector',
      'pdf-page-remover',
      'remove-extra-spaces',
      'speech-to-text',
      'fancy-text-generator',
      'reverse-text',
      'ovulation-calculator',
      'credit-card-validator',
      'roman-numeral-converter',
      'jwt-token-decoder',
      'html-table-generator',
      'youtube-thumbnail-downloader',
      'whatsapp-link-generator',
      'screen-resolution-checker',
      'background-remover',
    ]) {
      expect(slugs.has(slug), slug).toBe(true);
    }
  });
});

describe('tool icons (27 Nov 2026 — picture tiles, never a letter)', () => {
  it('maps every tool slug to a known icon', () => {
    const known = new Set(TOOL_ICON_NAMES);
    for (const tool of TOOLS_META) {
      const icon = toolIconFor(tool.slug, tool.category);
      expect(known.has(icon), `${tool.slug} -> ${icon}`).toBe(true);
    }
  });

  it('has an explicit mapping entry for all 373 slugs (no silent fallback reliance)', () => {
    for (const tool of TOOLS_META) {
      expect(TOOL_ICON_BY_SLUG[tool.slug], tool.slug).toBeDefined();
      expect(TOOL_ICON_NAMES, tool.slug).toContain(TOOL_ICON_BY_SLUG[tool.slug]);
    }
  });

  it('uses every icon at least once (no dead glyphs)', () => {
    const used = new Set(TOOLS_META.map((t) => toolIconFor(t.slug, t.category)));
    for (const name of TOOL_ICON_NAMES) {
      expect(used.has(name), `unused icon: ${name}`).toBe(true);
    }
  });

  it('falls back to the category icon for an unknown slug (never a letter or undefined)', () => {
    for (const category of Object.keys(CATEGORY_ICON) as (keyof typeof CATEGORY_ICON)[]) {
      const icon = toolIconFor('not-a-real-slug', category);
      expect(icon).toBe(CATEGORY_ICON[category]);
      expect(TOOL_ICON_NAMES).toContain(icon);
    }
  });

  it('has no letter or generic placeholder icon in the set', () => {
    for (const name of TOOL_ICON_NAMES) {
      expect(name, name).not.toMatch(/letter|generic|placeholder|initial/i);
    }
  });
});

describe('TOOLS_GUIDES (second batch)', () => {
  // tip-calculator and bkash-nagad-calculator moved to structured guides
  // (TOOL_GUIDE_SECTIONS) on 27 Nov 2026; only ovulation-calculator
  // keeps its prose guide.
  it.each(['ovulation-calculator'])(
    'has a 300-400 word guide in both languages for %s',
    (slug) => {
      const guide = TOOLS_GUIDES[slug];
      expect(guide, slug).toBeDefined();
      const enWords = wordCount(guide.guideEn);
      const bnWords = wordCount(guide.guideBn);
      expect(enWords, `${slug} guideEn (${enWords} words)`).toBeGreaterThanOrEqual(300);
      expect(enWords, `${slug} guideEn (${enWords} words)`).toBeLessThanOrEqual(400);
      expect(bnWords, `${slug} guideBn (${bnWords} words)`).toBeGreaterThanOrEqual(300);
      expect(bnWords, `${slug} guideBn (${bnWords} words)`).toBeLessThanOrEqual(400);
    },
  );
});

describe('toolsMeta performance split (6 Dec 2026)', () => {
  // The heavy page-section fields live in toolsMetaDetails.ts, NOT in
  // the first-paint registry (toolsMeta.ts). These guards stop the
  // ~1 MB of prose from creeping back into the index chunk: a
  // regression here means the homepage bundle grows again.
  const HEAVY_FIELDS = [
    'aboutBn',
    'aboutEn',
    'whatItDoesBn',
    'whatItDoesEn',
    'howToStepsBn',
    'howToStepsEn',
    'whyBn',
    'whyEn',
    'faqs',
    'guideSlugs',
    'topicsBn',
    'topicsEn',
    'carriedOverKeptBn',
    'carriedOverKeptEn',
    'carriedOverLostBn',
    'carriedOverLostEn',
    'howToImages',
  ] as const;

  it('keeps the slim registry free of heavy page-section fields', async () => {
    const { TOOLS_META: slim } = await import('../toolsMeta');
    for (const entry of slim) {
      for (const field of HEAVY_FIELDS) {
        expect(entry, `${entry.slug} must not carry ${field} in toolsMeta.ts`).not.toHaveProperty(field);
      }
    }
  });

  it('every details record resolves to a real tool and carries content', async () => {
    const { TOOL_DETAILS } = await import('../toolsMetaDetails');
    const { TOOLS_META: slim } = await import('../toolsMeta');
    const slugs = new Set(slim.map((t) => t.slug));
    const records = Object.entries(TOOL_DETAILS);
    expect(records.length).toBeGreaterThan(0);
    for (const [slug, details] of records) {
      expect(slugs.has(slug), `TOOL_DETAILS has unknown slug ${slug}`).toBe(true);
      const keys = Object.keys(details).filter((k) =>
        (HEAVY_FIELDS as readonly string[]).includes(k),
      );
      expect(keys.length, `${slug} details record is empty`).toBeGreaterThan(0);
    }
  });

  it('toolMetaFull merges slim + details without losing slim fields', async () => {
    const { toolMetaFull } = await import('../toolsMetaDetails');
    const { TOOLS_META: slim } = await import('../toolsMeta');
    for (const entry of slim) {
      const full = toolMetaFull(entry.slug);
      expect(full).toBeDefined();
      expect(full?.slug).toBe(entry.slug);
      expect(full?.titleBn).toBe(entry.titleBn);
      expect(full?.descriptionEn).toBe(entry.descriptionEn);
      expect(full?.relatedSlugs).toEqual(entry.relatedSlugs);
    }
    // A tool with section content keeps it through the merge.
    expect(toolMetaFull('pdf-merger')?.aboutBn).toContain('PDF');
    expect(toolMetaFull('pdf-merger')?.faqs?.length).toBeGreaterThan(0);
  });
});

describe('Pages Function tools matcher — closed slug set (Phase 3 SEO, 18 Dec 2026)', () => {
  it('every tool + category-hub slug is a known route in bn/en and bare', () => {
    for (const slug of [...TOOLS_META.map((t) => t.slug), ...TOOL_CATEGORY_HUBS.map((h) => h.slug), 'math-calculators']) {
      expect(isKnownRoute(`/bn/tools/${slug}`), slug).toBe(true);
      expect(isKnownRoute(`/en/tools/${slug}`), slug).toBe(true);
      expect(isKnownRoute(`/tools/${slug}`), slug).toBe(true);
    }
    expect(isKnownRoute('/bn/tools')).toBe(true);
    expect(isKnownRoute('/tools')).toBe(true);
  });

  it('an unknown tool slug is NOT a known route (real 404, no soft 404)', () => {
    for (const path of [
      '/bn/tools/not-a-real-tool-xyz',
      '/en/tools/not-a-real-tool-xyz',
      '/es/tools/not-a-real-tool-xyz',
      '/tools/not-a-real-tool-xyz',
      '/bn/tools/pdf-merger/extra',
      '/tools/pdf-merger/extra',
    ]) {
      expect(isKnownRoute(path), path).toBe(false);
    }
  });
});
