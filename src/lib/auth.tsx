// Eduvelto — Firebase Auth context (Step 1: real authentication +
// student profiles), lightweight shell since PageSpeed phase 2
// (17 Dec 2026).
//
// - Email/password sign-up + sign-in, Google sign-in (redirect),
//   sign-out, password reset, and auth-state handling for the whole
//   app. The Firebase implementation lives in ./authImpl.ts and is
//   loaded DYNAMICALLY: vendor-firebase (~505 KB) used to be
//   modulepreloaded on every public page, which capped mobile
//   PageSpeed at ~75 (TBT 640 ms) even for signed-out readers who
//   never touch auth during first paint.
// - Load triggers, in order: (1) a stored Firebase session exists,
//   the role-setup hold is set, the app runs natively, or the route
//   needs auth (login/register/admin/ceo/app/profile/exam/…) — load
//   immediately on mount, exactly like before; (2) otherwise the
//   visitor is treated as signed out (header shows Login, no
//   skeleton) and the chunk loads ONLY on first interaction
//   (pointer/keyboard). Any auth action loads it on demand
//   regardless. (17 Dec 2026, TBT fix: the old 15 s backstop +
//   visibilitychange trigger pulled the ~505 KB Firebase chunk and
//   its Firestore Listen/Write channels into the PageSpeed trace
//   of a signed-out reader who never touched auth — TBT jumped to
//   1,390 ms and the channels timed out in the console. A stored
//   session still loads eagerly above, so signed-in users are
//   unaffected; a signed-out reader who never interacts never
//   needs Firebase at all.)
// - Google sign-in uses signInWithRedirect, NOT signInWithPopup: the
//   popup fails on the owner's phone (21 Nov 2026 — tapping Google
//   login errored immediately with no account chooser: the popup
//   never opened, because the page was opened in a WebView/PWA
//   context that does not support popups). A redirect is a plain
//   page navigation, so it works in mobile Chrome, installed PWAs
//   and in-app browsers alike. The redirect result is handled in
//   authImpl's initAuth (getRedirectResult) and the normal
//   onAuthStateChanged listener; the role-setup hold survives the
//   reload via sessionStorage (consume-once, see authHold.ts).
// - Session survives a page reload: Firebase Auth uses local
//   persistence on web by default (the user stays signed in until
//   they sign out) — which is also how the shell detects a session
//   synchronously (the `firebase:authUser:` localStorage key).
// - On every sign-in the `users/{uid}` profile document is created
//   if it does not exist yet (see ./profile.ts). `lastActiveAt` is
//   written once per login session — not on every page view
//   (write-budget discipline, plan §5). A restored session counts
//   as one login.
// - A suspended account (profile `isActive === false`) stays signed
//   in at the Auth level but cannot use the app: `suspended` is
//   true and App renders the suspended screen instead of the
//   routes.
// - OWNER DECISION 21 Nov 2026: student identity verification is
//   REMOVED entirely — students are NEVER gated on any verification
//   state. The only account gate in this module is suspension (see
//   above).

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { User } from 'firebase/auth';
import type { ProfileEdit, UserProfile } from './profile';
import { isNativeApp } from './isNativeApp';
import { readStoredHold } from './authHold';
import type { AuthSink } from './authImpl';

export {
  holdProfileCreationForRoleSetup,
  releaseProfileCreationHold,
  clearStoredRoleSetupHold,
  isRoleSetupHoldStored,
} from './authHold';

export interface MfaHint {
  uid: string;
  displayName: string | null;
  factorId: string;
  enrollmentTime: string | null;
}

export interface AuthState {
  /** Firebase Auth user, null when signed out. */
  user: User | null;
  /** Firestore profile doc, null until it loads (or when signed out). */
  profile: UserProfile | null;
  /** True until the first auth-state event has been handled. On a
   * public page with no stored session this settles to false
   * immediately (signed-out assumption) while the Firebase chunk
   * loads later in the background. */
  loading: boolean;
  /** True when the profile says isActive === false (suspended by Admin). */
  suspended: boolean;
  /** Last friendly error message, if any. */
  error: string | null;
  /** Raw Firebase error code behind `error` (e.g. 'auth/popup-blocked'),
   * shown in small text under the friendly message so a failure can be
   * diagnosed from a screenshot alone. Null when there is no error. */
  errorCode: string | null;
  /** Set when a password sign-in hit the second-factor challenge:
   * the password was correct, but the owner must still enter the
   * 6-digit authenticator code. Null otherwise. */
  mfaPending: { hints: MfaHint[] } | null;
  /** Complete a pending MFA sign-in with the authenticator code
   * (optionally for one enrolled factor when several exist). */
  completeMfaSignIn: (code: string, factorUid?: string) => Promise<void>;
  /** Drop a pending MFA challenge and return to the password form. */
  clearMfaPending: () => void;
  signUp: (
    displayName: string,
    email: string,
    password: string,
    options?: { role?: 'student' | 'teacher' | 'parent'; fields?: ProfileEdit },
  ) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  /** holdForRoleSetup: skip profile creation — the caller navigates to
   * /register/role and RoleSetupPage creates the profile with the
   * chosen role. */
  signInWithGoogle: (options?: { holdForRoleSetup?: boolean }) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  saveProfile: (fields: ProfileEdit) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

type AuthImpl = typeof import('./authImpl');

/** Routes whose first render depends on auth state (guards, forms,
 * personal data). Locale prefixes (/bn, /en, …) are stripped by the
 * segment test, so /bn/login and /login both match. */
const AUTH_ROUTE_SEGMENTS = new Set([
  'admin',
  'ceo',
  'login',
  'register',
  'app',
  'profile',
  'exam',
  'dashboard',
  'my-courses',
  'progress',
  'settings',
]);

export function pathNeedsAuthEagerly(pathname: string): boolean {
  return pathname
    .split('/')
    .some((segment) => AUTH_ROUTE_SEGMENTS.has(segment.toLowerCase()));
}

/** True when Firebase Auth has a persisted session in localStorage
 * (its default web persistence). Synchronous and read-only. */
export function hasStoredAuthSession(): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith('firebase:authUser:')) return true;
    }
  } catch {
    // Storage unavailable (private mode) — treat as signed out; the
    // deferred load still resolves the real state.
  }
  return false;
}

export function AuthProvider(props: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [mfaPending, setMfaPending] = useState<{ hints: MfaHint[] } | null>(null);

  const userRef = useRef<User | null>(null);
  userRef.current = user;
  const implPromiseRef = useRef<Promise<AuthImpl> | null>(null);
  const implRef = useRef<AuthImpl | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  // Stable sink handed to the implementation chunk; the setState
  // functions are stable, getUser reads through the ref.
  const sinkRef = useRef<AuthSink | null>(null);
  if (!sinkRef.current) {
    sinkRef.current = {
      setUser,
      setProfile,
      setLoading,
      setError,
      setErrorCode,
      setMfaPending,
      getUser: () => userRef.current,
    };
  }

  /** Load the Firebase implementation chunk (once) and start the
   * auth listener. Safe to call repeatedly. */
  function ensureImpl(): Promise<AuthImpl> {
    if (!implPromiseRef.current) {
      implPromiseRef.current = import('./authImpl').then((impl) => {
        implRef.current = impl;
        if (!unsubscribeRef.current) {
          unsubscribeRef.current = impl.initAuth(sinkRef.current as AuthSink);
        }
        return impl;
      });
    }
    return implPromiseRef.current;
  }

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const eager =
      isNativeApp() ||
      readStoredHold() ||
      hasStoredAuthSession() ||
      pathNeedsAuthEagerly(window.location.pathname);
    if (eager) {
      void ensureImpl();
      return () => {
        unsubscribeRef.current?.();
        unsubscribeRef.current = null;
      };
    }
    // Public page, no session: render as signed out now; load
    // Firebase only on first interaction so it never competes with
    // first paint, LCP or the TBT window (see header comment).
    setLoading(false);
    let done = false;
    const load = (): void => {
      if (done) return;
      done = true;
      cleanup();
      void ensureImpl();
    };
    const cleanup = (): void => {
      window.removeEventListener('pointerdown', load);
      window.removeEventListener('keydown', load);
    };
    window.addEventListener('pointerdown', load, { passive: true });
    window.addEventListener('keydown', load);
    return () => {
      cleanup();
      unsubscribeRef.current?.();
      unsubscribeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sink = sinkRef.current;

  const value: AuthState = {
    user,
    profile,
    loading,
    suspended: profile?.isActive === false,
    error,
    errorCode,
    mfaPending,
    completeMfaSignIn: async (code, factorUid) => {
      const impl = await ensureImpl();
      return impl.completeMfaSignInImpl(sink, code, factorUid);
    },
    clearMfaPending: () => {
      if (implRef.current) implRef.current.clearMfaPendingImpl(sink);
      else {
        setMfaPending(null);
        setError(null);
        setErrorCode(null);
      }
    },
    signUp: async (displayName, email, password, options) => {
      const impl = await ensureImpl();
      return impl.signUpImpl(sink, displayName, email, password, options);
    },
    signIn: async (email, password) => {
      const impl = await ensureImpl();
      return impl.signInImpl(sink, email, password);
    },
    signInWithGoogle: async (options) => {
      const impl = await ensureImpl();
      return impl.signInWithGoogleImpl(sink, options);
    },
    signOut: async () => {
      const impl = await ensureImpl();
      return impl.signOutImpl(sink);
    },
    resetPassword: async (email) => {
      const impl = await ensureImpl();
      return impl.resetPasswordImpl(sink, email);
    },
    saveProfile: async (fields) => {
      const impl = await ensureImpl();
      return impl.saveProfileImpl(sink, fields);
    },
    clearError: () => {
      setError(null);
      setErrorCode(null);
    },
  };

  return <AuthContext.Provider value={value}>{props.children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

/** Read the profile without a hook (for non-component code). */
export async function loadProfile(uid: string): Promise<UserProfile | null> {
  const impl = await import('./authImpl');
  return impl.loadProfileImpl(uid);
}
