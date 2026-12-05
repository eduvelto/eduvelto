// Shared fake canvas for the slice-2b render-pipeline tests (Node has
// no canvas). Same Proxy-ctx idea as pdfToJpg.test.ts, plus two
// extras the render tools need:
//
// 1. Any paint call (`fill` / `fillRect` / `stroke` / `drawImage` /
//    `fillText`) is recorded as ink: `getImageData` then returns dark
//    pixels on a canvas where something was painted and pure white
//    otherwise, so the blank-page detector can tell text pages from
//    blank ones through the REAL pdf.js render path.
//    (Verified 6 Dec 2026: pdf.js 5.4 renders text as glyph paths via
//    `fill(Path)`, never via `fillText` — a fillText-only fake sees
//    every page as blank. The same holds in the browser: the canvas
//    renderer draws glyph outlines, so the ink signal is identical.)
// 2. `toBlob` returns REAL 1x1 JPEG / PNG bytes (not a bare header),
//    because the grayscale pipeline feeds them back into pdf-lib's
//    `embedJpg`, which parses the JPEG structure.

import type { PdfCanvas, PdfDomDeps } from '../../tools/pdfToJpg';

/** 1x1 black JPEG (valid SOI..EOI, parses in pdf-lib `embedJpg`). */
export const TINY_JPEG_BASE64 =
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AvwH/2Q==';

/** 1x1 red PNG (valid signature..IEND). */
export const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

export function tinyJpegBytes(): Uint8Array {
  return Uint8Array.from(atob(TINY_JPEG_BASE64), (c) => c.charCodeAt(0));
}

export function tinyPngBytes(): Uint8Array {
  return Uint8Array.from(atob(TINY_PNG_BASE64), (c) => c.charCodeAt(0));
}

export function fakeRenderDeps(): PdfDomDeps {
  return {
    createCanvas: (width: number, height: number) => {
      let sawText = false;
      let fillStyle = '#000000';
      let strokeStyle = '#000000';
      const gradient = { addColorStop: () => {} };
      /** pdf.js paints the page background as a full white fillRect —
       * that is not ink. Only non-white paint counts. */
      const isWhite = (style: string): boolean => {
        const s = style.replace(/\s+/g, '').toLowerCase();
        return (
          s === '#fff' ||
          s === '#ffffff' ||
          s === 'rgb(255,255,255)' ||
          s === 'rgba(255,255,255,1)'
        );
      };
      const ctx = new Proxy(
        {},
        {
          get: (_target, prop: string | symbol) => {
            if (prop === 'canvas') return canvas;
            if (prop === 'measureText') return () => ({ width: 0 });
            if (prop === 'getTransform') {
              return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
            }
            if (
              prop === 'createLinearGradient' ||
              prop === 'createRadialGradient' ||
              prop === 'createPattern'
            ) {
              return () => gradient;
            }
            if (prop === 'fill' || prop === 'fillRect') {
              return () => {
                if (!isWhite(fillStyle)) sawText = true;
              };
            }
            if (prop === 'stroke' || prop === 'strokeRect') {
              return () => {
                if (!isWhite(strokeStyle)) sawText = true;
              };
            }
            if (prop === 'drawImage') {
              return () => {
                sawText = true;
              };
            }
            if (prop === 'fillText' || prop === 'strokeText') {
              return (text: unknown) => {
                if (typeof text === 'string' && text.trim() !== '') sawText = true;
              };
            }
            if (prop === 'getImageData') {
              return () => {
                const data = new Uint8ClampedArray(width * height * 4);
                for (let i = 0; i < data.length; i += 4) {
                  data[i] = 255;
                  data[i + 1] = 255;
                  data[i + 2] = 255;
                  data[i + 3] = 255;
                }
                if (sawText) {
                  // 5% of the pixels dark — a text page, not a blank one.
                  const dark = Math.floor(width * height * 0.05);
                  for (let p = 0; p < dark; p++) {
                    const o = p * 4;
                    data[o] = 0;
                    data[o + 1] = 0;
                    data[o + 2] = 0;
                  }
                }
                return { data, width, height };
              };
            }
            if (prop === 'getLineDash') return () => [];
            return () => {};
          },
          set: (_target, prop: string | symbol, value: unknown) => {
            if (prop === 'fillStyle' && typeof value === 'string') fillStyle = value;
            if (prop === 'strokeStyle' && typeof value === 'string') strokeStyle = value;
            return true;
          },
        },
      );
      const canvas = {
        width,
        height,
        getContext: () => ctx,
        toBlob: (cb: (b: Blob | null) => void, type?: string) => {
          const bytes = type === 'image/png' ? tinyPngBytes() : tinyJpegBytes();
          cb(new Blob([bytes as BlobPart], { type: type ?? 'image/jpeg' }));
        },
        toDataURL: (type?: string) => {
          const b64 = type === 'image/png' ? TINY_PNG_BASE64 : TINY_JPEG_BASE64;
          return `data:${type ?? 'image/jpeg'};base64,${b64}`;
        },
      };
      return canvas as unknown as PdfCanvas;
    },
  };
}
