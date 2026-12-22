// Eduvelto — Medical Admission Last-Minute Note landing page
// (owner order 14 Dec 2026: "link jetar ta ata alada hobe" — the
// medical note gets its OWN link; clicking it shows THIS note only,
// not the whole store with every product).
//
// The medical note (store p46) was made for the 18 Dec 2026
// MBBS/BDS test and was WITHDRAWN from sale on 22 Dec 2026, after
// the test: this page stays live and honest (exam date passed, no
// longer sold, no price or buy flow for the note itself; past
// buyers keep receipt + complaint). Below it,
// every other store PDF/note is listed too (owner, later the same
// day: "ai page ar niche baki ki ki pdf ache agola o rhako") —
// reusing StorePage's ProductCard + DISPLAY_PRODUCTS order so the
// cards, prices, samples and buy flow can never drift from /store.
// No question count anywhere public, no common-question guarantee.

import { useEffect, useState } from 'react';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { useLanguage } from '../i18n/LanguageContext';
import {
  loadStoreReceipts,
  storeProductById,
  type StoreProduct,
  type StoreReceipt,
} from '../lib/store';
import { relatedStoreProductIds } from '../lib/storeRelated';
import {
  ComplaintModal,
  DISPLAY_PRODUCTS,
  PaymentModal,
  ProductCard,
  ReceiptCard,
} from './StorePage';

const PRODUCT = storeProductById('p46');
/** Every other store product, in the store's own display order. */
const RELATED_IDS = relatedStoreProductIds(PRODUCT.id, DISPLAY_PRODUCTS.map((p) => p.id));
const RELATED_PRODUCTS = RELATED_IDS
  .map((id) => DISPLAY_PRODUCTS.find((p) => p.id === id))
  .filter((p): p is StoreProduct => Boolean(p));
const OTHER_PRODUCTS = DISPLAY_PRODUCTS.filter(
  (p) => p.id !== PRODUCT.id && !RELATED_IDS.includes(p.id),
);

const SUBJECTS: { bn: string; en: string; marksBn: string; marksEn: string; topicsBn: string; topicsEn: string }[] = [
  {
    bn: 'জীববিজ্ঞান',
    en: 'Biology',
    marksBn: '৩০ নম্বর',
    marksEn: '30 marks',
    topicsBn: 'কোষ ও কোষের রসায়ন, অণুজীব, জিনতত্ত্ব ও বংশগতি, সমন্বয় ও হরমোন, শ্বসন, পরিপাক, রক্ত ও সংবহন, রেচন, রোগ প্রতিরোধ, Hydra, ঘাসফড়িং ও রুই মাছসহ বেশি-আসা অধ্যায়।',
    topicsEn: 'Cell and cell chemistry, micro-organisms, genetics and heredity, coordination and hormones, respiration, digestion, blood and circulation, excretion, immunity, Hydra, grasshopper and Rui fish — the most-tested chapters.',
  },
  {
    bn: 'রসায়ন',
    en: 'Chemistry',
    marksBn: '২৫ নম্বর',
    marksEn: '25 marks',
    topicsBn: 'জৈব রসায়ন (শনাক্তকরণ পরীক্ষা), পরিবেশ রসায়ন, পর্যায়বৃত্ত ধর্ম ও বন্ধন, পরিমাণগত রসায়ন, তড়িৎ রসায়ন, গুণগত বিশ্লেষণ, অম্ল-ক্ষার ও pH, ল্যাব নিরাপত্তা।',
    topicsEn: 'Organic chemistry (identification tests), environmental chemistry, periodic properties and bonding, quantitative chemistry, electrochemistry, qualitative analysis, acid–base and pH, lab safety.',
  },
  {
    bn: 'পদার্থবিজ্ঞান',
    en: 'Physics',
    marksBn: '১৫ নম্বর',
    marksEn: '15 marks',
    topicsBn: 'তরঙ্গ, গতিবিদ্যা, তাপগতিবিদ্যা, ভেক্টর, স্থির তড়িৎ ও চল তড়িৎ, আধুনিক পদার্থবিজ্ঞান ও অর্ধপরিবাহী, কাজ-শক্তি।',
    topicsEn: 'Waves, dynamics, thermodynamics, vectors, electrostatics and current electricity, modern physics and semiconductors, work and energy.',
  },
  {
    bn: 'English',
    en: 'English',
    marksBn: '১৫ নম্বর',
    marksEn: '15 marks',
    topicsBn: 'সঠিক বাক্য, synonym–antonym, preposition, বানান, voice ও narration, idioms।',
    topicsEn: 'Correct sentences, synonyms and antonyms, prepositions, spelling, voice and narration, idioms.',
  },
  {
    bn: 'সাধারণ জ্ঞান, প্রবণতা ও মানবিক গুণ',
    en: 'General Knowledge, Aptitude & Human Qualities',
    marksBn: '১৫ নম্বর',
    marksEn: '15 marks',
    topicsBn: 'ভাষা আন্দোলন ও মুক্তিযুদ্ধ, বাংলাদেশের ইতিহাস-ভূগোল-সংবিধান, সাধারণ বিজ্ঞান ও স্বাস্থ্য, আন্তর্জাতিক সংস্থা।',
    topicsEn: 'Language Movement and Liberation War, Bangladesh history, geography and constitution, general science and health, international organisations.',
  },
];

export default function MedicalNotePage() {
  const { t } = useLanguage();
  const [receipts, setReceipts] = useState<StoreReceipt[]>([]);
  const [buyProduct, setBuyProduct] = useState<StoreProduct | null>(null);
  const [complaintProduct, setComplaintProduct] = useState<StoreProduct | null>(null);
  // Withdrawn 22 Dec 2026 — no price is shown for this note.

  useEffect(() => {
    setReceipts(loadStoreReceipts().filter((r) => r.productId === PRODUCT.id));
  }, []);

  function onOrderSuccess(receipt: StoreReceipt) {
    setBuyProduct(null);
    setReceipts((prev) => [receipt, ...prev]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <PageShell
      titleBn="মেডিকেল ভর্তি শেষ মুহূর্তের প্রস্তুতি নোট (MBBS ও BDS)"
      titleEn="Medical Admission Last-Minute Preparation Note (MBBS & BDS)"
    >
      <p style={{ lineHeight: 1.8 }}>
        {t({
          bn: 'এই নোটটি ১৮ ডিসেম্বর ২০২৬, সকাল ১০টা–১১টা ১৫ মিনিটের MBBS ও BDS ভর্তি পরীক্ষার জন্য তৈরি হয়েছিল। সেই পরীক্ষা শেষ হয়ে গেছে, তাই নোটটি আর বিক্রি হয় না। নোটে ছিল বিগত বছরের ধারায় বেশি-আসা অধ্যায়ের বাছাই প্রশ্ন, প্রতিটির উত্তর ও ব্যাখ্যাসহ, অফিসিয়াল মানবণ্টন অনুযায়ী সাজানো, সঙ্গে দ্রুত নোট ও পরীক্ষার তথ্য। কোনো প্রশ্ন কমন পড়ার গ্যারান্টি কখনোই দেওয়া হয়নি।',
          en: 'This note was made for the MBBS and BDS admission test held on 18 December 2026, 10:00–11:15 am. That test is over, so the note is no longer sold. It contained selected questions from the most-tested chapters, every question with its answer and explanation, arranged by the official marks distribution, with quick notes and exam information. No question was ever guaranteed to appear in the test.',
        })}
      </p>

      {receipts.length > 0 ? (
        <ReceiptCard receipt={receipts[0]} onComplaint={setComplaintProduct} />
      ) : null}

      {/* Withdrawn notice — the exam date has passed and the note
          is no longer sold. No price, no buy button. The free
          sample stays viewable and past buyers keep the complaint
          route. */}
      <section
        aria-label={t({ bn: 'বিক্রি বন্ধ', en: 'No longer sold' })}
        data-withdrawn={PRODUCT.id}
        style={{
          border: '2px solid var(--teal)',
          borderRadius: 14,
          padding: 16,
          margin: '16px 0 20px',
          background: 'var(--teal-soft)',
        }}
      >
        <p style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>
          {t({ bn: 'আর বিক্রি হয় না', en: 'No longer sold' })}
        </p>
        <p style={{ margin: '8px 0 0', lineHeight: 1.8, fontSize: 15 }}>
          {t({
            bn: '১৮ ডিসেম্বর ২০২৬-এর পরীক্ষা শেষ হয়ে যাওয়ায় এই নোটটি বিক্রি থেকে তুলে নেওয়া হয়েছে। আগে যাঁরা কিনেছেন, তাঁদের রিসিপ্ট ও ডাউনলোড আগের মতোই থাকবে; সমস্যা হলে “অভিযোগ করুন” বোতামে জানান অথবা ',
            en: 'The 18 December 2026 test has been held, so this note has been withdrawn from sale. Past buyers keep their receipt and download; if anything goes wrong, use the “File a Complaint” button or ',
          })}
          <Link to="/whatsapp" style={{ fontWeight: 700 }}>
            {t({ bn: 'WhatsApp-এ মেসেজ করুন', en: 'message us on WhatsApp' })}
          </Link>
          {t({ bn: '।', en: '.' })}
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
          {PRODUCT.samplePath ? (
            <a
              className="ev-btn ev-btn-sm"
              data-sample={PRODUCT.id}
              href={PRODUCT.samplePath}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t({ bn: 'ফ্রি নমুনা দেখুন', en: 'View free sample' })}
            </a>
          ) : null}
          <button
            type="button"
            className="ev-btn ev-btn-sm"
            data-complaint={PRODUCT.id}
            onClick={() => setComplaintProduct(PRODUCT)}
          >
            {t({ bn: 'অভিযোগ করুন', en: 'File a Complaint' })}
          </button>
        </div>
      </section>

      {/* Free sample previewed on the page itself (owner: clicking
          the link should show the note). The open-in-new-tab button
          above stays for phones whose PDF viewer will not embed. */}
      {PRODUCT.samplePath ? (
        <section aria-label={t({ bn: 'ফ্রি নমুনা', en: 'Free sample' })} style={{ marginBottom: 20 }}>
          <h2 style={{ fontSize: 20 }}>{t({ bn: 'ফ্রি নমুনা — নোটের প্রথম পৃষ্ঠাগুলো', en: 'Free sample — the first pages of the note' })}</h2>
          <p style={{ lineHeight: 1.8 }}>
            {t({
              bn: 'নোটের নমুনা পৃষ্ঠা এখানেই দেখা যাচ্ছে। পুরো নোটে একইভাবে প্রতিটি প্রশ্নের উত্তর ও ব্যাখ্যা ছিল, বিষয় অনুযায়ী সাজানো।',
              en: 'The sample pages are shown right here. The full note carried every question with its answer and explanation in the same way, arranged by subject.',
            })}
          </p>
          <iframe
            title={t({ bn: 'মেডিকেল শেষ মুহূর্তের নোট — ফ্রি নমুনা', en: 'Medical last-minute note — free sample' })}
            src={PRODUCT.samplePath}
            style={{
              width: '100%',
              height: 560,
              border: '1px solid var(--line)',
              borderRadius: 12,
              background: 'var(--surface, #fff)',
            }}
          />
        </section>
      ) : null}

      <section aria-label={t({ bn: 'নোটে কী আছে', en: 'What is inside' })} style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20 }}>{t({ bn: 'নোটে কী ছিল — অফিসিয়াল মানবণ্টন অনুযায়ী', en: 'What was inside — by the official marks distribution' })}</h2>
        <div style={{ display: 'grid', gap: 10 }}>
          {SUBJECTS.map((s) => (
            <article
              key={s.en}
              style={{
                border: '1px solid var(--line)',
                borderRadius: 12,
                padding: '12px 14px',
                background: 'var(--surface, #fff)',
              }}
            >
              <h3 style={{ margin: '0 0 4px', fontSize: 17 }}>
                {t({ bn: s.bn, en: s.en })}{' '}
                <span style={{ color: 'var(--muted)', fontSize: 14, fontWeight: 600 }}>
                  ({t({ bn: s.marksBn, en: s.marksEn })})
                </span>
              </h3>
              <p style={{ margin: 0, lineHeight: 1.8, color: 'var(--muted)' }}>
                {t({ bn: s.topicsBn, en: s.topicsEn })}
              </p>
            </article>
          ))}
        </div>
        <p style={{ lineHeight: 1.8 }}>
          {t({
            bn: 'প্রতিটি প্রশ্নের উত্তর ও সংক্ষিপ্ত ব্যাখ্যা ছিল, সঙ্গে বিষয়ভিত্তিক দ্রুত নোট, পরীক্ষার তথ্য ও শেষ মুহূর্তের কৌশল। কেনা PDF-এর প্রতিটি পৃষ্ঠায় eduvelto.com ওয়াটারমার্ক আছে।',
            en: 'Every question carried its answer and a short explanation, with subject quick notes, exam information and last-minute strategy. Every page of the purchased PDF carries an eduvelto.com watermark.',
          })}
        </p>
      </section>

      <section
        aria-label={t({ bn: 'পরীক্ষার তথ্য', en: 'Exam information' })}
        style={{
          border: '1px solid var(--line)',
          borderLeft: '4px solid #D9A441',
          borderRadius: 10,
          padding: '10px 14px',
          background: 'var(--surface, #fff)',
          marginBottom: 20,
          lineHeight: 1.9,
        }}
      >
        <h2 style={{ fontSize: 20, marginTop: 0 }}>{t({ bn: 'পরীক্ষার তথ্য', en: 'Exam information' })}</h2>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>{t({ bn: 'MBBS ও BDS — একই প্রশ্নপত্রে পরীক্ষা হয়েছিল ১৮ ডিসেম্বর ২০২৬, সকাল ১০টা–১১টা ১৫ মিনিটে।', en: 'MBBS and BDS — the test was held on one question paper on 18 December 2026, 10:00–11:15 am.' })}</li>
          <li>{t({ bn: '১০০টি MCQ, ১০০ নম্বর, ৭৫ মিনিট ছিল; ভুল উত্তরে −০.২৫, পাস নম্বর ৪০।', en: 'It had 100 MCQs, 100 marks, 75 minutes; −0.25 for each wrong answer, pass mark 40.' })}</li>
        </ul>
      </section>

      <section aria-label={t({ bn: 'সাধারণ প্রশ্ন', en: 'Frequently asked questions' })} style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20 }}>{t({ bn: 'সাধারণ প্রশ্ন', en: 'Frequently asked questions' })}</h2>
        {[
          {
            q: { bn: 'নোটটি কি এখন কেনা যাবে?', en: 'Can I still buy this note?' },
            a: { bn: 'না। নোটটি ১৮ ডিসেম্বর ২০২৬-এর পরীক্ষার জন্য তৈরি হয়েছিল; পরীক্ষা শেষ হয়ে যাওয়ায় এটি আর বিক্রি হয় না। ফ্রি নমুনা পৃষ্ঠা এই পেজে দেখা যাচ্ছে।', en: 'No. The note was made for the 18 December 2026 test; that test has been held, so it is no longer sold. The free sample pages are shown on this page.' },
          },
          {
            q: { bn: 'নোটটির নমুনা দেখা যাবে?', en: 'Can I see a sample of the note?' },
            a: { bn: 'হ্যাঁ — এই পেজেই ফ্রি নমুনা পৃষ্ঠা দেখা যাচ্ছে, “ফ্রি নমুনা দেখুন” বোতামে আলাদাভাবেও খোলা যায়।', en: 'Yes — the free sample pages are shown on this page, and the “View free sample” button opens them separately.' },
          },
          {
            q: { bn: 'প্রশ্নগুলো কি পরীক্ষায় কমন পড়েছিল?', en: 'Did these questions appear in the test?' },
            a: { bn: 'কমন পড়ার গ্যারান্টি কেউ দিতে পারে না, আমরাও দিইনি। নোটের প্রশ্ন বিগত বছরের ধারায় বেশি-আসা অধ্যায় থেকে বাছাই করা হয়েছিল, যাতে শেষ মুহূর্তের অনুশীলন সবচেয়ে কাজের জায়গায় হয়।', en: 'Nobody can guarantee that, and we never did. The questions were selected from the chapters that had appeared most in past years, so last-minute practice went where it helped most.' },
          },
          {
            q: { bn: 'এটি কার তৈরি?', en: 'Who made this?' },
            a: { bn: 'এটি Eduvelto-র নিজের তৈরি ডিজিটাল পণ্য — কোনো বোর্ড, বিশ্ববিদ্যালয় বা সরকারি কর্তৃপক্ষের প্রকাশনা নয় এবং Eduvelto তাদের সঙ্গে সম্পৃক্ত নয়।', en: 'This is Eduvelto’s own digital product — not a publication of any board, university or government authority, and Eduvelto is not affiliated with them.' },
          },
          {
            q: { bn: 'ফেরত পাওয়া যাবে?', en: 'Can I get a refund?' },
            a: { bn: 'ডাউনলোডে সমস্যা, ভুল ফাইল বা নষ্ট ফাইল হলে “অভিযোগ করুন” বোতামে পেমেন্টের প্রমাণসহ জানান — যাচাইয়ের পর সঠিক ফাইল আবার দেওয়া হবে; সঠিক ফাইল দেওয়া সম্ভব না হলে ফেরতের বিষয়টি মালিক যাচাই করে সিদ্ধান্ত জানাবেন। ডাউনলোড হয়ে যাওয়া ডিজিটাল ফাইলের ক্ষেত্রে মন বদলের কারণে ফেরত দেওয়া হয় না।', en: 'For a download problem, wrong file or damaged file, use the “File a Complaint” button with payment proof — after checking, we will provide the correct file again; if that is not possible, the owner will review and decide on a refund. Refunds are not given for a change of mind after a digital file has been downloaded.' },
          },
          {
            q: { bn: 'ডাউনলোডে সমস্যা হলে কী করবো?', en: 'What if the download fails?' },
            a: { bn: 'এই পেজের “অভিযোগ করুন” বোতামে পেমেন্টের প্রমাণসহ জানান অথবা WhatsApp-এ মেসেজ করুন — যাচাইয়ের পর সঠিক ফাইল আবার দেওয়া হবে।', en: 'Use the “File a Complaint” button on this page with payment proof, or message us on WhatsApp — after checking, we will provide the correct file again.' },
          },
        ].map((item, i) => (
          <details key={i} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px', marginBottom: 8 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 700 }}>{t(item.q)}</summary>
            <p style={{ lineHeight: 1.8, margin: '8px 0 0' }}>{t(item.a)}</p>
          </details>
        ))}
        <p style={{ lineHeight: 1.8 }}>
          {t({ bn: 'আরও দেখুন: ', en: 'See also: ' })}
          <Link to="/news/medical-admit-card-download-14-december-2026" style={{ fontWeight: 700 }}>
            {t({ bn: 'প্রবেশপত্রের খবর', en: 'Admit card news' })}
          </Link>
          {' · '}
          <Link to="/admissions/medical/mbbs" style={{ fontWeight: 700 }}>
            {t({ bn: 'MBBS ভর্তি প্রস্তুতি', en: 'MBBS admission preparation' })}
          </Link>
          {' · '}
          <Link to="/store" style={{ fontWeight: 700 }}>
            {t({ bn: 'ডিজিটাল স্টোরের সব নোট', en: 'All notes in the Digital Store' })}
          </Link>
        </p>
      </section>


      {/* Related PDFs first (owner order 21 Dec 2026). */}
      <section aria-label={t({ bn: 'সম্পর্কিত PDF', en: 'Related PDFs' })} style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20 }}>
          {t({ bn: 'সম্পর্কিত PDF — আপনার কাজে লাগতে পারে', en: 'Related PDFs you may need' })}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 14 }}>
          {RELATED_PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} onBuy={setBuyProduct} onComplaint={setComplaintProduct} />
          ))}
        </div>
      </section>

      {/* Every other PDF/note below the medical note (owner order
          14 Dec 2026). Same cards as /store — name, what is inside,
          price, free sample where one exists, and the same
          bKash/Nagad buy + complaint flow, without leaving the page. */}
      <section aria-label={t({ bn: 'বাকি PDF ও নোট', en: 'More PDFs and notes' })} style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20 }}>
          {t({ bn: 'বাকি PDF ও নোট', en: 'More PDFs and notes' })}
        </h2>
        <p style={{ lineHeight: 1.8 }}>
          {t({
            bn: 'ডিজিটাল স্টোরের বাকি PDF ও নোট এখানে আছে — চাকরি, ভর্তি ও অন্যান্য প্রস্তুতির জন্য। যেটিতে ফ্রি নমুনা আছে, কেনার আগে দেখে নিন; বিক্রি চলমান প্রতিটিই বিকাশ/নগদে কিনে তৎক্ষণাৎ ডাউনলোড করা যায়।',
            en: 'The other PDFs and notes from the Digital Store are listed here — for job, admission and other preparation. Where a free sample exists, view it before buying; each one still on sale can be bought with bKash/Nagad and downloaded right away.',
          })}
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: 14,
          }}
        >
          {OTHER_PRODUCTS.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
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
