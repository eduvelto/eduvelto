// Eduvelto — Markdown to PDF engine (PDF batch 4, 6 Dec 2026; hybrid text builder, mission 8 Dec 2026).
//
// `marked` (already in package.json) turns pasted Markdown into HTML for the on-screen
// preview (`markdownToHtml`) and into tokens for the PDF builder (`markdownToPdf`).
//
// HYBRID BUILDER (replaces the old html2canvas raster path — see §6 of the mission
// task2 fix plan): Latin-only runs are written as real jsPDF text (selectable,
// searchable); any run containing a non-Latin-1 character (Bangla, emoji, …) is drawn
// on an offscreen canvas — the browser shapes Bangla correctly — and embedded as a
// PNG image line, exactly like `textPdf.ts` does for text-to-pdf. jsPDF's built-in
// fonts have NO Bangla glyphs and jsPDF cannot shape Indic scripts even with an
// embedded font, so a Bangla TTF in jsPDF would be WRONG — do not "fix" it that way.
// Bold/italic apply to Latin text only; Bangla image lines render in the regular
// weight (same trade-off text-to-pdf already discloses).
//
// The user-facing note says this plainly: Latin text is selectable, Bangla lines
// look right but cannot be selected or copied.

import { marked } from 'marked';
import type { Token, Tokens } from 'marked';
import { sanitizeHtml } from './htmlCanvasToPdf';
import {
  createCanvasMeasure,
  ensureBanglaFont,
  hasNonLatin1,
  mmToPt,
  renderLineImage,
  TEXT_PDF_PAGE_SIZES,
  type TextPdfPageSize,
} from './textPdf';

/** Turn Markdown into (sanitised) HTML for the preview. Preview only — the PDF uses tokens. */
export async function markdownToHtml(markdown: string): Promise<string> {
  if (typeof markdown !== 'string' || markdown.trim() === '') return '';
  const out = await marked.parse(markdown, { breaks: true });
  return sanitizeHtml(String(out));
}

/** "notes.md" -> "notes.pdf"; "my file" -> "my file.pdf". */
export function markdownPdfFileName(name: string): string {
  let stem = (name ?? '').trim();
  // Strip stacked .md/.pdf extensions ("notes.pdf.md" -> "notes").
  for (;;) {
    const next = stem.replace(/\.(pdf|md|markdown)$/i, '');
    if (next === stem) break;
    stem = next;
  }
  stem = stem.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, '_').replace(/[\s.]+$/g, '').trim();
  return `${stem || 'document'}.pdf`;
}

/** Sample Markdown for the "try a sample" button: headings, bold, lists, table, code, link, quote. */
export const SAMPLE_MARKDOWN = `# আমার নোট

এটি একটি নমুনা Markdown লেখা — শিরোনাম, তালিকা, টেবিল ও কোডসহ।

## যা শিখলাম

- প্রথম পয়েন্টটি মনে রাখা
- দ্বিতীয় পয়েন্টটি মনে রাখা
- তৃতীয় পয়েন্টটি মনে রাখা

## ধাপগুলো

1. প্রথমে লেখাটি তৈরি করুন
2. তারপর PDF বানান
3. সবশেষে ডাউনলোড করুন

## একটি টেবিল

| বিষয় | নম্বর |
| --- | --- |
| বাংলা | ৯০ |
| ইংরেজি | ৮৫ |

> ভালো নোট মানে অর্ধেক পড়া শেষ।

\`\`\`
const hello = "Eduvelto";
console.log(hello);
\`\`\`

আরও জানতে দেখুন [Eduvelto](https://eduvelto.com)।
`;

/**
 * Styles for the Markdown preview (on-screen display only — the PDF no
 * longer screenshots the preview). Eduvelto brand only: cream, dark
 * green, gold. Injected as a <style> block by the tool page.
 */
export const MARKDOWN_PREVIEW_CSS = `
.ev-md-preview{color:#0a3d2c;font-size:15px;line-height:1.8;word-wrap:break-word}
.ev-md-preview h1{font-size:26px;line-height:1.3;margin:0 0 12px;padding-bottom:8px;border-bottom:2px solid #d9a441}
.ev-md-preview h2{font-size:21px;line-height:1.4;margin:20px 0 8px}
.ev-md-preview h3{font-size:18px;line-height:1.4;margin:16px 0 6px}
.ev-md-preview h4,.ev-md-preview h5,.ev-md-preview h6{font-size:16px;line-height:1.4;margin:14px 0 6px}
.ev-md-preview p{margin:0 0 12px}
.ev-md-preview ul,.ev-md-preview ol{margin:0 0 12px;padding-left:24px}
.ev-md-preview li{margin:2px 0}
.ev-md-preview blockquote{margin:0 0 12px;padding:6px 14px;border-left:4px solid #d9a441;background:#f4f1e9}
.ev-md-preview blockquote p{margin:0}
.ev-md-preview code{font-family:ui-monospace,monospace;font-size:13px;background:#f4f1e9;padding:2px 5px;border-radius:4px}
.ev-md-preview pre{margin:0 0 12px;padding:12px;border-radius:8px;background:#f4f1e9;overflow-x:auto}
.ev-md-preview pre code{background:transparent;padding:0}
.ev-md-preview table{margin:0 0 12px;border-collapse:collapse;width:100%}
.ev-md-preview th,.ev-md-preview td{border:1px solid #d9c9a3;padding:6px 10px;text-align:left}
.ev-md-preview th{background:#f4f1e9}
.ev-md-preview a{color:#0a3d2c}
.ev-md-preview hr{border:none;border-top:1px solid #d9c9a3;margin:16px 0}
.ev-md-preview img{max-width:100%}
`;

// ---------------------------------------------------------------------------
// Hybrid text builder: marked tokens -> jsPDF (Latin text) + canvas PNG lines
// (non-Latin-1 runs). Pure helpers are exported for tests.
// ---------------------------------------------------------------------------

export interface MdRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  /** Inline code span — monospace, cream background is NOT drawn for inline code. */
  code?: boolean;
  /** Link target — drawn underlined; a clickable annotation is added. */
  link?: string;
}

/** Heading font size in points by depth — mirrors MARKDOWN_PREVIEW_CSS. Pure. */
export function headingSizeForDepth(depth: number): number {
  if (!Number.isFinite(depth) || depth <= 1) return 26;
  if (depth === 2) return 21;
  if (depth === 3) return 18;
  return 16;
}

/**
 * Flatten marked inline tokens into styled runs. Recurses into strong/em/link
 * so `**bold _both_**` yields one run with bold + italic. Images are skipped
 * (remote images are never embedded); their alt text is kept in brackets.
 * Pure.
 */
export function flattenInlineTokens(tokens: Token[] | undefined): MdRun[] {
  const runs: MdRun[] = [];
  const walk = (list: Token[] | undefined, style: Pick<MdRun, 'bold' | 'italic' | 'code' | 'link'>): void => {
    for (const tok of list ?? []) {
      if (tok.type === 'text' || tok.type === 'escape') {
        if ((tok as Tokens.Text).text) runs.push({ text: (tok as Tokens.Text).text, ...style });
      } else if (tok.type === 'strong') {
        walk((tok as Tokens.Strong).tokens, { ...style, bold: true });
      } else if (tok.type === 'em') {
        walk((tok as Tokens.Em).tokens, { ...style, italic: true });
      } else if (tok.type === 'codespan') {
        runs.push({ text: (tok as Tokens.Codespan).text, ...style, code: true });
      } else if (tok.type === 'link') {
        // Only safe schemes become clickable annotations in the PDF;
        // javascript:/data:/file: links keep their text, lose the target.
        const href = (tok as Tokens.Link).href ?? '';
        const safe = /^(https?:|mailto:|tel:|#|\/)/i.test(href) ? href : undefined;
        walk((tok as Tokens.Link).tokens, { ...style, link: safe });
      } else if (tok.type === 'del') {
        walk((tok as Tokens.Del).tokens, style);
      } else if (tok.type === 'br') {
        runs.push({ text: '\n', ...style });
      } else if (tok.type === 'image') {
        const alt = (tok as Tokens.Image).text;
        if (alt) runs.push({ text: `[${alt}]`, ...style });
      }
      // 'html' inline tokens are dropped — raw HTML is never rendered into the PDF.
    }
  };
  walk(tokens, {});
  // Merge adjacent runs with identical style so wrapping/drawing stays simple.
  const merged: MdRun[] = [];
  for (const run of runs) {
    const last = merged[merged.length - 1];
    if (
      last &&
      last.bold === run.bold &&
      last.italic === run.italic &&
      last.code === run.code &&
      last.link === run.link
    ) {
      last.text += run.text;
    } else {
      merged.push({ ...run });
    }
  }
  return merged.filter((r) => r.text !== '');
}

/**
 * Split a run's text into word/whitespace pieces, keeping the separators so
 * wrapping can break between words and keep single spaces. Pure.
 */
export function splitRunIntoPieces(text: string): string[] {
  return text.split(/(\s+)/).filter((p) => p !== '');
}

/**
 * Greedy word wrap of styled runs into visual lines of at most `availWidth`.
 * `measure(piece, run)` returns the piece's width in points. A single word
 * longer than the width is hard-split by character. A run that contains a
 * newline (`br`) is split into separate lines first. Leading whitespace at
 * a line start is dropped. Pure.
 */
export function wrapRuns(
  runs: MdRun[],
  availWidth: number,
  measure: (piece: string, run: MdRun) => number,
): MdRun[][] {
  if (!Number.isFinite(availWidth) || availWidth <= 0) {
    throw new Error(`availWidth must be a positive number, got ${availWidth}`);
  }
  // Split runs on '\n' (from <br>) before wrapping.
  const flat: MdRun[] = [];
  for (const run of runs) {
    const parts = run.text.split('\n');
    parts.forEach((part, i) => {
      if (i > 0) flat.push({ ...run, text: '\n' });
      if (part !== '') flat.push({ ...run, text: part });
    });
  }
  const lines: MdRun[][] = [];
  let cur: MdRun[] = [];
  let curW = 0;
  const flush = (): void => {
    if (cur.length > 0) lines.push(cur);
    cur = [];
    curW = 0;
  };
  const pushPiece = (piece: string, run: MdRun): void => {
    if (piece === '\n') {
      flush();
      return;
    }
    const w = measure(piece, run);
    if (curW + w <= availWidth) {
      cur.push({ ...run, text: piece });
      curW += w;
      return;
    }
    if (cur.length === 0) {
      // Single over-long word on an empty line: hard-split by character.
      if (/^\s+$/.test(piece)) return; // leading whitespace on a fresh line is dropped
      let chunk = '';
      for (const ch of piece) {
        const cw = measure(chunk + ch, run);
        if (chunk !== '' && cw > availWidth) {
          cur.push({ ...run, text: chunk });
          lines.push(cur);
          cur = [];
          curW = 0;
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      if (chunk !== '') {
        cur.push({ ...run, text: chunk });
        curW = measure(chunk, run);
      }
      return;
    }
    flush();
    if (/^\s+$/.test(piece)) return; // whitespace that caused the break is dropped
    pushPiece(piece, run);
  };
  for (const run of flat) {
    for (const piece of splitRunIntoPieces(run.text)) pushPiece(piece, run);
  }
  flush();
  return lines.length > 0 ? lines : [[]];
}

export type MarkdownPdfPageSize = TextPdfPageSize;

export interface MarkdownPdfOptions {
  /** Sheet size (default 'a4'). */
  pageSize?: MarkdownPdfPageSize;
  /** Margin in millimetres, 5–60 (default 10 — the pre-existing margin). */
  marginMm?: number;
  /** Base body font size in points (default 12). */
  fontSize?: number;
}

/** Heading colour; body text is black (print-friendly). */
const HEADING_COLOR = '#0a3d2c';
const GOLD = '#d9a441';
const CREAM = '#f4f1e9';
const RULE_COLOR = '#d9c9a3';

/**
 * Build a PDF from Markdown. Latin-only runs are real jsPDF text
 * (selectable); non-Latin-1 runs are canvas PNG lines (see header).
 * Browser-only when the Markdown has non-Latin lines (canvas needed);
 * Latin-only input builds in node too (used by tests).
 */
export async function markdownToPdf(markdown: string, options: MarkdownPdfOptions = {}): Promise<Blob> {
  if (typeof markdown !== 'string' || markdown.trim() === '') {
    throw new Error('Markdown must not be empty');
  }
  const fontSize = options.fontSize ?? 12;
  if (!Number.isFinite(fontSize) || fontSize < 6 || fontSize > 36) {
    throw new Error(`fontSize must be between 6 and 36, got ${fontSize}`);
  }
  const size = TEXT_PDF_PAGE_SIZES[options.pageSize ?? 'a4'];
  if (!size) {
    throw new Error(
      `pageSize must be one of a4, letter, a3, a5, legal, tabloid, got "${options.pageSize}"`,
    );
  }
  const marginMm = Number.isFinite(options.marginMm) ? (options.marginMm as number) : 10;
  const margin = mmToPt(Math.min(60, Math.max(5, marginMm)));
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: [size.width, size.height] });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const availWidth = pageWidth - margin * 2;
  const tokens = marked.lexer(markdown);
  const needsImages = hasNonLatin1(markdown);
  if (needsImages) await ensureBanglaFont();

  // Canvas measure per font size (lazy — Latin-only builds never touch the DOM).
  const canvasMeasures = new Map<number, (s: string) => number>();
  const canvasMeasureFor = (sizePt: number): ((s: string) => number) => {
    const cached = canvasMeasures.get(sizePt);
    if (cached) return cached;
    const m = createCanvasMeasure(sizePt);
    canvasMeasures.set(sizePt, m);
    return m;
  };

  let y = margin;
  const ensureSpace = (needed: number): void => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };
  /** Width of a piece in points at the given size/style. */
  const measurePiece = (piece: string, run: MdRun, sizePt: number): number => {
    if (hasNonLatin1(piece)) return canvasMeasureFor(sizePt)(piece);
    doc.setFont(run.code ? 'courier' : 'helvetica', run.bold && run.italic ? 'bolditalic' : run.bold ? 'bold' : run.italic ? 'italic' : 'normal');
    doc.setFontSize(sizePt);
    return doc.getTextWidth(piece);
  };
  /** Draw one wrapped line of runs at baseline y; returns nothing. Advances x internally. */
  const drawRunsLine = (lineRuns: MdRun[], sizePt: number, x0: number, color: string): void => {
    let x = x0;
    for (const run of lineRuns) {
      if (run.text === '') continue;
      if (hasNonLatin1(run.text)) {
        const img = renderLineImage(run.text, sizePt);
        doc.addImage(img.dataUrl, 'PNG', x, y - sizePt, img.widthPt, img.heightPt);
        x += img.widthPt;
      } else {
        doc.setFont(run.code ? 'courier' : 'helvetica', run.bold && run.italic ? 'bolditalic' : run.bold ? 'bold' : run.italic ? 'italic' : 'normal');
        doc.setFontSize(sizePt);
        doc.setTextColor(color);
        doc.text(run.text, x, y);
        const w = doc.getTextWidth(run.text);
        if (run.link) {
          doc.setDrawColor(HEADING_COLOR);
          doc.setLineWidth(0.5);
          doc.line(x, y + 1.5, x + w, y + 1.5);
          try {
            doc.link(x, y - sizePt, w, sizePt * 1.2, { url: run.link });
          } catch {
            // Link annotation is best-effort — the text is already drawn.
          }
        }
        x += w;
      }
    }
  };
  /** Draw a block of runs (paragraph / heading / list item) with wrapping. */
  const drawBlock = (runs: MdRun[], sizePt: number, x0: number, width: number, color: string, gapAfter: number): void => {
    const lineHeight = sizePt * 1.5;
    const lines = wrapRuns(runs, width, (piece, run) => measurePiece(piece, run, sizePt));
    for (const line of lines) {
      ensureSpace(lineHeight);
      drawRunsLine(line, sizePt, x0, color);
      y += lineHeight;
    }
    y += gapAfter;
  };

  for (const token of tokens) {
    if (token.type === 'heading') {
      const h = token as Tokens.Heading;
      const sizePt = headingSizeForDepth(h.depth);
      const runs = flattenInlineTokens(h.tokens);
      y += h.depth === 1 ? 0 : h.depth === 2 ? 10 : 6; // top margin (preview: h2 20px, h3 16px)
      ensureSpace(sizePt * 1.5);
      drawBlock(runs, sizePt, margin, availWidth, HEADING_COLOR, h.depth === 1 ? 8 : 6);
      if (h.depth === 1) {
        // Gold underline under h1, like the preview (2px gold border-bottom).
        doc.setDrawColor(GOLD);
        doc.setLineWidth(2);
        doc.line(margin, y - 8 + 2, margin + availWidth, y - 8 + 2);
        y += 4;
      }
    } else if (token.type === 'paragraph') {
      const runs = flattenInlineTokens((token as Tokens.Paragraph).tokens);
      drawBlock(runs, fontSize, margin, availWidth, '#000000', 12);
    } else if (token.type === 'list') {
      const list = token as Tokens.List;
      list.items.forEach((item, idx) => {
        const bullet = list.ordered ? `${Number(list.start) + idx}. ` : '· ';
        // A list item's tokens are BLOCK tokens. Tight lists carry a
        // `text` token (not a paragraph) — flattening only paragraphs
        // dropped every tight-list item's text and rendered bare
        // bullets (found by the builder tests, 8 Dec 2026). Flatten
        // both shapes via their inline tokens.
        const itemRuns: MdRun[] = [{ text: bullet }];
        for (const t of item.tokens) {
          if (t.type === 'paragraph') itemRuns.push(...flattenInlineTokens((t as Tokens.Paragraph).tokens));
          else if (t.type === 'text') itemRuns.push(...flattenInlineTokens((t as Tokens.Text).tokens));
        }
        const nested = item.tokens.filter((t) => t.type === 'list') as Tokens.List[];
        drawBlock(itemRuns, fontSize, margin + 18, availWidth - 18, '#000000', 2);
        for (const sub of nested) {
          sub.items.forEach((subItem, subIdx) => {
            const subBullet = sub.ordered ? `${Number(sub.start) + subIdx}. ` : '· ';
            const subRuns: MdRun[] = [{ text: subBullet }];
            for (const st of subItem.tokens) {
              if (st.type === 'paragraph') subRuns.push(...flattenInlineTokens((st as Tokens.Paragraph).tokens));
              else if (st.type === 'text') subRuns.push(...flattenInlineTokens((st as Tokens.Text).tokens));
            }
            drawBlock(subRuns, fontSize, margin + 36, availWidth - 36, '#000000', 2);
          });
        }
      });
      y += 10; // list bottom margin (preview: 12px, minus the 2px per-item gap)
    } else if (token.type === 'table') {
      const table = token as Tokens.Table;
      const cols = table.header.length;
      if (cols > 0) {
        const colW = availWidth / cols;
        const cellPad = 4;
        const drawRow = (cells: MdRun[][], bold: boolean): void => {
          // Wrap each cell, then draw the tallest cell line by line.
          const wrapped = cells.map((c) => wrapRuns(c, colW - cellPad * 2, (p, r) => measurePiece(p, r, fontSize)));
          const rowLines = Math.max(1, ...wrapped.map((w) => w.length));
          const lineHeight = fontSize * 1.5;
          for (let li = 0; li < rowLines; li++) {
            ensureSpace(lineHeight);
            wrapped.forEach((cellLines, ci) => {
              const lineRuns = (cellLines[li] ?? []).map((r) => ({ ...r, bold: bold || r.bold }));
              drawRunsLine(lineRuns, fontSize, margin + ci * colW + cellPad, '#000000');
            });
            y += lineHeight;
          }
        };
        drawRow(table.header.map((h) => flattenInlineTokens(h.tokens)), true);
        doc.setDrawColor(RULE_COLOR);
        doc.setLineWidth(0.75);
        // The header rule belongs in the gap between the header text and
        // the first data row. After drawRow, y is one lineHeight past the
        // header baseline; drawing the rule at y (the old code) put it at
        // the first data row's cap height, striking through its glyphs.
        // Half a lineHeight up (fontSize * 0.75) lands in the gap.
        doc.line(margin, y - fontSize * 0.75, margin + availWidth, y - fontSize * 0.75);
        y += 4;
        for (const row of table.rows) {
          drawRow(row.map((c) => flattenInlineTokens(c.tokens)), false);
        }
        y += 12;
      }
    } else if (token.type === 'blockquote') {
      const quote = token as Tokens.Blockquote;
      const inner: MdRun[] = [];
      for (const innerToken of quote.tokens) {
        if (innerToken.type === 'paragraph') {
          inner.push(...flattenInlineTokens((innerToken as Tokens.Paragraph).tokens));
          inner.push({ text: '\n' });
        }
      }
      const lineHeight = fontSize * 1.5;
      const lines = wrapRuns(inner, availWidth - 14, (p, r) => measurePiece(p, r, fontSize));
      const blockHeight = Math.max(1, lines.length) * lineHeight;
      ensureSpace(blockHeight + 12);
      const top = y;
      // Cream background + gold left bar, like the preview.
      doc.setFillColor(CREAM);
      doc.rect(margin, top - fontSize, availWidth, blockHeight + 8, 'F');
      doc.setFillColor(GOLD);
      doc.rect(margin, top - fontSize, 4, blockHeight + 8, 'F');
      for (const line of lines) {
        drawRunsLine(line, fontSize, margin + 14, '#000000');
        y += lineHeight;
      }
      y = top + blockHeight + 8 + 12;
    } else if (token.type === 'code') {
      const code = token as Tokens.Code;
      const lines = code.text.split('\n');
      const codeSize = Math.max(9, fontSize - 1);
      const lineHeight = codeSize * 1.5;
      const blockHeight = Math.max(1, lines.length) * lineHeight + 12;
      ensureSpace(blockHeight);
      const top = y;
      doc.setFillColor(CREAM);
      doc.rect(margin, top - codeSize, availWidth, blockHeight, 'F');
      for (const line of lines) {
        if (line === '') {
          y += lineHeight;
          continue;
        }
        const wrapped = wrapRuns([{ text: line, code: true }], availWidth - 16, (p, r) => measurePiece(p, r, codeSize));
        for (const wline of wrapped) {
          drawRunsLine(wline, codeSize, margin + 8, '#000000');
          y += lineHeight;
        }
      }
      y = top + blockHeight + 12;
    } else if (token.type === 'hr') {
      y += 6;
      ensureSpace(10);
      doc.setDrawColor(RULE_COLOR);
      doc.setLineWidth(1);
      doc.line(margin, y, margin + availWidth, y);
      y += 16;
    } else if (token.type === 'space') {
      y += 6;
    } else if (token.type === 'html') {
      // Raw HTML blocks are never rendered into the PDF (same rule as the preview sanitiser).
      continue;
    }
    // 'image' block tokens are skipped — remote images are never embedded.
  }

  const out = doc.output('arraybuffer');
  return new Blob([out], { type: 'application/pdf' });
}
