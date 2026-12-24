// NCTB / Question Maker audit (22 Dec 2026): answer-key, dedupe and
// empty-explanation recheck over every QM pool on disk
// (qpg-library / qpg-practice / qpg-primary / qpg-secondary).
//
// Findings this guards: the practice export's dedupe key kept a
// trailing space after punctuation removal, so punctuation variants
// of one question survived as duplicates — 153 stem+options groups,
// 156 extra copies, 5 of them carrying a WRONG correctLetter
// (e.g. 'My mother ____ TV news every night' keyed 'watched').
// Those copies were removed and the export/test keys fixed; this
// test fails if a duplicate or a key conflict ever re-enters.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { QpgQuestion } from '../questionPaper';

const POOLS = ['qpg-library', 'qpg-practice', 'qpg-primary', 'qpg-secondary'];

// Strong identity: ignore spacing, punctuation, blank length and
// subscript formatting ('NaNH 2' === 'NaNH₂', '__' === '____').
const strong = (s: string) =>
  s
    // NFKC (24 Dec 2026): য়/ড়/ঢ় precomposed vs decomposed
    // spellings hid 113 duplicate groups from this audit.
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (c) => '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(c)])
    .replace(/[\s\p{P}]/gu, '');

function loadPool(pool: string): QpgQuestion[] {
  const dir = join(process.cwd(), 'public', pool);
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .flatMap(
      (f) =>
        (JSON.parse(readFileSync(join(dir, f), 'utf8')) as {
          questions: QpgQuestion[];
        }).questions,
    );
}

describe('QM answer-key / dedupe audit 2026-12-22', () => {
  it('no stem+options duplicate and no key conflict in any pool', () => {
    for (const pool of POOLS) {
      const seen = new Map<string, QpgQuestion>();
      for (const q of loadPool(pool)) {
        if (q.type !== 'mcq') continue;
        // Practice pools dedupe globally (export design); class
        // pools may legitimately repeat a question across classes
        // (e.g. primary class 4 vs 5 family words), so there the
        // identity is scoped to the chapter.
        const key =
          (pool === 'qpg-practice' ? '' : q.chapterId + '#') +
          strong(q.questionText) +
          '|' +
          (q.options ?? []).map((o) => strong(o.text)).sort().join('|');
        const prev = seen.get(key);
        expect(prev, `${pool}: duplicate of ${prev?.id} -> ${q.id}`).toBeUndefined();
        seen.set(key, q);
      }
    }
  });

  it('every MCQ key is valid and every explanation is non-empty', () => {
    // Collect violations, assert once (per-question expect() over
    // ~34k records is minutes-slow).
    const bad: string[] = [];
    for (const pool of POOLS) {
      for (const q of loadPool(pool)) {
        if (!q.questionText.trim()) bad.push(`${q.id}: empty question`);
        if (q.type === 'mcq') {
          const opts = q.options ?? [];
          if (opts.length !== 4) bad.push(`${q.id}: ${opts.length} options`);
          const letters = opts.map((o) => o.letter);
          if (new Set(letters).size !== letters.length)
            bad.push(`${q.id}: duplicate letters`);
          if (!q.correctLetter || !letters.includes(q.correctLetter))
            bad.push(`${q.id}: bad correctLetter ${q.correctLetter}`);
          for (const o of opts)
            if (!o.text.trim()) bad.push(`${q.id}: empty option ${o.letter}`);
          // Exact-text duplicate only: strong() would collide
          // legitimate options ('৩১.৪' vs '৩১৪', '-2' vs '2', '?'
          // vs '!'); case-sensitive ('Roll 02' vs 'roll 02').
          const texts = opts.map((o) => o.text.trim().replace(/\s+/g, ' '));
          if (new Set(texts).size !== texts.length)
            bad.push(`${q.id}: duplicate option text`);
          if (!q.explanation.trim()) bad.push(`${q.id}: empty explanation`);
        }
        if (q.type === 'cq') {
          // Secondary CQ carry the answer in part outlines, not in
          // the explanation field (198/198 by design).
          if (!q.parts?.length) bad.push(`${q.id}: CQ without parts`);
          for (const part of q.parts ?? []) {
            if (!part.question.trim()) bad.push(`${q.id}: empty CQ part`);
            if (!part.answerOutline.trim())
              bad.push(`${q.id}: empty CQ answerOutline`);
          }
        }
        if (q.type === 'short' || q.type === 'written') {
          if (!q.explanation.trim()) bad.push(`${q.id}: empty answer`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('the five wrong-key copies stay removed, correct copies remain', () => {
    const ids = new Set(loadPool('qpg-practice').map((q) => q.id));
    for (const wrong of [
      'practice-gst-admission-english-95', // walk 'in' the highway
      'practice-gst-admission-english-155', // Manasamangal 'ethnic song'
      'practice-gst-admission-english-365', // mother 'watched' every night
      'practice-gst-admission-english-482', // two-thirds 'have been done'
      'practice-ru-admission-english-60', // seminar 'has ended'
    ]) {
      expect(ids.has(wrong), wrong).toBe(false);
    }
    for (const right of [
      'practice-gst-admission-english-158',
      'practice-gst-admission-english-103',
      'practice-gst-admission-english-387',
      'practice-gst-admission-english-388',
      'practice-ru-admission-english-114',
    ]) {
      expect(ids.has(right), right).toBe(true);
    }
  });
});
