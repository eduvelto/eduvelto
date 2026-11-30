// Eduvelto — Pronunciation tab (Master Spec).
//
// Search a word → IPA + generated listen (normal / slow) +
// listen-and-repeat practice. Audio is the browser's generated
// text-to-speech, labelled as such on every play. No licensed audio
// exists yet; UK/US/regional variants appear only when an entry
// actually carries them (the seed has none — the panel says so).

import { useMemo, useState } from 'react';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import SEARCH_INDEX from '../../lib/dictionary/search-index.json';
import { searchDictionaryIndex, type SearchIndexEntry } from '../../lib/dictionarySearch';
import { loadWorldEntry } from '../../lib/dictionaryEntryLoader';
import type { WorldDictionaryEntry } from '../../lib/dictionaryWorld';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import { EntryCard } from '../../components/dictionary/EntryCard';
import { PronunciationPanel } from '../../components/dictionary/PronunciationPanel';
import { dictCardStyle, dictInputStyle } from '../../components/dictionary/dictionaryStyles';

const INDEX = SEARCH_INDEX as unknown as readonly SearchIndexEntry[];

export default function DictionaryPronunciationPage() {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [entry, setEntry] = useState<WorldDictionaryEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const q = query.trim();
  const results = useMemo(
    () => (q === '' ? [] : searchDictionaryIndex(q, INDEX, { limit: 8 })),
    [q],
  );

  async function open(word: string): Promise<void> {
    setLoading(true);
    setNotFound(false);
    const loaded = await loadWorldEntry(word);
    setLoading(false);
    if (loaded) setEntry(loaded);
    else setNotFound(true);
  }

  return (
    <PageShell titleBn="উচ্চারণ — শুনুন ও অনুশীলন করুন" titleEn="Pronunciation — Listen & Practise">
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: lang === 'bn' ? 'উচ্চারণ' : 'Pronunciation' },
        ]}
      />
      <DictionaryTabs active="pronunciation" />
      <label htmlFor="pronunciation-query" style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 6 }}>
        {t({ bn: 'শব্দ খুঁজুন', en: 'Search a word' })}
      </label>
      <input
        id="pronunciation-query"
        style={dictInputStyle}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t({ bn: 'যেমন: book', en: 'e.g. book' })}
        autoComplete="off"
      />
      {q !== '' && results.length > 0 ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {results.map(({ entry: hit }) => (
            <button
              key={hit.w}
              type="button"
              onClick={() => open(hit.w)}
              style={{
                padding: '8px 14px',
                borderRadius: 999,
                border: '1px solid var(--line)',
                background: 'var(--card)',
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              <strong>{hit.w}</strong>
              {` — ${hit.bn}`}
            </button>
          ))}
        </div>
      ) : null}
      {loading ? <p style={{ fontSize: 15 }}>{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</p> : null}
      {notFound ? (
        <p style={{ fontSize: 15 }}>
          {t({ bn: 'শব্দটি পাওয়া যায়নি।', en: 'Word not found.' })}
        </p>
      ) : null}
      {entry ? (
        <div style={{ marginTop: 16 }}>
          <PronunciationPanel entry={entry} />
          <EntryCard entry={entry} />
        </div>
      ) : (
        <section style={{ ...dictCardStyle, marginTop: 16 }}>
          <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>
            {t({
              bn: 'উপরে একটি শব্দ খুঁজে বেছে নিন — IPA উচ্চারণ, শোনা ও ধীরে শোনা এবং শুনে-বলা অনুশীলন দেখানো হবে। অডিও ব্রাউজারের তৈরি করা কণ্ঠ; বিশেষজ্ঞের মানুষের উচ্চারণ নয়।',
              en: 'Search and pick a word above — IPA pronunciation, listening, slow playback and listen-and-repeat practice will appear. Audio is a generated browser voice, not expert human pronunciation.',
            })}
          </p>
        </section>
      )}
    </PageShell>
  );
}
