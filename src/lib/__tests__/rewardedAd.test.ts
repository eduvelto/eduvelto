// Eduvelto — free-download guard (AdSense checklist Priority 1,
// 22 Dec 2026): downloads are always free; no unlock/ad option may
// ever render, and no timer or ad-network call may appear in the
// download-button sources.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { FREE_DOWNLOAD_COPY } from '../rewardedAd';
import RewardedAdButton from '../../components/RewardedAdButton';

describe('free download (no ad gate)', () => {
  it('renders only the live Free Download action, in bn and en', () => {
    for (const lang of ['bn', 'en'] as const) {
      const html = renderToString(
        React.createElement(RewardedAdButton, { lang, onFreeDownload: () => {} }),
      );
      expect(html).toContain(FREE_DOWNLOAD_COPY.freeDownload[lang]);
      expect(html).not.toMatch(/disabled/);
      expect(html).not.toContain('Unlock');
      expect(html).not.toContain('আনলক');
    }
  });

  it('legacy durationSeconds prop changes nothing', () => {
    const html = renderToString(
      React.createElement(RewardedAdButton, { lang: 'en', durationSeconds: 15, onFreeDownload: () => {} }),
    );
    expect(html).toContain('Free Download');
    expect(html).not.toContain('Unlock');
  });

  it('references no timer mechanism and no ad-network API', () => {
    const sources = [
      join(__dirname, '../rewardedAd.ts'),
      join(__dirname, '../../components/RewardedAdButton.tsx'),
    ];
    const forbidden = ['setTimeout', 'setInterval', 'setImmediate', 'googletag', 'adsbygoogle', 'requestAnimationFrame'];
    for (const file of sources) {
      const text = readFileSync(file, 'utf8');
      for (const token of forbidden) {
        expect(text, `${file} must not reference ${token}`).not.toContain(token);
      }
    }
  });

  it('disabled=true disables the Free Download button; by default it stays live', () => {
    const disabledHtml = renderToString(
      React.createElement(RewardedAdButton, { lang: 'en', disabled: true, onFreeDownload: () => {} }),
    );
    expect(disabledHtml).toMatch(/<button[^>]*disabled[^>]*>Free Download</);
    const liveHtml = renderToString(
      React.createElement(RewardedAdButton, { lang: 'en', onFreeDownload: () => {} }),
    );
    expect(liveHtml).not.toMatch(/<button[^>]*disabled[^>]*>Free Download</);
  });
});
