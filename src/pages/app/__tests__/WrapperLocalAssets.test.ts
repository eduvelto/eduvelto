// Eduvelto — wrapper local-assets wiring (v0.2.4 first-open fix).
//
// The owner reported first open flashing the offline screen on a
// working connection ("protome connection painai bole pore abar duka
// jai"). The fix: the app shell ships INSIDE the APK (www/index.html
// + www/assets), so first paint needs no network and a transient
// first-load error can never route to the offline screen. These
// tests pin that wiring in the wrapper repo next door:
//   - capacitor.config.ts sets NO server.url (local assets);
//   - errorPath is offline.html (the preserved offline screen);
//   - www/index.html is the SPA shell, NOT the offline page;
//   - www/assets carries the entry chunk the shell references;
//   - www/offline.html still probes the live site (the sustained-
//     failure screen still works if the bundle itself ever fails).
//
// The wrapper lives outside this repo (../phase2-project-android-
// wrapper); the suite skips when that checkout is absent.

import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const WRAPPER = fileURLToPath(
  new URL('../../../../../phase2-project-android-wrapper/android-app', import.meta.url),
);
const hasWrapper = existsSync(join(WRAPPER, 'capacitor.config.ts'));

describe.skipIf(!hasWrapper)('wrapper local-assets wiring (v0.2.4)', () => {
  it('capacitor.config.ts sets no server.url (first paint needs no network)', () => {
    const config = readFileSync(join(WRAPPER, 'capacitor.config.ts'), 'utf8');
    expect(config).not.toMatch(/^\s*url:\s*['"]https?:\/\//m);
    expect(config).toContain("errorPath: 'offline.html'");
    expect(config).toContain("webDir: 'www'");
  });

  it('www/index.html is the SPA shell, not the offline page', () => {
    const entry = readFileSync(join(WRAPPER, 'www', 'index.html'), 'utf8');
    expect(entry).toContain('id="root"');
    expect(entry).toMatch(/\/assets\/index-[A-Za-z0-9_-]+\.js/);
    expect(entry).not.toContain('Connection Required');
    expect(entry).not.toContain('ইন্টারনেট সংযোগ প্রয়োজন');
  });

  it('www/assets carries the entry chunk the shell references', () => {
    const entry = readFileSync(join(WRAPPER, 'www', 'index.html'), 'utf8');
    const chunk = entry.match(/\/assets\/(index-[A-Za-z0-9_-]+\.js)/)?.[1];
    expect(chunk).toBeTruthy();
    expect(existsSync(join(WRAPPER, 'www', 'assets', chunk as string))).toBe(true);
    expect(readdirSync(join(WRAPPER, 'www', 'assets')).length).toBeGreaterThan(100);
  });

  it('www/offline.html is the preserved offline screen (still probes the live site)', () => {
    const offline = readFileSync(join(WRAPPER, 'www', 'offline.html'), 'utf8');
    expect(offline).toContain('Connection Required');
    expect(offline).toContain('eduvelto.com/app');
    expect(offline).toContain("mode: 'cors'");
  });
});
