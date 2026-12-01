# Dictionary v1 — INTEGRATION NOTE (exact steps for the central integrator)

## Batch 06 addendum (1 Dec 2026) — READ FIRST

Batch 06 expands the dictionary from 5,858 to 6,795 words (BNC top
5000, 5,719 rank rows; dedup against all previous batches yields 937
candidates; 102 multi-word phrases + 5 abbreviations dropped — phrases
are batch-11 territory).
New files: `src/lib/dictionary/words-batch-06.json` (937 entries, same
shape) + `src/lib/dictionary/verification-batch-07.json` (23 verified
under the 2-source bar — BNC headword + Open English WordNet 2025 +
English Wiktionary agreeing; each record names its `sources`).
Verified total is now 498 (16 + 84 + 304 + 9 + 28 + 34 + 23); the other
6,297 entries are labelled unreviewed. 288 words carry overrides
(names, places, acronyms, wrong-sense common words), 73 carry corrected
Bangla meanings, 65 carry corrected example sentences, 270 carry
hand-written def/bn/ex. In total 296 entries carry a Muse-written
Bangla meaning and 492 carry a Muse-written example sentence, all
flagged `muse-handwritten` in the build report.
Worst catches: `john`/`johnson`/`peter`/`roger`/`dick` carried explicit
defs/ex (pornographic sentence, "Fuck your sympathy!", "Penis", "An act
of sexual intercourse", "That person is such a dick.") — all replaced
with the name senses; `john`/`benjamin`/`billy`/`william` shipped a rare
sense (toilet, gum resin, policeman's club, radiotelephony code word)
— all overridden to male given names; `moscow`/`paris` shipped
"government of" — overridden to capital cities; `america` shipped "A
given name" — overridden to United States of America; `ram` (computer
memory) → male sheep; `dock` (Rumex plant) → place where ships are
loaded/repaired; `knight` (chess piece) → mounted soldier; `bristol`
("A woman's breast") → city in England; `netherlands` ("Crotch or
genitals") → country in Western Europe. 5 verified words shipped a
sense-mismatched example (brass = boldness, fog = mental fog, hemisphere
= celestial def vs Earth ex, herd = herdsman def vs stray quote, tile =
Google Maps tile) — examples fixed to the def sense, verification kept.
The Free Dictionary API has NO proper-noun entries (0/361 recovered on
capitalised retry, verified by curl) — Wiktionary capitalised retry
recovered all 171 fetch failures. IPA: the parser now extracts
`{{IPA|en|/.../}}` from Wiktionary (824/937), so 832 entries carry IPA
(up from 481 via the API alone); the API's suffix-only phonetics
('/-ənətɪv/', '/-ˈnæl.ti/') are skipped in favour of the full
Wiktionary form. Hindi sweep: 0 Devanagari characters in any bn/def/ex;
one Hindi-token collision caught by the repo pin test (`Mary: মেরি` —
মেরি is also the Hindi token meri = my) — bn fixed to ম্যারি, the
alternative attested transliteration. Two search-engine behaviours
changed with the batch (product fixes, not test weakenings): fuzzy
suggestion ties now break by index position (frequency order — `book`
beats the name `Bob` for `bok`), and the prefix test compares
lowercased (the search is case-insensitive; capitalised headwords
match too).
No new profanity words in this batch (explicit-content scan of the final
file flags only the name `Dick`). `src/lib/dictionary.ts` imports batch
06; `DICTIONARY_PRERENDER_LIMIT = 5000` is UNCHANGED — batch-06 words
are SPA-served, sitemap stays capped. Full curation record:
`~/workspace/eduorbit/dict-expansion-batch06/batch06-review-notes.md`.

## Batch 05 addendum (1 Dec 2026) — READ FIRST

Batch 05 expands the dictionary from 5,485 to 5,858 words (COCA top
5000, 5,050 rank rows = 4,380 unique lemmas; dedup against all previous
batches yields 373 candidates; 4 non-words — `n't`, `1`, `0`, `and/or` —
are dropped, see review notes, so 373 new words land).
New files: `src/lib/dictionary/words-batch-05.json` (373 entries, same
shape) + `src/lib/dictionary/verification-batch-06.json` (34 verified
under the 2-source bar — COCA headword + Open English WordNet 2025 +
English Wiktionary agreeing; each record names its `sources`).
Verified total is now 475 (16 + 84 + 304 + 9 + 28 + 34); the other 5,383
entries are labelled unreviewed AI-draft. 28 words carry overrides
(11 verbatim dictionary definitions hand-selected, 17 Muse-written
learner definitions where no dictionary gives the common sense — all
flagged `muse-handwritten`, never Verified), 18 carry corrected Bangla
meanings, 15 carry corrected example sentences. In total 55 entries
carry a Muse-written Bangla meaning (18 bn-fixes + 22 override bn +
15 handwriting bn) and 107 carry a Muse-written example sentence
(15 ex-fixes + 28 override ex + 64 handwriting ex), all flagged
`muse-handwritten` in the build report.
Worst catches: `doll` was falsely Verified by a thin 2-word match (slang
"attractive young woman" def vs toy bn/ex) — overridden to the toy sense,
Verified removed. `diabetes`, `chew`, `chin`, `drawer` and `ridge` all
shipped a rare sense the 2-word match let through (diabetes insipidus,
tobacco wad, aircraft chin, bank-draft drawer, ocean-floor ridge) —
all overridden to the common sense. 19 proper nouns (African, American,
Christmas, iPad…) had NO English definitions on their lowercase
Wiktionary pages — refetched from the capitalised pages; the Free
Dictionary API 404s all 42 capitalised words even when queried
capitalised, so those 42 ship without IPA. 11 COCA words are profane
(ass, asshole, bastard, bitch, bullshit, crap, fuck, fucking, goddamn,
piss, shit) — included with clinical dictionary definitions per the
owner's "world ar sob word takte hobe" order; flagged for his decision
on removal. `src/lib/dictionary.ts` imports batch 05;
`DICTIONARY_PRERENDER_LIMIT = 5000` is UNCHANGED — batch-05 words are
SPA-served, sitemap stays 7,263 locs. Full curation record:
`~/workspace/eduorbit/dict-expansion-batch05/batch05-review-notes.md`
(to be written at the end of the batch).
Builder fixes this batch (for batch 06): `clean_ipa` strips redundant
`[...]` inside slashes (`/[ˈad.əd]/` → `/ˈad.əd/`); the no-WordNet
wikitext-first fallback now tries the next definition when `clean_def`
rejects the first; a `DISPLAY_MAP` capitalises headwords whose shipped
definition is the capitalised sense (CEO, GOP, DNA, PC, Soviet, Arab,
Roman, Indian, Greek, Christian, Christianity, Catholic, Republican);
an `ex-fixes` file corrects wrong-sense examples without touching
verification (verification claims the def+bn sense, not the example).

## Batch 04 addendum (1 Dec 2026) — READ FIRST

Batch 04 expands the dictionary from 5,060 to 5,485 words (NAWL 1.2,
957 headwords; dedup against all previous batches yields 428
candidates; 3 prefix-only headwords — `multi`, `pre`, `trans` — are
dropped, see review notes, so 425 new words land).
New files: `src/lib/dictionary/words-batch-04.json` (425 entries, same
shape) + `src/lib/dictionary/verification-batch-05.json` (28 verified
under the 2-source bar — NAWL headword + Open English WordNet 2025 +
English Wiktionary agreeing; each record names its `sources`).
Verified total is now 441 (16 + 84 + 304 + 9 + 28); the other 5,044
entries are labelled unreviewed AI-draft. 9 words carry overrides
(verbatim dictionary text hand-selected, or a Muse-written learner
definition for `mole` — flagged `muse-handwritten`, never Verified),
34 carry hand-written Bangla meanings and 70 carry hand-written example
sentences where no dictionary example existed in the entry's POS.
Worst catches: `ruler` and `velocity` were BOTH falsely Verified by thin
2-word matches (device sense vs person bn/ex; economics sense vs physics
bn/ex) — both overridden, Verified removed. `mole` (spy def vs skin bn),
`pi` (detective def vs maths bn) and `pragmatic` (imperial-decree noun
vs the common practical adjective) were def/bn sense mismatches, all
overridden to the common sense. `src/lib/dictionary.ts` imports batch 04;
`DICTIONARY_PRERENDER_LIMIT = 5000` is UNCHANGED — batch-04 words are
SPA-served, sitemap stays 7,263 locs. Full curation record:
`~/workspace/eduorbit/dict-expansion-batch04/batch04-review-notes.md`.
The en2bn Hindi-contamination sweep (owed from batch 03) is DONE — see
`hindi-sweep-fixes.json` + `src/lib/__tests__/dictionaryHindiContamination.test.ts`.

## Batch 03 addendum (1 Dec 2026) — READ FIRST

Batch 03 expands the dictionary from 4,987 to 5,060 words (NGSL 1.2
lemmatized, 2,809 headwords; dedup against all previous batches yields
only 73 new words — 2,736 already present, mostly US spellings).
New files: `src/lib/dictionary/words-batch-03.json` (73 entries, same
shape) + `src/lib/dictionary/verification-batch-04.json` (9 verified
under the 2-source bar — NGSL headword + Open English WordNet 2025 +
English Wiktionary agreeing; each record names its `sources`).
Verified total is now 413 (16 + 84 + 304 + 9); the other 4,647 entries
are labelled unreviewed AI-draft. 23 words carry Muse-handwritten
learner definitions and 8 carry hand-written example sentences
(flagged `muse-handwritten`, never Verified) where the automated sense
pick was a rare/archaic sense — worst catches: 'center' was falsely
Verified by a thin 2-word match (rugby sense) and 'toward' picked an
obsolete adjective sense (no WordNet senses; prep ranked below adj in
the fallback). `src/lib/dictionary.ts` imports batch 03 and adds
`DICTIONARY_PRERENDER_LIMIT = 5000` + `dictionaryPrerenderRoutes()`;
`src/lib/dictionaryWorld.ts` adds batch 04 to the verification map;
`scripts/prerender.mjs` reads all three batch JSONs and caps the
prerendered word pages at the first 5,000 (owner decision, 1 Dec 2026
— file-limit approach (a)); the remaining 60 word pages are
SPA-served and stay out of the sitemap by design. The three shadowed
dictionary tabs moved the same day (owner decision): academic →
/dictionary/academic-dictionary, specialized →
/dictionary/specialized-dictionaries, submit →
/dictionary/submit-word; the words' own /dictionary/<word> pages now
render the words. Batch-03 words have NO CEFR / synonyms / family /
Bangla-example data yet (Steps 1–4 covered batch-01 words only).
Work files: `~/workspace/eduorbit/dict-expansion-batch03/`
(candidates, fetches, builder, overrides, bn-fixes, handwriting,
review notes, wireup).

## Batch 02 addendum (1 Dec 2026) — READ FIRST

Batch 02 expands the dictionary from 1,000 to 4,987 words (Oxford 5000
words 1001–5000; the Oxford union yields 3,987 new headwords, so the
total is 4,987, not 5,000 — 13 short of the round number, honestly
reported). New files: `src/lib/dictionary/words-batch-02.json` (3,987
entries, same shape) + `src/lib/dictionary/verification-batch-03.json`
(304 verified under the 2-source bar — Oxford 5000 headword + Open
English WordNet 2025 + English Wiktionary agreeing; each record names
its `sources`). Verified total is now 404 (16 + 84 + 304); the other
4,583 entries are labelled unreviewed AI-draft. 130 words carry
Muse-handwritten common-sense definitions (flagged `muse-handwritten`,
never Verified) where the automated sense pick was a rare/archaic
sense. New POS: `interj` (ah, hey). `src/lib/dictionary.ts` imports
both batches; `src/lib/dictionaryWorld.ts` adds batch 03 to the
verification map; `scripts/prerender.mjs` reads both batch JSONs
(9,974 word pages: bn + en per word — build is ~14,682 pages, under
the Cloudflare Pages 20,000-file limit; batch 03 would breach it, so
later batches need the prerender decision in
`~/workspace/eduorbit/dict-expansion-batch02/dictionary-full-coverage-pipeline-plan.md`).
The §0–§7 notes below are the ORIGINAL batch-01 (Worker B2) record
and are kept as history — the counts in them (1,000) are the batch-01
figures, not the live totals.

Status: data + pages + tests are DONE and green (18/18 vitest).
Nothing below is wired yet — these are the only remaining edits, all
in shared files this worker was told NOT to touch. Do NOT edit the
data file or the new files while integrating; only add the lines below.

Files delivered by Worker B2 (all NEW, uncommitted):
- `src/lib/dictionary/words-batch-01.json` — 1,000 entries (see §0)
- `src/lib/dictionary.ts` — word list, `dictionaryWordBySlug`,
  `dictionarySlug`, `dictionaryRoutes()`, `dictionaryNeighbours`,
  `dictionaryWordPath`, `DICTIONARY_POS_LABELS`
- `src/pages/DictionaryWordPage.tsx` — `/:lang/dictionary/<word>`
- `src/pages/DictionaryIndexPage.tsx` — `/:lang/dictionary`
- `src/lib/__tests__/dictionary.test.ts` — 18 tests, all passing

## §0 — Data (already final, do not regenerate)
- Exactly 1,000 entries, 1,000 unique words, 1,000 unique slugs,
  every entry has non-empty w/pos/def/bn/ex; ipa present on all
  1,000 (omitted-field rule still applies to future entries).
- Fixes applied by this worker: appended `is` + `are` (the two
  most-common English words missing from the 998); replaced the
  month `May` with `best` — the file held BOTH modal `may` (aux)
  and month `May` (n), which collide on the slug `may` and would
  have made one of the two pages unreachable.
- 20 random entries spot-checked (definitions, Bangla meanings,
  example sentences) — all correct, 0 fixes needed there.

## §1 — Routes: `src/App.tsx`
Add the lazy imports with the other lazy page imports (near
`PublicGuidePage`, ~line 126):

```tsx
const DictionaryIndexPage = lazy(() => import('./pages/DictionaryIndexPage'));
const DictionaryWordPage = lazy(() => import('./pages/DictionaryWordPage'));
```

Add the routes inside the `<Route path=":lang" …>` block, next to
the other public content routes (e.g. right after the `learn/…`
guide routes, ~line 778). Static route FIRST:

```tsx
<Route path="dictionary" element={<DictionaryIndexPage />} />
<Route path="dictionary/:word" element={<DictionaryWordPage />} />
```

## §2 — SEO: `src/lib/seo.ts`
(a) STATIC_ROUTES entry for the index (place next to the
`'/learn'` entry, ~line 1447):

```ts
'/dictionary': {
  title: 'ইংরেজি–বাংলা অভিধান — ১০০০টি সাধারণ শব্দ | Eduvelto',
  description:
    '১০০০টি সবচেয়ে সাধারণ ইংরেজি শব্দের বাংলা অর্থ, সংজ্ঞা, উদাহরণ বাক্য ও উচ্চারণ। সম্পূর্ণ বিনামূল্যে। Eduvelto।',
  crumb: 'অভিধান',
  titleEn: 'English–Bangla Dictionary — 1,000 Common Words | Eduvelto',
  descriptionEn:
    'Bangla meanings, definitions, example sentences and pronunciation for the 1,000 most common English words. Completely free. Eduvelto.',
  crumbEn: 'Dictionary',
},
```

(b) Dynamic branch in `resolveRouteSeo()` (after the
`/learn/practice` branch, before the final `return null`).
Deliberately slug-formula SEO — do NOT import the 198 KB JSON
into seo.ts (entry-chunk budget; the publicGuideMeta split exists
for exactly this reason). The page itself renders the real entry;
the title/description below name only the word, never a meaning
the SEO layer has not loaded:

```ts
if (!entry) {
  // /dictionary/:word (Dictionary v1, 30 Nov 2026) — one page per
  // word in src/lib/dictionary/words-batch-01.json. SEO is a
  // slug formula only: importing the word list here would put
  // ~198 KB of JSON in the entry chunk. Unknown/non-slug words
  // resolve to null (not a page — the UI shows the honest
  // not-found state, but it must never look indexable).
  const dictMatch = path.match(/^\/dictionary\/([^/]+)$/);
  if (dictMatch) {
    const word = dictMatch[1];
    if (/^[a-z]+(-[a-z]+)*$/.test(word)) {
      entry = {
        title: `${word} — বাংলা অর্থ | Eduvelto`,
        description: `${word} শব্দের বাংলা অর্থ, সংজ্ঞা, উদাহরণ বাক্য ও উচ্চারণ — Eduvelto অভিধান। সম্পূর্ণ বিনামূল্যে।`,
        crumb: word,
        titleEn: `${word} — Meaning in Bangla | Eduvelto`,
        descriptionEn: `Bangla meaning, definition, example sentence and pronunciation of "${word}" — Eduvelto Dictionary. Completely free.`,
        crumbEn: word,
      };
      crumbs = lang === 'bn' ? ['অভিধান', word] : ['Dictionary', word];
    } else {
      return null;
    }
  }
}
```

Breadcrumb labels above match the visible `Breadcrumb` on
`DictionaryWordPage` (অভিধান/Dictionary → word). The word page
carries NO "verified" claim anywhere (test-guarded).

(c) Add one line to `src/lib/__tests__/seo.test.ts` (or the
sitemap-drift test, whichever lists routes): `/dictionary`
resolves indexable in bn + en, and `/dictionary/book` resolves
indexable in bn + en.

## §3 — Prerender: `scripts/prerender.mjs`
Add `'/dictionary'` to `PRERENDER_STATIC_PATHS` (the ONE list,
~line 118). Append the 1,000 word paths to the prerender run —
read the JSON directly (plain data, no TS import needed):

```js
// Dictionary v1 (30 Nov 2026): 1,000 word pages.
import { readFileSync } from 'node:fs'; // already imported
const dictionaryWords = JSON.parse(
  readFileSync(join(REPO_ROOT, 'src/lib/dictionary/words-batch-01.json'), 'utf8'),
);
const dictionaryPaths = dictionaryWords.map(
  (entry) => `/dictionary/${entry.w.toLowerCase()}`,
);
// …append dictionaryPaths to the URL list alongside
// PRERENDER_STATIC_PATHS (both langs are rendered per path,
// as for every other entry in the list).
```

Or equivalently: `...dictionaryRoutes()` from
`src/lib/dictionary.ts` if the script can import TS by then —
the JSON read above is the fallback that works today.

## §4 — Sitemap
`dist/sitemap.xml` is emitted by prerender's `buildSitemapXml`
from the prerendered URL list, so once §3 lands the sitemap
gains 2,000 `<loc>` entries automatically: the 1,000 word pages
as bn canonicals with en hreflang alternates
(`https://eduvelto.com/bn/dictionary/<word>` +
`https://eduvelto.com/en/dictionary/<word>`), plus
`/bn/dictionary` + `/en/dictionary` for the index. No separate
sitemap file edit — but DO regenerate/commit `public/sitemap.xml`
from the new dist output the same way the other pages are kept
in sync, and confirm the sitemap-drift test's derived set covers
all 2,002 dictionary URLs.

## §5 — What NOT to do
- Do NOT add the 1,000 entries to `src/lib/tools/dictionary.ts` —
  that is the small search widget for the Dictionary tool; the
  per-word pages use `src/lib/dictionary.ts` only.
- Do NOT label any word page "verified" (owner rule + test guard).
- Do NOT import `words-batch-01.json` into `src/lib/seo.ts` or
  any other entry-chunk module.
- No Firestore writes, no new routes beyond §1, no changes to
  the data file.
