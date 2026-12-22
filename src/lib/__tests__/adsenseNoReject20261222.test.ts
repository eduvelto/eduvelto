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
