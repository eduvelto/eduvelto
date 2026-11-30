// Eduvelto — AI-checked badge tests (30 Nov 2026, owner order 07:08).
//
// The badge must be unmistakably NOT the Verified badge: teal
// outline (never the Verified green/gold fill), the explicit "AI"
// qualifier in both languages, and its own caveat ("AI যাচাই করেছে
// — শিক্ষক যাচাই নয়"). The plain "যাচাইকৃত" label must never
// appear on its own — the only occurrence of the substring is
// inside the distinct "AI-যাচাইকৃত" label itself.
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { AiCheckedBadge } from '../AiCheckedBadge';
import { AI_CHECKED_BADGE, isAiCheckedLabel } from '../../lib/aiCheckedStatus';

describe('AiCheckedBadge (30 Nov 2026)', () => {
  it('renders AI-যাচাইকৃত in Bangla with the teal-outline tone + caveat', () => {
    const html = renderToString(<AiCheckedBadge lang="bn" />);
    expect(html).toContain('AI-যাচাইকৃত');
    expect(html).toContain('ev-chip-teal-outline');
    expect(html).toContain(AI_CHECKED_BADGE.caveatBn);
    expect(html).not.toContain('ev-chip-gold');
    // The plain Verified label must not appear on its own: strip the
    // distinct AI label first, then no যাচাইকৃত may remain.
    expect(html.split('AI-যাচাইকৃত').join('')).not.toContain('যাচাইকৃত');
    expect(isAiCheckedLabel(AI_CHECKED_BADGE.labelBn)).toBe(true);
    expect(isAiCheckedLabel('যাচাইকৃত')).toBe(false);
  });

  it('renders AI-checked in English with the same distinct styling', () => {
    const html = renderToString(<AiCheckedBadge lang="en" />);
    expect(html).toContain('AI-checked');
    expect(html).toContain('ev-chip-teal-outline');
    expect(html).toContain(AI_CHECKED_BADGE.caveatEn);
    expect(html).not.toContain('Verified');
  });
});
