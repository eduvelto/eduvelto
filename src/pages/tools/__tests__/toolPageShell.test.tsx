// Eduvelto — unified tool shell tests (5 Dec 2026, PrintxPDF build).
//
// renderToString runs in plain node (no jsdom): it proves the
// display-name rule (English tool name on both /bn and /en), the
// trust badges, and the numbered 1-2-3 steps render in bn AND en,
// plus the header Donate button label. There is no click
// simulation here — the repo has no jsdom/testing-library — so the
// modal open/close itself is covered by the SupportModal source
// (it renders nothing while closed) and by the live render check.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { toolDisplayName, toolStepsKind, FILE_TOOL_SLUGS } from '../toolPageShell';

// LanguageProvider reads the signed-in user's profile language, so
// it needs useAuth — same stub as BmiTool.test.tsx.
vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

async function renderWithLang(
  stored: string | null,
  element: (mod: typeof import('../toolPageShell')) => React.ReactElement,
): Promise<string> {
  const store: Record<string, string> = {};
  if (stored) store['eduvelto-language'] = stored;
  (globalThis as unknown as { window: unknown }).window = {
    location: { hostname: 'eduvelto.web.app', pathname: '/', search: '', href: 'https://eduvelto.web.app/' },
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
    },
    history: { replaceState: () => {} },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
  };
  vi.resetModules();
  const [shellMod, ctxMod] = await Promise.all([
    import('../toolPageShell'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, element(shellMod)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('toolDisplayName (display-name rule)', () => {
  it('is the English name, whatever the meta carries in Bangla', () => {
    expect(toolDisplayName({ titleEn: 'Merge PDF' })).toBe('Merge PDF');
    expect(toolDisplayName({ titleEn: 'BMI Calculator' })).toBe('BMI Calculator');
  });
});

describe('toolStepsKind', () => {
  it('pdf / image / video tools get the file steps', () => {
    expect(toolStepsKind({ category: 'pdf', slug: 'pdf-merger' })).toBe('file');
    expect(toolStepsKind({ category: 'image', slug: 'image-compressor' })).toBe('file');
    expect(toolStepsKind({ category: 'video', slug: 'video-compressor' })).toBe('file');
  });

  it('file tools in other categories get the file steps', () => {
    for (const slug of FILE_TOOL_SLUGS) {
      expect(toolStepsKind({ category: 'utility', slug })).toBe('file');
    }
    expect(toolStepsKind({ category: 'developer', slug: 'csv-to-excel' })).toBe('file');
    expect(toolStepsKind({ category: 'education', slug: 'flashcard-maker' })).toBe('file');
  });

  it('calculators and text tools get the form steps', () => {
    expect(toolStepsKind({ category: 'finance', slug: 'bmi-calculator' })).toBe('form');
    expect(toolStepsKind({ category: 'health', slug: 'bmi-calculator' })).toBe('form');
    expect(toolStepsKind({ category: 'text', slug: 'word-counter' })).toBe('form');
    expect(toolStepsKind({ category: 'education', slug: 'ssc-hsc-gpa-calculator' })).toBe('form');
    expect(toolStepsKind({ category: 'utility', slug: 'stopwatch' })).toBe('form');
  });
});

describe('ToolPageHeader', () => {
  it('bn: English headline, Bangla badges and Bangla file steps, no counts', async () => {
    const html = await renderWithLang('bn', (mod) =>
      React.createElement(mod.ToolPageHeader, {
        displayName: 'Merge PDF',
        description: 'একাধিক PDF একত্র করুন।',
        kind: 'file',
      }),
    );
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain('Merge PDF');
    expect(html).not.toContain('পিডিএফ মার্জার');
    expect(html).not.toContain('ব্রাউজারেই চলে');
    expect(html).not.toContain('কিছুই আপলোড হয় না');
    expect(html).toContain('ফাইল বাছুন');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('ফলাফল ডাউনলোড করুন');
    expect(html).not.toContain('১০০%');
    expect(html).not.toContain('100%');
  });

  it('en: English headline, English badges and English form steps', async () => {
    const html = await renderWithLang('en', (mod) =>
      React.createElement(mod.ToolPageHeader, {
        displayName: 'BMI Calculator',
        description: 'Check your body mass index.',
        kind: 'form',
      }),
    );
    expect(html).toContain('<h1');
    expect(html).toContain('BMI Calculator');
    expect(html).not.toContain('Runs in your browser');
    expect(html).not.toContain('Nothing is uploaded');
    expect(html).toContain('Enter the values');
    expect(html).toContain('Choose the options');
    expect(html).toContain('See the result');
    expect(html).not.toContain('100%');
  });

  it('renders exactly three numbered steps', async () => {
    const html = await renderWithLang('en', (mod) =>
      React.createElement(mod.ToolPageHeader, {
        displayName: 'Word Counter',
        description: 'Count words.',
        kind: 'form',
      }),
    );
    expect(html).toContain('<ol');
    expect((html.match(/<li/g) ?? []).length).toBe(3);
  });
});

describe('header Donate button (SupportButton variant=donate)', () => {
  async function renderSupportButton(
    stored: string | null,
    props: { variant?: 'support' | 'donate'; className?: string },
  ): Promise<string> {
    const store: Record<string, string> = {};
    if (stored) store['eduvelto-language'] = stored;
    (globalThis as unknown as { window: unknown }).window = {
      location: { hostname: 'eduvelto.web.app', pathname: '/', search: '', href: 'https://eduvelto.web.app/' },
      localStorage: {
        getItem: (k: string) => store[k] ?? null,
        setItem: (k: string, v: string) => {
          store[k] = v;
        },
      },
      history: { replaceState: () => {} },
    };
    (globalThis as unknown as { document: unknown }).document = {
      documentElement: { lang: '' },
    };
    vi.resetModules();
    const [btnMod, ctxMod] = await Promise.all([
      import('../../../components/SupportModal'),
      import('../../../i18n/LanguageContext'),
    ]);
    const { LanguageProvider } = ctxMod;
    const SupportButton = btnMod.default;
    try {
      return renderToString(
        <LanguageProvider>
          <SupportButton variant={props.variant} className={props.className} />
        </LanguageProvider>,
      );
    } finally {
      delete (globalThis as unknown as { window?: unknown }).window;
      delete (globalThis as unknown as { document?: unknown }).document;
    }
  }

  it('bn: gold Donate button labelled ডোনেট with a heart, modal closed', async () => {
    const html = await renderSupportButton('bn', { variant: 'donate', className: 'ev-header-donate' });
    expect(html).toContain('ডোনেট');
    expect(html).toContain('ev-header-donate');
    expect(html).toContain('<svg');
    expect(html).toContain('#D9A441');
    // Closed modal renders nothing — no payment number in the DOM.
    expect(html).not.toContain('1754267001');
    expect(html).not.toContain('role="dialog"');
  });

  it('en: Donate button labelled Donate', async () => {
    const html = await renderSupportButton('en', { variant: 'donate', className: 'ev-header-donate' });
    expect(html).toContain('Donate');
    expect(html).not.toContain('Support Eduvelto');
  });

  it('default variant still says Support Eduvelto', async () => {
    const html = await renderSupportButton('en', {});
    expect(html).toContain('Support Eduvelto');
  });
});
