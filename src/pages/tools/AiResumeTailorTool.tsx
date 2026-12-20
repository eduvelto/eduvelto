// Eduvelto — AI Resume & Cover Letter Tailor tool UI (28 Nov 2026, global batch item 2).
//
// Inputs: job description + the user's details/experience. Output:
// tailored resume bullet points + a cover letter, via askAssistant().
// This is DIFFERENT from cv-builder / cover-letter-builder (alias-page
// tools that build a CV from a template): this one TAILORS the content
// to a specific job description with AI — the description says so.
// The prompt forbids inventing jobs, degrees or skills; only the
// candidate's real experience is used. AI failures show a clear bn/en
// message + retry guidance — never a canned answer presented as the
// AI's. Renders inside ToolsDetailPage's PageShell (no own h1).
import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { getProviderStatus } from '../../lib/aiProviders';
import { RESUME_DETAILS_MAX_CHARS, RESUME_JD_MAX_CHARS, aiFailureText, resumePrompt, splitResumeOutput } from '../../lib/tools/aiTools';
import { aiQuotaRemaining, askAiQuestion } from '../../lib/aiQuota';
import {
  ToolHero, CopyButton, ButtonRow, ClearButton, ExampleButton,
  AiLimitLine, AiQuotaNotice,
  inputStyle, labelStyle, cardStyle, noteStyle, primaryButtonStyle,
} from './toolUi';

const errorStyle: React.CSSProperties = { color: '#b3261e', fontSize: 14, marginTop: 12 };

const EXAMPLE_JD_EN =
  'Customer Service Executive — Eduvelto, Dhaka (remote). Reply to customer messages in Bangla and English, keep records in Google Sheets, and work 6 days a week. Needs: good Bangla and English writing, basic computer skills, polite communication.';
const EXAMPLE_DETAILS_EN =
  'Rahim, Dhaka. HSC 2021, BBA running. Worked two years at a local shop answering customer calls and messages in Bangla and English; keeps sales records in Google Sheets; basic MS Word, Excel and Canva.';

export function AiResumeTailorTool() {
  const { t, lang } = useLanguage();
  // AI prompts only take bn|en: any other UI language falls back
  // to English (same fallback as t()).
  const aiLang: 'bn' | 'en' = lang === 'bn' ? 'bn' : 'en';
  const connected = getProviderStatus() === 'ready';
  const [jobDescription, setJobDescription] = useState('');
  const [details, setDetails] = useState('');
  const [bullets, setBullets] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Owner rule 3: 10 free AI questions/day, shared across the 4 AI
  // tools; quota exhaustion shows the friendly message, never red.
  const [remaining, setRemaining] = useState(() => aiQuotaRemaining());
  const [quotaHit, setQuotaHit] = useState(false);
  const [cachedResult, setCachedResult] = useState(false);

  async function handleTailor(): Promise<void> {
    const jd = jobDescription.trim();
    const det = details.trim();
    if (jd === '' || det === '' || busy) return;
    setBusy(true);
    setError(null);
    setQuotaHit(false);
    setBullets('');
    setCoverLetter('');
    setCachedResult(false);
    const { result, cached } = await askAiQuestion(resumePrompt(jd, det, aiLang), aiLang);
    setBusy(false);
    setRemaining(aiQuotaRemaining());
    if (result.kind !== 'ai') {
      if (result.kind === 'quota-exhausted') setQuotaHit(true);
      else setError(aiFailureText(result, aiLang));
      return;
    }
    const split = splitResumeOutput(result.text);
    if (split.bullets === '' && split.coverLetter === '') {
      // An empty AI reply must not look like a silent success.
      setError(t({
        bn: 'AI খালি উত্তর দিয়েছে — আবার চেষ্টা করুন।',
        en: 'The AI returned an empty answer — please try again.',
      }));
      return;
    }
    setBullets(split.bullets);
    setCoverLetter(split.coverLetter);
    setCachedResult(cached);
  }

  function loadExample(): void {
    setJobDescription(EXAMPLE_JD_EN);
    setDetails(EXAMPLE_DETAILS_EN);
    setBullets('');
    setCoverLetter('');
    setError(null);
    setQuotaHit(false);
    setCachedResult(false);
  }

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="ai-resume-tailor-title">
      <ToolHero
        titleBn="এআই রিজিউমে ও কভার লেটার"
        titleEn="AI Resume & Cover Letter Tailor"
        descBn="চাকরির বিজ্ঞাপন অনুযায়ী AI দিয়ে সিভির পয়েন্ট ও কভার লেটার সাজান — সিভি বিল্ডার থেকে আলাদা।"
        descEn="Tailor resume bullet points and a cover letter to a job description with AI — different from the CV builder."
        chipBn="AI দিয়ে বিজ্ঞাপন অনুযায়ী সাজানো"
        chipEn="Tailored to the job ad with AI"
      />
      <p style={noteStyle} role="note">
        {t({
          bn: 'দ্রষ্টব্য: আপনি যে লেখা দেবেন তা তৃতীয় পক্ষের AI সেবা Google Gemini-তে পাঠানো হয় (Eduvelto-র নিজস্ব প্রক্সি হয়ে)। ব্যক্তিগত বা সংবেদনশীল তথ্য লিখবেন না।',
          en: 'Note: the text you enter is sent to the third-party AI service Google Gemini (through Eduvelto\'s own proxy). Do not enter personal or sensitive information.',
        })}
      </p>
      <AiLimitLine remaining={remaining} />
      {quotaHit || remaining === 0 ? <AiQuotaNotice /> : null}
      {!connected ? (
        <p style={errorStyle} role="alert">
          {t({
            bn: 'লাইভ AI সংযুক্ত নেই — টেইলর করা এখন চলবে না। পরে আবার চেষ্টা করুন।',
            en: 'Live AI is not connected — tailoring will not run right now. Please try again later.',
          })}
        </p>
      ) : null}
      <p style={noteStyle}>
        {t({
          bn: 'এটি সিভি বিল্ডার নয় — সিভি বিল্ডার টেমপ্লেট দিয়ে সিভি বানায়, আর এই টুলটি আপনার আসল অভিজ্ঞতাকে একটি নির্দিষ্ট চাকরির বিজ্ঞাপনের সঙ্গে মিলিয়ে সাজায়।',
          en: 'This is not the CV builder — the CV builder makes a CV from a template, while this tool matches your real experience to one specific job advertisement.',
        })}
      </p>
      <div>
        <label style={labelStyle} htmlFor="ai-resume-jd">{t({ bn: 'চাকরির বিজ্ঞাপন (Job Description)', en: 'Job description' })}</label>
        <textarea
          id="ai-resume-jd"
          style={inputStyle}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder={t({ bn: 'বিজ্ঞাপনের লেখাটি এখানে পেস্ট করুন…', en: 'Paste the job advertisement here…' })}
        />
      </div>
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="ai-resume-details">{t({ bn: 'আপনার তথ্য ও অভিজ্ঞতা', en: 'Your details & experience' })}</label>
        <textarea
          id="ai-resume-details"
          style={inputStyle}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder={t({ bn: 'শিক্ষা, কাজের অভিজ্ঞতা, দক্ষতা — সত্য তথ্য লিখুন। AI নতুন চাকরি, ডিগ্রি বা দক্ষতা বানিয়ে দেবে না।', en: 'Education, work experience, skills — write true information. The AI will not invent jobs, degrees or skills.' })}
        />
      </div>
      <ButtonRow>
        <button
          type="button"
          style={primaryButtonStyle}
          onClick={() => void handleTailor()}
          disabled={!connected || busy || jobDescription.trim() === '' || details.trim() === '' || remaining === 0}
        >
          {busy
            ? t({ bn: 'সাজানো হচ্ছে…', en: 'Tailoring…' })
            : t({ bn: 'রিজিউমে ও কভার লেটার বানান', en: 'Tailor resume & cover letter' })}
        </button>
        <ExampleButton onLoad={loadExample} />
        <ClearButton onClear={() => { setJobDescription(''); setDetails(''); setBullets(''); setCoverLetter(''); setError(null); setQuotaHit(false); setCachedResult(false); }} disabled={jobDescription === '' && details === '' && bullets === '' && coverLetter === ''} />
      </ButtonRow>
      {jobDescription.trim().length > RESUME_JD_MAX_CHARS || details.trim().length > RESUME_DETAILS_MAX_CHARS ? (
        <p style={noteStyle}>
          {t({
            bn: 'লেখা বেশি লম্বা — পাঠানোর সময় প্রথম অংশটুকুই যাবে, যাতে বিজ্ঞাপন ও আপনার তথ্য দুটোই পৌঁছায়। সবচেয়ে জরুরি তথ্য আগে রাখুন।',
            en: 'Your text is long — only the first part of each box will be sent, so both the advertisement and your details reach the AI. Put the most important information first.',
          })}
        </p>
      ) : null}
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {(bullets === '') !== (coverLetter === '') && (bullets !== '' || coverLetter !== '') ? (
        <p style={noteStyle}>
          {t({
            bn: 'AI একটি অংশই দিয়েছে — অন্য অংশটি আসেনি। আবার চেষ্টা করলে দুটোই আসতে পারে।',
            en: 'The AI returned only one section — the other did not come through. Trying again may return both.',
          })}
        </p>
      ) : null}
      {bullets ? (
        <div style={{ marginTop: 16 }}>
          <label style={labelStyle} htmlFor="ai-resume-bullets">{t({ bn: 'সিভির পয়েন্ট (বিজ্ঞাপন অনুযায়ী)', en: 'Resume bullet points (tailored to the ad)' })}</label>
          <textarea id="ai-resume-bullets" style={{ ...inputStyle, minHeight: 140 }} value={bullets} readOnly />
          <ButtonRow>
            <CopyButton text={bullets} labelBn="পয়েন্ট কপি করুন" labelEn="Copy bullet points" />
          </ButtonRow>
        </div>
      ) : null}
      {cachedResult ? (
        <p style={noteStyle}>
          {t({ bn: 'সংরক্ষিত উত্তর — আজকের প্রশ্ন খরচ হয়নি।', en: 'Cached answer — no question used today.' })}
        </p>
      ) : null}
      {coverLetter ? (
        <div style={{ marginTop: 16 }}>
          <label style={labelStyle} htmlFor="ai-resume-letter">{t({ bn: 'কভার লেটার', en: 'Cover letter' })}</label>
          <textarea id="ai-resume-letter" style={{ ...inputStyle, minHeight: 200 }} value={coverLetter} readOnly />
          <ButtonRow>
            <CopyButton text={coverLetter} labelBn="কভার লেটার কপি করুন" labelEn="Copy cover letter" />
          </ButtonRow>
        </div>
      ) : null}
      <p style={noteStyle}>
        {t({
          bn: 'পাঠানোর আগে নিজের তথ্য মিলিয়ে নিন — AI আপনার লেখা তথ্যের বাইরে কিছু যোগ করলে তা মুছে ফেলুন। আপনার লেখা AI সেবায় পাঠানো হয় — ফোন নম্বর, ঠিকানা বা পাসওয়ার্ড লিখবেন না।',
          en: 'Check your own details before sending — delete anything the AI added beyond what you wrote. Your text is sent to the AI service — do not write phone numbers, addresses or passwords.',
        })}
      </p>
    </section>
  );
}
