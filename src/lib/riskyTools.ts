// Eduvelto — risky / low-value tools (owner decision, 20 Dec 2026,
// AdSense Step 1 audit section M).
//
// These 14 tools stay in the registry (NOT deleted) but are
// noindexed, removed from the main menu / home / footer / tools
// hub / category hubs / sitemaps, and carry no hreflang. The last
// three are additionally UNPUBLISHED until safe wording and
// sources exist: their URLs redirect to the health category hub
// (Cloudflare Function + ToolsDetailPage) and they are not
// prerendered.
//
// Mirrors (plain JS, cannot import this file — parity asserted in
// src/lib/__tests__/riskyToolsNoindex.test.ts):
//   - scripts/prerender.mjs  (RISKY_TOOL_SLUGS / UNPUBLISHED_TOOL_SLUGS)
//   - functions/[[path]].js  (RISKY_TOOL_SLUGS / UNPUBLISHED_TOOL_SLUGS)

export const RISKY_TOOL_SLUGS: readonly string[] = [
  'daily-horoscope',
  'love-compatibility-calculator',
  'friendship-calculator',
  'numerology-calculator',
  'lucky-number-calculator',
  'destiny-number-calculator',
  'chinese-zodiac-calculator',
  'zodiac-sign-calculator',
  'zalgo-text-generator',
  'invisible-character-generator',
  'ai-text-humanizer',
  'medicine-dosage-calculator',
  'lab-test-result-checker',
  'blood-alcohol-calculator',
];

export const UNPUBLISHED_TOOL_SLUGS: readonly string[] = [
  'medicine-dosage-calculator',
  'lab-test-result-checker',
  'blood-alcohol-calculator',
];

const RISKY = new Set(RISKY_TOOL_SLUGS);
const UNPUBLISHED = new Set(UNPUBLISHED_TOOL_SLUGS);

export function isRiskyToolSlug(slug: string): boolean {
  return RISKY.has(slug);
}

/**
 * Hub-delisted but NOT risky-listed: currently EMPTY.
 * zodiac-sign-calculator was delisted here on 22 Dec 2026
 * (AdSense lane E); later the same day the owner decided
 * "noindex koro", so it moved into RISKY_TOOL_SLUGS above
 * (noindex, follow + sitemap removal, direct URL stays live).
 * isHubDelistedToolSlug already covers every risky slug, so
 * listings stay delinked without a duplicate entry here.
 */
export const HUB_DELISTED_TOOL_SLUGS: readonly string[] = [];

const HUB_DELISTED = new Set(HUB_DELISTED_TOOL_SLUGS);

/** True when a tool must not appear in any listing (risky or delisted). */
export function isHubDelistedToolSlug(slug: string): boolean {
  return RISKY.has(slug) || HUB_DELISTED.has(slug);
}

export function isUnpublishedToolSlug(slug: string): boolean {
  return UNPUBLISHED.has(slug);
}

/** True for a bare /tools/<slug> path whose tool is risky. */
export function isRiskyToolPath(barePath: string): boolean {
  const m = barePath.match(/^\/tools\/([^/]+)$/);
  return m !== null && RISKY.has(m[1]);
}

/**
 * Pages measured below 150 words of unique text (dictionary
 * excluded by owner decision) that must be noindexed.
 *
 * Evidence (Step 1 audit, 20 Dec 2026,
 * execution-2026-12-20-0640/adsense-step1-2026-12-20.md section D):
 * non-dictionary sampled 0/61 below 150 raw words; local dist
 * 0/1,502 below 150 raw words. The known thin classes are already
 * noindexed by their own mechanisms (learn-practice chapters and
 * subject hubs, english-course lessons/placement/game detail,
 * book detail, practice drafts, NOINDEX_STATIC). So the
 * evidence-based list is currently EMPTY — add a bare path here
 * (and to the prerender/Function mirrors) only when a measured
 * audit finds a page below the threshold; never guess.
 */
export const UNDER_150_WORD_NOINDEX_PATHS: readonly string[] = [];

const UNDER_150 = new Set(UNDER_150_WORD_NOINDEX_PATHS);

export function isUnder150WordNoindexPath(barePath: string): boolean {
  return UNDER_150.has(barePath);
}
