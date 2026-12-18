// Eduvelto — Cron Expression Explainer tool UI (2 Dec 2026).
//
// Explains each field of a 5-field cron expression (plus an optional
// seconds field and @-shortcuts) in Bangla and English, in plain words,
// and lists the next 3 run times. Pure logic lives in
// src/lib/tools/cronExplainer.ts.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { LoadExampleBtn, ToolSection, errorStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { describeSchedule, nextRuns, parseCron, type CronFieldError } from '../../lib/tools/cronExplainer';

const FIELD_LABELS: Record<string, { bn: string; en: string }> = {
  seconds: { bn: 'সেকেন্ড', en: 'Seconds' },
  minute: { bn: 'মিনিট', en: 'Minute' },
  hour: { bn: 'ঘণ্টা', en: 'Hour' },
  dayOfMonth: { bn: 'মাসের তারিখ', en: 'Day of month' },
  month: { bn: 'মাস', en: 'Month' },
  dayOfWeek: { bn: 'সপ্তাহের দিন', en: 'Day of week' },
  expression: { bn: 'এক্সপ্রেশন', en: 'Expression' },
};

function errorMessage(error: CronFieldError, t: (v: { bn: string; en: string }) => string): string {
  const fieldLabel = FIELD_LABELS[error.field] ?? FIELD_LABELS.expression;
  const field = t(fieldLabel);
  switch (error.code) {
    case 'empty':
      return t({ bn: 'একটি ক্রন এক্সপ্রেশন লিখুন।', en: 'Enter a cron expression.' });
    case 'wrong-field-count':
      return t({ bn: '৫টি ঘর (বা সেকেন্ডসহ ৬টি) দিতে হয় — মিনিট ঘণ্টা তারিখ মাস সপ্তাহের দিন।', en: 'Give 5 fields (or 6 with seconds) — minute hour day-of-month month day-of-week.' });
    case 'unknown-shortcut':
      return t({ bn: 'এই @-শর্টকাটটি চেনা যায়নি — @hourly, @daily, @midnight, @weekly, @monthly, @yearly বা @annually ব্যবহার করুন।', en: 'Unknown @ shortcut — use @hourly, @daily, @midnight, @weekly, @monthly, @yearly or @annually.' });
    case 'empty-field':
      return t({ bn: `${field} ঘরটি খালি।`, en: `The ${field} field is empty.` });
    case 'out-of-range':
      return t({ bn: `${field} ঘরের মান সীমার বাইরে।`, en: `The ${field} field is out of range.` });
    case 'invalid-number':
      return t({ bn: `${field} ঘরে ভুল সংখ্যা আছে।`, en: `The ${field} field has an invalid number.` });
    case 'invalid-step':
      return t({ bn: `${field} ঘরে ধাপ (/) ১ বা তার বেশি হতে হবে।`, en: `The step (/) in the ${field} field must be 1 or more.` });
    case 'bad-range':
      return t({ bn: `${field} ঘরে রেঞ্জ উল্টো — শুরুর মান শেষের মানের চেয়ে বড় হতে পারে না।`, en: `The range in the ${field} field is reversed — the start must not be larger than the end.` });
    case 'unknown-name':
      return t({ bn: `${field} ঘরে অচেনা নাম — মাসে JAN–DEC, সপ্তাহের দিনে SUN–SAT ব্যবহার করুন।`, en: `Unknown name in the ${field} field — use JAN–DEC for months and SUN–SAT for weekdays.` });
    default:
      return t({ bn: `${field} ঘরে ভুল আছে।`, en: `There is an error in the ${field} field.` });
  }
}

function formatRun(date: Date, withSeconds: boolean): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });
  const day = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const time = withSeconds
    ? `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
    : `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return `${weekday}, ${day} ${time}`;
}

export function CronExpressionExplainerTool() {
  const { t } = useLanguage();
  const [expression, setExpression] = useState('30 9 * * MON-FRI');

  const parsed = useMemo(() => parseCron(expression), [expression]);
  const description = useMemo(() => describeSchedule(parsed), [parsed]);
  const runs = useMemo(() => nextRuns(parsed, new Date(), 3), [parsed]);

  return (
    <ToolSection id="cron-expression-explainer-title" titleBn="ক্রন এক্সপ্রেশন ব্যাখ্যাকারী" titleEn="Cron Expression Explainer"
      descBn="ক্রন এক্সপ্রেশনের প্রতিটি ঘর কী বোঝায়, বাংলায় ও ইংরেজিতে ব্যাখ্যা দেখুন।"
      descEn="See what each field of a cron expression means, in Bangla and English.">
      <p style={noteStyle}>
        {t({
          bn: 'ক্রন এক্সপ্রেশন ৫টি ঘরে লেখা হয়: মিনিট ঘণ্টা মাসের তারিখ মাস সপ্তাহের দিন। শুরুতে সেকেন্ডের ঘরও দেওয়া যায়, আর @daily, @weekly, @monthly, @yearly, @hourly শর্টকাটও চলে।',
          en: 'A cron expression has 5 fields: minute hour day-of-month month day-of-week. A seconds field can go first, and the @daily, @weekly, @monthly, @yearly and @hourly shortcuts work too.',
        })}
      </p>

      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="cron-expr">
          {t({ bn: 'ক্রন এক্সপ্রেশন', en: 'Cron expression' })}
        </label>
        <input id="cron-expr" style={inputStyle} type="text" value={expression}
          placeholder="30 9 * * MON-FRI"
          onChange={(e) => setExpression(e.target.value)} />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={() => setExpression('30 9 * * MON-FRI')} />
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 36, padding: '6px 12px', fontSize: 14 }}
          onClick={() => setExpression('*/15 * * * *')}>
          {t({ bn: 'প্রতি ১৫ মিনিটের উদাহরণ', en: 'Every 15 minutes example' })}
        </button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 36, padding: '6px 12px', fontSize: 14 }}
          onClick={() => setExpression('@daily')}>
          {t({ bn: '@daily উদাহরণ', en: '@daily example' })}
        </button>
      </div>

      {parsed.errors.length > 0 ? (
        <div style={errorStyle} role="alert">
          {parsed.errors.map((error, i) => (
            <p key={i} style={{ margin: '0 0 4px' }}>{errorMessage(error, t)}</p>
          ))}
        </div>
      ) : null}

      {description ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>{t({ bn: 'এর মানে', en: 'What it means' })}</strong>
          </p>
          <p style={{ margin: '0 0 6px', fontSize: 15, lineHeight: 1.6 }}>
            {t({ bn: description.bn, en: description.en })}
          </p>
          <p style={{ margin: '12px 0 6px', fontSize: 15, fontWeight: 700 }}>
            {t({ bn: 'প্রতিটি ঘর', en: 'Each field' })}
          </p>
          <ul style={{ margin: '0 0 6px', paddingLeft: 20, fontSize: 15, lineHeight: 1.7 }}>
            {parsed.explanations.map((explanation) => (
              <li key={explanation.field}>
                <strong>{t(FIELD_LABELS[explanation.field])}</strong>
                {` (${explanation.value}) — `}
                {t({ bn: explanation.bn, en: explanation.en })}
              </li>
            ))}
          </ul>
          {runs.length > 0 ? (
            <>
              <p style={{ margin: '12px 0 6px', fontSize: 15, fontWeight: 700 }}>
                {t({ bn: 'পরের চলার সময়', en: 'Next run times' })}
              </p>
              <ol style={{ margin: '0 0 6px', paddingLeft: 20, fontSize: 15, lineHeight: 1.7 }}>
                {runs.map((run, i) => (
                  <li key={i}>{formatRun(run, parsed.hasSeconds)}</li>
                ))}
              </ol>
            </>
          ) : (
            <p style={noteStyle}>
              {t({
                bn: 'আগামী প্রায় এক বছরে এই সময়সূচির কোনো চলার সময় নেই — যেমন ৩০ ফেব্রুয়ারি কখনোই আসে না। তারিখ ও মাস মিলিয়ে দেখুন।',
                en: 'This schedule has no run time in the next year or so — for example, 30 February never occurs. Check the day and month together.',
              })}
            </p>
          )}
          <p style={noteStyle}>
            {t({
              bn: 'তারিখ ও সপ্তাহের দিন দুটোই দেওয়া থাকলে যেকোনো একটা মিললেই চলে (ক্রনের নিয়ম)। পরের সময়গুলো আপনার ডিভাইসের ঘড়ি অনুযায়ী বের করা হয়।',
              en: 'When both a day-of-month and a day-of-week are given, either one matching is enough (the cron rule). The next times are worked out from your device’s clock.',
            })}
          </p>
        </div>
      ) : null}
    </ToolSection>
  );
}
