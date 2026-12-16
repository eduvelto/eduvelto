import { describe, it, expect } from 'vitest';
import { effectiveTargetBytes, encodeUnderTarget, parseMaxKbInput } from '../../tools/targetSize';

describe('effectiveTargetBytes (Pi7 safety margin, 7 Dec 2026)', () => {
  it('aims 2 KB under a 100 KB target', () => {
    expect(effectiveTargetBytes(100 * 1024)).toBe(100 * 1024 - 2048);
  });
  it('aims 2% under a small target (smaller than 2 KB)', () => {
    expect(effectiveTargetBytes(2000)).toBe(2000 - 40);
    expect(effectiveTargetBytes(100)).toBe(100 - 2);
  });
  it('never goes below 1 byte', () => {
    expect(effectiveTargetBytes(1)).toBe(1);
  });
  it('throws for non-positive targets', () => {
    expect(() => effectiveTargetBytes(0)).toThrow(/positive number/);
    expect(() => effectiveTargetBytes(-50)).toThrow(/positive number/);
  });
});

describe('parseMaxKbInput (exact-KB field, 17 Dec 2026)', () => {
  it('blank means no target', () => {
    expect(parseMaxKbInput('')).toEqual({ kb: null, invalid: false });
    expect(parseMaxKbInput('   ')).toEqual({ kb: null, invalid: false });
  });
  it('parses ASCII and Bangla digits', () => {
    expect(parseMaxKbInput('100')).toEqual({ kb: 100, invalid: false });
    expect(parseMaxKbInput(' ৬০ ')).toEqual({ kb: 60, invalid: false });
    expect(parseMaxKbInput('60.5')).toEqual({ kb: 60.5, invalid: false });
  });
  it('garbage, zero and negatives are invalid, never silently ignored', () => {
    expect(parseMaxKbInput('abc').invalid).toBe(true);
    expect(parseMaxKbInput('0').invalid).toBe(true);
    expect(parseMaxKbInput('-5').invalid).toBe(true);
  });
});

describe('encodeUnderTarget (fixed dimensions, quality steps down)', () => {
  const fake = (sizeAt: (q: number) => number) => async (q: number) =>
    new Blob([new Uint8Array(sizeAt(q))], { type: 'image/jpeg' });

  it('delivers the highest quality that fits under the target', async () => {
    // size = q * 200000; target 100 KB = 102400 B, effective 100352 B.
    // q .52 -> 104000 (over), q .47 -> 94000 (fits): 10 encodes.
    const result = await encodeUnderTarget(fake((q) => Math.round(q * 200000)), 100 * 1024);
    expect(result.met).toBe(true);
    expect(result.quality).toBe(0.47);
    expect(result.blob.size).toBe(94000);
    expect(result.attempts).toBe(10);
  });

  it('stops at the first encode when it already fits', async () => {
    const result = await encodeUnderTarget(fake(() => 1000), 100 * 1024);
    expect(result).toMatchObject({ met: true, quality: 0.92, attempts: 1 });
  });

  it('reports met:false honestly when nothing fits, delivering the smallest', async () => {
    // Constant size: quality steps .92 down to the .30 floor = 14 encodes.
    const result = await encodeUnderTarget(fake(() => 500000), 100 * 1024);
    expect(result.met).toBe(false);
    expect(result.blob.size).toBe(500000);
    expect(result.attempts).toBe(14);
  });

  it('rejects a non-positive target', async () => {
    await expect(encodeUnderTarget(fake(() => 1), 0)).rejects.toThrow(/positive number/);
  });
});
