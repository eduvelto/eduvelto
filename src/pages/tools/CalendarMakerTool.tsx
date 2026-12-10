// Eduvelto — Calendar Maker tool UI (5 Dec 2026, PrintxPDF build).
//
// Eduvelto's own web tool: pick a year, languages (Bangla / English /
// Arabic, any order — first is the main language), a country for
// verified 2027 public holidays, a layout and a print size, add your
// own branding, photos, QR and custom dates, and export a print-ready
// PDF. Everything runs in the browser; nothing is uploaded.
//
// - Every day shows its Bangla date + Hijri date (Intl
//   `islamic-umalqura`; all Islamic dates carry * — moon-sighting
//   pending, ±1 day).
// - "Eduvelto.com" is printed at the bottom of EVERY page — live
//   preview and exported PDF — even with the client's own branding.
// - True CMYK is NOT achievable in-browser: the PDF is print-ready
//   RGB and the UI says so honestly (see the print note below).
// - NOT built here: page-turning video export, Illustrator
//   integration, .ai export, PDF/X-4 crop marks.

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ChangeEvent } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolSection, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import {
  CALENDAR_COLOURS,
  CALENDAR_FOOTER,
  CALENDAR_LANGS,
  CALENDAR_LAYOUTS,
  DEFAULT_CALENDAR_COLOUR,
  HOLIDAY_COUNTRIES,
  buildCalendarPdf,
  buildCalendarYear,
  buildPreviewPages,
  banglaMonthName,
  countryInfo,
  formatBanglaDate,
  formatHijri,
  gregorianMonthName,
  holidaysForCountry,
  monthTitle,
  sizeById,
  sizesForLayout,
  toLocalizedDigits,
  type CalendarLang,
  type CalendarLayoutId,
  type CountryCode,
  type CustomEvent,
} from '../../lib/tools/calendarMaker';
import { generateQrDataUrl } from '../../lib/tools/qrBarcode';

const GREEN = 'var(--tool-primary, #0a3d2c)';
const GOLD = 'var(--tool-accent, #d9a441)';
const CREAM = 'var(--tool-cream, #f4f1e9)';

const sectionGridStyle: CSSProperties = {
  display: 'grid',
  gap: 12,
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
};

const chipRowStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
};

const chipStyle = (active: boolean): CSSProperties => ({
  minHeight: 44,
  padding: '8px 14px',
  borderRadius: 999,
  border: `2px solid ${active ? GOLD : '#d8d8d8'}`,
  background: active ? '#fbf3e2' : 'var(--surface)',
  color: 'var(--heading)',
  fontSize: 15,
  fontWeight: 700,
  cursor: 'pointer',
});

const swatchStyle = (hex: string, active: boolean): CSSProperties => ({
  width: 40,
  height: 40,
  borderRadius: '50%',
  border: active ? `3px solid ${GREEN}` : '2px solid #d8d8d8',
  background: hex,
  cursor: 'pointer',
  padding: 0,
});

const pageStyle = (ratio: string): CSSProperties => ({
  background: '#ffffff',
  border: `1px solid #ddd6c4`,
  borderRadius: 6,
  boxShadow: '0 4px 18px rgba(0,0,0,0.12)',
  padding: 18,
  aspectRatio: ratio,
  width: '100%',
  maxWidth: 720,
  margin: '0 auto',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  boxSizing: 'border-box',
});

const footerStyle: CSSProperties = {
  marginTop: 'auto',
  paddingTop: 8,
  borderTop: `1px solid #e5e0cf`,
  textAlign: 'center',
  fontSize: 12,
  fontWeight: 700,
  color: '#555555',
  letterSpacing: 0.5,
};

const gridTableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  tableLayout: 'fixed',
  marginTop: 10,
};

const gridHeadCellStyle = (accent: string): CSSProperties => ({
  background: accent,
  color: '#ffffff',
  fontSize: 12,
  fontWeight: 700,
  padding: '6px 2px',
  textAlign: 'center',
});

const gridCellStyle = (isWeekend: boolean, hasHoliday: boolean): CSSProperties => ({
  border: '1px solid #e5e0cf',
  background: hasHoliday ? '#fbf3e2' : isWeekend ? CREAM : '#ffffff',
  verticalAlign: 'top',
  padding: '4px 3px',
  minHeight: 44,
  height: 44,
});

const WEEKDAYS: Record<CalendarLang, readonly string[]> = {
  bn: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ar: ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
};

const PRINT_NOTE_EN =
  'Print-ready RGB PDF. True CMYK is not possible in a browser — ask your printer to print this RGB file. Keep a 3 mm safe margin inside the page edge.';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the file'));
    reader.readAsDataURL(file);
  });
}

function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `ev-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

export function CalendarMakerTool() {
  const { t } = useLanguage();
  const [year, setYear] = useState(2027);
  const [langs, setLangs] = useState<CalendarLang[]>(['bn', 'en', 'ar']);
  const [country, setCountry] = useState<CountryCode | 'OTHER'>('BD');
  const [layout, setLayout] = useState<CalendarLayoutId>('wall');
  const [sizeId, setSizeId] = useState('a4-p');
  const [colourMode, setColourMode] = useState<'single' | 'perMonth'>('single');
  const [singleColour, setSingleColour] = useState(DEFAULT_CALENDAR_COLOUR);
  const [monthColours, setMonthColours] = useState<Record<number, string>>({});
  const [clientName, setClientName] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientWebsite, setClientWebsite] = useState('');
  const [logo, setLogo] = useState('');
  const [showQr, setShowQr] = useState(true);
  const [qrText, setQrText] = useState('https://eduvelto.com');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [coverPhoto, setCoverPhoto] = useState('');
  const [photoMonth, setPhotoMonth] = useState(1);
  const [photos, setPhotos] = useState<Record<number, string>>({});
  const [customs, setCustoms] = useState<CustomEvent[]>([]);
  const [customDate, setCustomDate] = useState('2027-01-01');
  const [customTitle, setCustomTitle] = useState('');
  const [includeNotes, setIncludeNotes] = useState(false);
  const [mockup, setMockup] = useState<'wall' | 'desk'>('wall');
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState('');
  const [pdfDone, setPdfDone] = useState(false);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const mainLang: CalendarLang = langs[0] ?? 'bn';
  const verifiedYear = year === 2027;
  const noVerifiedHolidays = country === 'OTHER' || !verifiedYear;
  const sizes = sizesForLayout(layout);
  const size = sizeById(sizeId);
  const ratio = `${size.widthMm} / ${size.heightMm}`;

  // The Notes page is offered automatically when no verified holidays
  // apply (an unverified country, or a year other than 2027).
  useEffect(() => {
    if (noVerifiedHolidays) setIncludeNotes(true);
  }, [noVerifiedHolidays]);

  const calendar = useMemo(() => {
    const built = buildCalendarYear(year, country === 'OTHER' ? 'BD' : country, customs);
    if (country === 'OTHER') {
      // No verified list: never borrow another country's holidays.
      for (const m of built.months) for (const d of m.days) d.holidays = [];
    }
    return built;
  }, [year, country, customs]);

  const previewPages = useMemo(
    () => buildPreviewPages(layout, year, mainLang, includeNotes),
    [layout, year, mainLang, includeNotes],
  );

  const holidaysThisYear = useMemo(
    () => (country === 'OTHER' ? [] : holidaysForCountry(country, year)),
    [country, year],
  );

  // QR code (client-side only) for the client's website/text — shown
  // on every page when enabled.
  useEffect(() => {
    let cancelled = false;
    if (!showQr || qrText.trim() === '') {
      setQrDataUrl('');
      return;
    }
    void (async () => {
      try {
        const url = await generateQrDataUrl(qrText.trim(), { sizePx: 256 });
        if (!cancelled) setQrDataUrl(url);
      } catch {
        if (!cancelled) setQrDataUrl('');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [showQr, qrText]);

  const monthColour = (m: number): string =>
    colourMode === 'single' ? singleColour : monthColours[m] ?? singleColour;

  const toggleLang = (id: CalendarLang) => {
    setLangs((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((l) => l !== id);
      }
      return [...prev, id];
    });
  };

  const makeMain = (id: CalendarLang) => {
    setLangs((prev) => [id, ...prev.filter((l) => l !== id)]);
  };

  const pickLayout = (id: CalendarLayoutId) => {
    setLayout(id);
    const first = sizesForLayout(id)[0];
    if (first) setSizeId(first.id);
  };

  const onLogoFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setLogo(await readFileAsDataUrl(file));
    } catch {
      setLogo('');
    }
  };

  const onCoverPhotoFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setCoverPhoto(await readFileAsDataUrl(file));
    } catch {
      setCoverPhoto('');
    }
  };

  const onMonthPhotoFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      setPhotos((prev) => ({ ...prev, [photoMonth]: url }));
    } catch {
      // Keep the existing photos; a failed read adds nothing.
    }
  };

  const addCustom = () => {
    const title = customTitle.trim();
    if (!title || !customDate) return;
    setCustoms((prev) => [...prev, { id: newId(), date: customDate, title }]);
    setCustomTitle('');
  };

  const exportPdf = async () => {
    setPdfBusy(true);
    setPdfError('');
    setPdfDone(false);
    try {
      const images: (string | null)[] = [];
      for (const el of pageRefs.current.slice(0, previewPages.length)) {
        if (!el) {
          images.push(null);
          continue;
        }
        try {
          const html2canvas = (await import('html2canvas')).default;
          const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#ffffff' });
          images.push(canvas.toDataURL('image/png'));
        } catch {
          // One failed page never kills the export — that page falls
          // back to a plain Latin page, footer still included.
          images.push(null);
        }
      }
      const bytes = await buildCalendarPdf({
        year,
        size,
        layout,
        pageImages: images,
        printNote: PRINT_NOTE_EN,
      });
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `calendar-maker-${year}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      setPdfDone(true);
    } catch {
      setPdfError(
        t({
          bn: 'পিডিএফ বানানো যায়নি — আবার চেষ্টা করুন।',
          en: 'The PDF could not be made — please try again.',
        }),
      );
    } finally {
      setPdfBusy(false);
    }
  };

  const holidayName = (h: { nameBn: string; nameEn: string }): string =>
    mainLang === 'bn' ? h.nameBn : h.nameEn;

  const renderClientBlock = (accent: string) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      {logo ? (
        <img src={logo} alt="" style={{ width: 56, height: 56, objectFit: 'contain' }} />
      ) : null}
      <div style={{ flex: '1 1 160px', minWidth: 0 }}>
        {clientName ? (
          <div style={{ fontSize: 18, fontWeight: 800, color: accent, overflowWrap: 'break-word' }}>{clientName}</div>
        ) : null}
        {clientAddress ? <div style={{ fontSize: 12, color: '#555555' }}>{clientAddress}</div> : null}
        {clientPhone ? <div style={{ fontSize: 12, color: '#555555' }}>{clientPhone}</div> : null}
        {clientWebsite ? <div style={{ fontSize: 12, color: '#555555' }}>{clientWebsite}</div> : null}
      </div>
      {showQr && qrDataUrl ? (
        <img src={qrDataUrl} alt="QR" style={{ width: 64, height: 64 }} />
      ) : null}
    </div>
  );

  const renderMonthGrid = (monthIndex: number) => {
    const m = calendar.months[monthIndex];
    const accent = monthColour(m.month);
    const weekdays = WEEKDAYS[mainLang];
    return (
      <div key={m.month}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
          <h3 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: accent }}>
            {monthTitle(year, m.month, mainLang)}
          </h3>
          <span style={{ fontSize: 13, color: '#555555' }}>
            {m.days.map((d) => d.bangla.month).filter((v, i, a) => a.indexOf(v) === i).map((bm) => banglaMonthName(bm, mainLang === 'ar' ? 'en' : mainLang)).join(' · ')}
          </span>
        </div>
        {photos[m.month] ? (
          <img src={photos[m.month]} alt="" style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 6, marginTop: 10 }} />
        ) : null}
        <table style={gridTableStyle}>
          <thead>
            <tr>
              {weekdays.map((w) => (
                <th key={w} style={gridHeadCellStyle(accent)}>
                  {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {m.grid.weeks.map((week, wi) => (
              <tr key={wi}>
                {week.map((dayNum, ci) => {
                  if (dayNum === null) return <td key={ci} style={{ border: '1px solid #e5e0cf' }} />;
                  const d = m.days[dayNum - 1];
                  const holidayText = d.holidays
                    .map((h) => `${holidayName(h)}${h.islamic ? ' *' : ''}${h.estimated ? ' (আনুমানিক)' : ''}`)
                    .join(', ');
                  const customText = d.customs.map((c) => c.title).join(', ');
                  return (
                    <td key={ci} style={gridCellStyle(d.isWeekend, d.holidays.length > 0)}>
                      <div style={{ fontSize: 15, fontWeight: 800, color: d.holidays.length > 0 ? '#8a6100' : '#202b33', lineHeight: 1.1 }}>
                        {toLocalizedDigits(d.day, mainLang)}
                      </div>
                      <div style={{ fontSize: 10, color: '#555555', lineHeight: 1.25 }}>
                        {formatBanglaDate(d.bangla, mainLang)}
                      </div>
                      <div style={{ fontSize: 10, color: '#555555', lineHeight: 1.25 }}>
                        {formatHijri(d.hijri, mainLang)}
                      </div>
                      {holidayText ? (
                        <div style={{ fontSize: 9, color: '#8a6100', fontWeight: 700, lineHeight: 1.25 }}>{holidayText}</div>
                      ) : null}
                      {customText ? (
                        <div style={{ fontSize: 9, color: GREEN, fontWeight: 700, lineHeight: 1.25 }}>◆ {customText}</div>
                      ) : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderPage = (pageIndex: number) => {
    const page = previewPages[pageIndex];
    const accent = page.month > 0 ? monthColour(page.month) : singleColour;
    return (
      <div
        key={`${page.kind}-${page.month}-${pageIndex}`}
        ref={(el) => {
          pageRefs.current[pageIndex] = el;
        }}
        style={pageStyle(ratio)}
      >
        {page.kind === 'cover' ? (
          <div style={{ textAlign: 'center', paddingTop: 24 }}>
            {coverPhoto ? (
              <img src={coverPhoto} alt="" style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 6 }} />
            ) : null}
            <div style={{ fontSize: 54, fontWeight: 800, color: accent, lineHeight: 1.1, marginTop: 16 }}>
              {toLocalizedDigits(year, mainLang)}
            </div>
            <div style={{ fontSize: 16, color: '#555555', marginTop: 6 }}>
              {t({ bn: 'ক্যালেন্ডার', en: 'Calendar' })}
              {country !== 'OTHER' ? ` · ${mainLang === 'bn' ? countryInfo(country).nameBn : countryInfo(country).nameEn}` : ''}
            </div>
            <div style={{ marginTop: 20, textAlign: 'left' }}>{renderClientBlock(accent)}</div>
          </div>
        ) : null}
        {page.kind === 'month' ? (
          <>
            {renderClientBlock(accent)}
            <div style={{ marginTop: 12 }}>{renderMonthGrid(page.month - 1)}</div>
          </>
        ) : null}
        {page.kind === 'poster' ? (
          <>
            {renderClientBlock(accent)}
            <h3 style={{ margin: '12px 0 0', fontSize: 22, fontWeight: 800, color: accent }}>
              {toLocalizedDigits(year, mainLang)}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 10 }}>
              {calendar.months.map((m) => (
                <div key={m.month} style={{ border: '1px solid #e5e0cf', borderRadius: 4, padding: 6 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: monthColour(m.month) }}>
                    {gregorianMonthName(m.month, mainLang === 'bn' ? 'bn' : 'en')}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1, marginTop: 4 }}>
                    {m.grid.weeks.flat().map((dayNum, i) => (
                      <div
                        key={i}
                        style={{
                          fontSize: 9,
                          textAlign: 'center',
                          padding: '1px 0',
                          background: dayNum !== null && m.days[dayNum - 1].holidays.length > 0 ? '#fbf3e2' : 'transparent',
                          fontWeight: dayNum !== null && m.days[dayNum - 1].holidays.length > 0 ? 700 : 400,
                        }}
                      >
                        {dayNum === null ? '' : toLocalizedDigits(dayNum, mainLang)}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : null}
        {page.kind === 'notes' ? (
          <>
            <h3 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: accent }}>
              {mainLang === 'bn' ? 'নোট' : mainLang === 'ar' ? 'ملاحظات' : 'Notes'}
            </h3>
            <p style={{ fontSize: 13, color: '#555555', margin: '6px 0 0' }}>
              {t({
                bn: 'এই পাতায় নিজের মতো করে লিখুন।',
                en: 'Write your own notes on this page.',
              })}
            </p>
            <div style={{ marginTop: 14 }}>
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} style={{ height: 34, borderBottom: '1px solid #c9c2ab' }} />
              ))}
            </div>
          </>
        ) : null}
        <div style={footerStyle}>{CALENDAR_FOOTER}</div>
      </div>
    );
  };

  return (
    <div>
      <ToolSection
        id="calendar-maker-settings"
        titleBn="ক্যালেন্ডার সাজান"
        titleEn="Design your calendar"
        descBn="বছর, ভাষা, দেশ, ডিজাইন আর ছাপার মাপ বাছুন — নিচে সরাসরি প্রিভিউ দেখাবে।"
        descEn="Pick the year, languages, country, design and print size — the preview below updates live."
      >
        <div style={sectionGridStyle}>
          <div>
            <label htmlFor="cm-year" style={labelStyle}>
              {t({ bn: 'বছর', en: 'Year' })}
            </label>
            <select
              id="cm-year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              style={inputStyle}
            >
              {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            {!verifiedYear ? (
              <p style={noteStyle}>
                {t({
                  bn: 'এই বছরের ছুটির তালিকা যাচাই করা হয়নি — শুধু ২০২৭ সালের ছুটি যাচাই করা আছে। এই বছরের ছুটি নিজে যোগ করুন।',
                  en: 'Holidays for this year are not verified — only 2027 holidays are verified. Add this year’s holidays yourself.',
                })}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="cm-country" style={labelStyle}>
              {t({ bn: 'ছুটির দেশ', en: 'Holiday country' })}
            </label>
            <select
              id="cm-country"
              value={country}
              onChange={(e) => setCountry(e.target.value as CountryCode | 'OTHER')}
              style={inputStyle}
            >
              {HOLIDAY_COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.nameBn} ({c.nameEn})
                </option>
              ))}
              <option value="OTHER">
                {t({ bn: 'অন্য দেশ (নিজে যোগ করুন)', en: 'Another country (add yourself)' })}
              </option>
            </select>
            {country === 'PK' ? (
              <p style={noteStyle}>
                {t({
                  bn: 'পাকিস্তানের ২০২৭ সালের বিজ্ঞপ্তি এখনো প্রকাশিত হয়নি — ইসলামি ছুটিগুলো অনুমান, ±১ দিন সরতে পারে। নিজে যাচাই করে নিন।',
                  en: 'Pakistan’s 2027 circular is not yet published — the Islamic holidays are estimates and may shift ±1 day. Please confirm them yourself.',
                })}
              </p>
            ) : null}
            {noVerifiedHolidays ? (
              <p style={noteStyle}>
                {t({
                  bn: 'এই দেশের ছুটির তালিকা যাচাই করা যায়নি — নিজে যোগ করুন। নোটের পাতা যোগ করা হয়েছে।',
                  en: 'This country’s holiday list could not be verified — add it yourself. A Notes page has been added.',
                })}
              </p>
            ) : null}
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <span style={labelStyle}>
            {t({ bn: 'ভাষা (প্রথমটি প্রধান ভাষা)', en: 'Languages (first is the main language)' })}
          </span>
          <div style={chipRowStyle}>
            {CALENDAR_LANGS.map((l) => {
              const idx = langs.indexOf(l.id);
              const active = idx >= 0;
              return (
                <span key={l.id} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                  <button type="button" onClick={() => toggleLang(l.id)} style={chipStyle(active)} aria-pressed={active}>
                    {active ? `${idx + 1}. ` : ''}
                    {l.labelBn} · {l.labelEn}
                  </button>
                  {active && idx > 0 ? (
                    <button type="button" onClick={() => makeMain(l.id)} style={{ ...chipStyle(false), padding: '8px 10px' }}>
                      {t({ bn: 'প্রধান করুন', en: 'Make main' })}
                    </button>
                  ) : null}
                </span>
              );
            })}
          </div>
          <p style={noteStyle}>
            {t({
              bn: 'প্রতিদিনের বাংলা তারিখ ও হিজরি তারিখ সবসময় দেখাবে।',
              en: 'Every day always shows its Bangla date and Hijri date.',
            })}
          </p>
        </div>

        <div style={{ marginTop: 16 }}>
          <span style={labelStyle}>{t({ bn: 'ডিজাইন', en: 'Design' })}</span>
          <div style={chipRowStyle}>
            {CALENDAR_LAYOUTS.map((l) => (
              <button key={l.id} type="button" onClick={() => pickLayout(l.id)} style={chipStyle(layout === l.id)} aria-pressed={layout === l.id}>
                {t({ bn: l.labelBn, en: l.labelEn })}
              </button>
            ))}
          </div>
          <p style={noteStyle}>
            {t({
              bn: CALENDAR_LAYOUTS.find((l) => l.id === layout)?.descBn ?? '',
              en: CALENDAR_LAYOUTS.find((l) => l.id === layout)?.descEn ?? '',
            })}
          </p>
        </div>

        <div style={{ marginTop: 16 }}>
          <label htmlFor="cm-size" style={labelStyle}>
            {t({ bn: 'ছাপার মাপ (পিডিএফ)', en: 'Print size (PDF)' })}
          </label>
          <select id="cm-size" value={sizeId} onChange={(e) => setSizeId(e.target.value)} style={inputStyle}>
            {sizes.map((s) => (
              <option key={s.id} value={s.id}>
                {t({ bn: s.labelBn, en: s.labelEn })} — {s.widthMm} × {s.heightMm} mm
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginTop: 16 }}>
          <span style={labelStyle}>{t({ bn: 'রং', en: 'Colour' })}</span>
          <div style={chipRowStyle}>
            <button type="button" onClick={() => setColourMode('single')} style={chipStyle(colourMode === 'single')}>
              {t({ bn: 'পুরো ক্যালেন্ডারে এক রং', en: 'One colour for the whole calendar' })}
            </button>
            <button type="button" onClick={() => setColourMode('perMonth')} style={chipStyle(colourMode === 'perMonth')}>
              {t({ bn: 'প্রতি মাসে আলাদা রং', en: 'A different colour per month' })}
            </button>
          </div>
          <div style={{ ...chipRowStyle, marginTop: 10 }}>
            {CALENDAR_COLOURS.map((c) => (
              <button
                key={c.hex}
                type="button"
                title={t({ bn: c.labelBn, en: c.labelEn })}
                aria-label={t({ bn: c.labelBn, en: c.labelEn })}
                onClick={() => {
                  if (colourMode === 'single') setSingleColour(c.hex);
                }}
                style={swatchStyle(c.hex, colourMode === 'single' && singleColour === c.hex)}
              />
            ))}
            <input
              type="color"
              value={singleColour}
              onChange={(e) => setSingleColour(e.target.value)}
              aria-label={t({ bn: 'নিজের রং বাছুন', en: 'Pick your own colour' })}
              style={{ width: 40, height: 40, padding: 0, border: '2px solid #d8d8d8', borderRadius: '50%', background: 'none', cursor: 'pointer' }}
            />
          </div>
          <p style={noteStyle}>
            {t({
              bn: 'ক্যালেন্ডার বানানোর পরেও রং বদলানো যাবে।',
              en: 'You can change the colour even after making the calendar.',
            })}
          </p>
          {colourMode === 'perMonth' ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginTop: 10 }}>
              {calendar.months.map((m) => (
                <label key={m.month} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                  <input
                    type="color"
                    value={monthColours[m.month] ?? singleColour}
                    onChange={(e) => setMonthColours((prev) => ({ ...prev, [m.month]: e.target.value }))}
                    style={{ width: 32, height: 32, padding: 0, border: '1px solid #d8d8d8', borderRadius: 6, background: 'none', cursor: 'pointer' }}
                  />
                  {gregorianMonthName(m.month, 'bn')}
                </label>
              ))}
            </div>
          ) : null}
        </div>
      </ToolSection>

      <ToolSection
        id="calendar-maker-branding"
        titleBn="নিজের তথ্য, লোগো ও ছবি"
        titleEn="Your details, logo and photos"
        descBn="ক্লায়েন্টের নাম, ঠিকানা, ফোন, ওয়েবসাইট, লোগো ও কিউআর কোড — সব পাতায় দেখাবে। ছবি আপনার নিজের হতে হবে; কোনো ছবি আগে থেকে দেওয়া নেই।"
        descEn="Client name, address, phone, website, logo and QR code — shown on every page. Photos must be your own; none are built in."
      >
        <div style={sectionGridStyle}>
          <div>
            <label htmlFor="cm-name" style={labelStyle}>
              {t({ bn: 'নাম', en: 'Name' })}
            </label>
            <input id="cm-name" value={clientName} onChange={(e) => setClientName(e.target.value)} style={inputStyle} placeholder={t({ bn: 'যেমন: রহিম উদ্দিন', en: 'e.g. Rahim Uddin' })} />
          </div>
          <div>
            <label htmlFor="cm-phone" style={labelStyle}>
              {t({ bn: 'ফোন', en: 'Phone' })}
            </label>
            <input id="cm-phone" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} style={inputStyle} placeholder="01XXXXXXXXX" />
          </div>
          <div>
            <label htmlFor="cm-address" style={labelStyle}>
              {t({ bn: 'ঠিকানা', en: 'Address' })}
            </label>
            <input id="cm-address" value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label htmlFor="cm-website" style={labelStyle}>
              {t({ bn: 'ওয়েবসাইট', en: 'Website' })}
            </label>
            <input id="cm-website" value={clientWebsite} onChange={(e) => setClientWebsite(e.target.value)} style={inputStyle} placeholder="https://" />
          </div>
        </div>
        <div style={{ ...sectionGridStyle, marginTop: 12 }}>
          <div>
            <label htmlFor="cm-logo" style={labelStyle}>
              {t({ bn: 'লোগো (শুধু আপনার ব্রাউজারে থাকবে)', en: 'Logo (stays only in your browser)' })}
            </label>
            <input id="cm-logo" type="file" accept="image/*" onChange={onLogoFile} style={inputStyle} />
            {logo ? (
              <p style={noteStyle}>{t({ bn: 'লোগো যোগ হয়েছে।', en: 'Logo added.' })}</p>
            ) : null}
          </div>
          <div>
            <label htmlFor="cm-cover-photo" style={labelStyle}>
              {t({ bn: 'কভারের ছবি (নিজের ছবি)', en: 'Cover photo (your own photo)' })}
            </label>
            <input id="cm-cover-photo" type="file" accept="image/*" onChange={onCoverPhotoFile} style={inputStyle} />
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 15, fontWeight: 700 }}>
            <input type="checkbox" checked={showQr} onChange={(e) => setShowQr(e.target.checked)} />
            {t({ bn: 'প্রতি পাতায় কিউআর কোড দেখান', en: 'Show a QR code on every page' })}
          </label>
          {showQr ? (
            <div style={{ marginTop: 8 }}>
              <label htmlFor="cm-qr" style={labelStyle}>
                {t({ bn: 'কিউআর কোডের লেখা / লিংক', en: 'QR code text / link' })}
              </label>
              <input id="cm-qr" value={qrText} onChange={(e) => setQrText(e.target.value)} style={inputStyle} placeholder="https://eduvelto.com" />
            </div>
          ) : null}
        </div>
        <div style={{ marginTop: 12 }}>
          <span style={labelStyle}>{t({ bn: 'মাসের ছবি (নিজের ছবি)', en: 'Month photo (your own photo)' })}</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <select value={photoMonth} onChange={(e) => setPhotoMonth(Number(e.target.value))} style={{ ...inputStyle, width: 'auto' }} aria-label={t({ bn: 'মাস', en: 'Month' })}>
              {calendar.months.map((m) => (
                <option key={m.month} value={m.month}>
                  {gregorianMonthName(m.month, 'bn')}
                </option>
              ))}
            </select>
            <input type="file" accept="image/*" onChange={onMonthPhotoFile} style={{ ...inputStyle, width: 'auto' }} aria-label={t({ bn: 'ছবি বাছুন', en: 'Choose a photo' })} />
          </div>
          {Object.keys(photos).length > 0 ? (
            <p style={noteStyle}>
              {t({ bn: 'ছবি যোগ হয়েছে: ', en: 'Photos added for: ' })}
              {Object.keys(photos).map((m) => gregorianMonthName(Number(m), 'bn')).join(', ')}
            </p>
          ) : null}
          <p style={noteStyle}>
            {t({
              bn: 'এই টুলে কোনো ছবি আগে থেকে দেওয়া নেই — শুধু আপনার নিজের তোলা বা নিজের অধিকারের ছবি ব্যবহার করুন।',
              en: 'No photos are built into this tool — use only photos you took yourself or have the rights to.',
            })}
          </p>
        </div>
      </ToolSection>

      <ToolSection
        id="calendar-maker-events"
        titleBn="নিজের তারিখ ও ছুটি"
        titleEn="Your own dates and holidays"
        descBn="নিজের অনুষ্ঠান বা ছুটির দিন যোগ করুন — সেগুলো ক্যালেন্ডারে আলাদা চিহ্ন দিয়ে দেখাবে।"
        descEn="Add your own occasions or holidays — they show on the calendar with a distinct mark."
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <input type="date" value={customDate} onChange={(e) => setCustomDate(e.target.value)} style={{ ...inputStyle, width: 'auto' }} aria-label={t({ bn: 'তারিখ', en: 'Date' })} />
          <input
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            style={{ ...inputStyle, flex: '1 1 200px' }}
            placeholder={t({ bn: 'যেমন: বাবার জন্মদিন', en: 'e.g. Father’s birthday' })}
            aria-label={t({ bn: 'অনুষ্ঠানের নাম', en: 'Occasion name' })}
          />
          <button type="button" onClick={addCustom} style={{ ...chipStyle(true), border: `2px solid ${GREEN}`, background: GREEN, color: '#ffffff' }}>
            {t({ bn: 'যোগ করুন', en: 'Add' })}
          </button>
        </div>
        {customs.length > 0 ? (
          <ul style={{ margin: '12px 0 0', paddingLeft: 20 }}>
            {customs.map((c) => (
              <li key={c.id} style={{ fontSize: 15, marginBottom: 4 }}>
                {c.date} — {c.title}{' '}
                <button type="button" onClick={() => setCustoms((prev) => prev.filter((x) => x.id !== c.id))} style={{ border: 'none', background: 'none', color: '#B00020', cursor: 'pointer', fontSize: 14 }}>
                  {t({ bn: 'মুছুন', en: 'Remove' })}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <p style={noteStyle}>
          {t({
            bn: `এই বছরে ${holidaysThisYear.length}টি ছুটির দিন দেখানো হচ্ছে। * চিহ্ন মানে চাঁদ দেখার উপর নির্ভরশীল — ±১ দিন সরতে পারে।`,
            en: `Showing ${holidaysThisYear.length} holidays this year. * means moon-sighting dependent — it may shift ±1 day.`,
          })}
        </p>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 15, fontWeight: 700, marginTop: 8 }}>
          <input type="checkbox" checked={includeNotes} onChange={(e) => setIncludeNotes(e.target.checked)} />
          {t({ bn: 'লাইন দেওয়া নোটের পাতা যোগ করুন', en: 'Add a lined Notes page' })}
        </label>
      </ToolSection>

      <ToolSection
        id="calendar-maker-preview"
        titleBn="লাইভ প্রিভিউ"
        titleEn="Live preview"
        descBn="এইভাবেই ছাপা হবে — প্রতিটি পাতার নিচে Eduvelto.com লেখা থাকবে।"
        descEn="This is how it will print — every page carries Eduvelto.com at the bottom."
      >
        <div style={chipRowStyle}>
          <button type="button" onClick={() => setMockup('wall')} style={chipStyle(mockup === 'wall')}>
            {t({ bn: 'দেয়াল মকআপ', en: 'Wall mockup' })}
          </button>
          <button type="button" onClick={() => setMockup('desk')} style={chipStyle(mockup === 'desk')}>
            {t({ bn: 'ডেস্ক মকআপ', en: 'Desk mockup' })}
          </button>
        </div>
        <div
          style={{
            marginTop: 16,
            display: 'grid',
            gap: 20,
            background: mockup === 'wall' ? '#e8e0cf' : CREAM,
            padding: 20,
            borderRadius: 12,
            transform: mockup === 'desk' ? 'perspective(900px) rotateX(4deg)' : undefined,
            transformOrigin: 'top center',
          }}
        >
          {previewPages.map((_, i) => renderPage(i))}
        </div>
        {mockup === 'desk' ? (
          <p style={noteStyle}>
            {t({
              bn: 'ডেস্ক মকআপ: টেবিলে রাখলে ক্যালেন্ডারটি এমন দেখাবে (প্রিভিউ মাত্র)।',
              en: 'Desk mockup: this is how the calendar will look standing on a desk (preview only).',
            })}
          </p>
        ) : null}
      </ToolSection>

      <div style={resultStyle}>
        <button
          type="button"
          onClick={exportPdf}
          disabled={pdfBusy}
          style={{
            minHeight: 48,
            padding: '12px 24px',
            borderRadius: 10,
            border: 'none',
            background: GREEN,
            color: '#ffffff',
            fontSize: 16,
            fontWeight: 800,
            cursor: pdfBusy ? 'wait' : 'pointer',
          }}
        >
          {pdfBusy
            ? t({ bn: 'পিডিএফ বানানো হচ্ছে…', en: 'Making the PDF…' })
            : t({ bn: 'পিডিএফ ডাউনলোড করুন', en: 'Download PDF' })}
        </button>
        {pdfDone ? (
          <p style={noteStyle}>{t({ bn: 'পিডিএফ ডাউনলোড হয়েছে।', en: 'The PDF has downloaded.' })}</p>
        ) : null}
        {pdfError ? <p style={{ ...noteStyle, color: '#B00020' }}>{pdfError}</p> : null}
        <p style={noteStyle}>
          {t({
            bn: 'ছাপার নোট: এই পিডিএফ ব্রাউজারেই তৈরি, RGB রঙে। ব্রাউজারে আসল CMYK সম্ভব নয় — ছাপার দোকানকে RGB ফাইলটিই দিন। পাতার কিনারা থেকে ৩ মিমি ভেতরে নিরাপদ জায়গা রাখা হয়েছে। পিডিএফে বাংলা/আরবি লেখা প্রিভিউয়ের মতোই ছবি হিসেবে থাকে, তাই ঠিকভাবে দেখাবে।',
            en: 'Print note: this PDF is made in the browser, in RGB colours. True CMYK is not possible in a browser — give the printer this RGB file. A 3 mm safe margin is kept inside the page edge. Bangla/Arabic text stays in the PDF as an image of the preview, so it prints correctly.',
          })}
        </p>
        <p style={noteStyle}>
          {t({
            bn: 'যা এই টুলে নেই: পাতা উল্টানো ভিডিও, ইলাস্ট্রেটর সংযোগ, .ai ফাইল ও PDF/X-4 ক্রপ মার্ক।',
            en: 'Not in this tool: page-turning video, Illustrator integration, .ai files and PDF/X-4 crop marks.',
          })}
        </p>
      </div>
    </div>
  );
}
