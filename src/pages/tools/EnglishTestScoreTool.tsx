// Eduvelto — IELTS / PTE / TOEFL / Duolingo Score Converter UI
// (slug: ielts-pte-toefl-score-converter).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 /
// Breadcrumb). Lookup lives in src/lib/tools/englishTestScore.ts.
// Every match is approximate — there is no official conversion
// between these tests — and the page says so plainly.

import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  convertEnglishTestScore,
  type EnglishTestId,
} from '../../lib/tools/englishTestScore';
import {
  inputStyle,
  labelStyle,
  gridStyle,
  cardStyle,
  resultStyle,
  headlineStyle,
  headlineLabelStyle,
  tileGridStyle,
  tileStyle,
  tileLabelStyle,
  tileValueStyle,
  formulaStyle,
  errorStyle,
  buttonRowStyle,
  parseAmount,
  useCopy,
  HealthHero,
  CopyButton,
} from './healthShared';

const TESTS: { id: EnglishTestId; labelBn: string; labelEn: string; hintBn: string; hintEn: string }[] = [
  { id: 'ielts', labelBn: 'IELTS ব্যান্ড', labelEn: 'IELTS band', hintBn: '৪.০ – ৯.০', hintEn: '4.0 – 9.0' },
  { id: 'pte', labelBn: 'PTE Academic স্কোর', labelEn: 'PTE Academic score', hintBn: '১০ – ৯০', hintEn: '10 – 90' },
  { id: 'toeflNew', labelBn: 'TOEFL iBT (নতুন ১–৬ স্কেল)', labelEn: 'TOEFL iBT (new 1–6 scale)', hintBn: '২০২৬ সালের ২১ জানুয়ারি থেকে', hintEn: 'For tests from 21 Jan 2026' },
  { id: 'toeflOld', labelBn: 'TOEFL iBT (পুরোনো ০–১২০ স্কেল)', labelEn: 'TOEFL iBT (former 0–120 scale)', hintBn: '২০২৬ সালের আগের পরীক্ষা', hintEn: 'For tests before 2026' },
  { id: 'duolingo', labelBn: 'Duolingo English Test', labelEn: 'Duolingo English Test', hintBn: '১০ – ১৬০', hintEn: '10 – 160' },
];

const rangeText = (range: [number, number] | null): string =>
  range === null ? '—' : range[0] === range[1] ? `${range[0]}` : `${range[0]}–${range[1]}`;

const selectStyle: CSSProperties = { ...inputStyle, appearance: 'auto' };

export function EnglishTestScoreTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const [from, setFrom] = useState<EnglishTestId>('ielts');
  const [score, setScore] = useState('6.5');
  const { copied, copyText } = useCopy();

  const num = (n: number): string =>
    n.toLocaleString(bn ? 'bn-BD' : 'en-GB', { maximumFractionDigits: 1 });

  const row = useMemo(() => {
    const value = parseAmount(score);
    if (value === null) return null;
    try {
      return convertEnglishTestScore(from, value);
    } catch {
      return null;
    }
  }, [from, score]);

  const summary = row
    ? t({
        bn: `IELTS ${num(row.ielts)} ≈ PTE ${rangeText(row.pte)}, TOEFL ${num(row.toeflNew)} (নতুন স্কেল) / ${rangeText(row.toeflOld)} (পুরোনো), Duolingo ${rangeText(row.duolingo)}, CEFR ${row.cefr} — আনুমানিক হিসাব।`,
        en: `IELTS ${row.ielts.toFixed(1)} ≈ PTE ${rangeText(row.pte)}, TOEFL ${row.toeflNew.toFixed(1)} (new scale) / ${rangeText(row.toeflOld)} (former), Duolingo ${rangeText(row.duolingo)}, CEFR ${row.cefr} — approximate.`,
      })
    : '';

  const tiles = row
    ? [
        { labelBn: 'IELTS ব্যান্ড', labelEn: 'IELTS band', value: num(row.ielts) },
        { labelBn: 'PTE Academic', labelEn: 'PTE Academic', value: rangeText(row.pte) },
        { labelBn: 'TOEFL iBT (নতুন ১–৬)', labelEn: 'TOEFL iBT (new 1–6)', value: num(row.toeflNew) },
        { labelBn: 'TOEFL iBT (পুরোনো ০–১২০)', labelEn: 'TOEFL iBT (former 0–120)', value: rangeText(row.toeflOld) },
        { labelBn: 'Duolingo English Test', labelEn: 'Duolingo English Test', value: rangeText(row.duolingo) },
        { labelBn: 'CEFR স্তর', labelEn: 'CEFR level', value: row.cefr },
      ]
    : [];

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="english-test-score-title">
      <HealthHero
        id="english-test-score-title"
        titleBn="IELTS, PTE, TOEFL ও Duolingo স্কোর কনভার্টার"
        titleEn="IELTS, PTE, TOEFL & Duolingo Score Converter"
        descBn="বিদেশে পড়তে যাওয়ার আগে দেখুন আপনার স্কোর অন্য পরীক্ষায় আনুমানিক কত দাঁড়ায় — IELTS, PTE Academic, TOEFL iBT (নতুন ও পুরোনো স্কেল) আর Duolingo, সব একসঙ্গে।"
        descEn="Before applying abroad, see what your score roughly equals in the other tests — IELTS, PTE Academic, TOEFL iBT (new and former scales) and Duolingo, side by side."
        trustBn="আনুমানিক তুলনা • প্রতিষ্ঠানের শর্তই শেষ কথা"
        trustEn="Approximate comparison • The institution decides"
      />
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="english-test-from">
            {t({ bn: 'কোন পরীক্ষার স্কোর?', en: 'Which test score?' })}
          </label>
          <select id="english-test-from" style={selectStyle} value={from}
            onChange={(e) => setFrom(e.target.value as EnglishTestId)}>
            {TESTS.map((test) => (
              <option key={test.id} value={test.id}>
                {t({ bn: test.labelBn, en: test.labelEn })}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="english-test-score">
            {t({ bn: 'আপনার স্কোর', en: 'Your score' })} (
            {t({
              bn: TESTS.find((x) => x.id === from)?.hintBn ?? '',
              en: TESTS.find((x) => x.id === from)?.hintEn ?? '',
            })}
            )
          </label>
          <input id="english-test-score" style={inputStyle} type="number" step="0.5"
            value={score} onChange={(e) => setScore(e.target.value)} />
        </div>
      </div>

      {row ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>
            {t({ bn: 'আনুমানিক IELTS ব্যান্ড', en: 'Approximate IELTS band' })}
          </p>
          <p style={headlineStyle}>{num(row.ielts)}</p>
          <div style={tileGridStyle}>
            {tiles.map((tile) => (
              <div key={tile.labelEn} style={tileStyle}>
                <p style={tileLabelStyle}>{t({ bn: tile.labelBn, en: tile.labelEn })}</p>
                <p style={tileValueStyle}>{tile.value}</p>
              </div>
            ))}
          </div>
          <div style={buttonRowStyle}>
            <CopyButton copied={copied === 'english-test-score'}
              onCopy={() => void copyText(summary, 'english-test-score')}
              labelBn="ফলাফল কপি করুন" labelEn="Copy result" />
          </div>
          <p style={formulaStyle}>
            {t({
              bn: 'মনে রাখবেন: এই পরীক্ষাগুলোর মধ্যে কোনো অফিসিয়াল রূপান্তর নেই — উপরের মিলগুলো পরীক্ষা-প্রতিষ্ঠানগুলোর প্রকাশিত তুলনামূলক তালিকা থেকে নেওয়া আনুমানিক হিসাব। বিশ্ববিদ্যালয় বা ভিসা কর্তৃপক্ষ কোন স্কোর গ্রহণ করবে, সেটাই শেষ কথা; আবেদনের আগে তাদের শর্ত দেখে নিন।',
              en: 'Please note: there is no official conversion between these tests — the matches above are approximate, from the test owners’ published comparison tables. What a university or visa authority accepts is what counts; check their requirement before applying.',
            })}
          </p>
        </div>
      ) : (
        <p style={errorStyle} role="alert">
          {t({
            bn: 'পরীক্ষা অনুযায়ী সঠিক সীমার মধ্যে স্কোর বসান।',
            en: 'Enter a score within the valid range for the chosen test.',
          })}
        </p>
      )}
    </section>
  );
}
