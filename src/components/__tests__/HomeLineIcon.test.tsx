// Homepage emoji -> line icon guard (22 Dec 2026): HomePage, the tab
// bar and the Question Maker panel must carry no emoji glyphs (the
// Daily Quiz feedback emoji are meaningful content and stay), and the
// shared icon renders a decorative stroke SVG.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import HomeLineIcon from '../HomeLineIcon';

const EMOJI = /[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF]/u;

describe('HomeLineIcon (emoji -> line icon)', () => {
  it('renders an aria-hidden stroke svg', () => {
    const html = renderToString(React.createElement(HomeLineIcon, { name: 'book' }));
    expect(html).toContain('<svg');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('stroke="currentColor"');
    expect(html).not.toMatch(EMOJI);
  });

  it('homepage sources carry no emoji', () => {
    for (const file of [
      'src/pages/HomePage.tsx',
      'src/components/HomeTabs.tsx',
      'src/components/HomeQuestionMakerPanel.tsx',
      'src/components/HomeLineIcon.tsx',
    ]) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(EMOJI);
    }
  });
});
