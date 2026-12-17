// Eduvelto — Speed Converter tool UI (2 Dec 2026).
//
// Converts speed units through metres per second: 60 km/h =
// 16.6667 m/s, 1 mph = 0.44704 m/s, 1 knot = 0.514444 m/s.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { SPEED_UNITS, convertAll, convertLinear, tableForFamily, type UnitDefinition } from '../../lib/tools/unitConverter';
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

export function SpeedConverterTool() {
  const { t } = useLanguage();
  const [amount, setAmount] = useState('60');
  const [fromUnit, setFromUnit] = useState('kmph');
  const [toUnit, setToUnit] = useState('mps');
  const table = useMemo(() => tableForFamily('speed'), []);

  const outcome = useMemo(() => {
    const value = parseLocalizedNumber(amount);
    if (value === null) {
      return { kind: 'error' as const };
    }
    try {
      const converted = convertLinear(value, fromUnit, toUnit, table);
      const all = convertAll(value, fromUnit, 'speed');
      return { kind: 'ok' as const, value, converted, all };
    } catch {
      return { kind: 'error' as const };
    }
  }, [amount, fromUnit, toUnit, table]);

  const fromDef = SPEED_UNITS.find((u) => u.id === fromUnit) ?? SPEED_UNITS[1];
  const toDef = SPEED_UNITS.find((u) => u.id === toUnit) ?? SPEED_UNITS[0];

  function loadExample() {
    setAmount('60');
    setFromUnit('kmph');
    setToUnit('mps');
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
    <ToolSection id="speed-converter-title" titleBn="গতিবেগ রূপান্তরকারী" titleEn="Speed Converter"
      descBn="কিমি/ঘণ্টা, মাইল/ঘণ্টা, মিটার/সেকেন্ড, নট — গতিবেগ রূপান্তর করুন।"
      descEn="Convert speed — km/h, mph, m/s, knots and more.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="speed-amount">
            {t({ bn: 'পরিমাণ', en: 'Amount' })}
          </label>
          <input id="speed-amount" style={inputStyle} type="text" inputMode="decimal" value={amount}
            onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="speed-from">
            {t({ bn: 'এই একক থেকে', en: 'From unit' })}
          </label>
          <select id="speed-from" style={inputStyle} value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}>
            {SPEED_UNITS.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unitLabel(unit, t({ bn: unit.bn, en: unit.en }))}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="speed-to">
            {t({ bn: 'এই এককে', en: 'To unit' })}
          </label>
          <select id="speed-to" style={inputStyle} value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}>
            {SPEED_UNITS.map((unit) => (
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
              const unit = SPEED_UNITS.find((u) => u.id === row.unit) ?? fromDef;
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
          bn: '৬০ কিমি/ঘণ্টা = ১৬.৬৬৬৭ মিটার/সেকেন্ড; ১ মাইল/ঘণ্টা = ০.৪৪৭০৪ মিটার/সেকেন্ড; ১ নট = ০.৫১৪৪৪৪ মিটার/সেকেন্ড।',
          en: '60 km/h = 16.6667 m/s; 1 mph = 0.44704 m/s; 1 knot = 0.514444 m/s.',
        })}
      </p>
    </ToolSection>
  );
}
