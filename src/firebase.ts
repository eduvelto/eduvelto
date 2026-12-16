import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, type Auth } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, type Firestore } from 'firebase/firestore';
import { firebaseConfig, isFirebaseConfigured } from './firebase-config';

// Single Firebase app instance. If the owner has not pasted the real config
// yet (gate G1), the placeholder values are used and the app runs in
// "not configured" mode: pages render their honest empty states and any
// Firebase call fails safely instead of crashing the page.
let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  // Firebase App Check (8 Dec 2026, mission task 9): attestation via
  // reCAPTCHA v3. Defence-in-depth ONLY — authorization still comes from
  // Firebase Auth + Firestore/Storage rules (see
  // team/SECURITY_LIMITATIONS.md:65). The site key is PUBLIC-BY-DESIGN
  // (like the Firebase apiKey) but it is NEVER hardcoded: it comes from
  // the build-time env var VITE_RECAPTCHA_SITE_KEY (Cloudflare Pages →
  // Settings → Environment variables for production; local .env for
  // dev). The SECRET key is never used anywhere in this repo — Firebase
  // manages it server-side; Muse never needs it.
  // Skipped entirely in emulator mode (emulators do not enforce App
  // Check) and when no site key is set: the app must keep working and
  // fail safely instead of crashing. In local dev (vite dev,
  // import.meta.env.DEV — false in production builds, so this branch
  // can never run in production) use the App Check debug provider: the
  // debug token printed in the browser console must be registered once
  // in the Firebase console → App Check → Manage debug tokens.
  const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined;
  const useEmulators = import.meta.env.VITE_USE_FIREBASE_EMULATORS === '1';
  if (!useEmulators && recaptchaSiteKey && typeof window !== 'undefined') {
    if (import.meta.env.DEV) {
      (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    }
    // PageSpeed (16 Dec 2026): App Check is attestation only, so load
    // its SDK asynchronously instead of parsing it in the entry bundle
    // on every page. It still initialises immediately after boot.
    const appForCheck = app;
    void import('firebase/app-check')
      .then(({ initializeAppCheck, ReCaptchaV3Provider }) => {
        initializeAppCheck(appForCheck, {
          provider: new ReCaptchaV3Provider(recaptchaSiteKey),
          isTokenAutoRefreshEnabled: true,
        });
      })
      .catch(() => undefined);
  } else if (!useEmulators && !recaptchaSiteKey && typeof console !== 'undefined') {
    console.warn(
      '[Eduvelto] App Check is OFF: VITE_RECAPTCHA_SITE_KEY is not set. ' +
        'The app still works (Auth + rules enforce access); set the site key to enable attestation.',
    );
  }
  auth = getAuth(app);
  db = getFirestore(app);
  // Firebase Storage lives in src/firebase-storage.ts (store complaint
  // uploads only) so its SDK stays out of the entry bundle.
  // DEV/STAGING ONLY: point the app at the local Firebase emulators so
  // dashboards can be screenshotted and tested without touching the
  // live project. Enabled ONLY by the explicit build flag
  // VITE_USE_FIREBASE_EMULATORS=1 (never in a production build — the
  // flag is absent there, and this block does nothing). Ports come from
  // VITE_FIRESTORE_EMULATOR_PORT / VITE_AUTH_EMULATOR_PORT (defaults
  // 8080 / 9099 — the ports this branch's emulator config uses).
  if (import.meta.env.VITE_USE_FIREBASE_EMULATORS === '1') {
    const fsPort = Number(import.meta.env.VITE_FIRESTORE_EMULATOR_PORT ?? 8080);
    const authPort = Number(import.meta.env.VITE_AUTH_EMULATOR_PORT ?? 9099);
    connectFirestoreEmulator(db, '127.0.0.1', fsPort);
    connectAuthEmulator(auth, `http://127.0.0.1:${authPort}`);
    if (typeof console !== 'undefined') {
      console.warn(
        `[Eduvelto] EMULATOR MODE: Firestore 127.0.0.1:${fsPort}, Auth 127.0.0.1:${authPort}. ` +
          'No live data is read or written.',
      );
    }
  }
} else if (typeof console !== 'undefined') {
  console.warn(
    '[Eduvelto] Firebase is not configured yet. Copy src/firebase-config.example.ts ' +
      'to src/firebase-config.ts and paste the project config from the Firebase console (gate G1).',
  );
}

export { app, auth, db, isFirebaseConfigured };
export { firebaseConfig };
