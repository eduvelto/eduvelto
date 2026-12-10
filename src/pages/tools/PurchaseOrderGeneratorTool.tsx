// Eduvelto — Purchase Order Generator tool UI (Business batch,
// 6 Dec 2026, PrintxPDF replication). Renders inside
// ToolsDetailPage's PageShell (no own h1 / Breadcrumb). Engine:
// src/lib/tools/purchaseOrderGenerator.ts (shared drawer in
// businessDocs.ts, jsPDF dynamic import). A PDF purchase order
// with a PO number, order and delivery dates, vendor and ship-to
// addresses, items, tax, shipping and an order total. Everything
// runs in the browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, ToolStepHeader, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle, toolCardStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildPurchaseOrderPdfBytes, calculatePurchaseOrder } from '../../lib/tools/purchaseOrderGenerator';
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

const EXAMPLE_ITEMS = 'A4 paper | 10 | 500\nInk cartridge | 5 | 200';

export function PurchaseOrderGeneratorTool() {
  const { t, lang } = useLanguage();
  const [businessName, setBusinessName] = useState('');
  const [businessLines, setBusinessLines] = useState('');
  const [vendorName, setVendorName] = useState('');
  const [vendorLines, setVendorLines] = useState('');
  const [shipToName, setShipToName] = useState('');
  const [shipToLines, setShipToLines] = useState('');
  const [itemsText, setItemsText] = useState('');
  const [docNumber, setDocNumber] = useState('PO-2026-001');
  const [orderDate, setOrderDate] = useState(todayIso());
  const [deliveryDate, setDeliveryDate] = useState(isoPlusDays(todayIso(), 7));
  const [currencyCode, setCurrencyCode] = useState('BDT');
  const [taxPercent, setTaxPercent] = useState('0');
  const [shipping, setShipping] = useState('0');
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
      vendorName,
      vendorLines,
      shipToName,
      shipToLines,
      itemsText,
      taxPercent: Number(taxPercent),
      shipping: Number(shipping),
      currencyCode,
      docNumber,
      orderDate: formatShortDate(orderDate),
      deliveryDate: formatShortDate(deliveryDate),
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
      const result = calculatePurchaseOrder(input());
      const bytes = await buildPurchaseOrderPdfBytes(input());
      const currency = currencyByCode(currencyCode);
      const money = (n: number): string => formatMoney(n, currency.symbol);
      setPdfBytes(bytes);
      setSummary(
        t({
          bn: `মোট: ${money(result.totals.subtotal)} · কর: ${money(result.totals.tax)} · ডেলিভারি: ${money(result.totals.shipping)} · অর্ডারের মোট: ${money(result.totals.total)}`,
          en: `Subtotal: ${money(result.totals.subtotal)} · Tax: ${money(result.totals.tax)} · Shipping: ${money(result.totals.shipping)} · Order total: ${money(result.totals.total)}`,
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
      setDone(t({ bn: 'পারচেজ অর্ডার তৈরি হয়েছে — নিচে ডাউনলোড করুন।', en: 'The purchase order is ready — download it below.' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : t({ bn: 'পারচেজ অর্ডার বানানো যায়নি।', en: 'The purchase order could not be built.' }));
    } finally {
      setBusy(false);
    }
  }

  function loadExample(): void {
    setBusinessName('Mizan Store');
    setBusinessLines('Dhaka, Bangladesh');
    setVendorName('Paper Supplier Ltd');
    setVendorLines('Dhaka, Bangladesh');
    setItemsText(EXAMPLE_ITEMS);
    setTaxPercent('5');
    setShipping('50');
  }

  const downloadName = docNumber.trim() === '' ? 'purchase-order.pdf' : `${docNumber.trim().replace(/[^\w.-]+/g, '-')}.pdf`;

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="পারচেজ অর্ডার জেনারেটর" titleEn="Purchase Order Generator" descBn="PDF পারচেজ অর্ডার বানান — PO নম্বর, অর্ডার আর ডেলিভারির তারিখ, ভেন্ডর আর পাঠানোর ঠিকানা, অর্ডারের আইটেম, কর, ডেলিভারি খরচ আর অর্ডারের মোটসহ। ব্রাউজারেই বানানো হয়, কিছুই আপলোড হয় না।" descEn="Make a PDF purchase order with a PO number, order and delivery dates, vendor and ship-to addresses, the items you are ordering, tax, shipping and an order total. It is built in your browser and nothing is uploaded." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={() => void run()}
        runDisabled={itemsText.trim() === ''}
        busy={busy}
        runLabelBn="পারচেজ অর্ডার বানান"
        runLabelEn="Make the purchase order"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Building…"
        noteBn="সরবরাহকারী তাদের ইনভয়েসে PO নম্বর লেখে, তাই টাকা দেওয়ার সময় ইনভয়েস আর অর্ডার মেলানো সহজ হয়।"
        noteEn="The supplier quotes the PO number on their invoice, which makes it easy to match the two when paying."
        dropZone={
          <div style={toolCardStyle}>
            <ToolStepHeader step="1" titleBn="বিবরণ লিখুন" titleEn="Enter the details" />
            <label style={optionLabelStyle} htmlFor="business-name">{t({ bn: 'আপনার ব্যবসার নাম', en: 'Your business name' })}</label>
            <input id="business-name" style={inputStyle} value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Mizan Store" />
            <label style={optionLabelStyle} htmlFor="business-lines">{t({ bn: 'আপনার ঠিকানা (এক লাইনে একটি করে)', en: 'Your address (one line each)' })}</label>
            <textarea id="business-lines" style={textareaStyle} value={businessLines} onChange={(e) => setBusinessLines(e.target.value)} placeholder={'Dhaka, Bangladesh'} />
            <label style={optionLabelStyle} htmlFor="vendor-name">{t({ bn: 'ভেন্ডরের নাম', en: 'Vendor name' })}</label>
            <input id="vendor-name" style={inputStyle} value={vendorName} onChange={(e) => setVendorName(e.target.value)} placeholder="Paper Supplier Ltd" />
            <label style={optionLabelStyle} htmlFor="vendor-lines">{t({ bn: 'ভেন্ডরের ঠিকানা (এক লাইনে একটি করে)', en: 'Vendor address (one line each)' })}</label>
            <textarea id="vendor-lines" style={textareaStyle} value={vendorLines} onChange={(e) => setVendorLines(e.target.value)} placeholder={'Dhaka, Bangladesh'} />
            <label style={optionLabelStyle} htmlFor="ship-to-name">{t({ bn: 'পাঠানোর ঠিকানা — খালি রাখলে আপনার নিজের ঠিকানাই ব্যবহার হবে', en: 'Ship to — leave empty to use your own address' })}</label>
            <input id="ship-to-name" style={inputStyle} value={shipToName} onChange={(e) => setShipToName(e.target.value)} placeholder="Warehouse" />
            <textarea id="ship-to-lines" style={{ ...textareaStyle, marginTop: 8 }} value={shipToLines} onChange={(e) => setShipToLines(e.target.value)} placeholder={'Chittagong, Bangladesh'} />
            <label style={optionLabelStyle} htmlFor="po-items">{t({ bn: 'আইটেম — প্রতি লাইনে একটি: বিবরণ | পরিমাণ | একক দাম', en: 'Items — one per line: Description | quantity | unit price' })}</label>
            <textarea id="po-items" style={{ ...textareaStyle, minHeight: 120 }} value={itemsText} onChange={(e) => { setItemsText(e.target.value); clearResults(); }} placeholder="A4 paper | 10 | 500" />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={exampleButtonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'অর্ডারের নিয়ম', en: 'Order options' })}</legend>
            <label style={optionLabelStyle} htmlFor="doc-number">{t({ bn: 'PO নম্বর', en: 'PO number' })}</label>
            <input id="doc-number" style={inputStyle} value={docNumber} onChange={(e) => setDocNumber(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="order-date">{t({ bn: 'অর্ডারের তারিখ', en: 'Order date' })}</label>
            <input id="order-date" type="date" style={inputStyle} value={orderDate} onChange={(e) => setOrderDate(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="delivery-date">{t({ bn: 'ডেলিভারির তারিখ', en: 'Delivery date' })}</label>
            <input id="delivery-date" type="date" style={inputStyle} value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="currency">{t({ bn: 'মুদ্রা', en: 'Currency' })}</label>
            <select id="currency" value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)} style={selectStyle}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{`${c.code} (${c.symbol})`}</option>
              ))}
            </select>
            <label style={optionLabelStyle} htmlFor="tax-percent">{t({ bn: 'কর (%)', en: 'Tax (%)' })}</label>
            <input id="tax-percent" type="number" min="0" max="100" step="0.5" style={inputStyle} value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="shipping">{t({ bn: 'ডেলিভারি খরচ', en: 'Shipping cost' })}</label>
            <input id="shipping" type="number" min="0" step="0.01" style={inputStyle} value={shipping} onChange={(e) => setShipping(e.target.value)} />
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
          <li>{t({ bn: 'আপনার ব্যবসার বিবরণ দিন। তারপর ভেন্ডরের নাম আর ঠিকানা লিখুন।', en: 'Enter your business in Purchase Order Generator. Then the vendor name and address.' })}</li>
          <li>{t({ bn: 'কোথায় পাঠাতে হবে তা ঠিক করুন — আলাদা ঠিকানা হলে Ship to ভরুন, নইলে খালি রাখলে আপনার নিজের ঠিকানাই ব্যবহার হবে।', en: 'Set where it should go. Fill in Ship to for a different address, or leave it empty to use your own.' })}</li>
          <li>{t({ bn: 'আইটেম আর খরচ লিখুন — প্রতি লাইনে একটি, এভাবে: বিবরণ | পরিমাণ | একক দাম। তারপর করের হার আর ডেলিভারি খরচ দিন।', en: 'List the items and costs. One per line as Description | quantity | unit price, then any tax rate and shipping cost.' })}</li>
          <li>{t({ bn: 'পারচেজ অর্ডার বানান চাপুন আর পাঠান। PDF ডাউনলোড করে সরবরাহকারীকে ইমেইল করুন।', en: 'Press Make the purchase order and send it. Download the PDF and email it to the supplier.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'পারচেজ অর্ডার (PO) হলো ক্রেতার লিখিত অর্ডার — কী পাঠাতে হবে, কতগুলো, কোন দামে, কোথায় আর কবে। সরবরাহকারী তাদের ইনভয়েসে PO নম্বর লেখে, তাই টাকা দেওয়ার সময় দুটো মেলানো সহজ হয়।', en: 'A purchase order is the buyer’s written order to a supplier: what to send, how many, at what price, where and by when. The supplier quotes the PO number on their invoice, which makes it easy to match the two when paying.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'পরিমাণ, দাম আর ডেলিভারির ঠিকানা আগে থেকে লিখে রাখলে ডেলিভারিতে ভুল কম হয়। PO নম্বর ধরে ইনভয়েস মেলালে সঙ্গে সঙ্গে বোঝা যায় আপনি যা অর্ডার করেছিলেন তার জন্যই টাকা চাওয়া হচ্ছে কি না।', en: 'Fewer mistakes on delivery: quantities, prices and the delivery address are written down before anything ships. Matching invoices to PO numbers shows straight away whether you were charged for what you ordered.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পারচেজ অর্ডার কি চুক্তি?', en: 'Is a purchase order a contract?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'অনেক জায়গায় সরবরাহকারী গ্রহণ করলেই PO বাধ্যতামূলক হয়ে যায়। সঠিক নিয়ম আপনার দেশ আর সরবরাহকারীর সঙ্গে আপনার চুক্তির ওপর নির্ভর করে।', en: 'In many places a PO becomes binding once the supplier accepts it. The exact rules depend on your country and your agreement with the supplier.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পারচেজ অর্ডারের নম্বর কেমন হওয়া উচিত?', en: 'How should I number purchase orders?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'যেকোনো অনন্য ধরনই চলে। অনেক ব্যবসা বছর আর ক্রমিক নম্বর ব্যবহার করে, যেমন PO-2026-001।', en: 'Any unique pattern works. Many businesses use the year and a sequence, such as PO-2026-001.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পণ্যের কোড কি যোগ করা যায়?', en: 'Can I add product codes?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ। বিবরণের শুরুতে কোড লিখুন, যেমন SKU-1042 A4 paper। লম্বা বিবরণ নিজে থেকেই ভেঙে যায়।', en: 'Put the code at the start of the description, for example SKU-1042 A4 paper. The description column wraps long text.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'যেকোনো ভাষা বা মুদ্রার চিহ্ন কি ব্যবহার করা যায়?', en: 'Can I use any language or currency symbol?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'PDF-এ সাধারণ Helvetica আর Times ফন্ট ব্যবহার হয়, যাতে ইংরেজি আর পশ্চিম ইউরোপের ভাষা, আর $, €, £, ¥ চিহ্ন চলে। টাকার ৳ চিহ্ন লেখা হয় "Tk." হিসেবে, আর ফন্ট যা আঁকতে পারে না তা ? হিসেবে দেখায় — কোন অক্ষর বদলেছে তা ডাউনলোডের নিচের নোটে লেখা থাকে।', en: 'The PDF uses the standard Helvetica and Times fonts, which cover English and Western European languages plus symbols such as $, €, £ and ¥. The taka sign ৳ is written as "Tk.", and anything the font cannot draw is replaced with a question mark and listed in the note under the download.' })}</p>
        </details>
      </div>
    </section>
  );
}
