/**
 * PDF Splitter — pure logic (Tool #2).
 *
 * Extracts selected pages from a PDF into a new PDF. `pdf-lib` is loaded
 * with a dynamic `import()` INSIDE the function only (never a static
 * import), so the library is lazy-loaded when the user picks a file.
 *
 * Pure functions (apart from the lazy library load): no network, no
 * storage, no DOM.
 */

/**
 * Parse a page selection string like `"1,3-5,7"` into 1-based page
 * numbers. Ranges are inclusive; duplicates are removed, order is kept.
 *
 * @param selection e.g. `"1,3-5,7"`.
 * @param pageCount total pages in the PDF (for bounds checking).
 * @throws on empty/invalid syntax or a page number outside 1..pageCount.
 */
/** Normalise Bangla digits (০-৯) to ASCII so "১,৩-৫" parses like "1,3-5". */
export function normalizeBanglaDigits(text: string): string {
  return text.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
}

export function parsePageSelection(selection: string, pageCount: number): number[] {
  if (typeof selection === 'string') selection = normalizeBanglaDigits(selection);
  if (typeof selection !== 'string' || selection.trim() === '') {
    throw new Error('Page selection must not be empty (e.g. "1,3-5")');
  }
  if (!Number.isInteger(pageCount) || pageCount < 1) {
    throw new Error(`pageCount must be a positive integer, got ${pageCount}`);
  }
  const pages: number[] = [];
  const seen = new Set<number>();
  const addPage = (page: number, token: string): void => {
    if (!Number.isInteger(page) || page < 1 || page > pageCount) {
      throw new Error(
        `Page ${token} is out of range: this PDF has ${pageCount} page(s), use pages 1-${pageCount}`,
      );
    }
    if (!seen.has(page)) {
      seen.add(page);
      pages.push(page);
    }
  };
  for (const rawToken of selection.split(',')) {
    const token = rawToken.trim();
    if (token === '') {
      throw new Error(`Invalid page selection "${selection}": empty entry between commas`);
    }
    const dash = token.indexOf('-');
    if (dash === -1) {
      const page = Number(token);
      if (!/^\d+$/.test(token) || !Number.isInteger(page)) {
        throw new Error(`Invalid page number "${token}" in selection "${selection}"`);
      }
      addPage(page, token);
    } else {
      const startText = token.slice(0, dash).trim();
      const endText = token.slice(dash + 1).trim();
      const start = Number(startText);
      const end = Number(endText);
      if (!/^\d+$/.test(startText) || !/^\d+$/.test(endText)) {
        throw new Error(`Invalid page range "${token}" in selection "${selection}"`);
      }
      if (start > end) {
        throw new Error(`Invalid page range "${token}": start must not exceed end`);
      }
      for (let page = start; page <= end; page++) addPage(page, token);
    }
  }
  if (pages.length === 0) {
    throw new Error(`Invalid page selection "${selection}": no pages selected`);
  }
  return pages;
}

/**
 * Split a PDF, keeping only the given 1-based page numbers.
 *
 * @param pdf the source PDF as a File/Blob.
 * @param pages 1-based page numbers to keep, in output order.
 * @returns a Blob (`application/pdf`) with only the selected pages.
 * @throws when the input is empty/not a PDF, or any page number is
 *   invalid or out of range.
 */
export async function splitPdf(pdf: Blob, pages: number[]): Promise<Blob> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('splitPdf needs a non-empty PDF file');
  }
  if (!Array.isArray(pages) || pages.length === 0) {
    throw new Error('splitPdf needs at least one page number to keep');
  }
  // Lazy-load only: pdf-lib is fetched when the user actually splits.
  const { PDFDocument } = await import('pdf-lib');
  let source: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    source = await PDFDocument.load(await pdf.arrayBuffer());
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
  const pageCount = source.getPageCount();
  const indices: number[] = [];
  pages.forEach((page, i) => {
    if (!Number.isInteger(page) || page < 1 || page > pageCount) {
      throw new Error(
        `Page ${page} (entry ${i + 1}) is out of range: this PDF has ${pageCount} page(s), use pages 1-${pageCount}`,
      );
    }
    indices.push(page - 1);
  });
  const output = await PDFDocument.create();
  const copied = await output.copyPages(source, indices);
  copied.forEach((page) => output.addPage(page));
  const bytes = await output.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

/* ------------------------------------------------- Landed 6 Dec 2026 (Alignment 1A) */
// Multi-file split modes (PrintxPDF parity): every N pages, every
// page, and several custom ranges at once. Each group becomes its own
// PDF; the UI offers them singly or all together as a ZIP (jszip).

/**
 * Group page numbers into chunks of `n` pages each: 10 pages at
 * every-3 gives [1,2,3], [4,5,6], [7,8,9], [10].
 */
export function groupPagesEveryN(pageCount: number, n: number): number[][] {
  if (!Number.isInteger(pageCount) || pageCount < 1) {
    throw new Error(`pageCount must be a positive integer, got ${pageCount}`);
  }
  if (!Number.isInteger(n) || n < 1) {
    throw new Error(`Pages per file must be a whole number of 1 or more, got ${n}`);
  }
  const groups: number[][] = [];
  for (let start = 1; start <= pageCount; start += n) {
    const group: number[] = [];
    for (let p = start; p < Math.min(start + n, pageCount + 1); p++) group.push(p);
    groups.push(group);
  }
  return groups;
}

/** One group per page: [[1], [2], [3], …]. */
export function groupPagesEveryPage(pageCount: number): number[][] {
  if (!Number.isInteger(pageCount) || pageCount < 1) {
    throw new Error(`pageCount must be a positive integer, got ${pageCount}`);
  }
  return Array.from({ length: pageCount }, (_, i) => [i + 1]);
}

/**
 * Parse several custom ranges at once, separated by `;` — e.g.
 * `"1-3; 4-6; 7-"` on a 10-page PDF gives [[1,2,3],[4,5,6],[7,8,9,10]].
 * Each `;` group is one output file. An open end (`"7-"`) means
 * "to the last page". Within a group the usual `parsePageSelection`
 * rules apply (duplicates removed, order kept).
 */
export function parseSplitGroups(input: string, pageCount: number): number[][] {
  if (typeof input === 'string') input = normalizeBanglaDigits(input);
  if (typeof input !== 'string' || input.trim() === '') {
    throw new Error('Page ranges must not be empty (e.g. "1-3; 4-6")');
  }
  if (!Number.isInteger(pageCount) || pageCount < 1) {
    throw new Error(`pageCount must be a positive integer, got ${pageCount}`);
  }
  const groups: number[][] = [];
  for (const rawGroup of input.split(';')) {
    const group = rawGroup.trim();
    if (group === '') {
      throw new Error(`Invalid page ranges "${input}": empty group between ";"`);
    }
    // Open-ended range: "7-" means 7..pageCount. Only a trailing dash
    // is open-ended; "7- " with a blank end is the same thing.
    const openMatch = /^(\d+)\s*-\s*$/.exec(group);
    if (openMatch) {
      const start = Number(openMatch[1]);
      if (start < 1 || start > pageCount) {
        throw new Error(
          `Page ${start} is out of range: this PDF has ${pageCount} page(s), use pages 1-${pageCount}`,
        );
      }
      const pages: number[] = [];
      for (let p = start; p <= pageCount; p++) pages.push(p);
      groups.push(pages);
      continue;
    }
    groups.push(parsePageSelection(group, pageCount));
  }
  return groups;
}

/** Output name for one split file: "report" + [1,2,3] -> "report-p1-3.pdf". */
export function splitFileName(baseName: string, pages: number[]): string {
  const safe = (baseName || 'split').replace(/[\\/:*?"<>|]/g, '_').trim() || 'split';
  if (pages.length === 0) return `${safe}.pdf`;
  const first = pages[0];
  const last = pages[pages.length - 1];
  return first === last ? `${safe}-p${first}.pdf` : `${safe}-p${first}-${last}.pdf`;
}

/**
 * Unique output names for several split groups. Groups [1,3] and
 * [1,2,3] both name to "base-p1-3.pdf" (first–last only); without
 * de-duplication a ZIP silently keeps only one of them. Later
 * duplicates get a "-2", "-3", … suffix before ".pdf".
 */
export function uniqueSplitFileNames(baseName: string, groups: number[][]): string[] {
  const seen = new Map<string, number>();
  return groups.map((pages) => {
    const name = splitFileName(baseName, pages);
    const count = (seen.get(name) ?? 0) + 1;
    seen.set(name, count);
    return count === 1 ? name : name.replace(/\.pdf$/i, `-${count}.pdf`);
  });
}

/**
 * Split one PDF into several PDFs, one per page group. The source is
 * loaded once; each group keeps its pages in the given order.
 *
 * @returns one Blob per group, in group order.
 * @throws when the input is empty/not a PDF, or a group is empty or
 *   out of range.
 */
export async function splitPdfIntoFiles(
  pdf: Blob,
  groups: number[][],
  onProgress?: (done: number, total: number) => void,
): Promise<Blob[]> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('splitPdfIntoFiles needs a non-empty PDF file');
  }
  if (!Array.isArray(groups) || groups.length === 0) {
    throw new Error('splitPdfIntoFiles needs at least one page group');
  }
  const { PDFDocument } = await import('pdf-lib');
  let source: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    source = await PDFDocument.load(await pdf.arrayBuffer());
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
  const pageCount = source.getPageCount();
  const out: Blob[] = [];
  for (const [groupIndex, pages] of groups.entries()) {
    if (!Array.isArray(pages) || pages.length === 0) {
      throw new Error('Each split group needs at least one page number');
    }
    pages.forEach((page, i) => {
      if (!Number.isInteger(page) || page < 1 || page > pageCount) {
        throw new Error(
          `Page ${page} (entry ${i + 1}) is out of range: this PDF has ${pageCount} page(s), use pages 1-${pageCount}`,
        );
      }
    });
    const output = await PDFDocument.create();
    const copied = await output.copyPages(source, pages.map((p) => p - 1));
    copied.forEach((page) => output.addPage(page));
    const bytes = await output.save();
    out.push(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
    onProgress?.(groupIndex + 1, groups.length);
  }
  return out;
}
