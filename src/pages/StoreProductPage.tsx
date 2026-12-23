// Eduvelto — one landing page per store product (owner order
// 15 Dec 2026, extending the 14 Dec medical-note rule to every
// PDF/product: each product's own link shows THAT product first —
// what is inside, its real price, its free sample previewed on the
// page where one exists, FAQ, and the same bKash/Nagad buy flow as
// the Digital Store — with every other product listed below, the
// same arrangement the owner ordered for the medical page).
//
// The medical note keeps its own richer page (MedicalNotePage,
// routed before this one); every other product renders here from
// the same STORE_PRODUCTS data the store cards use, so name, price,
// sample and buy flow can never drift from /store. No question
// counts, no verification labels, no guarantees anywhere.

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { EmptyState, PageShell } from '../components/PageShell';
import { useLanguage } from '../i18n/LanguageContext';
import {
  isStoreProductOnSale,
  loadStoreReceipts,
  STORE_BDT,
  type StoreProduct,
  type StoreReceipt,
} from '../lib/store';
import {
  hasUsdCheckout,
  storeBridgePath,
  storeLandingFaq,
  storeLandingMeta,
  storeProductByLandingSlug,
} from '../lib/storeLanding';
import { relatedStoreProductIds } from '../lib/storeRelated';
import {
  ComplaintModal,
  DISPLAY_PRODUCTS,
  PaymentModal,
  ProductCard,
  ReceiptCard,
  bnNum,
} from './StorePage';

export default function StoreProductPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const product = storeProductByLandingSlug(slug);
  if (!product) {
    return (
      <PageShell titleBn="প্রোডাক্ট পাওয়া যায়নি" titleEn="Product not found">
        <EmptyState
          bn="এই লিংকে কোনো প্রোডাক্ট নেই। ডিজিটাল স্টোরে সব নোট ও PDF দেখুন।"
          en="There is no product at this link. See every note and PDF in the Digital Store."
        />
        <p style={{ textAlign: 'center', marginTop: 16 }}>
          <Link to="/store" style={{ fontWeight: 700 }}>
            Digital Store
          </Link>
        </p>
      </PageShell>
    );
  }
  return <StoreProductLanding product={product} />;
}

function StoreProductLanding({ product }: { product: StoreProduct }) {
  const { t, lang } = useLanguage();
  const [receipts, setReceipts] = useState<StoreReceipt[]>([]);
  const [buyProduct, setBuyProduct] = useState<StoreProduct | null>(null);
  const [complaintProduct, setComplaintProduct] = useState<StoreProduct | null>(null);
  const meta = storeLandingMeta(product);
  const priceBdt = STORE_BDT[product.id];
  const priceShown = lang === 'bn' ? `৳${bnNum(priceBdt)}` : `৳${priceBdt}`;
  const onSale = isStoreProductOnSale(product);
  const kind = product.fileKind === 'zip' ? 'ZIP' : 'PDF';
  const relatedIds = relatedStoreProductIds(product.id, DISPLAY_PRODUCTS.map((p) => p.id));
  const relatedProducts = relatedIds
    .map((id) => DISPLAY_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is StoreProduct => Boolean(p));
  // Capped at 3 (21 Dec 2026 Low Value audit capped at 6; 22 Dec
  // remaining-thin audit: sample word-set Jaccard median 0.61-0.67,
  // max 1.00 — the shared cards still dominate the unique product
  // line). Related-first stays; the full catalogue is /store.
  const otherProducts = DISPLAY_PRODUCTS.filter(
    (p) => p.id !== product.id && !relatedIds.includes(p.id),
  ).slice(0, 3);

  useEffect(() => {
    setReceipts(loadStoreReceipts().filter((r) => r.productId === product.id));
  }, [product.id]);

  function onOrderSuccess(receipt: StoreReceipt) {
    // Keep the modal open: it now shows the one-tap WhatsApp
    // send-details step; Done/close dismisses it (22 Dec 2026).
    setReceipts((prev) => [receipt, ...prev]);
  }

  return (
    <PageShell titleBn={meta.titleBn} titleEn={meta.titleEn} wide>
      {lang === 'bn' ? (<p style={{ margin: '0 0 4px', color: 'var(--muted)', fontSize: 14 }}>{product.nameEn}</p>) : null}
      <p style={{ lineHeight: 1.8, fontSize: 17 }}>
        {t({ bn: product.lineBn, en: product.lineEn })}
      </p>
      <p style={{ lineHeight: 1.8, fontSize: 14, color: 'var(--muted)', marginTop: 0 }}>
        {t({
          bn: 'Eduvelto-র নিজের তৈরি ডিজিটাল পণ্য — কোনো বোর্ড, বিশ্ববিদ্যালয় বা সরকারি কর্তৃপক্ষের প্রকাশনা নয়।',
          en: 'Eduvelto’s own digital product — not a publication of any board, university or government authority.',
        })}
      </p>

      {receipts.length > 0 ? (
        <ReceiptCard receipt={receipts[0]} onComplaint={setComplaintProduct} />
      ) : null}

      {/* Price + buy + sample — this one product, its price, and the
          buy button, without the rest of the store around it. */}
      <section
        aria-label={onSale ? t({ bn: 'দাম ও কেনা', en: 'Price and buying' }) : t({ bn: 'বিক্রি বন্ধ', en: 'No longer sold' })}
        style={{
          border: '2px solid var(--teal)',
          borderRadius: 14,
          padding: 16,
          margin: '16px 0 20px',
          background: 'var(--teal-soft)',
        }}
      >
        {onSale ? (
          <p style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>
            {lang === 'bn'
              ? priceShown
              : hasUsdCheckout(product)
                ? `$${product.priceUsd}`
                : 'International checkout coming soon'}
            <span style={{ fontSize: 15, fontWeight: 400, color: 'var(--muted)' }}>
              {t({ bn: ` — ${kind} ডাউনলোড`, en: ` — ${kind} download` })}
            </span>
          </p>
        ) : (
          <p data-withdrawn={product.id} style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>
            {t({ bn: 'এই প্রোডাক্টটি আর বিক্রি হয় না।', en: 'This product is no longer sold.' })}
          </p>
        )}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
          {onSale && lang === 'bn' ? (
            <button
              type="button"
              className="ev-btn"
              data-buy={product.id}
              onClick={() => setBuyProduct(product)}
              style={{ fontWeight: 700 }}
            >
              {t({ bn: 'বিকাশ/নগদে কিনুন', en: 'Buy with bKash/Nagad' })}
            </button>
          ) : null}
          {onSale && lang !== 'bn' && hasUsdCheckout(product) ? (
            <a className="ev-btn" data-buy-usd={product.id} href={product.gumroadUrl} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700 }}>
              {`Buy in USD — $${product.priceUsd}`}
            </a>
          ) : null}
          {onSale && lang !== 'bn' && !hasUsdCheckout(product) ? (
            <Link className="ev-btn" data-buy-contact={product.id} to="/whatsapp" style={{ fontWeight: 700 }}>
              Ask on WhatsApp
            </Link>
          ) : null}
          {product.samplePath ? (
            <a
              className="ev-btn ev-btn-sm"
              data-sample={product.id}
              href={product.samplePath}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t({ bn: 'ফ্রি নমুনা দেখুন', en: 'View free sample' })}
            </a>
          ) : null}
          {lang === 'bn' ? (
            <button
              type="button"
              className="ev-btn ev-btn-sm"
              data-complaint={product.id}
              onClick={() => setComplaintProduct(product)}
            >
              {t({ bn: 'অভিযোগ করুন', en: 'File a Complaint' })}
            </button>
          ) : null}
        </div>
        {onSale ? (
        <p style={{ margin: '12px 0 0', lineHeight: 1.8, fontSize: 15 }}>
          {t({
            bn: `কেনার ধাপ: “বিকাশ/নগদে কিনুন” চাপুন — পেমেন্টের নম্বর দেখাবে; Send Money করে TrxID দিন — যাচাই শেষে ${kind} তৎক্ষণাৎ ডাউনলোড করুন। সমস্যা হলে `,
            en: hasUsdCheckout(product) ? `How to buy: tap “Buy in USD” — the international checkout page opens; complete checkout and download the ${kind} right away. If anything goes wrong, ` : `International checkout for this ${kind} is coming soon — message us to order. If anything goes wrong, `,
          })}
          <Link to="/whatsapp" style={{ fontWeight: 700 }}>
            {t({ bn: 'WhatsApp-এ মেসেজ করুন', en: 'message us on WhatsApp' })}
          </Link>
          {t({ bn: '।', en: '.' })}
        </p>
        ) : null}
        {onSale ? (
          <p style={{ margin: '8px 0 0', fontSize: 15 }}>
            <a data-store-bridge={product.id} href={storeBridgePath(product, lang === 'bn' ? 'bn' : 'en')}>
              {t({
                bn: 'বাংলাদেশের বাইরে থেকে কিনতে চাইলে English store দেখুন',
                en: 'Buying from Bangladesh? Open the Bangla store',
              })}
            </a>
          </p>
        ) : null}
      </section>

      {/* Free sample previewed on the page itself, where one exists.
          The open-in-new-tab button above stays for phones whose PDF
          viewer will not embed. Products without a sample say so
          plainly in the FAQ — no sample is ever faked. */}
      {product.samplePath ? (
        <section aria-label={t({ bn: 'ফ্রি নমুনা', en: 'Free sample' })} style={{ marginBottom: 20 }}>
          <h2 style={{ fontSize: 20 }}>
            {t({ bn: 'ফ্রি নমুনা — প্রথম পৃষ্ঠাগুলো', en: 'Free sample — the first pages' })}
          </h2>
          <p style={{ lineHeight: 1.8 }}>
            {onSale
              ? t({
                  bn: 'কেনার আগে নমুনা পৃষ্ঠা এখানেই দেখে নিন। পুরো ফাইলে একইভাবে সাজানো আছে।',
                  en: 'See the sample pages right here before buying. The full file is arranged the same way.',
                })
              : t({
                  bn: 'নমুনা পৃষ্ঠাগুলো এখানেই দেখা যাচ্ছে। পুরো ফাইলে একইভাবে সাজানো ছিল।',
                  en: 'The sample pages are shown here. The full file was arranged the same way.',
                })}
          </p>
          <p style={{ lineHeight: 1.8 }}>
            <a className="ev-btn" data-sample-open={product.id} href={product.samplePath} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700 }}>
              {t({ bn: 'Sample PDF খুলুন', en: 'Open sample PDF' })}
            </a>
          </p>
          <p style={{ lineHeight: 1.8, color: 'var(--muted)', fontSize: 14 }}>
            {t({ bn: 'নিচের বাক্সে নমুনা লোড হতে একটু সময় লাগতে পারে; সাদা দেখালে উপরের “Sample PDF খুলুন” বোতামে সরাসরি খুলুন।', en: 'The preview below may take a moment to load; if it stays blank, open it directly with the “Open sample PDF” button above.' })}
          </p>
          <iframe
            data-sample-preview={product.id}
            loading="lazy"
            title={t({ bn: `${meta.titleBn} — ফ্রি নমুনা`, en: `${meta.titleEn} — free sample` })}
            src={product.samplePath}
            style={{
              width: '100%',
              height: 'min(70vh, 560px)',
              border: '1px solid var(--line)',
              borderRadius: 12,
              background: 'var(--surface, #fff)',
            }}
          />
        </section>
      ) : (
        <section aria-label={t({ bn: 'ফ্রি নমুনা', en: 'Free sample' })} style={{ marginBottom: 20 }}>
          <h2 style={{ fontSize: 20 }}>{t({ bn: 'ফ্রি নমুনা', en: 'Free sample' })}</h2>
          <p style={{ lineHeight: 1.8 }}>
            {t({
              bn: 'এই প্রোডাক্টের ফ্রি নমুনা এখনো নেই। ভেতরে যা যা আছে তা উপরে লেখা আছে; প্রশ্ন থাকলে কেনার আগে WhatsApp-এ জিজ্ঞেস করুন।',
              en: 'There is no free sample for this product yet. What is inside is written above; if you have a question, ask on WhatsApp before buying.',
            })}
          </p>
        </section>
      )}

      {/* Related PDFs first (owner order 21 Dec 2026): same
          institution/unit/exam recommendations right under the
          sample, so a visitor from a PDF link sees the companion
          PDFs (e.g. DU Science MCQ -> DU Ka written) before the
          full store list. */}
      {relatedProducts.length > 0 ? (
        <section aria-label={t({ bn: 'সম্পর্কিত PDF', en: 'Related PDFs' })} style={{ marginBottom: 20 }}>
          <h2 style={{ fontSize: 20 }}>
            {t({ bn: 'সম্পর্কিত PDF — আপনার কাজে লাগতে পারে', en: 'Related PDFs you may need' })}
          </h2>
          <p style={{ lineHeight: 1.8 }}>
            {t({
              bn: 'একই বিশ্ববিদ্যালয়, ইউনিট বা পরীক্ষার সঙ্গে মিলিয়ে এই PDF গুলো আগে দেখুন। প্রতিটির ফ্রি নমুনা কেনার আগে দেখে নেওয়া যায়।',
              en: 'These PDFs match the same university, unit or exam — see them first. Each free sample can be viewed before buying.',
            })}
          </p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: 14,
            }}
          >
            {relatedProducts.map((other) => (
              <ProductCard
                key={other.id}
                product={other}
                onBuy={setBuyProduct}
                onComplaint={setComplaintProduct}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section aria-label={t({ bn: 'সাধারণ প্রশ্ন', en: 'Frequently asked questions' })} style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20 }}>{t({ bn: 'সাধারণ প্রশ্ন', en: 'Frequently asked questions' })}</h2>
        {storeLandingFaq(product).map((item, i) => (
          <details key={i} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px', marginBottom: 8 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 700 }}>{t(item.q)}</summary>
            <p style={{ lineHeight: 1.8, margin: '8px 0 0' }}>{t(item.a)}</p>
          </details>
        ))}
        <p style={{ lineHeight: 1.8 }}>
          {t({ bn: 'আরও দেখুন: ', en: 'See also: ' })}
          <Link to="/store" style={{ fontWeight: 700 }}>
            {t({ bn: 'ডিজিটাল স্টোরের সব নোট ও PDF', en: 'All notes and PDFs in the Digital Store' })}
          </Link>
        </p>
      </section>

      {/* A few more PDFs below the related set; the full catalogue
          lives on /store (capped 21 Dec 2026 — see otherProducts). */}
      <section aria-label={t({ bn: 'বাকি PDF ও নোট', en: 'More PDFs and notes' })} style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20 }}>{t({ bn: 'বাকি PDF ও নোট', en: 'More PDFs and notes' })}</h2>
        <p style={{ lineHeight: 1.8 }}>
          {t({
            bn: 'আরও কিছু PDF ও নোট এখানে আছে — বাকি সব ডিজিটাল স্টোরে পাবেন। যেটিতে ফ্রি নমুনা আছে, কেনার আগে দেখে নিন; প্রতিটিই বিকাশ/নগদে কিনে তৎক্ষণাৎ ডাউনলোড করা যায়।',
            en: 'A few more PDFs and notes are listed here — the full catalogue is in the Digital Store. Where a free sample exists, view it before buying; selected products have USD international checkout.',
          })}
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: 14,
          }}
        >
          {otherProducts.map((other) => (
            <ProductCard
              key={other.id}
              product={other}
              onBuy={setBuyProduct}
              onComplaint={setComplaintProduct}
            />
          ))}
        </div>
      </section>

      {buyProduct ? (
        <PaymentModal product={buyProduct} onClose={() => setBuyProduct(null)} onSuccess={onOrderSuccess} />
      ) : null}
      {complaintProduct ? (
        <ComplaintModal product={complaintProduct} onClose={() => setComplaintProduct(null)} />
      ) : null}
    </PageShell>
  );
}
