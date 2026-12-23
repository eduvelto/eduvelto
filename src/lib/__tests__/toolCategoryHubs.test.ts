// Tool category hubs (17 Dec 2026): registry parity, SEO,
// breadcrumb, prerender/sitemap wiring and copy rules.
import { describe, expect, it } from 'vitest';
import { TOOLS_META, TOOL_CATEGORY_META, toolBySlug } from '../toolsMeta';
import {
  TOOL_CATEGORY_HUBS,
  toolCategoryHubBySlug,
  toolCategoryHubForCategory,
} from '../toolCategoryHubs';
import {
  TOOL_CATEGORY_HUB_SLUGS,
  TOOL_CATEGORY_HUB_SLUG,
  TOOL_CATEGORY_HUB_TITLES,
} from '../toolCategoryHubSlugs';
import { resolveRouteSeo } from '../seo';
import { isKnownRoute } from '../../../functions/[[path]].js';
import { PRERENDER_STATIC_PATHS } from '../../../scripts/prerender.mjs';

const BANNED = [
  'ব্রাউজারেই হয়',
  'ফাইল আপলোড হয় না',
  'কিছুই আপলোড হয় না',
  'সার্ভারে পাঠানো হয় না',
  'কোনো তথ্য সংরক্ষণ হয় না',
  'nothing leaves your browser',
  'no number is sent to a server',
  'processed on your device',
];

describe('tool category hubs', () => {
  it('one hub per category, calc grouped with utility, no slug collisions', () => {
    const covered = TOOL_CATEGORY_HUBS.flatMap((h) => h.categories);
    expect([...covered].sort()).toEqual(
      TOOL_CATEGORY_META.map((c) => c.key).sort(),
    );
    expect(new Set(covered).size).toBe(covered.length);
    const toolSlugs = new Set(TOOLS_META.map((t) => t.slug));
    for (const hub of TOOL_CATEGORY_HUBS) {
      expect(toolSlugs.has(hub.slug), hub.slug).toBe(false);
      expect(TOOL_CATEGORY_HUB_SLUGS).toContain(hub.slug);
      for (const category of hub.categories) {
        expect(TOOL_CATEGORY_HUB_SLUG[category]).toBe(hub.slug);
        expect(toolCategoryHubForCategory(category)?.slug).toBe(hub.slug);
      }
      // Title parity between the light slug map and the hub copy.
      expect(TOOL_CATEGORY_HUB_TITLES[hub.slug]).toEqual({
        bn: hub.titleBn,
        en: hub.titleEn,
      });
    }
    expect(toolCategoryHubBySlug('daily-life-tools')?.categories).toEqual([
      'utility',
      'calc',
    ]);
  });

  it('every hub has distinct copy, real featured tools in-category, tips and FAQ', () => {
    const intros = new Set<string>();
    for (const hub of TOOL_CATEGORY_HUBS) {
      expect(hub.introBn.length, hub.slug).toBeGreaterThan(80);
      expect(hub.introEn.length, hub.slug).toBeGreaterThan(80);
      expect(intros.has(hub.introEn), hub.slug).toBe(false);
      intros.add(hub.introEn);
      expect(hub.tasks.length, hub.slug).toBeGreaterThanOrEqual(4);
      for (const task of hub.tasks) {
        const tool = toolBySlug(task.slug);
        expect(tool, `${hub.slug}:${task.slug}`).toBeDefined();
        expect(hub.categories, `${hub.slug}:${task.slug}`).toContain(
          tool!.category,
        );
        expect(task.noteBn.length).toBeGreaterThan(10);
        expect(task.noteEn.length).toBeGreaterThan(10);
      }
      expect(hub.tipsBn.length).toBe(hub.tipsEn.length);
      expect(hub.tipsBn.length).toBeGreaterThanOrEqual(3);
      expect(hub.faq.length).toBeGreaterThanOrEqual(2);
      const copy = JSON.stringify(hub).toLowerCase();
      for (const banned of BANNED) {
        expect(copy, `${hub.slug} contains banned claim`).not.toContain(
          banned.toLowerCase(),
        );
      }
    }
  });

  it('SEO resolves bn/en with sane lengths, CollectionPage and breadcrumb', () => {
    for (const hub of TOOL_CATEGORY_HUBS) {
      for (const lang of ['bn', 'en'] as const) {
        const seo = resolveRouteSeo(`/tools/${hub.slug}`, lang)!;
        expect(seo, `${hub.slug}:${lang}`).not.toBeNull();
        expect(seo.title.length, `${hub.slug}:${lang} title`).toBeLessThanOrEqual(70);
        expect(seo.description.length, `${hub.slug}:${lang} desc`).toBeGreaterThan(40);
        expect(seo.description.length, `${hub.slug}:${lang} desc`).toBeLessThanOrEqual(175);
        expect(seo.canonical).toBe(`https://eduvelto.com/${lang}/tools/${hub.slug}`);
        expect(seo.robots).toBeUndefined();
        const types = (seo.jsonLd as Array<Record<string, unknown>>).map(
          (o) => o['@type'],
        );
        expect(types).toContain('CollectionPage');
        expect(types).toContain('BreadcrumbList');
        const crumbs = (
          seo.jsonLd as Array<Record<string, unknown>>
        ).find((o) => o['@type'] === 'BreadcrumbList')!;
        const items = crumbs.itemListElement as Array<Record<string, unknown>>;
        expect(items.map((i) => i.item)).toEqual([
          `https://eduvelto.com/${lang}`, // home crumb: no trailing slash (23 Dec 2026 bundle)
          `https://eduvelto.com/${lang}/tools`,
          `https://eduvelto.com/${lang}/tools/${hub.slug}`,
        ]);
      }
      expect(isKnownRoute(`/bn/tools/${hub.slug}`)).toBe(true);
      expect(isKnownRoute(`/en/tools/${hub.slug}`)).toBe(true);
      expect(PRERENDER_STATIC_PATHS).toContain(`/tools/${hub.slug}`);
    }
  });

  it('tool breadcrumb goes Tools → category hub → tool with real URLs', () => {
    for (const slug of ['pdf-merger', 'bmi-calculator', 'add-days-to-date']) {
      const seo = resolveRouteSeo(`/tools/${slug}`, 'en')!;
      const crumbs = (seo.jsonLd as Array<Record<string, unknown>>).find(
        (o) => o['@type'] === 'BreadcrumbList',
      )!;
      const items = crumbs.itemListElement as Array<Record<string, unknown>>;
      const tool = toolBySlug(slug)!;
      const hub = toolCategoryHubForCategory(tool.category)!;
      expect(items.map((i) => i.item)).toEqual([
        'https://eduvelto.com/en', // home crumb: no trailing slash (23 Dec 2026 bundle)
        'https://eduvelto.com/en/tools',
        `https://eduvelto.com/en/tools/${hub.slug}`,
        `https://eduvelto.com/en/tools/${slug}`,
      ]);
      expect(items[2].name).toBe(hub.titleEn);
    }
  });
});
