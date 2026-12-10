// Eduvelto — Packing Slip Generator tool UI (Business batch,
// 6 Dec 2026, PrintxPDF replication). Renders inside
// ToolsDetailPage's PageShell (no own h1 / Breadcrumb). Engine:
// src/lib/tools/packingSlipGenerator.ts (shared drawer in
// businessDocs.ts, jsPDF dynamic import). A packing slip for a
// parcel: ship-to address, order number, items with quantities
// and a tick box for each, no prices. Everything runs in the
// browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, ToolStepHeader, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle, toolCardStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildPackingSlipPdfBytes, calculatePackingSlip } from '../../lib/tools/packingSlipGenerator';
import { formatShortDate, todayIso } from '../../lib/tools/businessDocs';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 80, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const totalsStyle: CSSProperties = { margin: '0 0 8px', fontSize: 15, lineHeight: 1.9, color: 'var(--heading)' };
const exampleButtonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_ITEMS = 'SKU-1042 | A4 paper | 2\nPen | 3';

export function PackingSlipGeneratorTool() {
  const { t, lang } = useLanguage();
  const [shopName, setShopName] = useState('');
  const [shopLines, setShopLines] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerLines, setCustomerLines] = useState('');
  const [itemsText, setItemsText] = useState('');
  const [orderNumber, setOrderNumber] = useState('ORD-1001');
  const [shipDate, setShipDate] = useState(todayIso());
  const [shipMethod, setShipMethod] = useState('');
  const [thankYou, setThankYou] = useState('');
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
      shopName,
      shopLines,
      customerName,
      customerLines,
      itemsText,
      orderNumber,
      shipDate: formatShortDate(shipDate),
      shipMethod,
      thankYou,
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
      const result = calculatePackingSlip(input());
      const bytes = await buildPackingSlipPdfBytes(input());
      setPdfBytes(bytes);
      setSummary(
        t({
          bn: `মোট ইউনিট: ${result.totalUnits}টি — স্লিপে কোনো দাম নেই।`,
          en: `Total units: ${result.totalUnits} — no prices appear on the slip.`,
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
      setDone(t({ bn: 'প্যাকিং স্লিপ তৈরি হয়েছে — নিচে ডাউনলোড করুন।', en: 'The packing slip is ready — download it below.' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : t({ bn: 'প্যাকিং স্লিপ বানানো যায়নি।', en: 'The packing slip could not be built.' }));
    } finally {
      setBusy(false);
    }
  }

  function loadExample(): void {
    setShopName('Mizan Store');
    setShopLines('Dhaka, Bangladesh');
    setCustomerName('Rahim Uddin');
    setCustomerLines('Chittagong, Bangladesh');
    setItemsText(EXAMPLE_ITEMS);
    setShipMethod('Courier');
    setThankYou('Thank you for shopping with us.');
  }

  const downloadName = orderNumber.trim() === '' ? 'packing-slip.pdf' : `packing-slip-${orderNumber.trim().replace(/[^\w.-]+/g, '-')}.pdf`;

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="প্যাকিং স্লিপ জেনারেটর" titleEn="Packing Slip Generator" descBn="পার্সেলের জন্য প্যাকিং স্লিপ ছাপান — পাঠানোর ঠিকানা, অর্ডার নম্বর, পরিমাণসহ আইটেম আর প্রতিটির পাশে টিক দেওয়ার ঘর, কোনো দাম ছাড়া। ব্রাউজারেই চলে, কিছুই আপলোড হয় না।" descEn="Print a packing slip for a parcel: ship-to address, order number, items with quantities and a tick box for each, no prices. It runs entirely in your browser." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={() => void run()}
        runDisabled={itemsText.trim() === ''}
        busy={busy}
        runLabelBn="প্যাকিং স্লিপ বানান"
        runLabelEn="Make the packing slip"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Building…"
        noteBn="স্লিপে দাম থাকে না, তাই উপহারের পার্সেলেও দেওয়া যায়।"
        noteEn="No prices appear anywhere on the slip, which matters when the parcel is a gift."
        dropZone={
          <div style={toolCardStyle}>
            <ToolStepHeader step="1" titleBn="বিবরণ লিখুন" titleEn="Enter the details" />
            <label style={optionLabelStyle} htmlFor="shop-name">{t({ bn: 'আপনার দোকানের নাম', en: 'Your shop name' })}</label>
            <input id="shop-name" style={inputStyle} value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder="Mizan Store" />
            <label style={optionLabelStyle} htmlFor="shop-lines">{t({ bn: 'আপনার ঠিকানা (এক লাইনে একটি করে)', en: 'Your address (one line each)' })}</label>
            <textarea id="shop-lines" style={textareaStyle} value={shopLines} onChange={(e) => setShopLines(e.target.value)} placeholder={'Dhaka, Bangladesh'} />
            <label style={optionLabelStyle} htmlFor="customer-name">{t({ bn: 'ক্রেতার নাম', en: 'Customer name' })}</label>
            <input id="customer-name" style={inputStyle} value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Rahim Uddin" />
            <label style={optionLabelStyle} htmlFor="customer-lines">{t({ bn: 'পাঠানোর ঠিকানা (এক লাইনে একটি করে)', en: 'Shipping address (one line each)' })}</label>
            <textarea id="customer-lines" style={textareaStyle} value={customerLines} onChange={(e) => setCustomerLines(e.target.value)} placeholder={'Chittagong, Bangladesh'} />
            <label style={optionLabelStyle} htmlFor="packing-items">{t({ bn: 'আইটেম — প্রতি লাইনে একটি: বিবরণ | পরিমাণ, অথবা SKU | বিবরণ | পরিমাণ', en: 'Items — one per line: Description | quantity, or SKU | Description | quantity' })}</label>
            <textarea id="packing-items" style={{ ...textareaStyle, minHeight: 120 }} value={itemsText} onChange={(e) => { setItemsText(e.target.value); clearResults(); }} placeholder="SKU-1042 | A4 paper | 2" />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={exampleButtonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'স্লিপের নিয়ম', en: 'Slip options' })}</legend>
            <label style={optionLabelStyle} htmlFor="order-number">{t({ bn: 'অর্ডার নম্বর', en: 'Order number' })}</label>
            <input id="order-number" style={inputStyle} value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="ship-date">{t({ bn: 'পাঠানোর তারিখ', en: 'Ship date' })}</label>
            <input id="ship-date" type="date" style={inputStyle} value={shipDate} onChange={(e) => setShipDate(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="ship-method">{t({ bn: 'পাঠানোর মাধ্যম', en: 'Shipping method' })}</label>
            <input id="ship-method" style={inputStyle} value={shipMethod} onChange={(e) => setShipMethod(e.target.value)} placeholder="Courier" />
            <label style={optionLabelStyle} htmlFor="thank-you">{t({ bn: 'ধন্যবাদের কথা (ঐচ্ছিক)', en: 'Thank-you message (optional)' })}</label>
            <textarea id="thank-you" style={textareaStyle} value={thankYou} onChange={(e) => setThankYou(e.target.value)} placeholder="Thank you for shopping with us." />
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
          <li>{t({ bn: 'আপনার দোকানের বিবরণ দিন। তারপর ক্রেতার নাম আর পাঠানোর ঠিকানা লিখুন।', en: 'Enter your shop details in Packing Slip Generator. Then the customer’s name and shipping address.' })}</li>
          <li>{t({ bn: 'আইটেম লিখুন — প্রতি লাইনে একটি, এভাবে: বিবরণ | পরিমাণ, অথবা SKU | বিবরণ | পরিমাণ। পরিমাণ না লিখলে এক ধরা হয়।', en: 'List the items. One per line as Description | quantity, or SKU | Description | quantity. A line with no quantity counts as one.' })}</li>
          <li>{t({ bn: 'অর্ডার নম্বর, পাঠানোর তারিখ আর মাধ্যম দিন। চাইলে ছোট ধন্যবাদের কথা যোগ করুন।', en: 'Add the order number, ship date and method. Add a short thank-you message if you like.' })}</li>
          <li>{t({ bn: 'প্যাকিং স্লিপ বানান চাপুন আর ছাপান। পার্সেলের ভেতরে ভাঁজ করে দিন।', en: 'Press Make the packing slip and print it. Fold it into the parcel.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'প্যাকিং স্লিপ, বা ডেলিভারি নোট, পার্সেলের ভেতরে যায়। এতে কী প্যাক করা হয়েছে তা লেখা থাকে, যাতে ক্রেতা ভেতরের জিনিস মিলিয়ে দেখতে পারে। এতে দাম লেখা হয় না — পার্সেল উপহার হলে এটাই দরকার।', en: 'A packing slip, or delivery note, goes inside the parcel. It lists what was packed so the customer can check the contents. It leaves prices out, which matters when the parcel is a gift.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'প্রতিটি লাইনে Packed ঘর থাকে — প্যাক করার সময় টিক দিয়ে যান, ভুল কম হয়। নিচে মোট ইউনিট সংখ্যা দেখানো হয়।', en: 'Each line has a Packed box to tick as you go, and the total number of units is shown at the bottom.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এটা কি শিপিং লেবেল বানায়?', en: 'Does it make shipping labels?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। এটা বাক্সের ভেতরে যাওয়া স্লিপ বানায়। ডাকের লেবেল আপনার কুরিয়ার থেকে ছাপান।', en: 'No. It makes the slip that goes inside the box. Print the postage label from your carrier.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'SKU কি যোগ করা যায়?', en: 'Can I include SKUs?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ। প্রতি লাইনে তিনটি অংশ লিখুন — SKU | বিবরণ | পরিমাণ — তাহলে SKU-এর কলাম আসবে।', en: 'Yes. Use three parts per line, SKU | Description | quantity, and a SKU column appears.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'অনেকগুলো স্লিপ একসাথে কি বানানো যায়?', en: 'Can I make many slips at once?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'একবারে একটি স্লিপ। পরের পার্সেলের জন্য অর্ডারের বিবরণ বদলে আবার বোতাম চাপুন।', en: 'One slip per run. Change the order details and press the button again for the next parcel.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'যেকোনো ভাষা বা মুদ্রার চিহ্ন কি ব্যবহার করা যায়?', en: 'Can I use any language or currency symbol?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'PDF-এ সাধারণ Helvetica আর Times ফন্ট ব্যবহার হয়, যাতে ইংরেজি আর পশ্চিম ইউরোপের ভাষা, আর $, €, £, ¥ চিহ্ন চলে। টাকার ৳ চিহ্ন লেখা হয় "Tk." হিসেবে, আর ফন্ট যা আঁকতে পারে না তা ? হিসেবে দেখায় — কোন অক্ষর বদলেছে তা ডাউনলোডের নিচের নোটে লেখা থাকে।', en: 'The PDF uses the standard Helvetica and Times fonts, which cover English and Western European languages plus symbols such as $, €, £ and ¥. The taka sign ৳ is written as "Tk.", and anything the font cannot draw is replaced with a question mark and listed in the note under the download.' })}</p>
        </details>
      </div>
    </section>
  );
}
