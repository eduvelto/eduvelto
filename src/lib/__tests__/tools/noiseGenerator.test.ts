// Eduvelto — Noise Generator unit tests (Media batch, 6 Dec 2026).
import { describe, it, expect } from 'vitest';
import {
  validateNoiseSeconds,
  validateNoiseVolume,
  createNoiseGenerator,
  fadeGain,
  generateNoise,
  noiseToWav,
  noiseFileBytes,
  buildNoiseFilename,
  generateNoiseWav,
  NOISE_SAMPLE_RATE,
  type NoiseType,
} from '../../tools/noiseGenerator';

/** Deterministic random source (mulberry32) so tests repeat exactly. */
function seededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function blobBytes(blob: Blob): Promise<Uint8Array> {
  return new Uint8Array(await blob.arrayBuffer());
}

function readText(bytes: Uint8Array, offset: number, length: number): string {
  return String.fromCharCode(...bytes.slice(offset, offset + length));
}

describe('validateNoiseSeconds / validateNoiseVolume', () => {
  it('accepts 1 second to 30 minutes', () => {
    expect(validateNoiseSeconds(1)).toBe(1);
    expect(validateNoiseSeconds(1800)).toBe(1800);
  });

  it('rejects 0, over 30 minutes and fractions', () => {
    expect(() => validateNoiseSeconds(0)).toThrow(/between 1 second and 1800/);
    expect(() => validateNoiseSeconds(1801)).toThrow(/between 1 second and 1800/);
    expect(() => validateNoiseSeconds(2.5)).toThrow(/whole number/);
  });

  it('accepts volume 0–1', () => {
    expect(validateNoiseVolume(0.8)).toBe(0.8);
    expect(() => validateNoiseVolume(1.5)).toThrow(/between 0 and 1/);
  });
});

describe('createNoiseGenerator', () => {
  it('white noise repeats exactly from the same seed', () => {
    const a = createNoiseGenerator('white', seededRng(42));
    const b = createNoiseGenerator('white', seededRng(42));
    for (let i = 0; i < 100; i++) expect(a()).toBe(b());
  });

  it('white noise stays in [-1, 1] and averages near zero', () => {
    const next = createNoiseGenerator('white', seededRng(7));
    let sum = 0;
    for (let i = 0; i < 10000; i++) {
      const v = next();
      expect(v).toBeGreaterThanOrEqual(-1);
      expect(v).toBeLessThanOrEqual(1);
      sum += v;
    }
    expect(Math.abs(sum / 10000)).toBeLessThan(0.05);
  });

  it('pink and brown noise stay bounded and differ from white', () => {
    for (const type of ['pink', 'brown'] as NoiseType[]) {
      const next = createNoiseGenerator(type, seededRng(7));
      let max = 0;
      for (let i = 0; i < 10000; i++) max = Math.max(max, Math.abs(next()));
      expect(max).toBeLessThanOrEqual(1);
      expect(max).toBeGreaterThan(0.01);
    }
    const white = createNoiseGenerator('white', seededRng(7));
    const pink = createNoiseGenerator('pink', seededRng(7));
    let different = 0;
    for (let i = 0; i < 100; i++) if (white() !== pink()) different++;
    expect(different).toBeGreaterThan(90);
  });

  it('brown noise moves slowly — neighbours are close', () => {
    const next = createNoiseGenerator('brown', seededRng(7));
    let prev = next();
    let totalStep = 0;
    for (let i = 0; i < 1000; i++) {
      const v = next();
      totalStep += Math.abs(v - prev);
      prev = v;
    }
    // Brown noise is a slow wander: the average step is far smaller
    // than white noise's (~0.67 per step).
    expect(totalStep / 1000).toBeLessThan(0.1);
  });
});

describe('fadeGain', () => {
  it('ramps in over the first fade frames and out over the last', () => {
    expect(fadeGain(0, 100, 10)).toBeCloseTo(0.1);
    expect(fadeGain(9, 100, 10)).toBeCloseTo(1);
    expect(fadeGain(50, 100, 10)).toBe(1);
    expect(fadeGain(99, 100, 10)).toBeCloseTo(0.1);
  });

  it('returns 1 when there is no fade', () => {
    expect(fadeGain(0, 100, 0)).toBe(1);
  });
});

describe('generateNoise', () => {
  it('makes mono 44.1 kHz noise of the right length', () => {
    const audio = generateNoise({ type: 'white', seconds: 2, volume: 0.8, rng: seededRng(1) });
    expect(audio.numberOfChannels).toBe(1);
    expect(audio.sampleRate).toBe(NOISE_SAMPLE_RATE);
    expect(audio.channelData[0]?.length).toBe(2 * NOISE_SAMPLE_RATE);
    expect(audio.duration).toBeCloseTo(2);
  });

  it('fades the ends in and out over 10 ms', () => {
    const audio = generateNoise({ type: 'white', seconds: 1, volume: 1, rng: seededRng(1) });
    const samples = audio.channelData[0] as Float32Array;
    // First sample is scaled by 1/441 of full volume; the middle is full.
    expect(Math.abs(samples[0] as number)).toBeLessThan(0.01);
    expect(Math.abs(samples[samples.length - 1] as number)).toBeLessThan(0.01);
    let middleMax = 0;
    for (let i = 1000; i < 2000; i++) middleMax = Math.max(middleMax, Math.abs(samples[i] as number));
    expect(middleMax).toBeGreaterThan(0.5);
  });

  it('volume scales the output', () => {
    const loud = generateNoise({ type: 'white', seconds: 1, volume: 1, rng: seededRng(1) });
    const quiet = generateNoise({ type: 'white', seconds: 1, volume: 0.5, rng: seededRng(1) });
    const loudSamples = loud.channelData[0] as Float32Array;
    const quietSamples = quiet.channelData[0] as Float32Array;
    for (let i = 100; i < 200; i++) {
      expect(quietSamples[i]).toBeCloseTo((loudSamples[i] as number) * 0.5, 5);
    }
  });
});

describe('noiseToWav', () => {
  it('writes a valid mono WAV with the exact expected size', async () => {
    const blob = noiseToWav({ type: 'pink', seconds: 1, volume: 0.8, rng: seededRng(3) });
    expect(blob.type).toBe('audio/wav');
    expect(blob.size).toBe(noiseFileBytes(1));
    const bytes = await blobBytes(blob);
    expect(readText(bytes, 0, 4)).toBe('RIFF');
    expect(readText(bytes, 8, 4)).toBe('WAVE');
    expect(readText(bytes, 36, 4)).toBe('data');
  });

  it('matches generateNoise sample-for-sample', async () => {
    const options = { type: 'brown' as NoiseType, seconds: 1, volume: 0.9, rng: seededRng(9) };
    const decoded = generateNoise({ ...options, rng: seededRng(9) });
    const blob = noiseToWav(options);
    const bytes = await blobBytes(blob);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const samples = decoded.channelData[0] as Float32Array;
    // Spot-check the first 50 and last 50 samples against the WAV int16 values.
    for (const i of [0, 1, 2, 10, 25, 49, samples.length - 50, samples.length - 1]) {
      const expected = samples[i] as number;
      const int16 = view.getInt16(44 + i * 2, true);
      const back = int16 < 0 ? int16 / 0x8000 : int16 / 0x7fff;
      expect(back).toBeCloseTo(expected, 3);
    }
  });

  it('ten minutes is about 53 MB', () => {
    // 44 + 600 * 44100 * 2 = 52,920,044 bytes ≈ 50.5 MiB / 52.9 MB.
    expect(noiseFileBytes(600)).toBe(44 + 600 * NOISE_SAMPLE_RATE * 2);
    expect(noiseFileBytes(600) / 1_000_000).toBeCloseTo(52.9, 1);
  });
});

describe('generateNoiseWav', () => {
  it('encodes through the shared encoder with the same size', async () => {
    const blob = generateNoiseWav({ type: 'white', seconds: 1, volume: 0.8, rng: seededRng(5) });
    expect(blob.size).toBe(noiseFileBytes(1));
    const bytes = await blobBytes(blob);
    expect(readText(bytes, 0, 4)).toBe('RIFF');
  });
});

describe('buildNoiseFilename', () => {
  it('names the file by colour and length', () => {
    expect(buildNoiseFilename('white', 60)).toBe('white-noise-60s.wav');
    expect(buildNoiseFilename('brown', 1800)).toBe('brown-noise-1800s.wav');
  });
});
