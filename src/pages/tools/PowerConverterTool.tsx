// Eduvelto — Power Converter (Converters batch, 27 Nov 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// 100% in-browser; nothing is uploaded.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, CopyButton, ButtonRow, ClearButton, ExampleButton, shortInputStyle, labelStyle, cardStyle, noteStyle, buttonStyle } from './toolUi';
import { convertPower, POWER_UNITS, formatConverted } from '../../lib/tools/converterTools';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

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

// Bangla digits + thousand separators accepted (a number input would
// silently reject Bangla digits in the browser).
function parseNum(s: string): number | null {
  return parseLocalizedNumber(s);
}

export function PowerConverterTool() {
  const { t } = useLanguage();
  const [value, setValue] = useState('1');
  const [from, setFrom] = useState('horsepower');
  const [to, setTo] = useState('watt');

  const v = parseNum(value);
  const result = useMemo(() => (v !== null ? convertPower(v, from, to) : null), [v, from, to]);
  const fromLabel = POWER_UNITS.find((u) => u.id === from);
  const toLabel = POWER_UNITS.find((u) => u.id === to);
  const tileItems = useMemo(() => {
    if (v === null) return [];
    return POWER_UNITS.filter((u) => u.id !== from && u.id !== to).slice(0, 3).map((u) => {
      const cv = convertPower(v, from, u.id);
      return { labelBn: u.bn, labelEn: u.en, value: cv === null ? '—' : formatConverted(cv) };
    });
  }, [v, from, to]);
  const swap = () => { setFrom(to); setTo(from); };
  const clear = () => setValue('');
  const loadExample = () => { setValue('1'); setFrom('horsepower'); setTo('watt'); };
  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="ক্ষমতা কনভার্টার" titleEn="Power Converter" descBn="ওয়াট, কিলোওয়াট, মেগাওয়াট ও অশ্বশক্তির মধ্যে ক্ষমতার একক বদলান।" descEn="Convert power between watts, kilowatts, megawatts and horsepower." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="power-converter-value">{t({ bn: 'মান', en: 'Value' })}</label>
          <input id="power-converter-value" style={shortInputStyle} type="text" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} placeholder="1" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="power-converter-from">{t({ bn: 'থেকে', en: 'From' })}</label>
          <select id="power-converter-from" style={shortInputStyle} value={from} onChange={(e) => setFrom(e.target.value)}>
            {POWER_UNITS.map((u) => (<option key={u.id} value={u.id}>{t({ bn: u.bn, en: u.en })}</option>))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="power-converter-to">{t({ bn: 'এতে', en: 'To' })}</label>
          <select id="power-converter-to" style={shortInputStyle} value={to} onChange={(e) => setTo(e.target.value)}>
            {POWER_UNITS.map((u) => (<option key={u.id} value={u.id}>{t({ bn: u.bn, en: u.en })}</option>))}
          </select>
        </div>
      </div>

      <ButtonRow>
        <button type="button" style={buttonStyle} onClick={swap}>{t({ bn: '⇄ অদলবদল করুন', en: '⇄ Swap' })}</button>
        <ClearButton onClear={clear} />
        <ExampleButton onLoad={loadExample} />
      </ButtonRow>
      {result !== null && v !== null ? (
        <>
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t({ bn: `${formatConverted(v)} ${fromLabel ? fromLabel.bn : ''} =`, en: `${formatConverted(v)} ${fromLabel ? fromLabel.en : ''} =` })}</p>
            <p style={{ margin: 0, fontSize: '2rem', fontFamily: 'var(--font-head)', color: 'var(--teal-text)' }}>{formatConverted(result)} {toLabel ? t({ bn: toLabel.bn, en: toLabel.en }) : ''}</p>
          </div>
          <Tiles items={tileItems} />
          <ButtonRow><CopyButton text={`${formatConverted(v)} ${fromLabel ? fromLabel.en : ''} = ${formatConverted(result)} ${toLabel ? toLabel.en : ''}`} labelBn="ফলাফল কপি করুন" labelEn="Copy result" /></ButtonRow>
        </>
      ) : (
        <p style={errorStyle} role="alert">{t({ bn: 'সঠিক মান দিন — সংখ্যা লিখুন এবং একক বেছে নিন।', en: 'Enter a valid number and pick both units.' })}</p>
      )}
      <p style={noteStyle}>{t({ bn: '১ অশ্বশক্তি (hp) = ৭৪৫.৭ ওয়াট — গাড়ি ও মোটরের ক্ষমতা এভাবেই মাপা হয়।', en: '1 horsepower (hp) = 745.7 watts — car and motor power is measured this way.' })}</p>
    </section>
  );
}
