// Lane 2 tools 300+ (22 Dec 2026): the 103 guides in the bn 180-199
// band plus the 3 guides with en <200 were enriched with tool-specific
// FAQs (and intro additions where the FAQ cap of 6 applied) so every
// treated guide is 300+ words in BOTH languages. Floors pinned here:
// treated slugs >=300 bn+en, and no guide anywhere under 200 words in
// either language. Remaining guides at 200-299 words still render
// 300+ main-content words on their pages; lifting those guide texts
// to 300+ is the next lane, not silently claimed here.
import { describe, expect, it } from 'vitest';
import { TOOL_GUIDE_SECTIONS } from '../toolsGuides';

const TREATED = [
  'acronym-generator',
  'ai-text-humanizer',
  'angle-converter',
  'angular-velocity-converter',
  'application-fee-calculator',
  'ascii-art-generator',
  'audio-speed-changer',
  'base64-to-file',
  'budget-planner',
  'character-frequency-counter',
  'circle-calculator',
  'citation-generator',
  'code-minifier-beautifier',
  'color-palette-generator',
  'conception-date-calculator',
  'contrast-ratio-checker',
  'country-calling-codes',
  'cricket-economy-rate-calculator',
  'cricket-required-run-rate-calculator',
  'cricket-strike-rate-calculator',
  'cron-expression-explainer',
  'css-gradient-generator',
  'ctr-calculator',
  'data-storage-converter',
  'decibel-calculator',
  'decrypt-text',
  'density-converter',
  'dew-point-calculator',
  'dictionary',
  'dpi-ppi-calculator',
  'duplicate-file-finder',
  'emergency-numbers',
  'energy-converter',
  'engagement-rate-calculator',
  'essay-thesis-generator',
  'exam-seat-plan-generator',
  'exif-viewer-remover',
  'exponent-power-calculator',
  'factor-calculator',
  'fancy-text-generator',
  'favicon-generator',
  'force-converter',
  'full-forms-abbreviations',
  'gas-cylinder-cost-calculator',
  'heat-index-calculator',
  'heic-to-png',
  'heic-to-webp',
  'http-status-codes',
  'illuminance-converter',
  'image-filter',
  'image-rotate-flip',
  'image-to-base64',
  'invisible-character-generator',
  'jpg-to-png',
  'julian-date-converter',
  'jwt-token-decoder',
  'lab-test-result-checker',
  'lcm-hcf-calculator',
  'list-to-csv-converter',
  'marks-percentage-calculator',
  'meme-generator',
  'music-player',
  'number-to-words-converter',
  'ocr-pdf',
  'packing-slip-generator',
  'palindrome-checker',
  'pdf-page-counter',
  'period-tracker',
  'permutation-combination-calculator',
  'power-converter',
  'prefix-suffix-adder',
  'pregnancy-due-date-calculator',
  'pressure-converter',
  'qibla-direction',
  'readability-score-checker',
  'resize-image-units',
  'scientific-calculator',
  'screen-size-calculator',
  'slogan-generator',
  'speech-to-text',
  'speed-converter',
  'spell-checker',
  'split-file',
  'square-root-cube-root-calculator',
  'steel-weight-calculator',
  'study-routine-maker',
  'subnet-calculator',
  'text-to-binary-converter',
  'text-to-speech',
  'torque-converter',
  'url-cleaner',
  'uuid-hash-generator',
  'video-compressor',
  'video-file-size-calculator',
  'video-to-audio-converter',
  'video-trimmer',
  'viscosity-converter',
  'voice-recorder',
  'volume-calculator',
  'wedding-budget-planner',
  'week-number-calculator',
  'wind-chill-calculator',
  'xml-formatter',
  'youtube-money-calculator',
  'youtube-thumbnail-downloader',
  'zodiac-sign-calculator',
] as const;

function guideWords(content: {
  title: string;
  intro: string;
  howTo: string[];
  formula: string;
  example: string;
  faq: { q: string; a: string }[];
}): number {
  return [content.title, content.intro, ...content.howTo, content.formula, content.example,
    ...content.faq.flatMap((item) => [item.q, item.a])]
    .join(' ').split(/\s+/).filter(Boolean).length;
}

describe('thin lane2 tools 300+ floors', () => {
  it('every treated guide is 300+ words in both languages', () => {
    for (const slug of TREATED) {
      const sections = TOOL_GUIDE_SECTIONS[slug];
      expect(sections, slug).toBeDefined();
      for (const lang of ['bn', 'en'] as const) {
        const words = guideWords(sections[lang]);
        expect(words, `${slug} ${lang} words (${words})`).toBeGreaterThanOrEqual(300);
        expect(sections[lang].faq.length, `${slug} ${lang} faq`).toBeLessThanOrEqual(6);
        const questions = sections[lang].faq.map((item) => item.q);
        expect(new Set(questions).size, `${slug} ${lang} duplicate faq`).toBe(questions.length);
      }
    }
  });

  it('no guide anywhere is under 200 words in either language', () => {
    for (const [slug, sections] of Object.entries(TOOL_GUIDE_SECTIONS)) {
      for (const lang of ['bn', 'en'] as const) {
        const words = guideWords(sections[lang]);
        expect(words, `${slug} ${lang} words (${words})`).toBeGreaterThanOrEqual(200);
      }
    }
  });
});
