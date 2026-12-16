// Eduvelto — Dictionary (Bangla–English) tool UI.
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
//
// Wiring (17 Dec 2026, runtime-audit fix): the tool now searches the
// REAL Eduvelto dictionary — the same compact search index the
// dictionary hub uses (src/lib/dictionary/search-index.json) — via
// the pure lookup in src/lib/tools/dictionaryLookup.ts. The index is
// dynamic-imported when the tool opens, so it loads only on this
// tool page (the lazy search-index chunk shared with the dictionary
// pages) and never enters the entry/homepage bundle. The full entry
// (definition + example) loads on demand per word, also by dynamic
// import. The old 83-word built-in list (src/lib/tools/dictionary.ts)
// remains ONLY as an honest fallback while the index loads or if
// that load fails — the UI says so when it is in use.
//
// Search works EN→BN and BN→EN, exact first, then prefix/contains,
// with inflected forms and fuzzy suggestions labelled, never silent.
// Every result links to its full dictionary word page.

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { dictionaryPosLabel, dictionaryWordPath } from '../../lib/dictionaryPaths';
import { searchDictionary } from '../../lib/tools/dictionary';
import {
  lookupDictionary,
  type LookupResult,
  type SearchIndexEntry,
} from '../../lib/tools/dictionaryLookup';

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

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--heading)',
  marginBottom: 6,
};

const cardStyle: CSSProperties = {
  marginTop: 16,
  padding: '18px 16px',
};

const heroStyle: CSSProperties = {
  background: 'linear-gradient(135deg, var(--forest), var(--teal-deep))',
  borderRadius: 12,
  padding: '20px 18px',
  marginBottom: 16,
  boxShadow: 'var(--shadow-md)',
};

const heroTitleStyle: CSSProperties = {
  fontFamily: 'var(--font-head)',
  fontSize: 22,
  color: '#ffffff',
  margin: '0 0 6px',
};

const heroDescStyle: CSSProperties = {
  color: 'rgba(255, 255, 255, 0.88)',
  fontSize: 14,
  lineHeight: 1.6,
  margin: '0 0 12px',
};

const trustChipStyle: CSSProperties = {
  display: 'inline-block',
  fontSize: 12,
  fontWeight: 600,
  color: '#ffffff',
  background: 'rgba(255, 255, 255, 0.14)',
  border: '1px solid rgba(255, 255, 255, 0.45)',
  borderRadius: 999,
  padding: '4px 10px',
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const noteStyle: CSSProperties = {
  margin: '12px 0 0',
  fontSize: 13,
  color: 'var(--muted)',
};

const listStyle: CSSProperties = {
  margin: '8px 0 0',
  padding: 0,
  listStyle: 'none',
  fontSize: 15,
  lineHeight: 1.7,
};

const entryStyle: CSSProperties = {
  background: 'var(--card)',
  border: '1px solid var(--line)',
  borderRadius: 12,
  padding: '10px 12px',
  marginBottom: 8,
  boxShadow: 'var(--shadow-sm)',
};

const entryTopStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 10,
  flexWrap: 'wrap',
};

const chipRowStyle: CSSProperties = {
  display: 'flex',
  gap: 8,
  flexWrap: 'wrap',
  marginTop: 10,
};

function exampleChipStyle(): CSSProperties {
  return {
    borderRadius: 999,
    padding: '6px 14px',
    minHeight: 36,
    border: '1px solid var(--teal)',
    background: 'var(--card)',
    color: 'var(--teal-text)',
    fontWeight: 600,
    fontSize: 14,
    cursor: 'pointer',
  };
}

const EXAMPLE_WORDS = ['education', 'university', 'exam', 'শিক্ষা', 'পরীক্ষা', 'পানি'];

interface WordDetail {
  def: string;
  ex: string;
  ipa?: string;
}

type IndexState =
  | { status: 'loading' }
  | { status: 'ready'; index: SearchIndexEntry[] }
  | { status: 'failed' };

export function DictionaryTool() {
  const { t, lang } = useLanguage();
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState('');
  const [indexState, setIndexState] = useState<IndexState>({ status: 'loading' });
  const [details, setDetails] = useState<Record<string, WordDetail | 'loading' | 'failed'>>({});

  // Load the real dictionary index only when this tool opens. The
  // dynamic import keeps it in the lazy search-index chunk, out of
  // the entry/homepage bundle.
  useEffect(() => {
    let cancelled = false;
    import('../../lib/dictionary/search-index.json')
      .then((mod) => {
        if (!cancelled) {
          setIndexState({ status: 'ready', index: mod.default as SearchIndexEntry[] });
        }
      })
      .catch(() => {
        if (!cancelled) setIndexState({ status: 'failed' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const searching = query.trim() !== '';

  const results: LookupResult[] = useMemo(() => {
    if (!searching) return [];
    if (indexState.status === 'ready') return lookupDictionary(query, indexState.index, 20);
    // Fallback while loading / if the load failed: the small built-in
    // list, labelled as such in the UI below.
    return searchDictionary(query).map((entry) => ({
      entry: { w: entry.en, slug: entry.en, pos: '', bn: entry.bn },
      kind: 'exact' as const,
    }));
  }, [query, searching, indexState]);

  async function copyEntry(entryKey: string, text: string): Promise<void> {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setCopied(entryKey);
        window.setTimeout(() => setCopied(''), 2000);
      }
    } catch {
      setCopied('');
    }
  }

  async function loadDetail(slug: string): Promise<void> {
    if (details[slug]) return;
    setDetails((prev) => ({ ...prev, [slug]: 'loading' }));
    try {
      // Full entry data, on demand only — dynamic import keeps the
      // word-data chunk out of this tool's initial load too.
      const mod = await import('../../lib/dictionary');
      const word = mod.dictionaryWordBySlug(slug);
      setDetails((prev) => ({
        ...prev,
        [slug]: word ? { def: word.def, ex: word.ex, ipa: word.ipa } : 'failed',
      }));
    } catch {
      setDetails((prev) => ({ ...prev, [slug]: 'failed' }));
    }
  }

  function kindNote(kind: LookupResult['kind']): string | null {
    if (kind === 'inflected') {
      return t({ bn: 'মূল শব্দের ফলাফল', en: 'Base-word result' });
    }
    if (kind === 'fuzzy') {
      return t({ bn: 'সম্ভাব্য বানান?', en: 'Possible spelling?' });
    }
    return null;
  }

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="dictionary-title">
      <div style={heroStyle}>
        <h2 id="dictionary-title" style={heroTitleStyle}>
          {t({ bn: 'অভিধান (বাংলা–ইংরেজি)', en: 'Dictionary (Bangla–English)' })}
        </h2>
        <p style={heroDescStyle}>
          {t({
            bn: 'ইংরেজি বা বাংলা শব্দ লিখুন — Eduvelto অভিধান থেকে অর্থ, সংজ্ঞা ও উদাহরণ দেখাবে।',
            en: 'Type an English or Bangla word — see its meaning, definition and example from the Eduvelto dictionary.',
          })}
        </p>
        <span style={trustChipStyle}>
          {t({ bn: 'ইংরেজি–বাংলা অর্থ উদাহরণসহ', en: 'English–Bangla meanings with examples' })}
        </span>
      </div>
      <div>
        <label style={labelStyle} htmlFor="dictionary-query">
          {t({ bn: 'শব্দ খুঁজুন', en: 'Search a word' })}
        </label>
        <input
          id="dictionary-query"
          style={inputStyle}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t({ bn: 'যেমন: education অথবা শিক্ষা', en: 'e.g. education or শিক্ষা' })}
        />
      </div>
      <div style={chipRowStyle}>
        {EXAMPLE_WORDS.map((w) => (
          <button key={w} type="button" style={exampleChipStyle()} onClick={() => setQuery(w)}>
            {w}
          </button>
        ))}
      </div>
      {searching ? (
        <div style={resultStyle} role="status">
          {indexState.status === 'loading' ? (
            <p style={{ margin: '0 0 8px', fontSize: 14 }}>
              {t({
                bn: 'অভিধান লোড হচ্ছে — আপাতত ছোট অন্তর্নির্মিত তালিকা থেকে ফলাফল দেখানো হচ্ছে।',
                en: 'The dictionary is loading — showing results from the small built-in list meanwhile.',
              })}
            </p>
          ) : null}
          {indexState.status === 'failed' ? (
            <p style={{ margin: '0 0 8px', fontSize: 14 }}>
              {t({
                bn: 'অভিধান লোড করা যায়নি — ছোট অন্তর্নির্মিত তালিকা থেকে ফলাফল দেখানো হচ্ছে।',
                en: 'The dictionary could not be loaded — showing results from the small built-in list.',
              })}
            </p>
          ) : null}
          {results.length > 0 ? (
            <ul style={listStyle}>
              {results.map(({ entry, kind }) => {
                const key = entry.slug;
                const detail = details[key];
                const note = kindNote(kind);
                return (
                  <li key={key} style={entryStyle}>
                    <div style={entryTopStyle}>
                      <span>
                        <strong>{entry.w}</strong>
                        {entry.pos ? (
                          <span style={{ color: 'var(--muted)', fontSize: 13 }}>
                            {' '}
                            ({dictionaryPosLabel(entry.pos, lang)})
                          </span>
                        ) : null}
                        {' — '}
                        {entry.bn}
                        {note ? (
                          <span style={{ color: 'var(--muted)', fontSize: 13 }}> · {note}</span>
                        ) : null}
                      </span>
                      <button
                        type="button"
                        className="ev-btn-outline"
                        onClick={() => void copyEntry(key, `${entry.w} — ${entry.bn}`)}
                      >
                        {copied === key
                          ? t({ bn: 'কপি হয়েছে', en: 'Copied' })
                          : t({ bn: 'কপি', en: 'Copy' })}
                      </button>
                    </div>
                    {detail && detail !== 'loading' && detail !== 'failed' ? (
                      <div style={{ fontSize: 14, lineHeight: 1.7, marginTop: 6 }}>
                        {detail.ipa ? <p style={{ margin: 0 }}>{detail.ipa}</p> : null}
                        {detail.def ? (
                          <p style={{ margin: 0 }}>
                            <strong>{t({ bn: 'সংজ্ঞা: ', en: 'Definition: ' })}</strong>
                            {detail.def}
                          </p>
                        ) : null}
                        {detail.ex ? (
                          <p style={{ margin: 0 }}>
                            <strong>{t({ bn: 'উদাহরণ: ', en: 'Example: ' })}</strong>
                            {detail.ex}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                    {detail === 'failed' ? (
                      <p style={{ fontSize: 14, margin: '6px 0 0' }}>
                        {t({
                          bn: 'সংজ্ঞা ও উদাহরণ লোড করা যায়নি — পুরো শব্দের পাতায় দেখুন।',
                          en: 'The definition and example could not be loaded — see the full word page.',
                        })}
                      </p>
                    ) : null}
                    <p style={{ fontSize: 14, margin: '8px 0 0', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                      {!detail ? (
                        <button
                          type="button"
                          className="ev-btn-outline"
                          onClick={() => void loadDetail(key)}
                        >
                          {t({ bn: 'সংজ্ঞা ও উদাহরণ', en: 'Definition & example' })}
                        </button>
                      ) : detail === 'loading' ? (
                        <span>{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</span>
                      ) : null}
                      <a href={langUrl(dictionaryWordPath(entry.slug), lang)}>
                        {t({ bn: 'পুরো শব্দের পাতা →', en: 'Full word page →' })}
                      </a>
                    </p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p style={{ margin: 0, fontSize: 15 }}>
              {indexState.status === 'ready'
                ? t({
                    bn: 'এই শব্দটি অভিধানে পাওয়া যায়নি। বানান দেখে আবার চেষ্টা করুন।',
                    en: 'This word was not found in the dictionary. Check the spelling and try again.',
                  })
                : t({
                    bn: 'এই শব্দটি ছোট তালিকায় পাওয়া যায়নি।',
                    en: 'This word is not in the small built-in list.',
                  })}
            </p>
          )}
          <p style={noteStyle}>
            {t({
              bn: 'নিয়ম: প্রথমে হুবহু মিল, তারপর ওই শব্দ দিয়ে শুরু হওয়া শব্দগুলো — ইংরেজি ও বাংলা দুই দিকেই।',
              en: 'How it works: exact matches first, then words starting with your query — in both English and Bangla.',
            })}
          </p>
          <p style={{ fontSize: 14, margin: '10px 0 0', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <a href={langUrl('/dictionary', lang)}>
              {t({ bn: 'পুরো অভিধান →', en: 'Browse the full dictionary →' })}
            </a>
            <a href={langUrl('/tools/text-to-speech', lang)}>
              {t({ bn: 'শব্দটি শুনুন — টেক্সট টু স্পিচ →', en: 'Hear the word — Text to Speech →' })}
            </a>
          </p>
        </div>
      ) : (
        <p style={{ color: 'var(--muted)', fontSize: 14, margin: '14px 0 0' }}>
          {t({
            bn: 'উদাহরণ: education, university, exam — অথবা শিক্ষা, পরীক্ষা, পানি। উপরের যেকোনো শব্দে চাপ দিন।',
            en: 'Examples: education, university, exam — or শিক্ষা, পরীক্ষা, পানি. Tap any word above.',
          })}
        </p>
      )}
    </section>
  );
}
