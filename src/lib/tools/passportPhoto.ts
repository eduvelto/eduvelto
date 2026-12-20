// Eduvelto — Passport & Visa Photo Maker logic (2 Dec 2026).
//
// Verified facts (re-checked 2 Dec 2026 — use exactly these, no others):
// - MRP passport form (DIP Form-1): print 45 x 55 mm = 531 x 650 px @ 300 dpi.
// - Bangladesh visa portal (visa.gov.bd): 35 x 45 mm = 413 x 531 px @ 300 dpi,
//   JPEG <= 300 KB, white background, upload optional.
// - Adult e-passport applicants (6+ years) are photographed AT enrolment —
//   no photo needed; under-6 needs a 3R print from a lab.
// - US Visa / DV Lottery: 2 x 2 inch = 600 x 600 px, white background.
// - Do NOT publish any 37 x 37 mm figure (a third-party site claims it for
//   BD visa; no official source supports it — every source says 35 x 45).
//
// Pure logic: no React, no network, no storage. The UI draws on canvas;
// this file only computes sizes, presets and crop rectangles.

export const DEFAULT_DPI = 300;

/** Millimetres per inch — the conversion behind every px figure here. */
export const MM_PER_INCH = 25.4;

/** Bangladesh visa portal upload limit (visa.gov.bd): JPEG <= 300 KB. */
export const BD_VISA_MAX_KB = 300;

/** Print sheet: 4 x 6 inch at 300 dpi = 1200 x 1800 px. */
export const PRINT_SHEET_WIDTH_PX = 1200;
export const PRINT_SHEET_HEIGHT_PX = 1800;

/** A4 print sheet at 300 dpi: 210 x 297 mm = 2480 x 3508 px. */
export const A4_SHEET_WIDTH_PX = 2480;
export const A4_SHEET_HEIGHT_PX = 3508;

export type PrintSheetId = '4x6' | 'a4';

export interface PrintSheetSpec {
  id: PrintSheetId;
  /** Sheet size in px at DEFAULT_DPI. */
  widthPx: number;
  heightPx: number;
  /** Sheet size in PDF points (1/72 inch) for a true-size PDF page. */
  widthPt: number;
  heightPt: number;
  /** Edge margin and gap between copies, in px at DEFAULT_DPI. */
  marginPx: number;
  gapPx: number;
}

/**
 * Print-sheet choices (17 Dec 2026 depth slice): the existing 4 x 6
 * inch lab sheet, plus A4 for home/office printing. Margins/gaps are
 * in 300-dpi px (60 px = 5.08 mm edge, 24 px = 2.03 mm between
 * copies — enough to cut with scissors).
 */
export const PRINT_SHEETS: Record<PrintSheetId, PrintSheetSpec> = {
  '4x6': {
    id: '4x6',
    widthPx: PRINT_SHEET_WIDTH_PX,
    heightPx: PRINT_SHEET_HEIGHT_PX,
    widthPt: 4 * 72,
    heightPt: 6 * 72,
    marginPx: 60,
    gapPx: 24,
  },
  a4: {
    id: 'a4',
    widthPx: A4_SHEET_WIDTH_PX,
    heightPx: A4_SHEET_HEIGHT_PX,
    widthPt: (210 / MM_PER_INCH) * 72,
    heightPt: (297 / MM_PER_INCH) * 72,
    marginPx: 60,
    gapPx: 24,
  },
};

/** Look up a print-sheet spec; throws on an unknown id. */
export function getPrintSheet(id: string): PrintSheetSpec {
  const spec = Object.prototype.hasOwnProperty.call(PRINT_SHEETS, id)
    ? PRINT_SHEETS[id as PrintSheetId]
    : undefined;
  if (!spec) {
    throw new Error(`unknown print sheet: ${id}`);
  }
  return spec;
}

/** Copies of a photo that fit on the named sheet. */
export function sheetLayoutFor(
  sheetId: PrintSheetId,
  photoWidthPx: number,
  photoHeightPx: number,
): SheetLayout {
  const spec = getPrintSheet(sheetId);
  return sheetLayout(photoWidthPx, photoHeightPx, spec.widthPx, spec.heightPx, spec.marginPx, spec.gapPx);
}

/** Top-left position of every copy on the sheet, row by row. Pure. */
export function sheetCopyPositions(
  layout: SheetLayout,
  photoWidthPx: number,
  photoHeightPx: number,
  marginPx: number,
): Array<{ x: number; y: number }> {
  const positions: Array<{ x: number; y: number }> = [];
  for (let row = 0; row < layout.rows; row += 1) {
    for (let col = 0; col < layout.cols; col += 1) {
      positions.push({
        x: marginPx + col * (photoWidthPx + layout.gapPx),
        y: marginPx + row * (photoHeightPx + layout.gapPx),
      });
    }
  }
  return positions;
}

/**
 * The max-KB limit that actually applies to a single photo: the
 * stricter of the preset's portal limit and the user's own target
 * (e.g. a job form's 100 KB). Undefined when neither is set. Pure.
 */
export function effectiveMaxKb(
  presetMaxKb: number | undefined,
  userTargetKb: number | null,
): number | undefined {
  const limits = [presetMaxKb, userTargetKb ?? undefined].filter(
    (v): v is number => v !== undefined && Number.isFinite(v) && v > 0,
  );
  return limits.length ? Math.min(...limits) : undefined;
}

/** Maximum custom photo size (mm) — a passport-style photo is never bigger. */
export const MAX_CUSTOM_MM = 200;

export interface PhotoPreset {
  /** Stable id used by the UI and by getPreset(). */
  id: string;
  /** Print size in millimetres. */
  widthMm: number;
  heightMm: number;
  /** Exact pixel size at DEFAULT_DPI. */
  widthPx: number;
  heightPx: number;
  /** Maximum upload file size in KB, when the authority sets one. */
  maxKb?: number;
}

export const PHOTO_PRESETS: PhotoPreset[] = [
  {
    id: 'mrp',
    widthMm: 45,
    heightMm: 55,
    widthPx: 531,
    heightPx: 650,
  },
  {
    id: 'bd-visa',
    widthMm: 35,
    heightMm: 45,
    widthPx: 413,
    heightPx: 531,
    maxKb: BD_VISA_MAX_KB,
  },
  {
    id: 'us-visa',
    widthMm: 50.8,
    heightMm: 50.8,
    widthPx: 600,
    heightPx: 600,
  },
  {
    id: 'schengen',
    widthMm: 35,
    heightMm: 45,
    widthPx: 413,
    heightPx: 531,
  },
];

/** Convert millimetres to pixels at the given dpi (default 300). */
export function mmToPx(mm: number, dpi: number = DEFAULT_DPI): number {
  if (!Number.isFinite(mm) || mm <= 0) {
    throw new Error('size in mm must be a number greater than 0');
  }
  if (!Number.isFinite(dpi) || dpi <= 0) {
    throw new Error('dpi must be a number greater than 0');
  }
  return Math.round((mm / MM_PER_INCH) * dpi);
}

/** Convert pixels back to millimetres at the given dpi (default 300). */
export function pxToMm(px: number, dpi: number = DEFAULT_DPI): number {
  if (!Number.isFinite(px) || px <= 0) {
    throw new Error('size in px must be a number greater than 0');
  }
  if (!Number.isFinite(dpi) || dpi <= 0) {
    throw new Error('dpi must be a number greater than 0');
  }
  return Math.round(((px / dpi) * MM_PER_INCH) * 10) / 10;
}

/** Look up a preset by id; throws on an unknown id. */
export function getPreset(id: string): PhotoPreset {
  const preset = PHOTO_PRESETS.find((p) => p.id === id);
  if (!preset) {
    throw new Error(`unknown photo preset: ${id}`);
  }
  return preset;
}

/** Build a custom-size preset from millimetres; throws on invalid sizes. */
export function customPreset(widthMm: number, heightMm: number, dpi: number = DEFAULT_DPI): PhotoPreset {
  if (!Number.isFinite(widthMm) || widthMm <= 0 || widthMm > MAX_CUSTOM_MM) {
    throw new Error(`custom width must be between 0 and ${MAX_CUSTOM_MM} mm`);
  }
  if (!Number.isFinite(heightMm) || heightMm <= 0 || heightMm > MAX_CUSTOM_MM) {
    throw new Error(`custom height must be between 0 and ${MAX_CUSTOM_MM} mm`);
  }
  return {
    id: 'custom',
    widthMm,
    heightMm,
    widthPx: mmToPx(widthMm, dpi),
    heightPx: mmToPx(heightMm, dpi),
  };
}

export interface CropBox {
  /** Left edge in source pixels. */
  x: number;
  /** Top edge in source pixels. */
  y: number;
  /** Width in source pixels. */
  width: number;
  /** Height in source pixels. */
  height: number;
}

/**
 * The source rectangle to crop for a target aspect ratio, with zoom and pan.
 *
 * Starts from the largest rectangle of the target aspect that fits inside
 * the source, then shrinks it by `zoom` (>= 1) around its centre and shifts
 * that centre by `panX` / `panY` — each a fraction of the (zoomed) crop
 * size, clamped so the crop never leaves the source image.
 */
export function computeCropBox(
  srcWidth: number,
  srcHeight: number,
  targetWidth: number,
  targetHeight: number,
  zoom: number = 1,
  panX: number = 0,
  panY: number = 0,
): CropBox {
  if (!Number.isFinite(srcWidth) || srcWidth <= 0) {
    throw new Error('source width must be a number greater than 0');
  }
  if (!Number.isFinite(srcHeight) || srcHeight <= 0) {
    throw new Error('source height must be a number greater than 0');
  }
  if (!Number.isFinite(targetWidth) || targetWidth <= 0) {
    throw new Error('target width must be a number greater than 0');
  }
  if (!Number.isFinite(targetHeight) || targetHeight <= 0) {
    throw new Error('target height must be a number greater than 0');
  }
  if (!Number.isFinite(zoom) || zoom < 1) {
    throw new Error('zoom must be 1 or more');
  }
  if (!Number.isFinite(panX) || !Number.isFinite(panY)) {
    throw new Error('pan must be a finite number');
  }

  const aspect = targetWidth / targetHeight;
  let width: number;
  let height: number;
  if (srcWidth / srcHeight > aspect) {
    // Source is wider than the target: full height, cropped width.
    height = srcHeight;
    width = srcHeight * aspect;
  } else {
    // Source is taller than the target: full width, cropped height.
    width = srcWidth;
    height = srcWidth / aspect;
  }
  width /= zoom;
  height /= zoom;

  const clampCentre = (centre: number, size: number, total: number): number =>
    Math.min(Math.max(centre, size / 2), total - size / 2);
  const centreX = clampCentre(srcWidth / 2 + panX * width, width, srcWidth);
  const centreY = clampCentre(srcHeight / 2 + panY * height, height, srcHeight);

  const x = Math.round(centreX - width / 2);
  const y = Math.round(centreY - height / 2);
  return {
    x: Math.max(0, x),
    y: Math.max(0, y),
    width: Math.min(Math.round(width), srcWidth),
    height: Math.min(Math.round(height), srcHeight),
  };
}

export interface SheetLayout {
  /** Copies across. */
  cols: number;
  /** Copies down. */
  rows: number;
  /** Total copies on the sheet. */
  total: number;
  /** Horizontal gap between copies, in px. */
  gapPx: number;
}

/**
 * How many copies of a photo fit on a 4 x 6 inch print sheet (1200 x 1800
 * px at 300 dpi) with a margin around the edge and a gap between copies.
 * Returns 0 copies when even one copy does not fit.
 */
export function sheetLayout(
  photoWidthPx: number,
  photoHeightPx: number,
  sheetWidthPx: number = PRINT_SHEET_WIDTH_PX,
  sheetHeightPx: number = PRINT_SHEET_HEIGHT_PX,
  marginPx: number = 60,
  gapPx: number = 24,
): SheetLayout {
  if (!Number.isFinite(photoWidthPx) || photoWidthPx <= 0) {
    throw new Error('photo width must be a number greater than 0');
  }
  if (!Number.isFinite(photoHeightPx) || photoHeightPx <= 0) {
    throw new Error('photo height must be a number greater than 0');
  }
  const usableW = sheetWidthPx - marginPx * 2;
  const usableH = sheetHeightPx - marginPx * 2;
  const cols = Math.max(0, Math.floor((usableW + gapPx) / (photoWidthPx + gapPx)));
  const rows = Math.max(0, Math.floor((usableH + gapPx) / (photoHeightPx + gapPx)));
  return { cols, rows, total: cols * rows, gapPx };
}

/** Format a byte count as KB with one decimal (1024 bytes = 1 KB). */
export function formatKb(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    throw new Error('bytes must be a number of 0 or more');
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}
