// Eduvelto — NEW job template (5 Dec 2026).
//
// Mirrors AdmissionTemplate.tsx for the /bn/job/... pages (JobHubPage
// home tab). Owner order 5 Dec 07:28: dark navy / slate corporate
// theme, KEEP all current content, add circular-status cards + a Job
// Age Calculator, 3-step prep tabs (Preli → Written → Viva), a Salary
// & Grade card, Question Trend bars, a Daily Job Digest box and an
// application document checklist.
//
// Data rules: every figure comes from JOB_UNIT_PROFILES
// (src/lib/jobUnitData.ts) with a source string. A missing figure
// renders "যাচাই হয়নি" — never an invented number. The Viva tab
// carries the honest note that no real viva stories exist in-repo yet.

import { useState } from 'react';
import { AlertBox, Card, Chip, ProgressBar } from './ui';
import { useLanguage } from '../i18n/LanguageContext';
import { bnDigits } from '../lib/jobAdmissionPrep';
import {
  JOB_UNIT_PROFILES,
  checkJobAge,
  type JobAgeRule,
  type JobProfile,
  type JobTrend,
} from '../lib/jobUnitData';
import { JobNavButtons } from './JobNavButtons';
import {
  JOB_VIVA_ITEMS,
  VIVA_CHECKLIST_KEY,
  VIVA_DOCUMENT_ITEMS,
  parseVivaChecklist,
  toggleVivaChecklistItem,
} from '../lib/jobVivaCareer';
import { newsSorted } from '../lib/news';

const NOT_VERIFIED_BN = 'যাচাই হয়নি';
const NOT_VERIFIED_EN = 'Not verified';

function JobCardHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <>
      <h3 className="ev-job-card-title">{title}</h3>
      {subtitle ? <p className="ev-job-card-subtitle">{subtitle}</p> : null}
    </>
  );
}

function SourceLine({ bn, en }: { bn: string; en: string }) {
  const { lang } = useLanguage();
  return (
    <p className="ev-source-line">
      {lang === 'bn' ? `সূত্র: ${bn}` : `Source: ${en}`}
    </p>
  );
}

function NotVerifiedNote({ bn, en }: { bn: string; en: string }) {
  const { lang } = useLanguage();
  return (
    <AlertBox tone="info">
      <strong>{lang === 'bn' ? NOT_VERIFIED_BN : NOT_VERIFIED_EN}</strong> —{' '}
      {lang === 'bn' ? bn : en}
    </AlertBox>
  );
}

/** Circular status card — posts, fee, deadline, exam date. */
export function JobCircularCard({ profile }: { profile: JobProfile }) {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const rows: Array<{ labelBn: string; labelEn: string; valueBn?: string; valueEn?: string }> = [
    { labelBn: 'পদসংখ্যা', labelEn: 'Posts', valueBn: profile.postsBn, valueEn: profile.postsEn },
    { labelBn: 'আবেদন ফি', labelEn: 'Application fee', valueBn: profile.feeBn, valueEn: profile.feeEn },
    { labelBn: 'শেষ তারিখ', labelEn: 'Deadline', valueBn: profile.deadlineBn, valueEn: profile.deadlineEn },
    { labelBn: 'পরীক্ষা', labelEn: 'Exam', valueBn: profile.examDateBn, valueEn: profile.examDateEn },
  ];
  return (
    <Card>
      <JobCardHeading
        title={bn ? profile.circularBn : profile.circularEn}
        subtitle={bn ? profile.statusBn : profile.statusEn}
      />
      <div className="ev-job-circular-rows">
        {rows.map((row) => (
          <div key={row.labelEn} className="ev-job-circular-row">
            <span className="ev-job-circular-label">{bn ? row.labelBn : row.labelEn}</span>
            <span className="ev-job-circular-value">
              {bn ? (row.valueBn ?? NOT_VERIFIED_BN) : (row.valueEn ?? NOT_VERIFIED_EN)}
            </span>
          </div>
        ))}
      </div>
      {profile.postsNoteBn ? (
        <p className="ev-job-note">{bn ? profile.postsNoteBn : profile.postsNoteEn}</p>
      ) : null}
      <SourceLine bn={profile.circularSourceBn} en={profile.circularSourceEn} />
    </Card>
  );
}

function formatAge(years: number, months: number, bn: boolean): string {
  const y = bn ? bnDigits(years) : String(years);
  const m = bn ? bnDigits(months) : String(months);
  return bn ? `${y} বছর ${m} মাস` : `${y} years ${m} months`;
}

/** Mini Job Age Calculator — birth date → eligible or not. */
export function JobAgeCalculator({ rule }: { rule: JobAgeRule | undefined }) {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [birth, setBirth] = useState('');
  const [result, setResult] = useState<ReturnType<typeof checkJobAge> | 'invalid' | null>(null);

  if (!rule) {
    return (
      <Card>
        <JobCardHeading title={bn ? 'চাকরির বয়স যাচাই' : 'Job Age Calculator'} />
        <NotVerifiedNote
          bn="এই পরীক্ষার বয়সসীমা এখনো যাচাই হয়নি — নিজের পদের বিজ্ঞপ্তি দেখুন।"
          en="This exam's age limit is not verified yet — see your post's circular."
        />
      </Card>
    );
  }

  const min = bn ? bnDigits(rule.minAge) : String(rule.minAge);
  const max = bn ? bnDigits(rule.maxAge) : String(rule.maxAge);
  const check = () => {
    if (!birth) {
      setResult('invalid');
      return;
    }
    const parsed = new Date(`${birth}T00:00:00`);
    const checked = checkJobAge(rule, parsed, new Date());
    setResult(checked ?? 'invalid');
  };

  return (
    <Card>
      <JobCardHeading
        title={bn ? 'চাকরির বয়স যাচাই' : 'Job Age Calculator'}
        subtitle={bn ? `বয়সসীমা ${min}–${max} বছর` : `Age limit ${min}–${max} years`}
      />
      <div className="ev-job-age-form">
        <label htmlFor="ev-job-birth-date" className="ev-job-age-label">
          {bn ? 'আপনার জন্মতারিখ' : 'Your date of birth'}
        </label>
        <input
          id="ev-job-birth-date"
          type="date"
          value={birth}
          onChange={(event) => setBirth(event.target.value)}
          className="ev-job-age-input"
        />
        <button type="button" className="ev-job-age-button" onClick={check}>
          {bn ? 'যাচাই করুন' : 'Check'}
        </button>
      </div>
      {result === 'invalid' ? (
        <AlertBox tone="error">
          <strong>{bn ? 'সঠিক জন্মতারিখ দিন' : 'Enter a valid date of birth'}</strong> —{' '}
          {bn ? 'জন্মতারিখ না দিলে বয়স যাচাই করা যায় না।' : 'Age cannot be checked without a date of birth.'}
        </AlertBox>
      ) : null}
      {result && result !== 'invalid' ? (
        <AlertBox tone={result.verdict === 'eligible' ? 'ok' : 'error'}>
          <strong>
            {bn
              ? `আপনার বয়স ${formatAge(result.years, result.months, true)}`
              : `Your age is ${formatAge(result.years, result.months, false)}`}
          </strong>{' '}
          —{' '}
          {result.verdict === 'eligible'
            ? bn
              ? `এই পরীক্ষার বয়সসীমা ${min}–${max} বছর — আপনি আবেদন করতে পারবেন।`
              : `This exam's age limit is ${min}–${max} years — you can apply.`
            : result.verdict === 'too-young'
              ? bn
                ? `এখনো বয়স হয়নি — ${min} বছর হলে আবেদন করতে পারবেন।`
                : `You are not old enough yet — you can apply when you turn ${min}.`
              : bn
                ? `বয়সসীমা পেরিয়ে গেছে — এই পরীক্ষায় আর আবেদন করা যাবে না।`
                : 'You are past the age limit — you can no longer apply for this exam.'}
        </AlertBox>
      ) : null}
      {rule.asOfBn ? <p className="ev-job-note">{bn ? rule.asOfBn : rule.asOfEn}</p> : null}
      {rule.noteBn ? <p className="ev-job-note">{bn ? rule.noteBn : rule.noteEn}</p> : null}
      <SourceLine bn={rule.sourceBn} en={rule.sourceEn} />
      <p className="ev-job-note">
        {bn
          ? 'এটি সাধারণ বয়সসীমার যাচাই — আসল আবেদনের আগে নিজের পদের বিজ্ঞপ্তির কাট-অফ তারিখ দেখে নিন।'
          : 'This checks the general age window — check your post’s circular cut-off date before a real application.'}
      </p>
    </Card>
  );
}

/** 3-step prep tabs: Preli → Written → Viva. */
export function JobPrepTabs({ profile }: { profile: JobProfile }) {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [tab, setTab] = useState<'preli' | 'written' | 'viva'>('preli');
  const prep = profile.prep;
  const tabs = [
    { id: 'preli' as const, bn: 'প্রিলি', en: 'Preliminary' },
    { id: 'written' as const, bn: 'লিখিত', en: 'Written' },
    { id: 'viva' as const, bn: 'ভাইভা', en: 'Viva' },
  ];
  const bullets =
    tab === 'preli'
      ? (bn ? prep?.preliBn : prep?.preliEn)
      : tab === 'written'
        ? (bn ? prep?.writtenBn : prep?.writtenEn)
        : (bn ? prep?.vivaBn : prep?.vivaEn);
  return (
    <Card>
      <JobCardHeading title={bn ? 'প্রস্তুতির ৩ ধাপ' : 'Preparation in 3 steps'} />
      <div className="ev-job-tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={tab === t.id ? 'ev-job-tab ev-job-tab-active' : 'ev-job-tab'}
            onClick={() => setTab(t.id)}
          >
            {bn ? t.bn : t.en}
          </button>
        ))}
      </div>
      {!prep ? (
        <NotVerifiedNote
          bn="এই পরীক্ষার প্রস্তুতির ধরন এখনো যাচাই হয়নি — নিজের পদের বিজ্ঞপ্তি ও সিলেবাস দেখুন।"
          en="This exam's preparation pattern is not verified yet — see your post's circular and syllabus."
        />
      ) : (
        <ul className="ev-job-prep-list">
          {(bullets ?? []).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      {tab === 'viva' && prep?.vivaNoteBn ? (
        <AlertBox tone="info">
          <strong>{bn ? 'ভাইভার নম্বর সম্পর্কে' : 'About the viva marks'}</strong> —{' '}
          {bn ? prep.vivaNoteBn : prep.vivaNoteEn}
        </AlertBox>
      ) : null}
      {tab === 'viva' ? (
        <>
          <AlertBox tone="info">
            <strong>{bn ? 'বাস্তব ভাইভা গল্প' : 'Real viva stories'}</strong> —{' '}
            {bn
              ? 'বাস্তব ভাইভা অভিজ্ঞতা এখনো সংগ্রহ হয়নি — এখানে নির্দেশনা আছে, প্রার্থীদের বাস্তব গল্প নেই।'
              : 'No real viva experiences have been collected yet — there is guidance here, but no real candidate stories.'}
          </AlertBox>
          <div className="ev-job-note">
            <JobNavButtons
              items={JOB_VIVA_ITEMS.map((item) => ({
                to: `/jobs/viva#${item.slug}`,
                bn: item.titleBn,
                en: item.titleEn,
              }))}
            />
          </div>
        </>
      ) : null}
      {tab === 'preli' ? (
        <div className="ev-job-note">
          <JobNavButtons
            items={[
              {
                to: '/jobs/common',
                bn: 'সাধারণ বিষয়গুলো দেখুন',
                en: 'See the common subjects',
              },
            ]}
          />
        </div>
      ) : null}
    </Card>
  );
}

/** Salary & Grade card — National Pay Scale grade, basic, allowances, promotion steps. */
export function JobSalaryCard({ profile }: { profile: JobProfile }) {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const salary = profile.salary;
  if (!salary) {
    return (
      <Card>
        <JobCardHeading title={bn ? 'বেতন ও গ্রেড' : 'Salary & Grade'} />
        <NotVerifiedNote
          bn="এই পরীক্ষার বেতন ও গ্রেড এখনো যাচাই হয়নি — নিজের পদের বিজ্ঞপ্তি দেখুন।"
          en="This exam's salary and grade are not verified yet — see your post's circular."
        />
      </Card>
    );
  }
  const money = (n: number) => (bn ? `৳${bnDigits(n.toLocaleString('en-US'))}` : `৳${n.toLocaleString('en-US')}`);
  const gradeLabel = (g: number) => (bn ? `${bnDigits(g)}তম গ্রেড` : `Grade ${g}`);
  return (
    <Card>
      <JobCardHeading title={bn ? 'বেতন ও গ্রেড' : 'Salary & Grade'} />
      <div className="ev-job-salary-rows">
        {salary.rows.map((row) => (
          <div key={row.postEn} className="ev-job-salary-row">
            <div className="ev-job-salary-post">
              <strong>{bn ? row.postBn : row.postEn}</strong>
              <Chip tone="navy">{gradeLabel(row.grade)}</Chip>
            </div>
            <div className="ev-job-salary-pay">
              <span>
                {bn ? 'মূল বেতন (২০১৫ স্কেল): ' : 'Basic pay (2015 scale): '}
                <strong>{money(row.basic2015)}</strong>
                {row.maxBasic2015 ? ` – ${money(row.maxBasic2015)}` : ''}
              </span>
              {row.basic2026 ? (
                <span>
                  {bn ? '৯ম পে-স্কেল ২০২৬ (পর্যায়ক্রমে): ' : '9th pay scale 2026 (phased): '}
                  <strong>{money(row.basic2026)}</strong>
                  {row.maxBasic2026 ? ` – ${money(row.maxBasic2026)}` : ''}
                </span>
              ) : null}
            </div>
          </div>
        ))}
      </div>
      <p className="ev-job-note">
        <strong>{bn ? 'ভাতা (আনুমানিক): ' : 'Allowances (approximate): '}</strong>
        {bn ? salary.allowancesBn : salary.allowancesEn}
      </p>
      <p className="ev-job-note">
        <strong>{bn ? 'পদোন্নতির ধাপ: ' : 'Promotion steps: '}</strong>
        {(bn ? salary.promotionBn : salary.promotionEn).join(' · ')}
      </p>
      {salary.noteBn ? <p className="ev-job-note">{bn ? salary.noteBn : salary.noteEn}</p> : null}
      <SourceLine bn={salary.sourceBn} en={salary.sourceEn} />
    </Card>
  );
}

function TrendRows({ trend }: { trend: JobTrend }) {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const years = trend.years ?? [];
  return (
    <div className="ev-job-trend-rows">
      {trend.rows.map((row) => {
        const values = row.values;
        const avg = values.reduce((s, v) => s + v, 0) / values.length;
        const pct = Math.round((avg / trend.scale) * 100);
        return (
          <div key={row.subjectEn} className="ev-job-trend-row">
            <div className="ev-job-trend-head">
              <span>{bn ? row.subjectBn : row.subjectEn}</span>
              <span className="ev-job-trend-value">
                {trend.kind === 'yearly'
                  ? values.map((v) => (bn ? bnDigits(v) : String(v))).join(' · ')
                  : bn
                    ? `${bnDigits(values[0])} নম্বর`
                    : `${values[0]} marks`}
              </span>
            </div>
            <ProgressBar value={pct} tone="blue" />
            {trend.kind === 'yearly' ? (
              <div className="ev-job-trend-years">
                {years.map((year, i) => (
                  <span key={year}>
                    {year}: {bn ? bnDigits(values[i]) : values[i]}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/** Question Trend progress bars — marks per subject over recent years (BCS), or the current pattern split. */
export function JobTrendBars({ profile }: { profile: JobProfile }) {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const trend = profile.trend;
  if (!trend) {
    return (
      <Card>
        <JobCardHeading title={bn ? 'প্রশ্নের প্রবণতা' : 'Question Trend'} />
        <NotVerifiedNote
          bn="এই পরীক্ষার বছরভিত্তিক প্রশ্নের গণনা যাচাই হয়নি — নিজের পদের বিজ্ঞপ্তি ও সিলেবাস দেখুন।"
          en="Year-wise question counts for this exam are not verified — see your post's circular and syllabus."
        />
      </Card>
    );
  }
  return (
    <Card>
      <JobCardHeading
        title={bn ? 'প্রশ্নের প্রবণতা' : 'Question Trend'}
        subtitle={bn ? trend.titleBn : trend.titleEn}
      />
      <TrendRows trend={trend} />
      {trend.caveatBn ? <p className="ev-job-note">{bn ? trend.caveatBn : trend.caveatEn}</p> : null}
      <SourceLine bn={trend.sourceBn} en={trend.sourceEn} />
    </Card>
  );
}

/** Daily Job Digest — the 3 most recent verified news items (Eduvelto's own news). */
export function JobDailyDigest() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const items = newsSorted().slice(0, 3);
  return (
    <Card>
      <JobCardHeading
        title={bn ? 'আজকের ৩টি সাম্প্রতিক সাধারণ জ্ঞান' : 'Today’s 3 recent general knowledge items'}
        subtitle={
          bn
            ? 'Eduvelto সংবাদের যাচাইকৃত খবর থেকে — তারিখসহ'
            : 'From Eduvelto News’ verified stories — with dates'
        }
      />
      <JobNavButtons
        items={items.map((item) => ({
          to: `/news/${item.slug}`,
          bn: item.headlineBn,
          en: item.headlineEn,
          metaBn: `${bnDigits(item.date)} · ${item.sourceNameBn}`,
          metaEn: `${item.date} · ${item.sourceNameEn}`,
        }))}
      />
      <div className="ev-job-note">
        <JobNavButtons
          items={[
            { to: '/news', bn: 'সব সংবাদ দেখুন', en: 'See all news' },
          ]}
        />
      </div>
    </Card>
  );
}

function readChecklist(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    return parseVivaChecklist(window.localStorage.getItem(VIVA_CHECKLIST_KEY));
  } catch {
    return [];
  }
}

/** Application document checklist — ticks persist on this device. */
export function JobDocumentChecklist() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [checked, setChecked] = useState<string[]>(() => readChecklist());
  const toggle = (id: string) => {
    const next = toggleVivaChecklistItem(checked, id);
    setChecked(next);
    try {
      window.localStorage.setItem(VIVA_CHECKLIST_KEY, JSON.stringify(next));
    } catch {
      // Storage unavailable — the ticks just don't persist.
    }
  };
  return (
    <Card>
      <JobCardHeading
        title={bn ? 'আবেদনের কাগজপত্রের চেকলিস্ট' : 'Application document checklist'}
        subtitle={bn ? 'ভাইভার আগে এগুলো প্রস্তুত রাখুন' : 'Keep these ready before the viva'}
      />
      <ul className="ev-job-checklist">
        {VIVA_DOCUMENT_ITEMS.map((item) => (
          <li key={item.id}>
            <label className="ev-job-checklist-label">
              <input
                type="checkbox"
                checked={checked.includes(item.id)}
                onChange={() => toggle(item.id)}
              />
              <span>{item.bn}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="ev-job-note">
        {bn
          ? 'চূড়ান্ত তালিকা নিজের পদের বিজ্ঞপ্তি অনুযায়ী যাচাই করুন — বিজ্ঞপ্তিতে চাওয়া কাগজই আসল।'
          : 'Verify the final list against your post’s circular — what the circular asks for is what counts.'}
      </p>
    </Card>
  );
}

/** Full job template — all sections for one exam hub page. */
export function JobTemplate({
  slug,
  examBn,
  examEn,
}: {
  slug: string;
  examBn: string;
  examEn: string;
}) {
  const profile = JOB_UNIT_PROFILES[slug];
  if (!profile) {
    return (
      <div className="ev-job-template">
        <NotVerifiedNote
          bn={`"${examBn}" পরীক্ষার যাচাইকৃত তথ্য এখনো সংগ্রহ হয়নি — বিজ্ঞপ্তি ও সিলেবাস দেখে প্রস্তুতি নিন।`}
          en={`Verified information for "${examEn}" has not been collected yet — prepare from the circular and syllabus.`}
        />
        <JobDailyDigest />
        <JobDocumentChecklist />
      </div>
    );
  }
  return (
    <div className="ev-job-template">
      <JobCircularCard profile={profile} />
      <JobAgeCalculator rule={profile.age} />
      <JobPrepTabs profile={profile} />
      <JobSalaryCard profile={profile} />
      <JobTrendBars profile={profile} />
      <JobDailyDigest />
      <JobDocumentChecklist />
    </div>
  );
}
