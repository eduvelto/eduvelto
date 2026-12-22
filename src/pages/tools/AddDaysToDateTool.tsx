// Eduvelto — Add Days to a Date tool UI (Calc batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's
// PageShell (no own h1 / Breadcrumb). Engine:
// src/lib/tools/addDaysToDate.ts — the Bangla date comes from the
// shared banglaDate.ts (never re-derived). Add or subtract days,
// business days, weeks, months or years from a date and get the
// weekday.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, Tiles } from './toolUi';
import { PdfBatchLayout, ToolStepHeader, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle, toolCardStyle } from './PdfBatchLayout';
import {
  DATE_UNITS,
  addToDate,
  formatBanglaDate,
  formatGregorian,
  formatIso,
  parseIsoDate,
  weekdayName,
  type DateDirection,
  type DateUnit,
} from '../../lib/tools/addDaysToDate';
import { todayIso } from '../../lib/tools/businessDocs';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };

export function AddDaysToDateTool() {
  const { t, lang } = useLanguage();
  const bnEn: 'bn' | 'en' = lang === 'bn' ? 'bn' : 'en';
  const [startDate, setStartDate] = useState(todayIso());
  const [amount, setAmount] = useState('30');
  const [direction, setDirection] = useState<DateDirection>('add');
  const [unit, setUnit] = useState<DateUnit>('days');

  // Live-derived result (22 Dec 2026 audit fix): every field has a
  // default (today, 30, add, days), so the result shows on load and
  // updates as fields change — like the other calculators. Before,
  // result was null state set only by the run button, so the page
  // looked broken until the button was pressed.
  const outcome = useMemo(():
    | { kind: 'ok'; result: ReturnType<typeof addToDate> }
    | { kind: 'error'; message: { bn: string; en: string } } => {
    const start = parseIsoDate(startDate);
    if (!start) {
      return { kind: 'error', message: { bn: 'শুরুর তারিখটি ঠিক নয় — ক্যালেন্ডার থেকে বেছে নিন।', en: 'The start date is not valid — pick one from the calendar.' } };
    }
    // Bangla digits accepted (depth-7: type="number" rejected them,
    // and the library's English error leaked into the Bangla UI).
    const n = parseLocalizedNumber(amount);
    if (n === null || !Number.isInteger(n) || n < 0 || n > 100000) {
      return {
        kind: 'error',
        message: {
          bn: 'পরিমাণ ০ থেকে ১,০০,০০০-এর মধ্যে পূর্ণ সংখ্যায় লিখুন (বাংলা সংখ্যাও চলবে)।',
          en: 'Write the amount as a whole number from 0 to 100,000 (Bangla digits work too).',
        },
      };
    }
    try {
      return { kind: 'ok', result: addToDate(start, n, unit, direction) };
    } catch {
      return {
        kind: 'error',
        message: {
          bn: 'ফলাফলের তারিখ ০০০১–৯৯৯৯ সালের বাইরে চলে যাচ্ছে — পরিমাণ কমিয়ে আবার চেষ্টা করুন।',
          en: 'The result falls outside the years 0001–9999 — try a smaller amount.',
        },
      };
    }
  }, [startDate, amount, unit, direction]);
  const result = outcome.kind === 'ok' ? outcome.result : null;
  const error = outcome.kind === 'error' ? t(outcome.message) : null;

  // The layout's run button stays for consistency; the result is
  // already live, so pressing it changes nothing.
  function run(): void {}

  const resultText = result
    ? `${formatGregorian(result.date, bnEn)} — ${weekdayName(result.weekday, bnEn)} (${formatIso(result.date)})`
    : '';

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="তারিখে দিন যোগ করুন" titleEn="Add Days to a Date" descBn="কোনো তারিখের আগে বা পরে দিন, কর্মদিবস, সপ্তাহ, মাস বা বছর যোগ বা বিয়োগ করুন — সপ্তাহের দিনসহ ফল পান।" descEn="Add or subtract days, business days, weeks, months or years from a date and get the weekday." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={run}
        runDisabled={false}
        runLabelBn="তারিখ বের করুন"
        runLabelEn="Find the date"
        busyLabelBn="হিসাব হচ্ছে…"
        busyLabelEn="Calculating…"
        noteBn="মাস যোগ করলে একই দিনের সংখ্যা থাকে; সেই দিন না থাকলে (যেমন ৩১ ফেব্রুয়ারি) মাসের শেষ দিন ব্যবহার হয় আর নোটে জানানো হয়।"
        noteEn="Adding a month keeps the same day number. When that day does not exist, such as 31 February, the last day of the month is used and a note says so."
        dropZone={
          <div style={toolCardStyle}>
            <ToolStepHeader step="1" titleBn="শুরুর তারিখ বাছুন" titleEn="Pick a start date" />
            <label style={optionLabelStyle} htmlFor="start-date">{t({ bn: 'শুরুর তারিখ', en: 'Start date' })}</label>
            <input id="start-date" type="date" style={inputStyle} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <label style={optionLabelStyle} htmlFor="amount">{t({ bn: 'পরিমাণ (পূর্ণ সংখ্যা, সর্বোচ্চ ১,০০,০০০)', en: 'Amount (whole number, up to 100,000)' })}</label>
            <input id="amount" type="text" inputMode="numeric" autoComplete="off" style={inputStyle} value={amount} onChange={(e) => setAmount(e.target.value)} />
            <span style={optionLabelStyle}>{t({ bn: 'যোগ না বিয়োগ', en: 'Add or subtract' })}</span>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 15, color: 'var(--heading)' }}>
                <input type="radio" name="add-direction" checked={direction === 'add'} onChange={() => setDirection('add')} />
                {t({ bn: 'যোগ', en: 'Add' })}
              </label>
              <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 15, color: 'var(--heading)' }}>
                <input type="radio" name="add-direction" checked={direction === 'subtract'} onChange={() => setDirection('subtract')} />
                {t({ bn: 'বিয়োগ', en: 'Subtract' })}
              </label>
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'একক বাছুন', en: 'Pick the unit' })}</legend>
            <div style={{ display: 'grid', gap: 10 }}>
              {DATE_UNITS.map((u) => (
                <label key={u.id} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 15, color: 'var(--heading)', cursor: 'pointer' }}>
                  <input type="radio" name="date-unit" checked={unit === u.id} onChange={() => setUnit(u.id)} />
                  {t({ bn: u.bn, en: u.en })}
                </label>
              ))}
            </div>
            <p style={{ margin: '14px 0 0', fontSize: 14, lineHeight: 1.7, color: 'var(--heading)' }}>
              {t({ bn: 'কর্মদিবস মানে শুধু সোমবার থেকে শুক্রবার — শনি-রবি বাদ যায়, সরকারি ছুটি বাদ যায় না।', en: 'Business days count Monday to Friday only. Weekends are skipped; public holidays are not.' })}
            </p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {result ? (
          <div style={resultStyle} role="status">
            <Tiles
              items={[
                { labelBn: 'ফলাফলের তারিখ', labelEn: 'Result date', value: formatGregorian(result.date, bnEn) },
                { labelBn: 'সপ্তাহের দিন', labelEn: 'Weekday', value: weekdayName(result.weekday, bnEn) },
                { labelBn: 'বাংলা তারিখ', labelEn: 'Bangla date', value: formatBanglaDate(result.date, bnEn) },
                { labelBn: 'ISO তারিখ', labelEn: 'ISO date', value: formatIso(result.date) },
              ]}
            />
            {result.clamped ? (
              <p style={{ margin: '12px 0 0', fontSize: 14, lineHeight: 1.7, color: 'var(--heading)' }}>
                {t({ bn: 'নোট: নতুন মাসে সেই দিনটি নেই, তাই মাসের শেষ দিন ব্যবহার করা হয়েছে।', en: 'Note: that day does not exist in the new month, so the last day of the month was used.' })}
              </p>
            ) : null}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={resultText} labelBn="ফলাফল কপি করুন" labelEn="Copy result" />
            </div>
            <p style={{ margin: '12px 0 0', fontSize: 14, lineHeight: 1.7, color: 'var(--heading)' }}>
              {t({ bn: `ফলাফল: ${resultText}`, en: `Result: ${resultText}` })}
            </p>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'শুরুর তারিখ বাছুন — প্রথমে আজকের তারিখ থাকে।', en: 'Pick a start date in Add Days to a Date. It begins at today.' })}</li>
          <li>{t({ bn: 'যোগ না বিয়োগ বাছুন আর পরিমাণ লিখুন — ১,০০,০০০ পর্যন্ত পূর্ণ সংখ্যা।', en: 'Choose add or subtract and an amount. Whole numbers up to 100,000.' })}</li>
          <li>{t({ bn: 'একক বাছুন — দিন, কর্মদিবস, সপ্তাহ, মাস বা বছর। ফলাফল সঙ্গে সঙ্গে দেখাবে।', en: 'Pick the unit. Days, business days, weeks, months or years. The result shows at once.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'শুরুর তারিখ থেকে নির্দিষ্ট দিন, কর্মদিবস, সপ্তাহ, মাস বা বছর আগে বা পরের তারিখ বের করুন — সপ্তাহের দিনসহ। ৩১ জানুয়ারিতে এক মাস যোগ করলে ফেব্রুয়ারির শেষ দিন পাওয়া যায়।', en: 'Add Days to a Date finds the date a number of days, business days, weeks, months or years before or after a start date, with the weekday. Adding a month to 31 January gives the last day of February.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'মাস আর বছর যোগ করলে নতুন মাসে একই দিনের সংখ্যা থাকে। সেই দিন না থাকলে, যেমন ৩১ ফেব্রুয়ারি, মাসের শেষ দিন ব্যবহার হয় আর নোটে জানানো হয়। কর্মদিবসে শুধু সোমবার থেকে শুক্রবার গোনা হয়; শনি-রবি বাদ যায়, সরকারি ছুটি বাদ যায় না।', en: 'The same day number is kept in the new month. When that day does not exist, such as 31 February, the last day of the month is used and a note says so. Only Monday to Friday are counted as business days. Weekends are skipped; public holidays are not.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'শেষ তারিখ বের করুন — যেমন আজ থেকে ৩০ দিন বা ১০ কর্মদিবস পরের সময়সীমা। উল্টোদিকেও যাওয়া যায়: শেষ তারিখ থেকে বিয়োগ করে শুরুর তারিখ বের করুন। প্রতিটি ফলে সপ্তাহের দিন আর ISO তারিখ দেখানো হয়, সঙ্গে বাংলা তারিখও।', en: 'Find a deadline. Work out a due date such as 30 days or 10 working days from today. Go backwards too: subtract to find a start date from an end date. Every result shows the weekday and the ISO date, along with the Bangla date.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'সরকারি ছুটি কি বাদ যায়?', en: 'Does it skip public holidays?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না, শুধু শনি আর রবিবার।', en: 'No, only Saturdays and Sundays.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '২৯ ফেব্রুয়ারিতে এক বছর যোগ করলে কী হয়?', en: 'What is 29 February plus one year?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'পরের বছরের ২৮ ফেব্রুয়ারি, কারণ সেই বছরে ২৯ ফেব্রুয়ারি নেই।', en: '28 February of the next year, because 29 February does not exist in it.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ঘণ্টা কি যোগ করা যায়?', en: 'Can I add hours?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। এটা পুরো দিন নিয়ে কাজ করে। ভিন্ন সময় অঞ্চলের সময়ের জন্য Time Zone Converter ব্যবহার করুন।', en: 'No. It works in whole days. For times across zones, try the Time Zone Converter.' })}</p>
        </details>
      </div>
    </section>
  );
}
