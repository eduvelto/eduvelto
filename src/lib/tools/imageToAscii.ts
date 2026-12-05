// Eduvelto — Image to ASCII Art tool logic (6 Dec 2026, Images batch).
//
// Maps each cell of a picture to the character whose density fits
// its brightness, using a character ramp ordered from light to dark
// (a space, a dot, and finally @). Rows are halved — characters are
// about twice as tall as wide — so the art keeps the picture's
// proportions in a monospaced font. Transparent pixels are treated
// as white. The output is plain text: no colour, only brightness.
// Pure pixel math — no DOM — so it is unit-testable in Node; the
// page draws the image to a canvas and passes the ImageData here.

export type AsciiCharsetId = 'simple' | 'detailed' | 'blocks';

export const ASCII_CHARSETS: Record<AsciiCharsetId, { labelBn: string; labelEn: string; chars: string }> = {
  simple: { labelBn: 'সাধারণ', labelEn: 'Simple', chars: ' .:-=+*#%@' },
  detailed: {
    labelBn: 'বিস্তারিত',
    labelEn: 'Detailed',
    chars: ' .\'`^",:;Il!i~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$',
  },
  blocks: { labelBn: 'ব্লক ছায়া', labelEn: 'Block shading', chars: ' ░▒▓█' },
};

export const ASCII_MIN_WIDTH = 20;
export const ASCII_MAX_WIDTH = 300;
export const ASCII_DEFAULT_WIDTH = 100;

export function validateAsciiWidth(width: number): void {
  if (!Number.isInteger(width) || width < ASCII_MIN_WIDTH || width > ASCII_MAX_WIDTH) {
    throw new Error(`ASCII width must be ${ASCII_MIN_WIDTH}–${ASCII_MAX_WIDTH} characters`);
  }
}

export function validateAsciiCharset(charset: string): asserts charset is AsciiCharsetId {
  if (charset !== 'simple' && charset !== 'detailed' && charset !== 'blocks') {
    throw new Error('Unknown character set');
  }
}

/** Luminance 0 (black) – 255 (white) -> one ramp character. The ramp
 * runs light to dark, so bright pixels take the start of the ramp. */
export function asciiCharFor(luminance: number, charset: AsciiCharsetId, invert: boolean): string {
  const ramp = ASCII_CHARSETS[charset].chars;
  const clamped = Math.min(255, Math.max(0, luminance));
  let index = Math.floor(((255 - clamped) / 255) * (ramp.length - 1));
  if (invert) index = ramp.length - 1 - index;
  return ramp[index];
}

/** Rec. 601 luma, with transparency composited over white. */
export function pixelLuminance(r: number, g: number, b: number, a: number): number {
  const alpha = a / 255;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  return lum * alpha + 255 * (1 - alpha);
}

/**
 * RGBA image data -> ASCII art lines. `cols` is the character width;
 * each character cell covers (width / cols) pixels wide and twice
 * that tall, so rows come out halved. Each cell is averaged over a
 * small sample grid (up to 3x3) so fine detail does not alias away.
 */
export function imageDataToAscii(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  cols: number,
  charset: AsciiCharsetId,
  invert: boolean,
): string {
  validateAsciiWidth(cols);
  validateAsciiCharset(charset);
  if (data.length !== width * height * 4) throw new Error('Pixel data does not match the image size');
  const cellW = width / cols;
  const cellH = cellW * 2;
  const rows = Math.max(1, Math.floor(height / cellH));
  const lines: string[] = [];
  for (let row = 0; row < rows; row += 1) {
    let line = '';
    for (let col = 0; col < cols; col += 1) {
      const x0 = Math.floor(col * cellW);
      const x1 = Math.min(width, Math.floor((col + 1) * cellW));
      const y0 = Math.floor(row * cellH);
      const y1 = Math.min(height, Math.floor((row + 1) * cellH));
      let sum = 0;
      let count = 0;
      // Sample up to 3x3 points inside the cell.
      const sx = Math.max(1, Math.floor((x1 - x0) / 3));
      const sy = Math.max(1, Math.floor((y1 - y0) / 3));
      for (let y = y0; y < y1; y += sy) {
        for (let x = x0; x < x1; x += sx) {
          const i = (y * width + x) * 4;
          sum += pixelLuminance(data[i], data[i + 1], data[i + 2], data[i + 3]);
          count += 1;
        }
      }
      line += asciiCharFor(count === 0 ? 255 : sum / count, charset, invert);
    }
    // Trim trailing spaces — they carry no picture, only file size.
    lines.push(line.replace(/\s+$/, ''));
  }
  // Drop trailing blank rows.
  while (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  return lines.join('\n');
}
