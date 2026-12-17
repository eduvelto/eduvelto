// Eduvelto — Placeholder Image Generator engine (Design batch,
// 6 Dec 2026, PrintxPDF replication). A stand-in image of any size
// up to 8000 px a side, with your own background colour, text colour
// and label, which defaults to the width and height. The SVG form is
// built here as text (unit-testable in Node); the PNG/JPG forms are
// drawn on a canvas in the page from the same options. Pure functions
// only — no DOM, no browser APIs.

export type PlaceholderFormat = 'png' | 'jpg' | 'svg';

export interface PlaceholderOptions {
  width: number;
  height: number;
  /** Background colour as a hex string. */
  bg: string;
  /** Text colour as a hex string. */
  fg: string;
  /** Label text; blank shows the dimensions. */
  text?: string;
}

export const PLACEHOLDER_MAX_SIDE = 8000;

/** Validate the size. Throws with a Bangla message when out of range. */
export function validatePlaceholderSize(width: number, height: number): void {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new Error('প্রস্থ ও উচ্চতা ১ বা তার বেশি পূর্ণসংখ্যা হতে হবে। / Width and height must be whole numbers of 1 or more.');
  }
  if (width > PLACEHOLDER_MAX_SIDE || height > PLACEHOLDER_MAX_SIDE) {
    throw new Error(`এক পাশে সর্বোচ্চ ${PLACEHOLDER_MAX_SIDE} পিক্সেল হতে পারে। / Each side can be at most ${PLACEHOLDER_MAX_SIDE} pixels.`);
  }
}

/** The label drawn on the image: your text, or the dimensions when blank. */
export function placeholderLabel(opts: PlaceholderOptions): string {
  const text = (opts.text ?? '').trim();
  return text.length > 0 ? text : `${opts.width} × ${opts.height}`;
}

/**
 * Font size in px for the label: start at a tenth of the shorter side
 * and shrink until the text fits the width (rough 0.6em per character
 * for a system sans font). Never below 8px.
 */
export function placeholderFontSize(width: number, height: number, label: string): number {
  let size = Math.max(8, Math.floor(Math.min(width, height) / 10));
  const maxWidth = width * 0.9;
  while (size > 8 && label.length * size * 0.6 > maxWidth) {
    size = Math.floor(size * 0.9);
  }
  return size;
}

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Build the placeholder as an SVG document. Throws on an invalid size.
 * SVG stays sharp at any size; it uses the viewer's system font, so
 * the lettering can look slightly different between computers.
 */
/** A colour the SVG/canvas can safely carry: #rgb/#rrggbb/#rrggbbaa
 *  or a plain CSS colour name. Anything else is refused, so a typed
 *  colour can never inject markup into the downloaded SVG. Pure. */
export function isValidPlaceholderColour(value: string): boolean {
  return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value.trim()) ||
    /^[a-zA-Z]{3,20}$/.test(value.trim());
}

export function buildPlaceholderSvg(opts: PlaceholderOptions): string {
  validatePlaceholderSize(opts.width, opts.height);
  if (!isValidPlaceholderColour(opts.bg) || !isValidPlaceholderColour(opts.fg)) {
    throw new Error('রং #cccccc-এর মতো হেক্স বা red-এর মতো নাম হতে হবে। / Colour must be a hex value like #cccccc or a name like red.');
  }
  const label = placeholderLabel(opts);
  const fontSize = placeholderFontSize(opts.width, opts.height, label);
  const cx = opts.width / 2;
  const cy = opts.height / 2;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${opts.width}" height="${opts.height}" viewBox="0 0 ${opts.width} ${opts.height}">` +
    `<rect width="100%" height="100%" fill="${opts.bg}"/>` +
    `<text x="${cx}" y="${cy}" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="${fontSize}" fill="${opts.fg}" text-anchor="middle" dominant-baseline="middle">${escapeXml(label)}</text>` +
    `</svg>`
  );
}

/** The SVG as a data URL, for the on-screen preview. */
export function placeholderSvgDataUrl(opts: PlaceholderOptions): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildPlaceholderSvg(opts))}`;
}

/** Download file name for the chosen format, e.g. `placeholder-800x600.png`. */
export function placeholderFileName(
  opts: PlaceholderOptions,
  format: PlaceholderFormat,
  customName?: string,
): string {
  if (customName?.trim()) {
    const stem = customName
      .split(/[\\/]/).pop()!
      .replace(/\.(png|jpe?g|svg)$/i, '')
      .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, '_')
      .replace(/[\s.]+$/g, '')
      .trim();
    if (stem) return `${stem}.${format}`;
  }
  return `placeholder-${opts.width}x${opts.height}.${format}`;
}
