// Eduvelto app — bottom navigation (owner-sent mockups, 10 Dec 2026).
//
// Home / Dictionary / centre scan button / Studio / Tools.
// Tab labels are the mockups' SHORT labels (Home, Dictionary, Studio,
// Tools — the Gemini f09 prototype does the same); the full decided
// section names ("Edu Scanner" / "Edu Studio" / "Edu Dictionary" /
// "Edu Tools", owner decision 10 Dec 06:49 + 4-name decision) live on
// the cards and screen titles (appLabels.ts). The centre FAB opens
// the Edu Scanner.

import { NavLink } from 'react-router-dom';
import { APP_COLORS, APP_GRADIENT_MAIN } from '../pages/app/appStyles';

function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function ScanIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 7V5a2 2 0 0 1 2-2h2" />
      <path d="M17 3h2a2 2 0 0 1 2 2v2" />
      <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
      <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
      <circle cx="12" cy="12" r="3.2" />
    </svg>
  );
}

function PaletteIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3 3h-2a2 2 0 0 0-1.5 3.3c.3.4.5.8.5 1.2a1.5 1.5 0 0 1-3 1.5z" />
      <circle cx="7.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

const tabStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
  flex: 1,
  padding: '8px 0 6px',
  fontSize: 11,
  fontWeight: 600,
  textDecoration: 'none',
  color: APP_COLORS.muted,
  minHeight: 48,
};

const activeDot: React.CSSProperties = {
  width: 4,
  height: 4,
  borderRadius: 2,
  background: APP_COLORS.blue,
};

export default function AppBottomNav() {
  return (
    <nav
      aria-label="App navigation"
      style={{
        position: 'fixed',
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: 480,
        background: APP_COLORS.surface,
        borderTop: `1px solid ${APP_COLORS.border}`,
        boxShadow: '0 -4px 16px rgba(15, 23, 42, 0.08)',
        display: 'flex',
        alignItems: 'flex-end',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        zIndex: 50,
      }}
    >
      <NavLink to="/app" end style={({ isActive }) => ({ ...tabStyle, color: isActive ? APP_COLORS.blue : APP_COLORS.muted })}>
        {({ isActive }) => (
          <>
            <HomeIcon />
            <span>Home</span>
            {isActive ? <span style={activeDot} /> : <span style={{ width: 4, height: 4 }} />}
          </>
        )}
      </NavLink>
      <NavLink to="/app/dictionary" style={({ isActive }) => ({ ...tabStyle, color: isActive ? APP_COLORS.blue : APP_COLORS.muted })}>
        {({ isActive }) => (
          <>
            <BookIcon />
            <span>Dictionary</span>
            {isActive ? <span style={activeDot} /> : <span style={{ width: 4, height: 4 }} />}
          </>
        )}
      </NavLink>
      <NavLink
        to="/app/scanner"
        aria-label="Edu Scanner"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          padding: '0 0 6px',
          fontSize: 11,
          fontWeight: 600,
          textDecoration: 'none',
          color: APP_COLORS.muted,
          minHeight: 48,
        }}
      >
        <span
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            background: APP_GRADIENT_MAIN,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: -22,
            boxShadow: '0 6px 16px rgba(124, 58, 237, 0.45)',
            border: `3px solid ${APP_COLORS.surface}`,
          }}
        >
          <ScanIcon />
        </span>
        <span>Scan</span>
      </NavLink>
      <NavLink to="/app/studio" style={({ isActive }) => ({ ...tabStyle, color: isActive ? APP_COLORS.blue : APP_COLORS.muted })}>
        {({ isActive }) => (
          <>
            <PaletteIcon />
            <span>Studio</span>
            {isActive ? <span style={activeDot} /> : <span style={{ width: 4, height: 4 }} />}
          </>
        )}
      </NavLink>
      <NavLink to="/app/tools" style={({ isActive }) => ({ ...tabStyle, color: isActive ? APP_COLORS.blue : APP_COLORS.muted })}>
        {({ isActive }) => (
          <>
            <GridIcon />
            <span>Tools</span>
            {isActive ? <span style={activeDot} /> : <span style={{ width: 4, height: 4 }} />}
          </>
        )}
      </NavLink>
    </nav>
  );
}
