// Eduvelto — Video to GIF unit tests (Media batch, 6 Dec 2026).
//
// The hand-written GIF encoder is verified structurally (header,
// dimensions, looping block, frame count, trailer) and by
// round-tripping its LZW data through a small decoder written
// independently in this file. The browser capture step is injected
// as a fake; a real-browser GIF check is still owed before ship.
import { describe, it, expect } from 'vitest';
import {
  GIF_PALETTE,
  nearestPaletteIndex,
  quantizeFrame,
  lzwCompress,
  encodeGif,
  validateGifOptions,
  gifFrameTimes,
  buildGifFilename,
  makeGif,
  GIF_MAX_FRAMES,
  type GifFrame,
  type VideoToGifDeps,
} from '../../tools/videoToGif';

function makeFrame(width: number, height: number, fill: (x: number, y: number) => [number, number, number, number]): GifFrame {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = fill(x, y);
      const i = (y * width + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = a;
    }
  }
  return { width, height, data };
}

function readText(bytes: Uint8Array, offset: number, length: number): string {
  return String.fromCharCode(...bytes.slice(offset, offset + length));
}

function readU16LE(bytes: Uint8Array, offset: number): number {
  return (bytes[offset] as number) | ((bytes[offset + 1] as number) << 8);
}

/** Minimal GIF reader: returns the LZW payload of each frame. */
function readGifFrames(bytes: Uint8Array): { width: number; height: number; lzw: Uint8Array[] } {
  expect(readText(bytes, 0, 6)).toBe('GIF89a');
  const width = readU16LE(bytes, 6);
  const height = readU16LE(bytes, 8);
  const packed = bytes[10] as number;
  expect(packed & 0x80).toBe(0x80); // global colour table present
  const gctSize = 3 * 2 ** ((packed & 0x07) + 1);
  expect(gctSize).toBe(768); // 256 entries
  let pos = 13 + gctSize;
  const lzw: Uint8Array[] = [];
  while (pos < bytes.length) {
    const marker = bytes[pos] as number;
    if (marker === 0x3b) break;
    if (marker === 0x21) {
      // Extension: skip label + sub-blocks.
      pos += 2;
      while (bytes[pos] as number) pos += 1 + (bytes[pos] as number);
      pos += 1;
      continue;
    }
    expect(marker).toBe(0x2c); // image descriptor
    pos += 1 + 8 + 1; // descriptor + packed
    const minCodeSize = bytes[pos] as number;
    expect(minCodeSize).toBe(8);
    pos += 1;
    const payload: number[] = [];
    while (bytes[pos] as number) {
      const size = bytes[pos] as number;
      for (let i = 0; i < size; i++) payload.push(bytes[pos + 1 + i] as number);
      pos += 1 + size;
    }
    pos += 1; // block terminator
    lzw.push(new Uint8Array(payload));
  }
  expect(bytes[bytes.length - 1]).toBe(0x3b); // trailer
  return { width, height, lzw };
}

/**
 * Independent LZW decoder (GIF flavour): reads LSB-first codes,
 * rebuilds the dictionary, handles clear codes and the KwKwK case.
 */
function lzwDecompress(data: Uint8Array, minCodeSize: number, expectedLength: number): number[] {
  const clear = 1 << minCodeSize;
  const eoi = clear + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = eoi + 1;
  let table: number[][] = [];
  const reset = (): void => {
    table = [];
    for (let i = 0; i < clear; i++) table.push([i]);
    table.push([]);
    table.push([]);
    nextCode = eoi + 1;
    codeSize = minCodeSize + 1;
  };
  reset();
  let bitPos = 0;
  const readCode = (): number => {
    let code = 0;
    for (let b = 0; b < codeSize; b++) {
      const byte = data[bitPos >> 3] ?? 0;
      code |= ((byte >> (bitPos & 7)) & 1) << b;
      bitPos++;
    }
    return code;
  };
  const out: number[] = [];
  let prev: number[] | null = null;
  while (out.length < expectedLength) {
    const code = readCode();
    if (code === eoi) break;
    if (code === clear) {
      reset();
      prev = null;
      continue;
    }
    let entry: number[];
    if (code < table.length && (table[code] as number[]).length > 0) {
      entry = table[code] as number[];
    } else if (code === nextCode && prev) {
      entry = [...prev, prev[0] as number];
    } else {
      throw new Error(`bad LZW code ${code} at bit ${bitPos}`);
    }
    out.push(...entry);
    if (prev) {
      table.push([...prev, entry[0] as number]);
      nextCode++;
      if (nextCode === (1 << codeSize) && codeSize < 12) codeSize++;
    }
    prev = entry;
  }
  return out;
}

describe('GIF_PALETTE', () => {
  it('holds 252 colours: 216 web-safe plus 36 greys', () => {
    expect(GIF_PALETTE.length).toBe(252);
    expect(GIF_PALETTE[0]).toEqual([0, 0, 0]);
    expect(GIF_PALETTE[215]).toEqual([255, 255, 255]);
    expect(GIF_PALETTE[216]).toEqual([0, 0, 0]);
    expect(GIF_PALETTE[251]).toEqual([255, 255, 255]);
  });
});

describe('nearestPaletteIndex', () => {
  it('finds the red corner and black', () => {
    expect(nearestPaletteIndex(255, 0, 0)).toBe(5 * 36);
    expect(nearestPaletteIndex(0, 0, 0)).toBe(0);
  });

  it('maps a mid grey to the grey ramp, not the web-safe grid', () => {
    const index = nearestPaletteIndex(128, 128, 128);
    expect(index).toBeGreaterThanOrEqual(216);
    const colour = GIF_PALETTE[index] as readonly [number, number, number];
    expect(colour[0]).toBe(colour[1]);
    expect(colour[0]).toBeCloseTo(128, -1);
  });
});

describe('quantizeFrame', () => {
  it('maps solid colours without dithering', () => {
    const frame = makeFrame(2, 1, (x) => (x === 0 ? [255, 0, 0, 255] : [0, 0, 255, 255]));
    const indices = quantizeFrame(frame, false);
    expect(Array.from(indices)).toEqual([5 * 36, 5]);
  });

  it('dithering breaks a constant in-between colour into a mix of indices', () => {
    // (25,25,25) sits between the grey steps 22 and 29: without
    // dithering every pixel picks 22; with dithering the error
    // accumulates and some pixels pick 29 instead.
    const frame = makeFrame(16, 16, () => [25, 25, 25, 255]);
    const plain = quantizeFrame(frame, false);
    const dithered = quantizeFrame(frame, true);
    expect(new Set(plain).size).toBe(1);
    expect(new Set(dithered).size).toBeGreaterThan(1);
    for (const index of dithered) expect(index).toBeLessThan(252);
  });

  it('does not mutate the input frame', () => {
    const frame = makeFrame(4, 4, (x, y) => [x * 40, y * 40, 128, 255]);
    const before = Array.from(frame.data);
    quantizeFrame(frame, true);
    expect(Array.from(frame.data)).toEqual(before);
  });
});

describe('lzwCompress round-trip', () => {
  it('round-trips a short run through the independent decoder', () => {
    const indices = new Uint8Array([10, 10, 10, 20, 20, 10, 30, 30, 30, 30]);
    const compressed = lzwCompress(indices, 8);
    // Strip the sub-block length prefixes back to raw bytes.
    const raw: number[] = [];
    let pos = 0;
    while (compressed[pos] as number) {
      const size = compressed[pos] as number;
      for (let i = 0; i < size; i++) raw.push(compressed[pos + 1 + i] as number);
      pos += 1 + size;
    }
    expect(lzwDecompress(new Uint8Array(raw), 8, indices.length)).toEqual(Array.from(indices));
  });

  it('round-trips 5000 pseudo-random indices (dictionary growth + code-size changes)', () => {
    let seed = 12345;
    const next = (): number => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed % 64;
    };
    const indices = new Uint8Array(5000);
    for (let i = 0; i < 5000; i++) indices[i] = next();
    const compressed = lzwCompress(indices, 8);
    const raw: number[] = [];
    let pos = 0;
    while (compressed[pos] as number) {
      const size = compressed[pos] as number;
      for (let i = 0; i < size; i++) raw.push(compressed[pos + 1 + i] as number);
      pos += 1 + size;
    }
    expect(lzwDecompress(new Uint8Array(raw), 8, indices.length)).toEqual(Array.from(indices));
    // Compression actually shrinks repetitive data.
    expect(compressed.length).toBeLessThan(indices.length);
  });

  it('round-trips a long single-colour run (table fills and clears)', () => {
    const indices = new Uint8Array(20000).fill(7);
    const compressed = lzwCompress(indices, 8);
    const raw: number[] = [];
    let pos = 0;
    while (compressed[pos] as number) {
      const size = compressed[pos] as number;
      for (let i = 0; i < size; i++) raw.push(compressed[pos + 1 + i] as number);
      pos += 1 + size;
    }
    expect(lzwDecompress(new Uint8Array(raw), 8, indices.length)).toEqual(Array.from(indices));
    expect(compressed.length).toBeLessThan(1000);
  });
});

describe('encodeGif', () => {
  it('writes a looping GIF with the right size, delay and frame count', () => {
    const frames = [
      makeFrame(4, 2, () => [255, 0, 0, 255]),
      makeFrame(4, 2, () => [0, 255, 0, 255]),
      makeFrame(4, 2, () => [0, 0, 255, 255]),
    ];
    const bytes = encodeGif(frames, { fps: 10, dither: false });
    const parsed = readGifFrames(bytes);
    expect(parsed.width).toBe(4);
    expect(parsed.height).toBe(2);
    expect(parsed.lzw.length).toBe(3);
    // NETSCAPE2.0 looping block is present.
    expect(readText(bytes, 13 + 768 + 3, 11)).toBe('NETSCAPE2.0');
    // Each frame decodes back to its solid colour.
    const expected = [5 * 36, 5 * 6, 5];
    parsed.lzw.forEach((payload, i) => {
      const indices = lzwDecompress(payload, 8, 8);
      expect(indices).toEqual(new Array(8).fill(expected[i]));
    });
  });

  it('uses a 10-hundredth delay at 10 fps', () => {
    const bytes = encodeGif([makeFrame(2, 2, () => [0, 0, 0, 255])], { fps: 10 });
    // First graphic control extension: delay is at a fixed offset.
    const gce = 13 + 768 + 19; // header+LSD+GCT+NETSCAPE block
    expect(bytes[gce]).toBe(0x21);
    expect(bytes[gce + 1]).toBe(0xf9);
    expect(bytes[gce + 4]).toBe(10); // delay low byte
    expect(bytes[gce + 5]).toBe(0); // delay high byte
  });

  it('throws on no frames and on mismatched sizes', () => {
    expect(() => encodeGif([], { fps: 10 })).toThrow(/At least one frame/);
    expect(() =>
      encodeGif([makeFrame(2, 2, () => [0, 0, 0, 255]), makeFrame(3, 2, () => [0, 0, 0, 255])], { fps: 10 }),
    ).toThrow(/same size/);
  });
});

describe('validateGifOptions', () => {
  it('passes a normal clip through', () => {
    expect(validateGifOptions({ start: 0, length: 5, fps: 10, width: 400, dither: true })).toEqual({
      start: 0,
      length: 5,
      fps: 10,
      width: 400,
      dither: true,
    });
  });

  it('rejects fps, width and length outside the limits', () => {
    const base = { start: 0, length: 5, fps: 10, width: 400, dither: true };
    expect(() => validateGifOptions({ ...base, fps: 4 })).toThrow(/Frame rate/);
    expect(() => validateGifOptions({ ...base, fps: 16 })).toThrow(/Frame rate/);
    expect(() => validateGifOptions({ ...base, width: 200 })).toThrow(/Width/);
    expect(() => validateGifOptions({ ...base, width: 641 })).toThrow(/Width/);
    expect(() => validateGifOptions({ ...base, length: 16 })).toThrow(/Length/);
    expect(() => validateGifOptions({ ...base, start: -1 })).toThrow(/Start/);
  });

  it('clamps the length to the video that is there', () => {
    const out = validateGifOptions({ start: 1, length: 5, fps: 10, width: 400, dither: true }, 3);
    expect(out.length).toBe(2);
    expect(() => validateGifOptions({ start: 3, length: 5, fps: 10, width: 400, dither: true }, 3)).toThrow(
      /past the end/,
    );
  });
});

describe('gifFrameTimes', () => {
  it('steps one frame every 1/fps seconds', () => {
    expect(gifFrameTimes(0, 1, 10)).toEqual([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]);
    expect(gifFrameTimes(2, 0.5, 5)).toEqual([2, 2.2, 2.4]);
  });

  it('caps at 225 frames for a 15 s clip at 15 fps', () => {
    const times = gifFrameTimes(0, 15, 15);
    expect(times.length).toBe(GIF_MAX_FRAMES);
    expect(times[0]).toBe(0);
  });
});

describe('buildGifFilename', () => {
  it('keeps the base name and adds .gif', () => {
    expect(buildGifFilename('clip.mp4')).toBe('clip.gif');
    expect(buildGifFilename('my video')).toBe('my video.gif');
  });
});

describe('makeGif', () => {
  function fakeDeps(): VideoToGifDeps {
    const video = {
      duration: 10,
      videoWidth: 640,
      videoHeight: 360,
    } as unknown as HTMLVideoElement;
    return {
      loadVideo: async () => video,
      captureFrames: async (_v, times, width, onProgress) => {
        expect(width).toBe(320);
        times.forEach((_t, i) => onProgress?.(i + 1, times.length));
        return times.map((t) => makeFrame(width, 2, () => [Math.round(t * 10) % 256, 0, 0, 255]));
      },
      encodeGifFn: (frames, options) => encodeGif(frames, { fps: options.fps, dither: false }),
    };
  }

  it('captures frames and returns a GIF blob with stats', async () => {
    const file = new Blob([new Uint8Array(100)], { type: 'video/mp4' });
    const progress: Array<[number, number]> = [];
    const result = await makeGif(
      file,
      { start: 0, length: 1, fps: 10, width: 320, dither: false },
      fakeDeps(),
      (done, total) => progress.push([done, total]),
    );
    expect(result.mimeType).toBe('image/gif');
    expect(result.frames).toBe(10);
    expect(result.width).toBe(320);
    expect(result.height).toBe(2);
    expect(result.seconds).toBe(1);
    expect(result.fps).toBe(10);
    expect(result.blob.type).toBe('image/gif');
    expect(result.blob.size).toBeGreaterThan(0);
    expect(progress[progress.length - 1]).toEqual([10, 10]);
    const bytes = new Uint8Array(await result.blob.arrayBuffer());
    expect(readText(bytes, 0, 6)).toBe('GIF89a');
  });

  it('rejects a non-video file before loading', async () => {
    const file = new Blob([new Uint8Array(10)], { type: 'audio/mp3' });
    await expect(
      makeGif(file, { start: 0, length: 1, fps: 10, width: 320, dither: false }, fakeDeps()),
    ).rejects.toThrow(/video file/);
  });
});
