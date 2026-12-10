// Eduvelto — Quote Generator tool UI (Business batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's
// PageShell (no own h1 / Breadcrumb). Engine:
// src/lib/tools/quoteGenerator.ts (shared drawer in
// businessDocs.ts, jsPDF dynamic import). A list of items and
// prices becomes a PDF quote or estimate with a quote number, a
// valid-until date, discount, tax, a clear total and terms.
// Everything runs in the browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, ToolStepHeader, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle, toolCardStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildQuotePdfBytes, calculateQuote, type QuoteKind } from '../../lib/tools/quoteGenerator';
import { CURRENCIES, currencyByCode, formatMoney, formatShortDate, isoPlusDays, todayIso } from '../../lib/tools/businessDocs';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 80, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const selectStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const totalsStyle: CSSProperties = { margin: '0 0 8px', fontSize: 15, lineHeight: 1.9, color: 'var(--heading)' };
const exampleButtonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_ITEMS = 'A4 paper | 2 | 500\nInk cartridge | 3 | 200';

export function QuoteGeneratorTool() {
  const { t, lang } = useLanguage();
  const [kind, setKind] = useState<QuoteKind>('quote');
  const [businessName, setBusinessName] = useState('');
  const [businessLines, setBusinessLines] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientLines, setClientLines] = useState('');
  const [itemsText, setItemsText] = useState('');
  const [docNumber, setDocNumber] = useState('Q-2026-001');
  const [date, setDate] = useState(todayIso());
  const [validUntil, setValidUntil] = useState(isoPlusDays(todayIso(), 30));
  const [currencyCode, setCurrencyCode] = useState('BDT');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [taxPercent, setTaxPercent] = useState('0');
  const [terms, setTerms] = useState('');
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
      kind,
      businessName,
      businessLines,
      clientName,
      clientLines,
      itemsText,
      discountPercent: Number(discountPercent),
      taxPercent: Number(taxPercent),
      currencyCode,
      docNumber,
      date: formatShortDate(date),
      validUntil: formatShortDate(validUntil),
      terms,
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
      const result = calculateQuote(input());
      const bytes = await buildQuotePdfBytes(input());
      const currency = currencyByCode(currencyCode);
      const money = (n: number): string => formatMoney(n, currency.symbol);
      setPdfBytes(bytes);
      setSummary(
        t({
          bn: `মোট: ${money(result.totals.subtotal)} · ছাড়: ${money(result.totals.discount)} · কর: ${money(result.totals.tax)} · সর্বমোট: ${money(result.totals.total)}`,
          en: `Subtotal: ${money(result.totals.subtotal)} · Discount: ${money(result.totals.discount)} · Tax: ${money(result.totals.tax)} · Total: ${money(result.totals.total)}`,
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
      setDone(t({ bn: 'কোটেশন তৈরি হয়েছে — নিচে ডাউনলোড করুন।', en: 'The quote is ready — download it below.' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : t({ bn: 'কোটেশন বানানো যায়নি।', en: 'The quote could not be built.' }));
    } finally {
      setBusy(false);
    }
  }

  function loadExample(): void {
    setBusinessName('Mizan Store');
    setBusinessLines('Dhaka, Bangladesh');
    setClientName('Rahim Uddin');
    setClientLines('Chittagong, Bangladesh');
    setItemsText(EXAMPLE_ITEMS);
    setDiscountPercent('10');
    setTaxPercent('5');
    setTerms('Half in advance, the rest on delivery.');
  }

  const downloadName = docNumber.trim() === '' ? 'quote.pdf' : `${docNumber.trim().replace(/[^\w.-]+/g, '-')}.pdf`;

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="কোটেশন জেনারেটর" titleEn="Quote Generator" descBn="আইটেম আর দামের তালিকা থেকে PDF কোটেশন বা এস্টিমেট বানান — কোটেশন নম্বর, বৈধতার শেষ তারিখ, ছাড়, কর, পরিষ্কার মোট আর আপনার শর্তসহ। ব্রাউজারেই চলে, দরদামের তথ্য কোথাও আপলোড হয় না।" descEn="Turn a list of items and prices into a PDF quote or estimate with a quote number, a valid-until date, discount, tax, a clear total and your terms. It runs in your browser, so prices you are still negotiating are never uploaded." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={() => void run()}
        runDisabled={itemsText.trim() === ''}
        busy={busy}
        runLabelBn={kind === 'estimate' ? 'এস্টিমেট বানান' : 'কোটেশন বানান'}
        runLabelEn={kind === 'estimate' ? 'Make the estimate' : 'Make the quote'}
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Building…"
        noteBn="কোটেশন হলো নির্দিষ্ট কাজের নির্দিষ্ট দাম; এস্টিমেট হলো সম্ভাব্য খরচের হিসাব। কাগজ একই, শুধু শিরোনাম আর মোটের লেবেল বদলায়।"
        noteEn="A quote is a fixed price for a defined job; an estimate is your best guess at the cost. The document is the same, only the title and total label change."
        dropZone={
          <div style={toolCardStyle}>
            <ToolStepHeader step="1" titleBn="বিবরণ লিখুন" titleEn="Enter the details" />
            <label style={optionLabelStyle} htmlFor="business-name">{t({ bn: 'আপনার ব্যবসার নাম', en: 'Your business name' })}</label>
            <input id="business-name" style={inputStyle} value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Mizan Store" />
            <label style={optionLabelStyle} htmlFor="business-lines">{t({ bn: 'আপনার ঠিকানা (এক লাইনে একটি করে)', en: 'Your address (one line each)' })}</label>
            <textarea id="business-lines" style={textareaStyle} value={businessLines} onChange={(e) => setBusinessLines(e.target.value)} placeholder={'Dhaka, Bangladesh'} />
            <label style={optionLabelStyle} htmlFor="client-name">{t({ bn: 'ক্লায়েন্টের নাম', en: 'Client name' })}</label>
            <input id="client-name" style={inputStyle} value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Rahim Uddin" />
            <label style={optionLabelStyle} htmlFor="client-lines">{t({ bn: 'ক্লায়েন্টের ঠিকানা (এক লাইনে একটি করে)', en: 'Client address (one line each)' })}</label>
            <textarea id="client-lines" style={textareaStyle} value={clientLines} onChange={(e) => setClientLines(e.target.value)} placeholder={'Chittagong, Bangladesh'} />
            <label style={optionLabelStyle} htmlFor="quote-items">{t({ bn: 'আইটেম — প্রতি লাইনে একটি: বিবরণ | পরিমাণ | একক দাম', en: 'Items — one per line: Description | quantity | unit price' })}</label>
            <textarea id="quote-items" style={{ ...textareaStyle, minHeight: 120 }} value={itemsText} onChange={(e) => { setItemsText(e.target.value); clearResults(); }} placeholder="A4 paper | 2 | 500" />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={exampleButtonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'কোটেশনের নিয়ম', en: 'Quote options' })}</legend>
            <span style={optionLabelStyle}>{t({ bn: 'ধরন', en: 'Type' })}</span>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 15, color: 'var(--heading)' }}>
                <input type="radio" name="quote-kind" checked={kind === 'quote'} onChange={() => setKind('quote')} />
                {t({ bn: 'কোটেশন', en: 'Quote' })}
              </label>
              <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 15, color: 'var(--heading)' }}>
                <input type="radio" name="quote-kind" checked={kind === 'estimate'} onChange={() => setKind('estimate')} />
                {t({ bn: 'এস্টিমেট', en: 'Estimate' })}
              </label>
            </div>
            <label style={optionLabelStyle} htmlFor="doc-number">{t({ bn: 'কোটেশন নম্বর', en: 'Quote number' })}</label>
            <input id="doc-number" style={inputStyle} value={docNumber} onChange={(e) => setDocNumber(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="doc-date">{t({ bn: 'তারিখ', en: 'Date' })}</label>
            <input id="doc-date" type="date" style={inputStyle} value={date} onChange={(e) => setDate(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="valid-until">{t({ bn: 'বৈধ থাকবে (তারিখ)', en: 'Valid until (date)' })}</label>
            <input id="valid-until" type="date" style={inputStyle} value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="currency">{t({ bn: 'মুদ্রা', en: 'Currency' })}</label>
            <select id="currency" value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)} style={selectStyle}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{`${c.code} (${c.symbol})`}</option>
              ))}
            </select>
            <label style={optionLabelStyle} htmlFor="discount-percent">{t({ bn: 'ছাড় (%)', en: 'Discount (%)' })}</label>
            <input id="discount-percent" type="number" min="0" max="100" step="0.5" style={inputStyle} value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="tax-percent">{t({ bn: 'কর (%)', en: 'Tax (%)' })}</label>
            <input id="tax-percent" type="number" min="0" max="100" step="0.5" style={inputStyle} value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="terms">{t({ bn: 'শর্ত (ঐচ্ছিক)', en: 'Terms (optional)' })}</label>
            <textarea id="terms" style={textareaStyle} value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="Half in advance, the rest on delivery." />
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
          <li>{t({ bn: 'কোটেশন নাকি এস্টিমেট বাছুন। তারপর আপনার বিবরণ আর ক্লায়েন্টের বিবরণ দিন।', en: 'Choose Quote or Estimate. Then add your details and the client’s.' })}</li>
          <li>{t({ bn: 'আইটেম যোগ করুন — প্রতি লাইনে একটি, এভাবে: বিবরণ | পরিমাণ | একক দাম। দরকার হলে ছাড় বা করের হার দিন।', en: 'Add the items. One per line as Description | quantity | unit price. Set a discount or tax rate if needed.' })}</li>
          <li>{t({ bn: 'তারিখ, বৈধতার শেষ তারিখ আর শর্ত ঠিক করুন। শর্তে জমা, সংশোধন বা কী অন্তর্ভুক্ত নয় — তা লেখা যায়।', en: 'Set the date, valid-until date and terms. Terms might cover deposits, revisions or what is not included.' })}</li>
          <li>{t({ bn: 'কোটেশন বানান চাপুন আর PDF পাঠান। ক্লায়েন্ট রাজি হলে একই লাইনগুলো ইনভয়েস জেনারেটরে বসিয়ে নিন।', en: 'Press Make the quote and send the PDF. When the client accepts, copy the same lines into the Invoice Generator.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'কোটেশন হলো নির্দিষ্ট কাজের নির্দিষ্ট দাম। ক্লায়েন্ট রাজি হলে দুই পক্ষই সাধারণত দামটাকে চূড়ান্ত ধরে, তাই বৈধতার শেষ তারিখ জরুরি।', en: 'A quote is a fixed price for a defined job. Once the client accepts it, both sides usually treat the price as agreed, which is why a valid-until date matters.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'এস্টিমেট হলো চূড়ান্ত অঙ্ক বদলাতে পারে এমন কাজের সম্ভাব্য খরচের হিসাব — যেমন মেরামত। কাগজ একই; শুধু শিরোনাম আর মোটের লেবেল বদলায়।', en: 'An estimate is your best guess at the cost when the final amount may change, for example with repairs. The document is the same; only the title and total label change.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'ক্লায়েন্ট আগ্রহী থাকতে থাকতেই নম্বরসহ গোছানো PDF পাঠান — ইমেইলের ভেতরে দাম লেখার চেয়ে এতে কাজ পাওয়া সহজ হয়। বৈধতার তারিখ হেডারে ছাপা হয় আর মোটের নিচে আবার লেখা থাকে, তাই পুরনো দাম পরে আপনার বিরুদ্ধে যায় না।', en: 'Send a tidy, numbered PDF while the client is still interested, instead of a price in the body of an email. The valid-until date is printed in the header and repeated under the total, so old prices are not held against you.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোটেশন কতদিন বৈধ রাখা উচিত?', en: 'How long should a quote be valid?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ত্রিশ দিন সাধারণ। আপনার নিজের খরচ দ্রুত বদলালে — যেমন কাঁচামালের দাম বা বিনিময় হার — আরও কম সময় দিন।', en: 'Thirty days is common. Use a shorter period if your own costs change quickly, such as materials or exchange rates.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ক্লায়েন্ট কি এতে সই করতে পারবে?', en: 'Can the client sign it?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'PDF-এ সইয়ের ঘর নেই। ক্লায়েন্ট ইমেইলে উত্তর দিয়ে রাজি হতে পারে, বা Sign PDF দিয়ে সই করতে পারে।', en: 'The PDF has no signature box. A client can reply by email to accept, or sign it with Sign PDF.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোটেশনকে কি ইনভয়েস বানানো যায়?', en: 'Can I turn the quote into an invoice?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ। লাইন আইটেমের ধরন দুই টুলেই একই, তাই সেগুলো ইনভয়েস জেনারেটরে হুবহু বসিয়ে নিন।', en: 'Yes. The line items use the same format in both tools, so paste them into the invoice generator unchanged.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'যেকোনো ভাষা বা মুদ্রার চিহ্ন কি ব্যবহার করা যায়?', en: 'Can I use any language or currency symbol?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'PDF-এ সাধারণ Helvetica আর Times ফন্ট ব্যবহার হয়, যাতে ইংরেজি আর পশ্চিম ইউরোপের ভাষা, আর $, €, £, ¥ চিহ্ন চলে। টাকার ৳ চিহ্ন লেখা হয় "Tk." হিসেবে, আর ফন্ট যা আঁকতে পারে না তা ? হিসেবে দেখায় — কোন অক্ষর বদলেছে তা ডাউনলোডের নিচের নোটে লেখা থাকে।', en: 'The PDF uses the standard Helvetica and Times fonts, which cover English and Western European languages plus symbols such as $, €, £ and ¥. The taka sign ৳ is written as "Tk.", and anything the font cannot draw is replaced with a question mark and listed in the note under the download.' })}</p>
        </details>
      </div>
    </section>
  );
}
