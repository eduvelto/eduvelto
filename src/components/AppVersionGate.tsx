// Forced app update — version gate (owner brief 22 Nov 2026).
//
// Mounted in App(): on every app load it fetches config/appVersion from
// the server (no cache) and decides whether this bundled version may run.
// See src/lib/appVersion.ts for the decision rules and the fail-open
// guarantees.
//
// The block screen renders through useLanguage (24 Nov 2026 language
// system): LanguageProvider wraps <App/> in main.tsx, so the context IS
// available here. The release notes themselves come from the server
// (config.releaseNotes) and stay as the admin wrote them
// (admin-authored Bangla — an English variant would need a releaseNotesEn
// admin field; out of scope for the language system).
//
// Escape hatches — the gate NEVER blocks these paths, or a too-high
// minVersion would lock the owner out of the only fix:
//   /install — the download destination (the block screen's button lands here)
//   /login  — sign in, so the owner can reach the admin fix
//   /admin/* — the owner lowers minVersion again from /admin/app-version
import { useCallback, useEffect, useState } from 'react';
import { stripLangPrefix } from '../lib/langRouting';
import { useLocation } from 'react-router-dom';
import { Link } from './LangLink';
// NOTE: '../firebase' is imported dynamically inside check() — a static
// import here pulled the ~505KB vendor-firebase chunk into every public
// page's modulepreload (speed phase 2, 17 Dec 2026).
import {
  APP_VERSION,
  DEFAULT_DOWNLOAD_URL,
  checkAppVersion,
  fetchAppVersionConfig,
  type AppVersionConfig,
} from '../lib/appVersion';
import { useLanguage } from '../i18n/LanguageContext';
import { Button } from './ui';
import { isNativeApp } from '../lib/isNativeApp';

export function isGateExemptPath(pathname: string): boolean {
  // Phase 1 (25 Nov 2026): public routes live under /:lang — check the
  // bare path, or /bn/install would be blocked by the update gate.
  const path = stripLangPrefix(pathname).path;
  return (
    path === '/install' ||
    path.startsWith('/install/') ||
    path === '/login' ||
    path.startsWith('/login/') ||
    path.startsWith('/admin')
  );
}

export type GateStatus = 'checking' | 'current' | 'update-available' | 'blocked' | 'unknown';

export function useAppVersionGate(): { status: GateStatus; config: AppVersionConfig | null } {
  const [status, setStatus] = useState<GateStatus>('checking');
  const [config, setConfig] = useState<AppVersionConfig | null>(null);

  const check = useCallback(async () => {
    try {
      const { db } = await import('../firebase');
      if (!db) {
        // Firebase not configured: fail open.
        setStatus('current');
        return;
      }
      const cfg = await fetchAppVersionConfig(db);
      setConfig(cfg);
      setStatus(checkAppVersion(cfg, APP_VERSION));
    } catch {
      // Offline / unreachable: FAIL OPEN — let the user in; the 'online'
      // listener below re-checks when connectivity returns.
      setStatus('unknown');
    }
  }, []);

  useEffect(() => {
    // Native app: gate immediately (blocking old versions is its job).
    // Web: the check drags in the Firebase chunk + a Firestore Listen
    // channel and only drives an update banner (fail-open either
    // way), so it must not run during initial load — idle-with-10 s
    // still landed inside the PageSpeed trace (TBT fix, 17 Dec
    // 2026). Run it on first interaction or after 30 s.
    if (isNativeApp()) {
      void check();
      return;
    }
    let done = false;
    const run = () => {
      if (done) return;
      done = true;
      cleanup();
      void check();
    };
    const timer = window.setTimeout(run, 30000);
    const cleanup = () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', run);
      window.removeEventListener('keydown', run);
    };
    window.addEventListener('pointerdown', run, { passive: true });
    window.addEventListener('keydown', run);
    return cleanup;
  }, [check]);

  useEffect(() => {
    // Re-check when connectivity returns — but only after the first
    // (deferred) check has run, so an 'online' event during initial
    // load cannot drag Firebase in early either.
    const onOnline = () => {
      if (status !== 'checking') void check();
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [check, status]);

  return { status, config };
}

/** The big download button: internal path → router Link, absolute URL → <a>. */
function DownloadButton(props: { config: AppVersionConfig | null; label: string }) {
  const url = props.config?.downloadUrl ?? DEFAULT_DOWNLOAD_URL;
  const style: React.CSSProperties = {
    display: 'inline-block',
    padding: '14px 28px',
    minHeight: 52,
    fontSize: 18,
    fontWeight: 700,
    borderRadius: 8,
    border: 'none',
    background: '#D9A441',
    color: 'var(--heading)',
    cursor: 'pointer',
    textDecoration: 'none',
  };
  if (url.startsWith('/')) {
    return (
      <Link to={url} style={style}>
        {props.label}
      </Link>
    );
  }
  return (
    <a href={url} target="_blank" rel="noreferrer" style={style}>
      {props.label}
    </a>
  );
}

/**
 * Full-screen block. Rendered INSTEAD of the whole app shell (no header,
 * no nav, no footer, no routes) when the bundled version is below
 * minVersion. Nothing else is usable — only this message + the download
 * button. The button lands on /install, which the gate never blocks.
 */
export function AppVersionBlockedScreen(props: { config: AppVersionConfig | null }) {
  const { config } = props;
  // IN-APP (audit, 24 Nov 2026): inside the Capacitor app, a download
  // button to '/install' is a dead end — the in-app /install view has
  // no download link by design, and Home returns to this blocked
  // screen. So when no real download URL is configured, show an honest
  // message + the login escape hatch instead of a button that goes
  // nowhere. A real absolute downloadUrl still gets the button (it
  // opens in the system browser).
  const inApp = isNativeApp();
  const downloadUrl = config?.downloadUrl ?? DEFAULT_DOWNLOAD_URL;
  const hasRealDownload = !downloadUrl.startsWith('/');
  const { t } = useLanguage();
  return (
    <div
      role="alert"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#142B3B',
        padding: 16,
        fontFamily: "'EduDigits','Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: 560,
          width: '100%',
          background: '#F4F1E9',
          color: 'var(--heading)',
          borderRadius: 12,
          padding: '32px 24px',
          textAlign: 'center',
          borderTop: '6px solid #D9A441',
        }}
      >
        <div style={{ fontSize: 44, lineHeight: 1, color: '#D9A441' }} aria-hidden="true">
          ↓
        </div>
        <h1 style={{ fontSize: 26, margin: '16px 0 8px' }}>{t({ bn: 'নতুন ভার্সন এসেছে', en: 'A new version is available' })}</h1>
        <p style={{ fontSize: 17, lineHeight: 1.8, margin: '0 0 8px' }}>
          {t({ bn: 'এই পুরোনো ভার্সনটি আর ব্যবহার করা যাবে না।', en: 'This old version can no longer be used.' })}
          {inApp && !hasRealDownload
            ? null
            : t({ bn: ' নতুন ভার্সন ডাউনলোড করুন।', en: ' Download the new version.' })}
        </p>
        {config?.releaseNotes ? (
          <p
            style={{
              fontSize: 15,
              lineHeight: 1.8,
              margin: '0 0 8px',
              background: 'var(--surface, #fff)',
              border: '1px solid #D9A441',
              borderRadius: 8,
              padding: '10px 14px',
              textAlign: 'left',
              whiteSpace: 'pre-wrap',
            }}
          >
            {config.releaseNotes}
          </p>
        ) : null}
        <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 20px' }}>
          {t({ bn: 'আপনার ভার্সন:', en: 'Your version:' })} {APP_VERSION}
          {config ? ` · ${t({ bn: 'সর্বশেষ ভার্সন:', en: 'Latest version:' })} ${config.latestVersion}` : ''}
        </p>
        {inApp && !hasRealDownload ? (
          <>
            <p style={{ fontSize: 16, lineHeight: 1.8, margin: '0 0 8px' }}>
              {t({ bn: 'নতুন ভার্সনের ডাউনলোড লিঙ্ক এখনো দেওয়া হয়নি — Eduvelto-র অফিসিয়াল চ্যানেল থেকে নতুন APK পাওয়া যাবে।', en: "The download link for the new version has not been shared yet — the new APK will be available from Eduvelto's official channels." })}
            </p>
            <p style={{ fontSize: 15, margin: '0 0 20px' }}>
              <Link to="/login" style={{ color: 'var(--heading)', fontWeight: 700 }}>
                {t({ bn: 'লগইন করুন →', en: 'Log in →' })}
              </Link>
            </p>
          </>
        ) : (
          <DownloadButton config={config} label={t({ bn: 'নতুন ভার্সন ডাউনলোড করুন', en: 'Download the new version' })} />
        )}
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '16px 0 0', lineHeight: 1.7 }}>
          {inApp
            ? t({ bn: 'আপনি Eduvelto Android অ্যাপ ব্যবহার করছেন।', en: 'You are using the Eduvelto Android app.' })
            : t({ bn: 'ব্রাউজারে নতুন ভার্সন মানেই নতুন PWA (ফোনে Add to Home Screen করা অ্যাপ)।', en: 'In a browser, a new version means a new PWA (the app you add to your home screen).' })}
        </p>
      </div>
    </div>
  );
}

/** Small non-blocking bar when a newer (not forced) version exists. */
export function AppVersionUpdateBar(props: { config: AppVersionConfig | null }) {
  const { config } = props;
  const { t } = useLanguage();
  const [dismissed, setDismissed] = useState(false);
  if (dismissed || !config) return null;
  return (
    <div
      role="region"
      aria-label={t({ bn: 'অ্যাপ আপডেট', en: 'App update' })}
      style={{
        background: '#FFF6D6',
        borderBottom: '2px solid #D9A441',
        color: 'var(--heading)',
        padding: '10px 16px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: 12,
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 15,
      }}
    >
      <span style={{ fontWeight: 700 }}>
        {t({ bn: `নতুন ভার্সন এসেছে (v${config.latestVersion}) — আপনার ভার্সন v${APP_VERSION}।`, en: `A new version is available (v${config.latestVersion}) — your version is v${APP_VERSION}.` })}
      </span>
      <Link to="/install" style={{ color: 'var(--heading)', fontWeight: 700 }}>
        {t({ bn: 'আপডেট করুন →', en: 'Update →' })}
      </Link>
      <Button variant="ghost" size="sm" onClick={() => setDismissed(true)} aria-label={t({ bn: 'বন্ধ করুন', en: 'Close' })}>
        ✕
      </Button>
    </div>
  );
}

/** Convenience for App(): the current route, for the exemption check. */
export function useIsGateExemptRoute(): boolean {
  const location = useLocation();
  return isGateExemptPath(location.pathname);
}
