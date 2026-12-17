// Eduvelto — free visitor counter (owner order 29 Nov 2026, 06:48).
//
// Mounted once in App.tsx. Renders nothing. Counts one unique
// visitor for today (Dhaka date) — at most one write per browser
// per day, guarded by localStorage. The effect never runs during
// prerender (useEffect is client-only), so bots and crawlers that
// do not run the app with a persistent localStorage are never
// counted.
//
// TBT fix (17 Dec 2026): this used to run at idle with an 8 s
// timeout, which dragged the ~505 KB Firebase chunk plus a
// Firestore Write channel into the PageSpeed trace of every
// signed-out reader (TBT 1,390 ms; the channel logged
// net::ERR_TIMED_OUT in the console — a network log no catch can
// silence, so the call itself must not happen during initial
// load). Now: (1) if today's guard is already set, return without
// importing Firebase at all; (2) otherwise count on first
// interaction (pointer/keyboard) or after 45 s, whichever
// comes first — a real reader who stays or touches the page is
// still counted, a bounce under 45 s with zero interaction is
// not (acceptable for a unique-visitor estimate). Scroll is NOT
// a trigger (PageSpeed batch 3, 17 Dec 2026): the mobile trace
// scrolls, and a scroll-triggered count dragged the Firestore
// Listen (degradation flag) + Write channels into the trace,
// where a timed-out channel logs net::ERR_TIMED_OUT and the SDK
// retries it — the reported channel flood.
import { useEffect } from 'react';

const VISIT_DAY_KEY = 'eduvelto-visit-day';

function alreadyCountedToday(): boolean {
  try {
    const today = new Date().toLocaleDateString('en-CA', {
      timeZone: 'Asia/Dhaka',
    });
    return localStorage.getItem(VISIT_DAY_KEY) === today;
  } catch {
    return false;
  }
}

export function VisitCounter() {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (alreadyCountedToday()) return undefined;
    let done = false;
    const run = () => {
      if (done) return;
      done = true;
      cleanup();
      void (async () => {
        try {
          // Traffic management (§8, 30 Nov 2026): at critical+ the
          // daily visitor-count write is paused — the highest-volume
          // non-essential write (1/unique visitor/day). The
          // localStorage guard is NOT set when skipped, so the visit
          // retries on the next load once degradation clears.
          const [{ recordDailyVisit }, { getCurrentDegradation, shouldSkipNonEssentialWrite }] =
            await Promise.all([import('../lib/visitCounter'), import('../lib/trafficMonitor')]);
          if (shouldSkipNonEssentialWrite(await getCurrentDegradation())) return;
          await recordDailyVisit();
        } catch {
          // Counter is non-essential: never surface an error.
        }
      })();
    };
    const timer = window.setTimeout(run, 45000);
    const cleanup = () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', run);
      window.removeEventListener('keydown', run);
    };
    window.addEventListener('pointerdown', run, { passive: true });
    window.addEventListener('keydown', run);
    return cleanup;
  }, []);
  return null;
}
