// Eduvelto — AI Text Humanizer tool UI (2 Dec 2026).
//
// WRITING-STYLE IMPROVER ONLY: this tool makes an AI draft read
// naturally — it fixes robotic phrasing, varies nothing structurally,
// and reports readability + repetition in the user's own text. It is
// NEVER presented as a way to bypass detectors (Turnitin, GPTZero):
// no bypass rate is claimed, nothing is called "undetectable", and the
// honest framing is shown at the top of the page. Deterministic and
// client-side only — no AI call, no network, nothing uploaded.
import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, inputStyle,
  labelStyle, noteStyle, resultStyle,
} from './eduToolUi';
import {
  humanizeText,
  type HumanizeResult, type SentenceVariation,
} from '../../lib/tools/textHumanizer';

const EXAMPLE_EN =
  'Furthermore, we will delve into the tapestry of learning. ' +
  'In conclusion, it is important to note that this is a testament to hard work.';

const EXAMPLE_BN = 'অধিকন্তু, পরিশেষে আমরা সফল হব। আজকের দ্রুত পরিবর্তনশীল বিশ্বে শিক্ষা সবার জন্য গুরুত্বপূর্ণ।';

const VARIATION_TEXT: Record<SentenceVariation, { bn: string; en: string }> = {
  single: {
    bn: 'মাত্র একটি বাক্য — আরও বাক্য যোগ করলে বৈচিত্র্য বোঝা যাবে।',
    en: 'Only one sentence — add more sentences to see the variation.',
  },
  uniform: {
    bn: 'বাক্যগুলো প্রায় একই দৈর্ঘ্যের — ছোট ও বড় বাক্য মিশিয়ে লিখলে পড়তে স্বাভাবিক লাগবে।',
    en: 'The sentences are mostly the same length — mixing short and long sentences will read more naturally.',
  },
  varied: {
    bn: 'বাক্যের দৈর্ঘ্যে ভালো বৈচিত্র্য আছে — ছোট ও বড় বাক্যের মিশ্রণ পড়তে স্বাভাবিক লাগে।',
    en: 'Good mix of short and long sentence lengths — that reads naturally.',
  },
};

export function AiTextHumanizerTool() {
  const { t, lang } = useLanguage();
  const [text, setText] = useState('');
  const [result, setResult] = useState<HumanizeResult | null>(null);
  const [error, setError] = useState(false);

  function handleApply() {
    try {
      setResult(humanizeText(text));
      setError(false);
    } catch {
      setResult(null);
      setError(true);
    }
  }

  function loadExample() {
    setText(lang === 'bn' ? EXAMPLE_BN : EXAMPLE_EN);
    setResult(null);
    setError(false);
  }

  function clearAll() {
    setText('');
    setResult(null);
    setError(false);
  }

  return (
    <ToolSection id="ai-text-humanizer-title" titleBn="এআই টেক্সট হিউম্যানাইজার" titleEn="AI Text Humanizer"
      descBn="AI দিয়ে লেখা খসড়া স্বাভাবিকভাবে পড়ার মতো করুন — রোবটের মতো বাক্য ঠিক করুন, বাক্যের বৈচিত্র্য দেখুন।"
      descEn="Make an AI draft read naturally — fix robotic phrasing and see your sentence variation.">
      <div
        style={{
          marginTop: 12,
          padding: '12px 14px',
          borderRadius: 8,
          border: '1px solid var(--line)',
          background: 'var(--surface)',
        }}
      >
        <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--heading)' }}>
          {t({
            bn: 'সৎ কথা: এটি লেখার স্টাইল ভালো করার টুল — ডিটেক্টর ফাঁকি দেওয়ার টুল নয়।',
            en: 'Honest note: this is a writing-style improver — not a detector-bypass tool.',
          })}
        </p>
        <p style={{ ...noteStyle, marginTop: 6 }}>
          {t({
            bn: 'এই টুল Turnitin বা GPTZero-এর মতো ডিটেক্টর ফাঁকি দিতে পারে না, আর কোনো টুলই "ধরা পড়বে না" বলে নিশ্চয়তা দিতে পারে না। নিজের লেখা নিজে লিখুন — AI খসড়া শুধু শুরুটা করে দিতে পারে। পরীক্ষা বা অ্যাসাইনমেন্টে আপনার স্কুলের নিয়ম মেনে চলুন।',
            en: 'This tool cannot bypass detectors like Turnitin or GPTZero, and no tool can promise you will go "undetected". Write your own work — an AI draft can only help you start. Always follow your school’s rules for exams and assignments.',
          })}
        </p>
      </div>

      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="ath-input">
          {t({ bn: 'আপনার লেখা (ইংরেজি বা বাংলা)', en: 'Your text (English or Bangla)' })}
        </label>
        <textarea
          id="ath-input"
          style={{ ...inputStyle, minHeight: 140, resize: 'vertical' }}
          value={text}
          placeholder={t({
            bn: 'যে লেখাটি স্বাভাবিক করতে চান তা এখানে লিখুন…',
            en: 'Paste or write the text you want to make sound natural…',
          })}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button
          type="button"
          className="ev-btn ev-btn-primary"
          style={{ minHeight: 44 }}
          onClick={handleApply}
          disabled={text.trim() === ''}
        >
          {t({ bn: 'স্বাভাবিক করে লিখুন', en: 'Improve the style' })}
        </button>
        <LoadExampleBtn onLoad={loadExample} />
        <button
          type="button"
          className="ev-btn ev-btn-outline"
          style={{ minHeight: 44 }}
          onClick={clearAll}
          disabled={text === '' && result === null}
        >
          {t({ bn: 'মুছে ফেলুন', en: 'Clear' })}
        </button>
      </div>

      {error ? (
        <p style={errorStyle} role="alert">
          {t({
            bn: 'লেখা খালি — প্রথমে কিছু লিখুন (সর্বোচ্চ ১০,০০০ অক্ষর)।',
            en: 'The text is empty — please write something first (10,000 characters at most).',
          })}
        </p>
      ) : null}

      {result ? (
        <div style={resultStyle} role="status">
          <label style={labelStyle} htmlFor="ath-output">
            {t({ bn: 'স্বাভাবিক করা লেখা', en: 'Improved text' })}
          </label>
          <textarea
            id="ath-output"
            style={{ ...inputStyle, minHeight: 140, resize: 'vertical' }}
            value={result.rewritten}
            readOnly
          />
          <div style={{ marginTop: 8 }}>
            <CopyBtn text={result.rewritten} labelBn="ফলাফল কপি করুন" labelEn="Copy result" />
          </div>

          <Tiles
            items={[
              {
                label: t({ bn: 'শব্দ (আগে → পরে)', en: 'Words (before → after)' }),
                value: `${result.statsBefore.wordCount} → ${result.statsAfter.wordCount}`,
              },
              {
                label: t({ bn: 'গড় বাক্যের দৈর্ঘ্য (আগে → পরে)', en: 'Avg sentence length (before → after)' }),
                value: `${result.statsBefore.averageSentenceLength} → ${result.statsAfter.averageSentenceLength}`,
              },
              {
                label: t({ bn: 'পঠনযোগ্যতা (আনুমানিক — ডিটেক্টর স্কোর নয়)', en: 'Readability (estimate — not a detector score)' }),
                value: `${result.statsAfter.readabilityScore}/100`,
              },
              {
                label: t({ bn: 'লম্বা বাক্যের ভাগ', en: 'Long-sentence share' }),
                value: `${Math.round(result.statsAfter.longSentenceShare * 100)}%`,
              },
            ]}
          />
          <p style={noteStyle}>
            {t({
              bn: 'পঠনযোগ্যতা শুধু বাক্যের দৈর্ঘ্য থেকে হিসাব করা একটি আনুমানিক মান — এটি কোনো AI ডিটেক্টর স্কোর নয়, আর লেখার মানের গ্রেডও নয়।',
              en: 'Readability is only a rough estimate computed from sentence length — it is not an AI detector score, and not a grade for your writing.',
            })}
          </p>
          <p style={noteStyle}>
            {t(VARIATION_TEXT[result.statsAfter.variation])}
          </p>

          <div style={{ marginTop: 14 }}>
            <p style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700, color: 'var(--heading)' }}>
              {t({ bn: 'যেসব শব্দ বদলানো হয়েছে', en: 'Words that changed' })}
            </p>
            {result.changes.length === 0 ? (
              <p style={noteStyle}>
                {t({
                  bn: 'কোনো রোবটের মতো বাক্য পাওয়া যায়নি — আপনার লেখা আগেই স্বাভাবিক ছিল।',
                  en: 'No robotic phrases found — your text already read naturally.',
                })}
              </p>
            ) : (
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: 'var(--heading)' }}>
                {result.changes.map((c) => (
                  <li key={c.from}>
                    {c.from} → {c.to}
                    {c.count > 1 ? ` (×${c.count})` : ''}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div style={{ marginTop: 14 }}>
            <p style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700, color: 'var(--heading)' }}>
              {t({ bn: 'বারবার ব্যবহৃত শব্দ', en: 'Most repeated words' })}
            </p>
            {result.repeatedWords.length === 0 && result.repeatedPhrases.length === 0 ? (
              <p style={noteStyle}>
                {t({
                  bn: 'কোনো শব্দ বা বাক্যাংশ বারবার আসেনি।',
                  en: 'No word or phrase repeats in your text.',
                })}
              </p>
            ) : (
              <>
                {result.repeatedWords.length > 0 ? (
                  <ul style={{ margin: '0 0 6px', paddingLeft: 20, fontSize: 14, color: 'var(--heading)' }}>
                    {result.repeatedWords.map((w) => (
                      <li key={w.word}>
                        {w.word} (×{w.count})
                      </li>
                    ))}
                  </ul>
                ) : null}
                {result.repeatedPhrases.length > 0 ? (
                  <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: 'var(--heading)' }}>
                    {result.repeatedPhrases.map((p) => (
                      <li key={p.phrase}>
                        “{p.phrase}” (×{p.count})
                      </li>
                    ))}
                  </ul>
                ) : null}
                <p style={noteStyle}>
                  {t({
                    bn: 'পরামর্শ: বারবার আসা শব্দের জায়গায় সমার্থক শব্দ বা সর্বনাম ব্যবহার করুন — লেখা আরও স্বাভাবিক লাগবে।',
                    en: 'Tip: replace a repeated word with a synonym or a pronoun here and there — your writing will read more naturally.',
                  })}
                </p>
              </>
            )}
          </div>
        </div>
      ) : null}

      <p style={noteStyle}>
        {t({
          bn: 'আপনার লেখা কোথাও পাঠানো হয় না — সব কাজ আপনার ডিভাইসেই হয়। গুরুত্বপূর্ণ লেখা জমা দেওয়ার আগে নিজে মিলিয়ে নিন।',
          en: 'Your text is sent nowhere — everything happens on your device. Check the result yourself before submitting important writing.',
        })}
      </p>
    </ToolSection>
  );
}
