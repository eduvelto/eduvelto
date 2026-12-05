import { describe, it, expect } from 'vitest';
import { SIGNATURE_PRESETS, getSignaturePresetDims, signatureDimsFromMm, computeSignatureDims } from '../../tools/resizeSignature';

describe('signature presets', () => {
  it('6cm x 2cm @300dpi is 709x236px and 50mm x 20mm is 591x236px', () => {
    expect(getSignaturePresetDims('sixCmTwoCm')).toEqual({ width: 709, height: 236 });
    expect(getSignaturePresetDims('fiftyMmTwentyMm')).toEqual({ width: 591, height: 236 });
    expect(getSignaturePresetDims('teletalk300x80')).toEqual({ width: 300, height: 80 });
    expect(SIGNATURE_PRESETS.sixCmTwoCm.dpi).toBe(300);
  });
  it('custom mm + DPI converts via unitToPx', () => {
    expect(signatureDimsFromMm(60, 20, 300)).toEqual({ width: 709, height: 236 });
    expect(signatureDimsFromMm(60, 20, 150)).toEqual({ width: 354, height: 118 });
  });
});

describe('computeSignatureDims', () => {
  it('stretch gives the exact box', () => {
    expect(computeSignatureDims(800, 400, 709, 236, false)).toEqual({ width: 709, height: 236 });
  });
  it('keep-aspect fits inside the box', () => {
    expect(computeSignatureDims(800, 400, 709, 236, true)).toEqual({ width: 472, height: 236 });
  });
  it('rejects non-positive sizes', () => {
    expect(() => computeSignatureDims(0, 400, 709, 236, true)).toThrow(/above 0/);
    expect(() => computeSignatureDims(800, 400, 0, 236, true)).toThrow(/above 0/);
  });
});
