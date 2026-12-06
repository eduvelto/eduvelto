// Eduvelto — image-compressor content-alignment tests (6 Dec 2026).
// Guards the PrintxPDF counterpart parity from
// align-image-compressor.md: the entry had NO below-the-fold
// sections at all — this asserts the full new set exists.
import { describe, expect, it } from 'vitest';
import { TOOLS_META } from '../../toolsMeta';

const meta = TOOLS_META.find((m) => m.slug === 'image-compressor');

describe('align-image-compressor', () => {
  it('has the aligned meta entry', () => {
    expect(meta).toBeDefined();
  });

  it('has about + what-it-does with the JPG / PNG / WebP subsections', () => {
    expect(meta?.aboutBn).toContain('Image Compressor');
    expect(meta?.whatItDoesBn).toContain('JPG কী?');
    expect(meta?.whatItDoesBn).toContain('PNG কী?');
    expect(meta?.whatItDoesBn).toContain('WebP কী?');
    expect(meta?.whatItDoesEn).toContain('What is a JPG file?');
    expect(meta?.whatItDoesEn).toContain('What is a PNG file?');
    expect(meta?.whatItDoesEn).toContain('What is a WebP file?');
  });

  it('has 5 why bullets and 5 how-to steps', () => {
    expect(meta?.whyBn).toHaveLength(5);
    expect(meta?.whyEn).toHaveLength(5);
    expect(meta?.howToStepsBn).toHaveLength(5);
    expect(meta?.howToStepsEn).toHaveLength(5);
  });

  it('is honest about HEIC: not supported', () => {
    expect(meta?.howToStepsBn?.[0]).toContain('HEIC ছবি এখনো চলে না');
    expect(meta?.faqs?.some((f) => f.aBn.includes('HEIC ছবি এখনো সমর্থিত নয়'))).toBe(true);
  });

  it('has 5 FAQs with visible answers', () => {
    expect(meta?.faqs).toHaveLength(5);
    for (const faq of meta?.faqs ?? []) {
      expect(faq.aBn.length).toBeGreaterThan(10);
      expect(faq.aEn.length).toBeGreaterThan(10);
    }
    expect(meta?.faqs?.some((f) => f.qEn.includes('make a file larger'))).toBe(true);
  });

  it('links the real image guide and carries the how-to screenshot', () => {
    expect(meta?.guideSlugs).toEqual(['image-compress-resize-guide']);
    expect(meta?.howToImages).toHaveLength(1);
    const image = meta?.howToImages?.[0];
    expect(typeof image).toBe('object');
    if (typeof image === 'object') {
      expect(image.src).toBe('/tool-shots/image-compressor-howto.png');
      expect(image.captionBn).toContain('ফাইল লোড করা Image Compressor');
      expect(image.captionEn).toContain('Image Compressor with a file loaded');
    }
  });

  it('has topics', () => {
    expect(meta?.topicsBn).toContain('ছবি ছোট করা');
    expect(meta?.topicsEn).toContain('Image compression');
  });
});
