import { describe, it, expect } from 'vitest';
import {
  floatTo16BitPcm,
  encodeWavPcm,
  encodeMp3Pcm,
  looksLikeMp3,
  formatAudioDuration,
} from '../../tools/audioConverter';
import { Mp3Encoder } from '@breezystack/lamejs';

async function wavBytes(channels: Float32Array[], sampleRate: number): Promise<Uint8Array> {
  const blob = encodeWavPcm(channels, sampleRate);
  return new Uint8Array(await blob.arrayBuffer());
}

describe('floatTo16BitPcm', () => {
  it('maps 0/1/-1 and clamps out-of-range samples', () => {
    const out = floatTo16BitPcm(new Float32Array([0, 1, -1, 0.5, -0.5, 2, -2]));
    expect(Array.from(out)).toEqual([0, 32767, -32768, 16384, -16384, 32767, -32768]);
  });
});

describe('encodeWavPcm', () => {
  it('writes a valid RIFF/WAVE header for mono', async () => {
    const bytes = await wavBytes([new Float32Array([0, 0.5, -0.5])], 8000);
    const text = (o: number, n: number) => String.fromCharCode(...bytes.slice(o, o + n));
    expect(text(0, 4)).toBe('RIFF');
    expect(text(8, 4)).toBe('WAVE');
    expect(text(12, 4)).toBe('fmt ');
    expect(text(36, 4)).toBe('data');
    const view = new DataView(bytes.buffer);
    expect(view.getUint16(20, true)).toBe(1); // PCM
    expect(view.getUint16(22, true)).toBe(1); // mono
    expect(view.getUint32(24, true)).toBe(8000);
    expect(view.getUint16(34, true)).toBe(16);
    expect(view.getUint32(40, true)).toBe(6); // 3 frames x 2 bytes
    expect(bytes.length).toBe(44 + 6);
    expect(view.getInt16(44, true)).toBe(0);
    expect(view.getInt16(46, true)).toBe(16384);
    expect(view.getInt16(48, true)).toBe(-16384);
  });

  it('interleaves stereo channels', async () => {
    const bytes = await wavBytes(
      [new Float32Array([1, 0]), new Float32Array([0, 1])],
      44100,
    );
    const view = new DataView(bytes.buffer);
    expect(view.getUint16(22, true)).toBe(2);
    expect(view.getInt16(44, true)).toBe(32767); // L0
    expect(view.getInt16(46, true)).toBe(0); // R0
    expect(view.getInt16(48, true)).toBe(0); // L1
    expect(view.getInt16(50, true)).toBe(32767); // R1
  });

  it('throws on 0 channels and mismatched lengths; 3+ channels downmix (depth9)', () => {
    expect(() => encodeWavPcm([], 44100)).toThrow();
    expect(encodeWavPcm([new Float32Array(2), new Float32Array(2), new Float32Array(2)], 44100).size).toBeGreaterThan(44);
    expect(() => encodeWavPcm([new Float32Array(2), new Float32Array(3)], 44100)).toThrow();
  });
});

describe('encodeMp3Pcm (lamejs fork)', () => {
  it('encodes 1s of stereo sine to a valid MP3 frame stream', () => {
    const n = 44100;
    const mk = () => {
      const ch = new Float32Array(n);
      for (let i = 0; i < n; i += 1) ch[i] = 0.4 * Math.sin((2 * Math.PI * 440 * i) / 44100);
      return ch;
    };
    const out = encodeMp3Pcm([mk(), mk()], 44100, 128, Mp3Encoder);
    // 128 kbps * 1s ~= 16 KB; first bytes must be an MP3 frame sync.
    expect(out.length).toBeGreaterThan(12000);
    expect(out.length).toBeLessThan(20000);
    expect(looksLikeMp3(out)).toBe(true);
    expect(out[0]).toBe(0xff);
    expect(out[1] & 0xe0).toBe(0xe0);
  });

  it('encodes mono too', () => {
    const ch = new Float32Array(1152 * 2);
    const out = encodeMp3Pcm([ch], 22050, 96, Mp3Encoder);
    expect(looksLikeMp3(out)).toBe(true);
  });

  it('throws on mismatched channels', () => {
    expect(() => encodeMp3Pcm([new Float32Array(4), new Float32Array(5)], 44100, 128, Mp3Encoder)).toThrow();
  });
});

describe('looksLikeMp3', () => {
  it('rejects non-MP3 bytes', () => {
    expect(looksLikeMp3(new Uint8Array([0x52, 0x49, 0x46, 0x46]))).toBe(false);
    expect(looksLikeMp3(new Uint8Array([]))).toBe(false);
  });
});

describe('formatAudioDuration', () => {
  it('formats m:ss', () => {
    expect(formatAudioDuration(0)).toBe('0:00');
    expect(formatAudioDuration(5)).toBe('0:05');
    expect(formatAudioDuration(65)).toBe('1:05');
    expect(formatAudioDuration(3600)).toBe('1:00:00'); // depth9 hours
    expect(formatAudioDuration(NaN)).toBe('0:00');
  });
});
