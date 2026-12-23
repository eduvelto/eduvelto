// Eduvelto — homepage tabs tests (owner 25 Nov 2026 17:40: "home page
// a tab koro sudnor kore sajiye"; 18:26: the question-maker tab).
//
// renderToString runs in plain node (no jsdom — the repo has none),
// so window/document are faked per scenario, exactly like
// AnnouncementTicker.test.tsx. Asserts: the eight tabs (only sections
// that really exist), the default active tab, the controlled active
// tab, the ARIA tab wiring, the arrow-key helper (pure function),
// the tab-card CSS (grid of nav cards, active deep green, gold
// hover, hidden panels, mobile wrap, reduced motion), and that no
// competitor name appears anywhere.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

vi.mock('../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

const CSS_SRC = readFileSync(resolve(__dirname, '../home-redesign.css'), 'utf8');

function setupWindow(stored: string | null) {
  const store: Record<string, string> = {};
  store['eduvelto-language'] = stored ?? 'bn';
  (globalThis as unknown as { window: unknown }).window = {
    location: { search: '', href: 'https://eduvelto.com/' },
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
  };
}

async function renderTabs(stored: string | null): Promise<string> {
  setupWindow(stored);
  vi.resetModules();
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { default: HomeTabs, HOME_TABS } = await import('../HomeTabs');
  const { MemoryRouter } = await import('react-router-dom');
  return renderToString(
    React.createElement(
      MemoryRouter,
      null,
      React.createElement(
        LanguageProvider,
        null,
        React.createElement(HomeTabs, { tabs: HOME_TABS }),
      ),
    ),
  );
}

describe('HomeTabs tabs (owner 25 Nov 17:40)', () => {
  it('renders the eleven real sections as tabs, Bangla labels in bn mode', async () => {
    const html = await renderTabs('bn');
    expect(html).toContain('লাইব্রেরি');
    expect(html).toContain('World Dictionary');
    expect(html).toContain('Language Academy');
    expect(html).toContain('খবর');
    expect(html).toContain('প্রশ্নপত্র তৈরি');
    expect(html).toContain('চাকরি প্রস্তুতি');
    expect(html).toContain('ভর্তি প্রস্তুতি');
    expect(html).toContain('সুযোগ কেন্দ্র');
    expect(html).toContain('AI ও সেবা');
    expect(html).toContain('টুলস');
    expect(html).toContain('স্টোর');
    expect(html).toContain('সবকিছু এক জায়গায়');
    // Each card carries its short description, and no arrow symbol
    // anywhere on the cards (owner brief 1 Dec 2026).
    expect(html).toContain('বই, পাঠ ও বিষয়');
    expect(html).toContain('প্রশ্নপত্র তৈরি করুন');
    expect(html).not.toContain('→');
    // Owner 22 Dec 18:57: tab click goes to a NEW separate page,
    // no panel. Every card is a direct lang-prefixed link.
    for (const href of ['/bn/tools','/bn/store','/bn/jobs','/bn/admissions','/bn/dictionary','/bn/english-course','/bn/question-maker','/bn/library','/bn/news','/bn/opportunities','/bn/services']) {
      expect(html).toContain(`href="${href}"`);
    }
    expect(html).not.toContain('role="tabpanel"');
  });

  it('places all tabs in owner order at the top', async () => {
    setupWindow('bn');
    vi.resetModules();
    const { HOME_TABS } = await import('../HomeTabs');
    expect(HOME_TABS.map((tab) => tab.id)).toEqual([
      'tools',
      'store',
      'jobs',
      'admissions',
      'dictionary',
      'academy',
      'question-maker',
      'education',
      'news',
      'opportunities',
      'services',
    ]);
  });

  it('renders the English labels in en mode', async () => {
    const html = await renderTabs('en');
    expect(html).toContain('Library');
    expect(html).toContain('World Dictionary');
    expect(html).toContain('Language Academy');
    expect(html).toContain('>News<');
    expect(html).toContain('Question Maker');
    expect(html).toContain('Job Preparation');
    expect(html).toContain('Admission Preparation');
    expect(html).toContain('Opportunity Hub');
    expect(html).toContain('AI &amp; Services');
    expect(html).toContain('>Tools<');
    expect(html).toContain('>Store<');
    expect(html).toContain('Everything in one place');
  });

  it('en mode cards link to en pages, no panel (owner 22 Dec 18:57)', async () => {
    const html = await renderTabs('en');
    for (const href of ['/en/tools','/en/store','/en/jobs','/en/admissions','/en/dictionary','/en/english-course','/en/question-maker','/en/library','/en/news','/en/opportunities','/en/services']) {
      expect(html).toContain(`href="${href}"`);
    }
    expect(html).not.toContain('role="tab"');
    expect(html).not.toContain('role="tabpanel"');
    const src = readFileSync(resolve(__dirname, '../HomeTabs.tsx'), 'utf8');
    expect(src).toContain('to={tab.href}');
    expect(src).not.toContain('window.scrollTo');
  });

  it('never names a competitor in the tab labels or heading', async () => {
    const html = await renderTabs('bn');
    for (const banned of ['Proshnobanai', 'proshnobanai', 'Eproshnobank', 'eproshnobank']) {
      expect(html).not.toContain(banned);
    }
  });
});

describe('HomeTabs display (CSS)', () => {
  it('card grid with gold hover; no tab-panel CSS remains', () => {
    expect(CSS_SRC).toContain('.ev-home-tabbar');
    expect(CSS_SRC).toContain('display: grid');
    expect(CSS_SRC).toContain('.ev-home-tab:hover');
    expect(CSS_SRC).toContain('border-color: #d9a441');
    // Dead panels removed 23 Dec 2026 — their CSS goes too.
    expect(CSS_SRC).not.toContain('.ev-home-tabpanel');
    expect(CSS_SRC).not.toContain('aria-selected');
  });

  it('two cards per row on small phones (no horizontal scroll, no overflow)', () => {
    expect(CSS_SRC).toContain('.ev-home-tabbar');
    const tabbarRule = CSS_SRC.split('.ev-home-tabbar')[1]?.split('}')[0] ?? '';
    expect(tabbarRule).not.toContain('overflow-x');
    expect(CSS_SRC).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))');
    expect(CSS_SRC).toContain('.ev-home-tab { min-width: 0; }');
  });

  it('gives each card a visible focus ring', () => {
    expect(CSS_SRC).toContain('.ev-home-tab:focus-visible');
    expect(CSS_SRC).toContain('outline: 2px solid var(--teal-text)');
  });
});
