// Eduvelto — Question Maker landing page (public, SEO).
//
// Route: /question-maker (routing-agnostic mount for now; the parallel
// SSG branch moves public routes under /:lang — on merge, SSG lands
// first, then this route moves under the /:lang pattern; see App.tsx).
//
// Static content only — no login, no Firestore reads. Everything on
// this page is an honest claim: verified-only questions (BCS English
// today), free 3 papers/month, Pro prices, and the honest limits (no
// full-bank download; screenshots cannot be fully prevented anywhere
// on the web — the generator uses deterrence only).
//
// SEO entries live in src/lib/seo.ts ('/question-maker').
//
// Design (A-Z model, 25 Nov 2026 10:14 — INSPIRATION only, never
// their text/branding/images/stats): warm cream two-column hero with
// a paper mockup (a real verified sample question), dark-green
// primary CTA, gold highlight; plus the differentiators card (set
// shuffler, browser OMR evaluator, free watermarked PDF — things
// they do not have). Scoped .ev-qm-* CSS in index.css.
//
// i18n (23 Dec 2026): every visible string goes through t({bn, en}) —
// /bn/question-maker keeps the original Bangla copy verbatim and
// /en/question-maker renders the full page (hero, mockup, cards,
// FAQ, footer links) in English with no Bangla-script leak.

import { useEffect } from 'react';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { AlertBox, Card, Chip, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getInitialData,
  publishQuestionMakerInitialData,
} from '../lib/questionMakerInitialData';

export default function QuestionMakerLandingPage() {
  const { t } = useLanguage();
  useEffect(() => {
    publishQuestionMakerInitialData();
  }, []);
  // Numbers come from window.__INITIAL_DATA__ (pre-rendered at build
  // time, zero Firestore reads) — static fallback when absent.
  const data = getInitialData('question-maker');
  return (
    <PageShell
      titleBn="প্রশ্নপত্র তৈরি করুন — ফ্রি প্রশ্নপত্র জেনারেটর"
      titleEn="Make Question Papers — Free Question Paper Generator"
      wide
    >
      {/* Two-column hero (A-Z design model, 25 Nov 2026 10:14 —
          inspiration only): copy left, real paper mockup right. The
          mockup shows a REAL verified sample question (BCS English),
          as the free PDF renders it. */}
      <div className="ev-qm-hero">
        <div>
          <p className="ev-qm-eyebrow">
            {t({ bn: 'শিক্ষক ও কোচিং সেন্টারের জন্য', en: 'For teachers and coaching centres' })}
          </p>
          <p className="ev-qm-hero-copy">
            {t({
              bn: 'Eduvelto প্রশ্নপত্র জেনারেটর — শিক্ষক ও কোচিং সেন্টারের জন্য অধ্যায়ভিত্তিক প্রশ্নপত্র তৈরির ফ্রি টুল। সাধারণ (NCTB) এবং চাকরি ও ভর্তি কোচিং ধারায় প্রশ্নপত্র বানানো যায়; মাদ্রাসা ধারার কাঠামো আছে, সেখানে প্রশ্ন যোগের কাজ চলছে। শুধু অনুশীলন প্রশ্ন দিয়ে — NCTB পাঠভিত্তিক।',
              en: 'The Eduvelto Question Paper Generator — a free tool for teachers and coaching centres to make chapter-based question papers. You can build papers for the General (NCTB) stream and for Job & Admission Coaching; the Madrasah stream structure is in place and questions are being added there. Practice questions only — based on NCTB lessons.',
            })}
          </p>
          <div className="ev-qm-hero-cta">
            <LinkButton to="/question-paper-generator">
              {t({ bn: 'প্রশ্নপত্র তৈরি শুরু করুন — ফ্রি', en: 'Start making a question paper — free' })}
            </LinkButton>
            <LinkButton to="/jobs/bcs/practice/english" variant="outline">
              {t({ bn: 'প্রশ্ন দেখুন', en: 'See questions' })}
            </LinkButton>
          </div>
          <p style={{ fontSize: 14, margin: 0 }}>
            <span className="ev-qm-gold">
              {t({ bn: 'মাসে ৩টা ফ্রি পেপার', en: '3 free papers a month' })}
            </span>{' '}
            •{' '}
            {t({
              bn: 'OMR চেক সম্পূর্ণ ফ্রি • লগইন ছাড়াই ব্যবহার করা যায়',
              en: 'OMR checking is completely free • No login needed',
            })}
          </p>
        </div>
        <div className="ev-qm-mockup" aria-hidden="true">
          {/* Decorative watermark only (mockup is aria-hidden): the
              text is CSS generated content (.ev-qm-mockup-wm::after),
              not a text node — pure decoration has no WCAG contrast
              requirement and must not read as page content. */}
          <span className="ev-qm-mockup-wm" aria-hidden="true" />
          <p className="ev-qm-mockup-title">
            {t({ bn: 'প্রশ্নপত্র — English (BCS)', en: 'Question Paper — English (BCS)' })}
          </p>
          <p className="ev-qm-mockup-meta">
            {t({
              bn: 'বিষয়: English • পূর্ণমান: 10 • সময়: 30 মিনিট • সেট: খ',
              en: 'Subject: English • Full marks: 10 • Time: 30 minutes • Set: B',
            })}
          </p>
          <hr className="ev-qm-mockup-rule" />
          <p className="ev-qm-mockup-q">
            {t({
              bn: '১. Choose the passive form of the sentence: ‘The cat chased the mouse.’',
              en: '1. Choose the passive form of the sentence: ‘The cat chased the mouse.’',
            })}
          </p>
          <p className="ev-qm-mockup-o">(A) The mouse was chased by the cat. (B) The mouse chased the cat. (C) The cat was chased by the mouse. (D) The mouse is chased by the cat.</p>
          <p className="ev-qm-mockup-q">
            {t({ bn: '২. Choose the correct sentence.', en: '2. Choose the correct sentence.' })}
          </p>
          <p className="ev-qm-mockup-o">(A) He go to school every day. (B) He going to school every day. (C) He goes to school every day. (D) He gone to school every day.</p>
          <p className="ev-qm-mockup-foot">Powered by Eduvelto.com</p>
        </div>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>
          {t({ bn: 'কীভাবে কাজ করে', en: 'How it works' })}
        </h2>
        <ol style={{ fontSize: 14, lineHeight: 1.9, margin: 0, paddingLeft: 20 }}>
          <li>
            {t({
              bn: 'ধারা বেছে নিন — সাধারণ (NCTB), মাদ্রাসা, অথবা চাকরি ও ভর্তি কোচিং।',
              en: 'Choose a stream — General (NCTB), Madrasah, or Job & Admission Coaching.',
            })}
          </li>
          <li>
            {t({
              bn: 'শ্রেণি → বিষয় → অধ্যায় বেছে নিন (এক বা একাধিক অধ্যায়)।',
              en: 'Choose class → subject → chapter (one chapter or more).',
            })}
          </li>
          <li>
            {t({
              bn: 'অধ্যায়ের ভেতরে টপিক ও প্রশ্নের ধরন (MCQ / সৃজনশীল / সংক্ষিপ্ত) বেছে পছন্দের প্রশ্নগুলো রাখুন বা বদলান।',
              en: 'Inside the chapter, pick topics and question types (MCQ / creative / short) and keep or swap the questions you like.',
            })}
          </li>
          <li>
            {t({
              bn: 'পেপারের সব লেখা নিজের মতো সাজান — শিরোনাম, প্রতিষ্ঠানের নাম, তারিখ, নম্বর, সময়, নির্দেশনা।',
              en: 'Edit all the paper text your way — title, institution name, date, marks, time and instructions.',
            })}
          </li>
          <li>
            {t({
              bn: 'পুরো পেপারের প্রিভিউ দেখুন, তারপর ফ্রি (জলছাপসহ) PDF ডাউনলোড করুন।',
              en: 'Preview the full paper, then download the free (watermarked) PDF.',
            })}
          </li>
        </ol>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>
          {t({ bn: 'আমাদের বিশেষত্ব — যা অন্যদের নেই', en: 'What makes us different — features others do not have' })}
        </h2>
        <ul style={{ fontSize: 14, lineHeight: 1.9, margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>{t({ bn: 'সেট শাফলার (ক/খ/গ/ঘ):', en: 'Set shuffler (A/B/C/D):' })}</strong>{' '}
            {t({
              bn: 'একই প্রশ্ন, প্রতিটি সেটে আলাদা ক্রম + মিলে যাওয়া Answer Key — ইউনিক সেট তৈরি হয়, নতুন প্রশ্ন বানানো হয় না।',
              en: 'The same questions in a different order in every set, with a matching answer key — you get unique sets; no new questions are invented.',
            })}
          </li>
          <li>
            <strong>
              {t({ bn: 'ব্রাউজার OMR মূল্যায়ন (সম্পূর্ণ ফ্রি):', en: 'Browser OMR evaluation (completely free):' })}
            </strong>{' '}
            {t({
              bn: '১০–১০০ MCQ, নেগেটিভ মার্কিং, তাৎক্ষণিক ফল — কোনো Pro লাগে না।',
              en: '10–100 MCQs, negative marking and instant results — no Pro needed.',
            })}{' '}
            <Link to="/omr-evaluator">
              {t({ bn: 'OMR মূল্যায়ন পাতা', en: 'OMR evaluation page' })}
            </Link>
          </li>
          <li>
            <strong>{t({ bn: 'ফ্রি জলছাপযুক্ত PDF:', en: 'Free watermarked PDF:' })}</strong>{' '}
            {t({
              bn: 'লগইন ছাড়াই ব্যবহার করা যায় — মাসে ৩টা ফ্রি পেপার।',
              en: 'No login needed — 3 free papers a month.',
            })}
          </li>
        </ul>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>
          {t({ bn: 'ফ্রি বনাম Pro', en: 'Free vs Pro' })}
        </h2>
        <p style={{ fontSize: 14, lineHeight: 1.7, margin: '0 0 8px' }}>
          <strong>{t({ bn: 'ফ্রি — ৳০:', en: 'Free — BDT 0:' })}</strong>{' '}
          {t({
            bn: `প্রতি মাসে ${data.freeMonthlyLimit}টি পেপার। পেপারের সব লেখা (শিরোনাম, প্রতিষ্ঠানের নাম, বিষয়, শ্রেণি, তারিখ, নম্বর, সময়, নির্দেশনা, বিভাগের শিরোনাম) বদলানো যায় — সরাসরি পরীক্ষার পেপার (যেমন “বার্ষিক পরীক্ষা ২০২৬”) বানানো যায়, শুধু মডেল টেস্ট নয়।`,
            en: `${data.freeMonthlyLimit} papers every month. All the paper text (title, institution name, subject, class, date, marks, time, instructions, section headings) can be edited — so you can make a real exam paper (for example “Annual Examination 2026”), not just a model test.`,
          })}
        </p>
        <p style={{ fontSize: 14, lineHeight: 1.7, margin: '0 0 8px' }}>
          <strong>Pro:</strong>{' '}
          {t({
            bn: `প্রতি পেপার ৳${data.proPerPaperBdt} অথবা ৳${data.proMonthlyBdt}/মাস অথবা ক্লাসভিত্তিক বার্ষিক ৳${data.cheapestAnnualBdt} থেকে। জলছাপ ছাড়া পরিষ্কার PDF, প্রতিষ্ঠানের লোগো, Answer Key শিট, ফন্ট / কলাম / স্পেসিং / লেআউট।`,
            en: `BDT ${data.proPerPaperBdt} per paper, or BDT ${data.proMonthlyBdt}/month, or class-based annual plans from BDT ${data.cheapestAnnualBdt}. Clean PDF with no watermark, your institution logo, an answer key sheet, and font / column / spacing / layout options.`,
          })}{' '}
          <Chip tone="gold" className="ev-qm-chip-wrap">
            {t({
              bn: 'bKash / Nagad-এ পেমেন্ট করে TrxID জমা দিলে যাচাইয়ের পর Pro চালু হয়',
              en: 'Pay by bKash / Nagad and submit the TrxID — Pro starts after verification',
            })}
          </Chip>
        </p>
        <p style={{ fontSize: 14, lineHeight: 1.7, margin: 0 }}>
          {t({
            bn: 'পুরো প্রশ্ন ব্যাংক ডাউনলোড করা যায় না — শুধু তৈরি করা পেপারটিই ডাউনলোড করা যায়।',
            en: 'The full question bank cannot be downloaded — only the paper you create can be downloaded.',
          })}
        </p>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>
          {t({ bn: 'চাকরি ও ভর্তি মডেল টেস্ট', en: 'Job & admission model tests' })}
        </h2>
        <p style={{ fontSize: 14, lineHeight: 1.7, margin: '0 0 8px' }}>
          {t({
            bn: 'BCS প্রিলিমিনারি (২০০ প্রশ্ন / ১২০ মিনিট), ব্যাংক জব (১০০/৬০), প্রাথমিক শিক্ষক (৯০/৯০), NTRCA (১০০/৬০) ও জাতীয় বিশ্ববিদ্যালয় ভর্তি (১০০ MCQ / ৬০ মিনিট) — শুধু যাচাইকৃত অফিসিয়াল প্যাটার্ন। প্রাথমিকের ডিফল্ট ৯০ নম্বর; অন্য সংখ্যা চাইলে পেপারে “কাস্টম ভ্যারিয়েন্ট” লেখা থাকবে।',
            en: 'BCS Preliminary (200 questions / 120 minutes), Bank Job (100/60), Primary Teacher (90/90), NTRCA (100/60) and National University admission (100 MCQ / 60 minutes) — official patterns only. The Primary default is 90 marks; if you choose a different number, the paper will be marked “Custom variant”.',
          })}
        </p>
        <AlertBox tone="info">
          {t({
            bn: 'সত্য কথা: পেপার বানানোর মতো প্রশ্ন এখনো কম (BCS ইংরেজি)। তাই পূর্ণাঙ্গ মডেল টেস্ট এখনো বানানো যায় না — ঘাটতি পূরণে প্রশ্ন বানানো হবে না। প্রশ্ন বাড়লে তখন পূর্ণাঙ্গ মক খুলবে।',
            en: 'Honestly: there are still few questions to build a paper from (BCS English). So a full model test cannot be made yet — questions will not be invented to fill the gap. Full mocks will open as the question pool grows.',
          })}
        </AlertBox>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>
          {t({ bn: 'সচরাচর প্রশ্ন', en: 'Frequently asked questions' })}
        </h2>
        <p style={{ fontSize: 14, lineHeight: 1.7, margin: '0 0 8px' }}>
          <strong>{t({ bn: 'প্রশ্নগুলো কোথা থেকে আসে?', en: 'Where do the questions come from?' })}</strong>{' '}
          {t({
            bn: 'এগুলো NCTB পাঠভিত্তিক অনুশীলন প্রশ্ন। Class 9-এর সংশোধিত প্যাক এখনো পুলে ঢোকেনি।',
            en: 'They are practice questions based on NCTB lessons. The revised Class 9 pack has not entered the pool yet.',
          })}
        </p>
        <p style={{ fontSize: 14, lineHeight: 1.7, margin: '0 0 8px' }}>
          <strong>{t({ bn: 'স্ক্রিনশট কি আটকানো যায়?', en: 'Can screenshots be blocked?' })}</strong>{' '}
          {t({
            bn: 'পুরোপুরি না — কোনো ওয়েবসাইটই OS স্ক্রিনশট বা মোবাইল ক্যামেরা আটকাতে পারে না। তাই প্রিভিউ জলছাপযুক্ত ও র‍্যাস্টার (লেখা সিলেক্ট করা যায় না)।',
            en: 'Not completely — no website can block an OS screenshot or a phone camera. That is why the preview is watermarked and rasterised (the text cannot be selected).',
          })}
        </p>
        <p style={{ fontSize: 14, lineHeight: 1.7, margin: 0 }}>
          <strong>{t({ bn: 'প্রিন্ট করা যায়?', en: 'Can I print it?' })}</strong>{' '}
          {t({
            bn: 'হ্যাঁ — প্রিভিউ থেকে Print / Save as PDF করা যায় (A4 লেআউট)। পুরো পেপার পেতে PDF ডাউনলোড করুন।',
            en: 'Yes — you can Print / Save as PDF from the preview (A4 layout). Download the PDF to get the full paper.',
          })}
        </p>
      </Card>

      <p style={{ fontSize: 13, color: 'var(--muted)' }}>
        {t({ bn: 'আরও দেখুন:', en: 'See also:' })}{' '}
        <Link to="/jobs/bcs/practice/english">
          {t({ bn: 'BCS ইংরেজি অনুশীলন', en: 'BCS English practice' })}
        </Link>{' '}
        •{' '}
        <Link to="/admissions">{t({ bn: 'ভর্তি প্রস্তুতি', en: 'Admission preparation' })}</Link> •{' '}
        <Link to="/exam">{t({ bn: 'পরীক্ষা', en: 'Exams' })}</Link> •{' '}
        <Link to="/study">{t({ bn: 'পড়াশোনা হাব', en: 'Study hub' })}</Link> •{' '}
        <Link to="/learn">{t({ bn: 'ফ্রি পাঠ ও গাইড', en: 'Free lessons & guides' })}</Link>
      </p>
    </PageShell>
  );
}
