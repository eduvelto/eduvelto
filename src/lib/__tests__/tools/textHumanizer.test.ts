// AI Text Humanizer — unit tests.
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import {
  analyzeReadability,
  applyReplacements,
  findRepetitions,
  humanizeText,
} from '../../tools/textHumanizer';

const EXAMPLE_EN =
  'Furthermore, we will delve into the tapestry of learning. ' +
  'In conclusion, it is important to note that this is a testament to hard work.';

describe('humanizeText — English rewrite', () => {
  it('replaces every robotic phrase with its natural form', () => {
    // Furthermore -> Also (capital kept); delve into -> look into;
    // tapestry -> mix; In conclusion -> To finish; it is important to
    // note that -> remember that; a testament to -> proof of.
    expect(humanizeText(EXAMPLE_EN).rewritten).toBe(
      'Also, we will look into the mix of learning. ' +
        'To finish, remember that this is proof of hard work.',
    );
  });

  it('lists exactly which words changed, in application order (longest phrase first)', () => {
    // Application order is by "from" length desc: 28, 14, 13, 11, 10, 8.
    expect(humanizeText(EXAMPLE_EN).changes).toEqual([
      { from: 'it is important to note that', to: 'remember that', count: 1 },
      { from: 'a testament to', to: 'proof of', count: 1 },
      { from: 'in conclusion', to: 'to finish', count: 1 },
      { from: 'furthermore', to: 'also', count: 1 },
      { from: 'delve into', to: 'look into', count: 1 },
      { from: 'tapestry', to: 'mix', count: 1 },
    ]);
  });

  it('counts repeated replacements of the same phrase', () => {
    // "delve" appears twice, "delve into" once (longest first eats it):
    // "delve into" -> look into (1x), remaining "delve" -> explore (1x).
    const result = humanizeText('We delve into the topic. Then we delve deeper.');
    expect(result.rewritten).toBe('We look into the topic. Then we explore deeper.');
    expect(result.changes).toEqual([
      { from: 'delve into', to: 'look into', count: 1 },
      { from: 'delve', to: 'explore', count: 1 },
    ]);
  });

  it('does not replace a cliche inside a longer word', () => {
    // "delve" inside "undelve" is not a whole word, so nothing changes.
    const result = humanizeText('The undelve machine hummed.');
    expect(result.rewritten).toBe('The undelve machine hummed.');
    expect(result.changes).toEqual([]);
  });

  it('leaves clean text untouched', () => {
    const result = humanizeText('The cat sat on the mat.');
    expect(result.rewritten).toBe('The cat sat on the mat.');
    expect(result.changes).toEqual([]);
  });
});

describe('humanizeText — Bangla rewrite', () => {
  it('replaces Bangla formal phrases with natural ones', () => {
    // অধিকন্তু -> তাছাড়া; পরিশেষে -> শেষে.
    const result = humanizeText('অধিকন্তু, পরিশেষে আমরা সফল হব।');
    expect(result.rewritten).toBe('তাছাড়া, শেষে আমরা সফল হব।');
    expect(result.changes).toEqual([
      { from: 'অধিকন্তু', to: 'তাছাড়া', count: 1 },
      { from: 'পরিশেষে', to: 'শেষে', count: 1 },
    ]);
  });
});

describe('analyzeReadability — hand-computed scores', () => {
  it('short sentences score 98: 105 - 2.5 x 8/3 = 98.33 -> 98', () => {
    // 8 words / 3 sentences = 2.67 avg; no long sentences.
    // 105 - 2.5 x 2.6667 - 25 x 0 = 98.33 -> 98.
    const stats = analyzeReadability('The cat sat. The dog ran. Birds sing.');
    expect(stats).toEqual({
      wordCount: 8,
      sentenceCount: 3,
      averageSentenceLength: 2.7,
      longSentenceShare: 0,
      readabilityScore: 98,
      variation: 'uniform',
    });
  });

  it('example text scores 75 before and 81 after the rewrite', () => {
    // Before: 24 words / 2 sentences = 12 avg; 105 - 2.5 x 12 = 75.
    // After: 19 words / 2 sentences = 9.5 avg; 105 - 2.5 x 9.5 = 81.25 -> 81.
    // Before sentence lengths are 9 and 15 (spread 3 -> varied);
    // after they are 9 and 10 (spread 0.5 -> uniform).
    const result = humanizeText(EXAMPLE_EN);
    expect(result.statsBefore.wordCount).toBe(24);
    expect(result.statsBefore.averageSentenceLength).toBe(12);
    expect(result.statsBefore.readabilityScore).toBe(75);
    expect(result.statsBefore.variation).toBe('varied');
    expect(result.statsAfter.wordCount).toBe(19);
    expect(result.statsAfter.averageSentenceLength).toBe(9.5);
    expect(result.statsAfter.readabilityScore).toBe(81);
    expect(result.statsAfter.variation).toBe('uniform');
  });

  it('two 30-word sentences score 5: 105 - 75 - 25', () => {
    // avg 30, every sentence over 25 words (long share 1).
    // 105 - 2.5 x 30 - 25 x 1 = 5.
    const sentence = Array(30).fill('word').join(' ');
    const stats = analyzeReadability(`${sentence}. ${sentence}.`);
    expect(stats.wordCount).toBe(60);
    expect(stats.sentenceCount).toBe(2);
    expect(stats.averageSentenceLength).toBe(30);
    expect(stats.longSentenceShare).toBe(1);
    expect(stats.readabilityScore).toBe(5);
  });

  it('a single sentence has single variation', () => {
    const stats = analyzeReadability('One short sentence here.');
    expect(stats.sentenceCount).toBe(1);
    expect(stats.variation).toBe('single');
  });
});

describe('findRepetitions', () => {
  it('finds the most repeated words, stopwords excluded', () => {
    // Content words: cat x3, mat x2, sat/slept/ate x1. "the"/"on" are stopwords.
    const { words } = findRepetitions('The cat sat on the mat. The cat slept on the mat. The cat ate.');
    expect(words).toEqual([
      { word: 'cat', count: 3 },
      { word: 'mat', count: 2 },
    ]);
  });

  it('finds the most repeated 3-word phrases', () => {
    // Trigrams occurring twice, in first-appearance order:
    // "on the mat", "the mat the", "mat the cat".
    const { phrases } = findRepetitions('The cat sat on the mat. The cat slept on the mat. The cat ate.');
    expect(phrases).toEqual([
      { phrase: 'on the mat', count: 2 },
      { phrase: 'the mat the', count: 2 },
      { phrase: 'mat the cat', count: 2 },
    ]);
  });

  it('returns empty lists when nothing repeats', () => {
    const { words, phrases } = findRepetitions('Every single word here is different.');
    expect(words).toEqual([]);
    expect(phrases).toEqual([]);
  });
});

describe('humanizeText — validation', () => {
  it('rejects empty text', () => {
    expect(() => humanizeText('   ')).toThrow(/empty/);
    expect(() => analyzeReadability('')).toThrow(/empty/);
    expect(() => findRepetitions('')).toThrow(/empty/);
  });

  it('accepts text over 10,000 characters (no input cap, 22 Dec 2026)', () => {
    expect(() => humanizeText('word '.repeat(3000))).not.toThrow();
  });

  it('applyReplacements alone also rewrites', () => {
    expect(applyReplacements('Furthermore, moreover, we begin.').rewritten).toBe(
      'Also, also, we begin.',
    );
  });
});
