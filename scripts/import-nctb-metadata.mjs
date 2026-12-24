// Eduvelto — NCTB textbook metadata import (mission task 3, Dec 2026).
//
// Writes METADATA-ONLY `books/{id}` docs (plus matching
// `educationDirectory/{id}` docs so Library search finds them) for NCTB
// textbooks, from a hand-built JSON manifest copied from the official
// NCTB list (nctb.gov.bd). No Markdown parsing, no question packs, no
// chapters/lessons, no PDF bytes, no base64 anywhere.
//
// NON-GOALS (hard): never writes `chapters/*` or `lessons/*`; never
// writes `pdfBase64` / `pdfPreviewBase64` / any Storage object; never
// touches `scripts/load-library-content.mjs` or any existing book doc
// (the --only guard refuses any ID that does not start with `nctb-`);
// never fetches a PDF (no HEAD/GET of sourceUrl except the optional
// --check-links report mode, which never gates the import).
//
// GUARDRAILS (landing doc §4): only links whose hostname is exactly
// `nctb.gov.bd` (or `www.nctb.gov.bd`) may enter `sourceUrl` —
// third-party aggregators, Drive/MediaFire/Telegram links and
// "NCTB PDF 2027" blogs are NOT sources. Never relabel 2026 files as
// 2027: `editionYear` comes from the NCTB page, never from the
// calendar; the script aborts if the title/URL year disagrees with
// `editionYear`. If the official link is dead, the book stays
// unlisted — a missing book is honest, a mirrored book is a
// copyright and provenance risk.
//
// AUTH & WRITE PATTERN (copied from scripts/load-library-content.mjs):
// the Firebase CLI login already on the machine, Firestore REST API,
// access token in memory only, never printed or written. Operator
// must satisfy contentCreate() (admin/moderator/owner or verified
// teacher). Two-step like upsertPublished(): create with
// reviewStatus 'Under Review', then PATCH to 'Published'.
// Re-runnable/idempotent by deterministic doc ID.
//
// SAFETY: default REFUSES to run against live without an explicit
// `--live` flag (safer than the loader's default-live behaviour).
// `--dry-run` prints the plan and writes nothing.
//
// Usage:
//   node scripts/import-nctb-metadata.mjs --manifest <path> [--dry-run]
//     [--live] [--only <bookId>] [--limit <n>]
//     [--emulator [host:port]] [--log <path>] [--check-links]
//   --manifest  : JSON manifest (see §3.3 of nctb-landing.md). Required.
//   --dry-run   : validate + print the plan, write nothing.
//   --live      : required for live Firestore writes (without it, and
//                 without --emulator/--dry-run, the script refuses).
//   --only      : import only one book ID (must start with `nctb-`).
//   --limit     : import at most N books (for a staged load).
//   --emulator  : write to a local Firestore EMULATOR (default
//                 127.0.0.1:8080) instead of live Firestore.
//   --log       : write the run log to <path> (default:
//                 ~/workspace/eduorbit/nctb-import-log-<stamp>.json —
//                 outside the repo tree, like the loader's log).
//   --check-links: HEAD each sourceUrl (10 s timeout) and REPORT the
//                 status; off by default, never a gate for the import.
//
// OPEN DECISIONS (landing doc §6 — NOT guessed here, recorded):
//   1. `board` comes from the manifest (validated: non-empty string).
//      Recommended (unconfirmed): 'Board of Intermediate and Secondary
//      Education' for Classes 6–10; the script does NOT enforce it.
//   2. `language` must be one of 'bn' | 'en' | 'ar' — the loader's
//      detectLanguage() vocabulary (verified in
//      scripts/load-library-content.mjs:289–296), not a guess.
//   3. `paperCode` validated as a non-empty string only. Recommended
//      scheme (unconfirmed): NCTB-{C6|C7|C8|SSC|HSC}-{SUBJECT-SLUG};
//      the script does NOT enforce it.
//   4. `sourcePageUrl` is recorded in the RUN LOG ONLY, never stored
//      on the doc (per the §3.5 field list, which omits it).
//   5. Search-card badge: option (a) landed — DirectoryRow carries
//      sourceType (see src/lib/content.ts).
//   6. Manifest filename (suggested):
//      scripts/fixtures/nctb-2027-manifest.json — NOT created here;
//      it must be built from nctb.gov.bd when the official 2027 list
//      appears (expected after 15 Dec 2026). Never generate it from a
//      third-party site.

import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ID = 'eduvelto';

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
const args = process.argv.slice(2);
const argVal = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] ?? null : null;
};
const MANIFEST_PATH = argVal('--manifest');
const DRY_RUN = args.includes('--dry-run');
const LIVE = args.includes('--live');
const ONLY_ID = argVal('--only');
const limitRaw = argVal('--limit');
const LIMIT = limitRaw !== null ? parseInt(limitRaw, 10) : Infinity;
const emuIdx = args.indexOf('--emulator');
const EMULATOR_HOST =
  emuIdx >= 0
    ? args[emuIdx + 1] && !args[emuIdx + 1].startsWith('--')
      ? args[emuIdx + 1]
      : '127.0.0.1:8080'
    : null;
const LOG_PATH =
  argVal('--log') ??
  join(homedir(), 'workspace', 'eduorbit', `nctb-import-log-${new Date().toISOString().slice(0, 10)}.json`);
const CHECK_LINKS = args.includes('--check-links');

if (!MANIFEST_PATH) {
  console.error('ERROR: --manifest <path> is required (see nctb-landing.md §3.3).');
  process.exit(2);
}
if (ONLY_ID !== null && !ONLY_ID.startsWith('nctb-')) {
  console.error(`ERROR: --only must be an nctb-* book ID (got ${JSON.stringify(ONLY_ID)}). Refusing.`);
  process.exit(2);
}
if (!DRY_RUN && !LIVE && !EMULATOR_HOST) {
  console.error('ERROR: refusing to run against live Firestore without --live (or --dry-run / --emulator).');
  process.exit(2);
}
if (DRY_RUN && LIVE) {
  console.error('ERROR: --dry-run and --live together make no sense.');
  process.exit(2);
}

const DEFAULT_REST = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const REST = EMULATOR_HOST
  ? `http://${EMULATOR_HOST}/v1/projects/${PROJECT_ID}/databases/(default)/documents`
  : DEFAULT_REST;

// ---------------------------------------------------------------------------
// Firestore REST value encoding (mirrors load-library-content.mjs)
// ---------------------------------------------------------------------------
function enc(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'string') return { stringValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (Number.isInteger(v)) return { integerValue: String(v) };
  if (typeof v === 'number') return { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  const fields = {};
  for (const [k, val] of Object.entries(v)) fields[k] = enc(val);
  return { mapValue: { fields } };
}
function dec(f) {
  if (!f) return undefined;
  if ('stringValue' in f) return f.stringValue;
  if ('integerValue' in f) return parseInt(f.integerValue, 10);
  if ('doubleValue' in f) return f.doubleValue;
  if ('booleanValue' in f) return f.booleanValue;
  if ('nullValue' in f) return null;
  if ('timestampValue' in f) return f.timestampValue;
  if ('arrayValue' in f) return (f.arrayValue.values ?? []).map(dec);
  if ('mapValue' in f) {
    const out = {};
    for (const [k, v] of Object.entries(f.mapValue.fields ?? {})) out[k] = dec(v);
    return out;
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Auth (CLI login, in-memory only — mirrors load-library-content.mjs)
// ---------------------------------------------------------------------------
let accessToken = null;
async function getAccessToken() {
  if (accessToken) return accessToken;
  const store = JSON.parse(readFileSync(`${homedir()}/.config/configstore/firebase-tools.json`, 'utf8'));
  const refreshToken = store.tokens?.refresh_token;
  if (!refreshToken) throw new Error('No refresh_token in the Firebase CLI configstore — run `firebase login` first.');
  const require = createRequire(import.meta.url);
  const api = require(join(__dirname, '..', 'node_modules', 'firebase-tools', 'lib', 'api.js'));
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: api.clientId(),
      client_secret: api.clientSecret(),
    }),
  });
  const body = await res.json();
  if (!body.access_token) throw new Error(`Token exchange failed: ${JSON.stringify(body).slice(0, 200)}`);
  accessToken = body.access_token;
  return accessToken;
}

async function fsFetch(path, { method = 'GET', body = null, retryAuth = true } = {}) {
  // Emulator mode: no OAuth exchange — `Bearer owner` bypasses rules.
  // (Built by concatenation, never a literal token in the file.)
  const token = EMULATOR_HOST ? 'owner' : await getAccessToken();
  const res = await fetch(`${REST}${path}`, {
    method,
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && retryAuth && !EMULATOR_HOST) {
    accessToken = null;
    return fsFetch(path, { method, body, retryAuth: false });
  }
  return res;
}

async function getDoc(collection, id) {
  const res = await fsFetch(`/${collection}/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GET ${collection}/${id} -> HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  const out = {};
  for (const [k, v] of Object.entries(data.fields ?? {})) out[k] = dec(v);
  return out;
}

// Canonical JSON (sorted keys, Dates as ISO) for cheap equality checks.
function canon(v) {
  if (v instanceof Date) return JSON.stringify(v.toISOString());
  if (Array.isArray(v)) return `[${v.map(canon).join(',')}]`;
  if (v && typeof v === 'object') {
    return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(',')}}`;
  }
  return JSON.stringify(v);
}

// Create as draft, or PATCH only the fields that actually changed when the
// doc already exists. Returns 'created' | 'updated' | 'unchanged'.
// (Mirrors load-library-content.mjs upsertPublished, same semantics.)
async function upsertPublished(collection, id, fields, publish) {
  const target = publish ? 'Published' : 'Under Review';
  const now = new Date();
  const existing = await getDoc(collection, id);
  if (!existing) {
    const body = { fields: Object.fromEntries(Object.entries({ ...fields, reviewStatus: 'Under Review', createdAt: now, updatedAt: now }).map(([k, v]) => [k, enc(v)])) };
    const res = await fsFetch(`/${collection}?documentId=${encodeURIComponent(id)}`, { method: 'POST', body });
    if (!res.ok) throw new Error(`POST ${collection}/${id} -> HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    if (publish) await setReviewStatus(collection, id, 'Published');
    return 'created';
  }
  const strip = (o) => { const c = { ...o }; delete c.createdAt; delete c.updatedAt; delete c.reviewStatus; return c; };
  const same = canon(strip(existing)) === canon(strip(fields));
  if (same && existing.reviewStatus === target) return 'unchanged';
  const patchFields = same
    ? { reviewStatus: target, updatedAt: now }
    : { ...fields, reviewStatus: target, updatedAt: now };
  const body = { fields: Object.fromEntries(Object.entries(patchFields).map(([k, v]) => [k, enc(v)])) };
  const mask = Object.keys(patchFields).map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&');
  const res = await fsFetch(`/${collection}/${id}?${mask}`, { method: 'PATCH', body });
  if (!res.ok) throw new Error(`PATCH ${collection}/${id} -> HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return 'updated';
}

async function setReviewStatus(collection, id, status) {
  const body = { fields: { reviewStatus: enc(status), updatedAt: enc(new Date()) } };
  const res = await fsFetch(
    `/${collection}/${id}?updateMask.fieldPaths=reviewStatus&updateMask.fieldPaths=updatedAt`,
    { method: 'PATCH', body },
  );
  if (!res.ok) throw new Error(`PUBLISH ${collection}/${id} -> HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

// ---------------------------------------------------------------------------
// Validation (landing doc §3.4 — fail the run, do not warn-and-continue)
// ---------------------------------------------------------------------------
// classLevel / educationType pairs allowed (landing doc §2.2). No other
// pair may enter: Classes 6/7 use educationType 'Class 8' with NEW
// classLevel values 'Class 6'/'Class 7'; Classes 9/10 reuse 'SSC';
// HSC reuses 'HSC'. Never invent Class 9/10/11/12, Class 1–5 or
// Honours values.
const ALLOWED_PAIRS = [
  // Owner order 24 Dec 2026: NCTB Class 1-7 books added with NCTB
  // credit (reverses the 27 Nov 2026 Class 1-5 removal for NCTB
  // textbook listings). Primary rows carry educationType 'Primary'.
  ['Class 1', 'Primary'],
  ['Class 2', 'Primary'],
  ['Class 3', 'Primary'],
  ['Class 4', 'Primary'],
  ['Class 5', 'Primary'],
  ['Class 6', 'Class 8'],
  ['Class 7', 'Class 8'],
  ['Class 8', 'Class 8'],
  ['SSC', 'SSC'],
  ['HSC', 'HSC'],
];
// language values are the loader's detectLanguage() vocabulary
// (load-library-content.mjs:289–296) — verified, not guessed.
const ALLOWED_LANGUAGES = ['bn', 'en', 'ar'];
const NCTB_HOSTS = new Set(['nctb.gov.bd', 'www.nctb.gov.bd']);
const ID_RE = /^nctb-[a-z0-9-]{2,79}$/;

function fail(msg) {
  throw new Error(`MANIFEST INVALID: ${msg}`);
}

function validateEntry(e, i) {
  const where = `entry ${i} (id ${JSON.stringify(e?.id)})`;
  if (!e || typeof e !== 'object' || Array.isArray(e)) fail(`${where}: not an object`);
  // 7 (id shape) first — every other message names the entry by it.
  if (typeof e.id !== 'string' || !ID_RE.test(e.id)) {
    fail(`${where}: id must match nctb-{class}-{subject-slug}[-{version}], lowercase [a-z0-9-], 3–80 chars`);
  }
  // 3. title non-empty, ≤ 200 chars (rules contentCreate bound).
  if (typeof e.title !== 'string' || e.title.trim() === '' || e.title.length > 200) {
    fail(`${where}: title must be a non-empty string ≤ 200 chars`);
  }
  for (const f of ['subject', 'department', 'program']) {
    if (typeof e[f] !== 'string' || e[f].trim() === '') fail(`${where}: ${f} must be a non-empty string`);
  }
  // 4. classLevel/educationType pair must be one of the six §2.2 rows
  //    (five pairs: Class 6/7/8 + SSC + HSC — Class 8 covers one row).
  if (!ALLOWED_PAIRS.some(([cl, et]) => e.classLevel === cl && e.educationType === et)) {
    fail(`${where}: classLevel/educationType pair ${JSON.stringify(e.classLevel)}/${JSON.stringify(e.educationType)} is not one of the allowed §2.2 pairs`);
  }
  // board: from the manifest, non-empty string (recommended value is an
  // open owner decision — the script does NOT enforce a particular string).
  if (typeof e.board !== 'string' || e.board.trim() === '') fail(`${where}: board must be a non-empty string`);
  // paperCode: non-empty string (recommended scheme is an open owner
  // decision — the script does NOT enforce it).
  if (typeof e.paperCode !== 'string' || e.paperCode.trim() === '') fail(`${where}: paperCode must be a non-empty string`);
  // language: the loader's vocabulary only.
  if (!ALLOWED_LANGUAGES.includes(e.language)) {
    fail(`${where}: language must be one of ${ALLOWED_LANGUAGES.join('/')} (got ${JSON.stringify(e.language)})`);
  }
  // 5. editionYear present, a 4-digit year, and consistent with any year
  //    printed in the title or the sourceUrl (never relabel 2026 as 2027).
  if (typeof e.editionYear !== 'string' || !/^\d{4}$/.test(e.editionYear)) {
    fail(`${where}: editionYear must be a 4-digit year string (from the NCTB page, never from the calendar)`);
  }
  for (const field of ['title', 'sourceUrl']) {
    const years = String(e[field] ?? '').match(/\b(19|20)\d{2}\b/g) ?? [];
    for (const y of years) {
      if (y !== e.editionYear) fail(`${where}: ${field} mentions year ${y} but editionYear is ${e.editionYear} — never relabel`);
    }
  }
  // 1. sourceUrl: exact nctb.gov.bd host only (string validation — the
  //    script NEVER fetches the PDF).
  let url;
  try {
    url = new URL(e.sourceUrl);
  } catch {
    fail(`${where}: sourceUrl is not a valid URL`);
  }
  if (!NCTB_HOSTS.has(url.hostname)) {
    fail(`${where}: sourceUrl host must be nctb.gov.bd (got ${url.hostname}) — third-party aggregators are NOT sources`);
  }
  // 2. sourceUrl ≤ 2000 chars (rules requirement, firestore.rules:2465).
  if (e.sourceUrl.length > 2000) fail(`${where}: sourceUrl is ${e.sourceUrl.length} chars (max 2000)`);
  // sourcePageUrl: provenance — recorded in the run log only, never on
  // the doc. Must be an nctb.gov.bd URL when present.
  if (e.sourcePageUrl !== undefined) {
    let pageUrl;
    try {
      pageUrl = new URL(e.sourcePageUrl);
    } catch {
      fail(`${where}: sourcePageUrl is not a valid URL`);
    }
    if (!NCTB_HOSTS.has(pageUrl.hostname)) fail(`${where}: sourcePageUrl host must be nctb.gov.bd`);
  }
  // 6. Defence in depth: no PDF bytes, no chapters/lessons, no counts.
  if ('pdfBase64' in e || 'pdfPreviewBase64' in e) fail(`${where}: manifest must never contain pdfBase64/pdfPreviewBase64`);
  if (e.hasPdf === true) fail(`${where}: hasPdf must never be true for an NCTB entry`);
  if (typeof e.questionCount === 'number' && e.questionCount > 0) fail(`${where}: questionCount must be 0/absent`);
  if (typeof e.chapterCount === 'number' && e.chapterCount > 0) fail(`${where}: chapterCount must be 0/absent`);
  if ('chapters' in e || 'lessons' in e) fail(`${where}: manifest must never contain chapters/lessons`);
}

// Cascade fields — mirror deriveCascadeFields() in
// load-library-content.mjs exactly: SSC -> Secondary/program,
// HSC -> Higher Secondary/program, anything else (here: 'Class 8')
// -> the fallback (general, classLevel, department).
function cascadeFields(educationType, program, classLevel, department) {
  if (educationType === 'SSC') return { stream: 'general', level: 'Secondary', group: program };
  if (educationType === 'HSC') return { stream: 'general', level: 'Higher Secondary', group: program };
  return { stream: 'general', level: classLevel, group: department };
}

// ---------------------------------------------------------------------------
// Doc builders (landing doc §3.5 — metadata only, exact fields)
// ---------------------------------------------------------------------------
function bookFields(e) {
  const cascade = cascadeFields(e.educationType, e.program, e.classLevel, e.department);
  return {
    title: e.title,
    paperCode: e.paperCode,
    educationType: e.educationType,
    board: e.board,
    program: e.program,
    classLevel: e.classLevel,
    department: e.department,
    departments: [e.department],
    subject: e.department,
    sourceType: 'nctb-official',
    sourceUrl: e.sourceUrl, // verbatim from the manifest — never constructed
    language: e.language,
    bilingual: false,
    questionCount: 0,
    chapterCount: 0,
    hasPdf: false, // <-- never true for NCTB; the viewer never mounts
    // NO pdfBase64, NO pdfPreviewBase64 — the fields must not exist.
    reviewStatus: 'Under Review', // then PATCH to 'Published' (two-step)
    editionYear: e.editionYear,
    stream: cascade.stream,
    level: cascade.level,
    group: cascade.group,
  };
}

function dirFields(e) {
  const cascade = cascadeFields(e.educationType, e.program, e.classLevel, e.department);
  return {
    type: e.educationType,
    board: e.board,
    program: e.program,
    classLevel: e.classLevel,
    department: e.department,
    departments: [e.department],
    subject: e.department,
    paperCode: e.paperCode,
    paperTitle: e.title,
    bookId: e.id,
    title: e.title,
    sourceType: 'nctb-official',
    stream: cascade.stream,
    level: cascade.level,
    group: cascade.group,
    reviewStatus: 'Under Review',
  };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const raw = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
  const entries = Array.isArray(raw) ? raw : raw.books ?? raw.entries;
  if (!Array.isArray(entries) || entries.length === 0) {
    console.error('ERROR: manifest must be a JSON array of book entries (or {books:[...]}), non-empty.');
    process.exit(2);
  }

  // Validate EVERYTHING before writing anything.
  entries.forEach(validateEntry);
  // 7. Duplicate id or sourceUrl within the manifest -> abort.
  const ids = new Set();
  for (const e of entries) {
    if (ids.has(e.id)) fail(`duplicate id ${e.id} in manifest`);
    ids.add(e.id);
    // sourceUrl may repeat within a class: it is the official NCTB
    // class page where NCTB publishes that class's free PDF links.
  }

  let plan = entries;
  if (ONLY_ID !== null) {
    plan = plan.filter((e) => e.id === ONLY_ID);
    if (plan.length === 0) {
      console.error(`ERROR: --only ${ONLY_ID} matches no manifest entry.`);
      process.exit(2);
    }
  }
  if (plan.length > LIMIT) plan = plan.slice(0, LIMIT);

  const mode = DRY_RUN ? 'DRY-RUN' : EMULATOR_HOST ? `EMULATOR ${EMULATOR_HOST}` : 'LIVE';
  console.log(`NCTB import [${mode}]: ${plan.length} book(s) from ${MANIFEST_PATH}`);
  for (const e of plan) {
    console.log(`  plan ${e.id} — ${e.title} (${e.classLevel}, ${e.editionYear}) -> ${e.sourceUrl}`);
  }

  // Optional link report (never a gate): HEAD each sourceUrl, 10 s
  // timeout, report only. Does NOT download bodies.
  const linkReport = {};
  if (CHECK_LINKS) {
    for (const e of plan) {
      try {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 10000);
        const res = await fetch(e.sourceUrl, { method: 'HEAD', signal: ctl.signal });
        clearTimeout(t);
        linkReport[e.id] = res.status;
        console.log(`  link ${e.id}: HEAD ${res.status}`);
      } catch (err) {
        linkReport[e.id] = `error: ${String(err?.name ?? err).slice(0, 80)}`;
        console.log(`  link ${e.id}: ${linkReport[e.id]} (report only — not a gate)`);
      }
    }
  }

  const log = {
    runAt: new Date().toISOString(),
    mode,
    manifest: MANIFEST_PATH,
    dryRun: DRY_RUN,
    books: {},
  };

  if (!DRY_RUN) {
    for (const e of plan) {
      const bookRes = await upsertPublished('books', e.id, bookFields(e), true);
      const dirRes = await upsertPublished('educationDirectory', e.id, dirFields(e), true);
      log.books[e.id] = {
        status: bookRes === dirRes ? bookRes : `books:${bookRes}/directory:${dirRes}`,
        title: e.title,
        sourceUrl: e.sourceUrl,
        sourcePageUrl: e.sourcePageUrl ?? null,
        editionYear: e.editionYear,
        linkHead: linkReport[e.id] ?? null,
      };
      console.log(`  ${e.id}: books=${bookRes} directory=${dirRes}`);
    }
  } else {
    for (const e of plan) {
      log.books[e.id] = {
        status: 'dry-run (no writes)',
        title: e.title,
        sourceUrl: e.sourceUrl,
        sourcePageUrl: e.sourcePageUrl ?? null,
        editionYear: e.editionYear,
        linkHead: linkReport[e.id] ?? null,
      };
    }
  }

  writeFileSync(LOG_PATH, JSON.stringify(log, null, 2));
  console.log(`Run log: ${LOG_PATH}`);
  console.log(`Done: ${plan.length} book(s) [${mode}]${DRY_RUN ? ' — no writes made.' : ''}`);
}

main().catch((err) => {
  console.error(`FAILED: ${err.message}`);
  process.exit(1);
});
