// Eduvelto — structured tool guides (27 Nov 2026, AdSense guides).
//
// The top-20 tools each carry a structured guide (intro, how-to,
// formula, worked example, 3-5 FAQs) in both languages. Guards:
// exactly 20 slugs, every slug is a real non-aliased tool (aliased
// slugs render their alias page, never ToolsDetailPage's guide
// section), every language complete, word counts in range.
import { describe, expect, it } from 'vitest';
import { TOOL_GUIDE_SECTIONS } from '../toolsGuides';
import { toolBySlug } from '../toolsMeta';

export const EXPECTED_GUIDE_SLUGS = [
  'bmi-calculator',
  'bmr-calculator',
  'grade-analyzer',
  'word-counter',
  'compound-interest-calculator',
  'mortgage-calculator',
  'income-tax-calculator',
  'salary-to-hourly-converter',
  'electricity-bill-calculator',
  'zakat-calculator',
  'govt-job-age-calculator',
  'prayer-times',
  'cgpa-to-percentage-converter',
  'pdf-splitter',
  'image-to-pdf',
  'bkash-nagad-calculator',
  'ssc-hsc-gpa-calculator',
  'pdf-to-jpg',
  'calorie-tdee-calculator',
  'tip-calculator',
] as const;

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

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
  return wordCount(parts.join(' '));
}

describe('TOOL_GUIDE_SECTIONS (top 20)', () => {
  it('still covers the 20 chosen slugs — and 324 structured guides in total (27 Nov 2026: J guides + A-tools + PDF to Word + 25 Math + 12 prose conversions + 23 Text + 20 Converters + 15 Finance/Health + 10 Main tables; 28 Nov 2026: the 2 owner-approved duplicate tools, pdf-page-extractor and jpg-to-pdf, were removed with their guides, 261 -> 259; 1 Dec 2026: bangla-date-converter gained its structured guide, 259 -> 260; 12 Dec 2026: resize-signature + cgpa-calculator + land-tax-calculator priority guides, 260 -> 263)', () => {
    for (const slug of EXPECTED_GUIDE_SLUGS) {
      expect(TOOL_GUIDE_SECTIONS, slug).toHaveProperty(slug);
    }
    // 260 structured guides here + 12 prose guides in TOOLS_GUIDES =
    // 260 guided of 265 tools in toolsMeta (170 live + 25 Math + 23 Text
    // + 20 Converters + 15 Finance/Health + 10 Main tables + 1 words-to-number + 1 bangla-date). The 5 unguided
    // slugs are the 4 aliases (typing-speed-test, cv-builder,
    // cover-letter-builder, unit-converter) which render their alias page,
    // never a guide — cv-builder and cover-letter-builder carry their
    // guide section on the alias page itself (OpportunityCvBuilderPage,
    // AdSense fix 1 Dec 2026) — plus words-to-number-converter, whose
    // guide was not in the held fragments.
    // The 12 prose entries remain as a fallback; their structured versions
    // now take precedence. (All held guides are now merged — the Main
    // tables 10 landed with this batch.)
    expect(Object.keys(TOOL_GUIDE_SECTIONS)).toHaveLength(641) // 24 Dec 2026: + income-expense-tracker guide (640 -> 641) // 20 Dec 2026: + caption-maker guide (639 -> 640) // 17 Dec 2026 new tools slices D+E +4 (ph, qurbani share meat, fertilizer dose, wedding guest food; guides 635 -> 639); // 17 Dec 2026 new tools slices A+B+C +12 (cash-note-counter, shared-electricity-bill-splitter, irregular-plot-area, corrugated-tin-sheet-calculator; guides 623 -> 627); // 16 Dec duplicate fix: reverse-text-generator + readability-score-calculator guides removed with their merged tools (625 -> 623/627, 4 alias slugs remain guideless); // 16 Dec quality final-83 batch +83 (all remaining non-alias tools; guides 542 -> 625/629, only 4 alias slugs typing/cv/cover/unit have no rendered guide); 16 Dec quality parallel-48 batch +48 (calendar/AI/health/text, file/business-doc, security/audio/video; guides 494 -> 542/629); 16 Dec quality next-32 batch +32 (image/text-dev/css/job; 4 alias slugs typing/cv/cover/unit skipped — guides never render there); 16 Dec quality PDF batch +16 (pdf-reader, pdf-editor, pdf-annotator, pdf-signer, pdf-redactor, html-to-pdf, scan-to-pdf, markdown-to-pdf, pdf-cropper, pdf-form-filler, pdf-header-footer, pdf-bates-numbering, pdf-image-stamper, pdf-to-text-converter, ai-pdf-summarizer, csv-to-pdf); 16 Dec quality image batch +16 (image-dpi-checker, image-pad-no-crop, image-to-word, increase-image-size-kb, join-multiple-images, latex-to-image, merge-photo-signature, name-dob-on-photo, photo-collage-maker, resize-image-units, text-to-handwriting, image-format-converter, image-circle-crop, passport-visa-photo-maker, heic-to-png, heic-to-webp); 16 Dec quality top-50 batch 3 +16 (blood-donation, body-frame, caffeine, diabetes-risk, lean-body-mass, medicine-dosage, one-rep-max, pregnancy-weight-gain, resting-heart-rate, sleep-debt, smoking-cost, steps-to-distance, vision-acuity, waist-to-height, blur-background, censor-photo); 16 Dec quality top-50 batch 2 +16 (percentage-to-gpa, vo2-max, audio, crypto, depreciation, dividend-yield, effective-annual-rate, gold-loan, leave-encashment, loan-affordability, personal-loan-emi, rent-increase, stock-average, ai-resume-tailor, baby-age, blood-alcohol); 16 Dec quality top-50 batch +12 (assignment workload, library fine, presentation time, reading speed, revision scheduler, sentence counter, syllable counter, vocabulary goal, bike loan EMI, credit card EMI, ai math solver, graphing calculator); 16 Dec wave integration +26 prepared guides (pdf/image/text/home); // 15 Dec 2026: +8 deepen batch (percentage, VAT, currency, IELTS, marks %, electricity unit, festival bonus, OCR), then +8 more (length, weight, temperature, speed, land area, words-to-number, final grade, exam marks needed); 16 Dec 2026: +8 deepen batch 3 (salary net pay, overtime pay, hourly to salary, work hours, future value, present value, CAGR, rule of 72); 16 Dec 2026: +8 deepen batch 4 (gratuity, provident fund, loan eligibility, salary increment, emergency fund, savings rate, net worth, debt-to-income); 16 Dec 2026: +8 deepen batch 5 (fixed deposit, recurring deposit, sanchayapatra, home loan EMI, SIP, loan prepayment, pension, salary breakdown); 16 Dec 2026: +8 deepen batch 6 (admission score, currency remittance, freelancer hourly rate, loan EMI comparison, gas bill, e-passport fee, gold value, CGPA target); 16 Dec 2026: +12 tools+guides increment (tuition fee, study hours, bazar budget, mobile recharge, car loan EMI, grade point, house rent allowance, bus fare + 4 new tools: bike mileage, print cost, unit price comparison, exam time per question); 16 Dec 2026: +4 new tools batch guides (mess meal rate, freelance platform fee, IELTS/PTE/TOEFL converter, deadline tracker)
  });

  it.each([...EXPECTED_GUIDE_SLUGS])('has a complete structured guide for %s', (slug) => {
    const meta = toolBySlug(slug);
    expect(meta, `${slug} must exist in toolsMeta`).toBeDefined();
    expect(meta?.aliasPage, `${slug} must not be aliased (guides render on ToolsDetailPage only)`).toBeUndefined();
    const sections = TOOL_GUIDE_SECTIONS[slug];
    expect(sections, slug).toBeDefined();
    for (const lang of ['bn', 'en'] as const) {
      const content = sections[lang];
      expect(content.title.trim(), `${slug} ${lang} title`).not.toBe('');
      expect(content.intro.trim(), `${slug} ${lang} intro`).not.toBe('');
      expect(content.howTo, `${slug} ${lang} howTo`).toHaveLength(4);
      for (const step of content.howTo) {
        expect(step.trim(), `${slug} ${lang} howTo step`).not.toBe('');
      }
      expect(content.formula.trim(), `${slug} ${lang} formula`).not.toBe('');
      expect(content.example.trim(), `${slug} ${lang} example`).not.toBe('');
      expect(content.faq.length, `${slug} ${lang} faq count`).toBeGreaterThanOrEqual(3);
      expect(content.faq.length, `${slug} ${lang} faq count`).toBeLessThanOrEqual(5);
      for (const item of content.faq) {
        expect(item.q.trim(), `${slug} ${lang} faq q`).not.toBe('');
        expect(item.a.trim(), `${slug} ${lang} faq a`).not.toBe('');
      }
      const words = guideWords(content);
      expect(words, `${slug} ${lang} words (${words})`).toBeGreaterThanOrEqual(150);
      expect(words, `${slug} ${lang} words (${words})`).toBeLessThanOrEqual(250);
      const fullText = [content.title, content.intro, ...content.howTo, content.formula, content.example, ...content.faq.flatMap((item) => [item.q, item.a])].join(' ');
      expect(fullText, `${slug} ${lang} must not claim verified status`).not.toContain('যাচাইকৃত');
      expect(fullText, `${slug} ${lang} must not claim #1`).not.toContain('#1');
    }
    const combined = guideWords(sections.bn) + guideWords(sections.en);
    expect(combined, `${slug} combined words (${combined})`).toBeGreaterThanOrEqual(300);
    expect(combined, `${slug} combined words (${combined})`).toBeLessThanOrEqual(500);
  });
});

describe('TOOL_GUIDE_SECTIONS (all guides — tool-SEO program loose guard)', () => {
  // The top-20 strict bar (howTo==4, 150–250 words/lang) applies only
  // to EXPECTED_GUIDE_SLUGS above. Older guides (e.g. the A-tools
  // batch with howTo==5 and longer text) predate it and are fine for
  // SEO, so this guard enforces only the brief's own bar on EVERY
  // guide: a real how-to, 3–6 FAQs (prime/proportion gained a 6th
  // FAQ in the 13 Dec 2026 CTR work), 300+ combined words, no
  // 'verified' / '#1' claims, and every guide slug is a real
  // non-aliased tool (guides render on ToolsDetailPage only).
  it('every structured guide meets the brief bar', () => {
    for (const [slug, sections] of Object.entries(TOOL_GUIDE_SECTIONS)) {
      const meta = toolBySlug(slug);
      expect(meta, `${slug} must exist in toolsMeta`).toBeDefined();
      expect(meta?.aliasPage, `${slug} must not be aliased`).toBeUndefined();
      for (const lang of ['bn', 'en'] as const) {
        const content = sections[lang];
        expect(content.howTo.length, `${slug} ${lang} howTo`).toBeGreaterThanOrEqual(3);
        expect(content.howTo.length, `${slug} ${lang} howTo`).toBeLessThanOrEqual(5);
        expect(content.faq.length, `${slug} ${lang} faq`).toBeGreaterThanOrEqual(3);
        expect(content.faq.length, `${slug} ${lang} faq`).toBeLessThanOrEqual(6);
        for (const item of content.faq) {
          expect(item.q.trim(), `${slug} ${lang} faq q`).not.toBe('');
          expect(item.a.trim(), `${slug} ${lang} faq a`).not.toBe('');
        }
      }
      const combined = guideWords(sections.bn) + guideWords(sections.en);
      expect(combined, `${slug} combined words (${combined})`).toBeGreaterThanOrEqual(300);
      const fullText = [
        sections.bn.title,
        sections.bn.intro,
        ...sections.bn.howTo,
        sections.bn.formula,
        sections.bn.example,
        ...sections.bn.faq.flatMap((item) => [item.q, item.a]),
        sections.en.title,
        sections.en.intro,
        ...sections.en.howTo,
        sections.en.formula,
        sections.en.example,
        ...sections.en.faq.flatMap((item) => [item.q, item.a]),
      ].join(' ');
      expect(fullText, `${slug} must not claim verified status`).not.toContain('যাচাইকৃত');
      expect(fullText, `${slug} must not claim #1`).not.toContain('#1');
      // Owner rule (16 Dec 2026): no browser-processing / no-upload
      // claim anywhere public. Storage-in-browser facts (notes,
      // signatures, decks) are functional and stay; processing
      // claims do not. Batch3 (18 Dec 2026) removed the last guide
      // instances: csv-to-excel, excel-to-csv, pdf-merger,
      // quiz-stopwatch-timer.
      for (const banned of [
        'runs in the browser',
        'run in the browser',
        'right in the browser',
        'no upload',
        'never leaves your',
        'ফাইল কি সার্ভারে যায়',
        'আপলোড হয় না',
        'ডিভাইসেই চলে',
      ]) {
        expect(fullText.toLowerCase(), `${slug} must not claim: ${banned}`).not.toContain(banned);
      }
    }
  });
});
