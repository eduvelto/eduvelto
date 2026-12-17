// Depth batch 9 slice C (audio/video) — regression tests for proven
// edge-case bugs in the 8 media tools. Pure helpers only; media APIs
// are injected fakes.
import { describe, expect, it } from 'vitest';
import { parseTimeInput, buildSuffixedWavFilename } from '../../tools/audioCommon';
import {
  encodeWavPcm,
  encodeMp3Pcm,
  downmixToStereo,
  formatAudioDuration,
  type Mp3EncoderCtor,
} from '../../tools/audioConverter';
import { validateTrimTimes, trimDecodedAudio } from '../../tools/audioTrimmer';
import {
  applyVolume,
  validateVolumeOptions,
  NORMALISE_MAX_GAIN_DB,
} from '../../tools/audioVolumeBooster';
import {
  changeSpeedDecoded,
  buildSpeedWavFilename,
  speedToSemitones,
} from '../../tools/audioSpeedChanger';
import {
  assertAudioFile,
  assertVideoFile,
  buildWebmFilename,
  buildWavFilename,
  formatBytes,
  sanitizeOutputBase,
} from '../../tools/videoCommon';
import { validateTrimRange, trimVideo } from '../../tools/videoTrimmer';
import { buildConvertedFilename, convertVideo } from '../../tools/videoFormatConverter';
import { encodeWavPcm16, type DecodedAudio } from '../../tools/videoToAudio';
import {
  encodeGif,
  gifFrameTimes,
  gifOutputSize,
  buildGifFilename,
  GIF_MAX_HEIGHT,
} from '../../tools/videoToGif';

function audio(channels: number[][], sampleRate = 44100): DecodedAudio {
  return {
    numberOfChannels: channels.length,
    sampleRate,
    channelData: channels.map((c) => new Float32Array(c)),
    duration: (channels[0]?.length ?? 0) / sampleRate,
  };
}

describe('depth9 media: file acceptance + names', () => {
  it('rejects extension-only names with empty MIME (no dot)', () => {
    expect(() => assertVideoFile(new File(['x'], 'mp4', { type: '' }))).toThrow();
    expect(() => assertAudioFile(new File(['x'], 'mp3', { type: '' }))).toThrow();
    expect(() => assertVideoFile(new File(['x'], '.mp4', { type: '' }))).toThrow();
  });
  it('still accepts empty-MIME files with a real extension', () => {
    expect(() => assertVideoFile(new File(['x'], 'clip.MKV', { type: '' }))).not.toThrow();
    expect(() => assertAudioFile(new File(['x'], 'song.m4a', { type: 'application/octet-stream' }))).not.toThrow();
  });
  it('sanitizes output names (paths, controls, dots, length)', () => {
    expect(buildWebmFilename('../../etc/passwd.mp4', '-trimmed')).toBe('passwd-trimmed.webm');
    expect(buildWavFilename('  .mp4')).toBe('audio.wav');
    expect(buildSuffixedWavFilename('a/b\\c:d*e?.mp3', '-trimmed')).toBe('c-d-e-trimmed.wav');
    expect(buildGifFilename('...mp4')).toBe('video.gif');
    expect(sanitizeOutputBase('x'.repeat(300) + '.mp4', 'video').length).toBeLessThanOrEqual(100);
    expect(buildSpeedWavFilename('lecture.mp3', 1.25)).toBe('lecture-1.25x.wav');
    expect(buildSpeedWavFilename('lecture.mp3', 2)).toBe('lecture-2x.wav');
  });
  it('formatBytes reaches GB', () => {
    expect(formatBytes(2.5 * 1024 * 1024 * 1024)).toBe('2.5 GB');
  });
});

describe('depth9 media: time parsing', () => {
  it('accepts .5 / 75. / Bangla digits, rejects overflow', () => {
    expect(parseTimeInput('.5')).toBe(0.5);
    expect(parseTimeInput('75.')).toBe(75);
    expect(parseTimeInput('১:১৫.৫')).toBe(75.5);
    expect(() => parseTimeInput('9'.repeat(400))).toThrow();
    expect(() => parseTimeInput('1:60')).toThrow();
  });
  it('formatAudioDuration shows hours', () => {
    expect(formatAudioDuration(3661)).toBe('1:01:01');
    expect(formatAudioDuration(65)).toBe('1:05');
  });
});

describe('depth9 media: audio converter', () => {
  it('downmixes surround to stereo instead of throwing', () => {
    const six = Array.from({ length: 6 }, () => new Float32Array([0.5, -0.5]));
    const stereo = downmixToStereo(six);
    expect(stereo).toHaveLength(2);
    expect(Math.max(...Array.from(stereo[0] as Float32Array).map(Math.abs))).toBeLessThanOrEqual(1);
    expect(encodeWavPcm(six, 44100).size).toBeGreaterThan(44);
  });
  it('rejects empty audio and invalid MP3 bitrate', () => {
    expect(() => encodeWavPcm([new Float32Array(0)], 44100)).toThrow(/empty|no audio/i);
    const Fake = class {
      encodeBuffer() { return new Uint8Array([0xff, 0xfb]); }
      flush() { return new Uint8Array(0); }
    } as unknown as Mp3EncoderCtor;
    expect(() => encodeMp3Pcm([new Float32Array([0.1])], 44100, 0, Fake)).toThrow(/bitrate/i);
    expect(() => encodeMp3Pcm([new Float32Array([0.1])], 44100, 9999, Fake)).toThrow(/bitrate/i);
    expect(() => encodeMp3Pcm([new Float32Array(0)], 44100, 128, Fake)).toThrow(/empty|no audio/i);
  });
});

describe('depth9 media: audio trimmer fades', () => {
  it('overlapping fades are scaled to fit the clip', () => {
    const r = validateTrimTimes(0, 2, 60, 5, 5);
    expect(r.fadeIn + r.fadeOut).toBeLessThanOrEqual(2);
    expect(r.fadeIn).toBeCloseTo(1);
  });
  it('trimDecodedAudio rejects ranges past the samples', () => {
    expect(() =>
      trimDecodedAudio(audio([[0.1, 0.2]], 10), { start: 0, end: 5, fadeIn: 0, fadeOut: 0 }),
    ).toThrow();
    expect(() =>
      trimDecodedAudio(audio([[0.1, 0.2]], 10), { start: 1, end: 0.5, fadeIn: 0, fadeOut: 0 }),
    ).toThrow();
  });
});

describe('depth9 media: volume booster', () => {
  it('normalize ignores the dB value entirely', () => {
    expect(validateVolumeOptions({ db: Number.NaN, normalize: true }).normalize).toBe(true);
  });
  it('limiter is an envelope, not a hard clamp (no flat top)', () => {
    const samples = [0.9, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5];
    const out = applyVolume(audio([samples], 44100), { db: 12, normalize: false });
    const got = Array.from(out.audio.channelData[0] as Float32Array);
    expect(Math.max(...got.map(Math.abs))).toBeLessThanOrEqual(0.9991); // Float32 rounding
    // The 0.5 samples after the peak must not all be pinned at the ceiling.
    expect(got.slice(1).every((v) => v >= 0.999)).toBe(false);
    expect(out.limiterEngaged).toBe(true);
  });
  it('normalize gain is capped so near-silence is not blasted', () => {
    const out = applyVolume(audio([[0.0001, -0.0001]]), { db: 0, normalize: true });
    expect(out.gainDb).toBeLessThanOrEqual(NORMALISE_MAX_GAIN_DB + 0.01);
    expect(out.peakAfter).toBeLessThan(0.01);
  });
  it('silence stays silent and reports no gain', () => {
    const out = applyVolume(audio([[0, 0, 0]]), { db: 0, normalize: true });
    expect(out.gainApplied).toBe(1);
    expect(out.peakAfter).toBe(0);
  });
});

describe('depth9 media: speed changer', () => {
  it('rejects empty / mismatched channels', () => {
    expect(() => changeSpeedDecoded(audio([[]]), 1.5)).toThrow();
    expect(() => changeSpeedDecoded(audio([[0.1, 0.2], [0.1]]), 1.5)).toThrow();
  });
  it('semitones rejects non-positive speed', () => {
    expect(() => speedToSemitones(0)).toThrow();
    expect(speedToSemitones(2)).toBeCloseTo(12);
    expect(speedToSemitones(1.25)).toBeCloseTo(3.86, 2);
  });
});

describe('depth9 media: video trimmer / format converter wiring', () => {
  it('validateTrimRange rejects NaN/Infinity instead of clamping to 0', () => {
    expect(() => validateTrimRange(Number.NaN, 10, 60)).toThrow();
    expect(() => validateTrimRange(0, Number.POSITIVE_INFINITY, 60)).toThrow();
    expect(validateTrimRange(-2, 70, 60)).toEqual({ start: 0, end: 60 });
  });
  it('trimVideo rejects an empty recorded blob', async () => {
    const fakeVideo = { duration: 60 } as HTMLVideoElement;
    await expect(
      trimVideo(new File(['x'], 'a.mp4', { type: 'video/mp4' }), 0, 10, {
        loadVideo: async () => fakeVideo,
        recordSegment: async () => new Blob([], { type: 'video/webm' }),
      }),
    ).rejects.toThrow(/empty|no video/i);
  });
  it('convertVideo rejects an empty recorded blob; mp4 name gets suffix', async () => {
    expect(buildConvertedFilename('clip.mp4', 'mp4')).toBe('clip-converted.mp4');
    expect(buildConvertedFilename('clip.webm', 'webm')).toBe('clip-converted.webm');
    const fakeVideo = { duration: 60 } as HTMLVideoElement;
    await expect(
      convertVideo(new File(['x'], 'a.mp4', { type: 'video/mp4' }), 'webm', {
        loadVideo: async () => fakeVideo,
        recordWholeVideo: async () => new Blob([], { type: 'video/webm' }),
        support: { webm: true, mp4: false, supported: [{ format: 'webm', mimeType: 'video/webm', label: 'WebM', extension: 'webm' }] },
      }),
    ).rejects.toThrow(/empty|no video/i);
  });
});

describe('depth9 media: video to audio WAV encoder', () => {
  it('rejects zero frames and fractional sample rate', () => {
    expect(() => encodeWavPcm16(audio([[]]))).toThrow(/empty|no audio/i);
    expect(() => encodeWavPcm16(audio([[0.1]], 44100.5))).toThrow(/sampleRate/i);
  });
});

describe('depth9 media: video to GIF guards', () => {
  it('caps portrait height by shrinking width', () => {
    const size = gifOutputSize(360, 6400, 640); // very tall video
    expect(size.height).toBeLessThanOrEqual(GIF_MAX_HEIGHT);
    expect(size.width).toBeLessThan(640);
    expect(gifOutputSize(1280, 720, 400)).toEqual({ width: 400, height: 225 });
    expect(gifOutputSize(720, 1280, 400)).toEqual({ width: 400, height: 711 });
  });
  it('gifFrameTimes validates inputs', () => {
    expect(() => gifFrameTimes(0, -1, 10)).toThrow();
    expect(() => gifFrameTimes(0, 5, 0)).toThrow();
    expect(gifFrameTimes(0, 0.5, 5)).toHaveLength(3);
  });
  it('encodeGif rejects short frame data and absurd fps', () => {
    const bad = [{ width: 4, height: 4, data: new Uint8ClampedArray(8) }];
    expect(() => encodeGif(bad, { fps: 10 })).toThrow();
    const ok = [{ width: 2, height: 2, data: new Uint8ClampedArray(16).fill(128) }];
    expect(() => encodeGif(ok, { fps: 0.001 })).toThrow();
    expect(encodeGif(ok, { fps: 10 }).length).toBeGreaterThan(20);
  });
});
