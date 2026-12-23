// Eduvelto — News tab, list page (2 Dec 2026).
//
// Public, static data only (src/lib/news.ts) — zero Firestore
// reads, no login. Education news ONLY (exam dates/results,
// circulars, scholarships, admission notices) — never general
// news. Every item is original Eduvelto writing with its source
// link + source-checked date. The Bangla version is translated from
// the English original and checked — the page labels it as
// machine-translated-then-checked. Route: /news under /:lang.
// No displayed counts (owner no-numbers rule, 1 Dec 2026).

import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { Card, Chip } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import {
  defaultNewsEdition,
  newsArchive,
  newsByEdition,
  newsEdition,
  newsPath,
  type NewsEdition,
} from '../lib/news';
import CurrentAffairsSection from '../components/CurrentAffairsSection';

function formatNewsDate(iso: string, lang: 'bn' | 'en'): string {
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${iso}T00:00:00`));
}

const PAGE_SIZE = 15;

type EditionFilter = NewsEdition | 'all';

export default function NewsHubPage() {
  const { lang } = useLanguage();
  // Edition separation (23 Dec 2026 audit): the Bangla hub opens
  // on the Bangladesh Edition, the English hub on World News; the
  // other edition (or all stories) is one tap away, and
  // ?edition=bangladesh|world|all deep-links a filtered view.
  const [params, setParams] = useSearchParams();
  const paramEdition = params.get('edition');
  const edition: EditionFilter =
    paramEdition === 'bangladesh' || paramEdition === 'world' || paramEdition === 'all'
      ? paramEdition
      : defaultNewsEdition(lang === 'bn' ? 'bn' : 'en');
  const items = newsByEdition(edition);
  // Slow-3G (20 Dec 2026): render the first page of cards only;
  // the rest mount on demand instead of ~95 cards at once.
  const [visible, setVisible] = useState(PAGE_SIZE);
  // Archive = the selected edition only (23 Dec 2026 separation).
  const archiveItems = newsArchive(edition, new Set(items.slice(0, visible).map((n) => n.slug)));
  return (
    <PageShell titleBn="Eduvelto News" titleEn="Eduvelto News" wide maxWidth={960}>
      <Breadcrumb items={[{ label: lang === 'bn' ? 'Eduvelto News' : 'Eduvelto News' }]} />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'শিক্ষার খবর প্রতিদিন — বাংলাদেশ ও বিশ্বের বিশ্ববিদ্যালয়ের ভর্তি, বৃত্তি, পরীক্ষার তারিখ ও ফল। প্রতিটি খবর Eduvelto-র নিজের লেখা, সঙ্গে আছে উৎসের লিংক ও উৎস দেখার তারিখ।'
          : 'Daily education news — university admissions and scholarships from Bangladesh and around the world, plus exam dates and results. Every story is written originally by Eduvelto, with its source link and source-checked date.'}
      </p>
      {lang === 'bn' ? (
        <p style={{ color: 'var(--muted)', margin: '0 0 20px', fontSize: 13, lineHeight: 1.7 }}>
          বাংলা সংস্করণ: ইংরেজি মূল লেখা থেকে যন্ত্র-অনুবাদ করে যাচাই করা হয়েছে।
        </p>
      ) : null}
      {/* Daily Current Affairs (22 Dec 2026, Lane D): dated bullet
          list from src/lib/currentAffairs.ts, above the full feed. */}
      {/* hideSummaries: the same items appear with summaries in the
          full list below — rendering them here too duplicated the
          summary text on one page (AdSense lane G, 22 Dec 2026). */}
      <nav
        aria-label={lang === 'bn' ? 'সংবাদ সংস্করণ' : 'News editions'}
        style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '0 0 20px' }}
      >
        {(
          [
            { id: 'bangladesh', bn: 'বাংলাদেশ সংস্করণ', en: 'Bangladesh Edition' },
            { id: 'world', bn: 'বিশ্ব সংবাদ', en: 'World News' },
            { id: 'all', bn: 'সব খবর', en: 'All stories' },
          ] as { id: EditionFilter; bn: string; en: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-news-edition={tab.id}
            aria-pressed={edition === tab.id}
            onClick={() => {
              setParams(tab.id === defaultNewsEdition(lang === 'bn' ? 'bn' : 'en') ? {} : { edition: tab.id });
              setVisible(PAGE_SIZE);
            }}
            style={{
              minHeight: 44,
              padding: '8px 16px',
              borderRadius: 999,
              cursor: 'pointer',
              fontWeight: 700,
              border: '1px solid var(--line)',
              background: edition === tab.id ? '#0a3d2c' : 'transparent',
              color: edition === tab.id ? '#fff' : 'inherit',
            }}
          >
            {lang === 'bn' ? tab.bn : tab.en}
          </button>
        ))}
      </nav>
      <CurrentAffairsSection hideSummaries edition={edition} />
      <div style={{ display: 'grid', gap: 12 }}>
        {items.slice(0, visible).map((n) => (
          <Card key={n.slug}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
                <Link to={newsPath(n.slug)}>{lang === 'bn' ? n.headlineBn : n.headlineEn}</Link>
              </span>
              <Chip tone="gold">{lang === 'bn' ? n.categoryBn : n.categoryEn}</Chip>
              <Chip>
                {newsEdition(n) === 'world'
                  ? lang === 'bn' ? 'বিশ্ব সংবাদ' : 'World News'
                  : lang === 'bn' ? 'বাংলাদেশ সংস্করণ' : 'Bangladesh Edition'}
              </Chip>
            </div>
            <p style={{ margin: '0 0 8px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
              {lang === 'bn' ? n.summaryBn : n.summaryEn}
            </p>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13 }}>
              {formatNewsDate(n.date, lang === 'bn' ? 'bn' : 'en')}
              {' · '}
              {lang === 'bn' ? 'উৎস: ' : 'Source: '}
              <a href={n.sourceUrl} target="_blank" rel="noreferrer">
                {lang === 'bn' ? n.sourceNameBn : n.sourceNameEn}
              </a>
              {' · '}
              {lang === 'bn' ? `উৎস দেখা: ${n.verifiedDate}` : `Source checked: ${n.verifiedDate}`}
            </p>
          </Card>
        ))}
      </div>
      {items.length === 0 ? (
        <p style={{ fontSize: 15, lineHeight: 1.7, marginTop: 20 }}>
          {lang === 'bn' ? 'এই মুহূর্তে কোনো খবর নেই। পরে আবার দেখুন।' : 'No stories right now. Please check back later.'}{' '}
          <button type="button" onClick={() => window.location.reload()} style={{ minHeight: 44, padding: '8px 16px', cursor: 'pointer' }}>
            {lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Retry'}
          </button>
        </p>
      ) : null}
      {visible < items.length ? (
        <button
          type="button"
          onClick={() => setVisible((v) => v + PAGE_SIZE)}
          style={{ minHeight: 44, marginTop: 16, padding: '10px 20px', cursor: 'pointer' }}
        >
          {lang === 'bn' ? 'আরও খবর দেখুন' : 'Show more stories'}
        </button>
      ) : null}
      {/* SEO internal-links audit (22 Dec 2026): only the first
          PAGE_SIZE cards are in the prerendered HTML, so every older
          sitemap article was reachable only after a JS button click.
          This compact archive links every remaining article of the
          SELECTED edition (headline + date only, no summary
          duplication); the other edition's archive lives under its
          own tab (23 Dec 2026 edition separation). */}
      {archiveItems.length > 0 ? (
        <nav
          aria-label={lang === 'bn' ? 'আগের সব খবর' : 'All earlier stories'}
          style={{ marginTop: 28 }}
        >
          <h2 style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 8px' }}>
            {lang === 'bn' ? 'আগের সব খবর' : 'All earlier stories'}
          </h2>
          <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 2, fontSize: 15 }}>
            {archiveItems.map((n) => (
              <li key={n.slug}>
                <Link to={newsPath(n.slug)}>{lang === 'bn' ? n.headlineBn : n.headlineEn}</Link>
                {' · '}
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>
                  {formatNewsDate(n.date, lang === 'bn' ? 'bn' : 'en')}
                  {' · '}
                  {newsEdition(n) === 'world'
                    ? lang === 'bn' ? 'বিশ্ব সংবাদ' : 'World News'
                    : lang === 'bn' ? 'বাংলাদেশ সংস্করণ' : 'Bangladesh Edition'}
                </span>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 20 }}>
        {lang === 'bn'
          ? 'কোনো খবরে ভুল দেখলে বা নতুন খবরের পরামর্শ থাকলে '
          : 'If you spot an error in a story or have a news tip, '}
        <Link to="/support">{lang === 'bn' ? 'সাপোর্টে জানান' : 'tell us via support'}</Link>
        {lang === 'bn' ? '।' : '.'}
      </p>
    </PageShell>
  );
}
