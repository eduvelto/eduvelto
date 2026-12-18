// Eduvelto — shared canvas editor engine for the PDF batch (6 Dec 2026,
// PrintxPDF build, slice 3: canvas editors).
//
// ONE engine for pdf-editor, pdf-annotator, pdf-signer and pdf-redactor.
// PrintxPDF's annotate page is a verbatim copy of its edit page, so
// the two tools share this engine exactly; the signer places image
// items + date text items through the same model, and the redactor
// draws boxes through the same coordinate mapping.
//
// Model: items live in PDF user space (points, origin bottom-left,
// unrotated page) keyed by 1-based page number. The screen is the
// page AS SEEN (pdf.js viewport, rotation applied), so every mapping
// below is rotation-aware — a box dragged on a 90°-rotated page lands
// on the right words. Items are drawn INTO the page on export (not
// PDF annotations), so every reader shows them and they cannot be
// switched off. A filled box over text HIDES it on screen/print but
// the original text stays in the file — for anything sensitive use
// pdf-redactor, which rasterises the page instead.
//
// Pure functions apart from the lazy pdf-lib import in
// applyEditorItemsToPdf.

import { latinSafeText } from './pdfPageOps';

export type EditorItemKind = 'text' | 'rect' | 'highlight' | 'freehand' | 'image';

export interface EditorPoint {
  x: number;
  y: number;
}

export interface TextEditorItem {
  id: string;
  kind: 'text';
  /** Baseline start, PDF points, unrotated page space. */
  x: number;
  y: number;
  text: string;
  size: number;
  color: string;
  bold: boolean;
}

export interface RectEditorItem {
  id: string;
  kind: 'rect' | 'highlight';
  /** Bottom-left corner, PDF points, unrotated page space. */
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  opacity: number;
  lineWidth: number;
  filled: boolean;
}

export interface FreehandEditorItem {
  id: string;
  kind: 'freehand';
  points: EditorPoint[];
  color: string;
  lineWidth: number;
}

export interface ImageEditorItem {
  id: string;
  kind: 'image';
  /** Bottom-left corner, PDF points, unrotated page space. */
  x: number;
  y: number;
  width: number;
  height: number;
  dataUrl: string;
  mime: 'image/png' | 'image/jpeg';
}

export type EditorItem = TextEditorItem | RectEditorItem | FreehandEditorItem | ImageEditorItem;

/** Items keyed by 1-based page number. */
export type ItemsByPage = Record<number, EditorItem[]>;

export const EDITOR_UNDO_LIMIT = 40;
export const EDITOR_MIN_TEXT_SIZE = 6;
export const EDITOR_MAX_TEXT_SIZE = 72;

let itemCounter = 0;

/** Unique-enough id for an item (page-local uniqueness is what matters). */
export function newItemId(): string {
  itemCounter += 1;
  return `item-${Date.now().toString(36)}-${itemCounter}`;
}

export function emptyItems(): ItemsByPage {
  return {};
}

export function itemsOnPage(items: ItemsByPage, pageNumber: number): EditorItem[] {
  return items[pageNumber] ?? [];
}

export function countItems(items: ItemsByPage): number {
  return Object.values(items).reduce((sum, list) => sum + list.length, 0);
}

export function cloneItems(items: ItemsByPage): ItemsByPage {
  return JSON.parse(JSON.stringify(items)) as ItemsByPage;
}

export function makeTextItem(partial: Omit<TextEditorItem, 'id' | 'kind'>): TextEditorItem {
  return { id: newItemId(), kind: 'text', ...partial };
}

export function makeRectItem(partial: Omit<RectEditorItem, 'id' | 'kind'> & { kind?: 'rect' | 'highlight' }): RectEditorItem {
  const { kind, ...rest } = partial;
  return { id: newItemId(), kind: kind ?? 'rect', ...rest };
}

export function makeFreehandItem(partial: Omit<FreehandEditorItem, 'id' | 'kind'>): FreehandEditorItem {
  return { id: newItemId(), kind: 'freehand', ...partial };
}

export function makeImageItem(partial: Omit<ImageEditorItem, 'id' | 'kind'>): ImageEditorItem {
  return { id: newItemId(), kind: 'image', ...partial };
}

export function addItem(items: ItemsByPage, pageNumber: number, item: EditorItem): ItemsByPage {
  const next = cloneItems(items);
  next[pageNumber] = [...(next[pageNumber] ?? []), item];
  return next;
}

export function updateItem(items: ItemsByPage, pageNumber: number, item: EditorItem): ItemsByPage {
  const next = cloneItems(items);
  next[pageNumber] = (next[pageNumber] ?? []).map((it) => (it.id === item.id ? item : it));
  return next;
}

export function removeItem(items: ItemsByPage, pageNumber: number, itemId: string): ItemsByPage {
  const next = cloneItems(items);
  const kept = (next[pageNumber] ?? []).filter((it) => it.id !== itemId);
  if (kept.length === 0) delete next[pageNumber];
  else next[pageNumber] = kept;
  return next;
}

/**
 * After deleting a page from the document: drop that page's items and
 * shift every later page's items down by one. Pure.
 */
export function shiftItemsAfterPageDelete(items: ItemsByPage, deletedPage: number): ItemsByPage {
  const next: ItemsByPage = {};
  for (const [key, list] of Object.entries(items)) {
    const page = Number(key);
    if (page === deletedPage) continue;
    if (page > deletedPage) next[page - 1] = list;
    else next[page] = list;
  }
  return next;
}

/* ---------------------------------------------------------- coordinates */

/** Normalise a rotation to 0 / 90 / 180 / 270 (anything else -> 0). */
export function normaliseRotation(rotationDeg: number): 0 | 90 | 180 | 270 {
  const r = ((Math.round(rotationDeg) % 360) + 360) % 360;
  if (r === 90 || r === 180 || r === 270) return r;
  return 0;
}

/** Displayed page size (points) once rotation is applied. */
export function displaySize(
  pageWidth: number,
  pageHeight: number,
  rotationDeg: number,
): { width: number; height: number } {
  const rotation = normaliseRotation(rotationDeg);
  if (rotation === 90 || rotation === 270) return { width: pageHeight, height: pageWidth };
  return { width: pageWidth, height: pageHeight };
}

/**
 * Screen point (origin top-left, in the displayed page's pixel box)
 * -> PDF point (origin bottom-left, unrotated page space).
 * `dispW`/`dispH` are the displayed page size in the same units as
 * `sx`/`sy` (CSS px on screen, canvas px when painting).
 */
export function screenToPage(
  sx: number,
  sy: number,
  dispW: number,
  dispH: number,
  pageWidth: number,
  pageHeight: number,
  rotationDeg: number,
): EditorPoint {
  const rotation = normaliseRotation(rotationDeg);
  const u = dispW > 0 ? sx / dispW : 0;
  const v = dispH > 0 ? sy / dispH : 0;
  if (rotation === 90) return { x: v * pageWidth, y: u * pageHeight };
  if (rotation === 180) return { x: (1 - u) * pageWidth, y: v * pageHeight };
  if (rotation === 270) return { x: (1 - v) * pageWidth, y: (1 - u) * pageHeight };
  return { x: u * pageWidth, y: (1 - v) * pageHeight };
}

/** Inverse of screenToPage: PDF point -> screen point. */
export function pageToScreen(
  px: number,
  py: number,
  dispW: number,
  dispH: number,
  pageWidth: number,
  pageHeight: number,
  rotationDeg: number,
): EditorPoint {
  const rotation = normaliseRotation(rotationDeg);
  if (rotation === 90) return { x: (py / pageHeight) * dispW, y: (px / pageWidth) * dispH };
  if (rotation === 180) return { x: (1 - px / pageWidth) * dispW, y: (py / pageHeight) * dispH };
  if (rotation === 270) return { x: (1 - py / pageHeight) * dispW, y: (1 - px / pageWidth) * dispH };
  return { x: (px / pageWidth) * dispW, y: (1 - py / pageHeight) * dispH };
}

/**
 * Screen rect (top-left x/y + width/height) -> PDF rect
 * (bottom-left x/y + width/height). Corners are mapped and the
 * min/max taken, so rotation never flips the box.
 */
export function screenRectToPageRect(
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  dispW: number,
  dispH: number,
  pageWidth: number,
  pageHeight: number,
  rotationDeg: number,
): { x: number; y: number; width: number; height: number } {
  const a = screenToPage(sx, sy, dispW, dispH, pageWidth, pageHeight, rotationDeg);
  const b = screenToPage(sx + sw, sy + sh, dispW, dispH, pageWidth, pageHeight, rotationDeg);
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(b.x - a.x),
    height: Math.abs(b.y - a.y),
  };
}

/** Inverse of screenRectToPageRect: PDF rect -> screen rect (top-left). */
export function pageRectToScreenRect(
  px: number,
  py: number,
  pw: number,
  ph: number,
  dispW: number,
  dispH: number,
  pageWidth: number,
  pageHeight: number,
  rotationDeg: number,
): { x: number; y: number; width: number; height: number } {
  const a = pageToScreen(px, py + ph, dispW, dispH, pageWidth, pageHeight, rotationDeg);
  const b = pageToScreen(px + pw, py, dispW, dispH, pageWidth, pageHeight, rotationDeg);
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(b.x - a.x),
    height: Math.abs(b.y - a.y),
  };
}

/* ----------------------------------------------------------------- undo */

/** Undo history: a stack of past item states, newest last, capped at 40. */
export type EditorHistory = ItemsByPage[];

export function pushHistory(history: EditorHistory, current: ItemsByPage): EditorHistory {
  const next = [...history, cloneItems(current)];
  return next.length > EDITOR_UNDO_LIMIT ? next.slice(next.length - EDITOR_UNDO_LIMIT) : next;
}

export function popHistory(history: EditorHistory): { history: EditorHistory; items: ItemsByPage } | null {
  if (history.length === 0) return null;
  return { history: history.slice(0, -1), items: cloneItems(history[history.length - 1]) };
}

/* ------------------------------------------------------------ text utils */

/** '#rrggbb' -> pdf-lib rgb() values (0-1). Falls back to black. */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(m[1].slice(0, 2), 16) / 255,
    g: parseInt(m[1].slice(2, 4), 16) / 255,
    b: parseInt(m[1].slice(4, 6), 16) / 255,
  };
}

/** True when the text holds characters the built-in font cannot draw. */
export function hasNonLatinChars(text: string): boolean {
  return latinSafeText(text) !== text;
}

/** 'data:image/png;base64,...' -> raw bytes. Throws on a bad data URL. */
export function dataUrlToBytes(dataUrl: string): Uint8Array {
  const comma = dataUrl.indexOf(',');
  if (comma < 0 || !dataUrl.startsWith('data:image/')) {
    throw new Error('That image could not be read — choose a PNG or JPG file');
  }
  const b64 = dataUrl.slice(comma + 1);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/* ------------------------------------------------------------- export PDF */

export interface ApplyEditorItemsResult {
  blob: Blob;
  pageCount: number;
  itemCount: number;
  /** Characters replaced with '?' because the font cannot draw them. */
  replacedChars: number;
}

/**
 * Draw every item into its page and return the edited PDF.
 * Items are drawn as page content (not annotations): they show in
 * every reader and cannot be switched off. The original file is
 * untouched; pages without items are copied as they are.
 *
 * @throws on empty/non-PDF input or a password-protected PDF.
 */
export async function applyEditorItemsToPdf(
  pdf: Blob,
  items: ItemsByPage,
): Promise<ApplyEditorItemsResult> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('applyEditorItemsToPdf needs a non-empty PDF file');
  }
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  let doc: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    doc = await PDFDocument.load(await pdf.arrayBuffer());
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or password-protected');
  }
  const pageCount = doc.getPageCount();
  for (const key of Object.keys(items)) {
    const n = Number(key);
    if ((items[n]?.length ?? 0) > 0 && (!Number.isInteger(n) || n < 1 || n > pageCount)) {
      throw new Error(`Page ${key} does not exist — this PDF has ${pageCount} page(s)`);
    }
  }
  const total = countItems(items);
  if (total === 0) {
    const bytes = await doc.save();
    return {
      blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
      pageCount,
      itemCount: 0,
      replacedChars: 0,
    };
  }
  let regularFont: Awaited<ReturnType<typeof doc.embedFont>> | null = null;
  let boldFont: Awaited<ReturnType<typeof doc.embedFont>> | null = null;
  let replacedChars = 0;
  const sortedPages = Object.keys(items)
    .map(Number)
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= pageCount)
    .sort((a, b) => a - b);
  for (const pageNumber of sortedPages) {
    const page = doc.getPage(pageNumber - 1);
    for (const item of items[pageNumber] ?? []) {
      if (item.kind === 'text') {
        if (!item.text.trim()) {
          throw new Error('A text item is empty — write something or remove it');
        }
        if (!Number.isFinite(item.x) || !Number.isFinite(item.y) || !Number.isFinite(item.size)) {
          throw new Error('A text item has an invalid position or size');
        }
        if (!regularFont) regularFont = await doc.embedFont(StandardFonts.Helvetica);
        if (!boldFont) boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
        const textFont = item.bold ? boldFont : regularFont;
        // Multi-line text draws line by line (a raw '\n' used to
        // become a literal '?' in the PDF), tabs become spaces, and
        // replaced characters count per code point (an emoji is one
        // replaced character, not two surrogate halves).
        const size = Math.min(EDITOR_MAX_TEXT_SIZE, Math.max(EDITOR_MIN_TEXT_SIZE, item.size));
        const c = hexToRgb(item.color);
        item.text.split(/\r\n|\r|\n/).forEach((line, lineIndex) => {
          const expanded = line.replace(/\t/g, '    ');
          const safe = latinSafeText(expanded);
          for (const ch of expanded) {
            if (latinSafeText(ch) !== ch) replacedChars += 1;
          }
          if (safe === '') return;
          page.drawText(safe, {
            x: item.x,
            y: item.y - lineIndex * size * 1.2,
            size,
            font: textFont,
            color: rgb(c.r, c.g, c.b),
          });
        });
      } else if (item.kind === 'rect' || item.kind === 'highlight') {
        if (
          !Number.isFinite(item.x) ||
          !Number.isFinite(item.y) ||
          !Number.isFinite(item.width) ||
          !Number.isFinite(item.height) ||
          item.width <= 0 ||
          item.height <= 0
        ) {
          throw new Error('A box item must have a positive width and height');
        }
        if (!Number.isFinite(item.opacity) || item.opacity < 0 || item.opacity > 1) {
          throw new Error('Box opacity must be between 0 and 1');
        }
        if (
          !Number.isFinite(item.lineWidth) ||
          item.lineWidth < 0 ||
          (item.kind === 'rect' && item.lineWidth <= 0)
        ) {
          throw new Error('Box line width must be more than 0');
        }
        const c = hexToRgb(item.color);
        const isHighlight = item.kind === 'highlight';
        page.drawRectangle({
          x: item.x,
          y: item.y,
          width: item.width,
          height: item.height,
          color: item.filled || isHighlight ? rgb(c.r, c.g, c.b) : undefined,
          borderColor: isHighlight ? undefined : rgb(c.r, c.g, c.b),
          borderWidth: isHighlight ? 0 : Math.max(0.5, item.lineWidth),
          opacity: item.opacity,
        });
      } else if (item.kind === 'freehand') {
        if (
          item.points.length < 2 ||
          item.points.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))
        ) {
          throw new Error('A freehand line needs at least two points');
        }
        if (!Number.isFinite(item.lineWidth) || item.lineWidth <= 0) {
          throw new Error('Freehand line width must be more than 0');
        }
        const c = hexToRgb(item.color);
        const pts = item.points;
        for (let i = 1; i < pts.length; i++) {
          page.drawLine({
            start: { x: pts[i - 1].x, y: pts[i - 1].y },
            end: { x: pts[i].x, y: pts[i].y },
            thickness: Math.max(0.5, item.lineWidth),
            color: rgb(c.r, c.g, c.b),
            opacity: 1,
          });
        }
      } else if (item.kind === 'image') {
        if (
          !Number.isFinite(item.x) ||
          !Number.isFinite(item.y) ||
          !Number.isFinite(item.width) ||
          !Number.isFinite(item.height) ||
          item.width <= 0 ||
          item.height <= 0
        ) {
          throw new Error('A picture item must have a positive width and height');
        }
        if (!item.dataUrl.startsWith(`data:${item.mime};`)) {
          throw new Error('That picture could not be read — choose a PNG or JPG file');
        }
        const bytes = dataUrlToBytes(item.dataUrl);
        let embedded: Awaited<ReturnType<typeof doc.embedPng>>;
        try {
          embedded =
            item.mime === 'image/png' ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
        } catch {
          throw new Error('That picture could not be read — choose a PNG or JPG file');
        }
        page.drawImage(embedded, {
          x: item.x,
          y: item.y,
          width: item.width,
          height: item.height,
        });
      }
    }
  }
  const bytes = await doc.save();
  return {
    blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
    pageCount,
    itemCount: total,
    replacedChars,
  };
}
