// Eduvelto — pdf-compressor content-alignment tests (6 Dec 2026).
// Guards the PrintxPDF counterpart parity from
// align-pdf-compressor.md: distinct what-it-does subsections, the
// how-to screenshot entry, guide slugs, carried-over lists, topics.
import { describe, expect, it } from 'vitest';
import { toolMetaFull } from '../../toolsMetaDetails';

const meta = toolMetaFull('pdf-compressor');

describe('align-pdf-compressor', () => {
  it('has the aligned meta entry', () => {
    expect(meta).toBeDefined();
  });

  it('splits what-it-does into Lossless vs Light/Balanced/Strong subsections', () => {
    expect(meta?.whatItDoesBn).toContain('কোনো ক্ষতি ছাড়া');
    expect(meta?.whatItDoesBn).toContain('হালকা, মাঝারি ও শক্তিশালী');
    expect(meta?.whatItDoesEn).toContain('Lossless');
    expect(meta?.whatItDoesEn).toContain('Light, Balanced and Strong');
  });

  it('states the true behaviour: pages never become pictures', () => {
    expect(meta?.whatItDoesBn).toContain('পাতা ছবি হয়ে যায় না');
    expect(meta?.faqs?.some((f) => f.qEn.includes('select and search text'))).toBe(true);
  });

  it('has 4 FAQs with visible answers and 4 how-to steps', () => {
    // 4 since the 16 Dec browser/no-upload claim sweep (fix5).
    expect(meta?.faqs).toHaveLength(4);
    for (const faq of meta?.faqs ?? []) {
      expect(faq.aBn.length).toBeGreaterThan(10);
      expect(faq.aEn.length).toBeGreaterThan(10);
    }
    expect(meta?.howToStepsBn).toHaveLength(4);
    expect(meta?.howToStepsEn).toHaveLength(4);
  });

  it('links the real guides and carries the how-to screenshot', () => {
    expect(meta?.guideSlugs).toEqual(['pdf-compress-guide', 'safe-pdf-usage-guide']);
    expect(meta?.howToImages).toHaveLength(1);
    const image = meta?.howToImages?.[0];
    expect(typeof image).toBe('object');
    if (typeof image === 'object') {
      expect(image.src).toBe('/tool-shots/pdf-compressor-howto.png');
      expect(image.captionBn).toContain('ফাইল লোড করা PDF Compressor');
      expect(image.captionEn).toContain('PDF Compressor with a file loaded');
    }
  });

  it('lists what carries over and what does not', () => {
    expect(meta?.carriedOverKeptBn).toContain('লেখা — সব মাত্রাতেই নির্বাচন ও খোঁজা যায়');
    expect(meta?.carriedOverLostBn).toContain('বুকমার্ক');
    expect(meta?.carriedOverLostEn).toContain('Form fields');
  });

  it('has topics', () => {
    expect(meta?.topicsBn).toContain('PDF ছোট করা');
    expect(meta?.topicsEn).toContain('PDF compression');
  });
});
