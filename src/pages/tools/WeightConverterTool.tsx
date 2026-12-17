// Eduvelto — Weight Converter tool UI (2 Dec 2026).
//
// Converts weight units through the kilogram: 1 maund = 40 seer =
// 37.3242 kg (Bangladesh standard), 1 pound = 0.45359237 kg,
// 1 ounce = 1/16 pound.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { WEIGHT_UNITS, convertAll, convertLinear, tableForFamily, type UnitDefinition } from '../../lib/tools/unitConverter';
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

export function WeightConverterTool() {
  const { t } = useLanguage();
  const [amount, setAmount] = useState('1');
  const [fromUnit, setFromUnit] = useState('maund');
  const [toUnit, setToUnit] = useState('kg');
  const table = useMemo(() => tableForFamily('weight'), []);

  const outcome = useMemo(() => {
    const value = parseLocalizedNumber(amount);
    if (value === null) {
      return { kind: 'error' as const };
    }
    try {
      const converted = convertLinear(value, fromUnit, toUnit, table);
      const all = convertAll(value, fromUnit, 'weight');
      return { kind: 'ok' as const, value, converted, all };
    } catch {
      return { kind: 'error' as const };
    }
  }, [amount, fromUnit, toUnit, table]);

  const fromDef = WEIGHT_UNITS.find((u) => u.id === fromUnit) ?? WEIGHT_UNITS[2];
  const toDef = WEIGHT_UNITS.find((u) => u.id === toUnit) ?? WEIGHT_UNITS[2];

  function loadExample() {
    setAmount('1');
    setFromUnit('maund');
    setToUnit('kg');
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
    <ToolSection id="weight-converter-title" titleBn="ওজন রূপান্তরকারী" titleEn="Weight Converter"
      descBn="কিলোগ্রাম, গ্রাম, পাউন্ড, আউন্স, মণ, সের — ওজনের একক রূপান্তর করুন।"
      descEn="Convert weight units — kilogram, gram, pound, ounce, maund, seer and more.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="weight-amount">
            {t({ bn: 'পরিমাণ', en: 'Amount' })}
          </label>
          <input id="weight-amount" style={inputStyle} type="text" inputMode="decimal" value={amount}
            onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="weight-from">
            {t({ bn: 'এই একক থেকে', en: 'From unit' })}
          </label>
          <select id="weight-from" style={inputStyle} value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}>
            {WEIGHT_UNITS.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unitLabel(unit, t({ bn: unit.bn, en: unit.en }))}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="weight-to">
            {t({ bn: 'এই এককে', en: 'To unit' })}
          </label>
          <select id="weight-to" style={inputStyle} value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}>
            {WEIGHT_UNITS.map((unit) => (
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
              const unit = WEIGHT_UNITS.find((u) => u.id === row.unit) ?? fromDef;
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
          bn: '১ মণ = ৪০ সের = ৩৭.৩২৪২ কেজি; ১ পাউন্ড = ০.৪৫৩৫৯২৩৭ কেজি; ১ আউন্স = পাউন্ডের ১/১৬ ভাগ।',
          en: '1 maund = 40 seer = 37.3242 kg; 1 pound = 0.45359237 kg; 1 ounce = 1/16 of a pound.',
        })}
      </p>
    </ToolSection>
  );
}
