#!/usr/bin/env node
// Worker E (30 Nov 2026) — AI verification harness, AI-Proxy route.
// Usage: node scripts/run-check.mjs AI30-B001 [--dry-run] [--max-requests N]
//   --dry-run prints the packed proxy requests without calling the Worker.
// Reads  batches/batch-<id>.json (stored keys stay LOCAL — the prompt sent
// to the AI contains question + options + explanation, NEVER the stored
// key; the AI solves independently and the comparison happens here).
// Batch files live in the EXTERNAL archive
// ~/workspace/eduorbit/verification-batches-2026-11-30/batches/ (moved
// out of the repo 30 Nov 2026 — 9 MB, regenerable via build-batches.mjs);
// the in-repo batches/ dir is used first when present (a fresh
// build-batches run recreates it).
// Writes results/<batch>.results.json (see ../results.schema.json) and
// appends failures to flagged/flagged-ai-check.json.
// STRICT RULE (also in src/lib/aiCheckedStatus.ts): pass ONLY if the AI
// agrees with the stored key AND judges the explanation sound.
// Unparseable replies count as FAILED (unparsed), never passed.
// Limits respected: proxy allows 20 req/min/IP and 2000 chars/message —
// this harness packs to <=1900 chars/message and waits 4s between
// requests (~15/min max). Gemini free tier is ~1,500 req/day: a full
// 178-batch run needs ~2,500 requests over 2+ days — run in slices.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROXY_URL = 'https://eduvelto-ai-proxy.eduvelto.workers.dev/api/chat';
export const AI_NAME = 'gemini-3.5-flash-lite (eduvelto-ai-proxy)';
const MAX_MSG_CHARS = 1900;
const WAIT_MS = 4000;
const LETTERS = ['A', 'B', 'C', 'D'];

const INSTRUCTION = 'Check each MCQ below independently. Reply with ONE JSON array only, no other text, one object per question in order: [{"id":"<id>","answerLetter":"A|B|C|D","explanationSound":true|false,"note":"<one short sentence>"}]. answerLetter is the option YOU judge correct — solve from your own knowledge first, do not guess from the explanation. explanationSound is true only if the given explanation is factually correct AND supports the correct answer. If unsure, still pick your best letter and say so in note. Never omit a question.';

export function formatQuestion(q, n) {
  const lines = [`Q${n} [${q.id}]`, q.question];
  q.options.forEach((o, i) => lines.push(`${LETTERS[i]}. ${o}`));
  lines.push(`Given explanation: ${q.explanation}`);
  return lines.join('\n');
}

/** Pack batch questions into proxy messages of <= MAX_MSG_CHARS. */
export function packQuestions(questions) {
  const packs = [];
  let cur = [];
  let len = INSTRUCTION.length + 2;
  questions.forEach((q, i) => {
    const text = formatQuestion(q, i + 1);
    if (cur.length > 0 && len + text.length + 2 > MAX_MSG_CHARS) { packs.push(cur); cur = []; len = INSTRUCTION.length + 2; }
    cur.push(q); len += text.length + 2;
  });
  if (cur.length) packs.push(cur);
  return packs;
}

export function packMessage(pack, offset) {
  return INSTRUCTION + '\n\n' + pack.map((q, i) => formatQuestion(q, offset + i + 1)).join('\n\n');
}

/** Extract the JSON array from an AI reply (tolerates ```json fences,
 *  surrounding prose, and the model returning ONE ARRAY PER QUESTION
 *  instead of a single array — verified 30 Nov 2026 on batches B005/B007,
 *  where `[{...}] [{...}]` made a naive first-[/last-] slice unparseable).
 *  Scans top-level [...] blocks with string-awareness and merges them. */
export function parseAiReply(reply) {
  if (typeof reply !== 'string') return null;
  const fenced = reply.match(/```(?:json)?\s*([\s\S]*?)```/);
  const text = (fenced ? fenced[1] : reply).trim();
  const out = [];
  let i = 0;
  while (i < text.length) {
    const start = text.indexOf('[', i);
    if (start < 0) break;
    let depth = 0, inStr = false, esc = false, j = start;
    for (; j < text.length; j++) {
      const c = text[j];
      if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
      if (c === '"') inStr = true;
      else if (c === '[') depth++;
      else if (c === ']') { depth--; if (depth === 0) break; }
    }
    if (depth !== 0) return null; // unbalanced — do not guess
    try {
      const arr = JSON.parse(text.slice(start, j + 1));
      if (!Array.isArray(arr)) return null;
      out.push(...arr);
    } catch { return null; }
    i = j + 1;
  }
  return out.length ? out : null;
}

/** Compare one parsed AI verdict against the stored key. Pure — the strict rule lives here. */
export function compareVerdict(q, v) {
  const letter = typeof v?.answerLetter === 'string' ? v.answerLetter.trim().toUpperCase() : '';
  if (!LETTERS.includes(letter)) return { status: 'unparsed' };
  const verdict = letter === q.storedKey ? 'agree' : 'disagree';
  const sound = v.explanationSound === true;
  const passed = verdict === 'agree' && sound;
  return { status: passed ? 'passed' : 'failed', verdict, sound };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function callProxy(text) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const res = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', text }], lang: 'en' }),
      signal: AbortSignal.timeout(60000),
    });
    if (res.status === 429 || res.status >= 500) {
      if (attempt === 1) { await sleep(15000); continue; }
      throw new Error(`proxy HTTP ${res.status} (after retry)`);
    }
    if (!res.ok) throw new Error(`proxy HTTP ${res.status}`);
    const data = await res.json();
    if (typeof data?.reply !== 'string') throw new Error('proxy reply missing');
    return data.reply;
  }
  throw new Error('unreachable');
}

async function main() {
  const batchId = process.argv[2];
  if (!/^AI30-B\d{3}$/.test(batchId ?? '')) {
    console.error('Usage: node scripts/run-check.mjs AI30-B001 [--dry-run] [--max-requests N]');
    process.exit(2);
  }
  const dryRun = process.argv.includes('--dry-run');
  const maxReqArg = process.argv.indexOf('--max-requests');
  const maxRequests = maxReqArg >= 0 ? parseInt(process.argv[maxReqArg + 1], 10) : Infinity;
  const dir = join(dirname(fileURLToPath(import.meta.url)), '..');
  // Batch file lookup: in-repo batches/ first, else the external
  // archive (see the header note). Failing here means the batch was
  // never prepared — run build-batches.mjs.
  const batchPath = (() => {
    const local = join(dir, 'batches', `batch-${batchId}.json`);
    if (existsSync(local)) return local;
    return join(dir, '..', '..', 'verification-batches-2026-11-30', 'batches', `batch-${batchId}.json`);
  })();
  const batch = JSON.parse(readFileSync(batchPath, 'utf8'));
  const packs = packQuestions(batch.questions);
  console.log(`batch ${batchId}: ${batch.questions.length} questions -> ${packs.length} proxy requests`);
  if (dryRun) {
    packs.forEach((p, i) => console.log(`--- request ${i + 1} (${p.length} Qs, ${packMessage(p, batch.questions.indexOf(p[0])).length} chars)`));
    console.log('dry-run: no proxy calls made.');
    return;
  }
  const results = [];
  let reqCount = 0;
  let offset = 0;
  for (const pack of packs) {
    if (reqCount >= maxRequests) { console.log(`stopping: --max-requests ${maxRequests} reached (${results.length}/${batch.questions.length} questions done)`); break; }
    const reply = await callProxy(packMessage(pack, offset));
    reqCount++;
    const parsed = parseAiReply(reply);
    const byId = new Map((parsed ?? []).map((v) => [v?.id, v]));
    for (const q of pack) {
      const v = byId.get(q.id);
      const now = new Date().toISOString();
      if (!v) {
        results.push({ questionId: q.id, batchId, aiName: AI_NAME, checkedAt: now, aiAnswerLetter: 'A', storedKeyLetter: q.storedKey, verdict: 'unsure', explanationSound: false, note: 'UNPARSED: AI reply had no verdict for this question — counts as failed, never passed.', rawReplyExcerpt: String(reply).slice(0, 300) });
        continue;
      }
      const c = compareVerdict(q, v);
      if (c.status === 'unparsed') {
        results.push({ questionId: q.id, batchId, aiName: AI_NAME, checkedAt: now, aiAnswerLetter: 'A', storedKeyLetter: q.storedKey, verdict: 'unsure', explanationSound: false, note: 'UNPARSED: AI answerLetter not A-D — counts as failed, never passed.', rawReplyExcerpt: String(reply).slice(0, 300) });
        continue;
      }
      results.push({ questionId: q.id, batchId, aiName: AI_NAME, checkedAt: now, aiAnswerLetter: v.answerLetter.trim().toUpperCase(), storedKeyLetter: q.storedKey, verdict: c.verdict, explanationSound: c.sound, note: String(v.note ?? '').slice(0, 300) });
    }
    offset += pack.length;
    if (reqCount < packs.length) await sleep(WAIT_MS);
  }
  const summary = {
    total: results.length,
    passed: results.filter((r) => r.verdict === 'agree' && r.aiAnswerLetter === r.storedKeyLetter && r.explanationSound).length,
    failed: results.filter((r) => !(r.verdict === 'agree' && r.aiAnswerLetter === r.storedKeyLetter && r.explanationSound) && !r.note.startsWith('UNPARSED')).length,
    unparsed: results.filter((r) => r.note.startsWith('UNPARSED')).length,
  };
  const out = { batchId, checkedAt: new Date().toISOString(), aiName: AI_NAME, route: 'ai-proxy', summary, questions: results };
  writeFileSync(join(dir, 'results', `${batchId}.results.json`), JSON.stringify(out, null, 2) + '\n');
  // Append failures to the owner/teacher review queue (dedupe by questionId+batchId).
  const flaggedPath = join(dir, 'flagged', 'flagged-ai-check.json');
  const flagged = existsSync(flaggedPath) ? JSON.parse(readFileSync(flaggedPath, 'utf8')) : { note: '', items: [] };
  // Idempotent re-run: drop this batch's old entries before appending fresh ones.
  flagged.items = flagged.items.filter((it) => it.batchId !== batchId);
  const seen = new Set(flagged.items.map((i) => `${i.questionId}|${i.batchId}`));
  for (const r of results) {
    if (r.verdict === 'agree' && r.aiAnswerLetter === r.storedKeyLetter && r.explanationSound) continue;
    const key = `${r.questionId}|${r.batchId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    flagged.items.push({ questionId: r.questionId, batchId: r.batchId, aiName: r.aiName, checkedAt: r.checkedAt, aiAnswerLetter: r.aiAnswerLetter, storedKeyLetter: r.storedKeyLetter, verdict: r.verdict, explanationSound: r.explanationSound, note: r.note, reason: r.note.startsWith('UNPARSED') ? 'unparsed-reply' : r.verdict === 'disagree' ? 'ai-disagrees-with-key' : 'explanation-unsound-or-unsure' });
  }
  flagged.note = 'AI-check failures (disagree / unsound explanation / unsure / unparsed) — owner/teacher review queue. A question leaves this queue only by a human verdict, never by re-running the AI.';
  flagged.count = flagged.items.length;
  writeFileSync(flaggedPath, JSON.stringify(flagged, null, 2) + '\n');
  console.log(JSON.stringify({ batchId, requests: reqCount, summary, flaggedTotal: flagged.count }, null, 2));
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error('HARNESS ERROR:', e.message); process.exit(1); });
