// Eduvelto — AI-checked question status (Worker E, 30 Nov 2026).
//
// "AI-যাচাইকৃত" (AI-checked) is a DISTINCT status from "যাচাইকৃত"
// (Verified). They must never share a badge, label, colour, or code
// path that could render one as the other:
//
//   * যাচাইকৃত / Verified — owner/teacher-verified against an NCTB book
//     or an official PYQ paper. Today: the published 208-question pool
//     (35 Batch-1 + 173 46th BCS PYQs) only. See src/lib/verifiedQuestionChunks.ts.
//   * AI-যাচাইকৃত / AI-checked — an AI (via the eduvelto-ai-proxy Worker
//     or a browser consultation) independently agreed with the stored
//     key AND judged the stored explanation sound, under the strict
//     rule in passesAiCheck() below. It is a machine screening signal,
//     NOT human verification, and must never be shown as "যাচাইকৃত".
//
// This module is data + pure functions only: no React, no fetch, no
// Firestore. UI wiring is described in
// verification-batches-2026-11-30/INTEGRATION-NOTE.md — this file
// must NOT be imported by any Verified-badge component, and no
// Verified-badge component may import it.

export type AiCheckVerdict = 'agree' | 'disagree' | 'unsure';

/** One AI's verdict on one question. Recorded by the harness in
 *  verification-batches-2026-11-30/results/<batch>.results.json. */
export interface AiCheckResult {
  questionId: string;
  batchId: string;
  /** Which AI gave the verdict, e.g. 'gemini-3.5-flash-lite (eduvelto-ai-proxy)' or 'chatgpt-browser'. */
  aiName: string;
  checkedAt: string; // ISO timestamp
  /** The AI's independent answer (solved without seeing the stored key). */
  aiAnswerLetter: 'A' | 'B' | 'C' | 'D';
  /** The stored key letter the AI's answer is compared against. */
  storedKeyLetter: 'A' | 'B' | 'C' | 'D';
  verdict: AiCheckVerdict;
  /** Did the AI judge the stored explanation factually correct AND
   *  actually supporting the correct answer? */
  explanationSound: boolean;
  note: string;
}

/** STRICT PASS RULE (hard-coded, do not relax): a question passes
 *  ONLY if the AI agrees with the stored key AND the explanation is
 *  sound. A disagreeing AI, an unsound explanation, or an 'unsure'
 *  verdict all FAIL — they go to the owner/teacher review queue,
 *  never to the AI-checked set. */
export function passesAiCheck(r: AiCheckResult): boolean {
  return r.verdict === 'agree' && r.aiAnswerLetter === r.storedKeyLetter && r.explanationSound === true;
}

/** Status a question carries after AI checking. 'unchecked' is the
 *  default for every live Practice question; 'flagged' means an AI
 *  check failed it (disagree / unsound explanation / unsure) and it
 *  awaits owner/teacher review. */
export type AiCheckStatus = 'unchecked' | 'ai-checked' | 'ai-flagged';

export function aiCheckStatusFor(results: AiCheckResult[]): AiCheckStatus {
  if (results.length === 0) return 'unchecked';
  // Any failing check flags the question, even if another AI passed it.
  if (results.some((r) => !passesAiCheck(r))) return 'ai-flagged';
  return 'ai-checked';
}

/** Badge data for the AI-checked status. DELIBERATELY different from
 *  the Verified badge (green/gold "যাচাইকৃত"): teal label, distinct
 *  wording, and an explicit "AI" qualifier in both languages so a
 *  reader can never mistake it for human verification. */
export const AI_CHECKED_BADGE = {
  labelBn: 'AI-যাচাইকৃত',
  labelEn: 'AI-checked',
  caveatBn: 'AI যাচাই করেছে — শিক্ষক যাচাই নয়',
  caveatEn: 'Checked by AI — not teacher-verified',
  // Suggested styling tokens for the (separate) badge component:
  // teal outline, NOT the verified green/gold fill.
  tone: 'teal-outline',
} as const;

export const AI_FLAGGED_BADGE = {
  labelBn: 'AI-সন্দেহজনক',
  labelEn: 'AI-flagged',
  caveatBn: 'AI উত্তর/ব্যাখ্যায় সন্দেহ করেছে — শিক্ষকের পর্যালোচনা বাকি',
  caveatEn: 'AI disagreed with the key or explanation — teacher review pending',
  tone: 'amber-outline',
} as const;

/** Guard for integrators: returns true only for the AI-checked
 *  label. Use it in tests to prove no code path renders an
 *  AI-checked question with the Verified label "যাচাইকৃত". */
export function isAiCheckedLabel(labelBn: string): boolean {
  return labelBn === AI_CHECKED_BADGE.labelBn;
}
