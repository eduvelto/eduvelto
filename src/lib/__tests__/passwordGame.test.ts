// Eduvelto Games — Password Game logic tests (2 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  checkPassword,
  emptyPasswordBest,
  isPrime,
  loadPasswordBest,
  PASSWORD_RULES,
  passwordDigitSum,
  passwordDigits,
  passwordHasDistrict,
  passwordPercentile,
  passwordShareText,
} from '../passwordGame';

const CTX = { monthEn: 'December' };

/**
 * The documented winning password — the probe must reach a win
 * with it (in December; the month rule needs the current month).
 * Dhaka (district) · 2689 (4 digits, sum 25, prime 2689) ·
 * December (current month) · queen (chess) · apple (fruit) ·
 * lion (animal) · red (colour) · bangla · book · ! (special) ·
 * zz (padding to the prime length 47).
 */
const WINNING_PASSWORD = 'Dhaka2689Decemberqueenapplelionredbanglabook!zz';

describe('password game rules', () => {
  it('has 18 sequential rules', () => {
    expect(PASSWORD_RULES).toHaveLength(18);
  });

  it('every rule has an id, a test, and both language labels', () => {
    const ids = new Set<string>();
    for (const rule of PASSWORD_RULES) {
      expect(rule.id).toMatch(/^[a-z0-9-]+$/);
      expect(ids.has(rule.id)).toBe(false);
      ids.add(rule.id);
      expect(typeof rule.test).toBe('function');
      expect(rule.labelEn.trim().length).toBeGreaterThan(0);
      expect(rule.labelBn.trim().length).toBeGreaterThan(0);
    }
  });

  it('unlocks one rule at a time and counts only the leading streak', () => {
    const empty = checkPassword('', CTX);
    expect(empty.unlocked).toBe(0);
    expect(empty.won).toBe(false);

    const short = checkPassword('abc', CTX);
    expect(short.unlocked).toBe(0);

    const five = checkPassword('abcde', CTX);
    expect(five.unlocked).toBe(1);
  });

  it('a digit unlocks the second rule only when present', () => {
    expect(checkPassword('abcde2', CTX).unlocked).toBe(2);
    expect(checkPassword('abcde', CTX).unlocked).toBe(1);
  });

  it('the digit-sum rule needs 25 exactly', () => {
    expect(passwordDigitSum('Dhaka2689')).toBe(25);
    expect(passwordDigitSum('Dhaka111')).toBe(3);
    // 2689 is prime, so the digits-prime rule also passes here.
    expect(isPrime(2689)).toBe(true);
    expect(passwordDigits('Dhaka2689')).toBe('2689');
  });

  it('the district rule accepts a Bangladesh district and rejects others', () => {
    expect(passwordHasDistrict('Dhaka2689')).toBe(true);
    expect(passwordHasDistrict('London2689')).toBe(false);
    expect(passwordHasDistrict('Coxsbazar2689')).toBe(true);
    expect(passwordHasDistrict('Chattogram2689')).toBe(true);
  });

  it('the Roman rule needs a Roman letter (V, X, L, C, D or M)', () => {
    // Dhaka itself carries a D, so it passes on its own.
    expect(PASSWORD_RULES[4].test('Dhaka2689', CTX)).toBe(true);
    expect(PASSWORD_RULES[4].test('Khulna2689', CTX)).toBe(false);
    expect(PASSWORD_RULES[4].test('Khulna2689X', CTX)).toBe(true);
  });

  it('the prime-length rule only passes on a prime total length', () => {
    expect(PASSWORD_RULES[15].test('Dhaka2689zVII', CTX)).toBe(true); // 13 chars
    expect(PASSWORD_RULES[15].test('Dhaka2689zVIIX', CTX)).toBe(false); // 14 chars
  });

  it('the month rule follows the context month', () => {
    expect(PASSWORD_RULES[8].test('december', CTX)).toBe(true);
    expect(PASSWORD_RULES[8].test('january', CTX)).toBe(false);
    expect(PASSWORD_RULES[8].test('january', { monthEn: 'January' })).toBe(true);
  });

  it('the winning password passes all 18 rules', () => {
    const result = checkPassword(WINNING_PASSWORD, CTX);
    expect(result.won).toBe(true);
    expect(result.unlocked).toBe(18);
    expect(result.met.every(Boolean)).toBe(true);
  });

  it('typing the winning password never breaks an earlier rule', () => {
    let prev = 0;
    for (let i = 1; i <= WINNING_PASSWORD.length; i++) {
      const partial = WINNING_PASSWORD.slice(0, i);
      const result = checkPassword(partial, CTX);
      expect(result.unlocked).toBeGreaterThanOrEqual(prev);
      prev = result.unlocked;
    }
    expect(checkPassword(WINNING_PASSWORD, CTX).won).toBe(true);
  });
});

describe('password game best score and share', () => {
  it('loads an empty best when there is no saved best (node has no window)', () => {
    expect(loadPasswordBest()).toEqual(emptyPasswordBest());
    expect(loadPasswordBest().maxRules).toBe(0);
    expect(loadPasswordBest().bestTimeMs).toBe(0);
  });

  it('percentile rises with the rule count', () => {
    expect(passwordPercentile(0)).toBe(40);
    expect(passwordPercentile(18)).toBe(99);
  });

  it('share text carries the rule count and the game link', () => {
    const text = passwordShareText(18, true, 60000, 'en');
    expect(text).toContain('18');
    expect(text).toContain('eduvelto.com/games/password-game');
  });
});
