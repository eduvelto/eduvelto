// Eduvelto — dictionary Bangla text must be Bengali (+ Latin) script only.
//
// Batch D-1 (19 Dec 2026): the 18 Dec audit found foreign-script letters
// inside two Bangla example translations — Kannada in `established`,
// Georgian in `champagne` — invisible in most fonts, wrong for learners
// and screen readers. Both fixed; this test pins the whole surface:
// every core `bn` gloss and every Bangla example translation may contain
// letters/marks only from the Bengali block (U+0980–U+09FF) and Latin
// (ASCII + U+00C0–U+024F, for names/loanwords). Punctuation, digits,
// dandas and joiners are not letters/marks and are allowed.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DICTIONARY_WORDS } from '../dictionary';

const DICT_DIR = join(process.cwd(), 'src', 'lib', 'dictionary');

function foreignLetters(text: string): string[] {
  const bad: string[] = [];
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    if (!/[\p{L}\p{M}]/u.test(ch)) continue;
    const bengali = cp >= 0x0980 && cp <= 0x09ff;
    const latin = cp < 0x80 || (cp >= 0x00c0 && cp <= 0x024f);
    if (!bengali && !latin) {
      bad.push(`U+${cp.toString(16).toUpperCase().padStart(4, '0')}`);
    }
  }
  return bad;
}

describe('dictionary Bangla script purity (batch D-1, 19 Dec 2026)', () => {
  it('every core bn gloss is Bengali/Latin letters only', () => {
    const bad: string[] = [];
    for (const entry of DICTIONARY_WORDS) {
      const v = foreignLetters(entry.bn);
      if (v.length > 0) bad.push(`${entry.w}: ${entry.bn} [${v.join(', ')}]`);
    }
    expect(bad, bad.join('\n')).toEqual([]);
  });

  it('every Bangla example translation is Bengali/Latin letters only', () => {
    const files = readdirSync(DICT_DIR).filter((f) =>
      /^bn-examples-batch-\d+\.json$/.test(f),
    );
    expect(files.length).toBeGreaterThan(0);
    const bad: string[] = [];
    let checked = 0;
    for (const file of files) {
      const rows = JSON.parse(readFileSync(join(DICT_DIR, file), 'utf8')) as {
        w: string;
        bn: string;
      }[];
      for (const row of rows) {
        checked += 1;
        const v = foreignLetters(row.bn);
        if (v.length > 0) bad.push(`${row.w} (${file}): ${row.bn} [${v.join(', ')}]`);
      }
    }
    expect(checked).toBeGreaterThan(6000);
    expect(bad, bad.join('\n')).toEqual([]);
  });
});
