// Eduvelto — Pronunciation tab (Master Spec).
//
// Search a word → IPA + generated listen (normal / slow) +
// listen-and-repeat practice. Audio is the browser's generated
// text-to-speech, labelled as such on every play. No licensed audio
// exists yet; UK/US/regional variants appear only when an entry
// actually carries them (the seed has none — the panel says so).

import { useMemo, useState } from 'react';
import { PageShell } from '../../components/PageShell';
import ThinGuideSection from '../../components/ThinGuideSection';
import { DICTIONARY_UTILITY_GUIDES } from '../../lib/thinLane5Guides';
import { DICTIONARY_BORDERLINE_GUIDES } from '../../lib/thinBorderline20261222';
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
      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>{t({ bn: 'উচ্চারণ শেখার সঠিক পদ্ধতি', en: 'How to learn pronunciation properly' })}</h2>
        <p style={{ fontSize: 15, lineHeight: 1.8, margin: 0 }}>
          {t({
            bn: 'শুধু শুনলেই উচ্চারণ ঠিক হয় না — শোনার পর নিজে বলতে হয়। শব্দটি শুনুন, তারপর একইভাবে জোরে বলুন, তারপর উদাহরণ বাক্যের মধ্যে শব্দটি বলে অনুশীলন করুন; আলাদা শব্দের উচ্চারণ আর বাক্যের মধ্যে উচ্চারণে সামান্য তফাত থাকে। কোন অংশে জোর পড়ছে (stress) খেয়াল করুন, কারণ ভুল জায়গায় জোর দিলে পরিচিত শব্দও অচেনা শোনায়। বাংলা বানান দেখে ইংরেজি উচ্চারণ আন্দাজ করবেন না — অনেক শব্দের বানান ও উচ্চারণ মেলে না, তাই শুনে শেখাই নিরাপদ। প্রতিদিন অল্প কয়েকটি শব্দ এভাবে অনুশীলন করলে ধীরে ধীরে বলার আত্মবিশ্বাস বাড়ে।',
            en: 'Listening alone does not fix pronunciation — you have to say the word yourself after hearing it. Listen, repeat it aloud the same way, then practise it inside the example sentence; a word alone and a word inside a sentence sound slightly different. Notice which part carries the stress, because stress on the wrong part makes even a familiar word sound strange. Do not guess English pronunciation from Bangla spelling — many words are not pronounced as they are written, so learning by ear is safer. Practising a few words this way each day steadily builds speaking confidence.',
          })}
        </p>
      </section>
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
              bn: 'উপরে একটি শব্দ খুঁজে বেছে নিন — IPA উচ্চারণ, শোনা ও ধীরে শোনা এবং শুনে-বলা অনুশীলন দেখানো হবে। অডিও ব্রাউজারের তৈরি করা কণ্ঠে শোনা যাবে।',
              en: 'Search and pick a word above — IPA pronunciation, listening, slow playback and listen-and-repeat practice will appear. Audio plays in a generated browser voice.',
            })}
          </p>
        </section>
      )}
    <ThinGuideSection guide={DICTIONARY_UTILITY_GUIDES['pronunciation']} />
    <ThinGuideSection guide={DICTIONARY_BORDERLINE_GUIDES['pronunciation']} />
    </PageShell>
  );
}
