// Eduvelto — Lorem Ipsum Generator tool UI.
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure logic lives in src/lib/tools — this file is presentation only.

import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, CopyButton, Tiles, ButtonRow, shortInputStyle, labelStyle, cardStyle, buttonStyle, noteStyle } from './toolUi';
import { generateLorem } from '../../lib/tools/loremIpsum';
import { toBanglaDigits, parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { countText } from '../../lib/tools/textUtils';


const outputStyle: CSSProperties = {
  width: '100%',
  minHeight: 120,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--teal-soft)',
  color: 'var(--heading)',
  fontFamily: 'inherit',
  resize: 'vertical',
};

export function LoremIpsumGeneratorTool() {
  const { t, lang } = useLanguage();
  const num = (n: number) => (lang === 'bn' ? toBanglaDigits(n) : String(n));
  const [paragraphsText, setParagraphsText] = useState('3');
  const [sentencesText, setSentencesText] = useState('4');
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [offset, setOffset] = useState(0);
  const paragraphs = Math.max(1, Math.min(20, Math.floor(parseLocalizedNumber(paragraphsText) ?? 3)));
  const sentences = Math.max(1, Math.min(10, Math.floor(parseLocalizedNumber(sentencesText) ?? 4)));
  const output = useMemo(() => generateLorem({ paragraphs, sentencesPerParagraph: sentences, startWithLorem, offset }), [paragraphs, sentences, startWithLorem, offset]);
  const words = useMemo(() => countText(output).words, [output]);
  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="লোরেম ইপসাম জেনারেটর" titleEn="Lorem Ipsum Generator" descBn="নকশা বা লেখার খসড়ার জন্য নমুনা লেখা তৈরি করুন।" descEn="Generate sample text for a design or writing draft." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="li-para">{t({ bn: 'অনুচ্ছেদের সংখ্যা (১–২০)', en: 'Paragraphs (1–20)' })}</label>
          <input id="li-para" style={shortInputStyle} type="text" inputMode="numeric" value={paragraphsText} onChange={(e) => setParagraphsText(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="li-sent">{t({ bn: 'প্রতি অনুচ্ছেদে বাক্য (১–১০)', en: 'Sentences per paragraph (1–10)' })}</label>
          <input id="li-sent" style={shortInputStyle} type="text" inputMode="numeric" value={sentencesText} onChange={(e) => setSentencesText(e.target.value)} />
        </div>
      </div>
      <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 15, marginTop: 12 }}>
        <input type="checkbox" checked={startWithLorem} onChange={(e) => setStartWithLorem(e.target.checked)} />
        {t({ bn: '“Lorem ipsum” দিয়ে শুরু করুন', en: 'Start with “Lorem ipsum”' })}
      </label>
      <Tiles items={[{ labelBn: 'মোট শব্দ', labelEn: 'Total words', value: num(words) }, { labelBn: 'অনুচ্ছেদ', labelEn: 'Paragraphs', value: num(paragraphs) }, { labelBn: 'মোট অক্ষর', labelEn: 'Characters', value: num(output.length) }]} />
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="li-output">{t({ bn: 'নমুনা লেখা', en: 'Sample text' })}</label>
        <textarea id="li-output" style={outputStyle} value={output} readOnly aria-readonly="true" />
      </div>
      <ButtonRow>
        <CopyButton text={output} />
        <button type="button" style={buttonStyle} onClick={() => setOffset((o) => o + 1)}>{t({ bn: 'আবার তৈরি করুন', en: 'Regenerate' })}</button>
        <button type="button" style={buttonStyle} onClick={() => downloadBlob('lorem-ipsum.txt', new Blob([output], { type: 'text/plain;charset=utf-8' }))}>{t({ bn: 'টেক্সট ফাইল নামান', en: 'Download .txt' })}</button>
      </ButtonRow>
      <p style={noteStyle}>{t({ bn: 'লোরেম ইপসাম অর্থহীন নমুনা লেখা — নকশায় জায়গা দেখানোর জন্য, পড়ার জন্য নয়।', en: 'Lorem Ipsum is meaningless sample text — for showing space in a design, not for reading.' })}</p>
    </section>
  );
}
