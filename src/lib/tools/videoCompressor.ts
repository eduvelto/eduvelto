/**
 * Video Compressor — pure logic + injectable-DOM wiring (100-Tools Project,
 * second batch).
 *
 * Approach: load the video into a <video> element, draw its frames onto a
 * <canvas> at a smaller resolution, and re-record the canvas stream with
 * MediaRecorder at a lower video bitrate. No ffmpeg, no dependency.
 *
 * AUDIO (7 Dec 2026): the canvas stream is video-only, so the recorder
 * also takes the source's audio tracks from `video.captureStream()` and
 * records them alongside at 128 kbps — the output keeps its sound. The
 * element is played UNMUTED for this (a user gesture started the
 * compression, so playback with sound is allowed); if the browser
 * blocks unmuted playback, it falls back to muted video-only and the
 * result says so (`audioKept: false`) instead of shipping a silent
 * track and calling it done.
 *
 * NEVER-BIGGER GUARD (7 Dec 2026): when every re-encode would be bigger
 * than the input, the ORIGINAL file is delivered untouched
 * (`deliveredOriginal: true`) — a compressor must never deliver a
 * bigger file. The old code delivered the bigger re-encode and only
 * reported "0% saved".
 *
 * TARGET SIZE (7 Dec 2026): an optional target (MB) picks the video
 * bitrate from the target and the video's duration
 * (`bitrate ≈ target×8/duration − audio`), with one retry at a scaled
 * bitrate when the first encode overshoots. The aim is 2 KB under the
 * named target (Pi7 safety margin, shared `effectiveTargetBytes`).
 *
 * HONEST OUTPUT: MediaRecorder's native format is WebM — the output is
 * a .webm file, labelled WebM, never claimed to be MP4. MP4 output
 * (7 Dec 2026, P2-2) is offered only where the browser reports it
 * (`MediaRecorder.isTypeSupported('video/mp4')` — Chromium; verified
 * with a real recording: genuine `ftypisom` MP4). Where it is not
 * supported (Firefox) the tool falls back to WebM and says so.
 * SD (480p) is free; HD (720p) goes through the existing RewardedAdButton
 * placeholder (Unlock disabled until AdSense approves — see
 * src/lib/rewardedAd.ts; never a real ad API, never a fake timer).
 *
 * The DOM parts (video loading, canvas, recording loop) are injectable
 * through `deps` so the wiring stays testable in a Node test run without
 * a DOM; in the app the defaults use the real elements. A real-browser
 * encode check is still owed before ship — Node has no MediaRecorder.
 */

import {
  assertVideoFile,
  buildMp4Filename,
  buildWebmFilename,
  isMediaRecorderSupported,
  isMp4RecordingSupported,
  MP4_MIME_TYPE,
  WEBM_MIME_TYPE,
} from './videoCommon';
import { effectiveTargetBytes } from './targetSize';

/** Output container for a re-encode: WebM everywhere, MP4 where the browser supports it. */
export type VideoOutputFormat = 'webm' | 'mp4';

export type VideoQuality = 'sd' | 'hd';

export interface VideoCompressionPreset {
  quality: VideoQuality;
  /** Target height in px (width follows the aspect ratio). */
  maxHeight: number;
  /** MediaRecorder video bitrate in bits per second. */
  videoBitsPerSecond: number;
  /** MediaRecorder audio bitrate in bits per second (source audio kept). */
  audioBitsPerSecond: number;
}

export const VIDEO_COMPRESSION_PRESETS: Record<VideoQuality, VideoCompressionPreset> = {
  sd: { quality: 'sd', maxHeight: 480, videoBitsPerSecond: 1_000_000, audioBitsPerSecond: 128_000 },
  hd: { quality: 'hd', maxHeight: 720, videoBitsPerSecond: 2_500_000, audioBitsPerSecond: 128_000 },
};

/** Options for a compression run. */
export interface VideoCompressionOptions {
  quality: VideoQuality;
  /**
   * Optional target size in bytes (from the MB input). When set, the
   * video bitrate is computed from the target and the video's
   * duration instead of the preset bitrate. Null = preset bitrate.
   */
  targetBytes?: number | null;
  /**
   * Output container (7 Dec 2026, P2-2): 'mp4' is honoured only where
   * the browser reports MP4 recording support — elsewhere it falls
   * back to WebM. Default 'webm'.
   */
  format?: VideoOutputFormat;
}

export interface VideoCompressionResult {
  /** The compressed video, or the ORIGINAL file when it could not be made smaller. */
  blob: Blob;
  originalBytes: number;
  newBytes: number;
  savedPercent: number;
  width: number;
  height: number;
  quality: VideoQuality;
  /** Container of the delivered file: 'webm' or 'mp4' (the original file's container when deliveredOriginal). */
  format: VideoOutputFormat;
  /** WebM/MP4 for a re-encode; the original file's type when deliveredOriginal. */
  mimeType: string;
  /** True when the output carries the source's audio track. */
  audioKept: boolean;
  /** True when the re-encode would have been bigger, so the original file was delivered untouched. */
  deliveredOriginal: boolean;
  /** The named target (null when no target was set). */
  targetBytes: number | null;
  /** True when a target was set and the delivered file is at or under it. Null when no target was set. */
  targetMet: boolean | null;
}

/**
 * The MIME type a compression run records with: the requested format
 * when the browser supports it, WebM otherwise. Pure over the
 * MediaRecorder check; Node (no MediaRecorder) always yields WebM.
 * Hand-check: mp4 + Chromium support -> 'video/mp4'; mp4 + no support
 * -> 'video/webm'; webm -> 'video/webm'.
 */
export function resolveOutputMimeType(format: VideoOutputFormat): string {
  if (format === 'mp4' && isMp4RecordingSupported()) return MP4_MIME_TYPE;
  return WEBM_MIME_TYPE;
}

/** Minimal canvas surface the video tools need (structural, injectable). */
export interface MinimalVideoCanvas {
  width: number;
  height: number;
  getContext: (
    kind: '2d',
  ) => { drawImage: (img: unknown, x: number, y: number, w: number, h: number) => void } | null;
  captureStream: (frameRequestRate?: number) => MediaStream;
}

/** Minimal stream surface the video tools need (structural, injectable). A real MediaStream satisfies this. */
export interface MinimalMediaStream {
  getVideoTracks: () => unknown[];
  getAudioTracks: () => unknown[];
}

/** Result of one recording pass: the recorded blob + whether it carries audio. */
export interface RecordedVideo {
  blob: Blob;
  audioKept: boolean;
}

/** Minimal DOM surface the video compressor needs (injectable for tests). */
export interface VideoCompressorDeps {
  /** Load a video file; resolve with the element once metadata is ready. */
  loadVideo?: (file: Blob) => Promise<HTMLVideoElement>;
  /** Create a blank canvas of the given size. */
  createCanvas?: (width: number, height: number) => MinimalVideoCanvas;
  /** Audio tracks to record alongside the canvas video (default: the video element's own tracks via captureStream). */
  getAudioTracks?: (video: HTMLVideoElement) => unknown[];
  /** Build the stream MediaRecorder records (default: `new MediaStream(tracks)`). */
  createStream?: (tracks: unknown[]) => MinimalMediaStream;
  /**
   * Record the canvas stream while the video plays and draws onto it.
   * The default plays the video (unmuted when the browser allows it,
   * so the audio can be captured), draws each frame with
   * requestAnimationFrame, and records the canvas video + source
   * audio with MediaRecorder at `videoBitsPerSecond` (+ audio at
   * `audioBitsPerSecond` when audio tracks are present). The 5th
   * argument is the MIME type to record with (WebM, or MP4 where the
   * browser supports it); fakes may ignore it.
   */
  recordCanvasStream?: (
    video: HTMLVideoElement,
    canvas: MinimalVideoCanvas,
    videoBitsPerSecond: number,
    audioBitsPerSecond: number,
    mimeType?: string,
  ) => Promise<RecordedVideo>;
}

/**
 * Video bitrate that should land a video of `durationSeconds` at or
 * under `targetBytes` (audio takes its share first; the 0.92 factor
 * leaves headroom because MediaRecorder's bitrate is a target, not a
 * cap). The aim is 2 KB under the named target (Pi7 safety margin).
 * Pure: hand-check 5 MB / 10 s / 128 kbps audio -> 3,739,492 bps.
 */
export function computeTargetBitrate(
  targetBytes: number,
  durationSeconds: number,
  audioBitsPerSecond: number,
): number {
  if (!Number.isFinite(targetBytes) || targetBytes <= 0) {
    throw new Error(`targetBytes must be a positive number, got ${targetBytes}`);
  }
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    throw new Error(`durationSeconds must be a positive number, got ${durationSeconds}`);
  }
  if (!Number.isFinite(audioBitsPerSecond) || audioBitsPerSecond < 0) {
    throw new Error(`audioBitsPerSecond must not be negative, got ${audioBitsPerSecond}`);
  }
  const effective = effectiveTargetBytes(targetBytes);
  const videoBits = Math.floor(((effective * 8) / durationSeconds - audioBitsPerSecond) * 0.92);
  return Math.min(8_000_000, Math.max(100_000, videoBits));
}

/**
 * The video element's own audio tracks (empty when the browser has no
 * captureStream, or the element has no audio). Pure over the element
 * surface — testable with a fake.
 */
export function getVideoAudioTracks(video: HTMLVideoElement): unknown[] {
  const captureStream = (
    video as HTMLVideoElement & { captureStream?: () => MediaStream }
  ).captureStream;
  if (typeof captureStream !== 'function') return [];
  try {
    return captureStream.call(video).getAudioTracks();
  } catch {
    return [];
  }
}

/**
 * The stream MediaRecorder records: the canvas video tracks plus the
 * source audio tracks. With no audio tracks the canvas stream is
 * returned as-is (no silent track is fabricated).
 */
export function buildRecordingStream(
  canvasStream: MinimalMediaStream,
  audioTracks: unknown[],
  createStream: (tracks: unknown[]) => MinimalMediaStream = (tracks) =>
    new MediaStream(tracks as MediaStreamTrack[]),
): MinimalMediaStream {
  if (audioTracks.length === 0) return canvasStream;
  return createStream([...canvasStream.getVideoTracks(), ...audioTracks]);
}

/** Preset for a quality choice; throws on an unknown quality string. */
export function selectPreset(quality: VideoQuality): VideoCompressionPreset {
  const preset = VIDEO_COMPRESSION_PRESETS[quality];
  if (!preset) throw new Error(`Unknown video quality "${quality}" — choose SD or HD`);
  return preset;
}

/**
 * Target resolution for a max-height downscale, preserving aspect ratio
 * and never upscaling. Width/height are rounded to even numbers (many
 * encoders require even dimensions).
 * Pure: hand-check 1920x1080 @480 -> 854x480; 640x480 @480 -> 640x480;
 * 1080x1920 @480 -> 270x480.
 */
export function computeTargetResolution(
  width: number,
  height: number,
  maxHeight: number,
): { width: number; height: number } {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    throw new Error(`Video dimensions must be positive numbers, got ${width}x${height}`);
  }
  if (!Number.isFinite(maxHeight) || maxHeight <= 0) {
    throw new Error(`maxHeight must be a positive number, got ${maxHeight}`);
  }
  const scale = Math.min(1, maxHeight / height);
  const toEven = (n: number): number => {
    const rounded = Math.round(n);
    // Never 0: an extreme aspect (1x4000) rounded the width to 0 and
    // the canvas creation failed.
    return Math.max(2, rounded % 2 === 0 ? rounded : rounded + 1);
  };
  return { width: toEven(width * scale), height: toEven(height * scale) };
}

/** Output filename: "my video.mp4" + SD -> "my video-sd.webm" (WebM default; MP4 when format is 'mp4'). */
export function buildCompressedFilename(
  originalName: string,
  quality: VideoQuality,
  format: VideoOutputFormat = 'webm',
): string {
  const suffix = quality === 'hd' ? '-hd' : '-sd';
  return format === 'mp4' ? buildMp4Filename(originalName, suffix) : buildWebmFilename(originalName, suffix);
}

/**
 * Blob-URL rule (7 Dec 2026, found by the real-browser check): NEVER
 * revoke the video's blob URL on loadedmetadata. The element still
 * has to fetch the rest of the file progressively — revoking it
 * stalls playback at readyState 2 (currentTime frozen, never ends)
 * whenever the whole file was not already buffered. The URL is
 * revoked by `revokeVideoObjectUrl` AFTER the recording finishes.
 */
function defaultLoadVideo(file: Blob): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.onloadedmetadata = () => {
      resolve(video);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode this video — it may be corrupt or in an unsupported format'));
    };
    video.src = url;
  });
}

/** Release the video element's blob URL once nothing needs to load from it any more (best-effort). */
function revokeVideoObjectUrl(video: HTMLVideoElement): void {
  try {
    const src = (video as HTMLVideoElement).src;
    if (typeof src === 'string' && src.startsWith('blob:')) URL.revokeObjectURL(src);
  } catch {
    /* revocation is best-effort cleanup */
  }
}

function defaultCreateCanvas(width: number, height: number): MinimalVideoCanvas {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas as unknown as MinimalVideoCanvas;
}

/**
 * Default recording loop: play the video, draw frames, record the
 * canvas video + source audio. Unmuted playback is probed first:
 * captureStream() audio is silent on a muted element, so sound can
 * only be kept when unmuted play works; when the browser blocks it,
 * the recording goes ahead muted and video-only (`audioKept: false`)
 * instead of failing or shipping a silent track.
 */
async function defaultRecordCanvasStream(
  video: HTMLVideoElement,
  canvas: MinimalVideoCanvas,
  videoBitsPerSecond: number,
  audioBitsPerSecond: number,
  mimeType: string = WEBM_MIME_TYPE,
  extraDeps: Pick<VideoCompressorDeps, 'getAudioTracks' | 'createStream'> = {},
): Promise<RecordedVideo> {
  if (!isMediaRecorderSupported()) {
    throw new Error('MediaRecorder is not available in this browser, so the video cannot be re-recorded');
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context to draw this video');
  let audioLive = false;
  video.muted = false;
  try {
    await video.play();
    audioLive = true;
    video.pause();
  } catch {
    video.muted = true;
    audioLive = false;
  }
  const getAudioTracks = extraDeps.getAudioTracks ?? getVideoAudioTracks;
  const audioTracks = audioLive ? getAudioTracks(video) : [];
  const canvasStream = canvas.captureStream(30);
  const stream = buildRecordingStream(canvasStream, audioTracks, extraDeps.createStream);
  const recorder = new MediaRecorder(stream as MediaStream, {
    mimeType,
    videoBitsPerSecond,
    ...(audioTracks.length > 0 ? { audioBitsPerSecond } : {}),
  });
  const chunks: Blob[] = [];
  const done = new Promise<Blob>((resolve, reject) => {
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onerror = () =>
      reject(new Error('Recording failed in this browser — try a different browser'));
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });
  const stopRecording = (): void => {
    if (recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        /* already stopped */
      }
    }
  };
  video.addEventListener('ended', stopRecording, { once: true });
  // Safety stop: a stalled/Infinity-duration file may never fire
  // 'ended', which used to hang the tool on its spinner forever.
  const durationMs = Number.isFinite(video.duration) && video.duration > 0
    ? video.duration * 1000 + 15000
    : 10 * 60 * 1000;
  const safety = window.setTimeout(stopRecording, durationMs);
  recorder.addEventListener('stop', () => window.clearTimeout(safety), { once: true });
  // Draw the first frame before recording starts so the opening
  // frames are the video, not a blank canvas.
  video.currentTime = 0;
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  recorder.start();
  try {
    await video.play();
  } catch {
    stopRecording();
    throw new Error('Could not play this video in the browser');
  }
  const draw = (): void => {
    if (video.ended) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  return { blob: await done, audioKept: audioTracks.length > 0 };
}

/**
 * Compress a video: downscale to the preset height and re-record with
 * MediaRecorder, keeping the source audio. With a target size the
 * video bitrate is computed from the target and the duration, with
 * one retry at a scaled bitrate when the first encode overshoots.
 * When every re-encode would be bigger than the input, the ORIGINAL
 * file is delivered untouched. Output is WebM by default, or MP4
 * where the browser supports MP4 recording (else WebM, with the
 * result saying so); the delivered-original case keeps the input
 * file as-is.
 */
export async function compressVideo(
  file: Blob,
  options: VideoCompressionOptions,
  deps: VideoCompressorDeps = {},
): Promise<VideoCompressionResult> {
  assertVideoFile(file);
  const preset = selectPreset(options.quality);
  const targetBytes = options.targetBytes ?? null;
  if (targetBytes !== null && (!Number.isFinite(targetBytes) || targetBytes <= 0)) {
    throw new Error(`targetBytes must be a positive number, got ${targetBytes}`);
  }
  const format: VideoOutputFormat = options.format ?? 'webm';
  const mimeType = resolveOutputMimeType(format);
  const loadVideo = deps.loadVideo ?? defaultLoadVideo;
  const createCanvas = deps.createCanvas ?? defaultCreateCanvas;
  const recordCanvasStream =
    deps.recordCanvasStream ??
    ((v, c, vb, ab, mt) => defaultRecordCanvasStream(v, c, vb, ab, mt ?? mimeType, deps));
  const video = await loadVideo(file);
  try {
    return await compressLoadedVideo(
      file,
      video,
      preset,
      targetBytes,
      mimeType,
      (v, c, vb, ab) => recordCanvasStream(v, c, vb, ab, mimeType),
      createCanvas,
    );
  } finally {
    // The element has loaded everything it will ever need; only now
    // is its blob URL safe to release (see the blob-URL rule above).
    revokeVideoObjectUrl(video);
  }
}

/** The compression itself, once the video element has metadata. Split out so `compressVideo` can revoke the blob URL in a finally. */
async function compressLoadedVideo(
  file: Blob,
  video: HTMLVideoElement,
  preset: VideoCompressionPreset,
  targetBytes: number | null,
  mimeType: string,
  recordCanvasStream: (
    video: HTMLVideoElement,
    canvas: MinimalVideoCanvas,
    videoBitsPerSecond: number,
    audioBitsPerSecond: number,
  ) => Promise<RecordedVideo>,
  createCanvas: (width: number, height: number) => MinimalVideoCanvas,
): Promise<VideoCompressionResult> {
  const { width, height } = computeTargetResolution(
    video.videoWidth,
    video.videoHeight,
    preset.maxHeight,
  );
  const canvas = createCanvas(width, height);
  const originalBytes = file.size;
  const quality = preset.quality;
  let videoBits = preset.videoBitsPerSecond;
  if (targetBytes !== null) {
    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new Error(
        'A target size needs the video length — this file reports no duration, so use SD/HD without a target size',
      );
    }
    videoBits = computeTargetBitrate(targetBytes, duration, preset.audioBitsPerSecond);
  }
  const recordOnce = (): Promise<RecordedVideo> =>
    recordCanvasStream(video, canvas, videoBits, preset.audioBitsPerSecond);
  let attempt = await recordOnce();
  if (targetBytes !== null && attempt.blob.size > effectiveTargetBytes(targetBytes)) {
    const scaled = Math.max(
      100_000,
      Math.floor((videoBits * effectiveTargetBytes(targetBytes)) / attempt.blob.size * 0.9),
    );
    if (scaled < videoBits) {
      videoBits = scaled;
      const retry = await recordOnce();
      if (retry.blob.size < attempt.blob.size) attempt = retry;
    }
  }
  const { blob, audioKept } = attempt;
  if (blob.size === 0) {
    throw new Error('Recording produced no video data — try a different browser');
  }
  // Never-bigger guard: deliver the original file, untouched.
  if (blob.size >= originalBytes) {
    return {
      blob: file,
      originalBytes,
      newBytes: originalBytes,
      savedPercent: 0,
      width: video.videoWidth,
      height: video.videoHeight,
      quality,
      // The original keeps its own container: a .mov/.mkv input must
      // not be labelled WebM just because it is not MP4 (depth13).
      // `format` stays within the webm|mp4 union for the re-encode
      // path; deliveredOriginal callers must use mimeType / the
      // original file name, which the UI now does.
      format: file.type === 'video/mp4' ? 'mp4' : 'webm',
      mimeType: file.type || 'application/octet-stream',
      audioKept: true,
      deliveredOriginal: true,
      targetBytes,
      targetMet: targetBytes === null ? null : originalBytes <= targetBytes,
    };
  }
  return {
    blob,
    originalBytes,
    newBytes: blob.size,
    savedPercent: Math.round(((originalBytes - blob.size) / originalBytes) * 1000) / 10,
    width,
    height,
    quality,
    format: mimeType === MP4_MIME_TYPE ? 'mp4' : 'webm',
    mimeType,
    audioKept,
    deliveredOriginal: false,
    targetBytes,
    targetMet: targetBytes === null ? null : blob.size <= targetBytes,
  };
}

