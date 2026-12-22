// Eduvelto — "Where Does Your Time Go?" tool UI
// (slug: time-use-calculator).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure calculation lives in src/lib/tools/timeUse.ts. Sliders set a
// normal day (sleep, prayer/meditation, study/work, exercise,
// family, phone/social media); the result shows the stacked 24-hour
// bar, what is left, and what phone time adds up to over a year and
// over the years with a smartphone. Nothing is stored or sent.

import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { calculateTimeUse, type TimeUseSegment } from '../../lib/tools/timeUse';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import {
  inputStyle,
  labelStyle,
  gridStyle,
  cardStyle,
  resultStyle,
  headlineStyle,
  headlineLabelStyle,
  tileGridStyle,
  tileStyle,
  tileLabelStyle,
  tileValueStyle,
  formulaStyle,
  errorStyle,
  buttonRowStyle,
  useCopy,
  HealthHero,
  CopyButton,
} from './healthShared';

type FieldKey =
  | 'ageYears'
  | 'smartphoneYears'
  | 'sleepMinutes'
  | 'prayerMinutes'
  | 'studyWorkMinutes'
  | 'exerciseMinutes'
  | 'familyMinutes'
  | 'phoneMinutes';

interface Field {
  key: FieldKey;
  labelBn: string;
  labelEn: string;
  unitBn: string;
  unitEn: string;
  min: number;
  max: number;
  step: number;
  /** Minutes fields are edited in hours for readability. */
  inHours: boolean;
}

const FIELDS: Field[] = [
  { key: 'ageYears', labelBn: 'আপনার বয়স', labelEn: 'Your age', unitBn: 'বছর', unitEn: 'years', min: 5, max: 90, step: 1, inHours: false },
  { key: 'smartphoneYears', labelBn: 'কত বছর ধরে স্মার্টফোন ব্যবহার করছেন?', labelEn: 'Years using a smartphone', unitBn: 'বছর', unitEn: 'years', min: 0, max: 40, step: 1, inHours: false },
  { key: 'sleepMinutes', labelBn: 'ঘুম', labelEn: 'Sleep', unitBn: 'ঘণ্টা', unitEn: 'hours', min: 0, max: 14, step: 0.25, inHours: true },
  { key: 'prayerMinutes', labelBn: 'নামাজ / ধ্যান', labelEn: 'Prayer / meditation', unitBn: 'ঘণ্টা', unitEn: 'hours', min: 0, max: 6, step: 0.25, inHours: true },
  { key: 'studyWorkMinutes', labelBn: 'পড়াশোনা / কাজ', labelEn: 'Study / work', unitBn: 'ঘণ্টা', unitEn: 'hours', min: 0, max: 16, step: 0.25, inHours: true },
  { key: 'exerciseMinutes', labelBn: 'ব্যায়াম / খেলাধুলা', labelEn: 'Exercise / play', unitBn: 'ঘণ্টা', unitEn: 'hours', min: 0, max: 6, step: 0.25, inHours: true },
  { key: 'familyMinutes', labelBn: 'পরিবারকে সময়', labelEn: 'Family time', unitBn: 'ঘণ্টা', unitEn: 'hours', min: 0, max: 10, step: 0.25, inHours: true },
  { key: 'phoneMinutes', labelBn: 'ফোন / সোশ্যাল মিডিয়া (পড়া-কাজের বাইরে)', labelEn: 'Phone / social media (outside study & work)', unitBn: 'ঘণ্টা', unitEn: 'hours', min: 0, max: 14, step: 0.25, inHours: true },
];

const DEFAULTS: Record<FieldKey, number> = {
  ageYears: 20,
  smartphoneYears: 7,
  sleepMinutes: 7 * 60,
  prayerMinutes: 30,
  studyWorkMinutes: 5 * 60,
  exerciseMinutes: 15,
  familyMinutes: 60,
  phoneMinutes: 4 * 60,
};

const SEGMENT_META: Record<
  TimeUseSegment['key'],
  { labelBn: string; labelEn: string; color: string }
> = {
  sleep: { labelBn: 'ঘুম', labelEn: 'Sleep', color: '#0a3d2c' },
  prayer: { labelBn: 'নামাজ / ধ্যান', labelEn: 'Prayer / meditation', color: '#d9a441' },
  studyWork: { labelBn: 'পড়াশোনা / কাজ', labelEn: 'Study / work', color: '#147a5a' },
  exercise: { labelBn: 'ব্যায়াম / খেলাধুলা', labelEn: 'Exercise / play', color: '#5aa469' },
  family: { labelBn: 'পরিবার', labelEn: 'Family', color: '#8a6d3b' },
  phone: { labelBn: 'ফোন / সোশ্যাল মিডিয়া', labelEn: 'Phone / social media', color: '#b3261e' },
  remaining: { labelBn: 'বাকি সময় (খাওয়া, যাতায়াত, আড্ডা ইত্যাদি)', labelEn: 'Remaining (eating, travel, socialising…)', color: '#e8e2d4' },
};

const sliderStyle: CSSProperties = {
  width: '100%',
  accentColor: 'var(--brand-green)',
  minHeight: 32,
};

const barStyle: CSSProperties = {
  display: 'flex',
  height: 34,
  borderRadius: 10,
  overflow: 'hidden',
  border: '1px solid var(--line)',
  marginTop: 12,
};

const legendStyle: CSSProperties = {
  listStyle: 'none',
  margin: '12px 0 0',
  padding: 0,
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: 6,
};

export function TimeUseCalculatorTool() {
  const { t, lang } = useLanguage();
  const [values, setValues] = useState<Record<FieldKey, number>>(DEFAULTS);
  const { copied, copyText } = useCopy();
  const bn = lang === 'bn';

  const num = (n: number, digits = 0): string =>
    n.toLocaleString(bn ? 'bn-BD' : 'en-GB', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });

  const duration = (minutes: number): string => {
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    if (bn) {
      if (h === 0) return `${num(m)} মিনিট`;
      if (m === 0) return `${num(h)} ঘণ্টা`;
      return `${num(h)} ঘণ্টা ${num(m)} মিনিট`;
    }
    if (h === 0) return `${num(m)} min`;
    if (m === 0) return `${num(h)} h`;
    return `${num(h)} h ${num(m)} min`;
  };

  const result = useMemo(() => {
    try {
      return calculateTimeUse(values);
    } catch {
      return null;
    }
  }, [values]);

  const overfilled =
    values.sleepMinutes +
      values.prayerMinutes +
      values.studyWorkMinutes +
      values.exerciseMinutes +
      values.familyMinutes +
      values.phoneMinutes >
    24 * 60;

  function setField(field: Field, displayValue: number): void {
    if (!Number.isFinite(displayValue)) return;
    const stored = field.inHours ? Math.round(displayValue * 60) : displayValue;
    setValues((v) => ({ ...v, [field.key]: stored }));
  }

  const shareText = result
    ? t({
        bn: `আমার দিনের হিসাব: ঘুম ${duration(values.sleepMinutes)}, পড়াশোনা/কাজ ${duration(values.studyWorkMinutes)}, ফোন ${duration(values.phoneMinutes)} — বাকি থাকে ${duration(result.remainingMinutes)}। ফোনে বছরে ${num(result.phoneDaysPerYear, 1)} দিন যায়! আপনারটা কত? https://eduvelto.com/bn/tools/time-use-calculator`,
        en: `My day: sleep ${duration(values.sleepMinutes)}, study/work ${duration(values.studyWorkMinutes)}, phone ${duration(values.phoneMinutes)} — ${duration(result.remainingMinutes)} left. My phone takes ${num(result.phoneDaysPerYear, 1)} days a year! What about you? https://eduvelto.com/en/tools/time-use-calculator`,
      })
    : '';

  async function share(): Promise<void> {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({ text: shareText });
        return;
      } catch {
        /* user closed the share sheet — fall through to copy */
      }
    }
    void copyText(shareText, 'time-use');
  }

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="time-use-title">
      <HealthHero
        id="time-use-title"
        titleBn="আপনার সময় কোথায় যাচ্ছে?"
        titleEn="Where Does Your Time Go?"
        descBn="মাত্র ৩০ সেকেন্ডে দেখুন আপনার দিনের ২৪ ঘণ্টা কোথায় যায়, কতটুকু বাকি থাকে, আর ফোনে বছরে কত দিন চলে যায়। কোনো তথ্য সংরক্ষণ করা হয় না"
        descEn="In 30 seconds, see where your 24 hours go, how much is left, and how many days a year your phone takes."
        trustBn="৩০ সেকেন্ডের হিসাব"
        trustEn="A 30-second calculation"

      />
      <div style={gridStyle}>
        {FIELDS.map((field) => {
          const display = field.inHours ? values[field.key] / 60 : values[field.key];
          return (
            <div key={field.key}>
              <label style={labelStyle} htmlFor={`time-use-${field.key}`}>
                {t({ bn: field.labelBn, en: field.labelEn })} — {num(display, field.step < 1 ? 2 : 0)}{' '}
                {t({ bn: field.unitBn, en: field.unitEn })}
              </label>
              <input
                id={`time-use-${field.key}`}
                style={sliderStyle}
                type="range"
                min={field.min}
                max={field.max}
                step={field.step}
                value={display}
                onChange={(e) => setField(field, Number(e.target.value))}
              />
              <input
                style={inputStyle}
                type="text"
                inputMode="decimal"
                aria-label={t({ bn: field.labelBn, en: field.labelEn })}
                min={field.min}
                max={field.max}
                step={field.step}
                value={display}
                onChange={(e) => setField(field, parseLocalizedNumber(e.target.value) ?? 0)}
              />
            </div>
          );
        })}
      </div>

      {result ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>
            {t({ bn: 'দিনে বাকি থাকে', en: 'Left in your day' })}
          </p>
          <p style={headlineStyle}>{duration(result.remainingMinutes)}</p>
          <div style={barStyle} aria-hidden="true">
            {result.segments
              .filter((s) => s.minutes > 0)
              .map((s) => (
                <div
                  key={s.key}
                  style={{ width: `${s.percent}%`, background: SEGMENT_META[s.key].color }}
                />
              ))}
          </div>
          <ul style={legendStyle}>
            {result.segments.map((s) => (
              <li key={s.key} style={{ fontSize: 14, color: 'var(--heading)' }}>
                <span
                  aria-hidden="true"
                  style={{
                    display: 'inline-block',
                    width: 12,
                    height: 12,
                    borderRadius: 3,
                    marginRight: 8,
                    border: '1px solid var(--line)',
                    background: SEGMENT_META[s.key].color,
                  }}
                />
                {t({ bn: SEGMENT_META[s.key].labelBn, en: SEGMENT_META[s.key].labelEn })}:{' '}
                <strong>{duration(s.minutes)}</strong> ({num(s.percent, 1)}%)
              </li>
            ))}
          </ul>
          <div style={tileGridStyle}>
            <div style={tileStyle}>
              <p style={tileLabelStyle}>{t({ bn: 'ফোনে বছরে', en: 'Phone per year' })}</p>
              <p style={tileValueStyle}>
                {num(result.phoneDaysPerYear, 1)} {t({ bn: 'দিন', en: 'days' })}
              </p>
              <p style={tileLabelStyle}>
                {num(result.phoneHoursPerYear)} {t({ bn: 'ঘণ্টা', en: 'hours' })}
              </p>
            </div>
            <div style={tileStyle}>
              <p style={tileLabelStyle}>
                {t({
                  bn: `স্মার্টফোনের ${num(values.smartphoneYears)} বছরে ফোনে গেছে`,
                  en: `Phone time in ${num(values.smartphoneYears)} smartphone years`,
                })}
              </p>
              <p style={tileValueStyle}>
                {num(result.phoneYearsSoFar, 2)} {t({ bn: 'বছর', en: 'years' })}
              </p>
              <p style={tileLabelStyle}>
                {num(result.phoneHoursSoFar)} {t({ bn: 'ঘণ্টা', en: 'hours' })}
              </p>
            </div>
            <div style={tileStyle}>
              <p style={tileLabelStyle}>{t({ bn: 'ঘুমে বছরে', en: 'Sleep per year' })}</p>
              <p style={tileValueStyle}>
                {num(result.sleepDaysPerYear, 1)} {t({ bn: 'দিন', en: 'days' })}
              </p>
              <p style={tileLabelStyle}>
                {t({ bn: 'পড়াশোনা/কাজে', en: 'Study/work' })}{' '}
                {num(result.studyWorkDaysPerYear, 1)} {t({ bn: 'দিন', en: 'days' })}
              </p>
            </div>
            <div style={tileStyle}>
              <p style={tileLabelStyle}>
                {t({ bn: 'প্রতিদিন ফোন ১ ঘণ্টা কমালে বছরে বাঁচে', en: 'Cutting phone by 1 h/day saves per year' })}
              </p>
              <p style={tileValueStyle}>
                {num(result.savedDaysPerYearCuttingOneHour, 1)} {t({ bn: 'দিন', en: 'days' })}
              </p>
              <p style={tileLabelStyle}>
                {t({ bn: 'বাকি সময় বছরে', en: 'Remaining time per year' })}{' '}
                {num(result.remainingDaysPerYear, 1)} {t({ bn: 'দিন', en: 'days' })}
              </p>
            </div>
          </div>
          <div style={buttonRowStyle}>
            <button type="button" className="ev-btn-outline" onClick={() => void share()}>
              {t({ bn: 'ফলাফল শেয়ার করুন', en: 'Share my result' })}
            </button>
            <CopyButton
              copied={copied === 'time-use'}
              onCopy={() => void copyText(shareText, 'time-use')}
              labelBn="ফলাফল কপি করুন"
              labelEn="Copy result"
            />
            <button
              type="button"
              className="ev-btn-outline"
              onClick={() => setValues(DEFAULTS)}
            >
              {t({ bn: 'আবার শুরু করুন', en: 'Reset' })}
            </button>
          </div>
          <p style={formulaStyle}>
            {t({
              bn: 'হিসাব: বাকি সময় = ২৪ ঘণ্টা − (ঘুম + নামাজ/ধ্যান + পড়াশোনা/কাজ + ব্যায়াম + পরিবার + ফোন)। বছরের হিসাব ৩৬৫ দিন ধরে। বাকি সময়ে খাওয়া, যাতায়াত, আড্ডা ইত্যাদি ধরা হয়েছে।',
              en: 'How it works: remaining = 24 hours − (sleep + prayer/meditation + study/work + exercise + family + phone). Yearly figures use 365 days. The remaining time covers eating, travel, socialising and everything else.',
            })}
          </p>
        </div>
      ) : (
        <p style={errorStyle} role="alert">
          {overfilled
            ? t({
                bn: 'সব মিলিয়ে ২৪ ঘণ্টার বেশি হয়ে গেছে — কোনো একটি কমান।',
                en: 'That adds up to more than 24 hours — reduce one of them.',
              })
            : t({
                bn: 'স্মার্টফোন ব্যবহারের বছর বয়সের বেশি হতে পারে না।',
                en: 'Smartphone years cannot be more than your age.',
              })}
        </p>
      )}
    </section>
  );
}
