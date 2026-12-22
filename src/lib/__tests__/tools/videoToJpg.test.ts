// Video to JPG — unit tests (pi7 image-tools build, 5 Dec 2026).
import { describe, it, expect } from 'vitest';
import { computeEvenTimestamps, frameFilename, parseTimestamps } from '../../tools/videoToJpg';

describe('computeEvenTimestamps', () => {
  it('60s, 1 frame -> the midpoint [30]', () => {
    expect(computeEvenTimestamps(60, 1)).toEqual([30]);
  });

  it('60s, 2 frames -> [15, 45]', () => {
    expect(computeEvenTimestamps(60, 2)).toEqual([15, 45]);
  });

  it('60s, 4 frames -> midpoints of each quarter', () => {
    expect(computeEvenTimestamps(60, 4)).toEqual([7.5, 22.5, 37.5, 52.5]);
  });

  it('never lands on 0 or past the end', () => {
    const times = computeEvenTimestamps(10, 10);
    expect(times[0]).toBeGreaterThan(0);
    expect(times[times.length - 1]).toBeLessThan(10);
    expect(times).toHaveLength(10);
  });

  it('rejects bad durations and counts outside 1–100', () => {
    expect(() => computeEvenTimestamps(0, 3)).toThrow(/above 0/);
    expect(() => computeEvenTimestamps(60, 0)).toThrow(/1 to 100/);
    expect(() => computeEvenTimestamps(60, 101)).toThrow(/1 to 100/);
    expect(() => computeEvenTimestamps(60, 2.5)).toThrow(/1 to 100/);
  });
});

describe('parseTimestamps', () => {
  it('parses comma-separated seconds, sorts and de-duplicates', () => {
    expect(parseTimestamps('10, 2.5, 1, 2.5', 60)).toEqual([1, 2.5, 10]);
  });

  it('accepts a single time', () => {
    expect(parseTimestamps('5', 60)).toEqual([5]);
  });

  it('rejects empty input, non-numbers, negatives and times past the end', () => {
    expect(() => parseTimestamps('', 60)).toThrow(/at least one time/);
    expect(() => parseTimestamps('abc', 60)).toThrow(/not a number/);
    expect(() => parseTimestamps('-1', 60)).toThrow(/before the start/);
    expect(() => parseTimestamps('60', 60)).toThrow(/past the end/);
    expect(() => parseTimestamps('61', 60)).toThrow(/past the end/);
  });

  it('rejects more than 100 times', () => {
    const many = Array.from({ length: 101 }, (_, i) => String(i + 1)).join(',');
    expect(() => parseTimestamps(many, 200)).toThrow(/At most 100/);
  });
});

describe('frameFilename', () => {
  it('builds "clip-frame-01-2.50s.jpg" from clip.mp4', () => {
    expect(frameFilename('clip.mp4', 0, 2.5)).toBe('clip-frame-01-2.50s.jpg');
  });

  it('pads the frame number and falls back to "video" with no name', () => {
    expect(frameFilename('my video.webm', 11, 0.5)).toBe('my video-frame-12-0.50s.jpg');
    expect(frameFilename('', 0, 1)).toBe('video-frame-01-1.00s.jpg');
  });
});
