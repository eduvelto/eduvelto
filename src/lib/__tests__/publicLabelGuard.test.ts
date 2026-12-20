// Eduvelto — public-label guard (19 Dec 2026, AdSense Low Value
// Content fix batch).
//
// Owner decision 19 Dec 2026: the answers section is publicly
// "প্রশ্নোত্তর / Question Answers" — the old "যাচাইকৃত উত্তর /
// Verified Answers" label must never reappear on a public surface
// (public verification-status labels are banned). The rename batch
// (73a940be) missed the hardcoded HUB_LINKS labels in
// scripts/prerender.mjs, so prerendered /bn/news, /en/news and
// /bn/jobs kept serving the old label, and public/llms.txt still
// linked the old name + URL. This guard pins every public surface
// that carried it. Internal identifiers/comments
// (verifiedAnswers*.ts etc.) are not public and stay allowed.

import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { buildHubLinksHtml } from '../../../scripts/prerender.mjs';

const ROOT = process.cwd();

function read(rel: string): string {
  return readFileSync(join(ROOT, rel), 'utf8');
}

/** All non-test source files under src/ + scripts/ (.ts/.tsx/.mjs). */
function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(join(ROOT, dir))) {
    if (entry === '__tests__' || entry === 'node_modules') continue;
    const rel = join(dir, entry);
    if (statSync(join(ROOT, rel)).isDirectory()) {
      out.push(...sourceFiles(rel));
    } else if (/\.(ts|tsx|mjs)$/.test(entry) && !entry.endsWith('.test.ts')) {
      out.push(rel);
    }
  }
  return out;
}

describe('public answers label guard (19 Dec 2026)', () => {
  it('prerender hub links use প্রশ্নোত্তর / Question Answers, never the old label', () => {
    for (const hub of ['/jobs', '/news']) {
      const bn = buildHubLinksHtml(hub, 'bn') as string;
      const en = buildHubLinksHtml(hub, 'en') as string;
      expect(bn).toContain('href="/bn/answers">প্রশ্নোত্তর<');
      expect(en).toContain('href="/en/answers">Question Answers<');
      expect(bn).not.toContain('যাচাইকৃত উত্তর');
      expect(en).not.toContain('Verified Answers');
    }
    // No hub, in either language, may carry the stale label.
    for (const hub of ['/tools', '/dictionary', '/jobs', '/admissions', '/news', '/question-maker', '/library']) {
      for (const lang of ['bn', 'en']) {
        const html = (buildHubLinksHtml(hub, lang) as string | undefined) ?? '';
        expect(html, `${hub} ${lang}`).not.toContain('যাচাইকৃত উত্তর');
        expect(html, `${hub} ${lang}`).not.toContain('Verified Answers');
      }
    }
  });

  it('no non-test source file contains the old public label as a string', () => {
    const offenders: string[] = [];
    for (const rel of [...sourceFiles('src'), ...sourceFiles('scripts')]) {
      const text = read(rel);
      if (text.includes('যাচাইকৃত উত্তর')) offenders.push(`${rel}: যাচাইকৃত উত্তর`);
      // Quoted exact label = a rendered string; unquoted mentions in
      // code comments (internal naming history) are not public.
      if (text.includes("'Verified Answers'") || text.includes('"Verified Answers"')) {
        offenders.push(`${rel}: 'Verified Answers'`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('public/llms.txt links Question Answers at /bn/answers', () => {
    const llms = read('public/llms.txt');
    expect(llms).toContain('- [Question Answers](https://eduvelto.com/bn/answers)');
    expect(llms).not.toContain('Verified Answers');
    expect(llms).not.toContain('verified-answers');
  });

  it('public/llms.txt carries no browser-processing / no-upload claim', () => {
    // Owner rule 16 Dec 2026: never show any browser-processing /
    // no-upload claim anywhere on the site. llms.txt is public.
    const llms = read('public/llms.txt').toLowerCase();
    for (const banned of [
      'run in the browser',
      "visitor's browser",
      'not sent to a server',
      'no upload',
      'browser-processing',
      'browser processing',
    ]) {
      expect(llms, banned).not.toContain(banned);
    }
  });

  it('About page carries no planned-feature wording (bn + en)', () => {
    const about = read('src/pages/AboutPage.tsx');
    expect(about).not.toContain('planned for the');
    expect(about).not.toContain('ভবিষ্যতে ব্যক্তিগত');
    // Current-state wording stays: lessons/exams/library/planning.
    expect(about).toContain('digital library in one place — so that');
    expect(about).toContain('ডিজিটাল লাইব্রেরি');
  });
});
