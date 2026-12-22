// Eduvelto Games hub — rebuilt 2 Dec 2026 from the AI Mode Games Hub
// code (second link, turn 17): search, category filters, featured
// My Life card, live saved-stats on the cards (read from each game's
// own localStorage key), daily streak badge, share hub.
//
// RECONSTRUCTED (flagged): the renderGames() card template and the
// Human Benchmark getStat template — their exact markup was not
// readable on the Google page. Both are rebuilt here from the
// readable fragments + the code's own CSS classes (.card-banner,
// .tag-pill, .saved-stat, .card-body, .card-footer).
//
// The hub lists the Perfect Circle card (/games/perfect-circle,
// AI variance scoring) — the only circle game. The duplicate old
// least-squares /games/circle game was removed 7 Dec 2026
// (coordinator #8) and 301s to /games/perfect-circle. Only games
// that exist are listed — never a dead link. The AI code's standalone
// navbar is NOT duplicated — the site header already provides it;
// the streak pill lives in the hub content instead.

import { useEffect, useMemo, useState } from 'react';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import ThinLane3Guide from './ThinLane3Guide';
import { Breadcrumb } from '../components/Breadcrumb';
import { useLanguage } from '../i18n/LanguageContext';
import { langUrl } from '../lib/langRouting';
import { GAMES, toBnDigits, type GameCategory, type GameInfo } from '../lib/games';
import { AMAR_JIBON_KEY, AMAR_JIBON_KEY_EN } from '../lib/amarJibon';
import { PERFECT_CIRCLE_BEST_KEY } from '../lib/perfectCircle';
import { ALCHEMY_KEY, ALCHEMY_TOTAL } from '../lib/alchemy';
import { BENCHMARK_KEY } from '../lib/humanBenchmark';
import { SUIKA_BEST_KEY } from '../lib/suika';
import { PASSWORD_BEST_KEY } from '../lib/passwordGame';
import { HIGHER_LOWER_BEST_KEY } from '../lib/higherLower';
import { MAP_PIN_BEST_KEY } from '../lib/mapPin';
import { RUNNER_BEST_KEY } from '../lib/runner';
import { COLOR_BLIND_BEST_KEY } from '../lib/colorBlind';
import {
  gameStreakLabel,
  loadGameStreak,
  saveGameStreak,
  updateGameStreak,
} from '../lib/gameStreak';

function ghCss(): string {
  return `
.gh-streak { display: flex; justify-content: flex-end; margin-bottom: 12px; }
.gh-streak-pill { background: #fef3c7; color: #b45309; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; border: 1px solid #fde68a; }
.gh-hero { background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f766e 100%); color: #fff; padding: 36px 20px; text-align: center; border-radius: 16px; margin-bottom: 20px; }
.gh-hero h1 { font-size: 28px; font-weight: 900; margin: 0 0 8px; letter-spacing: -0.5px; }
.gh-hero p { font-size: 14px; color: #cbd5e1; max-width: 540px; margin: 0 auto; line-height: 1.5; }
.gh-search { width: 100%; background: var(--card); border: 2px solid var(--line); padding: 14px 18px; border-radius: 14px; font-size: 15px; box-shadow: 0 8px 20px rgba(0,0,0,0.08); outline: none; transition: border-color 0.2s; box-sizing: border-box; color: var(--ink); }
.gh-search:focus { border-color: #0f766e; box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.25); }
.gh-search:focus-visible { outline: 3px solid #0f766e; outline-offset: 2px; }
.gh-filters { display: flex; gap: 8px; overflow-x: auto; padding: 14px 0 4px; scrollbar-width: none; }
.gh-filters::-webkit-scrollbar { display: none; }
.gh-filter { background: var(--card); border: 1px solid var(--line); padding: 8px 16px; border-radius: 25px; font-size: 13px; font-weight: 700; color: var(--muted); cursor: pointer; white-space: nowrap; transition: all 0.15s; }
.gh-filter.active { background: #0f766e; color: #fff; border-color: #0f766e; }
.gh-featured { background: linear-gradient(120deg, #065f46, #0f766e); color: #fff; border-radius: 16px; padding: 22px; margin: 20px 0 24px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; box-shadow: 0 10px 25px rgba(15, 118, 110, 0.2); }
.gh-featured-badge { background: #facc15; color: #0f172a; font-size: 11px; font-weight: 800; padding: 3px 10px; border-radius: 12px; display: inline-block; margin-bottom: 8px; text-transform: uppercase; }
.gh-featured-info h2 { font-size: 22px; font-weight: 800; margin: 0 0 6px; }
.gh-featured-info p { font-size: 13px; color: #d1fae5; max-width: 480px; line-height: 1.5; margin: 0; }
.gh-play-featured { background: #fff; color: #065f46; text-decoration: none; padding: 12px 24px; border-radius: 12px; font-weight: 800; font-size: 14px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); transition: transform 0.15s; }
.gh-play-featured:hover { transform: scale(1.04); }
.gh-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(275px, 1fr)); gap: 16px; }
.gh-card { background: var(--card); border: 1px solid var(--line); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; transition: transform 0.2s, box-shadow 0.2s; text-decoration: none; color: inherit; }
.gh-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(0,0,0,0.08); border-color: #14b8a6; }
.gh-banner { height: 115px; display: flex; align-items: center; justify-content: center; font-size: 52px; position: relative; }
.gh-tag { position: absolute; top: 10px; right: 10px; background: rgba(0,0,0,0.55); color: #fff; font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 10px; }
.gh-saved { position: absolute; bottom: 8px; left: 10px; background: rgba(255,255,255,0.92); color: #0f172a; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 8px; }
.gh-body { padding: 14px 16px; }
.gh-body h3 { font-size: 16px; font-weight: 800; margin: 0 0 5px; color: var(--heading); }
.gh-body p { font-size: 12.5px; color: var(--muted); line-height: 1.45; margin: 0; }
.gh-foot { padding: 10px 16px; border-top: 1px solid var(--line); display: flex; justify-content: space-between; align-items: center; background: var(--card); }
.gh-cat { font-size: 11px; font-weight: 700; color: var(--muted); }
.gh-play { font-size: 13px; font-weight: 800; color: var(--teal-text); }
.gh-share { background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 20px; margin-top: 30px; text-align: center; }
.gh-share h3 { font-size: 18px; margin: 0 0 4px; color: var(--heading); }
.gh-share p { font-size: 13px; color: var(--muted); margin: 0; }
.gh-share-btn { background: #2563eb; color: #fff; border: none; padding: 11px 22px; border-radius: 10px; font-size: 14px; font-weight: 700; cursor: pointer; margin-top: 10px; }
.gh-empty { text-align: center; color: var(--muted); padding: 24px 0; font-size: 14px; }
`;
}

const FILTERS: { id: GameCategory | 'all'; icon: string; labelEn: string; labelBn: string }[] = [
  { id: 'all', icon: '🌟', labelEn: 'All Games', labelBn: 'সব গেম' },
  { id: 'viral', icon: '🔥', labelEn: 'Viral Challenges', labelBn: 'ভাইরাল চ্যালেঞ্জ' },
  { id: 'simulation', icon: '🌱', labelEn: 'Life & Tycoon', labelBn: 'জীবন ও সাম্রাজ্য' },
  { id: 'brain', icon: '🧠', labelEn: 'Brain & Memory', labelBn: 'মস্তিষ্ক ও স্মৃতি' },
  { id: 'puzzle', icon: '🧩', labelEn: 'Classic Puzzles', labelBn: 'ক্লাসিক ধাঁধা' },
];

// One circle card in the hub (Perfect Circle); the duplicate old
// /games/circle game was removed 7 Dec 2026 (coordinator #8).
const HUB_GAMES: readonly GameInfo[] = GAMES;

/** Saved-stat badge for one game, read live from localStorage (client only). */
function gameStat(g: GameInfo, lang: 'bn' | 'en'): string {
  if (typeof window === 'undefined') return '';
  const bn = lang === 'bn';
  try {
    switch (g.id) {
      case 'amar-jibon': {
        const key = bn ? AMAR_JIBON_KEY : AMAR_JIBON_KEY_EN;
        const raw = window.localStorage.getItem(key);
        if (!raw) return bn ? 'নতুন যাত্রা' : 'New Journey';
        const level = (JSON.parse(raw) as { level?: number }).level;
        return typeof level === 'number'
          ? bn
            ? `সেভ করা: লেভেল ${toBnDigits(level)}`
            : `Saved: Level ${level}`
          : bn
            ? 'নতুন যাত্রা'
            : 'New Journey';
      }
      case 'amar-jibon-3d': {
        const raw = window.localStorage.getItem('eduvelto_amar_jibon_3d_v1');
        if (!raw) return bn ? 'নতুন যাত্রা' : 'New Journey';
        const day = (JSON.parse(raw) as { day?: number }).day;
        return typeof day === 'number'
          ? bn ? `সেভ করা: দিন ${toBnDigits(day)}` : `Saved: Day ${day}`
          : bn ? 'নতুন যাত্রা' : 'New Journey';
      }
      case 'perfect-circle': {
        const b = window.localStorage.getItem(PERFECT_CIRCLE_BEST_KEY);
        if (!b) return bn ? 'এখনো খেলা হয়নি' : 'Unplayed';
        const v = parseFloat(b);
        return Number.isFinite(v) && v > 0
          ? bn
            ? `সেরা: ${v.toFixed(1)}%`
            : `Best: ${v.toFixed(1)}%`
          : bn
            ? 'এখনো খেলা হয়নি'
            : 'Unplayed';
      }
      case 'infinite-alchemy': {
        const raw = window.localStorage.getItem(ALCHEMY_KEY);
        if (!raw) return bn ? '৪/৬৫ আনলক' : '4/65 Unlocked';
        const arr = JSON.parse(raw) as unknown;
        return Array.isArray(arr)
          ? bn
            ? `পাওয়া গেছে: ${toBnDigits(arr.length)}/৬৫`
            : `Found: ${arr.length}/${ALCHEMY_TOTAL}`
          : bn
            ? '৪/৬৫ আনলক'
            : '4/65 Unlocked';
      }
      case 'human-benchmark': {
        // RECONSTRUCTED template (see file header): `Reflex: ${ms}ms`.
        const raw = window.localStorage.getItem(BENCHMARK_KEY);
        if (!raw) return bn ? 'মস্তিষ্ক পরীক্ষা করুন' : 'Test Brain';
        const reaction = (JSON.parse(raw) as { reaction?: number }).reaction;
        return typeof reaction === 'number' && reaction > 0
          ? bn
            ? `প্রতিক্রিয়া: ${reaction}ms`
            : `Reflex: ${reaction}ms`
          : bn
            ? 'মস্তিষ্ক পরীক্ষা করুন'
            : 'Test Brain';
      }
      case 'spend-billionaire-money':
        return bn ? '$১০০B প্রস্তুত' : '$100B Ready';
      case 'suika': {
        const b = window.localStorage.getItem(SUIKA_BEST_KEY);
        if (!b) return bn ? 'এখনো খেলা হয়নি' : 'Unplayed';
        const v = parseInt(b, 10);
        return Number.isFinite(v) && v > 0
          ? bn
            ? `সেরা: ${toBnDigits(v)}`
            : `Best: ${v}`
          : bn
            ? 'এখনো খেলা হয়নি'
            : 'Unplayed';
      }
      case 'password-game': {
        const raw = window.localStorage.getItem(PASSWORD_BEST_KEY);
        if (!raw) return bn ? 'এখনো খেলা হয়নি' : 'Unplayed';
        const maxRules = (JSON.parse(raw) as { maxRules?: number }).maxRules;
        return typeof maxRules === 'number' && maxRules > 0
          ? bn
            ? `সেরা: ${toBnDigits(maxRules)}/১৮`
            : `Best: ${maxRules}/18`
          : bn
            ? 'এখনো খেলা হয়নি'
            : 'Unplayed';
      }
      case 'higher-or-lower': {
        const b = window.localStorage.getItem(HIGHER_LOWER_BEST_KEY);
        if (!b) return bn ? 'এখনো খেলা হয়নি' : 'Unplayed';
        const v = parseInt(b, 10);
        return Number.isFinite(v) && v > 0
          ? bn
            ? `সেরা ধারাবাহিক: ${toBnDigits(v)}`
            : `Best streak: ${v}`
          : bn
            ? 'এখনো খেলা হয়নি'
            : 'Unplayed';
      }
      case 'map-pin': {
        const b = window.localStorage.getItem(MAP_PIN_BEST_KEY);
        if (!b) return bn ? 'এখনো খেলা হয়নি' : 'Unplayed';
        const v = parseInt(b, 10);
        return Number.isFinite(v) && v > 0
          ? bn
            ? `সেরা: ${toBnDigits(v)}`
            : `Best: ${v}`
          : bn
            ? 'এখনো খেলা হয়নি'
            : 'Unplayed';
      }
      case 'runner': {
        const b = window.localStorage.getItem(RUNNER_BEST_KEY);
        if (!b) return bn ? 'এখনো খেলা হয়নি' : 'Unplayed';
        const v = parseInt(b, 10);
        return Number.isFinite(v) && v > 0
          ? bn
            ? `সেরা: ${toBnDigits(v)}`
            : `Best: ${v}`
          : bn
            ? 'এখনো খেলা হয়নি'
            : 'Unplayed';
      }
      case 'color-blind': {
        const b = window.localStorage.getItem(COLOR_BLIND_BEST_KEY);
        if (!b) return bn ? 'এখনো খেলা হয়নি' : 'Unplayed';
        const v = parseInt(b, 10);
        return Number.isFinite(v) && v > 0
          ? bn
            ? `সেরা: ${toBnDigits(v)}`
            : `Best: ${v}`
          : bn
            ? 'এখনো খেলা হয়নি'
            : 'Unplayed';
      }
      case 'wordle':
        return bn ? 'দৈনিক ধাঁধা' : 'Daily Puzzle';
      case 'game2048':
        return bn ? 'মস্তিষ্কের ধাঁধা' : 'Brain Puzzle';
      case 'sudoku':
        return bn ? 'যুক্তির ধাঁধা' : 'Logic Puzzle';
      case 'reaction':
        return bn ? 'রিফ্লেক্স পরীক্ষা করুন' : 'Test Reflexes';
      case 'math-duel':
        return bn ? '৬০ সেকেন্ডের চ্যালেঞ্জ' : '60s Challenge';
      default:
        return '';
    }
  } catch {
    return '';
  }
}

export default function GamesHubPage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<GameCategory | 'all'>('all');
  const [streakCount, setStreakCount] = useState(1);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const data = updateGameStreak(loadGameStreak(), today, yesterday);
    saveGameStreak(data);
    setStreakCount(data.count);
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return HUB_GAMES.filter((g) => {
      const matchCat = activeCategory === 'all' || g.cat === activeCategory;
      const matchText =
        g.nameEn.toLowerCase().includes(q) ||
        g.nameBn.includes(query) ||
        g.descEn.toLowerCase().includes(q) ||
        g.descBn.includes(query);
      return matchCat && matchText;
    });
  }, [query, activeCategory]);

  const shareHub = async () => {
    const text = bn
      ? `🎮 Eduvelto গেমস হাব দেখুন! "আমার জীবন", "নিখুঁত বৃত্ত", "ইনফিনিট অ্যালকেমি" আর ব্রেইন টেস্ট ব্রাউজারেই বিনামূল্যে খেলুন: https://eduvelto.com/bn/games`
      : `🎮 Check out Eduvelto Games Hub! Play "My Life: Zero to Empire", "Draw a Perfect Circle", "Infinite Alchemy" & Brain Tests free in your browser: https://eduvelto.com/en/games`;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'Eduvelto Games Hub', text });
        return;
      }
      throw new Error('no share');
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      } catch {
        // Clipboard unavailable — nothing to show.
      }
    }
  };

  return (
    <PageShell titleBn="Eduvelto Games" titleEn="Eduvelto Games" wide maxWidth={960}>
      <style>{ghCss()}</style>
      <Breadcrumb items={[{ label: 'Eduvelto Games' }]} />

      <div className="gh-streak">
        <span className="gh-streak-pill">{gameStreakLabel(streakCount, bn ? 'bn' : 'en')}</span>
      </div>

      <div className="gh-hero">
        <h2>🎮 {bn ? 'মস্তিষ্কের খেলা ও ভাইরাল মিনি-গেম' : 'Instant Brain & Viral Mini-Games'}</h2>
        <p>
          {bn
            ? 'ডাউনলোড নেই। সাইন-আপ নেই। দুই মিনিটের পড়ার বিরতি নিন, প্রতিক্রিয়া পরীক্ষা করুন, ব্যবসায়িক সাম্রাজ্য গড়ুন, অথবা বন্ধুদের চ্যালেঞ্জ করুন!'
            : 'Zero downloads. Zero sign-ups. Take a 2-minute study break, test your reflexes, build a business empire, or challenge your friends!'}
        </p>
      </div>

      <input
        type="search"
        className="gh-search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={bn ? '🔍 গেম খুঁজুন (যেমন: জীবন, বৃত্ত, অ্যালকেমি, রিফ্লেক্স, সুডোকু)...' : '🔍 Search games (e.g., Life, Circle, Alchemy, Reflex, Sudoku)...'}
        aria-label={bn ? 'গেম খুঁজুন' : 'Search games'}
      />
      <div className="gh-filters" role="tablist">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={activeCategory === f.id}
            className={`gh-filter${activeCategory === f.id ? ' active' : ''}`}
            onClick={() => setActiveCategory(f.id)}
          >
            {f.icon} {bn ? f.labelBn : f.labelEn}
          </button>
        ))}
      </div>

      <div className="gh-featured">
        <div className="gh-featured-info">
          <span className="gh-featured-badge">
            ⭐ {bn ? 'বিশেষ ১০০-লেভেল সিমুলেটর' : 'Featured 100-Level Simulator'}
          </span>
          <h2>🌱 {bn ? 'আমার জীবন: শূন্য থেকে শিখরে' : 'My Life: Zero to Empire'}</h2>
          <p>
            {bn
              ? '১০০ টাকা নিয়ে শুরু করুন, ছোট দোকান খুলুন, বাবা-মায়ের সেবা করুন, বিয়ে করুন, অর্থনৈতিক সংকট পেরিয়ে ১০০ লেভেলে বৈশ্বিক সাম্রাজ্য গড়ুন!'
              : 'Start with $100, open a small stall, care for your parents, get married, survive economic crises, and build a global empire across 100 levels!'}
          </p>
        </div>
        <Link to={langUrl('/games/amar-jibon', lang)} className="gh-play-featured">
          {bn ? 'এখনই খেলুন →' : 'Play Now →'}
        </Link>
      </div>

      <div className="gh-grid">
        {filtered.map((g) => {
          const statText = gameStat(g, bn ? 'bn' : 'en');
          return (
            <Link key={g.id} to={langUrl(g.path, lang)} className="gh-card" aria-label={bn ? g.nameBn : g.nameEn}>
              <div className="gh-banner" style={{ background: g.bg }}>
                <span aria-hidden="true">{g.icon}</span>
                <span className="gh-tag">{bn ? g.tagBn : g.tag}</span>
                {statText ? <span className="gh-saved">{statText}</span> : null}
              </div>
              <div className="gh-body">
                <h3>{bn ? g.nameBn : g.nameEn}</h3>
                <p>{bn ? g.descBn : g.descEn}</p>
              </div>
              <div className="gh-foot">
                <span className="gh-cat">#{g.cat.toUpperCase()}</span>
                <span className="gh-play">{bn ? 'বিনামূল্যে খেলুন →' : 'Play Free →'}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="gh-empty">
          {bn ? 'এই খোঁজে কোনো গেম পাওয়া যায়নি — অন্য কিছু লিখে দেখুন।' : 'No games match this search — try something else.'}
        </p>
      )}

      <div className="gh-share">
        <h3>🏆 {bn ? 'বন্ধুদের চ্যালেঞ্জ করুন!' : 'Challenge Your Friends!'}</h3>
        <p>
          {bn
            ? 'হোয়াটসঅ্যাপ, ডিসকর্ড বা ফেসবুকে Eduvelto গেমস হাব শেয়ার করুন আর দেখুন কার স্কোর সবচেয়ে বেশি।'
            : 'Share Eduvelto Games Hub on WhatsApp, Discord, or Facebook and see who gets the highest score.'}
        </p>
        <button type="button" className="gh-share-btn" onClick={shareHub}>
          {copied ? (bn ? '✓ লিংক কপি হয়েছে' : '✓ Link copied') : bn ? '📤 গেমস হাবের লিংক শেয়ার করুন' : '📤 Share Games Hub Link'}
        </button>
      </div>

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'সব গেম লগইন ছাড়াই খেলা যায়'
          : 'All games play without login'}
      </p>
      <ThinLane3Guide cluster="hub" slug="games" />
    </PageShell>
  );
}
