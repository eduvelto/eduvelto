// Eduvelto — Text Summarizer tool UI (2 Dec 2026).
//
// EXTRACTIVE summary only: the tool scores sentences by word frequency
// and returns the top sentences in their original order. It does NOT
// rewrite, paraphrase, or use AI — the page says so plainly. Pure
// client-side logic lives in src/lib/tools/textTools.ts.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { summarizeText } from '../../lib/tools/textTools';

const EXAMPLE_TEXT =
  'Reading books opens new worlds for the reader. ' +
  'Books carry the thoughts of writers from many countries and many centuries. ' +
  'A good book can teach a new skill, explain a difficult idea, or simply give an evening of joy. ' +
  'Students who read books every day build a large vocabulary without even noticing it. ' +
  'Books also train the mind to focus, because a book asks the reader to follow one story from start to finish. ' +
  'The habit of reading books is small to start — ten minutes a day is enough — but it grows into a lifelong friend.';

export function TextSummarizerTool() {
  const { t } = useLanguage();
  const [text, setText] = useState('');
  const [sentenceCount, setSentenceCount] = useState('3');

  const result = useMemo(() => summarizeText(text, Number(sentenceCount)), [text, sentenceCount]);
  const summaryText = result.summary.join(' ');

  function loadExample() {
    setText(EXAMPLE_TEXT);
    setSentenceCount('3');
  }

  return (
    <ToolSection id="text-summarizer-title" titleBn="টেক্সট সারাংশকারী" titleEn="Text Summarizer"
      descBn="বড় লেখা থেকে মূল কথাগুলো সংক্ষেপে সাজান — পড়া ও নোটের জন্য।"
      descEn="Condense a long text to its key points — for reading and notes.">
      <p style={noteStyle}>
        {t({
          bn: 'এটি একটি এক্সট্রাক্টিভ সারাংশ — লেখা থেকে সবচেয়ে গুরুত্বপূর্ণ বাক্যগুলো বেছে নেয়; নতুন করে লেখে না, AI ব্যবহার করে না।',
          en: 'This is an extractive summary — it picks the most important sentences from your text; it does not rewrite or use AI.',
        })}
      </p>

      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="ts-text">
          {t({ bn: 'আপনার লেখা', en: 'Your text' })}
        </label>
        <textarea id="ts-text" style={{ ...inputStyle, minHeight: 180, resize: 'vertical' }} value={text}
          placeholder={t({ bn: 'এখানে লম্বা লেখাটি বসান…', en: 'Paste your long text here…' })}
          onChange={(e) => setText(e.target.value)} />
      </div>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="ts-count">
            {t({ bn: `সারাংশে বাক্য: ${sentenceCount}টি`, en: `Sentences in the summary: ${sentenceCount}` })}
          </label>
          <input id="ts-count" style={{ width: '100%', minHeight: 44, accentColor: 'var(--teal-deep)' }}
            type="range" min="1" max="10" step="1" value={sentenceCount}
            onChange={(e) => setSentenceCount(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
      </div>

      <div style={resultStyle} role="status">
        {result.summary.length === 0 ? (
          <p style={{ margin: 0, fontSize: 15 }}>
            {t({ bn: 'উপরে লেখা বসালে এখানে সারাংশ দেখা যাবে।', en: 'Paste some text above and the summary will appear here.' })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'সারাংশ', en: 'Summary' })}
            </p>
            {result.summary.length >= result.totalSentences ? (
              <p style={noteStyle}>
                {t({
                  bn: 'লেখাটি ছোট, তাই পুরো লেখাটাই দেখানো হচ্ছে — বাদ দেওয়ার মতো বাক্য নেই।',
                  en: 'The text is short, so the whole text is shown — there is nothing to leave out.',
                })}
              </p>
            ) : null}
            {result.summary.map((sentence, i) => (
              <p key={i} style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.6 }}>{sentence}</p>
            ))}
            <Tiles items={[
              { label: t({ bn: 'মূল লেখায় বাক্য', en: 'Sentences in the original' }), value: String(result.totalSentences) },
              { label: t({ bn: 'সারাংশে বাক্য', en: 'Sentences in the summary' }), value: String(result.summary.length) },
            ]} />
            <div style={{ marginTop: 12 }}>
              <CopyBtn text={summaryText} labelBn="সারাংশ কপি করুন" labelEn="Copy summary" />
            </div>
          </>
        )}
        <p style={noteStyle}>
          {t({
            bn: 'সারাংশে শুধু আপনার লেখার বাক্যই থাকে — কোনো নতুন বাক্য যোগ করা হয় না।',
            en: 'The summary contains only sentences from your own text — no new sentences are added.',
          })}
        </p>
      </div>
    </ToolSection>
  );
}
