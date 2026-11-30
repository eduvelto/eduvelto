// Eduvelto — free visitor counter (owner order 29 Nov 2026, 06:48).
//
// Mounted once in App.tsx. Renders nothing. On mount it counts one
// unique visitor for today (Dhaka date) — at most one write per
// browser per day, guarded by localStorage. The effect never runs
// during prerender (useEffect is client-only), so bots and crawlers
// that do not run the app with a persistent localStorage are never
// counted.
import { useEffect } from 'react';
import { recordDailyVisit } from '../lib/visitCounter';
import { getCurrentDegradation, shouldSkipNonEssentialWrite } from '../lib/trafficMonitor';

export function VisitCounter() {
  useEffect(() => {
    // Traffic management (§8, 30 Nov 2026): at critical+ the daily
    // visitor-count write is paused — the highest-volume
    // non-essential write (1/unique visitor/day). The localStorage
    // guard is NOT set when skipped, so the visit retries on the
    // next load once degradation clears.
    void (async () => {
      if (shouldSkipNonEssentialWrite(await getCurrentDegradation())) return;
      await recordDailyVisit();
    })();
  }, []);
  return null;
}
