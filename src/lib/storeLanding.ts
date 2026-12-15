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

import {
  STORE_BDT,
  STORE_PRODUCTS,
  type StoreProduct,
  type StoreProductId,
} from './store';

export interface StoreLandingMeta {
  slug: string;
  /** Short Bangla title (page H1 + SEO title base). */
  titleBn: string;
  /** Short English title (page H1 + SEO title base). */
  titleEn: string;
}

export const STORE_LANDING: Record<StoreProductId, StoreLandingMeta> = {
  p3: { slug: 'bcs-english-premium-question-bank', titleBn: 'বিসিএস ইংরেজি প্রশ্নব্যাংক', titleEn: 'BCS English Question Bank' },
  p5: { slug: 'essential-english-words', titleBn: 'IELTS ও বিসিএসের ইংরেজি শব্দ', titleEn: 'Essential English Words for IELTS & BCS' },
  p7: { slug: '90-day-study-planner', titleBn: '৯০ দিনের পড়ার পরিকল্পনা', titleEn: '90-Day Study Planner' },
  p8: { slug: 'chatgpt-prompts-for-exam-preparation', titleBn: 'পরীক্ষা প্রস্তুতির ChatGPT প্রম্পট', titleEn: 'ChatGPT Prompts for Exam Preparation' },
  p9: { slug: 'bangla-excel-hisab-template-pack', titleBn: 'বাংলা Excel হিসাব টেমপ্লেট প্যাক', titleEn: 'Bangla Excel Hisab Template Pack' },
  p10: { slug: 'primary-teacher-recruitment-question-bank', titleBn: 'প্রাইমারি শিক্ষক নিয়োগ প্রশ্নব্যাংক', titleEn: 'Primary Teacher Recruitment Question Bank' },
  p11: { slug: 'cv-template-pack', titleBn: 'সিভি টেমপ্লেট প্যাক', titleEn: 'CV Template Pack' },
  p12: { slug: 'grade-11-20-recruitment-question-bank', titleBn: '১১–২০ গ্রেড নিয়োগ প্রশ্নব্যাংক', titleEn: 'Grade 11–20 Recruitment Question Bank' },
  p13: { slug: 'bcs-preliminary-question-bank', titleBn: 'বিসিএস প্রিলিমিনারি প্রশ্নব্যাংক', titleEn: 'BCS Preliminary Question Bank' },
  p14: { slug: 'bank-recruitment-question-bank', titleBn: 'ব্যাংক নিয়োগ প্রশ্নব্যাংক', titleEn: 'Bank Recruitment Question Bank' },
  p15: { slug: 'ntrca-teacher-registration-question-bank', titleBn: 'এনটিআরসিএ শিক্ষক নিবন্ধন প্রশ্নব্যাংক', titleEn: 'NTRCA Teacher Registration Question Bank' },
  p16: { slug: 'ministries-recruitment-question-bank', titleBn: 'মন্ত্রণালয় নিয়োগ প্রশ্নব্যাংক', titleEn: 'Ministries Recruitment Question Bank' },
  p17: { slug: 'dhaka-university-admission-question-bank-science', titleBn: 'ঢাবি ভর্তি প্রশ্নব্যাংক (বিজ্ঞান ইউনিট)', titleEn: 'Dhaka University Admission Bank (Science)' },
  p18: { slug: 'rajshahi-university-admission-question-bank-unit-a', titleBn: 'রাবি ভর্তি প্রশ্নব্যাংক (A ইউনিট)', titleEn: 'RU Admission Question Bank (Unit A)' },
  p19: { slug: 'chittagong-university-admission-question-bank-unit-b', titleBn: 'চবি ভর্তি প্রশ্নব্যাংক (B ইউনিট)', titleEn: 'CU Admission Question Bank (Unit B)' },
  p20: { slug: 'jahangirnagar-university-admission-question-bank-unit-b', titleBn: 'জাবি ভর্তি প্রশ্নব্যাংক (B ইউনিট)', titleEn: 'JU Admission Question Bank (Unit B)' },
  p21: { slug: 'gst-admission-question-bank-unit-b', titleBn: 'গুচ্ছ ভর্তি প্রশ্নব্যাংক (B ইউনিট)', titleEn: 'GST Admission Question Bank (Unit B)' },
  p22: { slug: 'kuet-admission-question-bank', titleBn: 'কুয়েট ভর্তি প্রশ্নব্যাংক', titleEn: 'KUET Admission Question Bank' },
  p23: { slug: 'medical-admission-question-bank', titleBn: 'মেডিকেল ভর্তি প্রশ্নব্যাংক MBBS/BDS', titleEn: 'Medical Admission Question Bank MBBS/BDS' },
  p24: { slug: 'nursing-admission-question-bank-bsc', titleBn: 'নার্সিং ভর্তি প্রশ্নব্যাংক (BSc)', titleEn: 'Nursing Admission Question Bank (BSc)' },
  p25: { slug: 'national-university-admission-question-bank-honours-science', titleBn: 'জাতীয় বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক', titleEn: 'NU Admission Question Bank (Science)' },
  p26: { slug: 'bcs-written-question-bank', titleBn: 'বিসিএস লিখিত প্রশ্নব্যাংক', titleEn: 'BCS Written Question Bank' },
  p27: { slug: 'bank-written-question-bank-senior-officer', titleBn: 'ব্যাংক লিখিত প্রশ্নব্যাংক', titleEn: 'Bank Written Question Bank' },
  p28: { slug: 'ntrca-written-question-bank', titleBn: 'এনটিআরসিএ লিখিত প্রশ্নব্যাংক', titleEn: 'NTRCA Written Question Bank' },
  p29: { slug: 'dhaka-university-written-question-bank-unit-ka', titleBn: 'ঢাবি ক ইউনিট লিখিত প্রশ্নব্যাংক', titleEn: 'DU Written Question Bank (Unit Ka)' },
  p30: { slug: 'rajshahi-university-written-question-bank-unit-a-english', titleBn: 'রাবি লিখিত প্রশ্নব্যাংক (A ইউনিট)', titleEn: 'RU Written Question Bank (Unit A)' },
  p31: { slug: 'biam-foundation-teacher-recruitment-note', titleBn: 'বিয়াম শিক্ষক নিয়োগ নোট', titleEn: 'BIAM Teacher Recruitment Note' },
  p32: { slug: 'police-cadet-sub-inspector-note', titleBn: 'পুলিশ ক্যাডেট SI নিয়োগ নোট', titleEn: 'Police Cadet SI Recruitment Note' },
  p33: { slug: 'bangladesh-bank-assistant-director-note', titleBn: 'বাংলাদেশ ব্যাংক AD নিয়োগ নোট', titleEn: 'Bangladesh Bank AD Recruitment Note' },
  p34: { slug: 'current-recruitment-notes-bundle', titleBn: 'চলমান নিয়োগ নোট বান্ডল', titleEn: 'Current Recruitment Notes Bundle' },
  p35: { slug: 'acc-constable-office-support-note', titleBn: 'দুদক কনস্টেবল ও অফিস সহায়ক নোট', titleEn: 'ACC Constable & Office Support Note' },
  p36: { slug: 'sadharan-bima-office-assistant-note', titleBn: 'সাধারণ বীমা অফিস সহকারী নোট', titleEn: 'Sadharan Bima Office Assistant Note' },
  p37: { slug: 'brri-scientific-officer-audit-officer-note', titleBn: 'BRRI সাইন্টিফিক অফিসার নোট', titleEn: 'BRRI Scientific Officer Note' },
  p38: { slug: 'lged-surveyor-accountant-uda-note', titleBn: 'LGED সার্ভেয়ার ও হিসাবরক্ষক নোট', titleEn: 'LGED Surveyor & Accountant Note' },
  p39: { slug: 'ministry-of-land-surveyor-note', titleBn: 'ভূমি মন্ত্রণালয় সার্ভেয়ার নোট', titleEn: 'Ministry of Land Surveyor Note' },
  p40: { slug: 'brri-circular-02-recruitment-note', titleBn: 'BRRI বিজ্ঞপ্তি নং-০২ নোট', titleEn: 'BRRI Circular No. 02 Note' },
  p41: { slug: 'prime-ministers-office-directorate-recruitment-note', titleBn: 'প্রধানমন্ত্রীর কার্যালয় অধিদপ্তর নোট', titleEn: 'PMO Directorate Recruitment Note' },
  p42: { slug: 'bepza-recruitment-note', titleBn: 'বেপজা নিয়োগ নোট', titleEn: 'BEPZA Recruitment Note' },
  p43: { slug: 'postal-department-central-circle-recruitment-note', titleBn: 'ডাক বিভাগ কেন্দ্রীয় সার্কেল নোট', titleEn: 'Postal Central Circle Recruitment Note' },
  p44: { slug: 'acc-recruitment-note-december-2026', titleBn: 'দুদক নিয়োগ নোট (ডিসেম্বর ২০২৬)', titleEn: 'ACC Recruitment Note (December 2026)' },
  p45: { slug: 'bwdb-recruitment-note', titleBn: 'পানি উন্নয়ন বোর্ড নিয়োগ নোট', titleEn: 'BWDB Recruitment Note' },
  p46: { slug: 'medical-last-minute-note', titleBn: 'মেডিকেল শেষ মুহূর্তের নোট MBBS/BDS', titleEn: 'Medical Last-Minute Note MBBS/BDS' },
  p47: { slug: 'bbs-recruitment-note', titleBn: 'পরিসংখ্যান ব্যুরো (BBS) নিয়োগ নোট', titleEn: 'BBS Recruitment Note' },
};

export function storeLandingMeta(product: StoreProduct): StoreLandingMeta {
  return STORE_LANDING[product.id];
}

/** Bare landing path (no language prefix), e.g.
 *  '/store/bcs-preliminary-question-bank'. */
export function storeLandingPath(product: StoreProduct): string {
  return `/store/${STORE_LANDING[product.id].slug}`;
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
