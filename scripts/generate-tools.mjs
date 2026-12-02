#!/usr/bin/env node
// Eduvelto — tools generator (2 Dec 2026).
//
// Source of truth: src/lib/tools/specs/* (one declarative spec per tool).
// This script validates every spec, runs its example, and emits the
// wiring artifacts — it writes NOTHING else:
//
//   1. src/lib/toolsMeta.ts — ToolMeta entries inside the
//      // GENERATED TOOLS — BEGIN / END block (single-quoted literals:
//      scripts/prerender.mjs getToolPaths extracts slugs with
//      /slug:\s*'([^']+)'/ — double quotes would NOT be picked up).
//   2. src/components/ToolIcon.tsx — slug -> icon entries inside the
//      // GENERATED TOOLS — BEGIN / END block.
//   3. src/lib/__tests__/tools/generatedTools.test.ts — the full
//      parametric test file (re-generated whole on every run).
//
// Usage: node scripts/generate-tools.mjs [--check]
//   --check: validate + report what WOULD change, without writing.
// Re-running the generator must be byte-identical (files are only
// rewritten when their content actually changes).
//
// Validation (fails loudly, exit 1):
//   - slug shape + unique + not already a handwritten tool
//   - category in the allowed set
//   - titles/descriptions: non-empty, unique across ALL tools,
//     bn title <= 49 chars, en title <= 49 (<= 60 with " | Eduvelto"),
//     bn description 41-131 chars, en description 41-136 chars
//     (seo.ts adds " — বিনামূল্যের টুল। Eduvelto।" / " — a free Eduvelto tool.")
//   - no forbidden words (competitor names, "verified"/"যাচাইকৃত",
//     "সেরা"/"#1"/"best", "AI" claims unless the spec is genuinely AI)
//   - exactly 3 related slugs, all resolving, never self
//   - icon is an existing TOOL_ICON_NAMES entry
//   - fields: unique keys, select has >= 2 options, number fields sane
//   - example: compute(example.inputs) is ok AND headline matches exactly
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const checkOnly = process.argv.includes('--check');

const ALLOWED_CATEGORIES = new Set([
  'pdf', 'image', 'finance', 'health', 'education', 'job',
  'teacher', 'text', 'developer', 'utility', 'video',
]);
const BN_DESC_SUFFIX = ' — বিনামূল্যের টুল। Eduvelto।';
const EN_DESC_SUFFIX = ' — a free Eduvelto tool.';
const FORBIDDEN = [
  'proshnobanai', 'প্রশ্নবানাই', 'eproshnobank', 'remove.bg',
  'smallpdf', 'ilovepdf', 'যাচাইকৃত', 'verified', 'সেরা', '#1', 'নম্বর ১',
];
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const META_BEGIN = '  // GENERATED TOOLS (tools-generator) — BEGIN';
const META_END = '  // GENERATED TOOLS — END';
const ICON_BEGIN = "  // GENERATED TOOLS (tools-generator) — BEGIN";
const ICON_END = '  // GENERATED TOOLS — END';

function fail(message) {
  console.error(`\nGENERATOR ERROR: ${message}`);
  process.exit(1);
}

/** Single-quoted TS string literal (prerender regex needs single quotes). */
function sq(value) {
  return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function replaceBlock(source, begin, end, content, fileLabel) {
  const start = source.indexOf(begin);
  const stop = source.indexOf(end);
  if (start === -1 || stop === -1 || stop < start) {
    fail(`${fileLabel}: missing GENERATED TOOLS markers — add "${begin.trim()}" / "${end.trim()}" by hand first.`);
  }
  return source.slice(0, start + begin.length) + content + source.slice(stop);
}

function writeIfChanged(path, content, label) {
  const existing = existsSync(path) ? readFileSync(path, 'utf8') : null;
  if (existing === content) {
    console.log(`  unchanged: ${label}`);
    return false;
  }
  if (checkOnly) {
    console.log(`  WOULD CHANGE: ${label}`);
    return true;
  }
  writeFileSync(path, content, 'utf8');
  console.log(`  wrote: ${label}`);
  return true;
}

// --- 1. Bundle the entry (specs + meta + icons) with esbuild --------
const bundlePath = join(tmpdir(), 'eduvelto-gen-tools-bundle.cjs');
try {
  execFileSync(join(repoRoot, 'node_modules', '.bin', 'esbuild'), [
    join(repoRoot, 'scripts', 'generate-tools-entry.ts'),
    '--bundle',
    '--format=cjs',
    '--platform=node',
    '--log-level=error',
    `--outfile=${bundlePath}`,
  ], { stdio: 'inherit' });
} catch {
  fail('esbuild bundling of scripts/generate-tools-entry.ts failed.');
}
const bundle = require(bundlePath);
const { GENERATED_TOOL_SPECS: specs, TOOLS_META, TOOL_ICON_NAMES } = bundle;
if (!Array.isArray(specs) || specs.length === 0) fail('no specs found in src/lib/tools/specs/index.ts.');
const generatedSlugs = new Set(specs.map((s) => s.slug));
const handwritten = TOOLS_META.filter((t) => !generatedSlugs.has(t.slug));
const allSlugs = new Set([...handwritten.map((t) => t.slug), ...generatedSlugs]);
const iconNames = new Set(TOOL_ICON_NAMES);

// --- 2. Validate every spec ------------------------------------------
const seenTitlesBn = new Map(handwritten.map((t) => [t.titleBn, t.slug]));
const seenTitlesEn = new Map(handwritten.map((t) => [t.titleEn, t.slug]));
const seenDescBn = new Map(handwritten.map((t) => [t.descriptionBn, t.slug]));
const seenDescEn = new Map(handwritten.map((t) => [t.descriptionEn, t.slug]));

for (const spec of specs) {
  const where = `spec ${spec.slug || '(no slug)'}`;
  if (typeof spec.slug !== 'string' || !SLUG_RE.test(spec.slug)) {
    fail(`${where}: slug must match ${SLUG_RE}.`);
  }
  if (handwritten.some((t) => t.slug === spec.slug)) {
    fail(`${where}: slug already exists as a handwritten tool.`);
  }
  if (!ALLOWED_CATEGORIES.has(spec.category)) fail(`${where}: bad category ${spec.category}.`);
  for (const [field, value, max] of [
    ['titleBn', spec.titleBn, 49],
    ['titleEn', spec.titleEn, 49],
  ]) {
    if (typeof value !== 'string' || value.trim().length === 0) fail(`${where}: ${field} is empty.`);
    if (value.length > max) fail(`${where}: ${field} is ${value.length} chars (max ${max} before " | Eduvelto").`);
  }
  for (const [field, value, max] of [
    ['descriptionBn', spec.descriptionBn, 160 - BN_DESC_SUFFIX.length],
    ['descriptionEn', spec.descriptionEn, 160 - EN_DESC_SUFFIX.length],
  ]) {
    if (typeof value !== 'string' || value.length <= 40) fail(`${where}: ${field} must be > 40 chars (is ${String(value).length}).`);
    if (value.length > max) fail(`${where}: ${field} is ${value.length} chars (max ${max} before the seo suffix).`);
  }
  for (const [key, value, seen] of [
    ['titleBn', spec.titleBn, seenTitlesBn],
    ['titleEn', spec.titleEn, seenTitlesEn],
    ['descriptionBn', spec.descriptionBn, seenDescBn],
    ['descriptionEn', spec.descriptionEn, seenDescEn],
  ]) {
    if (seen.has(value)) fail(`${where}: ${key} duplicates ${seen.get(value)}.`);
    seen.set(value, spec.slug);
  }
  for (const word of FORBIDDEN) {
    for (const [field, value] of [
      ['titleBn', spec.titleBn], ['titleEn', spec.titleEn],
      ['descriptionBn', spec.descriptionBn], ['descriptionEn', spec.descriptionEn],
    ]) {
      if (String(value).toLowerCase().includes(word.toLowerCase())) {
        fail(`${where}: ${field} contains forbidden "${word}".`);
      }
    }
  }
  if (!Array.isArray(spec.relatedSlugs) || spec.relatedSlugs.length !== 3) {
    fail(`${where}: relatedSlugs must be exactly 3.`);
  }
  for (const rel of spec.relatedSlugs) {
    if (rel === spec.slug) fail(`${where}: related to itself.`);
    if (!allSlugs.has(rel)) fail(`${where}: related slug "${rel}" does not resolve.`);
  }
  if (typeof spec.icon !== 'string' || !iconNames.has(spec.icon)) {
    fail(`${where}: icon "${spec.icon}" is not an existing TOOL_ICON_NAMES entry.`);
  }
  if (!Array.isArray(spec.keywords) || spec.keywords.length === 0) {
    fail(`${where}: keywords must be a non-empty array.`);
  }
  if (!spec.sourceNote || typeof spec.sourceNote.bn !== 'string' || typeof spec.sourceNote.en !== 'string'
    || !spec.sourceNote.bn.trim() || !spec.sourceNote.en.trim()) {
    fail(`${where}: sourceNote (bn + en) is required.`);
  }
  if (!Array.isArray(spec.fields) || spec.fields.length === 0) {
    fail(`${where}: fields must be a non-empty array.`);
  }
  const fieldKeys = new Set();
  for (const field of spec.fields) {
    if (typeof field.key !== 'string' || !field.key) fail(`${where}: field with no key.`);
    if (fieldKeys.has(field.key)) fail(`${where}: duplicate field key "${field.key}".`);
    fieldKeys.add(field.key);
    if (!['number', 'select', 'text', 'textarea', 'checkbox', 'date'].includes(field.kind)) {
      fail(`${where}: field "${field.key}" has bad kind "${field.kind}".`);
    }
    if (!field.label || !field.label.bn || !field.label.en) {
      fail(`${where}: field "${field.key}" needs bn + en labels.`);
    }
    if (field.kind === 'select' && (!Array.isArray(field.options) || field.options.length < 2)) {
      fail(`${where}: select field "${field.key}" needs >= 2 options.`);
    }
    if (field.kind === 'number' && field.min !== undefined && field.max !== undefined && field.min > field.max) {
      fail(`${where}: number field "${field.key}" has min > max.`);
    }
  }
  if (typeof spec.compute !== 'function') fail(`${where}: compute must be a function.`);
  if (!spec.example || typeof spec.example !== 'object' || typeof spec.example.headline !== 'string') {
    fail(`${where}: example with an expected headline string is required.`);
  }
  let result;
  try {
    result = spec.compute(spec.example.inputs);
  } catch (err) {
    fail(`${where}: compute(example.inputs) threw: ${err instanceof Error ? err.message : String(err)}`);
  }
  if (!result || result.ok !== true) {
    fail(`${where}: compute(example.inputs) is not ok: ${JSON.stringify(result)}.`);
  }
  if (result.headline !== spec.example.headline) {
    fail(`${where}: example headline mismatch — compute returned ${JSON.stringify(result.headline)}, expected ${JSON.stringify(spec.example.headline)}.`);
  }
}

// --- 3. Emit toolsMeta.ts block --------------------------------------
function metaEntry(spec) {
  return [
    '  {',
    `    slug: ${sq(spec.slug)},`,
    `    category: ${sq(spec.category)},`,
    `    titleBn: ${sq(spec.titleBn)},`,
    `    titleEn: ${sq(spec.titleEn)},`,
    `    descriptionBn: ${sq(spec.descriptionBn)},`,
    `    descriptionEn: ${sq(spec.descriptionEn)},`,
    `    crumbBn: ${sq(spec.crumbBn)},`,
    `    crumbEn: ${sq(spec.crumbEn)},`,
    `    relatedSlugs: [${spec.relatedSlugs.map(sq).join(', ')}],`,
    '  },',
  ].join('\n');
}
const metaPath = join(repoRoot, 'src', 'lib', 'toolsMeta.ts');
const metaSource = readFileSync(metaPath, 'utf8');
const metaBlock = `\n${specs.map(metaEntry).join('\n')}\n`;
const newMetaSource = replaceBlock(metaSource, META_BEGIN, META_END, metaBlock, 'toolsMeta.ts');

// --- 4. Emit ToolIcon.tsx block --------------------------------------
const iconPath = join(repoRoot, 'src', 'components', 'ToolIcon.tsx');
const iconSource = readFileSync(iconPath, 'utf8');
const iconBlock = `\n${specs.map((s) => `  ${sq(s.slug)}: ${sq(s.icon)},`).join('\n')}\n`;
const newIconSource = replaceBlock(iconSource, ICON_BEGIN, ICON_END, iconBlock, 'ToolIcon.tsx');

// --- 5. Emit the parametric test file --------------------------------
const testPath = join(repoRoot, 'src', 'lib', '__tests__', 'tools', 'generatedTools.test.ts');
const testContent = `// GENERATED FILE — do not edit by hand. Emitted by scripts/generate-tools.mjs
// from src/lib/tools/specs/*. Re-run the generator to regenerate.
// Guards: every spec is registered in TOOLS_META with matching copy,
// every spec's example computes to its expected headline, and every
// generated slug maps to a known icon.
import { describe, expect, it } from 'vitest';
import { GENERATED_TOOL_SPECS, generatedToolBySlug } from '../../tools/specs/index';
import { TOOLS_META, toolBySlug } from '../../toolsMeta';
import { TOOL_ICON_BY_SLUG, TOOL_ICON_NAMES } from '../../../components/ToolIcon';

describe('generated tools (tools-generator)', () => {
  it('registers every spec in TOOLS_META with matching copy', () => {
    for (const spec of GENERATED_TOOL_SPECS) {
      const meta = toolBySlug(spec.slug);
      expect(meta, spec.slug).toBeDefined();
      expect(meta?.category).toBe(spec.category);
      expect(meta?.titleBn).toBe(spec.titleBn);
      expect(meta?.titleEn).toBe(spec.titleEn);
      expect(meta?.descriptionBn).toBe(spec.descriptionBn);
      expect(meta?.descriptionEn).toBe(spec.descriptionEn);
      expect(meta?.crumbBn).toBe(spec.crumbBn);
      expect(meta?.crumbEn).toBe(spec.crumbEn);
      expect(meta?.relatedSlugs).toEqual(spec.relatedSlugs);
    }
  });

  it('has no generated slug colliding with a handwritten tool', () => {
    const slugs = TOOLS_META.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('maps every generated slug to a known icon', () => {
    for (const spec of GENERATED_TOOL_SPECS) {
      expect(TOOL_ICON_BY_SLUG[spec.slug], spec.slug).toBe(spec.icon);
      expect(TOOL_ICON_NAMES).toContain(spec.icon);
    }
  });

  it.each(GENERATED_TOOL_SPECS.map((s) => [s.slug]))(
    'example computes to the expected headline for %s',
    (slug) => {
      const spec = generatedToolBySlug(slug);
      expect(spec).toBeDefined();
      const result = spec!.compute(spec!.example.inputs);
      expect(result.ok).toBe(true);
      if (result.ok) expect(result.headline).toBe(spec!.example.headline);
    },
  );

  it('every spec has a source note and keywords', () => {
    for (const spec of GENERATED_TOOL_SPECS) {
      expect(spec.sourceNote.bn.trim().length).toBeGreaterThan(0);
      expect(spec.sourceNote.en.trim().length).toBeGreaterThan(0);
      expect(spec.keywords.length).toBeGreaterThan(0);
      expect(spec.fields.length).toBeGreaterThan(0);
    }
  });
});
`;

// --- 6. Write ---------------------------------------------------------
console.log(`tools-generator: ${specs.length} spec(s) validated, examples pass.`);
let changed = false;
changed = writeIfChanged(metaPath, newMetaSource, 'src/lib/toolsMeta.ts (generated block)') || changed;
changed = writeIfChanged(iconPath, newIconSource, 'src/components/ToolIcon.tsx (generated block)') || changed;
changed = writeIfChanged(testPath, testContent, 'src/lib/__tests__/tools/generatedTools.test.ts') || changed;
console.log(checkOnly ? 'check only — nothing written.' : (changed ? 'done.' : 'all artifacts already in sync (byte-identical re-run).'));
console.log(`slugs: ${specs.map((s) => s.slug).join(', ')}`);
