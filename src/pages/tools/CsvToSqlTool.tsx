// Eduvelto — CSV to SQL tool UI (Data batch, 6 Dec 2026, PrintxPDF
// replication). Renders inside ToolsDetailPage's PageShell (no own
// h1 / Breadcrumb). Engine: csvToSql() in src/lib/tools/csvToSql.ts.
// Turn CSV into SQL: a CREATE TABLE with column types worked out
// from the data, and INSERT statements with quotes escaped safely.
// PostgreSQL, SQLite, MySQL or SQL Server style.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { csvToSql, type CsvToSqlResult, type SqlDialect } from '../../lib/tools/csvToSql';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { TextFileButton, localizeDataError } from './dataToolHelpers';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 180, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const selectStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { background: '#ffffff', border: '1px solid var(--line)', borderRadius: 8, padding: '12px', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 420, overflowY: 'auto', margin: '8px 0 0' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_CSV = "name,age,joined,active\nAna,31,2024-03-02,true\nBen,27,2024-03-05,false\nO'Neil,29,2024-03-09,true";

export function CsvToSqlTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<CsvToSqlResult | null>(null);
  const [tableName, setTableName] = useState('customers');
  const [dialect, setDialect] = useState<SqlDialect>('postgres');
  const [rowsPerInsert, setRowsPerInsert] = useState('100');
  const [includeCreateTable, setIncludeCreateTable] = useState(true);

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
      const out = csvToSql(text, { tableName, dialect, rowsPerInsert: Number(rowsPerInsert) || 100, includeCreateTable });
      setResult(out);
      setDone(t({ bn: 'SQL স্ক্রিপ্ট তৈরি হয়েছে — নিচে দেখুন।', en: 'The SQL script is ready — see below.' }));
    } catch (err) {
      setError(err instanceof Error ? localizeDataError(err.message, lang) : t({ bn: 'CSV পড়া যায়নি।', en: 'The CSV could not be read.' }));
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
      <ToolHero titleBn="CSV থেকে SQL" titleEn="CSV to SQL" descBn="CSV থেকে SQL বানান — ডেটা দেখে কলামের টাইপ ঠিক করা CREATE TABLE, আর নিরাপদে এস্কেপ করা INSERT স্টেটমেন্ট। PostgreSQL, SQLite, MySQL বা SQL Server স্টাইল।" descEn="Turn CSV into SQL: a CREATE TABLE with column types worked out from the data, and INSERT statements with quotes escaped safely." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="SQL বানান"
        runLabelEn="Generate SQL"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Generating…"
        noteBn="প্রথম সারিতেই কলামের নাম থাকতে হবে।"
        noteEn="The first row must be the column names."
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
              <TextFileButton id="csv-sql-file" accept=".csv,.tsv,.txt,text/csv" onText={(text) => { setInput(text); clearResults(); }} onError={setError} />
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'SQL-এর নিয়ম', en: 'SQL options' })}</legend>
            <label style={optionLabelStyle} htmlFor="sql-table">{t({ bn: 'টেবিলের নাম', en: 'Table name' })}</label>
            <input id="sql-table" style={inputStyle} value={tableName} placeholder="customers" onChange={(e) => { setTableName(e.target.value); clearResults(); }} />
            <label style={optionLabelStyle} htmlFor="sql-dialect">{t({ bn: 'ডেটাবেজ', en: 'Database' })}</label>
            <select id="sql-dialect" value={dialect} onChange={(e) => { setDialect(e.target.value as SqlDialect); clearResults(); }} style={selectStyle}>
              <option value="postgres">PostgreSQL</option>
              <option value="sqlite">SQLite</option>
              <option value="mysql">MySQL</option>
              <option value="sqlserver">SQL Server</option>
            </select>
            <label style={optionLabelStyle} htmlFor="sql-rows">{t({ bn: 'এক INSERT-এ কত সারি', en: 'Rows per INSERT' })}</label>
            <select id="sql-rows" value={rowsPerInsert} onChange={(e) => { setRowsPerInsert(e.target.value); clearResults(); }} style={selectStyle}>
              <option value="1">1</option>
              <option value="10">10</option>
              <option value="100">100</option>
              <option value="500">500</option>
              <option value="1000">1000</option>
            </select>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={includeCreateTable} onChange={() => { setIncludeCreateTable(!includeCreateTable); clearResults(); }} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'CREATE TABLE যোগ করুন', en: 'Include CREATE TABLE' })}</span>
            </label>
            <p style={noteStyle}>{t({ bn: 'কলামের টাইপ ডেটা দেখে ঠিক হয়: পূর্ণ সংখ্যা হলে INTEGER (বা BIGINT), দশমিক হলে DECIMAL, সত্য-মিথ্যা হলে BOOLEAN, YYYY-MM-DD হলে DATE, বাকি সব VARCHAR বা TEXT।', en: 'A column becomes INTEGER (or BIGINT) if every filled cell is a whole number, DECIMAL with the right precision if they are decimals, BOOLEAN for true and false, DATE for YYYY-MM-DD, and VARCHAR or TEXT otherwise.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={preStyle}>{result.sql}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result.sql} labelBn="SQL কপি করুন" labelEn="Copy SQL" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('data.sql', new Blob([result.sql], { type: 'text/plain;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'CSV বসান — প্রথম সারিতেই কলামের নাম থাকতে হবে।', en: 'Paste the CSV into CSV to SQL. The first row must be the column names.' })}</li>
          <li>{t({ bn: 'টেবিলের নাম আর ডেটাবেজ ঠিক করুন — এক INSERT-এ কত সারি যাবে, তাও বেছে নিন; বেশি হলে লোড দ্রুত হয়।', en: 'Set the table name and database. Choose how many rows go in each INSERT; more is faster to load.' })}</li>
          <li>{t({ bn: 'স্ক্রিপ্ট কপি বা ডাউনলোড করুন — CREATE TABLE-এর টাইপগুলো মিলিয়ে নিয়ে চালান।', en: 'Copy or download the script. Review the CREATE TABLE types, then run it.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'লেখার ভেতরের একক কোটেশন দুবার লেখা হয়, খালি ঘর NULL হয়, আর ফাঁকা জায়গাসহ নামগুলো আপনার ডেটাবেজ যেভাবে চায় সেভাবে কোট করা হয় — তাই স্ক্রিপ্ট চলে আর ডেটা ঠিকঠাক পৌঁছায়।', en: 'Single quotes in text are doubled, empty cells become NULL, and identifiers are quoted the way your database expects, so names with spaces work.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'স্প্রেডশিট ডেটাবেজে তুলুন — psql, MySQL ক্লায়েন্ট, SQL Server Management Studio বা SQLite শেলে চালানোর মতো স্ক্রিপ্ট পাওয়া যায়। O\'Neil-এর মতো নাম আর MySQL-এর ব্যাকস্ল্যাশ ঠিকভাবে এস্কেপ করা হয়।', en: 'Load a spreadsheet into a database. Get a script you can run in psql, the MySQL client, SQL Server Management Studio or a SQLite shell. Names such as O\'Neil, and backslashes in MySQL, are escaped so the script runs and the data arrives intact.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ধরা টাইপগুলো কি বিশ্বাস করা যায়?', en: 'Can I trust the inferred types?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'বসানো ডেটার সঙ্গে মিলে যায়। পরে কোনো কলামে লম্বা লেখা বা অন্য মান আসতে পারে মনে হলে, চালানোর আগে CREATE TABLE-এ টাইপটি চওড়া করে নিন।', en: 'They fit the data you pasted. If a column will later hold longer text or other values, widen the type in the CREATE TABLE before running it.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'প্রাইমারি কি আছে?', en: 'Is there a primary key?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। টেবিলের প্রাইমারি কি দরকার হলে CREATE TABLE-এ যোগ করে নিন।', en: 'No. Add one to the CREATE TABLE if your table needs it.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এক INSERT-এ কত সারি দেওয়া উচিত?', en: 'How many rows per INSERT should I use?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এক সারি সবচেয়ে সামঞ্জস্যপূর্ণ। কয়েকশো সারি অনেক দ্রুত লোড হয়। SQL Server এক VALUES তালিকায় সর্বোচ্চ 1000 সারি নেয়।', en: 'One is the most compatible. A few hundred loads much faster. SQL Server accepts at most 1000 rows in one VALUES list.' })}</p>
        </details>
      </div>
    </section>
  );
}
