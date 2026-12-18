// Eduvelto — QR Code Reader content-alignment tests (6 Dec 2026).
// Guards the mirrored meta fields from align-qr-code-reader.md:
// short answer, what-it-can-read subsections, why-use bullets,
// 4 how-to steps, 5 FAQs, the real guide card and the single
// how-to screenshot. NOTE: the PrintxPDF counterpart page itself
// could not be fetched (SPA shell only), so the copy is mirrored
// from this tool's own UI + the sibling QR generator counterpart.
import { describe, expect, it } from 'vitest';
import { toolMetaFull } from '../../toolsMetaDetails';

const entry = toolMetaFull('qr-code-reader');

describe('qr-code-reader aligned meta', () => {
  it('exists', () => {
    expect(entry).toBeDefined();
  });

  it('has the short answer and what-it-can-read copy (Bn + En)', () => {
    expect(entry?.aboutBn).toMatch('কিউআর কোড পড়ে');
    expect(entry?.aboutEn).toMatch('reads the QR code');
    expect(entry?.whatItDoesBn).toMatch('কী পড়তে পারে');
    expect(entry?.whatItDoesBn).toMatch('ফলাফল কীভাবে দেখায়');
    expect(entry?.whatItDoesEn).toMatch('What it can read');
    expect(entry?.whatItDoesEn).toMatch('How the result is shown');
  });

  it('has 4 how-to steps and 4 why bullets (Bn + En)', () => {
    expect(entry?.howToStepsBn).toHaveLength(4);
    expect(entry?.howToStepsEn).toHaveLength(4);
    expect(entry?.whyBn).toHaveLength(4);
    expect(entry?.whyEn).toHaveLength(4);
  });

  it('has 4 FAQs with visible answers (Bn + En)', () => {
    // 4 since the 16 Dec browser/no-upload claim sweep (fix5).
    expect(entry?.faqs).toHaveLength(4);
    for (const faq of entry?.faqs ?? []) {
      expect(faq.qBn.length).toBeGreaterThan(0);
      expect(faq.qEn.length).toBeGreaterThan(0);
      expect(faq.aBn.length).toBeGreaterThan(0);
      expect(faq.aEn.length).toBeGreaterThan(0);
    }
    expect(entry?.faqs?.[2].qEn).toMatch('inside a PDF');
  });

  it('has one labelled how-to screenshot, topics and the real guide', () => {
    expect(entry?.howToImages).toHaveLength(1);
    const image = entry?.howToImages?.[0];
    expect(typeof image === 'object' && image.src).toBe('/tool-shots/qr-code-reader-howto.png');
    expect(typeof image === 'object' && (image.captionBn ?? '')).toMatch('QR Code Reader');
    expect(typeof image === 'object' && (image.captionEn ?? '')).toMatch('QR Code Reader');
    expect(entry?.topicsBn?.length).toBeGreaterThan(0);
    expect(entry?.topicsEn?.length).toBeGreaterThan(0);
    expect(entry?.guideSlugs).toContain('qr-code-image-tools-guide');
  });
});
