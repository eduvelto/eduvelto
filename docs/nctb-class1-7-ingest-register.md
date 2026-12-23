# NCTB Class 1–7 ingest register — BLOCKED on official source

Date: 23 Dec 2026 (Worker4). Status: **Blocked — no book ingested,
nothing fabricated, no 2027 label.**

## What exists already (do not rebuild)

- Importer: `scripts/import-nctb-metadata.mjs` — metadata only,
  `nctb.gov.bd` / `www.nctb.gov.bd` URLs only, refuses live writes
  without `--live`, rejects provisional entries.
- Template manifest: `scripts/fixtures/nctb-class6-7-manifest.template.json`
  — 14 entries (7 subjects × Class 6/7), every entry
  `status: awaiting-official-source`, `editionYear`/`sourceUrl`/
  `sourcePageUrl` null. The importer rejects it as-is (verified
  22 Dec 2026).
- Activation notes: `docs/nctb-class6-7-activation.md`.
- Read side: Library `class-6-8` level matches Class 6/7/8 rows on
  `classLevel` alone; Class 6/7 selections show the honest empty
  state until real rows exist.
- Question Maker practice pools for Class 1–5 (primary) and
  Class 6–7 (secondary) already exist — they are practice
  questions, **not** book records, and must not be relabelled as
  NCTB books.

## Why blocked (verified position, 23 Dec 2026)

- Official 2026 NCTB PDFs for Class 1–7 exist on nctb.gov.bd
  (per-class pages; 647 textbooks uploaded online 28 Dec 2025,
  BSS citing NCTB). The gap is Eduvelto ingestion, not NCTB
  availability — **but no verbatim official URL/title/edition has
  been captured into this repo yet**, and this worker has no live
  browser to capture them from nctb.gov.bd.
- 2027 online PDFs are **not verified** on nctb.gov.bd as of
  23 Dec 2026 (printing/distribution reported; aggregator
  "2027 PDF" pages carry 2026 files). Nothing may be labelled
  2027 until the official PDF is seen on nctb.gov.bd and its
  chapter list diffed against 2026.
- Classes 1–5 books were removed by owner order (27 Nov 2026);
  restoring them needs a fresh owner decision before any ingest.
  Class 4 + Class 6 gain new 2027 subjects (বাংলাদেশের সংস্কৃতি,
  খেলাধুলা, আমার কারিগরি শিক্ষা, আনন্দময় শিক্ষা) — no source yet,
  never fabricate lessons/questions for them.

## Exact source needed (per book, from nctb.gov.bd only)

1. Exact book title as printed on the official NCTB textbook list.
2. `editionYear` exactly as printed on the NCTB page — never
   inferred from the calendar, never relabel a 2026 file as 2027.
3. `sourceUrl` — official PDF URL on host `nctb.gov.bd` or
   `www.nctb.gov.bd`, copied verbatim (no aggregator/Drive links).
4. `sourcePageUrl` — the NCTB list page the entry was copied from,
   plus retrieval date in the run log.
5. Department/program wording confirmed against the official list
   (live Class 8 pattern: department = program = subject name).
6. For Classes 1–5 additionally: owner decision to restore the
   band, and the subject list from the official list (do not infer
   it from the primary practice bank).

## Activation sequence (once source is captured)

1. Copy the template to a real manifest; fill the fields above;
   remove `status`/`titleProvisional`/`provenance`/
   `neededFromOfficialSource`.
2. `node scripts/import-nctb-metadata.mjs --manifest <file> --dry-run`
   and review the plan.
3. Owner approval, then `--live` (Firestore write = production
   change, separate approval).
4. Regenerate `scripts/fixtures/books.json` +
   `public/book-search-index.json` from a fresh backup export so
   prerender/search see the new rows; re-check Library
   `level:class-6-8` filter against live data.
5. Re-check nctb.gov.bd daily 24–31 Dec 2026 for the 2027 upload;
   diff chapter lists before any relabel.
