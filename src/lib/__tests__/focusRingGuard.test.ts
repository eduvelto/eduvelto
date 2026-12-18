// Eduvelto — keyboard focus must stay visible (mission-100 Day 1,
// 19 Dec 2026; phase3.6 checklist: icon-button aria-labels +
// outline:none focus replacements).
//
// Static audit this run: 10 `outline: none` sites in src; most pair
// with a :focus/:focus-within ring or shadow. Three were weak
// (border-colour change only, or focus-visible outline removed):
// PasswordGame .pw-input, GamesHub .gh-search, .ev-job-nav-btn.
// All three now carry an explicit :focus-visible outline. This test
// pins those fixes and the global :focus-visible ring so a future
// edit cannot silently drop keyboard focus visibility again.
// (Rendered axe/browser pass still owed — this is a source guard,
// not a substitute for it.)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (...parts: string[]) =>
  readFileSync(join(process.cwd(), ...parts), 'utf8');

describe('focus ring guard', () => {
  it('global :focus-visible ring exists in index.css', () => {
    const css = read('src', 'index.css');
    expect(css).toMatch(/:focus-visible\s*\{\s*outline:\s*3px solid/);
  });

  it('job nav button keeps a focus-visible outline', () => {
    const css = read('src', 'index.css');
    const block = css.match(/\.ev-job-nav-btn:focus-visible\s*\{[^}]*\}/g) ?? [];
    expect(block.some((b) => /outline:\s*3px solid/.test(b))).toBe(true);
    expect(block.some((b) => /outline:\s*none/.test(b))).toBe(false);
  });

  it('password game input keeps a focus-visible outline', () => {
    const src = read('src', 'pages', 'games', 'PasswordGamePage.tsx');
    expect(src).toMatch(/\.pw-input:focus-visible\s*\{[^}]*outline:\s*3px solid/);
  });

  it('games hub search keeps a focus-visible outline', () => {
    const src = read('src', 'pages', 'GamesHubPage.tsx');
    expect(src).toMatch(/\.gh-search:focus-visible\s*\{[^}]*outline:\s*3px solid/);
  });
});
