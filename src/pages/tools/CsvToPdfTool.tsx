// Eduvelto — CSV to PDF tool UI (Data batch, 6 Dec 2026, PrintxPDF
// replication). Renders inside ToolsDetailPage's PageShell (no own
// h1 / Breadcrumb). Engine: csvTextToPdfBytes() in
// src/lib/tools/csvToPdf.ts (jsPDF, already installed, dynamic
// import). A CSV table becomes a PDF that is easier to send, print
// or archive. Pages are A4; a wide table is shrunk to fit the page
// width. Text is drawn as real text, so it stays selectable and
// searchable. Bangla (non-Latin-1) cells are canvas-drawn images so
// they shape correctly — the UI warns they are not selectable and
// offers CSV-to-Excel instead (see csvToPdf.ts header).
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { csvTextHasNonLatin1, csvTextToPdfBytes } from '../../lib/tools/csvToPdf';
import { langUrl } from '../../lib/langRouting';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { sanitizePdfFileName } from '../../lib/tools/pdfPageOps';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 140, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const selectStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };

const EXAMPLE_CSV = 'name,age,city\nAna,31,Dhaka\nBen,27,Chittagong\nClara,29,Sylhet';

export function CsvToPdfTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [outputName, setOutputName] = useState('');

  function clearResults(): void {
    setError(null);
    setDone(null);
    setPdfBytes(null);
  }

  async function run(text: string): Promise<void> {
    clearResults();
    if (text.trim().length === 0) {
      setError(t({ bn: 'আগে কিছু CSV বসান বা .csv ফাইল দিন।', en: 'Paste some CSV or drop a .csv file first.' }));
      return;
    }
    setBusy(true);
    try {
      const bytes = await csvTextToPdfBytes(text, { orientation, title: title.trim() === '' ? undefined : title.trim() });
      setPdfBytes(bytes);
      setDone(t({ bn: 'PDF তৈরি হয়েছে — নিচে ডাউনলোড করুন।', en: 'The PDF is ready — download it below.' }));
    } catch {
      setError(t({ bn: 'PDF বানানো যায়নি — CSV-তে অন্তত একটি সারি আছে কি না দেখুন।', en: 'The PDF could not be built — check the CSV has at least one row.' }));
    } finally {
      setBusy(false);
    }
  }

  function handleRun(): void {
    void run(input);
  }

  function loadExample(): void {
    setFileName(null);
    setOutputName('');
    setInput(EXAMPLE_CSV);
    void run(EXAMPLE_CSV);
  }

  function loadFile(file: File): void {
    file.text().then((text) => {
      setInput(text);
      setFileName(file.name);
      void run(text);
    }).catch(() => setError(t({ bn: 'ফাইলটি পড়া যায়নি।', en: 'The file could not be read.' })));
  }

  const derivedName = fileName ? fileName.replace(/\.csv$/i, '.pdf') : 'table.pdf';
  const downloadName = sanitizePdfFileName(outputName, derivedName);

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="CSV থেকে PDF" titleEn="CSV to PDF" descBn="CSV টেবিল PDF-এ বদলান — পাঠানো, ছাপা বা সংরক্ষণের জন্য সহজ।" descEn="Convert a CSV table into a PDF that is easier to send, print, or archive." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); setFileName(null); setOutputName(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        busy={busy}
        runLabelBn="PDF বানান"
        runLabelEn="Build PDF"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Building…"
        noteBn="পাতা A4। অনেক কলামওয়ালা শিট পাতার চওড়ায় আঁটানোর জন্য ছোট করা হয়।"
        noteEn="Pages are A4. A sheet with many columns is shrunk to fit the page width."
        dropZone={
          <div>
            <PdfBatchDropZone
              inputId="csv-file"
              labelBn="CSV ফাইল এখানে ফেলুন"
              labelEn="Drop your CSV file here"
              hintBn=".csv ফাইল — ক্লিক করেও বেছে নিতে পারেন, বা নিচে CSV বসান।"
              hintEn="A .csv file — or click to choose one, or paste CSV below."
              accept=".csv,text/csv"
              onFiles={(files) => { if (files[0]) loadFile(files[0]); }}
              below={fileName ? <p style={{ ...noteStyle, marginTop: 10 }}>{t({ bn: `ফাইল: ${fileName}`, en: `File: ${fileName}` })}</p> : null}
            />
            <label style={optionLabelStyle} htmlFor="csv-input">
              {t({ bn: 'অথবা CSV বসান', en: 'Or paste CSV' })}
            </label>
            <textarea
              id="csv-input"
              style={textareaStyle}
              value={input}
              placeholder={'name,age\nAna,31'}
              onChange={(e) => { setInput(e.target.value); setFileName(null); clearResults(); }}
              onPaste={(e) => {
                const f = e.clipboardData?.files?.[0];
                if (f) { e.preventDefault(); loadFile(f); }
              }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'PDF-এর নিয়ম', en: 'PDF options' })}</legend>
            <label style={optionLabelStyle} htmlFor="pdf-orientation">{t({ bn: 'পাতার দিক', en: 'Page orientation' })}</label>
            <select id="pdf-orientation" value={orientation} onChange={(e) => { setOrientation(e.target.value as 'portrait' | 'landscape'); clearResults(); }} style={selectStyle}>
              <option value="portrait">{t({ bn: 'খাড়া (A4 Portrait)', en: 'Portrait (A4)' })}</option>
              <option value="landscape">{t({ bn: 'আড়াআড়ি (A4 Landscape)', en: 'Landscape (A4)' })}</option>
            </select>
            <label style={optionLabelStyle} htmlFor="pdf-title">{t({ bn: 'শিরোনাম (ঐচ্ছিক)', en: 'Title (optional)' })}</label>
            <input id="pdf-title" style={inputStyle} value={title} placeholder="Price list" onChange={(e) => { setTitle(e.target.value); clearResults(); }} />
            <label style={optionLabelStyle} htmlFor="csv-output-name">{t({ bn: 'নতুন ফাইলের নাম', en: 'New file name' })}</label>
            <input id="csv-output-name" style={inputStyle} value={outputName} placeholder="table.pdf" maxLength={110} onChange={(e) => setOutputName(e.target.value)} />
            <p style={noteStyle}>{t({ bn: 'PDF হলো স্থির পাতা — প্রতিটি পাতার আকার নির্দিষ্ট, প্রতিটি জিনিস নির্দিষ্ট জায়গায় বসে, তাই সব জায়গায় একইভাবে ছাপে আর দেখায়। স্প্রেডশিটের মতো PDF-এ হিসাব আবার করা যায় না, সাজানো যায় না, বা চুপচাপ সম্পাদনা করা যায় না — দামের তালিকা বা রিপোর্ট পাঠানোর সময় এটাই দরকার।', en: 'A PDF is a fixed page. Each page has a set size and every item sits in a set place, so it prints and displays the same everywhere. A spreadsheet saved as a PDF cannot be recalculated, resorted or quietly edited by the person who receives it.' })}</p>
          </fieldset>
        }
      >
        {csvTextHasNonLatin1(input, title) ? (
          <div style={{ marginTop: 14, padding: '14px 16px', borderRadius: 12, background: '#fff7e6', border: '1px solid #d9a441', fontSize: 14, lineHeight: 1.7 }} role="note">
            <p style={{ margin: 0 }}>
              {t({
                bn: 'আপনার CSV-তে বাংলা (বা অন্য অ-লাতিন) লেখা আছে। PDF-এ তা ঠিকভাবে দেখাবে, তবে ছবি হিসেবে থাকবে — সিলেক্ট বা সার্চ করা যাবে না। লেখা হিসেবে রাখতে চাইলে CSV থেকে Excel টুল ব্যবহার করুন।',
                en: 'Your CSV contains Bangla (or other non-Latin) text. In the PDF it will display correctly, but as an image — it cannot be selected or searched. To keep it as real text, use the CSV to Excel tool instead.',
              })}
            </p>
            <p style={{ margin: '8px 0 0' }}>
              <a href={langUrl('/tools/csv-to-excel', lang)}>
                {t({ bn: 'CSV থেকে Excel →', en: 'CSV to Excel →' })}
              </a>
            </p>
          </div>
        ) : null}
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && pdfBytes ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(downloadName, new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'CSV ফাইল ফেলুন বা CSV বসান — প্রথম সারি হেডার হয়।', en: 'Drop your CSV file or paste CSV. The first row becomes the header.' })}</li>
          <li>{t({ bn: 'PDF বানান চাপুন — পাতার দিক আর শিরোনাম দরকার মতো ঠিক করুন।', en: 'Press Build PDF. Set the page orientation and title if you need them.' })}</li>
          <li>{t({ bn: 'PDF ডাউনলোড করুন — ফাইলের নামে .pdf হয়।', en: 'Download the PDF. It is named after the CSV file, with .pdf.' })}</li>
          <li>{t({ bn: 'চওড়া শিট দেখে নিন — পাতা A4 খাড়া। অনেক কলামওয়ালা শিট পাতার চওড়ায় আঁটাতে ছোট করা হয়, তাতে ছোট দেখাতে পারে। পড়ার মতো ছাপার জন্য খুব চওড়া শিট আগে সরু করে নিন, বা দরকার নেই এমন কলাম লুকান।', en: 'Check wide sheets. Pages are A4 portrait. A sheet with many columns is shrunk to fit the page width and may be small. For a readable print, split very wide sheets into narrower ones first, or hide columns you do not need.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'CSV হলো তিন ধরনের স্প্রেডশিট ফাইলের সবচেয়ে সহজটি — এক লাইনে এক সারি, ঘরের মাঝে কমা, কোনো রং বা ফর্মুলা নেই, শুধু একটি শিট। এই টুল CSV পড়ে টেবিল হিসেবে PDF-এ আঁকে।', en: 'CSV is the simplest of the three spreadsheet file kinds: plain text with one row per line and commas between the cells, with no colours, no formulas and only one sheet. This tool reads the CSV and draws it as a table in the PDF.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'বদলানো যায় না এমন সংখ্যা শেয়ার করুন — PDF-এর দামের তালিকা বা খরচের রিপোর্ট পাওয়ার পর কেউ ঘর নাড়াতে, কলাম লুকাতে বা ফর্মুলা ভাঙতে পারে না। স্প্রেডশিট ছাপা অনিশ্চিত; PDF-এ A4 পাতায় সাজানো থাকে, তাই প্রিভিউতে যা দেখা যায়, প্রিন্টার থেকে তা-ই বেরোয়।', en: 'Share numbers that cannot be edited. A PDF price list or expense report is read-only for the recipient. Nobody can nudge a cell, hide a column or break a formula before forwarding it. Spreadsheets print unpredictably. The PDF lays each sheet out on A4 pages so what you preview is what comes out of the printer.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'রং, বর্ডার আর চার্ট কি থাকে?', en: 'Does it keep colours, borders and charts?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। ঘরের মান আর সারি-কলামের গ্রিড সাধারণ টেবিল হিসেবে আঁকা হয়। রং, ফন্ট, চার্ট, ছবি আর মন্তব্য আনা হয় না। স্টাইলসহ এক্সপোর্ট চাইলে স্প্রেডশিট অ্যাপের নিজের PDF এক্সপোর্ট ব্যবহার করুন।', en: 'No. Cell values and the row and column grid are drawn as a plain table. Fill colours, fonts, colour rules, charts, pictures and comments are not carried over. For a styled export, use the built-in PDF export in Excel or Google Sheets.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'PDF-এর লেখা কি সিলেক্ট বা সার্চ করা যায়?', en: 'Can I select or search text in the PDF?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ইংরেজি (লাতিন) লেখা আসল টেক্সট হিসেবে আঁকা হয়, তাই সিলেক্ট ও সার্চ করা যায়। বাংলা লেখা ঠিকভাবে দেখানোর জন্য ছবি হিসেবে আঁকা হয়, তাই তা সিলেক্ট করা যায় না — লেখা হিসেবে রাখতে CSV থেকে Excel ব্যবহার করুন।', en: 'Latin text is drawn as real text, so it can be selected and searched. Bangla text is drawn as an image so it displays correctly, so it cannot be selected — use CSV to Excel to keep it as text.' })}</p>
        </details>
      </div>
    </section>
  );
}
