// Suika / Fruit Merge — design blueprint (first AI Mode thread,
// turn 8): Matter.js physics, glass jar, fruit drops from the top
// on tap; 11 stages cherry → watermelon; "Next Fruit" preview;
// Danger Line — a pile touching the red line for 3s = Game Over.
// Score + merge chain. Matter.js is bundled via npm (matter-js)
// and imported dynamically inside useEffect, so the prerender
// never touches it. Sounds are Web Audio beeps (no mp3).

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { toBnDigits } from '../../lib/games';
import {
  loadSuikaBest,
  saveSuikaBest,
  SUIKA_DANGER_SECONDS,
  SUIKA_DANGER_Y,
  SUIKA_DROP_COOLDOWN_MS,
  SUIKA_FRUITS,
  SUIKA_JAR_HEIGHT,
  SUIKA_JAR_WIDTH,
  suikaDangerExpired,
  suikaMergeResult,
  suikaMergeScore,
  suikaNextDrop,
  suikaPercentile,
  suikaShareText,
} from '../../lib/suika';
import { playClick, playGameOver, playSuccess } from '../../lib/gameSounds';
import GameFooter from './GameFooter';

type MatterApi = typeof import('matter-js');

interface EngineHandles {
  matter: MatterApi;
  engine: import('matter-js').Engine;
  render: import('matter-js').Render;
  runner: import('matter-js').Runner;
}

function suikaCss(): string {
  return `
.suika-game { box-sizing: border-box; background: #fef3c7; max-width: 400px; margin: 0 auto; border-radius: 14px; overflow: hidden; user-select: none; touch-action: none; font-family: 'Segoe UI', system-ui, sans-serif; color: #78350f; }
.suika-header { width: 100%; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; background: #f59e0b; color: #fff; box-sizing: border-box; }
.suika-header h1 { font-size: 16px; font-weight: 700; margin: 0; }
.suika-score { font-size: 14px; font-weight: 800; }
.suika-sub { display: flex; justify-content: space-between; align-items: center; padding: 8px 16px; background: #fde68a; font-size: 13px; font-weight: 700; }
.suika-jar { position: relative; width: 100%; cursor: pointer; }
.suika-jar canvas { display: block; width: 100%; height: auto; }
.suika-overlay { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; background: rgba(0,0,0,0.55); color: #fff; text-align: center; padding: 20px; box-sizing: border-box; }
.suika-overlay h2 { margin: 0; font-size: 26px; }
.suika-overlay p { margin: 0; font-size: 15px; line-height: 1.6; }
.suika-btn { background: #16a34a; color: #fff; border: none; padding: 11px 22px; border-radius: 25px; font-size: 15px; font-weight: 700; cursor: pointer; }
.suika-btn-again { background: #0284c7; }
`;
}

export default function SuikaGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const jarRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<HTMLDivElement | null>(null);
  const handlesRef = useRef<EngineHandles | null>(null);
  const aboveSinceRef = useRef<Map<number, number>>(new Map());
  const lastDropRef = useRef(0);
  const aimXRef = useRef(SUIKA_JAR_WIDTH / 2);
  const scoreRef = useRef(0);
  const overRef = useRef(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [nextStage, setNextStage] = useState(() => suikaNextDrop());
  const [gameOver, setGameOver] = useState(false);
  const [danger, setDanger] = useState(0);
  const dangerRef = useRef(0);
  const nextStageRef = useRef(nextStage);
  useEffect(() => {
    nextStageRef.current = nextStage;
  }, [nextStage]);

  const destroyEngine = useCallback(() => {
    const h = handlesRef.current;
    if (!h) return;
    handlesRef.current = null;
    try {
      h.matter.Runner.stop(h.runner);
      h.matter.Render.stop(h.render);
      h.matter.Engine.clear(h.engine);
      h.render.canvas.remove();
    } catch {
      // Already torn down.
    }
  }, []);

  const endGame = useCallback(() => {
    if (overRef.current) return;
    overRef.current = true;
    const finalScore = scoreRef.current;
    if (finalScore > loadSuikaBest()) {
      saveSuikaBest(finalScore);
      setBest(finalScore);
    }
    playGameOver();
    setGameOver(true);
    const h = handlesRef.current;
    if (h) {
      try {
        h.matter.Runner.stop(h.runner);
      } catch {
        // Already stopped.
      }
    }
  }, []);

  const startGame = useCallback(async () => {
    const jar = jarRef.current;
    if (!jar) return;
    destroyEngine();
    const Matter = (await import('matter-js')) as MatterApi;
    if (!jarRef.current) return;
    const engine = Matter.Engine.create({ gravity: { y: 1 } });
    const render = Matter.Render.create({
      element: jar,
      engine,
      options: {
        width: SUIKA_JAR_WIDTH,
        height: SUIKA_JAR_HEIGHT,
        wireframes: false,
        background: '#fef3c7',
      },
    });
    const wallOpts = { isStatic: true, render: { fillStyle: '#b45309' } };
    const floor = Matter.Bodies.rectangle(SUIKA_JAR_WIDTH / 2, SUIKA_JAR_HEIGHT + 10, SUIKA_JAR_WIDTH + 40, 20, wallOpts);
    const left = Matter.Bodies.rectangle(-10, SUIKA_JAR_HEIGHT / 2, 20, SUIKA_JAR_HEIGHT, wallOpts);
    const right = Matter.Bodies.rectangle(SUIKA_JAR_WIDTH + 10, SUIKA_JAR_HEIGHT / 2, 20, SUIKA_JAR_HEIGHT, wallOpts);
    Matter.Composite.add(engine.world, [floor, left, right]);

    // Merge on collision: two equal fruits become the next stage.
    Matter.Events.on(engine, 'collisionStart', (event) => {
      for (const pair of event.pairs) {
        const a = pair.bodyA;
        const b = pair.bodyB;
        const la = a.label.split('-');
        const lb = b.label.split('-');
        if (la[0] !== 'fruit' || lb[0] !== 'fruit') continue;
        const sa = Number(la[1]);
        const sb = Number(lb[1]);
        const next = suikaMergeResult(sa, sb);
        if (next === null) continue;
        if ((a as unknown as { merging?: boolean }).merging) continue;
        if ((b as unknown as { merging?: boolean }).merging) continue;
        (a as unknown as { merging: boolean }).merging = true;
        (b as unknown as { merging: boolean }).merging = true;
        const x = (a.position.x + b.position.x) / 2;
        const y = (a.position.y + b.position.y) / 2;
        Matter.Composite.remove(engine.world, a);
        Matter.Composite.remove(engine.world, b);
        const fruit = SUIKA_FRUITS[next];
        const body = Matter.Bodies.circle(x, y, fruit.radius, {
          label: `fruit-${next}`,
          restitution: 0.2,
          friction: 0.3,
          render: { fillStyle: fruit.color },
        });
        Matter.Body.setVelocity(body, { x: 0, y: -2 });
        Matter.Composite.add(engine.world, body);
        scoreRef.current += suikaMergeScore(next);
        setScore(scoreRef.current);
        playSuccess(next);
      }
    });

    // Danger line: a fruit whose top stays above the line for 3s
    // ends the game. Bodies that fall back below reset.
    Matter.Events.on(engine, 'afterUpdate', () => {
      if (overRef.current) return;
      const now = performance.now();
      const bodies = Matter.Composite.allBodies(engine.world);
      let worst = 0;
      for (const body of bodies) {
        const parts = body.label.split('-');
        if (parts[0] !== 'fruit') continue;
        const stage = SUIKA_FRUITS[Number(parts[1])];
        if (!stage) continue;
        const top = body.position.y - stage.radius;
        if (top < SUIKA_DANGER_Y) {
          if (!aboveSinceRef.current.has(body.id)) aboveSinceRef.current.set(body.id, now);
          worst = Math.max(worst, (now - (aboveSinceRef.current.get(body.id) ?? now)) / 1000);
        } else {
          aboveSinceRef.current.delete(body.id);
        }
      }
      // Throttle the React state: only re-render when the danger
      // bar moves by 5% (the engine ticks 60×/s).
      const d = Math.min(1, worst / SUIKA_DANGER_SECONDS);
      if (Math.abs(d - dangerRef.current) >= 0.05 || (d === 0 && dangerRef.current !== 0)) {
        dangerRef.current = d;
        setDanger(d);
      }
      if (suikaDangerExpired(aboveSinceRef.current, now)) endGame();
    });

    // Draw the fruit emoji + the red danger line on top.
    Matter.Events.on(render, 'afterRender', () => {
      const ctx = render.context;
      ctx.save();
      ctx.strokeStyle = dangerRef.current > 0 ? '#dc2626' : 'rgba(220,38,38,0.55)';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.moveTo(0, SUIKA_DANGER_Y);
      ctx.lineTo(SUIKA_JAR_WIDTH, SUIKA_DANGER_Y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.fillStyle = '#dc2626';
      ctx.fillText('⚠ DANGER LINE', 8, SUIKA_DANGER_Y - 6);
      for (const body of Matter.Composite.allBodies(engine.world)) {
        const parts = body.label.split('-');
        if (parts[0] !== 'fruit') continue;
        const fruit = SUIKA_FRUITS[Number(parts[1])];
        if (!fruit) continue;
        ctx.font = `${Math.round(fruit.radius * 1.15)}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fruit.emoji, body.position.x, body.position.y + 1);
      }
      // Aim preview: the next fruit follows the pointer.
      if (!overRef.current) {
        const fruit = SUIKA_FRUITS[nextStageRef.current];
        ctx.globalAlpha = 0.55;
        ctx.font = `${Math.round(fruit.radius * 1.15)}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fruit.emoji, aimXRef.current, 34);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    });

    const runner = Matter.Runner.create();
    Matter.Render.run(render);
    Matter.Runner.run(runner, engine);
    handlesRef.current = { matter: Matter, engine, render, runner };
  }, [destroyEngine, endGame]);

  useEffect(() => {
    setBest(loadSuikaBest());
    scoreRef.current = 0;
    overRef.current = false;
    void startGame();
    return () => destroyEngine();
  }, [startGame, destroyEngine]);

  const dropFruit = useCallback(() => {
    const h = handlesRef.current;
    if (!h || overRef.current) return;
    const now = performance.now();
    if (now - lastDropRef.current < SUIKA_DROP_COOLDOWN_MS) return;
    lastDropRef.current = now;
    const { matter: Matter, engine } = h;
    const stage = nextStageRef.current;
    const fruit = SUIKA_FRUITS[stage];
    const body = Matter.Bodies.circle(aimXRef.current, 34, fruit.radius, {
      label: `fruit-${stage}`,
      restitution: 0.2,
      friction: 0.3,
      render: { fillStyle: fruit.color },
    });
    Matter.Composite.add(engine.world, body);
    setNextStage(suikaNextDrop());
    playClick();
  }, []);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scale = SUIKA_JAR_WIDTH / rect.width;
    aimXRef.current = Math.max(16, Math.min(SUIKA_JAR_WIDTH - 16, (e.clientX - rect.left) * scale));
  };

  const restart = () => {
    scoreRef.current = 0;
    setScore(0);
    overRef.current = false;
    aboveSinceRef.current.clear();
    dangerRef.current = 0;
    setDanger(0);
    setGameOver(false);
    setNextStage(suikaNextDrop());
    void startGame();
  };

  const percentile = suikaPercentile(score);

  return (
    <PageShell titleBn="সুইকা — ফল মেলান" titleEn="Suika — Fruit Merge Game | Eduvelto" wide maxWidth={640}>
      <style>{suikaCss()}</style>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'সুইকা' : 'Suika' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'উপরে ট্যাপ করে ফল ফেলুন — একই ফল দুটো মিলে বড় ফল হবে। চেরি থেকে শুরু করে তরমুজ বানাতে পারবেন? লাল দাগ ছুঁয়ে ৩ সেকেন্ড থাকলে খেলা শেষ!'
          : 'Tap above to drop a fruit — two identical fruits merge into a bigger one. Can you go from a cherry to a watermelon? Touch the red line for 3 seconds and it is game over!'}
      </p>

      <div className="suika-game" ref={gameRef}>
        <div className="suika-header">
          <h1>🍉 {bn ? 'সুইকা' : 'Suika'}</h1>
          <div className="suika-score">
            {bn ? `স্কোর: ${toBnDigits(score)}` : `Score: ${score}`} ·{' '}
            {bn ? `সেরা: ${toBnDigits(best)}` : `Best: ${best}`}
          </div>
        </div>
        <div className="suika-sub">
          <span>
            {bn ? 'পরের ফল: ' : 'Next: '} {SUIKA_FRUITS[nextStage].emoji} {bn ? SUIKA_FRUITS[nextStage].nameBn : SUIKA_FRUITS[nextStage].nameEn}
          </span>
          <span style={{ color: danger > 0 ? '#dc2626' : 'inherit' }}>
            {danger > 0
              ? bn
                ? `⚠ বিপদ: ${Math.round(danger * 100)}%`
                : `⚠ Danger: ${Math.round(danger * 100)}%`
              : bn
                ? 'লাল দাগ থেকে সাবধান'
                : 'Watch the red line'}
          </span>
        </div>
        <div className="suika-jar" ref={jarRef} onPointerMove={onPointerMove} onPointerDown={dropFruit}>
          {gameOver ? (
            <div className="suika-overlay">
              <h2>{bn ? 'খেলা শেষ!' : 'Game Over!'}</h2>
              <p>
                {bn
                  ? `আপনার স্কোর ${toBnDigits(score)} — Eduvelto-র নিজের অনুশীলন স্কেলে আপনি শীর্ষ ${toBnDigits(percentile)}%-এর মধ্যে আছেন।`
                  : `You scored ${score} — on Eduvelto's own practice scale you are in the top ${percentile}%.`}
              </p>
              <p>
                {bn ? `সেরা স্কোর: ${toBnDigits(best)}` : `Best score: ${best}`}
              </p>
              <button type="button" className="suika-btn suika-btn-again" onClick={restart}>
                🔄 {bn ? 'আবার খেলুন' : 'Play Again'}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <GameFooter
        lang={bn ? 'bn' : 'en'}
        shareText={suikaShareText(Math.max(score, best), best, bn ? 'bn' : 'en')}
        shareTitle={bn ? 'সুইকা — ফল মেলান' : 'Suika — Fruit Merge'}
        shareDisabled={score <= 0 && best <= 0}
        nextGamePath="/games/password-game"
        nextGameName={bn ? 'পাসওয়ার্ড গেম' : 'Password Game'}
        gameRef={gameRef}
      />

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'একই ফল মিললে পরের ধাপের ফল হয় আর স্কোর বাড়ে — ত্রিভুজ সংখ্যায় (১, ৩, ৬, ১০…)। বড় ফল বানাতে বড় ফলগুলোকে পাশাপাশি রাখুন।'
          : 'Identical fruits merge into the next stage and score triangular points (1, 3, 6, 10…). Keep big fruits side by side to grow them.'}
      </p>
      <p style={{ marginTop: 12 }}>
        <Link to="/games" style={{ color: 'var(--heading)', fontWeight: 700 }}>
          {bn ? '← সব গেম' : '← All games'}
        </Link>
      </p>
      <GameGuide slug="suika" />
    </PageShell>
  );
}
