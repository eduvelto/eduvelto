// Eduvelto — whole-tab clickability render tests (1 Dec 2026, owner
// order: clicking anywhere on a tab/card must enter it, not only its
// text).
//
// Pins the fix: Opportunity filter chips ARE their button (ChipButton),
// and hover cards ARE their link — the anchor wraps the whole card,
// with the title as a plain span (same look, same destination) and no
// nested same-destination link left inside.
//
// renderToString in plain node (no jsdom), same pattern as
// dictionaryHubRedesign.test.tsx.

import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { CLASS_LEVELS } from '../../lib/classLevels';
import type { Book } from '../../lib/content';
import type { Quiz, QuizAttempt } from '../../lib/exams';
import type { ClassTabData } from '../ClassDashboardTabs';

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

const BOOK: Book = {
  id: 'b1',
  title: 'গণিত — ষষ্ঠ শ্রেণি',
  paperCode: 'MATH-6',
  educationType: 'general',
  board: 'nctb',
  program: 'secondary',
  classLevel: 'class-6-8',
  department: 'গণিত',
  departments: ['গণিত'],
  subject: 'গণিত',
  sourceType: 'nctb',
  sourceUrl: '',
  language: 'bn',
  bilingual: false,
  questionCount: 120,
  chapterCount: 12,
  reviewStatus: 'Published',
};

const QUIZ: Quiz = {
  id: 'q1',
  title: 'গণিত — MCQ পরীক্ষা',
  bookId: 'b1',
  subject: 'গণিত',
  department: 'গণিত',
  classLevel: 'class-6-8',
  educationType: 'general',
  kind: 'mcq',
  questions: [],
  questionCount: 20,
  totalMarks: 20,
  timeLimitMinutes: 30,
  reviewStatus: 'Published',
};

const ATTEMPT: QuizAttempt = {
  id: 'a1',
  quizId: 'q1',
  kind: 'mcq',
  subject: 'গণিত',
  department: 'গণিত',
  answers: [],
  score: 18,
  totalMarks: 20,
  percentage: 90,
  markingStatus: 'auto',
  createdAt: new Date('2026-11-20T10:00:00Z'),
};

function baseData(over: Partial<ClassTabData> = {}): ClassTabData {
  return {
    def: CLASS_LEVELS[0],
    books: [],
    quizzes: [],
    subjects: [],
    subjectStats: null,
    bookTotal: 0,
    quizTotal: 0,
    bookPage: 1,
    bookPageCount: 1,
    serverPaged: false,
    onBooksPage: () => undefined,
    quizzesLoaded: true,
    totalQuestions: 0,
    totalChapters: 0,
    signedIn: false,
    attempts: [],
    quizTitleById: new Map(),
    myBooks: [],
    subjectProgress: [],
    quizSummaries: [],
    ...over,
  };
}

async function renderWithProviders(lang: 'bn' | 'en', el: React.ReactElement): Promise<string> {
  setupWindow(lang);
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  return renderToString(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(
        MemoryRouter,
        { initialEntries: [`/${lang}/`] },
        React.createElement(Routes, null, React.createElement(Route, { path: '/:lang/', element: el })),
      ),
    ),
  );
}

/** The card's anchor must open BEFORE the card div and close AFTER it —
 * i.e. the whole card is inside one link — and the destination must
 * appear exactly once (no nested same-destination link left). */
function expectWholeCardLink(html: string, href: string) {
  // React renders <a style="..." href="..."> — match on the href value,
  // then check the anchor tag opens before the card div and closes after.
  const hrefAt = html.indexOf(`href="${href}"`);
  expect(hrefAt).toBeGreaterThanOrEqual(0);
  expect(html.indexOf(`href="${href}"`, hrefAt + 1)).toBe(-1);
  const open = html.lastIndexOf('<a ', hrefAt);
  expect(open).toBeGreaterThanOrEqual(0);
  const cardAt = html.indexOf('ev-card', open);
  expect(cardAt).toBeGreaterThan(open);
  const close = html.indexOf('</a>', cardAt);
  expect(close).toBeGreaterThan(cardAt);
}

describe('Whole-tab clickability (1 Dec 2026)', () => {
  it('ChipButton IS the chip: a button carrying the chip classes, not a span wrapping a text-only button', async () => {
    setupWindow('bn');
    const { ChipButton } = await import('../../components/ui');
    const html = renderToString(
      React.createElement(ChipButton, { tone: 'navy', onClick: () => undefined, children: 'চাকরি' }),
    );
    expect(html).toContain('<button');
    expect(html).toContain('ev-chip ev-chip-navy');
    expect(html).not.toContain('<span class="ev-chip');
    expect(html).toContain('চাকরি');
  });

  it('DashboardBookCard: the whole card is one link to the book', async () => {
    const { DashboardBookCard } = await import('../../components/DashboardBookCard');
    const html = await renderWithProviders('bn', React.createElement(DashboardBookCard, { book: BOOK }));
    expectWholeCardLink(html, '/bn/library/b1');
    expect(html).toContain('গণিত — ষষ্ঠ শ্রেণি');
  });

  it('BooksTab: each book card is one link to the book', async () => {
    const { BooksTab } = await import('../ClassDashboardTabs');
    const html = await renderWithProviders(
      'bn',
      React.createElement(BooksTab, { data: baseData({ books: [BOOK], bookTotal: 1 }) }),
    );
    expectWholeCardLink(html, '/bn/library/b1');
  });

  it('SubjectsTab: each subject card is one link to the subject', async () => {
    const { SubjectsTab } = await import('../ClassDashboardTabs');
    const html = await renderWithProviders(
      'bn',
      React.createElement(SubjectsTab, { data: baseData({ subjects: ['গণিত'], books: [BOOK] }) }),
    );
    // Class pages were removed 22 Dec 2026; since 23 Dec 2026 the
    // subject card opens the Library filtered to this level +
    // department (no dead /class[...] link), language-prefixed.
    expectWholeCardLink(html, '/bn/library?class=class-6-8&amp;dept=%E0%A6%97%E0%A6%A3%E0%A6%BF%E0%A6%A4');
    expect(html).not.toContain('/class/');
    expect(html).toContain('গণিত');
    expect(html).toContain('বিষয়টি দেখুন →');
  });

  it('TestsTab: each quiz card is one link to the quiz', async () => {
    const { TestsTab } = await import('../ClassDashboardTabs');
    const html = await renderWithProviders(
      'bn',
      React.createElement(TestsTab, { data: baseData({ quizzes: [QUIZ], quizTotal: 1 }) }),
    );
    expectWholeCardLink(html, '/quiz/q1');
  });

  it('ResultsTab: each attempt card is one link to the detailed result', async () => {
    const { ResultsTab } = await import('../ClassDashboardTabs');
    const html = await renderWithProviders(
      'bn',
      React.createElement(
        ResultsTab,
        { data: baseData({ signedIn: true, attempts: [ATTEMPT], quizTitleById: new Map([['q1', 'গণিত']]) }) },
      ),
    );
    expectWholeCardLink(html, '/quiz/q1/result/a1');
  });
});
