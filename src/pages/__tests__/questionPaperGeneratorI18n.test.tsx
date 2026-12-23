// Worker4 (23 Dec 2026): /en/question-paper-generator must render the
// full inner UI + body in English (alert, pricing copy, action bar,
// tabs, bundle card, stream/class/subject/chapter pickers, exam-kind
// step, question picker, presets/structure, A4 preview placeholder)
// with no Bangla-script leak; /bn keeps the original Bangla copy.
// The download dialog (same component family) is covered too.
// Bank question CONTENT keeps its own language — the default BCS
// English pool is English, so a zero-Bangla assertion is exact here.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Route, Routes } from 'react-router-dom';
import QuestionPaperGeneratorPage from '../QuestionPaperGeneratorPage';
import { QuestionPaperDownloadDialog } from '../../components/QuestionPaperDownloadDialog';
import {
  QPG_VERIFIED_POOL,
  buildQpgPaper,
  defaultPaperSetup,
} from '../../lib/questionPaper';

const mockLangState = vi.hoisted(() => ({ lang: 'bn' as 'bn' | 'en' }));

vi.mock('../../i18n/LanguageContext', () => ({
  useLanguage: () => ({
    lang: mockLangState.lang,
    tabLang: mockLangState.lang,
    t: (entry: { bn: string; en: string }) => entry[mockLangState.lang],
    setLanguage: () => {},
  }),
}));
vi.mock('../../lib/auth', () => ({
  useAuth: () => ({ user: null }),
}));
vi.mock('../../firebase', () => ({ db: null }));

function renderGenerator(lang: 'bn' | 'en'): string {
  mockLangState.lang = lang;
  return renderToString(
    <StaticRouter location={`/${lang}/question-paper-generator`}>
      <Routes>
        <Route path="/:lang/question-paper-generator" element={<QuestionPaperGeneratorPage />} />
      </Routes>
    </StaticRouter>,
  );
}

function renderDialog(lang: 'bn' | 'en'): string {
  mockLangState.lang = lang;
  const paper = buildQpgPaper({
    setup: defaultPaperSetup({
      title: lang === 'en' ? 'Model Test' : 'মডেল টেস্ট',
      subject: 'English',
      classLabel: 'BCS English',
      questionCount: 5,
      marksPerQuestion: 1,
      timeMinutes: 30,
      sectionHeading: lang === 'en' ? 'Section A: MCQ' : 'ক-বিভাগ: বহুনির্বাচনি প্রশ্ন (MCQ)',
    }),
    questions: QPG_VERIFIED_POOL.slice(0, 5),
    isCustomVariant: false,
    kind: 'chapter-paper',
    patternLabelBn: 'অধ্যায়ভিত্তিক প্রশ্নপত্র — অনুশীলন প্রশ্ন',
    patternLabelEn: 'Chapter-based paper — practice questions',
  });
  return renderToString(
    <StaticRouter location={`/${lang}/question-paper-generator`}>
      <QuestionPaperDownloadDialog paper={paper} uid="guest" onClose={() => {}} />
    </StaticRouter>,
  );
}

// ৳ (U+09F3, taka sign) is legitimate in English prices.
const BANGLA_SCRIPT = /[\u0980-\u09F2\u09F4-\u09FF]/;

describe('Question Paper Generator i18n (rendered)', () => {
  it('English renders full inner UI + body with zero Bangla-script leak', () => {
    const en = renderGenerator('en');
    expect(en).not.toMatch(BANGLA_SCRIPT);
    expect(en).toContain('Question Paper Generator');
    expect(en).toContain('Practice questions: MCQ (BCS English + Academic, Class 6–12)');
    expect(en).toContain('See BCS questions');
    expect(en).toContain('Free: 3 papers a month');
    expect(en).toContain('You can get a question paper two ways.');
    expect(en).toContain('Sheet Builder (chapter → exercises)');
    expect(en).toContain('Demo paper');
    expect(en).toContain('Auto-save on');
    expect(en).toContain('Answer key');
    expect(en).toContain('Online exam');
    expect(en).toContain('1. Header &amp; info');
    expect(en).toContain('2. Chapters &amp; type');
    expect(en).toContain('Ready papers — Class 8 scholarship bundle (100 marks · 3 hours)');
    expect(en).toContain('Make a paper from this bundle');
    expect(en).toContain('1. Choose a stream');
    expect(en).toContain('General (NCTB)');
    expect(en).toContain('Job &amp; Admission Coaching');
    expect(en).toContain('2. Choose a class / level');
    expect(en).toContain('3. Choose a subject');
    expect(en).toContain('4. Choose chapters — one or more');
    expect(en).toContain('Select all');
    expect(en).toContain('5. Choose the exam type');
    expect(en).toContain('Which question type?');
    expect(en).toContain('6. Choose questions (BCS English questions)');
    expect(en).toContain('Report error (typo/error)');
    expect(en).toContain('Presets &amp; structure (count × marks)');
    expect(en).toContain('SSC full marks 100 (MCQ 30 + Creative 70)');
    expect(en).toContain('Difficulty level');
    expect(en).toContain('A4 Preview');
    expect(en).toContain('Institution name');
    expect(en).toContain('href="/en/jobs/bcs/practice/english"');
  });

  it('Bangla renders the original copy unchanged', () => {
    const bn = renderGenerator('bn');
    expect(bn).toContain('প্রশ্নপত্র জেনারেটর');
    expect(bn).toContain('অনুশীলন প্রশ্ন: MCQ (BCS ইংরেজি + একাডেমিক, Class 6–12)');
    expect(bn).toContain('BCS প্রশ্ন দেখুন');
    expect(bn).toContain('প্রশ্নপত্র দুইভাবে পাবেন। (১) নিজে বানান');
    expect(bn).toContain('ডেমো প্রশ্নপত্র');
    expect(bn).toContain('১. হেডার ও তথ্য');
    expect(bn).toContain('প্রস্তুত পেপার — Class 8 স্কলারশিপ বান্ডল (১০০ নম্বর · ৩ ঘণ্টা)');
    expect(bn).toContain('১. ধারা বেছে নিন (Stream)');
    expect(bn).toContain('সাধারণ (NCTB) (General (NCTB))');
    expect(bn).toContain('৪. অধ্যায় বেছে নিন (Chapter) — এক বা একাধিক');
    expect(bn).toContain('৫. পরীক্ষার ধরন বেছে নিন');
    expect(bn).toContain('৬. প্রশ্ন বাছুন (BCS ইংরেজি প্রশ্ন)');
    expect(bn).toContain('ভুল জানান (Report Typo/Error)');
    expect(bn).toContain('প্রিসেট ও কাঠামো (সংখ্যা × নম্বর)');
    expect(bn).toContain('A4 প্রিভিউ');
    expect(bn).not.toContain('Choose a stream');
    expect(bn).not.toContain('Presets &amp; structure');
  });

  it('download dialog renders fully in English / original Bangla', () => {
    const en = renderDialog('en');
    expect(en).not.toMatch(BANGLA_SCRIPT);
    expect(en).toContain('Question Paper Download');
    expect(en).toContain('Only this created paper can be downloaded');
    expect(en).toContain('Download Free (With Eduvelto Watermark) — ৳0');
    expect(en).toContain('Free quota');
    expect(en).toContain('Download clean PDF (Pro)');
    expect(en).toContain('Pro upgrade — bKash / Nagad TrxID');
    expect(en).toContain('Submit TrxID');
    expect(en).toContain('Close');

    const bn = renderDialog('bn');
    expect(bn).toContain('প্রশ্নপত্র ডাউনলোড');
    expect(bn).toContain('শুধু এই তৈরি করা পেপারটি ডাউনলোড করা যায়');
    expect(bn).toContain('পরিষ্কার PDF ডাউনলোড (Pro)');
    expect(bn).toContain('TrxID জমা দিন');
    expect(bn).toContain('বন্ধ করুন');
  });
});
