// Eduvelto — Steps to Calories Calculator tool UI.
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: calculateStepsCalories() in src/lib/tools/financeHealthTools.ts.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, CopyButton, ButtonRow, ClearButton, ExampleButton, WorkedSteps, shortInputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { calculateStepsCalories } from '../../lib/tools/financeHealthTools';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';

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

export function StepsToCaloriesCalculatorTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const [steps, setSteps] = useState('10000');
  const [weight, setWeight] = useState('70');
  const [stride, setStride] = useState('0.762');
  const s = parseLocalizedNumber(steps);
  const w = parseLocalizedNumber(weight);
  const st = parseLocalizedNumber(stride);
  // A blank or junk stride used to silently fall back to 0.762 m.
  const result = useMemo(
    () => (s !== null && w !== null && st !== null ? calculateStepsCalories(s, w, st) : null),
    [s, w, st],
  );
  const loadExample = () => { setSteps('10000'); setWeight('70'); setStride('0.762'); };
  const clear = () => { setSteps(''); setWeight(''); setStride(''); };

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="হাঁটা থেকে ক্যালরি ক্যালকুলেটর" titleEn="Steps to Calories Calculator" descBn="দৈনিক হাঁটার ধাপ থেকে আনুমানিক কত ক্যালরি খরচ হলো তা দেখুন।" descEn="See roughly how many calories your daily steps burned." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="steps-count">{t({ bn: 'ধাপের সংখ্যা (পূর্ণ সংখ্যা)', en: 'Number of steps (whole number)' })}</label>
          <input id="steps-count" style={shortInputStyle} type="text" inputMode="numeric" value={steps} onChange={(e) => setSteps(e.target.value)} placeholder="10000" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="steps-weight">{t({ bn: 'ওজন (কেজি)', en: 'Weight (kg)' })}</label>
          <input id="steps-weight" style={shortInputStyle} type="text" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="70" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="steps-stride">{t({ bn: 'এক ধাপের দৈর্ঘ্য (মিটার)', en: 'Stride length (metres)' })}</label>
          <input id="steps-stride" style={shortInputStyle} type="text" inputMode="decimal" value={stride} onChange={(e) => setStride(e.target.value)} placeholder="0.762" />
        </div>
      </div>
      {result && s !== null && w !== null && st !== null ? (
        <>
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t({ bn: 'আনুমানিক ক্যালরি খরচ', en: 'Estimated calories burned' })}</p>
            <p style={{ margin: 0, fontSize: '2rem', fontFamily: 'var(--font-head)', color: 'var(--teal-text)' }}>{num(result.calories.toLocaleString('en-US'))} kcal</p>
            <p style={{ margin: '8px 0 0', fontSize: 15 }}>{t({ bn: `দূরত্ব: ${num(result.distanceKm.toLocaleString('en-US'))} কিমি`, en: `Distance: ${result.distanceKm.toLocaleString('en-US')} km` })}</p>
          </div>
          <Tiles items={[
            { labelBn: 'ধাপ', labelEn: 'Steps', value: num(s.toLocaleString('en-US')) },
            { labelBn: 'দূরত্ব (মিটার)', labelEn: 'Distance (m)', value: num(result.distanceM.toLocaleString('en-US')) },
            { labelBn: 'ওজন', labelEn: 'Weight', value: `${num(w)} kg` },
          ]} />
          <WorkedSteps
            stepsBn={[
              `দূরত্ব = ${num(s.toLocaleString('en-US'))} ধাপ × ${num(st)} মিটার = ${num(result.distanceM.toLocaleString('en-US'))} মিটার = ${num(result.distanceKm)} কিমি`,
              `ক্যালরি = ${num(result.distanceKm)} কিমি × ${num(w)} কেজি × ০.৫৩ ≈ ${num(result.calories)} kcal`,
            ]}
            stepsEn={[
              `Distance = ${s.toLocaleString('en-US')} steps × ${st} m = ${result.distanceM.toLocaleString('en-US')} m = ${result.distanceKm} km`,
              `Calories = ${result.distanceKm} km × ${w} kg × 0.53 ≈ ${result.calories} kcal`,
            ]}
          />
          <ButtonRow>
            <CopyButton text={`${result.calories} kcal burned from ${s} steps (${result.distanceKm} km)`} labelBn="ফলাফল কপি করুন" labelEn="Copy result" />
            <ExampleButton onLoad={loadExample} />
            <ClearButton onClear={clear} />
          </ButtonRow>
        </>
      ) : (
        <>
          <p style={errorStyle} role="alert">{t({ bn: 'সঠিক মান দিন — ধাপ পূর্ণ সংখ্যা, ওজন ০-এর বেশি ও ধাপের দৈর্ঘ্য ০-এর বেশি হতে হবে। খালি ঘর ০ বা গড় মান ধরা হয় না।', en: 'Enter valid values — steps a whole number, weight above 0, stride above 0. A blank field is not read as 0 or as the average stride.' })}</p>
          <ButtonRow>
            <ExampleButton onLoad={loadExample} />
            <ClearButton onClear={clear} />
          </ButtonRow>
        </>
      )}
      <p style={noteStyle}>{t({ bn: 'এটি একটি অনুমান — আসল ক্যালরি খরচ হাঁটার গতি, ভূমি ও শরীরের ওপর নির্ভর করে বদলায়। এক ধাপের গড় দৈর্ঘ্য ০.৭৬২ মিটার ধরা হয়েছে; চাইলে বদলে নিন। এটি চিকিৎসা পরামর্শ নয়।', en: 'This is an estimate — real calorie burn varies with walking speed, terrain and body. Average stride is taken as 0.762 m; change it if you know yours. This is not medical advice.' })}</p>
    </section>
  );
}
