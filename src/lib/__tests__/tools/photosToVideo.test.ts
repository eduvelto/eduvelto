// Photos to Video — unit tests (pi7 image-tools build, 5 Dec 2026).
import { describe, it, expect } from 'vitest';
import {
  computeTotalDuration,
  coverFitRect,
  photosVideoDimensions,
  pickVideoMimeType,
  videoExtension,
  videoFormatLabel,
} from '../../tools/photosToVideo';

describe('computeTotalDuration', () => {
  it('5 photos x 2s = 10s', () => {
    expect(computeTotalDuration(5, 2)).toBe(10);
  });

  it('accepts the edges: 2 photos x 1s and 100 photos x 10s', () => {
    expect(computeTotalDuration(2, 1)).toBe(2);
    expect(computeTotalDuration(100, 10)).toBe(1000);
  });

  it('rejects fewer than 2 / more than 100 photos and seconds outside 1–10', () => {
    expect(() => computeTotalDuration(1, 2)).toThrow(/2 to 100/);
    expect(() => computeTotalDuration(101, 2)).toThrow(/2 to 100/);
    expect(() => computeTotalDuration(3, 0)).toThrow(/1 to 10/);
    expect(() => computeTotalDuration(3, 11)).toThrow(/1 to 10/);
  });
});

describe('photosVideoDimensions', () => {
  it('720p is 1280x720 and 1080p is 1920x1080', () => {
    expect(photosVideoDimensions('720p')).toEqual({ width: 1280, height: 720 });
    expect(photosVideoDimensions('1080p')).toEqual({ width: 1920, height: 1080 });
  });

  it('rejects unknown resolutions', () => {
    expect(() => photosVideoDimensions('4k')).toThrow(/720p or 1080p/);
  });
});

describe('pickVideoMimeType', () => {
  it('picks MP4 when the browser supports it', () => {
    expect(pickVideoMimeType((m) => m === 'video/mp4')).toBe('video/mp4');
  });

  it('falls back to WebM when MP4 is not supported but WebM is', () => {
    expect(pickVideoMimeType((m) => m === 'video/webm')).toBe('video/webm');
  });

  it('returns null when neither container is recordable (depth13)', () => {
    expect(pickVideoMimeType(() => false)).toBeNull();
    expect(
      pickVideoMimeType(() => {
        throw new Error('no MediaRecorder');
      }),
    ).toBeNull();
  });
});

describe('videoExtension / videoFormatLabel', () => {
  it('MP4 mime -> .mp4 extension and MP4 label', () => {
    expect(videoExtension('video/mp4')).toBe('.mp4');
    expect(videoFormatLabel('video/mp4')).toBe('MP4');
  });

  it('WebM mime -> .webm extension and WebM label', () => {
    expect(videoExtension('video/webm')).toBe('.webm');
    expect(videoFormatLabel('video/webm')).toBe('WebM');
  });
});

describe('coverFitRect', () => {
  it('800x600 into 1280x720 scales to 1280x960, centred with -120 y', () => {
    const r = coverFitRect(800, 600, 1280, 720);
    expect(r.w).toBe(1280);
    expect(r.h).toBe(960);
    expect(r.x).toBe(0);
    expect(r.y).toBe(-120);
  });

  it('a matching aspect fills exactly with no offset', () => {
    expect(coverFitRect(1920, 1080, 1280, 720)).toEqual({ x: 0, y: 0, w: 1280, h: 720 });
  });

  it('rejects non-positive dimensions', () => {
    expect(() => coverFitRect(0, 600, 1280, 720)).toThrow(/positive numbers/);
    expect(() => coverFitRect(800, 600, 0, 720)).toThrow(/positive numbers/);
  });
});
