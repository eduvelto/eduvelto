// Eduvelto — Reading Time Calculator tool UI (landed 27 Nov 2026, A-tools).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: countText() in src/lib/tools/textUtils.ts + estimateReading()
// in src/lib/tools/readingTime.ts (200 wpm default).
import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import {ToolHero, Tiles, ButtonRow, ExampleButton, ClearButton, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { CopyBtn } from './eduToolUi';
import { countText } from '../../lib/tools/textUtils';
import { estimateReading, formatReadingDuration } from '../../lib/tools/readingTime';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};





const EXAMPLE = 'Eduvelto is a free learning platform for Bangladesh. এখানে পড়াশোনা, চাকরির প্রস্তুতি ও দরকারি টুলস — সব এক জায়গায়। প্রতিদিন একটু একটু করে পড়লে বড় লক্ষ্যেও পৌঁছানো যায়। Reading a little every day builds a habit that lasts.';

const EXAMPLE_EN = 'Eduvelto is a free learning platform for Bangladesh. Reading a little every day builds a habit that lasts, and small steady progress adds up over time.';

export function ReadingTimeTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState(lang === 'bn' ? EXAMPLE : EXAMPLE_EN);
  const [wpm, setWpm] = useState(200);
  const [wpmText, setWpmText] = useState('200');
  const counts = useMemo(() => countText(input), [input]);
  const estimate = useMemo(() => {
    try { return estimateReading(counts.words, wpm); } catch { return null; }
  }, [counts.words, wpm]);
  const num = (n: number | string) => (lang === 'bn' ? toBanglaDigits(n) : String(n));
  const setSpeed = (v: number) => { setWpm(v); setWpmText(String(v)); };
  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="পড়ার সময় ক্যালকুলেটর" titleEn="Reading Time Calculator" descBn="লেখা পড়তে বা বলতে কত সময় লাগবে তা হিসাব করুন।" descEn="Work out how long a text takes to read or to speak aloud." />
      <div>
        <label style={labelStyle} htmlFor="rt-input">{t({ bn: 'আপনার লেখা', en: 'Your text' })}</label>
        <textarea id="rt-input" style={{ ...inputStyle, minHeight: 140 }} value={input} onChange={(e) => setInput(e.target.value)} placeholder={t({ bn: 'এখানে লিখুন বা পেস্ট করুন…', en: 'Type or paste text here…' })} />
      </div>
      <ButtonRow>
        <ExampleButton onLoad={() => setInput(lang === 'bn' ? EXAMPLE : EXAMPLE_EN)} />
        <ClearButton onClear={() => { setInput(''); setSpeed(200); }} disabled={input === ''} />
      </ButtonRow>
      <div style={{ marginTop: 14 }}>
        <label style={labelStyle} htmlFor="rt-wpm">{t({ bn: `পড়ার গতি: ${toBanglaDigits(wpm)} শব্দ/মিনিট`, en: `Reading speed: ${wpm} words per minute` })}</label>
        <input id="rt-wpm" style={{ width: '100%' }} type="range" min={100} max={400} step={10} value={Math.min(400, Math.max(100, wpm))} onChange={(e) => setSpeed(Number(e.target.value))} />
        <label style={labelStyle} htmlFor="rt-wpm-custom">{t({ bn: 'নিজের গতি (শব্দ/মিনিট, ৩০–২০০০)', en: 'Your own speed (words per minute, 30–2000)' })}</label>
        <input id="rt-wpm-custom" style={{ ...inputStyle, maxWidth: 220 }} type="text" inputMode="numeric" value={wpmText}
          onChange={(e) => {
            setWpmText(e.target.value);
            const v = parseLocalizedNumber(e.target.value);
            if (v !== null && v >= 30 && v <= 2000) setWpm(v);
          }} />
        <ButtonRow>
          <button type="button" style={{ minHeight: 36, padding: '0 12px', borderRadius: 8, border: '1px solid var(--line)', background: wpm === 200 ? 'var(--teal)' : 'var(--surface)', color: wpm === 200 ? '#fff' : 'var(--heading)', cursor: 'pointer' }} onClick={() => setSpeed(200)}>{t({ bn: 'ইংরেজি ~২০০', en: 'English ~200' })}</button>
          <button type="button" style={{ minHeight: 36, padding: '0 12px', borderRadius: 8, border: '1px solid var(--line)', background: wpm === 165 ? 'var(--teal)' : 'var(--surface)', color: wpm === 165 ? '#fff' : 'var(--heading)', cursor: 'pointer' }} onClick={() => setSpeed(165)}>{t({ bn: 'বাংলা ~১৬৫', en: 'Bangla ~165' })}</button>
          <button type="button" style={{ minHeight: 36, padding: '0 12px', borderRadius: 8, border: '1px solid var(--line)', background: wpm === 140 ? 'var(--teal)' : 'var(--surface)', color: wpm === 140 ? '#fff' : 'var(--heading)', cursor: 'pointer' }} onClick={() => setSpeed(140)}>{t({ bn: 'বলা ~১৪০', en: 'Speaking ~140' })}</button>
        </ButtonRow>
      </div>
      {counts.words > 0 && estimate ? (
        <>
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t({ bn: 'পড়ার সময়', en: 'Reading time' })}</p>
            <p style={{ margin: 0, fontSize: '2rem', fontFamily: 'var(--font-head)', color: 'var(--teal-text)' }}>{formatReadingDuration(estimate.readingSeconds, lang === 'bn' ? 'bn' : 'en')}</p>
            <p style={{ margin: '8px 0 0', fontSize: 15 }}>{t({ bn: 'বলার সময় (প্রায় ১৪০ শব্দ/মিনিট): ', en: 'Speaking time (about 140 wpm): ' })}{formatReadingDuration(estimate.speakingSeconds, lang === 'bn' ? 'bn' : 'en')}</p>
          </div>
          <Tiles items={[
            { labelBn: 'শব্দ', labelEn: 'Words', value: num(counts.words) },
            { labelBn: 'অক্ষর', labelEn: 'Characters', value: num(counts.characters) },
            { labelBn: 'A4 পাতা (আনুমানিক)', labelEn: 'A4 pages (rough)', value: num(estimate.pages.toFixed(1)) },
          ]} />
          <p style={noteStyle}>{t({
            bn: `ধাপ: ${num(counts.words)} শব্দ ÷ ${num(wpm)} শব্দ/মিনিট = ${num(Math.round((counts.words / wpm) * 100) / 100)} মিনিট।`,
            en: `Steps: ${counts.words} words ÷ ${wpm} words per minute = ${Math.round((counts.words / wpm) * 100) / 100} minutes.`,
          })}</p>
          <CopyBtn text={t({
            bn: `পড়ার সময়: ${formatReadingDuration(estimate.readingSeconds, 'bn')} (${num(counts.words)} শব্দ, ${num(wpm)} শব্দ/মিনিট)। বলার সময়: ${formatReadingDuration(estimate.speakingSeconds, 'bn')}।`,
            en: `Reading time: ${formatReadingDuration(estimate.readingSeconds, 'en')} (${counts.words} words at ${wpm} wpm). Speaking time: ${formatReadingDuration(estimate.speakingSeconds, 'en')}.`,
          })} labelBn="ফল কপি করুন" labelEn="Copy result" />
        </>
      ) : (
        <p style={noteStyle}>{t({ bn: 'পড়ার সময় দেখতে লেখা পেস্ট করুন।', en: 'Paste some text to see the reading time.' })}</p>
      )}
      <p style={noteStyle}>{t({ bn: 'পড়ার গতি ব্যক্তিভেদে বদলায় — বাংলা লেখার জন্য ১৫০–১৮০ শব্দ/মিনিট ধরা হয়েছে, এটি একটি অনুমান। A4 পাতার হিসাব ৫০০ শব্দ = ১ পাতা ধরে, মোটামুটি হিসাব।', en: 'Reading speed varies by person — Bangla is estimated at 150–180 words per minute. The A4 estimate uses 500 words per page and is only rough.' })}</p>
    </section>
  );
}
