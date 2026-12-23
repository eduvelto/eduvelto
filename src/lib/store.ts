// Eduvelto — Digital Store (/store, owner order 29 Nov 2026, 06:32).
//
// The store sells the 4 Gumroad products in BDT, for Bangladeshi
// buyers, plus Eduvelto-made products (Batch 1, live 4 Dec 2026 —
// BDT only, no Gumroad). Gumroad stays ONLY as the international/USD
// option (instant download there) for the 4 Gumroad products. The BDT
// path is a TrxID verify + download flow:
//
//   1. The buyer pays by bKash/Nagad Send Money to the SAME number
//      the support modal shows (QPG_PAYMENT_NUMBER — never invent a
//      payment number; the literal digits live only in
//      lib/questionPaper.ts).
//   2. The buyer enters name + payment mobile + TrxID. The system
//      checks, in order: (a) mobile is 11 digits starting 013–019;
//      (b) TrxID format — bKash exactly 10 alphanumeric chars,
//      Nagad 8–10 (web check 29 Nov 2026: bKash issues 10-char
//      TrxIDs, Nagad 8–10, typically 8 — so the form asks which
//      method was used and validates per method); (c) the TrxID
//      was NOT used before (single-doc get on usedTrxIds/<TRXID>).
//   3. If all three pass, the order + the usedTrxIds doc are written
//      in one Firestore transaction (the transaction re-checks the
//      TrxID inside, so two same-second submissions cannot both
//      pass), then the PDF download starts immediately.
//   4. The receipt is saved in the buyer's browser localStorage and
//      shown on screen; an optional one-tap button sends the receipt
//      to Eduvelto WhatsApp (the buyer taps it — nothing is sent
//      automatically; a fully automatic website-to-WhatsApp message
//      needs the WhatsApp Business API, not part of this build).
//
// HONESTY — never claim payment was verified: the three checks are
// FORMAT + DUPLICATE ONLY. A fresh, correctly formatted TrxID still
// downloads free. The real payment check is the owner matching
// orders against the bKash/Nagad statement — the admin CSV
// (see storeAdmin.ts) exists for exactly that. The page and the
// admin view both say this plainly.
//
// Complaints (owner addition 29 Nov 2026, 06:34): a buyer can file
// a complaint with a REQUIRED payment-proof picture (jpg/png,
// max 5 MB, uploaded to Firebase Storage) + the complaint record
// in `storeComplaints`. TrxID is required for payment/download/
// file complaints, optional for the other two types.

import {
  addDoc,
  collection,
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  type FirebaseStorage,
} from 'firebase/storage';
import { db } from '../firebase';
import { STORE_BDT, type StoreProductId } from './storePrices';

export { STORE_BDT, type StoreProductId };
import { storage } from '../firebase-storage';
import {
  EDUVELTO_WHATSAPP_NUMBER,
  normalizeBkashNumber,
} from './referrals';

/** Minimal key/value store (localStorage shape) — the receipt
 *  helpers take one so tests can pass an in-memory store. */
export interface StringStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export type PaymentMethod = 'bkash' | 'nagad';

export const STORE_ORDERS_COLLECTION = 'storeOrders';
export const USED_TRX_IDS_COLLECTION = 'usedTrxIds';
export const STORE_COMPLAINTS_COLLECTION = 'storeComplaints';


export interface StoreProduct {
  id: StoreProductId;
  /** Product name — English on both languages (the Gumroad title for
   *  Gumroad products; the Eduvelto title for Batch 1 products). */
  nameEn: string;
  /** USD price exactly as listed on Gumroad (international only).
   *  ABSENT for Eduvelto-made products — they have no Gumroad
   *  listing, so the page hides the Gumroad line for them. */
  priceUsd?: number;
  /** Gumroad URL (international only). ABSENT for Eduvelto-made
   *  products — never invent one. */
  gumroadUrl?: string;
  /** The file the BDT flow downloads — a PDF, or a ZIP pack for
   *  multi-file products (Excel pack, CV pack). */
  pdfPath: string;
  pdfFilename: string;
  /** 'pdf' for a single PDF, 'zip' for a multi-file pack. The page
   *  and the buy modal show "PDF ডাউনলোড" or "ZIP ডাউনলোড" from
   *  this. Absent = 'pdf'. */
  fileKind?: 'pdf' | 'zip';
  /** Sale status. ABSENT = on sale. 'withdrawn' = no longer sold:
   *  the landing URL stays live and honest about it, but no price,
   *  buy button, order or InStock offer is shown anywhere. No
   *  reference/market price is shown for any product — only the
   *  real selling price (STORE_BDT). */
  saleStatus?: 'on-sale' | 'withdrawn';
  samplePath?: string;
  lineBn: string;
  lineEn: string;
}

/** The product files live in public/products/ under non-guessable
 *  names — p3/p5/p7/p8 copied 29 Nov 2026 from the Gumroad files
 *  (md5-verified identical to the sources); p9/p10/p11 copied
 *  4 Dec 2026 from the Batch 1 dir (copied, never moved — the
 *  batch dir stays the source of truth). p10 was SWAPPED 4 Dec 2026
 *  (owner order "bosai daw"): the 90-MCQ file is gone from the store
 *  and the 720-MCQ file (161 pp, md5-verified) is sold at ৳150.
 *  p12–p25 copied 4 Dec 2026 from the Batch 1 dir the same way
 *  (owner order "14 ta store a tule"): all 14 watermarked on every
 *  page, md5-verified, ৳150 each.
 *  p26–p30 copied 4 Dec 2026 from the Written Banks dir the same
 *  way (owner order, "ok" to the review): all 5 watermarked on
 *  every page, md5-verified, ৳150 each. */
export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'p3',
    samplePath: '/samples/p3-sample.pdf',
    nameEn: 'BCS English Premium Question Bank — with Bangla Explanations',
    priceUsd: 15,
    gumroadUrl: 'https://bindoorah.gumroad.com/l/gvtniz',
    pdfPath: '/products/p3-1bd068261b0e388929bd.pdf',
    pdfFilename: 'BCS-English-Premium-Question-Bank.pdf',
    lineBn:
      'বিসিএস ইংরেজির নতুন লেখা অনুশীলন প্রশ্ন — প্রতিটি উত্তরের বাংলা ব্যাখ্যাসহ। গ্রামার, ভোকাবুলারি, ইডিয়ম ও প্রিপজিশন।',
    lineEn:
      'Newly written BCS English practice questions with a Bangla explanation for every answer. Covers grammar, vocabulary, idioms & phrases, prepositions.',
  },
  {
    id: 'p5',
    samplePath: '/samples/p5-sample.pdf',
    nameEn: '1,000 Essential English Words for IELTS, BCS & Bank Jobs',
    priceUsd: 12,
    gumroadUrl: 'https://bindoorah.gumroad.com/l/tiiohd',
    pdfPath: '/products/p5-9faf68f2e811eb158517.pdf',
    pdfFilename: '1000-Essential-English-Words.pdf',
    lineBn:
      'IELTS, বিসিএস, ব্যাংক ও ভর্তি পরীক্ষার জন্য বাছাই করা ১,০০০টি ইংরেজি শব্দ — বাংলা অর্থ, উচ্চারণের ইঙ্গিত ও ব্যবহারসহ।',
    lineEn:
      '1,000 English words chosen for IELTS, BCS, Bank and admission exams — each with Bangla meaning, pronunciation hint and a common collocation.',
  },
  {
    id: 'p7',
    samplePath: '/samples/p7-sample.pdf',
    nameEn: '90-Day Study Planner for BCS, Bank & Admission Aspirants',
    priceUsd: 9,
    gumroadUrl: 'https://bindoorah.gumroad.com/l/qbmea',
    pdfPath: '/products/p7-c13224cafc9ab39a8984.pdf',
    pdfFilename: '90-Day-Study-Planner.pdf',
    lineBn:
      'বিসিএস, ব্যাংক, প্রাইমারি, NTRCA ও জাতীয় বিশ্ববিদ্যালয় ভর্তি প্রস্তুতির জন্য ৯০ দিনের পূর্ণাঙ্গ পড়ার পরিকল্পনা — ১২ সপ্তাহের দিন-দিন কাজ ও রিভিশনসহ।',
    lineEn:
      'A complete 90-day study plan for BCS, Bank, Primary, NTRCA and National University admission preparation — day-by-day tasks for 12 weeks, with revision.',
  },
  {
    id: 'p8',
    samplePath: '/samples/p8-sample.pdf',
    nameEn: '100 ChatGPT Prompts for BCS, Bank & Admission Aspirants',
    priceUsd: 7,
    gumroadUrl: 'https://bindoorah.gumroad.com/l/nlhmet',
    pdfPath: '/products/p8-baa51fb9dffe9763c6f5.pdf',
    pdfFilename: '100-ChatGPT-Prompts.pdf',
    lineBn:
      '১০০টি কপি-পেস্ট ChatGPT প্রম্পট — MCQ অনুশীলন সেট বানানো, কঠিন বিষয় বোঝা, ভোকাবুলারি তালিকা ও ধাপে ধাপে গণিত।',
    lineEn:
      '100 copy-paste prompts that turn ChatGPT into a study partner: generate MCQ practice sets, explain hard concepts, build vocab lists, solve math step by step.',
  },
  {
    id: 'p9',
    samplePath: '/samples/p9-sample.pdf',
    nameEn: 'Bangla Excel Hisab Template Pack — Family Budget, Shop Khata & Study Cost Planner',
    fileKind: 'zip',
    pdfPath: '/products/p9-9b9bb278af5d6b75cad7.zip',
    pdfFilename: 'Excel-Hisab-Template-Pack.zip',
    lineBn:
      'বাংলা Excel হিসাব টেমপ্লেট প্যাক — পারিবারিক বাজেট ট্র্যাকার, দোকান হিসাব খাতা ও ছাত্র পড়ার খরচ প্ল্যানার; ৩টি ফাইল, সব ফর্মুলাসহ হিসাব করে যাচাই করা।',
    lineEn:
      'Bangla Excel accounting template pack — family budget tracker, shop hisab khata and student study-cost planner; 3 files, all formulas verified by recalculation.',
  },
  {
    id: 'p10',
    samplePath: '/samples/p10-sample.pdf',
    nameEn: 'Primary Teacher Recruitment Question Bank',
    pdfPath: '/products/p10-660519be89b805556ad9.pdf',
    pdfFilename: 'Primary-Teacher-Question-Bank.pdf',
    lineBn:
      'প্রাইমারি শিক্ষক নিয়োগ পরীক্ষার শেষ মুহূর্তের প্রস্তুতি — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English, গণিত, সাধারণ জ্ঞান ও বিজ্ঞান; অফিসিয়াল ধরন: ৯০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৫০%।',
    lineEn:
      'Last-moment preparation for the Primary teacher recruitment exam — each with a simple Bangla explanation. Bangla, English, Math, General Knowledge and Science; official pattern: 90 minutes, negative marking −0.25, pass 50%.',
  },
  {
    id: 'p11',
    samplePath: '/samples/p11-sample.pdf',
    nameEn: 'CV Template Pack — Fresh Graduate, Experienced Teacher & General Job',
    fileKind: 'zip',
    pdfPath: '/products/p11-296bcacdda2d0de55c09.zip',
    pdfFilename: 'CV-Template-Pack.zip',
    lineBn:
      '৩টি সম্পাদনাযোগ্য সিভি টেমপ্লেট — সদ্য স্নাতক, অভিজ্ঞ শিক্ষক ও সাধারণ চাকরি; প্রতিটি টেমপ্লেটের PDF প্রিভিউসহ।',
    lineEn:
      '3 editable CV templates — fresh graduate, experienced teacher and general job; each with a PDF preview.',
  },
  // The 14 question banks (owner order 4 Dec 2026, "14 ta store a
  // tule"): every one ৳150,
  // every question with a 1–2 line simple Bangla explanation, every
  // page watermarked eduvelto.com. lineBn opens with the exact Bangla
  // bank title from the bank's SHOW-DOC.md. Practice questions only —
  // never "বোর্ড প্রশ্ন" / "বিগত বছরের প্রশ্ন", never a verification
  // label, never a pass guarantee.
  {
    id: 'p12',
    samplePath: '/samples/p12-sample.pdf',
    nameEn: 'Grade 11–20 Recruitment Question Bank',
    pdfPath: '/products/p12-841440bec27e90e2a136.pdf',
    pdfFilename: 'Grade-11-20-Question-Bank.pdf',
    lineBn:
      '১১–২০ গ্রেড নিয়োগ প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English, গণিত, সাধারণ জ্ঞান, মানসিক দক্ষতা, আইসিটি ও অফিস বিষয়ক প্রশ্ন + ভাইভা প্রশ্ন।',
    lineEn:
      'Grade 11–20 recruitment question bank — each with a simple Bangla explanation. Bangla, English, Math, General Knowledge, Mental Ability, ICT and Office questions, plus viva questions.',
  },
  {
    id: 'p13',
    samplePath: '/samples/p13-sample.pdf',
    nameEn: 'BCS Preliminary Question Bank',
    pdfPath: '/products/p13-7f98558130ae7b5153cf.pdf',
    pdfFilename: 'BCS-Preliminary-Question-Bank.pdf',
    lineBn:
      'বিসিএস প্রিলিমিনারি প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English, বাংলাদেশ বিষয়াবলি, আন্তর্জাতিক বিষয়াবলি, ভূগোল, সাধারণ বিজ্ঞান, আইসিটি, গণিত, মানসিক দক্ষতা ও নৈতিকতা; অফিসিয়াল ধরন: ২০০ নম্বর, ১২০ মিনিট, নেগেটিভ মার্কিং −০.৫০।',
    lineEn:
      'BCS Preliminary question bank — each with a simple Bangla explanation. Bangla, English, Bangladesh Affairs, International Affairs, Geography, General Science, ICT, Math, Mental Ability and Ethics; official pattern: 200 marks, 120 minutes, negative marking −0.50.',
  },
  {
    id: 'p14',
    samplePath: '/samples/p14-sample.pdf',
    nameEn: 'Bank Recruitment Question Bank',
    pdfPath: '/products/p14-23bc17f4723948cf2080.pdf',
    pdfFilename: 'Bank-Recruitment-Question-Bank.pdf',
    lineBn:
      'ব্যাংক নিয়োগ প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English, গণিত, ব্যাংকিং, বিশ্লেষণী দক্ষতা ও আইসিটি; অফিসিয়াল ধরন: ১০০ নম্বর, ৬০ মিনিট, নেগেটিভ মার্কিং −০.২৫।',
    lineEn:
      'Bank recruitment question bank — each with a simple Bangla explanation. Bangla, English, Math, Banking, Analytical Ability and ICT; official pattern: 100 marks, 60 minutes, negative marking −0.25.',
  },
  {
    id: 'p15',
    samplePath: '/samples/p15-sample.pdf',
    nameEn: 'NTRCA Teacher Registration Question Bank',
    pdfPath: '/products/p15-878c22e49f46ca0101e4.pdf',
    pdfFilename: 'NTRCA-Teacher-Registration-Question-Bank.pdf',
    lineBn:
      'এনটিআরসিএ শিক্ষক নিবন্ধন প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English, গণিত ও সাধারণ জ্ঞান; অফিসিয়াল ধরন: ১০০ নম্বর, ৬০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৪০%।',
    lineEn:
      'NTRCA teacher registration question bank — each with a simple Bangla explanation. Bangla, English, Math and General Knowledge; official pattern: 100 marks, 60 minutes, negative marking −0.25, pass 40%.',
  },
  {
    id: 'p16',
    samplePath: '/samples/p16-sample.pdf',
    nameEn: 'Ministries Recruitment Question Bank',
    pdfPath: '/products/p16-39beb015a164a85f3751.pdf',
    pdfFilename: 'Ministries-Question-Bank.pdf',
    lineBn:
      'মন্ত্রণালয় নিয়োগ প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English, গণিত ও সাধারণ জ্ঞান; অফিসিয়াল ধরন: ১০০ নম্বর, ৯০ মিনিট, ভাইভা ১০, পাস ৫০%।',
    lineEn:
      'Ministries recruitment question bank — each with a simple Bangla explanation. Bangla, English, Math and General Knowledge; official pattern: 100 marks, 90 minutes, viva 10, pass 50%.',
  },
  {
    id: 'p17',
    samplePath: '/samples/p17-sample.pdf',
    nameEn: 'Dhaka University Admission Question Bank (Science)',
    pdfPath: '/products/p17-3a31b8fc232fdf965955.pdf',
    pdfFilename: 'DU-Admission-Question-Bank.pdf',
    lineBn:
      'ঢাকা বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক (বিজ্ঞান ইউনিট) — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। পদার্থবিজ্ঞান, রসায়ন, গণিত ও জীববিজ্ঞান; অফিসিয়াল ধরন: মোট ১০০ নম্বর — MCQ (৪৫ মিনিট) + লিখিত ৪০ নম্বর (৪৫ মিনিট), নেগেটিভ মার্কিং −০.২৫, পাস ৪০।',
    lineEn:
      'Dhaka University admission question bank (Science Unit) — each with a simple Bangla explanation. Physics, Chemistry, Math and Biology; official pattern: 100 marks total — MCQ (45 min) + Written 40 marks (45 min), negative marking −0.25, pass 40.',
  },
  {
    id: 'p18',
    samplePath: '/samples/p18-sample.pdf',
    nameEn: 'Rajshahi University Admission Question Bank (Unit A)',
    pdfPath: '/products/p18-137e1cc9b0a2ca3b25f1.pdf',
    pdfFilename: 'RU-Admission-Question-Bank.pdf',
    lineBn:
      'রাজশাহী বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক (A ইউনিট — মানবিক) — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English ও সাধারণ জ্ঞান; অফিসিয়াল ধরন: ১০০ নম্বর, ১ ঘণ্টা, নেগেটিভ মার্কিং −০.২৫, পাস ৪০।',
    lineEn:
      'Rajshahi University admission question bank (Unit A — Humanities) — each with a simple Bangla explanation. Bangla, English and General Knowledge; official pattern: 100 marks, 1 hour, negative marking −0.25, pass 40.',
  },
  {
    id: 'p19',
    samplePath: '/samples/p19-sample.pdf',
    nameEn: 'Chittagong University Admission Question Bank (Unit B)',
    pdfPath: '/products/p19-08c4fe33ae1e29431e71.pdf',
    pdfFilename: 'CU-Admission-Question-Bank.pdf',
    lineBn:
      'চট্টগ্রাম বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক (B ইউনিট — কলা ও মানববিদ্যা) — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English ও সাধারণ জ্ঞান; অফিসিয়াল ধরন: ১০০ নম্বর, ৬০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৪০।',
    lineEn:
      'Chittagong University admission question bank (Unit B — Arts & Humanities) — each with a simple Bangla explanation. Bangla, English and General Knowledge; official pattern: 100 marks, 60 minutes, negative marking −0.25, pass 40.',
  },
  {
    id: 'p20',
    samplePath: '/samples/p20-sample.pdf',
    nameEn: 'Jahangirnagar University Admission Question Bank (Unit B)',
    pdfPath: '/products/p20-6636057ce677f7d89eb0.pdf',
    pdfFilename: 'JU-Admission-Question-Bank.pdf',
    lineBn:
      'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক (B ইউনিট — সমাজবিজ্ঞান ও আইন) — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English, সাধারণ গণিত, সাধারণ জ্ঞান ও বিশ্লেষণী দক্ষতা; অফিসিয়াল ধরন: ৯০ নম্বর, ৫৫ মিনিট, নেগেটিভ মার্কিং −০.২০, পাস ৪০।',
    lineEn:
      'Jahangirnagar University admission question bank (Unit B — Social Sciences & Law) — each with a simple Bangla explanation. Bangla, English, General Math, General Knowledge and Analytical Ability; official pattern: 90 marks, 55 minutes, negative marking −0.20, pass 40.',
  },
  {
    id: 'p21',
    samplePath: '/samples/p21-sample.pdf',
    nameEn: 'GST Admission Question Bank (Unit B)',
    pdfPath: '/products/p21-6e1ba0af78df465a1407.pdf',
    pdfFilename: 'GST-Admission-Question-Bank.pdf',
    lineBn:
      'গুচ্ছ (GST) ভর্তি প্রশ্নব্যাংক (B ইউনিট — মানবিক) — একটিই সম্মিলিত বই, গুচ্ছভুক্ত সব বিশ্ববিদ্যালয়ের জন্য: ইসলামী বিশ্ববিদ্যালয় (কুষ্টিয়া), মাওলানা ভাসানী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, পটুয়াখালী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, নোয়াখালী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, জাতীয় কবি কাজী নজরুল ইসলাম বিশ্ববিদ্যালয়, যশোর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, পাবনা বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, বেগম রোকেয়া বিশ্ববিদ্যালয়, গোপালগঞ্জ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, বরিশাল বিশ্ববিদ্যালয়, রাঙ্গামাটি বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, রবীন্দ্র বিশ্ববিদ্যালয়, ইউনিভার্সিটি অব ফ্রন্টিয়ার টেকনোলজি, নেত্রকোণা বিশ্ববিদ্যালয়, জামালপুর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, চাঁদপুর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, কিশোরগঞ্জ বিশ্ববিদ্যালয়, সুনামগঞ্জ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় ও পিরোজপুর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়। প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English ও সাধারণ জ্ঞান; অফিসিয়াল ধরন: ১০০ নম্বর, ৬০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৩০।',
    lineEn:
      'GST cluster admission question bank (Unit B — Humanities) — one combined book for all GST cluster universities: Islamic University, MBSTU, PSTU, NSTU, JKKNIU, JUST, PUST, BRUR, Gopalganj Science and Technology University, Barishal University, RMSTU, Rabindra University, University of Frontier Technology, Netrokona University, Jamalpur Science and Technology University, Chandpur Science and Technology University, Kishoreganj University, Sunamganj Science and Technology University and Pirojpur Science and Technology University. Each with a simple Bangla explanation. Bangla, English and General Knowledge; official pattern: 100 marks, 60 minutes, negative marking −0.25, pass 30.',
  },
  {
    id: 'p22',
    samplePath: '/samples/p22-sample.pdf',
    nameEn: 'KUET Admission Question Bank',
    pdfPath: '/products/p22-b3d81aa8c640b106e0af.pdf',
    pdfFilename: 'KUET-Admission-Question-Bank.pdf',
    lineBn:
      'কুয়েট (KUET) ভর্তি প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। গণিত, পদার্থবিজ্ঞান, রসায়ন ও English; অফিসিয়াল ধরন: ৫০০ নম্বর, ৩ ঘণ্টা, ভুল উত্তরে প্রশ্নের নম্বরের ২৫% কাটা যায়।',
    lineEn:
      'KUET admission question bank — each with a simple Bangla explanation. Math, Physics, Chemistry and English; official pattern: 500 marks, 3 hours, a wrong answer deducts 25% of that question’s marks.',
  },
  {
    id: 'p23',
    samplePath: '/samples/p23-sample.pdf',
    nameEn: 'Medical Admission Question Bank (MBBS/BDS)',
    pdfPath: '/products/p23-c24233cbcd8dc058f203.pdf',
    pdfFilename: 'Medical-Admission-Question-Bank.pdf',
    lineBn:
      'মেডিকেল (MBBS/BDS) ভর্তি প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। জীববিজ্ঞান, রসায়ন, পদার্থবিজ্ঞান, English ও সাধারণ জ্ঞান; অফিসিয়াল ধরন: ১০০ নম্বর, ৭৫ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৪০।',
    lineEn:
      'Medical admission question bank (MBBS/BDS) — each with a simple Bangla explanation. Biology, Chemistry, Physics, English and General Knowledge; official pattern: 100 marks, 75 minutes, negative marking −0.25, pass 40.',
  },
  {
    id: 'p24',
    samplePath: '/samples/p24-sample.pdf',
    nameEn: 'Nursing Admission Question Bank (BSc)',
    pdfPath: '/products/p24-e2af94e40e067da54b10.pdf',
    pdfFilename: 'Nursing-Admission-Question-Bank.pdf',
    lineBn:
      'নার্সিং (বিএসসি) ভর্তি প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English, গণিত, বিজ্ঞান ও সাধারণ জ্ঞান; অফিসিয়াল ধরন: ১০০ নম্বর, ৭৫ মিনিট, নেগেটিভ মার্কিং নেই, পাস ৪০।',
    lineEn:
      'Nursing admission question bank (BSc) — each with a simple Bangla explanation. Bangla, English, Math, Science and General Knowledge; official pattern: 100 marks, 75 minutes, no negative marking, pass 40.',
  },
  {
    id: 'p25',
    samplePath: '/samples/p25-sample.pdf',
    nameEn: 'National University Admission Question Bank (Honours Science)',
    pdfPath: '/products/p25-e041176e3882748a7759.pdf',
    pdfFilename: 'NU-Admission-Question-Bank.pdf',
    lineBn:
      'জাতীয় বিশ্ববিদ্যালয় (NU) অনার্স (বিজ্ঞান) ভর্তি প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English, সাধারণ জ্ঞান ও বিজ্ঞান; অফিসিয়াল ধরন: ১০০ নম্বর, ১ ঘণ্টা, নেগেটিভ মার্কিং নেই, পাস ৩৫।',
    lineEn:
      'National University admission question bank (Honours Science) — each with a simple Bangla explanation. Bangla, English, General Knowledge and Science; official pattern: 100 marks, 1 hour, no negative marking, pass 35.',
  },
  // The 5 written banks (owner order 4 Dec 2026, "ok" to the review):
  // every one ৳150, every
  // question with a model answer, every page watermarked
  // eduvelto.com. lineBn opens with the exact Bangla bank title
  // from the bank's SHOW-DOC.md / PDF cover. Practice questions
  // only — never "বোর্ড প্রশ্ন" / "বিগত বছরের প্রশ্ন", never a
  // verification label, never a pass guarantee. MCQ and Written
  // stay in SEPARATE PDFs (owner rule 3 Dec 2026).
  {
    id: 'p26',
    samplePath: '/samples/p26-sample.pdf',
    nameEn: 'BCS Written Question Bank — 900 Marks + Viva 200',
    pdfPath: '/products/p26-ac944da896e227f595e7.pdf',
    pdfFilename: 'BCS-Written-Question-Bank.pdf',
    lineBn:
      'বিসিএস লিখিত প্রশ্নব্যাংক — প্রতিটি প্রশ্নের মডেল উত্তরসহ। প্রতি পেপারের নম্বর: বাংলা ২০০, English ২০০, বাংলাদেশ বিষয়াবলি ২০০, আন্তর্জাতিক বিষয়াবলি ১০০, গাণিতিক যুক্তি ১০০, সাধারণ বিজ্ঞান ১০০; ভাইভা ২০০।',
    lineEn:
      'BCS written question bank — each with a model answer. Marks per paper: Bangla 200, English 200, Bangladesh Affairs 200, International Affairs 100, Mathematical Reasoning 100, General Science 100; viva 200.',
  },
  {
    id: 'p27',
    samplePath: '/samples/p27-sample.pdf',
    nameEn: 'Bank Written Question Bank (Senior Officer)',
    pdfPath: '/products/p27-f8034094c9b9f27a5572.pdf',
    pdfFilename: 'Bank-Written-Question-Bank.pdf',
    lineBn:
      'ব্যাংক লিখিত প্রশ্নব্যাংক — BSCS কম্বাইন্ড সিনিয়র অফিসার (জেনারেল) লিখিত পরীক্ষার জন্য; প্রতিটি প্রশ্নের মডেল উত্তরসহ। বাংলা, English, গণিত, সাধারণ জ্ঞান, বিশ্লেষণী দক্ষতা ও ব্যাংকিং; অফিসিয়াল ধরন: ২০০ নম্বর, ২ ঘণ্টা।',
    lineEn:
      'Bank written question bank — for the BSCS Combined Senior Officer (General) written test; every question with a model answer. Bangla, English, Math, General Knowledge, Analytical Ability & Banking; official pattern: 200 marks, 2 hours.',
  },
  {
    id: 'p28',
    samplePath: '/samples/p28-sample.pdf',
    nameEn: 'NTRCA Written Question Bank',
    pdfPath: '/products/p28-7817e416b8b7e72d46ac.pdf',
    pdfFilename: 'NTRCA-Written-Question-Bank.pdf',
    lineBn:
      'এনটিআরসিএ লিখিত প্রশ্নব্যাংক — স্কুল পর্যায়ের শিক্ষক নিবন্ধন লিখিত পরীক্ষার জন্য; প্রতিটি প্রশ্নের মডেল উত্তরসহ। বাংলা, English, গণিত ও আইসিটি (প্রতিটি বিষয় ১০০ নম্বর, ৩ ঘণ্টা) + ভাইভা (২০ নম্বর)।',
    lineEn:
      'NTRCA written question bank — for the school-level teacher registration written test; every question with a model answer. Bangla, English, Math and ICT (each subject 100 marks, 3 hours) + viva (20 marks).',
  },
  {
    id: 'p29',
    samplePath: '/samples/p29-sample.pdf',
    nameEn: 'Dhaka University Written Question Bank (Unit Ka)',
    pdfPath: '/products/p29-673caca81e0929e2eb7c.pdf',
    pdfFilename: 'DU-Written-Question-Bank.pdf',
    lineBn:
      'ঢাকা বিশ্ববিদ্যালয় ক ইউনিট লিখিত প্রশ্নব্যাংক — প্রতিটি প্রশ্নের পূর্ণ মডেল উত্তরসহ। পদার্থবিজ্ঞান, রসায়ন, গণিত ও জীববিজ্ঞান; লিখিত ৪০ নম্বর, ৪৫ মিনিট।',
    lineEn:
      'Dhaka University Unit Ka written question bank — every question with a full model answer. Physics, Chemistry, Math and Biology; written 40 marks, 45 minutes.',
  },
  {
    id: 'p30',
    samplePath: '/samples/p30-sample.pdf',
    nameEn: 'Rajshahi University Written Question Bank (Unit A, English)',
    pdfPath: '/products/p30-fc7a3674631173bd841b.pdf',
    pdfFilename: 'RU-Written-Question-Bank.pdf',
    lineBn:
      'রাজশাহী বিশ্ববিদ্যালয় লিখিত প্রশ্নব্যাংক (A ইউনিট — ইংরেজি) — প্রতিটি প্রশ্নের মডেল উত্তরসহ। Reading Comprehension + Essay = ৫০ নম্বর; শুধু ইংরেজি লিখিত পরীক্ষা — কেবল ইংরেজি, আইন ও আইন ও ভূমি প্রশাসন বিভাগের জন্য।',
    lineEn:
      'Rajshahi University written question bank (Unit A — English) — every question with a model answer. Reading Comprehension + Essay = 50 marks; English-only written test — for English, Law and Law & Land Administration applicants only.',
  },
  {
    id: 'p31',
    samplePath: '/samples/p31-sample.pdf',
    nameEn: 'BIAM Foundation Teacher Recruitment Note — Questions with Answers',
    pdfPath: '/products/p31-e34c923874915540b68b.pdf',
    pdfFilename: 'BIAM-Teacher-Note.pdf',
    lineBn:
      'বিয়াম ফাউন্ডেশন শিক্ষক নিয়োগ নোট (৬৫টি পদ, আবেদনের শেষ তারিখ ২৪ ডিসেম্বর ২০২৬) — বাংলা, English, গণিত, সাধারণ জ্ঞান ও ICT — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ, বিষয়ভিত্তিক দ্রুত নোটসহ।',
    lineEn:
      'BIAM Foundation teacher recruitment note (65 posts, applications close 24 December 2026) — Bangla, English, Math, General Knowledge and ICT — every question with answer and explanation, plus subject quick notes.',
  },
  {
    id: 'p32',
    samplePath: '/samples/p32-sample.pdf',
    nameEn: 'Bangladesh Police Cadet Sub-Inspector (SI) Note — Questions with Answers',
    pdfPath: '/products/p32-5ac5099a4b16b0953e97.pdf',
    pdfFilename: 'Police-Cadet-SI-Note.pdf',
    lineBn:
      'পুলিশ ক্যাডেট সাব-ইন্সপেক্টর (নিরস্ত্র) নিয়োগ নোট (আবেদনের শেষ তারিখ ২৬ ডিসেম্বর ২০২৬) — বাংলা, English, গণিত, সাধারণ জ্ঞান ও ICT — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ, বিষয়ভিত্তিক দ্রুত নোটসহ।',
    lineEn:
      'Bangladesh Police Cadet Sub-Inspector (Unarmed) recruitment note (applications close 26 December 2026) — Bangla, English, Math, General Knowledge and ICT — every question with answer and explanation, plus subject quick notes.',
  },
  {
    id: 'p33',
    samplePath: '/samples/p33-sample.pdf',
    nameEn: 'Bangladesh Bank Assistant Director (AD) Note — Questions with Answers',
    pdfPath: '/products/p33-42fedb03d429895d57b6.pdf',
    pdfFilename: 'Bangladesh-Bank-AD-Note.pdf',
    lineBn:
      'বাংলাদেশ ব্যাংক সহকারী পরিচালক (AD) নিয়োগ নোট (১৫০টি পদ, আবেদনের শেষ তারিখ ২৭ ডিসেম্বর ২০২৬) — English, গণিত, বাংলা, সাধারণ জ্ঞান, ব্যাংকিং ও আর্থিক জ্ঞান ও বিশ্লেষণী দক্ষতা — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ।',
    lineEn:
      'Bangladesh Bank Assistant Director (AD) recruitment note (150 posts, applications close 27 December 2026) — English, Math, Bangla, General Knowledge, Banking & Financial Knowledge and Analytical Skills — every question with answer and explanation.',
  },
  {
    id: 'p34',
    samplePath: '/samples/p34-sample.pdf',
    nameEn: 'Current Recruitment Notes Bundle — BIAM, Police SI & Bangladesh Bank AD',
    pdfPath: '/products/p34-4c76ebdbf88ed293ccec.pdf',
    pdfFilename: 'Current-Recruitment-Notes-Bundle.pdf',
    lineBn: 'চলমান তিনটি নিয়োগের নোট একসঙ্গে — বিয়াম ফাউন্ডেশন শিক্ষক, পুলিশ ক্যাডেট সাব-ইন্সপেক্টর ও বাংলাদেশ ব্যাংক সহকারী পরিচালক। আলাদা কিনলে ৳৪৫০, বান্ডলে ৳৩৯৯। প্রতিটি নোটে দ্রুত নোট, প্রশ্ন, উত্তর, ব্যাখ্যা, রিভিশন ও মডেল টেস্ট পরিকল্পনা আছে।',
    lineEn: 'Three current recruitment notes together — BIAM Foundation Teacher, Police Cadet Sub-Inspector and Bangladesh Bank Assistant Director, bundled for less than buying them separately. Each note has quick notes, questions, answers, explanations, revision and a model-test plan.',
  },
  {
    id: 'p35',
    samplePath: '/samples/p35-sample.pdf',
    nameEn: 'ACC Constable & Office Support Note — Questions with Answers',
    pdfPath: '/products/p35-da06a6a3243190ae2805.pdf',
    pdfFilename: 'ACC-Constable-Office-Note.pdf',
    lineBn: 'দুর্নীতি দমন কমিশন কনস্টেবল ও অফিস সহায়ক নিয়োগ নোট (৪০টি পদ, আবেদন ২১ ডিসেম্বর ২০২৬ – ১৪ জানুয়ারি ২০২৭) — বাংলা, English, গণিত, সাধারণ জ্ঞান ও ICT — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ, বিষয়ভিত্তিক দ্রুত নোটসহ।',
    lineEn: 'Anti-Corruption Commission constable & office support recruitment note (40 posts, applications 21 December 2026 – 14 January 2027) — Bangla, English, Math, General Knowledge and ICT — every question with answer and explanation, plus subject quick notes.',
  },
  {
    id: 'p36',
    samplePath: '/samples/p36-sample.pdf',
    nameEn: 'Sadharan Bima Corporation Office Assistant Note — Questions with Answers',
    pdfPath: '/products/p36-18ceeab69ec95a601742.pdf',
    pdfFilename: 'SBC-Office-Assistant-Note.pdf',
    lineBn: 'সাধারণ বীমা কর্পোরেশন অফিস সহকারী কাম-কম্পিউটার মুদ্রাক্ষরিক নিয়োগ নোট (১২২টি পদ, আবেদনের শেষ তারিখ ৫ জানুয়ারি ২০২৭) — বাংলা, English, গণিত, সাধারণ জ্ঞান, ICT ও অফিস টাইপিং — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ।',
    lineEn: 'Sadharan Bima Corporation office assistant-cum-computer typist recruitment note (122 posts, applications close 5 January 2027) — Bangla, English, Math, General Knowledge, ICT and office typing — every question with answer and explanation.',
  },
  {
    id: 'p37',
    samplePath: '/samples/p37-sample.pdf',
    nameEn: 'BRRI Scientific Officer & Audit Officer Note — Questions with Answers',
    pdfPath: '/products/p37-6571dd178d9361a4040f.pdf',
    pdfFilename: 'BRRI-Scientific-Officer-Note.pdf',
    lineBn: 'বাংলাদেশ ধান গবেষণা ইনস্টিটিউট (BRRI) সাইন্টিফিক অফিসার ও অডিট অফিসার নিয়োগ নোট (৯টি পদ, আবেদনের শেষ তারিখ ১১ জানুয়ারি ২০২৭) — ধানবিজ্ঞান ও গবেষণা পদ্ধতির মৌলিক নোট, বাংলা, English, গণিত, বিজ্ঞান, সাধারণ জ্ঞান ও ICT — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ। বিষয়ভিত্তিক গভীর অংশ নিজের বিষয় অনুযায়ী পড়তে হবে।',
    lineEn: 'Bangladesh Rice Research Institute (BRRI) scientific officer & audit officer recruitment note (9 posts, applications close 11 January 2027) — rice science and research-method fundamentals, Bangla, English, Math, Science, General Knowledge and ICT — every question with answer and explanation. Discipline depth must be studied from your own subject books.',
  },
  {
    id: 'p38',
    samplePath: '/samples/p38-sample.pdf',
    nameEn: 'LGED Surveyor, Accountant & Upper Division Assistant Note — Questions with Answers',
    pdfPath: '/products/p38-f5802bb3d0bc3e0c6170.pdf',
    pdfFilename: 'LGED-Surveyor-Accountant-UDA-Note.pdf',
    lineBn: 'LGED সার্ভেয়ার, হিসাবরক্ষক ও উচ্চমান সহকারী নিয়োগ নোট (২৬৩টি পদ, আবেদনের শেষ তারিখ ১৪ জানুয়ারি ২০২৭) — সার্ভে-বিজ্ঞানের মৌলিক নোট, বাংলা, English, গণিত, সাধারণ জ্ঞান, বিজ্ঞান, ICT ও অফিস-হিসাব — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ।',
    lineEn: 'LGED surveyor, accountant & upper division assistant recruitment note (263 posts, applications close 14 January 2027) — surveying fundamentals, Bangla, English, Math, General Knowledge, Science, ICT and office accounts — every question with answer and explanation.',
  },
  {
    id: 'p39',
    samplePath: '/samples/p39-sample.pdf',
    nameEn: 'Ministry of Land Surveyor Note — Questions with Answers',
    pdfPath: '/products/p39-2f7bf5af61f405f3b0d9.pdf',
    pdfFilename: 'Land-Ministry-Surveyor-Note.pdf',
    lineBn: 'ভূমি মন্ত্রণালয় সার্ভেয়ার নিয়োগ নোট (৩০২টি পদ, আবেদনের শেষ তারিখ ১২ জানুয়ারি ২০২৭) — ভূমি রেকর্ড, খতিয়ান, মৌজা ম্যাপ ও নামজারির মৌলিক নোট, বাংলা, English, গণিত, সাধারণ জ্ঞান, বিজ্ঞান ও ICT — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ।',
    lineEn: 'Ministry of Land surveyor recruitment note (302 posts, applications close 12 January 2027) — land records, khatian, mouja maps and mutation fundamentals, Bangla, English, Math, General Knowledge, Science and ICT — every question with answer and explanation.',
  },
  {
    id: 'p40',
    samplePath: '/samples/p40-sample.pdf',
    nameEn: 'BRRI Circular No. 02 Recruitment Note — Questions with Answers',
    pdfPath: '/products/p40-0d4d91a5ff1b88800319.pdf',
    pdfFilename: 'BRRI-Notice-02-Note.pdf',
    lineBn: 'বাংলাদেশ ধান গবেষণা ইনস্টিটিউট (BRRI) নিয়োগ বিজ্ঞপ্তি নং-০২-এর প্রস্তুতি নোট (৪৫টি পদ, আবেদনের শেষ তারিখ ১১ জানুয়ারি ২০২৭) — ধান ও কৃষি গবেষণা, অফিস-হিসাব ও কম্পিউটারের মৌলিক নোট, বাংলা, English, গণিত, সাধারণ জ্ঞান, বিজ্ঞান ও ICT — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ। পদভেদে বিষয়ভিত্তিক গভীর অংশ নিজের বই অনুযায়ী পড়তে হবে।',
    lineEn: 'Bangladesh Rice Research Institute (BRRI) recruitment circular No. 02 preparation note (45 posts, applications close 11 January 2027) — rice and agricultural research, office accounts and computer fundamentals, Bangla, English, Math, General Knowledge, Science and ICT — every question with answer and explanation. Post-wise subject depth must be studied from your own books.',
  },
  {
    id: 'p41',
    samplePath: '/samples/p41-sample.pdf',
    nameEn: "Prime Minister's Office Directorate Recruitment Note — Questions with Answers",
    pdfPath: '/products/p41-4cc4fb3b3c422c62a7aa.pdf',
    pdfFilename: 'PMO-Directorate-746-Note.pdf',
    lineBn: 'প্রধানমন্ত্রীর কার্যালয়ের অধীন অধিদপ্তর নিয়োগ প্রস্তুতি নোট (৭৪৬টি পদ, আবেদনের শেষ তারিখ ২৩ ডিসেম্বর ২০২৬ রাত ৮টা) — অফিস ও প্রশাসন, ICT ও কম্পিউটারের মৌলিক নোট, বাংলা, English, গণিত, সাধারণ জ্ঞান ও বিজ্ঞান — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ।',
    lineEn: "Prime Minister's Office subordinate directorate recruitment preparation note (746 posts, applications close 23 December 2026 at 8 PM) — office & administration and ICT fundamentals, Bangla, English, Math, General Knowledge and Science — every question with answer and explanation.",
  },
  {
    id: 'p42',
    samplePath: '/samples/p42-sample.pdf',
    nameEn: 'BEPZA Recruitment Note — Questions with Answers',
    pdfPath: '/products/p42-d53769fe24b188b48417.pdf',
    pdfFilename: 'BEPZA-332-Note.pdf',
    lineBn: 'বেপজা (BEPZA) নিয়োগ প্রস্তুতি নোট (৩৩২টি পদ, আবেদনের শেষ তারিখ ২৪ ডিসেম্বর ২০২৬) — EPZ ও রপ্তানি শিল্প, নিরাপত্তা ও অফিস কাজের মৌলিক নোট, বাংলা, English, গণিত, সাধারণ জ্ঞান, বিজ্ঞান ও ICT — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ।',
    lineEn: 'BEPZA recruitment preparation note (332 posts, applications close 24 December 2026) — EPZ and export-industry, security and office-work fundamentals, Bangla, English, Math, General Knowledge, Science and ICT — every question with answer and explanation.',
  },
  {
    id: 'p43',
    samplePath: '/samples/p43-sample.pdf',
    nameEn: 'Postal Department Central Circle Recruitment Note — Questions with Answers',
    pdfPath: '/products/p43-79921bfb5e91b4316516.pdf',
    pdfFilename: 'Postal-Central-Circle-490-Note.pdf',
    lineBn: 'ডাক বিভাগ কেন্দ্রীয় সার্কেল নিয়োগ প্রস্তুতি নোট (৪৯০টি পদ, আবেদনের শেষ তারিখ ৩০ ডিসেম্বর ২০২৬; জেলা/ইউনিটভিত্তিক) — ডাক সেবা ও অফিস কাজের মৌলিক নোট, বাংলা, English, গণিত, সাধারণ জ্ঞান, বিজ্ঞান ও ICT — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ।',
    lineEn: 'Postal Department Central Circle recruitment preparation note (490 posts, applications close 30 December 2026; district/unit-restricted) — postal services and office-work fundamentals, Bangla, English, Math, General Knowledge, Science and ICT — every question with answer and explanation.',
  },
  {
    id: 'p44',
    samplePath: '/samples/p44-sample.pdf',
    nameEn: 'ACC 159-Post Recruitment Note — Questions with Answers',
    pdfPath: '/products/p44-ac3254c00be5c8ccc8cc.pdf',
    pdfFilename: 'ACC-159-Note.pdf',
    lineBn: 'দুর্নীতি দমন কমিশন (ACC) ১৫৯ পদ নিয়োগ প্রস্তুতি নোট (আবেদনের শেষ তারিখ ৩১ ডিসেম্বর ২০২৬) — ডাটা এন্ট্রি, টাইপিং, অফিস ও ICT-তে জোর, বাংলা, English, গণিত, সাধারণ জ্ঞান ও বিজ্ঞান — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ।',
    lineEn: 'Anti-Corruption Commission (ACC) 159-post recruitment preparation note (applications close 31 December 2026) — data entry, typing, office and ICT emphasis, Bangla, English, Math, General Knowledge and Science — every question with answer and explanation.',
  },
  {
    id: 'p45',
    samplePath: '/samples/p45-sample.pdf',
    nameEn: 'Bangladesh Water Development Board (BWDB) Recruitment Note — Questions with Answers',
    pdfPath: '/products/p45-0062c4f75ee6e6538743.pdf',
    pdfFilename: 'BWDB-879-Note.pdf',
    lineBn: 'বাংলাদেশ পানি উন্নয়ন বোর্ড (BWDB) নিয়োগ প্রস্তুতি নোট (৮৭৯টি পদ, আবেদনের শেষ তারিখ ৪ জানুয়ারি ২০২৭) — পানি সম্পদ, নদী, বন্যা ও সেচের মৌলিক নোট, বাংলা, English, গণিত, সাধারণ জ্ঞান, বিজ্ঞান ও ICT — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ।',
    lineEn: 'Bangladesh Water Development Board (BWDB) recruitment preparation note (879 posts, applications close 4 January 2027) — water resources, rivers, flood and irrigation fundamentals, Bangla, English, Math, General Knowledge, Science and ICT — every question with answer and explanation.',
  },
  {
    id: 'p46',
    // Made for the 18 Dec 2026 MBBS/BDS test; owner decision
    // 22 Dec 2026: keep it on sale for next year's candidates,
    // with the original exam date stated honestly.
    samplePath: '/samples/p46-sample.pdf',
    nameEn: 'Medical Admission Last-Minute Preparation Note (MBBS & BDS) — Questions with Answers',
    pdfPath: '/products/p46-93af32f4ec59863bf7cb.pdf',
    pdfFilename: 'Medical-Last-Minute-Note.pdf',
    lineBn: 'মেডিকেল ভর্তি (MBBS ও BDS) শেষ মুহূর্তের প্রস্তুতি নোট — ১৮ ডিসেম্বর ২০২৬-এর পরীক্ষার জন্য তৈরি, আগামী বছরের পরীক্ষার্থীদের প্রস্তুতির জন্য রাখা হয়েছে। বেশি-আসা অধ্যায়ের বাছাই প্রশ্ন তৎকালীন অফিসিয়াল মানবণ্টন অনুযায়ী: জীববিজ্ঞান, রসায়ন, পদার্থবিজ্ঞান, English ও সাধারণ জ্ঞান — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ, সঙ্গে দ্রুত নোট ও পরীক্ষার তথ্য। নতুন সিলেবাস অফিসিয়াল বিজ্ঞপ্তি থেকে মিলিয়ে নিন।',
    lineEn: 'Medical admission (MBBS & BDS) note for next year’s candidates — made for the 18 December 2026 test and kept for their preparation. Selected questions from the most-tested chapters in that session’s official marks distribution: Biology, Chemistry, Physics, English and General Knowledge — every question with answer and explanation, plus quick notes and exam information. Check the new syllabus against the official circular.',
  },
  {
    id: 'p47',
    samplePath: '/samples/p47-sample.pdf',
    nameEn: 'Bangladesh Bureau of Statistics (BBS) Recruitment Note — Questions with Answers',
    pdfPath: '/products/p47-c213f49592f7ed2dfda4.pdf',
    pdfFilename: 'BBS-196-Note.pdf',
    lineBn: 'বাংলাদেশ পরিসংখ্যান ব্যুরো (BBS) নিয়োগ প্রস্তুতি নোট (১৯৬টি পদ, আবেদনের শেষ তারিখ ৩১ ডিসেম্বর ২০২৬) — পরিসংখ্যান, তথ্য সংগ্রহ ও জরিপ, কম্পিউটার-টাইপিং ও অফিসের মৌলিক নোট, বাংলা, English, গণিত, সাধারণ জ্ঞান, বিজ্ঞান ও ICT — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ।',
    lineEn: 'Bangladesh Bureau of Statistics (BBS) recruitment preparation note (196 posts, applications close 31 December 2026) — statistics, data collection and survey, computer typing and office fundamentals, Bangla, English, Math, General Knowledge, Science and ICT — every question with answer and explanation.',
  },
  {
    id: 'p48',
    samplePath: '/samples/p48-sample.pdf',
    nameEn: 'Bangladesh Water Development Board (BWDB) Work Assistant Recruitment Note — Questions with Answers',
    pdfPath: '/products/p48-e4f72ef6fba9096cd744.pdf',
    pdfFilename: 'BWDB-Work-Assistant-Note.pdf',
    lineBn: 'বাংলাদেশ পানি উন্নয়ন বোর্ড (BWDB) ওয়ার্ক অ্যাসিস্ট্যান্ট (কার্য সহকারী) নিয়োগ প্রস্তুতি নোট (৪৬৮টি পদ, ১৬তম গ্রেড, আবেদনের শেষ তারিখ ৪ জানুয়ারি ২০২৭) — বাঁধ, ব্যারাজ, রেগুলেটর, স্লুইস গেট ও নির্মাণকাজের নোট, বাংলা, English, গণিত, সাধারণ জ্ঞান, বিজ্ঞান ও ICT এবং লিখিত পরীক্ষার মডেল প্রশ্ন — প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যাসহ।',
    lineEn: 'Bangladesh Water Development Board (BWDB) Work Assistant recruitment preparation note (468 posts, grade 16, applications close 4 January 2027) — embankments, barrages, regulators, sluice gates and construction-work notes, Bangla, English, Math, General Knowledge, Science and ICT, plus written-exam model questions — every question with answer and explanation.',
  },
  {
    id: 'p49',
    samplePath: '/samples/p49-sample.pdf',
    nameEn: 'Dhaka University Admission Question Bank (Arts, Law & Social Sciences Unit)',
    pdfPath: '/products/p49-a10aca7cdbf75b61bafa.pdf',
    pdfFilename: 'DU-Arts-Law-Social-Sciences-Question-Bank.pdf',
    lineBn: 'ঢাকা বিশ্ববিদ্যালয় কলা, আইন ও সামাজিক বিজ্ঞান ইউনিট প্রশ্নব্যাংক — বাংলা, English ও সাধারণ জ্ঞান MCQ উত্তর-ব্যাখ্যাসহ এবং লিখিত মডেল উত্তর। MCQ ৬০ + লিখিত ৪০ + GPA ২০ = ১২০।',
    lineEn: 'Dhaka University Arts, Law & Social Sciences Unit question bank — Bangla, English and General Knowledge MCQs with answers and explanations, plus written model answers. MCQ 60 + Written 40 + GPA 20 = 120.',
  },
  {
    id: 'p50',
    samplePath: '/samples/p50-sample.pdf',
    nameEn: 'Dhaka University Admission Question Bank (Business Studies Unit)',
    pdfPath: '/products/p50-b9f1a343332663dc8af1.pdf',
    pdfFilename: 'DU-Business-Studies-Question-Bank.pdf',
    lineBn: 'ঢাকা বিশ্ববিদ্যালয় ব্যবসায় শিক্ষা ইউনিট প্রশ্নব্যাংক — বাংলা, English, হিসাববিজ্ঞান, ব্যবসায় সংগঠন ও ব্যবস্থাপনা, মার্কেটিং ও ফিন্যান্স MCQ উত্তর-ব্যাখ্যাসহ এবং লিখিত মডেল উত্তর। MCQ ৬০ + লিখিত ৪০ + GPA ২০ = ১২০।',
    lineEn: 'Dhaka University Business Studies Unit question bank — Bangla, English, Accounting, Management, Marketing & Finance MCQs with answers and explanations, plus written model answers. MCQ 60 + Written 40 + GPA 20 = 120.',
  },
  {
    id: 'p51',
    samplePath: '/samples/p51-sample.pdf',
    nameEn: 'Dhaka University Admission Question Bank (Fine Arts Unit)',
    pdfPath: '/products/p51-a6dd128e6a5ee10c5df8.pdf',
    pdfFilename: 'DU-Fine-Arts-Question-Bank.pdf',
    lineBn: 'ঢাকা বিশ্ববিদ্যালয় চারুকলা ইউনিট প্রশ্নব্যাংক — সাধারণ জ্ঞান ও শিল্পকলা MCQ উত্তর-ব্যাখ্যাসহ এবং অঙ্কন অনুশীলন নির্দেশনাসহ। MCQ ৪০ + অঙ্কন ৬০ + GPA ২০ = ১২০।',
    lineEn: 'Dhaka University Fine Arts Unit question bank — General Knowledge and art MCQs with answers and explanations, plus drawing practice with guidance. MCQ 40 + Drawing 60 + GPA 20 = 120.',
  },
  {
    id: 'p52',
    samplePath: '/samples/p52-sample.pdf',
    nameEn: 'Dhaka University Admission Question Bank (IBA Unit)',
    pdfPath: '/products/p52-09c1d311da95525c4347.pdf',
    pdfFilename: 'DU-IBA-Question-Bank.pdf',
    lineBn: 'ঢাকা বিশ্ববিদ্যালয় IBA ইউনিট প্রশ্নব্যাংক — English, Mathematics ও Analytical Ability MCQ উত্তর-ব্যাখ্যাসহ এবং লিখিত অনুশীলন।',
    lineEn: 'Dhaka University IBA Unit question bank — English, Mathematics and Analytical Ability MCQs with answers and explanations, plus writing practice.',
  },
  {
    id: 'p53',
    samplePath: '/samples/p53-sample.pdf',
    nameEn: 'Chittagong University Admission Question Bank (Unit A)',
    pdfPath: '/products/p53-b306c0b5c618baf2d87e.pdf',
    pdfFilename: 'CU-Unit-A-Question-Bank.pdf',
    lineBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় A ইউনিট (বিজ্ঞান) প্রশ্নব্যাংক — পদার্থবিজ্ঞান, রসায়ন, উচ্চতর গণিত, জীববিজ্ঞান ও English MCQ উত্তর-ব্যাখ্যাসহ। MCQ ১০০ + GPA ২০ = ১২০, ৬০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৪০।',
    lineEn: 'Chittagong University Unit A (Science) question bank — Physics, Chemistry, Higher Math, Biology and English MCQs with answers and explanations. MCQ 100 + GPA 20 = 120, 60 minutes, negative marking −0.25, pass 40.',
  },
  {
    id: 'p54',
    samplePath: '/samples/p54-sample.pdf',
    nameEn: 'Chittagong University Admission Question Bank (Unit B1)',
    pdfPath: '/products/p54-39bb0b4e547a152e2190.pdf',
    pdfFilename: 'CU-Unit-B1-Question-Bank.pdf',
    lineBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় B1 ইউনিট (নাট্যকলা, চারুকলা ও সংগীত) প্রশ্নব্যাংক — বাংলা, English ও সাধারণ জ্ঞান MCQ উত্তর-ব্যাখ্যাসহ। MCQ ১০০ + GPA ২০ = ১২০, ৬০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৪০।',
    lineEn: 'Chittagong University Unit B1 (Drama, Fine Arts & Music) question bank — Bangla, English and General Knowledge MCQs with answers and explanations. MCQ 100 + GPA 20 = 120, 60 minutes, negative marking −0.25, pass 40.',
  },
  {
    id: 'p55',
    samplePath: '/samples/p55-sample.pdf',
    nameEn: 'Chittagong University Admission Question Bank (Unit B2)',
    pdfPath: '/products/p55-98327f2cc2bd762a4ca2.pdf',
    pdfFilename: 'CU-Unit-B2-Question-Bank.pdf',
    lineBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় B2 ইউনিট (আরবি, ইসলামিক স্টাডিজ ও পালি) প্রশ্নব্যাংক — বাংলা, English, আরবি, ইসলামিক স্টাডিজ, পালি ও সাধারণ জ্ঞান MCQ উত্তর-ব্যাখ্যাসহ। MCQ ১০০ + GPA ২০ = ১২০, ৬০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৪০।',
    lineEn: 'Chittagong University Unit B2 (Arabic, Islamic Studies & Pali) question bank — Bangla, English, Arabic, Islamic Studies, Pali and General Knowledge MCQs with answers and explanations. MCQ 100 + GPA 20 = 120, 60 minutes, negative marking −0.25, pass 40.',
  },
  {
    id: 'p56',
    samplePath: '/samples/p56-sample.pdf',
    nameEn: 'Chittagong University Admission Question Bank (Unit C)',
    pdfPath: '/products/p56-6f833a340de9e3b10222.pdf',
    pdfFilename: 'CU-Unit-C-Question-Bank.pdf',
    lineBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় C ইউনিট (ব্যবসায় প্রশাসন) প্রশ্নব্যাংক — English, Analytical Skill ও Problem Solving Skill MCQ উত্তর-ব্যাখ্যাসহ। MCQ ১০০ + GPA ২০ = ১২০, ৬০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৪০।',
    lineEn: 'Chittagong University Unit C (Business Administration) question bank — English, Analytical Skill and Problem Solving Skill MCQs with answers and explanations. MCQ 100 + GPA 20 = 120, 60 minutes, negative marking −0.25, pass 40.',
  },
  {
    id: 'p57',
    samplePath: '/samples/p57-sample.pdf',
    nameEn: 'Chittagong University Admission Question Bank (Unit D)',
    pdfPath: '/products/p57-a9f83c94b20ec36a4692.pdf',
    pdfFilename: 'CU-Unit-D-Question-Bank.pdf',
    lineBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় D ইউনিট (সমাজবিজ্ঞান ও আইন) প্রশ্নব্যাংক — বাংলা, English, বিশ্লেষণী দক্ষতা এবং সাধারণ জ্ঞান, গণিত ও অর্থনীতি MCQ উত্তর-ব্যাখ্যাসহ। MCQ ১০০ + GPA ২০ = ১২০, ৬০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৪০।',
    lineEn: 'Chittagong University Unit D (Social Sciences & Law) question bank — Bangla, English, Analytical Ability, and General Knowledge, Math & Economics MCQs with answers and explanations. MCQ 100 + GPA 20 = 120, 60 minutes, negative marking −0.25, pass 40.',
  },
  {
    id: 'p58',
    samplePath: '/samples/p58-sample.pdf',
    nameEn: 'Chittagong University Admission Question Bank (Unit D1)',
    pdfPath: '/products/p58-bb9f30ace1d75abe2cbe.pdf',
    pdfFilename: 'CU-Unit-D1-Question-Bank.pdf',
    lineBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় D1 ইউনিট (শারীরিক শিক্ষা) প্রশ্নব্যাংক — বাংলা, English, সাধারণ জ্ঞান এবং খেলাধুলা ও শারীরিক শিক্ষা MCQ উত্তর-ব্যাখ্যাসহ। MCQ ১০০ + GPA ২০ = ১২০, ৬০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৩৫।',
    lineEn: 'Chittagong University Unit D1 (Physical Education) question bank — Bangla, English, General Knowledge, and Sports & Physical Education MCQs with answers and explanations. MCQ 100 + GPA 20 = 120, 60 minutes, negative marking −0.25, pass 35.',
  },
  {
    id: 'p59',
    samplePath: '/samples/p59-sample.pdf',
    nameEn: "Jahangirnagar University Admission Question Bank — Unit A",
    pdfPath: '/products/p59-8f8a1e1fc4676557e2b1.pdf',
    pdfFilename: 'jahangirnagar-university-admission-question-bank-unit-a.pdf',
    lineBn: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয় — A ইউনিট (গাণিতিক ও পদার্থবিষয়ক অনুষদ ও IIT) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Jahangirnagar University Admission Question Bank — Unit A — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p60',
    samplePath: '/samples/p60-sample.pdf',
    nameEn: "Jahangirnagar University Admission Question Bank — Unit C",
    pdfPath: '/products/p60-267d3b428a18624b25e7.pdf',
    pdfFilename: 'jahangirnagar-university-admission-question-bank-unit-c.pdf',
    lineBn: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয় — C ইউনিট (কলা ও মানবিকী, আইন) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Jahangirnagar University Admission Question Bank — Unit C — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p61',
    samplePath: '/samples/p61-sample.pdf',
    nameEn: "Jahangirnagar University Admission Question Bank — Unit C1",
    pdfPath: '/products/p61-e6efa435308bc918b1c3.pdf',
    pdfFilename: 'jahangirnagar-university-admission-question-bank-unit-c1.pdf',
    lineBn: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয় — C1 ইউনিট (নাটক ও নাট্যতত্ত্ব, চারুকলা) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Jahangirnagar University Admission Question Bank — Unit C1 — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p62',
    samplePath: '/samples/p62-sample.pdf',
    nameEn: "Jahangirnagar University Admission Question Bank — Unit D",
    pdfPath: '/products/p62-4d6272eb9042f4905d94.pdf',
    pdfFilename: 'jahangirnagar-university-admission-question-bank-unit-d.pdf',
    lineBn: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয় — D ইউনিট (জীববিজ্ঞান অনুষদ) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Jahangirnagar University Admission Question Bank — Unit D — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p63',
    samplePath: '/samples/p63-sample.pdf',
    nameEn: "Jahangirnagar University Admission Question Bank — Unit E",
    pdfPath: '/products/p63-32d8cc7c3a07162e0c3d.pdf',
    pdfFilename: 'jahangirnagar-university-admission-question-bank-unit-e.pdf',
    lineBn: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয় — E ইউনিট (বিজনেস স্টাডিজ অনুষদ) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Jahangirnagar University Admission Question Bank — Unit E — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p64',
    samplePath: '/samples/p64-sample.pdf',
    nameEn: "Jahangirnagar University Admission Question Bank — IBA-JU",
    pdfPath: '/products/p64-393a12bd269d7b55c28f.pdf',
    pdfFilename: 'jahangirnagar-university-admission-question-bank-iba-ju.pdf',
    lineBn: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয় — IBA-JU ইউনিট প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Jahangirnagar University Admission Question Bank — IBA-JU — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p65',
    samplePath: '/samples/p65-sample.pdf',
    nameEn: "Rajshahi University Admission Question Bank — Unit B",
    pdfPath: '/products/p65-6cebb62eb95e070a0a84.pdf',
    pdfFilename: 'rajshahi-university-admission-question-bank-unit-b.pdf',
    lineBn: "রাজশাহী বিশ্ববিদ্যালয় — B ইউনিট (ব্যবসায় শিক্ষা ও IBA) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Rajshahi University Admission Question Bank — Unit B — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p66',
    samplePath: '/samples/p66-sample.pdf',
    nameEn: "Rajshahi University Admission Question Bank — Unit C",
    pdfPath: '/products/p66-d8c2e75002cad475ad9d.pdf',
    pdfFilename: 'rajshahi-university-admission-question-bank-unit-c.pdf',
    lineBn: "রাজশাহী বিশ্ববিদ্যালয় — C ইউনিট (বিজ্ঞান) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Rajshahi University Admission Question Bank — Unit C — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p67',
    samplePath: '/samples/p67-sample.pdf',
    nameEn: "Khulna University Admission Question Bank — Unit A",
    pdfPath: '/products/p67-a6df8b7a27dd6d43dde3.pdf',
    pdfFilename: 'khulna-university-admission-question-bank-unit-a.pdf',
    lineBn: "খুলনা বিশ্ববিদ্যালয় — A ইউনিট (বিজ্ঞান, প্রকৌশল ও প্রযুক্তি) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Khulna University Admission Question Bank — Unit A — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p68',
    samplePath: '/samples/p68-sample.pdf',
    nameEn: "Khulna University Admission Question Bank — Unit B",
    pdfPath: '/products/p68-efd36decca15827e84ed.pdf',
    pdfFilename: 'khulna-university-admission-question-bank-unit-b.pdf',
    lineBn: "খুলনা বিশ্ববিদ্যালয় — B ইউনিট (জীববিজ্ঞান স্কুল) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Khulna University Admission Question Bank — Unit B — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p69',
    samplePath: '/samples/p69-sample.pdf',
    nameEn: "Khulna University Admission Question Bank — Unit C",
    pdfPath: '/products/p69-4232c78213c690103d8b.pdf',
    pdfFilename: 'khulna-university-admission-question-bank-unit-c.pdf',
    lineBn: "খুলনা বিশ্ববিদ্যালয় — C ইউনিট (কলা, সমাজবিজ্ঞান, আইন, শিক্ষা, চারুকলা) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Khulna University Admission Question Bank — Unit C — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p70',
    samplePath: '/samples/p70-sample.pdf',
    nameEn: "Khulna University Admission Question Bank — Unit D",
    pdfPath: '/products/p70-5c8e54e1bbcc19797d98.pdf',
    pdfFilename: 'khulna-university-admission-question-bank-unit-d.pdf',
    lineBn: "খুলনা বিশ্ববিদ্যালয় — D ইউনিট (ব্যবস্থাপনা ও ব্যবসায় প্রশাসন) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Khulna University Admission Question Bank — Unit D — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p71',
    samplePath: '/samples/p71-sample.pdf',
    nameEn: "BUET Admission Question Bank",
    pdfPath: '/products/p71-c0f5a275f8fe81957e32.pdf',
    pdfFilename: 'buet-admission-question-bank.pdf',
    lineBn: "BUET ভর্তি প্রশ্নব্যাংক — লিখিত প্রশ্ন, উত্তর-সমাধানসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "BUET Admission Question Bank — written questions with answers, solutions, pattern and preparation guidance.",
  },
  {
    id: 'p72',
    samplePath: '/samples/p72-sample.pdf',
    nameEn: "RUET Admission Question Bank",
    pdfPath: '/products/p72-09da5d3c8c14767be725.pdf',
    pdfFilename: 'ruet-admission-question-bank.pdf',
    lineBn: "RUET ভর্তি প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "RUET Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p73',
    samplePath: '/samples/p73-sample.pdf',
    nameEn: "CUET Admission Question Bank",
    pdfPath: '/products/p73-cccf0babbfef4cec5a29.pdf',
    pdfFilename: 'cuet-admission-question-bank.pdf',
    lineBn: "CUET ভর্তি প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "CUET Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p74',
    samplePath: '/samples/p74-sample.pdf',
    nameEn: "DUET Admission Question Bank",
    pdfPath: '/products/p74-d8d91ac9b4fdd89ae7c9.pdf',
    pdfFilename: 'duet-admission-question-bank.pdf',
    lineBn: "DUET ভর্তি প্রশ্নব্যাংক — লিখিত প্রশ্ন, উত্তর-সমাধানসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "DUET Admission Question Bank — written questions with answers, solutions, pattern and preparation guidance.",
  },
  {
    id: 'p75',
    samplePath: '/samples/p75-sample.pdf',
    nameEn: "BUTEX Admission Question Bank",
    pdfPath: '/products/p75-6808949a758c48fc6064.pdf',
    pdfFilename: 'butex-admission-question-bank.pdf',
    lineBn: "BUTEX ভর্তি প্রশ্নব্যাংক — লিখিত প্রশ্ন, উত্তর-সমাধানসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "BUTEX Admission Question Bank — written questions with answers, solutions, pattern and preparation guidance.",
  },
  {
    id: 'p76',
    samplePath: '/samples/p76-sample.pdf',
    nameEn: "SUST A Unit Admission Question Bank",
    pdfPath: '/products/p76-72e894c7db8e4a322f82.pdf',
    pdfFilename: 'sust-a-unit-admission-question-bank.pdf',
    lineBn: "শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (SUST) A ইউনিট (A1/A2 — বিজ্ঞান) — MCQ ৮০ (৯০ মিনিট): পদার্থবিজ্ঞান ২০ + রসায়ন ২০ + গণিত ২০ + জীববিজ্ঞান অথবা English ২০। মেধা = পরীক্ষা ৮০ + GPA ২০। A2 (স্থাপত্য) প্রার্থীদের অতিরিক্ত অঙ্কন ৩০ (৬০ মিনিট)।",
    lineEn: "SUST A Unit Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p77',
    samplePath: '/samples/p77-sample.pdf',
    nameEn: "SUST B Unit Admission Question Bank",
    pdfPath: '/products/p77-71d74342a2e5ebb58dc1.pdf',
    pdfFilename: 'sust-b-unit-admission-question-bank.pdf',
    lineBn: "শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (SUST) B ইউনিট (বিজ্ঞান/মানবিক/ব্যবসায়) — MCQ ৮০ (৯০ মিনিট)। বিজ্ঞান: English ১৫, বাংলা ১০, পদার্থ ১৫, রসায়ন ১৫, বাংলাদেশ ও আন্তর্জাতিক ১০, গণিত/জীববিজ্ঞান ১৫। মানবিক/ব্যবসায়: English ১৫, বাংলা ১৫, সাধারণ গণিত ১৫, বাংলাদেশ ও আন্তর্জাতিক ১০, ICT ১০, নিজ বিভাগের বিষয় ১৫। মেধা = ৮০ + GPA ২০।",
    lineEn: "SUST B Unit Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p78',
    samplePath: '/samples/p78-sample.pdf',
    nameEn: "Agriculture Cluster (ACAS) Admission Question Bank — All Universities",
    pdfPath: '/products/p78-9edfe450780d0a2ff9f6.pdf',
    pdfFilename: 'agriculture-cluster-admission-question-bank.pdf',
    lineBn: "কৃষি গুচ্ছ (ACAS) ভর্তি প্রশ্নব্যাংক — একটিই সম্মিলিত বই, গুচ্ছভুক্ত সব বিশ্ববিদ্যালয়ের জন্য: বাংলাদেশ কৃষি বিশ্ববিদ্যালয়, গাজীপুর কৃষি বিশ্ববিদ্যালয়, শেরেবাংলা কৃষি বিশ্ববিদ্যালয়, পটুয়াখালী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, চট্টগ্রাম ভেটেরিনারি ও অ্যানিম্যাল সাইন্সেস বিশ্ববিদ্যালয়, সিলেট কৃষি বিশ্ববিদ্যালয়, খুলনা কৃষি বিশ্ববিদ্যালয়, হবিগঞ্জ কৃষি বিশ্ববিদ্যালয় ও কুড়িগ্রাম কৃষি বিশ্ববিদ্যালয়। একক পরীক্ষা: MCQ ১০০ (৬০ মিনিট) — English ১০, প্রাণিবিজ্ঞান ১৫, উদ্ভিদবিজ্ঞান ১৫, পদার্থবিজ্ঞান ২০, রসায়ন ২০, গণিত ২০। ভুল উত্তরে ০.২৫ কাটা। মেধা মোট ১৫০ = পরীক্ষা ১০০ + SSC ২৫ + HSC ২৫।",
    lineEn: "Agriculture Cluster (ACAS) admission question bank — one combined book for all cluster universities: Bangladesh Agricultural University, Gazipur Agricultural University, Sher-e-Bangla Agricultural University, PSTU, CVASU, Sylhet Agricultural University, Khulna Agricultural University, Habiganj Agricultural University and Kurigram Agricultural University. MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p79',
    samplePath: '/samples/p79-sample.pdf',
    nameEn: "HSTU A Unit Admission Question Bank",
    pdfPath: '/products/p79-9c5606aa827357c5b267.pdf',
    pdfFilename: 'hstu-a-unit-admission-question-bank.pdf',
    lineBn: "হাজী মোহাম্মদ দানেশ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (HSTU) A ইউনিট (কৃষি, ফিশারিজ ও ভেটেরিনারি) — MCQ ১০০: পদার্থবিজ্ঞান ২৫ + রসায়ন ২৫ + জীববিজ্ঞান ২৫ + English ২৫। ভুলে ০.২৫ কাটা। মেধা ১২৫ = পরীক্ষা ১০০ + SSC/HSC GPA ২৫।",
    lineEn: "HSTU A Unit Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p80',
    samplePath: '/samples/p80-sample.pdf',
    nameEn: "HSTU B Unit Admission Question Bank",
    pdfPath: '/products/p80-e401822de9182879a257.pdf',
    pdfFilename: 'hstu-b-unit-admission-question-bank.pdf',
    lineBn: "হাজী মোহাম্মদ দানেশ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (HSTU) B ইউনিট (ইঞ্জিনিয়ারিং ও স্থাপত্য) — MCQ ১০০: পদার্থবিজ্ঞান ২৫ + রসায়ন ২৫ + গণিত ২৫ + English ২৫। ভুলে ০.২৫ কাটা। মেধা ১২৫; স্থাপত্য প্রার্থীদের অতিরিক্ত অঙ্কন ৫০ (মোট ১৭৫)।",
    lineEn: "HSTU B Unit Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p81',
    samplePath: '/samples/p81-sample.pdf',
    nameEn: "HSTU C Unit Admission Question Bank",
    pdfPath: '/products/p81-c708f93fe7f46484c88f.pdf',
    pdfFilename: 'hstu-c-unit-admission-question-bank.pdf',
    lineBn: "হাজী মোহাম্মদ দানেশ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (HSTU) C ইউনিট (ব্যবসায় শিক্ষা) — MCQ ১০০, ভুলে ০.২৫ কাটা, মেধা ১২৫। ব্যবসায় বিভাগে হিসাববিজ্ঞান ও ব্যবসায় সংগঠন/ব্যবস্থাপনাই মূল অংশ; সঙ্গে English এবং বাংলা/সাধারণ জ্ঞান থাকে — সর্বশেষ বিজ্ঞপ্তিতে বিষয়ভিত্তিক মানবণ্টন মিলিয়ে নিন (সূত্রে ভিন্নতা দেখা গেছে, তাই এই বইয়ে সবকটিই রাখা হয়েছে)। বিজ্ঞান/মানবিক থেকে C ইউনিটে বাংলা-English-সাধারণ জ্ঞান ধারা প্রযোজ্য।",
    lineEn: "HSTU C Unit Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p82',
    samplePath: '/samples/p82-sample.pdf',
    nameEn: "HSTU D Unit Admission Question Bank",
    pdfPath: '/products/p82-033253bd28d0aec8f80e.pdf',
    pdfFilename: 'hstu-d-unit-admission-question-bank.pdf',
    lineBn: "হাজী মোহাম্মদ দানেশ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (HSTU) D ইউনিট (সামাজিক বিজ্ঞান ও মানবিক) — MCQ ১০০: বাংলা ২৫ + English ৫০ + সাধারণ জ্ঞান ২৫। ভুলে ০.২৫ কাটা। মেধা ১২৫ = পরীক্ষা ১০০ + GPA ২৫।",
    lineEn: "HSTU D Unit Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p83',
    samplePath: '/samples/p83-sample.pdf',
    nameEn: "HSTU E Unit Admission Question Bank",
    pdfPath: '/products/p83-6edcd87754c443a9331f.pdf',
    pdfFilename: 'hstu-e-unit-admission-question-bank.pdf',
    lineBn: "হাজী মোহাম্মদ দানেশ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (HSTU) E ইউনিট (বিজ্ঞান) — ২০২৬-২৭ শিক্ষাবর্ষে নতুন E ইউনিট (রসায়ন, পদার্থবিজ্ঞান, গণিত, পরিসংখ্যান বিভাগ)। MCQ ১০০, ভুলে ০.২৫ কাটা, মেধা ১২৫ ধারা অনুযায়ী পদার্থবিজ্ঞান, রসায়ন, গণিত ও English অনুশীলন রাখা হয়েছে — বিষয়ভিত্তিক মানবণ্টন চূড়ান্ত বিজ্ঞপ্তিতে মিলিয়ে নিন।",
    lineEn: "HSTU E Unit Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p91',
    samplePath: '/samples/p91-sample.pdf',
    nameEn: "GST Admission Question Bank — Unit A (Science)",
    pdfPath: '/products/p91-b39003af6644fcf1b53c.pdf',
    pdfFilename: 'gst-unit-a-science-admission-question-bank.pdf',
    lineBn: "গুচ্ছ (GST) ভর্তি প্রশ্নব্যাংক — A ইউনিট (বিজ্ঞান) — একটিই সম্মিলিত বই, গুচ্ছভুক্ত সব বিশ্ববিদ্যালয়ের জন্য: ইসলামী বিশ্ববিদ্যালয় (কুষ্টিয়া), মাওলানা ভাসানী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, পটুয়াখালী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, নোয়াখালী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, জাতীয় কবি কাজী নজরুল ইসলাম বিশ্ববিদ্যালয়, যশোর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, পাবনা বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, বেগম রোকেয়া বিশ্ববিদ্যালয়, গোপালগঞ্জ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, বরিশাল বিশ্ববিদ্যালয়, রাঙ্গামাটি বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, রবীন্দ্র বিশ্ববিদ্যালয়, ইউনিভার্সিটি অব ফ্রন্টিয়ার টেকনোলজি, নেত্রকোণা বিশ্ববিদ্যালয়, জামালপুর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, চাঁদপুর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, কিশোরগঞ্জ বিশ্ববিদ্যালয়, সুনামগঞ্জ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় ও পিরোজপুর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়। MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "GST Admission Question Bank — Unit A (Science) — one combined book for all GST cluster universities: Islamic University, MBSTU, PSTU, NSTU, JKKNIU, JUST, PUST, BRUR, Gopalganj Science and Technology University, Barishal University, RMSTU, Rabindra University, University of Frontier Technology, Netrokona University, Jamalpur Science and Technology University, Chandpur Science and Technology University, Kishoreganj University, Sunamganj Science and Technology University and Pirojpur Science and Technology University. MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p92',
    samplePath: '/samples/p92-sample.pdf',
    nameEn: "GST Admission Question Bank — Unit C (Business Studies)",
    pdfPath: '/products/p92-d5d111051d956cdc68fb.pdf',
    pdfFilename: 'gst-unit-c-business-admission-question-bank.pdf',
    lineBn: "গুচ্ছ (GST) ভর্তি প্রশ্নব্যাংক — C ইউনিট (ব্যবসায় শিক্ষা) — একটিই সম্মিলিত বই, গুচ্ছভুক্ত সব বিশ্ববিদ্যালয়ের জন্য: ইসলামী বিশ্ববিদ্যালয় (কুষ্টিয়া), মাওলানা ভাসানী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, পটুয়াখালী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, নোয়াখালী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, জাতীয় কবি কাজী নজরুল ইসলাম বিশ্ববিদ্যালয়, যশোর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, পাবনা বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, বেগম রোকেয়া বিশ্ববিদ্যালয়, গোপালগঞ্জ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, বরিশাল বিশ্ববিদ্যালয়, রাঙ্গামাটি বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, রবীন্দ্র বিশ্ববিদ্যালয়, ইউনিভার্সিটি অব ফ্রন্টিয়ার টেকনোলজি, নেত্রকোণা বিশ্ববিদ্যালয়, জামালপুর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, চাঁদপুর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, কিশোরগঞ্জ বিশ্ববিদ্যালয়, সুনামগঞ্জ বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় ও পিরোজপুর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়। MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "GST Admission Question Bank — Unit C (Business Studies) — one combined book for all GST cluster universities: Islamic University, MBSTU, PSTU, NSTU, JKKNIU, JUST, PUST, BRUR, Gopalganj Science and Technology University, Barishal University, RMSTU, Rabindra University, University of Frontier Technology, Netrokona University, Jamalpur Science and Technology University, Chandpur Science and Technology University, Kishoreganj University, Sunamganj Science and Technology University and Pirojpur Science and Technology University. MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p93',
    samplePath: '/samples/p93-sample.pdf',
    nameEn: "Jagannath University Admission Question Bank — Unit A",
    pdfPath: '/products/p93-8f70177d0143a1192a17.pdf',
    pdfFilename: 'jnu-unit-a-science-admission-question-bank.pdf',
    lineBn: "জগন্নাথ বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক — A ইউনিট (বিজ্ঞান ও লাইফ অ্যান্ড আর্থ সায়েন্স) — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Jagannath University Admission Question Bank — Unit A — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p94',
    samplePath: '/samples/p94-sample.pdf',
    nameEn: "Jagannath University Admission Question Bank — Unit B",
    pdfPath: '/products/p94-0c74044c905c42cd4af1.pdf',
    pdfFilename: 'jnu-unit-b-arts-law-admission-question-bank.pdf',
    lineBn: "জগন্নাথ বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক — B ইউনিট (কলা ও আইন) — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Jagannath University Admission Question Bank — Unit B — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p95',
    samplePath: '/samples/p95-sample.pdf',
    nameEn: "Jagannath University Admission Question Bank — Unit C",
    pdfPath: '/products/p95-da6c07b293d2cc314440.pdf',
    pdfFilename: 'jnu-unit-c-business-admission-question-bank.pdf',
    lineBn: "জগন্নাথ বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক — C ইউনিট (বিজনেস স্টাডিজ) — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Jagannath University Admission Question Bank — Unit C — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p96',
    samplePath: '/samples/p96-sample.pdf',
    nameEn: "Jagannath University Admission Question Bank — Unit D",
    pdfPath: '/products/p96-4772b9a08023e911611e.pdf',
    pdfFilename: 'jnu-unit-d-social-science-admission-question-bank.pdf',
    lineBn: "জগন্নাথ বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক — D ইউনিট (সামাজিক বিজ্ঞান) — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Jagannath University Admission Question Bank — Unit D — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p97',
    samplePath: '/samples/p97-sample.pdf',
    nameEn: "Jagannath University Admission Question Bank — Unit E (Fine Arts)",
    pdfPath: '/products/p97-34ec36c30c17eb83e239.pdf',
    pdfFilename: 'jnu-unit-e-fine-arts-admission-question-bank.pdf',
    lineBn: "জগন্নাথ বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক — E ইউনিট (চারুকলা) — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Jagannath University Admission Question Bank — Unit E (Fine Arts) — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p98',
    samplePath: '/samples/p98-sample.pdf',
    nameEn: "Comilla University Admission Question Bank — Unit A",
    pdfPath: '/products/p98-22deee36f344fc0d6a30.pdf',
    pdfFilename: 'cou-unit-a-science-admission-question-bank.pdf',
    lineBn: "কুমিল্লা বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক — A ইউনিট (বিজ্ঞান ও প্রকৌশল) — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Comilla University Admission Question Bank — Unit A — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p99',
    samplePath: '/samples/p99-sample.pdf',
    nameEn: "Comilla University Admission Question Bank — Unit B",
    pdfPath: '/products/p99-7f6ffa5bd6ef39819ed9.pdf',
    pdfFilename: 'cou-unit-b-arts-law-admission-question-bank.pdf',
    lineBn: "কুমিল্লা বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক — B ইউনিট (কলা, সামাজিক বিজ্ঞান ও আইন) — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Comilla University Admission Question Bank — Unit B — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p100',
    samplePath: '/samples/p100-sample.pdf',
    nameEn: "Comilla University Admission Question Bank — Unit C",
    pdfPath: '/products/p100-8d3ccb29f449b43c2187.pdf',
    pdfFilename: 'cou-unit-c-business-admission-question-bank.pdf',
    lineBn: "কুমিল্লা বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক — C ইউনিট (বিজনেস স্টাডিজ) — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Comilla University Admission Question Bank — Unit C — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p101',
    samplePath: '/samples/p101-sample.pdf',
    nameEn: "National University Admission Question Bank — Humanities",
    pdfPath: '/products/p101-b65d1ee15d0e106f8446.pdf',
    pdfFilename: 'nu-humanities-arts-admission-question-bank.pdf',
    lineBn: "জাতীয় বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক — মানবিক শাখা (স্নাতক সম্মান) — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "National University Admission Question Bank — Humanities — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p102',
    samplePath: '/samples/p102-sample.pdf',
    nameEn: "National University Admission Question Bank — Business Studies",
    pdfPath: '/products/p102-981ed56d7366d01ba519.pdf',
    pdfFilename: 'nu-business-studies-admission-question-bank.pdf',
    lineBn: "জাতীয় বিশ্ববিদ্যালয় ভর্তি প্রশ্নব্যাংক — ব্যবসায় শিক্ষা শাখা (স্নাতক সম্মান) — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "National University Admission Question Bank — Business Studies — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p103',
    samplePath: '/samples/p103-sample.pdf',
    nameEn: "Bangladesh University of Professionals (BUP) FASS — Faculty of Arts and Social Sciences Admission Question Bank",
    pdfPath: '/products/p103-c2fcb65d49c9e6bfa593.pdf',
    pdfFilename: 'bup-fass-admission-question-bank.pdf',
    lineBn: "বাংলাদেশ ইউনিভার্সিটি অব প্রফেশনালস (BUP) FASS — Faculty of Arts and Social Sciences প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Bangladesh University of Professionals (BUP) FASS — Faculty of Arts and Social Sciences Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p104',
    samplePath: '/samples/p104-sample.pdf',
    nameEn: "Bangladesh University of Professionals (BUP) FSSS — Faculty of Security and Strategic Studies Admission Question Bank",
    pdfPath: '/products/p104-400513cf777e478d82b6.pdf',
    pdfFilename: 'bup-fsss-admission-question-bank.pdf',
    lineBn: "বাংলাদেশ ইউনিভার্সিটি অব প্রফেশনালস (BUP) FSSS — Faculty of Security and Strategic Studies প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Bangladesh University of Professionals (BUP) FSSS — Faculty of Security and Strategic Studies Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p105',
    samplePath: '/samples/p105-sample.pdf',
    nameEn: "Bangladesh University of Professionals (BUP) FBS — Faculty of Business Studies (BBA) Admission Question Bank",
    pdfPath: '/products/p105-e2de54d1fa22c18fcdb5.pdf',
    pdfFilename: 'bup-fbs-admission-question-bank.pdf',
    lineBn: "বাংলাদেশ ইউনিভার্সিটি অব প্রফেশনালস (BUP) FBS — Faculty of Business Studies (BBA) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Bangladesh University of Professionals (BUP) FBS — Faculty of Business Studies (BBA) Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p106',
    samplePath: '/samples/p106-sample.pdf',
    nameEn: "Bangladesh University of Professionals (BUP) FST / FET / FMS — Science, Engineering & Medical Studies Admission Question Bank",
    pdfPath: '/products/p106-64909e4ce5ebbfed2711.pdf',
    pdfFilename: 'bup-fst-fet-fms-admission-question-bank.pdf',
    lineBn: "বাংলাদেশ ইউনিভার্সিটি অব প্রফেশনালস (BUP) FST / FET / FMS — Science, Engineering & Medical Studies প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Bangladesh University of Professionals (BUP) FST / FET / FMS — Science, Engineering & Medical Studies Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p107',
    samplePath: '/samples/p107-sample.pdf',
    nameEn: "Military Institute of Science and Technology (MIST) Unit A — Engineering & URP (Written) Admission Question Bank",
    pdfPath: '/products/p107-59d83c33c1db7e0f2805.pdf',
    pdfFilename: 'mist-unit-a-admission-question-bank.pdf',
    lineBn: "মিলিটারি ইনস্টিটিউট অব সায়েন্স অ্যান্ড টেকনোলজি (MIST) Unit A — Engineering & URP (Written) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Military Institute of Science and Technology (MIST) Unit A — Engineering & URP (Written) Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p108',
    samplePath: '/samples/p108-sample.pdf',
    nameEn: "Military Institute of Science and Technology (MIST) Unit B — Architecture (Drawing) Admission Question Bank",
    pdfPath: '/products/p108-531326bd5dfceeed4351.pdf',
    pdfFilename: 'mist-unit-b-architecture-admission-question-bank.pdf',
    lineBn: "মিলিটারি ইনস্টিটিউট অব সায়েন্স অ্যান্ড টেকনোলজি (MIST) Unit B — Architecture (Drawing) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Military Institute of Science and Technology (MIST) Unit B — Architecture (Drawing) Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p109',
    samplePath: '/samples/p109-sample.pdf',
    nameEn: "Military Institute of Science and Technology (MIST) Unit C — Science (MCQ) Admission Question Bank",
    pdfPath: '/products/p109-1e71cc3edd142cdf3ef5.pdf',
    pdfFilename: 'mist-unit-c-admission-question-bank.pdf',
    lineBn: "মিলিটারি ইনস্টিটিউট অব সায়েন্স অ্যান্ড টেকনোলজি (MIST) Unit C — Science (MCQ) প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Military Institute of Science and Technology (MIST) Unit C — Science (MCQ) Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p110',
    samplePath: '/samples/p110-sample.pdf',
    nameEn: "Islamic University of Technology (IUT) B.Sc. Engineering & BBA Admission Test Admission Question Bank",
    pdfPath: '/products/p110-d59373a4422e502cbe02.pdf',
    pdfFilename: 'iut-admission-question-bank.pdf',
    lineBn: "ইসলামিক ইউনিভার্সিটি অব টেকনোলজি (IUT) B.Sc. Engineering & BBA Admission Test প্রশ্নব্যাংক — MCQ উত্তর-ব্যাখ্যাসহ, pattern ও প্রস্তুতির নির্দেশনা।",
    lineEn: "Islamic University of Technology (IUT) B.Sc. Engineering & BBA Admission Test Admission Question Bank — MCQs with answers, explanations, pattern and preparation guidance.",
  },
  {
    id: 'p111',
    samplePath: '/samples/p111-sample.pdf',
    nameEn: "Rajshahi University Unit B — Selected Previous-Year Questions",
    pdfPath: '/products/p111-8907afe2b55b037dce58.pdf',
    pdfFilename: 'rajshahi-university-unit-b-selected-previous-year-questions.pdf',
    lineBn: "রাজশাহী বিশ্ববিদ্যালয় B ইউনিট — নির্বাচিত বিগত বছরের প্রশ্ন, শিক্ষাবর্ষ অনুযায়ী সাজানো, উত্তর ও বাংলা ব্যাখ্যাসহ। এটি কোনো শিক্ষাবর্ষের সম্পূর্ণ প্রশ্নপত্র নয়।",
    lineEn: "Rajshahi University Unit B — selected previous-year questions arranged by academic session, with answers and Bangla explanations. This is not a complete question paper of any session.",
  },
  {
    id: 'p112',
    samplePath: '/samples/p112-sample.pdf',
    nameEn: "Chittagong University Unit B — Selected Previous-Year Questions",
    pdfPath: '/products/p112-49a8e80c1ffac03d74eb.pdf',
    pdfFilename: 'chittagong-university-unit-b-selected-previous-year-questions.pdf',
    lineBn: "চট্টগ্রাম বিশ্ববিদ্যালয় B ইউনিট — নির্বাচিত বিগত বছরের প্রশ্ন, শিক্ষাবর্ষ অনুযায়ী সাজানো, উত্তর ও বাংলা ব্যাখ্যাসহ। এটি কোনো শিক্ষাবর্ষের সম্পূর্ণ প্রশ্নপত্র নয়।",
    lineEn: "Chittagong University Unit B — selected previous-year questions arranged by academic session, with answers and Bangla explanations. This is not a complete question paper of any session.",
  },
  {
    id: 'p113',
    samplePath: '/samples/p113-sample.pdf',
    nameEn: "Comilla University Unit B — Selected Previous-Year Questions",
    pdfPath: '/products/p113-6e10bfa9610c017cdaa9.pdf',
    pdfFilename: 'cou-unit-b-selected-previous-year-questions.pdf',
    lineBn: "কুমিল্লা বিশ্ববিদ্যালয় B ইউনিট — নির্বাচিত বিগত বছরের প্রশ্ন, শিক্ষাবর্ষ অনুযায়ী সাজানো, উত্তর ও বাংলা ব্যাখ্যাসহ। এটি কোনো শিক্ষাবর্ষের সম্পূর্ণ প্রশ্নপত্র নয়।",
    lineEn: "Comilla University Unit B — selected previous-year questions arranged by academic session, with answers and Bangla explanations. This is not a complete question paper of any session.",
  },
  {
    id: 'p114',
    samplePath: '/samples/p114-sample.pdf',
    nameEn: "GST Unit B — Selected Previous-Year Questions",
    pdfPath: '/products/p114-ed235fae0c059fb5f15b.pdf',
    pdfFilename: 'gst-unit-b-selected-previous-year-questions.pdf',
    lineBn: "গুচ্ছ (GST) B ইউনিট — নির্বাচিত বিগত বছরের প্রশ্ন, শিক্ষাবর্ষ অনুযায়ী সাজানো, উত্তর ও বাংলা ব্যাখ্যাসহ। এটি কোনো শিক্ষাবর্ষের সম্পূর্ণ প্রশ্নপত্র নয়।",
    lineEn: "GST Unit B — selected previous-year questions arranged by academic session, with answers and Bangla explanations. This is not a complete question paper of any session.",
  },
  {
    id: 'p115',
    samplePath: '/samples/p115-sample.pdf',
    nameEn: 'Bangladesh Maritime University (BMU) FEOS Unit Admission Question Bank',
    pdfPath: '/products/p115-5c3fb7613f6ea778adf1.pdf',
    pdfFilename: 'bmu-feos-admission-question-bank.pdf',
    lineBn: 'বাংলাদেশ মেরিটাইম বিশ্ববিদ্যালয় FEOS (Earth & Ocean Science) ইউনিট ভর্তি প্রশ্নব্যাংক — Oceanography ও Marine Fisheries-এর জন্য; প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। গণিত, পদার্থবিজ্ঞান, রসায়ন ও জীববিজ্ঞান; অফিসিয়াল ধরন: ১০০ নম্বর MCQ, ৯০ মিনিট, নেগেটিভ মার্কিং −০.২৫।',
    lineEn: 'Bangladesh Maritime University FEOS (Earth & Ocean Science) unit admission question bank — for Oceanography and Marine Fisheries; each with a simple Bangla explanation. Mathematics, Physics, Chemistry and Biology; official pattern: 100-mark MCQ, 90 minutes, negative marking −0.25.',
  },
  {
    id: 'p116',
    samplePath: '/samples/p116-sample.pdf',
    nameEn: 'Bangladesh Maritime University (BMU) FET Unit Admission Question Bank',
    pdfPath: '/products/p116-ccc944da028621316299.pdf',
    pdfFilename: 'bmu-fet-admission-question-bank.pdf',
    lineBn: 'বাংলাদেশ মেরিটাইম বিশ্ববিদ্যালয় FET (Engineering & Technology) ইউনিট ভর্তি প্রশ্নব্যাংক — Naval Architecture & Offshore Engineering-এর জন্য; প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। English, পদার্থবিজ্ঞান, গণিত ও রসায়ন; অফিসিয়াল ধরন: ১০০ নম্বর MCQ, ৯০ মিনিট, নেগেটিভ মার্কিং −০.২৫।',
    lineEn: 'Bangladesh Maritime University FET (Engineering & Technology) unit admission question bank — for Naval Architecture & Offshore Engineering; each with a simple Bangla explanation. English, Physics, Mathematics and Chemistry; official pattern: 100-mark MCQ, 90 minutes, negative marking −0.25.',
  },
  {
    id: 'p117',
    samplePath: '/samples/p117-sample.pdf',
    nameEn: 'Bangladesh Maritime University (BMU) FMGP Unit Admission Question Bank',
    pdfPath: '/products/p117-cea57e418b51b935e563.pdf',
    pdfFilename: 'bmu-fmgp-admission-question-bank.pdf',
    lineBn: 'বাংলাদেশ মেরিটাইম বিশ্ববিদ্যালয় FMGP (Maritime Governance & Policy) ইউনিট ভর্তি প্রশ্নব্যাংক — Maritime Law-এর জন্য; প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। English, বাংলা, সাধারণ জ্ঞান ও বিশ্লেষণী দক্ষতা; অফিসিয়াল ধরন: ১০০ নম্বর MCQ, ৯০ মিনিট, নেগেটিভ মার্কিং −০.২৫।',
    lineEn: 'Bangladesh Maritime University FMGP (Maritime Governance & Policy) unit admission question bank — for Maritime Law; each with a simple Bangla explanation. English, Bangla, General Knowledge and Analytical Ability; official pattern: 100-mark MCQ, 90 minutes, negative marking −0.25.',
  },
  {
    id: 'p118',
    samplePath: '/samples/p118-sample.pdf',
    nameEn: 'Bangladesh Maritime University (BMU) FSA Unit Admission Question Bank',
    pdfPath: '/products/p118-8f4e2372a62e48f267ec.pdf',
    pdfFilename: 'bmu-fsa-admission-question-bank.pdf',
    lineBn: 'বাংলাদেশ মেরিটাইম বিশ্ববিদ্যালয় FSA (Shipping Administration) ইউনিট ভর্তি প্রশ্নব্যাংক — Port Management & Logistics-এর জন্য; প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। English, গণিত (SSC পাঠ্যক্রম), সাধারণ জ্ঞান ও বিশ্লেষণী দক্ষতা; অফিসিয়াল ধরন: ১০০ নম্বর MCQ, ৯০ মিনিট, নেগেটিভ মার্কিং −০.২৫।',
    lineEn: 'Bangladesh Maritime University FSA (Shipping Administration) unit admission question bank — for Port Management & Logistics; each with a simple Bangla explanation. English, Mathematics (SSC syllabus), General Knowledge and Analytical Ability; official pattern: 100-mark MCQ, 90 minutes, negative marking −0.25.',
  },
  {
    id: 'p119',
    samplePath: '/samples/p119-sample.pdf',
    nameEn: 'Aviation and Aerospace University, Bangladesh (AAUB) Admission Question Bank',
    pdfPath: '/products/p119-fbf157c727507d36e585.pdf',
    pdfFilename: 'aaub-admission-question-bank.pdf',
    lineBn: 'অ্যাভিয়েশন অ্যান্ড অ্যারোস্পেস বিশ্ববিদ্যালয়, বাংলাদেশ (AAUB) ভর্তি প্রশ্নব্যাংক — Aerospace, Avionics ও Aircraft Maintenance Engineering-এর জন্য; প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। গণিত, পদার্থবিজ্ঞান, রসায়ন ও English; অফিসিয়াল ধরন: ১০০ নম্বর (MCQ ৬০ + লিখিত ৪০), ২ ঘণ্টা, MCQ-তে নেগেটিভ মার্কিং −০.২৫।',
    lineEn: 'Aviation and Aerospace University, Bangladesh (AAUB) admission question bank — for Aerospace, Avionics and Aircraft Maintenance Engineering; each with a simple Bangla explanation. Mathematics, Physics, Chemistry and English; official pattern: 100 marks (MCQ 60 + Written 40), 2 hours, MCQ negative marking −0.25.',
  },
  {
    id: 'p120',
    samplePath: '/samples/p120-sample.pdf',
    nameEn: 'AFMC, Army & Navy Medical College Admission Question Bank',
    pdfPath: '/products/p120-1a490e73103c0896750e.pdf',
    pdfFilename: 'afmc-army-navy-medical-admission-question-bank.pdf',
    lineBn: 'সশস্ত্র বাহিনী মেডিকেল কলেজ (AFMC), আর্মি মেডিকেল কলেজ ও নেভি মেডিকেল কলেজ ভর্তি প্রশ্নব্যাংক — একই ভর্তি পরীক্ষার জন্য; প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। জীববিজ্ঞান, রসায়ন, পদার্থবিজ্ঞান, English ও সাধারণ জ্ঞান; অফিসিয়াল ধরন: ১০০ নম্বর MCQ, ৭৫ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৪০।',
    lineEn: 'Armed Forces Medical College (AFMC), Army Medical College and Navy Medical College admission question bank — one shared admission test; each with a simple Bangla explanation. Biology, Chemistry, Physics, English and General Knowledge; official pattern: 100-mark MCQ, 75 minutes, negative marking −0.25, pass 40.',
  },
  {
    id: 'p121',
    samplePath: '/samples/p121-sample.pdf',
    nameEn: 'Diploma in Nursing & Midwifery Admission Question Bank',
    pdfPath: '/products/p121-808ba45fe39434548534.pdf',
    pdfFilename: 'diploma-nursing-midwifery-admission-question-bank.pdf',
    lineBn: 'ডিপ্লোমা ইন নার্সিং সায়েন্স অ্যান্ড মিডওয়াইফারি ও ডিপ্লোমা ইন মিডওয়াইফারি ভর্তি প্রশ্নব্যাংক — দুই কোর্সের একই প্রশ্নপত্রের ধরনের জন্য; প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English, গণিত, সাধারণ বিজ্ঞান ও সাধারণ জ্ঞান; অফিসিয়াল ধরন: ১০০ নম্বর MCQ, পাস ৪০।',
    lineEn: 'Diploma in Nursing Science & Midwifery and Diploma in Midwifery admission question bank — one shared paper pattern for both courses; each with a simple Bangla explanation. Bangla, English, Mathematics, General Science and General Knowledge; official pattern: 100-mark MCQ, pass 40.',
  },
  {
    id: 'p122',
    samplePath: '/samples/p122-sample.pdf',
    nameEn: 'Dhaka University Technology Unit Admission Question Bank',
    pdfPath: '/products/p122-8751dda03f83a76fb9e0.pdf',
    pdfFilename: 'du-technology-unit-admission-question-bank.pdf',
    lineBn: 'ঢাকা বিশ্ববিদ্যালয় প্রযুক্তি ইউনিট (অধিভুক্ত প্রকৌশল ও টেক্সটাইল ইনস্টিটিউট) ভর্তি প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। পদার্থবিজ্ঞান, রসায়ন, গণিত ও English; অফিসিয়াল ধরন: ১২০ নম্বর MCQ, ৯০ মিনিট, পাস ৪৮।',
    lineEn: 'Dhaka University Technology Unit (affiliated engineering & textile institutes) admission question bank — each with a simple Bangla explanation. Physics, Chemistry, Mathematics and English; official pattern: 120-mark MCQ, 90 minutes, pass 48.',
  },
  {
    id: 'p123',
    samplePath: '/samples/p123-sample.pdf',
    nameEn: 'Dhaka University Home Economics Unit Admission Question Bank',
    pdfPath: '/products/p123-80a06c91646ecad800d4.pdf',
    pdfFilename: 'du-home-economics-unit-admission-question-bank.pdf',
    lineBn: 'ঢাকা বিশ্ববিদ্যালয় অধিভুক্ত গার্হস্থ্য অর্থনীতি ইউনিট ভর্তি প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English, ICT ও ঐচ্ছিক একটি বিষয় (রসায়ন/হিসাববিজ্ঞান/অর্থনীতি/খাদ্য ও পুষ্টি/সাধারণ জ্ঞান); অফিসিয়াল ধরন: ১০০ নম্বর MCQ, ৬০ মিনিট, পাস ৪০।',
    lineEn: 'Dhaka University affiliated Home Economics Unit admission question bank — each with a simple Bangla explanation. Bangla, English, ICT and one optional subject (Chemistry/Accounting/Economics/Food & Nutrition/General Knowledge); official pattern: 100-mark MCQ, 60 minutes, pass 40.',
  },
  {
    id: 'p124',
    samplePath: '/samples/p124-sample.pdf',
    nameEn: 'IHT & MATS Admission Question Bank',
    pdfPath: '/products/p124-0ee2416194ef9cf6b667.pdf',
    pdfFilename: 'iht-mats-admission-question-bank.pdf',
    lineBn: 'ইনস্টিটিউট অব হেলথ টেকনোলজি (IHT) ও মেডিকেল অ্যাসিস্ট্যান্ট ট্রেনিং স্কুল (MATS) ভর্তি প্রশ্নব্যাংক — একই ভর্তি পরীক্ষার জন্য; প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English, গণিত, পদার্থবিজ্ঞান, রসায়ন, জীববিজ্ঞান ও সাধারণ জ্ঞান; SSC পাঠ্যক্রম, অফিসিয়াল ধরন: ১০০ নম্বর MCQ, ৬০ মিনিট, পাস ৪০।',
    lineEn: 'Institute of Health Technology (IHT) & Medical Assistant Training School (MATS) admission question bank — one shared admission test; each with a simple Bangla explanation. Bangla, English, Mathematics, Physics, Chemistry, Biology and General Knowledge; SSC syllabus, official pattern: 100-mark MCQ, 60 minutes, pass 40.',
  },
  {
    id: 'p125',
    samplePath: '/samples/p125-sample.pdf',
    nameEn: 'Sylhet Engineering College Admission Question Bank',
    pdfPath: '/products/p125-cf7f3eeb206977f25285.pdf',
    pdfFilename: 'sylhet-engineering-college-admission-question-bank.pdf',
    lineBn: 'সিলেট ইঞ্জিনিয়ারিং কলেজ (SUST অধিভুক্ত) ভর্তি প্রশ্নব্যাংক — CSE, EEE ও Civil Engineering-এর জন্য; প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। পদার্থবিজ্ঞান, গণিত, রসায়ন ও English; অফিসিয়াল ধরন: ১০০ নম্বর, ৯০ মিনিট।',
    lineEn: 'Sylhet Engineering College (SUST-affiliated) admission question bank — for CSE, EEE and Civil Engineering; each with a simple Bangla explanation. Physics, Mathematics, Chemistry and English; official pattern: 100 marks, 90 minutes.',
  },
  {
    id: 'p126',
    samplePath: '/samples/p126-sample.pdf',
    nameEn: 'Dhaka Central University Science Unit Admission Question Bank',
    pdfPath: '/products/p126-fe6bd0624a983d4f731f.pdf',
    pdfFilename: 'dcu-science-unit-admission-question-bank.pdf',
    lineBn: 'ঢাকা সেন্ট্রাল ইউনিভার্সিটি (সাত সরকারি কলেজ) বিজ্ঞান ইউনিট ভর্তি প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। পদার্থবিজ্ঞান, রসায়ন, গণিত ও জীববিজ্ঞান; অফিসিয়াল ধরন: ১০০ নম্বর MCQ, ৬০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৪০।',
    lineEn: 'Dhaka Central University (seven government colleges) Science Unit admission question bank — each with a simple Bangla explanation. Physics, Chemistry, Mathematics and Biology; official pattern: 100-mark MCQ, 60 minutes, negative marking −0.25, pass 40.',
  },
  {
    id: 'p127',
    samplePath: '/samples/p127-sample.pdf',
    nameEn: 'Dhaka Central University Arts & Social Science Unit Admission Question Bank',
    pdfPath: '/products/p127-03a789690cd2bafbfa3f.pdf',
    pdfFilename: 'dcu-arts-social-science-unit-admission-question-bank.pdf',
    lineBn: 'ঢাকা সেন্ট্রাল ইউনিভার্সিটি (সাত সরকারি কলেজ) কলা ও সমাজবিজ্ঞান ইউনিট ভর্তি প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English ও সাধারণ জ্ঞান; অফিসিয়াল ধরন: ১০০ নম্বর MCQ, ৬০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৪০।',
    lineEn: 'Dhaka Central University (seven government colleges) Arts & Social Science Unit admission question bank — each with a simple Bangla explanation. Bangla, English and General Knowledge; official pattern: 100-mark MCQ, 60 minutes, negative marking −0.25, pass 40.',
  },
  {
    id: 'p128',
    samplePath: '/samples/p128-sample.pdf',
    nameEn: 'Dhaka Central University Business Studies Unit Admission Question Bank',
    pdfPath: '/products/p128-03754f263fe76810513b.pdf',
    pdfFilename: 'dcu-business-studies-unit-admission-question-bank.pdf',
    lineBn: 'ঢাকা সেন্ট্রাল ইউনিভার্সিটি (সাত সরকারি কলেজ) ব্যবসায় শিক্ষা ইউনিট ভর্তি প্রশ্নব্যাংক — প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। বাংলা, English, হিসাববিজ্ঞান, ব্যবসায় সংগঠন ও ব্যবস্থাপনা এবং বিপণন/ফিন্যান্স; অফিসিয়াল ধরন: ১০০ নম্বর MCQ, ৬০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৪০।',
    lineEn: 'Dhaka Central University (seven government colleges) Business Studies Unit admission question bank — each with a simple Bangla explanation. Bangla, English, Accounting, Business Organisation & Management and Marketing/Finance; official pattern: 100-mark MCQ, 60 minutes, negative marking −0.25, pass 40.',
  },
  {
    id: 'p129',
    samplePath: '/samples/p129-sample.pdf',
    nameEn: 'Government Textile Engineering College Admission Question Bank',
    pdfPath: '/products/p129-237466daa876c6806ae3.pdf',
    pdfFilename: 'govt-textile-engineering-college-admission-question-bank.pdf',
    lineBn: 'সরকারি টেক্সটাইল ইঞ্জিনিয়ারিং কলেজ (BUTEX অধিভুক্ত, বস্ত্র অধিদপ্তর) ভর্তি প্রশ্নব্যাংক — সব সরকারি টেক্সটাইল কলেজের একই ভর্তি পরীক্ষার জন্য; প্রতিটি প্রশ্নের সহজ বাংলা ব্যাখ্যাসহ। গণিত, পদার্থবিজ্ঞান, রসায়ন ও English; অফিসিয়াল ধরন: ২০০ নম্বর MCQ, ৮০ মিনিট, নেগেটিভ মার্কিং −০.৫০।',
    lineEn: 'Government Textile Engineering College (BUTEX-affiliated, Department of Textiles) admission question bank — one shared test for all government textile colleges; each with a simple Bangla explanation. Mathematics, Physics, Chemistry and English; official pattern: 200-mark MCQ, 80 minutes, negative marking −0.50.',
  },
];

export function storeProductById(id: StoreProductId): StoreProduct {
  return STORE_PRODUCTS.find((p) => p.id === id) ?? STORE_PRODUCTS[0];
}

/** True unless the product has been withdrawn from sale. Every
 *  price / buy / offer surface must check this. */
export function isStoreProductOnSale(product: StoreProduct): boolean {
  return product.saleStatus !== 'withdrawn';
}

// ---------------------------------------------------------------------------
// Check (a): payment mobile number — 11 digits, starting 013–019.
// Bangla digits are normalised first (same helper as the referral
// bKash check). The looser referrals.validateBkashNumber (01 + any
// 9 digits) is NOT enough here — the brief requires 013–019.
// ---------------------------------------------------------------------------

export function normalizeStoreMobile(mobile: string): string {
  let n = normalizeBkashNumber(mobile).replace(/[\s-]/g, '');
  if (n.startsWith('+880')) n = `0${n.slice(4)}`;
  else if (n.startsWith('880') && n.length === 13) n = `0${n.slice(3)}`;
  return n;
}

export function isValidStoreMobile(mobile: string): boolean {
  return /^01[3-9]\d{8}$/.test(normalizeStoreMobile(mobile));
}

// ---------------------------------------------------------------------------
// Check (b): TrxID format, per payment method. bKash issues exactly
// 10 alphanumeric chars; Nagad 8–10 (typically 8). The doc ID in
// usedTrxIds is the UPPERCASE TrxID, so the check is case-insensitive
// and the stored value is always uppercase.
// ---------------------------------------------------------------------------

export function normalizeStoreTrxId(trxId: string): string {
  return trxId
    .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    .replace(/[\s-]/g, '')
    .toUpperCase();
}

export function isValidStoreTrxId(trxId: string, method: PaymentMethod): boolean {
  const t = normalizeStoreTrxId(trxId);
  if (method === 'bkash') return /^[A-Za-z0-9]{10}$/.test(t);
  return /^[A-Za-z0-9]{8,10}$/.test(t);
}

// ---------------------------------------------------------------------------
// Check (c) + write: the duplicate check is a single-doc get on
// usedTrxIds/<TRXID-UPPERCASE>. The write is one transaction: the
// TrxID is re-checked inside the transaction, then the order doc +
// the usedTrxIds doc are written together. If the TrxID is already
// used, nothing is written and the caller gets reason 'duplicate'.
// The amount is always the product's canonical BDT price — the
// buyer cannot set it.
// ---------------------------------------------------------------------------

export interface StoreOrderInput {
  name: string;
  mobile: string;
  method: PaymentMethod;
  productId: StoreProductId;
  trxId: string;
}

export type SubmitStoreOrderResult =
  | { ok: true; orderId: string }
  | { ok: false; reason: 'duplicate' | 'invalid' | 'unavailable' };

export async function submitStoreOrder(
  input: StoreOrderInput,
  firestoreDb: Firestore | null = db,
): Promise<SubmitStoreOrderResult> {
  if (!firestoreDb) return { ok: false, reason: 'unavailable' };
  const name = input.name.trim();
  if (name.length === 0 || name.length > 100) return { ok: false, reason: 'invalid' };
  if (!isValidStoreMobile(input.mobile)) return { ok: false, reason: 'invalid' };
  if (!isValidStoreTrxId(input.trxId, input.method)) return { ok: false, reason: 'invalid' };
  const product = STORE_PRODUCTS.find((p) => p.id === input.productId);
  if (!product) return { ok: false, reason: 'invalid' };
  // Withdrawn products cannot be ordered, even from a stale page.
  if (!isStoreProductOnSale(product)) return { ok: false, reason: 'invalid' };
  const trxId = normalizeStoreTrxId(input.trxId);
  const mobile = normalizeStoreMobile(input.mobile);
  try {
    const orderId = await runTransaction(firestoreDb, async (tx) => {
      const trxRef = doc(firestoreDb, USED_TRX_IDS_COLLECTION, trxId);
      const existing = await tx.get(trxRef);
      if (existing.exists()) return null;
      const orderRef = doc(collection(firestoreDb, STORE_ORDERS_COLLECTION));
      tx.set(orderRef, {
        name,
        mobile,
        method: input.method,
        productId: product.id,
        productName: product.nameEn,
        trxId,
        amount: STORE_BDT[product.id],
        createdAt: serverTimestamp(),
      });
      tx.set(trxRef, { usedAt: serverTimestamp(), product: product.id });
      return orderRef.id;
    });
    if (orderId === null) return { ok: false, reason: 'duplicate' };
    return { ok: true, orderId };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

/** Single-doc duplicate check (read-only, no write). Used by the
 *  page to show the "already used" error before the submit runs. */
export async function isTrxIdUnused(
  trxId: string,
  firestoreDb: Firestore | null = db,
): Promise<boolean | null> {
  if (!firestoreDb) return null;
  try {
    const snap = await getDoc(doc(firestoreDb, USED_TRX_IDS_COLLECTION, normalizeStoreTrxId(trxId)));
    return !snap.exists();
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Receipt: saved in the buyer's browser localStorage after a
// successful order, shown on screen. The receipt is the buyer's
// proof — it is NOT sent anywhere automatically.
// ---------------------------------------------------------------------------

export interface StoreReceipt {
  orderId: string;
  productId: StoreProductId;
  productName: string;
  amount: number;
  trxId: string;
  name: string;
  mobile: string;
  method: PaymentMethod;
  /** ISO timestamp of the order. */
  time: string;
}

const STORE_RECEIPTS_KEY = 'eduvelto-store-receipts-v1';
const STORE_RECEIPTS_MAX = 20;

function receiptStorage(): StringStorage | null {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    // Private mode / SSR — no receipt persistence.
  }
  return null;
}

export function saveStoreReceipt(receipt: StoreReceipt, store: StringStorage | null = receiptStorage()): void {
  if (!store) return;
  try {
    const raw = store.getItem(STORE_RECEIPTS_KEY);
    const list: StoreReceipt[] = raw ? (JSON.parse(raw) as StoreReceipt[]) : [];
    list.unshift(receipt);
    store.setItem(STORE_RECEIPTS_KEY, JSON.stringify(list.slice(0, STORE_RECEIPTS_MAX)));
  } catch {
    // Receipt persistence is best-effort — the download already happened.
  }
}

export function loadStoreReceipts(store: StringStorage | null = receiptStorage()): StoreReceipt[] {
  if (!store) return [];
  try {
    const raw = store.getItem(STORE_RECEIPTS_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as StoreReceipt[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/** Optional one-tap receipt-to-WhatsApp link (buyer taps it AFTER
 *  the download has started — it never blocks or delays the
 *  download). Western digits throughout so TrxID/amount copy
 *  cleanly. The message is prefilled; the buyer still has to press
 *  Send in WhatsApp — nothing reaches the owner automatically. */
export function buildStoreReceiptMessage(receipt: StoreReceipt, lang: 'bn' | 'en'): string {
  const method = receipt.method === 'bkash' ? 'bKash' : 'Nagad';
  if (lang === 'bn') {
    return (
      'আসসালামু আলাইকুম! Eduvelto ডিজিটাল স্টোর থেকে কিনেছি।\n' +
      `প্রোডাক্ট: ${receipt.productName}\n` +
      `মূল্য: ৳${receipt.amount}\n` +
      `পেমেন্ট মাধ্যম: ${method}\n` +
      `TrxID: ${receipt.trxId}\n` +
      (receipt.orderId ? `অর্ডার আইডি: ${receipt.orderId}\n` : '') +
      `নাম: ${receipt.name}\n` +
      `মোবাইল: ${receipt.mobile}\n` +
      `সময়: ${receipt.time}`
    );
  }
  return (
    'Assalamu Alaikum! I bought from the Eduvelto Digital Store.\n' +
    `Product: ${receipt.productName}\n` +
    `Price: ৳${receipt.amount}\n` +
    `Payment method: ${method}\n` +
    `TrxID: ${receipt.trxId}\n` +
    (receipt.orderId ? `Order ID: ${receipt.orderId}\n` : '') +
    `Name: ${receipt.name}\n` +
    `Mobile: ${receipt.mobile}\n` +
    `Time: ${receipt.time}`
  );
}

export function buildStoreReceiptWhatsAppUrl(receipt: StoreReceipt, lang: 'bn' | 'en'): string {
  const text = encodeURIComponent(buildStoreReceiptMessage(receipt, lang));
  return `https://wa.me/${EDUVELTO_WHATSAPP_NUMBER}?text=${text}`;
}

/** Help link shown when an order cannot be placed (duplicate TrxID
 *  or orders unavailable) — 17 Dec 2026, first medical-PDF sale:
 *  the buyer paid but got no file and the error had no help route.
 *  Prefills product + TrxID so the owner can check and send the
 *  file manually. Buyer still presses Send in WhatsApp. */
export type StoreHelpDetails = { productName: string; trxId: string; method: PaymentMethod; mobile?: string; name?: string; amount?: number };

export function buildStoreHelpMessage(help: StoreHelpDetails, lang: 'bn' | 'en'): string {
  const method = help.method === 'bkash' ? 'bKash' : 'Nagad';
  const lines =
    lang === 'bn'
      ? [
          'আসসালামু আলাইকুম! Eduvelto স্টোরে পেমেন্ট করেছি, কিন্তু PDF ডাউনলোড হয়নি।',
          `প্রোডাক্ট: ${help.productName}`,
          `পেমেন্ট মাধ্যম: ${method}`,
          `TrxID: ${help.trxId}`,
        ]
      : [
          'Assalamu Alaikum! I paid on the Eduvelto store but the PDF did not download.',
          `Product: ${help.productName}`,
          `Payment method: ${method}`,
          `TrxID: ${help.trxId}`,
        ];
  if (help.amount) lines.push(lang === 'bn' ? `পরিমাণ: ৳${help.amount}` : `Amount: ৳${help.amount}`);
  if (help.name?.trim()) lines.push(lang === 'bn' ? `নাম: ${help.name.trim()}` : `Name: ${help.name.trim()}`);
  if (help.mobile?.trim()) lines.push(lang === 'bn' ? `মোবাইল: ${help.mobile.trim()}` : `Mobile: ${help.mobile.trim()}`);
  return lines.join('\n');
}

export function buildStoreHelpWhatsAppUrl(help: StoreHelpDetails, lang: 'bn' | 'en'): string {
  return `https://wa.me/${EDUVELTO_WHATSAPP_NUMBER}?text=${encodeURIComponent(buildStoreHelpMessage(help, lang))}`;
}

/** Eduvelto Facebook Page Messenger (owner 22 Dec 22:29: message
 *  option beside Verify so the buyer can message the Page and get
 *  a reply from the Page inbox). m.me text prefill is honoured by
 *  Messenger on most clients; the dialog also copies the same
 *  details to the clipboard on tap as a fallback paste. */
export const EDUVELTO_MESSENGER_URL = 'https://m.me/EduveltoBD';

export function buildStoreHelpMessengerUrl(help: StoreHelpDetails, lang: 'bn' | 'en'): string {
  return `${EDUVELTO_MESSENGER_URL}?text=${encodeURIComponent(buildStoreHelpMessage(help, lang))}`;
}

// ---------------------------------------------------------------------------
// Complaints (owner addition 29 Nov 2026, 06:34).
// ---------------------------------------------------------------------------

export const COMPLAINT_TYPES = [
  'payment-not-downloaded',
  'wrong-file',
  'file-broken',
  'money-deducted-no-trxid',
  'other',
] as const;

export type ComplaintType = (typeof COMPLAINT_TYPES)[number];

export const COMPLAINT_TYPE_LABELS: Record<ComplaintType, { bn: string; en: string }> = {
  'payment-not-downloaded': { bn: 'পেমেন্ট করেছি, ডাউনলোড হয়নি', en: 'I paid, but the download did not happen' },
  'wrong-file': { bn: 'ভুল ফাইল পেয়েছি', en: 'I received the wrong file' },
  'file-broken': { bn: 'ফাইল খুলছে না বা নষ্ট', en: 'The file does not open or is damaged' },
  'money-deducted-no-trxid': { bn: 'টাকা কেটেছে, TrxID পাইনি', en: 'Money was deducted, but I did not get a TrxID' },
  other: { bn: 'অন্য সমস্যা', en: 'Other problem' },
};

/** TrxID is required for the payment/download/file types. For
 *  "money deducted, no TrxID" the buyer BY DEFINITION has no TrxID,
 *  and for "other" it is optional. */
export function isTrxIdRequiredForComplaint(type: ComplaintType): boolean {
  return type === 'payment-not-downloaded' || type === 'wrong-file' || type === 'file-broken';
}

/** A complaint TrxID may be bKash (10) or Nagad (8–10) — the form
 *  has no method selector, so the union 8–10 is accepted. */
export function isValidComplaintTrxId(trxId: string): boolean {
  return /^[A-Za-z0-9]{8,10}$/.test(trxId.trim());
}

export const COMPLAINT_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const COMPLAINT_IMAGE_TYPES = ['image/jpeg', 'image/png'] as const;
/** Upload timeout: the Storage SDK retries a failed upload for
 *  minutes by default — when Storage is unreachable (e.g. not yet
 *  enabled in the project) the buyer would stare at a spinner
 *  instead of getting the plain error. Fail fast instead. */
export const COMPLAINT_UPLOAD_TIMEOUT_MS = 30_000;

/** Race a promise against a timeout (exported for unit tests). */
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<T>((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer !== undefined) clearTimeout(timer);
  });
}

export type ComplaintImageError = 'missing' | 'type' | 'size';

/** The picture is REQUIRED — the form must not submit without one.
 *  Validates type (jpg/png) and size (max 5 MB) before any upload. */
export function validateComplaintImage(
  file: { type: string; size: number } | null | undefined,
): { ok: true } | { ok: false; reason: ComplaintImageError } {
  if (!file) return { ok: false, reason: 'missing' };
  if (!COMPLAINT_IMAGE_TYPES.includes(file.type as (typeof COMPLAINT_IMAGE_TYPES)[number])) {
    return { ok: false, reason: 'type' };
  }
  if (file.size > COMPLAINT_IMAGE_MAX_BYTES) return { ok: false, reason: 'size' };
  return { ok: true };
}

/** Storage path for a complaint picture: store-complaints/<product>/
 *  <epoch-ms>-<8 hex>.jpg|png. Random suffix so two complaints never
 *  collide; the shape is enforced by the Storage + Firestore rules. */
export function complaintImagePath(
  productId: StoreProductId,
  file: { type: string; name: string },
): string {
  const ext = file.type === 'image/png' ? 'png' : 'jpg';
  const rand = Array.from({ length: 8 }, () =>
    '0123456789abcdef'[Math.floor(Math.random() * 16)],
  ).join('');
  return `store-complaints/${productId}/${Date.now()}-${rand}.${ext}`;
}

export type UploadComplaintImageResult =
  | { ok: true; path: string }
  | { ok: false; reason: 'invalid' | 'unavailable' };

export async function uploadComplaintImage(
  file: File,
  productId: StoreProductId,
  storageInstance: FirebaseStorage | null = storage,
): Promise<UploadComplaintImageResult> {
  if (!validateComplaintImage(file).ok) return { ok: false, reason: 'invalid' };
  if (!storageInstance) return { ok: false, reason: 'unavailable' };
  const path = complaintImagePath(productId, file);
  try {
    // Fail fast: without this the SDK retries an unreachable
    // Storage backend for minutes and the form hangs on its spinner.
    await withTimeout(
      uploadBytes(ref(storageInstance, path), file, { contentType: file.type }),
      COMPLAINT_UPLOAD_TIMEOUT_MS,
    );
    return { ok: true, path };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

export interface StoreComplaintInput {
  type: ComplaintType;
  name: string;
  mobile: string;
  /** '' when the buyer has none (allowed only for the two types
   *  where TrxID is optional). */
  trxId: string;
  details: string;
  imagePath: string;
  productId: StoreProductId;
}

export type SubmitStoreComplaintResult =
  | { ok: true; complaintId: string }
  | { ok: false; reason: 'invalid' | 'unavailable' };

export async function submitStoreComplaint(
  input: StoreComplaintInput,
  firestoreDb: Firestore | null = db,
): Promise<SubmitStoreComplaintResult> {
  if (!firestoreDb) return { ok: false, reason: 'unavailable' };
  const name = input.name.trim();
  if (name.length === 0 || name.length > 100) return { ok: false, reason: 'invalid' };
  if (!isValidStoreMobile(input.mobile)) return { ok: false, reason: 'invalid' };
  const trxId = normalizeStoreTrxId(input.trxId);
  if (isTrxIdRequiredForComplaint(input.type)) {
    if (!isValidComplaintTrxId(trxId)) return { ok: false, reason: 'invalid' };
  } else if (trxId !== '' && !isValidComplaintTrxId(trxId)) {
    return { ok: false, reason: 'invalid' };
  }
  if (input.details.trim().length > 2000) return { ok: false, reason: 'invalid' };
  if (!/^store-complaints\/[a-z0-9]+\/[0-9]+-[a-f0-9]+\.(jpg|jpeg|png)$/.test(input.imagePath)) {
    return { ok: false, reason: 'invalid' };
  }
  const product = STORE_PRODUCTS.find((p) => p.id === input.productId);
  if (!product) return { ok: false, reason: 'invalid' };
  // Withdrawn products cannot be ordered, even from a stale page.
  if (!isStoreProductOnSale(product)) return { ok: false, reason: 'invalid' };
  try {
    const refDoc = await addDoc(collection(firestoreDb, STORE_COMPLAINTS_COLLECTION), {
      type: input.type,
      name,
      mobile: normalizeStoreMobile(input.mobile),
      trxId,
      details: input.details.trim(),
      imagePath: input.imagePath,
      productId: product.id,
      productName: product.nameEn,
      createdAt: serverTimestamp(),
    });
    return { ok: true, complaintId: refDoc.id };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}
