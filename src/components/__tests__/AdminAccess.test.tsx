// Eduvelto — admin access tests (4 Dec 2026, owner order "pura website
// control": Muse's account gets the existing 'admin' role and full
// control of the site through the dashboard).
//
// Source assertions (same pattern as HeaderNavMenus.test.tsx): the
// components pull in router + auth, so this asserts on the source.
// The rendered Playwright probe is the proof the gates actually behave.
//
// What is pinned here:
// - AdminGuard admits owner AND admin, denies every other role, and
//   still sends signed-out visitors to /login. The MFA gate stays
//   owner-only (admins have no TOTP flow).
// - OwnerOnlyGuard gates the three pages that stay owner-only forever:
//   /admin/security (TOTP, backup codes, login history), /admin/audit
//   (append-only audit-log read), /ceo/approvals.
// - The dashboard links (footer, header nav, mobile sheet, profile)
//   are shown to owner + admin, never to other roles.
// - The Security nav item + 2FA banner are hidden from admins, and the
//   two pages that read the audit log skip the call for non-owners.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function src(rel: string): string {
  return readFileSync(resolve(__dirname, '..', rel), 'utf8');
}

const GUARD = src('AdminGuard.tsx');
const OWNER_ONLY = src('OwnerOnlyGuard.tsx');
const APP = src('../App.tsx');
const LAYOUT = src('AdminLayout.tsx');
const FOOTER = src('Footer.tsx');
const HEADER_NAV = src('HeaderNav.tsx');
const BOTTOM_NAV = src('BottomNav.tsx');
const PROFILE = src('../pages/ProfilePage.tsx');
const ADMIN_PAGE = src('../pages/AdminPage.tsx');
const CEO_CONTENT = src('../pages/CeoContentPage.tsx');
const CEO_HOME = src('../pages/CeoHomePage.tsx');

describe('AdminGuard admits owner + admin', () => {
  it('denies only when the role is neither owner nor admin', () => {
    expect(GUARD).toContain("profile?.role !== 'owner' && profile?.role !== 'admin'");
  });

  it('says the dashboard is for the owner and admins, not the owner alone', () => {
    expect(GUARD).toContain('মালিক ও অ্যাডমিনের জন্য');
    expect(GUARD).toContain('for the owner and admins only');
    expect(GUARD).not.toContain('This dashboard is for the owner only.');
  });

  it('still sends signed-out visitors to /login', () => {
    expect(GUARD).toContain('<Navigate to="/login"');
  });

  it('keeps the MFA gate owner-only — admins have no TOTP flow', () => {
    expect(GUARD).toContain("profile?.role === 'owner' && mfaGate === 'checking'");
    expect(GUARD).toContain('if (!user || profile?.role !== \'owner\') return;');
  });

  it('shared admin denial copy (strings.ts, used by AdminGuardiansPage) also says owner and admins', () => {
    const strings = src('../i18n/strings.ts');
    expect(strings).toContain('এই ড্যাশবোর্ড শুধু মালিক ও অ্যাডমিনের জন্য।');
    expect(strings).toContain('This dashboard is for the owner and admins only.');
  });
});

describe('OwnerOnlyGuard gates the owner-only pages', () => {
  it('denies every non-owner role with an honest page', () => {
    expect(OWNER_ONLY).toContain("profile?.role !== 'owner'");
    expect(OWNER_ONLY).toContain('এই পাতা শুধু মালিকের জন্য।');
    expect(OWNER_ONLY).toContain('This page is for the owner only.');
  });

  it('sends signed-out visitors to /login', () => {
    expect(OWNER_ONLY).toContain('<Navigate to="/login"');
  });

  it('wraps /admin/security, /admin/audit and /ceo/approvals in App.tsx', () => {
    expect(APP).toContain('<Route path="security" element={<OwnerOnlyGuard><OwnerSecurityPage /></OwnerOnlyGuard>} />');
    expect(APP).toContain('<Route path="audit" element={<OwnerOnlyGuard><AdminAuditPage /></OwnerOnlyGuard>} />');
    expect(APP).toContain('<Route path="approvals" element={<OwnerOnlyGuard><CeoApprovalsPage /></OwnerOnlyGuard>} />');
  });
});

describe('dashboard links reach owner + admin', () => {
  it('footer shows the CEO Panel link to owner and admin', () => {
    expect(FOOTER).toContain("profile?.role === 'owner' || profile?.role === 'admin'");
  });

  it('header nav shows the CEO Panel and Admin links to owner and admin', () => {
    expect(HEADER_NAV).toContain("profile?.role === 'owner' || profile?.role === 'admin'");
    expect(HEADER_NAV).toContain('to="/ceo"');
    expect(HEADER_NAV).toContain('to="/admin"');
  });

  it('mobile sheet shows the Admin link to owner and admin', () => {
    expect(BOTTOM_NAV).toContain("profile?.role === 'owner' || profile?.role === 'admin'");
  });

  it('profile page shows the CEO Panel button to owner and admin', () => {
    expect(PROFILE).toContain("profile.role === 'owner' || profile.role === 'admin'");
  });
});

describe('owner-only surfaces stay hidden from admins', () => {
  it('marks the Security nav item ownerOnly and filters it for non-owners', () => {
    expect(LAYOUT).toContain("ownerOnly: true");
    expect(LAYOUT).toContain('!it.ownerOnly || profile?.role === \'owner\'');
  });

  it('shows the 2FA banner to the owner only', () => {
    expect(LAYOUT).toContain("!mfaEnrolled && profile?.role === 'owner'");
  });

  it('labels the admin chip by role instead of calling everyone Super Admin', () => {
    expect(LAYOUT).toContain("profile?.role === 'owner' ? t({ bn: 'সুপার অ্যাডমিন'");
  });

  it('hides the CEO Approvals link from admins', () => {
    expect(CEO_HOME).toContain("profile?.role === 'owner' ? (");
    expect(CEO_HOME).toContain('to="/ceo/approvals"');
  });

  it('skips the audit-log read for non-owners on both dashboard pages', () => {
    expect(ADMIN_PAGE).toContain("profile?.role === 'owner'");
    expect(ADMIN_PAGE).toContain('অডিট লগ শুধু মালিক দেখতে পারেন।');
    expect(CEO_CONTENT).toContain("profile?.role === 'owner'");
    expect(CEO_CONTENT).toContain('অডিট লগ শুধু মালিক দেখতে পারেন।');
  });
});
