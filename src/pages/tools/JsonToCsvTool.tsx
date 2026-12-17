// Eduvelto — JSON to CSV tool UI (landed 27 Nov 2026, A-tools).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: jsonToCsv() + csvToJson() in src/lib/tools/docConverters.ts.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import RewardedAdButton from '../../components/RewardedAdButton';
import {ToolHero, CopyButton, ButtonRow, ExampleButton, ClearButton, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { jsonToCsv, csvToJson } from '../../lib/tools/docConverters';


const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};



function downloadText(filename: string, text: string, type = 'text/plain'): void {
  const blob = new Blob([text], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}


const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const bnNum = (n: number | string): string => String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

/** Bangla version of an engine error (the engines throw English). */
function errorBn(message: string): string {
  const row = /^Row (\d+) has (\d+) fields but the header has (\d+)/.exec(message);
  if (row) return `${bnNum(row[1])} নম্বর সারিতে ${bnNum(row[2])}টি ক্ষেত্র আছে, কিন্তু হেডারে আছে ${bnNum(row[3])}টি — উদ্ধৃতি ছাড়া কমা আছে কি না দেখুন।`;
  const lineCol = /\(line (\d+), column (\d+)\)/.exec(message);
  if (/Could not parse the JSON/.test(message)) {
    return lineCol
      ? `JSON পড়া যায়নি — ${bnNum(lineCol[1])} নম্বর লাইন, ${bnNum(lineCol[2])} নম্বর কলামের কাছে ভুল আছে।`
      : 'JSON পড়া যায়নি — বন্ধনী, কমা ও উদ্ধৃতি চিহ্ন মিলিয়ে দেখুন।';
  }
  if (/no columns/.test(message)) return 'JSON অবজেক্টগুলোতে কোনো কী নেই — কলাম বানানোর মতো কিছু নেই।';
  if (/array is empty/.test(message)) return 'JSON তালিকাটি খালি — বদলানোর মতো কোনো সারি নেই।';
  if (/Every row must be an object/.test(message)) return 'প্রতিটি সারি অবজেক্ট হতে হবে — একটি সারি অবজেক্ট নয়।';
  if (/needs an array of objects/.test(message)) return 'JSON থেকে CSV করতে অবজেক্টের তালিকা লাগবে (বা একটি অবজেক্ট, বা {"data": [...]})।';
  if (/never closed/.test(message)) return 'একটি উদ্ধৃতি চিহ্ন বন্ধ করা হয়নি — ডাবল কোটগুলো মিলিয়ে দেখুন।';
  if (/repeated column/.test(message)) return 'হেডারে একই কলামের নাম দুবার আছে — একটির নাম বদলে দিন, নইলে তথ্য হারাবে।';
  if (/header row with a name/.test(message)) return 'প্রথম সারিটি হেডার হতে হবে এবং প্রতিটি কলামের নাম থাকতে হবে।';
  if (/Only a header row/.test(message)) return 'শুধু হেডার সারি পাওয়া গেছে — অন্তত একটি তথ্যের সারি যোগ করুন।';
  if (/CSV is empty/.test(message)) return 'আগে CSV লেখা বসান।';
  return `বদলানো যায়নি: ${message}`;
}

const SAMPLE_JSON = '[\n  {"name": "Rahim", "marks": 85},\n  {"name": "Karim", "marks": 90},\n  {"name": "Salma", "marks": 78}\n]';

export function JsonToCsvTool() {
  const { t, lang } = useLanguage();
  const [mode, setMode] = useState<'json-csv' | 'csv-json'>('json-csv');
  const [input, setInput] = useState(SAMPLE_JSON);
  const result = useMemo<{ output: string; infoBn: string; infoEn: string } | { errorBn: string; errorEn: string }>(() => {
    try {
      if (mode === 'json-csv') {
        const r = jsonToCsv(input);
        return {
          output: r.csv,
          infoBn: `${bnNum(r.rowCount)}টি সারি, ${bnNum(r.columns.length)}টি কলাম (${r.columns.join(', ')})`,
          infoEn: `${r.rowCount} rows, ${r.columns.length} columns (${r.columns.join(', ')})`,
        };
      }
      const r = csvToJson(input);
      return { output: r.json, infoBn: `${bnNum(r.rowCount)}টি সারি`, infoEn: `${r.rowCount} rows` };
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not convert';
      return { errorBn: errorBn(message), errorEn: message };
    }
  }, [input, mode]);

  const tabStyle = (active: boolean): CSSProperties => ({
    minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)',
    background: active ? 'var(--teal)' : 'var(--surface)', color: active ? '#fff' : 'var(--heading)', cursor: 'pointer', fontWeight: 600,
  });

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="JSON থেকে CSV" titleEn="JSON to CSV" descBn="JSON অ্যারে থেকে CSV বানান — উল্টো দিকেও (CSV থেকে JSON) কাজ করে।" descEn="Make a CSV from a JSON array — it also works the other way (CSV to JSON)." />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <button type="button" style={tabStyle(mode === 'json-csv')} onClick={() => setMode('json-csv')}>{t({ bn: 'JSON → CSV', en: 'JSON → CSV' })}</button>
        <button type="button" style={tabStyle(mode === 'csv-json')} onClick={() => setMode('csv-json')}>{t({ bn: 'CSV → JSON', en: 'CSV → JSON' })}</button>
      </div>
      <div>
        <label style={labelStyle} htmlFor="j2c-input">{mode === 'json-csv' ? t({ bn: 'JSON লেখা', en: 'JSON text' }) : t({ bn: 'CSV লেখা', en: 'CSV text' })}</label>
        <textarea id="j2c-input" style={{ ...inputStyle, minHeight: 160 }} value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === 'json-csv' ? '[{"name": "Rahim", "marks": 85}]' : 'name,marks\nRahim,85'} />
      </div>
      <ButtonRow>
        <ExampleButton onLoad={() => setInput(mode === 'json-csv' ? SAMPLE_JSON : 'name,marks\nRahim,85\nKarim,90')} />
        <ClearButton onClear={() => setInput('')} disabled={input === ''} />
      </ButtonRow>
      {'errorEn' in result ? (
        <p style={errorStyle} role="alert">{t({ bn: result.errorBn, en: result.errorEn })}</p>
      ) : (
        <>
          <p style={noteStyle}>{t({ bn: result.infoBn, en: result.infoEn })}</p>
          <div style={{ marginTop: 8 }}>
            <label style={labelStyle} htmlFor="j2c-output">{t({ bn: 'ফলাফল', en: 'Result' })}</label>
            <textarea id="j2c-output" style={{ ...inputStyle, minHeight: 160 }} value={result.output} readOnly />
          </div>
          <ButtonRow>
            <CopyButton text={result.output} labelBn="ফলাফল কপি করুন" labelEn="Copy result" />
            {/* Ads rollout B3 (27 Nov 2026): this download goes through RewardedAdButton (15s) — Free Download is live, the 15s Unlock stays disabled until AdSense approval (never a fake timer). */}
            <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadText(mode === 'json-csv' ? 'eduvelto-table.csv' : 'eduvelto-data.json', result.output, mode === 'json-csv' ? 'text/csv' : 'application/json')} />
          </ButtonRow>
        </>
      )}
      <p style={noteStyle}>{t({ bn: 'সারি জুড়ে কলামের নাম আলাদা হলে সবগুলো কলাম নেওয়া হয়; যে সারিতে মান নেই সেখানে ঘর ফাঁকা থাকে। ভেতরের অবজেক্ট বা অ্যারে JSON লেখা হিসেবে ঘরে বসে। একক অবজেক্ট বা {"data": [...]} আকারও চলে। উল্টো দিকে কমা, সেমিকোলন বা ট্যাব দিয়ে আলাদা করা CSV চলবে, ফাঁকা লাইন বাদ যাবে, আর সারির ক্ষেত্রসংখ্যা হেডারের সমান না হলে ভুল দেখানো হবে।', en: 'When rows have different keys, all columns are used; a missing value leaves an empty cell. Nested objects or arrays go into the cell as JSON text. A single object or a {"data": [...]} wrapper also works. In the reverse direction, comma, semicolon and tab CSV all work, blank lines are skipped, and a row whose field count differs from the header is reported as an error.' })}</p>
    </section>
  );
}
