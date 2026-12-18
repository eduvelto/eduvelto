// Eduvelto — Bangladesh government holidays 2026 (Phase 3.1,
// 18 Dec 2026). Route /:lang/holidays — a real content page, not
// a tool: the announced 2026 list (general + executive-order,
// dates listed individually, no total claimed — see
// lib/holidays2026.ts for why), whether today is a holiday, the
// next holiday, the moon-sighting note, the source link, and FAQ
// (shared with the FAQPage JSON-LD in lib/seo.ts so schema and
// visible text always match).

import { useEffect, useState } from 'react';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { dhakaDayKey } from '../lib/dhakaDate';
import {
  HOLIDAYS_2026,
  HOLIDAYS_2026_SOURCE_URL,
  HOLIDAYS_FAQ,
  holidayOn,
  nextHolidayAfter,
  type Holiday2026,
} from '../lib/holidays2026';

const MONTHS_BN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS_BN = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function bnDigits(text: string): string {
  return text.replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

/** '2026-02-21' -> '২১ ফেব্রুয়ারি ২০২৬, শনিবার' / '21 February 2026, Saturday'. */
export function formatHolidayDate(date: string, lang: string): string {
  const [year, month, day] = date.split('-').map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  if (lang === 'bn') {
    return bnDigits(`${day} ${MONTHS_BN[month - 1]} ${year}`) + `, ${WEEKDAYS_BN[weekday]}`;
  }
  return `${day} ${MONTHS_EN[month - 1]} ${year}, ${WEEKDAYS_EN[weekday]}`;
}

function typeLabel(holiday: Holiday2026, lang: string): string {
  if (holiday.type === 'both') return lang === 'bn' ? 'সাধারণ + নির্বাহী আদেশে' : 'General + executive order';
  if (holiday.type === 'executive') return lang === 'bn' ? 'নির্বাহী আদেশে' : 'By executive order';
  return lang === 'bn' ? 'সাধারণ ছুটি' : 'General holiday';
}

export default function HolidaysPage() {
  const { lang, t } = useLanguage();
  const bn = lang === 'bn';
  // "Today" is the Asia/Dhaka calendar day. State starts from the
  // render-time value (prerender bakes that day's answer into the
  // static HTML) and refreshes on mount, so a visitor opening a
  // prerendered page on a later day still sees today's answer.
  const [todayKey, setTodayKey] = useState(() => dhakaDayKey(Date.now()));
  useEffect(() => {
    setTodayKey(dhakaDayKey(Date.now()));
  }, []);
  const today = holidayOn(todayKey);
  const next = nextHolidayAfter(todayKey);

  return (
    <PageShell
      titleBn="সরকারি ছুটির তালিকা ২০২৬ — আজকে কি সরকারি ছুটি?"
      titleEn="Bangladesh Government Holidays 2026 — Is Today a Holiday?"
      wide
    >
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', lineHeight: 1.7 }}>
        {t({
          bn: 'বাংলাদেশ সরকারের ঘোষিত ২০২৬ সালের সরকারি ছুটির তালিকা — সাধারণ ছুটি ও নির্বাহী আদেশে ছুটি, তারিখ অনুযায়ী সাজানো।',
          en: 'The Bangladesh government holiday list for 2026 as announced — general holidays and holidays by executive order, in date order.',
        })}
      </p>

      <Card style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '0 0 10px' }}>
          {t({ bn: 'আজকে কি সরকারি ছুটি?', en: 'Is today a government holiday?' })}
        </h2>
        <p style={{ fontSize: 16, lineHeight: 1.75, color: 'var(--ink)', margin: 0 }}>
          {today
            ? bn
              ? `হ্যাঁ — আজ (${formatHolidayDate(todayKey, lang)}) সরকারি ছুটি: ${today.nameBn}।`
              : `Yes — today (${formatHolidayDate(todayKey, lang)}) is a government holiday: ${today.nameEn}.`
            : bn
              ? `না — আজ (${formatHolidayDate(todayKey, lang)}) সরকারি ছুটির তালিকায় নেই।`
              : `No — today (${formatHolidayDate(todayKey, lang)}) is not on the government holiday list.`}
        </p>
        {next ? (
          <p style={{ fontSize: 16, lineHeight: 1.75, color: 'var(--ink)', margin: '8px 0 0' }}>
            {bn
              ? `পরের সরকারি ছুটি: ${next.holiday.nameBn} — ${formatHolidayDate(next.holiday.date, lang)} (আর ${bnDigits(String(next.daysUntil))} দিন বাকি)।`
              : `Next government holiday: ${next.holiday.nameEn} — ${formatHolidayDate(next.holiday.date, lang)} (${next.daysUntil} ${next.daysUntil === 1 ? 'day' : 'days'} away).`}
          </p>
        ) : (
          <p style={{ fontSize: 16, lineHeight: 1.75, color: 'var(--ink)', margin: '8px 0 0' }}>
            {t({
              bn: '২০২৬ সালের ঘোষিত তালিকার আর কোনো ছুটি বাকি নেই।',
              en: 'No holidays remain on the announced 2026 list.',
            })}
          </p>
        )}
      </Card>

      <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '0 0 12px' }}>
        {t({ bn: '২০২৬ সালের সরকারি ছুটির তালিকা', en: 'Government holidays in 2026' })}
      </h2>
      <div style={{ overflowX: 'auto', marginBottom: 20 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15, lineHeight: 1.6 }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '2px solid var(--line)', color: 'var(--heading)' }}>
                {t({ bn: 'তারিখ', en: 'Date' })}
              </th>
              <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '2px solid var(--line)', color: 'var(--heading)' }}>
                {t({ bn: 'ছুটির নাম', en: 'Holiday' })}
              </th>
              <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '2px solid var(--line)', color: 'var(--heading)' }}>
                {t({ bn: 'ধরন', en: 'Type' })}
              </th>
            </tr>
          </thead>
          <tbody>
            {HOLIDAYS_2026.map((holiday) => (
              <tr key={holiday.date} style={holiday.date === todayKey ? { fontWeight: 700 } : undefined}>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid var(--line)', color: 'var(--ink)', whiteSpace: 'nowrap' }}>
                  {formatHolidayDate(holiday.date, lang)}
                </td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid var(--line)', color: 'var(--ink)' }}>
                  {bn ? holiday.nameBn : holiday.nameEn}
                  {holiday.moonDependent ? ' *' : ''}
                </td>
                <td style={{ padding: '8px 10px', borderBottom: '1px solid var(--line)', color: 'var(--ink)' }}>
                  {typeLabel(holiday, lang)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: '0 0 12px' }}>
        {t({
          bn: '* চাঁদ দেখার ওপর নির্ভরশীল ছুটির তারিখ প্রয়োজন অনুযায়ী বদলাতে পারে — সরকারি ঘোষণায় এ কথা বলা হয়েছে।',
          en: '* Dates of holidays that depend on the sighting of the moon may change as necessary — the government announcement says so.',
        })}
      </p>
      <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: '0 0 20px' }}>
        {t({ bn: 'উৎস: ', en: 'Source: ' })}
        <a href={HOLIDAYS_2026_SOURCE_URL} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600 }}>
          {t({
            bn: 'সরকারি ছুটির তালিকা ২০২৬ — The Daily Star-এ প্রকাশিত সরকারি ঘোষণা',
            en: 'Government announces official list of public holidays 2026 — The Daily Star',
          })}
        </a>
      </p>

      <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '0 0 12px' }}>
        {t({ bn: 'সচরাচর প্রশ্ন', en: 'Frequently asked questions' })}
      </h2>
      {HOLIDAYS_FAQ.map((item) => (
        <Card key={item.qEn} style={{ marginBottom: 14 }}>
          <h3 style={{ fontSize: 17, color: 'var(--heading)', margin: '0 0 8px' }}>{bn ? item.qBn : item.qEn}</h3>
          <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: 0 }}>{bn ? item.aBn : item.aEn}</p>
        </Card>
      ))}

      <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)', margin: '20px 0 0' }}>
        {t({ bn: 'কাজে লাগতে পারে: ', en: 'You may also need: ' })}
        <Link to="/tools/calendar-maker" style={{ fontWeight: 600 }}>
          {t({ bn: 'ক্যালেন্ডার মেকার', en: 'Calendar Maker' })}
        </Link>
        {' · '}
        <Link to="/tools/working-days-calculator" style={{ fontWeight: 600 }}>
          {t({ bn: 'কর্মদিবস ক্যালকুলেটর', en: 'Working Days Calculator' })}
        </Link>
      </p>
    </PageShell>
  );
}
