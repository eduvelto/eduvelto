// Eduvelto — Open Graph Image Maker engine (Social batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Draws a 1200 by 630 link-preview image from a title, subtitle and
// site name, in the user's own background, text and accent colours,
// with four layouts. Long titles wrap and shrink to fit, ending with
// an ellipsis only if the title is very long. The text layout
// (wrap + fit) is pure and unit-tested with an injected measure
// function; the canvas drawing itself runs in the browser with the
// device's standard system font. No external images — the card is
// drawn, not downloaded. Download is a PNG for the og:image tag.

/** The og:image size: 1200 by 630, a ratio of about 1.91 to 1. */
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/** Card layout: left aligned, centred, a band along the bottom, or a panel on the left. */
export type OgLayout = 'left' | 'center' | 'band' | 'panel';

export interface OgImageOptions {
  title: string;
  subtitle: string;
  siteName: string;
  layout: OgLayout;
  background: string;
  textColor: string;
  accentColor: string;
}

/** Measures text width in pixels at a given font size. */
export type MeasureFn = (text: string, fontSize: number) => number;

export interface FittedTitle {
  lines: string[];
  fontSize: number;
  truncated: boolean;
}

const ELLIPSIS = '…';

/** Hard-split one over-wide word into pieces that fit `maxWidth`. */
function splitLongWord(word: string, maxWidth: number, measure: MeasureFn, fontSize: number): string[] {
  const pieces: string[] = [];
  let piece = '';
  for (const ch of word) {
    if (piece.length > 0 && measure(piece + ch, fontSize) > maxWidth) {
      pieces.push(piece);
      piece = ch;
    } else {
      piece += ch;
    }
  }
  if (piece.length > 0) pieces.push(piece);
  return pieces;
}

/**
 * Wrap text into lines that fit `maxWidth`, keeping words whole
 * unless a single word is wider than the line. At most `maxLines`
 * lines are returned; the last line ends with an ellipsis when text
 * was cut.
 */
export function wrapTextLines(
  text: string,
  maxWidth: number,
  measure: MeasureFn,
  fontSize: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const parts = measure(word, fontSize) > maxWidth ? splitLongWord(word, maxWidth, measure, fontSize) : [word];
    for (const part of parts) {
      const next = current.length === 0 ? part : `${current} ${part}`;
      if (measure(next, fontSize) <= maxWidth) {
        current = next;
      } else {
        lines.push(current);
        current = part;
      }
    }
  }
  if (current.length > 0) lines.push(current);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.length > 0 && measure(last + ELLIPSIS, fontSize) > maxWidth) {
    last = last.slice(0, -1);
  }
  kept[maxLines - 1] = last + ELLIPSIS;
  return kept;
}

/**
 * Fit a title into `maxWidth` and `maxLines`: start at `startSize`
 * and step the font down until the wrapped text fits; at `minSize`
 * the text is cut with an ellipsis instead.
 */
export function fitTitle(
  title: string,
  maxWidth: number,
  measure: MeasureFn,
  startSize = 96,
  minSize = 36,
  maxLines = 4,
): FittedTitle {
  const clean = title.replace(/\s+/g, ' ').trim();
  if (clean.length === 0) return { lines: [], fontSize: startSize, truncated: false };
  for (let size = startSize; size >= minSize; size -= 4) {
    const lines = wrapTextLines(clean, maxWidth, measure, size, maxLines);
    if (lines.length <= maxLines && !lines.some((l) => l.endsWith(ELLIPSIS))) {
      return { lines, fontSize: size, truncated: false };
    }
    if (size === minSize) {
      return { lines, fontSize: size, truncated: lines.some((l) => l.endsWith(ELLIPSIS)) };
    }
  }
  return { lines: [], fontSize: minSize, truncated: false };
}

function fontFor(size: number, weight: number): string {
  return `${weight} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans Bengali", sans-serif`;
}

/**
 * Draw the preview card onto a canvas (1200 by 630). The canvas is
 * resized to the og:image size first; the caller shows it and offers
 * the PNG download.
 */
export function drawOgImage(canvas: HTMLCanvasElement, options: OgImageOptions): void {
  canvas.width = OG_WIDTH;
  canvas.height = OG_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { title, subtitle, siteName, layout, background, textColor, accentColor } = options;

  ctx.fillStyle = background;
  ctx.fillRect(0, 0, OG_WIDTH, OG_HEIGHT);

  const pad = 72;
  let textX = pad;
  let textWidth = OG_WIDTH - pad * 2;
  let accentBar = { x: pad, y: 64, w: 120, h: 10 };
  let align: CanvasTextAlign = 'left';
  let bandY = -1;

  if (layout === 'panel') {
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 0, 360, OG_HEIGHT);
    textX = 360 + pad;
    textWidth = OG_WIDTH - 360 - pad * 2;
    accentBar = { x: textX, y: 64, w: 120, h: 10 };
  } else if (layout === 'band') {
    bandY = OG_HEIGHT - 150;
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, bandY, OG_WIDTH, 150);
  } else if (layout === 'center') {
    align = 'center';
    textX = OG_WIDTH / 2;
    accentBar = { x: OG_WIDTH / 2 - 60, y: 64, w: 120, h: 10 };
  }

  // Accent bar (not on the band layout — the band is the accent).
  if (layout !== 'band') {
    ctx.fillStyle = accentColor;
    ctx.fillRect(accentBar.x, accentBar.y, accentBar.w, accentBar.h);
  }

  const measure: MeasureFn = (text, size) => {
    ctx.font = fontFor(size, 700);
    return ctx.measureText(text).width;
  };

  const titleTop = layout === 'band' ? 110 : 120;
  const fitted = fitTitle(title, textWidth, measure, 96, 36, 4);
  ctx.fillStyle = textColor;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  let y = titleTop;
  for (const line of fitted.lines) {
    ctx.font = fontFor(fitted.fontSize, 700);
    ctx.fillText(line, textX, y);
    y += fitted.fontSize * 1.25;
  }

  const sub = subtitle.trim();
  if (sub.length > 0) {
    const subLines = wrapTextLines(sub, textWidth, (t, s) => {
      ctx.font = fontFor(s, 400);
      return ctx.measureText(t).width;
    }, 36, 2);
    ctx.font = fontFor(36, 400);
    ctx.fillStyle = textColor;
    for (const line of subLines) {
      ctx.fillText(line, textX, y + 18);
      y += 46;
    }
  }

  const site = siteName.trim();
  if (site.length > 0) {
    ctx.font = fontFor(30, 700);
    if (layout === 'band') {
      // Site name sits on the accent band — use the background colour
      // so it stays readable on the accent.
      ctx.fillStyle = background;
      ctx.fillText(site, align === 'center' ? OG_WIDTH / 2 : pad, bandY + 58);
    } else {
      ctx.fillStyle = accentColor;
      ctx.fillText(site, textX, OG_HEIGHT - 96);
    }
  }
}
