// Draw a Perfect Circle (2 Dec 2026, Eduvelto Games).
//
// Draw a circle with mouse or finger; the game fits a circle to
// your stroke (least squares) and scores how close you got.
// Best score lives in localStorage; shareable result card. No
// login, no Firestore.

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  circleScoreLabel,
  circleShareText,
  loadCircleStats,
  recordCircleScore,
  scoreCircle,
  toBnDigits,
  type CirclePoint,
  type CircleScore,
  type CircleStats,
} from '../../lib/games';

const LOGICAL_SIZE = 360;

export default function CircleGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointsRef = useRef<CirclePoint[]>([]);
  const drawingRef = useRef(false);
  const [pointCount, setPointCount] = useState(0);
  const [scored, setScored] = useState<CircleScore | null>(null);
  const [notice, setNotice] = useState('');
  const [stats, setStats] = useState<CircleStats | null>(null);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Crisp canvas: backing store at devicePixelRatio, logical 360×360.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    canvas.width = LOGICAL_SIZE * dpr;
    canvas.height = LOGICAL_SIZE * dpr;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.scale(dpr, dpr);
    setStats(loadCircleStats());
    setMounted(true);
  }, []);

  const draw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
    // Faint guide ring (where a perfect circle would sit).
    ctx.beginPath();
    ctx.arc(LOGICAL_SIZE / 2, LOGICAL_SIZE / 2, 140, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(120, 130, 140, 0.25)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    // The fitted circle, once scored.
    if (scored) {
      ctx.beginPath();
      ctx.arc(scored.circle.cx, scored.circle.cy, scored.circle.r, 0, 2 * Math.PI);
      ctx.strokeStyle = '#0a7d4a';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(scored.circle.cx, scored.circle.cy, 4, 0, 2 * Math.PI);
      ctx.fillStyle = '#0a7d4a';
      ctx.fill();
    }
    // The player's stroke.
    const pts = pointsRef.current;
    if (pts.length > 1) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = '#0a3d2c';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  };

  useEffect(() => {
    if (mounted) draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scored, mounted]);

  const pointFromEvent = (e: React.PointerEvent<HTMLCanvasElement>): CirclePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * LOGICAL_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * LOGICAL_SIZE,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    pointsRef.current = [pointFromEvent(e)];
    setScored(null);
    setNotice('');
    setCopied(false);
    setPointCount(1);
    draw();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const p = pointFromEvent(e);
    const last = pointsRef.current[pointsRef.current.length - 1];
    if (last && Math.hypot(p.x - last.x, p.y - last.y) < 2) return;
    pointsRef.current.push(p);
    setPointCount(pointsRef.current.length);
    draw();
  };

  const endStroke = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    pointsRef.current = [];
    drawingRef.current = false;
    setScored(null);
    setNotice('');
    setCopied(false);
    setPointCount(0);
    draw();
  };

  const doScore = () => {
    const result = scoreCircle(pointsRef.current);
    if (!result) {
      setNotice(
        bn
          ? 'বৃত্তটা আরও বড় করে আঁকুন — ছোট দাগে স্কোর করা যায় না।'
          : 'Draw a bigger circle — a tiny doodle cannot be scored.',
      );
      return;
    }
    setNotice('');
    setScored(result);
    setStats((prev) => {
      const base = prev ?? loadCircleStats();
      return recordCircleScore(base, result.score);
    });
  };

  const shareResult = async () => {
    if (!scored) return;
    const text = circleShareText(scored.score, stats?.best ?? scored.score, bn ? 'bn' : 'en');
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
    <PageShell titleBn="নিখুঁত বৃত্ত আঁকুন" titleEn="Draw a Perfect Circle" wide maxWidth={560}>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'নিখুঁত বৃত্ত আঁকুন' : 'Draw a Perfect Circle' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'ফাঁকা জায়গায় বৃত্ত আঁকুন — একটানা এক দাগে। তারপর স্কোর দেখুন, ১০০ মানেই নিখুঁত।'
          : 'Draw a circle in the empty space — one continuous stroke. Then see your score; 100 means perfect.'}
      </p>

      <div
        style={{
          width: '100%',
          maxWidth: 420,
          margin: '0 auto 12px',
          border: '2px solid var(--line)',
          borderRadius: 12,
          background: 'var(--card)',
          overflow: 'hidden',
        }}
      >
        <canvas
          ref={canvasRef}
          style={{ display: 'block', width: '100%', aspectRatio: '1', touchAction: 'none', cursor: 'crosshair' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endStroke}
          onPointerCancel={endStroke}
          aria-label={bn ? 'বৃত্ত আঁকার জায়গা' : 'Circle drawing area'}
        />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 12 }}>
        <button
          type="button"
          onClick={doScore}
          disabled={pointCount < 24}
          className="ev-btn ev-btn-gold"
        >
          {bn ? 'স্কোর দেখুন' : 'See score'}
        </button>
        <button type="button" onClick={clearCanvas} className="ev-btn ev-btn-outline">
          {bn ? 'মুছুন' : 'Clear'}
        </button>
      </div>

      {notice ? (
        <p role="alert" style={{ textAlign: 'center', margin: '0 0 12px', color: '#b42318', fontWeight: 600, fontSize: 14 }}>
          {notice}
        </p>
      ) : null}

      {scored ? (
        <div
          style={{
            padding: 16,
            borderRadius: 12,
            border: '1px solid var(--line)',
            background: 'var(--card)',
            textAlign: 'center',
          }}
        >
          <p style={{ margin: '0 0 2px', fontSize: 44, fontWeight: 800, color: 'var(--heading)', lineHeight: 1.1 }}>
            {bn ? toBnDigits(scored.score) : scored.score}
            <span style={{ fontSize: 20, color: 'var(--muted)' }}>{bn ? '/১০০' : '/100'}</span>
          </p>
          <p style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 700, color: 'var(--heading)' }}>
            {circleScoreLabel(scored.score, bn ? 'bn' : 'en')}
          </p>
          {stats ? (
            <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--muted)' }}>
              {bn
                ? `সেরা স্কোর: ${toBnDigits(stats.best)}/১০০ · খেলা হয়েছে: ${toBnDigits(stats.played)} বার`
                : `Best: ${stats.best}/100 · Played: ${stats.played} times`}
            </p>
          ) : null}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            <button type="button" onClick={shareResult} className="ev-btn ev-btn-gold">
              {copied ? (bn ? '✓ কপি হয়েছে' : '✓ Copied') : bn ? 'স্কোর শেয়ার করুন' : 'Share score'}
            </button>
            <button type="button" onClick={clearCanvas} className="ev-btn ev-btn-outline">
              {bn ? '↻ আবার আঁকুন' : '↻ Draw again'}
            </button>
            <Link to="/games" className="ev-btn ev-btn-outline" style={{ textDecoration: 'none' }}>
              {bn ? 'সব গেম →' : 'All games →'}
            </Link>
          </div>
        </div>
      ) : null}

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'স্কোর গণনা করা হয় আপনার দাগটি নিখুঁত বৃত্ত থেকে গড়ে কতটা সরে গেছে, তা দিয়ে। কোনো তথ্য কোথাও পাঠানো হয় না।'
          : 'Your score comes from how far your stroke deviates from a perfect circle, on average. Nothing is sent anywhere.'}
      </p>
    </PageShell>
  );
}
