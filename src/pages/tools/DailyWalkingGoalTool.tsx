// Eduvelto — Daily Walking-Goal Calculator tool UI (28 Nov 2026).
//
// Steps in, distance / time / calories out — all labelled as estimates.
// Pure logic lives in src/lib/tools/walkingGoal.ts.
import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ClearBtn, CopyBtn, Tiles, ToolSection, errorStyle, formulaStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';
import {
  DEFAULT_SPEED_KMH,
  DEFAULT_STEPS,
  DEFAULT_STRIDE_CM,
  DEFAULT_WEIGHT_KG,
  calculateWalking,
  estimateStrideCm,
  goalTable,
  parseWalkingField,
} from '../../lib/tools/walkingGoal';

export function DailyWalkingGoalTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const [steps, setSteps] = useState(String(DEFAULT_STEPS));
  const [strideCm, setStrideCm] = useState(String(DEFAULT_STRIDE_CM));
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState(String(DEFAULT_WEIGHT_KG));
  const [speedKmh, setSpeedKmh] = useState(String(DEFAULT_SPEED_KMH));

  const stepsNum = parseWalkingField(steps, true);
  const strideNum = parseWalkingField(strideCm, false);
  const weightNum = parseWalkingField(weightKg, false);
  const speedNum = parseWalkingField(speedKmh, false);
  const heightNum = heightCm.trim() === '' ? null : parseWalkingField(heightCm, false);

  const valid =
    stepsNum !== null && Number.isInteger(stepsNum) && strideNum !== null && weightNum !== null && speedNum !== null;
  const result = (() => {
    if (!valid) return null;
    try {
      return calculateWalking({ steps: stepsNum, strideCm: strideNum, weightKg: weightNum, speedKmh: speedNum });
    } catch {
      return null;
    }
  })();
  const goals = (() => {
    if (!valid || result === null) return [];
    try {
      return goalTable({ strideCm: strideNum, weightKg: weightNum, speedKmh: speedNum });
    } catch {
      return [];
    }
  })();

  function formatTime(hours: number, minutes: number): string {
    if (hours <= 0) {
      return t({ bn: `${num(minutes)} মিনিট`, en: `${minutes} min` });
    }
    return t({ bn: `${num(hours)} ঘণ্টা ${num(minutes)} মিনিট`, en: `${hours} h ${minutes} min` });
  }

  function onHeightChange(value: string) {
    setHeightCm(value);
    const height = parseWalkingField(value, false);
    if (height !== null) {
      setStrideCm(String(estimateStrideCm(height)));
    }
  }

  const errorMsg = t({ bn: '০-এর বেশি একটি সংখ্যা লিখুন।', en: 'Enter a number greater than 0.' });
  const stepsErrorMsg = t({ bn: '০ বা তার বেশি একটি পূর্ণসংখ্যা লিখুন (বাংলা সংখ্যাও চলবে)।', en: 'Enter a whole number of 0 or more (Bangla digits work too).' });

  return (
    <ToolSection id="daily-walking-goal-title" titleBn="দৈনিক হাঁটার লক্ষ্য ক্যালকুলেটর" titleEn="Daily Walking-Goal Calculator"
      descBn="আপনার দৈনিক পদক্ষেপ থেকে দূরত্ব, সময় আর ক্যালরি হিসাব করুন। সব ফলাফল আনুমানিক — ব্যক্তিভেদে ভিন্ন হতে পারে।"
      descEn="Turn your daily steps into distance, time and calories. All results are estimates — they vary from person to person.">
      <p style={noteStyle}>
        {t({
          bn: 'এই টুলের সব ফলাফল আনুমানিক (estimate)। আসল দূরত্ব আর ক্যালরি আপনার শরীর, হাঁটার গতি, ভূমি আর ফিটনেস অনুযায়ী ভিন্ন হতে পারে।',
          en: 'All results from this tool are estimates. Your real distance and calories vary with your body, walking speed, terrain and fitness.',
        })}
      </p>
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="wg-steps">{t({ bn: 'দৈনিক পদক্ষেপ (steps)', en: 'Daily steps' })}</label>
          <input id="wg-steps" style={inputStyle} type="text" inputMode="numeric" value={steps} onChange={(e) => setSteps(e.target.value)} />
          {(stepsNum === null || !Number.isInteger(stepsNum)) && <p style={{ ...errorStyle, marginTop: 6 }}>{stepsErrorMsg}</p>}
        </div>
        <div>
          <label style={labelStyle} htmlFor="wg-stride">{t({ bn: 'পদক্ষেপের দৈর্ঘ্য (stride, সেমি)', en: 'Stride length (cm)' })}</label>
          <input id="wg-stride" style={inputStyle} type="text" inputMode="decimal" value={strideCm} onChange={(e) => setStrideCm(e.target.value)} />
          {strideNum === null && <p style={{ ...errorStyle, marginTop: 6 }}>{errorMsg}</p>}
        </div>
        <div>
          <label style={labelStyle} htmlFor="wg-height">{t({ bn: 'উচ্চতা (সেমি) — ঐচ্ছিক, stride বসিয়ে দেবে', en: 'Height (cm) — optional, fills stride' })}</label>
          <input id="wg-height" style={inputStyle} type="text" inputMode="decimal" value={heightCm}
            placeholder={t({ bn: 'যেমন ১৭০', en: 'e.g. 170' })}
            onChange={(e) => onHeightChange(e.target.value)} />
          {heightNum === null && heightCm.trim() !== '' && <p style={{ ...errorStyle, marginTop: 6 }}>{errorMsg}</p>}
        </div>
        <div>
          <label style={labelStyle} htmlFor="wg-weight">{t({ bn: 'ওজন (কেজি)', en: 'Weight (kg)' })}</label>
          <input id="wg-weight" style={inputStyle} type="text" inputMode="decimal" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
          {weightNum === null && <p style={{ ...errorStyle, marginTop: 6 }}>{errorMsg}</p>}
        </div>
        <div>
          <label style={labelStyle} htmlFor="wg-speed">{t({ bn: 'হাঁটার গতি (কিমি/ঘণ্টা)', en: 'Walking speed (km/h)' })}</label>
          <input id="wg-speed" style={inputStyle} type="text" inputMode="decimal" value={speedKmh} onChange={(e) => setSpeedKmh(e.target.value)} />
          {speedNum === null && <p style={{ ...errorStyle, marginTop: 6 }}>{errorMsg}</p>}
        </div>
      </div>
      <div style={resultStyle} role="status">
        {result === null ? (
          <p style={{ margin: 0 }}>{t({ bn: 'সব ঘরে সঠিক সংখ্যা বসালেই ফলাফল এখানে দেখাবে।', en: 'Enter valid numbers in every field to see the result here.' })}</p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: `${num(result.steps.toLocaleString('en-IN'))} পদক্ষেপের আনুমানিক ফলাফল`, en: `Estimated result for ${result.steps.toLocaleString('en-US')} steps` })}
            </p>
            <Tiles items={[
              { label: t({ bn: 'দূরত্ব (আনুমানিক)', en: 'Distance (estimate)' }), value: `${num(result.distanceKm)} km` },
              { label: t({ bn: 'সময় (আনুমানিক)', en: 'Time (estimate)' }), value: formatTime(result.timeHours, result.timeRemainingMinutes) },
              { label: t({ bn: 'ক্যালরি (আনুমানিক)', en: 'Calories (estimate)' }), value: `${num(result.caloriesKcal)} kcal` },
            ]} />
          </>
        )}
        <p style={formulaStyle}>
          {result
            ? t({
                bn: `হিসাব: দূরত্ব = ${num(result.steps.toLocaleString('en-IN'))} × ${num(strideNum as number)} সেমি ÷ ১,০০,০০০ = ${num(result.distanceKm)} কিমি; সময় = দূরত্ব ÷ ${num(speedNum as number)} কিমি/ঘণ্টা; ক্যালরি ≈ ${num(result.distanceKm)} × ${num(weightNum as number)} × ০.৫৩ = ${num(result.caloriesKcal)} কিলোক্যালরি। উচ্চতা থেকে stride ≈ উচ্চতা × ০.৪১৪।`,
                en: `Worked steps: distance = ${result.steps.toLocaleString('en-IN')} × ${strideNum} cm ÷ 100,000 = ${result.distanceKm} km; time = distance ÷ ${speedNum} km/h; calories ≈ ${result.distanceKm} × ${weightNum} × 0.53 = ${result.caloriesKcal} kcal. Stride from height ≈ height × 0.414.`,
              })
            : t({
                bn: 'সূত্র: দূরত্ব = পদক্ষেপ × stride ÷ ১০০০; সময় = দূরত্ব ÷ গতি; ক্যালরি ≈ দূরত্ব × ওজন × ০.৫৩। উচ্চতা থেকে stride ≈ উচ্চতা × ০.৪১৪।',
                en: 'Formulas: distance = steps × stride ÷ 1000; time = distance ÷ speed; calories ≈ distance × weight × 0.53. Stride from height ≈ height × 0.414.',
              })}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {result && (
            <CopyBtn
              text={t({
                bn: `${num(result.steps.toLocaleString('en-IN'))} পদক্ষেপে আনুমানিক দূরত্ব ${num(result.distanceKm)} কিমি, সময় ${formatTime(result.timeHours, result.timeRemainingMinutes)}, ক্যালরি প্রায় ${num(result.caloriesKcal)} কিলোক্যালরি।`,
                en: `${result.steps.toLocaleString('en-IN')} steps: about ${result.distanceKm} km, ${formatTime(result.timeHours, result.timeRemainingMinutes)}, about ${result.caloriesKcal} kcal (estimates).`,
              })}
              labelBn="ফল কপি করুন" labelEn="Copy result" />
          )}
          <ClearBtn onClear={() => { setSteps(String(DEFAULT_STEPS)); setStrideCm(String(DEFAULT_STRIDE_CM)); setHeightCm(''); setWeightKg(String(DEFAULT_WEIGHT_KG)); setSpeedKmh(String(DEFAULT_SPEED_KMH)); }} />
        </div>
      </div>
      {valid && goals.length > 0 && (
        <div style={{ marginTop: 14, overflowX: 'auto' }}>
          <p style={labelStyle}>{t({ bn: 'লক্ষ্য তালিকা (আপনার stride, ওজন আর গতি অনুযায়ী)', en: 'Goal table (using your stride, weight and speed)' })}</p>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'পদক্ষেপ', en: 'Steps' })}</th>
                <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'দূরত্ব (আনুমানিক)', en: 'Distance (estimate)' })}</th>
                <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'সময় (আনুমানিক)', en: 'Time (estimate)' })}</th>
                <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'ক্যালরি (আনুমানিক)', en: 'Calories (estimate)' })}</th>
              </tr>
            </thead>
            <tbody>
              {goals.map((row) => (
                <tr key={row.steps}>
                  <td style={{ padding: '8px', borderBottom: '1px solid var(--line)' }}>{num(row.steps.toLocaleString('en-IN'))}</td>
                  <td style={{ padding: '8px', borderBottom: '1px solid var(--line)' }}>{num(row.distanceKm)} km</td>
                  <td style={{ padding: '8px', borderBottom: '1px solid var(--line)' }}>{formatTime(row.timeHours, row.timeRemainingMinutes)}</td>
                  <td style={{ padding: '8px', borderBottom: '1px solid var(--line)' }}>{num(row.caloriesKcal)} kcal</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={noteStyle}>
            {t({
              bn: 'টেবিলের সংখ্যাগুলোও আনুমানিক — একই পদক্ষেপে আসল ক্যালরি ব্যক্তিভেদে কম-বেশি হতে পারে।',
              en: 'The table numbers are estimates too — the same step count can burn more or fewer calories for different people.',
            })}
          </p>
        </div>
      )}
    </ToolSection>
  );
}
