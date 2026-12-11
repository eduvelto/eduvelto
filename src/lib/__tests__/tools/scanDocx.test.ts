// Scanner DOCX export — images + OCR text (v0.2.8, Phase 3).
// The .docx is verified for real: Packer output unzipped with
// fflate, document.xml checked for the OCR text and the honest
// label, and the media part checked for the embedded image.
import { describe, it, expect } from 'vitest';
import { unzipSync } from 'fflate';
import {
  buildScanDocx,
  fitDocxImageSize,
  scanDocxFileName,
} from '../../tools/scanDocx';

/** A minimal 1x1 red PNG (real bytes, so docx embeds it). */
const RED_PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
  0xde, 0x00, 0x00, 0x00, 0x0c, 0x49, 0x44, 0x41, 0x54, 0x08, 0xd7, 0x63, 0xf8, 0xcf, 0xc0, 0x00,
  0x00, 0x03, 0x01, 0x01, 0x00, 0x18, 0xdd, 0x8d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e,
  0x44, 0xae, 0x42, 0x60, 0x82,
]);

function pngBlob(): Blob {
  return new Blob([RED_PNG as BlobPart], { type: 'image/png' });
}

async function docxXml(blob: Blob): Promise<{ xml: string; names: string[] }> {
  const files = unzipSync(new Uint8Array(await blob.arrayBuffer()));
  const xmlBytes = files['word/document.xml'];
  expect(xmlBytes).toBeDefined();
  return { xml: new TextDecoder().decode(xmlBytes), names: Object.keys(files) };
}

describe('fitDocxImageSize', () => {
  it('keeps small images as-is', () => {
    expect(fitDocxImageSize(400, 300)).toEqual({ width: 400, height: 300 });
  });

  it('scales a wide image down to the max width', () => {
    expect(fitDocxImageSize(1200, 800)).toEqual({ width: 600, height: 400 });
  });

  it('falls back to a portrait size for bad dimensions', () => {
    expect(fitDocxImageSize(0, 0)).toEqual({ width: 600, height: 848 });
  });
});

describe('buildScanDocx', () => {
  it('embeds the page image and the OCR text under it', async () => {
    const blob = await buildScanDocx([
      { image: pngBlob(), width: 100, height: 200, ocrText: 'Hello scanned world' },
    ]);
    expect(blob.type).toContain('officedocument');
    const { xml, names } = await docxXml(blob);
    expect(xml).toContain('Hello scanned world');
    expect(xml).toContain('images with OCR text');
    expect(names.some((n) => n.startsWith('word/media/'))).toBe(true);
  });

  it('labels a page with no OCR text honestly instead of inventing it', async () => {
    const blob = await buildScanDocx([{ image: pngBlob(), width: 100, height: 100 }]);
    const { xml } = await docxXml(blob);
    expect(xml).toContain('No text extracted from this page yet');
  });

  it('separates pages with a page break and numbers them', async () => {
    const blob = await buildScanDocx([
      { image: pngBlob(), width: 100, height: 100, ocrText: 'One' },
      { image: pngBlob(), width: 100, height: 100, ocrText: 'Two' },
    ]);
    const { xml } = await docxXml(blob);
    expect(xml).toContain('Page 1');
    expect(xml).toContain('Page 2');
    expect(xml).toContain('One');
    expect(xml).toContain('Two');
    expect(xml).toContain('w:br w:type="page"');
  });

  it('throws on zero pages', async () => {
    await expect(buildScanDocx([])).rejects.toThrow(/at least one page/);
  });
});

describe('scanDocxFileName', () => {
  it('sanitises and appends .docx', () => {
    expect(scanDocxFileName('scan')).toBe('scan.docx');
    expect(scanDocxFileName('my/report.pdf')).toBe('my-report.docx');
    expect(scanDocxFileName('')).toBe('scan.docx');
  });
});
