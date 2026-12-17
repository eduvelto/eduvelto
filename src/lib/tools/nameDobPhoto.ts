// Eduvelto — Name + DOB on photo tool (pi7 image-tools build, 5 Dec 2026).
//
// Writes a name and a date of birth onto a photo (e.g. for admit-card /
// application photos), with an optional dark strip behind the text so it
// stays readable. Drawn with canvas. No AI involved.

import { realImageDeps } from './imageConvert';
import type { ImageDomDeps } from './imageCompressor';

export type NameDobPosition = 'bottom-left' | 'bottom-centre' | 'top-centre';
export type NameDobTextColour = 'white' | 'black' | 'yellow';

export const NAME_DOB_TEXT_COLOURS: Record<NameDobTextColour, string> = {
  white: '#ffffff',
  black: '#000000',
  yellow: '#ffeb3b',
};

export const NAME_DOB_POSITIONS: NameDobPosition[] = ['bottom-left', 'bottom-centre', 'top-centre'];

export interface NameDobOptions {
  name: string;
  /** ISO date from a <input type="date">, e.g. '2000-05-17'. Empty = no DOB line. */
  dobIso?: string;
  position?: NameDobPosition;
  /** Text size in px (default 36). */
  fontSize?: number;
  colour?: NameDobTextColour;
  /** Dark translucent strip behind the text (default true). */
  darkStrip?: boolean;
  outputType?: 'image/jpeg' | 'image/png';
  /** JPEG quality 0–1 (default 0.92). Ignored for PNG. */
  quality?: number;
}

/** '2000-05-17' -> '17-05-2000'. Throws on a missing/invalid date. Pure. */
export function formatDobDdMmYyyy(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) throw new Error(`Date of birth must be a YYYY-MM-DD date, got "${iso}"`);
  const [, y, m, d] = match;
  const year = Number(y);
  const month = Number(m);
  const day = Number(d);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw new Error(`Not a real calendar date: "${iso}"`);
  }
  return `${d}-${m}-${y}`;
}

function todayIsoLocal(now: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

/**
 * The text lines drawn on the photo: name first, then the DOB.
 * Either one alone is fine. A future DOB is rejected — it cannot be
 * a birth date. `todayIso` is injectable for tests. Pure.
 */
export function buildNameDobLines(name: string, dobIso?: string, todayIso: string = todayIsoLocal()): string[] {
  const lines: string[] = [];
  const cleanName = name.trim();
  if (cleanName) lines.push(cleanName);
  if (dobIso && dobIso.trim()) {
    const formatted = formatDobDdMmYyyy(dobIso);
    if (dobIso.trim() > todayIso) {
      throw new Error('Date of birth cannot be in the future');
    }
    lines.push(formatted);
  }
  return lines;
}

export interface NameDobLayout {
  /** Dark strip rect, or null when darkStrip is off. */
  strip: { x: number; y: number; w: number; h: number } | null;
  /** One baseline position per line (same order as buildNameDobLines). */
  lines: { x: number; y: number }[];
  /** True when the text is centred (bottom-centre / top-centre). */
  centred: boolean;
}

/**
 * Text-strip rect layout math. Pure.
 *
 * Hand-checks (800x600, fontSize 36, 2 lines): lineHeight 48.6 -> strip
 * height 2*48.6 + 2*16 = 129.2 -> 129; bottom strip y = 600-129 = 471;
 * first baseline y = 471+16+36 = 523; centred x = 400, left x = 16.
 */
export function computeNameDobLayout(
  imageWidth: number,
  imageHeight: number,
  options: { fontSize: number; position: NameDobPosition; darkStrip: boolean; lineCount: number },
): NameDobLayout {
  if (!Number.isFinite(imageWidth) || imageWidth <= 0 || !Number.isFinite(imageHeight) || imageHeight <= 0) {
    throw new Error(`Image dimensions must be positive numbers, got ${imageWidth}x${imageHeight}`);
  }
  const { fontSize, position, darkStrip, lineCount } = options;
  if (!Number.isFinite(fontSize) || fontSize < 12 || fontSize > 200) {
    throw new Error(`Font size must be between 12 and 200 px, got ${fontSize}`);
  }
  if (!Number.isInteger(lineCount) || lineCount < 1) throw new Error('At least one text line is required');
  const padding = 16;
  const lineHeight = fontSize * 1.35;
  const stripHeight = Math.round(lineCount * lineHeight + padding * 2);
  if (stripHeight > imageHeight) {
    throw new Error('Font size is too large for this photo — choose a smaller font size');
  }
  const centred = position !== 'bottom-left';
  const x = centred ? Math.round(imageWidth / 2) : padding;
  const stripTop = position === 'top-centre' ? 0 : imageHeight - stripHeight;
  const lines = Array.from({ length: lineCount }, (_, i) => ({
    x,
    y: Math.round(stripTop + padding + fontSize + i * lineHeight),
  }));
  return {
    strip: darkStrip ? { x: 0, y: stripTop, w: imageWidth, h: stripHeight } : null,
    lines,
    centred,
  };
}

// Minimal canvas surface this tool needs (structural, injectable for tests).
interface NameDobCtx {
  drawImage: (img: unknown, x: number, y: number, w: number, h: number) => void;
  fillRect: (x: number, y: number, w: number, h: number) => void;
  fillText: (text: string, x: number, y: number, maxWidth?: number) => void;
  font?: string;
  fillStyle?: string;
  textAlign?: string;
  textBaseline?: string;
}
interface NameDobCanvas {
  width: number;
  height: number;
  getContext: (kind: '2d') => NameDobCtx | null;
  toBlob: (cb: (blob: Blob | null) => void, type?: string, quality?: number) => void;
}
export interface NameDobDeps {
  loadImage?: ImageDomDeps['loadImage'];
  createCanvas?: (width: number, height: number) => NameDobCanvas;
}

export interface NameDobResult {
  blob: Blob;
  width: number;
  height: number;
}

/** Draw the name + DOB onto the photo and export it. */
export async function renderNameDobPhoto(
  file: Blob,
  options: NameDobOptions,
  deps: NameDobDeps = {},
): Promise<NameDobResult> {
  const lines = buildNameDobLines(options.name, options.dobIso);
  if (lines.length === 0) throw new Error('Enter a name, a date of birth, or both to write on the photo');
  const fontSize = options.fontSize ?? 36;
  const position = options.position ?? 'bottom-left';
  const colour = NAME_DOB_TEXT_COLOURS[options.colour ?? 'white'];
  const darkStrip = options.darkStrip ?? true;
  const outputType = options.outputType ?? 'image/jpeg';
  const quality = options.quality ?? 0.92;
  if (outputType !== 'image/jpeg' && outputType !== 'image/png') {
    throw new Error(`outputType must be image/jpeg or image/png, got ${outputType}`);
  }
  if (!Number.isFinite(quality) || quality <= 0 || quality > 1) {
    throw new Error(`quality must be between 0 (exclusive) and 1, got ${quality}`);
  }
  const loadImage = deps.loadImage ?? realImageDeps().loadImage!;
  const createCanvas =
    deps.createCanvas ??
    ((w: number, h: number) => realImageDeps().createCanvas!(w, h) as unknown as NameDobCanvas);
  const img = await loadImage(file);
  const width = img.naturalWidth;
  const height = img.naturalHeight;
  const layout = computeNameDobLayout(width, height, { fontSize, position, darkStrip, lineCount: lines.length });
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context to draw this image');
  ctx.drawImage(img, 0, 0, width, height);
  if (layout.strip) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(layout.strip.x, layout.strip.y, layout.strip.w, layout.strip.h);
  }
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.fillStyle = colour;
  ctx.textAlign = layout.centred ? 'center' : 'left';
  ctx.textBaseline = 'alphabetic';
  // maxWidth condenses an over-long name to fit inside the photo
  // instead of clipping it at the edges.
  lines.forEach((line, i) => ctx.fillText(line, layout.lines[i].x, layout.lines[i].y, Math.max(1, width - 32)));
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Canvas export failed for this image'))),
      outputType,
      quality,
    );
  });
  return { blob, width, height };
}
