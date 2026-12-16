#!/usr/bin/env node
// Eduvelto — homepage slim data generator (12 Dec 2026, perf split).
// HomePage is eager (prerendered) but only shows the latest 4 news
// headlines and merges the latest 6 guides into Latest Updates.
// Importing lib/news.ts (168 KB) + lib/publicGuideMeta.ts (137 KB)
// put both in the entry bundle for those few rows. This derives
// src/lib/homeSlim.ts with ONLY those rows/fields; full data stays
// in the lazy news/guide routes. homeSlim.test.ts fails on drift.
// Usage: node scripts/generate-home-slim.mjs [--check]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');
const sq = (v) => `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;

const tmp = mkdtempSync(join(tmpdir(), 'home-slim-'));
try {
  const entry = join(tmp, 'entry.ts');
  writeFileSync(entry,
    `export { newsSorted } from ${JSON.stringify(join(repoRoot, 'src/lib/news.ts'))};\n` +
    `export { PUBLIC_GUIDE_META } from ${JSON.stringify(join(repoRoot, 'src/lib/publicGuideMeta.ts'))};\n` +
    `export { jobCategoryGroups } from ${JSON.stringify(join(repoRoot, 'src/lib/jobProfile.ts'))};\n` +
    `export { GAMES } from ${JSON.stringify(join(repoRoot, 'src/lib/games.ts'))};\n` +
    `export { STORE_BDT } from ${JSON.stringify(join(repoRoot, 'src/lib/storePrices.ts'))};\n` +
    `export { storeLandingPathById } from ${JSON.stringify(join(repoRoot, 'src/lib/storeLandingMeta.ts'))};\n`);
  const bundle = join(tmp, 'bundle.mjs');
  execFileSync(join(repoRoot, 'node_modules/.bin/esbuild'),
    [entry, '--bundle', '--format=esm', `--outfile=${bundle}`, '--log-level=error'],
    { stdio: 'inherit' });
  const { newsSorted, PUBLIC_GUIDE_META, jobCategoryGroups, GAMES, STORE_BDT, storeLandingPathById } = await import(bundle);
  const news = newsSorted().slice(0, 4);
  const guides = PUBLIC_GUIDE_META
    .filter((g) => g.updatedAt && !Number.isNaN(Date.parse(g.updatedAt)))
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, 6);
  if (news.length !== 4 || guides.length !== 6) throw new Error('unexpected slim row counts — refusing to emit');

  const jobGroups = jobCategoryGroups().map((g) => ({
    category: { slug: g.category.slug, bn: g.category.bn, en: g.category.en },
    exams: g.exams.map((d) => ({ slug: d.slug, bn: d.bn, en: d.en, orgBn: d.orgBn, orgEn: d.orgEn, stepsBn: d.stepsBn, stepsEn: d.stepsEn, accent: d.accent })),
  }));
  const homeGames = GAMES.filter((g) => ['wordle', 'math-duel', 'sudoku', 'map-pin'].includes(g.id))
    .map((g) => ({ id: g.id, path: g.path, icon: g.icon, nameBn: g.nameBn, nameEn: g.nameEn, descBn: g.descBn, descEn: g.descEn }));
  const homeStore = Object.fromEntries(['p34', 'p32', 'p33'].map((id) => [id, { path: storeLandingPathById(id), price: STORE_BDT[id] }]));
  if (homeGames.length !== 4 || jobGroups.length === 0) throw new Error('unexpected slim job/game counts — refusing to emit');

  const content = `// Eduvelto — homepage SLIM data (GENERATED — DO NOT EDIT).
// Derived by scripts/generate-home-slim.mjs from lib/news.ts +
// lib/publicGuideMeta.ts — re-run after news/guide updates.
// HomePage (eager/prerendered) shows only these rows; the full
// 168 KB + 137 KB data files load with the lazy news/guide routes,
// keeping them out of the entry bundle. homeSlim.test.ts guards drift.
import type { PublicGuideCategory } from './publicGuideMeta';

export interface HomeNewsItem {
  slug: string;
  categoryBn: string;
  categoryEn: string;
  date: string;
  headlineBn: string;
  headlineEn: string;
  summaryBn: string;
  summaryEn: string;
}

/** Latest 4 news stories, newest first (homepage News section). */
export const HOME_NEWS: HomeNewsItem[] = [
${news.map((n) => `  { slug: ${sq(n.slug)}, categoryBn: ${sq(n.categoryBn)}, categoryEn: ${sq(n.categoryEn)}, date: ${sq(n.date)}, headlineBn: ${sq(n.headlineBn)}, headlineEn: ${sq(n.headlineEn)}, summaryBn: ${sq(n.summaryBn)}, summaryEn: ${sq(n.summaryEn)} },`).join('\n')}
];

export interface HomeGuideItem {
  slug: string;
  path: string;
  titleBn: string;
  titleEn: string;
  category?: PublicGuideCategory;
  updatedAt: string;
}

/** Latest 6 guides by updatedAt (homepage Latest Updates merge). */
export const HOME_GUIDES: HomeGuideItem[] = [
${guides.map((g) => `  { slug: ${sq(g.slug)}, path: ${sq(g.path)}, titleBn: ${sq(g.titleBn)}, titleEn: ${sq(g.titleEn)},${g.category ? ` category: ${sq(g.category)},` : ''} updatedAt: ${sq(g.updatedAt)} },`).join('\n')}
];

export interface HomeJobCard {
  slug: string; bn: string; en: string; orgBn: string; orgEn: string;
  stepsBn: string; stepsEn: string; accent: string;
  fullBn?: string; fullEn?: string;
}
export interface HomeJobGroup {
  category: { slug: string; bn: string; en: string };
  exams: HomeJobCard[];
}
/** Slim job category groups for the homepage Jobs tab (full job
 *  catalogue stays in the lazy /jobs routes). */
export const HOME_JOB_GROUPS: HomeJobGroup[] = ${JSON.stringify(jobGroups, null, 2)};

export interface HomeGame {
  id: string; path: string; icon: string;
  nameBn: string; nameEn: string; descBn: string; descEn: string;
}
/** The 4 homepage brain games (full registry stays on /games). */
export const HOME_GAMES: HomeGame[] = ${JSON.stringify(homeGames, null, 2)};

/** Homepage store cards: landing path + price for p34/p32/p33. */
export const HOME_STORE: Record<string, { path: string; price: number }> = ${JSON.stringify(homeStore, null, 2)};
`;
  const outPath = join(repoRoot, 'src/lib/homeSlim.ts');
  const existing = existsSync(outPath) ? readFileSync(outPath, 'utf8') : null;
  if (existing === content) console.log('  unchanged: src/lib/homeSlim.ts');
  else if (checkOnly) { console.log('  WOULD CHANGE: src/lib/homeSlim.ts'); process.exitCode = 1; }
  else { writeFileSync(outPath, content, 'utf8'); console.log('  wrote: src/lib/homeSlim.ts'); }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
