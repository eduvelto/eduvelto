// Eduvelto — News article page (2 Dec 2026).
//
// One story per route: /news/:slug under /:lang. The story is
// chosen by the `slug` prop from the static list (src/lib/news.ts)
// — an unknown slug renders the honest not-found card, never an
// invented story. Headline + summary + full story, date, source
// link + verification date, always visible. The EN/BN toggle
// switches the story's own language (both languages are ready for
// every story in this batch — the toggle lists only those two).
// The Bangla version is translated from the English original and
// checked — the page labels it as machine-translated-then-checked.
// No displayed counts (owner no-numbers rule, 1 Dec 2026).

import { useState } from 'react';
import { Link } from '../components/LangLink';
import { PageShell, EmptyState } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { NEWS_HUB_PATH, newsBySlug, newsEdition, newsPath, relatedNews } from '../lib/news';
import { newsReaderGuide } from '../lib/thinGuideEnrichment';
import { newsPrepLinks } from '../lib/newsPrepLinks';

function formatNewsDate(iso: string, lang: 'bn' | 'en'): string {
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${iso}T00:00:00`));
}

export default function NewsArticlePage({ slug }: { slug: string }) {
  const { lang } = useLanguage();
  const [viewLang, setViewLang] = useState<'bn' | 'en'>(lang === 'bn' ? 'bn' : 'en');
  const data = newsBySlug(slug);
  if (!data) {
    return (
      <PageShell titleBn="পাতা পাওয়া যায়নি" titleEn="Page not found">
        <EmptyState
          bn="এই ঠিকানায় কোনো খবর নেই।"
          en="There is no news story at this address."
        />
        <LinkButton to={NEWS_HUB_PATH} variant="primary">
          {lang === 'bn' ? 'সব খবর' : 'All news'}
        </LinkButton>
      </PageShell>
    );
  }
  const summary = viewLang === 'en' ? data.summaryEn : data.summaryBn;
  const body = viewLang === 'en' ? data.storyEn : data.storyBn;
  const uncertainty = viewLang === 'en' ? data.uncertaintyEn : data.uncertaintyBn;
  const guide = newsReaderGuide(data);
  // Same edition + same category, newest first (23 Dec 2026
  // edition separation).
  const related = relatedNews(data);
  // hideTitle: the article's own viewLang-aware headline below is the
  // page's single H1 — PageShell's title H1 duplicated it (Phase 3
  // SEO, 18 Dec 2026).
  return (
    <PageShell titleBn={data.headlineBn} titleEn={data.headlineEn} hideTitle>
      <Breadcrumb
        items={[
          { label: 'Eduvelto News', to: NEWS_HUB_PATH },
          { label: viewLang === 'bn' ? data.categoryBn : data.categoryEn },
        ]}
      />
      {/* EN/BN toggle — only the two languages ready for this story. */}
      <div
        role="group"
        aria-label={viewLang === 'bn' ? 'ভাষা বদলান' : 'Change language'}
        style={{ display: 'flex', gap: 8, margin: '0 0 16px' }}
      >
        {(['bn', 'en'] as const).map((code) => {
          const active = viewLang === code;
          return (
            <button
              key={code}
              type="button"
              aria-pressed={active}
              onClick={() => setViewLang(code)}
              style={{
                padding: '6px 16px',
                borderRadius: 999,
                border: active ? '1px solid #0a3d2c' : '1px solid var(--hatch-widget-border)',
                background: active ? '#0a3d2c' : 'var(--hatch-widget-surface)',
                color: active ? '#ffffff' : 'var(--hatch-widget-text)',
                fontWeight: active ? 700 : 400,
                cursor: 'pointer',
                fontSize: 14,
              }}
            >
              {code === 'bn' ? 'বাংলা' : 'English'}
            </button>
          );
        })}
      </div>
      <h1 style={{ fontSize: 24, color: 'var(--heading)', margin: '0 0 8px', lineHeight: 1.5 }}>
        {viewLang === 'bn' ? data.headlineBn : data.headlineEn}
      </h1>
      <p style={{ margin: '0 0 16px', color: 'var(--muted)', fontSize: 14 }}>
        {formatNewsDate(data.date, viewLang)}
        {' · '}
        {viewLang === 'bn' ? data.categoryBn : data.categoryEn}
        {' · '}
        {newsEdition(data) === 'world'
          ? viewLang === 'bn' ? 'বিশ্ব সংবাদ' : 'World News'
          : viewLang === 'bn' ? 'বাংলাদেশ সংস্করণ' : 'Bangladesh Edition'}
      </p>
      {viewLang === 'bn' ? (
        <p style={{ margin: '0 0 16px', color: 'var(--muted)', fontSize: 13, lineHeight: 1.7 }}>
          বাংলা সংস্করণ: ইংরেজি মূল লেখা থেকে যন্ত্র-অনুবাদ করে যাচাই করা হয়েছে।
        </p>
      ) : null}
      <p style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.8, color: 'var(--heading)', margin: '0 0 16px' }}>
        {summary}
      </p>
      {body.map((p, i) => (
        <p key={i} style={{ fontSize: 16, lineHeight: 1.8 }}>
          {p}
        </p>
      ))}
      {uncertainty ? (
        <>
          <h2 style={{ fontSize: 19, margin: '28px 0 12px' }}>
            {viewLang === 'bn' ? 'যা নিশ্চিত নয়' : 'What is uncertain'}
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.8 }}>{uncertainty}</p>
        </>
      ) : null}
      <h2 style={{ fontSize: 19, margin: '28px 0 12px' }}>
        {viewLang === 'bn' ? guide.headingBn : guide.headingEn}
      </h2>
      {(viewLang === 'bn' ? guide.paragraphsBn : guide.paragraphsEn).map((p, i) => (
        <p key={i} style={{ fontSize: 15, lineHeight: 1.8 }}>
          {p}
        </p>
      ))}
      <div
        style={{
          marginTop: 28,
          border: '1px solid #D9A441',
          borderRadius: 10,
          padding: '14px 16px',
          background: 'var(--amber-soft)',
        }}
      >
        <p style={{ margin: '0 0 6px', fontSize: 15, lineHeight: 1.8 }}>
          <strong>{viewLang === 'bn' ? 'সূত্র (উৎস): ' : 'Source: '}</strong>
          <a href={data.sourceUrl} target="_blank" rel="noreferrer">
            {viewLang === 'bn' ? data.sourceNameBn : data.sourceNameEn}
          </a>
        </p>
        {data.additionalSources && data.additionalSources.length > 0 ? (
          <p style={{ margin: '0 0 6px', fontSize: 15, lineHeight: 1.8 }}>
            <strong>{viewLang === 'bn' ? 'আরও সূত্র: ' : 'More sources: '}</strong>
            {data.additionalSources.map((s, i) => (
              <span key={s.url}>
                {i > 0 ? ' · ' : ''}
                <a href={s.url} target="_blank" rel="noreferrer">
                  {viewLang === 'bn' ? s.nameBn : s.nameEn}
                </a>
              </span>
            ))}
          </p>
        ) : null}
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--muted)' }}>
          {viewLang === 'bn'
            ? `এই খবরটি Eduvelto-র নিজের লেখা — উৎসের সঙ্গে মিলিয়ে যাচাই করা হয়েছে, যাচাইয়ের তারিখ: ${data.verifiedDate}। উৎসের তথ্য বদলালে এই খবরও হালনাগাদ করা হবে।`
            : `This story is original Eduvelto writing — checked against the source, verified on: ${data.verifiedDate}. If the source changes, this story will be updated too.`}
        </p>
      </div>
      {newsPrepLinks(data.slug, data.categoryEn).length > 0 ? (
        <div
          style={{
            marginTop: 20,
            border: '2px solid #0a3d2c',
            borderRadius: 10,
            padding: '16px',
            background: 'var(--amber-soft)',
          }}
        >
          <h2 style={{ fontSize: 19, margin: '0 0 8px' }}>
            {data.categoryEn === 'Jobs'
              ? viewLang === 'bn' ? 'চাকরির প্রস্তুতি — Eduvelto-তে অনুশীলন করুন' : 'Job preparation — practise on Eduvelto'
              : viewLang === 'bn' ? 'ভর্তি প্রস্তুতি — Eduvelto প্রশ্নব্যাংক ও নোট' : 'Admission preparation — Eduvelto question banks & notes'}
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>
            {data.categoryEn === 'Jobs'
              ? viewLang === 'bn'
                ? 'আবেদনের পাশাপাশি পরীক্ষার প্রস্তুতি শুরু করুন — বিষয়ভিত্তিক অনুশীলন, উত্তর ও ব্যাখ্যাসহ। আবেদনের শেষ তারিখ ও শর্ত অফিসিয়াল বিজ্ঞপ্তিতেই চূড়ান্ত ধরে নিন।'
                : 'Start preparing alongside your application — topic-wise practice with answers and explanations. Treat the deadline and conditions in the official circular as final.'
              : viewLang === 'bn'
                ? 'এই ভর্তি পরীক্ষার প্রস্তুতির জন্য বিষয়ভিত্তিক প্রশ্ন, উত্তর ও ব্যাখ্যাসহ Eduvelto-র প্রস্তুতি বই দেখুন। নমুনা দেখে তারপর সিদ্ধান্ত নিন — ইনশাআল্লাহ প্রস্তুতিতে কাজে লাগবে।'
                : 'See Eduvelto preparation books for this admission test — topic-wise questions with answers and explanations. Check the free sample first, then decide.'}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {newsPrepLinks(data.slug, data.categoryEn).map((l, i) => (
              <LinkButton key={l.to} to={l.to} variant={i === 0 ? 'primary' : 'outline'}>
                {viewLang === 'bn' ? l.labelBn : l.labelEn}
              </LinkButton>
            ))}
          </div>
        </div>
      ) : null}
      {data.slug === 'biam-foundation-teacher-recruitment-2026' ||
      data.slug === 'bangladesh-police-si-recruitment-2026' ||
      data.slug === 'acc-constable-office-support-recruitment-2026' ||
      data.slug === 'sadharan-bima-corporation-recruitment-2026' ||
      data.slug === 'brri-scientific-officer-recruitment-2026' ||
      data.slug === 'brri-recruitment-circular-02-2026' ||
      data.slug === 'lged-recruitment-263-posts-2026' ||
      data.slug === 'land-ministry-surveyor-recruitment-2026' ||
      data.slug === 'pmo-directorate-recruitment-746-posts-2026' ||
      data.slug === 'bepza-recruitment-332-posts-2026' ||
      data.slug === 'postal-central-circle-recruitment-490-posts-2026' ||
      data.slug === 'acc-recruitment-159-posts-2026' ||
      data.slug === 'bwdb-recruitment-879-posts-2026' ||
      data.slug === 'bangladesh-bank-assistant-director-recruitment-2026' ||
      data.slug === 'bbs-recruitment-196-posts-2026' ? (
        <p style={{ fontSize: 15, lineHeight: 1.8, marginTop: 20 }}>
          <Link
            to={
              data.slug === 'biam-foundation-teacher-recruitment-2026'
                ? '/store/biam-foundation-teacher-recruitment-note'
                : data.slug === 'bangladesh-police-si-recruitment-2026'
                  ? '/store/police-cadet-sub-inspector-note'
                  : data.slug === 'acc-constable-office-support-recruitment-2026'
                    ? '/store/acc-constable-office-support-note'
                    : data.slug === 'sadharan-bima-corporation-recruitment-2026'
                      ? '/store/sadharan-bima-office-assistant-note'
                      : data.slug === 'brri-scientific-officer-recruitment-2026'
                        ? '/store/brri-scientific-officer-audit-officer-note'
                        : data.slug === 'brri-recruitment-circular-02-2026'
                          ? '/store/brri-circular-02-recruitment-note'
                        : data.slug === 'lged-recruitment-263-posts-2026'
                          ? '/store/lged-surveyor-accountant-uda-note'
                          : data.slug === 'land-ministry-surveyor-recruitment-2026'
                            ? '/store/ministry-of-land-surveyor-note'
                            : data.slug === 'pmo-directorate-recruitment-746-posts-2026'
                              ? '/store/prime-ministers-office-directorate-recruitment-note'
                              : data.slug === 'bepza-recruitment-332-posts-2026'
                                ? '/store/bepza-recruitment-note'
                                : data.slug === 'postal-central-circle-recruitment-490-posts-2026'
                                  ? '/store/postal-department-central-circle-recruitment-note'
                                  : data.slug === 'acc-recruitment-159-posts-2026'
                                    ? '/store/acc-recruitment-note-december-2026'
                                    : data.slug === 'bwdb-recruitment-879-posts-2026'
                                      ? '/store/bwdb-recruitment-note'
                                      : data.slug === 'bangladesh-bank-assistant-director-recruitment-2026'
                                        ? '/store/bangladesh-bank-assistant-director-note'
                                      : data.slug === 'bbs-recruitment-196-posts-2026'
                                        ? '/store/bbs-recruitment-note'
                                      : '/store/medical-last-minute-note'
            }
            style={{ fontWeight: 700 }}
          >
            {viewLang === 'bn'
              ? 'শেষ মুহূর্তের প্রস্তুতি নোট (উত্তরসহ) — নোটটি দেখুন'
              : 'Last-minute preparation note (with answers) — view the note'}
          </Link>
        </p>
      ) : null}
      {related.length > 0 ? (
        <>
          <h2 style={{ fontSize: 19, margin: '28px 0 12px' }}>
            {viewLang === 'bn' ? 'আরও খবর' : 'More news'}
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {related.map((r, i) => (
              <LinkButton key={r.slug} to={newsPath(r.slug)} variant={i === 0 ? 'primary' : 'outline'}>
                {viewLang === 'bn' ? r.headlineBn : r.headlineEn}
              </LinkButton>
            ))}
          </div>
        </>
      ) : null}
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 24 }}>
        <LinkButton to={NEWS_HUB_PATH} variant="outline">
          {viewLang === 'bn' ? '← সব খবর' : '← All news'}
        </LinkButton>{' '}
        {viewLang === 'bn' ? 'কোনো ভুল দেখলে ' : 'If you spot an error, '}
        <Link to="/support">{viewLang === 'bn' ? 'সাপোর্টে জানান' : 'tell us via support'}</Link>
        {viewLang === 'bn' ? '।' : '.'}
      </p>
    </PageShell>
  );
}
