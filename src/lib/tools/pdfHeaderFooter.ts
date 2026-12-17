// Eduvelto — Header and Footer (PDF batch, final edit quintet, 6 Dec 2026).
//
// Adds a line of text to the top and bottom of every page, with
// fill-in codes (spec §2.17): {page} page number, {total} page count,
// {date} today's date, {file} file name without ".pdf". Footer
// defaults to "Page {page} of {total}". Header/footer text is real
// text drawn on top of each page; original content is not redrawn.
//
// Rotation-aware: the text lands at the visual position (top/bottom,
// left/centre/right as seen) even on pages stored rotated 90°/270°,
// via pdfVisualCoords.ts. {page} is the FILE position (page 2 shows
// 2 even when the cover is skipped — matches what readers show).
//
// Latin-only stamped text (built-in Helvetica): non-Latin characters
// become '?' via latinSafeText, and the caller is told when that
// happened.

import { latinSafeText } from './pdfPageOps';
import { displayedSize } from './pdfPrintLayout';
import {
  displayedPointToPdfPoint,
  stampRotation,
  textStampAnchor,
  type MediaBox,
  type StampPosition,
} from './pdfVisualCoords';

export type { StampPosition };

export type HeaderFooterColor = 'black' | 'grey' | 'dark-green' | 'red' | 'blue';

export interface HeaderFooterOptions {
  /** Header text (may contain {page} {total} {date} {file}); empty = skip. */
  headerText?: string;
  /** Footer text (may contain {page} {total} {date} {file}); empty = skip. */
  footerText?: string;
  headerPosition?: StampPosition;
  footerPosition?: StampPosition;
  /** Text size in points, 6–24. Default 12. */
  fontSize?: number;
  color?: HeaderFooterColor;
  /** Distance from the page edge in points. Default 36. */
  margin?: number;
  /** Leave the first page clean (cover page). Default false. */
  skipFirstPage?: boolean;
  /** 1-based pages to stamp; default = every page. */
  pages?: number[];
  /** File name without ".pdf", for the {file} code. */
  fileName?: string;
  /** Date string for the {date} code (default: today, local date). */
  dateString?: string;
}

export interface HeaderFooterResult {
  blob: Blob;
  pageCount: number;
  /** 1-based pages that were stamped. */
  stampedPages: number[];
  /** True when non-Latin characters were replaced with '?'. */
  hadNonLatin: boolean;
}

export interface StampTemplateValues {
  page: number;
  total: number;
  date: string;
  file: string;
}

/**
 * Today's date as stamped by {date}: "6 Dec 2026" (local date,
 * English short month — the stamp font is Latin-only). Pure.
 */
export function todayStampDate(now = new Date()): string {
  return now.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Fill in the {page} {total} {date} {file} codes of a header/footer
 * template. Unknown braces are left alone. Pure.
 */
export function resolveStampTemplate(template: string, values: StampTemplateValues): string {
  return template
    .split('{page}')
    .join(String(values.page))
    .split('{total}')
    .join(String(values.total))
    .split('{date}')
    .join(values.date)
    .split('{file}')
    .join(values.file);
}

/**
 * Stamp header and/or footer text on the chosen pages. At least one
 * of headerText / footerText must be non-empty.
 */
export async function stampPdfHeaderFooter(
  pdf: Blob,
  options: HeaderFooterOptions,
): Promise<HeaderFooterResult> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('A non-empty PDF file is required');
  }
  const headerRaw = (options.headerText ?? '').trim();
  const footerRaw = (options.footerText ?? '').trim();
  if (!headerRaw && !footerRaw) {
    throw new Error('Write a header or a footer (or both) — both are empty');
  }
  const fontSize = options.fontSize ?? 12;
  if (!Number.isFinite(fontSize) || fontSize < 6 || fontSize > 24) {
    throw new Error(`Text size must be between 6 and 24 pt, got ${fontSize}`);
  }
  const margin = options.margin ?? 36;
  if (!Number.isFinite(margin) || margin < 0 || margin > 144) {
    throw new Error(`Edge distance must be between 0 and 144 pt, got ${margin}`);
  }
  const colorName = options.color ?? 'black';
  if (!['black', 'grey', 'dark-green', 'red', 'blue'].includes(colorName)) {
    throw new Error(`Colour must be black, grey, dark-green, red or blue, got "${colorName}"`);
  }
  const headerPosition = options.headerPosition ?? 'top-center';
  const footerPosition = options.footerPosition ?? 'bottom-center';
  if (headerRaw && !headerPosition.startsWith('top')) {
    throw new Error(`Header position must be a top position, got "${headerPosition}"`);
  }
  if (footerRaw && !footerPosition.startsWith('bottom')) {
    throw new Error(`Footer position must be a bottom position, got "${footerPosition}"`);
  }
  const skipFirst = options.skipFirstPage ?? false;
  const dateString = options.dateString ?? todayStampDate();
  const fileStem = (options.fileName ?? 'document').replace(/\.pdf$/i, '');

  const { PDFDocument, StandardFonts, rgb, degrees } = await import('pdf-lib');
  let source: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    source = await PDFDocument.load(await pdf.arrayBuffer());
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
  const pageCount = source.getPageCount();
  const wanted = options.pages ?? source.getPageIndices().map((i) => i + 1);
  wanted.forEach((p) => {
    if (!Number.isInteger(p) || p < 1 || p > pageCount) {
      throw new Error(`Page ${p} is out of range: this PDF has ${pageCount} page(s)`);
    }
  });
  const wantedSet = new Set(wanted);
  // Refuse a run that would stamp nothing (e.g. only page 1 chosen
  // while the cover is skipped) instead of handing back an unchanged
  // file dressed as a result (depth8).
  const effective = [...wantedSet].filter((p) => !(skipFirst && p === 1));
  if (effective.length === 0) {
    throw new Error(
      'No page would be stamped — the chosen pages and the skip-first-page option leave nothing to stamp',
    );
  }
  const colorRgb =
    colorName === 'grey'
      ? rgb(0.5, 0.5, 0.5)
      : colorName === 'dark-green'
        ? rgb(0.04, 0.24, 0.17)
        : colorName === 'red'
          ? rgb(0.8, 0.1, 0.1)
          : colorName === 'blue'
            ? rgb(0.1, 0.3, 0.8)
            : rgb(0, 0, 0);

  const output = await PDFDocument.create();
  const copied = await output.copyPages(source, source.getPageIndices());
  const font = await output.embedFont(StandardFonts.Helvetica);
  const stampedPages: number[] = [];
  let hadNonLatin = false;
  copied.forEach((page, i) => {
    const pageNo = i + 1;
    if (!wantedSet.has(pageNo) || (skipFirst && pageNo === 1)) {
      output.addPage(page);
      return;
    }
    const cropBox = page.getCropBox();
    const box: MediaBox = {
      x: cropBox.x,
      y: cropBox.y,
      width: cropBox.width,
      height: cropBox.height,
    };
    const rotation = page.getRotation().angle;
    const { width: displayWidth, height: displayHeight } = displayedSize(
      box.width,
      box.height,
      rotation,
    );
    const rotate = degrees(stampRotation(rotation));
    const values: StampTemplateValues = {
      page: pageNo,
      total: pageCount,
      date: dateString,
      file: fileStem,
    };
    const draw = (raw: string, position: StampPosition): void => {
      const resolved = resolveStampTemplate(raw, values);
      const safe = latinSafeText(resolved);
      if (safe !== resolved) hadNonLatin = true;
      if (!safe) return;
      const textWidth = font.widthOfTextAtSize(safe, fontSize);
      if (textWidth > displayWidth) {
        throw new Error(
          'The header/footer text is wider than the page — shorten the text or use a smaller text size',
        );
      }
      const anchor = textStampAnchor(
        position,
        textWidth,
        fontSize,
        margin,
        displayWidth,
        displayHeight,
      );
      const p = displayedPointToPdfPoint(anchor.xd, anchor.yd, box, rotation);
      page.drawText(safe, {
        x: p.x,
        y: p.y,
        size: fontSize,
        font,
        color: colorRgb,
        rotate,
      });
    };
    if (headerRaw) draw(headerRaw, headerPosition);
    if (footerRaw) draw(footerRaw, footerPosition);
    stampedPages.push(pageNo);
    output.addPage(page);
  });
  const bytes = await output.save();
  return {
    blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
    pageCount,
    stampedPages,
    hadNonLatin,
  };
}
