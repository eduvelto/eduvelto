// Eduvelto — responsive image variants (19 Dec 2026, phase3.6
// checklist P5: resize founder/logo/symbol images; immutable image
// caching). Header symbol + homepage hero/founder already shipped
// WebP srcSets earlier; this batch closed the remaining public
// gaps: dictionary hero (2240px/481KB JPEG eager-loaded into a
// ~500px column), founder photo on /founder + /about (77KB JPEG at
// 160-180px), and the app loading logo (1200px/146KB PNG at 200px).
// This guard pins the variant files, their byte ceilings, the
// <picture> wiring, and the immutable cache rules so a future edit
// cannot silently regress to the full-size originals.
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (...parts: string[]) =>
  readFileSync(join(process.cwd(), ...parts), 'utf8');
const bytes = (...parts: string[]) =>
  statSync(join(process.cwd(), ...parts)).size;

describe('image variants guard (checklist P5)', () => {
  it('dictionary hero WebP variants exist and stay small', () => {
    expect(bytes('public', 'dictionary-hero-640.webp')).toBeLessThan(40_000);
    expect(bytes('public', 'dictionary-hero-960.webp')).toBeLessThan(70_000);
    expect(bytes('public', 'dictionary-hero-1280.webp')).toBeLessThan(100_000);
    // Original stays as the non-WebP fallback, untouched.
    expect(bytes('public', 'dictionary-hero.jpg')).toBeGreaterThan(400_000);
  });

  it('logo-400 WebP exists and is a fraction of logo.png', () => {
    expect(bytes('public', 'logo-400.webp')).toBeLessThan(20_000);
    expect(bytes('public', 'logo.png')).toBeGreaterThan(100_000);
  });

  it('dictionary hub, founder, about and loading screen use WebP', () => {
    expect(read('src', 'pages', 'DictionaryHubPage.tsx')).toContain(
      '/dictionary-hero-640.webp 640w',
    );
    expect(read('src', 'pages', 'FounderPage.tsx')).toContain(
      '/founder-photo-360.webp 360w',
    );
    expect(read('src', 'pages', 'AboutPage.tsx')).toContain(
      '/founder-photo-360.webp 360w',
    );
    expect(read('src', 'components', 'AppLoadingScreen.tsx')).toContain(
      '/logo-400.webp',
    );
  });

  it('width-named variants carry immutable cache rules', () => {
    const headers = read('public', '_headers');
    expect(headers).toMatch(
      /\/dictionary-hero-\*\.webp\s*\n\s*Cache-Control: public, max-age=31536000, immutable/,
    );
    expect(headers).toMatch(
      /\/logo-400\.webp\s*\n\s*Cache-Control: public, max-age=31536000, immutable/,
    );
  });
});
