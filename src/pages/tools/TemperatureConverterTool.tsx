// Eduvelto — Temperature Converter tool UI (2 Dec 2026).
//
// Converts temperature between Celsius, Fahrenheit and Kelvin with
// the correct offset formulas: 0 °C = 32 °F = 273.15 K; 100 °C =
// 212 °F. Absolute zero (-273.15 °C) is the coldest possible value
// and is refused.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { ABSOLUTE_ZERO_CELSIUS, TEMPERATURE_UNITS, convertAll, convertTemperature, type UnitDefinition } from '../../lib/tools/unitConverter';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

function fmt(value: number): string {
  if (value === 0) return '0';
  return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function unitLabel(unit: UnitDefinition, label: string): string {
  return `${label} (${unit.symbol})`;
}

export function TemperatureConverterTool() {
  const { t } = useLanguage();
  const [amount, setAmount] = useState('100');
  const [fromUnit, setFromUnit] = useState('celsius');
  const [toUnit, setToUnit] = useState('fahrenheit');

  const outcome = useMemo(() => {
    const value = parseLocalizedNumber(amount);
    if (value === null) {
      return { kind: 'error' as const, belowZero: false };
    }
    try {
      const converted = convertTemperature(value, fromUnit, toUnit);
      const all = convertAll(value, fromUnit, 'temperature');
      return { kind: 'ok' as const, value, converted, all, belowZero: false };
    } catch {
      // Below absolute zero, or a result too large to show exactly.
      const minForUnit = fromUnit === 'fahrenheit' ? -459.67 : fromUnit === 'kelvin' ? 0 : ABSOLUTE_ZERO_CELSIUS;
      return { kind: 'error' as const, belowZero: value < minForUnit - 1e-9 };
    }
  }, [amount, fromUnit, toUnit]);

  const fromDef = TEMPERATURE_UNITS.find((u) => u.id === fromUnit) ?? TEMPERATURE_UNITS[0];
  const toDef = TEMPERATURE_UNITS.find((u) => u.id === toUnit) ?? TEMPERATURE_UNITS[1];

  function loadExample() {
    setAmount('100');
    setFromUnit('celsius');
    setToUnit('fahrenheit');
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
    <ToolSection id="temperature-converter-title" titleBn="তাপমাত্রা রূপান্তরকারী" titleEn="Temperature Converter"
      descBn="সেলসিয়াস, ফারেনহাইট, কেলভিন — তাপমাত্রা রূপান্তর করুন।"
      descEn="Convert temperature — Celsius, Fahrenheit, Kelvin.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="temperature-amount">
            {t({ bn: 'তাপমাত্রা', en: 'Temperature' })}
          </label>
          <input id="temperature-amount" style={inputStyle} type="text" inputMode="decimal" value={amount}
            onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="temperature-from">
            {t({ bn: 'এই একক থেকে', en: 'From unit' })}
          </label>
          <select id="temperature-from" style={inputStyle} value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}>
            {TEMPERATURE_UNITS.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unitLabel(unit, t({ bn: unit.bn, en: unit.en }))}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="temperature-to">
            {t({ bn: 'এই এককে', en: 'To unit' })}
          </label>
          <select id="temperature-to" style={inputStyle} value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}>
            {TEMPERATURE_UNITS.map((unit) => (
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
            {outcome.belowZero
              ? t({
                  bn: 'তাপমাত্রা পরম শূন্যের (−২৭৩.১৫ °সে) নিচে হতে পারে না — এর চেয়ে কম তাপমাত্রা বাস্তবে সম্ভব নয়।',
                  en: 'Temperature cannot be below absolute zero (−273.15 °C) — nothing can be colder than that.',
                })
              : t({ bn: 'একটি সঠিক সংখ্যা লিখুন — তারপর সব এককে ফল দেখাবে।', en: 'Enter a valid number — the result will then show in every unit.' })}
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
              const unit = TEMPERATURE_UNITS.find((u) => u.id === row.unit) ?? fromDef;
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
          bn: `০ °সে = ৩২ °ফা = ২৭৩.১৫ K; ১০০ °সে = ২১২ °ফা। পরম শূন্য ${ABSOLUTE_ZERO_CELSIUS} °সে — এর নিচে কোনো তাপমাত্রা হয় না।`,
          en: `0 °C = 32 °F = 273.15 K; 100 °C = 212 °F. Absolute zero is ${ABSOLUTE_ZERO_CELSIUS} °C — nothing can be colder.`,
        })}
      </p>
    </ToolSection>
  );
}
