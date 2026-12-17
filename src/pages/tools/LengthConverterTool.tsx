// Eduvelto — Length Converter tool UI (2 Dec 2026).
//
// Converts length units through the metre: 1 mile = 1,609.344 m
// exactly, 1 inch = 0.0254 m, 1 foot = 0.3048 m.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { LENGTH_UNITS, convertAll, convertLinear, tableForFamily, type UnitDefinition } from '../../lib/tools/unitConverter';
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

export function LengthConverterTool() {
  const { t } = useLanguage();
  const [amount, setAmount] = useState('1');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('m');
  const table = useMemo(() => tableForFamily('length'), []);

  const outcome = useMemo(() => {
    const value = parseLocalizedNumber(amount);
    if (value === null) {
      return { kind: 'error' as const };
    }
    try {
      const converted = convertLinear(value, fromUnit, toUnit, table);
      const all = convertAll(value, fromUnit, 'length');
      return { kind: 'ok' as const, value, converted, all };
    } catch {
      return { kind: 'error' as const };
    }
  }, [amount, fromUnit, toUnit, table]);

  const fromDef = LENGTH_UNITS.find((u) => u.id === fromUnit) ?? LENGTH_UNITS[2];
  const toDef = LENGTH_UNITS.find((u) => u.id === toUnit) ?? LENGTH_UNITS[2];

  function loadExample() {
    setAmount('1');
    setFromUnit('km');
    setToUnit('m');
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
    <ToolSection id="length-converter-title" titleBn="দৈর্ঘ্য রূপান্তরকারী" titleEn="Length Converter"
      descBn="মিটার, কিলোমিটার, ফুট, ইঞ্চি, মাইল — দৈর্ঘ্যের একক রূপান্তর করুন।"
      descEn="Convert length units — metre, kilometre, foot, inch, mile and more.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="length-amount">
            {t({ bn: 'পরিমাণ', en: 'Amount' })}
          </label>
          <input id="length-amount" style={inputStyle} type="text" inputMode="decimal" value={amount}
            onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="length-from">
            {t({ bn: 'এই একক থেকে', en: 'From unit' })}
          </label>
          <select id="length-from" style={inputStyle} value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}>
            {LENGTH_UNITS.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unitLabel(unit, t({ bn: unit.bn, en: unit.en }))}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="length-to">
            {t({ bn: 'এই এককে', en: 'To unit' })}
          </label>
          <select id="length-to" style={inputStyle} value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}>
            {LENGTH_UNITS.map((unit) => (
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
              const unit = LENGTH_UNITS.find((u) => u.id === row.unit) ?? fromDef;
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
          bn: '১ মাইল = ১,৬০৯.৩৪৪ মিটার; ১ ইঞ্চি = ০.০২৫৪ মিটার; ১ ফুট = ০.৩০৪৮ মিটার।',
          en: '1 mile = 1,609.344 metres; 1 inch = 0.0254 m; 1 foot = 0.3048 m.',
        })}
      </p>
    </ToolSection>
  );
}
