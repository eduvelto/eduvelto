// Eduvelto — one dictionary word page (Dictionary redesign, 30 Nov 2026).
//
// Route: /:lang/dictionary/<word>.
// Renders the tabbed word card (DictionaryWordCard): heading, part of
// speech, IPA, generated-audio listen, Save / Favourite / Learned,
// and the five tabs — Dictionary, Examples, Synonyms, Antonyms,
// Related Words — with honest empty states where data does not exist.
//
// HONESTY: the verification badge comes ONLY from the verification
// overlay (src/lib/dictionaryWorld.ts) — a word shows "যাচাইকৃত" only
// when it sits in a verification batch; every other word shows the
// "মানুষের যাচাই চলছে" badge. A missing field is omitted, never
// invented: no CEFR level, no syllables, no UK/US audio variants, no
// collocation/etymology data exists for most words, so those sections
// are omitted (word-family data shows where it is recorded, Step 4).
// An unknown slug renders the honest not-found state, never a guessed entry.

import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { PageShell, EmptyState } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { langUrl } from '../lib/langRouting';
import { worldEntryFromSeed } from '../lib/dictionaryWorld';
import {
  dictionaryNeighbours,
  dictionaryWordBySlug,
  dictionaryWordPath,
  type DictionaryWord,
} from '../lib/dictionary';
import SEARCH_INDEX from '../lib/dictionary/search-index.json';
import type { SearchIndexEntry } from '../lib/dictionarySearch';
import { DictionaryWordCard, type RelatedWord } from '../components/dictionary/DictionaryWordCard';
import { loadWordHistory, recordHistoryEntry, saveWordHistory } from '../lib/dictionaryHistory';
import '../components/dictionary/dictionary-redesign.css';

const INDEX = SEARCH_INDEX as unknown as readonly SearchIndexEntry[];

function WordBody({ entry }: { entry: DictionaryWord }) {
  const { lang, t } = useLanguage();
  const { prev, next } = dictionaryNeighbours(entry.w);
  const worldEntry = useMemo(() => worldEntryFromSeed(entry), [entry]);

  const related: RelatedWord[] = useMemo(() => {
    const out: RelatedWord[] = [];
    if (prev) out.push({ w: prev.w, bn: prev.bn });
    if (next) out.push({ w: next.w, bn: next.bn });
    const letter = entry.w.charAt(0).toLowerCase();
    for (const e of INDEX) {
      if (out.length >= 8) break;
      if (e.w.charAt(0).toLowerCase() === letter && e.w !== entry.w && !out.some((o) => o.w === e.w)) {
        out.push({ w: e.w, bn: e.bn });
      }
    }
    return out;
  }, [entry, prev, next]);

  return (
    <div className="ev-dict">
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: entry.w },
        ]}
      />
      <DictionaryWordCard entry={worldEntry} related={related} showWordPageLink={false} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
        {prev ? (
          <LinkButton to={dictionaryWordPath(prev.w)} variant="outline">
            {lang === 'bn' ? `← আগের শব্দ: ${prev.w}` : `← Previous word: ${prev.w}`}
          </LinkButton>
        ) : null}
        {next ? (
          <LinkButton to={dictionaryWordPath(next.w)} variant="outline">
            {lang === 'bn' ? `পরের শব্দ: ${next.w} →` : `Next word: ${next.w} →`}
          </LinkButton>
        ) : null}
        <LinkButton to="/dictionary" variant="primary">
          {lang === 'bn' ? 'সব শব্দ দেখুন' : 'Browse all words'}
        </LinkButton>
      </div>
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 16 }}>
        {lang === 'bn' ? 'শব্দটি শুনতে চাইলে: ' : 'To hear the word: '}
        <Link to={langUrl('/dictionary/pronunciation', lang)}>
          {lang === 'bn' ? 'উচ্চারণ অনুশীলন →' : 'Pronunciation practice →'}
        </Link>
        {' · '}
        <a href={langUrl('/tools/text-to-speech', lang)}>
          {lang === 'bn' ? 'টেক্সট টু স্পিচ →' : 'Text to Speech →'}
        </a>
        {' · '}
        <Link to={langUrl('/tools/dictionary', lang)}>
          {lang === 'bn' ? 'অভিধান টুলে খুঁজুন' : 'Search in the Dictionary tool'}
        </Link>
      </p>
      <p style={{ fontSize: 13, color: 'var(--muted)', margin: '16px 0 0' }}>
        {t({
          bn: 'শেখার জন্য বাছাই করা প্রয়োজনীয় শব্দের তালিকার একটি ভুক্তি — তালিকাটি নিয়মিত বাড়ছে।',
          en: 'A standard learning entry from a curated wordlist — not a complete dictionary.',
        })}
      </p>
    </div>
  );
}

export default function DictionaryWordPage() {
  // Recent lookups (12 Dec 2026): every word page visit records
  // locally, so hub recent chips + history reflect real usage.
  const { word: wordParam } = useParams<{ word: string }>();
  useEffect(() => {
    const entry = dictionaryWordBySlug(wordParam ?? '');
    if (entry) saveWordHistory(recordHistoryEntry(loadWordHistory(), entry.w));
  }, [wordParam]);
  const { lang } = useLanguage();
  const { word } = useParams<{ word: string }>();
  const entry = dictionaryWordBySlug(word ?? '');
  if (!entry) {
    return (
      <PageShell
        titleBn="শব্দ পাওয়া যায়নি"
        titleEn="Word not found"
      >
        <EmptyState
          bn="এই ঠিকানায় কোনো শব্দ নেই। অভিধানের তালিকা থেকে একটি সাধারণ শব্দ বেছে নিন।"
          en="There is no word at this address. Pick a common word from the dictionary list."
        />
        <LinkButton to="/dictionary" variant="primary">
          {lang === 'bn' ? 'অভিধান দেখুন' : 'Browse the dictionary'}
        </LinkButton>
      </PageShell>
    );
  }
  return (
    <PageShell titleBn={`${entry.w} — ${entry.bn}`} titleEn={`${entry.w} — ${entry.bn}`} wide maxWidth={1240}>
      <WordBody entry={entry} />
    </PageShell>
  );
}
