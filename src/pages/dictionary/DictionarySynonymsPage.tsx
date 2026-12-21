// Eduvelto — Synonyms & Antonyms tab (Master Spec, starter).
//
// Search a word → its verified synonym / antonym record, if one
// exists. The 1,000-word seed carries NO synonym data, so most words
// show the honest "not yet recorded" state. ONLY pairs in
// synonyms-batch-01.json (verified against a standard reference) are
// ever shown — synonyms are NEVER invented.
//
// The tab also links every listed synonym/antonym that has its own
// entry page, so learners can open it.

import { useMemo, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { dictionaryWordPath } from '../../lib/dictionaryPaths';
import SEARCH_INDEX from '../../lib/dictionary/search-index.json';
import { searchDictionaryIndex, type SearchIndexEntry } from '../../lib/dictionarySearch';
import { loadWorldEntry } from '../../lib/dictionaryEntryLoader';
import { synonymRecordFor } from '../../lib/dictionarySynonyms';
import type { WorldDictionaryEntry } from '../../lib/dictionaryWorld';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import { EntryCard } from '../../components/dictionary/EntryCard';
import { dictCardStyle, dictInputStyle } from '../../components/dictionary/dictionaryStyles';

const INDEX = SEARCH_INDEX as unknown as readonly SearchIndexEntry[];
const INDEX_WORDS = new Set(INDEX.map((e) => e.w.toLowerCase()));

export default function DictionarySynonymsPage() {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [entry, setEntry] = useState<WorldDictionaryEntry | null>(null);
  const [searched, setSearched] = useState(false);

  const q = query.trim();
  const results = useMemo(
    () => (q === '' ? [] : searchDictionaryIndex(q, INDEX, { limit: 8 })),
    [q],
  );

  async function open(word: string): Promise<void> {
    const loaded = await loadWorldEntry(word);
    setEntry(loaded ?? null);
    setSearched(true);
  }

  const record = entry ? synonymRecordFor(entry.headword) : undefined;

  function wordLink(word: string) {
    const hasPage = INDEX_WORDS.has(word.toLowerCase());
    return hasPage ? (
      <Link key={word} to={langUrl(dictionaryWordPath(word), lang)} style={{ marginRight: 8 }}>
        {word}
      </Link>
    ) : (
      <span key={word} style={{ marginRight: 8 }}>{word}</span>
    );
  }

  return (
    <PageShell titleBn="সমার্থক ও বিপরীত শব্দ" titleEn="Synonyms & Antonyms">
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: lang === 'bn' ? 'সমার্থক ও বিপরীত শব্দ' : 'Synonyms & Antonyms' },
        ]}
      />
      <DictionaryTabs active="synonyms" />
      <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 16px' }}>
        {t({
          bn: `শুরুর সংস্করণ — কিছু শব্দের সমার্থক/বিপরীত শব্দ রেকর্ড করা আছে। বাকিগুলোর জন্য “এখনো রেকর্ড করা হয়নি” দেখানো হয়।`,
          en: `Starter version — verified synonyms/antonyms exist for some words; some synonyms are AI-generated and labelled human-verification-pending. Other words show “not yet recorded”.`,
        })}
      </p>
      <label htmlFor="synonyms-query" style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 6 }}>
        {t({ bn: 'শব্দ খুঁজুন', en: 'Search a word' })}
      </label>
      <input
        id="synonyms-query"
        style={dictInputStyle}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t({ bn: 'যেমন: good', en: 'e.g. good' })}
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
      {entry && searched ? (
        <div style={{ marginTop: 16 }}>
          <section style={dictCardStyle}>
            <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>{entry.headword}</h2>
            {record ? (
              <>
                <p style={{ fontSize: 16, lineHeight: 1.7 }}>
                  <strong>{t({ bn: 'সমার্থক শব্দ: ', en: 'Synonyms: ' })}</strong>
                  {record.synonyms.length > 0 ? record.synonyms.map(wordLink) : t({ bn: 'নেই', en: 'none recorded' })}
                </p>
                {record.related && record.related.length > 0 ? (
                  <p style={{ fontSize: 16, lineHeight: 1.7 }}>
                    <strong>{t({ bn: 'সম্পর্কিত শব্দ: ', en: 'Related words: ' })}</strong>
                    {record.related.map(wordLink)}
                    {record.synonyms.length === 0
                      ? t({
                          bn: '(এই শব্দের সরাসরি সমার্থক শব্দ নেই)',
                          en: '(this word has no direct synonym)',
                        })
                      : null}
                  </p>
                ) : null}
                <p style={{ fontSize: 16, lineHeight: 1.7 }}>
                  <strong>{t({ bn: 'বিপরীত শব্দ: ', en: 'Antonyms: ' })}</strong>
                  {record.antonyms.length > 0 ? record.antonyms.map(wordLink) : t({ bn: 'নেই', en: 'none recorded' })}
                </p>
                <p style={{ fontSize: 13, color: 'var(--muted)' }}>
                  {t({ bn: 'উৎস: ', en: 'Source: ' })}
                  {record.source}
                  {` (${record.checkedAt})`}
                </p>
              </>
            ) : (
              <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>
                {t({
                  bn: 'এই শব্দের সমার্থক বা বিপরীত শব্দ এখনো যাচাই করে রেকর্ড করা হয়নি। তালিকা বাড়লে এখানে দেখানো হবে।',
                  en: 'No synonyms or antonyms have been verified and recorded for this word yet. They will appear here as the list grows.',
                })}
              </p>
            )}
          </section>
          <EntryCard entry={entry} />
        </div>
      ) : null}
    </PageShell>
  );
}
