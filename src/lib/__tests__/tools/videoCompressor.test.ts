// Video Compressor — unit tests.
//
// The real MediaRecorder path needs a browser, which the Node test run
// does not have, so the recording loop is injected as a fake (verifying
// the wiring, the resolution/bitrate selection and the byte accounting),
// while the pure helpers are tested directly. A real-browser check of
// an actual WebM encode is still owed before ship.
import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  compressVideo,
  computeTargetBitrate,
  computeTargetResolution,
  buildRecordingStream,
  getVideoAudioTracks,
  resolveOutputMimeType,
  selectPreset,
  buildCompressedFilename,
  VIDEO_COMPRESSION_PRESETS,
  type VideoCompressorDeps,
  type MinimalVideoCanvas,
  type MinimalMediaStream,
} from '../../tools/videoCompressor';
import { isMediaRecorderSupported } from '../../tools/videoCommon';

function makeVideoFile(size = 10_000): Blob {
  return new Blob([new Uint8Array(size)], { type: 'video/mp4' });
}

function fakeDeps(
  videoWidth: number,
  videoHeight: number,
  outBytes: number,
  videoExtras: { duration?: number } = {},
): {
  deps: VideoCompressorDeps;
  recorded: Array<{ bitrate: number; audioBitrate: number; width: number; height: number }>;
  video: HTMLVideoElement;
} {
  const recorded: Array<{ bitrate: number; audioBitrate: number; width: number; height: number }> = [];
  const video = { videoWidth, videoHeight, ...videoExtras } as unknown as HTMLVideoElement;
  const deps: VideoCompressorDeps = {
    loadVideo: () => Promise.resolve(video),
    createCanvas: (width: number, height: number): MinimalVideoCanvas => ({
      width,
      height,
      getContext: () => null,
      captureStream: () => ({}) as MediaStream,
    }),
    recordCanvasStream: (_v, canvas, bitrate, audioBitrate) => {
      recorded.push({ bitrate, audioBitrate, width: canvas.width, height: canvas.height });
      return Promise.resolve({
        blob: new Blob([new Uint8Array(outBytes)], { type: 'video/webm' }),
        audioKept: true,
      });
    },
  };
  return { deps, recorded, video };
}

describe('selectPreset', () => {
  it('SD is 480p at 1 Mbps video + 128 kbps audio, HD is 720p at 2.5 Mbps + 128 kbps audio', () => {
    expect(selectPreset('sd')).toEqual(VIDEO_COMPRESSION_PRESETS.sd);
    expect(selectPreset('sd').maxHeight).toBe(480);
    expect(selectPreset('sd').videoBitsPerSecond).toBe(1_000_000);
    expect(selectPreset('sd').audioBitsPerSecond).toBe(128_000);
    expect(selectPreset('hd').maxHeight).toBe(720);
    expect(selectPreset('hd').videoBitsPerSecond).toBe(2_500_000);
    expect(selectPreset('hd').audioBitsPerSecond).toBe(128_000);
  });

  it('rejects an unknown quality', () => {
    expect(() => selectPreset('4k' as 'sd')).toThrow(/Unknown video quality/);
  });
});

describe('computeTargetBitrate', () => {
  it('5 MB / 10 s / 128 kbps audio -> 3,739,492 bps (2 KB margin + 0.92 headroom)', () => {
    expect(computeTargetBitrate(5 * 1024 * 1024, 10, 128_000)).toBe(3_739_492);
  });

  it('clamps to the 100 kbps floor and the 8 Mbps ceiling', () => {
    expect(computeTargetBitrate(100 * 1024, 60, 128_000)).toBe(100_000);
    expect(computeTargetBitrate(500 * 1024 * 1024, 10, 128_000)).toBe(8_000_000);
  });

  it('rejects bad inputs', () => {
    expect(() => computeTargetBitrate(0, 10, 128_000)).toThrow(/positive number/);
    expect(() => computeTargetBitrate(1_000_000, 0, 128_000)).toThrow(/positive number/);
    expect(() => computeTargetBitrate(1_000_000, 10, -1)).toThrow(/not be negative/);
  });
});

describe('getVideoAudioTracks', () => {
  it('returns the element audio tracks via captureStream', () => {
    const audio = [{ kind: 'audio' }];
    const video = {
      captureStream: () => ({ getAudioTracks: () => audio }),
    } as unknown as HTMLVideoElement;
    expect(getVideoAudioTracks(video)).toEqual(audio);
  });

  it('returns [] with no captureStream (or a throwing one)', () => {
    expect(getVideoAudioTracks({} as HTMLVideoElement)).toEqual([]);
    const throwing = {
      captureStream: () => {
        throw new Error('nope');
      },
    } as unknown as HTMLVideoElement;
    expect(getVideoAudioTracks(throwing)).toEqual([]);
  });
});

describe('buildRecordingStream', () => {
  const canvasStream: MinimalMediaStream = {
    getVideoTracks: () => ['v1'],
    getAudioTracks: () => [],
  };
  const createStream = (tracks: unknown[]): MinimalMediaStream => ({
    getVideoTracks: () => tracks.filter((t) => t === 'v1'),
    getAudioTracks: () => tracks.filter((t) => t === 'a1'),
  });

  it('combines the canvas video track with the source audio track', () => {
    const stream = buildRecordingStream(canvasStream, ['a1'], createStream);
    expect(stream.getVideoTracks()).toEqual(['v1']);
    expect(stream.getAudioTracks()).toEqual(['a1']);
  });

  it('returns the canvas stream as-is with no audio tracks (no silent track fabricated)', () => {
    expect(buildRecordingStream(canvasStream, [], createStream)).toBe(canvasStream);
  });
});

describe('computeTargetResolution', () => {
  it('downscales 1920x1080 to max height 480 -> 854x480 (even width)', () => {
    expect(computeTargetResolution(1920, 1080, 480)).toEqual({ width: 854, height: 480 });
  });

  it('never upscales: 640x480 at max 480 stays 640x480', () => {
    expect(computeTargetResolution(640, 480, 480)).toEqual({ width: 640, height: 480 });
  });

  it('scales a portrait video by height: 1080x1920 @480 -> 270x480', () => {
    expect(computeTargetResolution(1080, 1920, 480)).toEqual({ width: 270, height: 480 });
  });

  it('downscales 1280x720 to HD 720p unchanged (already 720p)', () => {
    expect(computeTargetResolution(1280, 720, 720)).toEqual({ width: 1280, height: 720 });
  });

  it('rejects non-positive dimensions', () => {
    expect(() => computeTargetResolution(0, 480, 480)).toThrow(/positive numbers/);
    expect(() => computeTargetResolution(640, 480, 0)).toThrow(/positive number/);
  });
});

describe('buildCompressedFilename', () => {
  it('always ends in .webm with the quality suffix', () => {
    expect(buildCompressedFilename('my video.mp4', 'sd')).toBe('my video-sd.webm');
    expect(buildCompressedFilename('my video.mp4', 'hd')).toBe('my video-hd.webm');
    expect(buildCompressedFilename('clip', 'sd')).toBe('clip-sd.webm');
  });

  it('ends in .mp4 when format mp4 is given (P2-2)', () => {
    expect(buildCompressedFilename('my video.webm', 'sd', 'mp4')).toBe('my video-sd.mp4');
    expect(buildCompressedFilename('clip', 'hd', 'mp4')).toBe('clip-hd.mp4');
  });
});

describe('resolveOutputMimeType (P2-2)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is WebM in Node (no MediaRecorder here), for either format', () => {
    expect(resolveOutputMimeType('webm')).toBe('video/webm');
    expect(resolveOutputMimeType('mp4')).toBe('video/webm');
  });

  it('is MP4 when the browser reports MP4 recording support', () => {
    vi.stubGlobal('MediaRecorder', { isTypeSupported: (m: string) => m === 'video/mp4' });
    expect(resolveOutputMimeType('mp4')).toBe('video/mp4');
    expect(resolveOutputMimeType('webm')).toBe('video/webm');
  });

  it('falls back to WebM when the browser does not support MP4 recording', () => {
    vi.stubGlobal('MediaRecorder', { isTypeSupported: () => false });
    expect(resolveOutputMimeType('mp4')).toBe('video/webm');
  });
});

describe('compressVideo MP4 format (P2-2)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('passes the MP4 mime type to the recorder when supported, and reports format mp4', async () => {
    vi.stubGlobal('MediaRecorder', { isTypeSupported: (m: string) => m === 'video/mp4' });
    const { deps } = fakeDeps(1920, 1080, 4000);
    const seen: Array<string | undefined> = [];
    const origRecord = deps.recordCanvasStream!;
    deps.recordCanvasStream = (v, c, vb, ab, mimeType) => {
      seen.push(mimeType);
      return origRecord(v, c, vb, ab);
    };
    const result = await compressVideo(
      makeVideoFile(10_000),
      { quality: 'sd', format: 'mp4' },
      deps,
    );
    expect(seen).toEqual(['video/mp4']);
    expect(result.mimeType).toBe('video/mp4');
    expect(result.format).toBe('mp4');
    expect(result.deliveredOriginal).toBe(false);
  });

  it('falls back to WebM when MP4 is requested but not supported', async () => {
    vi.stubGlobal('MediaRecorder', { isTypeSupported: () => false });
    const { deps } = fakeDeps(1920, 1080, 4000);
    const seen: Array<string | undefined> = [];
    const origRecord = deps.recordCanvasStream!;
    deps.recordCanvasStream = (v, c, vb, ab, mimeType) => {
      seen.push(mimeType);
      return origRecord(v, c, vb, ab);
    };
    const result = await compressVideo(
      makeVideoFile(10_000),
      { quality: 'sd', format: 'mp4' },
      deps,
    );
    expect(seen).toEqual(['video/webm']);
    expect(result.mimeType).toBe('video/webm');
    expect(result.format).toBe('webm');
  });

  it('defaults to WebM (format webm, mime video/webm) when no format is given', async () => {
    const { deps } = fakeDeps(1920, 1080, 4000);
    const result = await compressVideo(makeVideoFile(10_000), { quality: 'sd' }, deps);
    expect(result.format).toBe('webm');
    expect(result.mimeType).toBe('video/webm');
  });
});

describe('isMediaRecorderSupported', () => {
  it('is false in Node (no MediaRecorder here)', () => {
    expect(isMediaRecorderSupported()).toBe(false);
  });
});

describe('compressVideo (fake-DOM wiring)', () => {
  it('SD: records at 480p / 1 Mbps video + 128 kbps audio and reports real byte counts', async () => {
    const { deps, recorded } = fakeDeps(1920, 1080, 4000);
    const result = await compressVideo(makeVideoFile(10_000), { quality: 'sd' }, deps);
    expect(recorded).toEqual([{ bitrate: 1_000_000, audioBitrate: 128_000, width: 854, height: 480 }]);
    expect(result.width).toBe(854);
    expect(result.height).toBe(480);
    expect(result.mimeType).toBe('video/webm');
    expect(result.quality).toBe('sd');
    expect(result.originalBytes).toBe(10_000);
    expect(result.newBytes).toBe(4000);
    // (10000 - 4000) / 10000 * 100 = 60% saved.
    expect(result.savedPercent).toBe(60);
    expect(result.blob.type).toBe('video/webm');
    expect(result.audioKept).toBe(true);
    expect(result.deliveredOriginal).toBe(false);
    expect(result.targetBytes).toBe(null);
    expect(result.targetMet).toBe(null);
  });

  it('HD: records at 720p / 2.5 Mbps', async () => {
    const { deps, recorded } = fakeDeps(1920, 1080, 8000);
    const result = await compressVideo(makeVideoFile(10_000), { quality: 'hd' }, deps);
    expect(recorded).toEqual([{ bitrate: 2_500_000, audioBitrate: 128_000, width: 1280, height: 720 }]);
    expect(result.quality).toBe('hd');
    expect(result.savedPercent).toBe(20);
  });

  it('never-bigger guard: delivers the ORIGINAL file untouched when the re-encode is bigger', async () => {
    const { deps } = fakeDeps(640, 480, 12_000);
    const file = makeVideoFile(10_000);
    const result = await compressVideo(file, { quality: 'sd' }, deps);
    expect(result.deliveredOriginal).toBe(true);
    expect(result.blob).toBe(file);
    expect(result.newBytes).toBe(10_000);
    expect(result.savedPercent).toBe(0);
    expect(result.mimeType).toBe('video/mp4');
    expect(result.width).toBe(640);
    expect(result.height).toBe(480);
  });

  it('target mode: bitrate comes from the target + duration, and targetMet is true', async () => {
    // 10 s video, 5 MB target -> video bitrate 3,739,492 bps.
    const { deps, recorded } = fakeDeps(1920, 1080, 4_000_000, { duration: 10 });
    const result = await compressVideo(
      makeVideoFile(10_000_000),
      { quality: 'sd', targetBytes: 5 * 1024 * 1024 },
      deps,
    );
    expect(recorded).toEqual([{ bitrate: 3_739_492, audioBitrate: 128_000, width: 854, height: 480 }]);
    expect(result.targetBytes).toBe(5 * 1024 * 1024);
    expect(result.targetMet).toBe(true);
    expect(result.newBytes).toBe(4_000_000);
    expect(result.deliveredOriginal).toBe(false);
  });

  it('target mode: one retry at a scaled bitrate when the first encode overshoots', async () => {
    // Fake recorder overshoots by 30% on the first call (MediaRecorder
    // bitrate is a target, not a cap), then encodes exactly at the
    // bitrate it is given. The retry must land under the target.
    const { deps, recorded } = fakeDeps(1920, 1080, 0, { duration: 10 });
    let calls = 0;
    deps.recordCanvasStream = (_v, canvas, bitrate, audioBitrate) => {
      calls += 1;
      recorded.push({ bitrate, audioBitrate, width: canvas.width, height: canvas.height });
      const exactBytes = Math.floor((bitrate * 10) / 8);
      const outBytes = calls === 1 ? Math.floor(exactBytes * 1.3) : exactBytes;
      return Promise.resolve({
        blob: new Blob([new Uint8Array(outBytes)], { type: 'video/webm' }),
        audioKept: true,
      });
    };
    const result = await compressVideo(
      makeVideoFile(10_000_000),
      { quality: 'sd', targetBytes: 5 * 1024 * 1024 },
      deps,
    );
    expect(calls).toBe(2);
    expect(recorded[0].bitrate).toBe(3_739_492);
    // Retry bitrate = 3,739,492 * (5,240,832 / 6,075,676) * 0.9 ≈ 2,902,000.
    expect(recorded[1].bitrate).toBeLessThan(recorded[0].bitrate);
    expect(result.targetMet).toBe(true);
    expect(result.newBytes).toBeLessThanOrEqual(5 * 1024 * 1024);
  });

  it('target mode needs a duration', async () => {
    const { deps } = fakeDeps(1920, 1080, 1000);
    await expect(
      compressVideo(makeVideoFile(10_000), { quality: 'sd', targetBytes: 5 * 1024 * 1024 }, deps),
    ).rejects.toThrow(/needs the video length/);
  });

  it('rejects a non-video file and an unknown quality', async () => {
    const { deps } = fakeDeps(640, 480, 100);
    await expect(
      compressVideo(new Blob(['x'], { type: 'text/plain' }), { quality: 'sd' }, deps),
    ).rejects.toThrow(/Expected a video file/);
    await expect(
      compressVideo(makeVideoFile(), { quality: '4k' as 'sd' }, deps),
    ).rejects.toThrow(/Unknown video quality/);
  });
});
