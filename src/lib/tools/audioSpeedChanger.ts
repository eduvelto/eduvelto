// Eduvelto — Audio Speed Changer engine (Media batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Approach: decode the file with the Web Audio API, then resample
// it — the same samples played back faster or slower, like a tape
// or record. The pitch moves with the speed (2x is one octave
// higher, 0.5x is one octave lower); keeping the pitch while
// changing speed needs time-stretching, which this tool does not
// do. The result is encoded as WAV with the shared PCM16 encoder.
// No dependency.
//
// HONEST OUTPUT: the result is WAV, labelled WAV. Browsers can
// decode MP3 but have no built-in MP3 encoder, so MP3 out is not
// possible here — the UI never promises it.

import { assertAudioFile, sanitizeOutputBase } from './videoCommon';
import {
  decodeAudioFile,
  encodeWavPcm16,
  type DecodedAudio,
} from './audioCommon';

/** Speed runs from half speed to double speed. */
export const SPEED_MIN = 0.5;
export const SPEED_MAX = 2;

export interface SpeedChangeResult {
  /** The speed-changed audio (always WAV). */
  blob: Blob;
  speed: number;
  /** How far the pitch moves, in semitones (+ = higher). */
  semitones: number;
  /** Length of the original file in seconds. */
  oldSeconds: number;
  /** Length of the result in seconds. */
  newSeconds: number;
  sampleRate: number;
  numberOfChannels: number;
  mimeType: 'audio/wav';
}

/** Minimal DOM surface the speed changer needs (injectable for tests). */
export interface AudioSpeedChangerDeps {
  /** Decode an audio file's bytes into raw samples. */
  decodeAudio?: (file: Blob) => Promise<DecodedAudio>;
  /** Encode decoded samples to WAV (default: the shared encoder). */
  encodeWav?: (audio: DecodedAudio) => Blob;
}

/**
 * Validate a speed: it must sit between 0.5x and 2x.
 * Pure: hand-check — 1.25 passes; 0.4, 2.1 and NaN throw.
 */
export function validateSpeed(speed: number): number {
  if (!Number.isFinite(speed)) {
    throw new Error(`Speed must be a number, got ${speed}`);
  }
  if (speed < SPEED_MIN || speed > SPEED_MAX) {
    throw new Error(`Speed must be between ${SPEED_MIN}x and ${SPEED_MAX}x, got ${speed}x`);
  }
  return speed;
}

/**
 * How far the pitch moves at a speed, in semitones. Each doubling
 * of speed is one octave (12 semitones): 1.5x is about +7
 * semitones, a musical fifth; 0.5x is -12.
 */
export function speedToSemitones(speed: number): number {
  if (!Number.isFinite(speed) || speed <= 0) {
    throw new Error(`Speed must be a positive number, got ${speed}`);
  }
  return 12 * Math.log2(speed);
}

/**
 * Resample decoded audio to a new speed by linear interpolation:
 * output frame i reads the input at position i * speed. Faster
 * means fewer frames (shorter), slower means more frames (longer).
 * Pure: the input is never mutated.
 */
export function changeSpeedDecoded(audio: DecodedAudio, speed: number): DecodedAudio {
  const checked = validateSpeed(speed);
  if (!Number.isFinite(audio.sampleRate) || audio.sampleRate <= 0) {
    throw new Error(`Sample rate must be positive, got ${audio.sampleRate}`);
  }
  const inFrames = audio.channelData[0]?.length ?? 0;
  if (inFrames === 0) throw new Error('This file has no audio samples to change');
  for (const channel of audio.channelData) {
    if (channel.length !== inFrames) throw new Error('Channels have different lengths');
  }
  const outFrames = Math.max(1, Math.floor(inFrames / checked));
  const channelData = audio.channelData.map((channel) => {
    const out = new Float32Array(outFrames);
    for (let i = 0; i < outFrames; i++) {
      const position = i * checked;
      const i0 = Math.floor(position);
      const i1 = Math.min(i0 + 1, inFrames - 1);
      const frac = position - i0;
      const a = channel[i0] ?? 0;
      const b = channel[i1] ?? 0;
      out[i] = a * (1 - frac) + b * frac;
    }
    return out;
  });
  return {
    numberOfChannels: audio.numberOfChannels,
    sampleRate: audio.sampleRate,
    channelData,
    duration: outFrames / audio.sampleRate,
  };
}

/** Output filename: "lecture.mp3" -> "lecture-1.25x.wav" (always WAV). */
export function buildSpeedWavFilename(originalName: string, speed: number): string {
  const label = Number.isFinite(speed) ? String(Math.round(speed * 100) / 100) : '1';
  return `${sanitizeOutputBase(originalName, 'audio')}-${label}x.wav`;
}

/**
 * Change the speed of an audio file and return it as a WAV file.
 * The pitch moves with the speed, like a tape.
 */
export async function changeSpeedToWav(
  file: Blob,
  speed: number,
  deps: AudioSpeedChangerDeps = {},
): Promise<SpeedChangeResult> {
  assertAudioFile(file);
  const checked = validateSpeed(speed);
  const decodeAudio = deps.decodeAudio ?? decodeAudioFile;
  const encodeWav = deps.encodeWav ?? encodeWavPcm16;
  const audio = await decodeAudio(file);
  if (!audio.channelData.length || (audio.channelData[0]?.length ?? 0) === 0) {
    throw new Error('This file has no audio samples to change');
  }
  const changed = changeSpeedDecoded(audio, checked);
  const blob = encodeWav(changed);
  return {
    blob,
    speed: checked,
    semitones: speedToSemitones(checked),
    oldSeconds: audio.duration,
    newSeconds: changed.duration,
    sampleRate: audio.sampleRate,
    numberOfChannels: audio.numberOfChannels,
    mimeType: 'audio/wav',
  };
}
