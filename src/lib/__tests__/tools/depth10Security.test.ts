import { describe, expect, it } from 'vitest';
import { passwordStrength } from '../../tools/passwordRandom';
import { generatePassphrase, passphraseEntropyBits } from '../../tools/passphraseGenerator';
import { decodeBase32, parseOtpauthUri, totpCode } from '../../tools/totpGenerator';
import { base64Decode, encryptText, unpackEncryptedBlock } from '../../tools/textEncrypt';
import { decryptText } from '../../tools/textDecrypt';
import { normalizeBarcodeValue, upcCheckDigit, validateBarcodeValue } from '../../tools/qrBarcode';
import { buildWhatsAppLink, normalizePhone } from '../../tools/whatsappLink';
import { detectCardBrand, luhnCheck, validateCardNumber } from '../../tools/cardValidator';

describe('depth10 security probes', () => {
  it('password: common word with padding is not Strong, crack time is honest', () => {
    const r = passwordStrength('Password123!');
    expect(r.score).toBeLessThanOrEqual(1);
    expect(r.entropyBits).toBeLessThanOrEqual(28);
    expect(r.issues.join(' ')).toMatch(/common/i);
  });
  it('password: repeated single character is not Fair with a long crack time', () => {
    const r = passwordStrength('aaaaaaaaaaaa');
    expect(r.score).toBeLessThanOrEqual(1);
    expect(r.crackTimeText).toMatch(/second/);
  });
  it('password: Bangla UI gets Bangla issues and crack time', () => {
    const r = passwordStrength('rahim123', 'bn');
    expect(r.issues.join(' ') + r.suggestions.join(' ')).toMatch(/[\u0980-\u09FF]/);
    expect(r.crackTimeText).toMatch(/[\u0980-\u09FF]/);
    expect(r.score).toBe(2);
  });
  it('passphrase: added number counts toward entropy', () => {
    expect(passphraseEntropyBits(5, true)).toBeGreaterThan(passphraseEntropyBits(5));
    const seq = (buf: Uint32Array) => { buf[0] = 7; };
    expect(generatePassphrase({ words: 5, addNumber: true }, seq).entropyBits)
      .toBe(passphraseEntropyBits(5, true));
  });
  it('totp: non-canonical Base32 trailing bits rejected', () => {
    expect(decodeBase32('MY======')).toEqual(new Uint8Array([0x66]));
    expect(() => decodeBase32('MZ======')).toThrow();
  });
  it('totp: too-short secret and bad time rejected; strict period parsing', async () => {
    await expect(totpCode('JBSWY3DP', { timeMs: 59000 })).rejects.toThrow(/short|bytes/i);
    await expect(totpCode('JBSWY3DPEHPK3PXP', { timeMs: Number.NaN })).rejects.toThrow(/time/i);
    expect(() => parseOtpauthUri('otpauth://totp/x?secret=JBSWY3DPEHPK3PXP&period=30.0')).toThrow();
  });
  it('encrypt: emoji-only short password and space-only password rejected', async () => {
    await expect(encryptText('hello', '🔐🔐🔐🔐')).rejects.toThrow(/8/);
    await expect(encryptText('hello', '        ')).rejects.toThrow();
  });
  it('encrypt/decrypt: Bangla + emoji round-trip; non-canonical base64 rejected', async () => {
    const block = await encryptText('আসসালামু আলাইকুম 🔐', 'correct horse battery');
    await expect(decryptText(block, 'correct horse battery')).resolves.toBe('আসসালামু আলাইকুম 🔐');
    expect(() => base64Decode('AB==')).toThrow();
    expect(() => unpackEncryptedBlock(new Uint8Array(29))).toThrow(/short/i);
  });
  it('barcode: UPC check digit validated and computed', () => {
    expect(upcCheckDigit('03600029145')).toBe('2');
    expect(() => validateBarcodeValue('UPC', '036000291453')).toThrow(/should be 2/);
    expect(() => validateBarcodeValue('UPC', '036000291452')).not.toThrow();
  });
  it('barcode: Bangla digits normalised; CODE128 rejects Bangla; CODE39 rejects ß', () => {
    expect(normalizeBarcodeValue('EAN13', '৮৯০১০৩০৮৯৫২৩')).toBe('890103089523');
    expect(() => validateBarcodeValue('CODE128', 'হ্যালো')).toThrow(/CODE128/);
    expect(() => validateBarcodeValue('CODE39', 'ß')).toThrow(/CODE39/);
  });
  it('whatsapp: 00 prefix, +880 trunk zero, letters, bad BD prefix', () => {
    expect(normalizePhone('008801712345678')).toBe('8801712345678');
    expect(buildWhatsAppLink('+880 01712345678', '')).toBe('https://wa.me/8801712345678');
    expect(() => buildWhatsAppLink('017abc12345678', '')).toThrow();
    expect(() => buildWhatsAppLink('01212345678', '')).toThrow();
    expect(() => buildWhatsAppLink('0171234567', '')).toThrow();
    expect(buildWhatsAppLink('০১৭১২৩৪৫৬৭৮', 'হ্যালো')).toContain('https://wa.me/8801712345678?text=');
  });
  it('card: precise brand ranges, brand length, Bangla digits, luhn guard', () => {
    expect(detectCardBrand('2221000000000000')).toBe('Mastercard');
    expect(detectCardBrand('2721000000000000')).toBe('Unknown');
    expect(detectCardBrand('6200000000000000')).toBe('Unknown');
    expect(detectCardBrand('6011000000000000')).toBe('Discover');
    expect(luhnCheck('')).toBe(false);
    expect(validateCardNumber('৪২৪২ ৪২৪২ ৪২৪২ ৪২৪২').luhnValid).toBe(true);
    // Amex prefix but 16 digits, Luhn-valid: not structurally valid for the brand.
    const v = validateCardNumber('3782822463100052');
    expect(v.luhnValid).toBe(true);
    expect(v.brand).toBe('American Express');
    expect(v.structurallyValid).toBe(false);
  });
});
