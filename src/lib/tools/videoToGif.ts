// Eduvelto — Video to GIF engine (Media batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Approach: load the video in the browser, seek to each frame time,
// draw the frame to a canvas, and encode the frames as an animated
// GIF with a hand-written GIF89a encoder (fixed 252-colour palette,
// optional Floyd–Steinberg dithering, LZW compression, loop
// forever). No dependency.
//
// HONEST LIMITS: a GIF holds at most 256 colours per frame and no
// sound, so colours shift a little (dithering helps) and the sound
// is dropped. The clip is capped at 15 seconds and 15 frames per
// second — longer or wider clips would make a huge file and could
// run the tab out of memory. Width, frame rate and length are the
// three things that decide the file size.

import { assertVideoFile, sanitizeOutputBase } from './videoCommon';

/** The clip is at most 15 seconds long. */
export const GIF_MAX_SECONDS = 15;
/** Frame rate runs from 5 to 15 frames per second. */
export const GIF_FPS_MIN = 5;
export const GIF_FPS_MAX = 15;
/** Width runs from 240 to 640 pixels. */
export const GIF_WIDTH_MIN = 240;
export const GIF_WIDTH_MAX = 640;
/** 15 s at 15 fps is the most frames a GIF ever holds here. */
export const GIF_MAX_FRAMES = 225;
/**
 * Output height cap (depth9): a very tall video at 640 px wide
 * would otherwise produce a multi-thousand-pixel-high GIF and run
 * the tab out of memory. Width shrinks to fit instead.
 */
export const GIF_MAX_HEIGHT = 960;

/**
 * Output size for a video of videoWidth x videoHeight at the chosen
 * width, keeping the aspect ratio and capping the height at
 * GIF_MAX_HEIGHT (shrinking the width to fit). Pure: 1280x720 at
 * 400 -> 400x225; 720x1280 at 400 -> 400x711; 360x6400 at 640 ->
 * height capped at 960.
 */
export function gifOutputSize(
  videoWidth: number,
  videoHeight: number,
  width: number,
): { width: number; height: number } {
  if (![videoWidth, videoHeight, width].every((n) => Number.isFinite(n) && n > 0)) {
    throw new Error(`Video size must be positive, got ${videoWidth}x${videoHeight}`);
  }
  let outWidth = Math.round(width);
  let outHeight = Math.max(1, Math.round((videoHeight * outWidth) / videoWidth));
  if (outHeight > GIF_MAX_HEIGHT) {
    outHeight = GIF_MAX_HEIGHT;
    outWidth = Math.max(1, Math.round((videoWidth * outHeight) / videoHeight));
  }
  return { width: outWidth, height: outHeight };
}

export interface GifOptions {
  /** Clip start in seconds. */
  start: number;
  /** Clip length in seconds, up to 15. */
  length: number;
  /** Frames per second, 5–15. */
  fps: number;
  /** Output width in pixels, 240–640. */
  width: number;
  /** Mix neighbouring colours so gradients look smooth. */
  dither: boolean;
}

/** One captured video frame (RGBA pixels, row-major). */
export interface GifFrame {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export interface VideoToGifResult {
  /** The animated GIF. */
  blob: Blob;
  frames: number;
  width: number;
  height: number;
  /** Clip length in seconds. */
  seconds: number;
  fps: number;
  mimeType: 'image/gif';
}

/** Minimal DOM surface the GIF maker needs (injectable for tests). */
export interface VideoToGifDeps {
  /** Load a video file; resolve with the element once metadata is ready. */
  loadVideo?: (file: Blob) => Promise<HTMLVideoElement>;
  /** Capture one frame per time, at the target width. */
  captureFrames?: (
    video: HTMLVideoElement,
    times: number[],
    width: number,
    onProgress?: (done: number, total: number) => void,
  ) => Promise<GifFrame[]>;
  /** Encode frames to GIF bytes (default: the hand-written encoder). */
  encodeGifFn?: (frames: GifFrame[], options: { fps: number; dither?: boolean }) => Uint8Array<ArrayBuffer>;
}

/**
 * The fixed 252-colour palette: the 216 web-safe colours (6 levels
 * per channel) plus a 36-step grey ramp. The GIF colour table is
 * padded to 256 entries with black. One palette for every frame,
 * so the file stays small and the colours stay consistent.
 */
export const GIF_PALETTE: ReadonlyArray<readonly [number, number, number]> = (() => {
  const levels = [0, 51, 102, 153, 204, 255];
  const palette: [number, number, number][] = [];
  for (const r of levels) {
    for (const g of levels) {
      for (const b of levels) {
        palette.push([r, g, b]);
      }
    }
  }
  for (let i = 0; i < 36; i++) {
    const v = Math.round((i * 255) / 35);
    palette.push([v, v, v]);
  }
  return palette; // 216 + 36 = 252 entries
})();

/**
 * Nearest palette colour for an RGB pixel. The web-safe palette is
 * a regular grid, so its nearest colour is computed directly; the
 * grey ramp is checked by luminance, and the closer of the two
 * wins. Pure: hand-check — (255,0,0) -> the red corner, (128,128,128)
 * -> a mid grey, (0,0,0) -> black.
 */
export function nearestPaletteIndex(r: number, g: number, b: number): number {
  const level = (c: number): number => Math.min(5, Math.max(0, Math.round(c / 51)));
  const ri = level(r);
  const gi = level(g);
  const bi = level(b);
  const wsIndex = ri * 36 + gi * 6 + bi;
  const ws = GIF_PALETTE[wsIndex] as readonly [number, number, number];
  const wsDist = (r - ws[0]) ** 2 + (g - ws[1]) ** 2 + (b - ws[2]) ** 2;
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  const greyStep = Math.min(35, Math.max(0, Math.round((luminance * 35) / 255)));
  const greyValue = Math.round((greyStep * 255) / 35);
  const greyDist = (r - greyValue) ** 2 + (g - greyValue) ** 2 + (b - greyValue) ** 2;
  return greyDist < wsDist ? 216 + greyStep : wsIndex;
}

/**
 * Map a frame's pixels onto palette indices. With dithering, the
 * error of each pixel is spread to its neighbours (Floyd–
 * Steinberg), so gradients look smooth instead of banded.
 * Pure: the input frame is never mutated.
 */
export function quantizeFrame(frame: GifFrame, dither: boolean): Uint8Array {
  const { width, height, data } = frame;
  const indices = new Uint8Array(width * height);
  if (!dither) {
    for (let i = 0; i < width * height; i++) {
      indices[i] = nearestPaletteIndex(data[i * 4] as number, data[i * 4 + 1] as number, data[i * 4 + 2] as number);
    }
    return indices;
  }
  const work = new Float32Array(width * height * 3);
  for (let i = 0; i < width * height; i++) {
    work[i * 3] = data[i * 4] as number;
    work[i * 3 + 1] = data[i * 4 + 1] as number;
    work[i * 3 + 2] = data[i * 4 + 2] as number;
  }
  const clampByte = (v: number): number => Math.min(255, Math.max(0, v));
  const spread = (offset: number, er: number, eg: number, eb: number, factor: number): void => {
    work[offset] = (work[offset] as number) + er * factor;
    work[offset + 1] = (work[offset + 1] as number) + eg * factor;
    work[offset + 2] = (work[offset + 2] as number) + eb * factor;
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 3;
      const r = clampByte(work[p] as number);
      const g = clampByte(work[p + 1] as number);
      const b = clampByte(work[p + 2] as number);
      const index = nearestPaletteIndex(r, g, b);
      indices[y * width + x] = index;
      const colour = GIF_PALETTE[index] as readonly [number, number, number];
      const er = r - colour[0];
      const eg = g - colour[1];
      const eb = b - colour[2];
      if (x + 1 < width) spread(p + 3, er, eg, eb, 7 / 16);
      if (y + 1 < height) {
        if (x > 0) spread(p - 3 + width * 3, er, eg, eb, 3 / 16);
        spread(p + width * 3, er, eg, eb, 5 / 16);
        if (x + 1 < width) spread(p + 3 + width * 3, er, eg, eb, 1 / 16);
      }
    }
  }
  return indices;
}

/**
 * GIF LZW compression of palette indices, packed into sub-blocks
 * of at most 255 bytes. Minimum code size 8 (a 256-colour table):
 * clear code 256, end code 257, dictionary from 258, code size
 * growing 9–12 bits, clear code emitted when the table fills.
 * Pure: hand-check — the test round-trips the output through a
 * small decoder.
 */
export function lzwCompress(indices: Uint8Array, minCodeSize: number): Uint8Array<ArrayBuffer> {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const out: number[] = [];
  let bitBuffer = 0;
  let bitCount = 0;
  const emit = (code: number, size: number): void => {
    bitBuffer |= code << bitCount;
    bitCount += size;
    while (bitCount >= 8) {
      out.push(bitBuffer & 0xff);
      bitBuffer >>= 8;
      bitCount -= 8;
    }
  };
  let codeSize = minCodeSize + 1;
  let maxCode = (1 << codeSize) - 1;
  let nextCode = eoiCode + 1;
  let dict = new Map<number, number>();
  const reset = (): void => {
    dict = new Map<number, number>();
    nextCode = eoiCode + 1;
    codeSize = minCodeSize + 1;
    maxCode = (1 << codeSize) - 1;
  };
  if (indices.length === 0) {
    emit(clearCode, codeSize);
    emit(eoiCode, codeSize);
  } else {
    emit(clearCode, codeSize);
    let prefix = indices[0] as number;
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i] as number;
      const key = (prefix << 8) | k;
      const found = dict.get(key);
      if (found !== undefined) {
        prefix = found;
        continue;
      }
      emit(prefix, codeSize);
      if (nextCode < 4096) {
        dict.set(key, nextCode);
        nextCode++;
        // Code-size bump (jsgif timing): the size grows only once
        // the NEXT code to assign would need the wider size — i.e.
        // after nextCode passes maxCode + 1. Bumping at maxCode
        // itself writes one code too early for a standard decoder.
        if (nextCode > maxCode + 1 && codeSize < 12) {
          codeSize++;
          maxCode = (1 << codeSize) - 1;
        }
      } else {
        emit(clearCode, codeSize);
        reset();
      }
      prefix = k;
    }
    emit(prefix, codeSize);
    emit(eoiCode, codeSize);
  }
  if (bitCount > 0) out.push(bitBuffer & 0xff);
  const blocked: number[] = [];
  for (let i = 0; i < out.length; i += 255) {
    const chunk = out.slice(i, i + 255);
    blocked.push(chunk.length, ...chunk);
  }
  blocked.push(0);
  return new Uint8Array(blocked);
}

/**
 * Encode frames as a looping animated GIF (GIF89a). Every frame is
 * a full picture at the same size, shown for 100/fps hundredths of
 * a second. Throws on an empty frame list or mismatched sizes.
 * Pure.
 */
export function encodeGif(
  frames: GifFrame[],
  options: { fps: number; dither?: boolean },
): Uint8Array<ArrayBuffer> {
  if (frames.length === 0) {
    throw new Error('At least one frame is required to make a GIF');
  }
  const first = frames[0] as GifFrame;
  const { width, height } = first;
  if (!Number.isFinite(width) || width < 1 || !Number.isFinite(height) || height < 1) {
    throw new Error(`Frames must have a positive size, got ${width}x${height}`);
  }
  if (!Number.isInteger(width) || !Number.isInteger(height) || width > 65535 || height > 65535) {
    throw new Error(`Frames must have a whole-number size up to 65535, got ${width}x${height}`);
  }
  for (const frame of frames) {
    if (frame.width !== width || frame.height !== height) {
      throw new Error('All frames must be the same size');
    }
    if (frame.data.length < width * height * 4) {
      throw new Error('A frame is missing pixel data');
    }
  }
  if (!Number.isFinite(options.fps) || options.fps < 0.1 || options.fps > 100) {
    throw new Error(`Frame rate must be from 0.1 to 100 fps, got ${options.fps}`);
  }
  const dither = options.dither ?? true;
  const delay = Math.max(1, Math.round(100 / options.fps));
  const bytes: number[] = [];
  const pushText = (text: string): void => {
    for (let i = 0; i < text.length; i++) bytes.push(text.charCodeAt(i));
  };
  const pushU16 = (n: number): void => {
    bytes.push(n & 0xff, (n >> 8) & 0xff);
  };
  pushText('GIF89a');
  pushU16(width);
  pushU16(height);
  bytes.push(0xf7, 0, 0); // global colour table, 8-bit colour, 256 entries
  for (let i = 0; i < 256; i++) {
    const colour = GIF_PALETTE[i] ?? ([0, 0, 0] as const);
    bytes.push(colour[0], colour[1], colour[2]);
  }
  // NETSCAPE2.0: loop forever.
  bytes.push(0x21, 0xff, 0x0b);
  pushText('NETSCAPE2.0');
  bytes.push(0x03, 0x01, 0x00, 0x00, 0x00);
  for (const frame of frames) {
    // Graphic control extension: no transparency, delay in hundredths.
    bytes.push(0x21, 0xf9, 0x04, 0x00);
    pushU16(delay);
    bytes.push(0x00, 0x00);
    // Image descriptor: full frame, no local colour table.
    bytes.push(0x2c);
    pushU16(0);
    pushU16(0);
    pushU16(width);
    pushU16(height);
    bytes.push(0x00);
    bytes.push(0x08); // LZW minimum code size
    bytes.push(...lzwCompress(quantizeFrame(frame, dither), 8));
  }
  bytes.push(0x3b); // trailer
  return new Uint8Array(bytes);
}

/**
 * Validate GIF options, clamping the length to the video that is
 * actually there when its duration is known. Pure: hand-check —
 * (0, 5, 10, 400) passes; fps 4, width 200 and length 16 throw;
 * a 3 s video clamps a 5 s length to 3 s.
 */
export function validateGifOptions(
  options: GifOptions,
  duration?: number,
): GifOptions {
  const { start, length, fps, width, dither } = options;
  if (!Number.isFinite(start) || start < 0) {
    throw new Error(`Start must be a number of seconds from 0 up, got ${start}`);
  }
  if (!Number.isFinite(length) || length <= 0 || length > GIF_MAX_SECONDS) {
    throw new Error(`Length must be over 0 and at most ${GIF_MAX_SECONDS} seconds, got ${length}`);
  }
  if (!Number.isInteger(fps) || fps < GIF_FPS_MIN || fps > GIF_FPS_MAX) {
    throw new Error(`Frame rate must be a whole number from ${GIF_FPS_MIN} to ${GIF_FPS_MAX}, got ${fps}`);
  }
  if (!Number.isInteger(width) || width < GIF_WIDTH_MIN || width > GIF_WIDTH_MAX) {
    throw new Error(`Width must be a whole number from ${GIF_WIDTH_MIN} to ${GIF_WIDTH_MAX} pixels, got ${width}`);
  }
  if (typeof dither !== 'boolean') {
    throw new Error('dither must be true or false');
  }
  let clampedLength = length;
  if (duration !== undefined) {
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new Error(`Video duration must be a positive number of seconds, got ${duration}`);
    }
    if (start >= duration) {
      throw new Error(`Start (${start}s) is past the end of this video (${duration}s)`);
    }
    clampedLength = Math.min(length, duration - start);
    if (clampedLength <= 0) {
      throw new Error('The clip would be empty — pick a start inside the video');
    }
  }
  return { start, length: clampedLength, fps, width, dither };
}

/**
 * The capture times for a clip: start, then one frame every 1/fps
 * seconds while still inside the clip, capped at 225 frames.
 * Pure: hand-check — (0, 1, 10) -> 10 times from 0 to 0.9;
 * (2, 15, 15) -> 225 times.
 */
export function gifFrameTimes(start: number, length: number, fps: number): number[] {
  if (!Number.isFinite(start) || start < 0) {
    throw new Error(`Start must be a number of seconds from 0 up, got ${start}`);
  }
  if (!Number.isFinite(length) || length <= 0) {
    throw new Error(`Length must be a positive number of seconds, got ${length}`);
  }
  if (!Number.isFinite(fps) || fps <= 0) {
    throw new Error(`Frame rate must be a positive number, got ${fps}`);
  }
  // Count first (ceil, so a 0.5 s clip at 5 fps gives 3 frames),
  // then place each frame at start + i/fps rounded to the
  // millisecond — stepping by 1/fps accumulates float error and
  // can add a phantom extra frame (0.9999999 < 1).
  const count = Math.min(GIF_MAX_FRAMES, Math.max(1, Math.ceil(length * fps - 1e-9)));
  const times: number[] = [];
  for (let i = 0; i < count; i++) {
    times.push(Math.round((start + i / fps) * 1000) / 1000);
  }
  return times;
}

/** Output filename: "clip.mp4" -> "clip.gif". */
export function buildGifFilename(originalName: string): string {
  return `${sanitizeOutputBase(originalName, 'video')}.gif`;
}

function defaultLoadVideo(file: Blob): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    (video as HTMLVideoElement & { __eduveltoObjectUrl?: string }).__eduveltoObjectUrl = url;
    video.onloadedmetadata = () => resolve(video);
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode this video — it may be corrupt or in an unsupported format'));
    };
    video.src = url;
  });
}

function seekVideo(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const target =
      Number.isFinite(video.duration) && time >= video.duration
        ? Math.max(0, video.duration - 0.05)
        : time;
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error('Seeking this video timed out — try a shorter clip'));
    }, 10000);
    const cleanup = (): void => {
      window.clearTimeout(timer);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
    };
    const onSeeked = (): void => {
      cleanup();
      resolve();
    };
    const onError = (): void => {
      cleanup();
      reject(new Error('Could not seek this video to the chosen time'));
    };
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onError);
    video.currentTime = target;
  });
}

/** Default frame capture: seek, draw to canvas, read the pixels. */
async function defaultCaptureFrames(
  video: HTMLVideoElement,
  times: number[],
  width: number,
  onProgress?: (done: number, total: number) => void,
): Promise<GifFrame[]> {
  if (!Number.isFinite(video.videoWidth) || video.videoWidth <= 0 || !Number.isFinite(video.videoHeight)) {
    throw new Error('Could not read this video’s size');
  }
  const size = gifOutputSize(video.videoWidth, video.videoHeight, width);
  const height = size.height;
  const outWidth = size.width;
  const canvas = document.createElement('canvas');
  canvas.width = outWidth;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Canvas 2D is not available in this browser, so frames cannot be captured');
  }
  const frames: GifFrame[] = [];
  for (let i = 0; i < times.length; i++) {
    await seekVideo(video, times[i] as number);
    ctx.drawImage(video, 0, 0, outWidth, height);
    const imageData = ctx.getImageData(0, 0, outWidth, height);
    frames.push({ width: outWidth, height, data: imageData.data });
    onProgress?.(i + 1, times.length);
  }
  return frames;
}

/**
 * Turn up to 15 seconds of a video into a looping animated GIF.
 * Progress is reported as frames are captured.
 */
export async function makeGif(
  file: Blob,
  options: GifOptions,
  deps: VideoToGifDeps = {},
  onProgress?: (done: number, total: number) => void,
): Promise<VideoToGifResult> {
  assertVideoFile(file);
  const loadVideo = deps.loadVideo ?? defaultLoadVideo;
  const captureFrames = deps.captureFrames ?? defaultCaptureFrames;
  const encodeGifFn = deps.encodeGifFn ?? encodeGif;
  const video = await loadVideo(file);
  const objectUrl = (video as HTMLVideoElement & { __eduveltoObjectUrl?: string }).__eduveltoObjectUrl;
  try {
    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new Error('Could not read this video’s duration — it may be corrupt or unsupported');
    }
    const checked = validateGifOptions(options, duration);
    const times = gifFrameTimes(checked.start, checked.length, checked.fps);
    const frames = await captureFrames(video, times, checked.width, onProgress);
    if (frames.length === 0) {
      throw new Error('No frames could be captured from this video');
    }
    const bytes = encodeGifFn(frames, { fps: checked.fps, dither: checked.dither });
    const first = frames[0] as GifFrame;
    return {
      blob: new Blob([bytes], { type: 'image/gif' }),
      frames: frames.length,
      width: first.width,
      height: first.height,
      seconds: frames.length / checked.fps,
      fps: checked.fps,
      mimeType: 'image/gif',
    };
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}
