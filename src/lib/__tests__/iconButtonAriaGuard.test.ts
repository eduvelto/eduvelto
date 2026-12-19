// Eduvelto — P6 static half (19 Dec 2026 ~08:03 Dhaka):
// icon-only <button> elements must carry an aria-label (or title),
// otherwise screen readers announce an unnamed button. Static scan
// of every .tsx under src/: a button whose children are only an
// <svg> or a single symbol/emoji (no letters, no text expression)
// counts as icon-only. Audit result this run: 0 violations.
// Rendered axe/browser pass is still owed (browser agent) — this
// guard pins the source-level half so it cannot regress silently.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function tsxFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...tsxFiles(p));
    else if (entry.name.endsWith('.tsx')) out.push(p);
  }
  return out;
}

describe('icon-button aria-label guard (P6 static)', () => {
  it('no icon-only button lacks aria-label/title', () => {
    const violations: string[] = [];
    for (const file of tsxFiles(join(process.cwd(), 'src'))) {
      const src = readFileSync(file, 'utf8');
      for (const m of src.matchAll(/<button\b([^>]*)>(.*?)<\/button>/gs)) {
        const [, attrs, inner] = m;
        if (attrs.includes('aria-label') || attrs.includes('title=')) continue;
        const stripped = inner
          .replace(/<svg.*?<\/svg>/gs, 'SVG')
          .replace(/<[^>]+\/>/g, '')
          .trim();
        const iconOnly =
          stripped === 'SVG' ||
          (stripped.length > 0 &&
            stripped.length <= 3 &&
            !/[A-Za-z\u0980-\u09FF]/.test(stripped));
        if (iconOnly) {
          const line = src.slice(0, m.index).split('\n').length;
          violations.push(`${file}:${line} ${inner.trim().slice(0, 60)}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });
});
