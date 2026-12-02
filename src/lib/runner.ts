// Runner / Flappy Book — design blueprint (first AI Mode thread,
// turn 8): canvas + requestAnimationFrame, obstacles, day→night
// visual change every 10 points, tap/click + space to flap,
// score = points for each obstacle passed.
//
// This file is the pure game logic (physics, pipes, collisions,
// day/night phase) so it can be unit-tested; the page owns the
// canvas rendering and the animation loop.

import { toBnDigits } from './games';

export const RUNNER_WIDTH = 400;
export const RUNNER_HEIGHT = 600;
export const RUNNER_GROUND_HEIGHT = 60;
export const RUNNER_BIRD_X = 80;
export const RUNNER_BIRD_RADIUS = 16;
export const RUNNER_GRAVITY = 1400; // px/s²
export const RUNNER_FLAP_VY = -420; // px/s
export const RUNNER_PIPE_WIDTH = 64;
export const RUNNER_PIPE_GAP = 170;
export const RUNNER_PIPE_SPACING = 240;

export interface RunnerPipe {
  x: number;
  /** Centre of the vertical gap, in px from the top. */
  gapY: number;
  passed: boolean;
}

export interface RunnerState {
  /** Bird centre height in px from the top. */
  y: number;
  vy: number;
  score: number;
  alive: boolean;
  pipes: RunnerPipe[];
  /** Distance (px) until the next pipe spawns. */
  spawnIn: number;
}

export function createRunnerState(): RunnerState {
  return {
    y: RUNNER_HEIGHT / 2,
    vy: 0,
    score: 0,
    alive: true,
    pipes: [],
    spawnIn: 120,
  };
}

/** Speed grows with the score, capped so the game stays fair. */
export function runnerSpeed(score: number): number {
  return Math.min(320, 150 + score * 2);
}

/** Flap: the bird jumps up. */
export function flapRunner(state: RunnerState): RunnerState {
  if (!state.alive) return state;
  return { ...state, vy: RUNNER_FLAP_VY };
}

function randomGapY(rng: () => number): number {
  const min = 120;
  const max = RUNNER_HEIGHT - RUNNER_GROUND_HEIGHT - 120;
  return min + rng() * (max - min);
}

/**
 * Advance the simulation by dt seconds. Pure: returns a new state.
 * Pipes spawn, move left, score on passing, and the bird dies on
 * hitting a pipe, the ground, or the ceiling.
 */
export function stepRunner(
  state: RunnerState,
  dt: number,
  rng: () => number = Math.random,
): RunnerState {
  if (!state.alive) return state;
  const speed = runnerSpeed(state.score);
  const vy = state.vy + RUNNER_GRAVITY * dt;
  const y = state.y + vy * dt;

  let score = state.score;
  const pipes: RunnerPipe[] = [];
  for (const pipe of state.pipes) {
    const x = pipe.x - speed * dt;
    if (x + RUNNER_PIPE_WIDTH < 0) continue;
    let passed = pipe.passed;
    if (!passed && x + RUNNER_PIPE_WIDTH < RUNNER_BIRD_X - RUNNER_BIRD_RADIUS) {
      passed = true;
      score += 1;
    }
    pipes.push({ x, gapY: pipe.gapY, passed });
  }

  let spawnIn = state.spawnIn - speed * dt;
  if (spawnIn <= 0) {
    pipes.push({ x: RUNNER_WIDTH, gapY: randomGapY(rng), passed: false });
    spawnIn += RUNNER_PIPE_SPACING;
  }

  const groundY = RUNNER_HEIGHT - RUNNER_GROUND_HEIGHT;
  let alive = true;
  if (y + RUNNER_BIRD_RADIUS >= groundY || y - RUNNER_BIRD_RADIUS <= 0) {
    alive = false;
  } else {
    for (const pipe of pipes) {
      const inX =
        RUNNER_BIRD_X + RUNNER_BIRD_RADIUS > pipe.x &&
        RUNNER_BIRD_X - RUNNER_BIRD_RADIUS < pipe.x + RUNNER_PIPE_WIDTH;
      if (!inX) continue;
      const gapTop = pipe.gapY - RUNNER_PIPE_GAP / 2;
      const gapBottom = pipe.gapY + RUNNER_PIPE_GAP / 2;
      if (y - RUNNER_BIRD_RADIUS < gapTop || y + RUNNER_BIRD_RADIUS > gapBottom) {
        alive = false;
        break;
      }
    }
  }

  return { y, vy, score, alive, pipes, spawnIn };
}

export type RunnerPhase = 'day' | 'sunset' | 'night';

/**
 * Day → sunset → night, changing every 10 points and cycling.
 * (The blueprint says "day→night every 10 pts" — sunset is the
 * middle step so the change is visible rather than a hard flip.)
 */
export function runnerPhase(score: number): RunnerPhase {
  const step = Math.floor(score / 10) % 3;
  if (step === 0) return 'day';
  if (step === 1) return 'sunset';
  return 'night';
}

export const RUNNER_BEST_KEY = 'eduvelto_runner_best';

export function loadRunnerBest(): number {
  try {
    if (typeof window === 'undefined') return 0;
    const raw = window.localStorage.getItem(RUNNER_BEST_KEY);
    const v = raw === null ? 0 : parseInt(raw, 10);
    return Number.isFinite(v) && v > 0 ? v : 0;
  } catch {
    return 0;
  }
}

export function saveRunnerBest(score: number): void {
  try {
    if (typeof window === 'undefined') return;
    if (score > loadRunnerBest()) {
      window.localStorage.setItem(RUNNER_BEST_KEY, String(score));
    }
  } catch {
    // Storage full / private mode — the game still works.
  }
}

/**
 * Percentile on Eduvelto's own practice scale (fixed bands, NOT a
 * live leaderboard — the page labels it as Eduvelto's scale).
 */
export function runnerPercentile(score: number): number {
  if (score >= 40) return 99;
  if (score >= 30) return 95;
  if (score >= 20) return 90;
  if (score >= 15) return 80;
  if (score >= 10) return 70;
  if (score >= 5) return 60;
  return 50;
}

export function runnerShareText(score: number, best: number, lang: 'bn' | 'en'): string {
  if (lang === 'bn') {
    return `📖 Eduvelto রানার — আমার স্কোর ${toBnDigits(score)}!\nসেরা: ${toBnDigits(best)}\nআপনি কতদূর যেতে পারবেন? খেলুন: eduvelto.com/games/runner`;
  }
  return `📖 Eduvelto Runner — I scored ${score}!\nBest: ${best}\nHow far can you go? Play: eduvelto.com/games/runner`;
}
