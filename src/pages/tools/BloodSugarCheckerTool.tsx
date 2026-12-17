// Eduvelto — Blood Sugar Checker tool UI (2 Dec 2026).
//
// HEALTH INFORMATION ONLY: this tool checks a reading against the
// American Diabetes Association screening ranges. It never diagnoses
// anyone — confirm with a lab test and a doctor.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ClearBtn, CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { SUGAR_CATEGORY_LABELS, SUGAR_CATEGORY_MEANINGS, classifyBloodSugar, mgDlToMmolL, mmolLToMgDl, type SugarTestType } from '../../lib/tools/healthVitals';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';

function testTypeLabel(testType: SugarTestType): { bn: string; en: string } {
  if (testType === 'fasting') return { bn: 'খালি পেটে (ফাস্টিং)', en: 'Fasting' };
  if (testType === 'ogtt') return { bn: 'খাওয়ার ২ ঘণ্টা পর (OGTT)', en: '2-hour OGTT (after a meal)' };
  return { bn: 'HbA1c', en: 'HbA1c' };
}

export function BloodSugarCheckerTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const [testType, setTestType] = useState<SugarTestType>('fasting');
  const [value, setValue] = useState('110');
  const [unit, setUnit] = useState<'mgDl' | 'mmolL'>('mgDl');

  const outcome = useMemo(() => {
    try {
      // A blank field used to become 0 and show "low sugar".
      const parsed = parseLocalizedNumber(value);
      if (parsed === null) throw new Error('blank');
      const result = classifyBloodSugar(testType, parsed, testType === 'hba1c' ? 'mgDl' : unit);
      return { kind: 'ok' as const, result };
    } catch (err) {
      return { kind: 'error' as const, message: err instanceof Error ? err.message : 'error' };
    }
  }, [testType, value, unit]);

  function loadExample() {
    setTestType('fasting');
    setValue('110');
    setUnit('mgDl');
  }

  const isHba1c = testType === 'hba1c';

  return (
    <ToolSection id="blood-sugar-checker-title" titleBn="রক্তে সুগার পরীক্ষক" titleEn="Blood Sugar Checker"
      descBn="খালি পেটে ও খাওয়ার পরের সুগার, HbA1c — কোন মাত্রা স্বাভাবিক দেখুন।"
      descEn="Check fasting, after-meal and HbA1c sugar levels against the normal ranges.">
      <p style={noteStyle}>
        {t({
          bn: 'এটি শুধু স্ক্রিনিং সীমা, রোগ নির্ণয় নয় — ল্যাব টেস্ট দিয়ে নিশ্চিত করুন এবং ডাক্তারের পরামর্শ নিন। সীমা: আমেরিকান ডায়াবেটিস অ্যাসোসিয়েশন (ADA)।',
          en: 'Screening ranges only, not a diagnosis — confirm with a lab test and a doctor. Ranges: American Diabetes Association (ADA).',
        })}
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        {(['fasting', 'ogtt', 'hba1c'] as SugarTestType[]).map((type) => (
          <button key={type} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
            aria-pressed={testType === type}
            onClick={() => { setTestType(type); setValue(type === 'hba1c' ? '6.5' : type === 'ogtt' ? '160' : '110'); }}>
            {t(testTypeLabel(type))}
          </button>
        ))}
      </div>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="sugar-value">
            {isHba1c
              ? t({ bn: 'HbA1c (%)', en: 'HbA1c (%)' })
              : t({ bn: `সুগারের মাত্রা (${unit === 'mgDl' ? 'mg/dL' : 'mmol/L'})`, en: `Sugar level (${unit === 'mgDl' ? 'mg/dL' : 'mmol/L'})` })}
          </label>
          <input id="sugar-value" style={inputStyle} type="text" inputMode="decimal" value={value}
            placeholder={isHba1c ? '6.5' : '110'}
            onChange={(e) => setValue(e.target.value)} />
        </div>
        {!isHba1c && (
          <div>
            <label style={labelStyle} htmlFor="sugar-unit">
              {t({ bn: 'একক', en: 'Unit' })}
            </label>
            <select id="sugar-unit" style={{ ...inputStyle, minHeight: 44 }} value={unit}
              onChange={(e) => {
                const next = e.target.value as 'mgDl' | 'mmolL';
                const parsed = parseLocalizedNumber(value);
                if (parsed !== null && parsed > 0 && next !== unit) {
                  // Convert the reading; reinterpreting 110 mg/dL as
                  // 110 mmol/L showed a diabetes-range result.
                  try {
                    setValue(String(next === 'mmolL' ? mgDlToMmolL(parsed) : mmolLToMgDl(parsed)));
                  } catch { /* keep the typed value */ }
                }
                setUnit(next);
              }}>
              <option value="mgDl">mg/dL</option>
              <option value="mmolL">mmol/L</option>
            </select>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
        <ClearBtn onClear={() => setValue('')} />
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {t({
              bn: 'হিসাব করা যায়নি — সুগারের মাত্রা ০-এর বেশি সংখ্যা হতে হবে; HbA1c শতাংশে লিখুন। খালি ঘর ০ ধরা হয় না। মান খুব বড় হলে একক ঠিক আছে কি না দেখুন।',
              en: 'Could not check — the sugar level must be a number above 0; enter HbA1c as a percentage. A blank field is not read as 0. If the value is very large, check the unit.',
            })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'আপনার সুগারের শ্রেণি', en: 'Your sugar category' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {t(SUGAR_CATEGORY_LABELS[outcome.result.category])}
            </p>
            <p style={{ margin: '0 0 12px' }}>
              {t(SUGAR_CATEGORY_MEANINGS[outcome.result.category])}
            </p>
            <Tiles items={[
              { label: t(testTypeLabel(testType)), value: isHba1c ? `${num(outcome.result.valueMgDl)}%` : `${num(outcome.result.valueMgDl)} mg/dL` },
              ...(outcome.result.valueMmolL !== null
                ? [{ label: t({ bn: 'mmol/L-এ', en: 'In mmol/L' }), value: `${num(outcome.result.valueMmolL)} mmol/L` }]
                : []),
              { label: t({ bn: 'স্বাভাবিক সীমা', en: 'Normal range' }), value: isHba1c ? t({ bn: '৫.৭%-এর নিচে', en: 'Below 5.7%' }) : testType === 'fasting' ? t({ bn: '১০০ mg/dL-এর নিচে', en: 'Below 100 mg/dL' }) : t({ bn: '১৪০ mg/dL-এর নিচে', en: 'Below 140 mg/dL' }) },
            ]} />
            <p style={noteStyle}>
              {t({
                bn: isHba1c
                  ? 'HbA1c শতাংশে মাপা হয়; এটি স্ক্রিনিং সীমা, রোগ নির্ণয় নয়।'
                  : `হিসাব: ${num(outcome.result.valueMgDl)} mg/dL ÷ ১৮ = ${num(outcome.result.valueMmolL ?? '')} mmol/L। এটি স্ক্রিনিং সীমা, রোগ নির্ণয় নয়।`,
                en: isHba1c
                  ? 'HbA1c is measured as a percentage; this is a screening range, not a diagnosis.'
                  : `Working: ${outcome.result.valueMgDl} mg/dL ÷ 18 = ${outcome.result.valueMmolL} mmol/L. This is a screening range, not a diagnosis.`,
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn
                text={`Blood sugar (${testTypeLabel(testType).en}): ${isHba1c ? `${outcome.result.valueMgDl}%` : `${outcome.result.valueMgDl} mg/dL`} — ${SUGAR_CATEGORY_LABELS[outcome.result.category].en}. Screening ranges only, not a diagnosis.`}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        )}
      </div>
    </ToolSection>
  );
}
