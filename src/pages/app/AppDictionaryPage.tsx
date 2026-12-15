// Eduvelto app — Dictionary screen (owner-sent mockup 4, 10 Dec 2026).
//
// Search + EN→BN / BN→EN / EN→EN / Grammar tabs + word card (word, IPA,
// UK/US/Slow audio, Bangla meaning, English definition, EN+BN examples,
// synonyms & antonyms chips) + tip footer. All data is REAL: the
// 6,795-word dictionary, verified synonym records, verified Bangla
// examples — nothing is invented. Only EN→BN lookup is live in the
// app today; the other tabs are visibly marked coming soon. The tip
// links to the Edu Scanner; it makes NO OCR claim (OCR is Phase 3).
// Pronunciation is the browser's own text-to-speech — free, on-device.

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from '../../components/LangLink';
import { dictionarySlug, dictionaryWordBySlug, type DictionaryWord } from '../../lib/dictionary';
import SEARCH_INDEX from '../../lib/dictionary/search-index.json';
import { searchDictionaryIndex, type SearchIndexEntry, type SearchResult } from '../../lib/dictionarySearch';
import { verifiedWordOfDayForDate } from '../../lib/dictionaryWordOfDay';
import { synonymRecordFor } from '../../lib/dictionarySynonyms';
import { bnExampleRecordFor } from '../../lib/dictionaryBnExamples';
import { loadLocalVocabStore, removeVocabWord, saveLocalVocabStore, saveVocabWord } from '../../lib/dictionaryVocab';
import { loadWordHistory } from '../../lib/dictionaryHistory';
import { APP_SECTION_NAMES } from './appLabels';
import { APP_COLORS } from './appStyles';

const TABS = ['EN→BN', 'BN→EN', 'EN→EN', 'Grammar'] as const;

function speak(word: string, lang: string, slow: boolean): void {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = lang;
    u.rate = slow ? 0.55 : 0.95;
    window.speechSynthesis.speak(u);
  } catch {
    // Speech is a nicety — never break the screen.
  }
}

export default function AppDictionaryPage() {
  const [params] = useSearchParams();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]>('EN→BN');
  const [entry, setEntry] = useState<DictionaryWord | undefined>(undefined);
  const [notFound, setNotFound] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [voiceNote, setVoiceNote] = useState(false);
  const [savedWords, setSavedWords] = useState<string[]>([]);
  const [historyWords, setHistoryWords] = useState<string[]>([]);

  // v0.2.6 (owner 10 Dec 16:58): live prefix suggestions under the
  // search box — one word per line, word + short Bangla gloss, tap to
  // open. Debounced 150 ms; exact + prefix matches only, from the
  // real 6,795-word compact index (same engine as the website
  // dictionary search). Suggestions stay open while typing and close
  // on select / submit.
  useEffect(() => {
    const q = query.trim();
    if (q === '') {
      setDebouncedQuery('');
      setSuggestOpen(false);
      return;
    }
    const id = window.setTimeout(() => {
      setDebouncedQuery(q);
      setSuggestOpen(true);
    }, 150);
    return () => window.clearTimeout(id);
  }, [query]);

  const suggestions: SearchResult[] = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (q === '' || tab !== 'EN→BN') return [];
    const index = SEARCH_INDEX as unknown as readonly SearchIndexEntry[];
    return searchDictionaryIndex(q, index, { limit: 8 }).filter(
      (r) => r.kind === 'exact' || r.kind === 'prefix',
    );
  }, [debouncedQuery, tab]);

  function openSuggestion(word: string): void {
    setSuggestOpen(false);
    setDebouncedQuery('');
    setQuery(word);
    const found = dictionaryWordBySlug(dictionarySlug(word.toLowerCase()));
    if (found) {
      setEntry(found);
      setNotFound('');
    } else {
      setEntry(undefined);
      setNotFound(word);
    }
  }

  const wotd = useMemo(() => {
    const word = verifiedWordOfDayForDate(new Date());
    return dictionaryWordBySlug(dictionarySlug(word));
  }, []);

  // Default card: today's Word of the Day. ?w= (from Home search)
  // opens that word instead.
  useEffect(() => {
    const w = params.get('w');
    if (w) {
      const found = dictionaryWordBySlug(dictionarySlug(w));
      if (found) setEntry(found);
      else setNotFound(w);
    } else if (wotd) {
      setEntry(wotd);
    }
  }, [params, wotd]);

  // History + saved words are local-only: read client-side after mount.
  useEffect(() => {
    try {
      setSavedWords(Object.keys(loadLocalVocabStore().cards).slice(0, 10));
      setHistoryWords(loadWordHistory().slice(0, 10).map((h) => h.word));
    } catch {
      setSavedWords([]);
      setHistoryWords([]);
    }
  }, []);

  const syn = entry ? synonymRecordFor(entry.w) : undefined;
  const bnEx = entry ? bnExampleRecordFor(entry.w) : undefined;
  const isSaved = entry ? savedWords.includes(entry.w) : false;

  function submitSearch(e: React.FormEvent): void {
    e.preventDefault();
    setSuggestOpen(false);
    const q = query.trim();
    if (!q) return;
    const found = dictionaryWordBySlug(dictionarySlug(q.toLowerCase()));
    if (found) {
      setEntry(found);
      setNotFound('');
    } else {
      setEntry(undefined);
      setNotFound(q);
    }
  }

  function toggleSaved(): void {
    if (!entry) return;
    try {
      let store = loadLocalVocabStore();
      if (store.cards[entry.w]) store = removeVocabWord(store, entry.w);
      else store = saveVocabWord(store, entry.w);
      saveLocalVocabStore(store);
      setSavedWords(Object.keys(store.cards).slice(0, 10));
    } catch {
      // Local-only; never break the screen.
    }
  }

  const chipStyle: React.CSSProperties = {
    background: '#eff6ff',
    color: APP_COLORS.blue,
    border: 'none',
    borderRadius: 16,
    padding: '6px 12px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    minHeight: 32,
  };

  return (
    <div style={{ padding: '14px 16px 0' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>{APP_SECTION_NAMES.dictionary}</h1>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            type="button"
            aria-label="History"
            onClick={() => {
              setShowHistory((v) => !v);
              setShowBookmarks(false);
            }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, minHeight: 44, minWidth: 44 }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={APP_COLORS.ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Bookmarks"
            onClick={() => {
              setShowBookmarks((v) => !v);
              setShowHistory(false);
            }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, minHeight: 44, minWidth: 44 }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={APP_COLORS.ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        </div>
      </header>

      {showHistory ? (
        <div style={{ marginTop: 10, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 6 }}>Recent Lookups</div>
          {historyWords.length === 0 ? (
            <div style={{ fontSize: 13, color: APP_COLORS.muted }}>No recent activity yet.</div>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {historyWords.map((w) => (
                <li key={w}>
                  <Link to={`/app/dictionary?w=${encodeURIComponent(w)}`} style={{ fontSize: 14, fontWeight: 600, color: APP_COLORS.blue, textDecoration: 'none' }}>
                    {w}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
      {showBookmarks ? (
        <div style={{ marginTop: 10, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 6 }}>Saved Words</div>
          {savedWords.length === 0 ? (
            <div style={{ fontSize: 13, color: APP_COLORS.muted }}>No saved words yet.</div>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {savedWords.map((w) => (
                <li key={w}>
                  <Link to={`/app/dictionary?w=${encodeURIComponent(w)}`} style={{ fontSize: 14, fontWeight: 600, color: APP_COLORS.blue, textDecoration: 'none' }}>
                    {w}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {/* Search */}
      <form onSubmit={submitSearch} style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: '4px 6px 4px 12px' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={APP_COLORS.muted} strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a word..."
          aria-label="Search for a word"
          style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: 15, padding: '10px 0', background: 'transparent', color: APP_COLORS.ink }}
        />
        <button type="button" aria-label="Voice search" onClick={() => setVoiceNote((v) => !v)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, minHeight: 44, minWidth: 40 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={APP_COLORS.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="2" width="6" height="12" rx="3" />
            <path d="M5 10a7 7 0 0 0 14 0M12 19v3" />
          </svg>
        </button>
        <Link to="/app/scanner" aria-label="Scan a page" style={{ display: 'flex', alignItems: 'center', padding: 8, minHeight: 44, minWidth: 40 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={APP_COLORS.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 7V5a2 2 0 0 1 2-2h2" />
            <path d="M17 3h2a2 2 0 0 1 2 2v2" />
            <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
            <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </Link>
      </form>
      {/* v0.2.6: live suggestions, one word per line under the box. */}
      {suggestOpen && suggestions.length > 0 ? (
        <ul
          role="listbox"
          aria-label="Word suggestions"
          style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, overflow: 'hidden' }}
        >
          {suggestions.map(({ entry: hit }) => (
            <li key={hit.w} style={{ borderBottom: `1px solid ${APP_COLORS.border}` }}>
              <button
                type="button"
                role="option"
                aria-selected="false"
                onClick={() => openSuggestion(hit.w)}
                style={{ display: 'flex', alignItems: 'baseline', gap: 8, width: '100%', padding: '12px 14px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', minHeight: 44 }}
              >
                <span style={{ fontSize: 15, fontWeight: 800, color: APP_COLORS.ink, textTransform: 'capitalize' }}>{hit.w}</span>
                <span style={{ fontSize: 13, color: APP_COLORS.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {hit.bn.split(';')[0].trim()}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {voiceNote ? <div style={{ marginTop: 8, fontSize: 13, color: APP_COLORS.muted }}>Voice search is coming soon.</div> : null}

      {/* Tabs — only EN→BN is live; the rest are coming soon */}
      <div role="tablist" aria-label="Dictionary directions" style={{ display: 'flex', gap: 8, marginTop: 12, overflowX: 'auto', paddingBottom: 4 }}>
        {TABS.map((t) => {
          const live = t === 'EN→BN';
          return (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              style={{
                flexShrink: 0,
                background: tab === t ? APP_COLORS.blue : APP_COLORS.surface,
                color: tab === t ? '#ffffff' : APP_COLORS.ink,
                border: `1px solid ${tab === t ? APP_COLORS.blue : APP_COLORS.border}`,
                borderRadius: 20,
                padding: '8px 14px',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                minHeight: 40,
              }}
            >
              {t}
              {live ? '' : ' • Coming soon'}
            </button>
          );
        })}
      </div>

      {tab !== 'EN→BN' ? (
        <div style={{ marginTop: 14, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 16, fontSize: 14, color: APP_COLORS.muted }}>
          {tab} is coming soon — search words in EN→BN for now.
        </div>
      ) : notFound ? (
        <div style={{ marginTop: 14, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 800 }}>“{notFound}” not found</div>
          <div style={{ fontSize: 14, color: APP_COLORS.muted, marginTop: 4 }}>Check the spelling and try again.</div>
        </div>
      ) : entry ? (
        <section aria-label="Word card" style={{ marginTop: 14, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 16, padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
            <div>
              <div style={{ fontSize: 26, fontWeight: 800, textTransform: 'capitalize' }}>{entry.w}</div>
              {entry.ipa ? <div style={{ fontSize: 14, color: APP_COLORS.muted, marginTop: 2 }}>/{entry.ipa}/</div> : null}
            </div>
            <button
              type="button"
              aria-label={isSaved ? 'Remove from saved words' : 'Save word'}
              onClick={toggleSaved}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, minHeight: 44, minWidth: 44 }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill={isSaved ? '#fbbf24' : 'none'} stroke={isSaved ? '#b45309' : APP_COLORS.ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" />
              </svg>
            </button>
          </div>
          <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ background: '#eff6ff', color: APP_COLORS.blue, fontSize: 12, fontWeight: 800, borderRadius: 12, padding: '4px 10px' }}>{entry.pos}</span>
            <button type="button" onClick={() => speak(entry.w, 'en-GB', false)} style={chipStyle}>🇬🇧 UK</button>
            <button type="button" onClick={() => speak(entry.w, 'en-US', false)} style={chipStyle}>🇺🇸 US</button>
            <button type="button" onClick={() => speak(entry.w, 'en-US', true)} style={chipStyle}>🐢 Slow</button>
          </div>
          <div style={{ marginTop: 12, fontSize: 16, fontWeight: 800 }}>{entry.bn}</div>
          <div style={{ marginTop: 4, fontSize: 14, color: APP_COLORS.ink, lineHeight: 1.5 }}>{entry.def}</div>
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 0.5, color: APP_COLORS.muted }}>EXAMPLES</div>
            <div style={{ marginTop: 4, fontSize: 14, lineHeight: 1.5 }}>{entry.ex}</div>
            {bnEx ? <div style={{ marginTop: 4, fontSize: 14, lineHeight: 1.5, color: APP_COLORS.muted }}>{bnEx.bn}</div> : null}
          </div>
          {syn && syn.synonyms.length > 0 ? (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 0.5, color: APP_COLORS.muted }}>SYNONYMS</div>
              <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {syn.synonyms.map((s) => (
                  <Link key={s} to={`/app/dictionary?w=${encodeURIComponent(s)}`} style={chipStyle}>{s}</Link>
                ))}
              </div>
            </div>
          ) : null}
          {syn && syn.antonyms.length > 0 ? (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 0.5, color: APP_COLORS.muted }}>ANTONYMS</div>
              <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {syn.antonyms.map((s) => (
                  <Link key={s} to={`/app/dictionary?w=${encodeURIComponent(s)}`} style={chipStyle}>{s}</Link>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Tip footer — links to the real scanner; no OCR claim (Phase 3) */}
      <Link
        to="/app/scanner"
        style={{ display: 'block', marginTop: 14, background: '#eff6ff', border: `1px solid #bfdbfe`, borderRadius: 12, padding: 14, fontSize: 13, fontWeight: 600, color: APP_COLORS.blue, textDecoration: 'none', lineHeight: 1.5 }}
      >
        ✨ Scan any book page with {APP_SECTION_NAMES.scanner}
      </Link>
    </div>
  );
}
