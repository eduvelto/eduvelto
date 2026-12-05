// Eduvelto — NEW admission template tests (5 Dec 2026).
//
// Pins the admission unit template (AdmissionTemplate.tsx):
// DU Ka renders the hero stats + badges, the GPA checker, subject
// cards with chapter/question counts, the MCQ + written tables, the
// three admission action buttons (and NO job links), and the 5-item
// FAQ. A unit with no profile keeps the full "not verified" notice
// and renders no invented numbers.

import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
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

async function renderTemplate(
  lang: 'bn' | 'en',
  profileKey: string | null,
  subjectsBn: string[] = ['পদার্থবিজ্ঞান', 'রসায়ন', 'গণিত', 'জীববিজ্ঞান', 'বাংলা', 'ইংরেজি'],
  subjectsEn: string[] = ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Bangla', 'English'],
  unitBn = 'ক ইউনিট (বিজ্ঞান)',
): Promise<string> {
  setupWindow(lang);
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { admissionUnitProfile } = await import('../../lib/admissionUnitData');
  const {
    AdmissionHero,
    GpaChecker,
    SubjectCards,
    MarksTables,
    AdmissionActions,
    AdmissionFaq,
    AdmissionUnverifiedNotice,
  } = await import('../../components/AdmissionTemplate');
  const profile = profileKey ? admissionUnitProfile(profileKey) : null;
  const tree = React.createElement(
    LanguageProvider,
    null,
    React.createElement(
      MemoryRouter,
      { initialEntries: [`/${lang}/admissions/du/ka`] },
      React.createElement(
        'div',
        null,
        React.createElement(AdmissionUnverifiedNotice, { profile }),
        React.createElement(AdmissionHero, { profile }),
        profile?.gpaRule ? React.createElement(GpaChecker, { rule: profile.gpaRule }) : null,
        React.createElement(SubjectCards, {
          subjectsBn,
          subjectsEn,
          extras: profile?.subjectExtras,
        }),
        profile ? React.createElement(MarksTables, { profile }) : null,
        React.createElement(AdmissionActions, { profile }),
        React.createElement(AdmissionFaq, { profile, unitBn }),
      ),
    ),
  );
  return renderToString(tree);
}

describe('AdmissionTemplate — DU Ka (verified)', () => {
  it('renders hero stats + badges, Bangla', async () => {
    const html = await renderTemplate('bn', 'du/ka');
    expect(html).toContain('মোট নম্বর');
    expect(html).toContain('৯০ মিনিট');
    expect(html).toContain('−০.২৫');
    expect(html).toContain('২য় বার পরীক্ষা (2nd Time): নেই');
    expect(html).toContain('বিভাগ পরিবর্তন: আছে');
  });

  it('renders the GPA checker with the official formula', async () => {
    const html = await renderTemplate('bn', 'du/ka');
    expect(html).toContain('GPA যোগ্যতা চেকার');
    expect(html).toContain('এসএসসি GPA × ২ + এইচএসসি GPA × ২');
  });

  it('renders subject cards with chapter + typical question counts', async () => {
    const html = await renderTemplate('bn', 'du/ka');
    expect(html).toContain('পদার্থবিজ্ঞান');
    expect(html).toContain('অধ্যায়: ২১টি');
    expect(html).toContain('সাধারণত প্রশ্ন আসে: ১৫টি');
  });

  it('renders the MCQ + written marks tables totalling 60 + 40', async () => {
    const html = await renderTemplate('bn', 'du/ka');
    expect(html).toContain('নম্বর-বণ্টন (MCQ)');
    expect(html).toContain('নম্বর-বণ্টন (লিখিত)');
    expect(html).toContain('৬০');
    expect(html).toContain('৪০');
  });

  it('shows the three admission buttons and NO job links', async () => {
    const html = await renderTemplate('bn', 'du/ka');
    expect(html).toContain('বিগত প্রশ্নব্যাংক');
    expect(html).toContain('লাইভ মডেল টেস্ট');
    expect(html).toContain('সাবজেক্ট চয়েস গাইড');
    expect(html).not.toContain('/jobs/');
    expect(html).not.toContain('ফ্রি কুইজ প্রতিযোগিতা');
  });

  it('renders the 5-item FAQ', async () => {
    const html = await renderTemplate('bn', 'du/ka');
    expect(html).toContain('সাধারণ প্রশ্নোত্তর');
    expect(html).toContain('আবেদনের যোগ্যতা কী?');
    expect(html).toContain('দ্বিতীয়বার (2nd Time) পরীক্ষা দেওয়া যায়?');
    expect(html).toContain('নেগেটিভ মার্ক আছে?');
    expect(html).toContain('পাস নম্বর কত?');
    expect(html).toContain('কাট-মার্ক কত ছিল?');
  });
});

describe('AdmissionTemplate — GST A (verdict-only checker)', () => {
  it('renders the checker without a GPA formula and the 25×4 marks table', async () => {
    const html = await renderTemplate('bn', 'gst/a');
    expect(html).toContain('GPA যোগ্যতা চেকার');
    expect(html).toContain('কেন্দ্রীয়ভাবে GPA থেকে নম্বর যোগ হয় কি না');
    expect(html).toContain('নম্বর-বণ্টন (MCQ)');
    expect(html).toContain('পদার্থবিজ্ঞান (আবশ্যিক)');
    expect(html).toContain('পাস নম্বর কত?');
  });
});

describe('AdmissionTemplate — BUET (no checker, eligibility note)', () => {
  it('renders seats + badges but no GPA checker and no invented total', async () => {
    const html = await renderTemplate(
      'bn',
      'engineering/buet',
      ['পদার্থবিজ্ঞান', 'রসায়ন', 'গণিত'],
      ['Physics', 'Chemistry', 'Mathematics'],
      'BUET ভর্তি পরীক্ষা',
    );
    expect(html).toContain('মোট আসন');
    expect(html).not.toContain('GPA যোগ্যতা চেকার');
    expect(html).not.toContain('মোট নম্বর');
    expect(html).toContain('SSC GPA ন্যূনতম ৪.০০');
  });
});

describe('AdmissionTemplate — Nursing BSc (science-block note)', () => {
  it('shows the shared 40-mark Science block on the science cards', async () => {
    const html = await renderTemplate(
      'bn',
      'nursing/bsc',
      ['বাংলা', 'ইংরেজি', 'গণিত', 'জীববিজ্ঞান', 'পদার্থবিজ্ঞান', 'রসায়ন', 'সাধারণ জ্ঞান'],
      ['Bangla', 'English', 'Mathematics', 'Biology', 'Physics', 'Chemistry', 'General Knowledge'],
      'বিএসসি ইন নার্সিং ভর্তি পরীক্ষা',
    );
    expect(html).toContain('বিজ্ঞান ব্লকের অংশ');
    expect(html).toContain('একসাথে ৪০ নম্বর');
    expect(html).toContain('বিজ্ঞান (জীববিজ্ঞান + পদার্থবিজ্ঞান + রসায়ন)');
  });
});

describe('AdmissionTemplate — unverified unit', () => {
  it('keeps the full not-verified notice and renders no invented numbers', async () => {
    const html = await renderTemplate('bn', null);
    expect(html).toContain('এখনো যাচাই হয়নি');
    expect(html).not.toContain('মোট নম্বর');
    expect(html).not.toContain('GPA যোগ্যতা চেকার');
    expect(html).toContain('বিগত প্রশ্নব্যাংক');
  });
});
