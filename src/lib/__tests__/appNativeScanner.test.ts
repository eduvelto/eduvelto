// Eduvelto app — native scanner bridge tests (v0.2.1, 10 Dec 2026).
//
// In a browser (or node, as here) there is no native platform, so the
// bridge must report "not native" and never call the ML Kit plugin —
// the caller then falls back to the web camera / photo upload. The
// real native path is verified on the owner's phone (no
// KVM/emulator/device in this sandbox).
import { describe, expect, it } from 'vitest';
import { isNativeApp, nativeScanToFiles } from '../appNativeScanner';

describe('appNativeScanner — web fallback', () => {
  it('isNativeApp() is false outside the Capacitor app', () => {
    expect(isNativeApp()).toBe(false);
  });

  it('nativeScanToFiles() returns null outside the Capacitor app', async () => {
    await expect(nativeScanToFiles()).resolves.toBeNull();
  });
});
