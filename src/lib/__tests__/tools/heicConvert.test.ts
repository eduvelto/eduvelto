// HEIC to PNG / HEIC to WebP — unit tests (Images batch, 6 Dec 2026).
//
// heic2any needs a browser (`window` at import time), so the real
// conversion cannot run in Node — it is verified in a live browser
// (Playwright), where a real HEIC sample becomes a real PNG/WebP.
// What Node CAN verify, and does here: quality validation, output
// naming, and that the bundled test fixture is a genuine HEIC file
// (ISO-BMFF `ftyp` box, major brand `heic`).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { heicOutputFileName, validateHeicWebpQuality } from '../../tools/heicConvert';
import { isHeicFile } from '../../tools/heicToJpg';

const SAMPLE_HEIC = fileURLToPath(
  new URL('./fixtures/sample.heic', import.meta.url),
);

describe('heicOutputFileName / validateHeicWebpQuality', () => {
  it('names PNG and WebP from the HEIC name', () => {
    expect(heicOutputFileName('IMG_1234.HEIC', 'png')).toBe('IMG_1234.png');
    expect(heicOutputFileName('a/b/photo.heif', 'webp')).toBe('photo.webp');
    expect(heicOutputFileName('plain', 'png')).toBe('plain.png');
  });

  it('accepts WebP quality 0.1–1', () => {
    expect(() => validateHeicWebpQuality(0.85)).not.toThrow();
    expect(() => validateHeicWebpQuality(0.05)).toThrow(/quality/);
    expect(() => validateHeicWebpQuality(1.5)).toThrow(/quality/);
    expect(() => validateHeicWebpQuality(Number.NaN)).toThrow(/quality/);
  });

  it('rejects non-HEIC input at the gate', () => {
    expect(isHeicFile(new Blob([], { type: 'image/jpeg' }), 'photo.jpg')).toBe(false);
    expect(isHeicFile(new Blob([], { type: 'image/heic' }), 'photo.heic')).toBe(true);
  });
});

describe('sample.heic fixture (real HEIC file)', () => {
  it('is a genuine HEIC: ISO-BMFF ftyp box, major brand "heic"', () => {
    const bytes = readFileSync(SAMPLE_HEIC);
    expect(bytes.length).toBeGreaterThan(0);
    expect(bytes.subarray(4, 8).toString('ascii')).toBe('ftyp');
    expect(bytes.subarray(8, 12).toString('ascii')).toBe('heic');
  });
});
