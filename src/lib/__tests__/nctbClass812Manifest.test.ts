// NCTB Class 8–12 manifest (owner order 26 Dec 2026: add all NCTB
// books with credit to NCTB). Pins: 60 books (Class 8: 22, SSC: 33,
// HSC: 5 — HSC only these 5 are free NCTB PDFs), every sourceUrl on
// the official nctb.gov.bd host, edition 2026, NCTB named as
// publisher/board on every entry, no PDF bytes, no overlap with the
// Class 1–7 manifest ids.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const load = (name: string) =>
  JSON.parse(readFileSync(resolve(__dirname, `../../../scripts/fixtures/${name}`), 'utf8')) as {
    books: Array<Record<string, unknown>>;
  };

const manifest = load('nctb-2026-class8-12-manifest.json');
const class17 = load('nctb-2026-class1-7-manifest.json');

describe('NCTB Class 8-12 manifest', () => {
  it('has 60 books with the official per-level counts', () => {
    expect(manifest.books).toHaveLength(60);
    const byClass = new Map<string, number>();
    for (const b of manifest.books) byClass.set(String(b.classLevel), (byClass.get(String(b.classLevel)) ?? 0) + 1);
    expect([...byClass.entries()].sort()).toEqual([
      ['Class 8', 22], ['HSC', 5], ['SSC', 33],
    ]);
  });
  it('every entry credits NCTB and links only to nctb.gov.bd, edition 2026', () => {
    const ids = new Set(class17.books.map((b) => String(b.id)));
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
