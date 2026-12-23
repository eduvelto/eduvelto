// Eduvelto — HubDeadlines render tests (23 Dec 2026, Worker 3 fix).
// Pins that both hubs prerender dated deadlines with source links
// (the audit found no deadline on either hub), Bangla first.

import { describe, expect, it, vi, afterEach } from 'vitest';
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

async function renderStrip(hub: 'jobs' | 'admissions', lang: 'bn' | 'en'): Promise<string> {
  setupWindow(lang);
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { default: HubDeadlines } = await import('../HubDeadlines');
  return renderToString(
    <MemoryRouter initialEntries={[lang === 'bn' ? `/bn/${hub}` : `/en/${hub}`]}>
      <LanguageProvider>
        <HubDeadlines hub={hub} />
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('HubDeadlines (23 Dec 2026)', () => {
  afterEach(() => vi.useRealTimers());

  it('jobs hub shows the deadline closing today with its source', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-23T09:00:00+06:00'));
    const html = await renderStrip('jobs', 'bn');
    expect(html).toContain('কাছের আবেদনের শেষ তারিখ');
    expect(html).toContain('প্রধানমন্ত্রীর কার্যালয়ের অধীন অধিদপ্তরে নিয়োগের আবেদন শেষ');
    expect(html).toContain('https://ndr.teletalk.com.bd');
    expect(html).toContain('/bn/news/pmo-directorate-recruitment-746-posts-2026');
  });

  it('admissions hub shows upcoming admission deadlines with sources', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-23T09:00:00+06:00'));
    const html = await renderStrip('admissions', 'bn');
    expect(html).toContain('কাছের ভর্তির শেষ তারিখ ও পরীক্ষা');
    expect(html).toContain('কুমিল্লা বিশ্ববিদ্যালয়ে স্নাতক ভর্তির আবেদন শেষ');
    expect(html).toContain('https://cou-admission.com');
  });

  it('renders nothing once every deadline has passed', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-03-01T09:00:00+06:00'));
    expect(await renderStrip('jobs', 'bn')).toBe('');
    expect(await renderStrip('admissions', 'bn')).toBe('');
  });
});
