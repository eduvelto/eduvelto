// Phase 3.5 batch 2 — dist HTML guard: missing modulepreload /
// script / css references and leaked data-stck must fail the build.
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// @ts-expect-error — plain .mjs build script, no type declarations
import { distBudgetWarnings, findBrokenHtmlRefs } from '../../../scripts/check-dist-size.mjs';

function fixture(html: string, assets: string[] = []): string {
  const dir = mkdtempSync(join(tmpdir(), 'dist-guard-'));
  mkdirSync(join(dir, 'assets'), { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  for (const a of assets) writeFileSync(join(dir, a), 'x');
  return dir;
}

describe('findBrokenHtmlRefs', () => {
  it('passes when every referenced asset exists', async () => {
    const dir = fixture(
      '<script type="module" src="/assets/app.js"></script>' +
        '<link rel="modulepreload" href="/assets/chunk.js">' +
        '<link rel="stylesheet" href="/assets/app.css">',
      ['assets/app.js', 'assets/chunk.js', 'assets/app.css'],
    );
    expect(await findBrokenHtmlRefs(dir)).toEqual([]);
  });

  it('fails a missing modulepreload chunk', async () => {
    const dir = fixture('<link rel="modulepreload" href="/assets/gone.js">');
    const problems = await findBrokenHtmlRefs(dir);
    expect(problems).toHaveLength(1);
    expect(problems[0].problem).toContain('/assets/gone.js');
  });

  it('fails leaked data-stck and ignores external refs', async () => {
    const dir = fixture(
      '<template data-stck="Error: /build/path"></template>' +
        '<script src="https://example.com/x.js"></script>',
    );
    const problems = await findBrokenHtmlRefs(dir);
    expect(problems).toHaveLength(1);
    expect(problems[0].problem).toContain('data-stck');
  });
});

describe('distBudgetWarnings (19 Dec 2026 near-limit guard)', () => {
  const MiB = 1024 * 1024;

  it('warns on a modnet-sized asset (24.69 MiB = 98.8% of cap)', () => {
    const warnings = distBudgetWarnings({
      oversized: [],
      largest: { path: 'models/modnet.onnx', size: 24.69 * MiB },
      total: 9436,
    });
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('models/modnet.onnx');
    expect(warnings[0]).toContain('98.8%');
  });

  it('stays silent well under both limits', () => {
    expect(
      distBudgetWarnings({
        oversized: [],
        largest: { path: 'assets/app.js', size: 2 * MiB },
        total: 9436,
      }),
    ).toEqual([]);
  });

  it('warns on file count at/over 80% of 20,000', () => {
    const warnings = distBudgetWarnings({
      oversized: [],
      largest: { path: 'assets/app.js', size: 2 * MiB },
      total: 16000,
    });
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('16000 files');
  });

  it('handles an empty dist', () => {
    expect(distBudgetWarnings({ oversized: [], largest: null, total: 0 })).toEqual([]);
  });
});
