// Eduvelto — Audio Volume Booster unit tests (Media batch, 6 Dec 2026).
import { describe, it, expect } from 'vitest';
import {
  dbToGain,
  gainToDb,
  measurePeak,
  peakToDbfs,
  validateVolumeOptions,
  applyVolume,
  boostAudioToWav,
  buildBoostedWavFilename,
  LIMITER_CEILING,
  type AudioVolumeBoosterDeps,
} from '../../tools/audioVolumeBooster';
import type { DecodedAudio } from '../../tools/audioCommon';

function makeAudio(samples: number[], sampleRate = 10): DecodedAudio {
  return {
    numberOfChannels: 1,
    sampleRate,
    channelData: [new Float32Array(samples)],
    duration: samples.length / sampleRate,
  };
}

describe('dbToGain / gainToDb', () => {
  it('+6 dB is about double the level and -6 dB about half', () => {
    // 10^(6/20) = 1.995 — "6 dB doubles it" is the rounded saying;
    // exactly doubling takes 6.02 dB.
    expect(dbToGain(6)).toBeCloseTo(1.995, 3);
    expect(dbToGain(-6)).toBeCloseTo(0.501, 3);
    expect(dbToGain(0)).toBe(1);
    expect(dbToGain(12)).toBeCloseTo(3.981, 3);
  });

  it('round-trips gain to dB', () => {
    expect(gainToDb(2)).toBeCloseTo(6.02, 2);
    expect(gainToDb(0.5)).toBeCloseTo(-6.02, 2);
    expect(gainToDb(0)).toBe(Number.NEGATIVE_INFINITY);
  });
});

describe('measurePeak / peakToDbfs', () => {
  it('finds the loudest absolute sample across channels', () => {
    const audio: DecodedAudio = {
      numberOfChannels: 2,
      sampleRate: 10,
      channelData: [new Float32Array([0.1, -0.2]), new Float32Array([0.5, -0.4])],
      duration: 0.2,
    };
    expect(measurePeak(audio)).toBeCloseTo(0.5);
  });

  it('converts a peak to dBFS, silence to -Infinity', () => {
    expect(peakToDbfs(1)).toBeCloseTo(0);
    expect(peakToDbfs(0.5)).toBeCloseTo(-6.02, 2);
    expect(peakToDbfs(0)).toBe(Number.NEGATIVE_INFINITY);
  });
});

describe('validateVolumeOptions', () => {
  it('accepts -12..+12 dB', () => {
    expect(validateVolumeOptions({ db: 12, normalize: false })).toEqual({ db: 12, normalize: false });
    expect(validateVolumeOptions({ db: -12, normalize: true })).toEqual({ db: -12, normalize: true });
  });

  it('rejects dB outside the range', () => {
    expect(() => validateVolumeOptions({ db: 13, normalize: false })).toThrow(/between -12 dB and 12 dB/);
    expect(() => validateVolumeOptions({ db: Number.NaN, normalize: false })).toThrow();
  });
});

describe('applyVolume', () => {
  it('boosts by the dB gain without touching quiet samples', () => {
    const out = applyVolume(makeAudio([0.1, -0.2, 0.25]), { db: 6, normalize: false });
    expect(out.gainApplied).toBeCloseTo(1.995, 3);
    expect(out.peakBefore).toBeCloseTo(0.25);
    expect(out.peakAfter).toBeCloseTo(0.25 * dbToGain(6));
    expect(out.clampedSamples).toBe(0);
    expect(out.limiterEngaged).toBe(false);
    const samples = Array.from(out.audio.channelData[0] as Float32Array);
    expect(samples[0]).toBeCloseTo(0.1 * dbToGain(6));
    expect(samples[1]).toBeCloseTo(-0.2 * dbToGain(6));
    expect(samples[2]).toBeCloseTo(0.25 * dbToGain(6));
  });

  it('limits peaks that would clip and counts them', () => {
    const out = applyVolume(makeAudio([0.4, 0.8, -0.9, 0.1]), { db: 12, normalize: false });
    const samples = Array.from(out.audio.channelData[0] as Float32Array);
    expect(samples[0]).toBeCloseTo(LIMITER_CEILING);
    expect(samples[1]).toBeCloseTo(LIMITER_CEILING);
    expect(samples[2]).toBeCloseTo(-LIMITER_CEILING);
    expect(samples[3]).toBeLessThan(0.1 * dbToGain(12)); // depth9 envelope release still recovering
    expect(samples[3]).toBeGreaterThan(0.3);
    expect(out.clampedSamples).toBe(4); // depth9 envelope limiter also turns down the sample after the peak (release)
    expect(out.limiterEngaged).toBe(true);
    expect(out.peakAfter).toBeCloseTo(LIMITER_CEILING);
  });

  it('normalises so the loudest peak sits at -1 dBFS', () => {
    const out = applyVolume(makeAudio([0.1, -0.5, 0.25]), { db: 0, normalize: true });
    expect(out.peakAfter).toBeCloseTo(dbToGain(-1), 5);
    expect(peakToDbfs(out.peakAfter)).toBeCloseTo(-1, 5);
    expect(out.clampedSamples).toBe(0);
  });

  it('normalising a file already at full scale pulls it down to -1 dBFS', () => {
    const out = applyVolume(makeAudio([0.2, 1, -0.3]), { db: 0, normalize: true });
    expect(out.gainApplied).toBeCloseTo(dbToGain(-1), 5);
    expect(out.peakAfter).toBeCloseTo(dbToGain(-1), 5);
  });

  it('does not mutate the input', () => {
    const audio = makeAudio([0.4, 0.8]);
    const before = Array.from(audio.channelData[0] as Float32Array);
    applyVolume(audio, { db: 12, normalize: false });
    expect(Array.from(audio.channelData[0] as Float32Array)).toEqual(before);
  });
});

describe('boostAudioToWav', () => {
  function fakeDeps(audio: DecodedAudio): AudioVolumeBoosterDeps {
    return {
      decodeAudio: async () => audio,
      encodeWav: (a) => new Blob([`wav:${a.channelData[0]?.length ?? 0}`], { type: 'audio/wav' }),
    };
  }

  it('boosts a decoded file and reports before/after peaks', async () => {
    const file = new Blob([new Uint8Array(50)], { type: 'audio/mp3' });
    const result = await boostAudioToWav(file, { db: 6, normalize: false }, fakeDeps(makeAudio([0.1, 0.2])));
    expect(result.mimeType).toBe('audio/wav');
    expect(result.gainDb).toBeCloseTo(6, 5);
    expect(result.peakBefore).toBeCloseTo(0.2);
    expect(result.peakBeforeDb).toBeCloseTo(-13.98, 2);
    expect(result.peakAfter).toBeCloseTo(0.4);
    expect(result.clampedSamples).toBe(0);
    expect(await result.blob.text()).toBe('wav:2');
  });

  it('rejects a non-audio file before decoding', async () => {
    const file = new Blob([new Uint8Array(10)], { type: 'video/mp4' });
    await expect(
      boostAudioToWav(file, { db: 6, normalize: false }, fakeDeps(makeAudio([0.1]))),
    ).rejects.toThrow(/audio file/);
  });
});

describe('buildBoostedWavFilename', () => {
  it('keeps the base name and adds -louder.wav', () => {
    expect(buildBoostedWavFilename('voice memo.mp3')).toBe('voice memo-louder.wav');
  });
});
