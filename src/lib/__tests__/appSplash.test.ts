// Eduvelto app — animated intro splash timing (held bundle, 11 Dec 2026).

import { describe, expect, it } from 'vitest';
import {
  computeSplashDelay,
  isAppSplashRoute,
  SPLASH_FADE_MS,
  SPLASH_HOLD_TARGET_MS,
  SPLASH_MIN_DISPLAY_MS,
  SPLASH_TOTAL_MS,
} from '../appSplash';

describe('computeSplashDelay', () => {
  it('early mount holds until ~1200ms, then fades 300ms (total 1500ms)', () => {
    expect(SPLASH_HOLD_TARGET_MS).toBe(1200);
    expect(SPLASH_FADE_MS).toBe(300);
    expect(SPLASH_MIN_DISPLAY_MS).toBe(300);
    expect(SPLASH_TOTAL_MS).toBe(1500);
    expect(computeSplashDelay(0)).toEqual({ holdMs: 1200, fadeMs: 300 });
    expect(computeSplashDelay(300)).toEqual({ holdMs: 900, fadeMs: 300 });
    expect(computeSplashDelay(900)).toEqual({ holdMs: 300, fadeMs: 300 });
  });

  it('late mount (>900ms after navigation start) still shows at least 300ms', () => {
    expect(computeSplashDelay(901)).toEqual({ holdMs: 300, fadeMs: 300 });
    expect(computeSplashDelay(1400)).toEqual({ holdMs: 300, fadeMs: 300 });
    expect(computeSplashDelay(5000)).toEqual({ holdMs: 300, fadeMs: 300 });
  });

  it('reduced motion: no hold, quick 300ms fade', () => {
    expect(computeSplashDelay(0, { reducedMotion: true })).toEqual({ holdMs: 0, fadeMs: 300 });
    expect(computeSplashDelay(1400, { reducedMotion: true })).toEqual({
      holdMs: 0,
      fadeMs: 300,
    });
  });

  it('non-finite or negative mount time is treated as 0', () => {
    expect(computeSplashDelay(NaN)).toEqual({ holdMs: 1200, fadeMs: 300 });
    expect(computeSplashDelay(-50)).toEqual({ holdMs: 1200, fadeMs: 300 });
    expect(computeSplashDelay(Infinity)).toEqual({ holdMs: 1200, fadeMs: 300 });
  });
});

describe('isAppSplashRoute', () => {
  it('app paths and localhost only — never website routes', () => {
    expect(isAppSplashRoute('/app', 'eduvelto.com')).toBe(true);
    expect(isAppSplashRoute('/app/scanner', 'eduvelto.com')).toBe(true);
    expect(isAppSplashRoute('/', 'localhost')).toBe(true);
    expect(isAppSplashRoute('/bn', 'eduvelto.com')).toBe(false);
    expect(isAppSplashRoute('/en/tools/scan-to-pdf', 'eduvelto.com')).toBe(false);
    expect(isAppSplashRoute('/', 'eduvelto.com')).toBe(false);
  });
});
