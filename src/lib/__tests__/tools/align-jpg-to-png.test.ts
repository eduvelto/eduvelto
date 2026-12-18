// Eduvelto — jpg-to-png content-alignment tests (6 Dec 2026).
// Asserts the aligned meta from
// render-check-2026-12-05-printxpdf-build/align-jpg-to-png.md
// (counterpart: printxpdf.com/tools/jpg-to-png). These tests FAIL
// until the coordinator applies the fragment to toolsMeta.ts.
// Counts refreshed 18 Dec 2026 (phase2 fix5): the 16 Dec sweep
// removed the browser/no-upload why bullet + upload FAQ from
// these entries, so why=2 and faqs=2 is the current structure.
import { describe, expect, it } from 'vitest';
import { toolMetaFull } from '../../toolsMetaDetails';

describe('jpg-to-png aligned meta', () => {
  const meta = toolMetaFull('jpg-to-png');

  it('exists with short answer + split what-it-does', () => {
    expect(meta).toBeDefined();
    expect(meta?.aboutBn).toContain('PNG ফাইলে রূপান্তর করুন');
    expect(meta?.aboutEn).toContain('Convert JPG or JPEG photos into PNG');
    expect(meta?.whatItDoesBn).toContain('JPG — আপনার কাছে থাকা ফাইল');
    expect(meta?.whatItDoesBn).toContain('PNG — আপনার দরকারি ফাইল');
    expect(meta?.whatItDoesEn).toContain('JPG — the file you already have');
    expect(meta?.whatItDoesEn).toContain('PNG — the file you need');
  });

  it('has 4 mirrored how-to steps and honest why-use bullets', () => {
    expect(meta?.howToStepsBn).toHaveLength(4);
    expect(meta?.howToStepsEn).toHaveLength(4);
    expect(meta?.howToStepsBn?.[3]).toContain('PNG-তে রূপান্তর করুন');
    expect(meta?.whyBn).toHaveLength(2);
    expect(meta?.whyEn).toHaveLength(2);
    expect(meta?.whyBn?.join(' ')).not.toContain('একসাথে অনেক');
  });

  it('has 2 complete mirrored FAQs', () => {
    expect(meta?.faqs).toHaveLength(2);
    for (const faq of meta?.faqs ?? []) {
      expect(faq.qBn.length).toBeGreaterThan(0);
      expect(faq.qEn.length).toBeGreaterThan(0);
      expect(faq.aBn.length).toBeGreaterThan(0);
      expect(faq.aEn.length).toBeGreaterThan(0);
    }
    expect(meta?.faqs?.[0].qEn).toBe('Can I convert more than one JPG file?');
    expect(meta?.faqs?.[0].aBn).toContain('একটি করে ফাইল');
  });

  it('has topics, no guide slugs, and one captioned how-to image', () => {
    expect(meta?.topicsBn).toContain('PNG');
    expect(meta?.topicsEn).toContain('PNG');
    expect(meta?.guideSlugs).toEqual([]);
    expect(meta?.howToImages).toHaveLength(1);
    const image = meta?.howToImages?.[0];
    expect(typeof image).toBe('object');
    if (typeof image === 'object') {
      expect(image.src).toBe('/tool-shots/jpg-to-png-howto.png');
      expect(image.captionBn).toContain('ফাইল লোড করা JPG to PNG');
      expect(image.captionEn).toContain('JPG to PNG with a file loaded');
    }
  });
});
