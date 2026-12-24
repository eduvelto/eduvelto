// Eduvelto — svg-to-jpg content-alignment tests (6 Dec 2026).
// Asserts the aligned meta from
// render-check-2026-12-05-printxpdf-build/align-svg-to-jpg.md
// (counterpart: printxpdf.com/tools/svg-to-jpg). These tests FAIL
// until the coordinator applies the fragment to toolsMeta.ts.
// Counts refreshed 18 Dec 2026 (phase2 fix5): the 16 Dec sweep
// removed the browser/no-upload why bullet + upload FAQ from
// these entries, so why=2 and faqs=2 is the current structure.
import { describe, expect, it } from 'vitest';
import { toolMetaFull } from '../../toolsMetaDetails';

describe('svg-to-jpg aligned meta', () => {
  const meta = toolMetaFull('svg-to-jpg');

  it('exists with short answer + split what-it-does', () => {
    expect(meta).toBeDefined();
    expect(meta?.aboutBn).toContain('SVG লোগো বা আঁকা ছবিকে JPG-তে');
    expect(meta?.aboutEn).toContain('Convert an SVG logo or drawing into a JPG');
    expect(meta?.whatItDoesBn).toContain('SVG — আপনার কাছে থাকা ফাইল');
    expect(meta?.whatItDoesBn).toContain('JPG — আপনার দরকারি ফাইল');
    expect(meta?.whatItDoesEn).toContain('SVG — the file you already have');
    expect(meta?.whatItDoesEn).toContain('JPG — the file you need');
  });

  it('has 4 mirrored how-to steps and honest why-use bullets', () => {
    expect(meta?.howToStepsBn).toHaveLength(4);
    expect(meta?.howToStepsEn).toHaveLength(4);
    expect(meta?.howToStepsBn?.[2]).toContain('রাস্টার সাইজ');
    expect(meta?.howToStepsBn?.[3]).toContain('JPG বানান');
    expect(meta?.whyBn).toHaveLength(2);
    expect(meta?.whyEn).toHaveLength(2);
    expect(meta?.whyBn?.join(' ')).not.toContain('একসাথে অনেক');
  });

  it('has 5 complete mirrored FAQs', () => {
    expect(meta?.faqs).toHaveLength(5);
    for (const faq of meta?.faqs ?? []) {
      expect(faq.qBn.length).toBeGreaterThan(0);
      expect(faq.qEn.length).toBeGreaterThan(0);
      expect(faq.aBn.length).toBeGreaterThan(0);
      expect(faq.aEn.length).toBeGreaterThan(0);
    }
    expect(meta?.faqs?.[0].qEn).toBe('Can I convert more than one SVG file?');
    expect(meta?.faqs?.[0].aBn).toContain('একটি করে ফাইল');
    expect(meta?.faqs?.[1].aBn).toContain('সাদা হয়ে যায়');
  });

  it('has topics, no guide slugs, and one captioned how-to image', () => {
    expect(meta?.topicsBn).toContain('লোগো');
    expect(meta?.topicsEn).toContain('Logo');
    expect(meta?.guideSlugs).toEqual([]);
    expect(meta?.howToImages).toHaveLength(1);
    const image = meta?.howToImages?.[0];
    expect(typeof image).toBe('object');
    if (typeof image === 'object') {
      expect(image.src).toBe('/tool-shots/svg-to-jpg-howto.png');
      expect(image.captionBn).toContain('ফাইল লোড করা SVG to JPG');
      expect(image.captionEn).toContain('SVG to JPG with a file loaded');
    }
  });
});
