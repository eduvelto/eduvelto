// Generate src/lib/dictionaryThinWords.ts — the set of dictionary words
// that are THIN. Complete definition v2 (14 Dec 2026, missing==4
// collocations pilot): complete = present >= 4 of the 6 enrichment
// fields {IPA, synonyms, CEFR level, Bangla example translation,
// word family, collocations}; thin = present <= 3 of 6. No word
// complete under the old 5-field rule drops. Collocations are
// AI-generated and labelled human-verification-pending in the UI,
// never counted as verified — same status as AI synonyms.
//
// A thin word page stays LIVE for users but is EXCLUDED from the
// sitemap and not prerendered, and carries robots 'noindex, follow'
// until enrichment lifts it out of this set.
//
// INDEXATION CUT (owner, 19 Dec 2026, AdSense Low Value Content):
// only a strong CORE set stays indexable + in the sitemap. Core =
// complete AND CEFR level AND Bangla example AND synonyms AND IPA
// AND definition >= 6 words AND example >= 4 words AND a definition
// no other entry shares. Every other word (thin + weak/incomplete)
// stays LIVE with its own self-canonical, robots 'noindex, follow',
// and leaves the sitemap until enrichment lifts it into the core.
// QUALITY GATE (owner Stage A, 20 Dec 2026): indexable only with a
// Bengali meaning, part of speech, 2+ original examples with Bangla
// translation, synonyms/related words and a usage note. Enforced
// here: Bengali meaning (Bengali script) + part of speech +
// synonyms record + the Stage A second-example/usage-note overlay
// (src/lib/dictionaryEnrichment.ts, enrichment-batch-*.json).
// The overlay reached 1,811/1,811 core words (batches 01–53,
// 21 Dec 2026), so requiring it now is a zero-shrink gate lock:
// the indexable set is unchanged, but no future word can enter the
// core (or stay in it after a data edit) without a second original
// example (>= 5 words), its Bangla translation and a Bangla usage
// note (> 20 chars) — the same thresholds dictionaryEnrichment.test
// pins. DEPTH LOCK (21 Dec 2026, batch 156): the 337 core words
// whose synonyms array was empty now carry genuine synonyms (56)
// or curated related words (281 with no true synonym), so the
// gate additionally requires synonyms OR related non-empty —
// zero-shrink (core stays 1,811), and no future word can enter
// or stay in the core with an empty synonyms/related record.
// DRASTIC DEPTH CUT (21 Dec 2026 night, AdSense Low Value): fresh
// audit found core pages median ~76 unique words and 38.6% of the
// sitemap. The depthScore gate was replaced the same night
// (a5702dd1) by an honest rendered-depth floor:
// staticDepthWords >= 150 true static unique words. Measured over
// the 1,811 pre-depth core: median 53, p90 62, max 88 (republic),
// so the indexable word set is currently 0 — this is the intended
// posture (confirmed 22 Dec 2026), not an overshoot: hub/utility
// pages stay indexable, every word page stays live,
// self-canonical, noindex, follow, out of sitemap, and a word
// re-enters automatically only when genuine enrichment (never
// padding, never a lowered floor) lifts its rendered depth to
// >= 150.
//
// Usage:
//   node scripts/generate-dictionary-thin-words.mjs          # regenerate + write
//   node scripts/generate-dictionary-thin-words.mjs --check  # exit 1 if the
//     committed file differs from a fresh regeneration (drift guard).
// Re-run after EVERY enrichment batch lands (synonyms / CEFR /
// Bn examples / word family / collocations / IPA) — the set only shrinks when the
// data does. Never hand-edit the generated file.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DICT = join(ROOT, 'src', 'lib', 'dictionary');
const OUT = join(ROOT, 'src', 'lib', 'dictionaryThinWords.ts');

function readJson(name) {
  try {
    return JSON.parse(readFileSync(join(DICT, name), 'utf8'));
  } catch {
    return null;
  }
}

function wordsWith(names) {
  const set = new Set();
  for (const name of names) {
    const rows = readJson(name);
    if (!rows) continue;
    for (const r of rows) {
      if (typeof r?.w === 'string') set.add(r.w.toLowerCase());
    }
  }
  return set;
}

export function computeThinWords() {
  const words = [];
  for (let i = 1; i <= 7; i += 1) {
    words.push(...readJson(`words-batch-${String(i).padStart(2, '0')}.json`));
  }
  const syn = wordsWith([
    'synonyms-batch-01.json',
    'synonyms-batch-02.json',
    'synonyms-batch-03.json',
    'synonyms-batch-04.json',
    'synonyms-batch-05.json',
    'synonyms-batch-06.json',
    'synonyms-batch-07.json',
    'synonyms-batch-08.json',
    'synonyms-batch-09.json',
    'synonyms-batch-10.json',
    'synonyms-batch-11.json',
    'synonyms-batch-12.json',
    'synonyms-batch-13.json',
    'synonyms-batch-14.json',
    'synonyms-batch-15.json',
    'synonyms-batch-16.json',
    'synonyms-batch-17.json',
    'synonyms-batch-18.json',
    'synonyms-batch-19.json',
    'synonyms-batch-20.json',
    'synonyms-batch-21.json',
    'synonyms-batch-22.json',
    'synonyms-batch-23.json',
    'synonyms-batch-24.json',
    'synonyms-batch-25.json',
    'synonyms-batch-26.json',
    'synonyms-batch-27.json',
    'synonyms-batch-28.json',
    'synonyms-batch-29.json',
    'synonyms-batch-30.json',
    'synonyms-batch-31.json',
    'synonyms-batch-32.json',
    'synonyms-batch-33.json',
    'synonyms-batch-34.json',
    'synonyms-batch-35.json',
    'synonyms-batch-36.json',
    'synonyms-batch-37.json',
    'synonyms-batch-38.json',
    'synonyms-batch-39.json',
    'synonyms-batch-40.json',
    'synonyms-batch-41.json',
    'synonyms-batch-42.json',
    'synonyms-batch-43.json',
    'synonyms-batch-44.json',
    'synonyms-batch-45.json',
    'synonyms-batch-46.json',
    'synonyms-batch-47.json',
    'synonyms-batch-48.json',
    'synonyms-batch-49.json',
    'synonyms-batch-50.json',
    'synonyms-batch-51.json',
    'synonyms-batch-52.json',
    'synonyms-batch-53.json',
    'synonyms-batch-54.json',
    'synonyms-batch-55.json',
    'synonyms-batch-56.json',
    'synonyms-batch-57.json',
    'synonyms-batch-58.json',
    'synonyms-batch-59.json',
    'synonyms-batch-60.json',
    'synonyms-batch-61.json',
    'synonyms-batch-62.json',
    'synonyms-batch-63.json',
    'synonyms-batch-64.json',
    'synonyms-batch-65.json',
    'synonyms-batch-66.json',
    'synonyms-batch-67.json',
    'synonyms-batch-68.json',
    'synonyms-batch-69.json',
    'synonyms-batch-70.json',
    'synonyms-batch-71.json',
    'synonyms-batch-72.json',
    'synonyms-batch-73.json',
    'synonyms-batch-74.json',
    'synonyms-batch-75.json',
    'synonyms-batch-76.json',
    'synonyms-batch-77.json',
    'synonyms-batch-78.json',
    'synonyms-batch-79.json',
    'synonyms-batch-80.json',
    'synonyms-batch-81.json',
    'synonyms-batch-82.json',
    'synonyms-batch-83.json',
    'synonyms-batch-84.json',
    'synonyms-batch-85.json',
    'synonyms-batch-86.json',
    'synonyms-batch-87.json',
    'synonyms-batch-88.json',
    'synonyms-batch-89.json',
    'synonyms-batch-90.json',
    'synonyms-batch-91.json',
    'synonyms-batch-92.json',
    'synonyms-batch-93.json',
    'synonyms-batch-94.json',
    'synonyms-batch-95.json',
    'synonyms-batch-96.json',
    'synonyms-batch-97.json',
    'synonyms-batch-98.json',
    'synonyms-batch-99.json',
    'synonyms-batch-100.json',
    'synonyms-batch-101.json',
    'synonyms-batch-102.json',
    'synonyms-batch-103.json',
    'synonyms-batch-104.json',
    'synonyms-batch-105.json',
    'synonyms-batch-106.json',
    'synonyms-batch-107.json',
    'synonyms-batch-108.json',
    'synonyms-batch-109.json',
    'synonyms-batch-110.json',
    'synonyms-batch-111.json',
    'synonyms-batch-112.json',
    'synonyms-batch-113.json',
    'synonyms-batch-114.json',
    'synonyms-batch-115.json',
    'synonyms-batch-116.json',
    'synonyms-batch-117.json',
    'synonyms-batch-118.json',
    'synonyms-batch-119.json',
    'synonyms-batch-120.json',
    'synonyms-batch-121.json',
    'synonyms-batch-122.json',
    'synonyms-batch-123.json',
    'synonyms-batch-124.json',
    'synonyms-batch-125.json',
    'synonyms-batch-126.json',
    'synonyms-batch-127.json',
    'synonyms-batch-128.json',
    'synonyms-batch-129.json',
    'synonyms-batch-130.json',
    'synonyms-batch-131.json',
    'synonyms-batch-132.json',
    'synonyms-batch-133.json',
    'synonyms-batch-134.json',
    'synonyms-batch-135.json',
    'synonyms-batch-136.json',
    'synonyms-batch-137.json',
    'synonyms-batch-138.json',
    'synonyms-batch-139.json',
    'synonyms-batch-140.json',
    'synonyms-batch-141.json',
    'synonyms-batch-142.json',
    'synonyms-batch-143.json',
    'synonyms-batch-144.json',
    'synonyms-batch-145.json', 'synonyms-batch-146.json', 'synonyms-batch-147.json', 'synonyms-batch-148.json', 'synonyms-batch-149.json', 'synonyms-batch-150.json', 'synonyms-batch-151.json', 'synonyms-batch-152.json', 'synonyms-batch-153.json', 'synonyms-batch-154.json', 'synonyms-batch-155.json', 'synonyms-batch-156.json', 'synonyms-batch-157.json', 'synonyms-batch-158.json', 'synonyms-batch-159.json', 'synonyms-batch-160.json',
  ]);
  // Effective synonyms/related content per word (last record wins,
  // batch 156 overlay) for the depth lock below.
  const synContent = new Set();
  const synEffective = new Map();
  {
    const effective = synEffective;
    for (let i = 1; i <= 160; i += 1) {
      const rows = readJson(`synonyms-batch-${String(i).padStart(2, '0')}.json`);
      if (!rows) continue;
      for (const r of rows) {
        if (typeof r?.w === 'string') effective.set(r.w.toLowerCase(), r);
      }
    }
    for (const [key, r] of effective) {
      if ((Array.isArray(r.synonyms) && r.synonyms.length > 0) ||
          (Array.isArray(r.related) && r.related.length > 0)) synContent.add(key);
    }
  }
  const cefrRows = [
    ...(readJson('cefr-batch-01.json') ?? []),
    ...(readJson('cefr-batch-02.json') ?? []),
    ...(readJson('cefr-batch-03.json') ?? []),
  ];
  const cefr = new Set(
    cefrRows.filter((r) => typeof r?.level === 'string').map((r) => r.w.toLowerCase()),
  );
  const bnEx = wordsWith(['bn-examples-batch-01.json', 'bn-examples-batch-02.json', 'bn-examples-batch-03.json', 'bn-examples-batch-04.json', 'bn-examples-batch-05.json', 'bn-examples-batch-06.json', 'bn-examples-batch-07.json', 'bn-examples-batch-08.json', 'bn-examples-batch-09.json', 'bn-examples-batch-10.json', 'bn-examples-batch-11.json', 'bn-examples-batch-12.json', 'bn-examples-batch-13.json', 'bn-examples-batch-14.json', 'bn-examples-batch-15.json', 'bn-examples-batch-16.json', 'bn-examples-batch-17.json', 'bn-examples-batch-18.json', 'bn-examples-batch-19.json', 'bn-examples-batch-20.json', 'bn-examples-batch-21.json', 'bn-examples-batch-22.json', 'bn-examples-batch-23.json', 'bn-examples-batch-24.json', 'bn-examples-batch-25.json', 'bn-examples-batch-26.json', 'bn-examples-batch-27.json', 'bn-examples-batch-28.json', 'bn-examples-batch-29.json', 'bn-examples-batch-30.json', 'bn-examples-batch-31.json', 'bn-examples-batch-32.json', 'bn-examples-batch-33.json', 'bn-examples-batch-34.json', 'bn-examples-batch-35.json', 'bn-examples-batch-36.json', 'bn-examples-batch-37.json', 'bn-examples-batch-38.json', 'bn-examples-batch-39.json', 'bn-examples-batch-40.json', 'bn-examples-batch-41.json', 'bn-examples-batch-42.json', 'bn-examples-batch-43.json', 'bn-examples-batch-44.json', 'bn-examples-batch-45.json', 'bn-examples-batch-46.json', 'bn-examples-batch-47.json', 'bn-examples-batch-48.json', 'bn-examples-batch-49.json', 'bn-examples-batch-50.json', 'bn-examples-batch-51.json', 'bn-examples-batch-52.json', 'bn-examples-batch-53.json', 'bn-examples-batch-54.json', 'bn-examples-batch-55.json', 'bn-examples-batch-56.json', 'bn-examples-batch-57.json', 'bn-examples-batch-58.json', 'bn-examples-batch-59.json', 'bn-examples-batch-60.json', 'bn-examples-batch-61.json', 'bn-examples-batch-62.json', 'bn-examples-batch-63.json', 'bn-examples-batch-64.json', 'bn-examples-batch-65.json', 'bn-examples-batch-66.json', 'bn-examples-batch-67.json', 'bn-examples-batch-68.json', 'bn-examples-batch-69.json', 'bn-examples-batch-70.json', 'bn-examples-batch-71.json', 'bn-examples-batch-72.json', 'bn-examples-batch-73.json', 'bn-examples-batch-74.json', 'bn-examples-batch-75.json', 'bn-examples-batch-76.json', 'bn-examples-batch-77.json', 'bn-examples-batch-78.json', 'bn-examples-batch-79.json', 'bn-examples-batch-80.json', 'bn-examples-batch-81.json', 'bn-examples-batch-82.json', 'bn-examples-batch-83.json', 'bn-examples-batch-84.json', 'bn-examples-batch-85.json', 'bn-examples-batch-86.json', 'bn-examples-batch-87.json', 'bn-examples-batch-88.json', 'bn-examples-batch-89.json', 'bn-examples-batch-90.json', 'bn-examples-batch-91.json', 'bn-examples-batch-92.json', 'bn-examples-batch-93.json', 'bn-examples-batch-94.json', 'bn-examples-batch-95.json', 'bn-examples-batch-96.json', 'bn-examples-batch-97.json', 'bn-examples-batch-98.json', 'bn-examples-batch-99.json', 'bn-examples-batch-100.json', 'bn-examples-batch-101.json', 'bn-examples-batch-102.json', 'bn-examples-batch-103.json', 'bn-examples-batch-104.json', 'bn-examples-batch-105.json', 'bn-examples-batch-106.json', 'bn-examples-batch-107.json', 'bn-examples-batch-108.json', 'bn-examples-batch-109.json', 'bn-examples-batch-110.json', 'bn-examples-batch-111.json', 'bn-examples-batch-112.json', 'bn-examples-batch-113.json', 'bn-examples-batch-114.json', 'bn-examples-batch-115.json', 'bn-examples-batch-116.json', 'bn-examples-batch-117.json', 'bn-examples-batch-118.json', 'bn-examples-batch-119.json', 'bn-examples-batch-120.json', 'bn-examples-batch-121.json', 'bn-examples-batch-122.json', 'bn-examples-batch-123.json', 'bn-examples-batch-124.json', 'bn-examples-batch-125.json', 'bn-examples-batch-126.json', 'bn-examples-batch-127.json', 'bn-examples-batch-128.json', 'bn-examples-batch-129.json', 'bn-examples-batch-130.json', 'bn-examples-batch-131.json', 'bn-examples-batch-132.json', 'bn-examples-batch-133.json', 'bn-examples-batch-134.json', 'bn-examples-batch-135.json', 'bn-examples-batch-136.json', 'bn-examples-batch-137.json', 'bn-examples-batch-138.json', 'bn-examples-batch-139.json', 'bn-examples-batch-140.json', 'bn-examples-batch-141.json', 'bn-examples-batch-142.json', 'bn-examples-batch-143.json', 'bn-examples-batch-144.json', 'bn-examples-batch-145.json', 'bn-examples-batch-146.json', 'bn-examples-batch-147.json', 'bn-examples-batch-148.json', 'bn-examples-batch-149.json', 'bn-examples-batch-150.json', 'bn-examples-batch-151.json', 'bn-examples-batch-152.json', 'bn-examples-batch-153.json', 'bn-examples-batch-154.json', 'bn-examples-batch-155.json', 'bn-examples-batch-156.json', 'bn-examples-batch-157.json', 'bn-examples-batch-158.json', 'bn-examples-batch-159.json', 'bn-examples-batch-160.json', 'bn-examples-batch-161.json', 'bn-examples-batch-162.json', 'bn-examples-batch-163.json', 'bn-examples-batch-164.json', 'bn-examples-batch-165.json', 'bn-examples-batch-166.json', 'bn-examples-batch-167.json', 'bn-examples-batch-168.json', 'bn-examples-batch-169.json', 'bn-examples-batch-170.json', 'bn-examples-batch-171.json', 'bn-examples-batch-172.json', 'bn-examples-batch-173.json', 'bn-examples-batch-174.json', 'bn-examples-batch-175.json', 'bn-examples-batch-176.json', 'bn-examples-batch-177.json', 'bn-examples-batch-178.json', 'bn-examples-batch-179.json', 'bn-examples-batch-180.json', 'bn-examples-batch-181.json', 'bn-examples-batch-182.json', 'bn-examples-batch-183.json', 'bn-examples-batch-184.json', 'bn-examples-batch-185.json', 'bn-examples-batch-186.json', 'bn-examples-batch-187.json', 'bn-examples-batch-188.json', 'bn-examples-batch-189.json', 'bn-examples-batch-190.json', 'bn-examples-batch-191.json', 'bn-examples-batch-192.json', 'bn-examples-batch-193.json', 'bn-examples-batch-194.json', 'bn-examples-batch-195.json', 'bn-examples-batch-196.json', 'bn-examples-batch-197.json', 'bn-examples-batch-198.json', 'bn-examples-batch-199.json', 'bn-examples-batch-200.json', 'bn-examples-batch-201.json', 'bn-examples-batch-202.json', 'bn-examples-batch-203.json', 'bn-examples-batch-204.json', 'bn-examples-batch-205.json', 'bn-examples-batch-206.json', 'bn-examples-batch-207.json', 'bn-examples-batch-208.json', 'bn-examples-batch-209.json', 'bn-examples-batch-210.json', 'bn-examples-batch-211.json', 'bn-examples-batch-212.json', 'bn-examples-batch-213.json', 'bn-examples-batch-214.json', 'bn-examples-batch-215.json', 'bn-examples-batch-216.json', 'bn-examples-batch-217.json', 'bn-examples-batch-218.json', 'bn-examples-batch-219.json', 'bn-examples-batch-220.json', 'bn-examples-batch-221.json', 'bn-examples-batch-222.json', 'bn-examples-batch-223.json', 'bn-examples-batch-224.json', 'bn-examples-batch-225.json', 'bn-examples-batch-226.json', 'bn-examples-batch-227.json', 'bn-examples-batch-228.json', 'bn-examples-batch-229.json', 'bn-examples-batch-230.json', 'bn-examples-batch-231.json', 'bn-examples-batch-232.json', 'bn-examples-batch-233.json', 'bn-examples-batch-234.json', 'bn-examples-batch-235.json', 'bn-examples-batch-236.json', 'bn-examples-batch-237.json', 'bn-examples-batch-238.json', 'bn-examples-batch-239.json', 'bn-examples-batch-240.json', 'bn-examples-batch-241.json', 'bn-examples-batch-242.json', 'bn-examples-batch-243.json', 'bn-examples-batch-244.json', 'bn-examples-batch-245.json', 'bn-examples-batch-246.json', 'bn-examples-batch-247.json', 'bn-examples-batch-248.json', 'bn-examples-batch-249.json', 'bn-examples-batch-250.json', 'bn-examples-batch-251.json', 'bn-examples-batch-252.json', 'bn-examples-batch-253.json', 'bn-examples-batch-254.json']);
  const fam = wordsWith([
    'word-family-batch-01.json',
    'word-family-batch-02.json',
    'word-family-batch-03.json',
    'word-family-batch-04.json',
  ]);
  const col = wordsWith(['collocations-batch-01.json', 'collocations-batch-02.json', 'collocations-batch-03.json', 'collocations-batch-04.json', 'collocations-batch-05.json', 'collocations-batch-06.json', 'collocations-batch-07.json', 'collocations-batch-08.json', 'collocations-batch-09.json', 'collocations-batch-10.json', 'collocations-batch-11.json', 'collocations-batch-12.json', 'collocations-batch-13.json', 'collocations-batch-14.json', 'collocations-batch-15.json', 'collocations-batch-16.json', 'collocations-batch-17.json', 'collocations-batch-18.json', 'collocations-batch-19.json', 'collocations-batch-20.json', 'collocations-batch-21.json', 'collocations-batch-22.json', 'collocations-batch-23.json', 'collocations-batch-24.json', 'collocations-batch-25.json', 'collocations-batch-26.json', 'collocations-batch-27.json', 'collocations-batch-28.json', 'collocations-batch-29.json', 'collocations-batch-30.json', 'collocations-batch-31.json', 'collocations-batch-32.json', 'collocations-batch-33.json', 'collocations-batch-34.json', 'collocations-batch-35.json', 'collocations-batch-36.json', 'collocations-batch-37.json', 'collocations-batch-38.json', 'collocations-batch-39.json', 'collocations-batch-40.json', 'collocations-batch-41.json', 'collocations-batch-42.json', 'collocations-batch-43.json', 'collocations-batch-44.json', 'collocations-batch-45.json', 'collocations-batch-46.json', 'collocations-batch-47.json', 'collocations-batch-48.json', 'collocations-batch-49.json', 'collocations-batch-50.json', 'collocations-batch-51.json', 'collocations-batch-52.json', 'collocations-batch-53.json', 'collocations-batch-54.json', 'collocations-batch-55.json', 'collocations-batch-56.json', 'collocations-batch-57.json', 'collocations-batch-58.json', 'collocations-batch-59.json', 'collocations-batch-60.json', 'collocations-batch-61.json', 'collocations-batch-62.json', 'collocations-batch-63.json', 'collocations-batch-64.json', 'collocations-batch-65.json', 'collocations-batch-66.json', 'collocations-batch-67.json', 'collocations-batch-68.json', 'collocations-batch-69.json', 'collocations-batch-70.json', 'collocations-batch-71.json', 'collocations-batch-72.json', 'collocations-batch-73.json', 'collocations-batch-74.json', 'collocations-batch-75.json', 'collocations-batch-76.json', 'collocations-batch-77.json', 'collocations-batch-78.json', 'collocations-batch-79.json', 'collocations-batch-80.json', 'collocations-batch-81.json', 'collocations-batch-82.json', 'collocations-batch-83.json', 'collocations-batch-84.json', 'collocations-batch-85.json', 'collocations-batch-86.json', 'collocations-batch-87.json', 'collocations-batch-88.json', 'collocations-batch-89.json', 'collocations-batch-90.json', 'collocations-batch-91.json', 'collocations-batch-92.json', 'collocations-batch-93.json', 'collocations-batch-94.json', 'collocations-batch-95.json', 'collocations-batch-96.json', 'collocations-batch-97.json', 'collocations-batch-98.json', 'collocations-batch-99.json', 'collocations-batch-100.json', 'collocations-batch-101.json', 'collocations-batch-102.json', 'collocations-batch-103.json', 'collocations-batch-104.json']);

  // Stage A enrichment overlay (enrichment-batch-*.json, batches
  // 01–53 = all 1,811 core words at 21 Dec 2026). Loaded by pattern
  // so a future batch is picked up without a list edit here; first
  // record per word wins (same rule as the client/prerender loaders).
  const stageA = new Map();
  for (const file of readdirSync(DICT).filter((f) => f.startsWith('enrichment-batch-') && f.endsWith('.json')).sort()) {
    for (const r of JSON.parse(readFileSync(join(DICT, file), 'utf8'))) {
      const key = String(r?.w ?? '').toLowerCase();
      if (key && !stageA.has(key)) stageA.set(key, r);
    }
  }
  const hasStageA = (key) => {
    const r = stageA.get(key);
    return (
      typeof r?.ex2 === 'string' && r.ex2.trim().split(/\s+/).filter(Boolean).length >= 5 &&
      typeof r?.ex2Bn === 'string' && /[ঀ-৿]/.test(r.ex2Bn) &&
      typeof r?.usageBn === 'string' && /[ঀ-৿]/.test(r.usageBn) && r.usageBn.length > 20
    );
  };
  const recordMap = (prefix) => {
    const map = new Map();
    for (const file of readdirSync(DICT)
      .filter((f) => f.startsWith(prefix) && f.endsWith('.json'))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))) {
      for (const r of JSON.parse(readFileSync(join(DICT, file), 'utf8'))) {
        const key = String(r?.w ?? '').toLowerCase();
        if (key && !map.has(key)) map.set(key, r);
      }
    }
    return map;
  };
  const bnExRec = recordMap('bn-examples-batch-');
  const famRec = recordMap('word-family-batch-');
  const colRec = recordMap('collocations-batch-');
  const senseOf = new Map(words.map((w) => [
    w.w.toLowerCase(),
    String(w.bn ?? '').split(/[;,]/)[0].trim(),
  ]));
  // True rendered depth: unique words the static body actually
  // carries (labels/nav/chrome excluded). Floor 150; retained-346
  // median was 62, max 88 (21 Dec 2026, lane 4).
  const staticDepthWords = (w, key) => {
    const wc = (x) => String(x ?? '').trim().split(/\s+/).filter(Boolean).length;
    const e = stageA.get(key) ?? {};
    const synRec = synEffective.get(key) ?? {};
    let total = wc(w.bn) + wc(w.def) + wc(w.ex) +
      wc(bnExRec.get(key)?.bn) + wc(e.ex2) + wc(e.ex2Bn) + wc(e.usageBn);
    for (const list of [synRec.synonyms, synRec.antonyms, synRec.related]) {
      for (const x of (list ?? []).slice(0, 6)) {
        total += wc(x) + wc(senseOf.get(String(x).toLowerCase()));
      }
    }
    total += (famRec.get(key)?.forms ?? []).slice(0, 6)
      .reduce((n, x) => n + wc(x), 0);
    total += (colRec.get(key)?.collocations ?? []).slice(0, 6)
      .reduce((n, x) => n + wc(x), 0);
    return total;
  };
  const thin = [];
  const complete = [];
  const indexable = [];
  const defCounts = new Map();
  for (const w of words) {
    const d = String(w.def ?? '').trim().toLowerCase();
    defCounts.set(d, (defCounts.get(d) ?? 0) + 1);
  }
  const wordCount = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;
  const byMissing = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  for (const w of words) {
    let present = 0;
    if (typeof w.ipa === 'string' && w.ipa.trim() !== '') present += 1;
    const key = w.w.toLowerCase();
    if (syn.has(key)) present += 1;
    if (cefr.has(key)) present += 1;
    if (bnEx.has(key)) present += 1;
    if (fam.has(key)) present += 1;
    if (col.has(key)) present += 1;
    const missing = 6 - present;
    byMissing[missing] += 1;
    // Slugs are lowercase (dictionarySlug) — store lowercase keys.
    if (present <= 3) thin.push(w.w.toLowerCase());
    else complete.push(w.w.toLowerCase());
    if (
      present >= 4 &&
      cefr.has(key) &&
      bnEx.has(key) &&
      syn.has(key) &&
      // Depth lock (21 Dec 2026): synonyms or curated related
      // words must actually be present, not just a record shell.
      synContent.has(key) &&
      typeof w.ipa === 'string' && w.ipa.trim() !== '' &&
      // Owner Stage A quality gate (20 Dec 2026): Bengali meaning in
      // Bengali script + part of speech are mandatory for indexation.
      typeof w.bn === 'string' && /[ঀ-৿]/.test(w.bn) &&
      typeof w.pos === 'string' && w.pos.trim() !== '' &&
      wordCount(w.def) >= 6 &&
      wordCount(w.ex) >= 4 &&
      defCounts.get(String(w.def ?? '').trim().toLowerCase()) === 1 &&
      // Stage A gate lock (21 Dec 2026): second original example +
      // Bangla translation + Bangla usage note are mandatory for
      // indexation now that coverage is 1,811/1,811 (zero shrink).
      hasStageA(key) &&
      // Honest rendered-depth floor 21 Dec 2026 night (see header).
      staticDepthWords(w, key) >= 150
    ) indexable.push(w.w.toLowerCase());
  }
  thin.sort();
  complete.sort();
  indexable.sort();
  return {
    words: words.length,
    thin,
    complete,
    indexable,
    byMissing,
    coverage: {
      ipa: words.filter((w) => typeof w.ipa === 'string' && w.ipa.trim() !== '').length,
      synonyms: syn.size,
      cefr: cefr.size,
      bnExamples: bnEx.size,
      wordFamily: fam.size,
      collocations: col.size,
    },
  };
}

function render(result) {
  const today = new Date().toISOString().slice(0, 10);
  const entries = result.thin.map((w) => '  ' + JSON.stringify(w) + ',').join('\n');
  const c = result.coverage;
  const headerLines = [
    '// GENERATED by scripts/generate-dictionary-thin-words.mjs — do not hand-edit.',
    '// Regenerate after every dictionary enrichment batch lands.',
    '// Generated ' +
      today +
      ': ' +
      result.thin.length +
      ' thin of ' +
      result.words +
      ' words (present <= 3 of 6 fields: IPA / synonyms / CEFR / Bangla example / word family / collocations).',
    '// Coverage at generation: IPA ' +
      c.ipa +
      ', synonyms ' +
      c.synonyms +
      ', CEFR ' +
      c.cefr +
      ', Bangla examples ' +
      c.bnExamples +
      ', word family ' +
      c.wordFamily +
      ', collocations ' +
      c.collocations +
      '.',
    '// By missing-count: ' + JSON.stringify(result.byMissing) + '.',
    '// Indexable core (19 Dec 2026 cut): ' + result.indexable.length + ' words; all other words noindex, follow + out of sitemap, pages stay live.',
  ];
  return (
    headerLines.join('\n') +
    '\n' +
    '/** Dictionary words that are thin (present <= 3 of the 6 enrichment fields, v2). */\n' +
    'export const THIN_DICTIONARY_WORDS: ReadonlySet<string> = new Set([\n' +
    entries +
    '\n]);\n\n' +
    '/** How many dictionary words are thin (pinned by seo.test.ts — update per batch). */\n' +
    'export const THIN_DICTIONARY_WORD_COUNT = ' +
    result.thin.length +
    ';\n\n' +
    '/** Complete words (present >= 4 of 6 fields, v2) — gates DefinedTerm schema in seo.ts\n' +
    ' *  so only real, indexable word pages emit it (12 Dec 2026 SEO order). */\n' +
    'export const COMPLETE_DICTIONARY_WORDS: ReadonlySet<string> = new Set([\n' +
    result.complete.map((w) => '  ' + JSON.stringify(w) + ',').join('\n') +
    '\n]);\n\n' +
    '/** Strong core words that stay indexable + in the sitemap (owner cut, 19 Dec 2026:\n' +
    ' *  complete + CEFR + Bangla example + synonyms + IPA + definition >= 6 words +\n' +
    ' *  example >= 4 words + unique definition + Stage A second example/Bangla\n' +
    ' *  translation/usage note, gate-locked 21 Dec 2026 at 1,811/1,811 coverage).\n' +
    ' *  Every other word page stays live\n' +
    ' *  with its own self-canonical and robots noindex, follow. */\n' +
    'export const INDEXABLE_DICTIONARY_WORDS: ReadonlySet<string> = new Set([\n' +
    result.indexable.map((w) => '  ' + JSON.stringify(w) + ',').join('\n') +
    '\n]);\n\n' +
    '/** How many dictionary words are in the indexable core. */\n' +
    'export const INDEXABLE_DICTIONARY_WORD_COUNT = ' +
    result.indexable.length +
    ';\n'
  );
}

const check = process.argv.includes('--check');
const result = computeThinWords();
const text = render(result);
if (check) {
  const current = readFileSync(OUT, 'utf8');
  // The generated header carries the generation date; exclude it from
  // the drift comparison or --check fails every new day (19 Dec 2026).
  const stripDate = (t) => t.replace(/^\/\/ Generated \d{4}-\d{2}-\d{2}:/m, '// Generated <date>:');
  if (stripDate(current) !== stripDate(text)) {
    console.error(
      'dictionaryThinWords.ts is stale: regenerated set has ' +
        result.thin.length +
        ' thin words; run node scripts/generate-dictionary-thin-words.mjs to refresh it.',
    );
    process.exit(1);
  }
  console.log('dictionaryThinWords.ts is in sync (' + result.thin.length + ' thin words).');
} else {
  writeFileSync(OUT, text);
  console.log(
    'wrote ' +
      OUT +
      ': ' +
      result.thin.length +
      ' thin of ' +
      result.words +
      ' words (by missing-count ' +
      JSON.stringify(result.byMissing) +
      ').',
  );
}
