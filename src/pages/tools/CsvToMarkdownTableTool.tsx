// Eduvelto — CSV to Markdown Table tool UI (Data batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: csvToMarkdownTable() in
// src/lib/tools/csvToMarkdownTable.ts. CSV or spreadsheet rows become
// a neat Markdown table for GitHub, docs and notes, with column
// alignment.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { csvToMarkdownTable, type MarkdownAlignment } from '../../lib/tools/csvToMarkdownTable';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 180, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const selectStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { background: '#ffffff', border: '1px solid var(--line)', borderRadius: 8, padding: '12px', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 420, overflowY: 'auto', margin: '8px 0 0' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_CSV = 'name,age,city\nAna,31,Dhaka\nBen,27,Chittagong';

export function CsvToMarkdownTableTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [hasHeader, setHasHeader] = useState(true);
  const [alignment, setAlignment] = useState<MarkdownAlignment>('auto');
  const [pad, setPad] = useState(true);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function run(text: string): void {
    clearResults();
    if (text.trim().length === 0) {
      setError(t({ bn: 'আগে কিছু ডেটা বসান।', en: 'Paste some data first.' }));
      return;
    }
    try {
      const md = csvToMarkdownTable(text, { hasHeader, alignment, pad });
      setResult(md);
      setDone(t({ bn: 'Markdown টেবিল তৈরি হয়েছে — নিচে দেখুন।', en: 'The Markdown table is ready — see below.' }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(
        msg.startsWith('Empty input')
          ? t({ bn: 'আগে কিছু ডেটা বসান।', en: msg })
          : msg.startsWith('No data')
            ? t({ bn: 'কোনো ডেটা পাওয়া যায়নি।', en: msg })
            : t({ bn: 'ডেটা পড়া যায়নি।', en: msg || 'The data could not be read.' }),
      );
    }
  }

  function handleRun(): void {
    run(input);
  }

  function loadExample(): void {
    setInput(EXAMPLE_CSV);
    run(EXAMPLE_CSV);
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="CSV থেকে Markdown টেবিল" titleEn="CSV to Markdown Table" descBn="CSV বা স্প্রেডশিটের সারি থেকে সুন্দর Markdown টেবিল বানান — GitHub, ডক আর নোটের জন্য, কলামের অ্যালাইনমেন্টসহ।" descEn="Convert CSV or spreadsheet rows into a neat Markdown table for GitHub, docs and notes, with column alignment." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="Markdown বানান"
        runLabelEn="Build Markdown table"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Building…"
        noteBn="CSV, সেমিকোলন বা ট্যাব দিয়ে আলাদা লেখা — সব চলে।"
        noteEn="CSV, semicolon or tab separated text all work."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="csv-input">
              {t({ bn: 'CSV লেখা', en: 'CSV text' })}
            </label>
            <textarea
              id="csv-input"
              style={textareaStyle}
              value={input}
              placeholder={'name,age\nAna,31'}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={buttonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'টেবিলের নিয়ম', en: 'Table options' })}</legend>
            <label style={optionLabelStyle} htmlFor="md-align">{t({ bn: 'অ্যালাইনমেন্ট', en: 'Alignment' })}</label>
            <select id="md-align" value={alignment} onChange={(e) => setAlignment(e.target.value as MarkdownAlignment)} style={selectStyle}>
              <option value="auto">{t({ bn: 'স্বয়ংক্রিয় (সংখ্যা ডানে, লেখা বামে)', en: 'Automatic (numbers right, text left)' })}</option>
              <option value="left">{t({ bn: 'সব বামে', en: 'All left' })}</option>
              <option value="center">{t({ bn: 'সব মাঝখানে', en: 'All centre' })}</option>
              <option value="right">{t({ bn: 'সব ডানে', en: 'All right' })}</option>
            </select>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={pad} onChange={() => setPad(!pad)} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'কলাম সারিবদ্ধ করে লিখুন (সোর্স পড়তে সুবিধা)', en: 'Pad columns so the source is readable' })}</span>
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={hasHeader} onChange={() => setHasHeader(!hasHeader)} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'প্রথম সারি হেডার (কলামের নাম)', en: 'First row is the header (column names)' })}</span>
            </label>
            <p style={noteStyle}>{t({ bn: 'ঘরের ভেতরের | লেখা হয় \\| হিসেবে, যাতে ঘর ভেঙে না যায়। ঘরের ভেতরের লাইন ভাঙা <br> হয়, যা GitHub নতুন লাইন হিসেবে দেখায়।', en: 'A | inside a cell is written as \\|. Line breaks inside a cell become <br>, which GitHub renders as a new line.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={preStyle}>{result}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result} labelBn="Markdown কপি করুন" labelEn="Copy Markdown" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('table.md', new Blob([result], { type: 'text/markdown;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'ডেটা বসান — CSV, সেমিকোলন বা ট্যাব দিয়ে আলাদা লেখা সব চলে।', en: 'Paste data into CSV to Markdown Table. CSV, semicolon or tab separated text all work.' })}</li>
          <li>{t({ bn: 'অ্যালাইনমেন্ট বেছে নিন — স্বয়ংক্রিয়তে সংখ্যা ডানে আর লেখা বামে যায়।', en: 'Choose the alignment. Automatic puts numbers on the right and text on the left.' })}</li>
          <li>{t({ bn: 'Markdown কপি করুন — README, ইস্যু, উইকি পাতা বা নোটে বসান।', en: 'Copy the Markdown. Paste it into a README, issue, wiki page or note.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'Markdown টেবিলে ঘরের মাঝে | থাকে আর হেডারের নিচে ড্যাশের লাইন থাকে। সেই লাইনের কোলন অ্যালাইনমেন্ট ঠিক করে: :--- বামে, :---: মাঝখানে, ---: ডানে।', en: 'Rows written with | between cells and a line of dashes under the header. Colons in that line set alignment: :--- left, :---: centre, ---: right.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'স্প্রেডশিট থেকে সরাসরি বসান — Excel বা Google Sheets থেকে কপি করা ঘর ট্যাব দিয়ে আলাদা লেখা হয়, যা নিজে ধরা হয়। সারিবদ্ধ কলামে সোর্স সাধারণ টেক্সট এডিটরে পরে সম্পাদনা করা সহজ হয়।', en: 'Paste straight from a spreadsheet. Copying cells from Excel or Google Sheets gives tab-separated text, which is detected automatically. Padded columns make the table easy to edit later in a plain text editor.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'GitHub-এ কি কাজ করে?', en: 'Does it work on GitHub?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ। ফল GitHub Flavored Markdown টেবিল সিনট্যাক্স ব্যবহার করে, যা বেশিরভাগ Markdown এডিটর আর স্ট্যাটিক সাইট জেনারেটরও মানে।', en: 'Yes. The output uses the GitHub Flavored Markdown table syntax, which most Markdown editors and static site generators also support.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কলাম সারিবদ্ধ করা কেন?', en: 'Why line up the columns?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'শুধু সোর্স দেখতে ভালো লাগে বলে। বন্ধ করে দিলে ফল ছোট হয়; রেন্ডার করা টেবিল একই থাকে।', en: 'It only affects how the source looks. Turn it off for shorter output; the rendered table is the same.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ডেটায় হেডার না থাকলে কী হবে?', en: 'What if my data has no header?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হেডারের অপশনটি তুলে দিন — কলামগুলোর নাম হয় Column 1, Column 2 ইত্যাদি, কারণ Markdown টেবিলে হেডার সারি লাগে।', en: 'Untick the header option and the columns are titled Column 1, Column 2 and so on, because Markdown tables need a header row.' })}</p>
        </details>
      </div>
    </section>
  );
}
