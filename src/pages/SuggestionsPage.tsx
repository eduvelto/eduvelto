// Eduvelto — Suggestion PDF Store (7-day sprint, Day 6,
// 26 Nov 2026, feature/sprint-day6-monetization-security).
//
// Public store at /:lang/suggestions (duplicate-routes pattern,
// same component under /bn + /en — NOT a redirect; the bare
// /suggestions 301s to /bn/suggestions in firebase.json).
//
// ONE PDF IS FOR SALE (5 Dec 2026): the Ministries Recruitment
// Suggestion & Special Model Test PDF (৳149) — built from the
// verified Ministries pool, checked 28/28, owner approved the sale
// in writing 5 Dec 2026 10:22. It is listed here with its topics
// (subject names only, never a question count) and the
// SuggestionPdfCard renders its order button (sales gate in
// lib/orders.ts: SUGGESTION_PDF_SALES_ENABLED is true, and the
// card's `available` prop is set for this product only). No other
// PDF is listed: a PDF appears here ONLY after it is actually
// verified — never from a claim — with the owner's written approval.

import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import SuggestionPdfCard from '../components/SuggestionPdfCard';
import ThinGuideSection from '../components/ThinGuideSection';
import { TRUST_GUIDES } from '../lib/thinLane5Guides';

/** Planned categories — NOT available yet. Each card carries the
 *  coming-soon chip and no question count, no PDF link, no price
 *  promise beyond the planned range stated once on the page. */
const PLANNED_CATEGORIES: { bn: string; en: string }[] = [
  { bn: 'বিসিএস', en: 'BCS' },
  { bn: 'ব্যাংক', en: 'Bank' },
  { bn: 'প্রাথমিক শিক্ষক', en: 'Primary Teacher' },
  { bn: 'এনটিআরসিএ', en: 'NTRCA' },
  { bn: 'ভর্তি পরীক্ষা', en: 'Admission Tests' },
];

export default function SuggestionsPage() {
  const { t } = useLanguage();
  return (
    <PageShell titleBn="সাজেশন PDF" titleEn="Suggestion PDFs">
      <div data-suggestions-store>
        <p style={{ lineHeight: 1.8 }}>
          {t({
            bn: 'পরীক্ষার আগের শেষ মুহূর্তের প্রস্তুতির জন্য সাজেশন ও মডেল টেস্ট PDF — প্রতিটি PDF আসবে বিষয়বস্তু যাচাই শেষে।',
            en: 'Suggestion and model test PDFs for last-minute exam preparation — each PDF arrives only after its content is verified.',
          })}
        </p>
        <Card style={{ borderTop: '4px solid #D9A441', marginBottom: 20 }}>
          <p style={{ margin: 0, lineHeight: 1.8, fontWeight: 700 }}>
            {t({
              bn: 'মন্ত্রণালয় নিয়োগ সাজেশন ও স্পেশাল মডেল টেস্ট PDF — ৳১৪৯ — এখন অর্ডার করা যাবে।',
              en: 'Ministries Recruitment Suggestion & Special Model Test PDF — ৳149 — available to order now.',
            })}
          </p>
        </Card>

        <SuggestionPdfCard
          examName={t({ bn: 'মন্ত্রণালয় নিয়োগ', en: 'Ministries Recruitment' })}
          available
        />

        <h2 style={{ fontSize: 20, margin: '28px 0 10px' }}>
          {t({ bn: 'পরিকল্পিত ক্যাটাগরি', en: 'Planned categories' })}
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: 12,
          }}
        >
          {PLANNED_CATEGORIES.map((c) => (
            <Card key={c.bn} style={{ opacity: 0.9 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <strong style={{ fontSize: 16, color: 'var(--heading)' }}>{t({ bn: c.bn, en: c.en })}</strong>
              </div>
              <p style={{ color: 'var(--muted)', lineHeight: 1.7, margin: '8px 0 0', fontSize: 14 }}>
                {t({
                  bn: 'যাচাই শেষ হলে এই ক্যাটাগরির PDF এখানে আসবে।',
                  en: 'This category’s PDF will appear here once verification is done.',
                })}
              </p>
            </Card>
          ))}
        </div>

        <p style={{ lineHeight: 1.8, marginTop: 20, color: 'var(--muted)' }}>
          {t({
            bn: 'মন্ত্রণালয় নিয়োগ সাজেশন PDF-এর দাম ৳১৪৯। অন্যান্য ক্যাটাগরির পরিকল্পিত দাম ৳৯৯–৳১৪৯-এর মধ্যে হবে — চূড়ান্ত দাম প্রতিটি PDF আসার সময় জানানো হবে। কোনো PDF-এর জন্য যাচাই শেষ হওয়ার আগে পেমেন্ট নেওয়া হয় না।',
            en: 'The Ministries Recruitment Suggestion PDF costs ৳149. The planned price for the other categories is between ৳99 and ৳149 — the final price will be shown when each PDF arrives. No payment is taken for any PDF before its content is verified.',
          })}
        </p>

        <h2 style={{ fontSize: 20, margin: '28px 0 10px' }}>
          {t({ bn: 'সাজেশন যেভাবে কাজে লাগাবেন', en: 'How to make a suggestion work for you' })}
        </h2>
        <p style={{ lineHeight: 1.8 }}>{t({ bn: 'সাজেশন হলো শেষ মুহূর্তের গোছানো অনুশীলন — পুরো সিলেবাসের বিকল্প নয়। প্রথমে নিজের পরীক্ষার অফিসিয়াল সিলেবাস ও বিজ্ঞপ্তি দেখে নিন কোন বিষয় থেকে প্রশ্ন আসে, তারপর সাজেশনের বিষয়গুলো সেই তালিকার সঙ্গে মিলিয়ে পড়ুন। প্রতিটি মডেল টেস্ট সময় ধরে দিন, উত্তর মেলানোর সময় ভুলগুলো আলাদা খাতায় লিখুন, আর পরীক্ষার আগের দিন নতুন কিছু না পড়ে সেই ভুলের খাতাটাই আবার দেখুন।', en: 'A suggestion is organised last-minute practice — not a substitute for the full syllabus. First check your exam’s official syllabus and circular to see which subjects questions come from, then study the suggestion topics against that list. Take each model test against the clock, write your mistakes in a separate notebook while checking answers, and on the day before the exam revise that notebook instead of starting anything new.' })}</p>
        <p style={{ lineHeight: 1.8 }}>{t({ bn: 'কোনো সাজেশনই প্রশ্ন কমন পাওয়ার নিশ্চয়তা দেয় না — পরীক্ষায় কী আসবে তা ঠিক করে পরীক্ষা কর্তৃপক্ষ। তাই সাজেশনকে দেখুন প্রস্তুতি যাচাইয়ের উপায় হিসেবে: কোন বিষয়ে দুর্বলতা আছে তা বের করা, সময়ের মধ্যে উত্তর দেওয়ার অভ্যাস করা, আর আত্মবিশ্বাস নিয়ে পরীক্ষার হলে যাওয়া। কেনার আগে নমুনা দেখে নিন বিষয়বস্তু আপনার পরীক্ষার সঙ্গে মেলে কি না, আর কোনো প্রশ্ন থাকলে যোগাযোগের পাতা দিয়ে জিজ্ঞেস করুন।', en: 'No suggestion can guarantee that questions will be common — what appears in the exam is decided by the exam authority. Treat a suggestion as a way to check your preparation: find which subjects are weak, build the habit of answering within time, and walk into the hall with confidence. Before buying, look at the sample to see whether the content matches your exam, and ask through the contact page if anything is unclear.' })}</p>

        <p style={{ marginTop: 20 }}>
          <Link to="/jobs" style={{ fontWeight: 600 }}>
            {t({ bn: 'চাকরির প্রস্তুতি দেখুন →', en: 'See job preparation →' })}
          </Link>
          {' · '}
          <Link to="/contact" style={{ fontWeight: 600 }}>
            {t({ bn: 'যোগাযোগ →', en: 'Contact →' })}
          </Link>
        </p>
      </div>
      <ThinGuideSection guide={TRUST_GUIDES['suggestions']} />
    </PageShell>
  );
}
