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

export function VisitCounter() {
  useEffect(() => {
    void recordDailyVisit();
  }, []);
  return null;
}
