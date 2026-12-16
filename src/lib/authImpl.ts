// Eduvelto — Firebase Auth implementation (PageSpeed phase 2,
// 17 Dec 2026).
//
// This module carries every Firebase Auth + Firestore import behind
// the auth context. It is loaded DYNAMICALLY by the lightweight
// provider shell in auth.tsx, so vendor-firebase (~505 KB) is no
// longer modulepreloaded on every public page: signed-out visitors
// reading tools/guides/news never download it during first paint.
// The shell loads this chunk immediately when a session exists, on
// auth-dependent routes (login/register/admin/app/…), on first user
// interaction, or after a long idle delay as a backstop — and any
// auth action (sign-in, sign-up, …) loads it on demand.
//
// Behaviour is identical to the pre-split provider: email/password +
// Google redirect sign-in, profile creation on first sign-in,
// lastActiveAt once per session, suspended-account flag via the
// profile, owner MFA challenge handling. See auth.tsx for the public
// AuthState contract.

import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithRedirect,
  signOut as firebaseSignOut,
  updateProfile as updateAuthProfile,
  type MultiFactorResolver,
  type User,
} from 'firebase/auth';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import {
  clearMfaEnrolledThisSession,
  getMfaResolver,
  recordOwnerLogin,
  resolveMfaSignIn,
} from './ownerMfa';
import {
  authErrorCode,
  ensureUserProfile,
  friendlyErrorMessage,
  getUserProfile,
  updateUserProfile,
  type ProfileEdit,
  type UserProfile,
} from './profile';
import {
  clearStoredHold,
  isRoleSetupHoldActive,
  readStoredHold,
  setRoleSetupHold,
  storeHold,
} from './authHold';
import type { MfaHint } from './auth';

/** State setters owned by the provider shell in auth.tsx. */
export interface AuthSink {
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setErrorCode: (code: string | null) => void;
  setMfaPending: (pending: { hints: MfaHint[] } | null) => void;
  getUser: () => User | null;
}

const googleProvider = new GoogleAuthProvider();
// Always ask which Google account to use (shared devices / many accounts).
googleProvider.setCustomParameters({ prompt: 'select_account' });

/** Pending MFA resolver (module-level): set when a password sign-in is
 * challenged for the second factor. The resolver object itself is not
 * React state — only its hints are exposed via `mfaPending`. Cleared
 * on success, cancel, and sign-out. */
let mfaResolver: MultiFactorResolver | null = null;

// UID whose owner login-history record was already written in this
// page session (once per session, like touchLastActive).
let ownerLoginRecordedUid: string | null = null;
// UID whose lastActiveAt was already written in this page session.
let touchedUid: string | null = null;
// UID whose profile is being created by an explicit sign-in call right
// now, so the auth-state listener does not race it with a second create.
let creatingForUid: string | null = null;

/** Best-effort owner login record (once per page session). Only the
 * owner role is recorded — students/teachers never get a
 * login-history entry. Never throws. */
async function maybeRecordOwnerLogin(uid: string, p: UserProfile | null): Promise<void> {
  if (!db || !p || p.role !== 'owner' || ownerLoginRecordedUid === uid) return;
  ownerLoginRecordedUid = uid;
  await recordOwnerLogin(db, uid);
}

/** Record a failure: friendly Bangla message + raw Firebase code. */
function fail(sink: AuthSink, e: unknown): void {
  sink.setError(friendlyErrorMessage(e));
  sink.setErrorCode(authErrorCode(e));
}

function clearAuthError(sink: AuthSink): void {
  sink.setError(null);
  sink.setErrorCode(null);
}

// One lastActiveAt write per login session (see module header).
async function touchLastActive(uid: string): Promise<void> {
  if (!db || touchedUid === uid) return;
  touchedUid = uid;
  try {
    await updateDoc(doc(db, 'users', uid), {
      lastActiveAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (e) {
    // Non-fatal: the profile is usable without the timestamp.
    if (typeof console !== 'undefined') console.warn('[Eduvelto] lastActiveAt update failed:', e);
  }
}

/** Start the auth-state listener (+ Google redirect result handling).
 * Returns the unsubscribe function. Called once by the shell when
 * this chunk loads. */
export function initAuth(sink: AuthSink): () => void {
  if (!auth || !db) {
    sink.setLoading(false);
    return () => undefined;
  }
  // A Google redirect reloads the page: restore the role-setup hold
  // BEFORE the auth listener runs (otherwise it would auto-create a
  // default 'student' profile and destroy the role choice). The
  // stored flag is NOT cleared here — RoleSetupPage clears it once
  // it mounts (the listener has already consumed the in-memory
  // flag by then), and releaseProfileCreationHold / signOut clear
  // it too. sessionStorage is per-tab, so closing the tab wipes it
  // and the next sign-in auto-creates a student profile, as
  // documented in authHold.ts.
  if (readStoredHold()) {
    setRoleSetupHold(true);
  }
  // Surface a failed Google redirect (e.g. account-exists, or the
  // redirect being cancelled): without this call the failure would
  // be silent and the login page would show nothing at all.
  // Resolves to null when no redirect is pending.
  void getRedirectResult(auth).catch((e: unknown) => {
    fail(sink, e);
  });
  const unsub = onAuthStateChanged(auth, (u) => {
    void (async () => {
      if (!u || !db) {
        touchedUid = null;
        creatingForUid = null;
        ownerLoginRecordedUid = null;
        sink.setUser(null);
        sink.setProfile(null);
        sink.setLoading(false);
        return;
      }
      sink.setUser(u);
      // An explicit sign-in call is creating this profile right now;
      // it owns the profile state — do not race it here.
      if (creatingForUid === u.uid) return;
      // Role-setup hold: a Google sign-in whose role is not chosen yet.
      // Load the profile if one already exists; otherwise do NOT create
      // one — RoleSetupPage creates it with the chosen role.
      if (isRoleSetupHoldActive()) {
        try {
          const existing = await getUserProfile(db, u.uid);
          sink.setProfile(existing);
          if (existing) await touchLastActive(u.uid);
          if (existing) await maybeRecordOwnerLogin(u.uid, existing);
        } catch (e) {
          fail(sink, e);
        } finally {
          sink.setLoading(false);
        }
        return;
      }
      try {
        const { profile: p, created } = await ensureUserProfile(db, u);
        sink.setProfile(p);
        if (!created) await touchLastActive(u.uid);
        await maybeRecordOwnerLogin(u.uid, p);
      } catch (e) {
        fail(sink, e);
      } finally {
        sink.setLoading(false);
      }
    })();
  });
  return unsub;
}

export async function signUpImpl(
  sink: AuthSink,
  displayName: string,
  email: string,
  password: string,
  options?: { role?: 'student' | 'teacher' | 'parent'; fields?: ProfileEdit },
): Promise<void> {
  if (!auth || !db) throw new Error('not-configured');
  clearAuthError(sink);
  sink.setLoading(true);
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const u = cred.user;
    creatingForUid = u.uid;
    try {
      await updateAuthProfile(u, { displayName: displayName.trim() });
      const { profile: p } = await ensureUserProfile(db, u, displayName.trim(), options);
      sink.setUser(u);
      sink.setProfile(p);
    } finally {
      creatingForUid = null;
    }
  } catch (e) {
    fail(sink, e);
    throw e;
  } finally {
    sink.setLoading(false);
  }
}

export async function signInImpl(
  sink: AuthSink,
  email: string,
  password: string,
): Promise<void> {
  if (!auth || !db) throw new Error('not-configured');
  clearAuthError(sink);
  sink.setLoading(true);
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const u = cred.user;
    creatingForUid = u.uid;
    try {
      const { profile: p, created } = await ensureUserProfile(db, u);
      sink.setUser(u);
      sink.setProfile(p);
      if (!created) await touchLastActive(u.uid);
      await maybeRecordOwnerLogin(u.uid, p);
    } finally {
      creatingForUid = null;
    }
  } catch (e) {
    // Second-factor challenge: the password was right, but the owner
    // must still enter the 6-digit authenticator code. Do NOT throw
    // and do NOT set an error — LoginPage switches to the
    // authenticator-code step. A backup code can NOT complete this
    // step (Firebase TOTP has no backup-code sign-in); the page says
    // so plainly.
    if (auth && authErrorCode(e) === 'auth/multi-factor-auth-required') {
      const resolver = getMfaResolver(auth, e);
      if (resolver) {
        mfaResolver = resolver;
        sink.setMfaPending({
          hints: resolver.hints.map((h) => ({
            uid: h.uid,
            displayName: h.displayName ?? null,
            factorId: h.factorId,
            enrollmentTime: h.enrollmentTime,
          })),
        });
        return;
      }
    }
    fail(sink, e);
    throw e;
  } finally {
    sink.setLoading(false);
  }
}

/** Complete a pending MFA sign-in with the 6-digit authenticator
 * code. On a wrong code Firebase throws auth/invalid-verification-code
 * and the challenge STAYS pending so the owner can retry. */
export async function completeMfaSignInImpl(
  sink: AuthSink,
  code: string,
  factorUid?: string,
): Promise<void> {
  if (!auth || !db || !mfaResolver) throw new Error('no-mfa-pending');
  clearAuthError(sink);
  sink.setLoading(true);
  try {
    await resolveMfaSignIn(mfaResolver, code, factorUid);
    const u = auth.currentUser;
    if (!u) throw new Error('not-signed-in');
    creatingForUid = u.uid;
    try {
      const { profile: p, created } = await ensureUserProfile(db, u);
      sink.setUser(u);
      sink.setProfile(p);
      if (!created) await touchLastActive(u.uid);
      await maybeRecordOwnerLogin(u.uid, p);
    } finally {
      creatingForUid = null;
    }
    mfaResolver = null;
    sink.setMfaPending(null);
  } catch (e) {
    fail(sink, e);
    throw e;
  } finally {
    sink.setLoading(false);
  }
}

export function clearMfaPendingImpl(sink: AuthSink): void {
  mfaResolver = null;
  sink.setMfaPending(null);
  clearAuthError(sink);
}

/** Google sign-in via REDIRECT (not popup) — see the long rationale
 * in the pre-split auth.tsx history: popups fail in WebView/PWA
 * contexts on the owner's phone; a redirect is a plain navigation.
 * This call stores the role-setup hold (if requested) in
 * sessionStorage, then navigates away to Google. It does NOT resolve
 * on success — the page reloads, initAuth picks up the redirect
 * result (getRedirectResult) and the auth-state listener signs the
 * user in and creates/loads the profile. Callers must therefore NOT
 * rely on this promise resolving: LoginPage/RegisterPage navigate
 * when `user` appears. On failure the promise rejects and the
 * friendly message + code are set. */
export async function signInWithGoogleImpl(
  sink: AuthSink,
  options?: { holdForRoleSetup?: boolean },
): Promise<void> {
  if (!auth || !db) throw new Error('not-configured');
  clearAuthError(sink);
  sink.setLoading(true);
  try {
    if (options?.holdForRoleSetup) {
      setRoleSetupHold(true);
      // Survives the redirect reload; consumed once by initAuth.
      storeHold();
    }
    await signInWithRedirect(auth, googleProvider);
    // Not reached on success: the page navigates away to Google.
  } catch (e) {
    setRoleSetupHold(false);
    clearStoredHold();
    fail(sink, e);
    throw e;
  } finally {
    sink.setLoading(false);
  }
}

export async function signOutImpl(sink: AuthSink): Promise<void> {
  if (!auth) return;
  clearAuthError(sink);
  try {
    await firebaseSignOut(auth);
  } catch (e) {
    fail(sink, e);
    throw e;
  }
  touchedUid = null;
  creatingForUid = null;
  ownerLoginRecordedUid = null;
  setRoleSetupHold(false);
  clearStoredHold();
  mfaResolver = null;
  sink.setMfaPending(null);
  clearMfaEnrolledThisSession();
  sink.setUser(null);
  sink.setProfile(null);
}

export async function resetPasswordImpl(sink: AuthSink, email: string): Promise<void> {
  if (!auth) throw new Error('not-configured');
  clearAuthError(sink);
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (e) {
    fail(sink, e);
    throw e;
  }
}

export async function saveProfileImpl(sink: AuthSink, fields: ProfileEdit): Promise<void> {
  const user = sink.getUser();
  if (!db || !user) throw new Error('not-signed-in');
  clearAuthError(sink);
  try {
    const updated = await updateUserProfile(db, user.uid, fields);
    sink.setProfile(updated);
  } catch (e) {
    fail(sink, e);
    throw e;
  }
}

/** Read the profile without a hook (for non-component code). */
export async function loadProfileImpl(uid: string): Promise<UserProfile | null> {
  if (!db) return null;
  try {
    return await getUserProfile(db, uid);
  } catch {
    return null;
  }
}
