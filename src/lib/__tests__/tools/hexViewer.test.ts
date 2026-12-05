// Eduvelto — hexViewer tests (Files batch, 6 Dec 2026).
import { describe, expect, it } from 'vitest';
import { hexDump, hexDumpLine, parseStartOffset, HEX_VIEW_BYTES } from '../../tools/hexViewer';

describe('hexDumpLine', () => {
  it('follows the hexdump -C layout: offset, two groups of eight, ASCII between bars', () => {
    const bytes = new TextEncoder().encode('0123456789abcdef');
    expect(hexDumpLine(bytes, 0)).toBe(
      '00000000  30 31 32 33 34 35 36 37  38 39 61 62 63 64 65 66  |0123456789abcdef|',
    );
  });

  it('shows non-printable bytes as dots and pads a short final line', () => {
    const bytes = new Uint8Array([0x41, 0x00, 0x7f, 0x42]);
    const line = hexDumpLine(bytes, 0);
    expect(line.startsWith('00000000  41 00 7f 42')).toBe(true);
    expect(line.endsWith('|A..B            |')).toBe(true);
  });
});

describe('hexDump', () => {
  it('dumps 64 KB at a time from the start by default', () => {
    const bytes = new Uint8Array(70 * 1024);
    const dump = hexDump(bytes);
    expect(dump.start).toBe(0);
    expect(dump.end).toBe(HEX_VIEW_BYTES);
    expect(dump.total).toBe(70 * 1024);
    expect(dump.text.split('\n')).toHaveLength(HEX_VIEW_BYTES / 16);
    expect(dump.text.split('\n')[0].startsWith('00000000')).toBe(true);
  });

  it('starts at a chosen offset and clamps to the end of the file', () => {
    const bytes = new Uint8Array(100);
    bytes[32] = 0x41;
    const dump = hexDump(bytes, 32, 16);
    expect(dump.start).toBe(32);
    expect(dump.end).toBe(48);
    expect(dump.text).toContain('00000020');
    expect(dump.text).toContain('|A');
  });

  it('returns an empty dump when the start is past the end', () => {
    const dump = hexDump(new Uint8Array(10), 50);
    expect(dump.text).toBe('');
    expect(dump.end).toBe(10);
  });

  it('clamps a negative start to zero', () => {
    const dump = hexDump(new Uint8Array([0x41]), -5, 16);
    expect(dump.start).toBe(0);
    expect(dump.text).toContain('|A');
  });
});

describe('parseStartOffset', () => {
  it('parses decimal and 0x hex, and rejects the rest', () => {
    expect(parseStartOffset('0')).toBe(0);
    expect(parseStartOffset('1024')).toBe(1024);
    expect(parseStartOffset('  256  ')).toBe(256);
    expect(parseStartOffset('0x100')).toBe(256);
    expect(parseStartOffset('0xFF')).toBe(255);
    expect(parseStartOffset('')).toBe(0);
    expect(parseStartOffset('abc')).toBeNull();
    expect(parseStartOffset('-5')).toBeNull();
    expect(parseStartOffset('1.5')).toBeNull();
  });
});
