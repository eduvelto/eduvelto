// Regression tests from the 16 Dec 2026 top-tools runtime audit.
import { describe, expect, it } from 'vitest';
import { primeCheck, solveProportion, PRIME_LIMIT } from '../../tools/mathTools';
import { buildQrPayload } from '../../tools/qrBarcode';
import { convertHeicToPng } from '../../tools/heicConvert';
import { mergePdfs } from '../../tools/pdfPageOps';

describe('runtime audit regressions', () => {
  it('primeCheck at the limit terminates and finds the next prime above it', () => {
    const r = primeCheck(PRIME_LIMIT);
    expect(r).not.toBeNull();
    expect(r!.nextPrime).toBeGreaterThan(PRIME_LIMIT);
    expect(r!.prevPrime).toBe(999999999989);
  });

  it('proportion with a zero denominator term is rejected', () => {
    expect(solveProportion(3, 0, 9)).toBeNull();
    expect(solveProportion(3, 6, 9)).toBe(18);
  });

  it('Wi-Fi QR payload escapes separators and omits password for nopass', () => {
    expect(
      buildQrPayload('wifi', { ssid: 'a;b', password: 'p;ss:1', encryption: 'WPA' }),
    ).toBe('WIFI:T:WPA;S:a\\;b;P:p\\;ss\\:1;;');
    expect(
      buildQrPayload('wifi', { ssid: 'open', password: 'typed', encryption: 'nopass' }),
    ).toBe('WIFI:T:nopass;S:open;;');
  });

  it('HEIC with empty MIME type is accepted by filename (decode may still fail)', async () => {
    const blob = new Blob(['not-a-real-heic'], { type: '' });
    await expect(convertHeicToPng(blob, 'photo.heic')).rejects.not.toThrow(/Only HEIC/);
    await expect(convertHeicToPng(blob, 'photo.jpg')).rejects.toThrow(/Only HEIC/);
  });

  it('merge rotation is additive on pre-rotated pages', async () => {
    const { PDFDocument, degrees } = await import('pdf-lib');
    const make = async (rot: number) => {
      const doc = await PDFDocument.create();
      const page = doc.addPage([200, 200]);
      if (rot) page.setRotation(degrees(rot));
      return new Blob([await doc.save() as BlobPart], { type: 'application/pdf' });
    };
    const r = await mergePdfs([
      { blob: await make(90), name: 'a.pdf', rotations: { 1: 90 } },
      { blob: await make(0), name: 'b.pdf' },
    ]);
    const out = await PDFDocument.load(await r.blob.arrayBuffer());
    expect(out.getPage(0).getRotation().angle).toBe(180);
    expect(out.getPage(1).getRotation().angle).toBe(0);
  });
});
