// Generate src/lib/wordOfDayEntries.ts — full entries for the
// verified Word-of-the-Day pool words ONLY (498 as of 10 Dec 2026).
//
// Why: the app Home renders the Word of the Day, but lib/dictionary
// bundles ALL 6,795 words (~1.36 MB chunk) — that chunk had to load
// before the Home screen could paint (cold open ~4.1s, 10 Dec 2026).
// This generated module carries just the 404 pool entries (~60 KB),
// so Home stays light; the full dictionary still loads lazily when
// the Dictionary screen opens or a search submits.
//
// Regenerate after any dictionary batch change:
//   npx vite-node scripts/generate-word-of-day-entries.ts
// The script fails loudly if a verified word has no entry — never
// emit a partial file.

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { VERIFIED_WORDS } from '../src/lib/dictionaryWorld';
import { dictionarySlug, dictionaryWordBySlug } from '../src/lib/dictionary';

const outPath = join(__dirname, '..', 'src', 'lib', 'wordOfDayEntries.ts');

const missing: string[] = [];
const entries: Record<string, { w: string; ipa?: string; bn: string; def: string; ex: string }> = {};
for (const word of VERIFIED_WORDS) {
  const entry = dictionaryWordBySlug(dictionarySlug(word));
  if (!entry) {
    missing.push(word);
    continue;
  }
  entries[word] = {
    w: entry.w,
    ...(entry.ipa ? { ipa: entry.ipa } : {}),
    bn: entry.bn,
    def: entry.def,
    ex: entry.ex,
  };
}
if (missing.length > 0) {
  console.error(`wordOfDayEntries: ${missing.length} verified words have no entry: ${missing.join(', ')}`);
  process.exit(1);
}

const header = `// GENERATED — do not hand-edit. Regenerate with:
//   npx vite-node scripts/generate-word-of-day-entries.ts
// Full entries for the ${VERIFIED_WORDS.length} verified Word-of-the-Day
// pool words only (see src/lib/dictionaryWordOfDay.ts), so the app Home
// can render the Word of the Day WITHOUT importing the whole 6,795-word
// dictionary (~1.36 MB chunk). The website dictionary pages keep using
// lib/dictionary. A field that is absent is omitted — nothing invented.
`;

const body = `export interface WordOfDayEntry {
  w: string;
  ipa?: string;
  bn: string;
  def: string;
  ex: string;
}

export const WORD_OF_DAY_ENTRIES: Record<string, WordOfDayEntry> = ${JSON.stringify(entries, null, 2)};

export function wordOfDayEntryFor(word: string): WordOfDayEntry | undefined {
  return WORD_OF_DAY_ENTRIES[word];
}
`;

writeFileSync(outPath, header + '\n' + body, 'utf8');
console.log(`wordOfDayEntries: wrote ${Object.keys(entries).length} entries to ${outPath}`);
