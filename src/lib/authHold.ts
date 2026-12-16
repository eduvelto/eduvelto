// Eduvelto — role-setup hold flag (split from auth.tsx, PageSpeed
// phase 2, 17 Dec 2026: this state must stay in the entry chunk so
// Register/RoleSetup pages can read it before the Firebase auth
// implementation chunk loads; authImpl.ts reads/writes it through
// these accessors).
//
// While the user is on /register/role choosing their role after a
// Google sign-in, the provider must NOT auto-create a default
// 'student' profile — that would destroy the choice. Set by
// RegisterPage before Google sign-in (via signInWithGoogle's
// holdForRoleSetup option), released by RoleSetupPage once the
// profile is created, and cleared on sign-out.
//
// The redirect flow reloads the page, which wipes in-memory state —
// so the hold is ALSO written to sessionStorage when a Google
// redirect starts, and restored into the in-memory flag by the auth
// implementation's init (before the auth listener runs).
// RoleSetupPage clears the stored flag once it mounts; release /
// sign-out clear it too. sessionStorage is per-tab, so closing the
// tab wipes it and the next sign-in auto-creates a student profile,
// as documented above.

let roleSetupHold = false;
const ROLE_SETUP_HOLD_KEY = 'eduvelto-role-setup-hold';

export function isRoleSetupHoldActive(): boolean {
  return roleSetupHold;
}

export function setRoleSetupHold(active: boolean): void {
  roleSetupHold = active;
}

export function readStoredHold(): boolean {
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(ROLE_SETUP_HOLD_KEY) === '1';
  } catch {
    return false;
  }
}

export function storeHold(): void {
  try {
    if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(ROLE_SETUP_HOLD_KEY, '1');
  } catch {
    // Storage unavailable — the in-memory flag still covers this tab.
  }
}

export function clearStoredHold(): void {
  try {
    if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(ROLE_SETUP_HOLD_KEY);
  } catch {
    // Nothing to clear.
  }
}

export function holdProfileCreationForRoleSetup(): void {
  roleSetupHold = true;
}

export function releaseProfileCreationHold(): void {
  roleSetupHold = false;
  clearStoredHold();
}

/** Clear only the stored (sessionStorage) hold flag — used by
 * RoleSetupPage once it mounts, after the auth listener has already
 * consumed the in-memory flag. The in-memory flag stays set until the
 * profile is created or the user signs out. */
export function clearStoredRoleSetupHold(): void {
  clearStoredHold();
}

/** True when a Google redirect for role setup is in flight (the stored
 * hold flag is set) — used by RegisterPage after the redirect returns,
 * to send the new user to /register/role. */
export function isRoleSetupHoldStored(): boolean {
  return readStoredHold();
}
