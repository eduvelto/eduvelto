// Eduvelto — Circle Calculator tool UI (Math batch, 27 Nov 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: circleFromRadius/Diameter/Circumference in src/lib/tools/mathTools.ts.
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, CopyButton, ButtonRow, ClearButton, ExampleButton, shortInputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { circleFromRadius, circleFromDiameter, circleFromCircumference, circleFromArea } from '../../lib/tools/mathTools';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };

// Text inputs + parseLocalizedNumber so Bangla digits (০-৯) work —
// <input type="text"> silently rejects them.
const parseNum = parseLocalizedNumber;

type Mode = 'radius' | 'diameter' | 'circumference' | 'area';

export function CircleCalculatorTool() {
  const { t } = useLanguage();
  const [mode, setMode] = useState<Mode>('radius');
  const [value, setValue] = useState('7');
  const v = parseNum(value);
  const result = useMemo(() => {
    if (v === null) return null;
    if (mode === 'radius') return circleFromRadius(v);
    if (mode === 'diameter') return circleFromDiameter(v);
    if (mode === 'area') return circleFromArea(v);
    return circleFromCircumference(v);
  }, [mode, v]);
  const clear = () => setValue('');
  const loadExample = () => { setMode('radius'); setValue('7'); };
  const tabStyle = (active: boolean): CSSProperties => ({ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: active ? 'var(--teal)' : 'var(--surface)', color: active ? '#fff' : 'var(--heading)', cursor: 'pointer', fontWeight: 600 });
  const labelBn = mode === 'radius' ? 'ব্যাসার্ধ' : mode === 'diameter' ? 'ব্যাস' : mode === 'area' ? 'ক্ষেত্রফল' : 'পরিধি';
  const labelEn = mode === 'radius' ? 'Radius' : mode === 'diameter' ? 'Diameter' : mode === 'area' ? 'Area' : 'Circumference';

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="বৃত্ত ক্যালকুলেটর" titleEn="Circle Calculator" descBn="ব্যাসার্ধ, ব্যাস, পরিধি বা ক্ষেত্রফল থেকে বৃত্তের সব মাপ বের করুন।" descEn="Find every measurement of a circle from its radius, diameter, circumference or area." />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <button type="button" style={tabStyle(mode === 'radius')} onClick={() => setMode('radius')}>{t({ bn: 'ব্যাসার্ধ থেকে', en: 'From radius' })}</button>
        <button type="button" style={tabStyle(mode === 'diameter')} onClick={() => setMode('diameter')}>{t({ bn: 'ব্যাস থেকে', en: 'From diameter' })}</button>
        <button type="button" style={tabStyle(mode === 'circumference')} onClick={() => setMode('circumference')}>{t({ bn: 'পরিধি থেকে', en: 'From circumference' })}</button>
        <button type="button" style={tabStyle(mode === 'area')} onClick={() => setMode('area')}>{t({ bn: 'ক্ষেত্রফল থেকে', en: 'From area' })}</button>
      </div>
      <div>
        <label style={labelStyle} htmlFor="circle-value">{t({ bn: labelBn, en: labelEn })}</label>
        <input id="circle-value" style={shortInputStyle} type="text" min="0" step="any" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} placeholder="7" />
      </div>
      {result ? (
        <>
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t({ bn: 'বৃত্তের ক্ষেত্রফল', en: 'Area of the circle' })}</p>
            <p style={{ margin: 0, fontSize: '2rem', fontFamily: 'var(--font-head)', color: 'var(--teal-text)' }}>{result.area}</p>
            <p style={{ margin: '8px 0 0', fontSize: 15 }}>{t({ bn: `পরিধি: ${result.circumference} • ব্যাস: ${result.diameter}`, en: `Circumference: ${result.circumference} • Diameter: ${result.diameter}` })}</p>
          </div>
          <Tiles items={[
            { labelBn: 'ব্যাসার্ধ', labelEn: 'Radius', value: `${result.radius}` },
            { labelBn: 'ব্যাস', labelEn: 'Diameter', value: `${result.diameter}` },
            { labelBn: 'পরিধি', labelEn: 'Circumference', value: `${result.circumference}` },
            { labelBn: 'ক্ষেত্রফল', labelEn: 'Area', value: `${result.area}` },
          ]} />
          <ButtonRow><CopyButton text={`Circle: radius ${result.radius}, diameter ${result.diameter}, circumference ${result.circumference}, area ${result.area}`} labelBn="ফলাফল কপি করুন" labelEn="Copy result" /><ClearButton onClear={clear} /><ExampleButton onLoad={loadExample} /></ButtonRow>
        </>
      ) : (
        <><p style={errorStyle} role="alert">{t({ bn: '০-এর বেশি একটি সঠিক সংখ্যা দিন — খুব বড় বা খুব ছোট মানে ফলাফল দেখানো যায় না।', en: 'Enter a valid number above 0 — a value that is too large or too small cannot be shown.' })}</p>
        <ButtonRow><ClearButton onClear={clear} /><ExampleButton onLoad={loadExample} /></ButtonRow></>
      )}
      <p style={noteStyle}>{t({ bn: 'সূত্র: ব্যাস = ২ × ব্যাসার্ধ, পরিধি = ২π × ব্যাসার্ধ, ক্ষেত্রফল = π × ব্যাসার্ধ²।', en: 'Formulas: diameter = 2 × radius, circumference = 2π × radius, area = π × radius².' })}</p>
    </section>
  );
}
