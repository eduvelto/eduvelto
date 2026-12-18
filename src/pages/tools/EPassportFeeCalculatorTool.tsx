// Eduvelto — E-Passport Fee Calculator tool UI (2 Dec 2026).
//
// In-country fees from the Department of Immigration & Passports
// (epassport.gov.bd), including 15% VAT. Missions abroad charge
// different fees — confirm on epassport.gov.bd before paying.
// 10-year validity only for applicants aged 18 and above.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import {
  PASSPORT_DELIVERY_LABELS,
  PASSPORT_DELIVERY_TIMES,
  lookupPassportFee,
  totalPassportFee,
  type PassportDelivery,
  type PassportPages,
  type PassportValidityYears,
} from '../../lib/tools/passportFee';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

function fmtBdt(value: number): string {
  return `৳${value.toLocaleString('en-US')}`;
}

export function EPassportFeeCalculatorTool() {
  const { t } = useLanguage();
  const [pages, setPages] = useState<PassportPages>(48);
  const [validity, setValidity] = useState<PassportValidityYears>(10);
  const [delivery, setDelivery] = useState<PassportDelivery>('express');
  const [applicants, setApplicants] = useState('1');
  const [age, setAge] = useState('25');

  const outcome = useMemo(() => {
    // Blank is not 0 and Bangla digits (২৫) are accepted: parse with
    // the shared localised parser and name the actual problem.
    const ageNum = parseLocalizedNumber(age);
    if (ageNum === null || ageNum < 0) return { kind: 'error' as const, code: 'age' as const };
    const applicantsNum = parseLocalizedNumber(applicants);
    if (applicantsNum === null || !Number.isInteger(applicantsNum) || applicantsNum < 1) {
      return { kind: 'error' as const, code: 'applicants' as const };
    }
    if (validity === 10 && ageNum < 18) return { kind: 'error' as const, code: 'tenYear' as const };
    try {
      const feePerPerson = lookupPassportFee({ pages, validityYears: validity, delivery, ageYears: ageNum });
      const total = totalPassportFee(feePerPerson, applicantsNum);
      return { kind: 'ok' as const, feePerPerson, total, applicantsNum };
    } catch {
      return { kind: 'error' as const, code: 'applicants' as const };
    }
  }, [pages, validity, delivery, applicants, age]);

  function loadExample() {
    setPages(48);
    setValidity(10);
    setDelivery('express');
    setApplicants('1');
    setAge('25');
  }

  return (
    <ToolSection id="e-passport-fee-calculator-title" titleBn="ই-পাসপোর্ট ফি ক্যালকুলেটর" titleEn="E-Passport Fee Calculator"
      descBn="৪৮/৬৪ পাতা, ৫/১০ বছর, রেগুলার/এক্সপ্রেস — সরকারি হারে ই-পাসপোর্টের ফি বের করুন।"
      descEn="Work out the official e-passport fee — 48/64 pages, 5/10 years, regular/express.">
      <p style={noteStyle}>
        {t({
          bn: 'উৎস: ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তর (epassport.gov.bd)-এর ফি তালিকা। দেশের ভেতরের ফি মাত্র (১৫% ভ্যাটসহ) — বিদেশের মিশনে ফি আলাদা। ফি বদলাতে পারে, তাই টাকা দেওয়ার আগে epassport.gov.bd-তে মিলিয়ে নিন। ১০ বছরের মেয়াদ শুধু ১৮ বছর বা তার বেশি বয়সীদের জন্য।',
          en: 'Source: Department of Immigration & Passports fee table (epassport.gov.bd). In-country fees only (including 15% VAT) — missions abroad charge different fees. Fees can change, so confirm on epassport.gov.bd before paying. 10-year validity is only for applicants aged 18 and above.',
        })}
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          aria-pressed={pages === 48} onClick={() => setPages(48)}>
          {t({ bn: '৪৮ পাতা', en: '48 pages' })}
        </button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          aria-pressed={pages === 64} onClick={() => setPages(64)}>
          {t({ bn: '৬৪ পাতা', en: '64 pages' })}
        </button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          aria-pressed={validity === 5} onClick={() => setValidity(5)}>
          {t({ bn: '৫ বছর', en: '5 years' })}
        </button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          aria-pressed={validity === 10} onClick={() => setValidity(10)}>
          {t({ bn: '১০ বছর (১৮+)', en: '10 years (18+)' })}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        {(['regular', 'express', 'superExpress'] as PassportDelivery[]).map((d) => (
          <button key={d} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
            aria-pressed={delivery === d} onClick={() => setDelivery(d)}>
            {t(PASSPORT_DELIVERY_LABELS[d])}
          </button>
        ))}
      </div>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="passport-age">
            {t({ bn: 'আবেদনকারীর বয়স (বছর)', en: 'Applicant\u2019s age (years)' })}
          </label>
          <input id="passport-age" style={inputStyle} type="text" inputMode="numeric" value={age}
            onChange={(e) => setAge(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="passport-applicants">
            {t({ bn: 'আবেদনকারীর সংখ্যা', en: 'Number of applicants' })}
          </label>
          <input id="passport-applicants" style={inputStyle} type="text" inputMode="numeric" value={applicants}
            onChange={(e) => setApplicants(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {outcome.code === 'age'
              ? t({ bn: 'আবেদনকারীর বয়স লিখুন (বছরে)।', en: 'Enter the applicant’s age in years.' })
              : outcome.code === 'tenYear'
                ? t({ bn: '১০ বছরের মেয়াদ শুধু ১৮ বছর বা তার বেশি বয়সীদের জন্য — ৫ বছরের মেয়াদ বেছে নিন।', en: '10-year validity is only for applicants aged 18 and above — choose 5 years.' })
                : t({ bn: 'আবেদনকারীর সংখ্যা ১ বা তার বেশি পূর্ণ সংখ্যা হতে হবে।', en: 'The number of applicants must be a whole number of 1 or more.' })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'প্রতি জনের ফি', en: 'Fee per person' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {fmtBdt(outcome.feePerPerson)}
            </p>
            <Tiles items={[
              { label: t({ bn: 'মোট ফি', en: 'Total fee' }), value: fmtBdt(outcome.total) },
              { label: t({ bn: 'আবেদনকারী', en: 'Applicants' }), value: String(outcome.applicantsNum) },
              { label: t({ bn: 'ডেলিভারি সময়', en: 'Delivery time' }), value: t(PASSPORT_DELIVERY_TIMES[delivery]) },
              { label: t({ bn: 'পাতা / মেয়াদ', en: 'Pages / validity' }), value: t({ bn: `${pages} পাতা / ${validity} বছর`, en: `${pages} pages / ${validity} years` }) },
            ]} />
            <p style={noteStyle}>
              {t({
                bn: 'ফি-তে ১৫% ভ্যাট ধরা আছে। এক্সপ্রেস ও সুপার এক্সপ্রেসের ডেলিভারি সময় কর্মদিবসে গোনা হয় — ছুটির দিন বাদে।',
                en: 'The fee includes 15% VAT. Express and Super Express delivery times count working days — holidays excluded.',
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn
                text={`E-passport fee: ${fmtBdt(outcome.feePerPerson)} per person (${pages} pages, ${validity} years, ${PASSPORT_DELIVERY_LABELS[delivery].en}), total ${fmtBdt(outcome.total)} for ${outcome.applicantsNum} applicant(s). Delivery: ${PASSPORT_DELIVERY_TIMES[delivery].en}. In-country fees only.`}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        )}
      </div>
    </ToolSection>
  );
}
