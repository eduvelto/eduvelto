/**
 * Robots & Sitemap Generator — pure functions. Builds robots.txt and
 * sitemap.xml text from the user's own URLs. Nothing is fetched.
 */
export interface RobotsRule { agent: string; allow: string[]; disallow: string[]; }
export interface SitemapUrl { loc: string; lastmod?: string; changefreq?: string; priority?: number; }

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function buildRobotsTxt(rules: RobotsRule[], sitemapUrl?: string): string {
  // One field = one line: embedded newlines must not inject extra
  // directives into the generated file.
  const oneLine = (v: string): string => v.replace(/[\r\n]+/g, ' ').trim();
  const lines: string[] = [];
  for (const rule of rules) {
    lines.push(`User-agent: ${oneLine(rule.agent) || '*'}`);
    for (const path of rule.disallow) if (oneLine(path)) lines.push(`Disallow: ${oneLine(path)}`);
    for (const path of rule.allow) if (oneLine(path)) lines.push(`Allow: ${oneLine(path)}`);
    lines.push('');
  }
  if (sitemapUrl && oneLine(sitemapUrl)) lines.push(`Sitemap: ${oneLine(sitemapUrl)}`);
  return lines.join('\n').trim() + '\n';
}

const CHANGEFREQS = new Set(['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never']);

export function buildSitemapXml(urls: SitemapUrl[]): string {
  if (urls.length === 0) throw new Error('Add at least one URL first.');
  const entries = urls.map((u) => {
    let parsed: URL;
    try {
      parsed = new URL(u.loc.trim());
    } catch {
      throw new Error(`"${u.loc.trim()}" is not a full URL — sitemap entries need https://… addresses.`);
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error(`"${u.loc.trim()}" is not an http(s) URL — sitemap entries need web addresses.`);
    }
    const parts = [`    <loc>${escapeXml(parsed.toString())}</loc>`];
    if (u.lastmod?.trim()) {
      const lastmod = u.lastmod.trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod) || Number.isNaN(Date.parse(lastmod))) {
        throw new Error(`Last-modified "${lastmod}" must be a date like 2026-12-17.`);
      }
      parts.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
    }
    if (u.changefreq?.trim()) {
      const freq = u.changefreq.trim().toLowerCase();
      if (!CHANGEFREQS.has(freq)) {
        throw new Error(`Change frequency "${u.changefreq.trim()}" must be one of: always, hourly, daily, weekly, monthly, yearly, never.`);
      }
      parts.push(`    <changefreq>${freq}</changefreq>`);
    }
    if (u.priority !== undefined && Number.isFinite(u.priority)) {
      parts.push(`    <priority>${Math.max(0, Math.min(1, u.priority)).toFixed(1)}</priority>`);
    }
    return `  <url>\n${parts.join('\n')}\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>`;
}

/** Split pasted URLs (one per line) into clean, validated http(s) URLs. */
export function parseUrlList(text: string): { valid: string[]; invalid: string[] } {
  const valid: string[] = [];
  const invalid: string[] = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    try {
      const url = new URL(line);
      if (url.protocol === 'http:' || url.protocol === 'https:') valid.push(url.toString());
      else invalid.push(line);
    } catch {
      invalid.push(line);
    }
  }
  return { valid, invalid };
}
