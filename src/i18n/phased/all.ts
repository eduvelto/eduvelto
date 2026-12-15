// Eduvelto — all phased UI string tables (SSR/prerender + tests only).
//
// Speed split (15 Dec 2026): the client bundle must NOT import this
// file — it pulls all six language tables (~94 KB source) into the
// entry chunk for every bn/en visitor. The browser loads only the
// active language via loadPhasedStrings() in ../phasedStrings.ts.
// entry-server registers these synchronously so prerendered /es,
// /ar, … pages keep their translated chrome in static HTML.
import hi from './hi';
import ar from './ar';
import es from './es';
import pt from './pt';
import fr from './fr';
import id from './id';
import type { PhasedLang } from '../phasedStrings';

export const PHASED_STRINGS: Record<PhasedLang, Record<string, string>> = {
  hi,
  ar,
  es,
  pt,
  fr,
  id,
};
