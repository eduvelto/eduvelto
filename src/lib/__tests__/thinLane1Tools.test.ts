// Eduvelto — lane 1 tools thin fix (22 Dec 2026).
//
// The 55 tool guides that measured under 180 guide words in bn
// and/or en at HEAD 02d31a47 (bn <180: 54, en <180: 4) each gained
// two tool-specific FAQs (one each for frequency-converter,
// already at 5 FAQs, and prayer-times, a top-20 guide capped at 5). This pins the floor so the guides cannot silently slip
// back under 200 words in either language.
import { describe, expect, it } from 'vitest';
import { TOOL_GUIDE_SECTIONS } from '../toolsGuides';

const ENRICHED_SLUGS = [
  'random-student-group-maker', 'wheel-spinner', 'online-alarm-clock',
  'fuel-economy-converter', 'webp-converter', 'gk-flashcard',
  'robots-sitemap-generator', 'logarithm-calculator',
  'video-format-converter', 'whatsapp-link-generator',
  'factorial-calculator', 'random-word-generator',
  'remove-extra-spaces', 'tasbih-counter', 'coin-flip-dice-roller',
  'png-to-jpg', 'printable-paper-generator',
  'academic-calendar-maker', 'hijri-date-converter',
  'px-to-rem-converter', 'image-cropper', 'roman-numeral-converter',
  'invoice-generator', 'notes-todo', 'line-number-adder',
  'daily-quran-verse', 'matrix-calculator', 'prayer-times',
  'daily-hadith', 'cooking-measurement-converter',
  'binary-hex-octal-calculator', 'emoji-picker',
  'clothing-size-converter', 'quiz-stopwatch-timer',
  'find-and-replace', 'html-to-markdown',
  'percentage-change-calculator', 'bio-username-generator',
  'hashtag-generator', 'image-watermark-maker',
  'duplicate-line-remover', 'regex-tester', 'anagram-solver',
  'flow-rate-converter', 'text-to-pdf',
  'youtube-title-description-checker', 'shoe-size-converter',
  'image-color-picker', 'sehri-iftar-time', 'lorem-ipsum-generator',
  'pass-fail-analyzer', 'screen-resolution-checker',
  'aspect-ratio-calculator', 'pdf-unlocker', 'frequency-converter',
] as const;

function guideWords(content: {
  title: string;
  intro: string;
  howTo: string[];
  formula: string;
  example: string;
  faq: { q: string; a: string }[];
}): number {
  const parts = [
    content.title,
    content.intro,
    ...content.howTo,
    content.formula,
    content.example,
    ...content.faq.flatMap((item) => [item.q, item.a]),
  ];
  return parts.join(' ').split(/\s+/).filter(Boolean).length;
}

describe('thin lane 1 tool guides (22 Dec 2026)', () => {
  it('covers exactly the 55 guides that were under 180 words', () => {
    expect(ENRICHED_SLUGS).toHaveLength(55);
    expect(new Set(ENRICHED_SLUGS).size).toBe(55);
  });

  it.each([...ENRICHED_SLUGS])(
    '%s guide is at least 200 words in bn and en, FAQ within cap',
    (slug) => {
      const sections = TOOL_GUIDE_SECTIONS[slug];
      expect(sections, slug).toBeDefined();
      for (const lang of ['bn', 'en'] as const) {
        const words = guideWords(sections[lang]);
        expect(words, `${slug} ${lang} words (${words})`).toBeGreaterThanOrEqual(200);
        expect(sections[lang].faq.length, `${slug} ${lang} faq`).toBeLessThanOrEqual(6);
        const questions = sections[lang].faq.map((item) => item.q);
        expect(new Set(questions).size, `${slug} ${lang} duplicate faq`).toBe(questions.length);
      }
    },
  );

  it('no tool guide anywhere is under 180 words in bn or en', () => {
    for (const [slug, sections] of Object.entries(TOOL_GUIDE_SECTIONS)) {
      for (const lang of ['bn', 'en'] as const) {
        const words = guideWords(sections[lang]);
        expect(words, `${slug} ${lang} words (${words})`).toBeGreaterThanOrEqual(180);
      }
    }
  });
});
