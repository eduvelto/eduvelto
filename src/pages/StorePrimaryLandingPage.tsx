// Eduvelto — Primary 720 landing page (owner order 4 Dec 2026,
// "bosai daw": build the Primary 720 landing page LIVE + swap the
// store's p10 to the 720-MCQ version at ৳150).
//
// One page, one offer, one buy button — copy from the approved draft
// (~/workspace/eduorbit/landing-primary-720-draft.md). Facts only,
// all verified: 720 MCQ in 8 sets × 90, a 1–2 line simple Bangla
// explanation with every question, 10 viva questions with model
// answers, 161-page watermarked PDF, ৳150 (বাজার মূল্য ৳500).
// The buy button goes to the store's p10 product (/bn/store#p10).
//
// FORBIDDEN on this page (draft + standing rules): "বোর্ড প্রশ্ন" /
// "বিগত বছরের প্রশ্ন" wording (this is a practice-question
// collection — stated plainly), any verification label, any pass
// guarantee. The price is read from STORE_BDT / storeProductById so
// the page can never drift from the store data.

import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { useLanguage } from '../i18n/LanguageContext';
import { STORE_BDT, storeProductById } from '../lib/store';

const P10 = storeProductById('p10');

/** Bangla digits for prices in bn mode — same helper as StorePage. */
function bnNum(n: number): string {
  return String(n)
    .split('')
    .map((d) => '০১২৩৪৫৬৭৮৯'[Number(d)])
    .join('');
}

export default function StorePrimaryLandingPage() {
  const { t, lang } = useLanguage();
  const buyTo = `/${lang}/store#p10`;
  const price = STORE_BDT.p10;
  const priceShown = lang === 'bn' ? `৳${bnNum(price)}` : `৳${price}`;
  const marketShown =
    lang === 'bn' ? `৳${bnNum(P10.marketPriceBdt ?? 500)}` : `৳${P10.marketPriceBdt ?? 500}`;

  return (
    <PageShell titleBn="প্রাইমারি শিক্ষক নিয়োগ প্রশ্নব্যাংক" titleEn="Primary Teacher Question Bank">
      {/* Hero: one offer, one button. */}
      <section
        style={{
          background: '#0a3d2c',
          color: '#fff',
          borderRadius: 14,
          padding: '28px 20px',
          textAlign: 'center',
        }}
      >
        <p style={{ margin: '0 0 8px', color: '#d9a441', fontWeight: 700 }}>
          {t({ bn: 'শেষ মুহূর্তের প্রস্তুতি', en: 'Last-moment preparation' })}
        </p>
        <h2 style={{ margin: '0 0 12px', fontSize: 26, lineHeight: 1.4 }}>
          {t({
            bn: 'প্রাইমারি শিক্ষক নিয়োগের শেষ মুহূর্তের প্রস্তুতি',
            en: 'Primary teacher recruitment — last-moment preparation',
          })}
        </h2>
        <p style={{ margin: '0 0 20px', lineHeight: 1.8, opacity: 0.95 }}>
          {t({
            bn: '৭২০টি MCQ — প্রতিটার সাথে সহজ বাংলা ব্যাখ্যা। ৮টি মডেল পেপার আর ১০টি ভাইভা প্রশ্ন, একটাই PDF-এ।',
            en: '720 MCQs — each with a simple Bangla explanation. 8 model papers and 10 viva questions, in a single PDF.',
          })}
        </p>
        <Link
          to={buyTo}
          className="ev-btn"
          style={{
            background: '#d9a441',
            color: '#0a3d2c',
            fontWeight: 800,
            fontSize: 18,
            padding: '12px 28px',
            display: 'inline-block',
            textDecoration: 'none',
          }}
        >
          {t({ bn: `এখনই কিনুন — ${priceShown}`, en: `Buy now — ${priceShown}` })}
        </Link>
      </section>

      {/* What's inside. */}
      <h2 style={{ fontSize: 20, marginTop: 28 }}>
        {t({ bn: 'ভেতরে যা আছে', en: "What's inside" })}
      </h2>
      <ul style={{ lineHeight: 2, paddingLeft: 20 }}>
        <li>
          {t({
            bn: '৮টি মডেল পেপার — প্রতিটায় ৯০টি MCQ (বাংলা ২০, English ২০, গণিত ২০, সাধারণ জ্ঞান ১৫, বিজ্ঞান ১৫)',
            en: '8 model papers — 90 MCQs each (Bangla 20, English 20, Math 20, General Knowledge 15, Science 15)',
          })}
        </li>
        <li>
          {t({
            bn: 'প্রতিটি প্রশ্নের সাথে ১–২ লাইনের সহজ বাংলা ব্যাখ্যা — কেন এই উত্তরটি ঠিক',
            en: 'Every question carries a 1–2 line simple Bangla explanation — why this answer is right',
          })}
        </li>
        <li>
          {t({
            bn: '১০টি ভাইভা প্রশ্ন, নমুনা উত্তরসহ',
            en: '10 viva questions, with model answers',
          })}
        </li>
        <li>
          {t({
            bn: '১৬১ পৃষ্ঠার PDF; প্রতি পৃষ্ঠায় eduvelto.com ওয়াটারমার্ক',
            en: '161-page PDF, watermarked eduvelto.com on every page',
          })}
        </li>
        <li>
          {t({
            bn: 'অফিসিয়াল ধরন: ৯০ মিনিট, নেগেটিভ মার্কিং −০.২৫, পাস ৫০%',
            en: 'Official pattern: 90 minutes, negative marking −0.25, pass 50%',
          })}
        </li>
      </ul>

      {/* How to study: 3 steps. */}
      <h2 style={{ fontSize: 20, marginTop: 28 }}>
        {t({ bn: 'কীভাবে পড়বেন', en: 'How to study' })}
      </h2>
      <ol style={{ lineHeight: 2, paddingLeft: 20 }}>
        <li>
          {t({
            bn: 'একটা মডেল সেট সময় ধরে দিন — যেন আসল পরীক্ষা দিচ্ছেন',
            en: 'Take one model set against the clock — as if it were the real exam',
          })}
        </li>
        <li>
          {t({
            bn: 'উত্তর মিলিয়ে প্রতিটি ভুল প্রশ্নের বাংলা ব্যাখ্যা পড়ুন',
            en: 'Check your answers, then read the Bangla explanation for every question you got wrong',
          })}
        </li>
        <li>
          {t({
            bn: 'ভুলগুলো আবার ঝালিয়ে পরের সেটে যান — শেষে ভাইভা প্রশ্নগুলো মুখে বলুন',
            en: 'Revise your mistakes, then move to the next set — finish by saying the viva answers aloud',
          })}
        </li>
      </ol>

      {/* Price. */}
      <section
        style={{
          background: '#f4f1e9',
          border: '1px solid #d9a441',
          borderRadius: 14,
          padding: '20px',
          marginTop: 28,
          textAlign: 'center',
        }}
      >
        <p style={{ margin: '0 0 4px', fontSize: 28, fontWeight: 800 }}>
          {priceShown}{' '}
          <span style={{ fontSize: 15, fontWeight: 400, color: 'var(--muted)' }}>
            {t({ bn: 'বাজার মূল্য', en: 'Market price' })}{' '}
            <span style={{ textDecoration: 'line-through' }}>{marketShown}</span>
          </span>
        </p>
        <p style={{ margin: '0 0 16px', lineHeight: 1.7 }}>
          {t({
            bn: 'কেনার পর PDF ফাইল পাবেন — বিকাশ/নগদে পেমেন্ট করে TrxID দিন, যাচাই শেষে ডাউনলোড করুন।',
            en: 'You get the PDF file after purchase — pay with bKash/Nagad, enter the TrxID, download after the check.',
          })}
        </p>
        <Link
          to={buyTo}
          className="ev-btn"
          style={{
            background: '#d9a441',
            color: '#0a3d2c',
            fontWeight: 800,
            fontSize: 18,
            padding: '12px 28px',
            display: 'inline-block',
            textDecoration: 'none',
          }}
        >
          {t({ bn: `এখনই কিনুন — ${priceShown}`, en: `Buy now — ${priceShown}` })}
        </Link>
      </section>

      {/* Why different. */}
      <h2 style={{ fontSize: 20, marginTop: 28 }}>
        {t({ bn: 'কেন এটা আলাদা', en: 'Why this one is different' })}
      </h2>
      <p style={{ lineHeight: 1.8 }}>
        {t({
          bn: 'গাইড বইয়ে সাধারণত শুধু উত্তর থাকে — কোনটা ঠিক, কেন ঠিক, তা লেখা থাকে না। এখানে প্রতিটি প্রশ্নের সাথে সহজ বাংলায় ব্যাখ্যা আছে, তাই ভুল থেকে শেখা যায়।',
          en: 'Guide books usually give only the answer — not which one is right, or why. Here every question has a simple Bangla explanation, so you learn from your mistakes.',
        })}
      </p>

      {/* Honest caution, small print. */}
      <p style={{ lineHeight: 1.8, color: 'var(--muted)', fontSize: 14, marginTop: 24 }}>
        {t({
          bn: 'এটি অনুশীলন প্রশ্নের সংকলন — অফিসিয়াল সিলেবাস ও বিজ্ঞপ্তি মিলিয়ে পড়ুন।',
          en: 'This is a collection of practice questions — study it alongside the official syllabus and circular.',
        })}
      </p>
    </PageShell>
  );
}
