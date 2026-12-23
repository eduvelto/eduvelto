// Eduvelto — Job Preparation index (master plan B-1.3, structure only).
//
// /jobs: the section's front door. Hero + exam cards grouped by the 10
// categories (Step 5 — Step 2 §0.4/§2.1; was tier-grouped before) +
// the common-preparation card + how to start. No question counts, no
// mock counts — the live hub has no practice UI yet (the first verified
// bank batches — BCS English questions + 46th BCS PYQs — are served
// once practice ships).

import { useState } from 'react';
import { PageShell } from '../components/PageShell';
import { Card, LinkButton, Reveal } from '../components/ui';
import { JobNavButtons } from '../components/JobNavButtons';
import { CommonPrepCard, JobCategoryGroups, JobNonAffiliationNote } from '../components/JobCards';
import { jobCategoryGroups } from '../lib/jobProfile';
import JobModeSwitch from '../components/JobModeSwitch';
import JobOnboarding from '../components/JobOnboarding';
import SuggestionPdfCard from '../components/SuggestionPdfCard';
import StorePromoBanner from '../components/StorePromoBanner';
import HubDeadlines from '../components/HubDeadlines';
import { useLanguage } from '../i18n/LanguageContext';

export default function JobsPage() {
  const { t } = useLanguage();
  // Re-open the first-time mode-choice screen on demand (Step 2 §1.8:
  // reachable again from /jobs after it was dismissed once).
  const [showOnboarding, setShowOnboarding] = useState(false);
  // Hub search (13 Dec 2026, Gemini gap audit): filters the exam
  // category cards below by name/body — client-side only.
  const [examQuery, setExamQuery] = useState('');
  const grid: React.CSSProperties = {
    display: 'grid',
    // auto-fit: the single common-preparation card fills its row.
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: 12,
    marginBottom: 12,
  };

  return (
    <PageShell titleBn="চাকরির প্রস্তুতি" titleEn="Job Preparation" wide hideTitle maxWidth={1240}>
      {/* Hero — teal identity for the Jobs section. */}
      <section
        className="ev-class-hero"
        style={{ background: '#0a3d2c' }}
        aria-label={t({ bn: 'চাকরির প্রস্তুতি', en: 'Job Preparation' })}
      >
        <h1
          style={{
            fontFamily: "'EduDigits','Poppins','Hind Siliguri',system-ui,sans-serif",
            fontSize: 26,
            lineHeight: 1.3,
            margin: '0 0 4px',
            color: '#fff',
          }}
        >
          {t({ bn: 'চাকরির প্রস্তুতি — এক জায়গায়', en: 'Job Preparation — in one place' })}
        </h1>
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.92)', fontSize: 15, lineHeight: 1.7 }}>
          {t({
            bn: 'চাকরির পরীক্ষার সিলেবাস, MCQ ব্যাংক, মক টেস্ট, বিগত প্রশ্ন ও ভাইভা প্রস্তুতি — সব এক জায়গায়।',
            en: 'Syllabus, MCQ bank, mock tests, previous questions and viva preparation for job exams — all in one place.',
          })}
        </p>
      </section>

      {/* Intro (AdSense fix, 1 Dec 2026; honesty fix 23 Dec 2026):
          real prose about what the hub offers. NOT every pattern is
          circular-verified — BCS, Bank and Primary Teacher are, and
          NTRCA follows its last verified cycle; the other hubs say
          "ধরন এখনো যাচাই হয়নি" on their own pages, and this intro
          must say the same instead of claiming all are verified.
          No counts (owner no-numbers rule). */}
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>
        {t({
          bn: 'এখানে সরকারি চাকরির প্রস্তুতি এক জায়গায় — বিসিএস, ব্যাংক, প্রাথমিক শিক্ষক, এনটিআরসিএ ও অন্যান্য নিয়োগ পরীক্ষা। বিসিএস, ব্যাংক ও প্রাথমিক শিক্ষকের পরীক্ষার ধরন অফিসিয়াল সার্কুলার ও সিলেবাসের সঙ্গে মিলিয়ে যাচাই করা — বিসিএস প্রিলিমিনারি ২০০ প্রশ্নের, ব্যাংক প্রিলিমিনারি ১০০ প্রশ্নের; সময় ও নেগেটিভ মার্কিংও সেই অফিসিয়াল ধরন অনুযায়ী। এনটিআরসিএর ধরন সর্বশেষ যাচাই করা চক্র অনুযায়ী দেওয়া। বাকি পরীক্ষাগুলোর ধরন এখনো যাচাই হয়নি — সেগুলোর পাতায় তা স্পষ্ট লেখা আছে, তাই আবেদনের আগে অফিসিয়াল বিজ্ঞপ্তি মিলিয়ে নিন। সিলেবাসভিত্তিক মক টেস্ট, বিগত বছরের প্রশ্ন, অধ্যায়ভিত্তিক অনুশীলন ও ভাইভা প্রস্তুতি আছে।',
          en: 'Government job preparation in one place — BCS, Bank, Primary Teacher, NTRCA and other recruitment exams. The BCS, Bank and Primary Teacher patterns are checked against the official circular and syllabus — BCS Preliminary has 200 questions, Bank Preliminary 100; time limits and negative marking follow that official pattern. The NTRCA pattern follows its last verified cycle. The other exams’ patterns are not verified yet — their pages say so plainly, so check the official circular before applying. Syllabus-based mock tests, previous years’ questions, chapter-wise practice and viva preparation are here.',
        })}
      </p>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 20px' }}>
        {t({
          bn: 'শুরু করতে প্রথমে আপনার মোড বেছে নিন — নতুন হলে বিগিনার, অভিজ্ঞ হলে অ্যাডভান্সড। তারপর বিষয় ধরে অনুশীলন করুন, মক টেস্ট দিন, আর ভুল প্রশ্নগুলো ভুলের খাতায় জমা রেখে দুর্বল জায়গা ঠিক করুন। কোনো প্রশ্নে ভুল চোখে পড়লে জানাবেন — সংশোধন করে দেওয়া হবে।',
          en: 'To start, pick your mode — Beginner if you are new, Advanced if you are experienced. Then practise by subject, take mock tests, and save your mistakes in the mistake bank to fix your weak areas. If you spot a mistake in any question, please report it — it will be corrected.',
        })}
      </p>

      {/* Closing-soon deadlines (23 Dec 2026): static, prerendered,
          quoted from verified news items with source + checked
          date — the hub previously showed no dated deadline at all. */}
      <HubDeadlines hub="jobs" />

      {/* Non-affiliation (Step 5): Eduvelto is not affiliated with any
          recruiting body — verify in the official circular. */}
      <JobNonAffiliationNote />

      {/* First-time mode choice (Step 2 §1.8, Step 4): shown once to
          signed-in users who have not seen it; never blocks the page. */}
      <JobOnboarding forceOpen={showOnboarding} onClose={() => setShowOnboarding(false)} />

      {/* Preparation mode — Beginner / Advanced, switchable any time
          (owner decision 22 Nov 2026). Stored on the user's own profile
          when signed in, localStorage fallback when signed out. */}
      <div style={{ margin: '0 0 20px' }}>
        <JobModeSwitch />
        <p style={{ margin: '8px 0 0' }}>
          <button
            type="button"
            onClick={() => setShowOnboarding(true)}
            style={{ background: 'none', border: 'none', padding: 0, minHeight: 44, display: 'inline-flex', alignItems: 'center', color: 'var(--teal-text)', fontWeight: 600, fontSize: 14, cursor: 'pointer', textDecoration: 'underline' }}
          >
            {t({ bn: 'মোড পছন্দ আবার দেখুন', en: 'Show the mode choice again' })}
          </button>
        </p>
      </div>

      <p style={{ margin: '0 0 20px' }}>
        <LinkButton to="/jobs/dashboard" variant="accent">
          {t({ bn: 'আমার চাকরির ড্যাশবোর্ড', en: 'My Job Dashboard' })}
        </LinkButton>
      </p>

      {/* Job & Admission Prep (owner order 28 Nov 2026, 10:23): the
          free quiz IS the competition engine (10 unique shuffled
          questions, timer, instant result + certificate) — linked
          here alongside the Recent & Most Repeated collection and
          the syllabus-based mock engine. */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 12, marginBottom: 20 }}>
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>
            {t({ bn: 'ফ্রি কুইজ প্রতিযোগিতা', en: 'Free Quiz Competition' })}
          </div>
          <p style={{ margin: '6px 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {t({ bn: '১০টি প্রশ্ন, ৫ মিনিটের টাইমার, তাৎক্ষণিক ফল ও সার্টিফিকেট — লগইন ছাড়াই।', en: '10 questions, a 5-minute timer, instant results and a certificate — no login needed.' })}
          </p>
          <p style={{ margin: 0 }}>
            <LinkButton to="/free-quiz" variant="primary">
              {t({ bn: 'কুইজ খেলুন', en: 'Play the quiz' })}
            </LinkButton>
          </p>
        </Card>
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>
            {t({ bn: 'চাকরির বিজ্ঞপ্তি ও নোটিশ', en: 'Job Circulars & Notices' })}
          </div>
          <p style={{ margin: '6px 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {t({ bn: 'সরকারি, ব্যাংক ও অন্যান্য নিয়োগ বিজ্ঞপ্তি — যাচাই করা বিজ্ঞপ্তিতে আবেদনের শেষ তারিখ ও অফিসিয়াল আবেদন লিংক থাকে; শেষ তারিখ জানা না থাকলে অনুমান করে দেখানো হয় না।', en: 'Government, bank and other recruitment circulars — verified circulars carry the application deadline and official apply link; an unknown deadline is never guessed.' })}
          </p>
          <p style={{ margin: 0 }}>
            <LinkButton to="/jobs/circulars" variant="accent">
              {t({ bn: 'বিজ্ঞপ্তি দেখুন', en: 'See circulars' })}
            </LinkButton>
          </p>
        </Card>
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>
            {t({ bn: 'সাম্প্রতিক ও বারবার আসা প্রশ্ন', en: 'Recent & Most Repeated Questions' })}
          </div>
          <p style={{ margin: '6px 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {t({ bn: `বিসিএস ইংরেজি ব্যাচ ১ + ৪৬তম বিসিএস প্রিলিমিনারি PYQ, উত্তর ও ব্যাখ্যাসহ, বিষয় অনুযায়ী।`, en: `BCS English Batch 1 + 46th BCS Preliminary PYQs, with answers and explanations, by topic.` })}
          </p>
          <p style={{ margin: 0 }}>
            <LinkButton to="/jobs/recent-repeated" variant="accent">
              {t({ bn: 'প্রশ্ন দেখুন', en: 'See the questions' })}
            </LinkButton>
          </p>
        </Card>
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>
            {t({ bn: 'সিলেবাস-ভিত্তিক মক টেস্ট', en: 'Syllabus-Based Mock Test' })}
          </div>
          <p style={{ margin: '6px 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {t({ bn: 'অফিসিয়াল ধরন, আসল সময় ও নেগেটিভ মার্কিং।', en: 'Official pattern, real timing and negative marking.' })}
          </p>
          <p style={{ margin: 0 }}>
            <LinkButton to="/jobs/syllabus-mock" variant="accent">
              {t({ bn: 'মক দিন', en: 'Take the mock' })}
            </LinkButton>
          </p>
        </Card>
        {/* Question SEO Phase B (4 Dec 2026): the jobs hub links to the
            practice-drafts hub — each exam's own groups are linked from
            its exam hub page (JobHubPage). */}
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>
            {t({ bn: 'অনুশীলনী প্রশ্নে অনুশীলন', en: 'Practice Questions' })}
          </div>
          <p style={{ margin: '6px 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {t({ bn: 'বিসিএস, ব্যাংক, প্রাথমিক শিক্ষক, এনটিআরসিএসহ অনুশীলনী প্রশ্ন — উত্তর ও ব্যাখ্যাসহ, বিষয় অনুযায়ী।', en: 'Practice questions for BCS, Bank, Primary Teacher, NTRCA and more — with answers and explanations, by subject.' })}
          </p>
          <p style={{ margin: 0 }}>
            <LinkButton to="/jobs/practice-drafts" variant="accent">
              {t({ bn: 'অনুশীলন শুরু করুন', en: 'Start practice' })}
            </LinkButton>
          </p>
        </Card>
      </div>

      {/* Phase 3 (25 Nov 2026): ৳149 suggestion-PDF card — UI-only
          until verified content exists (sales gate in lib/orders.ts). */}
      <StorePromoBanner kind="job" />
      <SuggestionPdfCard />

      {/* Step 5 — exam cards grouped by the 10 categories (Step 2
          §0.4/§2.1), not by tier. Same groups as the homepage Jobs
          section (JobCategoryGroups, one source of truth). */}
      <div style={{ marginBottom: 16 }}>
        <label htmlFor="jobs-exam-search" style={{ display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>
          {t({ bn: 'পরীক্ষা খুঁজুন (নাম / সংস্থা)', en: 'Search exams (name / organisation)' })}
        </label>
        {/* Worker 4 (23 Dec 2026): flex-wrap row — the input was
            width:100% with the Clear button inline after it, so on
            mobile Clear wrapped underneath with a stray left
            margin; both controls were also under 44px tall. */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <input
            id="jobs-exam-search"
            type="search"
            value={examQuery}
            onChange={(e) => setExamQuery(e.target.value)}
            placeholder={t({ bn: 'যেমন: বিসিএস, ব্যাংক, প্রাথমিক', en: 'e.g. BCS, Bank, Primary' })}
            style={{
              flex: '1 1 220px',
              width: '100%',
              maxWidth: 480,
              minHeight: 44,
              padding: '10px 12px',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--text)',
              fontSize: 15,
            }}
          />
          {examQuery ? (
            <button type="button" onClick={() => setExamQuery('')} style={{ minHeight: 44, padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer', fontWeight: 600 }}>
              {t({ bn: 'মুছুন', en: 'Clear' })}
            </button>
          ) : null}
        </div>
      </div>
      <JobCategoryGroups query={examQuery} groups={jobCategoryGroups()} />

      <div style={grid}>
        <CommonPrepCard />
      </div>

      {/* Step 16 — viva / career / CV reading pages (reading material
          only; no quiz, mock, scoring or simulator). */}
      <Reveal>
        <h2 className="ev-section-h2">{t({ bn: 'ভাইভা, ক্যারিয়ার ও CV', en: 'Viva, Career & CV' })}</h2>
      </Reveal>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))', gap: 12, marginBottom: 24 }}>
        <Reveal delayMs={0}>
          <Card>
            <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>
              {t({ bn: 'ভাইভা ও ইন্টারভিউ', en: 'Viva & Interview' })}
            </div>
            <p style={{ margin: '6px 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
              {t({ bn: 'নিজের পরিচয়, সাধারণ প্রশ্ন, আচরণ ও শেষ প্রস্তুতি।', en: 'Self-introduction, common questions, conduct, and final preparation.' })}
            </p>
            <p style={{ margin: 0 }}>
              <LinkButton to="/jobs/viva" variant="accent">
                {t({ bn: 'পড়ুন', en: 'Read' })}
              </LinkButton>
            </p>
          </Card>
        </Reveal>
        <Reveal delayMs={60}>
          <Card>
            <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>
              {t({ bn: 'ক্যারিয়ার গাইডলাইন', en: 'Career Guidance' })}
            </div>
            <p style={{ margin: '6px 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
              {t({ bn: 'কোন পথে এগোবেন, দক্ষতা তৈরি, চাকরি খোঁজা ও আবেদন।', en: 'Which path to take, building skills, finding jobs, and applying.' })}
            </p>
            <p style={{ margin: 0 }}>
              <LinkButton to="/jobs/career" variant="accent">
                {t({ bn: 'পড়ুন', en: 'Read' })}
              </LinkButton>
            </p>
          </Card>
        </Reveal>
        <Reveal delayMs={120}>
          <Card>
            <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>
              {t({ bn: 'সিভি ও রিজিউমে', en: 'CV & Resume' })}
            </div>
            <p style={{ margin: '6px 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
              {t({ bn: 'সিভির কাঠামো, অভিজ্ঞতা লেখা, সাধারণ ভুল ও শেষ যাচাই।', en: 'CV structure, writing experience, common mistakes, and the final check.' })}
            </p>
            <p style={{ margin: 0 }}>
              <LinkButton to="/jobs/cv" variant="accent">
                {t({ bn: 'পড়ুন', en: 'Read' })}
              </LinkButton>
            </p>
          </Card>
        </Reveal>
      </div>
      <p style={{ margin: '-12px 0 24px', color: 'var(--muted-ivory)', fontSize: 13 }}>
        {t({
          bn: 'সাধারণ প্রস্তুতিমূলক নির্দেশনা — অফিসিয়াল সিলেবাস, প্রশ্নপ্যাটার্ন বা বিজ্ঞপ্তির বিকল্প নয়।',
          en: 'General preparatory guidance — not a substitute for an official syllabus, question pattern, or circular.',
        })}
      </p>

      {/* How to start — honest about the state of the section. */}
      <Reveal>
        <h2 className="ev-section-h2">{t({ bn: 'কীভাবে শুরু করবেন', en: 'How to start' })}</h2>
      </Reveal>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))', gap: 12, marginBottom: 24 }}>
        <Reveal delayMs={0}>
          <Card>
            <span className="ev-step-num" aria-hidden="true">{t({ bn: '১', en: '1' })}</span>
            <div style={{ fontWeight: 700, color: 'var(--heading)', marginTop: 10 }}>
              {t({ bn: 'পরীক্ষা বেছে নিন', en: 'Pick your exam' })}
            </div>
            <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14 }}>
              {t({ bn: 'যে পরীক্ষার প্রস্তুতি নিতে চান, তার কার্ডে চাপুন।', en: 'Tap the card of the exam you want to prepare for.' })}
            </p>
          </Card>
        </Reveal>
        <Reveal delayMs={80}>
          <Card>
            <span className="ev-step-num" aria-hidden="true">{t({ bn: '২', en: '2' })}</span>
            <div style={{ fontWeight: 700, color: 'var(--heading)', marginTop: 10 }}>
              {t({ bn: 'কাঠামো দেখুন', en: 'See the structure' })}
            </div>
            <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14 }}>
              {t({ bn: 'প্রতিটি পরীক্ষার হাবে সিলেবাস, অনুশীলন, মক টেস্ট ও ভাইভা প্রস্তুতি দেখুন।', en: 'Each exam hub shows the syllabus, practice, mock tests and viva preparation.' })}
            </p>
          </Card>
        </Reveal>
        <Reveal delayMs={160}>
          <Card>
            <span className="ev-step-num" aria-hidden="true">{t({ bn: '৩', en: '3' })}</span>
            <div style={{ fontWeight: 700, color: 'var(--heading)', marginTop: 10 }}>
              {t({ bn: 'যাচাই করে প্রকাশ', en: 'Reviewed, then published' })}
            </div>
            <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14 }}>
              {t({ bn: 'সিলেবাস, প্রশ্ন ও মক টেস্ট যাচাই করে প্রকাশ করা হয় — প্রকাশিত উপকরণ এখানেই অনুশীলন করতে পারবেন।', en: 'Syllabus, questions and mock tests are published after review — you can practise the published material right here.' })}
            </p>
          </Card>
        </Reveal>
      </div>

      <Reveal>
        <Card>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {t({
              bn: 'এখানে "পাশ করবেন / চাকরি পাবেন" — এমন কোনো গ্যারান্টি দেওয়া হয় না। প্রস্তুতির উপকরণ দেওয়া হয়; ফল নির্ভর করে আপনার পড়াশোনা ও পরীক্ষার ওপর।',
              en: 'No "you will pass / you will get the job" guarantee is given here. Preparation material is provided; the result depends on your study and the exam.',
            })}
          </p>
          <div style={{ margin: '12px 0 0' }}>
            <JobNavButtons
              items={[{ to: '/jobs/common', bn: 'কমন প্রস্তুতি দেখুন', en: 'See common preparation' }]}
            />
          </div>
        </Card>
      </Reveal>
    </PageShell>
  );
}
