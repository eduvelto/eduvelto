// Eduvelto — Passphrase Generator engine tests (Privacy batch, 6 Dec 2026).

import { describe, expect, it } from 'vitest';
import {
  BITS_PER_WORD,
  PASSPHRASE_WORD_COUNT,
  PASSPHRASE_WORDS,
  generatePassphrase,
  generatePassphrases,
  passphraseEntropyBits,
  passphraseStrengthLabel,
} from '../../tools/passphraseGenerator';

/** Deterministic randomness: returns 0, 1, 2, … in order. */
function sequentialRandom(): (buf: Uint32Array) => void {
  let next = 0;
  return (buf: Uint32Array) => {
    buf[0] = next;
    next += 1;
  };
}

describe('passphrase word list', () => {
  it('has 7,772 unique lowercase words', () => {
    expect(PASSPHRASE_WORD_COUNT).toBe(7772);
    expect(new Set(PASSPHRASE_WORDS).size).toBe(7772);
    expect(PASSPHRASE_WORDS.every((w) => /^[a-z]{3,9}$/.test(w))).toBe(true);
  });

  it('starts with the EFF list order', () => {
    expect(PASSPHRASE_WORDS.slice(0, 5)).toEqual(['abacus', 'abdomen', 'abdominal', 'abide', 'abiding']);
  });

  it('gives about 12.9 bits per word', () => {
    expect(BITS_PER_WORD).toBeGreaterThan(12.9);
    expect(BITS_PER_WORD).toBeLessThan(13);
  });
});

describe('passphraseEntropyBits', () => {
  it('scales with the word count', () => {
    expect(passphraseEntropyBits(5)).toBeCloseTo(64.6, 0);
    expect(passphraseEntropyBits(7)).toBeCloseTo(90.5, 0);
    expect(passphraseEntropyBits(3)).toBeLessThan(passphraseEntropyBits(5));
  });

  it('labels strength from the bits', () => {
    expect(passphraseStrengthLabel(30)).toBe('weak');
    expect(passphraseStrengthLabel(50)).toBe('fair');
    expect(passphraseStrengthLabel(70)).toBe('good');
    expect(passphraseStrengthLabel(90)).toBe('strong');
  });
});

describe('generatePassphrase', () => {
  it('joins words with hyphens by default', () => {
    const out = generatePassphrase({}, sequentialRandom());
    expect(out.text).toBe('abacus-abdomen-abdominal-abide-abiding');
    expect(out.words).toBe(5);
    expect(out.entropyBits).toBeCloseTo(64.6, 0);
  });

  it('respects the word count', () => {
    expect(generatePassphrase({ words: 3 }, sequentialRandom()).text).toBe('abacus-abdomen-abdominal');
    expect(generatePassphrase({ words: 7 }, sequentialRandom()).text.split('-')).toHaveLength(7);
  });

  it('supports other separators, including none', () => {
    expect(generatePassphrase({ words: 3, separator: ' ' }, sequentialRandom()).text).toBe('abacus abdomen abdominal');
    expect(generatePassphrase({ words: 3, separator: '' }, sequentialRandom()).text).toBe('abacusabdomenabdominal');
    expect(generatePassphrase({ words: 3, separator: '_' }, sequentialRandom()).text).toBe('abacus_abdomen_abdominal');
  });

  it('capitalises the first word or every word', () => {
    expect(generatePassphrase({ words: 3, capitalize: 'first' }, sequentialRandom()).text).toBe(
      'Abacus-abdomen-abdominal',
    );
    expect(generatePassphrase({ words: 3, capitalize: 'all' }, sequentialRandom()).text).toBe(
      'Abacus-Abdomen-Abdominal',
    );
  });

  it('appends a two-digit number when asked', () => {
    // Words take values 0-4; the number takes value 5 -> 10 + (5 % 90) = 15.
    expect(generatePassphrase({ words: 5, addNumber: true }, sequentialRandom()).text).toBe(
      'abacus-abdomen-abdominal-abide-abiding-15',
    );
  });

  it('rejects out-of-range word counts', () => {
    expect(() => generatePassphrase({ words: 2 })).toThrow('3-10');
    expect(() => generatePassphrase({ words: 11 })).toThrow('3-10');
    expect(() => generatePassphrase({ words: 4.5 })).toThrow('3-10');
  });

  it('rejects a bad capitalise mode', () => {
    expect(() => generatePassphrase({ capitalize: 'random' as never })).toThrow('none, first or all');
  });
});

describe('generatePassphrases', () => {
  it('generates the requested count', () => {
    const out = generatePassphrases({ words: 3 }, 3, sequentialRandom());
    expect(out).toHaveLength(3);
    expect(out[0].text).toBe('abacus-abdomen-abdominal');
    expect(out[1].text).toBe('abide-abiding-ability');
    expect(out[2].text).toBe('ablaze-able-abnormal');
  });

  it('defaults to five passphrases', () => {
    expect(generatePassphrases({}, undefined, sequentialRandom())).toHaveLength(5);
  });

  it('rejects out-of-range counts', () => {
    expect(() => generatePassphrases({}, 0)).toThrow('1-10');
    expect(() => generatePassphrases({}, 11)).toThrow('1-10');
  });

  it('uses real cryptographic randomness by default', () => {
    const a = generatePassphrase({ words: 6 });
    const b = generatePassphrase({ words: 6 });
    expect(a.text).not.toBe(b.text);
    expect(a.text.split('-')).toHaveLength(6);
    expect(a.text.split('-').every((w) => PASSPHRASE_WORDS.includes(w.toLowerCase()))).toBe(true);
  });
});
