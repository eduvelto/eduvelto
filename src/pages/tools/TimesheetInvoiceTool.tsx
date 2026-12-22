// Eduvelto — Timesheet Invoice tool UI (Business batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's
// PageShell (no own h1 / Breadcrumb). Engine:
// src/lib/tools/timesheetInvoice.ts (shared drawer in
// businessDocs.ts, jsPDF dynamic import). A list of time entries
// becomes a PDF invoice: each entry is priced as its hours times
// one hourly rate, tax is added on top, and the total hours appear
// in the totals block.
import { useEffect, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, ToolStepHeader, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle, toolCardStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildTimesheetInvoicePdfBytes, calculateTimesheetInvoice } from '../../lib/tools/timesheetInvoice';
import { CURRENCIES, currencyByCode, formatMoney, formatShortDate, isoPlusDays, todayIso } from '../../lib/tools/businessDocs';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 80, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const selectStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const totalsStyle: CSSProperties = { margin: '0 0 8px', fontSize: 15, lineHeight: 1.9, color: 'var(--heading)' };
const exampleButtonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_ENTRIES = '2026-12-01 | 7.5 | Site visit\n2026-12-02 | 2.5 | Report writing';

export function TimesheetInvoiceTool() {
  const { t, lang } = useLanguage();
  const [businessName, setBusinessName] = useState('');
  const [businessLines, setBusinessLines] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientLines, setClientLines] = useState('');
  const [entriesText, setEntriesText] = useState('');
  const [docNumber, setDocNumber] = useState('INV-2026-050');
  const [date, setDate] = useState(todayIso());
  const [dueDate, setDueDate] = useState(isoPlusDays(todayIso(), 14));
  const [hourlyRate, setHourlyRate] = useState('1000');
  const [currencyCode, setCurrencyCode] = useState(lang === 'bn' ? 'BDT' : 'USD');
  const [taxPercent, setTaxPercent] = useState('0');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [replacedNote, setReplacedNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setPdfBytes(null);
    setSummary(null);
    setReplacedNote(null);
  }

  // A built PDF must never outlive an edit to any field.
  useEffect(() => {
    clearResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessName, businessLines, clientName, clientLines, docNumber, date, dueDate, hourlyRate, currencyCode, taxPercent]);

  function input() {
    return {
      businessName,
      businessLines,
      clientName,
      clientLines,
      entriesText,
      // Blank/invalid must error, not silently become 0 (Number('')).
      hourlyRate: parseLocalizedNumber(hourlyRate) ?? Number.NaN,
      taxPercent: parseLocalizedNumber(taxPercent) ?? Number.NaN,
      currencyCode,
      docNumber,
      date: formatShortDate(date),
      dueDate: formatShortDate(dueDate),
    };
  }

  async function run(): Promise<void> {
    clearResults();
    if (entriesText.trim() === '') {
      setError(t({ bn: 'আগে অন্তত একটি সময়ের এন্ট্রি লিখুন।', en: 'Write at least one time entry first.' }));
      return;
    }
    setBusy(true);
    try {
      const result = calculateTimesheetInvoice(input());
      const bytes = await buildTimesheetInvoicePdfBytes(input());
      const currency = currencyByCode(currencyCode);
      const money = (n: number): string => formatMoney(n, currency.symbol);
      setPdfBytes(bytes);
      setSummary(
        t({
          bn: `মোট ঘণ্টা: ${Math.round(result.totalHours * 100) / 100} · মোট: ${money(result.subtotal)} · কর: ${money(result.tax)} · দিতে হবে: ${money(result.total)}`,
          en: `Total hours: ${Math.round(result.totalHours * 100) / 100} · Subtotal: ${money(result.subtotal)} · Tax: ${money(result.tax)} · Total due: ${money(result.total)}`,
        }),
      );
      if (result.replacedChars.length > 0) {
        setReplacedNote(
          t({
            bn: `PDF-এর ফন্ট এই অক্ষরগুলো আঁকতে পারে না, তাই সেগুলো ? হিসেবে দেখাবে: ${result.replacedChars.join(' ')}`,
            en: `The PDF font cannot draw these characters, so they appear as ?: ${result.replacedChars.join(' ')}`,
          }),
        );
      }
      setDone(t({ bn: 'ইনভয়েস তৈরি হয়েছে — নিচে ডাউনলোড করুন।', en: 'The invoice is ready — download it below.' }));
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      const lineMatch = /^Line (\d+):/.exec(raw);
      setError(
        t({
          bn: lineMatch
            ? `${lineMatch[1]} নম্বর লাইনে ভুল আছে — লিখুন: তারিখ | ঘণ্টা | বিবরণ (ঘণ্টা যেমন 7.5, 7:30 বা 7h30, মিনিট ৬০-এর কম)।`
            : raw.includes('hourlyRate')
              ? 'ঘণ্টাপ্রতি হার সঠিকভাবে লিখুন — খালি রাখা যাবে না, ঋণাত্মকও নয়।'
              : raw.includes('taxPercent')
                ? 'করের হার ০–১০০%-এর মধ্যে লিখুন — খালি রাখা যাবে না।'
                : raw.includes('too large')
                  ? 'অঙ্কটি এত বড় যে ঠিকভাবে দেখানো যাচ্ছে না — ছোট মান দিয়ে চেষ্টা করুন।'
                  : 'ইনভয়েস বানানো যায়নি — এন্ট্রিগুলো দেখুন।',
          en: raw || 'The invoice could not be built.',
        }),
      );
    } finally {
      setBusy(false);
    }
  }

  function loadExample(): void {
    setBusinessName('Mizan Freelance');
    setBusinessLines('Dhaka, Bangladesh');
    setClientName('Client Ltd');
    setClientLines('Dhaka, Bangladesh');
    setEntriesText(EXAMPLE_ENTRIES);
    setHourlyRate('1000');
    setTaxPercent('5');
  }

  const downloadName = docNumber.trim() === '' ? 'timesheet-invoice.pdf' : `${docNumber.trim().replace(/[^\w.-]+/g, '-')}.pdf`;

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="টাইমশিট ইনভয়েস" titleEn="Timesheet Invoice" descBn="সময়ের এন্ট্রির তালিকা থেকে PDF ইনভয়েস বানান — প্রতিটি এন্ট্রি তারিখ, ঘণ্টা আর বিবরণসহ, ঘণ্টাপ্রতি হার, কর আর মোট দিতে হবে এমন অঙ্কসহ।" descEn="Turn a list of time entries into a PDF invoice. Paste each entry as date, hours and description, set your hourly rate, and it adds up the hours, prices every line, applies tax and shows the total due." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={() => void run()}
        runDisabled={entriesText.trim() === ''}
        busy={busy}
        runLabelBn="ইনভয়েস বানান"
        runLabelEn="Make the invoice"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Building…"
        noteBn="ঘণ্টা তিনভাবে লেখা যায়: 7.5, 7:30 বা 7h30 — তিনটিই সাড়ে সাত ঘণ্টা।"
        noteEn="Hours can be written as decimals (7.5), as hours and minutes (7:30) or as 7h30. All three mean seven and a half hours."
        dropZone={
          <div style={toolCardStyle}>
            <ToolStepHeader step="1" titleBn="বিবরণ লিখুন" titleEn="Enter the details" />
            <label style={optionLabelStyle} htmlFor="business-name">{t({ bn: 'আপনার নাম / ব্যবসার নাম', en: 'Your name / business name' })}</label>
            <input id="business-name" style={inputStyle} value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Mizan Freelance" />
            <label style={optionLabelStyle} htmlFor="business-lines">{t({ bn: 'আপনার ঠিকানা (এক লাইনে একটি করে)', en: 'Your address (one line each)' })}</label>
            <textarea id="business-lines" style={textareaStyle} value={businessLines} onChange={(e) => setBusinessLines(e.target.value)} placeholder={'Dhaka, Bangladesh'} />
            <label style={optionLabelStyle} htmlFor="client-name">{t({ bn: 'ক্লায়েন্টের নাম', en: 'Client name' })}</label>
            <input id="client-name" style={inputStyle} value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Client Ltd" />
            <label style={optionLabelStyle} htmlFor="client-lines">{t({ bn: 'ক্লায়েন্টের ঠিকানা (এক লাইনে একটি করে)', en: 'Client address (one line each)' })}</label>
            <textarea id="client-lines" style={textareaStyle} value={clientLines} onChange={(e) => setClientLines(e.target.value)} placeholder={'Dhaka, Bangladesh'} />
            <label style={optionLabelStyle} htmlFor="timesheet-entries">{t({ bn: 'সময়ের এন্ট্রি — প্রতি লাইনে একটি: তারিখ | ঘণ্টা | বিবরণ', en: 'Time entries — one per line: date | hours | description' })}</label>
            <textarea id="timesheet-entries" style={{ ...textareaStyle, minHeight: 120 }} value={entriesText} onChange={(e) => { setEntriesText(e.target.value); clearResults(); }} placeholder="2026-12-01 | 7.5 | Site visit" />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={exampleButtonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'ইনভয়েসের নিয়ম', en: 'Invoice options' })}</legend>
            <label style={optionLabelStyle} htmlFor="doc-number">{t({ bn: 'ইনভয়েস নম্বর', en: 'Invoice number' })}</label>
            <input id="doc-number" style={inputStyle} value={docNumber} onChange={(e) => setDocNumber(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="doc-date">{t({ bn: 'তারিখ', en: 'Date' })}</label>
            <input id="doc-date" type="date" style={inputStyle} value={date} onChange={(e) => setDate(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="due-date">{t({ bn: 'দিতে হবে (তারিখ)', en: 'Due date' })}</label>
            <input id="due-date" type="date" style={inputStyle} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="hourly-rate">{t({ bn: 'ঘণ্টাপ্রতি হার', en: 'Hourly rate' })}</label>
            <input id="hourly-rate" type="text" inputMode="decimal" style={inputStyle} value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="currency">{t({ bn: 'মুদ্রা', en: 'Currency' })}</label>
            <select id="currency" value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)} style={selectStyle}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{`${c.code} (${c.symbol})`}</option>
              ))}
            </select>
            <label style={optionLabelStyle} htmlFor="tax-percent">{t({ bn: 'কর (%)', en: 'Tax (%)' })}</label>
            <input id="tax-percent" type="text" inputMode="decimal" style={inputStyle} value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} />
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && pdfBytes ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {summary ? <p style={totalsStyle}>{summary}</p> : null}
            {replacedNote ? <p style={noteStyle}>{replacedNote}</p> : null}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(downloadName, new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'আপনার বিবরণ দিন। তারপর ক্লায়েন্ট, ইনভয়েস নম্বর আর তারিখ লিখুন।', en: 'Add your details to Timesheet Invoice. Then the client, invoice number and dates.' })}</li>
          <li>{t({ bn: 'ঘণ্টাপ্রতি হার ঠিক করুন। মুদ্রার চিহ্ন বেছে নিন।', en: 'Set your hourly rate. Choose the currency symbol and number style.' })}</li>
          <li>{t({ bn: 'সময়ের এন্ট্রি বসান — প্রতি লাইনে একটি, এভাবে: তারিখ | ঘণ্টা | বিবরণ, যেমন 2026-12-01 | 7.5 | Site visit।', en: 'Paste your time entries. One per line as date | hours | description, for example 2026-12-01 | 7.5 | Site visit.' })}</li>
          <li>{t({ bn: 'ইনভয়েস বানান চাপুন আর ডাউনলোড করুন। ডাউনলোডের নিচের নোটে মোট ঘণ্টা আর অঙ্ক লেখা থাকে।', en: 'Press Make the invoice and download it. The note under the download shows the total hours and amount.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'প্রতিটি এন্ট্রির দাম তার ঘণ্টা গুণ আপনার ঘণ্টাপ্রতি হার, পয়সা পর্যন্ত গোল করা। লাইনগুলো যোগ করে মোট হয়, তার ওপর কর যোগ হয়, আর মোট ঘণ্টা মোটের ঘরে দেখানো হয়।', en: 'Each entry is priced as its hours times your hourly rate, rounded to the cent. The lines are added for the subtotal, tax is added on top, and the total hours appear in the totals block.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'সময় ট্র্যাকার থেকে এন্ট্রি সরাসরি বসানো যায় — | চিহ্ন দিয়ে লাইন বানান, বা স্প্রেডশিট থেকে ট্যাব দিয়ে আলাদা করা সারি বসান। প্রতিটি তারিখ আর কাজ ঘণ্টাসহ তালিকায় থাকে, তাই বিল নিয়ে প্রশ্ন ওঠে না।', en: 'Paste straight from a time tracker. Export or copy your entries and turn them into lines with the | separator, or paste tab-separated rows from a spreadsheet. Every date and task is listed with its hours, which heads off questions about the bill.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আলাদা লাইনে কি আলাদা হার দেওয়া যায়?', en: 'Can different lines have different rates?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এখানে নয়: একটি হার সব লাইনে প্রযোজ্য। মিশ্র হারের জন্য Invoice Generator ব্যবহার করুন — ঘণ্টাকে পরিমাণ আর প্রতিটি হারকে একক দাম হিসেবে লিখুন।', en: 'Not here: one rate applies to every line. For mixed rates, use the Invoice Generator with hours as the quantity and each rate as the unit price.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'তারিখ কোন ধরনে লিখব?', en: 'What date format should I use?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: '2026-12-01 ধরনে লেখা তারিখ ছাপা হয় 1 Dec 2026 হিসেবে। অন্য কিছু, যেমন Week 48, যেমন লেখা তেমনই ছাপা হয়।', en: 'Dates written as 2026-12-01 are printed as 1 Dec 2026. Anything else, such as Week 48, is printed exactly as typed.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ঘণ্টা কি গোল করা হয়?', en: 'Does it round hours?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। ঘণ্টা যেমন লেখা তেমনই ব্যবহার হয়; শুধু টাকার অঙ্ক পয়সা পর্যন্ত গোল করা হয়।', en: 'No. Hours are used as entered, and only the money amounts are rounded to the cent.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'যেকোনো ভাষা বা মুদ্রার চিহ্ন কি ব্যবহার করা যায়?', en: 'Can I use any language or currency symbol?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'PDF-এ সাধারণ Helvetica আর Times ফন্ট ব্যবহার হয়, যাতে ইংরেজি আর পশ্চিম ইউরোপের ভাষা, আর $, €, £, ¥ চিহ্ন চলে। টাকার ৳ চিহ্ন লেখা হয় "Tk." হিসেবে, আর ফন্ট যা আঁকতে পারে না তা ? হিসেবে দেখায় — কোন অক্ষর বদলেছে তা ডাউনলোডের নিচের নোটে লেখা থাকে।', en: 'The PDF uses the standard Helvetica and Times fonts, which cover English and Western European languages plus symbols such as $, €, £ and ¥. The taka sign ৳ is written as "Tk.", and anything the font cannot draw is replaced with a question mark and listed in the note under the download.' })}</p>
        </details>
      </div>
    </section>
  );
}
