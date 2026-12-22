// Name + DOB on photo — unit tests (pure layout + fake-DOM wiring).
import { describe, it, expect } from 'vitest';
import {
  formatDobDdMmYyyy,
  buildNameDobLines,
  computeNameDobLayout,
  renderNameDobPhoto,
  NAME_DOB_TEXT_COLOURS,
  type NameDobDeps,
} from '../../tools/nameDobPhoto';

function fakeDeps(): { deps: NameDobDeps; calls: { fills: string[]; strip: unknown[]; font: string[] } } {
  const calls = { fills: [] as string[], strip: [] as unknown[], font: [] as string[] };
  const fakeImg = { naturalWidth: 800, naturalHeight: 600 } as unknown as HTMLImageElement;
  const deps: NameDobDeps = {
    loadImage: () => Promise.resolve(fakeImg),
    createCanvas: (width: number, height: number) => ({
      width,
      height,
      getContext: () => ({
        drawImage: () => {},
        fillRect: (x: number, y: number, w: number, h: number) => {
          calls.strip.push({ x, y, w, h });
        },
        fillText: (text: string) => {
          calls.fills.push(text);
        },
        set font(v: string) {
          calls.font.push(v);
        },
        fillStyle: '',
      }),
      toBlob: (cb: (b: Blob | null) => void, type?: string) => {
        cb(new Blob([new Uint8Array(10)], { type: type ?? 'image/jpeg' }));
      },
    }),
  };
  return { deps, calls };
}

describe('formatDobDdMmYyyy', () => {
  it('formats 2000-05-17 as 17-05-2000', () => {
    expect(formatDobDdMmYyyy('2000-05-17')).toBe('17-05-2000');
  });
  it('rejects invalid and impossible dates', () => {
    expect(() => formatDobDdMmYyyy('17-05-2000')).toThrow(/YYYY-MM-DD/);
    expect(() => formatDobDdMmYyyy('2000-02-30')).toThrow(/real calendar date/);
    expect(() => formatDobDdMmYyyy('')).toThrow(/YYYY-MM-DD/);
  });
});

describe('buildNameDobLines', () => {
  it('returns name + formatted DOB, or just the name', () => {
    expect(buildNameDobLines('Ali Hasan', '2000-05-17')).toEqual(['Ali Hasan', '17-05-2000']);
    expect(buildNameDobLines('Ali Hasan')).toEqual(['Ali Hasan']);
    expect(buildNameDobLines('  ', '2000-05-17')).toEqual(['17-05-2000']);
  });
});

describe('computeNameDobLayout', () => {
  it('bottom-left: strip at the bottom, text at the left, 2 lines', () => {
    const layout = computeNameDobLayout(800, 600, {
      fontSize: 36,
      position: 'bottom-left',
      darkStrip: true,
      lineCount: 2,
    });
    expect(layout.strip).toEqual({ x: 0, y: 471, w: 800, h: 129 });
    expect(layout.lines).toEqual([
      { x: 16, y: 523 },
      { x: 16, y: 572 },
    ]);
    expect(layout.centred).toBe(false);
  });
  it('bottom-centre centres the text; top-centre puts the strip on top', () => {
    const centre = computeNameDobLayout(800, 600, {
      fontSize: 36,
      position: 'bottom-centre',
      darkStrip: true,
      lineCount: 1,
    });
    expect(centre.lines[0].x).toBe(400);
    expect(centre.centred).toBe(true);
    const top = computeNameDobLayout(800, 600, {
      fontSize: 36,
      position: 'top-centre',
      darkStrip: true,
      lineCount: 1,
    });
    expect(top.strip?.y).toBe(0);
    expect(top.lines[0].y).toBe(52);
  });
  it('no strip when darkStrip is off', () => {
    const layout = computeNameDobLayout(800, 600, {
      fontSize: 36,
      position: 'bottom-left',
      darkStrip: false,
      lineCount: 1,
    });
    expect(layout.strip).toBeNull();
  });
  it('rejects bad sizes and font sizes', () => {
    expect(() =>
      computeNameDobLayout(0, 600, { fontSize: 36, position: 'bottom-left', darkStrip: true, lineCount: 1 }),
    ).toThrow(/positive numbers/);
    expect(() =>
      computeNameDobLayout(800, 600, { fontSize: 0, position: 'bottom-left', darkStrip: true, lineCount: 1 }),
    ).toThrow(/above 0/);
    // No 12–200 cap: small and large font sizes are accepted when they fit.
    expect(
      computeNameDobLayout(800, 600, { fontSize: 8, position: 'bottom-left', darkStrip: true, lineCount: 1 }).strip,
    ).not.toBeNull();
    expect(
      computeNameDobLayout(4000, 3000, { fontSize: 250, position: 'bottom-left', darkStrip: true, lineCount: 1 }).strip,
    ).not.toBeNull();
  });
});

describe('renderNameDobPhoto (fake-DOM wiring)', () => {
  it('draws the name + DOB lines with the yellow colour', async () => {
    const { deps, calls } = fakeDeps();
    const file = new Blob([new Uint8Array(10)], { type: 'image/jpeg' });
    const result = await renderNameDobPhoto(
      file,
      { name: 'Ali Hasan', dobIso: '2000-05-17', colour: 'yellow' },
      deps,
    );
    expect(result.width).toBe(800);
    expect(result.height).toBe(600);
    expect(result.blob.type).toBe('image/jpeg');
    expect(calls.fills).toEqual(['Ali Hasan', '17-05-2000']);
    expect(calls.strip).toHaveLength(1);
    expect(NAME_DOB_TEXT_COLOURS.yellow).toBe('#ffeb3b');
  });
  it('rejects an empty name', async () => {
    const { deps } = fakeDeps();
    const file = new Blob([new Uint8Array(10)], { type: 'image/jpeg' });
    await expect(renderNameDobPhoto(file, { name: '   ' }, deps)).rejects.toThrow(/Enter a name/);
  });
});
