// Eduvelto — one landing page per store product (owner order
// 15 Dec 2026, extending the 14 Dec medical-note rule to every PDF:
// "link jetar ta ata alada hobe" — each product's link shows that
// product first, with its own price, free sample where one exists,
// contents and the same bKash/Nagad buy flow as /store).
//
// This module is the single source for the landing slug + short
// bilingual title of every product. The page (StoreProductPage),
// the SEO resolver (lib/seo.ts), the prerender list and the Pages
// Function matcher all read the same slugs, so a product can never
// be linked under one URL and served under another. Prices,
// descriptions and samples still come from lib/store.ts — nothing
// about a product is restated here except its URL and short title.
// No question counts, no verification labels, no guarantees.

import { isStoreProductOnSale, STORE_PRODUCTS, type StoreProduct } from './store';
import { STORE_BDT, type StoreProductId } from './storePrices';
import {
  STORE_LANDING,
  storeLandingPathById,
  type StoreLandingMeta,
} from './storeLandingMeta';

export { STORE_LANDING, storeLandingPathById, type StoreLandingMeta };



export function storeLandingMeta(product: StoreProduct): StoreLandingMeta {
  return STORE_LANDING[product.id];
}

/** Payment separation (23 Dec 2026 audit, P0): the Bangla store is
 *  the ONLY place bKash/Nagad/BDT payment is shown; the English
 *  store shows USD international checkout only. Products without a
 *  USD checkout show no price on the English store — a USD price is
 *  never invented; the owner sets it when a listing exists. */
export function hasUsdCheckout(product: StoreProduct): boolean {
  return Boolean(product.gumroadUrl && product.priceUsd);
}

/** Cross-locale bridge: the same product in the other store, where
 *  that audience's payment method lives. Plain path (with language
 *  prefix) because LangLink always stays in the current language. */
export function storeBridgePath(product: StoreProduct, lang: 'bn' | 'en'): string {
  return `/${lang === 'bn' ? 'en' : 'bn'}${storeLandingPath(product)}`;
}

/** Bare landing path (no language prefix), e.g.
 *  '/store/bcs-preliminary-question-bank'. */
export function storeLandingPath(product: StoreProduct): string {
  return storeLandingPathById(product.id);
}

export function storeProductByLandingSlug(slug: string): StoreProduct | null {
  const id = (Object.keys(STORE_LANDING) as StoreProductId[]).find(
    (key) => STORE_LANDING[key].slug === slug,
  );
  return id ? (STORE_PRODUCTS.find((p) => p.id === id) ?? null) : null;
}

/** Every landing path, in STORE_PRODUCTS order (prerender + tests). */
export const STORE_LANDING_PATHS: string[] = STORE_PRODUCTS.map((p) =>
  storeLandingPath(p),
);

function bnDigits(n: number): string {
  return String(n)
    .split('')
    .map((d) => '০১২৩৪৫৬৭৮৯'[Number(d)])
    .join('');
}

function truncateAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:—–-]+$/, '');
}

/** SEO title for a landing page — short title + real price + brand,
 *  kept within the site's 60-character title rule by construction
 *  (pinned by test for every product, both languages). */
export function storeLandingSeoTitle(product: StoreProduct, lang: 'bn' | 'en'): string {
  const meta = STORE_LANDING[product.id];
  // Withdrawn: no price in the title — it is not for sale.
  if (!isStoreProductOnSale(product)) {
    return lang === 'bn' ? `${meta.titleBn} | Eduvelto` : `${meta.titleEn} | Eduvelto`;
  }
  const price = STORE_BDT[product.id];
  if (lang === 'bn') return `${meta.titleBn} ৳${bnDigits(price)} | Eduvelto`;
  // English title: USD price only where a USD checkout really
  // exists; otherwise no price at all (never the BDT price).
  return hasUsdCheckout(product)
    ? `${meta.titleEn} $${product.priceUsd} | Eduvelto`
    : `${meta.titleEn} | Eduvelto`;
}

/** SEO description — the product's own store line, truncated at a
 *  word boundary so the price/sample/download suffix always fits
 *  inside 160 characters. The sample is only mentioned when the
 *  product really has one. */
export function storeLandingSeoDescription(
  product: StoreProduct,
  lang: 'bn' | 'en',
): string {
  const price = STORE_BDT[product.id];
  const kind = product.fileKind === 'zip' ? 'ZIP' : 'PDF';
  // Withdrawn: say so plainly — no price, no download offer.
  const suffix = !isStoreProductOnSale(product)
    ? lang === 'bn'
      ? ' এই প্রোডাক্টটি আর বিক্রি হয় না।'
      : ' This product is no longer sold.'
    : lang === 'bn'
      ? product.samplePath
        ? ` ফ্রি নমুনা দেখে ৳${bnDigits(price)}-এ ${kind} ডাউনলোড করুন।`
        : ` ৳${bnDigits(price)}-এ বিকাশ/নগদে ${kind} ডাউনলোড করুন।`
      : hasUsdCheckout(product)
        ? product.samplePath
          ? ` View the free sample, then download the ${kind} for $${product.priceUsd}.`
          : ` Download the ${kind} for $${product.priceUsd} with international checkout.`
        : product.samplePath
          ? ` View the free sample; international checkout is coming soon.`
          : ` International checkout for this ${kind} is coming soon.`;
  const line = lang === 'bn' ? product.lineBn : product.lineEn;
  const body = truncateAtWord(line, 160 - suffix.length);
  const ended = /[।.!?]$/.test(body) ? body : `${body}${lang === 'bn' ? '।' : '.'}`;
  return `${ended}${suffix}`;
}

export interface StoreLandingFaq {
  q: { bn: string; en: string };
  a: { bn: string; en: string };
}

/** FAQ shown on every landing page AND mirrored in its FAQPage
 *  JSON-LD — one builder, so the markup can never drift from the
 *  visible page. Every answer is built from the product's real
 *  price / file kind / sample state; nothing is invented. */
export function storeLandingFaq(product: StoreProduct): StoreLandingFaq[] {
  const price = STORE_BDT[product.id];
  const priceBn = `৳${bnDigits(price)}`;
  const kind = product.fileKind === 'zip' ? 'ZIP' : 'PDF';
  const onSale = isStoreProductOnSale(product);
  const faq: StoreLandingFaq[] = [
    onSale
      ? {
          q: { bn: 'দাম কত এবং কীভাবে পাবো?', en: 'How much does it cost and how do I get it?' },
          a: {
            bn: `দাম ${priceBn}। বিকাশ/নগদে Send Money করে TrxID দিলে যাচাই শেষে ${kind} ফাইল তৎক্ষণাৎ ডাউনলোড করা যায়।`,
            en: hasUsdCheckout(product)
              ? `It costs $${product.priceUsd}. Pay through the international checkout on this page and the ${kind} file downloads right away. Buying from Bangladesh? Open the Bangla store for local payment.`
              : `International checkout for this ${kind} is coming soon — message us on WhatsApp and we will help you buy it. Buying from Bangladesh? Open the Bangla store for local payment.`,
          },
        }
      : {
          q: { bn: 'এটি কি এখন কেনা যাবে?', en: 'Can I still buy this?' },
          a: {
            bn: 'না — এই প্রোডাক্টটি আর বিক্রি হয় না। আগে যাঁরা কিনেছেন, তাঁদের রিসিপ্ট ও ডাউনলোড আগের মতোই থাকবে।',
            en: 'No — this product is no longer sold. Past buyers keep their receipt and download.',
          },
        },
    product.samplePath
      ? {
          q: onSale
            ? { bn: 'কেনার আগে দেখা যাবে?', en: 'Can I see it before buying?' }
            : { bn: 'নমুনা দেখা যাবে?', en: 'Can I see a sample?' },
          a: {
            bn: 'হ্যাঁ — এই পেজেই ফ্রি নমুনা পৃষ্ঠা দেখা যাচ্ছে, “ফ্রি নমুনা দেখুন” বোতামে আলাদাভাবেও খোলা যায়।',
            en: 'Yes — the free sample pages are shown on this page, and the “View free sample” button opens them separately.',
          },
        }
      : {
          q: { bn: 'কেনার আগে দেখা যাবে?', en: 'Can I see it before buying?' },
          a: {
            bn: onSale
              ? 'এই প্রোডাক্টের ফ্রি নমুনা এখনো নেই। পেজে যা যা আছে তা উপরে লেখা আছে; কোনো প্রশ্ন থাকলে কেনার আগে WhatsApp-এ জিজ্ঞেস করুন।'
              : 'এই প্রোডাক্টের ফ্রি নমুনা নেই। পেজে যা যা ছিল তা উপরে লেখা আছে।',
            en: onSale
              ? 'There is no free sample for this product yet. What is inside is written above; if you have a question, ask on WhatsApp before buying.'
              : 'There is no free sample for this product. What was inside is written above.',
          },
        },
    {
      q: { bn: 'ডাউনলোডে সমস্যা হলে কী করবো?', en: 'What if the download fails?' },
      a: {
        bn: 'এই পেজের “অভিযোগ করুন” বোতামে পেমেন্টের প্রমাণসহ জানান অথবা WhatsApp-এ মেসেজ করুন — যাচাইয়ের পর সঠিক ফাইল আবার দেওয়া হবে।',
        en: 'Message us on WhatsApp with your payment proof — after checking, we will provide the correct file again.',
      },
    },
  ];
  // Own-work + refund clarity on every product page (AdSense
  // checklist Priority 2, 22 Dec 2026). Refund wording mirrors the
  // /store 'Support and refunds' section — same promise, no new one.
  faq.push(
    {
      q: { bn: 'এটি কার তৈরি?', en: 'Who made this?' },
      a: {
        bn: 'এটি Eduvelto-র নিজের তৈরি ডিজিটাল পণ্য — কোনো বোর্ড, বিশ্ববিদ্যালয় বা সরকারি কর্তৃপক্ষের প্রকাশনা নয় এবং Eduvelto তাদের সঙ্গে সম্পৃক্ত নয়।',
        en: 'This is Eduvelto’s own digital product — not a publication of any board, university or government authority, and Eduvelto is not affiliated with them.',
      },
    },
    {
      q: { bn: 'ফেরত পাওয়া যাবে?', en: 'Can I get a refund?' },
      a: {
        bn: 'ডাউনলোডে সমস্যা, ভুল ফাইল বা নষ্ট ফাইল হলে “অভিযোগ করুন” বোতামে পেমেন্টের প্রমাণসহ জানান — যাচাইয়ের পর সঠিক ফাইল আবার দেওয়া হবে; সঠিক ফাইল দেওয়া সম্ভব না হলে ওই প্রোডাক্টের দাম ফেরত দেওয়া হবে। ডাউনলোড হয়ে যাওয়া ডিজিটাল ফাইলের ক্ষেত্রে মন বদলের কারণে ফেরত দেওয়া হয় না।',
        en: 'For a download problem, wrong file or damaged file, message us on WhatsApp with payment proof — after checking, we will provide the correct file again; if that is not possible, the price of that product will be refunded. Refunds are not given for a change of mind after a digital file has been downloaded.',
      },
    },
  );
  if (onSale && product.gumroadUrl && product.priceUsd) {
    faq.push({
      q: { bn: 'বাংলাদেশের বাইরে থেকে কেনা যাবে?', en: 'Can I buy from outside Bangladesh?' },
      a: {
        bn: 'হ্যাঁ — বাংলাদেশের বাইরে থেকে কিনতে এই পেজের English সংস্করণ খুলুন; সেখানে আন্তর্জাতিক চেকআউটে তৎক্ষণাৎ ডাউনলোডের ব্যবস্থা আছে।',
        en: `Yes — international buyers can download instantly in USD ($${product.priceUsd}).`,
      },
    });
  }
  return faq;
}
