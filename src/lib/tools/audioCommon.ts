// Eduvelto — shared helpers for the browser audio tools (Media batch,
// 6 Dec 2026, PrintxPDF replication).
//
// Files are decoded with the Web Audio API. The WAV encoder lives in
// videoToAudio.ts and is re-exported here so the audio tools share one
// encoder. Time inputs follow the counterpart pages: plain seconds
// ("75.5") or minutes:seconds ("1:15.5").

import { assertAudioFile, sanitizeOutputBase } from './videoCommon';
import { normalizeBanglaDigits } from './banglaDigits';
import {
  encodeWavPcm16,
  type DecodedAudio,
} from './videoToAudio';

export type { DecodedAudio };
export { encodeWavPcm16 };

/**
 * Parse a time typed by the user into seconds.
 * Accepts plain seconds ("75.5"), minutes:seconds ("1:15.5", "1:15")
 * and hours:minutes:seconds ("1:02:30"). Throws on anything else.
 * Pure: hand-check — "75.5" -> 75.5; "1:15.5" -> 75.5; "0:12" -> 12;
 * "1:02:30" -> 3750; "" / "abc" / "1:60" / "-5" / "1:2:3:4" throw.
 */
export function parseTimeInput(text: string): number {
  const trimmed = normalizeBanglaDigits(text.trim());
  if (trimmed.length === 0) {
    throw new Error('Type a time, in seconds (75.5) or as minutes:seconds (1:15.5)');
  }
  const parts = trimmed.split(':');
  if (parts.length > 3) {
    throw new Error(`Cannot read the time "${text}" — use seconds (75.5) or minutes:seconds (1:15.5)`);
  }
  const numbers = parts.map((part) => {
    // Plain decimal only: Number() alone would accept "0x10" / "1e2".
    if (!/^(\d+(\.\d*)?|\.\d+)$/.test(part.trim())) return Number.NaN;
    return Number(part);
  });
  if (numbers.some((n) => !Number.isFinite(n) || n < 0)) {
    throw new Error(`Cannot read the time "${text}" — use seconds (75.5) or minutes:seconds (1:15.5)`);
  }
  // Minutes and hours must be whole numbers; seconds may carry a fraction.
  for (let i = 0; i < numbers.length - 1; i++) {
    if (!Number.isInteger(numbers[i] as number)) {
      throw new Error(`Cannot read the time "${text}" — minutes and hours must be whole numbers`);
    }
  }
  const seconds = numbers[numbers.length - 1] as number;
  if (numbers.length === 3 && (numbers[1] as number) >= 60) {
    throw new Error(`Cannot read the time "${text}" — minutes must be under 60 in hours:minutes:seconds`);
  }
  if (numbers.length > 1 && seconds >= 60) {
    throw new Error(`Cannot read the time "${text}" — seconds must be under 60 in minutes:seconds`);
  }
  let total = seconds;
  if (numbers.length >= 2) total += (numbers[numbers.length - 2] as number) * 60;
  if (numbers.length === 3) total += (numbers[0] as number) * 3600;
  if (!Number.isFinite(total)) {
    throw new Error(`Cannot read the time "${text}" — the number is too large`);
  }
  return total;
}

/**
 * Decode an audio file's bytes into raw samples with the Web Audio
 * API. Throws an honest error when the browser cannot decode it.
 * The decode step is the same one videoToAudio.ts uses for video
 * files; audio files go through assertAudioFile first.
 */
export async function decodeAudioFile(file: Blob): Promise<DecodedAudio> {
  assertAudioFile(file);
  const Ctor =
    typeof AudioContext !== 'undefined'
      ? AudioContext
      : (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) {
    throw new Error('Web Audio is not available in this browser, so the audio cannot be decoded');
  }
  const arrayBuffer = await file.arrayBuffer();
  const context = new Ctor();
  try {
    const decoded = await context.decodeAudioData(arrayBuffer);
    const channelData: Float32Array[] = [];
    for (let c = 0; c < decoded.numberOfChannels; c++) {
      channelData.push(decoded.getChannelData(c));
    }
    if (decoded.numberOfChannels < 1 || decoded.length === 0) {
      throw new Error('This file has no audio samples');
    }
    return {
      numberOfChannels: decoded.numberOfChannels,
      sampleRate: decoded.sampleRate,
      channelData,
      duration: decoded.duration,
    };
  } catch {
    throw new Error(
      'Could not decode this audio file — it may be corrupt, or the format is unsupported in this browser',
    );
  } finally {
    void context.close().catch(() => undefined);
  }
}

/** Output filename with a suffix: "my song.mp3" + "-trimmed" -> "my song-trimmed.wav". */
export function buildSuffixedWavFilename(originalName: string, suffix: string): string {
  return `${sanitizeOutputBase(originalName, 'audio')}${suffix}.wav`;
}
