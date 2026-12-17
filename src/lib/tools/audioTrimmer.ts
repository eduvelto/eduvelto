// Eduvelto — Audio Trimmer engine (Media batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Approach: decode the file with the Web Audio API (decodeAudioData),
// slice the samples between the start and end times, apply optional
// linear fades at the edges, and encode the clip as WAV with the
// shared hand-written PCM16 encoder. No dependency.
//
// HONEST OUTPUT: the clip is WAV, labelled WAV. Browsers can decode
// MP3 but have no built-in MP3 encoder, so MP3 out is not possible
// here — the UI never promises it. The cut is accurate to a single
// sample. There is no draggable waveform; the user types the times.

import { assertAudioFile } from './videoCommon';
import {
  decodeAudioFile,
  encodeWavPcm16,
  buildSuffixedWavFilename,
  type DecodedAudio,
} from './audioCommon';

export interface TrimOptions {
  /** Clip start in seconds. */
  start: number;
  /** Clip end in seconds. */
  end: number;
  /** Fade-in length in seconds (0 = no fade). */
  fadeIn: number;
  /** Fade-out length in seconds (0 = no fade). */
  fadeOut: number;
}

export interface AudioTrimResult {
  /** The trimmed clip (always WAV). */
  blob: Blob;
  start: number;
  end: number;
  /** Length of the trimmed clip in seconds. */
  clipSeconds: number;
  /** Length of the original file in seconds. */
  originalSeconds: number;
  sampleRate: number;
  numberOfChannels: number;
  mimeType: 'audio/wav';
}

/** Minimal DOM surface the trimmer needs (injectable for tests). */
export interface AudioTrimmerDeps {
  /** Decode an audio file's bytes into raw samples. */
  decodeAudio?: (file: Blob) => Promise<DecodedAudio>;
  /** Encode decoded samples to WAV (default: the shared encoder). */
  encodeWav?: (audio: DecodedAudio) => Blob;
}

/**
 * Validate and clamp trim times against the audio duration.
 * Fades are clamped to the clip length. Throws when no valid
 * range remains. Pure: hand-check (5,10,60) -> {5,10}; (-2,10,60)
 * -> {0,10}; (5,70,60) -> {5,60}; (10,10,60) throws; (0,2,60,5,5)
 * -> fades clamped to 2.
 */
export function validateTrimTimes(
  start: number,
  end: number,
  duration: number,
  fadeIn: number,
  fadeOut: number,
): TrimOptions {
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(`Audio duration must be a positive number of seconds, got ${duration}`);
  }
  for (const [name, value] of [
    ['start', start],
    ['end', end],
    ['fade in', fadeIn],
    ['fade out', fadeOut],
  ] as const) {
    if (!Number.isFinite(value)) {
      throw new Error(`${name} must be a number of seconds, got ${value}`);
    }
  }
  // Times outside the file are clamped into it (the video trimmer
  // does the same); only a range with nothing left throws.
  const clampedStart = Math.min(Math.max(start, 0), duration);
  const clampedEnd = Math.min(Math.max(end, 0), duration);
  if (clampedStart >= clampedEnd) {
    throw new Error(
      `Start (${clampedStart}s) must be before end (${clampedEnd}s) — pick a start earlier than the end, within 0s to ${duration}s`,
    );
  }
  const clipLength = clampedEnd - clampedStart;
  let checkedFadeIn = Math.min(Math.max(fadeIn, 0), clipLength);
  let checkedFadeOut = Math.min(Math.max(fadeOut, 0), clipLength);
  // Overlapping fades would double-dip the middle of the clip
  // (gains multiply); scale both down so they just meet (depth9).
  if (checkedFadeIn + checkedFadeOut > clipLength) {
    const scale = clipLength / (checkedFadeIn + checkedFadeOut);
    checkedFadeIn *= scale;
    checkedFadeOut *= scale;
  }
  return { start: clampedStart, end: clampedEnd, fadeIn: checkedFadeIn, fadeOut: checkedFadeOut };
}

/**
 * Slice decoded audio to [start, end) and apply linear fades.
 * A fade raises or lowers the volume smoothly at the clip edges,
 * so even a 0.05 s fade removes the click of a mid-wave cut.
 * Pure: the output is a new DecodedAudio; the input is untouched.
 */
export function trimDecodedAudio(audio: DecodedAudio, options: TrimOptions): DecodedAudio {
  const { start, end, fadeIn, fadeOut } = options;
  if (!Number.isFinite(audio.sampleRate) || audio.sampleRate <= 0) {
    throw new Error(`Sample rate must be positive, got ${audio.sampleRate}`);
  }
  const available = audio.channelData[0]?.length ?? 0;
  if (available === 0) throw new Error('This file has no audio samples to trim');
  for (const channel of audio.channelData) {
    if (channel.length !== available) throw new Error('Channels have different lengths');
  }
  if (![start, end, fadeIn, fadeOut].every(Number.isFinite) || start < 0 || end <= start) {
    throw new Error(`Trim range must satisfy 0 <= start < end, got ${start} to ${end}`);
  }
  if (Math.round(end * audio.sampleRate) > available) {
    throw new Error('Trim end is past the end of the audio samples');
  }
  const sampleRate = audio.sampleRate;
  const startFrame = Math.round(start * sampleRate);
  const endFrame = Math.round(end * sampleRate);
  const clipFrames = Math.max(0, endFrame - startFrame);
  const fadeInFrames = Math.round(fadeIn * sampleRate);
  const fadeOutFrames = Math.round(fadeOut * sampleRate);
  const channelData = audio.channelData.map((channel) => {
    const sliced = channel.slice(startFrame, endFrame);
    const out = new Float32Array(clipFrames);
    for (let i = 0; i < clipFrames; i++) {
      let gain = 1;
      if (fadeInFrames > 0 && i < fadeInFrames) {
        gain *= (i + 1) / fadeInFrames;
      }
      if (fadeOutFrames > 0 && i >= clipFrames - fadeOutFrames) {
        gain *= (clipFrames - i) / fadeOutFrames;
      }
      out[i] = (sliced[i] ?? 0) * gain;
    }
    return out;
  });
  return {
    numberOfChannels: audio.numberOfChannels,
    sampleRate,
    channelData,
    duration: clipFrames / sampleRate,
  };
}

/** Output filename: "my song.mp3" -> "my song-trimmed.wav" (always WAV). */
export function buildTrimmedWavFilename(originalName: string): string {
  return buildSuffixedWavFilename(originalName, '-trimmed');
}

/**
 * Trim an audio file to [start, end) with optional fades and return
 * the clip as a WAV file. The end may be left past the duration —
 * it is clamped to the real length.
 */
export async function trimAudioToWav(
  file: Blob,
  options: TrimOptions,
  deps: AudioTrimmerDeps = {},
): Promise<AudioTrimResult> {
  assertAudioFile(file);
  const decodeAudio = deps.decodeAudio ?? decodeAudioFile;
  const encodeWav = deps.encodeWav ?? encodeWavPcm16;
  const audio = await decodeAudio(file);
  if (!audio.channelData.length || (audio.channelData[0]?.length ?? 0) === 0) {
    throw new Error('This file has no audio samples to trim');
  }
  const range = validateTrimTimes(options.start, options.end, audio.duration, options.fadeIn, options.fadeOut);
  const trimmed = trimDecodedAudio(audio, range);
  const blob = encodeWav(trimmed);
  return {
    blob,
    start: range.start,
    end: range.end,
    clipSeconds: trimmed.duration,
    originalSeconds: audio.duration,
    sampleRate: audio.sampleRate,
    numberOfChannels: audio.numberOfChannels,
    mimeType: 'audio/wav',
  };
}
