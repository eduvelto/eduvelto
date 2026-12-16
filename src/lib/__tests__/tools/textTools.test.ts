// Text Summarizer + Spell Checker — unit tests (2 Dec 2026).
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import {
  COMMON_MISSPELLINGS,
  findSpellingIssues,
  fixSpelling,
  generateHashtags,
  keywordDensity,
  readabilityScore,
  splitSentences,
  summarizeText,
  wordFrequencies,
} from '../../tools/textTools';

describe('splitSentences', () => {
  it('splits on . ! ? followed by whitespace and trims', () => {
    expect(splitSentences('Hello world! How are you? I am fine.')).toEqual([
      'Hello world!',
      'How are you?',
      'I am fine.',
    ]);
  });

  it('returns [] for empty text', () => {
    expect(splitSentences('')).toEqual([]);
    expect(splitSentences('   ')).toEqual([]);
  });
});

describe('summarizeText — extractive, frequency-scored, original order', () => {
  const text =
    'The cat sat on the mat. ' +
    'Dogs are loyal animals and dogs love their owners. ' +
    'Dogs need food, water and care every day. ' +
    'The sun is bright today.';

  it('picks the highest-frequency sentences first', () => {
    // "dogs" occurs 3× (twice in sentence 2, once in sentence 3).
    // Sentence 2 scores dogs 3 + dogs 3 + loyal 1 + animals 1 + love 1 + owners 1 = 10.
    // Sentence 3 scores dogs 3 + need 1 + food 1 + water 1 + care 1 + every 1 + day 1 = 9.
    // Sentences 1 and 4 score 3 each (cat/sat/mat, sun/bright/today).
    const result = summarizeText(text, 2);
    expect(result.totalSentences).toBe(4);
    expect(result.summary).toEqual([
      'Dogs are loyal animals and dogs love their owners.',
      'Dogs need food, water and care every day.',
    ]);
  });

  it('keeps picked sentences in their original order, not score order', () => {
    // Top 3 are sentences 2, 3 and then 1 (tie with 4, earlier wins).
    const result = summarizeText(text, 3);
    expect(result.summary).toEqual([
      'The cat sat on the mat.',
      'Dogs are loyal animals and dogs love their owners.',
      'Dogs need food, water and care every day.',
    ]);
  });

  it('returns every sentence when the text is shorter than the request', () => {
    const result = summarizeText('One sentence only.', 5);
    expect(result.summary).toEqual(['One sentence only.']);
    expect(result.totalSentences).toBe(1);
  });

  it('returns an empty summary for empty text', () => {
    expect(summarizeText('', 3)).toEqual({ summary: [], totalSentences: 0 });
  });
});

describe('COMMON_MISSPELLINGS — built-in list', () => {
  it('holds at least 120 entries', () => {
    expect(Object.keys(COMMON_MISSPELLINGS).length).toBeGreaterThanOrEqual(120);
  });

  it('covers the headline examples', () => {
    expect(COMMON_MISSPELLINGS.recieve).toBe('receive');
    expect(COMMON_MISSPELLINGS.adress).toBe('address');
    expect(COMMON_MISSPELLINGS.seperate).toBe('separate');
    expect(COMMON_MISSPELLINGS.definately).toBe('definitely');
    expect(COMMON_MISSPELLINGS.occured).toBe('occurred');
    expect(COMMON_MISSPELLINGS.goverment).toBe('government');
    expect(COMMON_MISSPELLINGS.enviroment).toBe('environment');
    expect(COMMON_MISSPELLINGS.tommorow).toBe('tomorrow');
    expect(COMMON_MISSPELLINGS.writting).toBe('writing');
    expect(COMMON_MISSPELLINGS.untill).toBe('until');
    expect(COMMON_MISSPELLINGS.wich).toBe('which');
    expect(COMMON_MISSPELLINGS.thier).toBe('their');
  });
});

describe('findSpellingIssues', () => {
  it('finds recieve and seperate with their suggestions and indexes', () => {
    const text = 'I recieve the letter and seperate the papers.';
    const issues = findSpellingIssues(text);
    expect(issues).toHaveLength(2);
    expect(issues[0]).toEqual({ word: 'recieve', suggestion: 'receive', index: 2, type: 'misspelling' });
    expect(issues[1]).toEqual({ word: 'seperate', suggestion: 'separate', index: 25, type: 'misspelling' });
  });

  it('flags nothing on clean text — and never flags words outside the list', () => {
    expect(findSpellingIssues('I receive the letter tomorrow.')).toEqual([]);
    // "quixotic" is a real word the list does not know: not flagged.
    expect(findSpellingIssues('The quixotic plan worked.')).toEqual([]);
  });

  it('catches capitalised misspellings', () => {
    const issues = findSpellingIssues('Recieve the parcel.');
    expect(issues).toHaveLength(1);
    expect(issues[0].word).toBe('Recieve');
    expect(issues[0].suggestion).toBe('receive');
  });

  it('flags a repeated word, pointing at the second occurrence', () => {
    const text = 'This is the the best day.';
    const issues = findSpellingIssues(text);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toEqual({ word: 'the', suggestion: 'the', index: 12, type: 'repeated' });
  });

  it('does not flag the same word twice across punctuation', () => {
    // "day. Day" is a sentence boundary, not a repetition.
    expect(findSpellingIssues('What a day. Day after day.')).toEqual([]);
  });
});

describe('fixSpelling', () => {
  it('corrects misspellings and collapses repeated words', () => {
    expect(fixSpelling('I recieve the the letter tommorow.')).toBe('I receive the letter tomorrow.');
  });

  it('keeps an initial capital on the correction', () => {
    expect(fixSpelling('Recieve this.')).toBe('Receive this.');
  });

  it('leaves clean text untouched', () => {
    expect(fixSpelling('Nothing wrong here.')).toBe('Nothing wrong here.');
  });
});

// Bangla handling regressions (tools QA fix, 16 Dec 2026): vowel signs
// (\p{M}) and the danda । must not break Bangla text tools.
describe('Bangla text handling', () => {
  it('splitSentences splits on the Bangla danda', () => {
    expect(splitSentences('প্রথম বাক্য। দ্বিতীয় বাক্য। তৃতীয় বাক্য।')).toEqual([
      'প্রথম বাক্য।',
      'দ্বিতীয় বাক্য।',
      'তৃতীয় বাক্য।',
    ]);
  });

  it('keywordDensity counts a Bangla keyword (ASCII \\b never matched)', () => {
    const r = keywordDensity('বাংলা আমার ভাষা। বাংলা সুন্দর ভাষা।', 'বাংলা');
    expect(r?.count).toBe(2);
    expect(r?.density).toBe(33.33);
  });

  it('keywordDensity still counts an English keyword whole-word only', () => {
    expect(keywordDensity('cat cats cat', 'cat')?.count).toBe(2);
  });

  it('wordFrequencies keeps Bangla words whole', () => {
    expect(wordFrequencies('বাংলা বাংলা ভাষা')).toEqual([
      { word: 'বাংলা', count: 2, density: 66.67 },
      { word: 'ভাষা', count: 1, density: 33.33 },
    ]);
  });

  it('generateHashtags keeps Bangla vowel signs', () => {
    expect(generateHashtags('বাংলা ভাষা, শিক্ষা')).toEqual(['#বাংলাভাষা', '#শিক্ষা']);
  });

  it('readabilityScore refuses Bangla text instead of inventing a score', () => {
    const bn =
      'আমি প্রতিদিন স্কুলে যাই এবং বই পড়ি। আমার বন্ধুরা আমার সঙ্গে খেলে এবং গল্প করে। শিক্ষক আমাদের নতুন নতুন বিষয় শেখান প্রতিদিন।';
    expect(readabilityScore(bn)).toBeNull();
  });

  it('readabilityScore still scores English text', () => {
    const en =
      'The cat sat on the mat. The dog ran to the park. The sun was warm and bright. The children played all day long.';
    expect(readabilityScore(en)).not.toBeNull();
  });
});
