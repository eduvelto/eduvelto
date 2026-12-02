// GENERATED FILE — do not edit by hand. Emitted by scripts/generate-tools.mjs
// from src/lib/tools/specs/*. Re-run the generator to regenerate.
// Guards: every spec is registered in TOOLS_META with matching copy,
// every spec's example computes to its expected headline, and every
// generated slug maps to a known icon.
import { describe, expect, it } from 'vitest';
import { GENERATED_TOOL_SPECS, generatedToolBySlug } from '../../tools/specs/index';
import { TOOLS_META, toolBySlug } from '../../toolsMeta';
import { TOOL_ICON_BY_SLUG, TOOL_ICON_NAMES } from '../../../components/ToolIcon';

describe('generated tools (tools-generator)', () => {
  it('registers every spec in TOOLS_META with matching copy', () => {
    for (const spec of GENERATED_TOOL_SPECS) {
      const meta = toolBySlug(spec.slug);
      expect(meta, spec.slug).toBeDefined();
      expect(meta?.category).toBe(spec.category);
      expect(meta?.titleBn).toBe(spec.titleBn);
      expect(meta?.titleEn).toBe(spec.titleEn);
      expect(meta?.descriptionBn).toBe(spec.descriptionBn);
      expect(meta?.descriptionEn).toBe(spec.descriptionEn);
      expect(meta?.crumbBn).toBe(spec.crumbBn);
      expect(meta?.crumbEn).toBe(spec.crumbEn);
      expect(meta?.relatedSlugs).toEqual(spec.relatedSlugs);
    }
  });

  it('has no generated slug colliding with a handwritten tool', () => {
    const slugs = TOOLS_META.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('maps every generated slug to a known icon', () => {
    for (const spec of GENERATED_TOOL_SPECS) {
      expect(TOOL_ICON_BY_SLUG[spec.slug], spec.slug).toBe(spec.icon);
      expect(TOOL_ICON_NAMES).toContain(spec.icon);
    }
  });

  it.each(GENERATED_TOOL_SPECS.map((s) => [s.slug]))(
    'example computes to the expected headline for %s',
    (slug) => {
      const spec = generatedToolBySlug(slug);
      expect(spec).toBeDefined();
      const result = spec!.compute(spec!.example.inputs);
      expect(result.ok).toBe(true);
      if (result.ok) expect(result.headline).toBe(spec!.example.headline);
    },
  );

  it('every spec has a source note and keywords', () => {
    for (const spec of GENERATED_TOOL_SPECS) {
      expect(spec.sourceNote.bn.trim().length).toBeGreaterThan(0);
      expect(spec.sourceNote.en.trim().length).toBeGreaterThan(0);
      expect(spec.keywords.length).toBeGreaterThan(0);
      expect(spec.fields.length).toBeGreaterThan(0);
    }
  });
});
