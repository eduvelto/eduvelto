# Books fixture for prerender

`books.json` is the ONLY book data the Cloudflare Pages build may use.
It is a minimal, public-safe extract from a daily Firestore backup:

- **Published books only** (182) + their chapters (991), with ONLY the
  fields `scripts/prerender.mjs` reads (`normalizeBooksFixture` /
  `normalizeChaptersFixture` whitelist). No users, donations, orders,
  emails, phone numbers, or any other collection — a raw backup
  must NEVER be committed to this public repo.
- Source: `books-chapters-live-20261204T220229.json` (exported
  2026-12-04T22:02:29Z, per the fixture's own `metadata` block —
  that block is the source of truth for counts; this README was
  corrected to match it on 18 Dec 2026, batch3). Honours books are
  not in the fixture (removed 30 Nov 2026).
- Chapters carry `reviewStatus` + `isPreview`; none has `isPreview`
  set, so book payloads honestly carry zero preview chapters (same as
  the full-backup path — see the comment in `prerender.mjs` main()).

## Why a fixture, not --live

`npm run prerender -- --live` reads books/chapters from live Firestore
via REST. That broke the Pages build on 27 Nov 2026
(`Firestore REST 400 reading books`) and is documented in
`prerender.mjs` as unreliable while quota/rules block the unauthenticated
list read. The fixture path is the supported fallback.

## Regenerating

After the library changes (new books / new published chapters), rebuild
the fixture from the freshest daily backup and commit it:

```bash
python3 ~/workspace/eduorbit/fast-program/extract-books-fixture.py \
  ~/workspace/eduorbit/backups/eduvelto-backup-YYYYMMDD-HHMMSS.json \
  scripts/fixtures/books.json
```

Then verify the safety audit in the script output (non-whitelisted keys:
NONE; 0 emails) and run `npm run build:pages` locally before pushing.
A stale fixture does NOT break the build — it only means new books
appear after the next fixture refresh.
