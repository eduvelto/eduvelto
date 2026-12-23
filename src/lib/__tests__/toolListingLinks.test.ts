// Eduvelto — tool listing link guard (22 Dec 2026).
//
// Every place that names a tool by slug must name a REAL tool:
// a typo'd relatedSlug, hub task slug, alias target or hardcoded
// '/tools/<slug>' link renders a card/link to a 404 (tools/:slug
// is a closed set in functions/[[path]].js). This guard pins:
//  - TOOLS_META slugs are unique;
//  - every relatedSlugs entry is a registry slug;
//  - every toolCategoryHubs task slug is a registry slug;
//  - every TOOL_SLUG_ALIASES target is a registry slug and no
//    alias is itself a registry slug (it would shadow the tool);
//  - every literal '/tools/<slug>' link in src/ (bare, lang-
//    prefixed, ${lang}-templated or eduvelto.com absolute) points
//    at a registry slug, an alias, or a category-hub route.
//    lib/tools import paths are not links and are skipped;
//    test files are skipped (they may use fake slugs on purpose).
//  - the 22 Dec 2026 short-name aliases 301 server-side in bare,
//    bn, en and every phased language.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TOOLS_META, TOOL_SLUG_ALIASES } from '../toolsMeta';
import { TOOL_CATEGORY_HUBS } from '../toolCategoryHubs';
import { onRequest } from '../../../functions/[[path]].js';

const REGISTRY = new Set(TOOLS_META.map((t) => t.slug));

describe('tool listing links', () => {
  it('TOOLS_META slugs are unique', () => {
    const slugs = TOOLS_META.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('every relatedSlugs entry is a registry slug', () => {
    const bad: string[] = [];
    for (const tool of TOOLS_META) {
      for (const related of tool.relatedSlugs) {
        if (!REGISTRY.has(related)) bad.push(`${tool.slug} -> ${related}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('every category-hub task slug is a registry slug', () => {
    const bad: string[] = [];
    for (const hub of TOOL_CATEGORY_HUBS) {
      for (const task of hub.tasks) {
        if (!REGISTRY.has(task.slug)) bad.push(`${hub.slug} -> ${task.slug}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('alias targets are registry slugs and aliases are not', () => {
    const bad: string[] = [];
    for (const [alias, target] of Object.entries(TOOL_SLUG_ALIASES)) {
      if (!REGISTRY.has(target)) bad.push(`${alias} -> ${target} (target not in registry)`);
      if (REGISTRY.has(alias)) bad.push(`${alias} is itself a registry slug`);
    }
    expect(bad).toEqual([]);
  });

  it('every literal /tools/<slug> link in src resolves', () => {
    // Category-hub routes come from toolCategoryHubs; math-calculators
    // is the one extra static hub route (App.tsx tools/math-calculators,
    // MathCalculatorsPage — not a category hub, not a tool).
    const allowed = new Set<string>([
      ...REGISTRY,
      ...Object.keys(TOOL_SLUG_ALIASES),
      ...TOOL_CATEGORY_HUBS.map((hub) => hub.slug),
      'math-calculators',
    ]);
    const patterns = [
      /['"`]\/(?:(?:bn|en|hi|ar|es|pt|fr|id)\/)?tools\/([a-z0-9][a-z0-9-]*)/g,
      /\$\{[^}]*\}\/tools\/([a-z0-9][a-z0-9-]*)/g,
      /eduvelto\.com\/(?:bn|en|hi|ar|es|pt|fr|id)\/tools\/([a-z0-9][a-z0-9-]*)/g,
    ];
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          if (entry.name !== '__tests__') walk(join(dir, entry.name));
        } else if (
          (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) &&
          !entry.name.includes('.test.')
        ) {
          files.push(join(dir, entry.name));
        }
      }
    };
    walk(join(process.cwd(), 'src'));
    // The guard must never pass on an empty scan (wrong cwd etc.).
    expect(files.length).toBeGreaterThan(100);

    const bad: string[] = [];
    let found = 0;
    for (const file of files) {
      const src = readFileSync(file, 'utf8');
      for (const pattern of patterns) {
        for (const match of src.matchAll(pattern)) {
          // lib/tools import paths are module specifiers, not links.
          const lineStart = src.lastIndexOf('\n', match.index) + 1;
          const lineEnd = src.indexOf('\n', match.index);
          const line = src.slice(lineStart, lineEnd === -1 ? undefined : lineEnd);
          if (/(?:from|import)\s*\(?\s*['"][^'"]*lib\/tools\//.test(line)) continue;
          found += 1;
          if (!allowed.has(match[1])) {
            const lineNo = src.slice(0, match.index).split('\n').length;
            bad.push(`${file}:${lineNo} /tools/${match[1]}`);
          }
        }
      }
    }
    expect(found).toBeGreaterThan(100);
    expect(bad).toEqual([]);
  });
});

// 22 Dec 2026 short-name aliases: client map + server 301s must agree.
const SHORT_NAME_ALIASES: Record<string, string> = {
  base64: 'base64-encoder-decoder',
  'number-to-words': 'number-to-words-converter',
  'discount-calculator': 'discount-vat-profit-calculator',
  'text-reverser': 'reverse-text',
  'color-picker': 'color-converter',
  'color-picker-converter': 'color-converter',
  'binary-hex-octal-converter': 'binary-hex-octal-calculator',
  'invoice-maker': 'invoice-generator',
};

function mockContext(url: string) {
  return {
    request: {
      url,
      headers: { get: () => '' },
      cf: {},
    },
    env: {
      ASSETS: {
        fetch: async (u: URL) => {
          if (String(u).endsWith('/index.html')) {
            return new Response('<html>shell</html>', { status: 200 });
          }
          return new Response('not found', { status: 404 });
        },
      },
    },
  } as any;
}

describe('short-name tool aliases (22 Dec 2026)', () => {
  it('are registered in TOOL_SLUG_ALIASES', () => {
    for (const [alias, target] of Object.entries(SHORT_NAME_ALIASES)) {
      expect(TOOL_SLUG_ALIASES[alias], alias).toBe(target);
    }
  });

  it('301 server-side in bare, bn, en; removed locales land on en (bn/en only, 22 Dec 2026)', async () => {
    const langs = ['bn', 'en', 'hi', 'ar', 'es', 'pt', 'fr', 'id'];
    for (const [alias, target] of Object.entries(SHORT_NAME_ALIASES)) {
      // Bare form follows the existing alias pattern (entry target
      // written under /bn, rewritten to the visitor's language —
      // English by default with no stored-language cookie).
      const bare = await onRequest(mockContext(`https://eduvelto.com/tools/${alias}`));
      expect(bare.status, `bare ${alias}`).toBe(301);
      expect(new URL(bare.headers.get('location') ?? '').pathname, `bare ${alias}`).toBe(
        `/en/tools/${target}`,
      );
      for (const lang of langs) {
        const res = await onRequest(
          mockContext(`https://eduvelto.com/${lang}/tools/${alias}`),
        );
        expect(res.status, `${lang} ${alias}`).toBe(301);
        expect(
          new URL(res.headers.get('location') ?? '').pathname,
          `${lang} ${alias}`,
        ).toBe(`/${lang === 'bn' || lang === 'en' ? lang : 'en'}/tools/${target}`);
      }
    }
  });
});
