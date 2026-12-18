// Eduvelto — FAQ (site-wide).
//
// Route /faq, linked from the footer. Bangla + English.
// Answers only what the site itself does — no counts, no invented
// claims. Tool-specific and admission-unit questions live on those
// pages; this page links to them instead of copying them.
// Content lives in lib/faqContent.ts (Phase 3.1, 18 Dec 2026):
// this page renders those items verbatim and src/lib/seo.ts
// builds the FAQPage JSON-LD from the same items, so schema and
// visible text always match. Preloaded in entry-server so the
// prerendered HTML carries the full Q&A body.

import { PageShell } from '../components/PageShell';
import { Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { FAQ_CONTENT } from '../lib/faqContent';

export default function FaqPage() {
  const { lang, t } = useLanguage();
  const bn = lang === 'bn';
  return (
    <PageShell titleBn="সচরাচর প্রশ্ন" titleEn="Frequently Asked Questions — Eduvelto" wide>
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', lineHeight: 1.7 }}>
        {t({
          bn: 'Eduvelto সম্পর্কে সবচেয়ে বেশি জিজ্ঞাসিত প্রশ্নের উত্তর। কোনো টুল বা ভর্তি ইউনিটের নির্দিষ্ট প্রশ্নের উত্তর সেই টুল বা ইউনিটের পাতায় আছে।',
          en: 'Answers to the most-asked questions about Eduvelto. Questions about a specific tool or admission unit are answered on that tool or unit page.',
        })}
      </p>

      {FAQ_CONTENT.map((item) => (
        <Card key={item.qEn} style={{ marginBottom: 14 }}>
          <h2 style={{ fontSize: 18, color: 'var(--heading)', margin: '0 0 10px' }}>
            {bn ? item.qBn : item.qEn}
          </h2>
          <p
            style={{
              fontSize: 15,
              lineHeight: 1.75,
              color: 'var(--ink)',
              margin: 0,
              whiteSpace: 'pre-line',
            }}
          >
            {bn ? item.aBn : item.aEn}
          </p>
        </Card>
      ))}
    </PageShell>
  );
}
