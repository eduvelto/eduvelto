// Eduvelto — Credit Note Generator tool UI (Business batch,
// 6 Dec 2026, PrintxPDF replication). Renders inside
// ToolsDetailPage's PageShell (no own h1 / Breadcrumb). Engine:
// src/lib/tools/creditNoteGenerator.ts (shared drawer in
// businessDocs.ts, jsPDF dynamic import). A PDF credit note that
// names the original invoice, lists the credited items, and shows
// every amount as a negative value with a total credit. Used for
// refunds, returns and billing mistakes. Everything runs in the
// browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, ToolStepHeader, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle, toolCardStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildCreditNotePdfBytes, calculateCreditNote } from '../../lib/tools/creditNoteGenerator';
import { CURRENCIES, currencyByCode, formatMoney, formatShortDate, todayIso } from '../../lib/tools/businessDocs';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 80, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const selectStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const totalsStyle: CSSProperties = { margin: '0 0 8px', fontSize: 15, lineHeight: 1.9, color: 'var(--heading)' };
const exampleButtonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_ITEMS = 'A4 paper | 2 | 500';

export function CreditNoteGeneratorTool() {
  const { t, lang } = useLanguage();
  const [businessName, setBusinessName] = useState('');
  const [businessLines, setBusinessLines] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerLines, setCustomerLines] = useState('');
  const [itemsText, setItemsText] = useState('');
  const [docNumber, setDocNumber] = useState('CN-2026-001');
  const [date, setDate] = useState(todayIso());
  const [originalInvoiceNumber, setOriginalInvoiceNumber] = useState('INV-2026-100');
  const [reason, setReason] = useState('');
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

  function input() {
    return {
      businessName,
      businessLines,
      customerName,
      customerLines,
      itemsText,
      // Bangla digits (১৫) parse like Latin; blank stays 0 as before
      // (Batch 57: type=number sanitised ১৫ to "" -> tax silently 0).
      taxPercent: parseLocalizedNumber(taxPercent) ?? 0,
      currencyCode,
      docNumber,
      date: formatShortDate(date),
      originalInvoiceNumber,
      reason,
    };
  }

  async function run(): Promise<void> {
    clearResults();
    if (itemsText.trim() === '') {
      setError(t({ bn: 'আগে অন্তত একটি আইটেম লাইন লিখুন।', en: 'Write at least one item line first.' }));
      return;
    }
    setBusy(true);
    try {
      const result = calculateCreditNote(input());
      const bytes = await buildCreditNotePdfBytes(input());
      const currency = currencyByCode(currencyCode);
      const money = (n: number): string => formatMoney(n, currency.symbol);
      setPdfBytes(bytes);
      setSummary(
        t({
          bn: `মোট ক্রেডিট: ${money(result.totals.total)} (ইনভয়েস ${originalInvoiceNumber.trim() === '' ? '—' : originalInvoiceNumber.trim()} থেকে কমবে)`,
          en: `Total credit: ${money(result.totals.total)} (reduces invoice ${originalInvoiceNumber.trim() === '' ? '—' : originalInvoiceNumber.trim()})`,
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
      setDone(t({ bn: 'ক্রেডিট নোট তৈরি হয়েছে — নিচে ডাউনলোড করুন।', en: 'The credit note is ready — download it below.' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : t({ bn: 'ক্রেডিট নোট বানানো যায়নি।', en: 'The credit note could not be built.' }));
    } finally {
      setBusy(false);
    }
  }

  function loadExample(): void {
    setBusinessName('Mizan Store');
    setBusinessLines('Dhaka, Bangladesh');
    setCustomerName('Rahim Uddin');
    setCustomerLines('Chittagong, Bangladesh');
    setItemsText(EXAMPLE_ITEMS);
    setTaxPercent('5');
    setReason('Returned — damaged in delivery.');
  }

  const downloadName = docNumber.trim() === '' ? 'credit-note.pdf' : `${docNumber.trim().replace(/[^\w.-]+/g, '-')}.pdf`;

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ক্রেডিট নোট জেনারেটর" titleEn="Credit Note Generator" descBn="PDF ক্রেডিট নোট বানান — মূল ইনভয়েসের নম্বর, ক্রেডিট হওয়া আইটেম, আর প্রতিটি অঙ্ক নেতিবাচক মান হিসেবে মোট ক্রেডিটসহ। রিফান্ড, ফেরত আর বিলের ভুলের জন্য ব্যবহার করুন।" descEn="Make a PDF credit note that names the original invoice, lists the credited items, and shows every amount as a negative value with a total credit. Use it for refunds, returns and billing mistakes." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={() => void run()}
        runDisabled={itemsText.trim() === ''}
        busy={busy}
        runLabelBn="ক্রেডিট নোট বানান"
        runLabelEn="Make the credit note"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Building…"
        noteBn="অঙ্কগুলো সাধারণ ধনাত্মক সংখ্যায় লিখুন — পুরো কাগজটাই ক্রেডিট বলে টুল নিজে থেকে সেগুলো নেতিবাচক হিসেবে দেখায়।"
        noteEn="Type normal positive prices. The tool shows them as negative because the whole document is a credit."
        dropZone={
          <div style={toolCardStyle}>
            <ToolStepHeader step="1" titleBn="বিবরণ লিখুন" titleEn="Enter the details" />
            <label style={optionLabelStyle} htmlFor="business-name">{t({ bn: 'আপনার ব্যবসার নাম', en: 'Your business name' })}</label>
            <input id="business-name" style={inputStyle} value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Mizan Store" />
            <label style={optionLabelStyle} htmlFor="business-lines">{t({ bn: 'আপনার ঠিকানা (এক লাইনে একটি করে)', en: 'Your address (one line each)' })}</label>
            <textarea id="business-lines" style={textareaStyle} value={businessLines} onChange={(e) => setBusinessLines(e.target.value)} placeholder={'Dhaka, Bangladesh'} />
            <label style={optionLabelStyle} htmlFor="customer-name">{t({ bn: 'ক্রেতার নাম', en: 'Customer name' })}</label>
            <input id="customer-name" style={inputStyle} value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Rahim Uddin" />
            <label style={optionLabelStyle} htmlFor="customer-lines">{t({ bn: 'ক্রেতার ঠিকানা (এক লাইনে একটি করে)', en: 'Customer address (one line each)' })}</label>
            <textarea id="customer-lines" style={textareaStyle} value={customerLines} onChange={(e) => setCustomerLines(e.target.value)} placeholder={'Chittagong, Bangladesh'} />
            <label style={optionLabelStyle} htmlFor="credit-items">{t({ bn: 'ক্রেডিট হওয়া আইটেম — প্রতি লাইনে একটি: বিবরণ | পরিমাণ | একক দাম (ধনাত্মক সংখ্যা)', en: 'Credited items — one per line: Description | quantity | unit price (positive numbers)' })}</label>
            <textarea id="credit-items" style={{ ...textareaStyle, minHeight: 120 }} value={itemsText} onChange={(e) => { setItemsText(e.target.value); clearResults(); }} placeholder="A4 paper | 2 | 500" />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={exampleButtonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'ক্রেডিট নোটের নিয়ম', en: 'Credit note options' })}</legend>
            <label style={optionLabelStyle} htmlFor="doc-number">{t({ bn: 'ক্রেডিট নোট নম্বর', en: 'Credit note number' })}</label>
            <input id="doc-number" style={inputStyle} value={docNumber} onChange={(e) => setDocNumber(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="doc-date">{t({ bn: 'তারিখ', en: 'Date' })}</label>
            <input id="doc-date" type="date" style={inputStyle} value={date} onChange={(e) => setDate(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="original-invoice">{t({ bn: 'মূল ইনভয়েসের নম্বর', en: 'Original invoice number' })}</label>
            <input id="original-invoice" style={inputStyle} value={originalInvoiceNumber} onChange={(e) => setOriginalInvoiceNumber(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="currency">{t({ bn: 'মুদ্রা', en: 'Currency' })}</label>
            <select id="currency" value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)} style={selectStyle}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{`${c.code} (${c.symbol})`}</option>
              ))}
            </select>
            <label style={optionLabelStyle} htmlFor="tax-percent">{t({ bn: 'কর (%) — মূল ইনভয়েসের মতোই দিন', en: 'Tax (%) — same as the original invoice' })}</label>
            <input id="tax-percent" type="text" inputMode="decimal" style={inputStyle} value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="reason">{t({ bn: 'কারণ', en: 'Reason' })}</label>
            <textarea id="reason" style={textareaStyle} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Returned — damaged in delivery." />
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
          <li>{t({ bn: 'আপনার বিবরণ দিন। তারপর ক্রেতা আর সংশোধন করা ইনভয়েসের নম্বর লিখুন।', en: 'Enter your details in Credit Note Generator. Then the customer and the number of the invoice being corrected.' })}</li>
          <li>{t({ bn: 'কী ক্রেডিট হচ্ছে তা লিখুন — প্রতি লাইনে একটি, এভাবে: বিবরণ | পরিমাণ | একক দাম, ধনাত্মক সংখ্যায়। ক্রেডিট হিসেবে নিজে থেকেই দেখানো হয়।', en: 'List what is being credited. One per line as Description | quantity | unit price, with positive numbers. They are shown as credits automatically.' })}</li>
          <li>{t({ bn: 'করের হার আর কারণ যোগ করুন — মূল ইনভয়েসের করের হারই ব্যবহার করুন।', en: 'Add the tax rate and the reason. Use the same tax rate as the original invoice.' })}</li>
          <li>{t({ bn: 'ক্রেডিট নোট বানান চাপুন আর পাঠান। মূল ইনভয়েসের পাশে একটি কপি রাখুন।', en: 'Press Make the credit note and send it. Keep a copy alongside the original invoice.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'ক্রেডিট নোট, বা ক্রেডিট মেমো, আগে দেওয়া ইনভয়েসে ক্রেতার পাওনা কমায়। ইনভয়েস সম্পাদনা বা মুছে ফেলার বদলে — যা বেশিরভাগ হিসাবের নিয়মে নিষেধ — আপনি সেটার কথা উল্লেখ করে একটি ক্রেডিট নোট দেন।', en: 'A credit note, or credit memo, reduces what a customer owes on an invoice you have already issued. Instead of editing or deleting the invoice, which most accounting rules forbid, you issue a credit note that refers to it.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'মূল ইনভয়েস অপরিবর্তিত থাকে আর ক্রেডিট নোট পরিবর্তনটি ব্যাখ্যা করে — হিসাবরক্ষক আর কর অফিস এটাই আশা করে। ইনভয়েস নম্বর হেডারে ছাপা হয় আর কতটা কমলো তা বাক্যে লেখা থাকে, তাই ক্রেতার কাছেও বিষয়টি পরিষ্কার।', en: 'The original invoice stays untouched and the credit note explains the change, which is what accountants and tax offices expect. The invoice number is printed in the header and in a sentence stating how much the credit reduces it by.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'অঙ্ক কি নেতিবাচক করে লিখতে হবে?', en: 'Should I type the amounts as negative?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। সাধারণ ধনাত্মক দাম লিখুন। পুরো কাগজটাই ক্রেডিট বলে টুল সেগুলো নেতিবাচক হিসেবে দেখায়।', en: 'No. Type normal positive prices. The tool shows them as negative because the whole document is a credit.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ক্রেডিট নোট মানেই কি টাকা ফেরত দিতে হবে?', en: 'Does a credit note mean I have to refund money?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'সব সময় নয়। ক্রেডিট ফেরত দেওয়া যায়, আবার পরের ইনভয়েসের সঙ্গে সমন্বয়ও করা যায়। কারণের ঘরে কোনটা তা লিখুন।', en: 'Not always. The credit can be refunded, or set against the next invoice. Say which in the reason box.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ইনভয়েসের আংশিক ক্রেডিট কি দেওয়া যায়?', en: 'Can I credit only part of an invoice?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ। শুধু যেসব আইটেম বা আংশিক পরিমাণ ক্রেডিট হচ্ছে, সেগুলোই লিখুন।', en: 'Yes. List only the items, or part quantities, that are being credited.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'যেকোনো ভাষা বা মুদ্রার চিহ্ন কি ব্যবহার করা যায়?', en: 'Can I use any language or currency symbol?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'PDF-এ সাধারণ Helvetica আর Times ফন্ট ব্যবহার হয়, যাতে ইংরেজি আর পশ্চিম ইউরোপের ভাষা, আর $, €, £, ¥ চিহ্ন চলে। টাকার ৳ চিহ্ন লেখা হয় "Tk." হিসেবে, আর ফন্ট যা আঁকতে পারে না তা ? হিসেবে দেখায় — কোন অক্ষর বদলেছে তা ডাউনলোডের নিচের নোটে লেখা থাকে।', en: 'The PDF uses the standard Helvetica and Times fonts, which cover English and Western European languages plus symbols such as $, €, £ and ¥. The taka sign ৳ is written as "Tk.", and anything the font cannot draw is replaced with a question mark and listed in the note under the download.' })}</p>
        </details>
      </div>
    </section>
  );
}
