// Eduvelto — dictionary index / browse page (Dictionary v1, 30 Nov 2026).
//
// Route (see INTEGRATION.md): /:lang/dictionary.
// Lists all 1,000 words grouped by first letter, with a
// type-to-filter search (exact matches first, then prefix matches,
// then words containing the query — English words only; Bangla
// search lives in the Dictionary tool). Every word links to its
// own page at /dictionary/<word>.
//
// HONESTY: a curated list of 1,000 common words — the page says so
// plainly and never calls itself a complete dictionary or its
// entries "verified".

import { useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { useLanguage } from '../i18n/LanguageContext';
import { langUrl } from '../lib/langRouting';
import {
  DICTIONARY_WORDS,
  dictionaryWordPath,
} from '../lib/dictionary';

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
};

const letterNavStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 6,
  margin: '16px 0',
};

function letterLinkStyle(active: boolean): CSSProperties {
  return {
    display: 'inline-block',
    minWidth: 36,
    minHeight: 36,
    lineHeight: '36px',
    textAlign: 'center',
    borderRadius: 8,
    border: '1px solid var(--line)',
    background: active ? 'var(--teal)' : 'var(--card)',
    color: active ? '#ffffff' : 'var(--heading)',
    fontWeight: 600,
    fontSize: 14,
    textDecoration: 'none',
  };
}

const wordLinkStyle: CSSProperties = {
  display: 'inline-block',
  padding: '6px 12px',
  borderRadius: 999,
  border: '1px solid var(--line)',
  background: 'var(--card)',
  fontSize: 14,
  textDecoration: 'none',
};

export default function DictionaryIndexPage() {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');

  const grouped = useMemo(() => {
    const map = new Map<string, { w: string; bn: string }[]>();
    for (const entry of DICTIONARY_WORDS) {
      const letter = entry.w.charAt(0).toUpperCase();
      const list = map.get(letter) ?? [];
      list.push({ w: entry.w, bn: entry.bn });
      map.set(letter, list);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, []);

  const searching = query.trim() !== '';
  const searchResults = useMemo(() => {
    if (!searching) return [];
    const q = query.trim().toLowerCase();
    const exact = DICTIONARY_WORDS.filter((e) => e.w.toLowerCase() === q);
    const prefix = DICTIONARY_WORDS.filter((e) => e.w.toLowerCase().startsWith(q) && e.w.toLowerCase() !== q);
    const contains = DICTIONARY_WORDS.filter(
      (e) => !e.w.toLowerCase().startsWith(q) && e.w.toLowerCase().includes(q),
    );
    return [...exact, ...prefix, ...contains].slice(0, 100);
  }, [query, searching]);

  return (
    <PageShell
      titleBn="ইংরেজি–বাংলা অভিধান — ৫,৪৮৫টি শব্দ"
      titleEn="English–Bangla Dictionary — 5,485 Words"
      wide
    >
      <Breadcrumb items={[{ label: lang === 'bn' ? 'অভিধান' : 'Dictionary' }]} />
      <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 8px' }}>
        {t({
          bn: '৫,৪৮৫টি ইংরেজি শব্দ — প্রতিটির বাংলা অর্থ, সংজ্ঞা, উদাহরণ বাক্য ও উচ্চারণ। শব্দে চাপ দিলে তার নিজের পাতা খুলবে।',
          en: '5,485 English words — each with its Bangla meaning, definition, example sentence and pronunciation. Tap a word to open its own page.',
        })}
      </p>
      <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 16px' }}>
        {t({
          bn: 'সম্পূর্ণ অভিধান নয় — Oxford 5000 তালিকার ৪,৯৮৭টি শব্দ ও NGSL-এর ৭৩টি শব্দ।',
          en: 'Not a complete dictionary — 4,987 words from the Oxford 5000 list and 73 from the NGSL.',
        })}
      </p>
      <label
        htmlFor="dictionary-index-query"
        style={{ display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--heading)', marginBottom: 6 }}
      >
        {t({ bn: 'শব্দ খুঁজুন', en: 'Search a word' })}
      </label>
      <input
        id="dictionary-index-query"
        style={inputStyle}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t({ bn: 'যেমন: book', en: 'e.g. book' })}
      />
      {searching ? (
        <section aria-label={lang === 'bn' ? 'খোঁজার ফলাফল' : 'Search results'}>
          <h2 style={{ fontSize: 18, margin: '20px 0 10px' }}>
            {lang === 'bn'
              ? `ফলাফল (${searchResults.length}টি)`
              : `Results (${searchResults.length})`}
          </h2>
          {searchResults.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {searchResults.map((entry) => (
                <Link
                  key={entry.w}
                  to={langUrl(dictionaryWordPath(entry.w), lang)}
                  style={wordLinkStyle}
                >
                  <strong>{entry.w}</strong>
                  {' — '}
                  {entry.bn}
                </Link>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 15 }}>
              {t({
                bn: 'এই শব্দটি তালিকায় পাওয়া যায়নি। অন্য একটি সাধারণ শব্দ চেষ্টা করুন।',
                en: 'This word is not in the list. Try another common word.',
              })}
            </p>
          )}
        </section>
      ) : (
        <>
          <nav style={letterNavStyle} aria-label={lang === 'bn' ? 'অক্ষর অনুযায়ী' : 'By letter'}>
            {grouped.map(([letter, list]) => (
              <a
                key={letter}
                href={`#letter-${letter.toLowerCase()}`}
                style={letterLinkStyle(false)}
                title={`${list.length} ${lang === 'bn' ? 'টি শব্দ' : 'words'}`}
              >
                {letter}
              </a>
            ))}
          </nav>
          {grouped.map(([letter, list]) => (
            <section key={letter} id={`letter-${letter.toLowerCase()}`} aria-label={`${letter} (${list.length})`}>
              <h2 style={{ fontSize: 20, margin: '24px 0 10px' }}>
                {letter}
                <span style={{ fontSize: 14, color: 'var(--muted)', fontWeight: 400 }}>
                  {' '}
                  ({list.length} {lang === 'bn' ? 'টি শব্দ' : 'words'})
                </span>
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {list.map((entry) => (
                  <Link
                    key={entry.w}
                    to={langUrl(dictionaryWordPath(entry.w), lang)}
                    style={wordLinkStyle}
                  >
                    <strong>{entry.w}</strong>
                    {' — '}
                    {entry.bn}
                  </Link>
                ))}
              </div>
            </section>
          ))}
          <p style={{ fontSize: 14, marginTop: 24 }}>
            <Link to={langUrl('/tools/dictionary', lang)}>
              {t({
                bn: 'বাংলা শব্দ দিয়ে খুঁজতে অভিধান টুল ব্যবহার করুন →',
                en: 'To search by a Bangla word, use the Dictionary tool →',
              })}
            </Link>
          </p>
        </>
      )}
    </PageShell>
  );
}
