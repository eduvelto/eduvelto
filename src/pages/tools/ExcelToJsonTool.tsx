// Eduvelto — Excel to JSON tool UI (Data batch, 6 Dec 2026, PrintxPDF
// replication). Renders inside ToolsDetailPage's PageShell (no own
// h1 / Breadcrumb). Engine: excelSheetsToJson() in
// src/lib/tools/excelToJson.ts; the workbook is read with the
// already-installed xlsx package (dynamic import). Rows become JSON
// objects keyed by the header — one sheet or all of them. The file
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { excelSheetsToJson, type ExcelSheetChoice, type ExcelSheetInput } from '../../lib/tools/excelToJson';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { localizeDataError } from './dataToolHelpers';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { background: '#ffffff', border: '1px solid var(--line)', borderRadius: 8, padding: '12px', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 420, overflowY: 'auto', margin: '8px 0 0' };

export function ExcelToJsonTool() {
  const { t, lang } = useLanguage();
  const [fileName, setFileName] = useState<string | null>(null);
  const [sheets, setSheets] = useState<ExcelSheetInput[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [sheetChoice, setSheetChoice] = useState<ExcelSheetChoice>('first');
  const [hasHeader, setHasHeader] = useState(true);
  const [emptyAsNull, setEmptyAsNull] = useState(true);
  const [indent, setIndent] = useState<'2' | '4' | '0'>('2');
  const [busy, setBusy] = useState(false);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function convert(loaded: ExcelSheetInput[]): void {
    try {
      const json = excelSheetsToJson(loaded, { sheet: sheetChoice, hasHeader, emptyAsNull });
      const text = indent === '0' ? JSON.stringify(json) : JSON.stringify(json, null, Number(indent));
      setResult(text);
      setDone(t({ bn: 'JSON-এ বদলানো হয়েছে — নিচে দেখুন।', en: 'Converted to JSON — see below.' }));
    } catch (err) {
      setError(err instanceof Error ? localizeDataError(err.message, lang) : t({ bn: 'বদলানো যায়নি।', en: 'Conversion failed.' }));
    }
  }

  async function onFiles(files: FileList): Promise<void> {
    const file = files[0];
    if (!file) return;
    clearResults();
    if (!/\.(xlsx|xls|xlsb|ods)$/i.test(file.name)) {
      setError(t({ bn: 'শুধু .xlsx, .xls, .xlsb বা .ods ফাইল দিন।', en: 'Give an .xlsx, .xls, .xlsb or .ods file.' }));
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError(t({ bn: 'ফাইলটি খুব বড় — সর্বোচ্চ ২০ MB।', en: 'The file is too large — 20 MB maximum.' }));
      return;
    }
    setBusy(true);
    try {
      const buffer = await file.arrayBuffer();
      const XLSX = await import('xlsx');
      const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
      const loaded: ExcelSheetInput[] = workbook.SheetNames.map((name) => ({
        name,
        rows: XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[name], { header: 1, raw: true, defval: '', blankrows: false }) as unknown[][],
      }));
      setFileName(file.name);
      setSheets(loaded);
      convert(loaded);
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — .xlsx, .xls, .xlsb বা .ods ফাইল দিন।', en: 'The file could not be read — give an .xlsx, .xls, .xlsb or .ods file.' }));
    } finally {
      setBusy(false);
    }
  }

  function handleRun(): void {
    clearResults();
    if (!sheets) {
      setError(t({ bn: 'আগে একটি স্প্রেডশিট ফাইল দিন।', en: 'Drop a spreadsheet file first.' }));
      return;
    }
    convert(sheets);
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="Excel থেকে JSON" titleEn="Excel to JSON" descBn="Excel বা OpenDocument শিট JSON-এ বদলান — প্রতি সারি হেডার দিয়ে একেকটি অবজেক্ট, এক শিট বা সব শিট।" descEn="Convert Excel or OpenDocument sheets into JSON, one object per row keyed by the header, for one sheet or all of them." />
      <PdfBatchLayout
        hasFile={sheets !== null}
        onRemoveFiles={() => { setSheets(null); setFileName(null); clearResults(); }}
        onRun={handleRun}
        runDisabled={sheets === null}
        busy={busy}
        runLabelBn="JSON-এ বদলান"
        runLabelEn="Convert to JSON"
        busyLabelBn="বদলানো হচ্ছে…"
        busyLabelEn="Converting…"
        noteBn=""
        noteEn=""
        dropZone={
          <PdfBatchDropZone
            inputId="excel-file"
            labelBn="স্প্রেডশিট ফাইল এখানে ফেলুন"
            labelEn="Drop your spreadsheet here"
            hintBn=".xlsx, .xls, .xlsb বা .ods — ক্লিক করেও বেছে নিতে পারেন।"
            hintEn=".xlsx, .xls, .xlsb or .ods — or click to choose one."
            accept=".xlsx,.xls,.xlsb,.ods"
            onFiles={(files) => { void onFiles(files); }}
            below={fileName ? <p style={{ ...noteStyle, marginTop: 10 }}>{t({ bn: `ফাইল: ${fileName}`, en: `File: ${fileName}` })}</p> : null}
          />
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'বদলানোর নিয়ম', en: 'Conversion options' })}</legend>
            <label style={optionLabelStyle} htmlFor="excel-sheet">{t({ bn: 'শিট', en: 'Sheets' })}</label>
            <select id="excel-sheet" value={sheetChoice} onChange={(e) => { setSheetChoice(e.target.value as ExcelSheetChoice); clearResults(); }} style={{ width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 }}>
              <option value="first">{t({ bn: 'প্রথম শিট', en: 'First sheet' })}</option>
              <option value="all">{t({ bn: 'সব শিট (শিটের নাম দিয়ে)', en: 'All sheets (keyed by sheet name)' })}</option>
            </select>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={hasHeader} onChange={() => { setHasHeader(!hasHeader); clearResults(); }} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'প্রথম সারি হেডার (কলামের নাম)', en: 'First row is the header (column names)' })}</span>
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={emptyAsNull} onChange={() => { setEmptyAsNull(!emptyAsNull); clearResults(); }} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'খালি ঘর null হবে', en: 'Empty cells become null' })}</span>
            </label>
            <label style={optionLabelStyle} htmlFor="excel-indent">{t({ bn: 'JSON সাজানো', en: 'JSON indent' })}</label>
            <select id="excel-indent" value={indent} onChange={(e) => { setIndent(e.target.value as '2' | '4' | '0'); clearResults(); }} style={{ width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 }}>
              <option value="2">{t({ bn: '২ স্পেস', en: '2 spaces' })}</option>
              <option value="4">{t({ bn: '৪ স্পেস', en: '4 spaces' })}</option>
              <option value="0">{t({ bn: 'এক লাইনে (মিনিফাই)', en: 'One line (minified)' })}</option>
            </select>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={preStyle}>{result}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result} labelBn="JSON কপি করুন" labelEn="Copy JSON" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('data.json', new Blob([result], { type: 'application/json;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'স্প্রেডশিট ফাইলটি ফেলুন — XLSX, XLS, XLSB আর ODS চলে।', en: 'Drop the spreadsheet into Excel to JSON. XLSX, XLS, XLSB and ODS files work.' })}</li>
          <li>{t({ bn: 'শিট আর অপশন বেছে নিন — এক শিট নাকি সব, আর খালি ঘর null হবে কি না।', en: 'Choose sheets and options. Pick one sheet or all, and whether empty cells become null.' })}</li>
          <li>{t({ bn: 'বদলে কপি করুন — JSON কপি করুন বা ডাউনলোড করুন।', en: 'Convert and copy. Press Convert to JSON, then copy the result or download it.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'প্রথম সারি থেকে কি (key) নেওয়া হয় — পরের প্রতিটি সারি {"name": "Ana", "age": 31}-এর মতো একটি অবজেক্ট হয়, সংখ্যা সংখ্যাই থাকে, তারিখ ISO লেখায় আসে। হেডার না থাকলে সারিগুলো অ্যারে-অফ-অ্যারে হয়।', en: 'The first row gives the keys. Each following row becomes an object such as {"name": "Ana", "age": 31}, with numbers kept as numbers and dates written as ISO text. Without a header you get an array of arrays, one per row.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'সহকর্মীর রাখা শিট কোডে খাওয়ান, সব শিট একসাথে শিটের নাম দিয়ে এক JSON অবজেক্টে নিন।', en: 'Feed spreadsheets to code. Turn a sheet kept by a colleague into data a web app, script or test can use. Convert all sheets at once into one JSON object keyed by sheet name.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ফর্মুলা কী হয়?', en: 'What happens to formulas?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'প্রতিটি ফর্মুলা ঘর থেকে Excel শেষবার হিসাব করে যা সেভ করেছে সেই মান আসে, ফর্মুলাটি নিজে নয়।', en: 'Each formula cell gives the value Excel last calculated and saved, not the formula itself.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'তারিখ কীভাবে লেখা হয়?', en: 'How are dates written?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ISO 8601 লেখায়, যেমন 2024-03-02T00:00:00.000Z। আপনার কম্পিউটারের টাইম জোন মধ্যরাতের কাছাকাছি তারিখকে কয়েক ঘণ্টা সরিয়ে দিতে পারে, তাই সেগুলো মিলিয়ে নিন।', en: 'As ISO 8601 text such as 2024-03-02T00:00:00.000Z. The time zone of your computer can shift a date-only value by hours, so check dates near midnight.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'মার্জ করা ঘর কী হয়?', en: 'What about merged cells?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'মানটি মার্জ করা জায়গার উপরের-বামের ঘরে থাকে; বাকি ঘরগুলো খালি আসে।', en: 'The value sits in the top-left cell of the merged area; the other cells come out empty.' })}</p>
        </details>
      </div>
    </section>
  );
}
