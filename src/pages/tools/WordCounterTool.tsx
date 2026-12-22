// Eduvelto — Word Counter tool UI.
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure logic lives in src/lib/tools — this file is presentation only.
// Presentation only.

import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, ButtonRow, ClearButton, ExampleButton, CopyButton, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import RewardedAdButton from '../../components/RewardedAdButton';
import { analyzeText, buildWordSummary } from '../../lib/tools/wordCounter';


function downloadText(filename: string, text: string): void {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}


const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

export function WordCounterTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [excludeStopwords, setExcludeStopwords] = useState(true);
  const analysis = useMemo(
    () => analyzeText(input, { excludeStopwords }),
    [input, excludeStopwords],
  );
  const counts = analysis.counts;
  const fmtDuration = (totalSeconds: number) => (totalSeconds >= 60
    ? `${Math.floor(totalSeconds / 60)} ${t({ bn: 'মিনিট', en: 'min' })} ${totalSeconds % 60} ${t({ bn: 'সেকেন্ড', en: 'sec' })}`
    : `${totalSeconds} ${t({ bn: 'সেকেন্ড', en: 'sec' })}`);
  const reading = fmtDuration(counts.readingSeconds);
  const speaking = fmtDuration(analysis.speakingSeconds);
  const summary = buildWordSummary(analysis, lang === 'bn' ? 'bn' : 'en');
  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="শব্দ গণনা" titleEn="Word Counter" descBn="লেখার শব্দ, অক্ষর, পড়া ও বলার সময় এবং কীওয়ার্ড ঘনত্ব গুনুন।" descEn="Count words, characters, reading and speaking time, and keyword density." />
      <div>
        <label style={labelStyle} htmlFor="wc-input">{t({ bn: 'আপনার লেখা', en: 'Your text' })}</label>
        <textarea id="wc-input" style={inputStyle} value={input} onChange={(e) => setInput(e.target.value)} placeholder={t({ bn: 'এখানে লিখুন বা পেস্ট করুন…', en: 'Type or paste text here…' })} />
      </div>
      <ButtonRow>
        <ExampleButton onLoad={() => setInput(lang === 'bn' ? 'আমি বাংলা ভালোবাসি। Eduvelto is a free learning platform for Bangladesh.' : 'Eduvelto is a free learning platform for Bangladesh.')} />
        <ClearButton onClear={() => setInput('')} disabled={input === ''} />
      </ButtonRow>
      <Tiles items={[
        { labelBn: 'শব্দ', labelEn: 'Words', value: String(counts.words) },
        { labelBn: 'দৃশ্যমান অক্ষর', labelEn: 'Visible letters', value: String(counts.graphemes) },
        { labelBn: 'অক্ষর (কোড পয়েন্ট)', labelEn: 'Characters (code points)', value: String(counts.characters) },
        { labelBn: 'ফাঁকা ছাড়া অক্ষর', labelEn: 'Chars (no spaces)', value: String(counts.charactersNoSpaces) },
        { labelBn: 'বাক্য', labelEn: 'Sentences', value: String(counts.sentences) },
        { labelBn: 'অনুচ্ছেদ', labelEn: 'Paragraphs', value: String(counts.paragraphs) },
        { labelBn: 'লাইন', labelEn: 'Lines', value: String(counts.lines) },
        { labelBn: 'অনন্য শব্দ', labelEn: 'Unique words', value: `${analysis.uniqueWords} (${analysis.lexicalDiversity}%)` },
        { labelBn: 'বাক্যপ্রতি গড় শব্দ', labelEn: 'Avg words / sentence', value: String(analysis.avgWordsPerSentence) },
        { labelBn: 'সবচেয়ে লম্বা বাক্য (শব্দ)', labelEn: 'Longest sentence (words)', value: String(analysis.longestSentenceWords) },
        { labelBn: 'শব্দপ্রতি গড় অক্ষর', labelEn: 'Avg letters / word', value: String(analysis.avgLettersPerWord) },
      ]} />
      <div style={resultStyle} role="status">
        <strong>{t({ bn: 'পড়ার সময়', en: 'Reading time' })}: </strong>{reading}
        <span style={{ color: 'var(--muted)' }}> ({t({ bn: 'প্রায় ২০০ শব্দ/মিনিট', en: 'about 200 words per minute' })})</span>
        <br />
        <strong>{t({ bn: 'বলার সময়', en: 'Speaking time' })}: </strong>{speaking}
        <span style={{ color: 'var(--muted)' }}> ({t({ bn: 'প্রায় ১৩০ শব্দ/মিনিট — উপস্থাপনা/বক্তৃতার গতি', en: 'about 130 words per minute — presentation pace' })})</span>
      </div>
      {analysis.topKeywords.length > 0 ? (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
            <strong>{t({ bn: 'সবচেয়ে বেশি ব্যবহৃত শব্দ (কীওয়ার্ড ঘনত্ব)', en: 'Most used words (keyword density)' })}</strong>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 14 }}>
              <input type="checkbox" checked={excludeStopwords} onChange={(e) => setExcludeStopwords(e.target.checked)} />
              {t({ bn: 'সাধারণ শব্দ বাদ দিন (এবং, ও, the…)', en: 'Exclude common words (and, the, এবং…)' })}
            </label>
          </div>
          <div style={{ overflowX: 'auto', marginTop: 8 }}>
            <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 14 }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'শব্দ', en: 'Word' })}</th>
                  <th style={{ textAlign: 'right', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'বার', en: 'Count' })}</th>
                  <th style={{ textAlign: 'right', padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{t({ bn: 'ঘনত্ব', en: 'Density' })}</th>
                </tr>
              </thead>
              <tbody>
                {analysis.topKeywords.map((k) => (
                  <tr key={k.word}>
                    <td style={{ padding: '6px 8px', borderBottom: '1px solid var(--line)' }}>{k.word}</td>
                    <td style={{ padding: '6px 8px', borderBottom: '1px solid var(--line)', textAlign: 'right' }}>{k.count}</td>
                    <td style={{ padding: '6px 8px', borderBottom: '1px solid var(--line)', textAlign: 'right' }}>{k.density}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
      <ButtonRow>
        <CopyButton text={summary} disabled={input.trim() === ''} labelBn="সারাংশ কপি করুন" labelEn="Copy summary" />
        {/* Ads rollout B3: small text export goes through RewardedAdButton (15s) — Free Download is live, the 15s Unlock stays disabled until AdSense approval (never a fake timer). */}
        <RewardedAdButton lang={lang} durationSeconds={15} disabled={input.trim() === ''} onFreeDownload={() => downloadText('eduvelto-word-count.txt', summary)} />
      </ButtonRow>
      <p style={noteStyle}>{t({ bn: 'শব্দ গোনা হয় ফাঁকা জায়গা দিয়ে ভাগ করে; পড়ার সময় একটি অনুমান। “দৃশ্যমান অক্ষর” যুক্তাক্ষরকে এক অক্ষর ধরে (যেমন “আমি” = ২), আর কোড পয়েন্ট গণনায় “আমি” = ৩।', en: 'Words are counted by splitting on whitespace; reading time is an estimate. “Visible letters” counts a combined letter as one (“আমি” = 2), while the code-point count gives “আমি” = 3.' })}</p>
    </section>
  );
}
