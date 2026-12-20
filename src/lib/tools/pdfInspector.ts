// Eduvelto — PDF Inspector logic (5 Dec 2026, PDF batch slice 1).
//
// Shows what is inside a PDF: file size, PDF version, page count,
// every page size in mm with its standard name (A4, Letter…) and how
// many pages use each size, font list, image count, form-field
// count, encryption/restrictions, and hidden details (title, author,
// created-with, produced-by, created, last changed).
//
// Engines: pdf-lib (structure: page sizes, metadata, form fields,
// font list via the Resources -> Font dictionaries — loaded with
// ignoreEncryption so most protected files still report their
// structure) + pdf.js (image count via per-page operator lists;
// pdf-lib alone cannot enumerate images reliably). Font names are shown as embedded (subset-prefixed,
// e.g. ABCDEF+Calibri).
//
// Honest limits (surfaced in the UI): no fonts at all almost
// certainly means a scan; encrypted files report "encrypted" and
// some details are unreadable without the password.

import type { PdfMetadata } from './pdfMetadata';

export const PDF_INSPECTOR_MAX_MB = 20;
export const PDF_INSPECTOR_MAX_PAGES = 100;

export interface PdfPageSizeGroup {
  widthMm: number;
  heightMm: number;
  /** Standard name (A4, Letter…) or '' when no standard size matches. */
  name: string;
  count: number;
}

export interface PdfInspectorResult {
  fileName: string;
  fileSizeBytes: number;
  /** e.g. "1.7" — '' when the header could not be parsed. */
  version: string;
  pageCount: number;
  pageSizes: PdfPageSizeGroup[];
  /** Font names as embedded (subset prefixes kept). Empty = likely a scan. */
  fonts: string[];
  /** Embedded images found across all pages (operator-list count). */
  imageCount: number;
  /** False when image counting was skipped (encrypted / over the page
   *  cap / unreadable) — imageCount is then not a real zero. */
  imagesCounted: boolean;
  /** False for encrypted files — fonts is then not a real empty list. */
  fontsCounted: boolean;
  formFieldCount: number;
  encrypted: boolean;
  metadata: PdfMetadata;
  hasXmp: boolean;
}

/** PDF points (1/72 inch) -> millimetres. */
export function ptToMm(pt: number): number {
  return (pt * 25.4) / 72;
}

const STANDARD_SIZES: Array<{ name: string; w: number; h: number }> = [
  { name: 'A3', w: 297, h: 420 },
  { name: 'A4', w: 210, h: 297 },
  { name: 'A5', w: 148, h: 210 },
  { name: 'Letter', w: 215.9, h: 279.4 },
  { name: 'Legal', w: 215.9, h: 355.6 },
  { name: 'Tabloid', w: 279.4, h: 431.8 },
];

/** Standard page name for a size in mm (either orientation, ±1 mm), or ''. */
export function standardPageName(widthMm: number, heightMm: number): string {
  const w = Math.round(widthMm * 10) / 10;
  const h = Math.round(heightMm * 10) / 10;
  for (const s of STANDARD_SIZES) {
    const match =
      (Math.abs(w - s.w) <= 1 && Math.abs(h - s.h) <= 1) ||
      (Math.abs(w - s.h) <= 1 && Math.abs(h - s.w) <= 1);
    if (match) return s.name;
  }
  return '';
}

function parsePdfVersion(bytes: Uint8Array): string {
  const head = new TextDecoder('latin1').decode(bytes.slice(0, 1024));
  const m = head.match(/%PDF-(\d+\.\d+)/);
  return m ? m[1] : '';
}

type PdfJsLib = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
type PdfDocumentProxy = Awaited<ReturnType<PdfJsLib['getDocument']>['promise']>;

async function loadPdfJs(standardFontDataUrl?: string): Promise<PdfJsLib> {
  const pdfjs = (await import('pdfjs-dist/legacy/build/pdf.mjs')) as PdfJsLib;
  if (typeof window !== 'undefined' && !pdfjs.GlobalWorkerOptions.workerSrc) {
    const { default: workerUrl } = await import(
      'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
    );
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  }
  void standardFontDataUrl;
  return pdfjs;
}

function defaultStandardFontDataUrl(): string {
  if (typeof window !== 'undefined') {
    const base = (import.meta.env.BASE_URL as string | undefined) ?? '/';
    return `${base.replace(/\/$/, '')}/pdfjs-standard-fonts/`;
  }
  return 'node_modules/pdfjs-dist/standard_fonts/';
}

/**
 * Inspect one PDF. Encrypted files report encrypted=true with
 * structure details where readable; font/image enumeration is
 * skipped without the password.
 *
 * @throws on empty/non-PDF input, files over the size limit, or
 *   unreadable (corrupt) files.
 */
export async function inspectPdf(
  file: File,
  options?: { standardFontDataUrl?: string },
): Promise<PdfInspectorResult> {
  if (!(file instanceof Blob) || file.size === 0) {
    throw new Error('Choose a non-empty PDF file first');
  }
  if (file.size > PDF_INSPECTOR_MAX_MB * 1024 * 1024) {
    throw new Error(`This PDF is larger than ${PDF_INSPECTOR_MAX_MB} MB — choose a smaller file`);
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const version = parsePdfVersion(bytes);
  const { PDFDocument, PDFName } = await import('pdf-lib');

  // Encrypted? A plain load fails on encrypted files; a load with
  // ignoreEncryption still reads the structure (page count, sizes).
  let doc: Awaited<ReturnType<typeof PDFDocument.load>>;
  let encrypted = false;
  try {
    doc = await PDFDocument.load(bytes, { updateMetadata: false });
  } catch {
    try {
      doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
      encrypted = true;
    } catch {
      throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
    }
  }

  // AES-256 files (e.g. made by pdf-password-protector) keep the
  // page tree inside an encrypted object stream: the
  // ignoreEncryption load succeeds but getPageCount() then throws
  // a raw pdf-lib error. Return the encrypted report the UI
  // already has rows for instead. pageCount 0 is the
  // "unreadable without the password" sentinel — the UI must not
  // display it as a real zero.
  if (encrypted) {
    try {
      doc.getPageCount();
    } catch {
      return {
        fileName: file.name,
        fileSizeBytes: file.size,
        version,
        pageCount: 0,
        pageSizes: [],
        fonts: [],
        imageCount: 0,
        imagesCounted: false,
        fontsCounted: false,
        formFieldCount: 0,
        encrypted: true,
        metadata: {},
        hasXmp: false,
      };
    }
  }

  const pageCount = doc.getPageCount();
  const sizeGroups = new Map<string, PdfPageSizeGroup>();
  for (const page of doc.getPages()) {
    const size = page.getSize();
    const rotation = page.getRotation().angle;
    const swapped = rotation === 90 || rotation === 270;
    const width = swapped ? size.height : size.width;
    const height = swapped ? size.width : size.height;
    const wMm = Math.round(ptToMm(width));
    const hMm = Math.round(ptToMm(height));
    const key = `${wMm}x${hMm}`;
    const existing = sizeGroups.get(key);
    if (existing) existing.count++;
    else {
      sizeGroups.set(key, {
        widthMm: wMm,
        heightMm: hMm,
        name: standardPageName(wMm, hMm),
        count: 1,
      });
    }
  }

  // Fonts: walk each page's Resources -> Font dictionary and read
  // BaseFont (names as embedded, subset prefixes kept). pdf.js
  // cannot supply real font names here: in pdfjs-dist 5.4 text
  // extraction leaves page.commonObjs empty (verified 5 Dec 2026 —
  // getTextContent returns only the local id 'g_d0_f1'), so the
  // low-level walk is the reliable path.
  const fontNames = new Set<string>();
  if (!encrypted) {
    const { PDFDict, PDFName: PN } = await import('pdf-lib');
    for (const page of doc.getPages()) {
      try {
        const resources = page.node.Resources();
        if (!resources) continue;
        const fonts = resources.lookup(PN.of('Font'));
        if (!(fonts instanceof PDFDict)) continue;
        for (const key of fonts.keys()) {
          const fontDict = fonts.lookup(key);
          if (!(fontDict instanceof PDFDict)) continue;
          const baseFont = fontDict.lookup(PN.of('BaseFont'));
          if (baseFont instanceof PN) {
            const name = baseFont.decodeText();
            if (name) fontNames.add(name);
          }
        }
      } catch {
        // One unreadable page's resources must not fail the report.
      }
    }
  }

  const metadata: PdfMetadata = encrypted
    ? {}
    : {
        title: doc.getTitle(),
        author: doc.getAuthor(),
        subject: doc.getSubject(),
        keywords: doc.getKeywords(),
        creator: doc.getCreator(),
        producer: doc.getProducer(),
        creationDate: doc.getCreationDate(),
        modificationDate: doc.getModificationDate(),
      };
  (Object.keys(metadata) as (keyof PdfMetadata)[]).forEach((k) => {
    if (metadata[k] === '') delete metadata[k];
  });
  const hasXmp = doc.catalog.has(PDFName.of('Metadata'));
  let formFieldCount = 0;
  try {
    formFieldCount = doc.getForm().getFields().length;
  } catch {
    formFieldCount = 0;
  }

  // Images via pdf.js (skipped for encrypted files and for very
  // long documents — the structure above is the core report).
  // Fonts come from the pdf-lib walk above, not from pdf.js.
  let imageCount = 0;
  let imagesCounted = false;
  if (!encrypted && pageCount <= PDF_INSPECTOR_MAX_PAGES) {
    const pdfjs = await loadPdfJs();
    const standardFontDataUrl = options?.standardFontDataUrl ?? defaultStandardFontDataUrl();
    try {
      const pdfDoc: PdfDocumentProxy = await pdfjs
        .getDocument({ data: bytes, standardFontDataUrl })
        .promise;
      imagesCounted = true;
      const { OPS } = pdfjs;
      const paintImage = OPS.paintImageXObject;
      const paintImageRepeat = OPS.paintImageXObjectRepeat;
      const paintInline = OPS.paintInlineImageXObject;
      for (let n = 1; n <= pdfDoc.numPages; n++) {
        const page = await pdfDoc.getPage(n);
        // Images: count image-painting operators on the page.
        try {
          const ops = await page.getOperatorList();
          for (const fn of ops.fnArray) {
            if (fn === paintImage || fn === paintImageRepeat || fn === paintInline) {
              imageCount++;
            }
          }
        } catch {
          // A page whose operator list fails still counts elsewhere.
        }
      }
    } catch {
      // pdf.js could not read the file (e.g. a damaged stream that
      // pdf-lib tolerated) — the pdf-lib structure above stands.
      imagesCounted = false;
      imageCount = 0;
    }
  }

  return {
    fileName: file.name,
    fileSizeBytes: file.size,
    version,
    pageCount,
    pageSizes: [...sizeGroups.values()],
    fonts: [...fontNames].sort(),
    imageCount,
    imagesCounted,
    fontsCounted: !encrypted,
    formFieldCount,
    encrypted,
    metadata,
    hasXmp,
  };
}
