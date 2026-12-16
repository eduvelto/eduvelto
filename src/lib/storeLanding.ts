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

import { STORE_PRODUCTS, type StoreProduct } from './store';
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
  const price = STORE_BDT[product.id];
  return lang === 'bn'
    ? `${meta.titleBn} ৳${bnDigits(price)} | Eduvelto`
    : `${meta.titleEn} ৳${price} | Eduvelto`;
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
  const suffix =
    lang === 'bn'
      ? product.samplePath
        ? ` ফ্রি নমুনা দেখে ৳${bnDigits(price)}-এ ${kind} ডাউনলোড করুন।`
        : ` ৳${bnDigits(price)}-এ বিকাশ/নগদে ${kind} ডাউনলোড করুন।`
      : product.samplePath
        ? ` View the free sample, then download the ${kind} for ৳${price}.`
        : ` Download the ${kind} for ৳${price} with bKash/Nagad.`;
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
  const faq: StoreLandingFaq[] = [
    {
      q: { bn: 'দাম কত এবং কীভাবে পাবো?', en: 'How much does it cost and how do I get it?' },
      a: {
        bn: `দাম ${priceBn}। বিকাশ/নগদে Send Money করে TrxID দিলে যাচাই শেষে ${kind} ফাইল তৎক্ষণাৎ ডাউনলোড করা যায়।`,
        en: `It costs ৳${price}. Send the money with bKash/Nagad, enter the TrxID, and the ${kind} file downloads right after the check.`,
      },
    },
    product.samplePath
      ? {
          q: { bn: 'কেনার আগে দেখা যাবে?', en: 'Can I see it before buying?' },
          a: {
            bn: 'হ্যাঁ — এই পেজেই ফ্রি নমুনা পৃষ্ঠা দেখা যাচ্ছে, “ফ্রি নমুনা দেখুন” বোতামে আলাদাভাবেও খোলা যায়।',
            en: 'Yes — the free sample pages are shown on this page, and the “View free sample” button opens them separately.',
          },
        }
      : {
          q: { bn: 'কেনার আগে দেখা যাবে?', en: 'Can I see it before buying?' },
          a: {
            bn: 'এই প্রোডাক্টের ফ্রি নমুনা এখনো নেই। পেজে যা যা আছে তা উপরে লেখা আছে; কোনো প্রশ্ন থাকলে কেনার আগে WhatsApp-এ জিজ্ঞেস করুন।',
            en: 'There is no free sample for this product yet. What is inside is written above; if you have a question, ask on WhatsApp before buying.',
          },
        },
    {
      q: { bn: 'ডাউনলোডে সমস্যা হলে কী করবো?', en: 'What if the download fails?' },
      a: {
        bn: 'এই পেজের “অভিযোগ করুন” বোতামে পেমেন্টের প্রমাণসহ জানান অথবা WhatsApp-এ মেসেজ করুন — যাচাইয়ের পর সঠিক ফাইল আবার দেওয়া হবে।',
        en: 'Use the “File a Complaint” button on this page with payment proof, or message us on WhatsApp — after checking, we will provide the correct file again.',
      },
    },
  ];
  if (product.gumroadUrl && product.priceUsd) {
    faq.push({
      q: { bn: 'বাংলাদেশের বাইরে থেকে কেনা যাবে?', en: 'Can I buy from outside Bangladesh?' },
      a: {
        bn: `হ্যাঁ — আন্তর্জাতিক ক্রেতাদের জন্য Gumroad-এ USD-তে তৎক্ষণাৎ ডাউনলোডের ব্যবস্থা আছে ($${product.priceUsd})।`,
        en: `Yes — international buyers can download instantly in USD on Gumroad ($${product.priceUsd}).`,
      },
    });
  }
  return faq;
}
