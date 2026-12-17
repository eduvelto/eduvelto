// Eduvelto — Exam Countdown Timer tool UI.
// Pure logic in src/lib/tools/examCountdown.ts + timerEngine.ts.
// Ticks every second while mounted. Optional exam start time,
// total hours remaining, and total study hours left at the user's
// own hours-per-day pace. Depth upgrade 17 Dec 2026.
import { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { examCountdown, isoDateDaysFromNow, studyPlan, weeksAndDays } from '../../lib/tools/examCountdown';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import {
  ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle,
} from './eduToolUi';
import { ButtonRow, ClearButton, CopyButton, ExampleButton, ShareButton, Tiles, WorkedSteps } from './toolUi';

export function ExamCountdownTool() {
  const { t, lang } = useLanguage();
  const [examName, setExamName] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [studyHours, setStudyHours] = useState('');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const num = (n: number | string) => (lang === 'bn' ? toBanglaDigits(n) : String(n));
  const pad = (n: number) => num(String(n).padStart(2, '0'));

  const result = useMemo(() => {
    if (!date) return null;
    try { return examCountdown(date, now, time); } catch { return null; }
  }, [date, time, now]);

  const studyPerDay = parseLocalizedNumber(studyHours);
  const study = useMemo(() => {
    if (!result || result.past || studyPerDay === null) return null;
    try { return studyPlan(result.totalMs, studyPerDay); } catch { return null; }
  }, [result, studyPerDay]);
  const studyInvalid = studyHours.trim() !== '' && (studyPerDay === null || studyPerDay <= 0 || studyPerDay > 24);

  const wd = result ? weeksAndDays(result.days) : null;
  const name = examName || t({ bn: 'পরীক্ষা', en: 'Exam' });
  const targetLabel = time ? `${num(date)} ${num(time)}` : num(date);

  const clear = () => { setExamName(''); setDate(''); setTime(''); setStudyHours(''); };

  const shareText = result
    ? result.past
      ? lang === 'bn'
        ? `${name}: পরীক্ষার দিন পেরিয়ে গেছে${result.daysAgo >= 1 ? ` (${num(result.daysAgo)} দিন আগে)` : ''} — তারিখ ছিল ${targetLabel}।`
        : `${name}: the exam date has passed${result.daysAgo >= 1 ? ` (${result.daysAgo} days ago)` : ''} — it was ${date}${time ? ` ${time}` : ''}.`
      : lang === 'bn'
        ? `${name}: আর ${num(result.days)} দিন ${num(result.hours)} ঘণ্টা ${num(result.minutes)} মিনিট বাকি (মোট ${num(result.totalHours)} ঘণ্টা) — পরীক্ষা ${targetLabel}।${study && studyPerDay !== null ? ` প্রতিদিন ${num(studyPerDay)} ঘণ্টা পড়লে মোট পড়ার সময় বাকি ${num(study.totalStudyHours)} ঘণ্টা।` : ''}`
        : `${name}: ${result.days} days ${result.hours} hours ${result.minutes} minutes left (${result.totalHours} hours in total) — exam on ${date}${time ? ` at ${time}` : ''}.${study && studyPerDay !== null ? ` At ${studyPerDay} study hours a day, ${study.totalStudyHours} study hours remain.` : ''}`
    : '';

  return (
    <ToolSection id="exam-countdown-title" titleBn="পরীক্ষার কাউন্টডাউন টাইমার" titleEn="Exam Countdown Timer"
      descBn="পরীক্ষার দিন পর্যন্ত কত দিন, ঘণ্টা ও মিনিট বাকি তা দেখুন।"
      descEn="See how many days, hours and minutes remain until an exam.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="cd-exam">{t({ bn: 'পরীক্ষার নাম', en: 'Exam name' })}</label>
          <input id="cd-exam" style={inputStyle} type="text" value={examName}
            onChange={(e) => setExamName(e.target.value)} placeholder={t({ bn: 'যেমন: এইচএসসি পরীক্ষা', en: 'e.g. HSC Exam' })} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="cd-date">{t({ bn: 'পরীক্ষার তারিখ', en: 'Exam date' })}</label>
          <input id="cd-date" style={inputStyle} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="cd-time">{t({ bn: 'পরীক্ষা শুরুর সময় (ঐচ্ছিক)', en: 'Exam start time (optional)' })}</label>
          <input id="cd-time" style={inputStyle} type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="cd-study">{t({ bn: 'প্রতিদিন পড়ার ঘণ্টা (ঐচ্ছিক)', en: 'Study hours per day (optional)' })}</label>
          <input id="cd-study" style={inputStyle} type="text" inputMode="decimal" autoComplete="off" value={studyHours}
            onChange={(e) => setStudyHours(e.target.value)} placeholder={t({ bn: 'যেমন: ৪', en: 'e.g. 4' })} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <ExampleButton onLoad={() => { setExamName(t({ bn: 'পরীক্ষা', en: 'Exam' })); setDate(isoDateDaysFromNow(30)); setTime('10:00'); setStudyHours('4'); }} />
        {[30, 60, 90].map((d) => (
          <button key={d} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 36 }}
            onClick={() => setDate(isoDateDaysFromNow(d))}>
            {t({ bn: `আজ থেকে ${toBanglaDigits(d)} দিন পর`, en: `In ${d} days` })}
          </button>
        ))}
        <ClearButton onClear={clear} />
      </div>
      {studyInvalid ? (
        <p style={errorStyle} role="alert">{t({ bn: 'প্রতিদিন পড়ার ঘণ্টা ০-এর বেশি ও ২৪-এর মধ্যে লিখুন (বাংলা সংখ্যাও চলবে)।', en: 'Study hours per day must be more than 0 and at most 24 (Bangla digits work too).' })}</p>
      ) : null}
      {result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            {result.past ? (
              <strong>
                {result.daysAgo >= 1
                  ? t({ bn: `${name}: পরীক্ষার দিন ${num(result.daysAgo)} দিন আগে পেরিয়ে গেছে।`, en: `${name}: the exam date passed ${result.daysAgo} days ago.` })
                  : t({ bn: `${name}: পরীক্ষার সময় পেরিয়ে গেছে।`, en: `${name}: the exam time has passed.` })}
              </strong>
            ) : (
              <strong>{name}: {num(result.days)} {t({ bn: 'দিন', en: 'days' })} {pad(result.hours)}:{pad(result.minutes)}:{pad(result.seconds)}</strong>
            )}
          </p>
          <Tiles items={[
            { labelBn: 'দিন', labelEn: 'Days', value: num(result.days) },
            { labelBn: 'ঘণ্টা', labelEn: 'Hours', value: num(result.hours) },
            { labelBn: 'মিনিট', labelEn: 'Minutes', value: num(result.minutes) },
            { labelBn: 'সেকেন্ড', labelEn: 'Seconds', value: num(result.seconds) },
            { labelBn: 'সপ্তাহ', labelEn: 'Weeks', value: wd ? `${num(wd.weeks)} ${t({ bn: 'সপ্তাহ', en: 'w' })} ${num(wd.days)} ${t({ bn: 'দিন', en: 'd' })}` : '—' },
            result.past
              ? { labelBn: 'পেরিয়ে গেছে (দিন)', labelEn: 'Days ago', value: num(result.daysAgo) }
              : { labelBn: 'মোট বাকি ঘণ্টা', labelEn: 'Total hours left', value: num(result.totalHours) },
            ...(study && studyPerDay !== null
              ? [{ labelBn: 'মোট পড়ার ঘণ্টা বাকি', labelEn: 'Study hours left', value: num(study.totalStudyHours) }]
              : []),
          ]} />
          <WorkedSteps
            stepsBn={[
              `বাকি সময় = পরীক্ষার মুহূর্ত (${toBanglaDigits(date)}${time ? ` ${toBanglaDigits(time)}` : ''}) − এখন।`,
              result.past
                ? `পরীক্ষার মুহূর্ত পেরিয়ে গেছে ${toBanglaDigits(result.daysAgo)} পূর্ণ দিন আগে।`
                : `ভাগ করে: ${toBanglaDigits(result.days)} দিন ${toBanglaDigits(result.hours)} ঘণ্টা ${toBanglaDigits(result.minutes)} মিনিট ${toBanglaDigits(result.seconds)} সেকেন্ড। মোট ঘণ্টা = ${toBanglaDigits(result.days)} × ২৪ + ${toBanglaDigits(result.hours)} = ${toBanglaDigits(result.totalHours)} ঘণ্টা।`,
              ...(study && studyPerDay !== null
                ? [`পড়ার দিন: বাকি সময় দিনে নিলে (আংশিক দিন পূর্ণ দিন ধরে, আজসহ) ${toBanglaDigits(study.studyDays)} দিন। মোট পড়ার ঘণ্টা = ${toBanglaDigits(study.studyDays)} × প্রতিদিন ${toBanglaDigits(studyPerDay)} ঘণ্টা = ${toBanglaDigits(study.totalStudyHours)} ঘণ্টা।`]
                : []),
            ]}
            stepsEn={[
              `Time left = exam moment (${date}${time ? ` ${time}` : ''}) − now.`,
              result.past
                ? `The exam moment passed ${result.daysAgo} whole days ago.`
                : `Split up: ${result.days} days ${result.hours} hours ${result.minutes} minutes ${result.seconds} seconds. Total hours = ${result.days} × 24 + ${result.hours} = ${result.totalHours} hours.`,
              ...(study && studyPerDay !== null
                ? [`Study days: the time left in days, a part-day counting as a full day (today included) = ${study.studyDays} days. Total study hours = ${study.studyDays} × ${studyPerDay} hours a day = ${study.totalStudyHours} hours.`]
                : []),
            ]}
          />
          <p style={noteStyle}>{t({ bn: `লক্ষ্য: ${targetLabel}`, en: `Target: ${date}${time ? ` ${time}` : ''}` })}</p>
          <ButtonRow>
            <CopyButton text={shareText} labelBn="ফলাফল কপি করুন" labelEn="Copy result" />
            <ShareButton text={shareText} />
          </ButtonRow>
        </div>
      ) : null}
    </ToolSection>
  );
}
