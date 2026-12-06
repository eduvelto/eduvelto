// Eduvelto — QR Code Generator content-alignment tests (6 Dec 2026).
// Guards the PrintxPDF-mirrored meta fields from
// align-qr-code-generator.md: short answer, what-a-QR-code-is
// subsections, why-use bullets, 5 how-to steps, 5 FAQs, the real
// guide card and the single how-to screenshot. The copy claims
// PNG + SVG only (no A4 PDF export) — matching the tool.
import { describe, expect, it } from 'vitest';
import { TOOLS_META } from '../../toolsMeta';

const entry = TOOLS_META.find((m) => m.slug === 'qr-code-generator');

describe('qr-code-generator aligned meta', () => {
  it('exists', () => {
    expect(entry).toBeDefined();
  });

  it('has the short answer and what-a-QR-code-is copy (Bn + En)', () => {
    expect(entry?.aboutBn).toMatch('PNG বা SVG');
    expect(entry?.aboutEn).toMatch('PNG or SVG');
    expect(entry?.whatItDoesBn).toMatch('কিউআর কোড কী');
    expect(entry?.whatItDoesBn).toMatch('স্ট্যাটিক কোড কী');
    expect(entry?.whatItDoesEn).toMatch('What is a QR code');
    expect(entry?.whatItDoesEn).toMatch('What is a static QR code');
  });

  it('has 5 how-to steps and 5 why bullets (Bn + En)', () => {
    expect(entry?.howToStepsBn).toHaveLength(5);
    expect(entry?.howToStepsEn).toHaveLength(5);
    expect(entry?.whyBn).toHaveLength(5);
    expect(entry?.whyEn).toHaveLength(5);
  });

  it('has 5 FAQs with visible answers (Bn + En)', () => {
    expect(entry?.faqs).toHaveLength(5);
    for (const faq of entry?.faqs ?? []) {
      expect(faq.qBn.length).toBeGreaterThan(0);
      expect(faq.qEn.length).toBeGreaterThan(0);
      expect(faq.aBn.length).toBeGreaterThan(0);
      expect(faq.aEn.length).toBeGreaterThan(0);
    }
    expect(entry?.faqs?.[2].qEn).toMatch('PNG or SVG');
  });

  it('has one labelled how-to screenshot, topics and the real guide', () => {
    expect(entry?.howToImages).toHaveLength(1);
    const image = entry?.howToImages?.[0];
    expect(typeof image === 'object' && image.src).toBe('/tool-shots/qr-code-generator-howto.png');
    expect(typeof image === 'object' && (image.captionBn ?? '')).toMatch('QR Code Generator');
    expect(typeof image === 'object' && (image.captionEn ?? '')).toMatch('QR Code Generator');
    expect(entry?.topicsBn?.length).toBeGreaterThan(0);
    expect(entry?.topicsEn?.length).toBeGreaterThan(0);
    expect(entry?.guideSlugs).toContain('qr-code-image-tools-guide');
  });
});
