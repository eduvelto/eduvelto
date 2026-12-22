// Eduvelto — World Dictionary hub, redesigned (owner brief + mockup, 30 Nov 2026).
//
// Layout (brief §3, §6): hero with the search front and centre, 12-tab
// bar, then a 3-column grid — categories sidebar (17), centre word
// card with the mockup's five tabs, right learning rail (6 cards) —
// then A–Z letter browse (ONE letter at a time, paginated —
// AdSense fix 22 Dec 2026: rendering 24 chips × every letter put
// ~585 thin word-page links on the hub; now a letter is chosen
// first and its list pages in 24 at a time, search stays primary),
// how-to-use, about, bottom strip. Mobile is
// one column: hero/search, tabs, categories (horizontal scroll), word
// card, learning cards, browse.
//
// HONESTY (binding): no displayed word/verified totals (owner
// no-numbers rule, 1 Dec 2026). Entries are labelled verified or
// unreviewed (human verification in progress). The default word
// card shows verified 'time' (never 'knowledge' — unreviewed).
// Only live and starter categories are listed — unbuilt dictionaries
// are not displayed (AdSense fix, 1 Dec 2026).
// There is no most-searched/trending data — the rail shows verified
// words and the user's own history instead, labelled as such. CEFR
// CEFR levels exist where two independent wordlists agree (Step 2,
// 1 Dec 2026 — Oxford 5000 + CEFR-J 1.5 + Octanove C1/C2, Oxford
// precedence on conflict); the rest show no level.
// No syllables, no UK/US audio, no second meanings — those fields
// do not exist in the data and are omitted, never invented.
//
// SEARCH: the existing architecture (searchDictionaryIndex over the
// compact 70 KB index) is kept — the full 1,000-word data is never
// loaded at once. Enter/Search on an exact match opens the word page.

import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { useLanguage } from '../i18n/LanguageContext';
import { langUrl } from '../lib/langRouting';
import { dictionaryNeighbours, dictionaryWordPath } from '../lib/dictionary';
import SEARCH_INDEX from '../lib/dictionary/search-index.json';
import {
  noResultGuidance,
  searchDictionaryIndex,
  type SearchIndexEntry,
} from '../lib/dictionarySearch';
import { loadWorldEntry } from '../lib/dictionaryEntryLoader';
import { verifiedWordOfDayForDate } from '../lib/dictionaryWordOfDay';
import {
  type WorldDictionaryEntry,
} from '../lib/dictionaryWorld';
import {
  CEFR_LEVELS,
  CEFR_LEVEL_COUNTS,
  CEFR_RECORD_COUNT,
  CEFR_WORDS_BY_LEVEL,
  type CefrLevel,
} from '../lib/dictionaryCefr';
import { DictionaryTabs, DictionaryTabLegend } from '../components/dictionary/DictionaryTabs';
import { DictionaryWordCard, type RelatedWord } from '../components/dictionary/DictionaryWordCard';
import { DictionaryRightRail } from '../components/dictionary/DictionaryRightRail';
import { NoResultCard } from '../components/dictionary/NoResultCard';
import { loadWordHistory, recordHistoryEntry, saveWordHistory } from '../lib/dictionaryHistory';
import '../components/dictionary/dictionary-redesign.css';

const INDEX = SEARCH_INDEX as unknown as readonly SearchIndexEntry[];

/** The live/starter sidebar categories. Unbuilt dictionaries are
 *  not listed (AdSense fix, 1 Dec 2026) — no coming-soon chips. */
const CATEGORIES: { to: string; bn: string; en: string; icon: string; status: 'live' | 'starter' }[] = [
  { to: '/dictionary', bn: 'ইংরেজি থেকে বাংলা', en: 'English to Bangla', icon: '🔤', status: 'live' },
  { to: '/dictionary/translator', bn: 'বাংলা থেকে ইংরেজি', en: 'Bangla to English', icon: '🌐', status: 'live' },
  { to: '/dictionary/academic-dictionary', bn: 'একাডেমিক অভিধান', en: 'Academic Dictionary', icon: '🎓', status: 'starter' },
  { to: '/dictionary/idioms', bn: 'বাগধারা ও বাক্যাংশ', en: 'Idioms & Phrases', icon: '💬', status: 'starter' },
  { to: '/dictionary/synonyms', bn: 'সমার্থক ও বিপরীত শব্দ', en: 'Synonyms & Antonyms', icon: '🔄', status: 'starter' },
  { to: '/dictionary/word-of-the-day', bn: 'আজকের শব্দ', en: 'Word of the Day', icon: '⭐', status: 'live' },
  { to: '/dictionary/my-history', bn: 'শব্দের ইতিহাস', en: 'Word History', icon: '🕘', status: 'live' },
  { to: '/dictionary/explorer', bn: 'শব্দ এক্সপ্লোরার', en: 'Word Explorer', icon: '🔍', status: 'live' },
  { to: '/dictionary/my-vocabulary', bn: 'আমার শব্দভাণ্ডার', en: 'My Vocabulary', icon: '📝', status: 'live' },
  { to: '/dictionary/submit-word', bn: 'নতুন শব্দ জমা দিন', en: 'Submit Missing Word', icon: '➕', status: 'live' },
];

/** Verified words offered as honest "try these" suggestions — there
 *  is no most-searched data, so nothing here claims popularity. */
const TRY_WORDS = ['time', 'people', 'work', 'know', 'day', 'year'];

const LETTER_PAGE_SIZE = 24;

/** CEFR filter for the A–Z browse list ('none' = no level recorded). */
type CefrFilter = 'all' | CefrLevel | 'none';

export default function DictionaryHubPage() {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [recentWords] = useState<string[]>(() =>
    loadWordHistory().slice(0, 8).map((h) => h.word),
  );

  // ?q= deep link: reflect the query in the URL (shareable) and
  // follow external ?q changes (back/forward, pasted links).
  useEffect(() => {
    const param = searchParams.get('q') ?? '';
    setQuery((prev) => (prev.trim() === param ? prev : param));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const trimmed = query.trim();
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (trimmed) next.set('q', trimmed);
          else next.delete('q');
          return next;
        },
        { replace: true },
      );
    }, 400);
    return () => window.clearTimeout(handle);
  }, [query, setSearchParams]);
  const [cefrFilter, setCefrFilter] = useState<CefrFilter>('all');
  const [defaultWord, setDefaultWord] = useState<WorldDictionaryEntry | null>(null);
  // A–Z browse shows one chosen letter at a time (see header note).
  const [selectedLetter, setSelectedLetter] = useState<string>('A');
  const [browseVisible, setBrowseVisible] = useState<number>(LETTER_PAGE_SIZE);
  const resultsRef = useRef<HTMLDivElement | null>(null);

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
    loadWorldEntry('time').then((entry) => {
      if (alive && entry) setDefaultWord(entry);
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

  /** Words that carry any CEFR level (for the 'no level' filter). */
  const levelledWords = useMemo(
    () => new Set([...CEFR_WORDS_BY_LEVEL.values()].flatMap((s) => [...s])),
    [],
  );

  /** A–Z browse list with the CEFR filter applied (empty letters dropped). */
  const filteredGrouped = useMemo(() => {
    if (cefrFilter === 'all') return grouped;
    const out: [string, SearchIndexEntry[]][] = [];
    for (const [letter, list] of grouped) {
      const kept =
        cefrFilter === 'none'
          ? list.filter((e) => !levelledWords.has(e.w.toLowerCase()))
          : list.filter((e) => CEFR_WORDS_BY_LEVEL.get(cefrFilter)?.has(e.w.toLowerCase()));
      if (kept.length > 0) out.push([letter, kept]);
    }
    return out;
  }, [grouped, cefrFilter, levelledWords]);

  const defaultRelated: RelatedWord[] = useMemo(() => {
    const { prev, next } = dictionaryNeighbours('time');
    const sameLetter = INDEX.filter((e) => e.w.startsWith('t') && e.w !== 'time')
      .slice(0, 6)
      .map((e) => ({ w: e.w, bn: e.bn }));
    const out: RelatedWord[] = [];
    if (prev) out.push({ w: prev.w, bn: prev.bn });
    if (next) out.push({ w: next.w, bn: next.bn });
    for (const w of sameLetter) {
      if (!out.some((o) => o.w === w.w)) out.push(w);
    }
    return out.slice(0, 8);
  }, []);

  function recordLookup(word: string): void {
    saveWordHistory(recordHistoryEntry(loadWordHistory(), word));
  }

  function submitSearch(e: React.FormEvent): void {
    e.preventDefault();
    if (q === '') return;
    const exact = results.find((r) => r.kind === 'exact' || r.entry.w.toLowerCase() === q.toLowerCase());
    if (exact) {
      recordLookup(exact.entry.w);
      navigate(langUrl(dictionaryWordPath(exact.entry.w), lang));
      return;
    }
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function selectLetter(letter: string): void {
    setSelectedLetter(letter);
    setBrowseVisible(LETTER_PAGE_SIZE);
  }

  function selectCefrFilter(filter: CefrFilter): void {
    setCefrFilter(filter);
    setBrowseVisible(LETTER_PAGE_SIZE);
  }

  // The chosen letter under the current CEFR filter; if the filter
  // emptied that letter, fall back to the first letter that remains.
  const activeLetterEntry =
    filteredGrouped.find(([letter]) => letter === selectedLetter) ?? filteredGrouped[0];
  const activeLetter = activeLetterEntry?.[0] ?? null;
  const activeList = activeLetterEntry?.[1] ?? [];
  const activeLetterIndex = activeLetter
    ? filteredGrouped.findIndex(([letter]) => letter === activeLetter)
    : -1;
  const prevLetter = activeLetterIndex > 0 ? filteredGrouped[activeLetterIndex - 1][0] : null;
  const nextLetter =
    activeLetterIndex >= 0 && activeLetterIndex < filteredGrouped.length - 1
      ? filteredGrouped[activeLetterIndex + 1][0]
      : null;

  return (
    <PageShell
      titleBn="বিশ্ব অভিধান — ইংরেজি, বাংলা ও বহুভাষিক শব্দের সমৃদ্ধ ভান্ডার"
      titleEn="Eduvelto World Dictionary — Discover Words. Understand Meanings. Improve Your Language."
      wide
      hideTitle
      maxWidth={1240}
    >
      <div className="ev-dict">
        <Breadcrumb items={[{ label: lang === 'bn' ? 'অভিধান' : 'Dictionary' }]} />

        <section className="ev-dict-hero" aria-label={t({ bn: 'বিশ্ব অভিধান', en: 'World Dictionary' })}>
          <div>
            <p className="ev-dict-hero-eyebrow">Eduvelto World Dictionary</p>
            <h1>
              Eduvelto <span className="ev-dict-hero-gold">Dictionary</span>
            </h1>
            <p className="ev-dict-hero-tagline">
              {lang === 'bn'
                ? 'বিশ্ব অভিধান — ইংরেজি, বাংলা ও বহুভাষিক শব্দের সমৃদ্ধ ভান্ডার।'
                : 'Discover Words. Understand Meanings. Improve Your Language.'}
            </p>
            <p className="ev-dict-hero-sub">
              {lang === 'bn'
                ? 'Discover Words. Understand Meanings. Improve Your Language.'
                : 'Search • Learn • Improve — Bangla meanings, examples and pronunciation for English words.'}
            </p>
            <ul className="ev-dict-hero-badges" aria-label={t({ bn: 'বৈশিষ্ট্য', en: 'Features' })}>
              <li>{t({ bn: 'ইংরেজি ↔ বাংলা', en: 'English ↔ Bangla' })}</li>
              <li>{t({ bn: 'বিস্তারিত অর্থ', en: 'Detailed Meanings' })}</li>
              <li>{t({ bn: 'উচ্চারণ', en: 'Pronunciation' })}</li>
              <li>{t({ bn: 'উদাহরণ ও আরও অনেক কিছু', en: 'Examples & More' })}</li>
            </ul>
            <form className="ev-dict-hero-search" role="search" aria-label={t({ bn: 'অভিধানে খুঁজুন', en: 'Dictionary search' })} onSubmit={submitSearch}>
              <label htmlFor="dictionary-hub-query" className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
                {t({ bn: 'শব্দ খুঁজুন', en: 'Search for a word' })}
              </label>
              <input
                id="dictionary-hub-query"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t({
                  bn: 'ইংরেজি, বাংলা অথবা অন্য ভাষায় যেকোনো শব্দ খুঁজুন...',
                  en: 'Search any word in English, Bangla or other languages...',
                })}
                autoComplete="off"
              />
              <button type="submit">{t({ bn: 'খুঁজুন', en: 'Search' })}</button>
            </form>
            <p className="ev-dict-note" style={{ color: '#cfe0d4' }}>
              {t({
                bn: 'এখন ইংরেজি ↔ বাংলা চালু।',
                en: 'English ↔ Bangla is live now.',
              })}
            </p>
            <ul className="ev-dict-hero-quick">
              <li><Link to={langUrl('/dictionary', lang)}>{t({ bn: 'ইংরেজি থেকে বাংলা', en: 'English to Bangla' })}</Link></li>
              <li><Link to={langUrl('/dictionary/translator', lang)}>{t({ bn: 'বাংলা থেকে ইংরেজি', en: 'Bangla to English' })}</Link></li>
              <li><a href="#browse-all">{t({ bn: 'সব শব্দ দেখুন', en: 'Browse All Words' })}</a></li>
            </ul>
            <p className="ev-dict-note" style={{ color: '#cfe0d4', marginTop: 14 }}>
              {t({ bn: 'শব্দ দিয়ে শুরু করুন: ', en: 'Start with a word: ' })}
              {TRY_WORDS.map((w, i) => (
                <span key={w}>
                  {i > 0 ? ' · ' : ''}
                  <Link to={langUrl(dictionaryWordPath(w), lang)} style={{ color: '#ffffff', fontWeight: 700 }}>
                    {w}
                  </Link>
                </span>
              ))}
            </p>
            {recentWords.length > 0 && (
              <p className="ev-dict-note" style={{ color: '#cfe0d4', marginTop: 8 }}>
                {t({ bn: 'সাম্প্রতিক খোঁজ: ', en: 'Recent lookups: ' })}
                {recentWords.map((w, i) => (
                  <span key={w}>
                    {i > 0 ? ' · ' : ''}
                    <Link to={langUrl(dictionaryWordPath(w), lang)} style={{ color: '#ffffff', fontWeight: 700 }}>
                      {w}
                    </Link>
                  </span>
                ))}
              </p>
            )}
          </div>
          {/* Responsive WebP (19 Dec 2026, checklist P5): the 2240px
              481KB JPEG was eager-loaded for a ~500px column. WebP
              variants are 21-60KB; JPEG stays the fallback src. */}
          <picture style={{ display: 'contents' }}>
            <source
              type="image/webp"
              srcSet="/dictionary-hero-640.webp 640w, /dictionary-hero-960.webp 960w, /dictionary-hero-1280.webp 1280w"
              sizes="(max-width: 768px) 100vw, 500px"
            />
            <img
              className="ev-dict-hero-img"
              src="/dictionary-hero.jpg"
              width={2240}
              height={1120}
              alt={t({
                bn: 'অভিধানের বই, গ্লোব ও পেন্সিল — Eduvelto অভিধানের চিত্র',
                en: 'Dictionary books, a globe and pencils — an illustration for the Eduvelto dictionary',
              })}
              loading="eager"
              decoding="async"
            />
          </picture>
        </section>

        <DictionaryTabs active="dictionary" />
        <DictionaryTabLegend />

        {/* Word of the Day + starter words (13 Dec 2026, Gemini
            vXPU): today's word is the same deterministic pick as
            /dictionary/word-of-the-day. Starter words are labelled
            honestly — there is no popularity data, so nothing here
            claims these are most-searched. No verification badge. */}
        <section className="ev-dict-card" aria-label={t({ bn: 'আজকের শব্দ', en: 'Word of the Day' })} style={{ marginBottom: 16 }}>
          <h2 style={{ marginTop: 0 }}>⭐ {t({ bn: 'আজকের শব্দ', en: 'Word of the Day' })}</h2>
          <p style={{ fontSize: 16, margin: '0 0 10px' }}>
            <Link to={langUrl('/dictionary/word-of-the-day', lang)} style={{ fontWeight: 800, fontSize: 20 }}>
              {verifiedWordOfDayForDate(new Date())}
            </Link>
            {' — '}
            {t({ bn: 'অর্থ, উদাহরণ ও উচ্চারণ দেখুন।', en: 'See its meaning, example and pronunciation.' })}
          </p>
          <p className="ev-dict-note" style={{ margin: 0 }}>
            {t({ bn: 'শুরু করার শব্দ: ', en: 'Words to start with: ' })}
            {TRY_WORDS.map((w, i) => (
              <span key={w}>
                {i > 0 ? ' · ' : ''}
                <Link to={langUrl(dictionaryWordPath(w), lang)} style={{ fontWeight: 700 }}>{w}</Link>
              </span>
            ))}
          </p>
        </section>

        <div className="ev-dict-layout">
          <aside className="ev-dict-side" aria-label={t({ bn: 'অভিধানের বিভাগ', en: 'Dictionary categories' })}>
            <section className="ev-dict-card">
              <div className="ev-dict-card-head">
                <h2>{t({ bn: 'অভিধানের বিভাগ', en: 'Dictionary Categories' })}</h2>
              </div>
              <ul className="ev-dict-cat-list">
                {CATEGORIES.map((cat) => (
                  <li key={`${cat.to}-${cat.bn}`}>
                    <Link to={langUrl(cat.to, lang)}>
                      <span className="ev-dict-cat-icon" aria-hidden="true">{cat.icon}</span>
                      <span className="ev-dict-cat-label">
                        {lang === 'bn' ? cat.bn : cat.en}
                      </span>
                      {cat.status === 'starter' ? (
                        <span className="ev-dict-soon">{t({ bn: 'বিষয়ভিত্তিক', en: 'Themed' })}</span>
                      ) : (
                        <span className="ev-dict-live-dot" aria-hidden="true" />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </aside>

          <div className="ev-dict-center">
            <div ref={resultsRef}>
              {q !== '' && results.length > 0 ? (
                <section className="ev-dict-card" aria-label={t({ bn: 'খোঁজার ফলাফল', en: 'Search results' })}>
                  <h2>
                    {t({ bn: `ফলাফল`, en: `Results` })}
                  </h2>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {results.map(({ entry, kind, detail }) => (
                      <Link
                        key={entry.w}
                        to={langUrl(dictionaryWordPath(entry.w), lang)}
                        onClick={() => recordLookup(entry.w)}
                        className="ev-dict-result-chip"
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
                  <p className="ev-dict-note">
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
            </div>

            {q === '' ? (
              defaultWord ? (
                <DictionaryWordCard entry={defaultWord} related={defaultRelated} />
              ) : (
                <section className="ev-dict-card">
                  <p style={{ fontSize: 15, margin: 0 }}>{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</p>
                </section>
              )
            ) : null}
          </div>

          <DictionaryRightRail />
        </div>

        <section className="ev-dict-card" id="browse-all" aria-label={t({ bn: 'অক্ষর অনুযায়ী সব শব্দ', en: 'Browse all words by letter' })}>
          <h2>{t({ bn: 'অক্ষর অনুযায়ী সব শব্দ', en: 'Browse all words by letter' })}</h2>
          {CEFR_RECORD_COUNT > 0 ? (
            <div>
              <div
                role="group"
                aria-label={t({ bn: 'CEFR স্তর অনুযায়ী ছাঁকুন', en: 'Filter by CEFR level' })}
                style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '12px 0 4px' }}
              >
                <button
                  type="button"
                  className="ev-dict-btn"
                  aria-pressed={cefrFilter === 'all'}
                  onClick={() => selectCefrFilter('all')}
                >
                  {t({ bn: `সব`, en: `All` })}
                </button>
                {CEFR_LEVELS.filter((level) => CEFR_LEVEL_COUNTS[level] > 0).map((level) => (
                  <button
                    key={level}
                    type="button"
                    className="ev-dict-btn"
                    aria-pressed={cefrFilter === level}
                    onClick={() => selectCefrFilter(level)}
                  >
                    {`${level}`}
                  </button>
                ))}
                <button
                  type="button"
                  className="ev-dict-btn"
                  aria-pressed={cefrFilter === 'none'}
                  onClick={() => selectCefrFilter('none')}
                >
                  {t({
                    bn: `স্তর নেই`,
                    en: `No level`,
                  })}
                </button>
              </div>
              <p className="ev-dict-note">
                {t({
                  bn: 'CEFR স্তর শুধু সেসব শব্দে দেওয়া হয়েছে যেখানে দুটি স্বতন্ত্র তালিকা একমত হয়েছে; তালিকাগুলো না মিললে Oxford 5000-এর স্তর ব্যবহার করা হয়েছে।',
                  en: 'A CEFR level is shown only where two independent wordlists agree; where they disagree, the Oxford 5000 level is used.',
                })}
              </p>
            </div>
          ) : null}
          <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 12px' }}>
            {t({
              bn: 'নির্দিষ্ট শব্দ দরকার হলে উপরের খোঁজার বাক্সে শব্দটি লিখুন — সেটাই সবচেয়ে দ্রুত পথ। অক্ষর ধরে ঘুরে দেখতে চাইলে নিচ থেকে একটি অক্ষর বেছে নিন; সেই অক্ষরের শব্দগুলো অল্প অল্প করে দেখানো হবে, আর “আরও দেখুন” চাপলে পরের অংশ আসবে। CEFR ছাঁকনি দিয়ে নিজের স্তরের শব্দ আলাদা করা যায় — যেমন নতুন শিক্ষার্থী A1 বা A2 বেছে সহজ শব্দ থেকে শুরু করতে পারেন, আর পরীক্ষার প্রস্তুতিতে B2 বা C1 স্তরের শব্দ অনুশীলন করা যায়।',
              en: 'If you need a particular word, type it in the search box at the top — that is the fastest route. To browse by letter instead, choose one letter below; its words are shown a page at a time, and “Show more” brings in the next page. The CEFR filter narrows the list to your level — a beginner can start with A1 or A2 words, while exam preparation can focus on B2 or C1 vocabulary.',
            })}
          </p>
          <div className="ev-dict-letters" role="group" aria-label={t({ bn: 'অক্ষর অনুযায়ী', en: 'By letter' })}>
            {filteredGrouped.map(([letter]) => (
              <button
                key={letter}
                type="button"
                className="ev-dict-btn"
                style={{ minWidth: 44, padding: '8px 10px' }}
                aria-pressed={letter === activeLetter}
                onClick={() => selectLetter(letter)}
              >
                {letter}
              </button>
            ))}
          </div>
          {activeLetter ? (
            <section id={`letter-${activeLetter.toLowerCase()}`} aria-label={`${activeLetter}`}>
              <h3 style={{ fontSize: 18, margin: '20px 0 10px' }}>
                {activeLetter}
                <span style={{ fontSize: 13, fontWeight: 400, marginLeft: 12 }}>
                  {prevLetter ? (
                    <button type="button" className="ev-dict-btn" style={{ padding: '4px 10px', minHeight: 32 }} onClick={() => selectLetter(prevLetter)}>
                      {`← ${prevLetter}`}
                    </button>
                  ) : null}
                  {' '}
                  {nextLetter ? (
                    <button type="button" className="ev-dict-btn" style={{ padding: '4px 10px', minHeight: 32 }} onClick={() => selectLetter(nextLetter)}>
                      {`${nextLetter} →`}
                    </button>
                  ) : null}
                </span>
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {activeList.slice(0, browseVisible).map((entry) => (
                  <Link
                    key={entry.w}
                    to={langUrl(dictionaryWordPath(entry.w), lang)}
                    onClick={() => recordLookup(entry.w)}
                    className="ev-dict-result-chip"
                  >
                    <strong>{entry.w}</strong>
                    {` — ${entry.bn}`}
                  </Link>
                ))}
              </div>
              {activeList.length > browseVisible || browseVisible > LETTER_PAGE_SIZE ? (
                <p style={{ margin: '10px 0 0', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {activeList.length > browseVisible ? (
                    <button
                      type="button"
                      className="ev-dict-btn"
                      onClick={() => setBrowseVisible((v) => v + LETTER_PAGE_SIZE)}
                    >
                      {t({ bn: 'আরও দেখুন', en: 'Show more' })}
                    </button>
                  ) : null}
                  {browseVisible > LETTER_PAGE_SIZE ? (
                    <button
                      type="button"
                      className="ev-dict-btn"
                      onClick={() => setBrowseVisible(LETTER_PAGE_SIZE)}
                    >
                      {t({ bn: 'কম দেখান', en: 'Show fewer' })}
                    </button>
                  ) : null}
                </p>
              ) : null}
            </section>
          ) : null}
        </section>

        <section className="ev-dict-card">
          <h2>{t({ bn: 'কীভাবে ব্যবহার করবেন', en: 'How to use this dictionary' })}</h2>
          <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 8px' }}>
            {t({
              bn: 'প্রথমে উপরের বাক্সে ইংরেজি শব্দটি লিখুন, অথবা বাংলা অর্থ লিখেও খুঁজতে পারেন। লিখতে লিখতেই কাছাকাছি শব্দের তালিকা আসবে — সঠিক মিল সবার আগে, তারপর একই শুরু দিয়ে তৈরি শব্দ, আর বানান একটু ভুল হলেও কাছাকাছি বানানের পরামর্শ দেখানো হবে। উদাহরণ হিসেবে “time” লিখলে শব্দটির বাংলা অর্থ, পদের ধরন, সংজ্ঞা, উদাহরণ বাক্য ও উচ্চারণ একসঙ্গে পাবেন; “সময়” লিখলেও একই শব্দে পৌঁছানো যায়। ফলাফলের যেকোনো শব্দে চাপ দিলেই তার নিজের পৃষ্ঠা খুলবে, যেখানে অর্থের পাশাপাশি সম্পর্কিত শব্দও থাকে।',
              en: 'Start by typing an English word in the box at the top, or search by its Bangla meaning instead. Matches appear as you type — the exact word first, then words with the same beginning, and a close-spelling suggestion if your spelling is slightly off. For example, searching “time” brings up its Bangla meaning, part of speech, definition, example sentence and pronunciation together, and searching the Bangla meaning leads to the same word. Tapping any result opens that word’s own page, with related words alongside the meaning.',
            })}
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 8px' }}>
            {t({
              bn: 'শেখার জন্য শুধু অর্থ মুখস্থ না করে উদাহরণ বাক্যটি জোরে পড়ুন, তারপর নিজের জীবনের একটি বাক্যে শব্দটি ব্যবহার করুন — এতে শব্দটি অনেক দিন মনে থাকে। প্রতিদিন “আজকের শব্দ” দেখে একটি করে নতুন শব্দ শেখা যায়, আর যেসব শব্দ খুঁজেছেন সেগুলো শব্দের ইতিহাসে থেকে যায়, যাতে পরে আবার অনুশীলন করা যায়। গুরুত্বপূর্ণ শব্দ “আমার শব্দভাণ্ডার”-এ জমিয়ে রাখলে পরীক্ষার আগে একসঙ্গে ঝালাই করা সহজ হয়। কোনো শব্দ খুঁজে না পেলে সেটি জমা দেওয়ার সুযোগও আছে; পর্যালোচনার পর নতুন শব্দ যোগ করা হয়।',
              en: 'To learn a word well, do not memorise the meaning alone: read the example sentence aloud, then use the word in a sentence about your own life — it stays in memory far longer that way. The Word of the Day gives you one new word to learn each day, and words you have looked up stay in your word history so you can practise them again later. Saving important words to My Vocabulary makes revision before an exam much easier. If a word is missing, you can submit it; new words are added after review.',
            })}
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>
            {t({
              bn: 'বাংলা থেকে ইংরেজি দরকার হলে অনুবাদক অংশটি ব্যবহার করুন, আর উচ্চারণ অনুশীলনের জন্য উচ্চারণ পৃষ্ঠা আছে। শব্দের ধরন ও গঠন ধরে ঘুরে দেখতে চাইলে শব্দ এক্সপ্লোরারে বিশেষ্য, ক্রিয়া বা বিশেষণ আলাদা করে দেখা যায়।',
              en: 'Use the translator section when you need Bangla to English, and the pronunciation page to practise saying words correctly. The Word Explorer lets you browse by type and shape, separating nouns, verbs and adjectives.',
            })}
          </p>
        </section>

        <section className="ev-dict-card">
          <h2>{t({ bn: 'এই অভিধান সম্পর্কে', en: 'About this dictionary' })}</h2>
          <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 8px' }}>
            {t({
              bn: `এখানে সবচেয়ে সাধারণ ইংরেজি শব্দ আছে — প্রতিটির বাংলা অর্থ, সংজ্ঞা, উদাহরণ ও উচ্চারণ।`,
              en: `The most common English words are here — each with its Bangla meaning, definition, example and pronunciation.`,
            })}
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 12px' }}>
            {t({
              bn: 'বাছাই করা প্রয়োজনীয় শব্দের ক্রমবর্ধমান তালিকা — নিয়মিত নতুন শব্দ যোগ হচ্ছে। আপনিও নতুন শব্দ জমা দিতে পারেন।',
              en: 'This is not a complete dictionary — a growing list. You can submit new words; they are added after review.',
            })}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <Link
              to={langUrl('/dictionary/submit-word', lang)}
              className="ev-dict-btn ev-dict-btn-primary"
              style={{ display: 'inline-block', textDecoration: 'none' }}
            >
              {t({ bn: 'নতুন শব্দ জমা দিন', en: 'Submit a new word' })}
            </Link>
          </div>
        </section>

        <nav className="ev-dict-strip" aria-label={t({ bn: 'অভিধানের সুবিধা', en: 'Dictionary benefits' })}>
          <Link to={langUrl('/dictionary/translator', lang)}>
            {t({ bn: 'একাধিক ভাষায় খুঁজুন', en: 'Search in Multiple Languages' })}
          </Link>
          <Link to={langUrl('/dictionary/explorer', lang)}>
            {t({ bn: 'উদাহরণ দিয়ে শিখুন', en: 'Learn with Examples' })}
          </Link>
          <Link to={langUrl('/dictionary/pronunciation', lang)}>
            {t({ bn: 'উচ্চারণ শুনুন', en: 'Listen to Pronunciation' })}
          </Link>
          <Link to={langUrl('/dictionary/my-vocabulary', lang)}>
            {t({ bn: 'শব্দভাণ্ডার গড়ুন', en: 'Build Your Vocabulary' })}
          </Link>
          <Link to={langUrl('/english-course', lang)}>
            {t({ bn: 'ইংরেজি দক্ষতা বাড়ান', en: 'Improve Your English Skills' })}
          </Link>
          <Link to={langUrl('/learn/english-vocabulary-building', lang)}>
            {t({ bn: 'শব্দভান্ডার বাড়ানোর গাইড', en: 'Vocabulary Building Guide' })}
          </Link>
          <Link to={langUrl('/study', lang)}>
            {t({ bn: 'পড়াশোনা হাব', en: 'Study Hub' })}
          </Link>
        </nav>
      </div>
    </PageShell>
  );
}
