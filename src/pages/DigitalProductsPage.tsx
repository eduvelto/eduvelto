// Eduvelto — Digital Products (owner order 29 Nov 2026, 05:51:
// "bosaw" — put the 4 Gumroad products in front of buyers).
//
// Public page at /:lang/digital-products (bn + en), in the sitemap.
// One card per product, all facts verified live on Gumroad
// 29 Nov 2026 (HTTP 200, titles + prices read from the pages):
//   P3 BCS English Premium Question Bank — $15 — PDF + CSV
//   P5 1,000 Essential English Words — $12 — PDF + CSV
//   P7 90-Day Study Planner — $9 — PDF
//   P8 100 ChatGPT Prompts — $7 — PDF
// Prices are USD as listed on Gumroad; no BDT conversion is shown
// (no exchange rate is claimed). The buy buttons link OUT to
// Gumroad — payment happens there, never on Eduvelto.
//
// HONESTY: no reviews, no sales counts, no "best seller" claims —
// the products have 0 recorded sales. Eduvelto's own tools and
// questions stay FREE; the page says so plainly.

import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';

interface DigitalProduct {
  /** Product name — English on both languages (the Gumroad title). */
  name: string;
  /** USD price exactly as listed on Gumroad. */
  priceUsd: number;
  /** File format(s) as listed on Gumroad. */
  format: string;
  gumroadUrl: string;
  lineBn: string;
  lineEn: string;
}

const PRODUCTS: DigitalProduct[] = [
  {
    name: 'BCS English Premium Question Bank — 500 Questions with Bangla Explanations',
    priceUsd: 15,
    format: 'PDF + CSV',
    gumroadUrl: 'https://bindoorah.gumroad.com/l/gvtniz',
    lineBn:
      'বিসিএস ইংরেজির ৫০০টি নতুন লেখা অনুশীলন প্রশ্ন — প্রতিটি উত্তরের বাংলা ব্যাখ্যাসহ। গ্রামার, ভোকাবুলারি, ইডিয়ম ও প্রিপজিশন।',
    lineEn:
      '500 newly written BCS English practice questions with a Bangla explanation for every answer. Covers grammar, vocabulary, idioms & phrases, prepositions.',
  },
  {
    name: '1,000 Essential English Words for IELTS, BCS & Bank Jobs',
    priceUsd: 12,
    format: 'PDF + CSV',
    gumroadUrl: 'https://bindoorah.gumroad.com/l/tiiohd',
    lineBn:
      'IELTS, বিসিএস, ব্যাংক ও ভর্তি পরীক্ষার জন্য বাছাই করা ১,০০০টি ইংরেজি শব্দ — বাংলা অর্থ, উচ্চারণের ইঙ্গিত ও ব্যবহারসহ।',
    lineEn:
      '1,000 English words chosen for IELTS, BCS, Bank and admission exams — each with Bangla meaning, pronunciation hint and a common collocation.',
  },
  {
    name: '90-Day Study Planner for BCS, Bank & Admission Aspirants',
    priceUsd: 9,
    format: 'PDF',
    gumroadUrl: 'https://bindoorah.gumroad.com/l/qbmea',
    lineBn:
      'বিসিএস, ব্যাংক, প্রাইমারি, NTRCA ও জাতীয় বিশ্ববিদ্যালয় ভর্তি প্রস্তুতির জন্য ৯০ দিনের পূর্ণাঙ্গ পড়ার পরিকল্পনা — ১২ সপ্তাহের দিন-দিন কাজ ও রিভিশনসহ।',
    lineEn:
      'A complete 90-day study plan for BCS, Bank, Primary, NTRCA and National University admission preparation — day-by-day tasks for 12 weeks, with revision.',
  },
  {
    name: '100 ChatGPT Prompts for BCS, Bank & Admission Aspirants',
    priceUsd: 7,
    format: 'PDF',
    gumroadUrl: 'https://bindoorah.gumroad.com/l/nlhmet',
    lineBn:
      '১০০টি কপি-পেস্ট ChatGPT প্রম্পট — MCQ অনুশীলন সেট বানানো, কঠিন বিষয় বোঝা, ভোকাবুলারি তালিকা ও ধাপে ধাপে গণিত।',
    lineEn:
      '100 copy-paste prompts that turn ChatGPT into a study partner: generate MCQ practice sets, explain hard concepts, build vocab lists, solve math step by step.',
  },
];

export default function DigitalProductsPage() {
  const { t, lang } = useLanguage();
  return (
    <PageShell titleBn="ডিজিটাল প্রোডাক্ট" titleEn="Digital Products" wide>
      <div data-digital-products>
        <p style={{ lineHeight: 1.8 }}>
          {t({
            bn: 'Eduvelto-র টুল ও প্রশ্ন সম্পূর্ণ ফ্রি — সেগুলো ফ্রিই থাকবে। নিচের প্রোডাক্টগুলো আলাদা পেইড প্রোডাক্ট, Gumroad-এ বিক্রি হয়; কিনতে চাইলে Gumroad-এ গিয়ে পেমেন্ট করতে হবে।',
            en: 'Eduvelto’s tools and questions are completely free — and they stay free. The products below are separate paid products, sold on Gumroad; to buy one, you pay on Gumroad.',
          })}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 14,
          }}
        >
          {PRODUCTS.map((p) => (
            <Card key={p.gumroadUrl} style={{ display: 'flex', flexDirection: 'column' }}>
              <strong style={{ fontSize: 17, color: 'var(--heading)', lineHeight: 1.4 }}>{p.name}</strong>
              <p style={{ color: 'var(--muted)', lineHeight: 1.7, margin: '10px 0', fontSize: 14, flex: 1 }}>
                {lang === 'bn' ? p.lineBn : p.lineEn}
              </p>
              <p style={{ margin: '0 0 10px', fontSize: 14 }}>
                <span style={{ fontWeight: 700, fontSize: 20, color: 'var(--heading)' }}>${p.priceUsd}</span>
                <span style={{ color: 'var(--muted)' }}>
                  {' '}
                  USD · {p.format}
                </span>
              </p>
              <a
                href={p.gumroadUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-block',
                  textAlign: 'center',
                  fontWeight: 700,
                  padding: '10px 16px',
                  borderRadius: 8,
                  background: '#142B3B',
                  color: '#fff',
                  textDecoration: 'none',
                }}
              >
                {t({ bn: 'Gumroad-এ কিনুন →', en: 'Buy on Gumroad →' })}
              </a>
            </Card>
          ))}
        </div>

        <p style={{ lineHeight: 1.8, marginTop: 20, color: 'var(--muted)' }}>
          {t({
            bn: 'দাম Gumroad-এ যেমন দেখানো হয়েছে ঠিক তেমনই (USD)। পেমেন্ট ও ডাউনলোড Gumroad-এর মাধ্যমে হয়। কোনো প্রশ্ন থাকলে যোগাযোগ পাতা থেকে জানান।',
            en: 'Prices are exactly as listed on Gumroad (USD). Payment and download happen through Gumroad. If you have any question, reach us from the contact page.',
          })}
        </p>

        <p style={{ marginTop: 20 }}>
          <Link to="/tools" style={{ fontWeight: 600 }}>
            {t({ bn: 'ফ্রি টুল দেখুন →', en: 'See free tools →' })}
          </Link>
          {' · '}
          <Link to="/jobs" style={{ fontWeight: 600 }}>
            {t({ bn: 'চাকরির প্রস্তুতি (ফ্রি) →', en: 'Job preparation (free) →' })}
          </Link>
        </p>
      </div>
    </PageShell>
  );
}
