// Eduvelto — Bates Numbering (PDF batch, final edit quintet, 6 Dec 2026).
//
// Stamps sequential Bates numbers (e.g. SMITH000001) on every page
// of one or many PDFs, continuing from file to file — the legal
// production stamp for discovery/evidence sets (spec §2.18).
// Numbering follows the file list order; the list is reorderable in
// the UI. Each file downloads with "-bates" in its name; the result
// gives the first and last number on each file (production log).
//
// Rotation-aware: the stamp lands at the visual position (six
// corner/edge positions; bottom-right usual) even on pages stored
// rotated 90°/270°, via pdfVisualCoords.ts. Prefix/suffix are
// Latin-only (built-in Helvetica) — non-Latin becomes '?' and the
// caller is told.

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

export interface BatesOptions {
  /** Prefix, e.g. "SMITH". May be empty. */
  prefix?: string;
  /** First number of the production. Default 1. */
  firstNumber?: number;
  /** Zero padding (digits), 1–12. Default 6. */
  digits?: number;
  /** Optional suffix, e.g. "-CONF". */
  suffix?: string;
  position?: StampPosition;
  /** Text size in points, 6–24. Default 12. */
  fontSize?: number;
  /** Distance from the page edge in points. Default 36. */
  margin?: number;
}

export interface BatesFileInput {
  blob: Blob;
  name: string;
}

export interface BatesFileResult {
  blob: Blob;
  name: string;
  pageCount: number;
  firstNumber: number;
  lastNumber: number;
}

export interface BatesResult {
  files: BatesFileResult[];
  totalPages: number;
  hadNonLatin: boolean;
}

/**
 * One Bates number: prefix + zero-padded number + suffix.
 * e.g. formatBatesNumber("SMITH", 1, 6, "") -> "SMITH000001". Pure.
 */
export function formatBatesNumber(
  prefix: string,
  number: number,
  digits: number,
  suffix: string,
): string {
  if (!Number.isInteger(number) || number < 0 || number > 999_999_999_999) {
    throw new Error(
      `Bates number must be a whole number of 0 or more and not too large, got ${number}`,
    );
  }
  if (!Number.isInteger(digits) || digits < 1 || digits > 12) {
    throw new Error(`Bates digits must be between 1 and 12, got ${digits}`);
  }
  return `${prefix}${String(number).padStart(digits, '0')}${suffix}`;
}

/**
 * Stamp sequential Bates numbers across one or more PDFs, in list
 * order. Numbering is continuous: if file 1 ends at ABC000120, file
 * 2 starts at ABC000121.
 */
export async function stampBatesNumbers(
  files: BatesFileInput[],
  options: BatesOptions,
): Promise<BatesResult> {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Add at least one PDF file to stamp');
  }
  const prefix = options.prefix ?? '';
  const suffix = options.suffix ?? '';
  const firstNumber = options.firstNumber ?? 1;
  if (!Number.isInteger(firstNumber) || firstNumber < 0 || firstNumber > 999_999_999_999) {
    throw new Error(
      `First Bates number must be a whole number of 0 or more and not too large, got ${firstNumber}`,
    );
  }
  if (prefix.length > 60 || suffix.length > 60) {
    throw new Error('Bates prefix and suffix must each be at most 60 characters');
  }
  const digits = options.digits ?? 6;
  if (!Number.isInteger(digits) || digits < 1 || digits > 12) {
    throw new Error(`Bates digits must be between 1 and 12, got ${digits}`);
  }
  const fontSize = options.fontSize ?? 12;
  if (!Number.isFinite(fontSize) || fontSize < 6 || fontSize > 24) {
    throw new Error(`Text size must be between 6 and 24 pt, got ${fontSize}`);
  }
  const margin = options.margin ?? 36;
  if (!Number.isFinite(margin) || margin < 0 || margin > 144) {
    throw new Error(`Edge distance must be between 0 and 144 pt, got ${margin}`);
  }
  const position = options.position ?? 'bottom-right';
  const POSITIONS: StampPosition[] = [
    'top-left',
    'top-center',
    'top-right',
    'bottom-left',
    'bottom-center',
    'bottom-right',
  ];
  if (!POSITIONS.includes(position)) {
    throw new Error(
      `Stamp position must be one of ${POSITIONS.join(', ')}, got "${position}"`,
    );
  }

  const { PDFDocument, StandardFonts, rgb, degrees } = await import('pdf-lib');
  let nextNumber = firstNumber;
  let hadNonLatin = false;
  let totalPages = 0;
  const results: BatesFileResult[] = [];

  for (const file of files) {
    if (!(file.blob instanceof Blob) || file.blob.size === 0) {
      throw new Error(`"${file.name}" is empty or not a file`);
    }
    let source: Awaited<ReturnType<typeof PDFDocument.load>>;
    try {
      source = await PDFDocument.load(await file.blob.arrayBuffer());
    } catch {
      throw new Error(
        `"${file.name}" could not be read as a PDF — it may be corrupt or password-protected`,
      );
    }
    const pageCount = source.getPageCount();
    const fileFirst = nextNumber;
    const output = await PDFDocument.create();
    const copied = await output.copyPages(source, source.getPageIndices());
    const font = await output.embedFont(StandardFonts.Helvetica);
    copied.forEach((page) => {
      const label = latinSafeText(formatBatesNumber(prefix, nextNumber, digits, suffix));
      if (label !== formatBatesNumber(prefix, nextNumber, digits, suffix)) {
        hadNonLatin = true;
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
      const textWidth = font.widthOfTextAtSize(label, fontSize);
      const anchor = textStampAnchor(
        position,
        textWidth,
        fontSize,
        margin,
        displayWidth,
        displayHeight,
      );
      if (
        anchor.xd < 0 ||
        anchor.yd < 0 ||
        anchor.xd + textWidth > displayWidth ||
        anchor.yd + fontSize > displayHeight
      ) {
        throw new Error(
          `"${file.name}" page ${output.getPageCount() + 1}: the Bates stamp "${label}" does not fit on the page — shorten the prefix/suffix, reduce the text size or edge distance`,
        );
      }
      const p = displayedPointToPdfPoint(anchor.xd, anchor.yd, box, rotation);
      page.drawText(label, {
        x: p.x,
        y: p.y,
        size: fontSize,
        font,
        color: rgb(0, 0, 0),
        rotate: degrees(stampRotation(rotation)),
      });
      nextNumber += 1;
      output.addPage(page);
    });
    const bytes = await output.save();
    results.push({
      blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
      name: file.name,
      pageCount,
      firstNumber: fileFirst,
      lastNumber: nextNumber - 1,
    });
    totalPages += pageCount;
  }
  return { files: results, totalPages, hadNonLatin };
}
