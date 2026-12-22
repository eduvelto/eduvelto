// Draw a Perfect Circle — AI Mode code (2 Dec 2026, second link, turn 15).
//
// Variance-based scoring: score = max(0, 100 − (variance/avgRadius)×180
// − gapPenalty). This is a NEW page (/games/perfect-circle) — the older
// least-squares /games/circle game stays live untouched; the hub lists
// this card. All thresholds, colours and messages are the code's own.
// Best score lives in localStorage key 'eduvelto_circle_best' (raw float).

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  loadPerfectCircleBest,
  perfectCircleMessage,
  perfectCircleShareText,
  perfectCircleStrokeColor,
  savePerfectCircleBest,
  scorePerfectCircle,
  type PerfectCircleOutcome,
  type PerfectCirclePoint,
} from '../../lib/perfectCircle';

const GUIDE_RADIUS = 120;
const CANVAS_HEIGHT = 420;

function pcCss(): string {
  return `
.pc-game { box-sizing: border-box; background: #0f172a; color: #f8fafc; max-width: 600px; margin: 0 auto; border-radius: 14px; overflow: hidden; user-select: none; touch-action: none; font-family: 'Segoe UI', system-ui, sans-serif; }
.pc-header { width: 100%; padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; background: #1e293b; border-bottom: 1px solid #334155; box-sizing: border-box; }
.pc-header h1 { font-size: 16px; font-weight: 700; color: #38bdf8; margin: 0; }
.pc-best { background: #0f766e; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; white-space: nowrap; }
.pc-area { position: relative; width: 100%; height: ${CANVAS_HEIGHT}px; display: flex; align-items: center; justify-content: center; }
.pc-area canvas { width: 100%; height: 100%; cursor: crosshair; display: block; }
.pc-overlay { position: absolute; pointer-events: none; text-align: center; left: 0; right: 0; }
.pc-score { font-size: 54px; font-weight: 900; text-shadow: 0 4px 20px rgba(0,0,0,0.5); transition: transform 0.2s; line-height: 1; }
.pc-feedback { font-size: 15px; color: #cbd5e1; margin-top: 6px; font-weight: 600; padding: 0 16px; }
.pc-footer { width: 100%; padding: 12px 18px; background: #1e293b; border-top: 1px solid #334155; display: flex; gap: 10px; justify-content: center; box-sizing: border-box; }
.pc-btn { background: #0284c7; color: #fff; border: none; padding: 10px 20px; border-radius: 25px; font-size: 14px; font-weight: 700; cursor: pointer; }
.pc-btn-share { background: #16a34a; }
`;
}

export default function PerfectCircleGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const areaRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const pointsRef = useRef<PerfectCirclePoint[]>([]);
  const drawingRef = useRef(false);
  const centerRef = useRef({ x: 0, y: 0 });
  const [best, setBest] = useState(0);
  const [lastScore, setLastScore] = useState(0);
  const [outcome, setOutcome] = useState<PerfectCircleOutcome | null>(null);
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);
  const [sized, setSized] = useState(false);

  const sizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const area = areaRef.current;
    if (!canvas || !area) return;
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const w = area.offsetWidth;
    const h = area.offsetHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    centerRef.current = { x: w / 2, y: h / 2 };
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const area = areaRef.current;
    if (!canvas || !area) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = area.offsetWidth;
    const h = area.offsetHeight;
    const { x: cx, y: cy } = centerRef.current;
    ctx.clearRect(0, 0, w, h);
    // Faint guide ring + centre dot (the code's drawDot).
    ctx.beginPath();
    ctx.arc(cx, cy, GUIDE_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    // The player's stroke, coloured segment by segment.
    const pts = pointsRef.current;
    if (pts.length > 1) {
      const r0 = Math.hypot(pts[0].x - cx, pts[0].y - cy);
      for (let i = 1; i < pts.length; i++) {
        const rCurr = Math.hypot(pts[i].x - cx, pts[i].y - cy);
        const diff = r0 === 0 ? 1 : Math.abs(rCurr - r0) / r0;
        ctx.beginPath();
        ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
        ctx.lineTo(pts[i].x, pts[i].y);
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.strokeStyle = perfectCircleStrokeColor(diff);
        ctx.stroke();
      }
    }
  }, []);

  useEffect(() => {
    sizeCanvas();
    setBest(loadPerfectCircleBest());
    setSized(true);
    const onResize = () => {
      sizeCanvas();
      draw();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [sizeCanvas, draw]);

  useEffect(() => {
    if (sized) draw();
  }, [sized, draw, outcome]);

  const pointFromEvent = (e: React.PointerEvent<HTMLCanvasElement>): PerfectCirclePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    pointsRef.current = [pointFromEvent(e)];
    setOutcome(null);
    setNotice('');
    setCopied(false);
    if (overlayRef.current) overlayRef.current.style.opacity = '0.2';
    draw();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const p = pointFromEvent(e);
    const last = pointsRef.current[pointsRef.current.length - 1];
    if (last && Math.hypot(p.x - last.x, p.y - last.y) < 2) return;
    pointsRef.current.push(p);
    draw();
  };

  const endStroke = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (overlayRef.current) overlayRef.current.style.opacity = '1';
    const { x: cx, y: cy } = centerRef.current;
    const result = scorePerfectCircle(pointsRef.current, cx, cy);
    setOutcome(result);
    if (result.status === 'scored') {
      setLastScore(result.score);
      if (result.score > best) {
        setBest(result.score);
        savePerfectCircleBest(result.score);
      }
    } else if (result.status === 'too-short') {
      setNotice(bn ? 'খুব ছোট! ডট ঘিরে পুরো বৃত্ত আঁকুন' : 'Too Short!');
    } else if (result.status === 'too-small') {
      setNotice(bn ? 'খুব ছোট বৃত্ত! আরও বড় করে আঁকুন' : 'Too Small!');
    } else {
      setNotice(bn ? 'অসম্পূর্ণ! বৃত্তটা পুরো বন্ধ করুন' : 'Incomplete!');
    }
  };

  const resetBoard = () => {
    pointsRef.current = [];
    drawingRef.current = false;
    setOutcome(null);
    setNotice('');
    setCopied(false);
    draw();
  };

  const shareScore = async () => {
    const s = lastScore > 0 ? lastScore : best;
    if (s <= 0) return;
    const text = perfectCircleShareText(s, best, bn ? 'bn' : 'en');
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: bn ? 'নিখুঁত বৃত্ত আঁকুন' : 'Draw a Perfect Circle', text });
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

  const scored = outcome?.status === 'scored' ? outcome : null;
  const scoreColor =
    scored === null ? '#38bdf8' : scored.score >= 95 ? '#22c55e' : scored.score >= 85 ? '#eab308' : '#f87171';
  const overlayTitle = scored
    ? `${scored.score.toFixed(1)}%`
    : notice
      ? notice
      : 'GO!';
  const overlayText = scored
    ? perfectCircleMessage(scored.score, bn ? 'bn' : 'en')
    : notice
      ? bn
        ? 'আবার চেষ্টা করুন — ডট ঘিরে পুরো বৃত্ত আঁকুন'
        : 'Draw a full circle around the dot'
      : bn
        ? 'মাঝের ডট ঘিরে বৃত্ত আঁকুন'
        : 'Draw a circle around the center dot';

  return (
    <PageShell titleBn="পারফেক্ট সার্কেল চ্যালেঞ্জ" titleEn="Draw a Perfect Circle — Free Viral Brain Game" wide maxWidth={640}>
      <style>{pcCss()}</style>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'পারফেক্ট সার্কেল চ্যালেঞ্জ' : 'Draw a Perfect Circle' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'মাঝখানের ডট ঘিরে আঙুল বা মাউস দিয়ে বৃত্ত আঁকুন — তাৎক্ষণিক নিখুঁততার শতাংশ পাবেন। সবুজ মানে নিখুঁত, হলুদ মানে কাছাকাছি, লাল মানে সরে গেছে।'
          : 'Draw a circle around the center dot with finger or mouse and get an instant accuracy percentage. Green means perfect, yellow means close, red means off.'}
      </p>

      <div className="pc-game">
        <div className="pc-header">
          <h1>⭕ {bn ? 'নিখুঁত বৃত্ত আঁকুন' : 'Draw a Perfect Circle'}</h1>
          <div className="pc-best">
            {bn ? `সেরা: ${best.toFixed(1)}%` : `Best: ${best.toFixed(1)}%`}
          </div>
        </div>
        <div className="pc-area" ref={areaRef}>
          <canvas
            ref={canvasRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
            aria-label={bn ? 'বৃত্ত আঁকার জায়গা' : 'Circle drawing area'}
          />
          <div className="pc-overlay" ref={overlayRef}>
            <div className="pc-score" style={{ color: scoreColor }}>
              {overlayTitle}
            </div>
            <div className="pc-feedback">{overlayText}</div>
          </div>
        </div>
        <div className="pc-footer">
          <button type="button" className="pc-btn" onClick={resetBoard}>
            🔄 {bn ? 'আবার চেষ্টা করুন' : 'Try Again'}
          </button>
          <button type="button" className="pc-btn pc-btn-share" onClick={shareScore}>
            {copied ? (bn ? '✓ কপি হয়েছে' : '✓ Copied') : bn ? '📤 বন্ধুদের চ্যালেঞ্জ করুন' : '📤 Challenge Friends'}
          </button>
        </div>
      </div>

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'স্কোর গণনা করা হয় আপনার দাগের ব্যাসার্ধ গড় থেকে কতটা ওঠানামা করেছে, তা দিয়ে — সঙ্গে বৃত্ত বন্ধ না হলে জরিমানা।'
          : 'Your score comes from how much your stroke’s radius varies around its own average — minus a penalty if the loop is not closed.'}
      </p>
      <p style={{ marginTop: 12 }}>
        <Link to="/games" style={{ color: 'var(--heading)', fontWeight: 700 }}>
          {bn ? '← সব গেম' : '← All games'}
        </Link>
      </p>
      <GameGuide slug="perfect-circle" />
    </PageShell>
  );
}
