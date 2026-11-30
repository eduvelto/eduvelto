# INTEGRATION NOTE — wiring the "AI-যাচাইকৃত" (AI-checked) badge

**For the central integration owner. No file under `src/` (other than the
new `src/lib/aiCheckedStatus.ts`), `scripts/`, or `public/` was touched by
Worker E. Nothing here is wired into the UI yet — this note is the wiring spec.**

## 1. The rule that must not be broken

- `যাচাইকৃত` / Verified = human verification against an NCTB book or an
  official PYQ paper. Today that is ONLY the published 208-question pool
  (`src/lib/verifiedQuestionChunks.ts`: 35 Batch-1 + 173 46th BCS PYQs).
- `AI-যাচাইকৃত` / AI-checked = one AI independently agreed with the stored
  key AND judged the stored explanation sound (strict rule in
  `src/lib/aiCheckedStatus.ts` → `passesAiCheck()`).
- **NEVER reuse the Verified badge for AI-checked questions.** Different
  label, different styling, different component, different data field.
  A reader must never be able to mistake an AI screen for human verification.

## 2. Where the Verified badge lives today (do not change)

- `src/lib/verifiedQuestionChunks.ts` — the 208-question Verified pool,
  chunked per subject under `/verified-questions/`.
- `src/lib/practiceQuestionChunks.ts` — Practice chunks carry `kind:
  'practice'` ONLY, explicitly no verdict field and no "যাচাইকৃত" text;
  the UI renders the Practice badge + "যাচাই হয়নি" caveat
  (see `src/components/JobPracticeTab.tsx:122`, "খসড়া প্রশ্নে অনুশীলন
  করুন (যাচাই হয়নি)").
- The practice generator `scripts/generate-practice-question-chunks.mjs`
  asserts exact live counts (Job 7,768 / Admission 1,097) and forbids
  emitting any verified label.

## 3. New data + lib module (already built, un-wired)

- `src/lib/aiCheckedStatus.ts` (NEW file, pure TS, no imports):
  - `AiCheckResult` — per-question record: aiName, aiAnswerLetter,
    storedKeyLetter, verdict (`agree|disagree|unsure`), explanationSound, note.
  - `passesAiCheck()` — the strict rule.
  - `AiCheckStatus` (`unchecked | ai-checked | ai-flagged`) +
    `aiCheckStatusFor()`.
  - `AI_CHECKED_BADGE` — labelBn `AI-যাচাইকৃত`, labelEn `AI-checked`,
    caveat "AI যাচাই করেছে — শিক্ষক যাচাই নয়", suggested tone
    `teal-outline` (deliberately NOT the Verified green/gold fill).
  - `AI_FLAGGED_BADGE` — `AI-সন্দেহজনক` / `AI-flagged` (amber outline).
- Result data lives in `verification-batches-2026-11-30/results/*.results.json`
  (schema: `results.schema.json`) and failures in
  `flagged/flagged-ai-check.json`.

## 4. Wiring steps (integration owner)

1. **Generator:** extend `scripts/generate-practice-question-chunks.mjs`
   (or a follow-up step) to attach an optional `aiCheck` field
   (`{ status, aiName, checkedAt }`) to Practice chunk questions whose
   IDs appear in a passing `results/*.results.json` — and ONLY those.
   Do NOT add the field to Verified chunks; do NOT change the pinned
   live counts. A question with a failing AI check gets NO badge at all
   (it stays plain Practice; the flag lives only in the review queue).
2. **Type:** extend `PracticeChunkQuestion` in
   `src/lib/practiceQuestionChunks.ts` with the optional `aiCheck` field.
3. **Component:** add a NEW badge component (e.g.
   `src/components/AiCheckedBadge.tsx`) that imports ONLY from
   `src/lib/aiCheckedStatus.ts` and renders `AI_CHECKED_BADGE` (teal
   outline + caveat). It must NOT import or reuse any Verified-badge
   component, and no Verified component may import `aiCheckedStatus.ts`.
4. **Render:** in the Practice question view only (never in the Verified
   pool view), render the AI-checked badge next to the Practice badge
   when `aiCheck.status === 'ai-checked'`. Keep the "যাচাই হয়নি" caveat
   wording for the Verified sense; the AI badge carries its own caveat.
5. **Tests:** add a test asserting (a) no Practice chunk JSON contains
   `যাচাইকৃত`/`Verified` as a status label, (b) an AI-checked question
   renders `AI-যাচাইকৃত` and NOT `যাচাইকৃত`, (c) a flagged question
   renders no AI badge. `isAiCheckedLabel()` in the lib module is the
   assertion helper for (b).

## 5. What is NOT decided here (owner calls)

- Whether the 1,338 Job bank items carrying `review_verdict`
  VERIFIED/VERIFIED-AFTER-FIX (inside the Practice pool, not part of the
  published 208) should be excluded from AI checking or promoted by a
  human review. Worker E included them in the AI-check pool.
- Whether/how AI-checked status is stored long-term (chunk field vs
  Firestore vs a static JSON map). The harness output is file-based and
  deliberately makes no Firestore writes.
- Full-run scheduling: ≈1,250 proxy requests for all 178 batches —
  slice over 2 days inside the Gemini free tier (≈1,500 req/day).
