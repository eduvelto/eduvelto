// Eduvelto — IELTS Band Calculator tool UI (2 Dec 2026).
//
// Conversion tables are the widely published average tables (IDP);
// boundaries can shift ~1 mark between test versions — the official
// result is final. Listening / Reading raw scores convert to bands;
// Writing / Speaking are entered directly as bands.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ClearBtn, CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import { calculateIeltsBand, type ReadingModule } from '../../lib/tools/ieltsBand';

const BAND_OPTIONS: number[] = [];
for (let b = 0; b <= 18; b += 1) BAND_OPTIONS.push(b / 2);

function fmtBand(band: number | null, bn: boolean): string {
  if (band === null) return '—';
  return bn ? toBanglaDigits(band.toFixed(1)) : band.toFixed(1);
}

export function IeltsBandCalculatorTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (v: number | string): string => (bn ? toBanglaDigits(v) : String(v));
  const [listeningRaw, setListeningRaw] = useState('35');
  const [readingRaw, setReadingRaw] = useState('30');
  const [readingModule, setReadingModule] = useState<ReadingModule>('academic');
  const [writingBand, setWritingBand] = useState('6.5');
  const [speakingBand, setSpeakingBand] = useState('7');

  const outcome = useMemo(() => {
    try {
      const listening = parseLocalizedNumber(listeningRaw);
      const reading = parseLocalizedNumber(readingRaw);
      if (listening === null || reading === null) throw new Error('blank raw score');
      const result = calculateIeltsBand({
        listeningRaw: listening,
        readingRaw: reading,
        readingModule,
        writingBand: Number(writingBand),
        speakingBand: Number(speakingBand),
      });
      return { kind: 'ok' as const, result };
    } catch (err) {
      return { kind: 'error' as const, message: err instanceof Error ? err.message : 'error' };
    }
  }, [listeningRaw, readingRaw, readingModule, writingBand, speakingBand]);

  function loadExample() {
    setListeningRaw('35');
    setReadingRaw('30');
    setReadingModule('academic');
    setWritingBand('6.5');
    setSpeakingBand('7');
  }

  return (
    <ToolSection id="ielts-band-calculator-title" titleBn="আইইএলটিএস ব্যান্ড ক্যালকুলেটর" titleEn="IELTS Band Calculator"
      descBn="লিসনিং, রিডিং, রাইটিং, স্পিকিং নম্বর থেকে আপনার ওভারঅল ব্যান্ড স্কোর বের করুন।"
      descEn="Work out your overall IELTS band score from Listening, Reading, Writing and Speaking.">
      <p style={noteStyle}>
        {t({
          bn: 'এটি একটি আনুমানিক হিসাব — বহুল প্রচলিত গড় রূপান্তর টেবিল (IDP) অনুযায়ী; পরীক্ষার সংস্করণভেদে সীমা প্রায় ১ নম্বর এদিক-ওদিক হতে পারে। অফিসিয়াল ফলাফলই চূড়ান্ত।',
          en: 'This is an estimate from the widely published average conversion tables (IDP); boundaries can shift by about 1 mark between test versions. The official result is final.',
        })}
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          aria-pressed={readingModule === 'academic'} onClick={() => setReadingModule('academic')}>
          {t({ bn: 'অ্যাকাডেমিক রিডিং', en: 'Academic Reading' })}
        </button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          aria-pressed={readingModule === 'general'} onClick={() => setReadingModule('general')}>
          {t({ bn: 'জেনারেল ট্রেনিং রিডিং', en: 'General Training Reading' })}
        </button>
      </div>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="ielts-listening">
            {t({ bn: 'লিসনিং — সঠিক উত্তরের সংখ্যা (০–৪০)', en: 'Listening — correct answers (0–40)' })}
          </label>
          <input id="ielts-listening" style={inputStyle} type="text" inputMode="numeric" value={listeningRaw}
            onChange={(e) => setListeningRaw(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="ielts-reading">
            {t({ bn: 'রিডিং — সঠিক উত্তরের সংখ্যা (০–৪০)', en: 'Reading — correct answers (0–40)' })}
          </label>
          <input id="ielts-reading" style={inputStyle} type="text" inputMode="numeric" value={readingRaw}
            onChange={(e) => setReadingRaw(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="ielts-writing">
            {t({ bn: 'রাইটিং ব্যান্ড (০–৯)', en: 'Writing band (0–9)' })}
          </label>
          <select id="ielts-writing" style={{ ...inputStyle, minHeight: 44 }} value={writingBand}
            onChange={(e) => setWritingBand(e.target.value)}>
            {BAND_OPTIONS.map((b) => (
              <option key={b} value={String(b)}>{num(b.toFixed(1))}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="ielts-speaking">
            {t({ bn: 'স্পিকিং ব্যান্ড (০–৯)', en: 'Speaking band (0–9)' })}
          </label>
          <select id="ielts-speaking" style={{ ...inputStyle, minHeight: 44 }} value={speakingBand}
            onChange={(e) => setSpeakingBand(e.target.value)}>
            {BAND_OPTIONS.map((b) => (
              <option key={b} value={String(b)}>{num(b.toFixed(1))}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
        <ClearBtn onClear={() => { setListeningRaw(''); setReadingRaw(''); }} />
      </div>

      <div style={resultStyle} role="status">
        {outcome.kind === 'error' ? (
          <p style={{ ...errorStyle, margin: 0 }}>
            {t({
              bn: 'হিসাব করা যায়নি — লিসনিং ও রিডিং ০–৪০ এর মধ্যে পূর্ণসংখ্যা হতে হবে (খালি ঘর চলবে না, বাংলা সংখ্যা চলবে), আর রাইটিং/স্পিকিং ব্যান্ড ০–৯ এর মধ্যে ০.৫ ধাপে হতে হবে।',
              en: 'Could not calculate — Listening and Reading must be whole numbers from 0 to 40 (blank fields do not count as zero; Bangla digits work), and Writing / Speaking bands must be 0–9 in 0.5 steps.',
            })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'আপনার ওভারঅল ব্যান্ড', en: 'Your overall band' })}
            </p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {outcome.result.overall === null
                ? t({ bn: 'প্রকাশিত সীমার নিচে', en: 'Below the published range' })
                : fmtBand(outcome.result.overall, bn)}
            </p>
            <Tiles items={[
              { label: t({ bn: 'লিসনিং', en: 'Listening' }), value: fmtBand(outcome.result.listening, bn) },
              { label: t({ bn: 'রিডিং', en: 'Reading' }), value: fmtBand(outcome.result.reading, bn) },
              { label: t({ bn: 'রাইটিং', en: 'Writing' }), value: fmtBand(outcome.result.writing, bn) },
              { label: t({ bn: 'স্পিকিং', en: 'Speaking' }), value: fmtBand(outcome.result.speaking, bn) },
            ]} />
            {outcome.result.overall === null && (
              <p style={{ ...errorStyle, margin: '12px 0 0' }}>
                {t({
                  bn: 'লিসনিং বা রিডিংয়ের একটি নম্বর প্রকাশিত রূপান্তর টেবিলের সর্বনিম্ন সীমার নিচে — এর জন্য কোনো প্রকাশিত ব্যান্ড নেই, তাই ওভারঅল ব্যান্ডও বের করা যায়নি।',
                  en: 'One of the Listening or Reading scores is below the lowest published conversion row, so there is no published band for it and no overall band can be worked out.',
                })}
              </p>
            )}
            <p style={noteStyle}>
              {outcome.result.mean !== null
                ? t({
                    bn: `হিসাব: গড় = (${fmtBand(outcome.result.listening, bn)} + ${fmtBand(outcome.result.reading, bn)} + ${fmtBand(outcome.result.writing, bn)} + ${fmtBand(outcome.result.speaking, bn)}) ÷ ৪ = ${num(outcome.result.mean.toFixed(3))}, নিকটতম ০.৫-এ গোল করে ওভারঅল ${fmtBand(outcome.result.overall, bn)}। গড়ের ভগ্নাংশ .২৫ হলে .৫-এ, .৭৫ হলে পরের পূর্ণ ব্যান্ডে ওঠে।`,
                    en: `Worked steps: mean = (${fmtBand(outcome.result.listening, bn)} + ${fmtBand(outcome.result.reading, bn)} + ${fmtBand(outcome.result.writing, bn)} + ${fmtBand(outcome.result.speaking, bn)}) ÷ 4 = ${outcome.result.mean.toFixed(3)}, rounded to the nearest 0.5 gives overall ${fmtBand(outcome.result.overall, bn)}. A mean fraction of .25 rounds up to .5 and .75 rounds up to the next whole band.`,
                  })
                : t({
                    bn: 'ওভারঅল ব্যান্ড = চারটি বিভাগের গড়, নিকটতম ০.৫-এ গোল করা। গড়ের ভগ্নাংশ .২৫ হলে .৫-এ, .৭৫ হলে পরের পূর্ণ ব্যান্ডে ওঠে।',
                    en: 'Overall band = the mean of the four sections, rounded to the nearest 0.5. A mean fraction of .25 rounds up to .5 and .75 rounds up to the next whole band.',
                  })}
            </p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn
                text={outcome.result.overall === null
                  ? t({
                      bn: `IELTS: লিসনিং ${fmtBand(outcome.result.listening, bn)}, রিডিং ${fmtBand(outcome.result.reading, bn)}, রাইটিং ${fmtBand(outcome.result.writing, bn)}, স্পিকিং ${fmtBand(outcome.result.speaking, bn)} — একটি নম্বর প্রকাশিত সীমার নিচে, তাই ওভারঅল ব্যান্ড বের করা যায়নি।`,
                      en: `IELTS: Listening ${fmtBand(outcome.result.listening, bn)}, Reading ${fmtBand(outcome.result.reading, bn)}, Writing ${fmtBand(outcome.result.writing, bn)}, Speaking ${fmtBand(outcome.result.speaking, bn)} — one score is below the published range, so no overall band can be worked out.`,
                    })
                  : t({
                      bn: `IELTS ওভারঅল ব্যান্ড ${fmtBand(outcome.result.overall, bn)} (লিসনিং ${fmtBand(outcome.result.listening, bn)}, রিডিং ${fmtBand(outcome.result.reading, bn)}, রাইটিং ${fmtBand(outcome.result.writing, bn)}, স্পিকিং ${fmtBand(outcome.result.speaking, bn)})।`,
                      en: `IELTS overall band: ${fmtBand(outcome.result.overall, bn)} (Listening ${fmtBand(outcome.result.listening, bn)}, Reading ${fmtBand(outcome.result.reading, bn)}, Writing ${fmtBand(outcome.result.writing, bn)}, Speaking ${fmtBand(outcome.result.speaking, bn)}).`,
                    })}
                labelBn="ফল কপি করুন" labelEn="Copy result" />
            </div>
          </>
        )}
      </div>
    </ToolSection>
  );
}
