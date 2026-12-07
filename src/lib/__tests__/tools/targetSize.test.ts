import { describe, it, expect } from 'vitest';
import { effectiveTargetBytes } from '../../tools/targetSize';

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
