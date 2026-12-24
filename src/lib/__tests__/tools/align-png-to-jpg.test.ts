// Eduvelto — png-to-jpg content-alignment tests (6 Dec 2026).
// Asserts the aligned meta from
// render-check-2026-12-05-printxpdf-build/align-png-to-jpg.md
// (counterpart: printxpdf.com/tools/png-to-jpg). These tests FAIL
// until the coordinator applies the fragment to toolsMeta.ts.
// Counts refreshed 18 Dec 2026 (phase2 fix5): the 16 Dec sweep
// removed the browser/no-upload why bullet + upload FAQ from
// these entries, so why=2 and faqs=2 is the current structure.
import { describe, expect, it } from 'vitest';
import { toolMetaFull } from '../../toolsMetaDetails';

describe('png-to-jpg aligned meta', () => {
  const meta = toolMetaFull('png-to-jpg');

  it('exists with short answer + split what-it-does', () => {
    expect(meta).toBeDefined();
    expect(meta?.aboutBn).toContain('স্বচ্ছ অংশ সাদা হয়ে যায়');
    expect(meta?.aboutEn).toContain('Transparent areas become white');
    expect(meta?.whatItDoesBn).toContain('PNG ছবির প্রতিটি পিক্সেল হুবহু রাখে');
    expect(meta?.whatItDoesBn).toContain('স্বচ্ছ জায়গা সাদা হয়ে যায়');
    expect(meta?.whatItDoesEn).toContain('PNG keeps every pixel exactly');
    expect(meta?.whatItDoesEn).toContain('transparent areas become white');
  });

  it('has 4 mirrored how-to steps and honest why-use bullets', () => {
    expect(meta?.howToStepsBn).toHaveLength(4);
    expect(meta?.howToStepsEn).toHaveLength(4);
    expect(meta?.howToStepsBn?.[2]).toContain('কোয়ালিটি স্লাইডার');
    expect(meta?.howToStepsBn?.[3]).toContain('JPG-তে রূপান্তর করুন');
    expect(meta?.whyBn).toHaveLength(2);
    expect(meta?.whyEn).toHaveLength(2);
    expect(meta?.whyBn?.join(' ')).not.toContain('একসাথে অনেক');
  });

  it('has 5 complete mirrored FAQs', () => {
    expect(meta?.faqs).toHaveLength(5);
    expect(JSON.stringify(meta?.faqs)).not.toContain('SVG');
    for (const faq of meta?.faqs ?? []) {
      expect(faq.qBn.length).toBeGreaterThan(0);
      expect(faq.qEn.length).toBeGreaterThan(0);
      expect(faq.aBn.length).toBeGreaterThan(0);
      expect(faq.aEn.length).toBeGreaterThan(0);
    }
    expect(meta?.faqs?.[0].qEn).toBe('Can I convert more than one PNG file?');
    expect(meta?.faqs?.[1].aBn).toContain('সাদা হয়ে যায়');
  });

  it('has topics, no guide slugs, and one captioned how-to image', () => {
    expect(meta?.topicsBn).toContain('JPG');
    expect(meta?.topicsEn).toContain('JPG');
    expect(meta?.guideSlugs).toEqual([]);
    expect(meta?.howToImages).toHaveLength(1);
    const image = meta?.howToImages?.[0];
    expect(typeof image).toBe('object');
    if (typeof image === 'object') {
      expect(image.src).toBe('/tool-shots/png-to-jpg-howto.png');
      expect(image.captionBn).toContain('ফাইল লোড করা PNG to JPG');
      expect(image.captionEn).toContain('PNG to JPG with a file loaded');
    }
  });
});
