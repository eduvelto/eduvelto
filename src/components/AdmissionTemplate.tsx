// Eduvelto — NEW Admission unit page template (5 Dec 2026, owner order).
//
// A separate, modern, academic template for ALL /admissions/<unit>
// pages — light blue academic theme (ev-admission-theme in
// src/index.css), visually distinct from the Job pages (dark navy /
// slate, built separately). Header/footer brand chrome is untouched.
//
// The template KEEPS all current content (verified pattern sections,
// eligibility, key dates, sources) and adds:
//  1. Hero stat cards + 2nd-time / division-change badges.
//  2. Instant GPA eligibility checker (per-unit official GPA rule).
//  3. Subject icon cards with chapter counts + typical question counts.
//  4. Marks tables + approximate cut-mark cards (labelled আনুমানিক).
//  5. Three admission action buttons + 5-item accordion FAQ.
// The old "এখন যা করা যায়" card with JOB buttons is REMOVED — its
// links pointed at /jobs/... pages, which do not belong on an
// admission page.
//
// DATA RULE: every number comes from admissionUnitData.ts, where each
// field carries its source. A field with no verified data is simply
// not rendered, and the page keeps a field-level "not verified"
// notice for it. Nothing is invented.

import { useState } from 'react';
import { AlertBox, Card, Chip, LinkButton, StatCard } from './ui';
import { useLanguage } from '../i18n/LanguageContext';
import { bnDigits } from '../lib/jobAdmissionPrep';
import {
  checkGpaEligibility,
  type AdmissionGpaRule,
  type AdmissionSubjectExtra,
  type AdmissionUnitProfile,
} from '../lib/admissionUnitData';

/* ------------------------------------------------------------------ */
/* 1. Hero stat cards + badges                                         */
/* ------------------------------------------------------------------ */

export function AdmissionHero({ profile }: { profile: AdmissionUnitProfile | null }) {
  const { t } = useLanguage();
  if (!profile) return null;
  const stats: { valueBn: string; valueEn: string; labelBn: string; labelEn: string }[] = [];
  if (profile.seats !== undefined) {
    stats.push({
      valueBn: bnDigits(profile.seats.toLocaleString('en-US')),
      valueEn: profile.seats.toLocaleString('en-US'),
      labelBn: `মোট আসন${profile.seatsSession ? ` (${profile.seatsSession})` : ''}`,
      labelEn: `Total seats${profile.seatsSession ? ` (${profile.seatsSession})` : ''}`,
    });
  }
  if (profile.totalMarks !== undefined) {
    stats.push({
      valueBn: bnDigits(profile.totalMarks),
      valueEn: String(profile.totalMarks),
      labelBn: 'মোট নম্বর',
      labelEn: 'Total marks',
    });
  }
  if (profile.timeMinutes !== undefined) {
    stats.push({
      valueBn: `${bnDigits(profile.timeMinutes)} মিনিট`,
      valueEn: `${profile.timeMinutes} min`,
      labelBn: 'সময়',
      labelEn: 'Duration',
    });
  }
  if (profile.negativeMarking !== undefined) {
    stats.push({
      valueBn: profile.negativeMarking === null ? 'উল্লেখ নেই' : `−${bnDigits(profile.negativeMarking)}`,
      valueEn: profile.negativeMarking === null ? 'Not stated' : `−${profile.negativeMarking}`,
      labelBn: 'নেগেটিভ মার্ক',
      labelEn: 'Negative marking',
    });
  }
  return (
    <div style={{ marginTop: 16 }}>
      {stats.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 12,
          }}
        >
          {stats.map((s) => (
            <StatCard
              key={s.labelEn}
              value={t({ bn: s.valueBn, en: s.valueEn })}
              labelBn={s.labelBn}
              labelEn={s.labelEn}
              tone="blue"
            />
          ))}
        </div>
      ) : null}
      {profile.secondTime !== undefined || profile.divisionChange !== undefined ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {profile.secondTime !== undefined ? (
            <Chip tone={profile.secondTime ? 'blue' : 'outline'}>
              {t({
                bn: `২য় বার পরীক্ষা (2nd Time): ${profile.secondTime ? 'আছে' : 'নেই'}`,
                en: `2nd Time: ${profile.secondTime ? 'Allowed' : 'Not allowed'}`,
              })}
            </Chip>
          ) : null}
          {profile.divisionChange !== undefined ? (
            <Chip tone={profile.divisionChange ? 'blue' : 'outline'}>
              {t({
                bn: `বিভাগ পরিবর্তন: ${profile.divisionChange ? 'আছে' : 'নেই'}`,
                en: `Division change: ${profile.divisionChange ? 'Allowed' : 'Not allowed'}`,
              })}
            </Chip>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Instant GPA eligibility checker                                  */
/* ------------------------------------------------------------------ */

export function GpaChecker({ rule }: { rule: AdmissionGpaRule }) {
  const { t } = useLanguage();
  const [ssc, setSsc] = useState('');
  const [hsc, setHsc] = useState('');
  const sscNum = ssc === '' ? NaN : Number(ssc);
  const hscNum = hsc === '' ? NaN : Number(hsc);
  const hasBoth = ssc !== '' && hsc !== '';
  const result = hasBoth ? checkGpaEligibility(rule, sscNum, hscNum) : null;
  const introBn = rule.formulaBn ?? rule.noteBn ?? '';
  const introEn = rule.formulaEn ?? rule.noteEn ?? '';
  return (
    <Card>
      <h3 style={{ margin: '0 0 4px', fontSize: 17 }}>
        {t({ bn: 'GPA যোগ্যতা চেকার', en: 'GPA eligibility checker' })}
      </h3>
      {introBn ? (
        <p style={{ margin: '0 0 12px', lineHeight: 1.7, color: 'var(--ink-soft)', fontSize: 14 }}>
          {t({ bn: introBn, en: introEn })}
          {rule.formulaBn && rule.noteBn ? ` ${t({ bn: rule.noteBn, en: rule.noteEn ?? '' })}` : ''}
        </p>
      ) : null}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <label style={{ display: 'block', flex: '1 1 160px' }}>
          <span style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
            {t({ bn: 'SSC GPA', en: 'SSC GPA' })}
          </span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            max={5}
            step="0.01"
            value={ssc}
            onChange={(e) => setSsc(e.target.value)}
            placeholder="5.00"
            aria-label={t({ bn: 'SSC GPA লিখুন', en: 'Enter SSC GPA' })}
            className="ev-input"
            style={{ width: '100%' }}
          />
        </label>
        <label style={{ display: 'block', flex: '1 1 160px' }}>
          <span style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
            {t({ bn: 'HSC GPA', en: 'HSC GPA' })}
          </span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            max={5}
            step="0.01"
            value={hsc}
            onChange={(e) => setHsc(e.target.value)}
            placeholder="5.00"
            aria-label={t({ bn: 'HSC GPA লিখুন', en: 'Enter HSC GPA' })}
            className="ev-input"
            style={{ width: '100%' }}
          />
        </label>
      </div>
      {result && !result.valid ? (
        <p style={{ margin: '12px 0 0', color: 'var(--danger, #b3261e)', lineHeight: 1.7 }}>
          {t({ bn: 'GPA ০ থেকে ৫-এর মধ্যে লিখুন।', en: 'Enter a GPA between 0 and 5.' })}
        </p>
      ) : null}
      {result && result.valid ? (
        <div style={{ marginTop: 12 }}>
          {result.eligible === true ? (
            <AlertBox tone="ok">
              {result.gpaMarks !== null && rule.maxGpaMarks !== undefined
                ? t({
                    bn: `আবেদন করতে পারবেন ✓ — GPA থেকে পাবেন ${bnDigits(result.gpaMarks)} নম্বর (সর্বোচ্চ ${bnDigits(rule.maxGpaMarks)})।`,
                    en: `You can apply ✓ — you earn ${result.gpaMarks} marks from GPA (max ${rule.maxGpaMarks}).`,
                  })
                : t({ bn: 'আবেদন করতে পারবেন ✓।', en: 'You can apply ✓.' })}
            </AlertBox>
          ) : result.eligible === false ? (
            <AlertBox tone="error">
              {t({
                bn: `এই GPA-তে আবেদন করা যাবে না — ${result.reasonsBn.join(' ')}`,
                en: `You cannot apply with this GPA — ${result.reasonsEn.join(' ')}`,
              })}
            </AlertBox>
          ) : (
            // No minimums in this rule (DU Kha/Ga — minima are
            // HSC-group-dependent): show the GPA marks only, no
            // verdict, and point at the circular.
            <AlertBox tone="info">
              {result.gpaMarks !== null && rule.maxGpaMarks !== undefined
                ? t({
                    bn: `GPA থেকে পাবেন ${bnDigits(result.gpaMarks)} নম্বর (সর্বোচ্চ ${bnDigits(rule.maxGpaMarks)})। এই ইউনিটের ন্যূনতম GPA যাচাই হয়নি — আবেদনের আগে অফিসিয়াল সার্কুলার দেখুন।`,
                    en: `You earn ${result.gpaMarks} marks from GPA (max ${rule.maxGpaMarks}). This unit's minimum GPA is not verified — see the official circular before applying.`,
                  })
                : t({
                    bn: 'এই ইউনিটের ন্যূনতম GPA যাচাই হয়নি — আবেদনের আগে অফিসিয়াল সার্কুলার দেখুন।',
                    en: 'This unit’s minimum GPA is not verified — see the official circular before applying.',
                  })}
            </AlertBox>
          )}
        </div>
      ) : null}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Subject icon cards + weightage                                   */
/* ------------------------------------------------------------------ */

export function SubjectCards({
  subjectsBn,
  subjectsEn,
  extras,
}: {
  subjectsBn: string[];
  subjectsEn: string[];
  extras?: Record<string, AdmissionSubjectExtra>;
}) {
  const { t } = useLanguage();
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 12,
      }}
    >
      {subjectsBn.map((s, i) => {
        const en = subjectsEn[i] ?? s;
        const extra = extras?.[en];
        return (
          <Card key={s} style={{ margin: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                aria-hidden="true"
                style={{
                  flex: '0 0 auto',
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: '#dbeafe',
                  color: '#0e4d64',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                {s.charAt(0)}
              </span>
              <span style={{ fontWeight: 700, lineHeight: 1.4 }}>{t({ bn: s, en })}</span>
            </div>
            <div style={{ marginTop: 10, lineHeight: 1.8, fontSize: 14, color: 'var(--ink-soft)' }}>
              {extra?.chapters !== undefined ? (
                <div>
                  {t({ bn: `অধ্যায়: ${bnDigits(extra.chapters)}টি`, en: `Chapters: ${extra.chapters}` })}
                </div>
              ) : null}
              {extra?.typicalQuestions !== undefined ? (
                <div>
                  {t({
                    bn: `সাধারণত প্রশ্ন আসে: ${bnDigits(extra.typicalQuestions)}টি`,
                    en: `Usually asked: ${extra.typicalQuestions} questions`,
                  })}
                </div>
              ) : null}
              {extra?.noteBn ? (
                <div>{t({ bn: extra.noteBn, en: extra.noteEn ?? '' })}</div>
              ) : null}
              {extra?.chapters === undefined &&
              extra?.typicalQuestions === undefined &&
              !extra?.noteBn ? (
                <div>{t({ bn: 'অধ্যায় ও প্রশ্ন সংখ্যা যাচাই হয়নি।', en: 'Chapter and question counts are not verified yet.' })}</div>
              ) : null}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Marks tables + approximate cut-mark cards                        */
/* ------------------------------------------------------------------ */

export function MarksTables({ profile }: { profile: AdmissionUnitProfile }) {
  const { t } = useLanguage();
  const hasMcq = profile.mcqMarks && profile.mcqMarks.length > 0;
  const hasWritten = profile.writtenMarks && profile.writtenMarks.length > 0;
  const hasCut = profile.cutMarks && profile.cutMarks.length > 0;
  if (!hasMcq && !hasWritten && !hasCut) return null;
  const renderTable = (rows: { bn: string; en: string; marks: number }[], total: number) => (
    <Card>
      <table style={{ width: '100%', borderCollapse: 'collapse', lineHeight: 1.8 }}>
        <tbody>
          {rows.map((m) => (
            <tr key={m.en} style={{ borderTop: '1px solid var(--hatch-widget-border)' }}>
              <td style={{ padding: '6px 0' }}>{t({ bn: m.bn, en: m.en })}</td>
              <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 700 }}>
                {t({ bn: bnDigits(m.marks), en: String(m.marks) })}
              </td>
            </tr>
          ))}
          <tr style={{ borderTop: '2px solid var(--hatch-widget-border)' }}>
            <td style={{ padding: '6px 0', fontWeight: 700 }}>{t({ bn: 'মোট', en: 'Total' })}</td>
            <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 700 }}>
              {t({ bn: bnDigits(total), en: String(total) })}
            </td>
          </tr>
        </tbody>
      </table>
    </Card>
  );
  return (
    <div>
      {hasMcq ? (
        <>
          <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
            {t({ bn: 'নম্বর-বণ্টন (MCQ)', en: 'Marks distribution (MCQ)' })}
          </h2>
          {renderTable(
            profile.mcqMarks!,
            profile.mcqMarks!.reduce((s, r) => s + r.marks, 0),
          )}
        </>
      ) : null}
      {hasWritten ? (
        <>
          <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
            {t({ bn: 'নম্বর-বণ্টন (লিখিত)', en: 'Marks distribution (written)' })}
          </h2>
          {renderTable(
            profile.writtenMarks!,
            profile.writtenMarks!.reduce((s, r) => s + r.marks, 0),
          )}
        </>
      ) : null}
      {hasCut ? (
        <>
          <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
            {t({ bn: 'বিগত বছরের কাট-মার্ক (আনুমানিক)', en: 'Cut-marks of past years (approximate)' })}
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: 12,
            }}
          >
            {profile.cutMarks!.map((c) => (
              <Card key={c.year} style={{ margin: 0, textAlign: 'center' }}>
                <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                  {t({ bn: `${bnDigits(c.year)} সাল`, en: `Year ${c.year}` })}
                </div>
                <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--heading)', margin: '4px 0' }}>
                  {t({ bn: bnDigits(c.value), en: String(c.value) })}
                  <span style={{ fontSize: 15, fontWeight: 600 }}>
                    {' '}
                    / {t({ bn: bnDigits(c.outOf), en: String(c.outOf) })}
                  </span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--amber, #b45309)' }}>
                  {t({ bn: 'আনুমানিক', en: 'Approximate' })}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 4, lineHeight: 1.6 }}>
                  {t({ bn: c.sourceBn, en: c.sourceEn })}
                </div>
              </Card>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Admission action buttons                                         */
/* ------------------------------------------------------------------ */

export function AdmissionActions({ profile }: { profile: AdmissionUnitProfile | null }) {
  const { t } = useLanguage();
  const bankHref = profile?.examFilter
    ? `/admissions/practice-drafts?exam=${encodeURIComponent(profile.examFilter)}`
    : '/admissions/practice-drafts';
  const mockHref = profile?.mockPath ?? '/mock-exam';
  return (
    <Card style={{ marginTop: 20 }}>
      <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
        {t({ bn: 'ভর্তি প্রস্তুতি শুরু করুন', en: 'Start admission preparation' })}
      </h2>
      <p style={{ margin: 0, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <LinkButton to={bankHref} variant="primary">
          {t({ bn: 'বিগত প্রশ্নব্যাংক', en: 'Past question bank' })}
        </LinkButton>
        <LinkButton to={mockHref} variant="accent">
          {t({ bn: 'লাইভ মডেল টেস্ট', en: 'Live model test' })}
        </LinkButton>
        <LinkButton to="/guides" variant="outline">
          {t({ bn: 'সাবজেক্ট চয়েস গাইড', en: 'Subject choice guide' })}
        </LinkButton>
      </p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* 6. FAQ accordion (5 items, generated from the verified profile)     */
/* ------------------------------------------------------------------ */

export interface FaqItem {
  qBn: string;
  qEn: string;
  aBn: string;
  aEn: string;
}

export function buildAdmissionFaq(
  profile: AdmissionUnitProfile | null,
  unitBn: string,
): FaqItem[] {
  const unverifiedBn = 'এখনো যাচাই হয়নি — অফিসিয়াল সার্কুলার দেখুন।';
  const unverifiedEn = 'Not verified yet — see the official circular.';
  const items: FaqItem[] = [];
  // 1. Eligibility (GPA).
  if (profile?.gpaRule) {
    const r = profile.gpaRule;
    const minsBn: string[] = [];
    const minsEn: string[] = [];
    if (r.minSsc !== undefined) {
      minsBn.push(`এসএসসি GPA ন্যূনতম ${bnDigits(r.minSsc)}`);
      minsEn.push(`SSC GPA at least ${r.minSsc}`);
    }
    if (r.minHsc !== undefined) {
      minsBn.push(`এইচএসসি GPA ন্যূনতম ${bnDigits(r.minHsc)}`);
      minsEn.push(`HSC GPA at least ${r.minHsc}`);
    }
    if (r.minTotal !== undefined) {
      minsBn.push(`মোট GPA ন্যূনতম ${bnDigits(r.minTotal)}`);
      minsEn.push(`total GPA at least ${r.minTotal}`);
    }
    const marksBn = r.formulaBn ? ` GPA থেকে নম্বর: ${r.formulaBn}।` : '';
    const marksEn = r.formulaEn ? ` GPA marks: ${r.formulaEn}.` : '';
    items.push({
      qBn: `${unitBn}-এ আবেদনের যোগ্যতা কী?`,
      qEn: `What is the eligibility to apply for ${unitBn}?`,
      aBn: `${minsBn.length > 0 ? `${minsBn.join(', ')}। ` : ''}${marksBn}${r.noteBn ? ` ${r.noteBn}` : ''}`,
      aEn: `${minsEn.length > 0 ? `Minimum: ${minsEn.join(', ')}. ` : ''}${marksEn}${r.noteEn ? ` ${r.noteEn}` : ''}`,
    });
  } else if (profile?.eligibilityNoteBn) {
    // Units with no GPA-marks formula (BUET): plain-text eligibility.
    items.push({
      qBn: `${unitBn}-এ আবেদনের যোগ্যতা কী?`,
      qEn: `What is the eligibility to apply for ${unitBn}?`,
      aBn: profile.eligibilityNoteBn,
      aEn: profile.eligibilityNoteEn ?? '',
    });
  } else {
    items.push({
      qBn: `${unitBn}-এ আবেদনের যোগ্যতা কী?`,
      qEn: `What is the eligibility to apply for ${unitBn}?`,
      aBn: unverifiedBn,
      aEn: unverifiedEn,
    });
  }
  // 2. Second time.
  items.push({
    qBn: 'দ্বিতীয়বার (2nd Time) পরীক্ষা দেওয়া যায়?',
    qEn: 'Can second-time candidates take this test?',
    aBn:
      profile?.secondTime === undefined
        ? unverifiedBn
        : profile.secondTime
          ? 'হ্যাঁ — দ্বিতীয়বার পরীক্ষা দেওয়া যায়।'
          : 'না — দ্বিতীয়বার পরীক্ষা দেওয়া যায় না।',
    aEn:
      profile?.secondTime === undefined
        ? unverifiedEn
        : profile.secondTime
          ? 'Yes — second-time candidates can take this test.'
          : 'No — second-time candidates cannot take this test.',
  });
  // 3. Negative marking.
  items.push({
    qBn: 'নেগেটিভ মার্ক আছে?',
    qEn: 'Is there negative marking?',
    aBn:
      profile?.negativeMarking === undefined
        ? (profile?.negativeMarkingNoteBn ?? unverifiedBn)
        : profile.negativeMarking === null
          ? 'বিজ্ঞপ্তিতে নেগেটিভ মার্কিংয়ের উল্লেখ নেই।'
          : `হ্যাঁ — ভুল উত্তরে ${bnDigits(profile.negativeMarking)} নম্বর কাটা যায়।`,
    aEn:
      profile?.negativeMarking === undefined
        ? (profile?.negativeMarkingNoteEn ?? unverifiedEn)
        : profile.negativeMarking === null
          ? 'The circular does not mention any negative marking.'
          : `Yes — ${profile.negativeMarking} mark is deducted per wrong answer.`,
  });
  // 4. Pass mark.
  items.push({
    qBn: 'পাস নম্বর কত?',
    qEn: 'What is the pass mark?',
    aBn:
      profile?.passMark !== undefined && profile.totalMarks !== undefined
        ? `পাস ${bnDigits(profile.passMark)}/${bnDigits(profile.totalMarks)}।`
        : profile?.passMark !== undefined
          ? `পাস ${bnDigits(profile.passMark)} নম্বর।`
          : unverifiedBn,
    aEn:
      profile?.passMark !== undefined && profile.totalMarks !== undefined
        ? `Pass ${profile.passMark}/${profile.totalMarks}.`
        : profile?.passMark !== undefined
          ? `Pass ${profile.passMark} marks.`
          : unverifiedEn,
  });
  // 5. Cut-mark.
  if (profile?.cutMarks && profile.cutMarks.length > 0) {
    const latest = profile.cutMarks[profile.cutMarks.length - 1];
    items.push({
      qBn: 'কাট-মার্ক কত ছিল?',
      qEn: 'What was the cut-mark?',
      aBn: `${bnDigits(latest.year)} সালে আনুমানিক কাট-মার্ক ছিল ${bnDigits(latest.value)}/${bnDigits(latest.outOf)} (${latest.sourceBn})।`,
      aEn: `The approximate cut-mark in ${latest.year} was ${latest.value}/${latest.outOf} (${latest.sourceEn}).`,
    });
  } else {
    items.push({
      qBn: 'কাট-মার্ক কত ছিল?',
      qEn: 'What was the cut-mark?',
      aBn: 'যাচাই করা কাট-মার্ক তথ্য এখনো নেই।',
      aEn: 'No verified cut-mark information yet.',
    });
  }
  return items;
}

export function AdmissionFaq({
  profile,
  unitBn,
}: {
  profile: AdmissionUnitProfile | null;
  unitBn: string;
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(0);
  const items = buildAdmissionFaq(profile, unitBn);
  return (
    <div style={{ marginTop: 20 }}>
      <h2 style={{ fontSize: 19, color: 'var(--heading)' }}>
        {t({ bn: 'সাধারণ প্রশ্নোত্তর', en: 'Frequently asked questions' })}
      </h2>
      {items.map((item, i) => (
        <div
          key={item.qEn}
          style={{
            border: '1px solid var(--hatch-widget-border)',
            borderRadius: 12,
            marginTop: 8,
            overflow: 'hidden',
          }}
        >
          <button
            type="button"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? -1 : i)}
            style={{
              width: '100%',
              textAlign: 'left',
              background: 'var(--surface, #fff)',
              border: 0,
              padding: '12px 14px',
              fontSize: 15,
              fontWeight: 700,
              color: 'var(--heading)',
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <span>{t({ bn: item.qBn, en: item.qEn })}</span>
            <span aria-hidden="true">{open === i ? '−' : '+'}</span>
          </button>
          {open === i ? (
            <div
              style={{
                padding: '0 14px 12px',
                lineHeight: 1.8,
                background: 'var(--surface, #fff)',
              }}
            >
              {t({ bn: item.aBn, en: item.aEn })}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Field-level "not verified" notice                                   */
/* ------------------------------------------------------------------ */

export function AdmissionUnverifiedNotice({ profile }: { profile: AdmissionUnitProfile | null }) {
  const { t } = useLanguage();
  if (!profile) {
    return (
      <AlertBox tone="info">
        {t({
          bn: 'এই ইউনিটের সিলেবাস, নম্বর-বণ্টন, সময় ও নেগেটিভ মার্কিং এখনো যাচাই হয়নি — অফিসিয়াল সার্কুলার দেখুন। নিচের বিষয়গুলো শুধু ইউনিটের বিষয়-তালিকা, প্রশ্ন বা নম্বর নয়।',
          en: 'This unit’s syllabus, mark distribution, timing and negative marking are not verified yet — see the official circular. The subjects below are only the unit’s subject list, not questions or marks.',
        })}
      </AlertBox>
    );
  }
  const missing: string[] = [];
  if (profile.seats === undefined) missing.push(t({ bn: 'মোট আসন', en: 'total seats' }));
  if (profile.secondTime === undefined) missing.push(t({ bn: '২য় বার পরীক্ষা', en: '2nd-time rule' }));
  if (profile.divisionChange === undefined) missing.push(t({ bn: 'বিভাগ পরিবর্তন', en: 'division-change rule' }));
  if (!profile.gpaRule) missing.push(t({ bn: 'GPA নিয়ম', en: 'GPA rule' }));
  if (!profile.cutMarks || profile.cutMarks.length === 0) missing.push(t({ bn: 'কাট-মার্ক', en: 'cut-marks' }));
  if (missing.length === 0) return null;
  return (
    <AlertBox tone="info">
      {t({
        bn: `এই ইউনিটের ${missing.join(', ')} এখনো যাচাই হয়নি — অফিসিয়াল সার্কুলার দেখুন।`,
        en: `The following are not verified yet for this unit: ${missing.join(', ')} — see the official circular.`,
      })}
    </AlertBox>
  );
}
