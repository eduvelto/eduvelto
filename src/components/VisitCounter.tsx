// Eduvelto — free visitor counter (owner order 29 Nov 2026, 06:48).
//
// Mounted once in App.tsx. Renders nothing. On mount it counts one
// unique visitor for today (Dhaka date) — at most one write per
// browser per day, guarded by localStorage. The effect never runs
// during prerender (useEffect is client-only), so bots and crawlers
// that do not run the app with a persistent localStorage are never
// counted.
import { useEffect } from 'react';

export function VisitCounter() {
  useEffect(() => {
    // Traffic management (§8, 30 Nov 2026): at critical+ the daily
    // visitor-count write is paused — the highest-volume
    // non-essential write (1/unique visitor/day). The localStorage
    // guard is NOT set when skipped, so the visit retries on the
    // next load once degradation clears.
    // Speed (15 Dec 2026): the counter write is non-essential —
    // run it at idle so its Firestore round-trip never competes
    // with first paint / the tool the visitor came for.
    const run = () => {
      void (async () => {
        // Counter + traffic-monitor code loads at idle with the write,
        // not in the entry bundle (PageSpeed, 16 Dec 2026).
        const [{ recordDailyVisit }, { getCurrentDegradation, shouldSkipNonEssentialWrite }] =
          await Promise.all([import('../lib/visitCounter'), import('../lib/trafficMonitor')]);
        if (shouldSkipNonEssentialWrite(await getCurrentDegradation())) return;
        await recordDailyVisit();
      })();
    };
    let idleId: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(run, { timeout: 8000 });
    } else {
      timer = setTimeout(run, 4000);
    }
    return () => {
      if (idleId !== undefined && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
      if (timer !== undefined) clearTimeout(timer);
    };
  }, []);
  return null;
}
