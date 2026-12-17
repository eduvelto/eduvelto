// Eduvelto — Add Image to PDF (PDF batch, final edit quintet, 6 Dec 2026).
//
// Places one PNG or JPG image (logo, stamp, scanned signature) on
// chosen pages, in a corner/centre, at a set width and opacity
// (spec §2.19). This is a simple stamp, NOT the canvas editor —
// positions only, no free drag placement (pdf-editor covers free
// placement). Transparent PNGs stay transparent; JPGs always carry a
// solid (usually white) rectangle.
//
// Rotation-aware: positions follow the page as seen, even on pages
// stored rotated 90°/270°, via pdfVisualCoords.ts (the image is
// drawn with a counter-rotation about its anchor). Width is in
// millimetres; height follows width, never stretched. An image wider
// than the page at the chosen width is scaled down to fit.

import { parsePageSelection } from './pdfSplitter';
import { mmToPt, displayedSize } from './pdfPrintLayout';
import {
  displayedPointToPdfPoint,
  imageStampAnchor,
  stampRotation,
  type ImageStampPosition,
  type MediaBox,
} from './pdfVisualCoords';

export type { ImageStampPosition };

export interface ImageStampOptions {
  position?: ImageStampPosition;
  /** Image width in millimetres. Default 30. */
  widthMm?: number;
  /** Opacity 0.1–1. Default 1 (full). */
  opacity?: number;
  /** Distance from the page edge in millimetres. Default 10. */
  edgeMm?: number;
  /** Page list such as "1" / "2-5"; empty = every page. */
  pages?: string;
}

export interface ImageStampResult {
  blob: Blob;
  pageCount: number;
  /** 1-based pages that were stamped. */
  stampedPages: number[];
  /** Image size actually drawn (points, after fit-to-page). */
  drawnWidthPt: number;
  drawnHeightPt: number;
  /** True when the image was scaled down to fit the page. */
  scaledToFit: boolean;
}

/**
 * Stamp one image onto the chosen pages of a PDF.
 *
 * @throws on empty/non-PDF input, non-PNG/JPG images, or a bad page list.
 */
export async function stampImageOnPdf(
  pdf: Blob,
  image: Blob,
  options: ImageStampOptions,
): Promise<ImageStampResult> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('A non-empty PDF file is required');
  }
  if (!(image instanceof Blob) || image.size === 0) {
    throw new Error('Choose an image file (PNG or JPG) to stamp');
  }
  const imageType = (image.type || '').toLowerCase();
  const imageName = (image as File).name?.toLowerCase() ?? '';
  const isPng = imageType === 'image/png' || (imageType === '' && imageName.endsWith('.png'));
  const isJpg =
    imageType === 'image/jpeg' ||
    imageType === 'image/jpg' ||
    (imageType === '' && /\.(jpe?g)$/.test(imageName));
  if (!isPng && !isJpg) {
    throw new Error('The image must be a PNG or JPG file');
  }
  const widthMm = options.widthMm ?? 30;
  if (!Number.isFinite(widthMm) || widthMm < 5 || widthMm > 500) {
    throw new Error(`Image width must be between 5 and 500 mm, got ${widthMm}`);
  }
  const opacity = options.opacity ?? 1;
  if (!Number.isFinite(opacity) || opacity < 0.1 || opacity > 1) {
    throw new Error(`Opacity must be between 10% and 100%, got ${opacity * 100}%`);
  }
  const edgeMm = options.edgeMm ?? 10;
  if (!Number.isFinite(edgeMm) || edgeMm < 0 || edgeMm > 100) {
    throw new Error(`Distance from the edge must be between 0 and 100 mm, got ${edgeMm}`);
  }
  const position = options.position ?? 'bottom-right';
  const POSITIONS: ImageStampPosition[] = [
    'top-left', 'top-center', 'top-right',
    'bottom-left', 'bottom-center', 'bottom-right', 'center',
  ];
  if (!POSITIONS.includes(position)) {
    throw new Error(`Stamp position must be one of ${POSITIONS.join(', ')}, got "${position}"`);
  }

  const { PDFDocument, degrees } = await import('pdf-lib');
  let source: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    source = await PDFDocument.load(await pdf.arrayBuffer());
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
  const pageCount = source.getPageCount();
  const wanted =
    options.pages && options.pages.trim() !== ''
      ? parsePageSelection(options.pages, pageCount)
      : source.getPageIndices().map((i) => i + 1);
  const wantedSet = new Set(wanted);

  type EmbeddedImage = Awaited<
    ReturnType<Awaited<ReturnType<typeof import('pdf-lib').PDFDocument.create>>['embedPng']>
  >;
  let embedded: EmbeddedImage;
  const output = await PDFDocument.create();
  try {
    if (isPng) {
      embedded = await output.embedPng(await image.arrayBuffer());
    } else {
      embedded = await output.embedJpg(await image.arrayBuffer());
    }
  } catch {
    throw new Error('Could not read this image — it may be corrupt or not really a PNG/JPG');
  }
  const naturalWidth = embedded.width;
  const naturalHeight = embedded.height;
  const aspect = naturalHeight / naturalWidth;

  const copied = await output.copyPages(source, source.getPageIndices());
  const stampedPages: number[] = [];
  let drawnWidthPt = 0;
  let drawnHeightPt = 0;
  let scaledToFit = false;
  copied.forEach((page, i) => {
    const pageNo = i + 1;
    if (!wantedSet.has(pageNo)) {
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
    const edge = mmToPt(edgeMm);
    let width = mmToPt(widthMm);
    let height = width * aspect;
    // Fit inside the page (inside the edge distance) if too big.
    const maxWidth = Math.max(1, displayWidth - edge * 2);
    const maxHeight = Math.max(1, displayHeight - edge * 2);
    if (width > maxWidth || height > maxHeight) {
      const scale = Math.min(maxWidth / width, maxHeight / height);
      width *= scale;
      height *= scale;
      scaledToFit = true;
    }
    drawnWidthPt = width;
    drawnHeightPt = height;
    const anchor = imageStampAnchor(
      position,
      width,
      height,
      edge,
      displayWidth,
      displayHeight,
    );
    const p = displayedPointToPdfPoint(anchor.xd, anchor.yd, box, rotation);
    page.drawImage(embedded, {
      x: p.x,
      y: p.y,
      width,
      height,
      opacity,
      rotate: degrees(stampRotation(rotation)),
    });
    stampedPages.push(pageNo);
    output.addPage(page);
  });
  const bytes = await output.save();
  return {
    blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
    pageCount,
    stampedPages,
    drawnWidthPt,
    drawnHeightPt,
    scaledToFit,
  };
}
