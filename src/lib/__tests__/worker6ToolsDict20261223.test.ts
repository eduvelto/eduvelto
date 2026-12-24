// Eduvelto — worker6 tools+dict deepening (23 Dec 2026).
//
// Next 6 popular tools by shallowest details record, after the
// previous 6 (certificate/age/bmi/background-remover/loan-emi/land):
// bkash-nagad-calculator, jpg-to-png, ssc-hsc-gpa-calculator,
// govt-job-age-calculator, nu-cgpa-calculator, image-resizer.
// Each now carries an expanded bilingual What-it-does with a worked
// example and 5 FAQs; no details FAQ repeats a structured-guide FAQ
// question on the same page (bn or en), so the visible FAQ and the
// FAQPage schema grow without duplication.
//
// Dictionary thin honest handling: the 13 thin proper names stay
// thin/noindex (no invented synonyms, CEFR, family or collocations).
// The last 4 without any synonyms record (Blanche/Du/Gould/Lamont)
// now carry a checked, honestly-empty record in synonyms-batch-160;
// def punctuation fixed for Corbett/Du/Gould/Lamont/Richards and the
// unverified "common first name" claim for Constance softened.
import { describe, expect, it } from 'vitest';
import { TOOL_DETAILS } from '../toolsMetaDetails';
import { toolGuideSectionsBySlug } from '../toolsGuides';
import { THIN_DICTIONARY_WORDS, THIN_DICTIONARY_WORD_COUNT } from '../dictionaryThinWords';
import { dictionaryWordBySlug } from '../dictionary';
import { synonymRecordFor } from '../dictionarySynonyms';

const DEEP_SLUGS = [
  'bkash-nagad-calculator',
  'jpg-to-png',
  'ssc-hsc-gpa-calculator',
  'govt-job-age-calculator',
  'nu-cgpa-calculator',
  'image-resizer',
];

describe('worker6 deep popular tools (23 Dec 2026)', () => {
  it('each of the 6 has 5 bilingual FAQs, topics and a deep what-it-does', () => {
    for (const slug of DEEP_SLUGS) {
      const d = TOOL_DETAILS[slug];
      expect(d, slug).toBeTruthy();
      expect(d.faqs, slug).toHaveLength(5);
      for (const f of d.faqs ?? []) {
        expect(f.qBn.length, slug).toBeGreaterThan(0);
        expect(f.qEn.length, slug).toBeGreaterThan(0);
        expect(f.aBn.length, slug).toBeGreaterThan(20);
        expect(f.aEn.length, slug).toBeGreaterThan(20);
      }
      expect(d.topicsBn?.length, slug).toBeGreaterThanOrEqual(5);
      expect(d.topicsEn?.length, slug).toBeGreaterThanOrEqual(5);
      expect((d.whatItDoesEn ?? '').length, slug).toBeGreaterThan(450);
      expect((d.whatItDoesBn ?? '').length, slug).toBeGreaterThan(300);
      expect(d.howToStepsBn?.length, slug).toBe(d.howToStepsEn?.length);
      expect(d.whyBn?.length, slug).toBe(d.whyEn?.length);
    }
  });

  it('no details FAQ repeats a structured-guide FAQ question', () => {
    for (const slug of DEEP_SLUGS) {
      const guide = toolGuideSectionsBySlug(slug);
      expect(guide, slug).toBeTruthy();
      const guideQs = new Set([
        ...(guide?.bn.faq.map((f) => f.q) ?? []),
        ...(guide?.en.faq.map((f) => f.q) ?? []),
      ]);
      const seen = new Set<string>();
      for (const f of TOOL_DETAILS[slug].faqs ?? []) {
        expect(guideQs.has(f.qBn), `${slug}: ${f.qBn}`).toBe(false);
        expect(guideQs.has(f.qEn), `${slug}: ${f.qEn}`).toBe(false);
        expect(seen.has(f.qEn), `${slug}: dup ${f.qEn}`).toBe(false);
        seen.add(f.qEn);
      }
    }
  });

  it('worked examples and honest rate/limit wording are present', () => {
    expect(TOOL_DETAILS['ssc-hsc-gpa-calculator'].whatItDoesEn).toContain('4.58');
    expect(TOOL_DETAILS['nu-cgpa-calculator'].whatItDoesEn).toContain('3.78');
    expect(TOOL_DETAILS['govt-job-age-calculator'].whatItDoesEn).toContain('14 January 2033');
    // Rates stay example-only / user-entered, never fixed facts.
    expect(TOOL_DETAILS['bkash-nagad-calculator'].whatItDoesEn).toContain('starting values only');
    // Image resizer target-KB wording matches the engine/UI.
    expect(TOOL_DETAILS['image-resizer'].whatItDoesEn).toContain('target size (KB)');
    expect(TOOL_DETAILS['image-resizer'].guideSlugs).toEqual(['image-compress-resize-guide']);
  });
});

describe('worker6 dictionary thin honest handling (23 Dec 2026)', () => {
  it('only Du stays thin after batch 99 — no invented enrichment', () => {
    // 13 thin proper names on 23 Dec morning; collocations batch 99
    // (23 Dec 2026) added genuine fixed phrases for all 13, lifting
    // 12 to complete. Du stays thin: no IPA (pronunciation varies
    // by origin), no CEFR/word-family for a surname — not invented.
    expect(THIN_DICTIONARY_WORD_COUNT).toBe(1);
    expect([...THIN_DICTIONARY_WORDS].sort()).toEqual(['du']);
  });

  it('Blanche/Du/Gould/Lamont carry checked honestly-empty records', () => {
    for (const w of ['Blanche', 'Du', 'Gould', 'Lamont']) {
      const rec = synonymRecordFor(w);
      expect(rec, w).toBeDefined();
      expect(rec?.synonyms, w).toEqual([]);
      expect(rec?.related ?? [], w).toEqual([]);
      expect(rec?.source, w).toContain('honestly empty');
    }
  });

  it('thin-name definitions end with a period; Constance claim softened', () => {
    for (const slug of THIN_DICTIONARY_WORDS) {
      const entry = dictionaryWordBySlug(slug);
      expect(entry, slug).toBeDefined();
      expect(entry?.def.endsWith('.'), `${slug}: ${entry?.def}`).toBe(true);
    }
    expect(dictionaryWordBySlug('constance')?.ex).toBe(
      'Constance is a female given name.',
    );
  });
});
