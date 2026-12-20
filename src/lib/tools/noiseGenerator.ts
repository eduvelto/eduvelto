// Eduvelto — Noise Generator engine (Media batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Approach: generate white, pink or brown noise sample by sample
// in this tab and write it straight into a WAV file — no upload,
// no dependency. Pink noise uses Paul Kellett's well-known filter;
// brown noise is a leaky integrator (a deep rumble). The ends fade
// in and out over 10 ms so there is no click at the loop point.
//
// MEMORY NOTE: noiseToWav() writes the samples straight into the
// final WAV buffer instead of building a Float32Array first, so a
// long file costs one WAV-sized buffer, not two. Ten minutes of
// noise is about 53 MB as a WAV file — long files are large by
// nature, and the UI says so.

import { encodeWavPcm16, type DecodedAudio } from './audioCommon';

export type NoiseType = 'white' | 'pink' | 'brown';

export const NOISE_TYPES: readonly NoiseType[] = ['white', 'pink', 'brown'];

/** Noise is generated at 44.1 kHz. */
export const NOISE_SAMPLE_RATE = 44100;

/** Length runs from 1 second to 30 minutes. */
export const NOISE_MIN_SECONDS = 1;
export const NOISE_MAX_SECONDS = 1800;

/** The ends fade in and out over 10 ms, so loops do not click. */
export const NOISE_FADE_SECONDS = 0.01;

export interface NoiseOptions {
  type: NoiseType;
  /** Length in seconds, 1–1800. */
  seconds: number;
  /** Volume, 0–1. */
  volume: number;
  sampleRate?: number;
  /** Random source; defaults to Math.random. Seeded in tests. */
  rng?: () => number;
}

/**
 * Validate a noise length: whole seconds from 1 to 1800.
 * Pure: hand-check — 60 passes; 0, 1801 and 2.5 throw.
 */
export function validateNoiseSeconds(seconds: number): number {
  if (!Number.isFinite(seconds) || !Number.isInteger(seconds)) {
    throw new Error(`Noise length must be a whole number of seconds, got ${seconds}`);
  }
  if (seconds < NOISE_MIN_SECONDS || seconds > NOISE_MAX_SECONDS) {
    throw new Error(
      `Noise length must be between ${NOISE_MIN_SECONDS} second and ${NOISE_MAX_SECONDS} seconds (30 minutes), got ${seconds}`,
    );
  }
  return seconds;
}

/** Validate a noise volume: 0–1. */
export function validateNoiseVolume(volume: number): number {
  if (!Number.isFinite(volume) || volume < 0 || volume > 1) {
    throw new Error(`Volume must be between 0 and 1, got ${volume}`);
  }
  return volume;
}

/**
 * A stateful one-sample-at-a-time noise source. White noise is
 * flat random; pink noise runs the random stream through Paul
 * Kellett's filter (energy falls by half with each octave); brown
 * noise integrates it (energy falls faster, a deep rumble).
 * The returned values sit roughly in [-1, 1].
 */
export function createNoiseGenerator(type: NoiseType, rng: () => number): () => number {
  if (type === 'white') {
    return () => rng() * 2 - 1;
  }
  if (type === 'pink') {
    // Paul Kellett's pink-noise filter (the well-known coefficients).
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    return () => {
      const white = rng() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      return pink * 0.11;
    };
  }
  if (type !== 'brown') {
    throw new Error(`Noise type must be white, pink or brown, got ${type}`);
  }
  // Brown noise: a leaky integrator over the random stream.
  let last = 0;
  return () => {
    const white = rng() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    return last * 3.5;
  };
}

/** Fade gain for sample i of a total of `frames`, fading over `fadeFrames` at each end. */
export function fadeGain(index: number, totalFrames: number, fadeFrames: number): number {
  if (fadeFrames <= 0) return 1;
  const inGain = (index + 1) / fadeFrames;
  const outGain = (totalFrames - index) / fadeFrames;
  return Math.min(1, inGain, outGain);
}

/**
 * Generate noise as decoded samples (mono, 44.1 kHz). Best for
 * short lengths and tests; noiseToWav() is the memory-efficient
 * path for the download.
 */
export function generateNoise(options: NoiseOptions): DecodedAudio {
  const seconds = validateNoiseSeconds(options.seconds);
  const volume = validateNoiseVolume(options.volume);
  const sampleRate = options.sampleRate ?? NOISE_SAMPLE_RATE;
  if (!Number.isFinite(sampleRate) || sampleRate <= 0) {
    throw new Error(`Sample rate must be a positive number, got ${sampleRate}`);
  }
  const rng = options.rng ?? Math.random;
  const next = createNoiseGenerator(options.type, rng);
  const frames = Math.round(seconds * sampleRate);
  const fadeFrames = Math.round(NOISE_FADE_SECONDS * sampleRate);
  const channel = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    channel[i] = next() * volume * fadeGain(i, frames, fadeFrames);
  }
  return {
    numberOfChannels: 1,
    sampleRate,
    channelData: [channel],
    duration: frames / sampleRate,
  };
}

/** Exact WAV file size in bytes for a mono noise file of this length. */
export function noiseFileBytes(seconds: number, sampleRate: number = NOISE_SAMPLE_RATE): number {
  return 44 + Math.round(seconds * sampleRate) * 2;
}

/** Output filename: white noise, 60 s -> "white-noise-60s.wav". */
export function buildNoiseFilename(type: NoiseType, seconds: number): string {
  return `${type}-noise-${seconds}s.wav`;
}

/** Write the 44-byte PCM16 WAV header into a DataView (mono). */
function writeMonoWavHeader(view: DataView, sampleRate: number, dataBytes: number): void {
  const writeText = (offset: number, text: string): void => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  writeText(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeText(8, 'WAVE');
  writeText(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, Math.round(sampleRate), true);
  view.setUint32(28, Math.round(sampleRate) * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true);
  writeText(36, 'data');
  view.setUint32(40, dataBytes, true);
}

/**
 * Generate noise and return it directly as a WAV file, writing
 * samples straight into the final buffer so a long file costs one
 * buffer, not two. Same samples as generateNoise() for the same
 * options and random source.
 */
export function noiseToWav(options: NoiseOptions): Blob {
  const seconds = validateNoiseSeconds(options.seconds);
  const volume = validateNoiseVolume(options.volume);
  const sampleRate = options.sampleRate ?? NOISE_SAMPLE_RATE;
  if (!Number.isFinite(sampleRate) || sampleRate <= 0) {
    throw new Error(`Sample rate must be a positive number, got ${sampleRate}`);
  }
  const rng = options.rng ?? Math.random;
  const next = createNoiseGenerator(options.type, rng);
  const frames = Math.round(seconds * sampleRate);
  const dataBytes = frames * 2;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);
  writeMonoWavHeader(view, sampleRate, dataBytes);
  const fadeFrames = Math.round(NOISE_FADE_SECONDS * sampleRate);
  let offset = 44;
  for (let i = 0; i < frames; i++) {
    const sample = next() * volume * fadeGain(i, frames, fadeFrames);
    const clamped = Math.max(-1, Math.min(1, sample));
    const int16 = clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff);
    view.setInt16(offset, int16, true);
    offset += 2;
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

/** Convenience: generate noise through the shared encoder (small lengths). */
export function generateNoiseWav(options: NoiseOptions): Blob {
  return encodeWavPcm16(generateNoise(options));
}
