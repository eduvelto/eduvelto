// Eduvelto — Fill PDF Forms (PDF batch, final edit quintet, 6 Dec 2026).
//
// Finds the fillable (AcroForm) fields in a PDF, shows a matching
// control for each, writes answers back. Two saves (spec §2.16):
// "Save filled" (fields stay editable) and "Save flattened" (answers
// baked into the page, fields removed — one-way; the flattening is
// the shared helper behaviour from pdfFlattener.ts, applied here to
// the filled document so the answers survive the flatten).
//
// Engine: pdf-lib (dynamic import) — getForm(), getTextField /
// getCheckBox / getRadioGroup / getDropdown / getOptionList.
// Filled text uses a plain standard font (Latin letters only —
// non-Latin characters are replaced with '?' via latinSafeText, and
// the caller is told which fields were affected). Signature fields
// are shown but not signable here (point to pdf-signer). A form with
// no fillable fields (scanned/flat form, or older XFA-style forms)
// is reported, not silently saved empty.

import { latinSafeText } from './pdfPageOps';
import type { PDFDict as PDFDictType, PDFField } from 'pdf-lib';

export type FormFieldType =
  | 'text'
  | 'checkbox'
  | 'radio'
  | 'dropdown'
  | 'optionList'
  | 'button'
  | 'signature'
  | 'unknown';

export interface PdfFormFieldInfo {
  /** Full field name as stored in the PDF. */
  name: string;
  type: FormFieldType;
  readOnly: boolean;
  /** Current text value (text fields). */
  value?: string;
  /** Current state (checkboxes). */
  checked?: boolean;
  /** Current choice (radio / dropdown / option list). */
  selected?: string;
  /** Available choices (radio / dropdown / option list). */
  options?: string[];
  /** Text field with more than one line. */
  multiline?: boolean;
  /** Option list allows several choices (only one is saved here). */
  multiSelect?: boolean;
}

export interface PdfFormInfo {
  fields: PdfFormFieldInfo[];
  /** Fillable fields (everything except buttons / signatures / unknown). */
  editableCount: number;
  /** Fields that already hold an answer. */
  answeredCount: number;
  hadSignatureField: boolean;
  pageCount: number;
}

export type FillValue = string | boolean;

export interface FillPdfFormResult {
  blob: Blob;
  fieldCount: number;
  /** Fields that received a new value in this run. */
  filledCount: number;
  /** Field names whose text lost non-Latin characters ('?' instead). */
  sanitizedFields: string[];
  flattened: boolean;
  /** Signature / unknown fields removed before flattening (pdf-lib
   *  cannot draw their appearances — flattening them throws). */
  droppedFields: string[];
  pageCount: number;
}

type PdfLib = typeof import('pdf-lib');
type PdfDoc = Awaited<ReturnType<PdfLib['PDFDocument']['create']>>;

async function loadForm(pdf: Blob): Promise<{ doc: PdfDoc; pdfLib: PdfLib }> {
  if (!(pdf instanceof Blob) || pdf.size === 0) {
    throw new Error('A non-empty PDF file is required');
  }
  const pdfLib = await import('pdf-lib');
  let doc: PdfDoc;
  try {
    doc = await pdfLib.PDFDocument.load(await pdf.arrayBuffer());
  } catch {
    throw new Error(
      'Could not read this file as a PDF — it may be corrupt, not a PDF, or password-protected',
    );
  }
  return { doc, pdfLib };
}

function describeField(field: PDFField, pdfLib: PdfLib): PdfFormFieldInfo {
  const name = field.getName();
  const readOnly = field.isReadOnly();
  if (field instanceof pdfLib.PDFTextField) {
    const value = field.getText() ?? '';
    return {
      name,
      type: 'text',
      readOnly,
      value,
      multiline: field.isMultiline(),
    };
  }
  if (field instanceof pdfLib.PDFCheckBox) {
    return { name, type: 'checkbox', readOnly, checked: field.isChecked() };
  }
  if (field instanceof pdfLib.PDFRadioGroup) {
    return {
      name,
      type: 'radio',
      readOnly,
      options: field.getOptions(),
      selected: field.getSelected() ?? '',
    };
  }
  if (field instanceof pdfLib.PDFDropdown) {
    // getSelected() returns string[] — the UI edits one choice.
    const selected = field.getSelected();
    return {
      name,
      type: 'dropdown',
      readOnly,
      options: field.getOptions(),
      selected: selected[0] ?? '',
    };
  }
  if (field instanceof pdfLib.PDFOptionList) {
    const selected = field.getSelected();
    return {
      name,
      type: 'optionList',
      readOnly,
      options: field.getOptions(),
      selected: selected[0] ?? '',
      multiSelect: field.isMultiselect(),
    };
  }
  if (field instanceof pdfLib.PDFSignature) {
    return { name, type: 'signature', readOnly };
  }
  if (field instanceof pdfLib.PDFButton) {
    return { name, type: 'button', readOnly };
  }
  return { name, type: 'unknown', readOnly };
}

function isEditable(info: PdfFormFieldInfo): boolean {
  return (
    !info.readOnly &&
    (info.type === 'text' ||
      info.type === 'checkbox' ||
      info.type === 'radio' ||
      info.type === 'dropdown' ||
      info.type === 'optionList')
  );
}

function isAnswered(info: PdfFormFieldInfo): boolean {
  if (info.type === 'text') return (info.value ?? '').trim() !== '';
  if (info.type === 'checkbox') return info.checked === true;
  return (info.selected ?? '') !== '';
}

/**
 * List the form fields of a PDF without changing it. A file with no
 * fillable fields returns an empty list — the caller explains why
 * (scanned/flat form, or an older XFA-style form).
 */
export async function readPdfForm(pdf: Blob): Promise<PdfFormInfo> {
  const { doc, pdfLib } = await loadForm(pdf);
  const fields = doc.getForm().getFields().map((f) => describeField(f, pdfLib));
  return {
    fields,
    editableCount: fields.filter(isEditable).length,
    answeredCount: fields.filter((f) => isEditable(f) && isAnswered(f)).length,
    hadSignatureField: fields.some((f) => f.type === 'signature'),
    pageCount: doc.getPageCount(),
  };
}

/**
 * Fill the given fields and save. `values` maps field name to a new
 * value (text / choice string, or true/false for checkboxes). Fields
 * not listed keep their current value. With `flatten: true` the
 * answers are baked into the pages and the fields removed (one-way).
 *
 * @throws on empty/non-PDF input, password-protected files, unknown
 *   field names, or a choice that is not one of the field's options.
 */
export async function fillPdfForm(
  pdf: Blob,
  values: Record<string, FillValue>,
  options?: { flatten?: boolean },
): Promise<FillPdfFormResult> {
  if (!values || Object.keys(values).length === 0) {
    throw new Error('Fill at least one field before saving');
  }
  const { doc, pdfLib } = await loadForm(pdf);
  const form = doc.getForm();
  const fields = form.getFields();
  const byName = new Map(fields.map((f) => [f.getName(), f]));
  const sanitizedFields: string[] = [];
  let filledCount = 0;

  for (const [name, value] of Object.entries(values)) {
    const field = byName.get(name);
    if (!field) throw new Error(`No field named "${name}" in this PDF`);
    if (field.isReadOnly()) {
      // The UI sends every field back, read-only ones included.
      // Unchanged read-only values are skipped; a changed one is refused.
      const info = describeField(field, pdfLib);
      const current =
        info.type === 'checkbox' ? (info.checked ?? false) : (info.selected ?? info.value ?? '');
      if (current === value) continue;
      throw new Error(`Field "${name}" is read-only`);
    }
    if (field instanceof pdfLib.PDFTextField) {
      if (typeof value !== 'string') {
        throw new Error(`Field "${name}" needs text, got a non-text value`);
      }
      const safe = latinSafeText(value);
      if (safe !== value) sanitizedFields.push(name);
      const maxLength = field.getMaxLength();
      if (maxLength !== undefined && maxLength > 0 && safe.length > maxLength) {
        throw new Error(
          `Field "${name}" holds at most ${maxLength} characters — shorten the answer`,
        );
      }
      field.setText(safe);
      filledCount += 1;
    } else if (field instanceof pdfLib.PDFCheckBox) {
      if (typeof value !== 'boolean') {
        throw new Error(`Field "${name}" needs true or false, got "${value}"`);
      }
      if (value) field.check();
      else field.uncheck();
      filledCount += 1;
    } else if (field instanceof pdfLib.PDFRadioGroup) {
      if (typeof value !== 'string') {
        throw new Error(`Field "${name}" needs one of its choices, got a non-text value`);
      }
      if (value === '') {
        // Clear the group (no selection).
        field.clear();
      } else {
        if (!field.getOptions().includes(value)) {
          throw new Error(`"${value}" is not a choice of field "${name}"`);
        }
        field.select(value);
      }
      filledCount += 1;
    } else if (field instanceof pdfLib.PDFDropdown) {
      if (typeof value !== 'string') {
        throw new Error(`Field "${name}" needs one of its choices, got a non-text value`);
      }
      if (value === '') {
        field.clear();
      } else {
        if (!field.getOptions().includes(value)) {
          throw new Error(`"${value}" is not a choice of field "${name}"`);
        }
        field.select(value);
      }
      filledCount += 1;
    } else if (field instanceof pdfLib.PDFOptionList) {
      if (typeof value !== 'string') {
        throw new Error(`Field "${name}" needs one of its choices, got a non-text value`);
      }
      if (value === '') {
        field.clear();
      } else {
        if (!field.getOptions().includes(value)) {
          throw new Error(`"${value}" is not a choice of field "${name}"`);
        }
        // Multi-select lists save one choice only (spec §2.16).
        field.select(value);
      }
      filledCount += 1;
    } else if (field instanceof pdfLib.PDFSignature) {
      throw new Error(
        `Field "${name}" is a signature field — sign it with pdf-signer, not here`,
      );
    } else {
      throw new Error(`Field "${name}" cannot be filled here (type not supported)`);
    }
  }

  // Refresh appearances so every viewer shows the new answers.
  try {
    form.updateFieldAppearances();
  } catch {
    throw new Error(
      'Could not draw the answers into this form — a field may hold characters the form font cannot write',
    );
  }
  const flatten = options?.flatten ?? false;
  const droppedFields: string[] = [];
  if (flatten && fields.length > 0) {
    // pdf-lib cannot draw appearances for signature fields (and
    // unknown field types) — flattening them throws, and even the
    // public removeField() reads the widget appearance, which
    // signature fields do not have. So they are removed at the dict
    // level instead: widget annotations off the pages, then the field
    // ref out of the AcroForm. They hold no fillable answer, so
    // nothing the user typed is lost; the caller tells the user.
    // Buttons flatten fine and are kept.
    for (const field of [...form.getFields()]) {
      const keep =
        field instanceof pdfLib.PDFTextField ||
        field instanceof pdfLib.PDFCheckBox ||
        field instanceof pdfLib.PDFRadioGroup ||
        field instanceof pdfLib.PDFDropdown ||
        field instanceof pdfLib.PDFOptionList ||
        field instanceof pdfLib.PDFButton;
      if (keep) continue;
      droppedFields.push(field.getName());
      const widgetDicts = new Set(field.acroField.getWidgets().map((w) => w.dict));
      for (const page of doc.getPages()) {
        const annots = page.node.Annots();
        if (!annots) continue;
        for (let i = annots.size() - 1; i >= 0; i--) {
          const entry = annots.lookup(i);
          if (entry && widgetDicts.has(entry as PDFDictType)) annots.remove(i);
        }
      }
      form.acroForm.removeField(field.acroField);
    }
    try {
      form.flatten();
    } catch {
      throw new Error('Could not flatten this form — try saving it filled instead');
    }
  }
  let bytes: Uint8Array;
  try {
    bytes = await doc.save();
  } catch {
    throw new Error('Could not save this form — the file may be damaged');
  }
  return {
    blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
    fieldCount: fields.length,
    filledCount,
    sanitizedFields,
    flattened: flatten,
    droppedFields,
    pageCount: doc.getPageCount(),
  };
}
