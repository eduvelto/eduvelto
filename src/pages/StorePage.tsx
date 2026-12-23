// Eduvelto — Digital Store (owner order 29 Nov 2026, 06:32).
//
// The 4 Gumroad products + 3 Eduvelto-made products (Batch 1, live
// 4 Dec 2026), sold in BDT for Bangladeshi buyers.
// Two honest paths, labelled distinctly:
//   (1) bKash/Nagad (BDT): pay by Send Money, enter the TrxID —
//       the system checks the mobile format, the TrxID format
//       (bKash 10 chars, Nagad 8–10) and that the TrxID was not
//       used before, then the PDF downloads immediately. The
//       receipt is saved in the buyer's browser and shown on
//       screen; an OPTIONAL one-tap button sends the receipt to
//       Eduvelto WhatsApp AFTER the download has started (never
//       before, never blocking it).
//   (2) Gumroad (USD): the international option — instant download
//       on Gumroad, small secondary link only.
// Payment support wording stays neutral; internal order handling
// details are not described on the public page.
// Complaints (owner addition 29 Nov 2026, 06:34): an "অভিযোগ
// করুন" button on every card and on the receipt opens a form
// (type, name, mobile, TrxID when payment/download-related,
// details, REQUIRED payment-proof picture jpg/png max 5 MB).
// Eduvelto's own tools, questions and lessons stay FREE — these
// products are separate paid digital products.

import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { CopyNumberButton } from '../components/DonationMethods';
import { useLanguage } from '../i18n/LanguageContext';
import { db } from '../firebase';
import { storage } from '../firebase-storage';
import { QPG_PAYMENT_NUMBER } from '../lib/qpgPricing';
import { requestStoreReceiptViaApi } from '../lib/whatsappReceipt';
import { downloadStoreProduct, isRedownloadExpired } from '../lib/storeDownload';
import {
  buildStoreHelpMessage,
  buildStoreHelpMessengerUrl,
  buildStoreHelpWhatsAppUrl,
  buildStoreReceiptWhatsAppUrl,
  COMPLAINT_TYPES,
  COMPLAINT_TYPE_LABELS,
  isStoreProductOnSale,
  isTrxIdRequiredForComplaint,
  isValidComplaintTrxId,
  isValidStoreMobile,
  isValidStoreTrxId,
  loadStoreReceipts,
  normalizeStoreMobile,
  normalizeStoreTrxId,
  saveStoreReceipt,
  STORE_BDT,
  STORE_PRODUCTS,
  storeProductById,
  submitStoreComplaint,
  submitStoreOrder,
  uploadComplaintImage,
  validateComplaintImage,
  type ComplaintType,
  type PaymentMethod,
  type StoreProduct,
  type StoreProductId,
  type StoreReceipt,
} from '../lib/store';
import { hasUsdCheckout, storeBridgePath, storeLandingPath } from '../lib/storeLanding';
import { STORE_CATEGORIES } from '../lib/storeCategories';
import { STORE_LANDING } from '../lib/storeLandingMeta';

export function bnNum(n: number): string {
  return String(n)
    .split('')
    .map((d) => '০১২৩৪৫৬৭৮৯'[Number(d)])
    .join('');
}

/** bKash / Nagad method card — the SAME presentation as the approved
 *  support modal (compact): name, Personal • Send Money, the number
 *  shown directly, one-click copy. */
function PayMethodCard({ nameBn, nameEn }: { nameBn: string; nameEn: string }) {
  const { t } = useLanguage();
  return (
    <div
      data-method={nameEn.toLowerCase()}
      style={{
        border: '1px solid var(--line)',
        borderRadius: 12,
        padding: '12px 14px',
        background: 'var(--teal-soft)',
      }}
    >
      <p style={{ margin: '0 0 4px', fontWeight: 700, fontSize: 16 }}>
        {t({ bn: nameBn, en: nameEn })}
      </p>
      <p style={{ margin: '0 0 6px', color: 'var(--muted)', fontSize: 14 }}>
        Personal • Send Money
      </p>
      <p
        style={{
          margin: '0 0 10px',
          fontWeight: 700,
          fontSize: 17,
          letterSpacing: 0.5,
          wordBreak: 'break-all',
        }}
      >
        {QPG_PAYMENT_NUMBER}
      </p>
      <CopyNumberButton number={QPG_PAYMENT_NUMBER} />
    </div>
  );
}

/** Modal shell — same pattern as SupportModal: renders nothing while
 *  closed (SSR/prerender-safe), closes on Escape, on the overlay
 *  click, or on the close button. */
function StoreModal({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const { t } = useLanguage();
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--surface, #fff)',
          color: 'var(--ink, #1a2b1a)',
          borderRadius: 16,
          padding: '20px 20px 16px',
          maxWidth: 560,
          width: '100%',
          maxHeight: '88vh',
          overflowY: 'auto',
          boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontFamily: "'EduDigits','Poppins','Hind Siliguri',system-ui,sans-serif" }}>
            {label}
          </h2>
          <button
            type="button"
            className="ev-btn ev-btn-sm"
            aria-label={t({ bn: 'বন্ধ করুন', en: 'Close' })}
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function startDownload(product: StoreProduct, receipt?: StoreReceipt): void { void downloadStoreProduct(product, receipt); }

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid var(--line)',
  borderRadius: 10,
  fontSize: 16,
  background: 'var(--surface, #fff)',
  color: 'var(--ink, #1a2b1a)',
  boxSizing: 'border-box',
};

export function PaymentModal({
  product,
  onClose,
  onSuccess,
}: {
  product: StoreProduct;
  onClose: () => void;
  onSuccess: (receipt: StoreReceipt) => void;
}) {
  const { t, lang } = useLanguage();
  const priceBdt = STORE_BDT[product.id];
  const [method, setMethod] = useState<PaymentMethod>('bkash');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [trxId, setTrxId] = useState('');
  const [error, setError] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [doneReceipt, setDoneReceipt] = useState<StoreReceipt | null>(null);
  const priceShown = lang === 'bn' ? `৳${bnNum(priceBdt)}` : `৳${priceBdt}`;

  // Withdrawn products are never sold — no payment form, even if
  // a stale page still tries to open one. Payment separation
  // (23 Dec 2026 audit P0): this bKash/Nagad form exists ONLY on
  // the Bangla store; the English store never opens it.
  if (!isStoreProductOnSale(product) || lang !== 'bn') return null;

  async function handleSubmit() {
    setError('');
    setShowHelp(false);
    if (name.trim().length === 0) {
      setError(t({ bn: 'নাম লিখুন।', en: 'Please enter your name.' }));
      return;
    }
    if (!isValidStoreMobile(mobile)) {
      setError(
        t({
          bn: 'সঠিক মোবাইল নম্বর দিন — ১১ সংখ্যা, ০১৩–০১৯ দিয়ে শুরু।',
          en: 'Enter a valid mobile number — 11 digits, starting 013–019.',
        }),
      );
      return;
    }
    if (!isValidStoreTrxId(trxId, method)) {
      setError(
        method === 'bkash'
          ? t({
              bn: 'বিকাশ TrxID ১০ অক্ষরের হয় — অ্যাপ/SMS থেকে ঠিকভাবে কপি করুন।',
              en: 'A bKash TrxID is 10 characters — copy it exactly from the app/SMS.',
            })
          : t({
              bn: 'নগদ TrxID ৮–১০ অক্ষরের হয় — অ্যাপ/SMS থেকে ঠিকভাবে কপি করুন।',
              en: 'A Nagad TrxID is 8–10 characters — copy it exactly from the app/SMS.',
            }),
      );
      return;
    }
    setBusy(true);
    const res = await submitStoreOrder(
      { name: name.trim(), mobile, method, productId: product.id, trxId },
      db,
    );
    setBusy(false);
    if (!res.ok) {
      if (res.reason === 'duplicate') {
        setShowHelp(true);
        setError(
          t({
            bn: 'এই TrxID দিয়ে আগেই ডাউনলোড হয়েছে — অন্য TrxID ব্যবহার করুন।',
            en: 'This TrxID was already used for a download — please use another TrxID.',
          }),
        );
      } else if (res.reason === 'invalid') {
        setError(
          t({
            bn: 'তথ্যগুলো আবার যাচাই করে দিন।',
            en: 'Please check the details and try again.',
          }),
        );
      } else {
        setShowHelp(true);
        setError(
          t({
            bn: 'এখন অর্ডার নেওয়া যাচ্ছে না — একটু পরে আবার চেষ্টা করুন।',
            en: 'Orders cannot be placed right now — please try again shortly.',
          }),
        );
      }
      return;
    }
    const receipt: StoreReceipt = {
      orderId: res.orderId,
      productId: product.id,
      productName: product.nameEn,
      amount: priceBdt,
      trxId: normalizeStoreTrxId(trxId),
      name: name.trim(),
      mobile: normalizeStoreMobile(mobile),
      method,
      time: new Date().toISOString(),
    };
    // The download starts FIRST — the receipt (and its WhatsApp
    // button) only appears after it has started.
    startDownload(product, receipt);
    saveStoreReceipt(receipt);
    // WhatsApp API receipt (29 Nov 2026): DISABLED until the token +
    // approved receipt template exist — requestStoreReceiptViaApi
    // returns immediately without any network call while disabled,
    // so the wa.me button below stays the only receipt path. When
    // enabled it sends the receipt template to the buyer's mobile
    // (fire-and-forget: never blocks the download, never fails the
    // order).
    void requestStoreReceiptViaApi(receipt);
    onSuccess(receipt);
    setDoneReceipt(receipt);
  }

  if (doneReceipt) {
    return (
      <StoreModal label={t({ bn: 'পেমেন্ট সম্পন্ন', en: 'Payment complete' })} onClose={onClose}>
        <div data-payment-success={product.id}>
          <p style={{ margin: '12px 0 8px', fontWeight: 800, fontSize: 19 }}>
            {t({ bn: '✅ ডাউনলোড শুরু হয়েছে!', en: '✅ Your download has started!' })}
          </p>
          <p style={{ margin: '0 0 14px', lineHeight: 1.8 }}>
            {t({
              bn: 'এবার এক চাপেই পেমেন্টের সব তথ্য WhatsApp-এ পাঠিয়ে দিন — প্রোডাক্ট, পরিমাণ, TrxID, অর্ডার আইডি সব লেখা থাকবে, শুধু Send চাপলেই হবে।',
              en: 'Now send all your payment details on WhatsApp in one tap — product, amount, TrxID and order ID are already written, just press Send.',
            })}
          </p>
          <a
            className="ev-btn"
            data-whatsapp-send-details
            href={buildStoreReceiptWhatsAppUrl(doneReceipt, lang === 'bn' ? 'bn' : 'en')}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 56, fontWeight: 800, fontSize: 17, textAlign: 'center', boxSizing: 'border-box' }}
          >
            {t({ bn: '💬 WhatsApp-এ তথ্য পাঠান', en: '💬 Send details on WhatsApp' })}
          </a>
          <button type="button" className="ev-btn" data-payment-done onClick={onClose} style={{ width: '100%', minHeight: 48, marginTop: 12, fontWeight: 700 }}>
            {t({ bn: 'সম্পন্ন', en: 'Done' })}
          </button>
          <p style={{ margin: '12px 0 0', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {t({
              bn: 'WhatsApp-এ পাঠানো ঐচ্ছিক — না পাঠালেও ডাউনলোড সম্পূর্ণ। সমস্যা হলে এই তথ্যই আমাদের দ্রুত সাহায্য করতে সাহায্য করবে।',
              en: 'Sending on WhatsApp is optional — your download is complete either way. These details help us assist you quickly if anything goes wrong.',
            })}
          </p>
        </div>
      </StoreModal>
    );
  }

  return (
    <StoreModal
      label={t({ bn: 'বিকাশ/নগদে কিনুন', en: 'Buy with bKash/Nagad' })}
      onClose={onClose}
    >
      <div data-payment-modal={product.id}>
        <p style={{ margin: '12px 0 4px', fontWeight: 700 }}>{lang === 'bn' ? STORE_LANDING[product.id].titleBn : product.nameEn}</p>
        <p style={{ margin: '0 0 14px', color: 'var(--muted)' }}>
          {product.fileKind === 'zip'
            ? t({ bn: `মূল্য: ${priceShown} — ZIP ডাউনলোড`, en: `Price: ${priceShown} — ZIP download` })
            : t({ bn: `মূল্য: ${priceShown} — PDF ডাউনলোড`, en: `Price: ${priceShown} — PDF download` })}
        </p>
        <p style={{ margin: '0 0 8px', fontWeight: 700 }}>
          {t({ bn: `১. এই নম্বরে ঠিক ${priceShown} Send Money করুন`, en: `1. Send Money exactly ${priceShown} to this number` })}
        </p>
        <p data-send-money-warning style={{ margin: '0 0 12px', lineHeight: 1.7, border: '1px solid #D9A441', borderRadius: 10, padding: '8px 12px', fontWeight: 700 }}>
          {t({ bn: `শুধু Send Money করুন — Payment বা Cash Out করবেন না। পাঠানোর পরিমাণ: ${priceShown}।`, en: `Use Send Money only — do not use Payment or Cash Out. Amount to send: ${priceShown}.` })}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
          <PayMethodCard nameBn="বিকাশ" nameEn="bKash" />
          <PayMethodCard nameBn="নগদ" nameEn="Nagad" />
        </div>
        <p style={{ margin: '0 0 8px', fontWeight: 700 }}>
          {t({ bn: '২. পেমেন্টের তথ্য দিন', en: '2. Enter the payment details' })}
        </p>
        <div style={{ display: 'flex', gap: 16, marginBottom: 10 }}>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input
              type="radio"
              name="pay-method"
              data-method="bkash"
              checked={method === 'bkash'}
              onChange={() => setMethod('bkash')}
            />
            bKash
          </label>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input
              type="radio"
              name="pay-method"
              data-method="nagad"
              checked={method === 'nagad'}
              onChange={() => setMethod('nagad')}
            />
            Nagad
          </label>
        </div>
        <label style={{ display: 'block', marginBottom: 10 }}>
          <span style={{ display: 'block', marginBottom: 4 }}>{t({ bn: 'আপনার নাম', en: 'Your name' })}</span>
          <input
            data-field="name"
            type="text"
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            placeholder={t({ bn: 'যেমন: রহিম উদ্দিন', en: 'e.g. Rahim Uddin' })}
            style={inputStyle}
          />
        </label>
        <label style={{ display: 'block', marginBottom: 10 }}>
          <span style={{ display: 'block', marginBottom: 4 }}>
            {t({ bn: 'পেমেন্টের মোবাইল নম্বর (১১ সংখ্যা)', en: 'Payment mobile number (11 digits)' })}
          </span>
          <input
            data-field="mobile"
            type="tel"
            value={mobile}
            maxLength={17}
            inputMode="tel"
            onChange={(e) => setMobile(e.target.value)}
            placeholder="01712345678"
            style={inputStyle}
          />
        </label>
        <label style={{ display: 'block', marginBottom: 12 }}>
          <span style={{ display: 'block', marginBottom: 4 }}>
            {method === 'bkash'
              ? t({ bn: 'বিকাশ TrxID (১০ অক্ষর)', en: 'bKash TrxID (10 characters)' })
              : t({ bn: 'নগদ TrxID (৮–১০ অক্ষর)', en: 'Nagad TrxID (8–10 characters)' })}
          </span>
          <input
            data-field="trxid"
            type="text"
            value={trxId}
            maxLength={14}
            autoCapitalize="characters"
            onChange={(e) => setTrxId(e.target.value)}
            placeholder={method === 'bkash' ? 'AB12CD34EF' : '72K89Q1X'}
            style={inputStyle}
          />
        </label>
        {error ? (
          <p data-form-error style={{ color: '#b00020', margin: '0 0 12px', lineHeight: 1.6 }}>
            {error}
          </p>
        ) : null}
        {showHelp ? (
          <a
            className="ev-btn"
            data-whatsapp-help
            href={buildStoreHelpWhatsAppUrl(
              { productName: product.nameEn, trxId: normalizeStoreTrxId(trxId), method, mobile, name, amount: priceBdt },
              lang === 'bn' ? 'bn' : 'en',
            )}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'block', textAlign: 'center', fontWeight: 700, marginBottom: 12 }}
          >
            {t({
              bn: 'পেমেন্ট করে থাকলে TrxIDসহ WhatsApp-এ সাহায্য নিন',
              en: 'Already paid? Get help on WhatsApp with your TrxID',
            })}
          </a>
        ) : null}
        <div data-message-options style={{ border: '1px solid #D9A441', borderRadius: 12, padding: '12px 14px', marginBottom: 12 }}>
          <p style={{ margin: '0 0 10px', fontWeight: 800, lineHeight: 1.6 }}>
            {t({
              bn: 'ভেরিফাই না হলে বা সাহায্য লাগলে সরাসরি মেসেজ করুন — আমরা Page ইনবক্স থেকে উত্তর দেব। আপনার তথ্য লেখা থাকবে, শুধু Send চাপুন।',
              en: 'If verification fails or you need help, message us directly — we reply from the Page inbox. Your details are already written, just press Send.',
            })}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <a
              className="ev-btn"
              data-messenger-message
              href={buildStoreHelpMessengerUrl(
                { productName: product.nameEn, trxId: normalizeStoreTrxId(trxId) || '-', method, mobile, name, amount: priceBdt },
                lang === 'bn' ? 'bn' : 'en',
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                try {
                  void navigator.clipboard?.writeText(
                    buildStoreHelpMessage(
                      { productName: product.nameEn, trxId: normalizeStoreTrxId(trxId) || '-', method, mobile, name, amount: priceBdt },
                      lang === 'bn' ? 'bn' : 'en',
                    ),
                  );
                } catch { /* clipboard is only a fallback */ }
              }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 52, fontWeight: 800, textAlign: 'center', boxSizing: 'border-box' }}
            >
              {t({ bn: '💬 Page-এ মেসেজ', en: '💬 Message the Page' })}
            </a>
            <a
              className="ev-btn"
              data-whatsapp-message
              href={buildStoreHelpWhatsAppUrl(
                { productName: product.nameEn, trxId: normalizeStoreTrxId(trxId) || '-', method, mobile, name, amount: priceBdt },
                lang === 'bn' ? 'bn' : 'en',
              )}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 52, fontWeight: 800, textAlign: 'center', boxSizing: 'border-box' }}
            >
              {t({ bn: '💬 WhatsApp মেসেজ', en: '💬 WhatsApp message' })}
            </a>
          </div>
        </div>
        <button
          type="button"
          className="ev-btn"
          data-submit-order
          disabled={busy}
          onClick={() => void handleSubmit()}
          style={{ width: '100%', fontWeight: 700 }}
        >
          {busy
            ? t({ bn: 'যাচাই হচ্ছে…', en: 'Verifying…' })
            : t({ bn: 'ভেরিফাই ও ডাউনলোড করুন', en: 'Verify & Download' })}
        </button>
        <p style={{ margin: '12px 0 0', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
          {t({
            bn: 'পেমেন্টের পর পাওয়া সঠিক TrxIDটি দিন। কোনো সমস্যা হলে WhatsApp-এ মেসেজ করুন, আমরা সাহায্য করব।',
            en: 'Enter the correct TrxID you received after payment. If you face any problem, message us on WhatsApp and we will help.',
          })}
        </p>
      </div>
    </StoreModal>
  );
}

export function ComplaintModal({
  product,
  onClose,
}: {
  product: StoreProduct;
  onClose: () => void;
}) {
  const { t, lang } = useLanguage();
  const [type, setType] = useState<ComplaintType>('payment-not-downloaded');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [trxId, setTrxId] = useState('');
  const [details, setDetails] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const trxRequired = isTrxIdRequiredForComplaint(type);

  // Payment separation (23 Dec 2026): the complaint form asks for a
  // bKash/Nagad TrxID, so it exists only on the Bangla store; the
  // English store routes problems to WhatsApp instead.
  if (lang !== 'bn') return null;

  function onFileChange(f: File | null) {
    setFile(f);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(f ? URL.createObjectURL(f) : '');
  }

  async function handleSubmit() {
    setError('');
    const img = validateComplaintImage(file);
    if (!img.ok) {
      setError(
        img.reason === 'missing'
          ? t({
              bn: 'পেমেন্টের প্রমাণের ছবি দিন — ছবি ছাড়া অভিযোগ জমা হয় না।',
              en: 'Attach a picture of the payment proof — a complaint cannot be submitted without a picture.',
            })
          : img.reason === 'type'
            ? t({ bn: 'শুধু JPG বা PNG ছবি দেওয়া যায়।', en: 'Only JPG or PNG pictures are accepted.' })
            : t({ bn: 'ছবি ৫ MB-এর বেশি হলে চলবে না।', en: 'The picture must be 5 MB or smaller.' }),
      );
      return;
    }
    if (name.trim().length === 0) {
      setError(t({ bn: 'নাম লিখুন।', en: 'Please enter your name.' }));
      return;
    }
    if (!isValidStoreMobile(mobile)) {
      setError(
        t({
          bn: 'সঠিক মোবাইল নম্বর দিন — ১১ সংখ্যা, ০১৩–০১৯ দিয়ে শুরু।',
          en: 'Enter a valid mobile number — 11 digits, starting 013–019.',
        }),
      );
      return;
    }
    if (trxRequired && !isValidComplaintTrxId(trxId)) {
      setError(
        t({
          bn: 'এই অভিযোগের জন্য TrxID দিতে হবে (৮–১০ অক্ষর) — অ্যাপ/SMS থেকে কপি করুন।',
          en: 'A TrxID (8–10 characters) is required for this complaint — copy it from the app/SMS.',
        }),
      );
      return;
    }
    if (!trxRequired && trxId.trim() !== '' && !isValidComplaintTrxId(trxId)) {
      setError(
        t({
          bn: 'TrxID ৮–১০ অক্ষরের হয় — ঠিকভাবে কপি করুন, বা খালি রাখুন।',
          en: 'A TrxID is 8–10 characters — copy it exactly, or leave it blank.',
        }),
      );
      return;
    }
    if (!file) return;
    setBusy(true);
    const up = await uploadComplaintImage(file, product.id, storage);
    if (!up.ok) {
      setBusy(false);
      setError(
        t({
          bn: 'ছবি আপলোড করা যায়নি — একটু পরে আবার চেষ্টা করুন।',
          en: 'The picture could not be uploaded — please try again shortly.',
        }),
      );
      return;
    }
    const res = await submitStoreComplaint(
      {
        type,
        name: name.trim(),
        mobile,
        trxId,
        details,
        imagePath: up.path,
        productId: product.id,
      },
      db,
    );
    setBusy(false);
    if (!res.ok) {
      setError(
        t({
          bn: 'অভিযোগ জমা করা যায়নি — একটু পরে আবার চেষ্টা করুন।',
          en: 'The complaint could not be submitted — please try again shortly.',
        }),
      );
      return;
    }
    // Console handle for the live-verify probe (to delete the test
    // complaint afterwards) — not shown to the buyer.
    if (typeof console !== 'undefined') console.info('[store] complaint submitted', res.complaintId);
    setDone(true);
  }

  if (done) {
    return (
      <StoreModal label={t({ bn: 'অভিযোগ করুন', en: 'File a Complaint' })} onClose={onClose}>
        <p style={{ margin: '14px 0 0', lineHeight: 1.8 }}>
          {t({
            bn: 'অভিযোগ জমা হয়েছে — মালিক দেখে জানাবেন।',
            en: 'Your complaint has been submitted — the owner will look into it and get back to you.',
          })}
        </p>
        <button type="button" className="ev-btn" onClick={onClose} style={{ marginTop: 14 }}>
          {t({ bn: 'ঠিক আছে', en: 'OK' })}
        </button>
      </StoreModal>
    );
  }

  // Bangla-store payment complaints only (23 Dec 2026 P0 gate);
  // English-store support goes through WhatsApp.
  if (lang !== 'bn') return null;
  return (
    <StoreModal label={t({ bn: 'অভিযোগ করুন', en: 'File a Complaint' })} onClose={onClose}>
      <div data-complaint-modal={product.id}>
        <p style={{ margin: '12px 0 14px', fontWeight: 700 }}>{product.nameEn}</p>
        <label style={{ display: 'block', marginBottom: 10 }}>
          <span style={{ display: 'block', marginBottom: 4 }}>
            {t({ bn: 'অভিযোগের ধরন', en: 'Complaint type' })}
          </span>
          <select
            data-field="type"
            value={type}
            onChange={(e) => setType(e.target.value as ComplaintType)}
            style={inputStyle}
          >
            {COMPLAINT_TYPES.map((ct) => (
              <option key={ct} value={ct}>
                {t(COMPLAINT_TYPE_LABELS[ct])}
              </option>
            ))}
          </select>
        </label>
        <label style={{ display: 'block', marginBottom: 10 }}>
          <span style={{ display: 'block', marginBottom: 4 }}>{t({ bn: 'আপনার নাম', en: 'Your name' })}</span>
          <input
            data-field="name"
            type="text"
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            style={inputStyle}
          />
        </label>
        <label style={{ display: 'block', marginBottom: 10 }}>
          <span style={{ display: 'block', marginBottom: 4 }}>
            {t({ bn: 'মোবাইল নম্বর (১১ সংখ্যা)', en: 'Mobile number (11 digits)' })}
          </span>
          <input
            data-field="mobile"
            type="tel"
            value={mobile}
            maxLength={17}
            inputMode="tel"
            onChange={(e) => setMobile(e.target.value)}
            placeholder="01712345678"
            style={inputStyle}
          />
        </label>
        <label style={{ display: 'block', marginBottom: 10 }}>
          <span style={{ display: 'block', marginBottom: 4 }}>
            {t({ bn: 'TrxID', en: 'TrxID' })}
            {trxRequired
              ? t({ bn: ' (আবশ্যক)', en: ' (required)' })
              : t({ bn: ' (যদি থাকে)', en: ' (if you have one)' })}
          </span>
          <input
            data-field="trxid"
            type="text"
            value={trxId}
            maxLength={14}
            autoCapitalize="characters"
            onChange={(e) => setTrxId(e.target.value)}
            placeholder="AB12CD34EF"
            style={inputStyle}
          />
        </label>
        <label style={{ display: 'block', marginBottom: 10 }}>
          <span style={{ display: 'block', marginBottom: 4 }}>
            {t({ bn: 'বিস্তারিত (ঐচ্ছিক)', en: 'Details (optional)' })}
          </span>
          <textarea
            data-field="details"
            value={details}
            maxLength={2000}
            rows={3}
            onChange={(e) => setDetails(e.target.value)}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </label>
        <label style={{ display: 'block', marginBottom: 6 }}>
          <span style={{ display: 'block', marginBottom: 4 }}>
            {t({ bn: 'পেমেন্টের প্রমাণের ছবি — আবশ্যক (JPG/PNG, সর্বোচ্চ ৫ MB)', en: 'Payment-proof picture — required (JPG/PNG, max 5 MB)' })}
          </span>
          <input
            data-field="picture"
            type="file"
            accept="image/jpeg,image/png"
            onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
            style={inputStyle}
          />
        </label>
        {file ? (
          <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14 }}>
            {file.name} — {(file.size / 1024).toFixed(0)} KB
          </p>
        ) : null}
        {previewUrl ? (
          <img
            src={previewUrl}
            alt=""
            style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 10, marginBottom: 10 }}
          />
        ) : null}
        {error ? (
          <p data-form-error style={{ color: '#b00020', margin: '0 0 12px', lineHeight: 1.6 }}>
            {error}
          </p>
        ) : null}
        <button
          type="button"
          className="ev-btn"
          data-submit-complaint
          disabled={busy}
          onClick={() => void handleSubmit()}
          style={{ width: '100%', fontWeight: 700 }}
        >
          {busy
            ? t({ bn: 'জমা হচ্ছে…', en: 'Submitting…' })
            : t({ bn: 'অভিযোগ জমা দিন', en: 'Submit Complaint' })}
        </button>
      </div>
    </StoreModal>
  );
}

export function ReceiptCard({
  receipt,
  onComplaint,
}: {
  receipt: StoreReceipt;
  onComplaint: (product: StoreProduct) => void;
}) {
  const { t, lang } = useLanguage();
  const product = STORE_PRODUCTS.find((p) => p.id === receipt.productId) ?? STORE_PRODUCTS[0];
  const priceShown = lang === 'bn' ? `৳${bnNum(receipt.amount)}` : `৳${receipt.amount}`;
  const when = new Date(receipt.time).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  return (
    <div
      data-receipt
      style={{
        border: '2px solid var(--teal)',
        borderRadius: 14,
        padding: 16,
        marginBottom: 20,
        background: 'var(--teal-soft)',
      }}
    >
      <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
        {t({ bn: 'ডাউনলোড হয়েছে — আপনার রিসিপ্ট', en: 'Downloaded — your receipt' })}
      </h2>
      <dl style={{ margin: 0, lineHeight: 1.9 }}>
        <div><dt style={{ display: 'inline', fontWeight: 700 }}>{t({ bn: 'প্রোডাক্ট: ', en: 'Product: ' })}</dt><dd style={{ display: 'inline', margin: 0 }}>{receipt.productName}</dd></div>
        {/* Payment separation (23 Dec 2026): a past Bangla-store
            receipt keeps its download on the English store, but the
            BDT price, TrxID and buyer details are Bangla-store only. */}
        {lang === 'bn' ? (
          <>
            <div><dt style={{ display: 'inline', fontWeight: 700 }}>{t({ bn: 'মূল্য: ', en: 'Price: ' })}</dt><dd style={{ display: 'inline', margin: 0 }}>{priceShown}</dd></div>
            <div><dt style={{ display: 'inline', fontWeight: 700 }}>TrxID: </dt><dd style={{ display: 'inline', margin: 0 }}><code>{receipt.trxId}</code></dd></div>
            <div><dt style={{ display: 'inline', fontWeight: 700 }}>{t({ bn: 'নাম: ', en: 'Name: ' })}</dt><dd style={{ display: 'inline', margin: 0 }}>{receipt.name}</dd></div>
            <div><dt style={{ display: 'inline', fontWeight: 700 }}>{t({ bn: 'মোবাইল: ', en: 'Mobile: ' })}</dt><dd style={{ display: 'inline', margin: 0 }}>{receipt.mobile}</dd></div>
          </>
        ) : null}
        <div><dt style={{ display: 'inline', fontWeight: 700 }}>{t({ bn: 'সময়: ', en: 'Time: ' })}</dt><dd style={{ display: 'inline', margin: 0 }}>{when}</dd></div>
      </dl>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
        <button
          type="button"
          className="ev-btn ev-btn-sm"
          data-redownload
          disabled={isRedownloadExpired(receipt)}
          onClick={() => startDownload(product, receipt)}
        >
          {isRedownloadExpired(receipt) ? t({ bn: 'আবার ডাউনলোডের সময় শেষ — WhatsApp-এ জানান', en: 'Re-download window ended — message us on WhatsApp' }) : t({ bn: 'আবার ডাউনলোড করুন', en: 'Download again' })}
        </button>
        {!isRedownloadExpired(receipt) ? (
          <a
            className="ev-btn ev-btn-sm"
            data-direct-download
            href={product.pdfPath}
            download={product.pdfFilename}
          >
            {t({ bn: 'সরাসরি ডাউনলোড লিংক', en: 'Direct download link' })}
          </a>
        ) : null}
        {lang === 'bn' ? (
        <a
          className="ev-btn ev-btn-sm"
          data-whatsapp-receipt
          href={buildStoreReceiptWhatsAppUrl(receipt, lang === 'bn' ? 'bn' : 'en')}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t({ bn: 'রিসিপ্ট WhatsApp-এ পাঠান', en: 'Send receipt on WhatsApp' })}
        </a>
        ) : null}
        {lang === 'bn' ? (
          <button
            type="button"
            className="ev-btn ev-btn-sm"
            data-complaint={receipt.productId}
            onClick={() => onComplaint(product)}
          >
            {t({ bn: 'অভিযোগ করুন', en: 'File a Complaint' })}
          </button>
        ) : null}
      </div>
      <p style={{ margin: '10px 0 0', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
        {t({
          bn: 'ডাউনলোড শুরু না হলে “সরাসরি ডাউনলোড লিংক” বোতামে চাপুন। রিসিপ্ট পাঠানো ঐচ্ছিক — না পাঠালেও ডাউনলোড সম্পূর্ণ। রিসিপ্টটি আপনার ব্রাউজারে সংরক্ষিত আছে।',
          en: 'If the download did not start, tap the “Direct download link” button. Sending the receipt is optional — the download is complete either way.',
        })}
      </p>
    </div>
  );
}

export function ProductCard({
  product,
  onBuy,
  onComplaint,
}: {
  product: StoreProduct;
  onBuy: (product: StoreProduct) => void;
  onComplaint: (product: StoreProduct) => void;
}) {
  const { t, lang } = useLanguage();
  const onSale = isStoreProductOnSale(product);
  const priceBdt = STORE_BDT[product.id];
  const priceShown = lang === 'bn' ? `৳${bnNum(priceBdt)}` : `৳${priceBdt}`;
  return (
    <article
      id={product.id}
      data-product={product.id}
      style={{
        border: '1px solid var(--line)',
        borderRadius: 14,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        background: 'var(--surface, #fff)',
        scrollMarginTop: 150,
      }}
    >
      <h2 style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>{lang === 'bn' ? STORE_LANDING[product.id].titleBn : product.nameEn}</h2>
      {lang === 'bn' ? (<p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{product.nameEn}</p>) : null}
      <p style={{ margin: 0, lineHeight: 1.7, color: 'var(--muted)' }}>
        {t({ bn: product.lineBn, en: product.lineEn })}
      </p>
      {onSale ? (
        <p style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 800 }}>
          {/* Payment separation (23 Dec 2026 P0): bn shows the BDT
              price; en shows the USD price only where a USD
              checkout exists, otherwise no invented price. */}
          {lang === 'bn'
            ? priceShown
            : hasUsdCheckout(product)
              ? `$${product.priceUsd}`
              : t({ bn: '', en: 'International checkout coming soon' })}
          <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--muted)' }}>
            {product.fileKind === 'zip'
              ? t({ bn: ' — ZIP ডাউনলোড', en: ' — ZIP download' })
              : t({ bn: ' — PDF ডাউনলোড', en: ' — PDF download' })}
          </span>
        </p>
      ) : (
        <p data-withdrawn={product.id} style={{ margin: '4px 0 0', fontSize: 16, fontWeight: 800 }}>
          {t({ bn: 'আর বিক্রি হয় না', en: 'No longer sold' })}
        </p>
      )}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
        {onSale && lang === 'bn' ? (
          <button
            type="button"
            className="ev-btn"
            data-buy={product.id}
            onClick={() => onBuy(product)}
            style={{ fontWeight: 700 }}
          >
            {t({ bn: 'বিকাশ/নগদে কিনুন', en: 'Buy with bKash/Nagad' })}
          </button>
        ) : null}
        {onSale && lang !== 'bn' && hasUsdCheckout(product) ? (
          <a
            className="ev-btn"
            data-buy-usd={product.id}
            href={product.gumroadUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontWeight: 700 }}
          >
            {`Buy in USD — $${product.priceUsd}`}
          </a>
        ) : null}
        {onSale && lang !== 'bn' && !hasUsdCheckout(product) ? (
          <Link className="ev-btn" data-buy-contact={product.id} to="/whatsapp" style={{ fontWeight: 700 }}>
            Ask on WhatsApp
          </Link>
        ) : null}
        {product.samplePath ? (
          <a className="ev-btn ev-btn-sm" data-sample={product.id} href={product.samplePath} target="_blank" rel="noopener noreferrer">
            {t({ bn: 'ফ্রি স্যাম্পল দেখুন', en: 'View free sample' })}
          </a>
        ) : null}
        <Link className="ev-btn ev-btn-sm" data-landing={product.id} to={storeLandingPath(product)}>
          {t({ bn: 'আলাদা পেজে দেখুন', en: 'View on its own page' })}
        </Link>
        {lang === 'bn' ? (
          <button
            type="button"
            className="ev-btn ev-btn-sm"
            data-complaint={product.id}
            onClick={() => onComplaint(product)}
          >
            {t({ bn: 'অভিযোগ করুন', en: 'File a Complaint' })}
          </button>
        ) : null}
      </div>
      {onSale ? (
        <p style={{ margin: '6px 0 0', fontSize: 14 }}>
          {/* Bridge to the other store, where that audience's
              payment method lives (23 Dec 2026 P0 separation). */}
          <a data-store-bridge={product.id} href={storeBridgePath(product, lang === 'bn' ? 'bn' : 'en')}>
            {t({
              bn: 'বাংলাদেশের বাইরে থেকে কিনতে চাইলে English store দেখুন',
              en: 'Buying from Bangladesh? Open the Bangla store',
            })}
          </a>
        </p>
      ) : null}
    </article>
  );
}

/** Display order (owner 4 Dec 2026, highlight the store): the three
 *  newest products (Batch 1, live 4 Dec 2026) first, then the older
 *  four. The canonical STORE_PRODUCTS array in lib/store.ts is
 *  untouched — only the page's display order changes. */
const STORE_DISPLAY_ORDER: StoreProductId[] = ['p115', 'p116', 'p117', 'p118', 'p119', 'p120', 'p121', 'p122', 'p123', 'p124', 'p125', 'p126', 'p127', 'p128', 'p129', 'p111', 'p112', 'p113', 'p114', 'p110', 'p109', 'p108', 'p107', 'p106', 'p105', 'p104', 'p103', 'p102', 'p101', 'p100', 'p99', 'p98', 'p97', 'p96', 'p95', 'p94', 'p93', 'p92', 'p91', 'p83', 'p82', 'p81', 'p80', 'p79', 'p78', 'p77', 'p76', 'p75', 'p74', 'p73', 'p72', 'p71', 'p70', 'p69', 'p68', 'p67', 'p66', 'p65', 'p64', 'p63', 'p62', 'p61', 'p60', 'p59', 'p53', 'p54', 'p55', 'p56', 'p57', 'p58', 'p49', 'p50', 'p51', 'p52', 'p48', 'p46', 'p47', 'p34', 'p41', 'p42', 'p43', 'p44', 'p45', 'p40', 'p37', 'p38', 'p39', 'p35', 'p36', 'p31', 'p32', 'p33', 'p9', 'p10', 'p11', 'p3', 'p5', 'p7', 'p8', 'p12', 'p13', 'p14', 'p15', 'p16', 'p17', 'p18', 'p19', 'p20', 'p21', 'p22', 'p23', 'p24', 'p25', 'p26', 'p27', 'p28', 'p29', 'p30'];
export const DISPLAY_PRODUCTS: StoreProduct[] = STORE_DISPLAY_ORDER.map((id) => storeProductById(id));

export default function StorePage() {
  const { t, lang } = useLanguage();
  const location = useLocation();
  const [receipts, setReceipts] = useState<StoreReceipt[]>([]);
  const [buyProduct, setBuyProduct] = useState<StoreProduct | null>(null);
  const [complaintProduct, setComplaintProduct] = useState<StoreProduct | null>(null);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  // The BDT price filter is Bangla-store only; ignore a stale value
  // after a language switch instead of silently hiding products.
  const effectivePriceFilter = lang === 'bn' ? priceFilter : 'all';
  const filtering = query.trim() !== '' || categoryFilter !== 'all' || effectivePriceFilter !== 'all';
  const filteredProducts = DISPLAY_PRODUCTS.filter((product) => {
    if (categoryFilter !== 'all') {
      const cat = STORE_CATEGORIES.find((c) => c.id === categoryFilter);
      if (!cat || !cat.productIds.includes(product.id)) return false;
    }
    const price = STORE_BDT[product.id];
    if (effectivePriceFilter === 'low' && price > 100) return false;
    if (effectivePriceFilter === 'mid' && (price <= 100 || price > 200)) return false;
    if (effectivePriceFilter === 'high' && price <= 200) return false;
    const q = query.trim().toLowerCase();
    if (q) {
      const meta = STORE_LANDING[product.id];
      const hay = `${product.nameEn} ${meta.titleBn} ${meta.titleEn} ${product.lineBn} ${product.lineEn}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  useEffect(() => {
    setReceipts(loadStoreReceipts());
  }, []);

  // Anchor scroll: the Primary 720 landing page links here as
  // /bn/store#p10 — React Router does not scroll to the hash on a
  // client-side navigation, so scroll to the product card ourselves
  // (each card carries id={product.id}).
  useEffect(() => {
    if (!location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.hash]);

  function onOrderSuccess(receipt: StoreReceipt) {
    // Keep the modal open: it now shows the one-tap WhatsApp
    // send-details step; Done/close dismisses it (22 Dec 2026).
    setReceipts((prev) => [receipt, ...prev]);
  }

  return (
    <PageShell titleBn="ডিজিটাল স্টোর" titleEn="Digital Store">
      <p style={{ lineHeight: 1.8 }}>
        {t({
          bn: 'বিসিএস, ব্যাংক ও ভর্তি প্রস্তুতির পেইড ডিজিটাল প্রোডাক্ট — বিকাশ/নগদে টাকায় কিনুন। Eduvelto-র টুল, প্রশ্ন ও পড়াশোনার সবকিছু সম্পূর্ণ ফ্রি — এই প্রোডাক্টগুলো আলাদা পেইড ডিজিটাল প্রোডাক্ট।',
          en: 'Paid digital products for BCS, Bank and admission preparation — selected products have USD international checkout; for the others, message us on WhatsApp. Eduvelto’s tools, questions and lessons are completely free — these products are separate paid digital products.',
        })}
      </p>
      <p style={{ lineHeight: 1.8 }}>
      {/* Search + filters first (owner 22 Dec 2026 store audit):
          products before FAQ/SEO text on mobile. No public product
          count is shown (owner ban). */}
      <div data-store-search style={{ display: 'grid', gap: 10, margin: '0 0 20px' }}>
        <label>
          <span style={{ display: 'block', marginBottom: 4, fontWeight: 700 }}>{t({ bn: 'প্রোডাক্ট খুঁজুন', en: 'Search products' })}</span>
          <input data-store-query type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t({ bn: 'যেমন: ঢাবি, বিসিএস, ব্যাংক…', en: 'e.g. DU, BCS, Bank…' })} style={inputStyle} />
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 10 }}>
          <label>
            <span style={{ display: 'block', marginBottom: 4, fontWeight: 700 }}>{t({ bn: 'বিভাগ', en: 'Category' })}</span>
            <select data-store-category value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} style={inputStyle}>
              <option value="all">{t({ bn: 'সব বিভাগ', en: 'All categories' })}</option>
              {STORE_CATEGORIES.map((cat) => (<option key={cat.id} value={cat.id}>{t({ bn: cat.titleBn, en: cat.titleEn })}</option>))}
            </select>
          </label>
          {/* BDT price filter exists only on the Bangla store
              (23 Dec 2026 P0 separation). */}
          {lang === 'bn' ? (
            <label>
              <span style={{ display: 'block', marginBottom: 4, fontWeight: 700 }}>{t({ bn: 'দাম', en: 'Price' })}</span>
              <select data-store-price value={priceFilter} onChange={(e) => setPriceFilter(e.target.value)} style={inputStyle}>
                <option value="all">{t({ bn: 'সব দাম', en: 'All prices' })}</option>
                <option value="low">{t({ bn: '৳১০০ পর্যন্ত', en: 'Up to ৳100' })}</option>
                <option value="mid">{t({ bn: '৳১০১–২০০', en: '৳101–200' })}</option>
                <option value="high">{t({ bn: '৳২০০-এর বেশি', en: 'Over ৳200' })}</option>
              </select>
            </label>
          ) : null}
        </div>
        {filtering ? (
          <button type="button" className="ev-btn ev-btn-sm" data-store-clear onClick={() => { setQuery(''); setCategoryFilter('all'); setPriceFilter('all'); }} style={{ justifySelf: 'start' }}>
            {t({ bn: 'খোঁজা মুছে সব দেখুন', en: 'Clear search and show all' })}
          </button>
        ) : null}
      </div>

      {receipts.length > 0 ? (
        <section aria-label={t({ bn: 'আপনার রিসিপ্ট', en: 'Your receipts' })}>
          <ReceiptCard receipt={receipts[0]} onComplaint={setComplaintProduct} />
          {receipts.length > 1 ? (
            <details style={{ marginBottom: 20 }}>
              <summary style={{ cursor: 'pointer' }}>
                {t({
                  bn: `আগের রিসিপ্ট (${lang === 'bn' ? bnNum(receipts.length - 1) : receipts.length - 1}টি)`,
                  en: `Previous receipts (${receipts.length - 1})`,
                })}
              </summary>
              <ul style={{ lineHeight: 1.9, marginTop: 8 }}>
                {receipts.slice(1).map((r) => (
                  <li key={r.orderId}>
                    {r.productName}{lang === 'bn' ? ` — ${r.trxId}` : ''} —{' '}
                    {new Date(r.time).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </section>
      ) : null}

      {filtering ? (
        <section aria-label={t({ bn: 'খোঁজার ফলাফল', en: 'Search results' })} style={{ marginBottom: 36 }}>
          {filteredProducts.length === 0 ? (
            <p data-store-empty style={{ lineHeight: 1.8 }}>{t({ bn: 'এই খোঁজে কোনো প্রোডাক্ট পাওয়া যায়নি — অন্য নামে খুঁজুন বা খোঁজা মুছে সব দেখুন।', en: 'No product matched this search — try another name or clear the search to see everything.' })}</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} onBuy={setBuyProduct} onComplaint={setComplaintProduct} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>

      {/* Category sections in the owner's final order (21 Dec 2026):
          MBBS, BDS, DU, RU, CU, JU, JnU, GST one combined, agriculture
          cluster one combined, BUET, CKRUET, other engineering, BUP,
          NU, then the remaining sections. */}
      <nav aria-label={t({ bn: 'স্টোরের বিভাগ', en: 'Store categories' })} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '0 0 24px' }}>
        {STORE_CATEGORIES.map((cat) => (
          <a key={cat.id} href={`#cat-${cat.id}`} style={{ border: '1px solid var(--line)', borderRadius: 999, padding: '6px 14px', fontSize: 14, fontWeight: 600, color: 'inherit', textDecoration: 'none' }}>
            {t({ bn: cat.titleBn, en: cat.titleEn })}
          </a>
        ))}
      </nav>
      {STORE_CATEGORIES.map((cat) => (
        <section key={cat.id} id={`cat-${cat.id}`} aria-label={t({ bn: cat.titleBn, en: cat.titleEn })} style={{ marginBottom: 36, scrollMarginTop: 150 }}>
          <h2 style={{ fontSize: 24, margin: '0 0 6px' }}>{t({ bn: cat.titleBn, en: cat.titleEn })}</h2>
          {(lang === 'bn' ? cat.noteBn : cat.noteEn) ? (
            <p style={{ lineHeight: 1.8, margin: '0 0 14px', color: 'var(--muted)' }}>
              {lang === 'bn' ? cat.noteBn : cat.noteEn}{' '}
              {cat.id === 'dental-bds' ? (
                <Link to="/store/medical-admission-question-bank" style={{ fontWeight: 700 }}>
                  {t({ bn: 'মেডিকেল (MBBS/BDS) প্রশ্নব্যাংক দেখুন', en: 'View the Medical (MBBS/BDS) question bank' })}
                </Link>
              ) : null}
            </p>
          ) : null}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {cat.productIds.map((id) => (
              <ProductCard key={id} product={storeProductById(id)} onBuy={setBuyProduct} onComplaint={setComplaintProduct} />
            ))}
          </div>
        </section>
      ))}

        </>
      )}

        {t({
          bn: 'বাংলাদেশ থেকে বিকাশ/নগদে পেমেন্ট করে TrxID দিন — যাচাই শেষে PDF বা ZIP ডাউনলোড করুন। বাংলাদেশের বাইরে থেকে কিনতে প্রতিটি প্রোডাক্টের নিচের English store লিংক ব্যবহার করুন।',
          en: 'Selected products can be bought in USD through international checkout and download right away. For products without a USD checkout yet, message us on WhatsApp. Buying from Bangladesh? Open the Bangla store from any product card.',
        })}
      </p>
      <p
        style={{
          lineHeight: 1.8,
          border: '1px solid var(--line)',
          borderLeft: '4px solid var(--teal)',
          borderRadius: 10,
          padding: '10px 12px',
          background: 'var(--teal-soft)',
        }}
      >
        {t({
          bn: 'পেমেন্টের পর সঠিক TrxID দিয়ে ডাউনলোড করুন। কোনো সমস্যা হলে প্রতিটি প্রোডাক্টের পাশের “অভিযোগ করুন” বোতামে জানান অথবা WhatsApp-এ মেসেজ করুন।',
          en: 'After checkout, download your file right away. If anything goes wrong, message us on WhatsApp with your payment proof.',
        })}
      </p>

      {/* After-purchase steps (5 Dec 2026, policy build): what happens
          after the buyer taps Buy — number, Send Money, TrxID, instant
          download — plus the WhatsApp route for problems and for
          international buyers (no $ prices: the non-Gumroad products
          have no international payment route yet). The WhatsApp number
          itself never appears as a literal here — the branded
          /whatsapp redirect is used (see lib/qpgPricing.ts). */}
      <div
        style={{
          lineHeight: 1.8,
          border: '1px solid var(--line)',
          borderLeft: '4px solid #D9A441',
          borderRadius: 10,
          padding: '10px 12px',
          background: 'var(--surface, #fff)',
          marginBottom: 20,
        }}
      >
        <p style={{ margin: '0 0 8px', fontWeight: 700 }}>
          {t({ bn: 'কেনার ধাপ', en: 'How to buy' })}
        </p>
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            {t({
              bn: 'প্রোডাক্টের “বিকাশ/নগদে কিনুন” বোতাম চাপুন — পেমেন্টের নম্বর দেখাবে।',
              en: 'View the free sample first, where one exists.',
            })}
          </li>
          <li>
            {t({
              bn: 'বিকাশ/নগদ অ্যাপ থেকে Send Money করুন।',
              en: 'Tap “Buy in USD” where it is shown — the international checkout page opens.',
            })}
          </li>
          <li>
            {t({
              bn: 'TrxID লিখে অর্ডার করুন — যাচাই শেষে PDF/ZIP তৎক্ষণাৎ ডাউনলোড করুন।',
              en: 'Complete checkout and download the PDF/ZIP right away. No USD button yet? Tap “Ask on WhatsApp”.',
            })}
          </li>
          <li>
            {t({ bn: 'সমস্যা হলে ', en: 'If anything goes wrong, ' })}
            <Link to="/whatsapp" style={{ fontWeight: 700 }}>
              {t({ bn: 'WhatsApp-এ মেসেজ করুন', en: 'message us on WhatsApp' })}
            </Link>
            {t({
              bn: ' অথবা প্রোডাক্টের পাশের “অভিযোগ করুন” বোতামে জানান।',
              en: ' with your payment proof.',
            })}
          </li>
        </ol>
        <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: 14 }}>
          {t({
            bn: 'দেশের বাইরে থেকে কিনতে চাইলে: প্রতিটি প্রোডাক্টের নিচের English store লিংক থেকে আন্তর্জাতিক চেকআউটে কিনুন।',
            en: 'Buying from Bangladesh? Each product card links to the Bangla store, where local payment is available.',
          })}
        </p>
      </div>

      <p style={{ lineHeight: 1.8 }}>
        {t({
          bn: 'এই স্টোরের ডিজিটাল প্রোডাক্ট — বিসিএস ইংরেজি প্রিমিয়াম প্রশ্নব্যাংক, ১০০০ অপরিহার্য ইংরেজি শব্দ, ৯০ দিনের পড়ার পরিকল্পনা, ১০০টি চ্যাটজিপিটি প্রম্পট, বাংলা Excel হিসাব টেমপ্লেট প্যাক, প্রাইমারি শিক্ষক নিয়োগ প্রশ্নব্যাংক, সিভি টেমপ্লেট প্যাক, ১১–২০ গ্রেড নিয়োগ প্রশ্নব্যাংক, বিসিএস প্রিলিমিনারি প্রশ্নব্যাংক, ব্যাংক নিয়োগ প্রশ্নব্যাংক, এনটিআরসিএ শিক্ষক নিবন্ধন প্রশ্নব্যাংক, মন্ত্রণালয় নিয়োগ প্রশ্নব্যাংক, ঢাকা বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক, রাজশাহী বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক, চট্টগ্রাম বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক, জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক, গুচ্ছ (GST) ভর্তি প্রশ্নব্যাংক, কুয়েট ভর্তি প্রশ্নব্যাংক, মেডিকেল ভর্তি প্রশ্নব্যাংক, নার্সিং ভর্তি প্রশ্নব্যাংক, জাতীয় বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক, বিসিএস লিখিত প্রশ্নব্যাংক, ব্যাংক লিখিত প্রশ্নব্যাংক, এনটিআরসিএ লিখিত প্রশ্নব্যাংক, ঢাকা বিশ্ববিদ্যালয় ক ইউনিট লিখিত প্রশ্নব্যাংক ও রাজশাহী বিশ্ববিদ্যালয় লিখিত প্রশ্নব্যাংক, বিয়াম ফাউন্ডেশন শিক্ষক নিয়োগ নোট, পুলিশ ক্যাডেট সাব-ইন্সপেক্টর নোট, বাংলাদেশ ব্যাংক সহকারী পরিচালক নোট, দুদক নোট, সাধারণ বীমা নোট, BRRI সাইন্টিফিক অফিসার নোট, LGED সার্ভেয়ার নোট, ভূমি মন্ত্রণালয় সার্ভেয়ার নোট BRRI বিজ্ঞপ্তি নং-০২ নোট, প্রধানমন্ত্রীর কার্যালয়ের অধীন অধিদপ্তর নোট, বেপজা নোট, ডাক বিভাগ কেন্দ্রীয় সার্কেল নোট, দুদক ১৫৯ পদ নোট, পানি উন্নয়ন বোর্ড নোট, পানি উন্নয়ন বোর্ড ওয়ার্ক অ্যাসিস্ট্যান্ট নোট ও পরিসংখ্যান ব্যুরো (BBS) নোট। প্রতিটি প্রোডাক্ট PDF বা ZIP ফাইল — কিনলেই ডাউনলোড করা যায়। দাম ৳৪৯ থেকে ৳৩৯৯। চলমান নিয়োগের তিনটি নোটের বান্ডলও আছে।',
          en: 'This store’s digital products — the BCS English Premium Question Bank, 1,000 Essential English Words, a 90-Day Study Planner, 100 ChatGPT Prompts, the Bangla Excel Hisab Template Pack, the Primary Teacher Recruitment Question Bank, the CV Template Pack, the Grade 11–20 Recruitment Question Bank, the BCS Preliminary Question Bank, the Bank Recruitment Question Bank, the NTRCA Teacher Registration Question Bank, the Ministries Recruitment Question Bank, the Dhaka University Admission Question Bank, the Rajshahi University Admission Question Bank, the Chittagong University Admission Question Bank, the Jahangirnagar University Admission Question Bank, the GST Admission Question Bank, the KUET Admission Question Bank, the Medical Admission Question Bank, the Nursing Admission Question Bank, the National University Admission Question Bank, the BCS Written Question Bank, the Bank Written Question Bank, the NTRCA Written Question Bank, the Dhaka University Written Question Bank, the Rajshahi University Written Question Bank, the BIAM Foundation Teacher Recruitment Note, the Bangladesh Police Cadet Sub-Inspector Note, the Bangladesh Bank Assistant Director Note, the ACC Note, the Sadharan Bima Note, the BRRI Scientific Officer Note, the LGED Surveyor Note, the Ministry of Land Surveyor Note the BRRI Circular No. 02 Note, the Prime Minister’s Office Directorate Note, the BEPZA Note, the Postal Central Circle Note, the ACC 159-Post Note, the BWDB Note, the BWDB Work Assistant Note and the BBS Note. Each product is a PDF or ZIP file — download it right after buying. Selected products have USD international checkout. A bundle of the three current recruitment notes is also available.',
        })}
      </p>

      <section aria-label={t({ bn: 'সহায়তা ও ফেরত', en: 'Support and refunds' })} style={{ border: '1px solid var(--line)', borderRadius: 12, padding: '12px 14px', marginBottom: 20, lineHeight: 1.8 }}>
        <h2 style={{ fontSize: 20, marginTop: 0 }}>{t({ bn: 'সহায়তা ও ফেরত', en: 'Support and refunds' })}</h2>
        <p>{t({ bn: 'যে প্রোডাক্টে ফ্রি স্যাম্পল আছে, কেনার আগে সেটি দেখে নিন। ডাউনলোডে সমস্যা, ভুল ফাইল বা নষ্ট ফাইল হলে প্রোডাক্টের পাশের “অভিযোগ করুন” বোতামে পেমেন্টের প্রমাণসহ জানান, অথবা WhatsApp-এ মেসেজ করুন। যাচাইয়ের পর সঠিক ফাইল আবার দেওয়া হবে; সঠিক ফাইল দেওয়া সম্ভব না হলে ওই প্রোডাক্টের দাম ফেরত দেওয়া হবে। ডাউনলোড হয়ে যাওয়া ডিজিটাল ফাইলের ক্ষেত্রে মন বদলের কারণে ফেরত দেওয়া হয় না।', en: 'Where a product has a free sample, please view it before buying. For a download problem, wrong file or damaged file, message us on WhatsApp with payment proof. After checking, we will provide the correct file again; if that is not possible, the price of that product will be refunded. Refunds are not given for a change of mind after a digital file has been downloaded.' })}</p>
        <p>{t({ bn: 'ফেরতের সময়: অভিযোগ পাওয়ার পর ৩ কর্মদিবসের মধ্যে যাচাই করে জানানো হবে; ফেরত অনুমোদিত হলে ৭ কর্মদিবসের মধ্যে যাচাই করা বিকাশ/নগদ নম্বরেই টাকা পাঠানো হবে। বিস্তারিত নিয়ম: ', en: 'Refund timeline: we check and reply within 3 working days of a complaint; if a refund is approved, it is sent within 7 working days to the original payment method. Full rules: ' })}<Link to="/terms#paid-refunds" style={{ fontWeight: 700 }}>{t({ bn: 'শর্তাবলীর ফেরত অংশ', en: 'the refunds section of the Terms' })}</Link>{t({ bn: '।', en: '.' })}</p>
        <p>{t({ bn: 'কেনা PDF-এর প্রতিটি পৃষ্ঠায় eduvelto.com ওয়াটারমার্ক এবং ক্রেতার আইডি থাকবে। রিসিপ্ট থেকে আবার ডাউনলোডের সুযোগ সীমিত সময়ের জন্য থাকে; সময় শেষ হলে রিসিপ্টসহ WhatsApp-এ জানান।', en: 'Every page of a purchased PDF carries an eduvelto.com watermark and the buyer ID. Re-download from the receipt is available for a limited time; after that, message us on WhatsApp with your receipt.' })}</p>
      </section>

      {/* FAQ (12 Dec 2026, circular notes): the same Q&A the
          FAQPage JSON-LD carries (lib/seo.ts) — keep in sync. */}
      <section aria-label={t({ bn: 'সাধারণ প্রশ্ন', en: 'Frequently asked questions' })} style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20 }}>{t({ bn: 'সাধারণ প্রশ্ন', en: 'Frequently asked questions' })}</h2>
        {[
          {
            q: { bn: 'চলমান নিয়োগের নোটগুলোতে কী আছে?', en: 'What do the current recruitment notes contain?' },
            a: { bn: 'চলমান নিয়োগের প্রতিটি নোটে বিষয়ভিত্তিক দ্রুত নোট ও প্রশ্ন আছে, প্রতিটির উত্তর ও সংক্ষিপ্ত ব্যাখ্যাসহ — প্রধানমন্ত্রীর কার্যালয়ের অধীন অধিদপ্তর, বেপজা, ডাক বিভাগ, দুদক ১৫৯ পদ, পানি উন্নয়ন বোর্ড, পরিসংখ্যান ব্যুরো (BBS), BRRI সাইন্টিফিক অফিসার, BRRI বিজ্ঞপ্তি নং-০২, LGED সার্ভেয়ার, ভূমি মন্ত্রণালয় সার্ভেয়ার, দুদক কনস্টেবল, সাধারণ বীমা, বিয়াম, পুলিশ SI ও বাংলাদেশ ব্যাংক AD।', en: 'Each current recruitment note contains subject quick notes and questions, every one with its answer and a short explanation — Prime Minister’s Office Directorate, BEPZA, Postal Department, ACC 159 posts, BWDB, BBS, BRRI Scientific Officer, BRRI Circular No. 02, LGED Surveyor, Ministry of Land Surveyor, ACC Constable, Sadharan Bima, BIAM, Police SI and Bangladesh Bank AD.' },
          },
          {
            q: { bn: 'নোটগুলোর দাম কত এবং কীভাবে পাবো?', en: 'How much do the notes cost and how do I get them?' },
            a: { bn: 'বেশিরভাগ নোট ৳১৫০; প্রতিটি পণ্যের দাম তার নিজের পাতায় দেওয়া আছে। বিকাশ/নগদে Send Money করে TrxID দিলে যাচাই শেষে PDF তৎক্ষণাৎ ডাউনলোড করা যায়।', en: 'Selected products show a USD price and can be bought through international checkout for instant download. Products without a USD price yet can be ordered by messaging us on WhatsApp. Buying from Bangladesh? Open the Bangla store for local payment.' },
          },
          {
            q: { bn: 'আবেদনের শেষ তারিখ কবে?', en: 'What are the application deadlines?' },
            a: { bn: 'প্রধানমন্ত্রীর কার্যালয়ের অধীন অধিদপ্তর ২৩, বিয়াম ও বেপজা ২৪, পুলিশ SI ২৬, বাংলাদেশ ব্যাংক AD ২৭, ডাক বিভাগ ৩০, দুদক ১৫৯ পদ ও পরিসংখ্যান ব্যুরো (BBS) ৩১ ডিসেম্বর ২০২৬; পানি উন্নয়ন বোর্ড ৪, সাধারণ বীমা ৫, BRRI ১১, ভূমি মন্ত্রণালয় সার্ভেয়ার ১২ এবং দুদক কনস্টেবল ও LGED ১৪ জানুয়ারি ২০২৭। আবেদনের আগে অফিসিয়াল বিজ্ঞপ্তি যাচাই করুন।', en: 'Prime Minister’s Office Directorate 23, BIAM and BEPZA 24, Police SI 26, Bangladesh Bank AD 27, Postal Department 30, and ACC 159 posts and BBS 31 December 2026; BWDB 4, Sadharan Bima 5, BRRI 11, Ministry of Land Surveyor 12, and ACC Constable and LGED 14 January 2027. Check the official circular before applying.' },
          },
        ].map((item, i) => (
          <details key={i} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px', marginBottom: 8 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 700 }}>{t(item.q)}</summary>
            <p style={{ lineHeight: 1.8, margin: '8px 0 0' }}>{t(item.a)}</p>
          </details>
        ))}
        <p style={{ lineHeight: 1.8 }}>
          {t({ bn: 'ফ্রি অনুশীলন: ', en: 'Free practice: ' })}
          <Link to="/jobs" style={{ fontWeight: 700 }}>{t({ bn: 'চাকরি প্রস্তুতি', en: 'Job Preparation' })}</Link>
          {' · '}
          <Link to="/news" style={{ fontWeight: 700 }}>{t({ bn: 'শিক্ষা সংবাদ', en: 'Education News' })}</Link>
        </p>
      </section>

      {buyProduct ? (
        <PaymentModal
          product={buyProduct}
          onClose={() => setBuyProduct(null)}
          onSuccess={onOrderSuccess}
        />
      ) : null}
      {complaintProduct ? (
        <ComplaintModal product={complaintProduct} onClose={() => setComplaintProduct(null)} />
      ) : null}
    </PageShell>
  );
}
