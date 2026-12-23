// Eduvelto — CurrentAffairsSection render tests (22 Dec 2026,
// Lane D). Renders with renderToString in plain node (ShareButton
// pattern): bullets link to their full news story, each carries its
// source + verification date, the PDF button is present, and the
// freshness line never claims a stale list is today's update.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import CurrentAffairsSection from '../CurrentAffairsSection';
import PdfDownloadButton from '../PdfDownloadButton';
import {
  CURRENT_AFFAIRS_DATE,
  CURRENT_AFFAIRS_ITEMS,
} from '../../lib/currentAffairs';

const mockLangState = vi.hoisted(() => ({ lang: 'bn' as 'bn' | 'en' }));

vi.mock('../../i18n/LanguageContext', () => ({
  useLanguage: () => ({
    lang: mockLangState.lang,
    tabLang: mockLangState.lang,
    t: (entry: { bn: string; en: string }) => entry[mockLangState.lang],
    setLanguage: () => {},
  }),
}));

function renderSection(): string {
  return renderToString(
    <MemoryRouter>
      <CurrentAffairsSection />
    </MemoryRouter>,
  );
}

describe('CurrentAffairsSection', () => {
  it('renders every bullet with story link, source and verified date (bn)', () => {
    mockLangState.lang = 'bn';
    const html = renderSection();
    expect(html).toContain('প্রতিদিনের সাম্প্রতিক তথ্য');
    for (const item of CURRENT_AFFAIRS_ITEMS) {
      expect(html).toContain(item.headlineBn);
      expect(html).toContain(`/news/${item.slug}`);
      expect(html).toContain(item.sourceUrl);
    }
    // Public label is 'উৎস দেখা:' (source checked) — the old
    // 'যাচাই:' verification-status label is banned in public copy.
    expect(html).toContain('উৎস দেখা:');
    expect(html).not.toContain('যাচাই:');
    expect(html).toContain('PDF ডাউনলোড করুন');
    // Freshness honesty: whichever day the test runs, the label must
    // match the list date — "today" only when it really is that day.
    const dhakaToday = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    if (dhakaToday === CURRENT_AFFAIRS_DATE) {
      expect(html).toContain('আজকের হালনাগাদ');
    } else if (dhakaToday > CURRENT_AFFAIRS_DATE) {
      expect(html).toContain('সর্বশেষ হালনাগাদ');
      expect(html).toContain('আজকের তথ্য এখনো যোগ হয়নি');
      expect(html).not.toContain('আজকের হালনাগাদ');
    }
  });

  it('renders the English variant', () => {
    mockLangState.lang = 'en';
    const html = renderSection();
    expect(html).toContain('Daily Current Affairs');
    expect(html).toContain(CURRENT_AFFAIRS_ITEMS[0].headlineEn);
    expect(html).toContain('Source checked:');
    expect(html).toContain('Download PDF');
  });
});

describe('PdfDownloadButton', () => {
  it('renders an enabled download button with the localised label', () => {
    mockLangState.lang = 'bn';
    const html = renderToString(
      <PdfDownloadButton title="শিরোনাম" fileName="x.pdf" getText={() => 'লেখা'} />,
    );
    expect(html).toContain('PDF ডাউনলোড করুন');
    expect(html).not.toContain('disabled');
  });
});
