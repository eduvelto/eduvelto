// Guest free exam card render check (owner order 22 Dec 2026):
// a signed-out visitor sees real free tests, not a login wall.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

function setupWindow(pathname: string) {
  (globalThis as unknown as { window: unknown }).window = {
    location: { pathname, search: '', href: `https://eduvelto.com${pathname}` },
    localStorage: { getItem: () => null, setItem: () => {} },
    history: { replaceState: () => {} },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
  };
}

afterEach(() => {
  delete (globalThis as unknown as { window?: unknown }).window;
  delete (globalThis as unknown as { document?: unknown }).document;
});

describe('GuestFreeExamCard', () => {
  it('offers guest model test/quiz with negative marking + explanations, login only for saving', async () => {
    setupWindow('/bn/exam');
    vi.resetModules();
    const { LanguageProvider } = await import('../../i18n/LanguageContext');
    const { default: GuestFreeExamCard } = await import('../GuestFreeExamCard');
    const html = renderToString(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/bn/exam'] },
        React.createElement(LanguageProvider, null, React.createElement(GuestFreeExamCard)),
      ),
    );
    expect(html).toContain('লগইন ছাড়াই ফ্রি মডেল টেস্ট ও কুইজ দিন');
    expect(html).toContain('−০.৫০');
    expect(html).toContain('প্রতিটি প্রশ্নের ব্যাখ্যা');
    expect(html).toContain('/bn/jobs/syllabus-mock/bcs');
    expect(html).toContain('/bn/free-quiz');
    expect(html).not.toContain('/learn/practice');
    expect(html).toContain('অগ্রগতি ও ফলাফল সংরক্ষণ করতে');
    expect(html).not.toContain('অতিথি হিসেবে পরীক্ষা দেওয়ার ব্যবস্থা নেই');
  });
});
