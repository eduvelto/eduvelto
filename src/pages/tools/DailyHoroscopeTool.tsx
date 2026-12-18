// Eduvelto — Daily Horoscope tool UI (3 Dec 2026, missing
// world-top tools batch 2).
//
// ENTERTAINMENT ONLY: the page labels the readings "বিনোদন /
// Entertainment" prominently in both languages, and the word
// "verified" (or "যাচাইকৃত") never appears anywhere on it. The
// texts are original, light mood-and-focus lines, deterministic
// per (date, sign) — see lib/tools/horoscope.ts. No prediction is
// claimed, no health/money/relationship advice is given.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolSection, noteStyle, resultStyle, errorStyle, inputStyle, labelStyle } from './eduToolUi';
import { ZODIAC_SIGNS, getDailyReading, localDateIso, signForDate, isValidMonthDay } from '../../lib/tools/horoscope';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

export function DailyHoroscopeTool() {
  const { t, lang } = useLanguage();
  const [signId, setSignId] = useState('aries');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [birthError, setBirthError] = useState('');

  const todayIso = useMemo(() => localDateIso(), []);
  const todayLabel = useMemo(() => {
    const now = new Date();
    return now.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  }, [lang]);

  const sign = ZODIAC_SIGNS.find((s) => s.id === signId) ?? ZODIAC_SIGNS[0];
  const reading = useMemo(() => getDailyReading(sign.id, todayIso), [sign.id, todayIso]);

  function findByBirthday() {
    const m = parseLocalizedNumber(birthMonth);
    const d = parseLocalizedNumber(birthDay);
    if (m === null || d === null || !isValidMonthDay(m, d)) {
      setBirthError(t({ bn: 'সঠিক তারিখ বেছে নিন — যেমন ফেব্রুয়ারিতে ৩০ দিন হয় না।', en: 'Pick a real date — February has no 30th, for example.' }));
      return;
    }
    const found = signForDate(m, d);
    setBirthError('');
    setSignId(found.id);
  }

  const months = [
    { v: 1, bn: 'জানুয়ারি', en: 'January' }, { v: 2, bn: 'ফেব্রুয়ারি', en: 'February' },
    { v: 3, bn: 'মার্চ', en: 'March' }, { v: 4, bn: 'এপ্রিল', en: 'April' },
    { v: 5, bn: 'মে', en: 'May' }, { v: 6, bn: 'জুন', en: 'June' },
    { v: 7, bn: 'জুলাই', en: 'July' }, { v: 8, bn: 'আগস্ট', en: 'August' },
    { v: 9, bn: 'সেপ্টেম্বর', en: 'September' }, { v: 10, bn: 'অক্টোবর', en: 'October' },
    { v: 11, bn: 'নভেম্বর', en: 'November' }, { v: 12, bn: 'ডিসেম্বর', en: 'December' },
  ];

  return (
    <ToolSection id="daily-horoscope-title" titleBn="দৈনিক রাশিফল" titleEn="Daily Horoscope"
      descBn="আজকের দিনের জন্য আপনার রাশির হালকা মেজাজ ও মনোযোগের কথা পড়ুন — শুধু বিনোদনের জন্য।"
      descEn="Read a light mood-and-focus note for your sign for today — for entertainment only.">
      <p style={{
        margin: '0 0 12px', padding: '10px 14px', borderRadius: 10,
        background: 'var(--amber-soft, #fff4d6)', border: '1px solid var(--line)',
        fontWeight: 700, fontSize: 15,
      }} role="note">
        {t({ bn: '🎭 বিনোদন — এটি শুধুমাত্র মজার জন্য, ভবিষ্যৎ বলা নয়।', en: '🎭 Entertainment — just for fun, not a prediction.' })}
      </p>
      <p style={{ margin: '0 0 14px', fontSize: 15 }}>
        {t({ bn: 'আজ', en: 'Today' })}: <strong>{todayLabel}</strong>
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }} role="group" aria-label={t({ bn: 'রাশি বাছুন', en: 'Choose your sign' })}>
        {ZODIAC_SIGNS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={s.id === signId ? 'ev-btn ev-btn-primary' : 'ev-btn ev-btn-outline'}
            style={{ minHeight: 52, flexDirection: 'column', gap: 0, padding: '6px 8px' }}
            onClick={() => setSignId(s.id)}
            aria-pressed={s.id === signId}
          >
            <span style={{ fontSize: 20, lineHeight: 1.1 }}>{s.symbol}</span>
            <span style={{ fontSize: 14, fontWeight: 700 }}>{t({ bn: s.nameBn, en: s.nameEn })}</span>
            <span style={{ fontSize: 11, opacity: 0.85 }}>{t({ bn: s.datesBn, en: s.datesEn })}</span>
          </button>
        ))}
      </div>

      <div style={resultStyle}>
        <p style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700 }}>
          {sign.symbol} {t({ bn: sign.nameBn, en: sign.nameEn })}
          <span style={{ fontWeight: 400, fontSize: 14, color: 'var(--muted)' }}> — {t({ bn: sign.datesBn, en: sign.datesEn })}</span>
        </p>
        <p style={{ margin: '8px 0', fontSize: 16, lineHeight: 1.7 }}>
          {t({ bn: reading.textBn, en: reading.textEn })}
        </p>
        <p style={{ margin: '8px 0 0', fontSize: 14 }}>
          {t({ bn: 'শুভ সংখ্যা', en: 'Lucky number' })}: <strong>{reading.luckyNumber}</strong>
          {' • '}
          {t({ bn: 'শুভ রং', en: 'Lucky colour' })}: <strong>{t({ bn: reading.luckyColourBn, en: reading.luckyColourEn })}</strong>
        </p>
      </div>

      <div style={{ marginTop: 16 }}>
        <p style={{ margin: '0 0 8px', fontWeight: 700 }}>{t({ bn: 'নিজের রাশি জানেন না? জন্মতারিখ দিয়ে খুঁজুন', en: 'Do not know your sign? Find it from your birthday' })}</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 160px' }}>
            <label htmlFor="hs-month" style={labelStyle}>{t({ bn: 'মাস', en: 'Month' })}</label>
            <select id="hs-month" style={inputStyle} value={birthMonth} onChange={(e) => setBirthMonth(e.target.value)}>
              <option value="">{t({ bn: 'মাস বাছুন', en: 'Pick a month' })}</option>
              {months.map((m) => (
                <option key={m.v} value={m.v}>{t({ bn: m.bn, en: m.en })}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: '1 1 120px' }}>
            <label htmlFor="hs-day" style={labelStyle}>{t({ bn: 'দিন', en: 'Day' })}</label>
            <input id="hs-day" type="text" inputMode="numeric" style={inputStyle} value={birthDay}
              placeholder="1–31" onChange={(e) => setBirthDay(e.target.value)} />
          </div>
          <div style={{ alignSelf: 'flex-end' }}>
            <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} onClick={findByBirthday}>
              {t({ bn: 'রাশি দেখুন', en: 'Find my sign' })}
            </button>
          </div>
        </div>
        {birthError ? <p style={errorStyle} role="alert">{birthError}</p> : null}
      </div>

      <p style={noteStyle}>
        {t({
          bn: 'রাশিফল প্রতিদিন বদলায় — আগামীকাল আবার এসে নতুন লেখা পড়ুন। এই লেখাগুলো হালকা মেজাজের জন্য লেখা; এগুলো কোনো সিদ্ধান্তের ভিত্তি নয়।',
          en: 'The horoscope changes every day — come back tomorrow for a fresh note. These lines are written for a light mood; they are not a basis for any decision.',
        })}
      </p>
    </ToolSection>
  );
}
