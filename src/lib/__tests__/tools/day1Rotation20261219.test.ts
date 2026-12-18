// Eduvelto — Day-1 tools rotation regression (19 Dec 2026).
//
// reading-speed-calculator + decibel-calculator were two of the five
// batch-1 Phase-2 failures, fixed in final QA; this is their scheduled
// regression recheck with edge inputs. Expected values are hand-checked
// arithmetic, not copied from the implementation.
import { describe, expect, it } from 'vitest';
import { decibelCalculatorSpec } from '../../tools/specs/decibelCalculator';
import { readingSpeedCalculatorSpec } from '../../tools/specs/readingSpeedCalculator';

describe('decibel-calculator regression (19 Dec 2026)', () => {
  const compute = decibelCalculatorSpec.compute;

  it('power ratio: 100 W vs 1 W is +20 dB; inverse is −20 dB', () => {
    const r = compute({ mode: 'power', value1: 100, value2: 1 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('20 dB');
    const inv = compute({ mode: 'power', value1: 1, value2: 100 });
    expect(inv.ok).toBe(true);
    if (inv.ok) expect(inv.headline).toBe('-20 dB');
  });

  it('amplitude ratio: 10 V vs 1 V is +20 dB (20·log10, not 10·log10)', () => {
    const r = compute({ mode: 'amplitude', value1: 10, value2: 1 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('20 dB');
  });

  it('equal values are 0 dB, never -0', () => {
    const r = compute({ mode: 'power', value1: 5, value2: 5 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('0 dB');
  });

  it('doubling power is ≈3.01 dB', () => {
    const r = compute({ mode: 'power', value1: 2, value2: 1 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('3.01 dB');
  });

  it('accepts Bangla-digit strings', () => {
    const r = compute({ mode: 'power', value1: '১০০', value2: '১' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('20 dB');
  });

  it('rejects zero, negative, blank, boolean and unknown mode', () => {
    expect(compute({ mode: 'power', value1: 0, value2: 1 }).ok).toBe(false);
    expect(compute({ mode: 'power', value1: -10, value2: 1 }).ok).toBe(false);
    expect(compute({ mode: 'power', value1: '', value2: 1 }).ok).toBe(false);
    expect(compute({ mode: 'power', value1: true, value2: 1 }).ok).toBe(false);
    expect(compute({ mode: 'voltage', value1: 10, value2: 1 }).ok).toBe(false);
  });

  it('rejects an overflowing ratio instead of showing Infinity', () => {
    expect(compute({ mode: 'power', value1: 1e308, value2: 1e-308 }).ok).toBe(false);
  });
});

describe('reading-speed-calculator regression (19 Dec 2026)', () => {
  const compute = readingSpeedCalculatorSpec.compute;

  it('worked example: the default passage in 0.25 min is 204 WPM', () => {
    const r = compute(readingSpeedCalculatorSpec.example.inputs);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe(readingSpeedCalculatorSpec.example.headline);
  });

  it('100 words in 0.5 min is 200 WPM (Fast boundary)', () => {
    const passage = Array.from({ length: 100 }, () => 'word').join(' ');
    const r = compute({ passage, minutes: 0.5 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.headline).toBe('200 WPM');
      expect(r.tiles?.[2]?.value).toBe('Fast');
    }
  });

  it('counts Bangla words and ignores punctuation-only tokens', () => {
    const r = compute({ passage: 'আমি প্রতিদিন বই পড়ি — !!!', minutes: 1 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('4 WPM');
  });

  it('accepts Bangla-digit minutes', () => {
    const r = compute({ passage: 'one two three four five', minutes: '০.৫' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.headline).toBe('10 WPM');
  });

  it('rejects empty/punctuation-only passage and non-text passage', () => {
    expect(compute({ passage: '', minutes: 1 }).ok).toBe(false);
    expect(compute({ passage: '— !!! ???', minutes: 1 }).ok).toBe(false);
    expect(compute({ passage: true, minutes: 1 }).ok).toBe(false);
    expect(compute({ passage: 123, minutes: 1 }).ok).toBe(false);
  });

  it('rejects zero, negative, over-600 and blank minutes', () => {
    expect(compute({ passage: 'hello world', minutes: 0 }).ok).toBe(false);
    expect(compute({ passage: 'hello world', minutes: -1 }).ok).toBe(false);
    expect(compute({ passage: 'hello world', minutes: 601 }).ok).toBe(false);
    expect(compute({ passage: 'hello world', minutes: '' }).ok).toBe(false);
    expect(compute({ passage: 'hello world', minutes: true }).ok).toBe(false);
  });

  it('rejects an implausible >2000 WPM (mistyped time)', () => {
    const passage = Array.from({ length: 50 }, () => 'word').join(' ');
    expect(compute({ passage, minutes: 0.01 }).ok).toBe(false);
  });
});
