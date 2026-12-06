// Eduvelto — Audio Speed Changer unit tests (Media batch, 6 Dec 2026).
import { describe, it, expect } from 'vitest';
import {
  validateSpeed,
  speedToSemitones,
  changeSpeedDecoded,
  changeSpeedToWav,
  buildSpeedWavFilename,
  type AudioSpeedChangerDeps,
} from '../../tools/audioSpeedChanger';
import type { DecodedAudio } from '../../tools/audioCommon';

function makeAudio(samples: number[], sampleRate = 10): DecodedAudio {
  return {
    numberOfChannels: 1,
    sampleRate,
    channelData: [new Float32Array(samples)],
    duration: samples.length / sampleRate,
  };
}

describe('validateSpeed', () => {
  it('accepts 0.5x to 2x', () => {
    expect(validateSpeed(0.5)).toBe(0.5);
    expect(validateSpeed(1.25)).toBe(1.25);
    expect(validateSpeed(2)).toBe(2);
  });

  it('rejects speeds outside the range', () => {
    expect(() => validateSpeed(0.4)).toThrow(/between 0.5x and 2x/);
    expect(() => validateSpeed(2.1)).toThrow(/between 0.5x and 2x/);
    expect(() => validateSpeed(Number.NaN)).toThrow();
  });
});

describe('speedToSemitones', () => {
  it('2x is one octave up, 0.5x is one octave down', () => {
    expect(speedToSemitones(2)).toBeCloseTo(12);
    expect(speedToSemitones(0.5)).toBeCloseTo(-12);
    expect(speedToSemitones(1)).toBeCloseTo(0);
  });

  it('1.5x is about seven semitones, a musical fifth', () => {
    expect(speedToSemitones(1.5)).toBeCloseTo(7.02, 1);
  });
});

describe('changeSpeedDecoded', () => {
  it('2x halves the frames and keeps every second sample', () => {
    const out = changeSpeedDecoded(makeAudio([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 10), 2);
    expect(Array.from(out.channelData[0] as Float32Array)).toEqual([0, 2, 4, 6, 8]);
    expect(out.duration).toBeCloseTo(0.5);
  });

  it('0.5x doubles the frames with linear interpolation', () => {
    const out = changeSpeedDecoded(makeAudio([0, 10, 20, 30], 10), 0.5);
    expect(Array.from(out.channelData[0] as Float32Array)).toEqual([0, 5, 10, 15, 20, 25, 30, 30]);
    expect(out.duration).toBeCloseTo(0.8);
  });

  it('1.25x shortens a 40-minute recording to 32 minutes', () => {
    // 40 samples at 1 Hz stand in for 40 minutes; 40 / 1.25 = 32.
    const out = changeSpeedDecoded(makeAudio(Array.from({ length: 40 }, (_, i) => i), 1), 1.25);
    expect(out.channelData[0]?.length).toBe(32);
    expect(out.duration).toBeCloseTo(32);
  });

  it('keeps every channel', () => {
    const audio: DecodedAudio = {
      numberOfChannels: 2,
      sampleRate: 10,
      channelData: [new Float32Array([0, 2, 4, 6]), new Float32Array([1, 3, 5, 7])],
      duration: 0.4,
    };
    const out = changeSpeedDecoded(audio, 2);
    expect(out.numberOfChannels).toBe(2);
    expect(Array.from(out.channelData[0] as Float32Array)).toEqual([0, 4]);
    expect(Array.from(out.channelData[1] as Float32Array)).toEqual([1, 5]);
  });

  it('does not mutate the input', () => {
    const audio = makeAudio([0, 1, 2, 3]);
    const before = Array.from(audio.channelData[0] as Float32Array);
    changeSpeedDecoded(audio, 2);
    expect(Array.from(audio.channelData[0] as Float32Array)).toEqual(before);
  });
});

describe('changeSpeedToWav', () => {
  function fakeDeps(audio: DecodedAudio): AudioSpeedChangerDeps {
    return {
      decodeAudio: async () => audio,
      encodeWav: (a) => new Blob([`wav:${a.channelData[0]?.length ?? 0}`], { type: 'audio/wav' }),
    };
  }

  it('changes speed and reports old/new lengths and semitones', async () => {
    const file = new Blob([new Uint8Array(50)], { type: 'audio/mp3' });
    const result = await changeSpeedToWav(file, 2, fakeDeps(makeAudio([0, 1, 2, 3, 4, 5, 6, 7], 10)));
    expect(result.mimeType).toBe('audio/wav');
    expect(result.speed).toBe(2);
    expect(result.semitones).toBeCloseTo(12);
    expect(result.oldSeconds).toBeCloseTo(0.8);
    expect(result.newSeconds).toBeCloseTo(0.4);
    expect(await result.blob.text()).toBe('wav:4');
  });

  it('rejects a non-audio file before decoding', async () => {
    const file = new Blob([new Uint8Array(10)], { type: 'image/png' });
    await expect(
      changeSpeedToWav(file, 1.5, fakeDeps(makeAudio([0, 1]))),
    ).rejects.toThrow(/audio file/);
  });
});

describe('buildSpeedWavFilename', () => {
  it('names the file with its speed', () => {
    expect(buildSpeedWavFilename('lecture.mp3', 1.25)).toBe('lecture-1.25x.wav');
    expect(buildSpeedWavFilename('song', 2)).toBe('song-2x.wav');
  });
});
