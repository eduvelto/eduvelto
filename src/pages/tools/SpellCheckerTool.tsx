// Eduvelto — Spell Checker tool UI (2 Dec 2026).
//
// Checks English text against a BUILT-IN list of commonly misspelled
// words (plus repeated words) — it is NOT a full dictionary and will
// miss rare words; the page says so plainly. Everything runs in the
// browser. Pure logic lives in src/lib/tools/textTools.ts.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { findSpellingIssues, fixSpelling } from '../../lib/tools/textTools';

const EXAMPLE_TEXT =
  'I recieve your letter tommorow and I will adress the seperate issues. ' +
  'It is definately the the best plan we have, and I beleive it will work.';

export function SpellCheckerTool() {
  const { t } = useLanguage();
  const [text, setText] = useState('');

  const issues = useMemo(() => findSpellingIssues(text), [text]);
  const fixed = useMemo(() => fixSpelling(text), [text]);

  function loadExample() {
    setText(EXAMPLE_TEXT);
  }

  return (
    <ToolSection id="spell-checker-title" titleBn="বানান পরীক্ষক" titleEn="Spell Checker"
      descBn="ইংরেজি লেখার সাধারণ বানান ভুল ধরুন ও ঠিক করুন — ব্রাউজারেই।"
      descEn="Find and fix common English spelling mistakes in your text — in your browser.">
      <p style={noteStyle}>
        {t({
          bn: 'এটি সাধারণ ভুলের একটি তৈরি তালিকার সঙ্গে মিলিয়ে দেখে, পুরো অভিধান নয় — বিরল শব্দের ভুল ধরা পড়বে না।',
          en: 'It checks against a built-in list of common mistakes, not a full dictionary — it will miss rare words.',
        })}
      </p>

      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="sc-text">
          {t({ bn: 'আপনার ইংরেজি লেখা', en: 'Your English text' })}
        </label>
        <textarea id="sc-text" style={{ ...inputStyle, minHeight: 180, resize: 'vertical' }} value={text}
          placeholder={t({ bn: 'এখানে ইংরেজি লেখাটি বসান…', en: 'Paste your English text here…' })}
          onChange={(e) => setText(e.target.value)} />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
      </div>

      <div style={resultStyle} role="status">
        {text.trim() === '' ? (
          <p style={{ margin: 0, fontSize: 15 }}>
            {t({ bn: 'উপরে লেখা বসালে এখানে ভুলগুলো দেখা যাবে।', en: 'Paste some text above and any mistakes will appear here.' })}
          </p>
        ) : issues.length === 0 ? (
          <p style={{ margin: 0, fontSize: 15 }}>
            {t({
              bn: 'তালিকায় থাকা কোনো সাধারণ ভুল পাওয়া যায়নি — তবে বিরল শব্দের ভুল থাকলে তা ধরা পড়বে না।',
              en: 'No common mistakes from the list were found — but mistakes in rare words would not be caught.',
            })}
          </p>
        ) : (
          <>
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>
              {t({ bn: 'যা পাওয়া গেছে', en: 'What was found' })}
            </p>
            <ul style={{ margin: '0 0 6px', paddingLeft: 20, fontSize: 15, lineHeight: 1.7 }}>
              {issues.map((issue, i) => (
                <li key={`${issue.index}-${i}`}>
                  <strong>{issue.word}</strong>
                  {' → '}
                  <strong>{issue.suggestion}</strong>
                  {issue.type === 'repeated'
                    ? ` ${t({ bn: '(দুবার লেখা হয়েছে)', en: '(written twice)' })}`
                    : ''}
                </li>
              ))}
            </ul>
            <Tiles items={[
              { label: t({ bn: 'ভুল পাওয়া গেছে', en: 'Mistakes found' }), value: String(issues.length) },
            ]} />
            <p style={{ margin: '12px 0 6px', fontSize: 16 }}>
              {t({ bn: 'ঠিক করা লেখা', en: 'Corrected text' })}
            </p>
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{fixed}</p>
            <div style={{ marginTop: 12 }}>
              <CopyBtn text={fixed} labelBn="ঠিক করা লেখা কপি করুন" labelEn="Copy corrected text" />
            </div>
          </>
        )}
        <p style={noteStyle}>
          {t({
            bn: 'শুধু তালিকায় থাকা ভুলগুলোই ঠিক করা হয় — লেখাটি নিজে একবার পড়ে নেওয়াই ভালো।',
            en: 'Only mistakes on the list are fixed — it is still worth reading the text through yourself.',
          })}
        </p>
      </div>
    </ToolSection>
  );
}
