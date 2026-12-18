/**
 * PDF page operations — shared pdf-lib engine (Batch 3, 27 Nov 2026).
 *
 * Shared by pdf-page-reorder, pdf-page-remover,
 * pdf-watermark, pdf-merger, pdf-rotate and pdf-page-number-adder
 * (page-count only) pdf-to-jpg. `pdf-lib` is loaded
 * with a dynamic `import()` INSIDE each function only (never a static
 * import), so the library stays out of the main bundle.
 *
 * NOTE: pdf-lib cannot rasterize pages to images and cannot encrypt
 * PDFs — pdf-to-jpg and pdf-password-protector are therefore NOT built
 * on this engine (see their tool UIs for the honest explanation).
 */

import { parsePageSelection } from './pdfSplitter';

export { parsePageSelection };

export type WatermarkPosition =
  | 'center'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'tiled';

export type WatermarkColor = 'grey' | 'red' | 'blue' | 'black';

export interface WatermarkOptions {
  text: string;
  /** 0–1 (default 0.3). */
  opacity?: number;
  /** Font size in points (default 48). */
  fontSize?: number;
  /** Diagonal angle in degrees (default 45 for center, 35 for tiled, 0 otherwise). */
  angleDeg?: number;
  position?: WatermarkPosition;
  /** Greyscale 0 (black) – 1 (white), default 0.5. Ignored when `color` is set. */
  gray?: number;
  /** Watermark colour (default 'grey'). */
  color?: WatermarkColor;
  /** 1-based pages to stamp; default = every page. */
  pages?: number[];
}

/** Pure drag-reorder helper for the page-reorder tool: move the item
 *  at index `from` to index `to`, keeping everything else in order. */
export function movePageInOrder<T>(order: T[], from: number, to: number): T[] {
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from >= order.length || to < 0 || to >= order.length) {
    throw new Error(`movePageInOrder needs indexes inside 0..${order.length - 1}, got ${from} -> ${to}`);
  }
  const next = [...order];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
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

async function saveDoc(doc: Awaited<ReturnType<typeof import('pdf-lib').PDFDocument.create>>): Promise<Blob> {
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

function checkPages(pages: number[], pageCount: number): void {
  if (!Array.isArray(pages) || pages.length === 0) {
    throw new Error('At least one page number is required');
  }
  pages.forEach((page, i) => {
    if (!Number.isInteger(page) || page < 1 || page > pageCount) {
      throw new Error(
        `Page ${page} (entry ${i + 1}) is out of range: this PDF has ${pageCount} page(s), use pages 1-${pageCount}`,
      );
    }
  });
}

/** Read the real page count of a PDF. */
export async function getPdfPageCount(pdf: Blob): Promise<number> {
  const source = await loadSource(pdf);
  return source.getPageCount();
}

/** Keep only the given 1-based pages, in the given order. */
export async function extractPdfPages(pdf: Blob, pages: number[]): Promise<Blob> {
  const source = await loadSource(pdf);
  checkPages(pages, source.getPageCount());
  const { PDFDocument } = await import('pdf-lib');
  const output = await PDFDocument.create();
  const copied = await output.copyPages(source, pages.map((p) => p - 1));
  copied.forEach((page) => output.addPage(page));
  return saveDoc(output);
}

/** Remove the given 1-based pages; the rest stay in order. */
export async function removePdfPages(pdf: Blob, pagesToRemove: number[]): Promise<Blob> {
  const source = await loadSource(pdf);
  const pageCount = source.getPageCount();
  checkPages(pagesToRemove, pageCount);
  const remove = new Set(pagesToRemove);
  const keep: number[] = [];
  for (let p = 1; p <= pageCount; p++) if (!remove.has(p)) keep.push(p);
  if (keep.length === 0) {
    throw new Error('Removing these pages would leave an empty PDF — keep at least one page');
  }
  return extractPdfPages(pdf, keep);
}

/**
 * Reorder pages into the given 1-based order (must list every page
 * exactly once) and optionally rotate pages: rotations maps a 1-based
 * page number to 0 / 90 / 180 / 270 degrees clockwise.
 */
export async function reorderPdfPages(
  pdf: Blob,
  order: number[],
  rotations?: Record<number, number>,
): Promise<Blob> {
  const source = await loadSource(pdf);
  const pageCount = source.getPageCount();
  checkPages(order, pageCount);
  if (order.length !== pageCount || new Set(order).size !== pageCount) {
    throw new Error(
      `Reorder needs every page exactly once: this PDF has ${pageCount} page(s) but the order lists ${order.length}`,
    );
  }
  const { PDFDocument, degrees } = await import('pdf-lib');
  const output = await PDFDocument.create();
  const copied = await output.copyPages(source, order.map((p) => p - 1));
  copied.forEach((page, i) => {
    const rot = rotations?.[order[i]] ?? 0;
    if (rot !== 0) {
      if (![90, 180, 270].includes(rot)) {
        throw new Error(`Rotation for page ${order[i]} must be 90, 180 or 270 degrees, got ${rot}`);
      }
      page.setRotation(degrees(rot));
    }
    output.addPage(page);
  });
  return saveDoc(output);
}

/**
 * Page-organizer plan (16 Dec 2026, quality batch B): one item per
 * output slot. Unlike reorderPdfPages (every page exactly once), a
 * plan may DROP pages (deleted items are skipped, restorable in the
 * UI until build) and DUPLICATE a page (two items, same sourcePage,
 * different ids). Rotation is ADDITIVE: it is added to the source
 * page's existing rotation, so a page that already carries a 90°
 * rotation in the file turns a further 90° — the thumbnail preview
 * shows the same added turn.
 */
export interface OrganizePageItem {
  /** Stable UI key; duplicates of one source page get distinct ids. */
  id: string;
  /** 1-based page number in the source PDF. */
  sourcePage: number;
  /** Extra clockwise rotation: 0 / 90 / 180 / 270. */
  rotation: number;
  /** Deleted items stay visible (dimmed) but are left out of the output. */
  deleted: boolean;
}

/** Fresh plan: every page once, in order, unrotated, nothing deleted. */
export function createOrganizePlan(pageCount: number): OrganizePageItem[] {
  if (!Number.isInteger(pageCount) || pageCount < 1) {
    throw new Error(`createOrganizePlan needs a page count of 1 or more, got ${pageCount}`);
  }
  return Array.from({ length: pageCount }, (_, i) => ({
    id: `page-${i + 1}`,
    sourcePage: i + 1,
    rotation: 0,
    deleted: false,
  }));
}

function checkOrganizeIndex(plan: OrganizePageItem[], index: number): void {
  if (!Number.isInteger(index) || index < 0 || index >= plan.length) {
    throw new Error(`Organizer index ${index} is outside 0..${plan.length - 1}`);
  }
}

/** Normalise any degree value to 0 / 90 / 180 / 270 (clockwise). */
export function normalizeRotation(deg: number): number {
  if (!Number.isFinite(deg)) throw new Error(`Rotation must be a number, got ${deg}`);
  const snapped = Math.round(deg / 90) * 90;
  return ((snapped % 360) + 360) % 360;
}

/** Rotate one plan item by `delta` degrees (default +90 clockwise). Pure. */
export function rotateOrganizeItem(
  plan: OrganizePageItem[],
  index: number,
  delta = 90,
): OrganizePageItem[] {
  checkOrganizeIndex(plan, index);
  return plan.map((item, i) =>
    i === index ? { ...item, rotation: normalizeRotation(item.rotation + delta) } : item,
  );
}

/** Mark one plan item deleted (or restore it with deleted=false). Pure. */
export function setOrganizeItemDeleted(
  plan: OrganizePageItem[],
  index: number,
  deleted: boolean,
): OrganizePageItem[] {
  checkOrganizeIndex(plan, index);
  return plan.map((item, i) => (i === index ? { ...item, deleted } : item));
}

/**
 * Duplicate one plan item directly after itself. The copy keeps the
 * source page and rotation, is never born deleted, and gets the
 * caller-supplied fresh id (the UI owns id uniqueness). Pure.
 */
export function duplicateOrganizeItem(
  plan: OrganizePageItem[],
  index: number,
  newId: string,
): OrganizePageItem[] {
  checkOrganizeIndex(plan, index);
  if (!newId || plan.some((item) => item.id === newId)) {
    throw new Error('duplicateOrganizeItem needs a fresh, unused id');
  }
  const copy: OrganizePageItem = { ...plan[index], id: newId, deleted: false };
  return [...plan.slice(0, index + 1), copy, ...plan.slice(index + 1)];
}

/** Reverse the whole plan (deleted items keep their flag). Pure. */
export function reverseOrganizePlan(plan: OrganizePageItem[]): OrganizePageItem[] {
  return [...plan].reverse();
}

export interface OrganizePlanSummary {
  total: number;
  kept: number;
  deleted: number;
  rotated: number;
  duplicated: number;
}

/** Counts for the organizer toolbar / result tiles. Pure. */
export function summarizeOrganizePlan(plan: OrganizePageItem[]): OrganizePlanSummary {
  const keptItems = plan.filter((item) => !item.deleted);
  const seen = new Set<number>();
  let duplicated = 0;
  for (const item of keptItems) {
    if (seen.has(item.sourcePage)) duplicated += 1;
    seen.add(item.sourcePage);
  }
  return {
    total: plan.length,
    kept: keptItems.length,
    deleted: plan.length - keptItems.length,
    rotated: keptItems.filter((item) => item.rotation !== 0).length,
    duplicated,
  };
}

/**
 * Build the organized PDF from a plan: kept items in plan order,
 * duplicates copied as separate pages, rotation added to each source
 * page's existing rotation. `onProgress(done, total)` fires after
 * each copied page so the UI can show a real progress bar.
 *
 * @throws when every page is deleted, a source page is out of range,
 * or a rotation is not a multiple of 90.
 */
export async function organizePdfPages(
  pdf: Blob,
  plan: OrganizePageItem[],
  onProgress?: (done: number, total: number) => void,
): Promise<Blob> {
  const source = await loadSource(pdf);
  const pageCount = source.getPageCount();
  const kept = plan.filter((item) => !item.deleted);
  if (kept.length === 0) {
    throw new Error('Every page is deleted — restore at least one page to build a PDF');
  }
  for (const item of kept) {
    if (!Number.isInteger(item.sourcePage) || item.sourcePage < 1 || item.sourcePage > pageCount) {
      throw new Error(
        `Page ${item.sourcePage} is out of range: this PDF has ${pageCount} page(s), use pages 1-${pageCount}`,
      );
    }
    if (![0, 90, 180, 270].includes(item.rotation)) {
      throw new Error(
        `Rotation for page ${item.sourcePage} must be 0, 90, 180 or 270 degrees, got ${item.rotation}`,
      );
    }
  }
  const { PDFDocument, degrees } = await import('pdf-lib');
  const output = await PDFDocument.create();
  // Copy page by page (not one copyPages call) so progress is real
  // and a duplicated source page becomes independent page objects.
  for (let i = 0; i < kept.length; i += 1) {
    const item = kept[i];
    const [page] = await output.copyPages(source, [item.sourcePage - 1]);
    const existing = page.getRotation().angle;
    const finalRotation = normalizeRotation(existing + item.rotation);
    if (finalRotation !== existing) page.setRotation(degrees(finalRotation));
    output.addPage(page);
    onProgress?.(i + 1, kept.length);
  }
  return saveDoc(output);
}

/**
 * Stamp a text watermark on the chosen pages (default: every page).
 * The text is drawn with the built-in Helvetica font (Latin letters
 * and digits only — Bangla glyphs are not available in pdf-lib's
 * standard fonts, so non-Latin characters are replaced with '?'; the
 * UI states this plainly). Positions: centre (diagonal), four
 * corners, or 'tiled' (the text repeats across the whole page).
 */
export async function stampPdfWatermark(pdf: Blob, options: WatermarkOptions): Promise<Blob> {
  const text = (options.text ?? '').trim();
  if (!text) throw new Error('Watermark text must not be empty');
  if (text.length > 60) throw new Error('Watermark text must be 60 characters or fewer');
  const opacity = options.opacity ?? 0.3;
  if (!Number.isFinite(opacity) || opacity <= 0 || opacity > 1) {
    throw new Error(`Watermark opacity must be between 0 and 1, got ${opacity}`);
  }
  const fontSize = options.fontSize ?? 48;
  if (!Number.isFinite(fontSize) || fontSize < 8 || fontSize > 200) {
    throw new Error(`Watermark font size must be between 8 and 200, got ${fontSize}`);
  }
  const gray = options.gray ?? 0.5;
  if (!Number.isFinite(gray) || gray < 0 || gray > 1) {
    throw new Error(`Watermark grey must be between 0 and 1, got ${gray}`);
  }
  const color = options.color ?? 'grey';
  if (!['grey', 'red', 'blue', 'black'].includes(color)) {
    throw new Error(`Watermark colour must be grey, red, blue or black, got "${color}"`);
  }
  const rotation = options.angleDeg;
  if (rotation !== undefined && (!Number.isFinite(rotation) || rotation < -90 || rotation > 90)) {
    throw new Error(`Watermark rotation must be between -90 and 90 degrees, got ${rotation}`);
  }
  const position = options.position ?? 'center';
  const source = await loadSource(pdf);
  const pageCount = source.getPageCount();
  const wanted = options.pages ?? source.getPageIndices().map((i) => i + 1);
  checkPages(wanted, pageCount);
  const wantedSet = new Set(wanted);
  const { PDFDocument, StandardFonts, rgb, degrees } = await import('pdf-lib');
  const output = await PDFDocument.create();
  const copied = await output.copyPages(source, source.getPages().map((_, i) => i));
  const font = await output.embedFont(StandardFonts.Helvetica);
  const safeText = text.replace(/[^\x20-\x7E]/g, '?');
  const colorRgb =
    color === 'red'
      ? rgb(0.8, 0.1, 0.1)
      : color === 'blue'
        ? rgb(0.1, 0.3, 0.8)
        : color === 'black'
          ? rgb(0, 0, 0)
          : rgb(gray, gray, gray);
  copied.forEach((page, i) => {
    if (!wantedSet.has(i + 1)) {
      output.addPage(page);
      return;
    }
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(safeText, fontSize);
    const angleDeg = rotation ?? (position === 'center' ? 45 : position === 'tiled' ? 35 : 0);
    const angle = degrees(angleDeg);
    if (position === 'tiled') {
      // Repeat the text across the whole page in a diagonal grid.
      const stepX = textWidth + fontSize * 1.5;
      const stepY = fontSize * 3;
      for (let y = height - fontSize; y >= -fontSize; y -= stepY) {
        for (let x = -textWidth; x <= width; x += stepX) {
          page.drawText(safeText, {
            x,
            y,
            size: fontSize,
            font,
            color: colorRgb,
            opacity,
            rotate: angle,
          });
        }
      }
      output.addPage(page);
      return;
    }
    let x = (width - textWidth) / 2;
    let y = height / 2;
    if (position === 'top-left') { x = 36; y = height - 36 - fontSize; }
    if (position === 'top-right') { x = width - 36 - textWidth; y = height - 36 - fontSize; }
    if (position === 'bottom-left') { x = 36; y = 36; }
    if (position === 'bottom-right') { x = width - 36 - textWidth; y = 36; }
    page.drawText(safeText, {
      x,
      y,
      size: fontSize,
      font,
      color: colorRgb,
      opacity,
      rotate: angle,
    });
    output.addPage(page);
  });
  return saveDoc(output);
}

/** Latin-safe version of a watermark string (what actually lands in the PDF). */
export function latinSafeText(text: string): string {
  return text.replace(/[^\x20-\x7E]/g, '?');
}

/* ------------------------------------------------- Landed 27 Nov 2026 (A-tools) */
// loadSource/saveDoc/checkPages and the dynamic-import pdf-lib pattern).
// These functions follow that file's conventions exactly. Do not copy this
// file into the repo as-is: merge the three exports into pdfPageOps.ts and
// delete this draft. pdf-merger extraction: LifePdfToolsPage.tsx:227-235
// (hub merge) becomes mergePdfs() below; the hub then calls mergePdfs() too.

export type RotationDeg = 90 | 180 | 270;

export interface MergeFileInput {
  blob: Blob;
  name: string;
  /** 1-based pages to take from this file; default = all pages. */
  pages?: number[];
  /** 1-based page -> rotation for this file. */
  rotations?: Record<number, number>;
}

export interface MergeResult {
  blob: Blob;
  totalPages: number;
  perFilePages: number[];
}

/**
 * Merge 2+ PDFs into one, in the given order. Per-file page ranges and
 * rotations are supported (same semantics as extractPdfPages /
 * reorderPdfPages). Password-protected or corrupt files throw.
 * Hand-check: merge(2-page, 3-page) -> 5 pages, order preserved.
 */
/**
 * How many pages a merge entry will actually contribute: the parsed
 * range size, or the whole file when the range is blank. Returns
 * null for an invalid range so the UI can flag it before merging
 * instead of showing a misleading total. Pure.
 */
export function selectedPageCount(range: string, pageCount: number): number | null {
  if (range.trim() === '') return pageCount;
  try {
    return parsePageSelection(range, pageCount).length;
  } catch {
    return null;
  }
}

/**
 * Turn a user-typed output name into a safe PDF filename: strips
 * path separators and control characters, collapses spaces, and
 * ensures exactly one ".pdf" ending. Blank input uses the fallback.
 * Bangla names are kept as-is. Pure.
 */
export function sanitizePdfFileName(raw: string, fallback = 'eduvelto-merged.pdf'): string {
  const cleaned = raw
    .replace(/[\\/:*?"<>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/(\.pdf)+$/i, '')
    .replace(/^[\s.]+/, '')
    .trim();
  if (cleaned === '' || cleaned === '.' || cleaned === '..') return fallback;
  // Slice by code points so an emoji/Bangla name is never cut in
  // half of a surrogate pair (a lone surrogate breaks downloads).
  return `${[...cleaned].slice(0, 100).join('')}.pdf`;
}

export async function mergePdfs(
  files: MergeFileInput[],
  onProgress?: (doneFiles: number, totalFiles: number) => void,
): Promise<MergeResult> {
  if (!Array.isArray(files) || files.length < 2) {
    throw new Error('Merging needs at least 2 PDF files');
  }
  const { PDFDocument, degrees } = await import('pdf-lib');
  const output = await PDFDocument.create();
  const perFilePages: number[] = [];
  let doneFiles = 0;
  for (const file of files) {
    if (!(file.blob instanceof Blob) || file.blob.size === 0) {
      throw new Error(`"${file.name}" is empty or not a file`);
    }
    let src: Awaited<ReturnType<typeof PDFDocument.load>>;
    try {
      src = await PDFDocument.load(await file.blob.arrayBuffer());
    } catch {
      throw new Error(
        `"${file.name}" could not be read as a PDF — it may be corrupt or password-protected`,
      );
    }
    const pageCount = src.getPageCount();
    const wanted = file.pages ?? src.getPageIndices().map((i) => i + 1);
    if (wanted.length === 0) {
      throw new Error(`"${file.name}" contributes no pages — select at least one page from it`);
    }
    wanted.forEach((p) => {
      if (!Number.isInteger(p) || p < 1 || p > pageCount) {
        throw new Error(
          `"${file.name}" has ${pageCount} page(s) but page ${p} was requested`,
        );
      }
    });
    // Validate rotations BEFORE copying, so a bad value cannot
    // leave a half-built output behind.
    wanted.forEach((p) => {
      const rot = file.rotations?.[p] ?? 0;
      if (rot !== 0 && ![90, 180, 270].includes(rot)) {
        throw new Error(`Rotation for page ${p} must be 90, 180 or 270 degrees, got ${rot}`);
      }
    });
    const copied = await output.copyPages(src, wanted.map((p) => p - 1));
    copied.forEach((page, i) => {
      const rot = file.rotations?.[wanted[i]] ?? 0;
      if (rot !== 0) {
        // Additive, like the organizer: a page already rotated 90°
        // plus "rotate 90°" must end at 180°, not stay at 90°.
        page.setRotation(degrees(normalizeRotation(page.getRotation().angle + rot)));
      }
      output.addPage(page);
    });
    perFilePages.push(wanted.length);
    doneFiles += 1;
    onProgress?.(doneFiles, files.length);
  }
  const bytes = await output.save();
  return {
    blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
    totalPages: perFilePages.reduce((a, b) => a + b, 0),
    perFilePages,
  };
}

/**
 * Rotate pages of one PDF without reordering. rotations maps a 1-based page
 * number to 90 | 180 | 270. Pages not listed are left alone.
 * Hand-check: rotate {2: 90} on a 3-page PDF -> page 2 rotated, 1 and 3 untouched.
 */
export async function rotatePdfPages(
  pdf: Blob,
  rotations: Record<number, number>,
): Promise<Blob> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('A non-empty PDF file is required');
  }
  const entries = Object.entries(rotations);
  if (entries.length === 0) {
    throw new Error('Choose at least one page and a rotation');
  }
  const { PDFDocument, degrees } = await import('pdf-lib');
  let src: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    src = await PDFDocument.load(await pdf.arrayBuffer());
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
  const pageCount = src.getPageCount();
  for (const [key, rot] of entries) {
    const p = Number(key);
    if (!Number.isInteger(p) || p < 1 || p > pageCount) {
      throw new Error(`Page ${key} is out of range: this PDF has ${pageCount} page(s)`);
    }
    if (![90, 180, 270].includes(rot)) {
      throw new Error(`Rotation for page ${key} must be 90, 180 or 270 degrees, got ${rot}`);
    }
  }
  const output = await PDFDocument.create();
  const copied = await output.copyPages(src, src.getPageIndices());
  copied.forEach((page, i) => {
    const rot = rotations[i + 1] ?? 0;
    if (rot !== 0) {
      if (![90, 180, 270].includes(rot)) {
        throw new Error(`Rotation for page ${i + 1} must be 90, 180 or 270 degrees, got ${rot}`);
      }
      // Additive (depth batch 4, 17 Dec 2026): the chosen turn is
      // added to the page's existing rotation, matching the guide's
      // "rotate BY 90°" wording and the organizer. Previously this
      // set an absolute rotation, so turning an already-90° page by
      // 90° visibly did nothing.
      page.setRotation(degrees((page.getRotation().angle + rot) % 360));
    }
    output.addPage(page);
  });
  const bytes = await output.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

export type PageNumberPosition =
  | 'top-left' | 'top-center' | 'top-right'
  | 'bottom-left' | 'bottom-center' | 'bottom-right';

export type PageNumberFormat = 'n' | 'page-n' | 'page-n-of-p' | 'n-of-p' | 'custom';

export interface PageNumberOptions {
  position?: PageNumberPosition; // default 'bottom-center'
  format?: PageNumberFormat; // default 'n'
  customFormat?: string; // must contain {n} when format is 'custom'
  startAt?: number; // default 1
  skipFirstPage?: boolean; // cover gets no number and consumes no number
  pages?: number[]; // default: all pages
  facingPages?: boolean; // odd pages right, even pages left (outer edges)
  fontSize?: number; // default 14, range 8-24
  gray?: number; // 0 black - 1 white, default 0
  margin?: number; // points from edge, default 36
  headerText?: string; // Latin only in phase 1 (see latinSafeText)
  footerText?: string; // Latin only in phase 1
}


function formatPageNumber(
  format: PageNumberFormat,
  customFormat: string | undefined,
  n: number,
  total: number,
): string {
  switch (format) {
    case 'n':
      return String(n);
    case 'page-n':
      return `Page ${n}`;
    case 'page-n-of-p':
      return `Page ${n} of ${total}`;
    case 'n-of-p':
      return `${n}/${total}`;
    case 'custom':
      return (customFormat ?? '').split('{n}').join(String(n)).split('{p}').join(String(total));
    default:
      return String(n);
  }
}

/**
 * Stamp page numbers on a PDF. Numbers use the built-in Helvetica font
 * (Latin letters and digits only — Bangla digits need an embedded Bangla font,
 * phase 2; the UI must say so). Cover exclusion: the first page gets no number
 * and does not consume one (page 2 shows startAt).
 * Hand-check: 5 pages, startAt 3, skipFirst -> pages 2-5 show 3,4,5,6.
 */
export async function stampPdfPageNumbers(pdf: Blob, options: PageNumberOptions): Promise<Blob> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('A non-empty PDF file is required');
  }
  const format = options.format ?? 'n';
  if (format === 'custom' && !(options.customFormat ?? '').includes('{n}')) {
    throw new Error('Custom format must contain {n} for the page number');
  }
  const startAt = options.startAt ?? 1;
  if (!Number.isInteger(startAt) || startAt < 1) {
    throw new Error(`Starting number must be a whole number of 1 or more, got ${startAt}`);
  }
  const fontSize = options.fontSize ?? 14;
  if (!Number.isFinite(fontSize) || fontSize < 8 || fontSize > 24) {
    throw new Error(`Font size must be between 8 and 24, got ${fontSize}`);
  }
  const margin = options.margin ?? 36;
  const gray = options.gray ?? 0;
  const position = options.position ?? 'bottom-center';
  const skipFirst = options.skipFirstPage ?? false;

  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  let src: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    src = await PDFDocument.load(await pdf.arrayBuffer());
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
  const pageCount = src.getPageCount();
  const wanted = options.pages ?? src.getPageIndices().map((i) => i + 1);
  wanted.forEach((p) => {
    if (!Number.isInteger(p) || p < 1 || p > pageCount) {
      throw new Error(`Page ${p} is out of range: this PDF has ${pageCount} page(s)`);
    }
  });
  const wantedSet = new Set(wanted);
  const output = await PDFDocument.create();
  const copied = await output.copyPages(src, src.getPageIndices());
  const font = await output.embedFont(StandardFonts.Helvetica);
  const header = options.headerText ? latinSafeText(options.headerText) : '';
  const footer = options.footerText ? latinSafeText(options.footerText) : '';
  copied.forEach((page, i) => {
    const pageNo = i + 1;
    if (!wantedSet.has(pageNo)) {
      output.addPage(page);
      return;
    }
    if (skipFirst && pageNo === 1) {
      output.addPage(page);
      return;
    }
    // Display number: cover does not consume a number.
    const n = startAt + pageNo - 1 - (skipFirst ? 1 : 0);
    const label = formatPageNumber(format, options.customFormat, n, pageCount);
    const { width, height } = page.getSize();
    const isTop = position.startsWith('top');
    let pos = position;
    if (options.facingPages) {
      const isOdd = pageNo % 2 === 1;
      pos = isTop
        ? isOdd ? 'top-right' : 'top-left'
        : isOdd ? 'bottom-right' : 'bottom-left';
    }
    const textWidth = font.widthOfTextAtSize(label, fontSize);
    let x = (width - textWidth) / 2;
    if (pos.endsWith('left')) x = margin;
    if (pos.endsWith('right')) x = width - margin - textWidth;
    const y = isTop ? height - margin - fontSize : margin;
    page.drawText(label, { x, y, size: fontSize, font, color: rgb(gray, gray, gray) });
    if (header) {
      const hw = font.widthOfTextAtSize(header, fontSize);
      page.drawText(header, { x: (width - hw) / 2, y: height - margin - fontSize, size: fontSize, font, color: rgb(gray, gray, gray) });
    }
    if (footer && pos !== 'bottom-center') {
      const fw = font.widthOfTextAtSize(footer, fontSize);
      page.drawText(footer, { x: (width - fw) / 2, y: margin, size: fontSize, font, color: rgb(gray, gray, gray) });
    }
    output.addPage(page);
  });
  const bytes = await output.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

/* ------------------------------------------------- Landed 5 Dec 2026 (PDF batch, slice 1) */
// reversePdfPages / splitOddEvenPdf / interleavePdfs / insertBlankPages.
// Same conventions as the rest of this file: pdf-lib via dynamic
// import inside each function, pages copied whole (no re-draw, no
// quality change), bookmarks not carried (pdf-lib rebuild).

export interface OddEvenSplitResult {
  odd: Blob | null;
  even: Blob | null;
  pageCount: number;
  oddPages: number[];
  evenPages: number[];
}

/**
 * Flip the page order of one PDF (last page first). 1-page PDFs pass
 * through unchanged in content. Bookmarks are not carried (pdf-lib
 * rebuild) — the UI says so.
 */
export async function reversePdfPages(pdf: Blob): Promise<Blob> {
  const source = await loadSource(pdf);
  const pageCount = source.getPageCount();
  const reversed: number[] = [];
  for (let p = pageCount; p >= 1; p--) reversed.push(p);
  return extractPdfPages(pdf, reversed);
}

/**
 * Pull the odd pages (1, 3, 5…) and/or even pages (2, 4, 6…) out of
 * one PDF. `keep` selects which side(s) to return: 'odd' | 'even' |
 * 'both'. A side with no pages comes back as null (e.g. 'even' on a
 * 1-page file) so the caller can say so instead of offering an empty
 * download.
 */
export async function splitOddEvenPdf(
  pdf: Blob,
  keep: 'odd' | 'even' | 'both' = 'both',
): Promise<OddEvenSplitResult> {
  if (keep !== 'odd' && keep !== 'even' && keep !== 'both') {
    throw new Error(`Keep must be "odd", "even" or "both", got "${keep}"`);
  }
  const source = await loadSource(pdf);
  const pageCount = source.getPageCount();
  const oddPages: number[] = [];
  const evenPages: number[] = [];
  for (let p = 1; p <= pageCount; p++) (p % 2 === 1 ? oddPages : evenPages).push(p);
  const odd =
    (keep === 'odd' || keep === 'both') && oddPages.length > 0
      ? await extractPdfPages(pdf, oddPages)
      : null;
  const even =
    (keep === 'even' || keep === 'both') && evenPages.length > 0
      ? await extractPdfPages(pdf, evenPages)
      : null;
  return { odd, even, pageCount, oddPages, evenPages };
}

export interface InterleaveResult {
  blob: Blob;
  pageCount: number;
  /** True when the two files had different page counts (extras appended). */
  hadExtraPages: boolean;
  /** How many extra pages were appended from the longer file. */
  extraPages: number;
}

/**
 * Merge two PDFs page by page (front 1, back 1, front 2, back 2…).
 * `backsReversed` (default true) treats the second file as scanned
 * in reverse order — flipping the stack means the scanner meets the
 * last sheet first. When the files have different page counts, the
 * longer file's extra pages are appended at the end and reported.
 */
export async function interleavePdfs(
  fronts: Blob,
  backs: Blob,
  backsReversed = true,
): Promise<InterleaveResult> {
  const frontDoc = await loadSource(fronts);
  const backDoc = await loadSource(backs);
  const frontCount = frontDoc.getPageCount();
  const backCount = backDoc.getPageCount();
  const { PDFDocument } = await import('pdf-lib');
  const output = await PDFDocument.create();
  const frontPages = await output.copyPages(frontDoc, frontDoc.getPageIndices());
  const backPages = await output.copyPages(backDoc, backDoc.getPageIndices());
  if (backsReversed) backPages.reverse();
  const pairs = Math.min(frontCount, backCount);
  for (let i = 0; i < pairs; i++) {
    output.addPage(frontPages[i]);
    output.addPage(backPages[i]);
  }
  const extraPages = Math.max(frontCount, backCount) - pairs;
  if (frontCount > backCount) {
    for (let i = pairs; i < frontCount; i++) output.addPage(frontPages[i]);
  } else if (backCount > frontCount) {
    for (let i = pairs; i < backCount; i++) output.addPage(backPages[i]);
  }
  const blob = await saveDoc(output);
  return { blob, pageCount: frontCount + backCount, hadExtraPages: extraPages > 0, extraPages };
}

export type BlankPageWhere =
  | 'after-every'
  | 'after-listed'
  | 'at-start'
  | 'at-end'
  | 'at-end-if-odd';

export interface InsertBlankPagesOptions {
  where: BlankPageWhere;
  /** 1-based original page numbers (after-listed mode only). */
  afterPages?: number[];
  /** Blank pages added each time, 1–10 (not used by at-end-if-odd). */
  countEachTime?: number;
}

export interface InsertBlankPagesResult {
  blob: Blob;
  added: number;
  totalPages: number;
}

/**
 * Add blank pages to a PDF. Each blank matches the size and rotation
 * of its neighbour page (after-every / after-listed: the page before
 * it; at-start: the first page; at-end: the last page). Page numbers
 * in `afterPages` refer to the ORIGINAL file. at-end-if-odd adds at
 * most one blank, only when the file has an odd page count.
 */
export async function insertBlankPages(
  pdf: Blob,
  options: InsertBlankPagesOptions,
): Promise<InsertBlankPagesResult> {
  const whereList: BlankPageWhere[] = [
    'after-every',
    'after-listed',
    'at-start',
    'at-end',
    'at-end-if-odd',
  ];
  if (!whereList.includes(options.where)) {
    throw new Error(
      `Where to add blank pages must be one of ${whereList.join(', ')}, got "${options.where}"`,
    );
  }
  const source = await loadSource(pdf);
  const pageCount = source.getPageCount();
  // countEachTime does not apply to at-end-if-odd (at most one blank),
  // so a stale value from another mode must not block it.
  const countEachTime = options.where === 'at-end-if-odd' ? 1 : (options.countEachTime ?? 1);
  if (!Number.isInteger(countEachTime) || countEachTime < 1 || countEachTime > 10) {
    throw new Error(`Blank pages each time must be between 1 and 10, got ${countEachTime}`);
  }
  const { PDFDocument } = await import('pdf-lib');
  const output = await PDFDocument.create();
  const copied = await output.copyPages(source, source.getPageIndices());
  const sizes = copied.map((p) => p.getSize());
  const rotations = copied.map((p) => p.getRotation().angle);

  // Build the insertion plan as a list of page indices (0-based, into
  // the copied array) after which blanks go, plus leading/trailing.
  let afterIndices: number[] = [];
  let atStart = 0;
  let atEnd = 0;
  if (options.where === 'after-every') {
    afterIndices = copied.map((_, i) => i);
  } else if (options.where === 'after-listed') {
    const listed = options.afterPages ?? [];
    checkPages(listed, pageCount);
    afterIndices = [...new Set(listed)].map((p) => p - 1).sort((a, b) => a - b);
  } else if (options.where === 'at-start') {
    atStart = countEachTime;
  } else if (options.where === 'at-end') {
    atEnd = countEachTime;
  } else if (options.where === 'at-end-if-odd') {
    atEnd = pageCount % 2 === 1 ? 1 : 0;
  }

  const plannedAdded =
    atStart + atEnd + afterIndices.length * countEachTime;
  if (pageCount + plannedAdded > 20000) {
    throw new Error(
      `That would make a ${pageCount + plannedAdded}-page PDF — too many pages; add at most ${Math.max(0, 20000 - pageCount)} blank page(s) to this file`,
    );
  }

  const blanksAfter = new Map<number, number>();
  afterIndices.forEach((i) => blanksAfter.set(i, countEachTime));

  // addPage returns the new page; set its rotation to match the neighbour.
  const { degrees } = await import('pdf-lib');
  const addBlank = (index: number): void => {
    const { width, height } = sizes[index];
    const blank = output.addPage([width, height]);
    const rot = rotations[index];
    if (rot === 90 || rot === 180 || rot === 270) blank.setRotation(degrees(rot));
  };

  let added = 0;
  for (let i = 0; i < atStart; i++) {
    addBlank(0);
    added++;
  }
  copied.forEach((page, i) => {
    output.addPage(page);
    const n = blanksAfter.get(i) ?? 0;
    for (let k = 0; k < n; k++) {
      addBlank(i);
      added++;
    }
  });
  for (let i = 0; i < atEnd; i++) {
    addBlank(copied.length - 1);
    added++;
  }
  const blob = await saveDoc(output);
  return { blob, added, totalPages: pageCount + added };
}
