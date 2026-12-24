// Eduvelto — heic-to-png content-alignment tests (6 Dec 2026).
// Asserts the aligned meta from
// render-check-2026-12-05-printxpdf-build/align-heic-to-png.md
// (counterpart: printxpdf.com/tools/heic-to-png). These tests FAIL
// until the coordinator applies the fragment to toolsMeta.ts.
// Counts refreshed 18 Dec 2026 (phase2 fix5): the 16 Dec sweep
// removed the browser/no-upload why bullet + upload FAQ from
// these entries, so why=2 and faqs=2 is the current structure.
import { describe, expect, it } from 'vitest';
import { toolMetaFull } from '../../toolsMetaDetails';

describe('heic-to-png aligned meta', () => {
  const meta = toolMetaFull('heic-to-png');

  it('exists with short answer + split what-it-does', () => {
    expect(meta).toBeDefined();
    expect(meta?.aboutBn).toContain('HEIC বা HEIF ছবিকে PNG ফাইলে');
    expect(meta?.aboutEn).toContain('Turn HEIC or HEIF photos from an iPhone into PNG');
    expect(meta?.whatItDoesBn).toContain('HEIC — আপনার কাছে থাকা ফাইল');
    expect(meta?.whatItDoesBn).toContain('PNG — আপনার দরকারি ফাইল');
    expect(meta?.whatItDoesEn).toContain('HEIC — the file you already have');
    expect(meta?.whatItDoesEn).toContain('PNG — the file you need');
  });

  it('has 4 mirrored how-to steps and honest why-use bullets', () => {
    expect(meta?.howToStepsBn).toHaveLength(4);
    expect(meta?.howToStepsEn).toHaveLength(4);
    expect(meta?.howToStepsBn?.[0]).toContain('.heic');
    expect(meta?.howToStepsBn?.[3]).toContain('PNG-তে রূপান্তর করুন');
    expect(meta?.whyBn).toHaveLength(3);
    expect(meta?.whyEn).toHaveLength(3);
    expect(meta?.whyBn?.join(' ')).not.toContain('একসাথে অনেক');
  });

  it('has 4 complete mirrored FAQs', () => {
    expect(meta?.faqs).toHaveLength(4);
    for (const faq of meta?.faqs ?? []) {
      expect(faq.qBn.length).toBeGreaterThan(0);
      expect(faq.qEn.length).toBeGreaterThan(0);
      expect(faq.aBn.length).toBeGreaterThan(0);
      expect(faq.aEn.length).toBeGreaterThan(0);
    }
    expect(meta?.faqs?.[0].qEn).toBe('Can I convert more than one HEIC file?');
    expect(meta?.faqs?.[0].aBn).toContain('একটি করে ফাইল');
    expect(meta?.faqs?.[1].aBn).toContain('স্বচ্ছতা ধরে রাখতে পারে');
  });

  it('has topics, a guide slug, and one captioned how-to image', () => {
    expect(meta?.topicsBn).toContain('আইফোন');
    expect(meta?.topicsEn).toContain('iPhone');
    expect(meta?.guideSlugs).toEqual(['image-compress-resize-guide']);
    expect(meta?.howToImages).toHaveLength(1);
    const image = meta?.howToImages?.[0];
    expect(typeof image).toBe('object');
    if (typeof image === 'object') {
      expect(image.src).toBe('/tool-shots/heic-to-png-howto.png');
      expect(image.captionBn).toContain('ফাইল লোড করা HEIC to PNG');
      expect(image.captionEn).toContain('HEIC to PNG with a file loaded');
    }
  });
});
