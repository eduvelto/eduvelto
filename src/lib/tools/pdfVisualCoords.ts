// Eduvelto — visual ↔ PDF coordinate mapping (PDF batch, final edit
// quintet, 6 Dec 2026).
//
// One shared helper for every tool that stamps or crops "as the page
// looks on screen": pdf-cropper (crop box), pdf-header-footer,
// pdf-bates-numbering and pdf-image-stamper. A PDF page can be stored
// rotated 90°/180°/270° (/Rotate); pdf-lib draws in the page's
// UNROTATED user space and the reader rotates the whole page
// afterwards, so a corner picked on screen is a different corner in
// user space. These pure functions convert between the two.
//
// Displayed coordinates: origin at the TOP-LEFT of the page as the
// reader shows it, x right, y down (the same frame pdf.js renders
// into). PDF user space: origin at the box's bottom-left, x right,
// y up. The forward direction (user space -> displayed, bottom-left
// origin) is `rotationMatrixFor` in pdfPrintLayout.ts; the inverse
// below is its exact counterpart — the round-trip is unit-tested.
//
// Rotation compensation for drawing: pdf-lib's drawText/drawImage
// rotate about the anchor point (x, y) (verified in
// node_modules/pdf-lib/es/api/operations.js, 6 Dec 2026), so stamping
// at the inverse-mapped anchor with `rotate: degrees(-R)` lands the
// content upright at the visual position. `stampRotation()` gives
// that angle (normalised to 0–359).

import {
  displayedSize,
  type MediaBox,
} from './pdfPrintLayout';

export type { MediaBox };

export type StampPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type ImageStampPosition = StampPosition | 'center';

/** A rectangle in displayed coordinates (top-left origin, points). */
export interface VisualRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function checkRotation(rotationAngle: number): void {
  if (![0, 90, 180, 270].includes(rotationAngle)) {
    throw new Error(`Page rotation must be 0, 90, 180 or 270 degrees, got ${rotationAngle}`);
  }
}

/**
 * Displayed point (bottom-left origin, as produced by
 * `rotationMatrixFor`) back into the page's unrotated user space.
 * Inverse of pdfPrintLayout's rotationMatrixFor. Pure.
 */
export function displayedPointToPdfPoint(
  xd: number,
  yd: number,
  box: MediaBox,
  rotationAngle: number,
): { x: number; y: number } {
  checkRotation(rotationAngle);
  const { x: x0, y: y0, width: W, height: H } = box;
  if (rotationAngle === 90) return { x: W + x0 - yd, y: xd + y0 };
  if (rotationAngle === 180) return { x: W + x0 - xd, y: H + y0 - yd };
  if (rotationAngle === 270) return { x: yd + x0, y: H + y0 - xd };
  return { x: xd + x0, y: yd + y0 };
}

/**
 * Visual point (top-left origin — x right, y down from the top edge
 * of the page as shown) into the page's unrotated user space. Pure.
 */
export function visualPointToPdfPoint(
  xv: number,
  yv: number,
  box: MediaBox,
  rotationAngle: number,
): { x: number; y: number } {
  checkRotation(rotationAngle);
  const { height: displayHeight } = displayedSize(box.width, box.height, rotationAngle);
  return displayedPointToPdfPoint(xv, displayHeight - yv, box, rotationAngle);
}

/**
 * Visual rectangle (top-left origin) into a CropBox
 * ({x, y, width, height} in unrotated user space, as
 * `page.setCropBox()` expects). Pure.
 */
export function visualRectToCropBox(
  rect: VisualRect,
  box: MediaBox,
  rotationAngle: number,
): { x: number; y: number; width: number; height: number } {
  checkRotation(rotationAngle);
  const corners = [
    visualPointToPdfPoint(rect.left, rect.top, box, rotationAngle),
    visualPointToPdfPoint(rect.right, rect.top, box, rotationAngle),
    visualPointToPdfPoint(rect.left, rect.bottom, box, rotationAngle),
    visualPointToPdfPoint(rect.right, rect.bottom, box, rotationAngle),
  ];
  const xs = corners.map((c) => c.x);
  const ys = corners.map((c) => c.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

/**
 * pdf-lib rotation that cancels the page's /Rotate so stamped text
 * and images stand upright as seen (0, 270, 180 or 90). Pure.
 */
export function stampRotation(rotationAngle: number): number {
  checkRotation(rotationAngle);
  return (360 - rotationAngle) % 360;
}

/**
 * Anchor (bottom-left of the stamped text, in its own rotated frame)
 * for a text stamp at a visual position. `xd, yd` are displayed
 * bottom-left coordinates. Pure.
 */
export function textStampAnchor(
  position: StampPosition,
  textWidth: number,
  fontSize: number,
  margin: number,
  displayWidth: number,
  displayHeight: number,
): { xd: number; yd: number } {
  const isTop = position.startsWith('top');
  let xd = (displayWidth - textWidth) / 2;
  if (position.endsWith('left')) xd = margin;
  if (position.endsWith('right')) xd = displayWidth - margin - textWidth;
  const yd = isTop ? displayHeight - margin - fontSize : margin;
  return { xd, yd };
}

/**
 * Anchor (bottom-left of the stamped image, in its own rotated
 * frame) for an image stamp at a visual position. `xd, yd` are
 * displayed bottom-left coordinates. Pure.
 */
export function imageStampAnchor(
  position: ImageStampPosition,
  imageWidth: number,
  imageHeight: number,
  edge: number,
  displayWidth: number,
  displayHeight: number,
): { xd: number; yd: number } {
  if (position === 'center') {
    return {
      xd: (displayWidth - imageWidth) / 2,
      yd: (displayHeight - imageHeight) / 2,
    };
  }
  const isTop = position.startsWith('top');
  let xd = (displayWidth - imageWidth) / 2;
  if (position.endsWith('left')) xd = edge;
  if (position.endsWith('right')) xd = displayWidth - edge - imageWidth;
  const yd = isTop ? displayHeight - edge - imageHeight : edge;
  return { xd, yd };
}
