// Runner / Flappy Book — design blueprint (first AI Mode thread,
// turn 8): canvas + requestAnimationFrame, obstacles, day→night
// visual change every 10 points, tap/click + space to flap,
// score = points for each obstacle passed. The bird is a little
// book with wings. Sounds are Web Audio beeps (no mp3).

import { useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { toBnDigits } from '../../lib/games';
import {
  createRunnerState,
  flapRunner,
  loadRunnerBest,
  RUNNER_BIRD_RADIUS,
  RUNNER_BIRD_X,
  RUNNER_GROUND_HEIGHT,
  RUNNER_HEIGHT,
  RUNNER_PIPE_GAP,
  RUNNER_PIPE_WIDTH,
  RUNNER_WIDTH,
  runnerPercentile,
  runnerPhase,
  runnerShareText,
  saveRunnerBest,
  stepRunner,
  type RunnerPhase,
  type RunnerState,
} from '../../lib/runner';
import { playClick, playGameOver, playSuccess } from '../../lib/gameSounds';
import GameFooter from './GameFooter';

const PHASE_SKY: Record<RunnerPhase, { sky: string; ground: string; label: string; labelBn: string }> = {
  day: { sky: '#87ceeb', ground: '#86efac', label: '☀️ Day', labelBn: '☀️ দিন' },
  sunset: { sky: '#fb923c', ground: '#78350f', label: '🌇 Sunset', labelBn: '🌇 সন্ধ্যা' },
  night: { sky: '#0f172a', ground: '#1e293b', label: '🌙 Night', labelBn: '🌙 রাত' },
};

function runnerCss(): string {
  return `
.runner-game { box-sizing: border-box; background: #0f172a; color: #f8fafc; max-width: 440px; margin: 0 auto; border-radius: 14px; overflow: hidden; user-select: none; touch-action: none; font-family: 'Segoe UI', system-ui, sans-serif; }
.runner-header { padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; background: #1e293b; border-bottom: 1px solid #334155; }
.runner-header h1 { font-size: 16px; font-weight: 700; color: #38bdf8; margin: 0; }
.runner-score { background: #0f766e; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; white-space: nowrap; }
.runner-canvas-wrap { position: relative; width: 100%; cursor: pointer; }
.runner-canvas-wrap canvas { display: block; width: 100%; height: auto; }
.runner-overlay { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; background: rgba(0,0,0,0.55); color: #fff; text-align: center; padding: 20px; box-sizing: border-box; }
.runner-overlay h2 { margin: 0; font-size: 26px; }
.runner-overlay p { margin: 0; font-size: 15px; line-height: 1.6; }
.runner-btn { background: #16a34a; color: #fff; border: none; padding: 11px 22px; border-radius: 25px; font-size: 15px; font-weight: 700; cursor: pointer; }
.runner-hud { display: flex; justify-content: space-between; padding: 8px 16px; background: #1e293b; font-size: 13px; font-weight: 700; color: #cbd5e1; }
`;
}

export default function RunnerGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const gameRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<RunnerState>(createRunnerState());
  const startedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [phase, setPhase] = useState<RunnerPhase>('day');
  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);

  const draw = (state: RunnerState) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const p = runnerPhase(state.score);
    const sky = PHASE_SKY[p];
    ctx.fillStyle = sky.sky;
    ctx.fillRect(0, 0, RUNNER_WIDTH, RUNNER_HEIGHT);
    // Sun / moon.
    ctx.beginPath();
    ctx.arc(RUNNER_WIDTH - 60, 70, 26, 0, Math.PI * 2);
    ctx.fillStyle = p === 'night' ? '#f8fafc' : '#facc15';
    ctx.fill();
    // Pipes.
    for (const pipe of state.pipes) {
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(pipe.x, 0, RUNNER_PIPE_WIDTH, pipe.gapY - RUNNER_PIPE_GAP / 2);
      ctx.fillRect(pipe.x, pipe.gapY + RUNNER_PIPE_GAP / 2, RUNNER_PIPE_WIDTH, RUNNER_HEIGHT - (pipe.gapY + RUNNER_PIPE_GAP / 2));
      ctx.fillStyle = '#15803d';
      ctx.fillRect(pipe.x - 3, pipe.gapY - RUNNER_PIPE_GAP / 2 - 14, RUNNER_PIPE_WIDTH + 6, 14);
      ctx.fillRect(pipe.x - 3, pipe.gapY + RUNNER_PIPE_GAP / 2, RUNNER_PIPE_WIDTH + 6, 14);
    }
    // Ground.
    ctx.fillStyle = sky.ground;
    ctx.fillRect(0, RUNNER_HEIGHT - RUNNER_GROUND_HEIGHT, RUNNER_WIDTH, RUNNER_GROUND_HEIGHT);
    ctx.fillStyle = p === 'night' ? '#334155' : '#65a30d';
    ctx.fillRect(0, RUNNER_HEIGHT - RUNNER_GROUND_HEIGHT, RUNNER_WIDTH, 6);
    // The bird — a little book with wings.
    const x = RUNNER_BIRD_X;
    const y = state.y;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.max(-0.4, Math.min(0.5, state.vy / 900)));
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, RUNNER_BIRD_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    // Book pages.
    ctx.fillStyle = '#fff';
    ctx.fillRect(-8, -6, 16, 12);
    ctx.strokeStyle = '#0a3d2c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.lineTo(-1, -2);
    ctx.moveTo(-6, 2);
    ctx.lineTo(-1, 2);
    ctx.moveTo(1, -2);
    ctx.lineTo(6, -2);
    ctx.moveTo(1, 2);
    ctx.lineTo(6, 2);
    ctx.stroke();
    // Eye + beak.
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(7, -6, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(RUNNER_BIRD_RADIUS - 2, -1);
    ctx.lineTo(RUNNER_BIRD_RADIUS + 7, 2);
    ctx.lineTo(RUNNER_BIRD_RADIUS - 2, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Score.
    ctx.fillStyle = p === 'night' ? '#f8fafc' : '#0f172a';
    ctx.font = '900 36px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(state.score), RUNNER_WIDTH / 2, 56);
  };

  const loop = (time: number) => {
    const dt = Math.min(0.05, (time - lastTimeRef.current) / 1000 || 0.016);
    lastTimeRef.current = time;
    const prev = stateRef.current;
    const next = stepRunner(prev, dt);
    stateRef.current = next;
    if (next.score !== prev.score) {
      setScore(next.score);
      setPhase(runnerPhase(next.score));
      playSuccess(next.score % 12);
    }
    draw(next);
    if (!next.alive) {
      setOver(true);
      playGameOver();
      if (next.score > loadRunnerBest()) {
        saveRunnerBest(next.score);
        setBest(next.score);
      }
      return;
    }
    rafRef.current = requestAnimationFrame(loop);
  };

  const doFlap = () => {
    if (over) return;
    playClick();
    if (!startedRef.current) {
      startedRef.current = true;
      setStarted(true);
      lastTimeRef.current = performance.now();
      rafRef.current = requestAnimationFrame(loop);
    }
    stateRef.current = flapRunner(stateRef.current);
  };

  const restart = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    stateRef.current = createRunnerState();
    startedRef.current = false;
    setScore(0);
    setPhase('day');
    setStarted(false);
    setOver(false);
    draw(stateRef.current);
  };

  useEffect(() => {
    setBest(loadRunnerBest());
    const canvas = canvasRef.current;
    if (canvas) {
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      canvas.width = RUNNER_WIDTH * dpr;
      canvas.height = RUNNER_HEIGHT * dpr;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    draw(stateRef.current);
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        doFlap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
    // doFlap only uses refs plus setState, which are stable, so the
    // mount-only key handler never goes stale in a harmful way.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const percentile = runnerPercentile(score);
  const phaseLabel = PHASE_SKY[phase];

  return (
    <PageShell titleBn="রানার" titleEn="Runner — Flappy Book Game | Eduvelto" wide maxWidth={640}>
      <style>{runnerCss()}</style>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'রানার' : 'Runner' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'ট্যাপ করুন বা স্পেস চাপুন — ছোট্ট বইটি উড়বে! বাধা পেরোলেই পয়েন্ট। প্রতি ১০ পয়েন্টে দিন থেকে সন্ধ্যা, তারপর রাত হয়।'
          : 'Tap or press Space — the little book flaps! Every obstacle passed is a point. Every 10 points the sky changes from day to sunset to night.'}
      </p>

      <div className="runner-game" ref={gameRef}>
        <div className="runner-header">
          <h1>📖 {bn ? 'রানার' : 'Runner'}</h1>
          <div className="runner-score">
            {bn ? `স্কোর: ${toBnDigits(score)}` : `Score: ${score}`} ·{' '}
            {bn ? `সেরা: ${toBnDigits(best)}` : `Best: ${best}`}
          </div>
        </div>
        <div className="runner-hud">
          <span>{bn ? phaseLabel.labelBn : phaseLabel.label}</span>
          <span>
            {bn ? 'ট্যাপ / স্পেস = উড়ুন' : 'Tap / Space = flap'}
          </span>
        </div>
        <div className="runner-canvas-wrap" onPointerDown={doFlap}>
          <canvas ref={canvasRef} style={{ width: '100%', height: 'auto', aspectRatio: '400 / 600' }} />
          {!started ? (
            <div className="runner-overlay">
              <h2>{bn ? 'উড়তে প্রস্তুত?' : 'Ready to fly?'}</h2>
              <p>{bn ? 'শুরু করতে ট্যাপ করুন বা স্পেস চাপুন' : 'Tap or press Space to start'}</p>
              <button type="button" className="runner-btn" onClick={doFlap}>
                ▶ {bn ? 'শুরু করুন' : 'Start'}
              </button>
            </div>
          ) : null}
          {over ? (
            <div className="runner-overlay">
              <h2>{bn ? 'খেলা শেষ!' : 'Game Over!'}</h2>
              <p>
                {bn
                  ? `আপনার স্কোর ${toBnDigits(score)} — Eduvelto-র নিজের অনুশীলন স্কেলে আপনি শীর্ষ ${toBnDigits(percentile)}%-এর মধ্যে আছেন।`
                  : `You scored ${score} — on Eduvelto's own practice scale you are in the top ${percentile}%.`}
              </p>
              <p>
                {bn ? `সেরা স্কোর: ${toBnDigits(best)}` : `Best score: ${best}`}
              </p>
              <button type="button" className="runner-btn" onClick={restart}>
                🔄 {bn ? 'আবার খেলুন' : 'Play Again'}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <GameFooter
        lang={bn ? 'bn' : 'en'}
        shareText={runnerShareText(score, best, bn ? 'bn' : 'en')}
        shareTitle={bn ? 'রানার' : 'Runner'}
        shareDisabled={score <= 0 && best <= 0}
        nextGamePath="/games/color-blind"
        nextGameName={bn ? 'কালার ব্লাইন্ড' : 'Color Blind'}
        gameRef={gameRef}
      />

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'বাধার ফাঁক দিয়ে উড়ে যান — বাধা বা মাটিতে লাগলেই খেলা শেষ। গতি স্কোর বাড়ার সঙ্গে বাড়ে।'
          : 'Fly through the gaps — touch a pipe or the ground and it is over. The speed grows with your score.'}
      </p>
      <p style={{ marginTop: 12 }}>
        <Link to="/games" style={{ color: 'var(--heading)', fontWeight: 700 }}>
          {bn ? '← সব গেম' : '← All games'}
        </Link>
      </p>
      <GameGuide slug="runner" />
    </PageShell>
  );
}
