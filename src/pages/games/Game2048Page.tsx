// 2048 (2 Dec 2026, Eduvelto Games).
//
// Classic sliding-tile 2048: arrow keys / WASD / swipe / on-screen
// arrows. Best score lives in localStorage; shareable result card.
// No login, no Firestore.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  canMove2048,
  game2048ShareText,
  hasWon2048,
  load2048Stats,
  move2048,
  newGame2048,
  record2048Best,
  record2048Start,
  spawnTile2048,
  toBnDigits,
  type Board2048,
  type Direction2048,
  type Stats2048,
} from '../../lib/games';

const TILE_STYLE: Record<number, { bg: string; fg: string; fontSize: number }> = {
  2: { bg: '#f4f1e9', fg: '#142b3b', fontSize: 26 },
  4: { bg: '#efe6c8', fg: '#142b3b', fontSize: 26 },
  8: { bg: '#f2b179', fg: '#ffffff', fontSize: 26 },
  16: { bg: '#f59563', fg: '#ffffff', fontSize: 26 },
  32: { bg: '#f67c5f', fg: '#ffffff', fontSize: 26 },
  64: { bg: '#f65e3b', fg: '#ffffff', fontSize: 26 },
  128: { bg: '#edcf72', fg: '#ffffff', fontSize: 24 },
  256: { bg: '#edcc61', fg: '#ffffff', fontSize: 24 },
  512: { bg: '#edc850', fg: '#ffffff', fontSize: 24 },
  1024: { bg: '#edc53f', fg: '#ffffff', fontSize: 20 },
  2048: { bg: '#d9a441', fg: '#ffffff', fontSize: 20 },
};

function tileStyle(v: number): { bg: string; fg: string; fontSize: number } {
  return TILE_STYLE[v] ?? { bg: '#3c3a32', fg: '#ffffff', fontSize: 18 };
}

export default function Game2048Page() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const boardRef = useRef<Board2048>(newGame2048());
  const scoreRef = useRef(0);
  const wonRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [board, setBoard] = useState<Board2048>(boardRef.current);
  const [score, setScore] = useState(0);
  const [stats, setStats] = useState<Stats2048 | null>(null);
  const [won, setWon] = useState(false);
  const [wonDismissed, setWonDismissed] = useState(false);
  const [over, setOver] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setStats((prev) => {
      const base = prev ?? load2048Stats();
      return record2048Start(base);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const doMove = useCallback((dir: Direction2048) => {
    const res = move2048(boardRef.current, dir);
    if (!res.moved) return;
    const spawned = spawnTile2048(res.board) ?? res.board;
    boardRef.current = spawned;
    scoreRef.current += res.gained;
    setBoard(spawned);
    setScore(scoreRef.current);
    setStats((prev) => {
      const base = prev ?? load2048Stats();
      return record2048Best(base, scoreRef.current);
    });
    if (!wonRef.current && hasWon2048(spawned)) {
      wonRef.current = true;
      setWon(true);
    }
    if (!canMove2048(spawned)) setOver(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, Direction2048> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
        w: 'up',
        s: 'down',
        a: 'left',
        d: 'right',
        W: 'up',
        S: 'down',
        A: 'left',
        D: 'right',
      };
      const dir = map[e.key];
      if (!dir) return;
      e.preventDefault();
      doMove(dir);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doMove]);

  const newGame = () => {
    boardRef.current = newGame2048();
    scoreRef.current = 0;
    wonRef.current = false;
    setBoard(boardRef.current);
    setScore(0);
    setWon(false);
    setWonDismissed(false);
    setOver(false);
    setCopied(false);
    setNotice('');
    setStats((prev) => {
      const base = prev ?? load2048Stats();
      return record2048Start(base);
    });
  };

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    doMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
  };

  const shareResult = async () => {
    const text = game2048ShareText(score, stats?.best ?? score, bn ? 'bn' : 'en');
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ text });
        return;
      }
      throw new Error('no share');
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      } catch {
        setNotice(bn ? 'কপি করা যায়নি — আবার চেষ্টা করুন।' : 'Could not copy — try again.');
      }
    }
  };

  return (
    <PageShell titleBn="২০৪৮" titleEn="2048" wide maxWidth={560}>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? '২০৪৮' : '2048' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'তীর চিহ্ন, WASD, আঙুলে টান বা নিচের বোতামে টাইল সরান। একই সংখ্যা মিললে যোগ হয় — ২০৪৮ বানান।'
          : 'Move tiles with arrow keys, WASD, a swipe, or the buttons below. Matching tiles merge — reach 2048.'}
      </p>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 12 }}>
        <div
          style={{
            padding: '8px 16px',
            borderRadius: 10,
            background: 'var(--card)',
            border: '1px solid var(--line)',
            textAlign: 'center',
            minWidth: 110,
          }}
        >
          <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 700 }}>
            {bn ? 'স্কোর' : 'Score'}
          </div>
          <div data-testid="score-2048" style={{ fontSize: 22, fontWeight: 800, color: 'var(--heading)' }}>
            {bn ? toBnDigits(score) : score}
          </div>
        </div>
        <div
          style={{
            padding: '8px 16px',
            borderRadius: 10,
            background: 'var(--card)',
            border: '1px solid var(--line)',
            textAlign: 'center',
            minWidth: 110,
          }}
        >
          <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 700 }}>
            {bn ? 'সেরা' : 'Best'}
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--heading)' }}>
            {bn ? toBnDigits(stats?.best ?? 0) : (stats?.best ?? 0)}
          </div>
        </div>
      </div>

      <div
        data-testid="board-2048"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 8,
          padding: 8,
          borderRadius: 12,
          background: '#0a3d2c',
          maxWidth: 420,
          margin: '0 auto 12px',
          touchAction: 'none',
        }}
        role="grid"
        aria-label={bn ? '২০৪৮ বোর্ড' : '2048 board'}
      >
        {board.map((v, i) => {
          const s = v === 0 ? null : tileStyle(v);
          return (
            <div
              key={i}
              role="gridcell"
              data-value={v}
              style={{
                aspectRatio: '1',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: v === 0 ? 'rgba(255,255,255,0.08)' : s?.bg,
                color: s?.fg,
                fontWeight: 800,
                fontSize: s?.fontSize ?? 26,
              }}
            >
              {v === 0 ? '' : bn ? toBnDigits(v) : v}
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 52px)',
          gridTemplateRows: 'repeat(2, 52px)',
          gap: 6,
          justifyContent: 'center',
          marginBottom: 12,
        }}
      >
        <span />
        <button type="button" data-testid="dpad-up" onClick={() => doMove('up')} className="ev-btn ev-btn-outline" aria-label={bn ? 'উপরে' : 'Up'}>
          ↑
        </button>
        <span />
        <button type="button" data-testid="dpad-left" onClick={() => doMove('left')} className="ev-btn ev-btn-outline" aria-label={bn ? 'বামে' : 'Left'}>
          ←
        </button>
        <button type="button" data-testid="dpad-down" onClick={() => doMove('down')} className="ev-btn ev-btn-outline" aria-label={bn ? 'নিচে' : 'Down'}>
          ↓
        </button>
        <button type="button" data-testid="dpad-right" onClick={() => doMove('right')} className="ev-btn ev-btn-outline" aria-label={bn ? 'ডানে' : 'Right'}>
          →
        </button>
      </div>

      {won && !wonDismissed ? (
        <div
          role="alert"
          style={{
            padding: 16,
            borderRadius: 12,
            border: '1px solid var(--line)',
            background: 'var(--card)',
            textAlign: 'center',
            marginBottom: 12,
          }}
        >
          <p style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 800, color: 'var(--heading)' }}>
            {bn ? '🎉 ২০৪৮ বানিয়ে ফেলেছেন!' : '🎉 You reached 2048!'}
          </p>
          <button type="button" onClick={() => setWonDismissed(true)} className="ev-btn ev-btn-gold">
            {bn ? 'খেলা চালিয়ে যান' : 'Keep playing'}
          </button>
        </div>
      ) : null}

      {over ? (
        <div
          role="alert"
          style={{
            padding: 16,
            borderRadius: 12,
            border: '1px solid var(--line)',
            background: 'var(--card)',
            textAlign: 'center',
            marginBottom: 12,
          }}
        >
          <p style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 800, color: 'var(--heading)' }}>
            {bn ? 'খেলা শেষ — আর কোনো চাল নেই!' : 'Game over — no moves left!'}
          </p>
          <p style={{ margin: '0 0 12px', fontSize: 15, color: 'var(--muted)' }}>
            {bn ? `স্কোর: ${toBnDigits(score)}` : `Score: ${score}`}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            <button type="button" onClick={shareResult} className="ev-btn ev-btn-gold">
              {copied ? (bn ? '✓ কপি হয়েছে' : '✓ Copied') : bn ? 'ফলাফল শেয়ার করুন' : 'Share result'}
            </button>
            <button type="button" onClick={newGame} className="ev-btn ev-btn-outline">
              {bn ? '↻ নতুন খেলা' : '↻ New game'}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 12 }}>
          <button type="button" onClick={shareResult} className="ev-btn ev-btn-gold">
            {copied ? (bn ? '✓ কপি হয়েছে' : '✓ Copied') : bn ? 'ফলাফল শেয়ার করুন' : 'Share result'}
          </button>
          <button type="button" data-testid="new-game-2048" onClick={newGame} className="ev-btn ev-btn-outline">
            {bn ? '↻ নতুন খেলা' : '↻ New game'}
          </button>
          <Link to="/games" className="ev-btn ev-btn-outline" style={{ textDecoration: 'none' }}>
            {bn ? 'সব গেম →' : 'All games →'}
          </Link>
        </div>
      )}

      {notice ? (
        <p role="alert" style={{ textAlign: 'center', margin: '0 0 12px', color: '#b42318', fontWeight: 600, fontSize: 14 }}>
          {notice}
        </p>
      ) : null}

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 8, color: 'var(--muted)' }}>
        {bn
          ? 'সেরা স্কোর আপনার ব্রাউজারেই থাকে, কোথাও পাঠানো হয় না।'
          : 'Your best score stays in your browser and is never sent anywhere.'}
      </p>
    </PageShell>
  );
}
