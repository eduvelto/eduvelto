// Eduvelto — PDF metadata read / edit / remove (5 Dec 2026, PDF batch slice 1).
//
// Engine: pdf-lib (dynamic import, same pattern as pdfPageOps.ts).
// Writes the classic Info dict only — a second XMP block, if present,
// is left as-is on edit (some design programs may still show old
// values; the UI says so). Remove clears the Info dict AND the
// document-level XMP stream from the catalog. Dates are written as
// 1 Jan 1970 rather than a broken entry (PDF apps expect a date
// value).
//
// Latin-only note: pdf-lib's standard fonts are irrelevant here —
// metadata is stored as PDF strings, so Bangla text survives in the
// Info dict. (The Latin limit applies only to text stamped ON pages.)

export interface PdfMetadata {
  title?: string;
  author?: string;
  subject?: string;
  /** Keywords as one string (pdf-lib stores them space-joined). */
  keywords?: string;
  creator?: string;
  producer?: string;
  creationDate?: Date;
  modificationDate?: Date;
}

/** The date written when metadata is removed (PDF apps expect a date). */
export const PDF_METADATA_EPOCH = new Date(0);

export interface PdfMetadataReadResult {
  metadata: PdfMetadata;
  /** True when the file carries a document-level XMP stream. */
  hasXmp: boolean;
  pageCount: number;
}

async function loadDoc(
  pdf: Blob,
  options?: { ignoreEncryption?: boolean; updateMetadata?: boolean },
) {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('A non-empty PDF file is required');
  }
  const { PDFDocument } = await import('pdf-lib');
  try {
    return await PDFDocument.load(await pdf.arrayBuffer(), {
      ignoreEncryption: options?.ignoreEncryption ?? false,
      // pdf-lib stamps Producer/Creator/dates on load when this is
      // true (default) — reads must pass false to report the file's
      // true metadata instead of pdf-lib's own stamp.
      updateMetadata: options?.updateMetadata ?? false,
    });
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or not a PDF');
  }
}

/** Read the Info-dict metadata (and XMP presence) of a PDF. */
export async function readPdfMetadata(pdf: Blob): Promise<PdfMetadataReadResult> {
  const doc = await loadDoc(pdf);
  const { PDFName } = await import('pdf-lib');
  const metadata: PdfMetadata = {
    title: doc.getTitle(),
    author: doc.getAuthor(),
    subject: doc.getSubject(),
    keywords: doc.getKeywords(),
    creator: doc.getCreator(),
    producer: doc.getProducer(),
    creationDate: doc.getCreationDate(),
    modificationDate: doc.getModificationDate(),
  };
  // Drop empty strings so the UI shows genuinely empty fields.
  (Object.keys(metadata) as (keyof PdfMetadata)[]).forEach((k) => {
    if (metadata[k] === '') delete metadata[k];
  });
  return {
    metadata,
    hasXmp: doc.catalog.has(PDFName.of('Metadata')),
    pageCount: doc.getPageCount(),
  };
}

export interface EditPdfMetadataOptions {
  title?: string;
  author?: string;
  subject?: string;
  /** Comma-separated keywords; empty clears the field. */
  keywords?: string;
}

/**
 * Change title / author / subject / keywords. An empty value clears
 * that field. The "last changed" date is set to now. Pages and all
 * other content are untouched. XMP, if present, is left as-is.
 */
export async function editPdfMetadata(pdf: Blob, options: EditPdfMetadataOptions): Promise<Blob> {
  const doc = await loadDoc(pdf);
  // Strip control characters (a pasted NUL/newline would be stored
  // raw in the Info dict and break some readers' display).
  const clean = (v: string): string =>
    v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  const set = (value: string | undefined, setter: (v: string) => void): void => {
    if (value !== undefined) setter(clean(value));
  };
  set(options.title, (v) => doc.setTitle(v));
  set(options.author, (v) => doc.setAuthor(v));
  set(options.subject, (v) => doc.setSubject(v));
  if (options.keywords !== undefined) {
    // pdf-lib reads keywords back space-joined, so accept commas
    // AND spaces as separators — otherwise re-saving an untouched
    // file would fuse "routine class 6" into one keyword. A
    // multi-word keyword therefore cannot be kept as one phrase;
    // the UI/guide say so. Duplicates are dropped.
    const words = [
      ...new Set(
        clean(options.keywords)
          .split(/[,;\s]+/)
          .map((w) => w.trim())
          .filter(Boolean),
      ),
    ];
    doc.setKeywords(words);
  }
  doc.setModificationDate(new Date());
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

export interface RemovePdfMetadataResult {
  blob: Blob;
  /** True when an XMP stream was removed from the catalog. */
  hadXmp: boolean;
  /** True when the Info dict had any field before removal. */
  hadInfo: boolean;
}

/**
 * Clear the standard document properties AND the document-level XMP
 * stream: title, author, subject, keywords, creator, producer,
 * dates. Dates are written as 1 Jan 1970 (the earliest the format
 * holds). Does NOT touch metadata inside photos, comments,
 * attachments or page content — the UI says so.
 */
export async function removePdfMetadata(pdf: Blob): Promise<RemovePdfMetadataResult> {
  const doc = await loadDoc(pdf);
  const { PDFName, PDFDict } = await import('pdf-lib');
  const hadXmp = doc.catalog.has(PDFName.of('Metadata'));
  const infoRef = doc.context.trailerInfo.Info;
  let hadInfo = false;
  if (infoRef) {
    const info = doc.context.lookup(infoRef);
    if (info instanceof PDFDict) {
      const keys = ['Title', 'Author', 'Subject', 'Keywords', 'Creator', 'Producer', 'CreationDate', 'ModDate'];
      hadInfo = keys.some((k) => info.has(PDFName.of(k)));
      keys.forEach((k) => info.delete(PDFName.of(k)));
    }
  }
  if (hadXmp) doc.catalog.delete(PDFName.of('Metadata'));
  // Dates: PDF apps expect a date value, so write the epoch, not a
  // broken entry. The Info entries above are already deleted; these
  // setters recreate only the two date entries with the epoch value.
  // (pdf-lib stamps Producer/Creator/dates at LOAD time only — save()
  // never re-stamps — so a plain save() keeps the removal intact.)
  doc.setCreationDate(PDF_METADATA_EPOCH);
  doc.setModificationDate(PDF_METADATA_EPOCH);
  const bytes = await doc.save();
  return {
    blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
    hadXmp,
    hadInfo,
  };
}
