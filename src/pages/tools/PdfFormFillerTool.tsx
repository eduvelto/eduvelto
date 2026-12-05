// Eduvelto — Fill PDF Forms tool UI (6 Dec 2026, PDF batch final edit quintet).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: readPdfForm() / fillPdfForm() in src/lib/tools/pdfFormFiller.ts
// (pdf-lib AcroForm API). Two saves: "Save filled" (fields stay
// editable) and "Save flattened" (answers baked into the page —
// one-way; keep the fillable original). Signature fields are shown
// but not signable here (point to pdf-signer). A form with no
// fillable fields (scanned/flat form, or an older XFA-style form)
// gets a clear message, not a silent empty save.
// 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties, type ReactNode } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import {
  readPdfForm,
  fillPdfForm,
  type FillValue,
  type PdfFormFieldInfo,
  type PdfFormInfo,
} from '../../lib/tools/pdfFormFiller';
import { downloadBlob, pdfOutputName } from '../../lib/tools/pdfSample';
import { latinSafeText } from '../../lib/tools/pdfPageOps';

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
};

const fieldCardStyle: CSSProperties = {
  marginTop: 10,
  padding: '12px 12px',
  borderRadius: 12,
  border: '1px solid var(--line)',
  background: '#ffffff',
};

const badgeStyle: CSSProperties = {
  display: 'inline-block',
  padding: '2px 8px',
  borderRadius: 20,
  background: '#f4f1e9',
  color: '#0a3d2c',
  fontSize: 12,
  fontWeight: 700,
};

const secondaryButtonStyle: CSSProperties = {
  width: '100%',
  minHeight: 48,
  marginTop: 8,
  padding: '0 18px',
  borderRadius: 10,
  border: '1px solid #d9a441',
  background: '#ffffff',
  color: '#0a3d2c',
  fontSize: 16,
  fontWeight: 700,
  cursor: 'pointer',
};

const TYPE_LABELS: Record<string, { bn: string; en: string }> = {
  text: { bn: 'লেখা', en: 'Text' },
  checkbox: { bn: 'টিক চিহ্ন', en: 'Checkbox' },
  radio: { bn: 'একটি বাছুন', en: 'Radio group' },
  dropdown: { bn: 'তালিকা', en: 'Dropdown' },
  optionList: { bn: 'তালিকা', en: 'Option list' },
  button: { bn: 'বোতাম', en: 'Button' },
  signature: { bn: 'স্বাক্ষর', en: 'Signature' },
  unknown: { bn: 'অন্যান্য', en: 'Other' },
};

/** Small in-browser sample form: name, city, newsletter, colour. */
async function makeSampleForm(): Promise<File> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  page.drawText('Sample application form', { x: 50, y: 780, size: 20, font, color: rgb(0, 0, 0) });
  page.drawText('Full name:', { x: 50, y: 740, size: 12, font, color: rgb(0, 0, 0) });
  page.drawText('City:', { x: 50, y: 690, size: 12, font, color: rgb(0, 0, 0) });
  page.drawText('Favourite colour:', { x: 50, y: 640, size: 12, font, color: rgb(0, 0, 0) });
  const form = doc.getForm();
  const name = form.createTextField('full-name');
  name.addToPage(page, { x: 50, y: 700, width: 300, height: 24 });
  const city = form.createDropdown('city');
  city.addOptions(['Dhaka', 'Chittagong', 'Sylhet']);
  city.addToPage(page, { x: 50, y: 660, width: 200, height: 24 });
  const colour = form.createRadioGroup('colour');
  colour.addOptionToPage('Red', page, { x: 50, y: 610, width: 20, height: 20 });
  colour.addOptionToPage('Blue', page, { x: 120, y: 610, width: 20, height: 20 });
  const news = form.createCheckBox('newsletter');
  news.addToPage(page, { x: 50, y: 570, width: 20, height: 20 });
  page.drawText('Send me the newsletter', { x: 80, y: 574, size: 12, font, color: rgb(0, 0, 0) });
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'eduvelto-sample-form.pdf', { type: 'application/pdf' });
}

function initialValues(info: PdfFormInfo): Record<string, FillValue> {
  const values: Record<string, FillValue> = {};
  for (const f of info.fields) {
    if (f.type === 'text') values[f.name] = f.value ?? '';
    if (f.type === 'checkbox') values[f.name] = f.checked ?? false;
    if (f.type === 'radio' || f.type === 'dropdown' || f.type === 'optionList') {
      values[f.name] = f.selected ?? '';
    }
  }
  return values;
}

function answeredCount(values: Record<string, FillValue>): number {
  return Object.values(values).filter((v) =>
    typeof v === 'boolean' ? v : v.trim() !== '',
  ).length;
}

export function PdfFormFillerTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [formInfo, setFormInfo] = useState<PdfFormInfo | null>(null);
  const [reading, setReading] = useState(false);
  const [values, setValues] = useState<Record<string, FillValue>>({});
  const [busy, setBusy] = useState(false);
  const [busyFlatten, setBusyFlatten] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultKind, setResultKind] = useState<'filled' | 'flattened' | null>(null);
  const [resultNotes, setResultNotes] = useState<string[]>([]);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResultBlob(null);
    setResultKind(null);
    setResultNotes([]);
  }

  async function loadForm(selected: File): Promise<void> {
    setReading(true);
    try {
      const info = await readPdfForm(selected);
      setFormInfo(info);
      setValues(initialValues(info));
      if (info.fields.length === 0) {
        setError(
          t({
            bn: 'এই PDF-এ পূরণ করার মতো কোনো ঘর নেই — এটি স্ক্যান করা ফর্ম, অথবা পুরোনো ধরনের (XFA) ফর্ম হতে পারে। যেকোনো জায়গায় লিখতে PDF এডিটর ব্যবহার করুন।',
            en: 'This PDF has no fillable fields — it may be a scanned form or an older (XFA-style) form. Use the PDF editor to type anywhere instead.',
          }),
        );
      }
    } catch {
      setFormInfo(null);
      setError(t({ bn: 'ফর্মটি পড়া যায়নি — ফাইলটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the form — check the file is a valid PDF. If it is password-protected, unlock it first.' }));
    } finally {
      setReading(false);
    }
  }

  async function handleFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    clearResults();
    setFormInfo(null);
    if (selected.size > 50 * 1024 * 1024) {
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      setFile(selected);
      setPageCount(pages);
      await loadForm(selected);
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  async function makeSample(): Promise<void> {
    clearResults();
    setFormInfo(null);
    try {
      const sample = await makeSampleForm();
      setFile(sample);
      setPageCount(1);
      await loadForm(sample);
      setDone(t({ bn: 'নমুনা ফর্ম তৈরি হয়েছে — ঘরগুলো পূরণ করে সংরক্ষণ করে দেখুন।', en: 'Sample form created — fill in the fields and try saving it.' }));
    } catch {
      setError(t({ bn: 'নমুনা ফর্ম বানানো যায়নি।', en: 'Could not create the sample form.' }));
    }
  }

  function removeFiles(): void {
    setFile(null);
    setPageCount(0);
    setFormInfo(null);
    setValues({});
    clearResults();
  }

  async function handleSave(flatten: boolean): Promise<void> {
    if (!file || !formInfo) return;
    clearResults();
    if (flatten) setBusyFlatten(true);
    else setBusy(true);
    try {
      const result = await fillPdfForm(file, values, { flatten });
      setResultBlob(result.blob);
      setResultKind(flatten ? 'flattened' : 'filled');
      const notes: string[] = [];
      if (result.sanitizedFields.length > 0) {
        notes.push(
          t({
            bn: `এই ঘরগুলোতে বাংলা/অন্য ভাষার অক্ষর ছিল বলে '?' হয়ে গেছে: ${result.sanitizedFields.join(', ')} — ফর্মের অক্ষর শুধু ল্যাটিন অক্ষর লিখতে পারে।`,
            en: `These fields held non-Latin characters, so they became '?': ${result.sanitizedFields.join(', ')} — the form font can only write Latin letters.`,
          }),
        );
      }
      if (result.droppedFields.length > 0) {
        notes.push(
          t({
            bn: `ফ্ল্যাট করার সময় এই ঘরগুলো সরানো হয়েছে (এগুলো ফ্ল্যাট করা যায় না): ${result.droppedFields.join(', ')}।`,
            en: `These fields were removed while flattening (they cannot be flattened): ${result.droppedFields.join(', ')}.`,
          }),
        );
      }
      if (flatten) {
        notes.push(
          t({
            bn: 'উত্তরগুলো এখন পাতায় বসে গেছে — ঘরগুলো আর বদলানো যাবে না। পূরণ করার মতো আসল ফাইলটি আলাদা করে রেখে দিন।',
            en: 'The answers are now baked into the pages — the fields can no longer be changed. Keep the fillable original separately.',
          }),
        );
      }
      setResultNotes(notes);
      setDone(
        t({
          bn: `${result.filledCount} ঘরে উত্তর লেখা হয়েছে — ${result.fieldCount} ঘরের মধ্যে। নিচে বিনামূল্যে ডাউনলোড করুন।`,
          en: `${result.filledCount} of ${result.fieldCount} field(s) filled. Download it free below.`,
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'ফর্মটি সংরক্ষণ করা যায়নি — ফাইলটি সঠিক PDF কি না দেখুন।', en: 'Could not save the form — check the file is a valid PDF.' }));
    } finally {
      setBusy(false);
      setBusyFlatten(false);
    }
  }

  const editableCount = formInfo?.editableCount ?? 0;
  const answered = answeredCount(values);

  function renderField(field: PdfFormFieldInfo): ReactNode {
    const label = TYPE_LABELS[field.type] ?? TYPE_LABELS.unknown;
    const disabled = field.readOnly || field.type === 'button' || field.type === 'signature' || field.type === 'unknown';
    return (
      <div key={field.name} style={fieldCardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
          <strong style={{ fontSize: 15, color: '#0a3d2c', wordBreak: 'break-all' }}>{field.name}</strong>
          <span style={badgeStyle}>{t(label)}</span>
        </div>
        {field.type === 'text' ? (
          field.multiline ? (
            <textarea
              style={{ ...inputStyle, minHeight: 72, marginTop: 8, resize: 'vertical' }}
              value={(values[field.name] as string) ?? ''}
              disabled={field.readOnly}
              onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
              aria-label={field.name}
            />
          ) : (
            <input
              style={{ ...inputStyle, marginTop: 8 }}
              type="text"
              value={(values[field.name] as string) ?? ''}
              disabled={field.readOnly}
              onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
              aria-label={field.name}
            />
          )
        ) : null}
        {field.type === 'checkbox' ? (
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8, fontSize: 15, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={(values[field.name] as boolean) ?? false}
              disabled={field.readOnly}
              onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.checked }))}
              style={{ accentColor: '#0a3d2c', width: 18, height: 18 }}
            />
            {t({ bn: 'টিক দিন', en: 'Tick this box' })}
          </label>
        ) : null}
        {field.type === 'radio' ? (
          <div style={{ marginTop: 8 }}>
            {(field.options ?? []).map((option) => (
              <label key={option} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '4px 0', fontSize: 15, cursor: 'pointer' }}>
                <input
                  type="radio"
                  name={`radio-${field.name}`}
                  value={option}
                  checked={(values[field.name] as string) === option}
                  disabled={field.readOnly}
                  onChange={() => setValues((v) => ({ ...v, [field.name]: option }))}
                  style={{ accentColor: '#0a3d2c' }}
                />
                {option}
              </label>
            ))}
            <button
              type="button"
              style={{ minHeight: 36, marginTop: 4, padding: '0 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }}
              disabled={field.readOnly || (values[field.name] as string) === ''}
              onClick={() => setValues((v) => ({ ...v, [field.name]: '' }))}
            >
              {t({ bn: 'মুছে ফেলুন', en: 'Clear' })}
            </button>
          </div>
        ) : null}
        {field.type === 'dropdown' || field.type === 'optionList' ? (
          <select
            style={{ ...inputStyle, marginTop: 8 }}
            value={(values[field.name] as string) ?? ''}
            disabled={field.readOnly}
            onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
            aria-label={field.name}
          >
            <option value="">{t({ bn: '— বাছুন —', en: '— Choose —' })}</option>
            {(field.options ?? []).map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        ) : null}
        {field.type === 'optionList' && field.multiSelect ? (
          <p style={noteStyle}>{t({ bn: 'এই তালিকায় একাধিক বাছাই করা যায়, তবে এখানে একটি মাত্র উত্তর সংরক্ষণ হয়।', en: 'This list allows several choices, but only one answer is saved here.' })}</p>
        ) : null}
        {field.readOnly ? (
          <p style={noteStyle}>{t({ bn: 'এই ঘরটি শুধু পড়ার জন্য — বদলানো যায় না।', en: 'This field is read-only — it cannot be changed.' })}</p>
        ) : null}
        {field.type === 'signature' ? (
          <p style={noteStyle}>{t({ bn: 'স্বাক্ষরের ঘর এখানে সই করা যায় না — স্বাক্ষর টুল (PDF সাইনার) ব্যবহার করুন।', en: 'A signature field cannot be signed here — use the sign tool (PDF signer).' })}</p>
        ) : null}
        {field.type === 'button' ? (
          <p style={noteStyle}>{t({ bn: 'এটি একটি বোতাম — এতে উত্তর লেখা যায় না।', en: 'This is a button — no answer can be written in it.' })}</p>
        ) : null}
        {field.type === 'text' && latinSafeText((values[field.name] as string) ?? '') !== ((values[field.name] as string) ?? '') ? (
          <p style={{ ...noteStyle, color: '#8a6d1b' }}>{t({ bn: 'সতর্কতা: বাংলা বা অন্য ভাষার অক্ষর সংরক্ষণের সময় ? হয়ে যাবে — ফর্মের অক্ষর শুধু ল্যাটিন অক্ষর লিখতে পারে।', en: 'Note: Bangla or other non-Latin letters will become ? when saved — the form font can only write Latin letters.' })}</p>
        ) : null}
        {disabled && field.type !== 'signature' && field.type !== 'button' && !field.readOnly ? (
          <p style={noteStyle}>{t({ bn: 'এই ধরনের ঘর এখানে পূরণ করা যায় না।', en: 'This kind of field cannot be filled here.' })}</p>
        ) : null}
      </div>
    );
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="PDF ফর্ম পূরণ করুন" titleEn="Fill PDF Forms" descBn="পূরণ করার মতো ফর্মের প্রতিটি ঘরে উত্তর লিখুন — তারপর ঘরগুলো চালু রেখে বা পাতায় বসিয়ে সংরক্ষণ করুন।" descEn="Write answers into every field of a fillable form — then save it with the fields still editable, or baked into the pages." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleSave(false)}
        runDisabled={!file || !formInfo || editableCount === 0}
        busy={busy || busyFlatten}
        runLabelBn="পূরণ করা সংরক্ষণ করুন"
        runLabelEn="Save filled"
        busyLabelBn="সংরক্ষণ হচ্ছে…"
        busyLabelEn="Saving…"
        noteBn="ফর্মের লেখা সাধারণ অক্ষরে বসে — আসল ফর্মের অক্ষরের চেয়ে দেখতে একটু আলাদা হতে পারে।"
        noteEn="Filled text uses a plain standard font — it may look slightly different from the form's own font."
        dropZone={
          <PdfBatchDropZone
            inputId="pdf-form-file"
            labelBn="ফর্মের PDF এখানে ছাড়ুন"
            labelEn="Drop your form PDF here"
            hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB। ফাইল আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।"
            hintEn="Or click to choose a file — at most 50 MB. The file stays on your device; nothing is uploaded."
            onFiles={(files) => void handleFiles(files)}
            below={
              <>
                <ButtonRow>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                    {t({ bn: 'নমুনা ফর্ম দিয়ে চেষ্টা করুন', en: 'Try with a sample form' })}
                  </button>
                </ButtonRow>
                {file && pageCount > 0 ? (
                  <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name} — ${pageCount} পাতা।`, en: `File: ${file.name} — ${pageCount} page(s).` })}</p>
                ) : null}
                {reading ? <p style={noteStyle} role="status">{t({ bn: 'ঘরগুলো পড়া হচ্ছে…', en: 'Reading fields…' })}</p> : null}
                {formInfo && formInfo.fields.length > 0 ? (
                  <div>
                    <p style={noteStyle}>
                      {t({
                        bn: `${formInfo.editableCount} ঘর পূরণ করা যাবে — ${answered} ঘরে উত্তর আছে।`,
                        en: `${formInfo.editableCount} field(s) can be filled — ${answered} already have an answer.`,
                      })}
                    </p>
                    {formInfo.hadSignatureField ? (
                      <p style={noteStyle}>{t({ bn: 'এই ফর্মে স্বাক্ষরের ঘর আছে — সেটি এখানে সই করা যাবে না, স্বাক্ষর টুল ব্যবহার করুন।', en: 'This form has a signature field — it cannot be signed here; use the sign tool.' })}</p>
                    ) : null}
                    {formInfo.fields.map(renderField)}
                  </div>
                ) : null}
              </>
            }
          />
        }
        options={
          <>
            <p style={{ margin: '0 0 10px', fontSize: 15, lineHeight: 1.7 }}>
              {t({
                bn: 'বামে ফর্মের প্রতিটি ঘর দেখা যাবে — নাম অনুযায়ী উত্তর লিখুন। দুইভাবে সংরক্ষণ করা যায়:',
                en: 'Every field of the form appears on the left — write your answers by name. There are two ways to save:',
              })}
            </p>
            <ul style={{ margin: '0 0 10px', paddingLeft: 22, fontSize: 15, lineHeight: 1.9, color: 'var(--heading)' }}>
              <li>{t({ bn: 'পূরণ করা সংরক্ষণ — ঘরগুলো চালু থাকে, পরে আবার বদলানো যায়।', en: 'Save filled — the fields stay editable, so answers can be changed later.' })}</li>
              <li>{t({ bn: 'ফ্ল্যাট করে সংরক্ষণ — উত্তরগুলো পাতায় বসে যায়, ঘরগুলো আর থাকে না (একমুখী)।', en: 'Save flattened — the answers are baked into the pages and the fields are gone (one-way).' })}</li>
            </ul>
            <button
              type="button"
              style={{ ...secondaryButtonStyle, opacity: !file || !formInfo || editableCount === 0 || busy || busyFlatten ? 0.55 : 1 }}
              disabled={!file || !formInfo || editableCount === 0 || busy || busyFlatten}
              onClick={() => void handleSave(true)}
            >
              {busyFlatten
                ? t({ bn: 'ফ্ল্যাট করা হচ্ছে…', en: 'Flattening…' })
                : t({ bn: 'ফ্ল্যাট করে সংরক্ষণ করুন', en: 'Save flattened' })}
            </button>
            <p style={noteStyle}>
              {t({ bn: 'ফ্ল্যাট করা একমুখী — পূরণ করার মতো আসল ফাইলটি আলাদা করে রেখে দিন।', en: 'Flattening is one-way — keep the fillable original separately.' })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {resultNotes.map((note, i) => (
              <p key={i} style={{ margin: '8px 0 0', fontSize: 14 }}>{note}</p>
            ))}
          </div>
        ) : null}
        {done && resultBlob && file && resultKind ? (
          <div style={{ marginTop: 12 }}>
            <RewardedAdButton
              lang={lang}
              onFreeDownload={() =>
                downloadBlob(
                  pdfOutputName(file.name, resultKind === 'flattened' ? 'flattened' : 'filled'),
                  resultBlob,
                )
              }
            />
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'ফর্মের PDF ফাইলটি ছাড়ুন বা বেছে নিন — ঘরগুলো পড়া হবে।', en: 'Drop the form PDF or choose it — the fields will be read.' })}</li>
          <li>{t({ bn: 'প্রতিটি ঘরে নাম অনুযায়ী উত্তর লিখুন — লেখা, টিক চিহ্ন, তালিকা থেকে বাছাই।', en: 'Write each answer by field name — text, tick boxes, choices from lists.' })}</li>
          <li>{t({ bn: 'সংরক্ষণ করুন — ঘর চালু রেখে, অথবা ফ্ল্যাট করে পাতায় বসিয়ে। তারপর ডাউনলোড করুন।', en: 'Save it — with the fields still editable, or flattened into the pages. Then download.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'পূরণ করার মতো (অ্যাক্রোফর্ম) ফর্মের ঘরগুলো খুঁজে প্রতিটি ঘরের ধরন অনুযায়ী লেখার জায়গা দেয় — এক লাইনের লেখা, একাধিক লাইনের লেখা, টিক চিহ্ন, একটি-বাছাই দল, তালিকা ও অপশন তালিকা। শুধু পড়ার ঘর ও বোতাম দেখানো হয়, বদলানো যায় না। পূরণ করা লেখা সাধারণ অক্ষরে বসে, তাই ফর্মের নিজের অক্ষরের চেয়ে দেখতে একটু আলাদা হতে পারে — ফ্ল্যাট করলে চেহারা ঠিক হয়ে যায়। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Finds the fields of a fillable (AcroForm) form and gives a matching control for each — single-line text, multi-line text, checkboxes, radio groups, dropdowns and option lists. Read-only fields and buttons are shown but cannot be changed. Filled text uses a plain standard font, so it may look slightly different from the form’s own font — flattening fixes the look. Your original file stays unchanged.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোনো ঘর না পেলে কী হবে?', en: 'What if no fields are found?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'তখন ফর্মটি স্ক্যান করা, অথবা পুরোনো ধরনের (XFA) সরকারি ফর্ম হতে পারে — এতে পূরণ করার মতো ঘর নেই। যেকোনো জায়গায় লিখতে PDF এডিটর ব্যবহার করুন।', en: 'Then the form is probably scanned, or an older (XFA-style) government form — it has no fillable fields. Use the PDF editor to type anywhere instead.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পাসওয়ার্ড দেওয়া ফর্ম কি পূরণ করা যায়?', en: 'Can a password-protected form be filled?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — তালাবদ্ধ ফাইলে লিখলে ভাঙা ফাইল তৈরি হতে পারে। আগে আনলক টুল দিয়ে পাসওয়ার্ড খুলে নিন।', en: 'No — writing into a locked file could produce a broken document. Unlock it first with the unlock tool.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ফ্ল্যাট করা মানে কী?', en: 'What does flattening mean?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'উত্তরগুলো পাতায় স্থায়ীভাবে বসে যায় আর ঘরগুলো মুছে যায় — পরে আর বদলানো যায় না, তবে সব পাঠক একইভাবে দেখতে পায়। তাই পূরণ করার মতো আসল ফাইলটি রেখে দিন।', en: 'The answers are baked into the pages permanently and the fields are removed — they can no longer be changed, but every reader sees them the same way. So keep the fillable original.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'স্বাক্ষরের ঘর এখানে সই করা যায়?', en: 'Can a signature field be signed here?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — স্বাক্ষরের ঘর দেখানো হয়, কিন্তু সই করা যায় না। সই করতে স্বাক্ষর টুল (PDF সাইনার) ব্যবহার করুন।', en: 'No — signature fields are shown but cannot be signed here. Use the sign tool (PDF signer) to sign.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'একাধিক বাছাইয়ের তালিকায় কি একাধিক উত্তর রাখা যায়?', en: 'Can an option list keep several choices?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — এখানে একটি মাত্র উত্তর সংরক্ষণ হয়। একাধিক উত্তর রাখতে চাইলে ফর্মটি ডেস্কটপের PDF প্রোগ্রামে পূরণ করুন।', en: 'No — only one choice is saved here. To keep several choices, fill the form in a desktop PDF program.' })}</p>
        </details>
      </div>
    </section>
  );
}
