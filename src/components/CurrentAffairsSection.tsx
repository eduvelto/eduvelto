// Eduvelto — Daily Current Affairs section (22 Dec 2026, Lane D).
//
// Standalone component: mounted on the News hub now; the coordinator
// can mount it on the homepage later without touching hero/class/
// exam files. Data is the slim static list in
// src/lib/currentAffairs.ts (verbatim copies of verified news items,
// drift-guarded by test) — this component never imports the full
// news bank, so the homepage bundle stays slim.
//
// Freshness honesty: the heading always shows the list's real date.
// On the day itself it reads as today's update; if the daily update
// was missed it says so plainly instead of relabelling old items as
// today's. No displayed counts (owner no-numbers rule).

import { Link } from './LangLink';
import { Card, Chip } from './ui';
import PdfDownloadButton from './PdfDownloadButton';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CURRENT_AFFAIRS_DATE,
  currentAffairsByEdition,
  currentAffairsFreshness,
  type CurrentAffairsEdition,
} from '../lib/currentAffairs';
import { dhakaDayKey } from '../lib/dhakaDate';
import { currentAffairsPdfText, pdfFileName } from '../lib/pagePdfText';

function formatListDate(iso: string, lang: 'bn' | 'en'): string {
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Dhaka',
  }).format(new Date(`${iso}T00:00:00+06:00`));
}

export default function CurrentAffairsSection({
  hideSummaries = false,
  edition = 'all',
}: {
  hideSummaries?: boolean;
  /** News-hub edition filter (23 Dec 2026 separation); the homepage
   * keeps the default full daily list. */
  edition?: CurrentAffairsEdition | 'all';
} = {}) {
  const items = currentAffairsByEdition(edition);
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const freshness = currentAffairsFreshness(dhakaDayKey(Date.now()));
  const dateLabel = formatListDate(CURRENT_AFFAIRS_DATE, bn ? 'bn' : 'en');
  if (items.length === 0) return null;

  return (
    <section aria-label={bn ? 'প্রতিদিনের সাম্প্রতিক তথ্য' : 'Daily Current Affairs'}>
      <Card style={{ marginBottom: 20 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 6,
          }}
        >
          <h2 style={{ fontSize: 20, margin: 0, color: 'var(--heading)' }}>
            {bn ? 'প্রতিদিনের সাম্প্রতিক তথ্য' : 'Daily Current Affairs'}
          </h2>
          <PdfDownloadButton
            title={bn ? `প্রতিদিনের সাম্প্রতিক তথ্য — ${dateLabel}` : `Daily Current Affairs — ${dateLabel}`}
            fileName={pdfFileName(`eduvelto-current-affairs-${CURRENT_AFFAIRS_DATE}`)}
            getText={() =>
              currentAffairsPdfText({
                dateLabel,
                items,
                lang: bn ? 'bn' : 'en',
              })
            }
          />
        </div>
        <p style={{ margin: '0 0 14px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
          {freshness === 'today'
            ? bn
              ? `আজকের হালনাগাদ — ${dateLabel}। প্রতিটি তথ্যের সঙ্গে উৎস ও উৎস দেখার তারিখ দেওয়া আছে; বিস্তারিত পড়তে শিরোনামে ক্লিক করুন।`
              : `Today's update — ${dateLabel}. Every item carries its source and source-checked date; click a headline for the full story.`
            : bn
              ? `সর্বশেষ হালনাগাদ — ${dateLabel}। আজকের তথ্য এখনো যোগ হয়নি; নিচের তালিকাটি ওই তারিখের উৎসসহ তথ্য। প্রতিটি তথ্যের সঙ্গে উৎস ও উৎস দেখার তারিখ দেওয়া আছে।`
              : `Latest update — ${dateLabel}. Today's update has not been added yet; the list below is the verified information from that date. Every item carries its source and source-checked date.`}
        </p>
        <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 14 }}>
          {items.map((item) => (
            <li key={item.slug} style={{ fontSize: 15, lineHeight: 1.7 }}>
              <span style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <strong>
                  <Link to={`/news/${item.slug}`}>{bn ? item.headlineBn : item.headlineEn}</Link>
                </strong>
                <Chip tone="gold">{bn ? item.categoryBn : item.categoryEn}</Chip>
              </span>
              {hideSummaries ? null : (
                <span style={{ display: 'block', color: 'var(--muted)', fontSize: 14, marginTop: 2 }}>
                  {bn ? item.summaryBn : item.summaryEn}
                </span>
              )}
              <span style={{ display: 'block', color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>
                {bn ? 'উৎস: ' : 'Source: '}
                <a href={item.sourceUrl} target="_blank" rel="noreferrer">
                  {bn ? item.sourceNameBn : item.sourceNameEn}
                </a>
                {' · '}
                {bn
                  ? `উৎস দেখা: ${formatListDate(item.verifiedDate, 'bn')}`
                  : `Source checked: ${formatListDate(item.verifiedDate, 'en')}`}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
