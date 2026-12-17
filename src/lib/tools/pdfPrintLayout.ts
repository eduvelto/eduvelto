// Eduvelto — print-layout family (PDF batch, slice 2a, 6 Dec 2026).
//
// One shared embed-and-place helper for the four print-layout tools:
// pdf-n-up, pdf-booklet-maker, pdf-page-resizer, pdf-margin-adder.
// Every tool places SCALED VECTOR copies of the source pages (pdf-lib
// Form XObjects via embedPage/drawPage) — text stays crisp and
// selectable, nothing is rasterised.
//
// Rotation (verified 6 Dec 2026 with a probe script, since removed):
// pdf-lib's embedPage IGNORES a source page's /Rotate — the embedded
// content is the unrotated content stream. getSize() also ignores
// rotation (MediaBox only). So this helper passes an explicit
// rotation matrix to embedPage (the Form XObject Matrix) that maps
// the content into its DISPLAYED orientation, with the bounding box
// kept as the unrotated MediaBox (pdf.js clips Form XObjects to
// their BBox, so the BBox must bound the raw content). The probe
// confirmed a /Rotate=90 page lands with the exact displayed
// orientation and position (text transform [0,-12,12,0,...] at the
// expected point, scale 0.5). drawPage is then called with
// width = mediaWidth * scale, height = mediaHeight * scale, which
// places the displayed page at displayedWidth * scale by
// displayedHeight * scale at (x, y).
//
// Same conventions as pdfPageOps.ts: pdf-lib via dynamic import
// inside each function (never a static import).

export const PT_PER_MM = 72 / 25.4;

/** Millimetres -> PDF points. */
export function mmToPt(mm: number): number {
  return (mm * 72) / 25.4;
}

/** PDF points -> millimetres. */
export function ptToMm(pt: number): number {
  return (pt * 25.4) / 72;
}

export type StandardSizeKey = 'a4' | 'a3' | 'a5' | 'letter' | 'legal' | 'tabloid';

/** Standard sheet sizes in points, portrait orientation. */
export const STANDARD_PAGE_SIZES: Record<StandardSizeKey, [number, number]> = {
  a4: [595.28, 841.89],
  a3: [841.89, 1190.55],
  a5: [419.53, 595.28],
  letter: [612, 792],
  legal: [612, 1008],
  tabloid: [792, 1224],
};

export const STANDARD_SIZE_LABELS: Record<StandardSizeKey, string> = {
  a4: 'A4',
  a3: 'A3',
  a5: 'A5',
  letter: 'Letter',
  legal: 'Legal',
  tabloid: 'Tabloid',
};

/** Portrait [w, h] for a size key, or landscape when asked. */
export function sheetSize(key: StandardSizeKey, orientation: 'portrait' | 'landscape'): [number, number] {
  const size = STANDARD_PAGE_SIZES[key];
  if (!size) {
    throw new Error(
      `Sheet size must be one of ${Object.keys(STANDARD_PAGE_SIZES).join(', ')}, got "${key}"`,
    );
  }
  const [w, h] = size;
  return orientation === 'portrait' ? [w, h] : [h, w];
}

export interface MediaBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A PDF transformation matrix [a b c d e f] (PDF spec 8.3.3). */
export type RotationMatrix = [number, number, number, number, number, number];

/**
 * Size of a page AS DISPLAYED (rotation applied): 90/270 swap width
 * and height. Pure — unit-tested without pdf-lib.
 */
export function displayedSize(
  mediaWidth: number,
  mediaHeight: number,
  rotationAngle: number,
): { width: number; height: number } {
  const swapped = rotationAngle === 90 || rotationAngle === 270;
  return swapped
    ? { width: mediaHeight, height: mediaWidth }
    : { width: mediaWidth, height: mediaHeight };
}

/**
 * Form XObject Matrix that maps a page's raw content (in MediaBox
 * coordinates) into its DISPLAYED orientation, with the displayed
 * box starting at (0, 0). Pure — unit-tested without pdf-lib.
 *   0   -> identity; 90  -> (x,y) -> (y - mb.y, W + mb.x - x)
 *   180 -> (x,y) -> (W + mb.x - x, H + mb.y - y)
 *   270 -> (x,y) -> (H + mb.y - y, x - mb.x)
 */
export function rotationMatrixFor(box: MediaBox, rotationAngle: number): RotationMatrix {
  const { x, y, width: W, height: H } = box;
  if (rotationAngle === 90) return [0, -1, 1, 0, -y, W + x];
  if (rotationAngle === 180) return [-1, 0, 0, -1, W + x, H + y];
  if (rotationAngle === 270) return [0, 1, -1, 0, H + y, -x];
  return [1, 0, 0, 1, -x, -y];
}

export interface PlaceRect {
  /** Bottom-left x of the target rect, in points. */
  x: number;
  /** Bottom-left y of the target rect, in points. */
  y: number;
  width: number;
  height: number;
}

/** Scale that fits a displayed page inside a rect, proportions kept. */
export function fitScale(
  displayWidth: number,
  displayHeight: number,
  rectWidth: number,
  rectHeight: number,
): number {
  if (displayWidth <= 0 || displayHeight <= 0 || rectWidth <= 0 || rectHeight <= 0) return 0;
  return Math.min(rectWidth / displayWidth, rectHeight / displayHeight);
}

type PdfDoc = Awaited<ReturnType<typeof import('pdf-lib').PDFDocument.create>>;
type PdfPage = ReturnType<PdfDoc['getPage']>;
type EmbeddedPage = Awaited<ReturnType<PdfDoc['embedPage']>>;

/** One source page embedded with its displayed orientation applied. */
export interface PlacedSourcePage {
  /** Null for a blank page (no content stream to embed). */
  embedded: EmbeddedPage | null;
  /** Raw MediaBox size (what drawPage scales from). */
  mediaWidth: number;
  mediaHeight: number;
  /** Size as the reader shows the page (rotation applied). */
  displayWidth: number;
  displayHeight: number;
  rotationAngle: number;
}

/**
 * Embed a source page so it draws exactly as the reader shows it
 * (rotation applied). The caller draws it with drawPage at
 * width = mediaWidth * scale, height = mediaHeight * scale.
 */
export async function embedPageAsDisplayed(
  output: PdfDoc,
  srcPage: PdfPage,
): Promise<PlacedSourcePage> {
  const mediaBox = srcPage.getMediaBox();
  const box: MediaBox = {
    x: mediaBox.x,
    y: mediaBox.y,
    width: mediaBox.width,
    height: mediaBox.height,
  };
  const rotationAngle = srcPage.getRotation().angle;
  // A truly blank page has no /Contents stream and pdf-lib's
  // embedPage throws MissingPageContentsEmbeddingError — a blank
  // page in a scan must resize/margin as a blank page, not fail
  // the whole file (depth11).
  const embedded = !srcPage.node.Contents()
    ? null
    : await output.embedPage(
        srcPage,
        { left: box.x, bottom: box.y, right: box.x + box.width, top: box.y + box.height },
        rotationMatrixFor(box, rotationAngle),
      );
  const { width: displayWidth, height: displayHeight } = displayedSize(
    box.width,
    box.height,
    rotationAngle,
  );
  return {
    embedded,
    mediaWidth: box.width,
    mediaHeight: box.height,
    displayWidth,
    displayHeight,
    rotationAngle,
  };
}

/**
 * Draw an embedded (display-normalised) page into a rect.
 * - 'fit': scale to fit, proportions kept, centred in the rect.
 * - 'keep': scale 1 (true size), centred — content larger than the
 *   rect is cut off at the page edge by the reader, never distorted.
 */
export function drawPlacedPage(
  outPage: PdfPage,
  placed: PlacedSourcePage,
  rect: PlaceRect,
  mode: 'fit' | 'keep' = 'fit',
): void {
  const scale =
    mode === 'keep'
      ? 1
      : fitScale(placed.displayWidth, placed.displayHeight, rect.width, rect.height);
  const drawWidth = placed.mediaWidth * scale;
  const drawHeight = placed.mediaHeight * scale;
  const shownWidth = placed.displayWidth * scale;
  const shownHeight = placed.displayHeight * scale;
  if (!placed.embedded) return; // blank page: nothing to draw
  outPage.drawPage(placed.embedded, {
    x: rect.x + (rect.width - shownWidth) / 2,
    y: rect.y + (rect.height - shownHeight) / 2,
    width: drawWidth,
    height: drawHeight,
  });
}

async function loadSource(pdf: Blob) {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('A non-empty PDF file is required');
  }
  const { PDFDocument } = await import('pdf-lib');
  try {
    return await PDFDocument.load(await pdf.arrayBuffer());
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
}

async function saveDoc(doc: PdfDoc): Promise<Blob> {
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

/** Displayed sizes (rotation applied) of every page, in points. */
export async function getPdfPageSizes(
  pdf: Blob,
): Promise<Array<{ widthPt: number; heightPt: number }>> {
  const source = await loadSource(pdf);
  return source.getPages().map((page) => {
    const box = page.getMediaBox();
    const { width, height } = displayedSize(box.width, box.height, page.getRotation().angle);
    return { widthPt: width, heightPt: height };
  });
}

function checkMm(value: number, name: string, min: number, max: number): void {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new Error(`${name} must be between ${min} and ${max} mm, got ${value}`);
  }
}

/* ---------------------------------------------------------- n-up --- */

export type NUpCount = 2 | 4 | 6 | 8 | 9 | 16;
export type NUpDirection = 'best' | 'portrait' | 'landscape';

export interface NUpOptions {
  per: NUpCount;
  sheet?: StandardSizeKey; // default 'a4'
  direction?: NUpDirection; // default 'best'
  marginMm?: number; // default 8
  gapMm?: number; // default 4
  border?: boolean; // default false
}

export interface NUpResult {
  blob: Blob;
  sheets: number;
  sourcePages: number;
  emptySlots: number;
  sheetWidthPt: number;
  sheetHeightPt: number;
}

/**
 * Best-fit sheet direction (from PrintxPDF): grids of 2, 6, 8 fit
 * portrait content better landscape; 4, 9, 16 portrait. Pure.
 */
export function nUpBestDirection(per: NUpCount): 'portrait' | 'landscape' {
  return per === 2 || per === 6 || per === 8 ? 'landscape' : 'portrait';
}

/** Grid columns/rows for an n-up count on a sheet orientation. Pure. */
export function nUpGrid(per: NUpCount, orientation: 'portrait' | 'landscape'): { cols: number; rows: number } {
  switch (per) {
    case 2:
      return orientation === 'landscape' ? { cols: 2, rows: 1 } : { cols: 1, rows: 2 };
    case 4:
      return { cols: 2, rows: 2 };
    case 6:
      return orientation === 'landscape' ? { cols: 3, rows: 2 } : { cols: 2, rows: 3 };
    case 8:
      return orientation === 'landscape' ? { cols: 4, rows: 2 } : { cols: 2, rows: 4 };
    case 9:
      return { cols: 3, rows: 3 };
    case 16:
      return { cols: 4, rows: 4 };
    default:
      return { cols: 2, rows: 2 };
  }
}

/**
 * Print 2/4/6/8/9/16 source pages on one sheet, reading order
 * left-to-right, top-to-bottom. Pages are scaled vector copies —
 * text stays selectable. A last sheet that is not full leaves its
 * remaining slots white.
 */
export async function nUpPdf(pdf: Blob, options: NUpOptions): Promise<NUpResult> {
  const per = options.per;
  if (![2, 4, 6, 8, 9, 16].includes(per)) {
    throw new Error(`Pages per sheet must be 2, 4, 6, 8, 9 or 16, got ${per}`);
  }
  const marginMm = options.marginMm ?? 8;
  const gapMm = options.gapMm ?? 4;
  checkMm(marginMm, 'Margin', 0, 50);
  checkMm(gapMm, 'Gap between pages', 0, 50);
  const direction = options.direction ?? 'best';
  if (direction !== 'best' && direction !== 'portrait' && direction !== 'landscape') {
    throw new Error(`Sheet direction must be best, portrait or landscape, got "${direction}"`);
  }
  const orientation = direction === 'best' ? nUpBestDirection(per) : direction;
  const sheetKey = options.sheet ?? 'a4';
  const [sheetW, sheetH] = sheetSize(sheetKey, orientation);
  const { cols, rows } = nUpGrid(per, orientation);

  const margin = mmToPt(marginMm);
  const gap = mmToPt(gapMm);
  const areaW = sheetW - margin * 2;
  const areaH = sheetH - margin * 2;
  const cellW = (areaW - gap * (cols - 1)) / cols;
  const cellH = (areaH - gap * (rows - 1)) / rows;
  if (cellW <= 0 || cellH <= 0) {
    throw new Error(
      'Margin and gap are too large for this sheet and grid — reduce the margin or the gap, or pick a bigger sheet',
    );
  }

  const source = await loadSource(pdf);
  const pageCount = source.getPageCount();
  const { PDFDocument, rgb } = await import('pdf-lib');
  const output = await PDFDocument.create();
  const placed: PlacedSourcePage[] = [];
  for (const srcPage of source.getPages()) {
    placed.push(await embedPageAsDisplayed(output, srcPage));
  }

  const sheets = Math.ceil(pageCount / per);
  const emptySlots = sheets * per - pageCount;

  for (let s = 0; s < sheets; s++) {
    const sheet = output.addPage([sheetW, sheetH]);
    for (let slot = 0; slot < per; slot++) {
      const pageIndex = s * per + slot;
      if (pageIndex >= pageCount) break;
      const col = slot % cols;
      const row = Math.floor(slot / cols); // 0 = top row
      const x = margin + col * (cellW + gap);
      const top = sheetH - margin - row * (cellH + gap);
      const y = top - cellH;
      if (options.border) {
        sheet.drawRectangle({
          x,
          y,
          width: cellW,
          height: cellH,
          borderColor: rgb(0.45, 0.45, 0.45),
          borderWidth: 0.5,
        });
      }
      drawPlacedPage(sheet, placed[pageIndex], { x, y, width: cellW, height: cellH }, 'fit');
    }
  }
  const blob = await saveDoc(output);
  return { blob, sheets, sourcePages: pageCount, emptySlots, sheetWidthPt: sheetW, sheetHeightPt: sheetH };
}

/* -------------------------------------------------------- booklet --- */

export interface BookletOptions {
  sheet?: StandardSizeKey; // default 'a4' — A4 pages on an A4 sheet come out A5
  marginMm?: number; // default 10
  foldLine?: boolean; // default false
}

export interface BookletResult {
  blob: Blob;
  /** Physical sheets of paper (each has a front and a back side). */
  sheets: number;
  /** Printed sides in the output file (2 per sheet). */
  sides: number;
  sourcePages: number;
  /** Blank pages appended at the end to reach a multiple of 4. */
  blanksAdded: number;
  paddedPages: number;
}

/**
 * Saddle-stitch imposition order. Returns one [left, right] pair per
 * printed side, 1-based page numbers, null = blank. For 8 pages:
 * [8,1], [2,7], [6,3], [4,5]. Pure — unit-tested without pdf-lib.
 */
export function bookletSides(
  totalPages: number,
): { sides: Array<[number | null, number | null]>; blanksAdded: number; paddedTotal: number } {
  if (!Number.isInteger(totalPages) || totalPages < 1) {
    throw new Error(`Booklet needs at least 1 page, got ${totalPages}`);
  }
  const paddedTotal = Math.ceil(totalPages / 4) * 4;
  const blanksAdded = paddedTotal - totalPages;
  const sheets = paddedTotal / 4;
  const sides: Array<[number | null, number | null]> = [];
  const at = (n: number): number | null => (n >= 1 && n <= totalPages ? n : null);
  for (let k = 1; k <= sheets; k++) {
    // Front of sheet k: [last remaining, first remaining]
    sides.push([at(paddedTotal - 2 * (k - 1)), at(2 * k - 1)]);
    // Back of sheet k: [next first, next last]
    sides.push([at(2 * k), at(paddedTotal - 2 * (k - 1) - 1)]);
  }
  return { sides, blanksAdded, paddedTotal };
}

/**
 * Reorder pages two-to-a-landscape-sheet so that, printed
 * double-sided and folded, they read in order like a small book.
 * Blank pages are appended at the end to reach a multiple of 4.
 * Print double-sided, flipping on the SHORT edge — a long-edge flip
 * prints every back side upside down (the UI must say so).
 */
export async function makeBookletPdf(pdf: Blob, options: BookletOptions): Promise<BookletResult> {
  const marginMm = options.marginMm ?? 10;
  checkMm(marginMm, 'Outer margin', 0, 50);
  const sheetKey = options.sheet ?? 'a4';
  // Each sheet side is a LANDSCAPE sheet: two pages side by side.
  const [sheetW, sheetH] = sheetSize(sheetKey, 'landscape');

  const source = await loadSource(pdf);
  const pageCount = source.getPageCount();
  const { sides, blanksAdded, paddedTotal } = bookletSides(pageCount);
  const { PDFDocument, rgb } = await import('pdf-lib');
  const output = await PDFDocument.create();
  const placed: PlacedSourcePage[] = [];
  for (const srcPage of source.getPages()) {
    placed.push(await embedPageAsDisplayed(output, srcPage));
  }

  const margin = mmToPt(marginMm);
  const cellW = sheetW / 2 - margin;
  const cellH = sheetH - margin * 2;
  if (cellW <= 0 || cellH <= 0) {
    throw new Error(
      `Outer margin ${marginMm} mm is too large for this sheet — the booklet pages would have no room`,
    );
  }
  for (const [left, right] of sides) {
    const side = output.addPage([sheetW, sheetH]);
    if (options.foldLine) {
      side.drawLine({
        start: { x: sheetW / 2, y: margin },
        end: { x: sheetW / 2, y: sheetH - margin },
        thickness: 0.5,
        color: rgb(0.55, 0.55, 0.55),
        dashArray: [4, 4],
      });
    }
    if (left !== null) {
      drawPlacedPage(side, placed[left - 1], { x: margin, y: margin, width: cellW, height: cellH }, 'fit');
    }
    if (right !== null) {
      drawPlacedPage(side, placed[right - 1], { x: sheetW / 2, y: margin, width: cellW, height: cellH }, 'fit');
    }
  }
  const blob = await saveDoc(output);
  return {
    blob,
    sheets: paddedTotal / 4,
    sides: sides.length,
    sourcePages: pageCount,
    blanksAdded,
    paddedPages: paddedTotal,
  };
}

/* --------------------------------------------------------- resize --- */

export type ResizeDirection = 'match' | 'portrait' | 'landscape';
export type ResizeContentMode = 'fit' | 'keep';

export interface ResizeOptions {
  size: StandardSizeKey | 'custom';
  customWidthMm?: number;
  customHeightMm?: number;
  direction?: ResizeDirection; // default 'match'
  content?: ResizeContentMode; // default 'fit'
}

export interface ResizeResult {
  blob: Blob;
  pageCount: number;
  targetWidthPt: number;
  targetHeightPt: number;
  /** True when 'keep' mode cut off any page's edges (target smaller). */
  croppedAny: boolean;
}

/** Target page size in points for a resize option set. Pure. */
export function resizeTargetSize(options: ResizeOptions): [number, number] {
  if (options.size === 'custom') {
    const w = options.customWidthMm ?? 0;
    const h = options.customHeightMm ?? 0;
    checkMm(w, 'Custom width', 20, 5000);
    checkMm(h, 'Custom height', 20, 5000);
    return [mmToPt(w), mmToPt(h)];
  }
  const size = STANDARD_PAGE_SIZES[options.size];
  if (!size) {
    throw new Error(
      `Page size must be one of ${Object.keys(STANDARD_PAGE_SIZES).join(', ')} or custom, got "${options.size}"`,
    );
  }
  // Copy: returning the table entry let a caller mutate the shared
  // standard sizes for every later call.
  return [size[0], size[1]];
}

/**
 * Change every page to one size. Content is scaled to fit with
 * proportions kept (default — differing shapes leave a thin white
 * band, never distortion) or kept at true size and centred ('keep'
 * — content larger than the new page gets its edges cut off).
 * Text stays sharp and selectable (vector copies).
 */
export async function resizePdfPages(
  pdf: Blob,
  options: ResizeOptions,
  onProgress?: (done: number, total: number) => void,
): Promise<ResizeResult> {
  const [targetW, targetH] = resizeTargetSize(options);
  const direction = options.direction ?? 'match';
  if (direction !== 'match' && direction !== 'portrait' && direction !== 'landscape') {
    throw new Error(`Resize direction must be match, portrait or landscape, got "${direction}"`);
  }
  const content = options.content ?? 'fit';
  if (content !== 'fit' && content !== 'keep') {
    throw new Error(`Resize content mode must be fit or keep, got "${content}"`);
  }

  const source = await loadSource(pdf);
  const pageCount = source.getPageCount();
  const { PDFDocument } = await import('pdf-lib');
  const output = await PDFDocument.create();
  let croppedAny = false;
  let donePages = 0;
  for (const srcPage of source.getPages()) {
    donePages += 1;
    onProgress?.(donePages, pageCount);
    const placed = await embedPageAsDisplayed(output, srcPage);
    let [w, h] = [targetW, targetH];
    if (direction === 'match') {
      const srcLandscape = placed.displayWidth > placed.displayHeight;
      const targetLandscape = targetW > targetH;
      if (srcLandscape !== targetLandscape) [w, h] = [targetH, targetW];
    } else if (direction === 'landscape') {
      [w, h] = [Math.max(targetW, targetH), Math.min(targetW, targetH)];
    } else {
      [w, h] = [Math.min(targetW, targetH), Math.max(targetW, targetH)];
    }
    if (content === 'keep' && (placed.displayWidth > w || placed.displayHeight > h)) {
      croppedAny = true;
    }
    const outPage = output.addPage([w, h]);
    drawPlacedPage(outPage, placed, { x: 0, y: 0, width: w, height: h }, content);
  }
  const blob = await saveDoc(output);
  return { blob, pageCount, targetWidthPt: targetW, targetHeightPt: targetH, croppedAny };
}

/* -------------------------------------------------------- margins --- */

export interface MarginOptions {
  topMm?: number; // default 10
  rightMm?: number; // default 10
  bottomMm?: number; // default 10
  leftMm?: number; // default 20 (wider left for binding)
  mirror?: boolean; // default false — swap left/right on even pages
}

export interface MarginResult {
  blob: Blob;
  pageCount: number;
  /** New size of the first page, in mm. */
  newWidthMm: number;
  newHeightMm: number;
  /** True when source pages differ in size, so later pages end at
   *  different sizes than the first-page figure above. */
  mixedPageSizes: boolean;
}

/**
 * Add white space around every page. Pages GROW to make room —
 * nothing is shrunk or cut, text keeps its exact size and stays
 * selectable. Margins apply to the page as seen (rotation-aware).
 * Mirror swaps left/right on every even page so the wide margin is
 * always on the spine side for double-sided documents.
 */
export async function addPdfMargins(
  pdf: Blob,
  options: MarginOptions,
  onProgress?: (done: number, total: number) => void,
): Promise<MarginResult> {
  const topMm = options.topMm ?? 10;
  const rightMm = options.rightMm ?? 10;
  const bottomMm = options.bottomMm ?? 10;
  const leftMm = options.leftMm ?? 20;
  checkMm(topMm, 'Top margin', 0, 200);
  checkMm(rightMm, 'Right margin', 0, 200);
  checkMm(bottomMm, 'Bottom margin', 0, 200);
  checkMm(leftMm, 'Left margin', 0, 200);
  if (topMm === 0 && rightMm === 0 && bottomMm === 0 && leftMm === 0) {
    throw new Error('Add at least one margin — all four are 0 mm');
  }
  const mirror = options.mirror ?? false;

  const source = await loadSource(pdf);
  const pageCount = source.getPageCount();
  const { PDFDocument } = await import('pdf-lib');
  const output = await PDFDocument.create();
  let firstWidthMm = 0;
  let firstHeightMm = 0;
  let firstDisplay: [number, number] | null = null;
  let mixedPageSizes = false;
  for (let i = 0; i < pageCount; i++) {
    onProgress?.(i + 1, pageCount);
    const srcPage = source.getPage(i);
    const placed = await embedPageAsDisplayed(output, srcPage);
    const pageNo = i + 1;
    const left = mirror && pageNo % 2 === 0 ? mmToPt(rightMm) : mmToPt(leftMm);
    const right = mirror && pageNo % 2 === 0 ? mmToPt(leftMm) : mmToPt(rightMm);
    const newW = placed.displayWidth + left + right;
    const newH = placed.displayHeight + mmToPt(topMm) + mmToPt(bottomMm);
    if (i === 0) {
      firstWidthMm = ptToMm(newW);
      firstHeightMm = ptToMm(newH);
      firstDisplay = [placed.displayWidth, placed.displayHeight];
    } else if (
      firstDisplay &&
      (Math.abs(placed.displayWidth - firstDisplay[0]) > 0.5 ||
        Math.abs(placed.displayHeight - firstDisplay[1]) > 0.5)
    ) {
      mixedPageSizes = true;
    }
    const outPage = output.addPage([newW, newH]);
    // Scale 1, placed at the margin offset — content is never resized.
    drawPlacedPage(
      outPage,
      placed,
      { x: left, y: mmToPt(bottomMm), width: placed.displayWidth, height: placed.displayHeight },
      'keep',
    );
  }
  const blob = await saveDoc(output);
  return { blob, pageCount, newWidthMm: firstWidthMm, newHeightMm: firstHeightMm, mixedPageSizes };
}
