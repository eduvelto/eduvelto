// SEO/thin lane 4b (24 Dec 2026): measured by source content words
// (detail sections + structured guide + meta title/description,
// excluding shell fallback, tool UI labels, nav and related cards),
// these 12 indexable, sitemap-listed tool pages were the thinnest on
// the site at 211-216 bn / 219-257 en words — guide sections only,
// no detail record. Each now has a UI-checked detail record
// (decision notes, a second worked example, pitfalls, 3 new FAQs,
// internal-link pointers) complementing its guide. Floors pinned:
// detail core 270+ words and total source content 470+ words in
// BOTH languages. The volume guide's copied pressure/grams lines
// are corrected to volume wording.
import { describe, expect, it } from 'vitest';
import { TOOL_DETAILS, type ToolDetails } from '../toolsMetaDetails';
import { TOOLS_META } from '../toolsMeta';
import { toolGuideSectionsBySlug } from '../toolsGuides';

const TREATED = [
  'ovulation-calculator',
  'meta-tag-generator',
  'govt-service-links',
  'data-transfer-speed-converter',
  'business-name-generator',
  'excel-to-csv',
  'area-calculator',
  'volume-converter',
  'calorie-burn-calculator',
  'color-converter',
  'meeting-time-planner',
  'cpm-calculator',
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

describe('seo thin lane4b detail floors', () => {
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
      // Floor, not exact: volume-converter was deepened again on
      // 24 Dec (tools batch b) to 5 FAQs, above this lane's 3.
      expect(details.faqs?.length ?? 0, `${slug} faq count`).toBeGreaterThanOrEqual(3);
      const questions = (details.faqs ?? []).map((f) => f.qEn);
      expect(new Set(questions).size, `${slug} duplicate faq`).toBe(questions.length);
      // New FAQs must not repeat the structured guide's questions.
      const guideQuestions = new Set(
        (toolGuideSectionsBySlug(slug)?.en.faq ?? []).map((f) => f.q),
      );
      for (const q of questions) {
        expect(guideQuestions.has(q), `${slug} faq repeats guide: ${q}`).toBe(false);
      }
      // Related-tool internal links resolve and never point at itself.
      expect(meta!.relatedSlugs.length, `${slug} related count`).toBe(3);
      for (const related of meta!.relatedSlugs) {
        expect(slugs.has(related), `${slug} related ${related}`).toBe(true);
        expect(related, `${slug} self-related`).not.toBe(slug);
      }
      // No browser-processing / no-upload claims in the new copy.
      const copy = JSON.stringify(details);
      expect(copy, `${slug} browser claim`).not.toMatch(
        /in your browser|never leaves|no upload|ব্রাউজারেই|আপলোড হয় না/i,
      );
    }
  });

  it('volume guide no longer carries copied pressure/grams wording', () => {
    const sections = toolGuideSectionsBySlug('volume-converter');
    expect(sections).toBeDefined();
    const copy = JSON.stringify(sections);
    expect(copy).not.toMatch(/negative pressure|ঋণাত্মক চাপ|grams are involved|গ্রাম জড়িত/);
    expect(sections!.en.faq.some((f) => f.q.includes('negative volume'))).toBe(true);
  });
});
