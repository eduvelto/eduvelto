// Eduvelto app — animated intro splash, React layer (held bundle, 11 Dec 2026).
//
// Mounted in App.tsx OUTSIDE the lazy Suspense, so it paints the
// moment React boots. It renders ONLY on /app* (or localhost, where
// the APK boots) and only ONCE per page load — never again on in-app
// navigation.
//
// Handover: the static first-paint loader in index.html already ran
// the entrance animation (mark scale+fade, wordmark rise+fade) over
// the same blue #2563eb → violet #7c3aed gradient. This layer is
// visually IDENTICAL to that end state (same gradient, same 88px
// mark, same 28px wordmark) and starts fully visible — it only does
// the EXIT fade, never restarts the animation (the
// .app-intro-static class disables the keyframes; see index.html).
//
// Timing (see src/lib/appSplash.ts): hold until ~1200ms from
// navigation start, fade 300ms, unmount. Late mount (> ~900ms) still
// shows at least 300ms. prefers-reduced-motion gets a quick 300ms
// fade with no entrance motion. aria-hidden: it is decoration, not
// content.

import { useEffect, useState } from 'react';
import { computeSplashDelay, isAppSplashRoute } from '../lib/appSplash';

/** Once per page load — a second mount (in-app navigation, StrictMode) never shows it again. */
let splashShown = false;

/** Test-only reset for the once-per-load flag. */
export function __resetAppSplashForTests(): void {
  splashShown = false;
}

/** The approved emblem (white open-book E + rising orbit + gold star),
 *  from public/favicon.svg — the navy tile is left out, the gradient
 *  behind it is the tile. Same markup as the static loader in
 *  index.html; keep both copies in step. */
export function AppSplashMark() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" aria-hidden="true">
      <g transform="translate(45,45) scale(0.85)">
        <circle
          cx="300"
          cy="300"
          r="262"
          fill="none"
          stroke="#ffffff"
          strokeWidth="26"
          strokeDasharray="1280 365"
          transform="rotate(-72 300 300)"
          strokeLinecap="round"
        />
        <path d="M60,58 L240,74 L420,58 L420,150 L240,166 L60,150 Z" fill="#FFFFFF" />
        <path d="M60,252 L240,268 L420,252 L420,344 L240,360 L60,344 Z" fill="#FFFFFF" />
        <path d="M60,446 L240,462 L420,446 L420,538 L240,554 L60,538 Z" fill="#FFFFFF" />
        <polygon
          points="465,42 482,78 520,78 489,101 500,138 465,116 430,138 441,101 410,78 448,78"
          fill="#F1B308"
        />
      </g>
    </svg>
  );
}

export default function AppSplash() {
  // Decided once, on first render: app route + first showing this load.
  const [visible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (!isAppSplashRoute(window.location.pathname, window.location.hostname)) return false;
    if (splashShown) return false;
    splashShown = true;
    return true;
  });
  // performance.now() at mount ≈ ms since navigation start.
  const [mountMs] = useState(() =>
    typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? performance.now()
      : 0,
  );
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);
  const [fadeMs, setFadeMs] = useState(300);

  useEffect(() => {
    if (!visible) return;
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timing = computeSplashDelay(mountMs, { reducedMotion: reduced });
    setFadeMs(timing.fadeMs);
    const t1 = window.setTimeout(() => setFading(true), timing.holdMs);
    const t2 = window.setTimeout(() => setGone(true), timing.holdMs + timing.fadeMs);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [visible, mountMs]);

  if (!visible || gone) return null;
  return (
    <div
      id="first-paint-loader"
      className="app-intro app-intro-static"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg,#2563eb,#7c3aed)',
        color: '#fff',
        fontFamily: 'system-ui,sans-serif',
        textAlign: 'center',
        padding: 24,
        opacity: fading ? 0 : 1,
        transition: `opacity ${fadeMs}ms ease`,
      }}
    >
      <div id="first-paint-mark" aria-hidden="true">
        <AppSplashMark />
      </div>
      <div id="first-paint-brand" style={{ fontSize: 28, fontWeight: 800, color: '#fff' }}>
        Eduvelto
      </div>
    </div>
  );
}
