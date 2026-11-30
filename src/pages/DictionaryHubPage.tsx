// Eduvelto — World Dictionary hub (Master Spec, 30 Nov 2026).
//
// Route (see dictionary-world/INTEGRATION-NOTE.md): /:lang/dictionary
// — this hub is designed for that route. It SUBSUMES B2's
// DictionaryIndexPage: the same letter-browse list lives here, built
// from the COMPACT search index instead of the full word data, plus
// the 12-tab shell, the fuzzy/inflected/Bangla search, no-result
// guidance and Word of the Day. B2's index page stays in the repo
// untouched (and its tests keep passing) as the fallback; the
// integrator wires /dictionary to this hub.
//
// SEARCH BUDGET: this page statically imports ONLY the compact search
// index (search-index.json, ~70 KB). Full entries are loaded per word
// via loadWorldEntry() (dynamic import) and only for the Word of the
// Day card — search results link to B2's word pages, so a search never
// loads the full 1,000-word data.
//
// HONESTY: 1,000 words, AI-drafted and unreviewed except the verified
// batch (see dictionaryWorld.ts). The hub says so plainly.

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { useLanguage } from '../i18n/LanguageContext';
import { langUrl } from '../lib/langRouting';
import { dictionaryWordPath } from '../lib/dictionaryPaths';
import SEARCH_INDEX from '../lib/dictionary/search-index.json';
import {
  noResultGuidance,
  searchDictionaryIndex,
  type SearchIndexEntry,
} from '../lib/dictionarySearch';
import { loadWorldEntry } from '../lib/dictionaryEntryLoader';
import { wordOfDayIndexForDate } from '../lib/dictionaryWordOfDay';
import {
  DICTIONARY_SEED_COUNT,
  VERIFIED_BATCH_01_COUNT,
  type WorldDictionaryEntry,
} from '../lib/dictionaryWorld';
import { DictionaryTabLegend, DictionaryTabs } from '../components/dictionary/DictionaryTabs';
import { EntryCard } from '../components/dictionary/EntryCard';
import { NoResultCard } from '../components/dictionary/NoResultCard';
import {
  dictButtonPrimaryStyle,
  dictCardStyle,
  dictHeroStyle,
  dictInputStyle,
} from '../components/dictionary/dictionaryStyles';
import { loadWordHistory, recordHistoryEntry, saveWordHistory } from '../lib/dictionaryHistory';

const INDEX = SEARCH_INDEX as unknown as readonly SearchIndexEntry[];

export default function DictionaryHubPage() {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [wotd, setWotd] = useState<WorldDictionaryEntry | null>(null);

  const q = query.trim();
  const results = useMemo(
    () => (q === '' ? [] : searchDictionaryIndex(q, INDEX, { limit: 24 })),
    [q],
  );
  const guidance = useMemo(
    () => (q !== '' && results.length === 0 ? noResultGuidance(q, INDEX) : null),
    [q, results.length],
  );

  useEffect(() => {
    let alive = true;
    const idx = wordOfDayIndexForDate(new Date(), INDEX.length);
    loadWorldEntry(INDEX[idx].w).then((entry) => {
      if (alive && entry) setWotd(entry);
    });
    return () => {
      alive = false;
    };
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, SearchIndexEntry[]>();
    for (const entry of INDEX) {
      const letter = entry.w.charAt(0).toUpperCase();
      const list = map.get(letter) ?? [];
      list.push(entry);
      map.set(letter, list);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, []);

  function recordLookup(word: string): void {
    saveWordHistory(recordHistoryEntry(loadWordHistory(), word));
  }

  return (
    <PageShell
      titleBn="ওয়ার্ল্ড ডিকশনারি — ইংরেজি–বাংলা অভিধান"
      titleEn="World Dictionary — English–Bangla Dictionary"
      wide
    >
      <Breadcrumb items={[{ label: lang === 'bn' ? 'অভিধান' : 'Dictionary' }]} />
      <DictionaryTabs active="dictionary" />
      <DictionaryTabLegend />

      <div style={dictHeroStyle}>
        <h2 style={{ fontSize: 22, margin: '0 0 6px' }}>
          {t({ bn: 'শব্দ খুঁজুন — ইংরেজি বা বাংলা', en: 'Search a word — English or Bangla' })}
        </h2>
        <p style={{ fontSize: 14, margin: '0 0 14px', opacity: 0.92 }}>
          {t({
            bn: '১০০০টি সাধারণ শব্দ। সঠিক, আংশিক, ভুল বানান, রূপান্তরিত রূপ (যেমন running → run) ও বাংলা — সবভাবে খোঁজা যায়।',
            en: '1,000 common words. Search exact, partial, misspelled, inflected (e.g. running → run) or in Bangla.',
          })}
        </p>
        <label htmlFor="dictionary-hub-query" style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 6 }}>
          {t({ bn: 'শব্দ লিখুন', en: 'Type a word' })}
        </label>
        <input
          id="dictionary-hub-query"
          style={dictInputStyle}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t({ bn: 'যেমন: book / বই / runing', en: 'e.g. book / বই / runing' })}
          autoComplete="off"
        />
      </div>

      {q !== '' && results.length > 0 ? (
        <section style={dictCardStyle} aria-label={t({ bn: 'খোঁজার ফলাফল', en: 'Search results' })}>
          <h2 style={{ fontSize: 18, margin: '0 0 10px' }}>
            {t({ bn: `ফলাফল (${results.length}টি)`, en: `Results (${results.length})` })}
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {results.map(({ entry, kind, detail }) => (
              <Link
                key={entry.w}
                to={langUrl(dictionaryWordPath(entry.w), lang)}
                onClick={() => recordLookup(entry.w)}
                style={{
                  display: 'inline-block',
                  padding: '6px 12px',
                  borderRadius: 999,
                  border: '1px solid var(--line)',
                  background: 'var(--card)',
                  fontSize: 14,
                  textDecoration: 'none',
                }}
              >
                <strong>{entry.w}</strong>
                {` — ${entry.bn}`}
                {kind === 'inflected' && detail ? (
                  <span style={{ color: 'var(--muted)' }}>{` (${t({ bn: 'মূল শব্দ', en: 'base word' })}: ${detail})`}</span>
                ) : null}
                {kind === 'fuzzy' ? (
                  <span style={{ color: 'var(--muted)' }}>{` (${t({ bn: 'আপনি কি এটা বুঝিয়েছেন?', en: 'did you mean?' })})`}</span>
                ) : null}
              </Link>
            ))}
          </div>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '12px 0 0' }}>
            {t({
              bn: 'সঠিক মিল প্রথমে, তারপর শুরুর মিল, তারপর কাছাকাছি বানান। ভুল বানানের পরামর্শ শুধু পরামর্শ — আপনার লেখা শব্দ বদলে দেওয়া হয় না।',
              en: 'Exact matches first, then prefix matches, then close spellings. A spelling suggestion is only a suggestion — your word is never silently changed.',
            })}
          </p>
        </section>
      ) : null}
      {q !== '' && results.length === 0 && guidance ? (
        <NoResultCard query={q} guidance={guidance} />
      ) : null}

      <section style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>
          {t({ bn: 'আজকের শব্দ', en: 'Word of the Day' })}
        </h2>
        {wotd ? (
          <EntryCard entry={wotd} />
        ) : (
          <p style={{ fontSize: 15 }}>{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</p>
        )}
        <p style={{ fontSize: 14 }}>
          <Link to={langUrl('/dictionary/word-of-the-day', lang)}>
            {t({ bn: 'আজকের শব্দের পাতা →', en: 'Open the Word of the Day page →' })}
          </Link>
        </p>
      </section>

      <section style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>
          {t({ bn: 'অক্ষর অনুযায়ী সব শব্দ', en: 'Browse all words by letter' })}
        </h2>
        <nav
          style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '0 0 8px' }}
          aria-label={t({ bn: 'অক্ষর অনুযায়ী', en: 'By letter' })}
        >
          {grouped.map(([letter, list]) => (
            <a
              key={letter}
              href={`#letter-${letter.toLowerCase()}`}
              style={{
                display: 'inline-block',
                minWidth: 36,
                minHeight: 36,
                lineHeight: '36px',
                textAlign: 'center',
                borderRadius: 8,
                border: '1px solid var(--line)',
                background: 'var(--card)',
                fontWeight: 600,
                fontSize: 14,
                textDecoration: 'none',
              }}
              title={`${list.length} ${t({ bn: 'টি শব্দ', en: 'words' })}`}
            >
              {letter}
            </a>
          ))}
        </nav>
        {grouped.map(([letter, list]) => (
          <section key={letter} id={`letter-${letter.toLowerCase()}`} aria-label={`${letter} (${list.length})`}>
            <h3 style={{ fontSize: 18, margin: '20px 0 10px' }}>
              {letter}
              <span style={{ fontSize: 14, color: 'var(--muted)', fontWeight: 400 }}>
                {' '}
                ({list.length} {t({ bn: 'টি শব্দ', en: 'words' })})
              </span>
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {list.map((entry) => (
                <Link
                  key={entry.w}
                  to={langUrl(dictionaryWordPath(entry.w), lang)}
                  onClick={() => recordLookup(entry.w)}
                  style={{
                    display: 'inline-block',
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: '1px solid var(--line)',
                    background: 'var(--card)',
                    fontSize: 14,
                    textDecoration: 'none',
                  }}
                >
                  <strong>{entry.w}</strong>
                  {` — ${entry.bn}`}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </section>

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>
          {t({ bn: 'এই অভিধান সম্পর্কে', en: 'About this dictionary' })}
        </h2>
        <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 8px' }}>
          {t({
            bn: `এখন এখানে ${DICTIONARY_SEED_COUNT}টি সবচেয়ে সাধারণ ইংরেজি শব্দ আছে — প্রতিটির বাংলা অর্থ, সংজ্ঞা, উদাহরণ ও উচ্চারণ। যাচাইকৃত ভুক্তি: ${VERIFIED_BATCH_01_COUNT}টি; বাকিগুলো AI-খসড়া, এখনো মানুষের যাচাই হয়নি।`,
            en: `There are ${DICTIONARY_SEED_COUNT} of the most common English words here right now — each with its Bangla meaning, definition, example and pronunciation. Verified entries: ${VERIFIED_BATCH_01_COUNT}; the rest are AI drafts, not yet human-verified.`,
          })}
        </p>
        <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 12px' }}>
          {t({
            bn: 'এটি সম্পূর্ণ অভিধান নয় — একটি বেড়ে ওঠা তালিকা। নতুন শব্দ জমা দিতে পারেন, যাচাইয়ের পর সেগুলো যোগ করা হয়।',
            en: 'This is not a complete dictionary — a growing list. You can submit new words; they are added after review.',
          })}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Link to={langUrl('/dictionary/submit', lang)} style={{ ...dictButtonPrimaryStyle, display: 'inline-block', textDecoration: 'none' }}>
            {t({ bn: 'নতুন শব্দ জমা দিন', en: 'Submit a new word' })}
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
