// Calendar Maker — unit tests (5 Dec 2026, PrintxPDF build).
//
// Bangla anchors come from the MoPA gazette transcription in
// HOLIDAYS-2027.md (the gazette's own Bangla dates) — 14 Apr 2027 =
// 1 Boishakh 1434, 21 Feb 2027 = 8 Falgun 1433, 16 Dec 2027 =
// 1 Poush 1434, 1 Jan 2027 = 17 Poush 1433, 1 May 2027 =
// 18 Boishakh 1434. NOTE: the build brief's month list
// (Ashwin 30, Falgun 30/31) contradicts these anchors — with Ashwin
// 30, 21 Feb would be 8 Falgun on 20 Feb, not 21 Feb. The anchors
// match the 2019 revised table (Ashwin 31, Falgun 29/30) that
// banglaDate.ts implements, so the anchors are asserted here and the
// discrepancy is recorded in CALENDAR-MAKER.md.
//
// Hijri anchors come from Intl `islamic-umalqura` itself (verified in
// Node 24): 15 Jan 2027 -> 7 Sha'ban 1448, 9 Mar 2027 -> 1 Shawwal
// 1448, 6 Jun 2027 -> 1 Muharram 1449.
//
// Holiday counts come from the two verified files
// (HOLIDAYS-2027.md + HOLIDAYS-2027-11-COUNTRIES.md): Bangladesh
// 15 general + 14 executive = 29; India 17 entries (15 Aug x2);
// Sri Lanka 25. PDF footer presence is checked with real text
// extraction (pdfjs-dist, disableWorker) on every page.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PDFDocument } from 'pdf-lib';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import { gregorianToBangla } from '../../tools/banglaDate';
import {
  CALENDAR_FOOTER,
  HOLIDAYS_2027,
  buildCalendarPdf,
  buildCalendarYear,
  buildPreviewPages,
  gregorianToHijriIntl,
  holidaysForCountry,
  sizeById,
} from '../../tools/calendarMaker';
import { toolBySlug } from '../../toolsMeta';

const TOOL_SRC = readFileSync(resolve(__dirname, '../../../pages/tools/CalendarMakerTool.tsx'), 'utf8');

async function pdfPageTexts(bytes: Uint8Array): Promise<string[]> {
  const pdf = await pdfjs.getDocument({
    data: bytes,
    disableWorker: true,
  } as Parameters<typeof pdfjs.getDocument>[0]).promise;
  const texts: string[] = [];
  for (let i = 1; i <= pdf.numPages; i += 1) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    texts.push(content.items.map((item) => ('str' in item ? item.str : '')).join(' '));
  }
  return texts;
}

describe('Bangla anchors (gazette dates, via the shared revised-calendar lib)', () => {
  it('14 Apr 2027 is 1 Boishakh 1434', () => {
    expect(gregorianToBangla(2027, 4, 14)).toEqual({ year: 1434, month: 1, day: 1 });
  });

  it('21 Feb 2027 is 8 Falgun 1433', () => {
    expect(gregorianToBangla(2027, 2, 21)).toEqual({ year: 1433, month: 11, day: 8 });
  });

  it('16 Dec 2027 is 1 Poush 1434', () => {
    expect(gregorianToBangla(2027, 12, 16)).toEqual({ year: 1434, month: 9, day: 1 });
  });

  it('1 Jan 2027 is 17 Poush 1433', () => {
    expect(gregorianToBangla(2027, 1, 1)).toEqual({ year: 1433, month: 9, day: 17 });
  });

  it('1 May 2027 is 18 Boishakh 1434', () => {
    expect(gregorianToBangla(2027, 5, 1)).toEqual({ year: 1434, month: 1, day: 18 });
  });
});

describe('Hijri conversion (Intl islamic-umalqura)', () => {
  it('15 Jan 2027 is 7 Sha’ban 1448', () => {
    expect(gregorianToHijriIntl(2027, 1, 15)).toEqual({ year: 1448, month: 8, day: 7 });
  });

  it('9 Mar 2027 is 1 Shawwal 1448 (Eid al-Fitr)', () => {
    expect(gregorianToHijriIntl(2027, 3, 9)).toEqual({ year: 1448, month: 10, day: 1 });
  });

  it('6 Jun 2027 is 1 Muharram 1449', () => {
    expect(gregorianToHijriIntl(2027, 6, 6)).toEqual({ year: 1449, month: 1, day: 1 });
  });

  it('15 Jun 2027 is 10 Muharram 1449 (Ashura)', () => {
    expect(gregorianToHijriIntl(2027, 6, 15)).toEqual({ year: 1449, month: 1, day: 10 });
  });
});

describe('2027 holidays (verified files only — never invented)', () => {
  it('Bangladesh has 29 entries (15 general + 14 executive)', () => {
    expect(holidaysForCountry('BD', 2027)).toHaveLength(29);
  });

  it('Bangladesh Eid-ul-Fitr is 10 Mar 2027 and marked Islamic (*)', () => {
    const eid = holidaysForCountry('BD', 2027).find((h) => h.date === '2027-03-10');
    expect(eid?.nameEn).toBe('Eid-ul-Fitr');
    expect(eid?.islamic).toBe(true);
  });

  it('20 May 2027 carries two Bangladesh holidays (Buddha Purnima + Eid-ul-Azha)', () => {
    const day = holidaysForCountry('BD', 2027).filter((h) => h.date === '2027-05-20');
    expect(day.map((h) => h.nameEn).sort()).toEqual(['Buddha Purnima', 'Eid-ul-Azha (3 days after)']);
  });

  it('India has 17 entries (15 Aug carries two) and Sri Lanka has 25', () => {
    expect(holidaysForCountry('IN', 2027)).toHaveLength(17);
    expect(holidaysForCountry('LK', 2027)).toHaveLength(25);
  });

  it('Pakistan’s Islamic dates are flagged estimated (2027 circular not published)', () => {
    const pk = holidaysForCountry('PK', 2027);
    const eidF = pk.filter((h) => h.nameEn === 'Eid-ul-Fitr');
    expect(eidF.length).toBeGreaterThan(0);
    expect(eidF.every((h) => h.estimated === true)).toBe(true);
    const fixed = pk.find((h) => h.date === '2027-08-14' && h.nameEn === 'Independence Day');
    expect(fixed?.estimated).toBeUndefined();
  });

  it('every entry is a valid 2027 date and every Islamic date is flagged', () => {
    for (const h of HOLIDAYS_2027) {
      expect(h.date, h.nameEn).toMatch(/^2027-\d{2}-\d{2}$/);
      const d = new Date(`${h.date}T00:00:00Z`);
      expect(Number.isNaN(d.getTime()), h.date).toBe(false);
      if (h.nameEn.includes('Etihad')) continue; // "Eid al-Etihad" is the UAE National Day, not an Islamic date.
      if (/eid|shab|miraj|muharram|ashura|milad|islamic|hijri|ramadan|arafat|prophet/i.test(h.nameEn)) {
        expect(h.islamic, `${h.date} ${h.nameEn}`).toBe(true);
      }
    }
  });

  it('no holidays are claimed for any other year', () => {
    expect(holidaysForCountry('BD', 2026)).toEqual([]);
    expect(holidaysForCountry('BD', 2028)).toEqual([]);
  });
});

describe('buildCalendarYear', () => {
  it('builds 12 months; every day has a Bangla + Hijri date', () => {
    const year = buildCalendarYear(2027, 'BD');
    expect(year.months).toHaveLength(12);
    expect(year.months[0].days).toHaveLength(31);
    expect(year.months[1].days).toHaveLength(28);
    for (const m of year.months) {
      for (const d of m.days) {
        expect(d.bangla.year, d.date).toBeGreaterThan(1400);
        expect(d.hijri.year, d.date).toBeGreaterThan(1400);
      }
    }
  });

  it('14 Apr 2027 lands on 1 Boishakh 1434 with Pahela Baishakh', () => {
    const year = buildCalendarYear(2027, 'BD');
    const day = year.months[3].days[13];
    expect(day.date).toBe('2027-04-14');
    expect(day.bangla).toEqual({ year: 1434, month: 1, day: 1 });
    expect(day.holidays.map((h) => h.nameEn)).toContain('Pahela Baishakh (Bengali New Year)');
  });

  it('marks Friday as a weekend day in Bangladesh', () => {
    const year = buildCalendarYear(2027, 'BD');
    // 1 Jan 2027 is a Friday.
    expect(year.months[0].days[0].weekday).toBe(5);
    expect(year.months[0].days[0].isWeekend).toBe(true);
  });

  it('attaches user custom dates to their day', () => {
    const year = buildCalendarYear(2027, 'BD', [{ id: 'x', date: '2027-02-14', title: 'Test day' }]);
    const day = year.months[1].days[13];
    expect(day.customs.map((c) => c.title)).toEqual(['Test day']);
  });
});

describe('preview pages', () => {
  it('wall layout is cover + 12 months; poster is cover + 1 poster', () => {
    expect(buildPreviewPages('wall', 2027, 'bn', false)).toHaveLength(13);
    expect(buildPreviewPages('poster', 2027, 'bn', false)).toHaveLength(2);
  });

  it('the Notes page is appended when requested', () => {
    const pages = buildPreviewPages('wall', 2027, 'bn', true);
    expect(pages).toHaveLength(14);
    expect(pages[13].kind).toBe('notes');
  });

  it('every preview page carries the Eduvelto.com footer', () => {
    for (const layout of ['wall', 'desk', 'poster', 'pocket'] as const) {
      for (const page of buildPreviewPages(layout, 2027, 'bn', true)) {
        expect(page.footer).toBe(CALENDAR_FOOTER);
      }
    }
  });
});

describe('PDF export', () => {
  it('writes one page per preview page at the chosen size', async () => {
    const bytes = await buildCalendarPdf({
      year: 2027,
      size: sizeById('a4-p'),
      layout: 'wall',
      pageImages: [null, null, null],
      printNote: 'Test print note.',
    });
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(3);
    const page = doc.getPage(0);
    expect(page.getWidth()).toBeCloseTo(595.28, 0);
    expect(page.getHeight()).toBeCloseTo(841.89, 0);
  });

  it('draws the Eduvelto.com footer as extractable text on EVERY page', async () => {
    const bytes = await buildCalendarPdf({
      year: 2027,
      size: sizeById('a4-l'),
      layout: 'wall',
      pageImages: [null, null, null, null],
      printNote: '',
    });
    const texts = await pdfPageTexts(bytes);
    expect(texts).toHaveLength(4);
    for (const text of texts) {
      expect(text).toContain('Eduvelto.com');
    }
  });

  it('embeds a page image when one is supplied (and still keeps the footer)', async () => {
    // 1×1 transparent PNG.
    const png =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const bytes = await buildCalendarPdf({
      year: 2027,
      size: sizeById('a5-p'),
      layout: 'pocket',
      pageImages: [png],
      printNote: '',
    });
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(1);
    const texts = await pdfPageTexts(bytes);
    expect(texts[0]).toContain('Eduvelto.com');
  });
});

describe('wiring (source + meta)', () => {
  it('is registered in toolsMeta as calendar-maker', () => {
    const meta = toolBySlug('calendar-maker');
    expect(meta?.titleEn).toBe('Calendar Maker');
    expect(meta?.category).toBe('teacher');
  });

  it('the tool component renders the footer constant inside every preview page', () => {
    expect(TOOL_SRC).toContain("import {");
    expect(TOOL_SRC).toContain('CALENDAR_FOOTER');
    expect(TOOL_SRC).toContain('<div style={footerStyle}>{CALENDAR_FOOTER}</div>');
  });

  it('the tool component is wired into the detail-page slug map', () => {
    // Code-split 6 Dec 2026: the slug map lives in
    // src/pages/tools/toolComponents.ts (one lazy entry per slug),
    // no longer inline in ToolsDetailPage.tsx.
    const detailSrc = readFileSync(resolve(__dirname, '../../../pages/tools/toolComponents.ts'), 'utf8');
    expect(detailSrc).toContain("'calendar-maker': lazy(");
    expect(detailSrc).toContain('CalendarMakerTool');
  });

  it('the tool has an icon mapping (no silent fallback)', () => {
    const iconSrc = readFileSync(resolve(__dirname, '../../../components/ToolIcon.tsx'), 'utf8');
    expect(iconSrc).toContain("'calendar-maker': 'calendarCheck'");
  });
});
