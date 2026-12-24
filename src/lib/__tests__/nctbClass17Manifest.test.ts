// NCTB Class 1–7 manifest (owner order 24 Dec 2026: add NCTB books
// with credit to NCTB). Pins: 77 books (3+3+9+9+9+22+22), every
// sourceUrl on the official nctb.gov.bd host, edition 2026 (the
// official list verified that day; never relabelled), NCTB named as
// publisher/board on every entry, no PDF bytes.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const manifest = JSON.parse(
  readFileSync(resolve(__dirname, '../../../scripts/fixtures/nctb-2026-class1-7-manifest.json'), 'utf8'),
) as { books: Array<Record<string, unknown>> };

describe('NCTB Class 1-7 manifest', () => {
  it('has 77 books with the official per-class counts', () => {
    expect(manifest.books).toHaveLength(77);
    const byClass = new Map<string, number>();
    for (const b of manifest.books) byClass.set(String(b.classLevel), (byClass.get(String(b.classLevel)) ?? 0) + 1);
    expect([...byClass.entries()].sort()).toEqual([
      ['Class 1', 3], ['Class 2', 3], ['Class 3', 9], ['Class 4', 9],
      ['Class 5', 9], ['Class 6', 22], ['Class 7', 22],
    ]);
  });
  it('every entry credits NCTB and links only to nctb.gov.bd, edition 2026', () => {
    const ids = new Set<string>();
    for (const b of manifest.books) {
      expect(String(b.board)).toContain('NCTB');
      expect(new URL(String(b.sourceUrl)).hostname).toBe('nctb.gov.bd');
      expect(b.editionYear).toBe('2026');
      expect(b).not.toHaveProperty('pdfBase64');
      expect(ids.has(String(b.id))).toBe(false);
      ids.add(String(b.id));
    }
  });
});
