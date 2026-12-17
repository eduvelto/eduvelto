// Eduvelto — Gas Bill Calculator tool UI (2 Dec 2026).
//
// Monthly bill estimate on Titas rates. The rates are EDITABLE here —
// the defaults are the BERC June 2022 tariff (still in force per Nov
// 2026 checks) and the user can update them if BERC changes them.
// Estimate only, not an official Titas bill.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ClearBtn, CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import {
  DEFAULT_GAS_RATES,
  breakEvenM3,
  compareGasBill,
  fixedBill,
  prepaidDailyCost,
  prepaidDaysRemaining,
  type BurnerType,
} from '../../lib/tools/gasBill';

type GasMode = 'fixed' | 'metered' | 'prepaid';

function fmtBdt(value: number, bn: boolean): string {
  const s = `৳${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  return bn ? toBanglaDigits(s) : s;
}

export function GasBillCalculatorTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const [mode, setMode] = useState<GasMode>('fixed');
  const [burner, setBurner] = useState<BurnerType>('double');
  const [doubleRate, setDoubleRate] = useState(String(DEFAULT_GAS_RATES.doubleBurnerMonthly));
  const [singleRate, setSingleRate] = useState(String(DEFAULT_GAS_RATES.singleBurnerMonthly));
  const [meteredRate, setMeteredRate] = useState(String(DEFAULT_GAS_RATES.meteredRatePerM3));
  const [cubicMetres, setCubicMetres] = useState('70');
  const [topUp, setTopUp] = useState('900');
  const [dailyM3, setDailyM3] = useState('2');

  // Blank or junk is an error (NaN fails engine validation), never a
  // silent 0 rate. Bangla digits are accepted.
  const req = (raw: string): number => parseLocalizedNumber(raw) ?? Number.NaN;
  const rates = useMemo(() => ({
    doubleBurnerMonthly: parseLocalizedNumber(doubleRate) ?? Number.NaN,
    singleBurnerMonthly: parseLocalizedNumber(singleRate) ?? Number.NaN,
    meteredRatePerM3: parseLocalizedNumber(meteredRate) ?? Number.NaN,
  }), [doubleRate, singleRate, meteredRate]);

  const outcome = useMemo(() => {
    try {
      if (mode === 'fixed') {
        return { kind: 'ok' as const, mode, fixed: fixedBill(burner, rates), breakEven: breakEvenM3(burner, rates) };
      }
      if (mode === 'metered') {
        return { kind: 'ok' as const, mode, comparison: compareGasBill(burner, req(cubicMetres), rates) };
      }
      return {
        kind: 'ok' as const,
        mode,
        days: prepaidDaysRemaining(req(topUp), req(dailyM3), rates),
        dailyCost: prepaidDailyCost(req(dailyM3), rates),
      };
    } catch (err) {
      return { kind: 'error' as const, message: err instanceof Error ? err.message : 'error' };
    }
  }, [mode, burner, cubicMetres, topUp, dailyM3, rates]);

  function loadExample() {
    setMode('metered');
    setBurner('double');
    setDoubleRate(String(DEFAULT_GAS_RATES.doubleBurnerMonthly));
    setSingleRate(String(DEFAULT_GAS_RATES.singleBurnerMonthly));
    setMeteredRate(String(DEFAULT_GAS_RATES.meteredRatePerM3));
    setCubicMetres('70');
    setTopUp('900');
    setDailyM3('2');
  }

  function modeLabel(m: GasMode): string {
    if (m === 'fixed') return t({ bn: 'ফিক্সড (চুলা)', en: 'Fixed (burner)' });
    if (m === 'metered') return t({ bn: 'মিটার / তুলনা', en: 'Metered / compare' });
    return t({ bn: 'প্রিপেইড মিটার', en: 'Prepaid meter' });
  }

  return (
    <ToolSection id="gas-bill-calculator-title" titleBn="গ্যাস বিল ক্যালকুলেটর" titleEn="Gas Bill Calculator"
      descBn="ডাবল চুলা, সিঙ্গেল চুলা নাকি প্রিপেইড মিটার — তিতাসের হারে মাসিক গ্যাস বিল হিসাব করুন।"
      descEn="Work out your monthly gas bill on Titas rates — double burner, single burner or prepaid meter.">
      <p style={noteStyle}>
        {t({
          bn: 'এটি একটি আনুমানিক হিসাব, অফিসিয়াল তিতাস বিল নয় — হার BERC জুন ২০২২ অনুযায়ী; নিজের গ্যাস কোম্পানির সঙ্গে মিলিয়ে নিন। হার বদলে গেলে নিচে নিজে বদলে নিতে পারবেন।',
          en: 'Estimate, not an official Titas bill — rates per BERC June 2022; confirm with your gas company. If the rates change, you can update them below.',
        })}
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        {(['fixed', 'metered', 'prepaid'] as GasMode[]).map((m) => (
          <button key={m} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
            aria-pressed={mode === m} onClick={() => setMode(m)}>
            {modeLabel(m)}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          aria-pressed={burner === 'double'} onClick={() => setBurner('double')}>
          {t({ bn: 'ডাবল চুলা', en: 'Double burner' })}
        </button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          aria-pressed={burner === 'single'} onClick={() => setBurner('single')}>
          {t({ bn: 'সিঙ্গেল চুলা', en: 'Single burner' })}
        </button>
      </div>

      <div style={gridStyle}>
        {mode === 'metered' && (
          <div>
            <label style={labelStyle} htmlFor="gas-m3">
              {t({ bn: 'মাসে ব্যবহার (ঘনমিটার)', en: 'Monthly use (cubic metres)' })}
            </label>
            <input id="gas-m3" style={inputStyle} type="text" inputMode="decimal" value={cubicMetres}
              onChange={(e) => setCubicMetres(e.target.value)} />
          </div>
        )}
        {mode === 'prepaid' && (
          <>
            <div>
              <label style={labelStyle} htmlFor="gas-topup">
                {t({ bn: 'টপ-আপের টাকা (৳)', en: 'Top-up amount (৳)' })}
              </label>
              <input id="gas-topup" style={inputStyle} type="text" inputMode="decimal" value={topUp}
                onChange={(e) => setTopUp(e.target.value)} />
            </div>
            <div>
              <label style={labelStyle} htmlFor="gas-daily">
                {t({ bn: 'দিনে ব্যবহার (ঘনমিটার)', en: 'Daily use (cubic metres)' })}
              </label>
              <input id="gas-daily" style={inputStyle} type="text" inputMode="decimal" value={dailyM3}
                onChange={(e) => setDailyM3(e.target.value)} />
            </div>
          </>
        )}
        <div>
          <label style={labelStyle} htmlFor="gas-double-rate">
            {t({ bn: 'ডাবল চুলা — মাসিক ফিক্সড হার (৳)', en: 'Double burner — monthly fixed rate (৳)' })}
          </label>
          <input id="gas-double-rate" style={inputStyle} type="text" inputMode="decimal" value={doubleRate}
            onChange={(e) => setDoubleRate(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="gas-single-rate">
            {t({ bn: 'সিঙ্গেল চুলা — মাসিক ফিক্সড হার (৳)', en: 'Single burner — monthly fixed rate (৳)' })}
          </label>
          <input id="gas-single-rate" style={inputStyle} type="text" inputMode="decimal" value={singleRate}
            onChange={(e) => setSingleRate(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="gas-metered-rate">
            {t({ bn: 'মিটার / প্রিপেইড হার — প্রতি ঘনমিটার (৳)', en: 'Metered / prepaid rate — per cubic metre (৳)' })}
          </label>
          <input id="gas-metered-rate" style={inputStyle} type="text" inputMode="decimal" value={meteredRate}
            onChange={(e) => setMeteredRate(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
        <ClearBtn onClear={() => { setCubicMetres(''); setTopUp(''); setDailyM3(''); }} />
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {t({
              bn: 'হিসাব করা যায়নি — হার, ব্যবহার আর টপ-আপের সংখ্যা ঠিক আছে কি না দেখুন। মিটারের হার ০-এর বেশি হতে হবে, কোনো ঘর ফাঁকা রাখা যাবে না। বাংলা সংখ্যায়ও লেখা যায়।',
              en: 'Could not calculate — check the rates, use and top-up figures. The metered rate must be above 0 and no field can be blank. Bangla digits are accepted.',
            })}
          </p>
        ) : outcome.mode === 'fixed' ? (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'মাসিক ফিক্সড বিল', en: 'Monthly fixed bill' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {fmtBdt(outcome.fixed, bn)}
            </p>
            <Tiles items={[
              { label: t({ bn: 'চুলা', en: 'Burner' }), value: burner === 'double' ? t({ bn: 'ডাবল', en: 'Double' }) : t({ bn: 'সিঙ্গেল', en: 'Single' }) },
              { label: t({ bn: 'ব্রেক-ইভেন ব্যবহার', en: 'Break-even use' }), value: t({ bn: `${num(outcome.breakEven)} ঘনমিটার/মাস`, en: `${outcome.breakEven} m³/month` }) },
            ]} />
            <p style={noteStyle}>
              {t({
                bn: `ব্রেক-ইভেন: ${fmtBdt(outcome.fixed, true)} ÷ ${fmtBdt(rates.meteredRatePerM3, true)} = ${num(outcome.breakEven)} ঘনমিটার। এর কম ব্যবহার করলে মিটার বিল ফিক্সড বিলের চেয়ে কম হতো; এর বেশি ব্যবহারে ফিক্সড বিল সস্তা।`,
                en: `Break-even: ${fmtBdt(outcome.fixed, false)} ÷ ${fmtBdt(rates.meteredRatePerM3, false)} = ${outcome.breakEven} m³. Using less than that, a metered bill would cost less than the fixed bill; above it, the fixed bill is cheaper.`,
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn text={`Gas bill (fixed, ${burner} burner): ${fmtBdt(outcome.fixed, false)} per month. Break-even use ${outcome.breakEven} m³/month. Estimate only, not an official Titas bill.`}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        ) : outcome.mode === 'metered' ? (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'মিটার বিল বনাম ফিক্সড বিল', en: 'Metered bill vs fixed bill' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {fmtBdt(outcome.comparison.metered, bn)}
            </p>
            <Tiles items={[
              { label: t({ bn: 'ফিক্সড বিল', en: 'Fixed bill' }), value: fmtBdt(outcome.comparison.fixed, bn) },
              { label: t({ bn: 'মিটার বিল', en: 'Metered bill' }), value: fmtBdt(outcome.comparison.metered, bn) },
              { label: t({ bn: 'সস্তা কোনটি', en: 'Cheaper one' }), value: outcome.comparison.cheaper === 'fixed' ? t({ bn: 'ফিক্সড', en: 'Fixed' }) : outcome.comparison.cheaper === 'metered' ? t({ bn: 'মিটার', en: 'Metered' }) : t({ bn: 'দুটোই সমান', en: 'Both the same' }) },
              { label: t({ bn: 'ব্রেক-ইভেন', en: 'Break-even' }), value: t({ bn: `${num(outcome.comparison.breakEvenM3)} ঘনমিটার/মাস`, en: `${outcome.comparison.breakEvenM3} m³/month` }) },
            ]} />
            <p style={noteStyle}>
              {t({
                bn: `হিসাব: ${num(req(cubicMetres))} ঘনমিটার × ${fmtBdt(rates.meteredRatePerM3, true)} = ${fmtBdt(outcome.comparison.metered, true)}; ফিক্সড বিলের সঙ্গে পার্থক্য ${fmtBdt(Math.abs(outcome.comparison.metered - outcome.comparison.fixed), true)}।`,
                en: `Maths: ${req(cubicMetres)} m³ × ${fmtBdt(rates.meteredRatePerM3, false)} = ${fmtBdt(outcome.comparison.metered, false)}; the difference from the fixed bill is ${fmtBdt(Math.abs(outcome.comparison.metered - outcome.comparison.fixed), false)}.`,
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn text={`Gas bill: metered ${fmtBdt(outcome.comparison.metered, false)} vs fixed ${fmtBdt(outcome.comparison.fixed, false)} per month at ${req(cubicMetres)} m³. Estimate only, not an official Titas bill.`}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'টপ-আপ কতদিন চলবে', en: 'How long the top-up lasts' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {t({ bn: `${num(outcome.days)} দিন`, en: `${outcome.days} days` })}
            </p>
            <Tiles items={[
              { label: t({ bn: 'টপ-আপ', en: 'Top-up' }), value: fmtBdt(req(topUp), bn) },
              { label: t({ bn: 'দিনের খরচ', en: 'Daily cost' }), value: fmtBdt(outcome.dailyCost, bn) },
            ]} />
            <p style={noteStyle}>
              {t({
                bn: `হিসাব: দিনের খরচ ${num(req(dailyM3))} × ${fmtBdt(rates.meteredRatePerM3, true)} = ${fmtBdt(outcome.dailyCost, true)}; ${fmtBdt(req(topUp), true)} ÷ ${fmtBdt(outcome.dailyCost, true)} ≈ ${num(outcome.days)} দিন। ব্যবহার বদলালে দিনের সংখ্যাও বদলাবে।`,
                en: `Maths: daily cost ${req(dailyM3)} × ${fmtBdt(rates.meteredRatePerM3, false)} = ${fmtBdt(outcome.dailyCost, false)}; ${fmtBdt(req(topUp), false)} ÷ ${fmtBdt(outcome.dailyCost, false)} ≈ ${outcome.days} days. If your use changes, so does the number of days.`,
              })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn text={`Prepaid gas: ${fmtBdt(req(topUp), false)} top-up lasts about ${outcome.days} days at ${req(dailyM3)} m³/day (${fmtBdt(outcome.dailyCost, false)}/day). Estimate only.`}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        )}
      </div>
    </ToolSection>
  );
}
