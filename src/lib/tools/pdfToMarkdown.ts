// Eduvelto — PDF to Markdown logic (6 Dec 2026, PDF batch slice 2b).
//
// Turns a PDF into a clean `.md` file: bigger text becomes
// `#` / `##` / `###` headings, bullets become lists, broken lines are
// joined into paragraphs. For notes apps, wikis and AI prompts.
// Layout fidelity is limited by design.
//
// How it works: pdf.js `getTextContent()` per page gives every text
// run with its font size (from the text transform) and an end-of-line
// flag. Runs are grouped into lines; a line's font size is its
// largest run. The document's body size is the modal (most common)
// line size; lines at ~1.6x / ~1.35x / ~1.15x of it become `#` /
// `##` / `###`. Lines starting with a bullet or a number become list
// items. Remaining lines are joined into paragraphs where the vertical
// gap is small, and split where it is wide.
//
// Honest limits (spec §2.9, stated in the UI): a scanned PDF has no
// text layer and yields an empty result with a clear message, not a
// silent empty file; tables come across as lines, NOT Markdown
// tables; bold/italic are not detected; links are not converted (bare
// URLs survive as text, linked text loses its address); headings that
// are only bold at body size come out as plain paragraphs.

import { openPdfForRender } from './pdfRender';

export type MarkdownHeadingsMode = 'detect' | 'plain';
export type MarkdownPageBreakMode = 'continuous' | 'rules';

export interface PdfToMarkdownOptions {
  /** "detect" (default): headings from font size. "plain": paragraphs only. */
  headings?: MarkdownHeadingsMode;
  /** "continuous" (default): one document. "rules": `---` between pages. */
  pageBreaks?: MarkdownPageBreakMode;
  maxPages?: number;
  onProgress?: (done: number, total: number) => void;
  /** Override for tests: where pdf.js finds its standard-font files. */
  standardFontDataUrl?: string;
}

export interface PdfToMarkdownResult {
  markdown: string;
  pageCount: number;
  /** False when the PDF has no usable text layer (a scan). */
  hasText: boolean;
}

/** "report.pdf" -> "report.md" (same safe-name rules as the text tool). */
export function markdownFileName(fileName: string): string {
  const stem = (fileName ?? '')
    .split(/[\\/]/)
    .pop()
    ?.replace(/\.pdf$/i, '')
    .replace(/[\u0000-\u001f\u007f]/g, '').replace(/[\\/:*?"<>|]/g, '_')
    .replace(/[\s.]+$/g, '')
    .trim();
  return `${stem || 'document'}.md`;
}

interface TextLine {
  text: string;
  /** Largest font size among the line's runs, in points. */
  fontSize: number;
  /** Baseline y (PDF points, origin bottom-left) — for paragraph gaps. */
  y: number;
}

/** Font size of one pdf.js text item, from its text transform. Pure. */
export function fontSizeOf(transform: number[]): number {
  const [a, b, c, d] = transform;
  return Math.max(Math.hypot(a, b), Math.hypot(c, d));
}

/**
 * The document's body size: the most common line font size (rounded
 * to whole points). Pure.
 */
export function detectBodyFontSize(lines: TextLine[]): number {
  const counts = new Map<number, number>();
  for (const line of lines) {
    if (!Number.isFinite(line.fontSize) || line.fontSize <= 0) continue;
    const size = Math.round(line.fontSize);
    counts.set(size, (counts.get(size) ?? 0) + 1);
  }
  let best = 12;
  let bestCount = 0;
  for (const [size, count] of counts) {
    if (count > bestCount) {
      best = size;
      bestCount = count;
    }
  }
  return best;
}

/**
 * Heading level for a line: 1 (>= 1.6x body), 2 (>= 1.35x), 3
 * (>= 1.15x), 0 (body text). Pure.
 */
export function headingLevelOf(fontSize: number, bodySize: number): number {
  if (!Number.isFinite(fontSize) || !Number.isFinite(bodySize) || fontSize <= 0 || bodySize <= 0) return 0;
  const ratio = fontSize / bodySize;
  if (ratio >= 1.6) return 1;
  if (ratio >= 1.35) return 2;
  if (ratio >= 1.15) return 3;
  return 0;
}

const BULLET_PREFIX = /^\s*[•–—\-*·▪‣]\s+/;
const NUMBERED_PREFIX = /^\s*[\d\u09e6-\u09ef]{1,3}[.)]\s+/;

/** Classify one line: heading / bullet / numbered / paragraph. Pure. */
export function classifyLine(
  line: TextLine,
  bodySize: number,
  headings: MarkdownHeadingsMode,
): { kind: 'heading' | 'bullet' | 'numbered' | 'paragraph'; level: number; text: string } {
  const text = line.text.trim();
  if (headings === 'detect') {
    const level = headingLevelOf(line.fontSize, bodySize);
    if (level > 0) return { kind: 'heading', level, text };
  }
  if (BULLET_PREFIX.test(text)) {
    return { kind: 'bullet', level: 0, text: text.replace(BULLET_PREFIX, '') };
  }
  if (NUMBERED_PREFIX.test(text)) {
    return { kind: 'numbered', level: 0, text };
  }
  return { kind: 'paragraph', level: 0, text };
}

/**
 * Render one page's lines as Markdown blocks. Consecutive paragraph
 * lines with a small vertical gap are joined into one paragraph
 * (broken lines rejoined); a wide gap, or a heading/list line, starts
 * a new block. Pure.
 */
export function linesToMarkdown(
  lines: TextLine[],
  bodySize: number,
  headings: MarkdownHeadingsMode,
): string {
  const blocks: string[] = [];
  let paragraph: string[] = [];
  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push(paragraph.join(' '));
      paragraph = [];
    }
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const classified = classifyLine(line, bodySize, headings);
    if (classified.kind === 'heading') {
      flushParagraph();
      blocks.push(`${'#'.repeat(classified.level)} ${classified.text}`);
      continue;
    }
    if (classified.kind === 'bullet') {
      flushParagraph();
      blocks.push(`- ${classified.text}`);
      continue;
    }
    if (classified.kind === 'numbered') {
      flushParagraph();
      blocks.push(classified.text);
      continue;
    }
    // Paragraph line: a wide gap from the previous line starts a new
    // paragraph; otherwise the line joins the running one.
    if (paragraph.length > 0) {
      const prev = lines[i - 1];
      const gap = Math.abs(prev.y - line.y);
      const lineHeight = Math.max(prev.fontSize, line.fontSize);
      if (gap > lineHeight * 1.8) flushParagraph();
    }
    // A body line that starts with '#' would be read as a heading —
    // escape it so the text survives verbatim.
    const text = classified.text.startsWith('#')
      ? `\\${classified.text}`
      : classified.text;
    paragraph.push(text);
  }
  flushParagraph();
  return blocks.join('\n\n');
}

type PdfJsLib = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
type PdfDocumentProxy = Awaited<ReturnType<PdfJsLib['getDocument']>['promise']>;
type PdfPageProxy = Awaited<ReturnType<PdfDocumentProxy['getPage']>>;
type PdfTextItem = Extract<
  Awaited<ReturnType<PdfPageProxy['getTextContent']>>['items'][number],
  { str: string }
>;

interface RawTextItem {
  str: string;
  transform: number[];
  hasEOL: boolean;
}

/** Group one page's text items into lines (split on hasEOL). Pure. */
export function itemsToLines(items: RawTextItem[]): TextLine[] {
  const lines: TextLine[] = [];
  let current: RawTextItem[] = [];
  const flush = () => {
    if (current.length === 0) return;
    const text = current
      .map((it) => it.str)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (text) {
      lines.push({
        text,
        fontSize: Math.max(...current.map((it) => fontSizeOf(it.transform))),
        y: current[0].transform[5] ?? 0,
      });
    }
    current = [];
  };
  for (const item of items) {
    current.push(item);
    if (item.hasEOL) flush();
  }
  flush();
  return lines;
}

/**
 * Convert a whole PDF to Markdown.
 *
 * @throws on empty/non-PDF input, password-protected PDFs, or more
 *   pages than `maxPages`. A scanned / image PDF converts
 *   successfully but yields `hasText: false` — the caller tells the
 *   user instead of offering an empty download.
 */
export async function pdfToMarkdown(
  pdf: Blob,
  options: PdfToMarkdownOptions = {},
): Promise<PdfToMarkdownResult> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('pdfToMarkdown needs a non-empty PDF file');
  }
  const maxPages = options.maxPages ?? Number.POSITIVE_INFINITY;
  if (maxPages !== Number.POSITIVE_INFINITY && (!Number.isInteger(maxPages) || maxPages < 1)) {
    throw new Error('pdfToMarkdown maxPages must be a positive whole number');
  }
  if (options.headings !== undefined && options.headings !== 'detect' && options.headings !== 'plain') {
    throw new Error('pdfToMarkdown headings must be "detect" or "plain"');
  }
  if (options.pageBreaks !== undefined && options.pageBreaks !== 'continuous' && options.pageBreaks !== 'rules') {
    throw new Error('pdfToMarkdown pageBreaks must be "continuous" or "rules"');
  }
  const headings = options.headings ?? 'detect';
  const pageBreaks = options.pageBreaks ?? 'continuous';
  const { doc } = await openPdfForRender(pdf, options.standardFontDataUrl);
  if (doc.numPages > maxPages) {
    throw new Error(
      `This PDF has ${doc.numPages} pages — this tool converts up to ${maxPages} pages at a time`,
    );
  }
  const perPageLines: TextLine[][] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const tc = await page.getTextContent();
    const items = tc.items.filter(
      (it): it is PdfTextItem => typeof (it as { str?: unknown }).str === 'string',
    );
    perPageLines.push(
      itemsToLines(
        items.map((it) => ({
          str: it.str,
          transform: (it.transform as unknown as number[]) ?? [0, 0, 0, 0, 0, 0],
          hasEOL: (it as { hasEOL?: boolean }).hasEOL ?? false,
        })),
      ),
    );
    options.onProgress?.(n, doc.numPages);
  }
  const allLines = perPageLines.flat();
  const bodySize = detectBodyFontSize(allLines);
  const pageTexts = perPageLines.map((lines) => linesToMarkdown(lines, bodySize, headings));
  const markdown =
    pageBreaks === 'rules' ? pageTexts.filter(Boolean).join('\n\n---\n\n') : pageTexts.filter(Boolean).join('\n\n');
  return { markdown, pageCount: doc.numPages, hasText: markdown.trim() !== '' };
}
