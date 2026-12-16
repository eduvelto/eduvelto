import { describe, it, expect, vi, afterEach } from 'vitest';
import { hasStoredAuthSession, pathNeedsAuthEagerly } from '../auth';

// PageSpeed phase 2 (17 Dec 2026): the Firebase auth implementation
// loads eagerly only where first render depends on it; public
// reading pages defer it. These guards pin that split.
describe('pathNeedsAuthEagerly', () => {
  it('loads eagerly on auth-dependent routes, with or without locale', () => {
    for (const path of [
      '/login',
      '/bn/login',
      '/en/register/role',
      '/admin',
      '/bn/admin/jobs/circulars',
      '/ceo/approvals',
      '/app',
      '/bn/profile',
      '/en/exam',
    ]) {
      expect(pathNeedsAuthEagerly(path), path).toBe(true);
    }
  });

  it('defers on public reading routes', () => {
    for (const path of [
      '/',
      '/bn',
      '/en',
      '/bn/tools/prime-number-checker',
      '/en/dictionary/abandon',
      '/bn/news/bbs-recruitment-196-posts-2026',
      '/bn/store/medical-last-minute-note',
      '/bn/jobs',
      '/bn/admissions',
    ]) {
      expect(pathNeedsAuthEagerly(path), path).toBe(false);
    }
  });
});

describe('hasStoredAuthSession', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('detects the Firebase localStorage session key', () => {
    const store = new Map([['firebase:authUser:abc:[DEFAULT]', '{}']]);
    vi.stubGlobal('localStorage', {
      get length() {
        return store.size;
      },
      key: (i: number) => [...store.keys()][i] ?? null,
    });
    expect(hasStoredAuthSession()).toBe(true);
  });

  it('is false with unrelated keys or no storage', () => {
    vi.stubGlobal('localStorage', {
      length: 1,
      key: () => 'eduvelto-theme',
    });
    expect(hasStoredAuthSession()).toBe(false);
    vi.stubGlobal('localStorage', undefined);
    expect(hasStoredAuthSession()).toBe(false);
  });
});
