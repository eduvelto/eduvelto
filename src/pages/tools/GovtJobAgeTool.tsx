// Eduvelto — Govt Job Age Calculator tool UI.
// Pure logic in src/lib/tools/govtJobAge.ts + ageEngine.ts.
// The limit is user-entered; 32 is editable reference data
// with source + date, never hard-coded as fact. Circulars count age
// on a stated cut-off date, so the cut-off is an input (default
// today) and the result shows the last eligible date plus days
// remaining / over. Depth upgrade 17 Dec 2026.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { GOVT_JOB_AGE_REFERENCE, checkGovtJobAge } from '../../lib/tools/govtJobAge';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import {
  ToolSection, errorStyle, formulaStyle, gridStyle, inputStyle,
  labelStyle, noteStyle, resultStyle,
} from './eduToolUi';
import { ButtonRow, ClearButton, CopyButton, ExampleButton, ShareButton, Tiles, WorkedSteps } from './toolUi';

function todayIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Local-midnight Date from a YYYY-MM-DD input value (no TZ shift). */
function parseIsoLocal(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function GovtJobAgeTool() {
  const { t, lang } = useLanguage();
  const [dob, setDob] = useState('');
  const [limit, setLimit] = useState('32');
  const [cutOff, setCutOff] = useState(todayIso);

  const num = (n: number | string) => (lang === 'bn' ? toBanglaDigits(n) : String(n));
  const limitNum = parseLocalizedNumber(limit);
  const cutOffDate = parseIsoLocal(cutOff);

  const result = useMemo(() => {
    if (dob === '' || limitNum === null || cutOffDate === null) return null;
    try { return checkGovtJobAge(dob, limitNum, cutOffDate); } catch { return null; }
  }, [dob, limitNum, cutOffDate]);

  const clear = () => { setDob(''); setLimit('32'); setCutOff(todayIso()); };

  const shareText = result
    ? lang === 'bn'
      ? `সরকারি চাকরির বয়স: ${num(result.age.years)} বছর ${num(result.age.months)} মাস ${num(result.age.days)} দিন (${num(cutOff)} তারিখে)। বয়সসীমা ${num(result.limit)} বছর — ${result.eligible ? `যোগ্য, শেষ যোগ্য তারিখ ${num(result.lastEligibleDate)} (আর ${num(result.daysRemaining)} দিন)` : `যোগ্য নন, সীমা পেরিয়েছে ${num(result.daysOver)} দিন আগে`}।`
      : `Govt job age: ${result.age.years} years ${result.age.months} months ${result.age.days} days (on ${cutOff}). Limit ${result.limit} years — ${result.eligible ? `eligible, last eligible date ${result.lastEligibleDate} (${result.daysRemaining} days left)` : `not eligible, ${result.daysOver} days over the limit`}.`
    : '';

  return (
    <ToolSection id="govt-age-title" titleBn="সরকারি চাকরির বয়স ক্যালকুলেটর" titleEn="Govt Job Age Calculator"
      descBn="জন্মতারিখ দিয়ে সরকারি চাকরির আবেদনের বয়স হিসাব করুন।"
      descEn="Calculate your age for government job applications from your date of birth.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="govt-dob">{t({ bn: 'জন্মতারিখ', en: 'Date of birth' })}</label>
          <input id="govt-dob" style={inputStyle} type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="govt-cutoff">{t({ bn: 'বয়স গণনার তারিখ (বিজ্ঞপ্তির কাট-অফ)', en: 'Age counted on (circular cut-off date)' })}</label>
          <input id="govt-cutoff" style={inputStyle} type="date" value={cutOff} onChange={(e) => setCutOff(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="govt-limit">{t({ bn: 'বয়সসীমা (বছর)', en: 'Age limit (years)' })}</label>
          <input id="govt-limit" style={inputStyle} type="text" inputMode="numeric" autoComplete="off" value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="32" />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <ExampleButton onLoad={() => { setDob('2000-01-15'); setLimit('32'); setCutOff('2026-11-27'); }} />
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 36 }} onClick={() => setLimit('32')}>
          {t({ bn: 'সবার জন্য: ৩২', en: 'All candidates: 32' })}
        </button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 36 }} onClick={() => setCutOff(todayIso())}>
          {t({ bn: 'কাট-অফ: আজ', en: 'Cut-off: today' })}
        </button>
        <ClearButton onClear={clear} />
      </div>
      {result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>{t({ bn: 'বয়স: ', en: 'Age: ' })}{num(result.age.years)} {t({ bn: 'বছর', en: 'years' })} {num(result.age.months)} {t({ bn: 'মাস', en: 'months' })} {num(result.age.days)} {t({ bn: 'দিন', en: 'days' })}</strong>
            {' — '}
            {result.eligible
              ? t({ bn: 'আবেদনের যোগ্য', en: 'eligible to apply' })
              : t({ bn: 'বয়সসীমা পেরিয়ে গেছে', en: 'over the age limit' })}
          </p>
          <Tiles items={[
            { labelBn: 'বয়স (পূর্ণ বছর)', labelEn: 'Age (completed years)', value: `${num(result.age.years)} ${t({ bn: 'বছর', en: 'y' })}` },
            { labelBn: 'বয়সসীমা', labelEn: 'Age limit', value: `${num(result.limit)} ${t({ bn: 'বছর', en: 'y' })}` },
            { labelBn: 'শেষ যোগ্য তারিখ', labelEn: 'Last eligible date', value: num(result.lastEligibleDate) },
            result.eligible
              ? { labelBn: 'আর বাকি দিন', labelEn: 'Days remaining', value: num(result.daysRemaining) }
              : { labelBn: 'সীমা পেরিয়েছে (দিন)', labelEn: 'Days over the limit', value: num(result.daysOver) },
          ]} />
          <p style={formulaStyle}>
            {result.eligible
              ? t({
                  bn: `${num(cutOff)} তারিখে বয়স ${num(result.age.years)} বছর ${num(result.age.months)} মাস ${num(result.age.days)} দিন। সীমা ${num(result.limit)} বছর পূর্ণ বছর হিসাবে ধরা হয়, তাই ${num(result.limit + 1)}তম জন্মদিনের আগের দিন (${num(result.lastEligibleDate)}) পর্যন্ত যোগ্য — কাট-অফ তারিখ থেকে আর ${num(result.daysRemaining)} দিন।`,
                  en: `Age on ${cutOff}: ${result.age.years} years ${result.age.months} months ${result.age.days} days. The ${result.limit}-year limit counts completed years, so you stay eligible until the day before your ${result.limit + 1}th birthday (${result.lastEligibleDate}) — ${result.daysRemaining} days from the cut-off date.`,
                })
              : t({
                  bn: `${num(cutOff)} তারিখে বয়স ${num(result.age.years)} বছর ${num(result.age.months)} মাস ${num(result.age.days)} দিন। শেষ যোগ্য তারিখ ছিল ${num(result.lastEligibleDate)} — সীমা পেরিয়েছে ${num(result.daysOver)} দিন আগে।`,
                  en: `Age on ${cutOff}: ${result.age.years} years ${result.age.months} months ${result.age.days} days. The last eligible date was ${result.lastEligibleDate} — ${result.daysOver} days before the cut-off date.`,
                })}
          </p>
          <WorkedSteps
            stepsBn={[
              `বয়স গণনার তারিখ (${toBanglaDigits(cutOff)}) − জন্মতারিখ (${toBanglaDigits(dob)}) = ${toBanglaDigits(result.age.years)} বছর ${toBanglaDigits(result.age.months)} মাস ${toBanglaDigits(result.age.days)} দিন (মোট ${toBanglaDigits(result.age.totalDays)} দিন)।`,
              `পূর্ণ বয়স ${toBanglaDigits(result.age.years)} বছর, সীমা ${toBanglaDigits(result.limit)} বছর — ${result.eligible ? 'সীমার মধ্যে, তাই যোগ্য' : 'সীমার বেশি, তাই যোগ্য নন'}।`,
              `শেষ যোগ্য তারিখ = ${toBanglaDigits(result.limit + 1)}তম জন্মদিনের আগের দিন = ${toBanglaDigits(result.lastEligibleDate)}।`,
              result.eligible
                ? `বাকি দিন = ${toBanglaDigits(result.lastEligibleDate)} − ${toBanglaDigits(cutOff)} = ${toBanglaDigits(result.daysRemaining)} দিন।`
                : `সীমা পেরোনোর দিন = ${toBanglaDigits(cutOff)} − ${toBanglaDigits(result.lastEligibleDate)} = ${toBanglaDigits(result.daysOver)} দিন।`,
            ]}
            stepsEn={[
              `Age counted on (${cutOff}) − date of birth (${dob}) = ${result.age.years} years ${result.age.months} months ${result.age.days} days (${result.age.totalDays} days in total).`,
              `Completed age ${result.age.years} years against a ${result.limit}-year limit — ${result.eligible ? 'within the limit, so eligible' : 'over the limit, so not eligible'}.`,
              `Last eligible date = the day before the ${result.limit + 1}th birthday = ${result.lastEligibleDate}.`,
              result.eligible
                ? `Days remaining = ${result.lastEligibleDate} − ${cutOff} = ${result.daysRemaining} days.`
                : `Days over = ${cutOff} − ${result.lastEligibleDate} = ${result.daysOver} days.`,
            ]}
          />
          <p style={noteStyle}>{t({ bn: GOVT_JOB_AGE_REFERENCE.sourceBn, en: GOVT_JOB_AGE_REFERENCE.sourceEn })}</p>
          <ButtonRow>
            <CopyButton text={shareText} labelBn="ফলাফল কপি করুন" labelEn="Copy result" />
            <ShareButton text={shareText} />
          </ButtonRow>
        </div>
      ) : dob !== '' ? (
        <p style={errorStyle} role="alert">
          {limit !== '' && limitNum === null
            ? t({ bn: 'বয়সসীমায় সঠিক সংখ্যা লিখুন (বাংলা সংখ্যাও চলবে)।', en: 'Enter a valid number for the age limit (Bangla digits work too).' })
            : t({ bn: 'সঠিক জন্মতারিখ ও কাট-অফ তারিখ দিন — জন্মতারিখ কাট-অফ তারিখের পরে হতে পারবে না, বয়সসীমা ১–৬৫ বছরের মধ্যে রাখুন।', en: 'Enter a valid date of birth and cut-off date — the birth date cannot be after the cut-off date, and keep the limit between 1 and 65 years.' })}
        </p>
      ) : null}
    </ToolSection>
  );
}
