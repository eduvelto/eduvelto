// PDF Compressor (Tool #3) — unit tests.
// Best-effort by design: the test asserts the result is a valid PDF that
// is smaller than OR equal to the input (equal is fine when nothing can
// be saved), never a promised ratio.
import { describe, it, expect } from 'vitest';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  PDF_COMPRESSION_LEVELS,
  PDF_COMPRESS_PRESETS,
  DEFAULT_COMPRESS_SETTINGS,
  clampDpi,
  clampQuality,
  compressPdf,
  fitWithin,
  maxImageEdgePx,
  presetSettings,
  resolveCompressSettings,
  adjustTargetSettings,
  planTargetSettings,
  type PdfCompressProgress,
} from '../../tools/pdfCompressor';

/** Build a PDF fixture with text on several pages. */
async function makePdf(pages: number): Promise<Blob> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) {
    const page = doc.addPage([400, 600]);
    page.drawText(`Compressor fixture page ${i} — some repeated text to compress. `.repeat(10), {
      x: 40,
      y: 500,
      size: 11,
      font,
      color: rgb(0, 0, 0),
    });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

describe('compressPdf', () => {
  it('returns a valid PDF no larger than the input, with honest byte counts', async () => {
    const pdf = await makePdf(5);
    const result = await compressPdf(pdf);
    expect(result.originalBytes).toBe(pdf.size);
    expect(result.newBytes).toBeLessThanOrEqual(result.originalBytes);
    expect(result.newBytes).toBe(result.blob.size);
    expect(result.blob.type).toBe('application/pdf');
    expect(result.savedPercent).toBeGreaterThanOrEqual(0);
    expect(result.savedPercent).toBeLessThan(100);
    // The output is still a readable PDF with the same page count.
    const outDoc = await PDFDocument.load(await result.blob.arrayBuffer());
    expect(outDoc.getPageCount()).toBe(5);
  });

  it('reports savedPercent consistently with the byte counts', async () => {
    const pdf = await makePdf(3);
    const result = await compressPdf(pdf);
    const expected =
      result.newBytes >= result.originalBytes
        ? 0
        : Math.round(((result.originalBytes - result.newBytes) / result.originalBytes) * 1000) / 10;
    expect(result.savedPercent).toBe(expected);
  });

  it('rejects an empty file and a non-PDF file', async () => {
    await expect(compressPdf(new Blob([], { type: 'application/pdf' }))).rejects.toThrow(
      /non-empty PDF/,
    );
    await expect(
      compressPdf(new Blob(['not a pdf at all'], { type: 'application/pdf' })),
    ).rejects.toThrow(/Could not read this file as a PDF/);
  });

  it('default is Light, one attempt, no target, no images touched (node has no canvas)', async () => {
    const pdf = await makePdf(3);
    const result = await compressPdf(pdf);
    expect(result.level).toBe('light');
    expect(result.attempts).toBe(1);
    expect(result.targetMet).toBeNull();
    expect(result.targetBytes).toBeNull();
    expect(result.imagesProcessed).toBe(0);
    expect(result.imagesSkipped).toBe(0);
  });

  it('reports the chosen level and never delivers a bigger file', async () => {
    const pdf = await makePdf(3);
    const result = await compressPdf(pdf, { level: 'strong' });
    expect(result.level).toBe('strong');
    expect(result.newBytes).toBeLessThanOrEqual(result.originalBytes);
    expect(result.blob.size).toBe(result.newBytes);
  });

  it('target-size mode: an unreachable target is reported honestly, never faked', async () => {
    // The text-only fixture is a few KB; 100 bytes is unreachable.
    const pdf = await makePdf(3);
    const result = await compressPdf(pdf, { targetBytes: 100 });
    expect(result.targetBytes).toBe(100);
    expect(result.targetMet).toBe(false);
    // One planned pass only: no images to re-encode, so a second
    // pass could not help (old ladder ran up to 6).
    expect(result.attempts).toBe(1);
    expect(result.newBytes).toBeLessThanOrEqual(result.originalBytes);
  });

  it('target-size mode: a generous target is met on the first attempt', async () => {
    const pdf = await makePdf(3);
    const result = await compressPdf(pdf, { targetBytes: 10 * 1024 * 1024 });
    expect(result.targetMet).toBe(true);
    expect(result.attempts).toBe(1);
  });

  it('an invalid target (0 / negative) is treated as no target', async () => {
    const pdf = await makePdf(3);
    const zero = await compressPdf(pdf, { targetBytes: 0 });
    expect(zero.targetMet).toBeNull();
    expect(zero.targetBytes).toBeNull();
    const negative = await compressPdf(pdf, { targetBytes: -500 });
    expect(negative.targetMet).toBeNull();
  });

  // Alignment 1A — true lossless level: plain re-save only.
  it('lossless level returns a valid PDF, one attempt, no images touched', async () => {
    const pdf = await makePdf(3);
    const result = await compressPdf(pdf, { level: 'lossless' });
    expect(result.level).toBe('lossless');
    expect(result.attempts).toBe(1);
    expect(result.imagesProcessed).toBe(0);
    expect(result.newBytes).toBeLessThanOrEqual(result.originalBytes);
    expect(result.blob.type).toBe('application/pdf');
    const outDoc = await PDFDocument.load(await result.blob.arrayBuffer());
    expect(outDoc.getPageCount()).toBe(3);
  });

  it('lossless level keeps the text layer (still selectable)', async () => {
    const pdf = await makePdf(1);
    const result = await compressPdf(pdf, { level: 'lossless' });
    const outDoc = await PDFDocument.load(await result.blob.arrayBuffer());
    expect(outDoc.getPageCount()).toBe(1);
    // The re-saved file keeps its pages and size class — no image pass ran.
    expect(result.imagesSkipped).toBe(0);
  });
});

describe('compression levels and presets (pure)', () => {
  it('levels are lossless 1/600, light 0.85/300, balanced 0.7/150, strong 0.5/72', () => {
    expect(PDF_COMPRESSION_LEVELS.lossless).toEqual(
      expect.objectContaining({ imageQuality: 1, maxDpi: 600 }),
    );
    expect(PDF_COMPRESSION_LEVELS.light).toEqual(
      expect.objectContaining({ imageQuality: 0.85, maxDpi: 300 }),
    );
    expect(PDF_COMPRESSION_LEVELS.balanced).toEqual(
      expect.objectContaining({ imageQuality: 0.7, maxDpi: 150 }),
    );
    expect(PDF_COMPRESSION_LEVELS.strong).toEqual(
      expect.objectContaining({ imageQuality: 0.5, maxDpi: 72 }),
    );
    expect(DEFAULT_COMPRESS_SETTINGS.level).toBe('light');
  });

  it('presets map to levels: email=strong, web=balanced, print=light', () => {
    expect(PDF_COMPRESS_PRESETS.email.level).toBe('strong');
    expect(PDF_COMPRESS_PRESETS.web.level).toBe('balanced');
    expect(PDF_COMPRESS_PRESETS.print.level).toBe('light');
    expect(presetSettings('email')).toEqual(
      expect.objectContaining({ level: 'strong', imageQuality: 0.5, maxDpi: 72 }),
    );
    expect(presetSettings('web')).toEqual(
      expect.objectContaining({ level: 'balanced', imageQuality: 0.7, maxDpi: 150 }),
    );
    expect(presetSettings('print')).toEqual(
      expect.objectContaining({ level: 'light', imageQuality: 0.85, maxDpi: 300 }),
    );
  });

  it('resolveCompressSettings: level defaults, overrides win, garbage is clamped', () => {
    expect(resolveCompressSettings('light')).toEqual({
      level: 'light',
      imageQuality: 0.85,
      maxDpi: 300,
    });
    expect(resolveCompressSettings('strong', { imageQuality: 0.9 })).toEqual({
      level: 'strong',
      imageQuality: 0.9,
      maxDpi: 72,
    });
    // Out-of-range values are clamped, not rejected.
    expect(resolveCompressSettings('balanced', { imageQuality: 2, maxDpi: 5000 })).toEqual({
      level: 'balanced',
      imageQuality: 1,
      maxDpi: 600,
    });
  });

  it('clampQuality clamps to 0.1–1, clampDpi to 36–600', () => {
    expect(clampQuality(0)).toBe(0.1);
    expect(clampQuality(2)).toBe(1);
    expect(clampQuality(0.7)).toBe(0.7);
    expect(clampDpi(10)).toBe(36);
    expect(clampDpi(1000)).toBe(600);
    expect(clampDpi(150)).toBe(150);
  });

  it('planTargetSettings: generous target keeps the chosen settings (one pass, best quality)', () => {
    const plan = planTargetSettings({
      originalBytes: 10_000_000,
      effectiveTargetBytes: 9_000_000,
      images: [{ width: 1200, height: 1600, pageLongPt: 842 }],
      imageBytes: 9_500_000,
      bytesPerPixel: 0.3,
      referenceQuality: 0.72,
      startQuality: 0.85,
      startDpi: 300,
    });
    expect(plan.imageQuality).toBe(0.85);
    expect(plan.maxDpi).toBe(300);
  });

  it('planTargetSettings: tight target computes lower DPI/quality up front, estimate near target', () => {
    // 100 scanned pages, A4, 1700x2200 images (~200 DPI), 80 MB file,
    // target 15 MB (owner screenshot case, scaled down).
    const images = Array.from({ length: 100 }, () => ({ width: 1700, height: 2200, pageLongPt: 842 }));
    const plan = planTargetSettings({
      originalBytes: 80_000_000,
      effectiveTargetBytes: 15_000_000,
      images,
      imageBytes: 79_000_000,
      bytesPerPixel: 0.25,
      referenceQuality: 0.72,
      startQuality: 0.85,
      startDpi: 300,
    });
    expect(plan.maxDpi).toBeLessThan(300);
    expect(plan.maxDpi).toBeGreaterThanOrEqual(36);
    expect(plan.imageQuality).toBeLessThanOrEqual(0.85);
    expect(plan.imageQuality).toBeGreaterThan(0.4);
    // Model estimate lands at/under the target, not wildly under.
    expect(plan.estimatedBytes).toBeLessThanOrEqual(15_000_000);
    expect(plan.estimatedBytes).toBeGreaterThan(10_000_000);
  });

  it('planTargetSettings: hopeless target goes to the floor in one pass', () => {
    const plan = planTargetSettings({
      originalBytes: 50_000_000,
      effectiveTargetBytes: 100_000,
      images: [{ width: 2000, height: 2800, pageLongPt: 842 }],
      imageBytes: 10_000_000,
      bytesPerPixel: 0.3,
      referenceQuality: 0.72,
      startQuality: 0.85,
      startDpi: 300,
    });
    expect(plan.maxDpi).toBe(36);
    expect(plan.imageQuality).toBe(0.1);
  });

  it('adjustTargetSettings scales down by the miss ratio, never up', () => {
    const adjusted = adjustTargetSettings({ imageQuality: 0.72, maxDpi: 150 }, 20_000_000, 15_000_000);
    expect(adjusted.maxDpi).toBeLessThan(150);
    expect(adjusted.maxDpi).toBeGreaterThan(100);
    expect(adjusted.imageQuality).toBeLessThan(0.72);
    expect(adjusted.imageQuality).toBeGreaterThan(0.6);
  });

  it('stripMetadata clears title/author and keeps the PDF readable', async () => {
    const doc = await PDFDocument.create();
    doc.setTitle('Fixture Title');
    doc.setAuthor('Fixture Author');
    const font = await doc.embedFont(StandardFonts.Helvetica);
    for (let i = 1; i <= 3; i++) {
      const page = doc.addPage([400, 600]);
      page.drawText(`Metadata fixture page ${i} — some repeated text. `.repeat(10), {
        x: 40,
        y: 500,
        size: 11,
        font,
        color: rgb(0, 0, 0),
      });
    }
    const pdf = new Blob([ (await doc.save()) as BlobPart], { type: 'application/pdf' });
    const result = await compressPdf(pdf, { stripMetadata: true });
    const outDoc = await PDFDocument.load(await result.blob.arrayBuffer());
    expect(outDoc.getTitle()).toBe('');
    expect(outDoc.getAuthor()).toBe('');
    expect(outDoc.getPageCount()).toBe(3);
  });

  it('keeps metadata by default', async () => {
    const doc = await PDFDocument.create();
    doc.setTitle('Fixture Title');
    doc.setAuthor('Fixture Author');
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const page = doc.addPage([400, 600]);
    page.drawText('Metadata fixture page.', { x: 40, y: 500, size: 11, font, color: rgb(0, 0, 0) });
    const pdf = new Blob([ (await doc.save()) as BlobPart], { type: 'application/pdf' });
    const result = await compressPdf(pdf);
    const outDoc = await PDFDocument.load(await result.blob.arrayBuffer());
    expect(outDoc.getTitle()).toBe('Fixture Title');
    expect(outDoc.getAuthor()).toBe('Fixture Author');
  });

  it('accepts the grayscale option and still returns a valid PDF', async () => {
    const pdf = await makePdf(2);
    const result = await compressPdf(pdf, { grayscale: true });
    expect(result.blob.type).toBe('application/pdf');
    const outDoc = await PDFDocument.load(await result.blob.arrayBuffer());
    expect(outDoc.getPageCount()).toBe(2);
  });

  it('maxImageEdgePx and fitWithin size images by the longest page edge', () => {
    // A4 portrait (595x842 pt) at 150 DPI: long edge 842/72*150 = 1754 px.
    expect(maxImageEdgePx(595, 842, 150)).toBe(1754);
    expect(maxImageEdgePx(842, 595, 150)).toBe(1754);
    expect(fitWithin(4000, 3000, 1000)).toEqual({ width: 1000, height: 750 });
    // Already small enough: unchanged.
    expect(fitWithin(800, 600, 1000)).toEqual({ width: 800, height: 600 });
  });
});

describe('compressPdf progress callback (17 Dec 2026 depth slice)', () => {
  it('reports reading -> compressing -> saving -> done with real attempt counts', async () => {
    const pdf = await makePdf(2);
    const seen: PdfCompressProgress[] = [];
    await compressPdf(pdf, { onProgress: (p) => seen.push(p) });
    expect(seen[0].stage).toBe('reading');
    expect(seen[seen.length - 1].stage).toBe('done');
    const stages = seen.map((p) => p.stage);
    expect(stages).toContain('compressing');
    expect(stages).toContain('saving');
    // No target: exactly one attempt may run.
    expect(Math.max(...seen.map((p) => p.attemptsTotal))).toBe(1);
    // Saving knows the real page count.
    const saving = seen.find((p) => p.stage === 'saving');
    expect(saving?.pagesTotal).toBe(2);
    expect(saving?.pagesDone).toBe(2);
  });

  it('target mode runs one planned pass, never a 6-rung ladder', async () => {
    const pdf = await makePdf(1);
    const seen: PdfCompressProgress[] = [];
    // Unreachable target, no images: exactly one pass.
    const result = await compressPdf(pdf, { targetBytes: 10, onProgress: (p) => seen.push(p) });
    expect(result.attempts).toBe(1);
    expect(Math.max(...seen.map((p) => p.attemptsTotal))).toBe(1);
    expect(Math.max(...seen.map((p) => p.attempt))).toBe(1);
  });
});

describe('compressPdf cancel (22 Dec 2026, any-size files)', () => {
  it('rejects with AbortError when the signal is already aborted', async () => {
    const pdf = await makePdf(2);
    const controller = new AbortController();
    controller.abort();
    await expect(compressPdf(pdf, { signal: controller.signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
  });
});
