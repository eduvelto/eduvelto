// Eduvelto app — animated intro splash timing (held bundle, 11 Dec 2026).
//
// The static first-paint loader in index.html runs the entrance
// animation (mark 0–0.45s, wordmark 0.25–0.7s); the React layer
// (AppSplash) renders in the end state and only fades out. This
// module owns the timing decision, pure and unit-tested:
//
// - Hold until ~1200ms from navigation start, then fade 300ms —
//   total 1500ms, inside the 1.5s intro budget.
// - React mounting late (mount > ~900ms after navigation start)
//   still shows at least 300ms, then fades.
// - prefers-reduced-motion: no entrance motion, quick 300ms fade.

/** Hold target: the splash stays fully visible until this long after navigation start. */
export const SPLASH_HOLD_TARGET_MS = 1200;
/** Exit fade length. */
export const SPLASH_FADE_MS = 300;
/** Minimum time the splash is on screen, even when React mounts late. */
export const SPLASH_MIN_DISPLAY_MS = 300;
/** Whole intro budget from navigation start (hold target + fade). */
export const SPLASH_TOTAL_MS = SPLASH_HOLD_TARGET_MS + SPLASH_FADE_MS;

export interface SplashTiming {
  /** Milliseconds to wait after mount before starting the exit fade. */
  holdMs: number;
  /** Milliseconds the exit fade takes. */
  fadeMs: number;
}

/**
 * How long the splash holds after React mounts, given `mountMs`
 * (performance.now() at mount ≈ ms since navigation start).
 * Pure.
 */
export function computeSplashDelay(
  mountMs: number,
  opts: { reducedMotion?: boolean } = {},
): SplashTiming {
  if (opts.reducedMotion) return { holdMs: 0, fadeMs: SPLASH_FADE_MS };
  const safeMount = Number.isFinite(mountMs) && mountMs > 0 ? mountMs : 0;
  return {
    holdMs: Math.max(SPLASH_MIN_DISPLAY_MS, SPLASH_HOLD_TARGET_MS - safeMount),
    fadeMs: SPLASH_FADE_MS,
  };
}

/** The splash renders only on app routes, or on localhost (the APK boots there). Pure. */
export function isAppSplashRoute(pathname: string, hostname: string): boolean {
  return pathname.startsWith('/app') || hostname === 'localhost';
}
