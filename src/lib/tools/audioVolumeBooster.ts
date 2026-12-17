// Eduvelto — Audio Volume Booster engine (Media batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Approach: decode the file with the Web Audio API, scale every
// sample by a gain from the chosen dB change (or by the gain that
// puts the loudest peak at -1 dBFS when normalising), then run a
// limiter over the result: a linked gain envelope turns peaks down
// smoothly (depth9 — the old per-sample hard clamp flat-topped loud
// peaks and broke stereo balance). The clip is encoded as WAV with
// the shared PCM16 encoder. No dependency.
//
// HONEST OUTPUT: the result is WAV, labelled WAV. Browsers can
// decode MP3 but have no built-in MP3 encoder, so MP3 out is not
// possible here — the UI never promises it.

import { assertAudioFile } from './videoCommon';
import {
  decodeAudioFile,
  encodeWavPcm16,
  buildSuffixedWavFilename,
  type DecodedAudio,
} from './audioCommon';

/** The dB change runs from -12 dB to +12 dB. */
export const VOLUME_DB_MIN = -12;
export const VOLUME_DB_MAX = 12;

/** Normalising puts the loudest peak at -1 dBFS. */
export const NORMALISE_TARGET_DBFS = -1;

/** The limiter ceiling: samples are never allowed past this level. */
export const LIMITER_CEILING = 0.999;

/**
 * Normalising never adds more than this much gain (depth9): a
 * near-silent file (peak -80 dBFS) would otherwise get +79 dB of
 * hiss. The result note shows the real peak reached.
 */
export const NORMALISE_MAX_GAIN_DB = 24;

export interface VolumeOptions {
  /** Change in dB, from -12 to +12. Ignored when normalising. */
  db: number;
  /** When true, scale so the loudest peak sits at -1 dBFS. */
  normalize: boolean;
}

export interface VolumeResult {
  /** The boosted audio (always WAV). */
  blob: Blob;
  /** The gain that was applied (linear, 1 = unchanged). */
  gainApplied: number;
  /** The same gain, in dB. */
  gainDb: number;
  /** Loudest peak before, as a 0–1 level. */
  peakBefore: number;
  /** Loudest peak after, as a 0–1 level. */
  peakAfter: number;
  /** Loudest peak before, in dBFS. */
  peakBeforeDb: number;
  /** Loudest peak after, in dBFS. */
  peakAfterDb: number;
  /** How many samples the limiter had to turn down. */
  clampedSamples: number;
  /** True when the limiter turned down at least one sample. */
  limiterEngaged: boolean;
  sampleRate: number;
  numberOfChannels: number;
  duration: number;
  mimeType: 'audio/wav';
}

/** Minimal DOM surface the booster needs (injectable for tests). */
export interface AudioVolumeBoosterDeps {
  /** Decode an audio file's bytes into raw samples. */
  decodeAudio?: (file: Blob) => Promise<DecodedAudio>;
  /** Encode decoded samples to WAV (default: the shared encoder). */
  encodeWav?: (audio: DecodedAudio) => Blob;
}

/** dB -> linear gain: +6 dB doubles the signal, -6 dB halves it. */
export function dbToGain(db: number): number {
  return Math.pow(10, db / 20);
}

/** Linear gain -> dB. */
export function gainToDb(gain: number): number {
  if (!(gain > 0)) return Number.NEGATIVE_INFINITY;
  return 20 * Math.log10(gain);
}

/** Loudest sample level across all channels, 0–1. */
export function measurePeak(audio: DecodedAudio): number {
  let peak = 0;
  for (const channel of audio.channelData) {
    for (let i = 0; i < channel.length; i++) {
      const level = Math.abs(channel[i] as number);
      if (level > peak) peak = level;
    }
  }
  return peak;
}

/** A 0–1 peak level as dBFS; silence is -Infinity. */
export function peakToDbfs(peak: number): number {
  if (!(peak > 0)) return Number.NEGATIVE_INFINITY;
  return 20 * Math.log10(peak);
}

/**
 * Validate the volume options. The dB change must sit inside
 * -12..+12; normalising ignores the dB value.
 */
export function validateVolumeOptions(options: VolumeOptions): VolumeOptions {
  if (typeof options.normalize !== 'boolean') {
    throw new Error('normalize must be true or false');
  }
  // Normalising ignores the dB value (as the guide says), so it is
  // not validated in that mode.
  if (options.normalize) return { db: Number.isFinite(options.db) ? options.db : 0, normalize: true };
  if (!Number.isFinite(options.db)) {
    throw new Error(`Volume change must be a number of dB, got ${options.db}`);
  }
  if (options.db < VOLUME_DB_MIN || options.db > VOLUME_DB_MAX) {
    throw new Error(
      `Volume change must be between ${VOLUME_DB_MIN} dB and ${VOLUME_DB_MAX} dB, got ${options.db}`,
    );
  }
  return { db: options.db, normalize: options.normalize };
}

/**
 * Apply the volume change to decoded audio and limit the result.
 * The limiter only touches the peaks that would go over the
 * ceiling — the rest of the sound is untouched. Pure: the input
 * is never mutated.
 */
export function applyVolume(
  audio: DecodedAudio,
  options: VolumeOptions,
): {
  audio: DecodedAudio;
  gainApplied: number;
  gainDb: number;
  peakBefore: number;
  peakAfter: number;
  clampedSamples: number;
  limiterEngaged: boolean;
} {
  const { db, normalize } = validateVolumeOptions(options);
  const peakBefore = measurePeak(audio);
  let gain: number;
  if (normalize) {
    // Scale so the loudest peak sits at -1 dBFS, capped so
    // near-silence is not blasted; silence stays silent.
    gain =
      peakBefore > 0
        ? Math.min(dbToGain(NORMALISE_TARGET_DBFS) / peakBefore, dbToGain(NORMALISE_MAX_GAIN_DB))
        : 1;
  } else {
    gain = dbToGain(db);
  }
  // Linked envelope limiter: one gain for all channels (stereo
  // balance kept), instant attack so no sample passes the ceiling,
  // ~50 ms release so neighbouring samples are turned down smoothly
  // instead of being flat-topped at the ceiling.
  const frames = audio.channelData[0]?.length ?? 0;
  const release =
    audio.sampleRate > 0 ? 1 - Math.exp(-1 / (0.05 * audio.sampleRate)) : 1;
  const envelope = new Float32Array(frames).fill(1);
  let env = 1;
  let limitedFrames = 0;
  for (let i = 0; i < frames; i++) {
    let peak = 0;
    for (const channel of audio.channelData) {
      peak = Math.max(peak, Math.abs((channel[i] as number) * gain));
    }
    const required = peak > LIMITER_CEILING ? LIMITER_CEILING / peak : 1;
    env = required < env ? required : env + (1 - env) * release;
    if (env > required) env = required;
    envelope[i] = env;
    if (env < 1) limitedFrames++;
  }
  const clampedSamples = limitedFrames * audio.channelData.length;
  const channelData = audio.channelData.map((channel) => {
    const out = new Float32Array(channel.length);
    for (let i = 0; i < channel.length; i++) {
      out[i] = (channel[i] as number) * gain * (envelope[i] as number);
    }
    return out;
  });
  const boosted: DecodedAudio = {
    numberOfChannels: audio.numberOfChannels,
    sampleRate: audio.sampleRate,
    channelData,
    duration: audio.duration,
  };
  return {
    audio: boosted,
    gainApplied: gain,
    gainDb: gainToDb(gain),
    peakBefore,
    peakAfter: measurePeak(boosted),
    clampedSamples,
    limiterEngaged: clampedSamples > 0,
  };
}

/** Output filename: "voice memo.mp3" -> "voice memo-louder.wav" (always WAV). */
export function buildBoostedWavFilename(originalName: string): string {
  return buildSuffixedWavFilename(originalName, '-louder');
}

/**
 * Change the volume of an audio file and return it as a WAV file.
 * The result note carries the peak before and after, and how much
 * the limiter had to work.
 */
export async function boostAudioToWav(
  file: Blob,
  options: VolumeOptions,
  deps: AudioVolumeBoosterDeps = {},
): Promise<VolumeResult> {
  assertAudioFile(file);
  const decodeAudio = deps.decodeAudio ?? decodeAudioFile;
  const encodeWav = deps.encodeWav ?? encodeWavPcm16;
  const audio = await decodeAudio(file);
  if (!audio.channelData.length || (audio.channelData[0]?.length ?? 0) === 0) {
    throw new Error('This file has no audio samples to change');
  }
  const applied = applyVolume(audio, options);
  const blob = encodeWav(applied.audio);
  return {
    blob,
    gainApplied: applied.gainApplied,
    gainDb: applied.gainDb,
    peakBefore: applied.peakBefore,
    peakAfter: applied.peakAfter,
    peakBeforeDb: peakToDbfs(applied.peakBefore),
    peakAfterDb: peakToDbfs(applied.peakAfter),
    clampedSamples: applied.clampedSamples,
    limiterEngaged: applied.limiterEngaged,
    sampleRate: audio.sampleRate,
    numberOfChannels: audio.numberOfChannels,
    duration: audio.duration,
    mimeType: 'audio/wav',
  };
}
