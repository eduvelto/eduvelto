// Eduvelto — Blood Pressure Checker tool UI (2 Dec 2026).
//
// HEALTH INFORMATION ONLY: this tool classifies a reading against the
// American Heart Association categories (2025 guideline). It never
// diagnoses anyone — a doctor's diagnosis is what counts, and a
// crisis reading means seeking urgent care.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ClearBtn, CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import { BP_CATEGORY_LABELS, BP_CATEGORY_MEANINGS, classifyBloodPressure } from '../../lib/tools/healthVitals';

export function BloodPressureCheckerTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const [systolic, setSystolic] = useState('118');
  const [diastolic, setDiastolic] = useState('76');

  const outcome = useMemo(() => {
    try {
      const sys = parseLocalizedNumber(systolic);
      const dia = parseLocalizedNumber(diastolic);
      if (sys === null || dia === null) throw new Error('invalid reading');
      const result = classifyBloodPressure(sys, dia);
      return { kind: 'ok' as const, result };
    } catch (err) {
      return { kind: 'error' as const, message: err instanceof Error ? err.message : 'error' };
    }
  }, [systolic, diastolic]);

  function loadExample() {
    setSystolic('118');
    setDiastolic('76');
  }

  return (
    <ToolSection id="blood-pressure-checker-title" titleBn="রক্তচাপ পরীক্ষক" titleEn="Blood Pressure Checker"
      descBn="আপনার রক্তচাপের রিডিং কোন শ্রেণিতে পড়ে দেখুন — স্বাভাবিক, উচ্চ নাকি সতর্কতার স্তর।"
      descEn="See which category your blood pressure reading falls in — normal, elevated or a warning level.">
      <p style={noteStyle}>
        {t({
          bn: 'এটি সাধারণ তথ্য মাত্র, চিকিৎসা পরামর্শ নয় — রোগ নির্ণয় করবেন ডাক্তারই। সংকটজনক রিডিং পেলে জরুরি চিকিৎসা নিন। শ্রেণিবিভাগ: আমেরিকান হার্ট অ্যাসোসিয়েশন নির্দেশিকা, ২০২৫।',
          en: 'General information only, not medical advice — a doctor\u2019s diagnosis is what counts. A crisis reading means seeking urgent care. Categories: American Heart Association guideline, 2025.',
        })}
      </p>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="bp-systolic">
            {t({ bn: 'সিস্টোলিক (উপরের সংখ্যা, mmHg)', en: 'Systolic (upper number, mmHg)' })}
          </label>
          <input id="bp-systolic" style={inputStyle} type="text" inputMode="numeric" value={systolic}
            placeholder={t({ bn: 'যেমন ১২০', en: 'e.g. 120' })}
            onChange={(e) => setSystolic(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="bp-diastolic">
            {t({ bn: 'ডায়াস্টোলিক (নিচের সংখ্যা, mmHg)', en: 'Diastolic (lower number, mmHg)' })}
          </label>
          <input id="bp-diastolic" style={inputStyle} type="text" inputMode="numeric" value={diastolic}
            placeholder={t({ bn: 'যেমন ৮০', en: 'e.g. 80' })}
            onChange={(e) => setDiastolic(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
        <ClearBtn onClear={() => { setSystolic(''); setDiastolic(''); }} />
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {t({
              bn: 'হিসাব করা যায়নি — দুটোই ০-এর বেশি পূর্ণসংখ্যা হতে হবে, এবং উপরের সংখ্যা (সিস্টোলিক) নিচের সংখ্যার (ডায়াস্টোলিক) চেয়ে বড় হতে হবে। সংখ্যা দুটো উল্টে লিখেছেন কিনা দেখুন। বাংলা সংখ্যায়ও লেখা যায়।',
              en: 'Could not check — both must be whole numbers above 0, and the upper number (systolic) must be higher than the lower number (diastolic). Check the numbers are not swapped. Bangla digits are accepted.',
            })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'আপনার রক্তচাপের শ্রেণি', en: 'Your blood pressure category' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {t(BP_CATEGORY_LABELS[outcome.result.category])}
            </p>
            <p style={{ margin: '0 0 12px' }}>
              {t(BP_CATEGORY_MEANINGS[outcome.result.category])}
            </p>
            <Tiles items={[
              { label: t({ bn: 'রিডিং', en: 'Reading' }), value: t({ bn: `${num(outcome.result.systolic)}/${num(outcome.result.diastolic)} mmHg`, en: `${outcome.result.systolic}/${outcome.result.diastolic} mmHg` }) },
              { label: t({ bn: 'পালস প্রেশার', en: 'Pulse pressure' }), value: t({ bn: `${num(outcome.result.pulsePressure)} mmHg`, en: `${outcome.result.pulsePressure} mmHg` }) },
              { label: t({ bn: 'গড় ধমনী চাপ (MAP)', en: 'Mean arterial pressure (MAP)' }), value: t({ bn: `${num(outcome.result.meanArterialPressure)} mmHg`, en: `${outcome.result.meanArterialPressure} mmHg` }) },
              { label: t({ bn: 'স্বাভাবিক', en: 'Normal' }), value: t({ bn: '১২০/৮০-এর নিচে', en: 'Below 120/80' }) },
              { label: t({ bn: 'স্টেজ ২ শুরু', en: 'Stage 2 starts at' }), value: t({ bn: '১৪০/৯০', en: '140/90' }) },
              { label: t({ bn: 'সংকটজনক', en: 'Crisis' }), value: t({ bn: '১৮০/১২০-এর উপরে', en: 'Above 180/120' }) },
            ]} />
            <p style={noteStyle}>
              {t({
                bn: `সিস্টোলিক ও ডায়াস্টোলিকের শ্রেণি না মিললে বেশি শ্রেণিটিই ধরা হয়। পালস প্রেশার = ${num(outcome.result.systolic)} − ${num(outcome.result.diastolic)} = ${num(outcome.result.pulsePressure)}; MAP = ${num(outcome.result.diastolic)} + ${num(outcome.result.pulsePressure)} ÷ ৩ ≈ ${num(outcome.result.meanArterialPressure)} mmHg। একবারের রিডিং দিয়ে রোগ নির্ণয় হয় না — সন্দেহ হলে ডাক্তারের সঙ্গে কথা বলুন।`,
                en: `When systolic and diastolic disagree, the higher category wins. Pulse pressure = ${outcome.result.systolic} − ${outcome.result.diastolic} = ${outcome.result.pulsePressure}; MAP = ${outcome.result.diastolic} + ${outcome.result.pulsePressure} ÷ 3 ≈ ${outcome.result.meanArterialPressure} mmHg. One reading does not diagnose anything — talk to a doctor if you are unsure.`,
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn
                text={`Blood pressure ${outcome.result.systolic}/${outcome.result.diastolic} mmHg — ${BP_CATEGORY_LABELS[outcome.result.category].en}; pulse pressure ${outcome.result.pulsePressure}, MAP ${outcome.result.meanArterialPressure} mmHg. General information only, not medical advice.`}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        )}
      </div>
    </ToolSection>
  );
}
