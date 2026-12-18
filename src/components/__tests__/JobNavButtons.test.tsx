// Eduvelto — highlighted button system tests (5 Dec 2026).
//
// Pins the owner-ordered button system (JobNavButtons.tsx): a link
// list renders as navy buttons — the WHOLE button is the link, with
// title + optional description + meta — and NO "→" arrow appears
// anywhere in the output.

import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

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

const ITEMS = [
  {
    to: '/admissions/du/ka',
    bn: 'ক ইউনিট (বিজ্ঞান)',
    en: 'Ka Unit (Science)',
    descBn: 'বিষয়: পদার্থবিজ্ঞান • রসায়ন',
    descEn: 'Subjects: Physics • Chemistry',
    metaBn: 'ধরন যাচাইকৃত ✓',
    metaEn: 'Pattern verified ✓',
  },
  { to: '/admissions/medical/mbbs', bn: 'এমবিবিএস', en: 'MBBS' },
];

async function renderButtons(lang: 'bn' | 'en', items: typeof ITEMS): Promise<string> {
  setupWindow(lang);
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { JobNavButtons } = await import('../../components/JobNavButtons');
  const { createElement } = await import('react');
  return renderToString(
    createElement(
      MemoryRouter,
      null,
      createElement(LanguageProvider, null, createElement(JobNavButtons, { items })),
    ),
  );
}

describe('JobNavButtons', () => {
  it('renders every item as a whole-button link with title, desc and meta (Bangla)', async () => {
    const html = await renderButtons('bn', ITEMS);
    expect(html).toContain('href="/bn/admissions/du/ka"');
    expect(html).toContain('href="/bn/admissions/medical/mbbs"');
    expect(html).toContain('ক ইউনিট (বিজ্ঞান)');
    expect(html).toContain('বিষয়: পদার্থবিজ্ঞান • রসায়ন');
    expect(html).toContain('ধরন যাচাইকৃত ✓');
    expect(html).toContain('এমবিবিএস');
    expect(html).toContain('ev-job-nav-btn');
  });

  it('renders the English titles in English mode', async () => {
    const html = await renderButtons('en', ITEMS);
    expect(html).toContain('Ka Unit (Science)');
    expect(html).toContain('Subjects: Physics • Chemistry');
    expect(html).toContain('MBBS');
  });

  it('renders no arrow anywhere in the output', async () => {
    const html = await renderButtons('bn', ITEMS);
    expect(html).not.toContain('→');
  });

  it('renders nothing for an empty list', async () => {
    const html = await renderButtons('bn', []);
    expect(html).toBe('');
  });
});
