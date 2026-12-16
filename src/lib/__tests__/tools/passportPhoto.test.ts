// Passport & Visa Photo Maker — unit tests.
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import {
  BD_VISA_MAX_KB,
  DEFAULT_DPI,
  PHOTO_PRESETS,
  PRINT_SHEET_HEIGHT_PX,
  PRINT_SHEET_WIDTH_PX,
  computeCropBox,
  customPreset,
  formatKb,
  getPreset,
  effectiveMaxKb,
  getPrintSheet,
  mmToPx,
  pxToMm,
  sheetCopyPositions,
  sheetLayout,
  sheetLayoutFor,
} from '../../tools/passportPhoto';

describe('mmToPx / pxToMm', () => {
  it('MRP 45 mm -> 531 px at 300 dpi', () => {
    // 45 / 25.4 x 300 = 531.496... -> 531.
    expect(mmToPx(45)).toBe(531);
  });

  it('MRP 55 mm -> 650 px at 300 dpi', () => {
    // 55 / 25.4 x 300 = 649.606... -> 650.
    expect(mmToPx(55)).toBe(650);
  });

  it('BD visa 35 mm -> 413 px at 300 dpi', () => {
    // 35 / 25.4 x 300 = 413.386... -> 413.
    expect(mmToPx(35)).toBe(413);
  });

  it('US visa 2 inch (50.8 mm) -> 600 px at 300 dpi', () => {
    // 50.8 / 25.4 x 300 = 600 exactly.
    expect(mmToPx(50.8)).toBe(600);
  });

  it('25.4 mm at 300 dpi is exactly 300 px', () => {
    expect(mmToPx(25.4)).toBe(300);
  });

  it('45 mm at 150 dpi is half the 300 dpi size', () => {
    // 45 / 25.4 x 150 = 265.748... -> 266.
    expect(mmToPx(45, 150)).toBe(266);
  });

  it('531 px back to mm is 45.0', () => {
    // 531 / 300 x 25.4 = 44.958 -> 45.0 (one decimal).
    expect(pxToMm(531)).toBe(45);
  });

  it('600 px back to mm is 50.8 (2 inches)', () => {
    // 600 / 300 x 25.4 = 50.8 exactly.
    expect(pxToMm(600)).toBe(50.8);
  });

  it('default dpi is 300', () => {
    expect(DEFAULT_DPI).toBe(300);
  });

  it('rejects zero, negative and non-finite sizes and dpi', () => {
    expect(() => mmToPx(0)).toThrow(/mm/);
    expect(() => mmToPx(-5)).toThrow(/mm/);
    expect(() => mmToPx(Number.NaN)).toThrow(/mm/);
    expect(() => mmToPx(45, 0)).toThrow(/dpi/);
    expect(() => pxToMm(0)).toThrow(/px/);
    expect(() => pxToMm(100, -72)).toThrow(/dpi/);
  });
});

describe('presets', () => {
  it('has exactly the four verified presets', () => {
    expect(PHOTO_PRESETS.map((p) => p.id)).toEqual(['mrp', 'bd-visa', 'us-visa', 'schengen']);
  });

  it('MRP preset is 45x55 mm = 531x650 px', () => {
    expect(getPreset('mrp')).toEqual({
      id: 'mrp',
      widthMm: 45,
      heightMm: 55,
      widthPx: 531,
      heightPx: 650,
    });
  });

  it('BD visa preset is 35x45 mm = 413x531 px with a 300 KB limit', () => {
    expect(getPreset('bd-visa')).toEqual({
      id: 'bd-visa',
      widthMm: 35,
      heightMm: 45,
      widthPx: 413,
      heightPx: 531,
      maxKb: 300,
    });
    expect(BD_VISA_MAX_KB).toBe(300);
  });

  it('US visa preset is 2x2 inch = 600x600 px', () => {
    const preset = getPreset('us-visa');
    expect(preset.widthPx).toBe(600);
    expect(preset.heightPx).toBe(600);
    expect(preset.widthMm).toBe(50.8);
  });

  it('Schengen preset matches the BD visa size, 35x45 mm, with no KB limit', () => {
    const preset = getPreset('schengen');
    expect(preset.widthPx).toBe(413);
    expect(preset.heightPx).toBe(531);
    expect(preset.maxKb).toBeUndefined();
  });

  it('no preset claims 37x37 mm', () => {
    for (const preset of PHOTO_PRESETS) {
      expect(preset.widthMm).not.toBe(37);
      expect(preset.heightMm).not.toBe(37);
    }
  });

  it('getPreset throws on an unknown id', () => {
    expect(() => getPreset('nope')).toThrow(/unknown photo preset/);
  });

  it('customPreset converts mm to px at 300 dpi', () => {
    // 40 / 25.4 x 300 = 472.44 -> 472; 50 / 25.4 x 300 = 590.55 -> 591.
    expect(customPreset(40, 50)).toEqual({
      id: 'custom',
      widthMm: 40,
      heightMm: 50,
      widthPx: 472,
      heightPx: 591,
    });
  });

  it('customPreset rejects invalid sizes', () => {
    expect(() => customPreset(0, 50)).toThrow(/width/);
    expect(() => customPreset(40, 0)).toThrow(/height/);
    expect(() => customPreset(201, 50)).toThrow(/width/);
    expect(() => customPreset(40, Number.NaN)).toThrow(/height/);
  });
});

describe('computeCropBox', () => {
  it('square target on a wide source crops the sides, full height', () => {
    // 1200x800 source, 1:1 target -> 800x800 box, centred: x = (1200-800)/2 = 200.
    expect(computeCropBox(1200, 800, 600, 600)).toEqual({ x: 200, y: 0, width: 800, height: 800 });
  });

  it('portrait target on a wide source crops the sides', () => {
    // 1200x900 source, 3:4 target (aspect 0.75) -> w = 900 x 0.75 = 675, h = 900;
    // x = (1200-675)/2 = 262.5 -> 263 (rounds half up).
    expect(computeCropBox(1200, 900, 3, 4)).toEqual({ x: 263, y: 0, width: 675, height: 900 });
  });

  it('landscape target on a tall source crops top and bottom', () => {
    // 800x1200 source, 16:9 target -> w = 800, h = 800 / (16/9) = 450;
    // y = (1200-450)/2 = 375.
    expect(computeCropBox(800, 1200, 16, 9)).toEqual({ x: 0, y: 375, width: 800, height: 450 });
  });

  it('zoom 2 halves the crop around the centre', () => {
    // 1200x800 source, 1:1, zoom 2 -> 400x400 box; centre (600, 400) -> x = 400, y = 200.
    expect(computeCropBox(1200, 800, 600, 600, 2)).toEqual({ x: 400, y: 200, width: 400, height: 400 });
  });

  it('pan moves the crop within the source', () => {
    // Same 400x400 zoomed box; panX 0.5 shifts centre by 0.5 x 400 = 200:
    // centre x = 800 -> x = 600.
    expect(computeCropBox(1200, 800, 600, 600, 2, 0.5, 0)).toEqual({ x: 600, y: 200, width: 400, height: 400 });
  });

  it('pan clamps at the source edge instead of leaving the image', () => {
    // panX 2 would put centre x at 600 + 2 x 400 = 1400; clamped to 1200 - 200 = 1000,
    // so x = 800 (the rightmost possible).
    expect(computeCropBox(1200, 800, 600, 600, 2, 2, 0)).toEqual({ x: 800, y: 200, width: 400, height: 400 });
    // panY -2 similarly clamps to the top: y = 0.
    expect(computeCropBox(1200, 800, 600, 600, 2, 0, -2)).toEqual({ x: 400, y: 0, width: 400, height: 400 });
  });

  it('rejects invalid source, target and zoom', () => {
    expect(() => computeCropBox(0, 800, 600, 600)).toThrow(/source width/);
    expect(() => computeCropBox(1200, 800, 0, 600)).toThrow(/target width/);
    expect(() => computeCropBox(1200, 800, 600, 600, 0.5)).toThrow(/zoom/);
    expect(() => computeCropBox(1200, 800, 600, 600, 1, Number.NaN, 0)).toThrow(/pan/);
  });
});

describe('sheetLayout', () => {
  it('4x6 sheet is 1200x1800 px at 300 dpi', () => {
    expect(PRINT_SHEET_WIDTH_PX).toBe(1200);
    expect(PRINT_SHEET_HEIGHT_PX).toBe(1800);
  });

  it('BD visa photo (413x531) fits 2 across and 3 down = 6 copies', () => {
    // Usable 1080x1680 (60 px margin). Cols: (1080+24)/(413+24) = 1104/437 = 2.52 -> 2.
    // Rows: (1680+24)/(531+24) = 1704/555 = 3.07 -> 3.
    expect(sheetLayout(413, 531)).toEqual({ cols: 2, rows: 3, total: 6, gapPx: 24 });
  });

  it('MRP photo (531x650) fits 1 across and 2 down = 2 copies', () => {
    // Cols: 1104/(531+24) = 1104/555 = 1.99 -> 1. Rows: 1704/(650+24) = 1704/674 = 2.53 -> 2.
    expect(sheetLayout(531, 650)).toEqual({ cols: 1, rows: 2, total: 2, gapPx: 24 });
  });

  it('a photo bigger than the sheet fits 0 copies', () => {
    expect(sheetLayout(2000, 2000).total).toBe(0);
  });

  it('rejects invalid photo sizes', () => {
    expect(() => sheetLayout(0, 531)).toThrow(/width/);
    expect(() => sheetLayout(413, -1)).toThrow(/height/);
  });
});

describe('formatKb', () => {
  it('307200 bytes is 300.0 KB', () => {
    // 307200 / 1024 = 300 exactly.
    expect(formatKb(307200)).toBe('300.0 KB');
  });

  it('153600 bytes is 150.0 KB', () => {
    expect(formatKb(153600)).toBe('150.0 KB');
  });

  it('rejects negative bytes', () => {
    expect(() => formatKb(-1)).toThrow(/bytes/);
  });
});

describe('print sheets: A4 + 4x6 (17 Dec 2026 depth slice)', () => {
  it('A4 sheet is 2480x3508 px with a true-size PDF page', () => {
    const a4 = getPrintSheet('a4');
    expect(a4.widthPx).toBe(2480);
    expect(a4.heightPx).toBe(3508);
    // 210 mm = 595.28 pt, 297 mm = 841.89 pt.
    expect(a4.widthPt).toBeCloseTo(595.28, 1);
    expect(a4.heightPt).toBeCloseTo(841.89, 1);
    const lab = getPrintSheet('4x6');
    expect(lab.widthPt).toBe(288);
    expect(lab.heightPt).toBe(432);
    expect(() => getPrintSheet('a3')).toThrow(/unknown print sheet/);
  });

  it('BD visa photo (413x531) fits 5x6 = 30 copies on A4', () => {
    // Usable 2360x3388. Cols: 2384/437 = 5.45 -> 5. Rows: 3412/555 = 6.14 -> 6.
    expect(sheetLayoutFor('a4', 413, 531)).toEqual({ cols: 5, rows: 6, total: 30, gapPx: 24 });
  });

  it('MRP photo (531x650) fits 4x5 = 20 copies on A4, 2 on 4x6', () => {
    // A4 cols: 2384/555 = 4.29 -> 4. Rows: 3412/674 = 5.06 -> 5.
    expect(sheetLayoutFor('a4', 531, 650).total).toBe(20);
    expect(sheetLayoutFor('4x6', 531, 650).total).toBe(2);
  });

  it('copy positions start at the margin and step by photo + gap', () => {
    const layout = sheetLayout(413, 531); // 2 cols x 3 rows on 4x6
    const positions = sheetCopyPositions(layout, 413, 531, 60);
    expect(positions).toHaveLength(6);
    expect(positions[0]).toEqual({ x: 60, y: 60 });
    expect(positions[1]).toEqual({ x: 497, y: 60 }); // 60 + 413 + 24
    expect(positions[2]).toEqual({ x: 60, y: 615 }); // 60 + 531 + 24
    expect(positions[5]).toEqual({ x: 497, y: 1170 }); // 60 + 2*(531+24)
    // Every copy stays inside the sheet.
    for (const pos of positions) {
      expect(pos.x + 413).toBeLessThanOrEqual(1200 - 60);
      expect(pos.y + 531).toBeLessThanOrEqual(1800 - 60);
    }
  });
});

describe('effectiveMaxKb (portal limit vs user exact-KB target)', () => {
  it('takes the stricter of the two limits', () => {
    expect(effectiveMaxKb(300, 100)).toBe(100);
    expect(effectiveMaxKb(300, 500)).toBe(300);
  });
  it('falls back to whichever limit is set', () => {
    expect(effectiveMaxKb(300, null)).toBe(300);
    expect(effectiveMaxKb(undefined, 60)).toBe(60);
    expect(effectiveMaxKb(undefined, null)).toBeUndefined();
  });
});
