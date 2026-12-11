// Eduvelto — Doc Scanner annotation model + render pass (v0.2.8,
// audit Phase 2 / S4+S5).
//
// Annotations live on the page edit state (ScanEditState.annotations)
// in normalised working-view coordinates (0..1, the finished page
// after warp → crop → trim → rotate — the same space as erase
// strokes). They are drawn in the export pipeline AFTER enhance, so
// they survive in the PDF *and* in the JPG/PNG exports — never only
// on screen.
//
// Kinds: text / pen / highlight / rect / arrow / signature. A
// signature annotation references a saved signature by id
// (pdfSigner.ts localStorage); the render pass resolves it to an
// image — the annotation itself never carries the bytes, so it stays
// small and serialisable in the shared scan session.
//
// Pure except for resolveSignatureImages() (reads saved signatures
// from localStorage + loads their data URLs as images).

import { loadSavedSignatures } from './pdfSigner';

/** One annotation tool. */
export type AnnotationKind = 'text' | 'pen' | 'highlight' | 'rect' | 'arrow' | 'signature';

export interface ScanAnnotation {
  id: string;
  kind: AnnotationKind;
  /** Normalised (0..1) points in working-view space. Pen/highlight:
   *  the stroke path. Rect/arrow/signature: [start, end] corners.
   *  Text: [anchor]. */
  points: { x: number; y: number }[];
  /** CSS colour, e.g. '#eab308'. */
  color: string;
  /**
   * Stroke width as a fraction of the page width (pen/highlight/
   * rect/arrow), or the text height as a fraction of the page width
   * (text). Signature ignores it — the placed box sets the size.
   */
  size: number;
  /** Text content (kind 'text' only). */
  text?: string;
  /** Saved-signature id (kind 'signature' only). */
  signatureId?: string;
}

/** The poster's annotation palette (yellow/green/blue/red/black). */
export const ANNOTATION_COLORS = ['#eab308', '#16a34a', '#2563eb', '#dc2626', '#111827'] as const;

export const ANNOTATION_DEFAULT_COLOR = '#eab308';
export const ANNOTATION_DEFAULT_PEN_SIZE = 0.008;
export const ANNOTATION_DEFAULT_HIGHLIGHT_SIZE = 0.03;
export const ANNOTATION_DEFAULT_TEXT_SIZE = 0.035;

let annotationSeq = 0;

/** Unique annotation id (per session). Pure. */
export function makeAnnotationId(): string {
  annotationSeq += 1;
  return `ann-${Date.now().toString(36)}-${annotationSeq}`;
}

/** True when the annotation has enough points to draw. Pure. */
export function isDrawableAnnotation(a: ScanAnnotation): boolean {
  if (a.kind === 'pen' || a.kind === 'highlight') return a.points.length >= 2;
  if (a.kind === 'rect' || a.kind === 'arrow' || a.kind === 'signature') return a.points.length >= 2;
  if (a.kind === 'text') return a.points.length >= 1 && (a.text ?? '').trim().length > 0;
  return false;
}

/**
 * Load the saved-signature images referenced by the annotations.
 * Missing ids are skipped (the annotation draws nothing). Browser-only.
 */
export async function resolveSignatureImages(
  annotations: ScanAnnotation[],
): Promise<Map<string, HTMLImageElement>> {
  const out = new Map<string, HTMLImageElement>();
  const wanted = [...new Set(annotations.filter((a) => a.kind === 'signature' && a.signatureId).map((a) => a.signatureId as string))];
  if (wanted.length === 0) return out;
  const saved = loadSavedSignatures();
  for (const id of wanted) {
    const found = saved.find((s) => s.id === id);
    if (!found) continue;
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error('unreadable signature'));
        im.src = found.dataUrl;
      });
      out.set(id, img);
    } catch {
      // A corrupt saved signature must never break the export.
    }
  }
  return out;
}

function drawArrowHead(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
): void {
  const angle = Math.atan2(toY - fromY, toX - fromX);
  const headLen = Math.max(8, ctx.lineWidth * 4);
  const spread = Math.PI / 7;
  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(toX - headLen * Math.cos(angle - spread), toY - headLen * Math.sin(angle - spread));
  ctx.lineTo(toX - headLen * Math.cos(angle + spread), toY - headLen * Math.sin(angle + spread));
  ctx.closePath();
  ctx.fill();
}

/**
 * Draw annotations onto a finished page canvas (working-view space).
 * `signatureImages` maps saved-signature ids to loaded images
 * (see resolveSignatureImages); a signature with no image is skipped.
 * Pure canvas drawing — testable with a recording fake context.
 */
export function drawScanAnnotations(
  ctx: CanvasRenderingContext2D,
  annotations: ScanAnnotation[],
  width: number,
  height: number,
  signatureImages?: Map<string, CanvasImageSource>,
): void {
  if (width <= 0 || height <= 0) return;
  for (const ann of annotations) {
    if (!isDrawableAnnotation(ann)) continue;
    const pts = ann.points.map((p) => ({ x: p.x * width, y: p.y * height }));
    ctx.save();
    ctx.strokeStyle = ann.color;
    ctx.fillStyle = ann.color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (ann.kind === 'pen') {
      ctx.lineWidth = Math.max(1, ann.size * width);
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y);
      ctx.stroke();
    } else if (ann.kind === 'highlight') {
      ctx.lineWidth = Math.max(2, ann.size * width);
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y);
      ctx.stroke();
    } else if (ann.kind === 'rect') {
      ctx.lineWidth = Math.max(1, ann.size * width);
      ctx.globalAlpha = 1;
      ctx.strokeRect(
        Math.min(pts[0].x, pts[1].x),
        Math.min(pts[0].y, pts[1].y),
        Math.abs(pts[1].x - pts[0].x),
        Math.abs(pts[1].y - pts[0].y),
      );
    } else if (ann.kind === 'arrow') {
      ctx.lineWidth = Math.max(1, ann.size * width);
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.stroke();
      drawArrowHead(ctx, pts[0].x, pts[0].y, pts[1].x, pts[1].y);
    } else if (ann.kind === 'text') {
      ctx.globalAlpha = 1;
      const fontPx = Math.max(8, ann.size * width);
      ctx.font = `700 ${fontPx}px sans-serif`;
      ctx.textBaseline = 'top';
      ctx.fillText(ann.text ?? '', pts[0].x, pts[0].y);
    } else if (ann.kind === 'signature') {
      const img = ann.signatureId ? signatureImages?.get(ann.signatureId) : undefined;
      if (img) {
        ctx.globalAlpha = 1;
        ctx.drawImage(
          img,
          Math.min(pts[0].x, pts[1].x),
          Math.min(pts[0].y, pts[1].y),
          Math.abs(pts[1].x - pts[0].x),
          Math.abs(pts[1].y - pts[0].y),
        );
      }
    }
    ctx.restore();
  }
}
