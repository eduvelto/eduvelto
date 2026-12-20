// Eduvelto — PDF form flattening (5 Dec 2026, PDF batch slice 1).
//
// Shared flatten helper (spec §6): used by pdf-flattener now and by
// pdf-form-filler ("Save flattened") in a later slice. Engine:
// pdf-lib (dynamic import). `form.flatten()` first refreshes every
// field's appearance stream (so answers filled in other tools render)
// then draws each widget appearance onto its page and removes the
// field. Fields only — sticky notes / highlights are left as they
// are. One-way: the caller must tell the user to keep the fillable
// original.
//
// Known pdf-lib behaviour: a certificate-based digital signature
// already on the file becomes INVALID after flattening (the file
// changed) — the caller warns before running when a signature field
// is present. A drawn signature (pdf-signer) is already page content
// and is unaffected.

export interface FlattenPdfResult {
  blob: Blob;
  /** Total fillable fields found (before flattening). */
  fieldCount: number;
  /** Fields that were flattened (same as fieldCount; 0 = re-save only). */
  flattenedCount: number;
  /** True when a signature field was present (warning owed). */
  hadSignatureField: boolean;
  pageCount: number;
}

export interface PdfFormPeek {
  fieldCount: number;
  hadSignatureField: boolean;
  pageCount: number;
}

/**
 * Look at a form without changing it: how many fillable fields it
 * has and whether a signature field is present. The UI calls this
 * on file pick so it can warn about a signature BEFORE flattening
 * (flattening invalidates a certificate-based signature).
 */
export async function peekPdfForm(pdf: Blob): Promise<PdfFormPeek> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('A non-empty PDF file is required');
  }
  const { PDFDocument, PDFSignature } = await import('pdf-lib');
  let doc: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    doc = await PDFDocument.load(await pdf.arrayBuffer());
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or password-protected');
  }
  const fields = doc.getForm().getFields();
  return {
    fieldCount: fields.length,
    hadSignatureField: fields.some((f) => f instanceof PDFSignature),
    pageCount: doc.getPageCount(),
  };
}

/**
 * Bake filled-in form answers into the pages and remove the fields.
 * A file with no fields is simply re-saved (flattenedCount 0).
 *
 * @throws on empty/non-PDF input or password-protected files.
 */
export async function flattenPdfForm(pdf: Blob): Promise<FlattenPdfResult> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('A non-empty PDF file is required');
  }
  const { PDFDocument, PDFSignature, PDFTextField, PDFDropdown, PDFOptionList, PDFRadioGroup } =
    await import('pdf-lib');
  let doc: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    doc = await PDFDocument.load(await pdf.arrayBuffer());
  } catch {
    throw new Error('Could not read this file as a PDF — it may be corrupt or password-protected');
  }
  const form = doc.getForm();
  const fields = form.getFields();
  const hadSignatureField = fields.some((f) => f instanceof PDFSignature);
  const fieldCount = fields.length;
  let bytes: Uint8Array;
  // pdf-lib silently drops answers it cannot encode in the
  // standard form font (e.g. Bangla) instead of throwing — the
  // flattened file then reports success with the answer gone
  // (Batch 67A). Refuse up front with the friendly error below.
  const { latinSafeText } = await import('./pdfPageOps');
  for (const field of fields) {
    const values =
      field instanceof PDFTextField
        ? [field.getText() ?? '']
        : field instanceof PDFDropdown || field instanceof PDFOptionList
          ? field.getSelected()
          : field instanceof PDFRadioGroup
            ? [field.getSelected() ?? '']
            : [];
    if (values.some((v) => latinSafeText(v) !== v)) {
      throw new Error(
        'Could not flatten this form — the answers may use characters that cannot be baked into the page; keep the fillable original',
      );
    }
  }
  try {
    if (fieldCount > 0) {
      form.flatten();
    }
    bytes = await doc.save();
  } catch {
    // e.g. answers in characters the form font cannot bake in. Never
    // leak the raw pdf-lib message or claim a partial success.
    throw new Error(
      'Could not flatten this form — the answers may use characters that cannot be baked into the page; keep the fillable original',
    );
  }
  return {
    blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
    fieldCount,
    flattenedCount: fieldCount,
    hadSignatureField,
    pageCount: doc.getPageCount(),
  };
}
