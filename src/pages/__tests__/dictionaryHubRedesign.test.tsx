// Eduvelto — dictionary hub redesign render tests (30 Nov 2026).
//
// Pins the redesigned /dictionary hub: hero, search, 17 categories
// with honest "coming soon" chips, 12 tabs, letter browse, bottom
// strip — and the honesty rules: CEFR filter only with real counts
// from the verified overlay (Step 2, 1 Dec 2026), no fake "244
// words", no fake popular/trending claims.
//
// renderToString in plain node (no jsdom), same pattern as
// dictionaryWordPageBadge.test.tsx. The default word card loads
// client-side (useEffect), so the hub test asserts its loading state
// and the word card itself is tested in dictionaryWordCard.test.tsx.

import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

function setupWindow(lang: 'bn' | 'en') {
  const store: Record<string, string> = { 'eduvelto-language': lang };
  (globalThis as unknown as { window: unknown }).window = {
    location: { search: '', href: 'https://eduvelto.com/', hostname: 'eduvelto.com' },
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
    },
    history: { replaceState: () => undefined },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
    title: 'Eduvelto',
  };
}

async function renderHub(lang: 'bn' | 'en'): Promise<string> {
  setupWindow(lang);
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { default: Page } = await import('../DictionaryHubPage');
  return renderToString(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(
        MemoryRouter,
        { initialEntries: [`/${lang}/dictionary`] },
        React.createElement(
          Routes,
          null,
          React.createElement(Route, {
            path: '/:lang/dictionary',
            element: React.createElement(Page),
          }),
        ),
      ),
    ),
  );
}

describe('dictionary hub redesign (30 Nov 2026)', () => {
  it('renders the hero with the brief heading and search placeholder (bn)', async () => {
    const html = await renderHub('bn');
    expect(html).toContain('Eduvelto');
    expect(html).toContain('Dictionary');
    expect(html).toContain('ইংরেজি, বাংলা অথবা অন্য ভাষায় যেকোনো শব্দ খুঁজুন...');
    expect(html).toContain('dictionary-hero.jpg');
    expect(html).toContain('খুঁজুন');
  });

  it('lists all 17 categories with honest coming-soon chips (bn)', async () => {
    const html = await renderHub('bn');
    for (const label of [
      'ইংরেজি থেকে বাংলা',
      'বাংলা থেকে ইংরেজি',
      'ইংরেজি থেকে ইংরেজি',
      'বহুভাষিক অভিধান',
      'একাডেমিক অভিধান',
      'ব্যবসায়িক অভিধান',
      'চিকিৎসা অভিধান',
      'বিজ্ঞান অভিধান',
      'প্রযুক্তি অভিধান',
      'বাগধারা ও বাক্যাংশ',
      'ফ্রেজাল ভার্ব',
      'সমার্থক ও বিপরীত শব্দ',
      'আজকের শব্দ',
      'শব্দের ইতিহাস',
      'শব্দ এক্সপ্লোরার',
      'আমার শব্দভাণ্ডার',
      'নতুন শব্দ জমা দিন',
    ]) {
      expect(html).toContain(label);
    }
    expect(html).toContain('শীঘ্রই আসছে');
    expect(html).toContain('/bn/dictionary/specialized-dictionaries');
  });

  it('keeps the 12-tab bar and the letter browse (bn)', async () => {
    const html = await renderHub('bn');
    for (const label of ['অভিধান', 'অনুবাদক', 'উচ্চারণ', 'শব্দ এক্সপ্লোরার', 'আমার শব্দভাণ্ডার']) {
      expect(html).toContain(label);
    }
    expect(html).toContain('অক্ষর অনুযায়ী সব শব্দ');
    expect(html).toContain('id="letter-a"');
  });

  it('shows the right rail with Word of the Day + real vocabulary card (bn)', async () => {
    const html = await renderHub('bn');
    expect(html).toContain('আজকের শব্দ');
    expect(html).toContain('আমার শব্দভাণ্ডার');
    expect(html).toContain('সম্প্রতি দেখা শব্দ');
    expect(html).toContain('যাচাইকৃত শব্দ ঘুরে দেখুন');
  });

  it('shows the CEFR filter with real counts but no fake saved count or popularity claims (bn)', async () => {
    // Step 2 (1 Dec 2026): the CEFR filter is live with counts from
    // the verified overlay (929 levelled words of 5,858 — batches 02,
    // 03, 04 and 05 have no CEFR data yet, so 4,929 words show no level).
    const html = await renderHub('bn');
    expect(html).toContain('CEFR');
    expect(html).toContain('A1 (603)');
    expect(html).toContain('স্তর নেই (4929টি)');
    expect(html).not.toContain('244 words');
    expect(html).not.toContain('Most Searched');
    expect(html).not.toContain('Trending');
  });

  it('renders the bottom strip links (en)', async () => {
    const html = await renderHub('en');
    expect(html).toContain('Search in Multiple Languages');
    expect(html).toContain('Listen to Pronunciation');
    expect(html).toContain('Build Your Vocabulary');
    expect(html).toContain('Improve Your English Skills');
  });
});
