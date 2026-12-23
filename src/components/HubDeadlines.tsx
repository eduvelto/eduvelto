// Eduvelto — "closing soon" deadline strip for the Jobs and
// Admissions hubs (23 Dec 2026, Worker 3 audit fix).
//
// Static data (lib/jobAdmissionDeadlines) so the deadlines are in
// the prerendered hub HTML — visible to crawlers and on first
// paint, unlike the Firestore-backed circulars list. Past dates
// auto-hide at render; when nothing is upcoming the strip renders
// nothing rather than an empty promise. Every row carries its
// source link and the date Eduvelto verified it, and links to the
// full news story. Bangla first: these are Bangladesh deadlines.

import { Link } from './LangLink';
import { Card } from './ui';
import { useLanguage } from '../i18n/LanguageContext';
import { formatDhakaDate } from '../lib/dhakaDate';
import {
  hubDeadlineMillis,
  upcomingHubDeadlines,
  type DeadlineHub,
} from '../lib/jobAdmissionDeadlines';

export default function HubDeadlines({ hub }: { hub: DeadlineHub }) {
  const { t, lang } = useLanguage();
  const items = upcomingHubDeadlines(hub);
  if (items.length === 0) return null;
  return (
    <section
      aria-label={t({ bn: 'কাছের শেষ তারিখ', en: 'Upcoming deadlines' })}
      style={{ margin: '0 0 20px' }}
    >
      <h2 className="ev-section-h2">
        {hub === 'jobs'
          ? t({ bn: 'কাছের আবেদনের শেষ তারিখ', en: 'Application deadlines coming up' })
          : t({ bn: 'কাছের ভর্তির শেষ তারিখ ও পরীক্ষা', en: 'Admission deadlines and tests coming up' })}
      </h2>
      <Card>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 14 }}>
          {items.map((d) => (
            <li
              key={`${d.newsSlug}-${d.date}-${d.labelBn}`}
              style={{ borderBottom: '1px solid var(--border)', paddingBottom: 12 }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', alignItems: 'baseline' }}>
                <strong style={{ color: 'var(--heading)', fontSize: 15 }}>
                  {formatDhakaDate(hubDeadlineMillis(d), lang, false)}
                </strong>
                <span style={{ fontSize: 15, lineHeight: 1.7 }}>
                  {t({ bn: d.labelBn, en: d.labelEn })}
                </span>
              </div>
              {d.noteBn ? (
                <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                  {t({ bn: d.noteBn, en: d.noteEn ?? d.noteBn })}
                </p>
              ) : null}
              <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 13, lineHeight: 1.7 }}>
                {t({ bn: 'উৎস: ', en: 'Source: ' })}
                <a href={d.sourceUrl} target="_blank" rel="noreferrer" style={{ fontWeight: 600 }}>
                  {t({ bn: d.sourceNameBn, en: d.sourceNameEn })}
                </a>
                {' · '}
                {t({
                  bn: `যাচাই: ${formatDhakaDate(Date.parse(`${d.verifiedDate}T12:00:00+06:00`), 'bn', false)}`,
                  en: `Checked: ${formatDhakaDate(Date.parse(`${d.verifiedDate}T12:00:00+06:00`), 'en', false)}`,
                })}
                {' · '}
                <Link to={`/news/${d.newsSlug}`} style={{ fontWeight: 600 }}>
                  {t({ bn: 'বিস্তারিত খবর', en: 'Full story' })}
                </Link>
                {d.recheck
                  ? t({
                      bn: ' · আবেদনের আগে অফিসিয়াল বিজ্ঞপ্তি মিলিয়ে নিন।',
                      en: ' · Check the official circular before applying.',
                    })
                  : null}
              </p>
            </li>
          ))}
        </ul>
        <p style={{ margin: '12px 0 0', color: 'var(--muted)', fontSize: 13, lineHeight: 1.7 }}>
          {hub === 'jobs'
            ? t({
                bn: 'তারিখ বদলাতে পারে — আবেদনের আগে সংশ্লিষ্ট প্রতিষ্ঠানের অফিসিয়াল বিজ্ঞপ্তি দেখে নিন। আরও বিজ্ঞপ্তি: ',
                en: 'Dates can change — check the organisation’s official circular before applying. More circulars: ',
              })
            : t({
                bn: 'তারিখ বদলাতে পারে — আবেদনের আগে সংশ্লিষ্ট প্রতিষ্ঠানের অফিসিয়াল বিজ্ঞপ্তি দেখে নিন। আরও ভর্তির খবর: ',
                en: 'Dates can change — check the institution’s official circular before applying. More admission news: ',
              })}
          {hub === 'jobs' ? (
            <Link to="/jobs/circulars" style={{ fontWeight: 600 }}>
              {t({ bn: 'চাকরির বিজ্ঞপ্তি ও নোটিশ', en: 'Job circulars & notices' })}
            </Link>
          ) : (
            <Link to="/news" style={{ fontWeight: 600 }}>
              {t({ bn: 'ভর্তি ও শিক্ষার খবর', en: 'Admission and education news' })}
            </Link>
          )}
        </p>
      </Card>
    </section>
  );
}
