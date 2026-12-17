// Depth13 slice A — regression tests for the 8 audited tools:
// image-compressor, image-filter (engine shared), photo-to-sketch,
// svg-to-png-converter, video-compressor, video-to-jpg,
// photos-to-video, html-to-pdf.
import { describe, it, expect } from 'vitest';
import {
  compressImage,
  computeTargetDimensions,
  parseTargetBytes,
  type ImageDomDeps,
  type MinimalCanvas,
} from '../../tools/imageCompressor';
import { boxBlurGray, colorDodge, toGrayscale } from '../../tools/photoToSketch';
import { parseSvgSize, looksLikeSvg } from '../../tools/imageTools';
import { computeEvenTimestamps, frameFilename, parseTimestamps } from '../../tools/videoToJpg';
import { pickVideoMimeType } from '../../tools/photosToVideo';
import { sanitizeHtml } from '../../tools/htmlCanvasToPdf';

function fakeDeps(w: number, h: number, outBytes: number, fills: string[] = []): ImageDomDeps {
  const fakeImg = { naturalWidth: w, naturalHeight: h } as unknown as HTMLImageElement;
  return {
    loadImage: () => Promise.resolve(fakeImg),
    createCanvas: (width: number, height: number): MinimalCanvas => ({
      width,
      height,
      getContext: () => ({
        drawImage: () => undefined,
        fillStyle: '',
        fillRect: () => fills.push('fill'),
      }),
      toBlob: (cb, type) => cb(new Blob([new Uint8Array(outBytes)], { type: type ?? 'image/jpeg' })),
    }),
  };
}

describe('image-compressor depth13', () => {
  it('extreme aspect never rounds a side to 0', () => {
    expect(computeTargetDimensions(10000, 1, 1920)).toEqual({ width: 1920, height: 1 });
    expect(computeTargetDimensions(1, 10000, 1920)).toEqual({ width: 1, height: 1920 });
  });

  it('parses Bangla-digit targets', () => {
    expect(parseTargetBytes('২০০', 'KB')).toBe(200 * 1024);
    expect(parseTargetBytes('১.৫', 'MB')).toBe(Math.floor(1.5 * 1024 * 1024));
  });

  it('invalid targetBytes throws instead of silently disabling the target', async () => {
    const file = new Blob([new Uint8Array(1000)], { type: 'image/jpeg' });
    await expect(compressImage(file, { targetBytes: 0 }, fakeDeps(800, 600, 500))).rejects.toThrow(/targetBytes/);
    await expect(compressImage(file, { targetBytes: Number.NaN }, fakeDeps(800, 600, 500))).rejects.toThrow(/targetBytes/);
  });

  it('original that fits the target is NOT delivered when the format differs', async () => {
    const png = new Blob([new Uint8Array(1000)], { type: 'image/png' });
    const result = await compressImage(png, { targetBytes: 2000, outputType: 'image/jpeg' }, fakeDeps(800, 600, 500));
    expect(result.blob).not.toBe(png);
    expect(result.outputType).toBe('image/jpeg');
    expect(result.attempts).toBeGreaterThan(0);
  });

  it('original that fits is NOT delivered when it exceeds the dimension cap', async () => {
    const jpg = new Blob([new Uint8Array(1000)], { type: 'image/jpeg' });
    const result = await compressImage(jpg, { targetBytes: 2000, maxDimension: 1920 }, fakeDeps(8000, 6000, 500));
    expect(result.blob).not.toBe(jpg);
    expect(result.width).toBe(1920);
  });

  it('JPEG encode paints a white backing first (transparent areas)', async () => {
    const fills: string[] = [];
    const png = new Blob([new Uint8Array(5000)], { type: 'image/png' });
    await compressImage(png, { outputType: 'image/jpeg' }, fakeDeps(800, 600, 500, fills));
    expect(fills.length).toBe(1);
  });
});

describe('photo-to-sketch depth13', () => {
  it('transparent black reads as white paper, not solid black', () => {
    const data = new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 255]);
    const gray = toGrayscale(data, 2, 1);
    expect(gray[0]).toBeCloseTo(255);
    expect(gray[1]).toBeCloseTo(0);
  });

  it('rejects non-integer / mismatched sizes and NaN radius', () => {
    expect(() => toGrayscale(new Uint8ClampedArray(4), 0, 1)).toThrow();
    expect(() => boxBlurGray(new Float32Array(4), 2, 2, Number.NaN)).toThrow();
    expect(() => boxBlurGray(new Float32Array(3), 2, 2, 1)).toThrow();
  });

  it('colorDodge never returns NaN', () => {
    expect(colorDodge(Number.NaN, 100)).toBe(255);
    expect(colorDodge(100, Number.NaN)).toBe(255);
  });
});

describe('svg-to-png depth13', () => {
  it('stroke-width is not read as the SVG width', () => {
    expect(parseSvgSize('<svg stroke-width="2" viewBox="0 0 400 300"></svg>')).toEqual({ width: 400, height: 300 });
    expect(parseSvgSize('<svg data-width="9" width="400" height="300"></svg>')).toEqual({ width: 400, height: 300 });
  });

  it('looksLikeSvg rejects <svg-foo', () => {
    expect(looksLikeSvg('<svg-foo></svg-foo>')).toBe(false);
    expect(looksLikeSvg('<svg viewBox="0 0 1 1"></svg>')).toBe(true);
  });
});

describe('video-to-jpg depth13', () => {
  it('even timestamps stay inside a sub-10ms video', () => {
    const times = computeEvenTimestamps(0.009, 10);
    expect(Math.max(...times)).toBeLessThan(0.009);
  });

  it('parses Bangla-digit custom times and rejects hex / empty parts', () => {
    expect(parseTimestamps('১, ২.৫, ১০', 60)).toEqual([1, 2.5, 10]);
    expect(() => parseTimestamps('0x10', 60)).toThrow(/not a number/);
    expect(() => parseTimestamps('1,,2', 60)).toThrow(/Empty time/);
  });

  it('duplicate times do not count against the 10-frame cap', () => {
    expect(parseTimestamps('1,1,1,1,1,1,1,1,1,1,1', 60)).toEqual([1]);
  });

  it('frameFilename sanitises path characters and rejects NaN', () => {
    expect(frameFilename('a/b:c.mp4', 0, 2.5)).toBe('a_b_c-frame-01-2.50s.jpg');
    expect(() => frameFilename('x.mp4', 0, Number.NaN)).toThrow();
  });
});

describe('photos-to-video depth13', () => {
  it('neither container supported -> null, not a doomed WebM', () => {
    expect(pickVideoMimeType(() => false)).toBeNull();
    expect(pickVideoMimeType((m) => m === 'video/webm')).toBe('video/webm');
  });
});

describe('html-to-pdf sanitizeHtml depth13', () => {
  it('strips slash-separated event handlers', () => {
    const out = sanitizeHtml('<img/src=x onerror=alert(1)><img/onerror=alert(2) src=y>');
    expect(out).not.toContain('onerror');
  });

  it('strips javascript: URLs bare, spaced, tabbed and entity-encoded', () => {
    expect(sanitizeHtml('<a href=javascript:alert(1)>x</a>')).not.toContain('javascript:');
    expect(sanitizeHtml('<a href="  javascript:alert(1)">x</a>')).not.toContain('javascript:');
    expect(sanitizeHtml('<a href="java\tscript:alert(1)">x</a>')).not.toContain('script:');
    expect(sanitizeHtml('<a href="&#106;avascript:alert(1)">x</a>')).not.toContain('avascript');
    expect(sanitizeHtml('<form><button formaction="javascript:alert(1)">go</button></form>')).not.toContain('javascript:');
  });

  it('removes unclosed script/style bodies and form elements', () => {
    expect(sanitizeHtml('<p>hi</p><script>alert(1)')).not.toContain('alert');
    expect(sanitizeHtml('<p>hi</p><style>body{display:none}')).not.toContain('display');
    expect(sanitizeHtml('<form action="https://example.com"><input value="x"></form><p>ok</p>')).not.toContain('<form');
    expect(sanitizeHtml('<form action="https://example.com"><input value="x"></form><p>ok</p>')).toContain('ok');
  });

  it('keeps inline layout styles but drops url() fetches', () => {
    const out = sanitizeHtml('<p style="color:#0a3d2c;background:url(https://tracker.example/x.png)">hi</p>');
    expect(out).toContain('color:#0a3d2c');
    expect(out).not.toContain('tracker.example');
  });

  it('keeps ordinary content and https links', () => {
    const out = sanitizeHtml('<h1 style="color:#0a3d2c;">Title</h1><a href="https://example.com">link</a>');
    expect(out).toContain('Title');
    expect(out).toContain('https://example.com');
  });
});
