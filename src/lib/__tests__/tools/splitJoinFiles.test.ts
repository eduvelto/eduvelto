// Eduvelto — splitFile + joinFiles tests (Files batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { parsePartSizeMB, partFileName, splitPlan } from '../../tools/splitFile';
import { findMissingParts, joinPlan, joinedFileName, naturalCompare, parsePartNumber } from '../../tools/joinFiles';

describe('partFileName / parsePartSizeMB', () => {
  it('names parts .001, .002 and so on', () => {
    expect(partFileName('video.mp4', 1)).toBe('video.mp4.001');
    expect(partFileName('video.mp4', 12)).toBe('video.mp4.012');
    expect(partFileName('video.mp4', 123)).toBe('video.mp4.123');
  });

  it('parses megabytes into bytes', () => {
    expect(parsePartSizeMB('10')).toBe(10 * 1024 * 1024);
    expect(parsePartSizeMB('0.5')).toBe(512 * 1024);
    expect(parsePartSizeMB('0')).toBeNull();
    expect(parsePartSizeMB('-2')).toBeNull();
    expect(parsePartSizeMB('abc')).toBeNull();
  });
});

describe('splitPlan', () => {
  it('splits by size, the last part shorter', () => {
    const plan = splitPlan('video.mp4', 25, { kind: 'size', partSizeBytes: 10 });
    expect(plan.partCount).toBe(3);
    expect(plan.parts.map((p) => [p.start, p.end])).toEqual([[0, 10], [10, 20], [20, 25]]);
    expect(plan.parts.map((p) => p.name)).toEqual(['video.mp4.001', 'video.mp4.002', 'video.mp4.003']);
    expect(plan.parts.reduce((s, p) => s + p.size, 0)).toBe(25);
  });

  it('splits by count as evenly as possible', () => {
    const plan = splitPlan('data.bin', 10, { kind: 'count', count: 3 });
    expect(plan.parts.map((p) => p.size)).toEqual([4, 4, 2]);
  });

  it('a file smaller than one part is a single part', () => {
    const plan = splitPlan('small.txt', 5, { kind: 'size', partSizeBytes: 1024 });
    expect(plan.partCount).toBe(1);
    expect(plan.parts[0].name).toBe('small.txt.001');
  });

  it('refuses more than 999 parts and an empty file', () => {
    expect(() => splitPlan('big.bin', 2000, { kind: 'size', partSizeBytes: 1 })).toThrow('999');
    expect(() => splitPlan('empty.txt', 0, { kind: 'size', partSizeBytes: 10 })).toThrow('non-empty');
    expect(() => splitPlan('x.bin', 10, { kind: 'count', count: 0 })).toThrow('at least 1 part');
  });
});

describe('naturalCompare', () => {
  it('orders part 2 before part 10', () => {
    const names = ['file.10', 'file.2', 'file.1', 'file.003'];
    expect([...names].sort(naturalCompare)).toEqual(['file.1', 'file.2', 'file.003', 'file.10']);
  });

  it('falls back to text for non-numeric names', () => {
    expect(naturalCompare('apple', 'banana')).toBeLessThan(0);
    expect(naturalCompare('a2', 'a10')).toBeLessThan(0);
  });
});

describe('parsePartNumber / joinedFileName / findMissingParts', () => {
  it('reads the trailing number, or null', () => {
    expect(parsePartNumber('video.mp4.002')).toBe(2);
    expect(parsePartNumber('notes.txt')).toBeNull();
    expect(parsePartNumber('file.001.bak')).toBeNull();
  });

  it('strips the part number for the output name', () => {
    expect(joinedFileName('video.mp4.001')).toBe('video.mp4');
    expect(joinedFileName('notes.txt')).toBe('notes.txt');
  });

  it('finds the gaps in a sequence', () => {
    expect(findMissingParts([1, 2, 3, 5])).toEqual([4]);
    expect(findMissingParts([1, 2, 3])).toEqual([]);
    expect(findMissingParts([])).toEqual([]);
    // A missing first part counts too: parts start at 001.
    expect(findMissingParts([2, 4])).toEqual([1, 3]);
  });
});

describe('joinPlan', () => {
  const parts = [
    { name: 'video.mp4.002', size: 10, addedIndex: 0 },
    { name: 'video.mp4.001', size: 10, addedIndex: 1 },
    { name: 'video.mp4.003', size: 5, addedIndex: 2 },
  ];

  it('sorts by name in natural order and derives the output name', () => {
    const plan = joinPlan(parts, 'name');
    expect(plan.parts.map((p) => p.name)).toEqual(['video.mp4.001', 'video.mp4.002', 'video.mp4.003']);
    expect(plan.missing).toEqual([]);
    expect(plan.outputName).toBe('video.mp4');
    expect(plan.totalBytes).toBe(25);
  });

  it('keeps the added order when asked', () => {
    const plan = joinPlan(parts, 'added');
    expect(plan.parts.map((p) => p.name)).toEqual(['video.mp4.002', 'video.mp4.001', 'video.mp4.003']);
    expect(plan.outputName).toBe('video.mp4');
  });

  it('reports a missing part before joining', () => {
    const plan = joinPlan(
      [
        { name: 'x.001', size: 1, addedIndex: 0 },
        { name: 'x.003', size: 1, addedIndex: 1 },
      ],
      'name',
    );
    expect(plan.missing).toEqual([2]);
  });

  it('refuses an empty list', () => {
    expect(() => joinPlan([], 'name')).toThrow('Add the split parts');
  });
});
