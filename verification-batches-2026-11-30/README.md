# AI question-verification batches — 30 Nov 2026 (Worker E)

AI screening of the live Practice pool. **AI-যাচাইকৃত is NOT যাচাইকৃত.**
An AI pass means one model independently agreed with the stored key AND
judged the stored explanation sound. It never promotes a question to
Verified — only the owner/teacher, against an NCTB book or official PYQ
paper, does that.

## Inventory (reconciled 30 Nov 2026, commit ce594f3, branch main)

| Figure | Count | Source / note |
|---|---|---|
| Job drafts | 7,878 | `banks/job-questions-drafts/` (156 files, 0 duplicate IDs) |
| Admission drafts | 1,097 | `banks/admission-questions-drafts/` = 977 non-nursing + 120 Nursing (ADMQ-NUR001–120, 8 files) |
| Draft-bank total | 8,975 | unique IDs, zero cross-bank overlap |
| Published Verified pool | 208 | 35 Batch-1 + 173 PYQ-46th; IDs are **disjoint** from the drafts — nothing is subtracted |
| Explanation-less | 110 | all Job PYQ mirror drafts; exactly the set the practice generator excludes |
| Key-suspect flags | 59 | **subset of the 110** (verified by set intersection) — NOT an extra subtraction |
| Live Practice | 8,865 | Job 7,768 (7,878−110) + Admission 1,097; matches `public/practice-questions/manifest.json` exactly |
| AI-checkable pool | 8,865 | key + explanation present |
| Batches prepared | 178 | 50 per batch; B001–B177 × 50, B178 × 15; stable order job-first, ID-sorted |

**Caveat, do not hide:** Job bank records also carry `review_verdict`
VERIFIED 1,208 + VERIFIED-AFTER-FIX 130 = 1,338 items. Those are NOT part
of the published 208 Verified pool and are served as Practice today.
They are INCLUDED in the AI-check pool above; excluding them is an owner
decision, not taken here. The 29 Nov cleanup's "verified pool is 208"
figure is the published pool only.

Owner corrections JOBQ-0011/0032/0039 are present as uncommitted
working-tree changes in this tree; they were read as-is and never touched.

## Files

- `inventory.json` — the reconciliation above, machine-readable.
- `batches/batch-AI30-B###.json` — 178 batches, 50 questions each (last 15).
  Each item carries the stored key (internal use only). **Moved out of
  the repo 30 Nov 2026 (integration): now at
  `~/workspace/eduorbit/verification-batches-2026-11-30/batches/` —
  `run-check.mjs` falls back to that archive automatically; a fresh
  `build-batches.mjs` run recreates the in-repo dir.**
- `prompts/prompt-AI30-B###.md` — one ready-to-paste prompt per batch for
  the browser route (ChatGPT/Gemini/Claude). The stored key is
  DELIBERATELY withheld — the AI must solve independently; comparison
  happens offline. Technical questions only; no private info, no credentials.
  **Same move as batches/: now in the external archive under `prompts/`.**
- `scripts/build-batches.mjs` — regenerates batches/prompts/flagged-queue
  deterministically from the banks (read-only wrt `banks/`).
- `scripts/run-check.mjs` — proxy harness (see below).
- `scripts/selftest.mjs` — `node scripts/selftest.mjs` (no network).
- `results.schema.json` — result-file schema.
- `results/AI30-B###.results.json` — per-batch results (only batches actually run).
- `flagged/flagged-queue.json` — the 110 explanation-less (59 key-suspect
  inside) — owner/teacher review queue, not AI-checkable.
- `flagged/flagged-ai-check.json` — AI-check failures (disagree / unsound
  explanation / unsure / unparsed). A question leaves only by a human verdict.
- `INTEGRATION-NOTE.md` — how to wire the AI-যাচাইকৃত badge (separate from Verified).

## Harness — strict rule (hard-coded in `run-check.mjs` and `src/lib/aiCheckedStatus.ts`)

A question PASSES **only if** the AI agrees with the stored key **AND**
judges the explanation sound. Disagree, unsound explanation, unsure, or
unparseable reply all FAIL and go to the review queue. Unparseable never passes.

## Running checks — AI Proxy route (working, verified live 30 Nov 2026)

The Worker `eduvelto-ai-proxy` (`POST /api/chat`) answered a live probe
with HTTP 200 `{"reply":"OK","provider":"gemini"}` in 1.5 s — a Gemini key
IS configured. No key was read, invented, or pasted anywhere.

```sh
node scripts/run-check.mjs AI30-B001            # one batch (~7 requests, ~40 s)
node scripts/run-check.mjs AI30-B001 --dry-run  # show packing only, no calls
```

Limits: proxy 20 req/min/IP, 2,000 chars/message (harness packs ≤1,900
chars and waits 4 s between requests); Gemini free tier ≈1,500 req/day.
One batch ≈ 7 requests; the full 178-batch run needs ≈1,250 requests,
so run it in slices over 2 days and stop on HTTP 429 `quota-exhausted`.

## Running checks — browser route (prepared, not performed)

Generic subagents cannot operate a live browser. The 178 prompt files
under `prompts/` are ready to paste into ChatGPT/Gemini/Claude via the
parent agent's browser route. Record results in the same shape as
`results.schema.json` with `route: "browser"` and the AI's name.

## Pilot result (30 Nov 2026, proxy route)

- **Batches AI-checked: 60 (AI30-B001–B060) — 3,000 questions.**
  **Passed 2,886, failed 69, unparsed 45.** Per-batch files in `results/`;
  114 items in `flagged/flagged-ai-check.json` (69 AI-disagrees-with-key
  or explanation-unsound, 45 unparsed). ~450 proxy requests total, zero
  spend, no 429/quota errors. B011–B030 alone: passed 963, failed 19,
  unparsed 18 — two batches had elevated unparsed rates (B011: 7,
  B026: 8; truncated replies); those items stay flagged, never passed.
  B031–B060 alone: passed 1,441, failed 33, unparsed 26.
- **B061–B090 (30 Nov 2026, same day): 6 of 30 batches completed**
  (B061, B062, B063, B065, B066, B070) — **passed 289, failed 3,
  unparsed 8.** The other 24 batches (B064, B067–B069, B071–B090)
  failed with **proxy HTTP 429 (after retry)** — the Gemini free
  tier rate-limited the proxy from B064 onward, sustained for the
  whole slice, not a burst. Per the standing rule a 429 is a hard
  stop: **no more batches were run that day and none were retried.**
  The 24 failed batches have NO result files and stay unchecked
  until the quota resets (re-run from B064, in order, on a later
  day — never on the same day as a 429).
- **Cumulative after B061–B090: 66 batches, 3,300 questions, passed
  3,175, failed 72, unparsed 53; 125 items flagged.** 112 batches
  (5,600 questions) remain unchecked.
- Parser fix applied mid-pilot: the model sometimes returns one JSON
  array per question (`[{...}] [{...}]`); the first harness version
  marked those 15 unparsed. The parser now merges multi-array replies
  (string-aware scan) and B005/B007 were re-run — 14 of 15 recovered.
  One remains unparsed (JOBQ-0315: that pack's reply was truncated
  mid-object); it stays flagged, never passed. Re-runs are idempotent
  per batch (old flagged entries for the batch are replaced).
- Validation signal: the AI agreed with the owner's corrected keys on
  JOBQ-0011 (B) and JOBQ-0032 (C), and disagreed on JOBQ-0039 — the
  known 1971-establishment vs 1972-Order ambiguity the owner already
  ruled on (answer 1971 kept). The harness correctly flagged it for
  human review instead of overriding the owner. AI disagreement is a
  review trigger, not a verdict.
