// Eduvelto — NEW job template tests (5 Dec 2026).
//
// Pins the job exam template (JobTemplate.tsx): the BCS page renders
// the circular card (posts + fee), the age calculator, the 3-step
// prep tabs, the salary card, the trend bars, the daily digest box
// and the document checklist — and keeps NO invented numbers. An
// exam with no profile keeps the full "not verified" notice and
// still renders the digest + checklist.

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

async function renderTemplate(
  lang: 'bn' | 'en',
  slug: string,
  examBn = 'বিসিএস',
  examEn = 'BCS',
): Promise<string> {
  setupWindow(lang);
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { JobTemplate } = await import('../../components/JobTemplate');
  return renderToString(
    <MemoryRouter>
      <LanguageProvider>
        <JobTemplate slug={slug} examBn={examBn} examEn={examEn} />
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('JobTemplate (BCS, Bangla)', () => {
  it('renders the circular card with posts and fee', async () => {
    const html = await renderTemplate('bn', 'bcs');
    expect(html).toContain('৫০তম বিসিএস বিজ্ঞপ্তি');
    expect(html).toContain('২,১৫০টি পদ');
    expect(html).toContain('৳২০০');
    expect(html).toContain('৩১ ডিসেম্বর ২০২৫');
  });

  it('renders the age calculator with the 21–32 window', async () => {
    const html = await renderTemplate('bn', 'bcs');
    expect(html).toContain('চাকরির বয়স যাচাই');
    expect(html).toContain('২১–৩২');
    expect(html).toContain('জন্মতারিখ');
    expect(html).toContain('যাচাই করুন');
  });

  it('renders the 3 prep tabs with preli content by default', async () => {
    const html = await renderTemplate('bn', 'bcs');
    expect(html).toContain('প্রস্তুতির ৩ ধাপ');
    expect(html).toContain('প্রিলি');
    expect(html).toContain('লিখিত');
    expect(html).toContain('ভাইভা');
    expect(html).toContain('সাধারণ বিজ্ঞান সবচেয়ে বেশি আসে');
  });

  it('renders the salary card with the 2015 and 2026 basics', async () => {
    const html = await renderTemplate('bn', 'bcs');
    expect(html).toContain('বেতন ও গ্রেড');
    expect(html).toContain('৯তম গ্রেড');
    expect(html).toContain('৳২২,০০০');
    expect(html).toContain('৳৪৪,০০০');
  });

  it('renders the yearly trend bars with the 43rd–47th values', async () => {
    const html = await renderTemplate('bn', 'bcs');
    expect(html).toContain('প্রশ্নের প্রবণতা');
    expect(html).toContain('ইংরেজি');
    expect(html).toContain('৪৩তম');
    expect(html).toContain('৪৭তম');
  });

  it('renders the daily digest box and the document checklist', async () => {
    const html = await renderTemplate('bn', 'bcs');
    expect(html).toContain('আজকের ৩টি সাম্প্রতিক সাধারণ জ্ঞান');
    expect(html).toContain('আবেদনের কাগজপত্রের চেকলিস্ট');
    expect(html).toContain('জাতীয় পরিচয়পত্র');
    expect(html).toContain('পাসপোর্ট আকারের ছবি');
  });

  it('renders no arrow anywhere — link lists are buttons, not text links', async () => {
    const html = await renderTemplate('bn', 'bcs');
    expect(html).not.toContain('→');
  });
});

describe('JobTemplate (English)', () => {
  it('renders the BCS circular card in English', async () => {
    const html = await renderTemplate('en', 'bcs');
    expect(html).toContain('50th BCS Circular');
    expect(html).toContain('2,150 posts');
    expect(html).toContain('Job Age Calculator');
    expect(html).toContain('Salary &amp; Grade');
    expect(html).toContain('Question Trend');
  });
});

describe('JobTemplate (unverified exam)', () => {
  it('renders the honest not-verified notice, never invented figures', async () => {
    const html = await renderTemplate('bn', 'it-professional', 'আইটি পেশাদার', 'IT Professional');
    expect(html).toContain('যাচাই হয়নি');
    expect(html).not.toContain('২,১৫০');
    expect(html).not.toContain('৳২০০');
  });

  it('still renders the digest and checklist for an unverified exam', async () => {
    const html = await renderTemplate('bn', 'it-professional', 'আইটি পেশাদার', 'IT Professional');
    expect(html).toContain('আজকের ৩টি সাম্প্রতিক সাধারণ জ্ঞান');
    expect(html).toContain('আবেদনের কাগজপত্রের চেকলিস্ট');
  });
});

describe('JobTemplate (Primary)', () => {
  it('renders the two 2025 circulars and the Grade 13 salary', async () => {
    const html = await renderTemplate('bn', 'primary-teacher', 'প্রাথমিক শিক্ষক', 'Primary Teacher');
    expect(html).toContain('১৪,৩৮৫টি পদ');
    expect(html).toContain('৳১১২');
    expect(html).toContain('১৩তম গ্রেড');
    expect(html).toContain('৳১১,০০০');
  });
});
