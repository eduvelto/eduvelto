// Eduvelto — dictionary right rail (Dictionary redesign, 30 Nov 2026).
//
// Six small, clean learning cards. Every number and link is real:
// - Word of the Day: verified words only (verifiedWordOfDayForDate).
// - My Vocabulary: the user's real saved/learned/due counts.
// - Recently Viewed: the user's own Word History (this device only).
// - Verified Words to Explore: a deterministic daily sample of the
//   100 verified words — labelled as such. There is NO "most searched"
//   or "trending" data anywhere, so no card claims popularity.
// - Learning Tools + Related Learning Resources: links to real pages.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { dictionaryPosLabel, dictionaryWordPath } from '../../lib/dictionaryPaths';
import { loadWorldEntry } from '../../lib/dictionaryEntryLoader';
import {
  VERIFIED_WORDS,
  type WorldDictionaryEntry,
} from '../../lib/dictionaryWorld';
import {
  dayNumberFor,
  verifiedWordOfDayForDate,
  wordOfDayIndex,
} from '../../lib/dictionaryWordOfDay';
import { loadWordHistory } from '../../lib/dictionaryHistory';
import {
  dueVocabCards,
  loadLocalVocabStore,
  saveLocalVocabStore,
  saveVocabWord,
} from '../../lib/dictionaryVocab';
import { speakGeneratedAudio } from './EntryCard';

function RailCard({
  title,
  viewAll,
  children,
}: {
  title: string;
  viewAll?: { to: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <section className="ev-dict-card">
      <div className="ev-dict-card-head">
        <h3>{title}</h3>
        {viewAll ? <Link to={viewAll.to}>{viewAll.label}</Link> : null}
      </div>
      {children}
    </section>
  );
}

function WordOfTheDayCard() {
  const { lang, t } = useLanguage();
  const [entry, setEntry] = useState<WorldDictionaryEntry | null>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    let alive = true;
    loadWorldEntry(verifiedWordOfDayForDate(new Date())).then((e) => {
      if (alive && e) setEntry(e);
    });
    return () => {
      alive = false;
    };
  }, []);
  if (!entry) {
    return (
      <p className="ev-dict-note">{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</p>
    );
  }
  const isSaved = saved || Boolean(loadLocalVocabStore().cards[entry.headword]);
  return (
    <div>
      <p className="ev-dict-rail-word">{entry.headword}</p>
      <p className="ev-dict-rail-meta">
        {entry.ipa ? `${entry.ipa} ` : ''}
        {entry.partOfSpeech ? `(${dictionaryPosLabel(entry.partOfSpeech, lang)})` : ''}
      </p>
      {entry.meanings[0] ? (
        <>
          <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 6px' }}>{entry.meanings[0].def}</p>
          {entry.meanings[0].bn ? (
            <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 10px' }}>({entry.meanings[0].bn})</p>
          ) : null}
        </>
      ) : null}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button
          type="button"
          className="ev-dict-btn ev-dict-btn-primary"
          onClick={() => speakGeneratedAudio(entry.headword)}
        >
          {t({ bn: '🔊 শুনুন', en: '🔊 Listen' })}
        </button>
        <button
          type="button"
          className="ev-dict-btn"
          disabled={isSaved}
          onClick={() => {
            saveLocalVocabStore(saveVocabWord(loadLocalVocabStore(), entry.headword));
            setSaved(true);
          }}
        >
          {isSaved
            ? t({ bn: '✓ সংরক্ষিত', en: '✓ Saved' })
            : t({ bn: '+ শব্দটি রাখুন', en: '+ Save word' })}
        </button>
      </div>
      <p style={{ fontSize: 14, marginTop: 10 }}>
        <Link to={langUrl('/dictionary/word-of-the-day', lang)}>
          {t({ bn: 'বিস্তারিত দেখুন →', en: 'View full details →' })}
        </Link>
      </p>
      <p className="ev-dict-note">
        {t({
          bn: 'যাচাইকৃত শব্দ থেকে তারিখ অনুযায়ী বাছাই — সবাই একই দিনে একই শব্দ দেখেন।',
          en: 'Picked by date from verified words only — everyone sees the same word on the same day.',
        })}
      </p>
    </div>
  );
}

function VocabularySummaryCard() {
  const { lang, t } = useLanguage();
  const store = loadLocalVocabStore();
  const savedCount = Object.keys(store.cards).length;
  const learnedCount = Object.values(store.cards).filter((c) => c.learned).length;
  const dueCount = dueVocabCards(store).length;
  return (
    <div>
      <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 2px' }}>
        {t({ bn: 'আপনি সংরক্ষণ করেছেন', en: 'You have saved' })}
      </p>
      <p className="ev-dict-stat">{savedCount}</p>
      <p style={{ fontSize: 14, lineHeight: 1.7, margin: '6px 0 10px' }}>
        {t({
          bn: `শেখা: ${learnedCount}টি · আজ পড়ার বাকি: ${dueCount}টি`,
          en: `Learned: ${learnedCount} · due today: ${dueCount}`,
        })}
      </p>
      <Link to={langUrl('/dictionary/my-vocabulary', lang)} className="ev-dict-btn ev-dict-btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
        {t({ bn: 'আমার তালিকায় যান →', en: 'Go to my list →' })}
      </Link>
    </div>
  );
}

function RecentlyViewedCard() {
  const { lang, t } = useLanguage();
  // History is stored newest-first.
  const history = loadWordHistory().slice(0, 5);
  return (
    <div>
      {history.length === 0 ? (
        <p className="ev-dict-note">
          {t({
            bn: 'এখনো কোনো শব্দ দেখেননি — খুঁজলে এখানে দেখাবে। শুধু এই ডিভাইসে থাকে।',
            en: 'No words viewed yet — looked-up words will show here. Stored on this device only.',
          })}
        </p>
      ) : (
        <ul className="ev-dict-rail-list">
          {history.map((h) => (
            <li key={`${h.word}-${h.at ?? ''}`}>
              <Link to={langUrl(dictionaryWordPath(h.word), lang)}>{h.word}</Link>
            </li>
          ))}
        </ul>
      )}
      <p style={{ fontSize: 14, marginTop: 10 }}>
        <Link to={langUrl('/dictionary/my-history', lang)}>
          {t({ bn: 'সব ইতিহাস দেখুন →', en: 'See all history →' })}
        </Link>
      </p>
    </div>
  );
}

function VerifiedWordsCard() {
  const { lang, t } = useLanguage();
  const base = wordOfDayIndex(dayNumberFor(new Date()), VERIFIED_WORDS.length);
  const words = Array.from(
    { length: 6 },
    (_, k) => VERIFIED_WORDS[(base + k * 17) % VERIFIED_WORDS.length],
  );
  return (
    <div>
      <p className="ev-dict-note" style={{ marginTop: 0 }}>
        {t({
          bn: 'যাচাইকৃত শব্দ থেকে আজকের কয়েকটি — প্রতিদিন বদলায়।',
          en: 'A few verified words for today — changes daily.',
        })}
      </p>
      <div className="ev-dict-related">
        {words.map((w) => (
          <Link key={w} to={langUrl(dictionaryWordPath(w), lang)}>
            {w}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function DictionaryRightRail() {
  const { lang, t } = useLanguage();
  return (
    <aside className="ev-dict-rail" aria-label={t({ bn: 'শেখার সরঞ্জাম', en: 'Learning tools' })}>
      <RailCard
        title={t({ bn: 'আজকের শব্দ', en: 'Word of the Day' })}
        viewAll={{ to: langUrl('/dictionary/word-of-the-day', lang), label: t({ bn: 'সব দেখুন →', en: 'View all →' }) }}
      >
        <WordOfTheDayCard />
      </RailCard>

      <RailCard
        title={t({ bn: 'আমার শব্দভাণ্ডার', en: 'My Vocabulary' })}
        viewAll={{ to: langUrl('/dictionary/my-vocabulary', lang), label: t({ bn: 'সব দেখুন →', en: 'View all →' }) }}
      >
        <VocabularySummaryCard />
      </RailCard>

      <RailCard title={t({ bn: 'সম্প্রতি দেখা শব্দ', en: 'Recently Viewed Words' })}>
        <RecentlyViewedCard />
      </RailCard>

      <RailCard title={t({ bn: 'যাচাইকৃত শব্দ ঘুরে দেখুন', en: 'Explore Verified Words' })}>
        <VerifiedWordsCard />
      </RailCard>

      <RailCard title={t({ bn: 'শেখার অনুশীলন', en: 'Practice & Learning' })}>
        <ul className="ev-dict-rail-list">
          <li>
            <Link to={langUrl('/dictionary/my-vocabulary', lang)}>
              {t({ bn: 'অর্থ কুইজ ও বানান অনুশীলন', en: 'Meaning quiz & spelling practice' })}
            </Link>
          </li>
          <li>
            <Link to={langUrl('/dictionary/pronunciation', lang)}>
              {t({ bn: 'উচ্চারণ অনুশীলন', en: 'Pronunciation practice' })}
            </Link>
          </li>
          <li>
            <Link to={langUrl('/dictionary/word-of-the-day', lang)}>
              {t({ bn: 'প্রতিদিনের শব্দ চ্যালেঞ্জ', en: 'Daily word challenge' })}
            </Link>
          </li>
          <li>
            <Link to={langUrl('/dictionary/translator', lang)}>
              {t({ bn: 'অনুবাদক — ইংরেজি ↔ বাংলা', en: 'Translator — English ↔ Bangla' })}
            </Link>
          </li>
        </ul>
      </RailCard>

      <RailCard title={t({ bn: 'আরও শেখার উপায়', en: 'Related Learning Resources' })}>
        <ul className="ev-dict-rail-list">
          <li>
            <Link to={langUrl('/english-course', lang)}>
              {t({ bn: 'ইংরেজি কোর্স — Eduvelto Speak', en: 'English Course — Eduvelto Speak' })}
            </Link>
          </li>
          <li>
            <Link to={langUrl('/learn/english-grammar-basics', lang)}>
              {t({ bn: 'ইংরেজি ব্যাকরণের মৌলিক বিষয়', en: 'English grammar basics' })}
            </Link>
          </li>
          <li>
            <Link to={langUrl('/learn/spoken-english-practice', lang)}>
              {t({ bn: 'ইংরেজিতে কথা বলার অনুশীলন', en: 'Spoken English practice' })}
            </Link>
          </li>
          <li>
            <Link to={langUrl('/dictionary/explorer', lang)}>
              {t({ bn: 'শব্দ এক্সপ্লোরার', en: 'Word Explorer' })}
            </Link>
          </li>
        </ul>
      </RailCard>
    </aside>
  );
}
