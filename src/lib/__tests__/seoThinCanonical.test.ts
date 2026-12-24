// SEO/thin canonical lane (24 Dec 2026).
//
// Thin half: measured by source content words (detail sections +
// structured guide + meta title/description, excluding shell
// fallback, tool UI labels, nav and related cards), these 12
// indexable, sitemap-listed tool pages were the next thinnest after
// lane4/lane4b's 24 — guide sections only, no detail record, at
// 217-248 words in their thinner language. Each now has a
// UI-checked detail record (decision notes, a second worked
// example, pitfalls, 3 new FAQs, internal-link pointers)
// complementing its guide. Floors pinned: detail core 270+ words
// and total source content 470+ words in BOTH languages. The
// keyword-density guide's "10 most frequent words" is corrected to
// the 8 the UI shows, and the pythagorean guide's how-to now
// matches the missing-side selector.
//
// Canonical half: GSC reported a Google-selected canonical
// differing from the declared one for periodic-table,
// quiz-stopwatch-timer, random-name-picker,
// simple-interest-calculator and sleep-cycle-calculator. Audit
// (24 Dec 2026) found no generation defect: resolveRouteSeo emits
// a self-canonical per language, hreflang is the reciprocal bn/en
// pair with x-default -> en, the sitemap lists both locales as
// <loc> with the same alternate set, internal links to bn/en are
// symmetric, and removed locales 301 in one hop to the English
// equivalent. The likely cause is stale crawl state from before
// the 21 Dec sitemap both-loc change and the 22 Dec bn/en-only
// switch. These tests pin the correct signals so a regression
// cannot silently reintroduce a wrong canonical.
import { describe, expect, it } from 'vitest';
import { TOOL_DETAILS, type ToolDetails } from '../toolsMetaDetails';
import { TOOLS_META } from '../toolsMeta';
import { toolGuideSectionsBySlug } from '../toolsGuides';
import { resolveRouteSeo } from '../seo';
import {
  REMOVED_LANGS,
  hreflangUrlsForPage,
  langsForBarePath,
  legacyRedirectTarget,
  removedLangRedirectTarget,
} from '../langRouting';

const TREATED = [
  'cgpa-to-percentage-converter',
  'pythagorean-theorem-calculator',
  'probability-calculator',
  'small-text-generator',
  'keyword-density-checker',
  'lesson-plan-maker',
  'apr-calculator',
  'pace-speed-calculator',
  'pomodoro-timer',
  'latex-to-image',
  'income-tax-calculator',
  'sleep-cycle-calculator',
];

const GSC_CANONICAL = [
  'periodic-table',
  'quiz-stopwatch-timer',
  'random-name-picker',
  'simple-interest-calculator',
  'sleep-cycle-calculator',
];

function words(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function detailWords(d: ToolDetails, lang: 'bn' | 'en'): number {
  const parts = lang === 'bn'
    ? [d.aboutBn ?? '', d.whatItDoesBn ?? '', ...(d.howToStepsBn ?? []), ...(d.whyBn ?? []),
       ...(d.faqs ?? []).flatMap((f) => [f.qBn, f.aBn])]
    : [d.aboutEn ?? '', d.whatItDoesEn ?? '', ...(d.howToStepsEn ?? []), ...(d.whyEn ?? []),
       ...(d.faqs ?? []).flatMap((f) => [f.qEn, f.aEn])];
  return words(parts.join(' '));
}

function guideWords(slug: string, lang: 'bn' | 'en'): number {
  const sections = toolGuideSectionsBySlug(slug);
  if (!sections) return 0;
  const c = sections[lang];
  return words([c.title, c.intro, ...c.howTo, c.formula, c.example,
    ...c.faq.flatMap((f) => [f.q, f.a])].join(' '));
}

describe('seo thin canonical lane detail floors', () => {
  it('every treated tool clears the detail and total floors in both languages', () => {
    const slugs = new Set(TOOLS_META.map((t) => t.slug));
    for (const slug of TREATED) {
      const details = TOOL_DETAILS[slug];
      const meta = TOOLS_META.find((t) => t.slug === slug);
      expect(details, slug).toBeDefined();
      expect(meta, slug).toBeDefined();
      for (const lang of ['bn', 'en'] as const) {
        const core = detailWords(details, lang);
        const metaWords = words(lang === 'bn'
          ? `${meta!.titleBn} ${meta!.descriptionBn}`
          : `${meta!.titleEn} ${meta!.descriptionEn}`);
        const total = core + guideWords(slug, lang) + metaWords;
        expect(core, `${slug} ${lang} detail words (${core})`).toBeGreaterThanOrEqual(270);
        expect(total, `${slug} ${lang} total words (${total})`).toBeGreaterThanOrEqual(470);
      }
      expect(details.faqs?.length ?? 0, `${slug} faq count`).toBeGreaterThanOrEqual(3);
      const questions = (details.faqs ?? []).map((f) => f.qEn);
      expect(new Set(questions).size, `${slug} duplicate faq`).toBe(questions.length);
      const guideQuestions = new Set(
        (toolGuideSectionsBySlug(slug)?.en.faq ?? []).map((f) => f.q),
      );
      for (const q of questions) {
        expect(guideQuestions.has(q), `${slug} faq repeats guide: ${q}`).toBe(false);
      }
      expect(meta!.relatedSlugs.length, `${slug} related count`).toBe(3);
      for (const related of meta!.relatedSlugs) {
        expect(slugs.has(related), `${slug} related ${related}`).toBe(true);
        expect(related, `${slug} self-related`).not.toBe(slug);
      }
      const copy = JSON.stringify(details);
      expect(copy, `${slug} browser claim`).not.toMatch(
        /in your browser|never leaves|no upload|ব্রাউজারেই|আপলোড হয় না/i,
      );
    }
  });

  it('keyword-density and pythagorean guides match the real UI', () => {
    const kd = toolGuideSectionsBySlug('keyword-density-checker');
    expect(kd).toBeDefined();
    expect(JSON.stringify(kd)).not.toMatch(/10 most frequent|১০টি শব্দ/);
    expect(kd!.en.intro).toContain('8 most frequent words');
    const py = toolGuideSectionsBySlug('pythagorean-theorem-calculator');
    expect(py).toBeDefined();
    expect(JSON.stringify(py)).not.toMatch(/Leave the unknown side blank|Press calculate/);
    expect(py!.en.howTo[0]).toContain('Choose which side is missing');
  });
});

describe('GSC wrong-canonical pages: declared signals are correct', () => {
  it('each page self-canonicalises in bn and en with no noindex', () => {
    for (const slug of GSC_CANONICAL) {
      for (const lang of ['bn', 'en'] as const) {
        const seo = resolveRouteSeo(`/tools/${slug}`, lang);
        expect(seo, `${slug} ${lang}`).not.toBeNull();
        expect(seo!.canonical, `${slug} ${lang} canonical`)
          .toBe(`https://eduvelto.com/${lang}/tools/${slug}`);
        expect(seo!.robots ?? '', `${slug} ${lang} robots`).not.toContain('noindex');
      }
    }
  });

  it('hreflang is the reciprocal bn/en pair with x-default -> en', () => {
    for (const slug of GSC_CANONICAL) {
      const bare = `/tools/${slug}`;
      expect([...langsForBarePath(bare)], slug).toEqual(['bn', 'en']);
      for (const lang of ['bn', 'en'] as const) {
        const h = hreflangUrlsForPage(bare, lang);
        expect(h.bn, `${slug} hreflang bn`).toBe(`https://eduvelto.com/bn${bare}`);
        expect(h.en, `${slug} hreflang en`).toBe(`https://eduvelto.com/en${bare}`);
        expect(h.xDefault, `${slug} hreflang x-default`).toBe(`https://eduvelto.com/en${bare}`);
        for (const removed of REMOVED_LANGS) {
          expect(removed in h, `${slug} hreflang ${removed}`).toBe(false);
        }
      }
    }
  });

  it('removed locales and the bare URL redirect in one hop to a final URL', () => {
    for (const slug of GSC_CANONICAL) {
      for (const removed of REMOVED_LANGS) {
        const target = removedLangRedirectTarget(`/${removed}/tools/${slug}`);
        expect(target, `${removed} ${slug}`).toBe(`/en/tools/${slug}`);
        // Single hop: the target itself needs no further redirect.
        expect(removedLangRedirectTarget(target!), `${removed} ${slug} second hop`).toBeNull();
        expect(legacyRedirectTarget(target!, 'en'), `${removed} ${slug} legacy hop`).toBeNull();
      }
      // Bare /tools/<slug> lands directly on the lang-prefixed page.
      expect(legacyRedirectTarget(`/tools/${slug}`, 'en'), `bare ${slug}`)
        .toBe(`/en/tools/${slug}`);
      expect(legacyRedirectTarget(`/tools/${slug}`, 'bn'), `bare bn ${slug}`)
        .toBe(`/bn/tools/${slug}`);
    }
  });

  it('sitemap generation lists both locales as loc with the same alternates', async () => {
    const prerender = await import('../../../scripts/prerender.mjs');
    for (const slug of GSC_CANONICAL) {
      const bare = `/tools/${slug}`;
      expect(prerender.indexableLangsForPath(bare), slug).toEqual(['bn', 'en']);
      const entry: { loc: string } & Record<string, string> = {
        loc: prerender.canonicalUrl(bare, 'bn'),
      };
      for (const l of prerender.indexableLangsForPath(bare)) {
        entry[l] = prerender.canonicalUrl(bare, l);
      }
      const xml = prerender.buildSitemapXml([entry]);
      expect(xml, `${slug} bn loc`).toContain(`<loc>https://eduvelto.com/bn${bare}</loc>`);
      expect(xml, `${slug} en loc`).toContain(`<loc>https://eduvelto.com/en${bare}</loc>`);
      expect(xml, `${slug} bn alternate`)
        .toContain(`hreflang="bn" href="https://eduvelto.com/bn${bare}"`);
      expect(xml, `${slug} en alternate`)
        .toContain(`hreflang="en" href="https://eduvelto.com/en${bare}"`);
      expect(xml, `${slug} x-default`)
        .toContain(`hreflang="x-default" href="https://eduvelto.com/en${bare}"`);
      for (const removed of REMOVED_LANGS) {
        expect(xml, `${slug} sitemap ${removed}`).not.toContain(`hreflang="${removed}"`);
      }
    }
  });
});
