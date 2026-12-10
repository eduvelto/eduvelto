// Eduvelto app — Home screen (owner-sent mockup 1, 10 Dec 2026, built
// exactly as shown: greeting header + search + Word of the Day + 4 cards
// + Trending Templates + Recent Activity + bottom nav).
//
// Honesty rules applied where the mockup shows data that does not exist
// yet: Recent Activity lists REAL saved vocabulary words (local, from
// the dictionary vocab store) and an honest empty state when there are
// none — never fake files. Trending Templates are real links to the
// Studio screen, visibly badged "Coming soon" (templates arrive with
// the Studio). The search really works: a dictionary word opens the
// Dictionary screen; anything else searches the tools.
// Section names: "Edu Scanner" / "Edu Studio" (owner decision 10 Dec
// 06:49). No "PRO" badge — there is no Pro tier.

import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { verifiedWordOfDayForDate } from '../../lib/dictionaryWordOfDay';
import { dictionarySlug, dictionaryWordBySlug } from '../../lib/dictionary';
import { loadLocalVocabStore, saveLocalVocabStore, saveVocabWord, removeVocabWord } from '../../lib/dictionaryVocab';
import { APP_SECTION_NAMES } from './appLabels';
import { APP_COLORS, APP_GRADIENT_MAIN, APP_GRADIENT_STUDIO, APP_GRADIENT_TOOLS } from './appStyles';

function speakWord(word: string, slow: boolean): void {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'en-US';
    u.rate = slow ? 0.55 : 0.95;
    window.speechSynthesis.speak(u);
  } catch {
    // Speech is a nicety — never break the screen.
  }
}

const cardBase: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  borderRadius: 16,
  padding: '14px 14px 12px',
  color: '#ffffff',
  textDecoration: 'none',
  minHeight: 86,
};

export default function AppHomePage() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const firstName = profile?.displayName?.trim().split(/\s+/)[0] ?? '';
  const [query, setQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [voiceNote, setVoiceNote] = useState(false);
  const [savedWords, setSavedWords] = useState<string[]>([]);
  const [wotdSaved, setWotdSaved] = useState(false);

  const wotd = useMemo(() => {
    const word = verifiedWordOfDayForDate(new Date());
    return dictionaryWordBySlug(dictionarySlug(word));
  }, []);

  // Saved vocabulary is local-only: read it client-side after mount
  // (never during SSR — localStorage does not exist there).
  useEffect(() => {
    try {
      const store = loadLocalVocabStore();
      setSavedWords(Object.keys(store.cards).slice(0, 3));
      if (wotd) setWotdSaved(Boolean(store.cards[wotd.w]));
    } catch {
      setSavedWords([]);
    }
  }, [wotd]);

  function toggleWotdSaved(): void {
    if (!wotd) return;
    try {
      let store = loadLocalVocabStore();
      if (store.cards[wotd.w]) {
        store = removeVocabWord(store, wotd.w);
        setWotdSaved(false);
      } else {
        store = saveVocabWord(store, wotd.w);
        setWotdSaved(true);
      }
      saveLocalVocabStore(store);
      setSavedWords(Object.keys(store.cards).slice(0, 3));
    } catch {
      // Saving is local-only; a failure never breaks the screen.
    }
  }

  function submitSearch(e: React.FormEvent): void {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    // A real dictionary word opens the Dictionary screen on that word;
    // anything else searches the tools.
    const entry = dictionaryWordBySlug(dictionarySlug(q.toLowerCase()));
    if (entry) {
      navigate(`/app/dictionary?w=${encodeURIComponent(entry.w)}`);
    } else {
      navigate(`/app/tools?q=${encodeURIComponent(q)}`);
    }
  }

  return (
    <div style={{ padding: '14px 16px 0' }}>
      {/* Greeting header */}
      <header style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span
          aria-hidden="true"
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            background: APP_GRADIENT_MAIN,
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
            fontWeight: 800,
            flexShrink: 0,
          }}
        >
          {(firstName || 'E').charAt(0).toUpperCase()}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 19, fontWeight: 800, lineHeight: 1.2 }}>
            Hello{firstName ? `, ${firstName}` : ''}!
          </div>
          <div style={{ fontSize: 12, color: APP_COLORS.muted }}>Eduvelto Studio</div>
        </div>
        <button
          type="button"
          aria-label="Notifications"
          onClick={() => {
            setShowNotifications((v) => !v);
            setShowMenu(false);
          }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, minHeight: 44, minWidth: 44 }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={APP_COLORS.ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.7 21a2 2 0 0 1-3.4 0" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Menu"
          onClick={() => {
            setShowMenu((v) => !v);
            setShowNotifications(false);
          }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, minHeight: 44, minWidth: 44 }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={APP_COLORS.ink} strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </header>

      {showNotifications ? (
        <div style={{ marginTop: 10, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 14, fontSize: 14, color: APP_COLORS.muted }}>
          No notifications yet.
        </div>
      ) : null}

      {showMenu ? (
        <nav aria-label="App menu" style={{ marginTop: 10, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, overflow: 'hidden' }}>
          {[
            { to: '/app', label: 'Home' },
            { to: '/app/scanner', label: APP_SECTION_NAMES.scanner },
            { to: '/app/tools', label: APP_SECTION_NAMES.tools },
            { to: '/app/dictionary', label: 'Dictionary' },
            { to: '/app/studio', label: APP_SECTION_NAMES.studio },
            { to: '/app/files', label: 'My Files & Projects' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setShowMenu(false)}
              style={{ display: 'block', padding: '12px 16px', fontSize: 15, fontWeight: 600, color: APP_COLORS.ink, textDecoration: 'none', borderBottom: `1px solid ${APP_COLORS.border}` }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}

      {/* Search */}
      <form onSubmit={submitSearch} style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: '4px 6px 4px 12px' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={APP_COLORS.muted} strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search words, design templates, or tools..."
          aria-label="Search words, design templates, or tools"
          style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: 15, padding: '10px 0', background: 'transparent', color: APP_COLORS.ink }}
        />
        <button
          type="button"
          aria-label="Voice search"
          onClick={() => setVoiceNote((v) => !v)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, minHeight: 44, minWidth: 40 }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={APP_COLORS.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="2" width="6" height="12" rx="3" />
            <path d="M5 10a7 7 0 0 0 14 0M12 19v3" />
          </svg>
        </button>
        <Link to="/app/scanner" aria-label="Scan to search" style={{ display: 'flex', alignItems: 'center', padding: 8, minHeight: 44, minWidth: 40 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={APP_COLORS.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 7V5a2 2 0 0 1 2-2h2" />
            <path d="M17 3h2a2 2 0 0 1 2 2v2" />
            <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
            <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </Link>
      </form>
      {voiceNote ? (
        <div style={{ marginTop: 8, fontSize: 13, color: APP_COLORS.muted }}>Voice search is coming soon.</div>
      ) : null}

      {/* Word of the Day — real data from the verified pool */}
      {wotd ? (
        <section aria-label="Word of the day" style={{ marginTop: 14, borderRadius: 18, background: APP_GRADIENT_MAIN, color: '#ffffff', padding: 16, position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 11, letterSpacing: 1, fontWeight: 700, opacity: 0.9 }}>📖 WORD OF THE DAY</span>
            <button
              type="button"
              aria-label={wotdSaved ? 'Remove from saved words' : 'Save word'}
              onClick={toggleWotdSaved}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, minHeight: 40, minWidth: 40 }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill={wotdSaved ? '#fbbf24' : 'none'} stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" />
              </svg>
            </button>
          </div>
          <Link to={`/app/dictionary?w=${encodeURIComponent(wotd.w)}`} style={{ color: '#ffffff', textDecoration: 'none' }}>
            <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{wotd.w.charAt(0).toUpperCase() + wotd.w.slice(1)}</div>
            {wotd.ipa ? (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  speakWord(wotd.w, false);
                }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ffffff', fontSize: 14, padding: '2px 0', opacity: 0.95 }}
              >
                /{wotd.ipa}/ 🔊
              </button>
            ) : null}
            <div style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>{wotd.bn}</div>
            <div style={{ fontSize: 13, opacity: 0.92, marginTop: 4, lineHeight: 1.45 }}>{wotd.def}</div>
            <div style={{ fontSize: 13, opacity: 0.92, marginTop: 4, fontStyle: 'italic', lineHeight: 1.45 }}>{wotd.ex}</div>
          </Link>
        </section>
      ) : null}

      {/* 4 section cards */}
      <section aria-label="Sections" style={{ marginTop: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Link to="/app/dictionary" style={{ ...cardBase, background: APP_COLORS.blue }}>
          <span style={{ fontSize: 22 }} aria-hidden="true">📖</span>
          <span style={{ fontSize: 16, fontWeight: 800 }}>{APP_SECTION_NAMES.dictionary}</span>
          <span style={{ fontSize: 12, opacity: 0.92 }}>EN ↔ BN Lookup</span>
        </Link>
        <Link to="/app/scanner" style={{ ...cardBase, background: APP_COLORS.navy }}>
          <span style={{ fontSize: 22 }} aria-hidden="true">📷</span>
          <span style={{ fontSize: 16, fontWeight: 800 }}>{APP_SECTION_NAMES.scanner}</span>
          <span style={{ fontSize: 12, opacity: 0.92 }}>Scan to PDF & OCR</span>
        </Link>
        <Link to="/app/studio" style={{ ...cardBase, background: APP_GRADIENT_STUDIO }}>
          <span style={{ fontSize: 22 }} aria-hidden="true">🎨</span>
          <span style={{ fontSize: 16, fontWeight: 800 }}>{APP_SECTION_NAMES.studio}</span>
          <span style={{ fontSize: 12, opacity: 0.92 }}>Posters, Logos & Art</span>
        </Link>
        <Link to="/app/tools" style={{ ...cardBase, background: APP_GRADIENT_TOOLS }}>
          <span style={{ fontSize: 22 }} aria-hidden="true">🧰</span>
          <span style={{ fontSize: 16, fontWeight: 800 }}>{APP_SECTION_NAMES.tools}</span>
          <span style={{ fontSize: 12, opacity: 0.92 }}>300+ Utility Tools</span>
        </Link>
      </section>

      {/* Trending Templates — previews link to the Studio screen; the
          templates themselves arrive with the Studio (coming soon). */}
      <section aria-label="Trending templates" style={{ marginTop: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>Trending Templates</h2>
          <Link to="/app/studio" style={{ fontSize: 13, fontWeight: 700, color: APP_COLORS.blue, textDecoration: 'none' }}>
            See All &gt;
          </Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 10 }}>
          {[
            { title: 'Exam Notice Poster', bg: 'linear-gradient(135deg, #dbeafe, #ffffff)', accent: APP_COLORS.blue },
            { title: 'Facebook Cover Design', bg: 'linear-gradient(135deg, #ede9fe, #ffffff)', accent: APP_COLORS.violet },
          ].map((tpl) => (
            <Link key={tpl.title} to="/app/studio" style={{ textDecoration: 'none', color: APP_COLORS.ink }}>
              <div style={{ background: tpl.bg, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 14, minHeight: 96, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: tpl.accent }}>Eduvelto</span>
                <span style={{ fontSize: 14, fontWeight: 800, lineHeight: 1.3 }}>{tpl.title}</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: APP_COLORS.blue, background: '#dbeafe', borderRadius: 999, padding: '2px 8px' }}>Coming soon</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Activity — real saved words only, honest empty state */}
      <section aria-label="Recent activity" style={{ marginTop: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>Recent Activity</h2>
          <Link to="/app/files" style={{ fontSize: 13, fontWeight: 700, color: APP_COLORS.blue, textDecoration: 'none' }}>
            See all files &gt;
          </Link>
        </div>
        {savedWords.length === 0 ? (
          <div style={{ marginTop: 10, background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 16, fontSize: 14, color: APP_COLORS.muted }}>
            No files yet — scan your first page or save a word.
            <div style={{ marginTop: 10 }}>
              <Link to="/app/scanner" style={{ display: 'inline-block', background: APP_GRADIENT_MAIN, color: '#ffffff', fontWeight: 700, fontSize: 14, padding: '10px 18px', borderRadius: 10, textDecoration: 'none' }}>
                Scan Now
              </Link>
            </div>
          </div>
        ) : (
          <ul style={{ listStyle: 'none', margin: '10px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {savedWords.map((w) => (
              <li key={w} style={{ background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 12 }}>
                <Link to={`/app/dictionary?w=${encodeURIComponent(w)}`} style={{ textDecoration: 'none', color: APP_COLORS.ink }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 15, fontWeight: 700 }}>Saved Word: {w.charAt(0).toUpperCase() + w.slice(1)}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#b45309' }}>⭐ Saved</span>
                  </div>
                  <div style={{ fontSize: 12, color: APP_COLORS.muted, marginTop: 2 }}>Vocabulary</div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
