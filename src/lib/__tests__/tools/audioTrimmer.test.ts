// Eduvelto — Audio Trimmer unit tests (Media batch, 6 Dec 2026).
import { describe, it, expect } from 'vitest';
import {
  parseTimeInput,
  type DecodedAudio,
} from '../../tools/audioCommon';
import {
  trimDecodedAudio,
  trimAudioToWav,
  validateTrimTimes,
  buildTrimmedWavFilename,
  type AudioTrimmerDeps,
} from '../../tools/audioTrimmer';

function makeAudio(samples: number[], sampleRate = 10): DecodedAudio {
  return {
    numberOfChannels: 1,
    sampleRate,
    channelData: [new Float32Array(samples)],
    duration: samples.length / sampleRate,
  };
}

describe('parseTimeInput', () => {
  it('reads plain seconds with a fraction', () => {
    expect(parseTimeInput('75.5')).toBe(75.5);
    expect(parseTimeInput('0')).toBe(0);
    expect(parseTimeInput(' 12 ')).toBe(12);
  });

  it('reads minutes:seconds', () => {
    expect(parseTimeInput('1:15.5')).toBe(75.5);
    expect(parseTimeInput('0:12')).toBe(12);
    expect(parseTimeInput('2:00')).toBe(120);
  });

  it('reads hours:minutes:seconds', () => {
    expect(parseTimeInput('1:02:30')).toBe(3750);
  });

  it('rejects empty, nonsense, negative and out-of-range times', () => {
    for (const bad of ['', 'abc', '1:60', '1:2:3:4', '-5', '1.5:30', '12:34:56:78', ':30']) {
      expect(() => parseTimeInput(bad)).toThrow();
    }
  });
});

describe('validateTrimTimes', () => {
  it('keeps a valid range and clamps the end to the duration', () => {
    expect(validateTrimTimes(5, 70, 60, 0, 0)).toEqual({ start: 5, end: 60, fadeIn: 0, fadeOut: 0 });
    expect(validateTrimTimes(-2, 10, 60, 0, 0)).toEqual({ start: 0, end: 10, fadeIn: 0, fadeOut: 0 });
  });

  it('clamps fades to the clip length and negative values to zero', () => {
    expect(validateTrimTimes(0, 2, 60, 5, 5)).toEqual({ start: 0, end: 2, fadeIn: 1, fadeOut: 1 }); // depth9: overlapping fades scaled to meet
    expect(validateTrimTimes(0, 10, 60, -1, -2)).toEqual({ start: 0, end: 10, fadeIn: 0, fadeOut: 0 });
  });

  it('throws when no valid range remains', () => {
    expect(() => validateTrimTimes(10, 10, 60, 0, 0)).toThrow();
    expect(() => validateTrimTimes(50, 20, 60, 0, 0)).toThrow();
    expect(() => validateTrimTimes(0, 10, 0, 0, 0)).toThrow();
    expect(() => validateTrimTimes(Number.NaN, 10, 60, 0, 0)).toThrow();
  });
});

describe('trimDecodedAudio', () => {
  it('slices the samples between start and end', () => {
    const audio = makeAudio([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 10);
    const out = trimDecodedAudio(audio, { start: 0.2, end: 0.5, fadeIn: 0, fadeOut: 0 });
    expect(Array.from(out.channelData[0] as Float32Array)).toEqual([2, 3, 4]);
    expect(out.duration).toBeCloseTo(0.3);
    expect(out.sampleRate).toBe(10);
  });

  it('applies a linear fade in and fade out', () => {
    const audio = makeAudio([1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 10);
    const out = trimDecodedAudio(audio, { start: 0, end: 1, fadeIn: 0.2, fadeOut: 0.2 });
    const samples = Array.from(out.channelData[0] as Float32Array);
    // Fade in over 2 frames: 0.5, 1. Fade out over the last 2: 1, 0.5.
    expect(samples[0]).toBeCloseTo(0.5);
    expect(samples[1]).toBeCloseTo(1);
    expect(samples[8]).toBeCloseTo(1);
    expect(samples[9]).toBeCloseTo(0.5);
    expect(samples[4]).toBeCloseTo(1);
  });

  it('keeps every channel and trims stereo the same way', () => {
    const audio: DecodedAudio = {
      numberOfChannels: 2,
      sampleRate: 10,
      channelData: [new Float32Array([1, 2, 3, 4]), new Float32Array([5, 6, 7, 8])],
      duration: 0.4,
    };
    const out = trimDecodedAudio(audio, { start: 0.1, end: 0.3, fadeIn: 0, fadeOut: 0 });
    expect(out.numberOfChannels).toBe(2);
    expect(Array.from(out.channelData[0] as Float32Array)).toEqual([2, 3]);
    expect(Array.from(out.channelData[1] as Float32Array)).toEqual([6, 7]);
  });
});

describe('trimAudioToWav', () => {
  function fakeDeps(audio: DecodedAudio): AudioTrimmerDeps {
    return {
      decodeAudio: async () => audio,
      encodeWav: (a) => new Blob([`wav:${a.channelData[0]?.length ?? 0}`], { type: 'audio/wav' }),
    };
  }

  it('trims a decoded file and returns WAV stats', async () => {
    const file = new Blob([new Uint8Array(100)], { type: 'audio/mp3' });
    // 100 samples at 10 Hz = 10 s of audio; trimming 1–3 s keeps 20 frames.
    const samples = Array.from({ length: 100 }, (_, i) => i);
    const result = await trimAudioToWav(
      file,
      { start: 1, end: 3, fadeIn: 0, fadeOut: 0 },
      fakeDeps(makeAudio(samples, 10)),
    );
    expect(result.mimeType).toBe('audio/wav');
    expect(result.start).toBe(1);
    expect(result.end).toBe(3);
    expect(result.clipSeconds).toBeCloseTo(2);
    expect(result.originalSeconds).toBeCloseTo(10);
    expect(await result.blob.text()).toBe('wav:20');
  });

  it('rejects a non-audio file before decoding', async () => {
    const file = new Blob([new Uint8Array(10)], { type: 'image/png' });
    await expect(
      trimAudioToWav(file, { start: 0, end: 1, fadeIn: 0, fadeOut: 0 }, fakeDeps(makeAudio([1, 2]))),
    ).rejects.toThrow(/audio file/);
  });

  it('rejects an empty decoded track', async () => {
    const file = new Blob([new Uint8Array(10)], { type: 'audio/wav' });
    await expect(
      trimAudioToWav(file, { start: 0, end: 1, fadeIn: 0, fadeOut: 0 }, fakeDeps(makeAudio([]))),
    ).rejects.toThrow(/no audio/);
  });
});

describe('buildTrimmedWavFilename', () => {
  it('keeps the base name and adds -trimmed.wav', () => {
    expect(buildTrimmedWavFilename('my song.mp3')).toBe('my song-trimmed.wav');
    expect(buildTrimmedWavFilename('voice-note')).toBe('voice-note-trimmed.wav');
  });
});
