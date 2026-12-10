// Eduvelto app — Home screen (owner-sent mockup 1, 10 Dec 2026,
// matched EXACTLY 10 Dec 10:45 "arokom hobe": greeting header +
// PRO badge + search + Word of the Day + 4 cards + Trending
// Templates + Recent Activity + bottom nav).
//
// Honesty rules applied where the mockup shows data that does not
// exist yet: Recent Activity lists REAL rows only — files the user
// actually exported from the in-app scanner (appRecentFiles store)
// and words actually saved (vocabulary store) — never fake files;
// an honest empty state when there are none. Trending Templates
// are real links to the Studio screen, visibly badged "Coming
// soon" (templates arrive with the Studio). The search really
// works: a dictionary word opens the Dictionary screen; anything
// else searches the tools.
// Section names: "Edu Scanner" / "Edu Studio" (owner decision 10
// Dec 06:49). The PRO badge stays (mockup, owner 10 Dec 10:45) —
// it is a badge on the header, not a paywall: nothing in the app
// is gated behind it.

import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { verifiedWordOfDayForDate } from '../../lib/dictionaryWordOfDay';
import { wordOfDayEntryFor, type WordOfDayEntry } from '../../lib/wordOfDayEntries';
import { loadLocalVocabStore, saveLocalVocabStore, saveVocabWord, removeVocabWord } from '../../lib/dictionaryVocab';
import { loadAppRecentFiles } from '../../lib/appRecentFiles';
import { APP_SECTION_NAMES } from './appLabels';
import {
  APP_COLORS,
  APP_GRADIENT_DICTIONARY,
  APP_GRADIENT_MAIN,
  APP_GRADIENT_SCANNER,
  APP_GRADIENT_STUDIO,
  APP_GRADIENT_TOOLS,
} from './appStyles';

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

/** "Hello, Mizan!" — the mockup greets the owner by his name. The
 *  signed-in profile is "Ali Hasan Mohammed Mizan", so the first
 *  token would read "Ali"; prefer "Mizan" when it is in the name. */
function greetingName(displayName: string | null | undefined): string {
  const name = (displayName ?? '').trim();
  if (!name) return '';
  if (name.includes('Mizan')) return 'Mizan';
  return name.split(/\s+/)[0] ?? '';
}

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

function relativeDay(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const day = (a: Date) => Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const diff = Math.round((day(now) - day(d)) / 86_400_000);
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return `${diff} days ago`;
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

/** Icon tile inside a section card (mockup: white translucent square). */
function CardIcon({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: 36,
        height: 36,
        borderRadius: 10,
        background: 'rgba(255,255,255,0.22)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6,
      }}
    >
      {children}
    </span>
  );
}

const ICON_STROKE = '#ffffff';

function BookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={ICON_STROKE} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

function ScanIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={ICON_STROKE} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 3H5a2 2 0 0 0-2 2v3" />
      <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
      <path d="M3 16v3a2 2 0 0 0 2 2h3" />
      <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
    </svg>
  );
}

function PaletteIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={ICON_STROKE} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21a9 9 0 1 1 9-9c0 1.5-1 2-2 2h-2.5a2.5 2.5 0 0 1-2.5-2.5V9a2 2 0 0 0-2-2z" />
      <circle cx="7.5" cy="11.5" r="1" fill={ICON_STROKE} stroke="none" />
      <circle cx="12" cy="7.5" r="1" fill={ICON_STROKE} stroke="none" />
      <circle cx="16.5" cy="11.5" r="1" fill={ICON_STROKE} stroke="none" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={ICON_STROKE} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function SpeakerIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H2v6h4l5 4z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    </svg>
  );
}

/** Person avatar (mockup: flat illustration in a light-blue circle). */
function AvatarIcon() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="22" cy="22" r="22" fill="#dbeafe" />
      <path d="M8 44a14 14 0 0 1 28 0z" fill="#2563eb" />
      <circle cx="22" cy="18" r="8" fill="#f7c9a0" />
      <path d="M14 18a8 8 0 0 1 16 0v-1a8 8 0 0 0-16 0z" fill="#1e293b" />
    </svg>
  );
}

interface ActivityRow {
  key: string;
  icon: 'doc' | 'word';
  name: string;
  sub: string;
  pill: 'Scanned' | 'Saved';
  to: string;
  /** ISO date-time, for newest-first sort. */
  at: string;
}

export default function AppHomePage() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const firstName = greetingName(profile?.displayName);
  const [query, setQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [voiceNote, setVoiceNote] = useState(false);
  const [activity, setActivity] = useState<ActivityRow[]>([]);
  const [wotdSaved, setWotdSaved] = useState(false);

  // Word of the Day — real data from the verified pool, from the
  // LIGHT generated module (wordOfDayEntries, 498 pool entries).
  // The full 6,795-word dictionary is NOT imported here, so it no
  // longer blocks the first paint (v0.2.2 speed work).
  const wotd: WordOfDayEntry | undefined = useMemo(() => {
    const word = verifiedWordOfDayForDate(new Date());
    return wordOfDayEntryFor(word);
  }, []);

  // Recent Activity — REAL rows only: scanned exports + saved words,
  // newest first, max 3. Read client-side after mount (localStorage
  // does not exist during SSR).
  useEffect(() => {
    try {
      const rows: ActivityRow[] = [];
      for (const f of loadAppRecentFiles()) {
        rows.push({
          key: `file-${f.at}-${f.name}`,
          icon: 'doc',
          name: f.name,
          sub: `${formatSize(f.size)} • ${relativeDay(f.at)}`,
          pill: 'Scanned',
          to: '/app/files',
          at: f.at,
        });
      }
      const store = loadLocalVocabStore();
      for (const card of Object.values(store.cards)) {
        rows.push({
          key: `word-${card.word}`,
          icon: 'word',
          name: `Saved Word: ${card.word.charAt(0).toUpperCase() + card.word.slice(1)}`,
          sub: 'Vocabulary',
          pill: 'Saved',
          to: `/app/dictionary?w=${encodeURIComponent(card.word)}`,
          at: card.savedAt,
        });
      }
      rows.sort((a, b) => b.at.localeCompare(a.at));
      setActivity(rows.slice(0, 3));
      if (wotd) setWotdSaved(Boolean(store.cards[wotd.w]));
    } catch {
      setActivity([]);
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
    } catch {
      // Saving is local-only; a failure never breaks the screen.
    }
  }

  async function submitSearch(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    // The full dictionary loads ONLY when the user actually searches
    // (dynamic import) — never before the first paint.
    const { dictionarySlug, dictionaryWordBySlug } = await import('../../lib/dictionary');
    const entry = dictionaryWordBySlug(dictionarySlug(q.toLowerCase()));
    if (entry) {
      navigate(`/app/dictionary?w=${encodeURIComponent(entry.w)}`);
    } else {
      navigate(`/app/tools?q=${encodeURIComponent(q)}`);
    }
  }

  return (
    <div style={{ padding: '14px 16px 0' }}>
      {/* Greeting header — mockup: avatar + "Hello, Mizan!" + "Eduvelto
          Studio" + PRO badge; bell + menu on the right. */}
      <header style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <AvatarIcon />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 19, fontWeight: 800, lineHeight: 1.2 }}>
            Hello{firstName ? `, ${firstName}` : ''}!
          </div>
          <div style={{ fontSize: 12, color: APP_COLORS.muted, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>Eduvelto Studio</span>
            <span
              style={{
                background: APP_GRADIENT_MAIN,
                color: '#ffffff',
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: 0.5,
                padding: '2px 7px',
                borderRadius: 999,
              }}
            >
              PRO
            </span>
          </div>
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

      {/* Word of the Day — real data from the verified pool. Mockup:
          blue->purple gradient with concentric circles, book icon +
          "WORD OF THE DAY", star top-right, word + IPA + speaker,
          Bangla meaning, English definition, example, speaker pill
          bottom-right. */}
      {wotd ? (
        <section aria-label="Word of the day" style={{ marginTop: 14, borderRadius: 18, background: APP_GRADIENT_MAIN, color: '#ffffff', padding: 16, position: 'relative', overflow: 'hidden' }}>
          <svg
            aria-hidden="true"
            style={{ position: 'absolute', right: -30, top: -30, pointerEvents: 'none' }}
            width="220"
            height="220"
            viewBox="0 0 220 220"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.14"
          >
            <circle cx="110" cy="110" r="40" />
            <circle cx="110" cy="110" r="70" />
            <circle cx="110" cy="110" r="100" />
          </svg>
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 11, letterSpacing: 1, fontWeight: 700, opacity: 0.95, display: 'flex', alignItems: 'center', gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                </svg>
                WORD OF THE DAY
              </span>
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
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ffffff', fontSize: 14, padding: '2px 0', opacity: 0.95, display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <span>/{wotd.ipa}/</span>
                  <SpeakerIcon size={15} />
                </button>
              ) : null}
              <div style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>{wotd.bn}</div>
              <div style={{ fontSize: 13, opacity: 0.92, marginTop: 4, lineHeight: 1.45 }}>{wotd.def}</div>
              <div style={{ fontSize: 13, opacity: 0.92, marginTop: 4, fontStyle: 'italic', lineHeight: 1.45 }}>{wotd.ex}</div>
            </Link>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
              <button
                type="button"
                aria-label="Listen to the word of the day"
                onClick={() => speakWord(wotd.w, false)}
                style={{ background: 'rgba(255,255,255,0.22)', border: 'none', cursor: 'pointer', borderRadius: 10, padding: 8, minHeight: 36, minWidth: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <SpeakerIcon size={16} />
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {/* 4 section cards — mockup: icon in a translucent square,
          title + subtitle, one gradient each. */}
      <section aria-label="Sections" style={{ marginTop: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Link to="/app/dictionary" style={{ ...cardBase, background: APP_GRADIENT_DICTIONARY }}>
          <CardIcon><BookIcon /></CardIcon>
          <span style={{ fontSize: 16, fontWeight: 800 }}>{APP_SECTION_NAMES.dictionary}</span>
          <span style={{ fontSize: 12, opacity: 0.92 }}>EN ↔ BN Lookup</span>
        </Link>
        <Link to="/app/scanner" style={{ ...cardBase, background: APP_GRADIENT_SCANNER }}>
          <CardIcon><ScanIcon /></CardIcon>
          <span style={{ fontSize: 16, fontWeight: 800 }}>{APP_SECTION_NAMES.scanner}</span>
          <span style={{ fontSize: 12, opacity: 0.92 }}>Scan to PDF & OCR</span>
        </Link>
        <Link to="/app/studio" style={{ ...cardBase, background: APP_GRADIENT_STUDIO }}>
          <CardIcon><PaletteIcon /></CardIcon>
          <span style={{ fontSize: 16, fontWeight: 800 }}>{APP_SECTION_NAMES.studio}</span>
          <span style={{ fontSize: 12, opacity: 0.92 }}>Posters, Logos & Art</span>
        </Link>
        <Link to="/app/tools" style={{ ...cardBase, background: APP_GRADIENT_TOOLS }}>
          <CardIcon><GridIcon /></CardIcon>
          <span style={{ fontSize: 16, fontWeight: 800 }}>{APP_SECTION_NAMES.tools}</span>
          <span style={{ fontSize: 12, opacity: 0.92 }}>300+ Utility Tools</span>
        </Link>
      </section>

      {/* Trending Templates — mockup: poster thumbnails + titles,
          "See All" on the right. The thumbnails are small SVG poster
          previews; the templates themselves arrive with the Studio,
          so each card carries a small "Coming soon" pill. */}
      <section aria-label="Trending templates" style={{ marginTop: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>Trending Templates</h2>
          <Link to="/app/studio" style={{ fontSize: 13, fontWeight: 700, color: APP_COLORS.blue, textDecoration: 'none' }}>
            See All &gt;
          </Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 10 }}>
          <Link to="/app/studio" style={{ textDecoration: 'none', color: APP_COLORS.ink }}>
            <div style={{ background: '#ffffff', border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ position: 'relative', background: '#f1f5f9' }}>
                <svg width="100%" height="96" viewBox="0 0 160 96" aria-hidden="true" style={{ display: 'block' }}>
                  <rect width="160" height="96" fill="#ffffff" />
                  <rect width="160" height="22" fill="#2563eb" />
                  <text x="10" y="15" fontSize="8" fontWeight="800" fill="#ffffff" fontFamily="system-ui, sans-serif">EDUVELTO</text>
                  <text x="10" y="40" fontSize="10" fontWeight="800" fill="#0f172a" fontFamily="system-ui, sans-serif">Exam Notice</text>
                  <text x="10" y="53" fontSize="10" fontWeight="800" fill="#0f172a" fontFamily="system-ui, sans-serif">Poster</text>
                  <rect x="10" y="60" width="70" height="4" rx="2" fill="#cbd5e1" />
                  <rect x="10" y="68" width="52" height="4" rx="2" fill="#e2e8f0" />
                  <rect x="10" y="76" width="62" height="4" rx="2" fill="#e2e8f0" />
                  <rect x="96" y="32" width="54" height="52" rx="6" fill="#dbeafe" />
                  <rect x="104" y="40" width="38" height="20" rx="3" fill="#2563eb" />
                  <rect x="104" y="64" width="38" height="4" rx="2" fill="#93c5fd" />
                  <rect x="104" y="72" width="26" height="4" rx="2" fill="#bfdbfe" />
                  <rect x="0" y="90" width="160" height="6" fill="#d9a441" />
                </svg>
                <span style={{ position: 'absolute', top: 8, right: 8, fontSize: 10, fontWeight: 700, color: APP_COLORS.blue, background: '#dbeafe', borderRadius: 999, padding: '2px 8px' }}>Coming soon</span>
              </div>
              <div style={{ padding: '10px 12px', fontSize: 14, fontWeight: 800, lineHeight: 1.3 }}>Exam Notice Poster</div>
            </div>
          </Link>
          <Link to="/app/studio" style={{ textDecoration: 'none', color: APP_COLORS.ink }}>
            <div style={{ background: '#ffffff', border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ position: 'relative', background: '#f1f5f9' }}>
                <svg width="100%" height="96" viewBox="0 0 160 96" aria-hidden="true" style={{ display: 'block' }}>
                  <rect width="160" height="96" fill="#ffffff" />
                  <text x="10" y="18" fontSize="8" fontWeight="800" fill="#7c3aed" fontFamily="system-ui, sans-serif">EDUVELTO</text>
                  <text x="10" y="36" fontSize="10" fontWeight="800" fill="#0f172a" fontFamily="system-ui, sans-serif">Business Cover</text>
                  <text x="10" y="49" fontSize="10" fontWeight="800" fill="#0f172a" fontFamily="system-ui, sans-serif">Design</text>
                  <rect x="10" y="56" width="56" height="4" rx="2" fill="#cbd5e1" />
                  <rect x="10" y="64" width="40" height="4" rx="2" fill="#e2e8f0" />
                  <rect x="86" y="58" width="12" height="26" rx="2" fill="#2563eb" />
                  <rect x="102" y="46" width="12" height="38" rx="2" fill="#7c3aed" />
                  <rect x="118" y="34" width="12" height="50" rx="2" fill="#2563eb" />
                  <rect x="134" y="52" width="12" height="32" rx="2" fill="#c2410c" />
                  <rect x="86" y="84" width="60" height="2" fill="#e2e8f0" />
                </svg>
                <span style={{ position: 'absolute', top: 8, right: 8, fontSize: 10, fontWeight: 700, color: APP_COLORS.blue, background: '#dbeafe', borderRadius: 999, padding: '2px 8px' }}>Coming soon</span>
              </div>
              <div style={{ padding: '10px 12px', fontSize: 14, fontWeight: 800, lineHeight: 1.3 }}>Facebook Cover Design</div>
            </div>
          </Link>
        </div>
      </section>

      {/* Recent Activity — mockup rows: icon tile + file name + size/date
          + status pill. REAL rows only (scanned exports + saved words);
          honest empty state when there is nothing yet. */}
      <section aria-label="Recent activity" style={{ marginTop: 20 }}>
        <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>Recent Activity</h2>
        {activity.length === 0 ? (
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
            {activity.map((row) => (
              <li key={row.key} style={{ background: APP_COLORS.surface, border: `1px solid ${APP_COLORS.border}`, borderRadius: 12, padding: 12 }}>
                <Link to={row.to} style={{ textDecoration: 'none', color: APP_COLORS.ink, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    aria-hidden="true"
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: row.icon === 'doc' ? '#eff6ff' : '#ede9fe',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      fontSize: 16,
                      fontWeight: 800,
                      color: APP_COLORS.blue,
                    }}
                  >
                    {row.icon === 'doc' ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={APP_COLORS.blue} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <path d="M14 2v6h6" />
                        <path d="M16 13H8M16 17H8M10 9H8" />
                      </svg>
                    ) : (
                      'W'
                    )}
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 15, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.name}</span>
                    <span style={{ display: 'block', fontSize: 12, color: APP_COLORS.muted, marginTop: 2 }}>{row.sub}</span>
                  </span>
                  {row.pill === 'Scanned' ? (
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#15803d', background: '#dcfce7', borderRadius: 999, padding: '4px 10px', flexShrink: 0 }}>Scanned</span>
                  ) : (
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#b45309', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" />
                      </svg>
                      Saved
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
