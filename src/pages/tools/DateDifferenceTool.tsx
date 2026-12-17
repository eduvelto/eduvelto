// Eduvelto — Date Difference Calculator tool UI (landed 27 Nov 2026, A-tools).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: dateDifference() + addDays() in src/lib/tools/dateTimeTools.ts (BD weekend Fri–Sat by default).
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, CopyButton, ButtonRow, ClearButton, ExampleButton, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { dateDifference, addDays, BD_WEEKEND_DAYS } from '../../lib/tools/dateTimeTools';

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const parseNum = parseLocalizedNumber;



export function DateDifferenceTool() {
  const { t } = useLanguage();
  const [from, setFrom] = useState('2026-11-25');
  const [to, setTo] = useState('2026-11-29');
  const [weekend, setWeekend] = useState<'bd' | 'intl'>('bd');
  const [includeEnd, setIncludeEnd] = useState(false);
  const [holidays, setHolidays] = useState('0');
  const [revStart, setRevStart] = useState('2026-11-25');
  const [revDays, setRevDays] = useState('30');

  const diff = useMemo(() => {
    try {
      const weekendDays = weekend === 'bd' ? BD_WEEKEND_DAYS : [0, 6];
      return dateDifference(from, to, weekendDays);
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Invalid dates' };
    }
  }, [from, to, weekend]);
  const weekendDays = weekend === 'bd' ? BD_WEEKEND_DAYS : [0, 6];
  const sign = 'days' in diff && diff.days < 0 ? -1 : 1;
  // Inclusive counting adds the far endpoint of the span (the end date
  // going forward, the start date going backward) to the day, working
  // and weekend counts alike — previously only one tile moved by 1.
  const farIso = 'days' in diff && diff.days < 0 ? from : to;
  const farParts = farIso.split('-').map(Number);
  const farWeekday = farParts.length === 3 ? new Date(Date.UTC(farParts[0], farParts[1] - 1, farParts[2])).getUTCDay() : -1;
  const inclusiveDays = 'days' in diff ? diff.days + (includeEnd ? sign : 0) : null;
  const inclusiveWorking = 'days' in diff ? diff.workingDays + (includeEnd && !weekendDays.includes(farWeekday) ? sign : 0) : null;
  const inclusiveWeekends = 'days' in diff ? diff.weekends + (includeEnd && weekendDays.includes(farWeekday) ? sign : 0) : null;
  const holidaysParsed = parseNum(holidays);
  const holidaysError = holidays.trim() === '' || holidaysParsed === null || !Number.isInteger(holidaysParsed) || holidaysParsed < 0
    || (inclusiveWorking !== null && holidaysParsed > Math.abs(inclusiveWorking));
  const workingAfterHolidays = !holidaysError && inclusiveWorking !== null && holidaysParsed !== null
    ? inclusiveWorking - sign * holidaysParsed : null;
  const rev = useMemo((): { end: string } | { error: string } => {
    const n = parseNum(revDays);
    if (n === null || !Number.isInteger(n)) return { error: 'whole-days' };
    try { return { end: addDays(revStart, n) }; } catch (e) { return { error: e instanceof Error ? e.message : 'Invalid date' }; }
  }, [revStart, revDays]);
  const clear = () => { setFrom(''); setTo(''); setHolidays('0'); setIncludeEnd(false); setRevStart(''); setRevDays(''); };
  const loadExample = () => { setFrom('2026-11-25'); setTo('2026-11-29'); setWeekend('bd'); setHolidays('0'); setIncludeEnd(false); setRevStart('2026-11-25'); setRevDays('30'); };

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="তারিখের পার্থক্য ক্যালকুলেটর" titleEn="Date Difference Calculator" descBn="দুটি তারিখের মধ্যে কত দিন, সপ্তাহ ও কর্মদিবস — সেটি বের করুন।" descEn="Find the days, weeks and working days between two dates." chipBn="বাংলাদেশের সাপ্তাহিক ছুটি: শুক্র–শনি" chipEn="Bangladesh weekend: Friday–Saturday" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="dd-from">{t({ bn: 'শুরুর তারিখ', en: 'Start date' })}</label>
          <input id="dd-from" style={inputStyle} type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="dd-to">{t({ bn: 'শেষের তারিখ', en: 'End date' })}</label>
          <input id="dd-to" style={inputStyle} type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="dd-weekend">{t({ bn: 'সাপ্তাহিক ছুটি', en: 'Weekend' })}</label>
          <select id="dd-weekend" style={inputStyle} value={weekend} onChange={(e) => setWeekend(e.target.value as 'bd' | 'intl')}>
            <option value="bd">{t({ bn: 'শুক্র–শনি (বাংলাদেশ)', en: 'Fri–Sat (Bangladesh)' })}</option>
            <option value="intl">{t({ bn: 'শনি–রবি', en: 'Sat–Sun' })}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="dd-holidays">{t({ bn: 'বাদ দিতে চান এমন সরকারি ছুটির দিন', en: 'Public holidays to subtract' })}</label>
          <input id="dd-holidays" style={inputStyle} type="text" min="0" inputMode="numeric" value={holidays} onChange={(e) => setHolidays(e.target.value)} placeholder="0" />
        </div>
      </div>
      <div style={{ marginTop: 12, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 15 }}>
          <input type="checkbox" checked={includeEnd} onChange={(e) => setIncludeEnd(e.target.checked)} />
          {t({ bn: 'শেষের দিনটিও গুনুন', en: 'Include the end date' })}
        </label>
      </div>
      {'error' in diff ? (
        <><p style={errorStyle} role="alert">{t({ bn: 'সঠিক তারিখ দিন — তারিখটি বাস্তবে থাকতে হবে (যেমন ৩০ ফেব্রুয়ারি হয় না)।', en: diff.error })}</p>
        <ButtonRow><ClearButton onClear={clear} /><ExampleButton onLoad={loadExample} /></ButtonRow></>
      ) : (
        <>
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t({ bn: 'দিনের পার্থক্য', en: 'Difference in days' })}</p>
            <p style={{ margin: 0, fontSize: '2rem', fontFamily: 'var(--font-head)', color: 'var(--teal-text)' }}>{inclusiveDays} {t({ bn: 'দিন', en: 'days' })}</p>
            <p style={{ margin: '8px 0 0', fontSize: 15 }}>{t({ bn: `ক্যালেন্ডার হিসাব: ${diff.calendar.years} বছর ${diff.calendar.months} মাস ${diff.calendar.days} দিন`, en: `Calendar breakdown: ${diff.calendar.years}y ${diff.calendar.months}m ${diff.calendar.days}d` })}</p>
            {diff.days < 0 ? <p style={{ margin: '4px 0 0', fontSize: 14, color: '#b3261e' }}>{t({ bn: 'শেষের তারিখ শুরুর আগে — মানটি ঋণাত্মক দেখানো হচ্ছে।', en: 'The end date is before the start — the value is shown as negative.' })}</p> : null}
          </div>
          {holidaysError ? <p style={errorStyle} role="alert">{t({ bn: 'ছুটির দিন পূর্ণসংখ্যায় লিখুন — ০ বা তার বেশি, কর্মদিবসের বেশি নয়।', en: 'Enter holidays as a whole number — 0 or more, and no more than the working days.' })}</p> : null}
          <Tiles items={[
            { labelBn: 'সপ্তাহ ও বাকি দিন', labelEn: 'Weeks and remaining days', value: `${diff.weeks} + ${diff.weekRemainderDays}` },
            { labelBn: 'মোট মাস (ক্যালেন্ডার)', labelEn: 'Total calendar months', value: String(diff.calendar.years * 12 + diff.calendar.months) },
            { labelBn: 'কর্মদিবস', labelEn: 'Working days', value: String(inclusiveWorking) },
            { labelBn: 'সাপ্তাহিক ছুটির দিন', labelEn: 'Weekend days', value: String(inclusiveWeekends) },
            { labelBn: 'ঘণ্টা', labelEn: 'Hours', value: String(diff.hours) },
            { labelBn: 'ছুটি বাদে কর্মদিবস', labelEn: 'Working days after holidays', value: workingAfterHolidays === null ? '—' : String(workingAfterHolidays) },
          ]} />
          <ButtonRow><CopyButton text={`${inclusiveDays} days (${diff.calendar.years}y ${diff.calendar.months}m ${diff.calendar.days}d), ${inclusiveWorking} working days`} labelBn="ফলাফল কপি করুন" labelEn="Copy result" /><ClearButton onClear={clear} /><ExampleButton onLoad={loadExample} /></ButtonRow>
        </>
      )}
      <div style={{ marginTop: 18 }}>
        <p style={{ fontSize: 15, fontWeight: 700, margin: '0 0 8px' }}>{t({ bn: 'উল্টো হিসাব — শুরুর তারিখ + দিন', en: 'Reverse — start date + days' })}</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle} htmlFor="dd-rev-start">{t({ bn: 'শুরুর তারিখ', en: 'Start date' })}</label>
            <input id="dd-rev-start" style={inputStyle} type="date" value={revStart} onChange={(e) => setRevStart(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="dd-rev-days">{t({ bn: 'দিন যোগ করুন', en: 'Add days' })}</label>
            <input id="dd-rev-days" style={inputStyle} type="text" inputMode="numeric" value={revDays} onChange={(e) => setRevDays(e.target.value)} placeholder="30" />
          </div>
        </div>
        {'end' in rev ? <p style={{ marginTop: 10, fontSize: 16 }}><strong>{t({ bn: 'শেষের তারিখ: ', en: 'End date: ' })}{rev.end}</strong></p>
          : <p style={errorStyle} role="alert">{t({ bn: 'শুরুর তারিখ ঠিক করুন ও দিন পূর্ণসংখ্যায় লিখুন (ঋণাত্মক হলে পেছনে যাবে)।', en: rev.error === 'whole-days' ? 'Enter the days as a whole number (negative goes backwards).' : rev.error })}</p>}
      </div>
      <p style={noteStyle}>{t({ bn: 'ডিফল্ট হিসাবে শেষের দিনটি গোনা হয় না (৩০ দিন মানে ১ নভেম্বর → ১ ডিসেম্বর)। সরকারি ছুটির তালিকা এখানে নেই — ছুটির দিন নিজে সংখ্যায় লিখে বাদ দিন।', en: 'By default the end date is not counted (30 days means 1 Nov → 1 Dec). There is no public-holiday list here — subtract holidays by typing the number yourself.' })}</p>
    </section>
  );
}
