// Owner-only guard for pages INSIDE the dashboard that stay with the
// owner forever (4 Dec 2026, owner order "pura website control" — Muse's
// admin account gets full control of the site, but never these):
//
// - /admin/security — TOTP enrollment, backup codes, login history.
// - /admin/audit — the append-only adminActions audit log (read).
// - /ceo/approvals — Approve/Reject on the owner's own approval queue.
//
// AdminGuard admits owner + admin to the panel; this guard sits inside
// it for the three owner-only pages. Signed-out visitors go to /login
// (same as AdminGuard); every other signed-in role sees an honest
// denied page, never a blank shell. The guard is UX only — the
// Firestore rules are the real enforcement (adminActions read is
// owner-only; the owner document cannot be written by an admin).

import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { PageShell } from './PageShell';
import { useAuth } from '../lib/auth';
import { useLanguage } from '../i18n/LanguageContext';

export function OwnerOnlyGuard(props: { children: ReactNode }) {
  const { user, profile, loading } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  if (loading) {
    return (
      <PageShell titleBn="অ্যাডমিন ড্যাশবোর্ড" titleEn="Admin dashboard">
        <p aria-live="polite" style={{ color: 'var(--muted-ivory)' }}>
          {t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}
        </p>
      </PageShell>
    );
  }
  if (!user) {
    // Same as AdminGuard: signed-out visitors land on login, and after
    // sign-in the login page returns them here (state.from).
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (profile?.role !== 'owner') {
    return (
      <PageShell titleBn="অনুমতি নেই" titleEn="Access denied">
        <p>{t({ bn: 'এই পাতা শুধু মালিকের জন্য।', en: 'This page is for the owner only.' })}</p>
      </PageShell>
    );
  }
  return <>{props.children}</>;
}
