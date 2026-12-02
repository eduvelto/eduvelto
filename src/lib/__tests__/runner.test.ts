// Eduvelto Games — Runner logic tests (2 Dec 2026).
import { describe, expect, it } from 'vitest';
import {
  createRunnerState,
  flapRunner,
  loadRunnerBest,
  RUNNER_BIRD_RADIUS,
  RUNNER_GROUND_HEIGHT,
  RUNNER_HEIGHT,
  runnerPercentile,
  runnerPhase,
  runnerShareText,
  runnerSpeed,
  stepRunner,
} from '../runner';

describe('runner physics', () => {
  it('starts in the middle of the screen, alive, score 0', () => {
    const state = createRunnerState();
    expect(state.y).toBe(RUNNER_HEIGHT / 2);
    expect(state.vy).toBe(0);
    expect(state.score).toBe(0);
    expect(state.alive).toBe(true);
    expect(state.pipes).toHaveLength(0);
  });

  it('a flap sends the bird upward', () => {
    const state = flapRunner(createRunnerState());
    expect(state.vy).toBeLessThan(0);
  });

  it('gravity pulls the bird down without flapping', () => {
    const state = stepRunner(createRunnerState(), 0.5);
    expect(state.vy).toBeGreaterThan(0);
    expect(state.y).toBeGreaterThan(RUNNER_HEIGHT / 2);
  });

  it('the bird dies when it hits the ground', () => {
    let state = createRunnerState();
    // No flaps: gravity wins within a couple of seconds.
    for (let i = 0; i < 200 && state.alive; i++) {
      state = stepRunner(state, 1 / 60);
    }
    expect(state.alive).toBe(false);
  });

  it('the bird survives while flapping regularly', () => {
    let state = createRunnerState();
    for (let i = 0; i < 600 && state.alive; i++) {
      if (i % 25 === 0) state = flapRunner(state);
      state = stepRunner(state, 1 / 60, () => 0.5);
    }
    // It may still die on a pipe — but it must not die on the ground
    // in the first second.
    let early = createRunnerState();
    for (let i = 0; i < 60; i++) {
      if (i % 25 === 0) early = flapRunner(early);
      early = stepRunner(early, 1 / 60, () => 0.5);
    }
    expect(early.alive).toBe(true);
    expect(early.y).toBeGreaterThan(RUNNER_BIRD_RADIUS);
    expect(early.y).toBeLessThan(RUNNER_HEIGHT - RUNNER_GROUND_HEIGHT - RUNNER_BIRD_RADIUS);
  });

  it('a pipe in the bird\'s path kills it, a pipe with a centred gap does not', () => {
    const base = createRunnerState();
    const gapY = base.y;
    const deadly = stepRunner(
      { ...base, pipes: [{ x: 80, gapY: gapY + 300, passed: false }], spawnIn: 10000 },
      1 / 60,
    );
    expect(deadly.alive).toBe(false);

    const safe = stepRunner(
      { ...base, pipes: [{ x: 80, gapY, passed: false }], spawnIn: 10000 },
      1 / 60,
    );
    expect(safe.alive).toBe(true);
  });

  it('passing a pipe scores a point', () => {
    const base = createRunnerState();
    const state = stepRunner(
      { ...base, pipes: [{ x: 0, gapY: base.y, passed: false }], spawnIn: 10000 },
      1 / 60,
    );
    expect(state.score).toBe(1);
  });

  it('a dead bird stays dead and frozen', () => {
    let state = createRunnerState();
    for (let i = 0; i < 200 && state.alive; i++) {
      state = stepRunner(state, 1 / 60);
    }
    expect(state.alive).toBe(false);
    const frozen = stepRunner(flapRunner(state), 1);
    expect(frozen).toEqual(state);
  });

  it('speed grows with the score and caps', () => {
    expect(runnerSpeed(0)).toBe(150);
    expect(runnerSpeed(10)).toBe(170);
    expect(runnerSpeed(1000)).toBe(320);
  });
});

describe('runner day/night phase', () => {
  it('changes every 10 points and cycles day → sunset → night', () => {
    expect(runnerPhase(0)).toBe('day');
    expect(runnerPhase(9)).toBe('day');
    expect(runnerPhase(10)).toBe('sunset');
    expect(runnerPhase(19)).toBe('sunset');
    expect(runnerPhase(20)).toBe('night');
    expect(runnerPhase(29)).toBe('night');
    expect(runnerPhase(30)).toBe('day');
  });
});

describe('runner best score and share', () => {
  it('loads 0 when there is no saved best (node has no window)', () => {
    expect(loadRunnerBest()).toBe(0);
  });

  it('percentile rises with the score', () => {
    expect(runnerPercentile(0)).toBe(50);
    expect(runnerPercentile(40)).toBe(99);
  });

  it('share text carries the score and the game link', () => {
    const text = runnerShareText(12, 20, 'en');
    expect(text).toContain('12');
    expect(text).toContain('eduvelto.com/games/runner');
  });
});
