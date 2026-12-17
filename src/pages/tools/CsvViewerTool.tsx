// Eduvelto — CSV Viewer tool UI (Data batch, 6 Dec 2026, PrintxPDF
// replication). Renders inside ToolsDetailPage's PageShell (no own
// h1 / Breadcrumb). Engine: viewCsv() in src/lib/tools/csvViewer.ts.
// Paste CSV and see it as a clean table, with counts of rows,
// columns, empty cells and duplicates, and a summary of every column.
// The first 500 rows are shown
// on screen; the download keeps them all.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { viewCsv, viewerTableToCsv, type CsvViewerResult } from '../../lib/tools/csvViewer';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { localizeDataError } from './dataToolHelpers';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 180, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const tableStyle: CSSProperties = { width: '100%', borderCollapse: 'collapse', fontSize: 13, background: '#ffffff' };
const thStyle: CSSProperties = { background: 'var(--tool-primary, #0a3d2c)', color: '#ffffff', textAlign: 'left', padding: '8px 10px', fontWeight: 700, whiteSpace: 'nowrap' };
const tdStyle: CSSProperties = { padding: '7px 10px', borderTop: '1px solid var(--line)', verticalAlign: 'top', lineHeight: 1.5, wordBreak: 'break-word' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_CSV = 'name,email,age,joined\nAna,ana@example.com,31,2024-03-02\nBen,ben@example.com,27,2024-03-05\nAna,ana@example.com,31,2024-03-02\nClara,,29,2024-03-09';

type ViewMode = 'table' | 'summary' | 'overview';

export function CsvViewerTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<CsvViewerResult | null>(null);
  const [hasHeader, setHasHeader] = useState(true);
  const [view, setView] = useState<ViewMode>('table');

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function run(text: string): void {
    clearResults();
    if (text.trim().length === 0) {
      setError(t({ bn: 'আগে কিছু CSV বসান।', en: 'Paste some CSV first.' }));
      return;
    }
    try {
      const viewed = viewCsv(text, { hasHeader });
      setResult(viewed);
      setDone(t({ bn: 'CSV টেবিলে দেখানো হয়েছে — নিচে দেখুন।', en: 'The CSV is shown as a table — see below.' }));
    } catch (err) {
      setError(err instanceof Error ? localizeDataError(err.message, lang) : t({ bn: 'CSV পড়া যায়নি।', en: 'The CSV could not be read.' }));
    }
  }

  function loadExample(): void {
    setInput(EXAMPLE_CSV);
    run(EXAMPLE_CSV);
  }

  function loadFile(file: File): void {
    if (file.size > 10 * 1024 * 1024) {
      setError(t({ bn: 'ফাইলটি খুব বড় — সর্বোচ্চ ১০ MB।', en: 'The file is too large — 10 MB maximum.' }));
      return;
    }
    file.text().then((text) => {
      setInput(text);
      run(text);
    }).catch(() => setError(t({ bn: 'ফাইলটি পড়া যায়নি।', en: 'The file could not be read.' })));
  }

  const fullCsv = result ? viewerTableToCsv(result.table) : '';

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="CSV ভিউয়ার" titleEn="CSV Viewer" descBn="CSV বসিয়ে পরিষ্কার টেবিলে দেখুন — সারি, কলাম, খালি ঘর আর ডুপ্লিকেটের সংখ্যাসহ, প্রতিটি কলামের সারাংশসহ।" descEn="Paste CSV and see it as a clean table, with counts of rows, columns, empty cells and duplicates, and a summary of every column." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={() => run(input)}
        runDisabled={input.trim().length === 0}
        runLabelBn="টেবিলে দেখুন"
        runLabelEn="View as table"
        busyLabelBn="দেখানো হচ্ছে…"
        busyLabelEn="Viewing…"
        noteBn="কমা, সেমিকোলন বা ট্যাব — ডিলিমিটার নিজে ধরা হয়।"
        noteEn="Comma, semicolon or tab — the delimiter is detected for you."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="csv-input">
              {t({ bn: 'CSV লেখা', en: 'CSV text' })}
            </label>
            <textarea
              id="csv-input"
              style={textareaStyle}
              value={input}
              placeholder={'name,email,age\nAna,ana@example.com,31'}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={buttonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
              <label style={{ ...buttonStyle, display: 'inline-flex', alignItems: 'center' }}>
                {t({ bn: '.csv ফাইল থেকে নিন', en: 'Load a .csv file' })}
                <input type="file" accept=".csv,.tsv,.txt,text/csv" style={{ display: 'none' }} onChange={(e) => { if (e.target.files?.[0]) loadFile(e.target.files[0]); }} />
              </label>
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'দেখানোর নিয়ম', en: 'View options' })}</legend>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={hasHeader} onChange={() => { setHasHeader(!hasHeader); clearResults(); }} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'প্রথম সারি হেডার (কলামের নাম)', en: 'First row is the header (column names)' })}</span>
            </label>
            <label style={optionLabelStyle} htmlFor="csv-view">{t({ bn: 'কী দেখবেন', en: 'View' })}</label>
            <select id="csv-view" value={view} onChange={(e) => setView(e.target.value as ViewMode)} style={{ width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 }}>
              <option value="table">{t({ bn: 'টেবিল', en: 'Table' })}</option>
              <option value="summary">{t({ bn: 'কলামের সারাংশ', en: 'Column summary' })}</option>
              <option value="overview">{t({ bn: 'সারসংক্ষেপ (সংখ্যা)', en: 'Overview (counts)' })}</option>
            </select>
            <p style={noteStyle}>{t({ bn: 'পর্দায় প্রথম ৫০০ সারি দেখানো হয়; ডাউনলোডে সব সারি থাকে।', en: 'The first 500 rows are shown on screen; the download keeps them all.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {view === 'overview' ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8 }}>
                {[
                  { label: t({ bn: 'সারি', en: 'Rows' }), value: String(result.overview.rows) },
                  { label: t({ bn: 'কলাম', en: 'Columns' }), value: String(result.overview.columns) },
                  { label: t({ bn: 'খালি ঘর', en: 'Empty cells' }), value: String(result.overview.emptyCells) },
                  { label: t({ bn: 'ডুপ্লিকেট সারি', en: 'Duplicate rows' }), value: String(result.overview.duplicateRows) },
                  { label: t({ bn: 'অসম সারি', en: 'Ragged rows' }), value: String(result.overview.raggedRows) },
                ].map((item) => (
                  <div key={item.label} style={{ background: '#ffffff', borderRadius: 8, padding: '10px 12px', border: '1px solid var(--line)' }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--tool-primary, #0a3d2c)' }}>{item.value}</div>
                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>{item.label}</div>
                  </div>
                ))}
              </div>
            ) : view === 'summary' ? (
              <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid var(--line)' }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>{t({ bn: 'কলাম', en: 'Column' })}</th>
                      <th style={thStyle}>{t({ bn: 'ধরন', en: 'Type' })}</th>
                      <th style={thStyle}>{t({ bn: 'ভরা', en: 'Filled' })}</th>
                      <th style={thStyle}>{t({ bn: 'খালি', en: 'Empty' })}</th>
                      <th style={thStyle}>{t({ bn: 'আলাদা মান', en: 'Distinct values' })}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.summaries.map((s) => (
                      <tr key={s.index}>
                        <td style={{ ...tdStyle, fontWeight: 700, color: 'var(--tool-primary, #0a3d2c)' }}>{s.name}</td>
                        <td style={tdStyle}>{s.kind}</td>
                        <td style={tdStyle}>{s.filled}</td>
                        <td style={tdStyle}>{s.empty}</td>
                        <td style={tdStyle}>{s.distinct}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid var(--line)', maxHeight: 420, overflowY: 'auto' }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      {result.table.headers.map((h, i) => (
                        <th key={i} style={thStyle}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.displayRows.map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cell, ci) => (
                          <td key={ci} style={tdStyle}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {result.table.rows.length > result.displayRows.length ? (
                  <p style={{ margin: 0, padding: '8px 12px', fontSize: 13, background: '#ffffff' }}>
                    {t({ bn: `প্রথম ${result.displayRows.length} সারি দেখানো হচ্ছে — বাকিগুলো ডাউনলোডে আছে।`, en: `Showing the first ${result.displayRows.length} rows — the rest are in the download.` })}
                  </p>
                ) : null}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={fullCsv} labelBn="CSV কপি করুন" labelEn="Copy CSV" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('table.csv', new Blob([fullCsv], { type: 'text/csv;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      {/* Below-the-fold sections (how-to, about, what it shows,
        why use it, FAQ, guides line) live in toolsMeta + the
        shared shell now, not in this component (6 Dec 2026
        content alignment). */}
    </section>
  );
}
