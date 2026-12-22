import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (p: string) => readFileSync(p, 'utf8');

describe('AdSense no-reject fixes 22 Dec 2026', () => {
  it('risky tools are not re-linked by creator hub, search, app or embed', () => {
    expect(read('src/pages/CreatorHubPage.tsx')).not.toContain('invisible-character-generator');
    expect(read('src/lib/globalSearch.ts')).toContain('isHubDelistedToolSlug(t.slug)');
    expect(read('src/pages/EmbedToolPage.tsx')).toContain('isHubDelistedToolSlug(meta.slug)');
    expect(read('src/pages/app/AppToolPage.tsx')).toContain('isHubDelistedToolSlug(slug)');
    expect(read('src/pages/app/AppToolsPage.tsx')).toContain('isHubDelistedToolSlug(t.slug)');
  });

  it('news stamps say source checked, not a verification label', () => {
    for (const p of ['src/components/CurrentAffairsSection.tsx', 'src/pages/NewsHubPage.tsx']) {
      const src = read(p);
      expect(src).not.toContain('Verified: ${');
      expect(src).not.toContain('যাচাই: ${');
      expect(src).toContain('Source checked:');
    }
  });

  it('Gumroad USD checkout is disclosed in Privacy and Terms', () => {
    expect(read('src/pages/PrivacyPage.tsx')).toContain('Gumroad');
    expect(read('src/pages/TermsPage.tsx')).toContain('Gumroad');
  });

  it('homepage makes no absolute no-fake-content claim', () => {
    expect(read('src/pages/HomePage.tsx')).not.toContain('No Fake Content');
  });
});

import { withSecurityHeaders } from '../../../functions/[[path]].js';

describe('SPA shell duplicate guard', () => {
  const shell = () =>
    new Response(
      '<html><head><title>Home</title><link rel="canonical" href="https://eduvelto.com/bn" /></head><body>home</body></html>',
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );

  it('non-home shell route gets noindex, follow and loses home canonical', async () => {
    const res = await withSecurityHeaders(shell(), '/bn/jobs/autonomous/practice');
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, follow');
    const body = await res.text();
    expect(body).toContain('content="noindex, follow"');
    expect(body).not.toContain('rel="canonical"');
  });

  it('prerendered self-canonical page passes unchanged', async () => {
    const page = new Response(
      '<html><head><title>News</title><link rel="canonical" href="https://eduvelto.com/bn/news" /></head><body>n</body></html>',
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );
    const res = await withSecurityHeaders(page, '/bn/news');
    expect(res.headers.get('X-Robots-Tag')).toBeNull();
    expect(await res.text()).toContain('rel="canonical" href="https://eduvelto.com/bn/news"');
  });
});
