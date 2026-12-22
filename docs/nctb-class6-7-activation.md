# NCTB Class 6–7 activation — audit result and exact source needed

Date: 22 Dec 2026 (Lane5, NCTB Class 1–7 audit). Branch
`fast3-nctb-20261222`, based on `origin/main` `d3d61b2c`.
Status: **prep only — no book was created, imported or published.**

## Why Class 1–7 books are 0 live

Three different reasons, one per band:

1. **Classes 1–5 — removed by owner order (27 Nov 2026).**
   `src/lib/classLevels.ts` has no `class-1-5` level (a unit test pins
   `classLevelBySlug('class-1-5') === undefined`). This is a product
   decision, not missing data. Restoring them needs a fresh owner
   decision before any book work.
2. **Classes 6–7 — the NCTB metadata import never ran.**
   The importer exists (`scripts/import-nctb-metadata.mjs`, metadata
   only, `nctb.gov.bd` URLs only, refuses live writes without
   `--live`), and the read side is matcher-ready
   (`class-6-8` level matches `Class 6`/`Class 7`/`Class 8` on
   classLevel alone). But no manifest was ever built from the official
   NCTB list, so no `books`/`educationDirectory` rows exist. The live
   index (`scripts/fixtures/books.json`, exported 4 Dec 2026;
   `public/book-search-index.json`) holds 182 books: Technical 72,
   HSC 37, Madrasa 35, SSC 26, **Class 8: 12, Class 6: 0, Class 7: 0**.
3. **Class pages were removed 22 Dec 2026 (owner order).**
   `/class/*` and `/learn/practice/*` 301 to admissions
   (`src/App.tsx`). So even the verified Class 6/7 practice pool is
   not reachable as a class hub today; the Library/Directory filters
   are the live surface a future import would appear on.

A fourth, fixable blocker was found and fixed in this branch:
`src/lib/taxonomy.ts` still described the pre-Class-8 inventory
(170 books), so the Library type dropdown had no `Class 8` option and
the Directory cascade had no Lower Secondary level — the 12 live
Class 8 books could not be selected by type/level at all, and future
Class 6/7 rows would have been invisible there too. Taxonomy,
`cascadeToDirectoryFilters` (`src/lib/content.ts`), the Directory
`?type=Class 8` deep link and Library Bangla labels now cover
Class 6/7/8. Class 6/7 selections show the honest empty state until
real rows exist.

## What genuine Class 1–7 data already exists in the repo

| Data | Location | Coverage | Status |
|---|---|---|---|
| Verified practice MCQs | `src/lib/publicAcademic*.ts` (+ slim chapter list) | Class 6: 333 questions / 144 chapters / 12 subjects; Class 7: 325 / 127 / 12 | Verified 26 Nov 2026 against NCTB lessons; original practice, not board questions. Not book records. |
| Secondary CQ banks | `banks/secondary-questions/general-class-{6,7}-*.json` → `public/qpg-secondary/` | 7 subjects × 2 classes, 5–6 chapters each, 1 CQ per chapter (42 + 42) | Question Maker pool; chapter subset only. |
| Primary practice banks | `banks/primary-questions/` → `public/qpg-primary/` | Class 1–5 general (1,123 questions) + Ebtedayi 1–5 (828), 60 files | Question Maker pool; Classes 1–5 books removed by owner order. |
| Class 8 books (pattern to follow) | live `books` rows `c8-*`, fixture extract | 12 books, 199 chapters | `educationType: 'Class 8'`, department = subject name, board `Board of Intermediate and Secondary Education`. |
| NCTB metadata importer | `scripts/import-nctb-metadata.mjs` | Class 6/7/8 + SSC + HSC pairs | Ready; needs a manifest from nctb.gov.bd. |

What does **not** exist anywhere in the repo: any Class 6/7 (or 1–5)
book record, lesson text, official chapter list, edition year, or
`nctb.gov.bd` URL. The only `nctb.gov.bd` URLs in the tree are
test-fixture examples (`.../textbooks/class-6/anandapath.pdf`) and
must not be treated as real sources.

## First-batch prep delivered here

`scripts/fixtures/nctb-class6-7-manifest.template.json` — 14 entries
(7 subjects × Class 6/7) derived **only** from the existing
secondary-bank subject structure. Every entry is
`status: awaiting-official-source` with `editionYear`, `sourceUrl`
and `sourcePageUrl` set to `null`, and the importer rejects the file
as-is (verified: `MANIFEST INVALID ... editionYear must be a 4-digit
year string`). Titles are provisional practice-bank subject names —
e.g. the bank says `ইসলাম শিক্ষা` while the live Class 8 book is
`ইসলাম ও নৈতিক শিক্ষা` — so each title must be confirmed against the
official list.

Subjects beyond the 7 bank subjects (agriculture, home science, the
other religion books, arts, etc.) are deliberately **not** in the
template: the repo has verified practice for some of them
(`publicAcademic` agriculture/home-science) and live Class 8 books
for all of them, but asserting the Class 6/7 book list from that
would be inference, not source data. Add them only from the official
list.

## Exact source needed to activate (per book)

From the official NCTB textbook list at **nctb.gov.bd** (no
third-party aggregator, Drive/MediaFire/Telegram link, or
"NCTB PDF" blog):

1. Exact book title as printed on the official list.
2. `editionYear` exactly as printed on the NCTB page — never inferred
   from the calendar, never relabel a 2026 file as 2027.
3. `sourceUrl` — the official PDF URL on host `nctb.gov.bd` or
   `www.nctb.gov.bd`, copied verbatim.
4. `sourcePageUrl` — the NCTB list page the entry was copied from.
5. Confirmation of department/program wording (live Class 8 pattern:
   department = program = subject name).

Then: copy the template to a real manifest, fill those fields,
remove `status`/`titleProvisional`/`provenance`/
`neededFromOfficialSource`, run
`node scripts/import-nctb-metadata.mjs --manifest <file> --dry-run`,
review the plan, and only with owner approval run with `--live`
(Firestore writes are a production change). After import, regenerate
`scripts/fixtures/books.json` + `public/book-search-index.json` from
a fresh backup export so prerender/search see the new rows, and
re-check the Library `level:class-6-8` filter and Directory
Lower Secondary cascade against live data.

## Owner decisions still owed

- Restore Classes 1–5 books at all? (Removed 27 Nov 2026.)
- Restore `/class/*` hubs? (Removed 22 Dec 2026; without them an
  import surfaces only in Library/Directory/search.)
- Board/paperCode scheme for NCTB rows (importer records them as
  open decisions; template uses the live Class 8 board value and the
  importer's recommended `NCTB-C6-<SUBJECT>` paperCode scheme).
