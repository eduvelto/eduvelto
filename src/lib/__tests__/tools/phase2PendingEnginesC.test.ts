// Phase2 pending-137 slice C (18 Dec 2026) — engine runtime tests, batch C:
// image + pdf pure logic with real generated PDF/PNG/ICO/PPTX bytes. Canvas
// rasterisation, camera/MediaRecorder and OCR model runs are browser slice
// (worker B) and are NOT claimed here; layout/validation/byte logic is.
import { describe, expect, it } from 'vitest';
import { buildIco, faviconCropRect, FAVICON_SIZES } from '../../tools/faviconMeme';
import { heicOutputFileName, validateHeicWebpQuality } from '../../tools/heicConvert';
import { isHeicFile, heicJpegFileName } from '../../tools/heicToJpg';
import { watermarkFontSize, watermarkAnchor } from '../../tools/imageWatermark';
import { planUpscaleSteps, refineUpscaleScale } from '../../tools/increaseImageSize';
import { computeJoinLayout } from '../../tools/joinImages';
import { buildNameDobLines, formatDobDdMmYyyy, computeNameDobLayout } from '../../tools/nameDobPhoto';
import { computeCollageLayout, coverCropRect } from '../../tools/photoCollage';
import { detectMetadataMarkers, hasAnyMetadata, stripOutputName, validateStripFormat } from '../../tools/imageMetadataStrip';
import { radiusPxFor, roundedOutputName, validateRoundedFormat } from '../../tools/imageRoundCorners';
import { sniffImageMime, computeRotatedDimensions, computeCropRect } from '../../tools/imageConvert';
import { makeSamplePdf, validatePdfInput, pdfOutputName } from '../../tools/pdfSample';
import { stampPdfHeaderFooter, resolveStampTemplate } from '../../tools/pdfHeaderFooter';
import { grayscalePdf, GRAYSCALE_PRESETS } from '../../tools/pdfGrayscale';
import { inkCoverage, isBlankPage, grayscaleValue, applyGrayscale } from '../../tools/pdfRender';
import { pagesToSlides, buildPptx, pptxFileName, bodyFontSize } from '../../tools/pdfToPpt';
import { cleanOcrWord, ocrTextFileName, OCR_LANGUAGES } from '../../tools/pdfOcr';
import { chunkTextForAi, pickRelevantChunks, summaryChunkPrompt, pdfQaPrompt } from '../../tools/aiTools';
import { signaturePlacement, clampSignaturePage } from '../../tools/signatureMaker';
import { saveSignature, loadSavedSignatures, removeSavedSignature } from '../../tools/pdfSigner';
import { capCaptureSize, otsuThreshold, applyOtsuThreshold, normalizeRotation, rotatedSize, contentBoundingBox } from '../../tools/scanToPdf';
import { scanPresetById, SCAN_PRESETS } from '../../tools/scanModes';
import { getPdfPageCount, extractPdfPages, movePageInOrder, selectedPageCount } from '../../tools/pdfPageOps';

function pngHeader(size: number): ArrayBuffer {
  const b = new Uint8Array(32);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const dv = new DataView(b.buffer);
  dv.setUint32(8, 13); // IHDR length
  b.set([0x49, 0x48, 0x44, 0x52], 12); // IHDR
  dv.setUint32(16, size); dv.setUint32(20, size);
  return b.buffer;
}

describe('image tools (pure logic)', () => {
  it('favicon ICO bytes + crop, heic naming/validation', async () => {
    const ico = buildIco([{ size: 16, png: pngHeader(16) }, { size: 32, png: pngHeader(32) }]);
    const bytes = new Uint8Array(await ico.arrayBuffer());
    expect(bytes[2]).toBe(1); // ICO type
    expect(bytes[4]).toBe(2); // entry count
    expect(() => buildIco([])).toThrow();
    expect(() => buildIco([{ size: 16, png: pngHeader(32) }])).toThrow();
    expect(FAVICON_SIZES).toContain(512);
    expect(faviconCropRect(400, 200)).toMatchObject({ w: 200, h: 200 });
    expect(heicOutputFileName('photo.HEIC', 'webp')).toBe('photo.webp');
    expect(heicJpegFileName('a.heic')).toBe('a.jpg');
    expect(isHeicFile(new Blob(['x'], { type: 'image/heic' }), 'a.heic')).toBe(true);
    expect(isHeicFile(new Blob(['x'], { type: 'image/png' }), 'a.png')).toBe(false);
    expect(() => validateHeicWebpQuality(2)).toThrow();
    expect(() => validateHeicWebpQuality(0.85)).not.toThrow();
  });
  it('watermark, upscale plan, join layout, name-dob, collage', () => {
    expect(watermarkFontSize(1000, 1, 500)).toBeGreaterThan(0);
    expect(() => watermarkFontSize(0, 1, 500)).toThrow();
    expect(watermarkAnchor('bottom-right', 1000, 800, 200, 40, 20).x).toBe(780);
    expect(planUpscaleSteps(50, 100).alreadyMet).toBe(false);
    expect(planUpscaleSteps(150, 100).alreadyMet).toBe(true);
    expect(() => planUpscaleSteps(0, 100)).toThrow();
    const refined = refineUpscaleScale(1.25, 60, 1.5, 90, 75);
    expect(refined).toBeGreaterThan(1.25); expect(refined).toBeLessThan(1.5);
    const join = computeJoinLayout([{ width: 100, height: 50 }, { width: 100, height: 80 }], 'horizontal', 8);
    expect(join.canvas.width).toBe(208); expect(join.canvas.height).toBe(80); expect(join.rects).toHaveLength(2);
    expect(() => computeJoinLayout([{ width: 1, height: 1 }])).toThrow();
    expect(() => computeJoinLayout([{ width: 0, height: 1 }, { width: 1, height: 1 }])).toThrow();
    expect(formatDobDdMmYyyy('2000-01-05')).toBe('05-01-2000');
    expect(buildNameDobLines('Ali Hasan', '2000-01-05', '2026-12-18').join(' ')).toContain('Ali Hasan');
    expect(computeNameDobLayout(800, 1000, { fontSize: 32, position: 'bottom-left', darkStrip: true, lineCount: 2 })).toBeTruthy();
    expect(() => computeNameDobLayout(0, 100, { fontSize: 32, position: 'bottom-left', darkStrip: true, lineCount: 1 })).toThrow();
    const collage = computeCollageLayout(4, 'grid2x2', 1000, 1000, 10);
    expect(collage.rects).toHaveLength(4);
    expect(JSON.stringify(collage).length).toBeGreaterThan(20);
    expect(() => computeCollageLayout(1, 'grid2x2', 100, 100, 0)).toThrow();
    expect(coverCropRect(400, 200, 100, 100)).toBeTruthy();
  });
  it('metadata markers, round corners, sniff/rotate/crop', () => {
    const xmp = new TextEncoder().encode('....http://ns.adobe.com/xap/1.0/....');
    expect(detectMetadataMarkers(xmp).xmp).toBe(true);
    expect(hasAnyMetadata(detectMetadataMarkers(new Uint8Array([1, 2, 3])))).toBe(false);
    expect(stripOutputName('photo.png', 'jpeg')).toMatch(/\.jpg$|\.jpeg$/);
    expect(() => validateStripFormat('gif')).toThrow();
    expect(radiusPxFor(10, 'percent', 200, 100)).toBe(10);
    expect(radiusPxFor(24, 'px', 200, 100)).toBe(24);
    expect(roundedOutputName('a.jpg', 'png')).toMatch(/\.png$/);
    expect(() => validateRoundedFormat('jpg')).toThrow();
    expect(sniffImageMime(new Uint8Array(pngHeader(16)))).toBe('image/png');
    expect(sniffImageMime(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
    expect(sniffImageMime(new Uint8Array([1, 2, 3]))).toBeNull();
    expect(computeRotatedDimensions(100, 50, 90)).toMatchObject({ width: 50, height: 100 });
    expect(computeCropRect(100, 100, { x: 0.1, y: 0.1, w: 0.5, h: 0.5 })).toMatchObject({ w: 50, h: 50 });
  });
});

describe('pdf tools (real generated PDF)', () => {
  it('sample pdf, header/footer stamp, page ops', async () => {
    const pdf = await makeSamplePdf(3);
    expect(pdf.size).toBeGreaterThan(500);
    expect(await getPdfPageCount(pdf)).toBe(3);
    expect(() => validatePdfInput(null)).toThrow();
    expect(pdfOutputName('doc.pdf', 'stamped')).toContain('stamped');
    expect(resolveStampTemplate('Page {page} of {total}', { page: 2, total: 5, date: '2026-12-18', file: 'x' })).toBe('Page 2 of 5');
    const stamped = await stampPdfHeaderFooter(pdf, { headerText: 'Eduvelto', footerText: 'Page {page} of {total}' });
    expect(stamped.blob.size).toBeGreaterThan(0);
    expect(await getPdfPageCount(stamped.blob)).toBe(3);
    await expect(stampPdfHeaderFooter(pdf, { headerText: '', footerText: '' })).rejects.toThrow();
    const one = await extractPdfPages(pdf, [2]);
    expect(await getPdfPageCount(one)).toBe(1);
    expect(movePageInOrder([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
    expect(selectedPageCount('1-2,3', 5)).toBe(3);
    expect(selectedPageCount('bogus', 5)).toBeNull();
  });
  it('grayscale validation + render helpers (canvas raster = worker B)', async () => {
    const pdf = await makeSamplePdf(1);
    await expect(grayscalePdf(pdf, { quality: 'bogus' as never })).rejects.toThrow();
    await expect(grayscalePdf(new Blob([]), {})).rejects.toThrow();
    expect(Object.keys(GRAYSCALE_PRESETS)).toEqual(expect.arrayContaining(['standard', 'high', 'print']));
    const img = { data: new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]), width: 2, height: 1 };
    expect(inkCoverage(img)).toBeCloseTo(0.5, 6);
    expect(isBlankPage({ data: new Uint8ClampedArray([255, 255, 255, 255]), width: 1, height: 1 }, 0.01)).toBe(true);
    expect(grayscaleValue(255, 0, 0)).toBeGreaterThan(0);
    const copy = { data: new Uint8ClampedArray([255, 0, 0, 255]), width: 1, height: 1 };
    applyGrayscale(copy);
    expect(copy.data[0]).toBe(copy.data[1]);
  });
  it('pdf-to-ppt slides + real pptx bytes, ocr helpers, ai chunking', async () => {
    const slides = pagesToSlides({ pages: [{ pageNumber: 1, rows: [['Title'], ['Point one'], ['Point two']] }], totalPages: 1, textChars: 30 } as never);
    expect(slides[0]).toMatchObject({ title: 'Title', bullets: ['Point one', 'Point two'] });
    const pptx = await buildPptx(slides, 'Test');
    const head = new Uint8Array(await pptx.arrayBuffer());
    expect(head[0]).toBe(0x50); expect(head[1]).toBe(0x4b); // PK zip
    await expect(buildPptx([], 'x')).rejects.toThrow();
    expect(pptxFileName('doc')).toMatch(/\.pptx$/);
    expect(bodyFontSize(3)).toBeGreaterThan(bodyFontSize(30));
    expect(cleanOcrWord({ text: ' hello ', bbox: { x0: 0, y0: 0, x1: 10, y1: 5 }, confidence: 90 })?.text).toBe('hello');
    expect(cleanOcrWord(null)).toBeNull();
    expect(ocrTextFileName('scan')).toMatch(/\.txt$/);
    expect(OCR_LANGUAGES['eng+ben']).toBeTruthy();
    const long = Array.from({ length: 60 }, (_, i) => `Sentence number ${i} about admission tests.`).join(' ');
    const chunks = chunkTextForAi(long, 300);
    expect(chunks.length).toBeGreaterThan(3);
    expect(chunks.every((c) => c.length <= 400)).toBe(true);
    expect(chunkTextForAi('')).toEqual([]);
    expect(pickRelevantChunks(long, 'admission', 2).length).toBeLessThanOrEqual(2);
    expect(summaryChunkPrompt('text', 'en')).toContain('text');
    expect(pdfQaPrompt('excerpt', 'question?', 'bn')).toContain('question?');
  });
  it('signature placement/storage, scan pure ops', () => {
    const place = signaturePlacement(595, 842, 'bottom-right');
    expect(place.width).toBeGreaterThan(0);
    expect(place.x + place.width).toBeLessThanOrEqual(595);
    expect(() => signaturePlacement(0, 842, 'bottom-right')).toThrow();
    expect(clampSignaturePage(99, 3)).toBe(3);
    expect(clampSignaturePage(0, 3)).toBe(1);
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); } };
    const saved = saveSignature({ id: 'sig1', name: 'Ali', dataUrl: 'data:image/png;base64,AAAA', mime: 'image/png', createdAt: 1766000000000 } as never, storage as never);
    expect(loadSavedSignatures(storage as never).length).toBe(1);
    const id = (saved as unknown as Array<{ id: string }>)[0]?.id ?? loadSavedSignatures(storage as never)[0].id;
    expect(removeSavedSignature(id, storage as never)).toEqual([]);
    expect(capCaptureSize(4000, 3000).width).toBeLessThanOrEqual(2400);
    expect(normalizeRotation(450)).toBe(90);
    expect(rotatedSize(100, 50, 90)).toMatchObject({ width: 50, height: 100 });
    const img = { data: new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]), width: 2, height: 1 };
    const t = otsuThreshold(img);
    expect(t).toBeGreaterThanOrEqual(0); expect(t).toBeLessThanOrEqual(255);
    applyOtsuThreshold(img);
    expect([0, 255]).toContain(img.data[0]);
    expect(contentBoundingBox).toBeTypeOf('function');
    expect(SCAN_PRESETS.length).toBeGreaterThan(3);
    expect(scanPresetById('bogus').id).toBeTruthy();
  });
});
