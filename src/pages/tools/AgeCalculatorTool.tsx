// Eduvelto — Age Calculator tool UI (landed 27 Nov 2026, A-tools).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// D-02 fix (preferred): standalone page reusing calculateAge() in src/lib/lifeCalculators.ts — the hub page keeps its own Age widget.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, CopyButton, ShareButton, WorkedSteps, ButtonRow, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { calculateAge } from '../../lib/lifeCalculators';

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





/** Parse YYYY-MM-DD strictly: Date rolls 2026-02-31 over to 3 Mar, so
 *  verify the components round-trip before trusting the date. */
function parseIsoDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getFullYear() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3])
    ? d
    : null;
}

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function AgeCalculatorTool() {
  const { t } = useLanguage();
  const [dob, setDob] = useState('2000-01-01');
  const [asOf, setAsOf] = useState(todayIso);
  const result = useMemo(() => {
    if (!dob || !asOf) return null;
    const parsed = parseIsoDate(dob);
    const ref = parseIsoDate(asOf);
    if (!parsed || !ref) return null;
    return calculateAge(parsed, ref);
  }, [dob, asOf]);

  const nextBirthday = useMemo(() => {
    if (!result || !dob || !asOf) return null;
    const birth = parseIsoDate(dob);
    const ref = parseIsoDate(asOf);
    if (!birth || !ref) return null;
    // Feb 29 birthdays fall on Mar 1 in non-leap years (Date rollover).
    let next = new Date(ref.getFullYear(), birth.getMonth(), birth.getDate());
    if (next.getTime() <= ref.getTime()) {
      next = new Date(ref.getFullYear() + 1, birth.getMonth(), birth.getDate());
    }
    const inDays = Math.round((next.getTime() - ref.getTime()) / 86_400_000);
    const iso = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
    return { iso, inDays, turning: next.getFullYear() - birth.getFullYear() };
  }, [result, dob, asOf]);

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="বয়স ক্যালকুলেটর" titleEn="Age Calculator" descBn="জন্মতারিখ দিয়ে বয়স বছর, মাস ও দিনে হিসাব করুন।" descEn="Calculate age in years, months and days from a date of birth." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="age-dob">{t({ bn: 'জন্মতারিখ', en: 'Date of birth' })}</label>
          <input id="age-dob" style={inputStyle} type="date" max={todayIso()} value={dob} onChange={(e) => setDob(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="age-asof">{t({ bn: 'কোন তারিখ পর্যন্ত (ডিফল্ট: আজ)', en: 'Age as of (default: today)' })}</label>
          <input id="age-asof" style={inputStyle} type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} />
        </div>
      </div>
      {result ? (
        <>
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t({ bn: 'বয়স', en: 'Age' })}</p>
            <p style={{ margin: 0, fontSize: '2rem', fontFamily: 'var(--font-head)', color: 'var(--teal-text)' }}>
              {result.years} {t({ bn: 'বছর', en: 'years' })} {result.months} {t({ bn: 'মাস', en: 'months' })} {result.days} {t({ bn: 'দিন', en: 'days' })}
            </p>
          </div>
          <Tiles items={[
            { labelBn: 'মোট দিন', labelEn: 'Total days', value: String(result.totalDays) },
            { labelBn: 'মোট পূর্ণ মাস', labelEn: 'Total full months', value: String(result.years * 12 + result.months) },
            { labelBn: 'মোট সপ্তাহ', labelEn: 'Total weeks', value: String(Math.floor(result.totalDays / 7)) },
          ]} />
          <WorkedSteps
            stepsBn={[
              `জন্মতারিখ ${dob} থেকে ${asOf} পর্যন্ত মোট ${result.totalDays} দিন।`,
              `পূর্ণ বছর ${result.years}, তারপর পূর্ণ মাস ${result.months}, তারপর বাকি দিন ${result.days}।`,
              `মোট সপ্তাহ = ${result.totalDays} ÷ 7 = ${Math.floor(result.totalDays / 7)} পূর্ণ সপ্তাহ, বাকি ${result.totalDays % 7} দিন।`,
              nextBirthday
                ? `পরবর্তী জন্মদিন ${nextBirthday.iso} — আরও ${nextBirthday.inDays} দিন পর, তখন বয়স হবে ${nextBirthday.turning} বছর।`
                : 'পরবর্তী জন্মদিন হিসাব করা যায়নি।',
            ]}
            stepsEn={[
              `From ${dob} to ${asOf} is ${result.totalDays} days in total.`,
              `That is ${result.years} full years, then ${result.months} full months, then ${result.days} remaining days.`,
              `Total weeks = ${result.totalDays} ÷ 7 = ${Math.floor(result.totalDays / 7)} full weeks and ${result.totalDays % 7} days.`,
              nextBirthday
                ? `Next birthday is ${nextBirthday.iso} — in ${nextBirthday.inDays} days, turning ${nextBirthday.turning}.`
                : 'Next birthday could not be worked out.',
            ]}
          />
          <ButtonRow><CopyButton text={`Age: ${result.years} years ${result.months} months ${result.days} days (${result.totalDays} days in total) as of ${asOf}`} labelBn="ফলাফল কপি করুন" labelEn="Copy result" /><ShareButton text={`Age: ${result.years} years ${result.months} months ${result.days} days (${result.totalDays} days in total) as of ${asOf}`} /></ButtonRow>
        </>
      ) : (
        <p style={errorStyle} role="alert">{t({ bn: 'সঠিক তারিখ দিন — জন্মতারিখ “কোন তারিখ পর্যন্ত” তারিখের পরে হতে পারবে না।', en: 'Enter valid dates — the date of birth cannot be after the “age as of” date.' })}</p>
      )}
      <p style={noteStyle}>{t({ bn: 'সরকারি চাকরির বয়সসীমার হিসাবের জন্য সরকারি চাকরির বয়স ক্যালকুলেটর টুলটি দেখুন।', en: 'For government-job age limits, see the government job age calculator tool.' })}</p>
    </section>
  );
}
