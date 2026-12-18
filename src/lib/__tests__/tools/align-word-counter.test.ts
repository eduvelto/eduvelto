// Eduvelto — Word Counter content-alignment tests (6 Dec 2026).
// Guards the PrintxPDF-mirrored meta fields from align-word-counter.md:
// short answer, what-it-measures subsections, why-use bullets,
// 3 how-to steps, 3 FAQs, topics and the single how-to screenshot.
// No matching Eduvelto guide exists, so guideSlugs stays empty and
// the shell's guides line links to the /bn/guides hub instead.
import { describe, expect, it } from 'vitest';
import { toolMetaFull } from '../../toolsMetaDetails';

const entry = toolMetaFull('word-counter');

describe('word-counter aligned meta', () => {
  it('exists', () => {
    expect(entry).toBeDefined();
  });

  it('has the short answer and what-it-measures copy (Bn + En)', () => {
    expect(entry?.aboutBn).toMatch('২০০ শব্দ');
    expect(entry?.aboutEn).toMatch('200 words a minute');
    expect(entry?.whatItDoesBn).toMatch('শব্দ ও অক্ষর');
    expect(entry?.whatItDoesBn).toMatch('পড়ার সময়');
    expect(entry?.whatItDoesEn).toMatch('Words and characters');
    expect(entry?.whatItDoesEn).toMatch('Reading time');
  });

  it('has 3 how-to steps and 2 why bullets (Bn + En)', () => {
    // 2 why bullets since the 16 Dec claim sweep (fix5).
    expect(entry?.howToStepsBn).toHaveLength(3);
    expect(entry?.howToStepsEn).toHaveLength(3);
    expect(entry?.whyBn).toHaveLength(2);
    expect(entry?.whyEn).toHaveLength(2);
  });

  it('has 3 FAQs with visible answers (Bn + En)', () => {
    expect(entry?.faqs).toHaveLength(3);
    for (const faq of entry?.faqs ?? []) {
      expect(faq.qBn.length).toBeGreaterThan(0);
      expect(faq.qEn.length).toBeGreaterThan(0);
      expect(faq.aBn.length).toBeGreaterThan(0);
      expect(faq.aEn.length).toBeGreaterThan(0);
    }
    expect(entry?.faqs?.[0].qEn).toMatch('Microsoft Word');
  });

  it('has one labelled how-to screenshot and topics, no guide slugs', () => {
    expect(entry?.howToImages).toHaveLength(1);
    const image = entry?.howToImages?.[0];
    expect(typeof image === 'object' && image.src).toBe('/tool-shots/word-counter-howto.png');
    expect(typeof image === 'object' && (image.captionBn ?? '')).toMatch('Word Counter');
    expect(typeof image === 'object' && (image.captionEn ?? '')).toMatch('Word Counter');
    expect(entry?.topicsBn?.length).toBeGreaterThan(0);
    expect(entry?.topicsEn?.length).toBeGreaterThan(0);
    expect(entry?.guideSlugs ?? []).toHaveLength(0);
  });
});
