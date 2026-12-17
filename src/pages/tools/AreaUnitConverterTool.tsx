// Eduvelto — Land Area Unit Converter tool UI (2 Dec 2026).
//
// Converts land area units through the square metre, using the
// Bangladesh standard: 1 katha = 720 sq ft, 1 bigha = 20 katha,
// 1 decimal = 435.6 sq ft, 1 acre = 100 decimal. Katha/bigha/chatak
// values VARY BY REGION — the deed / land office is the authority
// for legal use.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { AREA_UNITS, convertAll, convertLinear, tableForFamily, type UnitDefinition } from '../../lib/tools/unitConverter';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

function fmt(value: number): string {
  if (value === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 1e12 || abs < 0.000001) return value.toExponential(4);
  return value.toLocaleString('en-US', { maximumFractionDigits: 6 });
}

function unitLabel(unit: UnitDefinition, label: string): string {
  return `${label} (${unit.symbol})`;
}

export function AreaUnitConverterTool() {
  const { t } = useLanguage();
  const [amount, setAmount] = useState('1');
  const [fromUnit, setFromUnit] = useState('bigha');
  const [toUnit, setToUnit] = useState('katha');
  const table = useMemo(() => tableForFamily('area'), []);

  const outcome = useMemo(() => {
    const value = parseLocalizedNumber(amount);
    if (value === null) {
      return { kind: 'error' as const };
    }
    try {
      const converted = convertLinear(value, fromUnit, toUnit, table);
      const all = convertAll(value, fromUnit, 'area');
      return { kind: 'ok' as const, value, converted, all };
    } catch {
      return { kind: 'error' as const };
    }
  }, [amount, fromUnit, toUnit, table]);

  const fromDef = AREA_UNITS.find((u) => u.id === fromUnit) ?? AREA_UNITS[8];
  const toDef = AREA_UNITS.find((u) => u.id === toUnit) ?? AREA_UNITS[7];

  function loadExample() {
    setAmount('1');
    setFromUnit('bigha');
    setToUnit('katha');
  }

  function swapUnits() {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  }

  const copyText =
    outcome.kind === 'ok'
      ? `${fmt(outcome.value)} ${fromDef.symbol} = ${fmt(outcome.converted)} ${toDef.symbol}`
      : '';

  return (
    <ToolSection id="area-unit-converter-title" titleBn="জমির একক রূপান্তরকারী" titleEn="Land Area Unit Converter"
      descBn="কাঠা, বিঘা, শতাংশ, একর, বর্গফুট — বাংলাদেশের জমির একক রূপান্তর করুন।"
      descEn="Convert land area units — katha, bigha, decimal, acre, square feet.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="area-amount">
            {t({ bn: 'পরিমাণ', en: 'Amount' })}
          </label>
          <input id="area-amount" style={inputStyle} type="text" inputMode="decimal" value={amount}
            onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="area-from">
            {t({ bn: 'এই একক থেকে', en: 'From unit' })}
          </label>
          <select id="area-from" style={inputStyle} value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}>
            {AREA_UNITS.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unitLabel(unit, t({ bn: unit.bn, en: unit.en }))}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="area-to">
            {t({ bn: 'এই এককে', en: 'To unit' })}
          </label>
          <select id="area-to" style={inputStyle} value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}>
            {AREA_UNITS.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unitLabel(unit, t({ bn: unit.bn, en: unit.en }))}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          onClick={swapUnits}>
          {t({ bn: 'অদলবদল করুন', en: 'Swap units' })}
        </button>
        <LoadExampleBtn onLoad={loadExample} />
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          onClick={() => setAmount('')}>
          {t({ bn: 'মুছে ফেলুন', en: 'Clear' })}
        </button>
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {t({ bn: '০ বা তার বেশি একটি সঠিক সংখ্যা লিখুন — তারপর সব এককে ফল দেখাবে।', en: 'Enter a valid number, 0 or above — the result will then show in every unit.' })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'ফলাফল', en: 'Result' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {fmt(outcome.value)} {fromDef.symbol} = {fmt(outcome.converted)} {toDef.symbol}
            </p>
            <Tiles items={outcome.all.map((row) => {
              const unit = AREA_UNITS.find((u) => u.id === row.unit) ?? fromDef;
              return {
                label: `${t({ bn: unit.bn, en: unit.en })} (${unit.symbol})`,
                value: fmt(row.value),
              };
            })} />
            <div style={{ marginTop: 12 }}>
              <CopyBtn text={copyText} labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        )}
      </div>

      <p style={noteStyle}>
        {t({
          bn: 'বাংলাদেশের মান অনুযায়ী: ১ কাঠা = ৭২০ বর্গফুট, ১ বিঘা = ২০ কাঠা, ১ শতাংশ = ৪৩৫.৬ বর্গফুট, ১ একর = ১০০ শতাংশ। কাঠা/বিঘা/ছটাকের মান অঞ্চলভেদে ভিন্ন হতে পারে — আইনি কাজে দলিল বা ভূমি অফিসের হিসাবই চূড়ান্ত।',
          en: 'Bangladesh standard: 1 katha = 720 sq ft, 1 bigha = 20 katha, 1 decimal = 435.6 sq ft, 1 acre = 100 decimal. Katha/bigha/chatak values vary by region — check the deed or land office for legal use.',
        })}
      </p>
    </ToolSection>
  );
}
