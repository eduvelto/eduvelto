// Eduvelto — server-rendered HTML evidence for CgpaTargetPlannerTool.
//
// renderToString runs in plain node (no jsdom): it proves the value +
// from/to unit selects and the plot-dimension helper render in bn AND
// en, and that the empty initial state shows no result. Conversion
// correctness is covered by the pure-logic tests in
// src/lib/__tests__/tools/landMeasurement.test.ts.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

async function renderTool(stored?: string | null): Promise<string> {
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
  const [toolMod, ctxMod] = await Promise.all([
    import('../CgpaTargetPlannerTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { CgpaTargetPlannerTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(CgpaTargetPlannerTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}


describe('CgpaTargetPlannerTool rendered HTML (depth3)', () => {
  it('renders fields incl. optional semesters, Bangla-digit result ৩.৮০', async () => {
    const html = await renderTool();
    expect(html).toContain('id="cg-current"');
    expect(html).toContain('id="cg-semesters"');
    expect(html).toContain('বাকি সেমিস্টার');
    expect(html).toContain('৩.৮০');
    expect(html).not.toContain('type="number"');
    expect(html).not.toContain('<h1');
  });
  it('renders in English with 3.80', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Remaining semesters');
    expect(html).toContain('3.80');
  });
});
