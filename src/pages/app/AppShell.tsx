// Eduvelto app — app shell (owner-sent mockups, 10 Dec 2026).
//
// A phone-width column (max 480px, centred) with the app's own
// background and the shared bottom navigation. The website header,
// footer, bottom nav, ad banner and cookie banner are hidden on /app*
// by App.tsx (isAppShell) — this shell is the ONLY chrome the app
// screens carry. Colours are the mockup palette (appStyles.ts), NOT
// the website's green/gold.

import { Outlet } from 'react-router-dom';
import AppBottomNav from '../../components/AppBottomNav';
import { APP_COLORS } from './appStyles';

export default function AppShell() {
  return (
    <div
      style={{
        maxWidth: 480,
        margin: '0 auto',
        minHeight: '100dvh',
        background: APP_COLORS.background,
        color: APP_COLORS.ink,
        fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
        paddingBottom: 84,
        boxShadow: '0 0 0 1px rgba(15, 23, 42, 0.06)',
      }}
    >
      <Outlet />
      <AppBottomNav />
    </div>
  );
}
