// Eduvelto — TOTP Code Generator engine tests (Privacy batch, 6 Dec 2026).
// Test vectors are RFC 6238 Appendix B (SHA-1/SHA-256/SHA-512).
// HMAC runs through Node's crypto.subtle, the same API the browser uses.

import { describe, expect, it } from 'vitest';
import {
  buildOtpauthUri,
  counterForTime,
  decodeBase32,
  encodeBase32,
  generateTotpSecret,
  hotp,
  parseOtpauthUri,
  secondsRemaining,
  totpCode,
} from '../../tools/totpGenerator';

const SHA1_SECRET_B32 = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'; // ASCII '12345678901234567890'
const SHA256_SECRET_B32 = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZA'; // '12345678901234567890123456789012'
const SHA512_SECRET_B32 =
  'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNA';

describe('Base32', () => {
  it('decodes the RFC secret and tolerates spaces and lower case', () => {
    const bytes = decodeBase32(SHA1_SECRET_B32);
    expect(new TextDecoder().decode(bytes)).toBe('12345678901234567890');
    expect(decodeBase32('gezd gnbv gy3t qojq gezd gnbv gy3t qojq')).toEqual(bytes);
    expect(decodeBase32(`${SHA1_SECRET_B32}====`)).toEqual(bytes);
  });

  it('round-trips through encode', () => {
    expect(encodeBase32(decodeBase32(SHA1_SECRET_B32))).toBe(SHA1_SECRET_B32);
    expect(encodeBase32(new TextEncoder().encode('Hello!'))).toBe('JBSWY3DPEE======'.replace(/=/g, ''));
  });

  it('rejects characters outside the alphabet', () => {
    expect(() => decodeBase32('GEZDGNBVGY3TQOJ!')).toThrow('not Base32');
    expect(() => decodeBase32('')).toThrow('secret key');
    expect(() => decodeBase32('   ')).toThrow('secret key');
  });
});

describe('generateTotpSecret', () => {
  it('makes a 32-character Base32 secret from 20 random bytes', () => {
    const a = generateTotpSecret();
    const b = generateTotpSecret();
    expect(a).toMatch(/^[A-Z2-7]{32}$/);
    expect(a).not.toBe(b);
    expect(decodeBase32(a)).toHaveLength(20);
  });

  it('rejects out-of-range lengths', () => {
    expect(() => generateTotpSecret(9)).toThrow('10-64');
    expect(() => generateTotpSecret(65)).toThrow('10-64');
  });
});

describe('hotp / RFC 6238 vectors (8 digits)', () => {
  const vectors: Array<{ time: number; sha1: string; sha256: string; sha512: string }> = [
    { time: 59, sha1: '94287082', sha256: '46119246', sha512: '90693936' },
    { time: 1111111109, sha1: '07081804', sha256: '68084774', sha512: '25091201' },
    { time: 1111111111, sha1: '14050471', sha256: '67062674', sha512: '99943326' },
    { time: 1234567890, sha1: '89005924', sha256: '91819424', sha512: '93441116' },
    { time: 2000000000, sha1: '69279037', sha256: '90698825', sha512: '38618901' },
    { time: 20000000000, sha1: '65353130', sha256: '77737706', sha512: '47863826' },
  ];

  it.each(vectors)('T=$time matches the RFC for all three hashes', async ({ time, sha1, sha256, sha512 }) => {
    const counter = Math.floor(time / 30);
    expect(await hotp(decodeBase32(SHA1_SECRET_B32), counter, 8, 'SHA-1')).toBe(sha1);
    expect(await hotp(decodeBase32(SHA256_SECRET_B32), counter, 8, 'SHA-256')).toBe(sha256);
    expect(await hotp(decodeBase32(SHA512_SECRET_B32), counter, 8, 'SHA-512')).toBe(sha512);
  });

  it('rejects other digit counts', async () => {
    await expect(hotp(decodeBase32(SHA1_SECRET_B32), 1, 7 as never, 'SHA-1')).rejects.toThrow('6 or 8');
  });
});

describe('totpCode', () => {
  it('gives the 6-digit code for the RFC time 59 (SHA-1)', async () => {
    const out = await totpCode(SHA1_SECRET_B32, { timeMs: 59 * 1000 });
    expect(out.code).toBe('287082');
    expect(out.digits).toBe(6);
    expect(out.period).toBe(30);
    expect(out.algorithm).toBe('SHA-1');
    expect(out.secondsRemaining).toBe(1);
  });

  it('shows the next code too', async () => {
    const out = await totpCode(SHA1_SECRET_B32, { timeMs: 59 * 1000 });
    expect(out.nextCode).toBe('359152');
  });

  it('changes code at the period boundary', async () => {
    const before = await totpCode(SHA1_SECRET_B32, { timeMs: 59 * 1000 });
    const after = await totpCode(SHA1_SECRET_B32, { timeMs: 60 * 1000 });
    expect(before.code).not.toBe(after.code);
    expect(after.secondsRemaining).toBe(30);
  });

  it('reads an otpauth:// URI directly', async () => {
    const out = await totpCode(
      'otpauth://totp/Example:ana@example.com?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&issuer=Example&algorithm=SHA1&digits=6&period=30',
      { timeMs: 59 * 1000 },
    );
    expect(out.code).toBe('287082');
  });

  it('rejects a bad secret', async () => {
    await expect(totpCode('not!base32', { timeMs: 1000 })).rejects.toThrow('Base32');
    await expect(totpCode('', { timeMs: 1000 })).rejects.toThrow('secret key');
  });

  it('rejects a bad period', async () => {
    await expect(totpCode(SHA1_SECRET_B32, { period: 0, timeMs: 1000 })).rejects.toThrow('1-300');
  });
});

describe('counter and countdown', () => {
  it('counts 30-second steps', () => {
    expect(counterForTime(59 * 1000, 30)).toBe(1);
    expect(counterForTime(60 * 1000, 30)).toBe(2);
    expect(counterForTime(89 * 1000, 30)).toBe(2);
  });

  it('counts the seconds left in the period', () => {
    expect(secondsRemaining(59 * 1000, 30)).toBe(1);
    expect(secondsRemaining(60 * 1000, 30)).toBe(30);
    expect(secondsRemaining(45 * 1000, 30)).toBe(15);
  });
});

describe('otpauth URIs', () => {
  it('parses a full provisioning URI', () => {
    const out = parseOtpauthUri(
      'otpauth://totp/Example:ana@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Example&algorithm=SHA256&digits=8&period=60',
    );
    expect(out).toEqual({
      secret: 'JBSWY3DPEHPK3PXP',
      label: 'ana@example.com',
      issuer: 'Example',
      digits: 8,
      period: 60,
      algorithm: 'SHA-256',
    });
  });

  it('defaults digits, period and algorithm', () => {
    const out = parseOtpauthUri('otpauth://totp/MyAccount?secret=JBSWY3DPEHPK3PXP');
    expect(out.label).toBe('MyAccount');
    expect(out.issuer).toBe('');
    expect(out.digits).toBe(6);
    expect(out.period).toBe(30);
    expect(out.algorithm).toBe('SHA-1');
  });

  it('rejects non-totp and secret-less links', () => {
    expect(() => parseOtpauthUri('otpauth://hotp/X?secret=JBSWY3DPEHPK3PXP')).toThrow('totp');
    expect(() => parseOtpauthUri('otpauth://totp/X?issuer=Example')).toThrow('no secret');
    expect(() => parseOtpauthUri('https://example.com')).toThrow('otpauth://');
  });

  it('builds a URI that parses back', () => {
    const uri = buildOtpauthUri({
      secret: 'jbswy3dpehpk3pxp',
      label: 'ana@example.com',
      issuer: 'Example',
      digits: 6,
      period: 30,
      algorithm: 'SHA-1',
    });
    expect(uri).toBe(
      'otpauth://totp/Example%3Aana%40example.com?secret=JBSWY3DPEHPK3PXP&issuer=Example&algorithm=SHA1&digits=6&period=30',
    );
    expect(parseOtpauthUri(uri).secret).toBe('JBSWY3DPEHPK3PXP');
  });

  it('buildOtpauthUri validates the secret', () => {
    expect(() => buildOtpauthUri({ secret: 'bad!' })).toThrow('Base32');
    expect(() => buildOtpauthUri({ secret: '' })).toThrow('secret is needed');
  });
});
