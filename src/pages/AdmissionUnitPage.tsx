// Eduvelto — Admission unit page (owner order 28 Nov 2026, 10:23).
//
// /admissions/<institution>/<unit> — structure only, EXCEPT Nursing and
// DU Ka: the BNMC pattern is VERIFIED against the official 2025-26
// circular (7 Jan 2026; see src/lib/nursingAdmission.ts), so the nursing
// unit pages show the real marks table, timing, pass mark, eligibility,
// merit formula and key dates; the DU Ka pattern is VERIFIED against the
// official DU Science Unit circular 2025-26 (see DuKaPatternSection below
// and the DU bank SHOW-DOC), so the DU Ka page shows the real marks
// table, timing and pass mark. Every other unit's pattern is still
// unverified — those pages say so plainly and show subjects only.
// (National University keeps its own verified hub and has no page here.)

import { Link, useParams } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { AlertBox, Card, Chip, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { admissionUnitByRoute } from '../lib/jobAdmissionPrep';
import {
  NURSING_EXAM,
  NURSING_SOURCES,
  nursingCourseBySlug,
  nursingMockPlan,
  nursingOfficialMarks,
} from '../lib/nursingAdmission';

function NursingPatternSection({ courseSlug }: { courseSlug: string }) {
  const { t } = useLanguage();
  const course = nursingCourseBySlug(courseSlug);
  const mock = nursingMockPlan(courseSlug);
  if (!course || !mock) return null;
  const marks = nursingOfficialMarks(course);
  return (
    <div>
      <AlertBox tone="ok">
        {t({
          bn: 'ধরন যাচাইকৃত ✓ — BNMC নার্সিং ও মিডওয়াইফারি ভর্তি বিজ্ঞপ্তি ২০২৫-২৬ (৭ জানুয়ারি ২০২৬) অনুযায়ী। নিচের সব তথ্য ওই সার্কুলার থেকে নেওয়া।',
          en: 'Pattern verified ✓ — per the BNMC Nursing & Midwifery Admission Circular 2025-26 (7 Jan 2026). All information below comes from that circular.',
        })}
      </AlertBox>

      <p style={{ marginTop: 12, lineHeight: 1.8, color: 'var(--ink-soft)', fontSize: 14 }}>
        {t({ bn: NURSING_EXAM.cycleNoteBn, en: NURSING_EXAM.cycleNoteEn })}
      </p>

      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
        {t({ bn: 'পরীক্ষার ধরন', en: 'Exam pattern' })}
      </h2>
      <Card>
        <p style={{ margin: '0 0 8px', lineHeight: 1.8 }}>
          {t({
            bn: `১০০টি MCQ, মোট ১০০ নম্বর, সময় ৭৫ মিনিট (সকাল ১০:০০ – ১১:১৫)। পাশ নম্বর ৪০। ${NURSING_EXAM.negativeMarkingNoteBn}।`,
            en: '100 MCQs, 100 marks in total, 75 minutes (10:00 – 11:15 AM). Pass mark 40. Negative marking: not stated in the circular.',
          })}
        </p>
        <p style={{ margin: '0 0 8px', lineHeight: 1.8 }}>
          {t({
            bn: 'মেধাতালিকা ১৫০ নম্বরে: এসএসসি জিপিএ × ৫ (সর্বোচ্চ ২৫) + এইচএসসি জিপিএ × ৫ (সর্বোচ্চ ২৫) + MCQ পরীক্ষা (১০০)।',
            en: 'Merit list out of 150: SSC GPA × 5 (max 25) + HSC GPA × 5 (max 25) + MCQ exam (100).',
          })}
        </p>
        <p style={{ margin: 0, lineHeight: 1.8 }}>
          {t({
            bn: `সরকারি প্রতিষ্ঠানে সর্বোচ্চ ১৫% আসন পুরুষ প্রার্থীদের জন্য (বেসরকারিতে ২০%)। আবেদন ফি: বিএসসি ৳৭০০, ডিপ্লোমা ৳৫০০।`,
            en: 'At most 15% of government seats are for male candidates (20% in private institutions). Application fee: BSc ৳700, Diploma ৳500.',
          })}
        </p>
      </Card>

      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
        {t({ bn: 'নম্বর-বণ্টন', en: 'Marks distribution' })}
      </h2>
      <Card>
        <table style={{ width: '100%', borderCollapse: 'collapse', lineHeight: 1.8 }}>
          <tbody>
            {marks.map((m) => (
              <tr key={m.en} style={{ borderTop: '1px solid var(--hatch-widget-border)' }}>
                <td style={{ padding: '6px 0' }}>{t({ bn: m.bn, en: m.en })}</td>
                <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 700 }}>{m.marks}</td>
              </tr>
            ))}
            <tr style={{ borderTop: '2px solid var(--hatch-widget-border)' }}>
              <td style={{ padding: '6px 0', fontWeight: 700 }}>{t({ bn: 'মোট', en: 'Total' })}</td>
              <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 700 }}>১০০</td>
            </tr>
          </tbody>
        </table>
      </Card>

      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
        {t({ bn: 'আবেদনের যোগ্যতা', en: 'Eligibility' })}
      </h2>
      <Card>
        <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 2 }}>
          {course.eligibilityBn.map((e, i) => (
            <li key={e}>{t({ bn: e, en: course.eligibilityEn[i] })}</li>
          ))}
          {course.femaleOnlyNoteBn ? <li>{t({ bn: course.femaleOnlyNoteBn, en: 'Only female candidates can apply for the Diploma in Midwifery course.' })}</li> : null}
        </ul>
      </Card>

      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
        {t({ bn: 'গুরুত্বপূর্ণ তারিখ (২০২৫-২৬ শিক্ষাবর্ষ)', en: 'Key dates (2025-26 session)' })}
      </h2>
      <Card>
        <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 2 }}>
          <li>{t({ bn: 'অনলাইন আবেদন: ১২ – ৩১ জানুয়ারি ২০২৬', en: 'Online application: 12 – 31 January 2026' })}</li>
          <li>{t({ bn: 'ফি জমার শেষ তারিখ: ১ ফেব্রুয়ারি ২০২৬', en: 'Fee payment deadline: 1 February 2026' })}</li>
          <li>{t({ bn: 'প্রবেশপত্র: ২২ – ২৪ ফেব্রুয়ারি ২০২৬', en: 'Admit card: 22 – 24 February 2026' })}</li>
          <li>{t({ bn: 'ভর্তি পরীক্ষা: ২৭ ফেব্রুয়ারি ২০২৬, সকাল ১০:০০ – ১১:১৫', en: 'Admission test: 27 February 2026, 10:00 – 11:15 AM' })}</li>
        </ul>
      </Card>

      <Card style={{ marginTop: 20 }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
          {t({ bn: 'অনুশীলন শুরু করুন', en: 'Start practising' })}
        </h2>
        <p style={{ margin: '0 0 10px', lineHeight: 1.8 }}>
          {t({
            bn: `অনুশীলন মক (${mock.questionCount} প্রশ্ন, ${mock.timeMinutes} মিনিট, অফিসিয়াল অনুপাতে) — পূর্ণ ১০০ প্রশ্নের অফিসিয়াল মক ব্যাংক পূর্ণ হলে আসবে।`,
            en: `Practice mock (${mock.questionCount} questions, ${mock.timeMinutes} minutes, in the official proportions) — the full 100-question official mock will come once the bank is complete.`,
          })}
        </p>
        <p style={{ margin: 0, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <LinkButton to={`/admissions/nursing/mock?course=${course.slug}`} variant="primary">
            {t({ bn: 'অনুশীলন মক দিন →', en: 'Take the practice mock →' })}
          </LinkButton>
          <LinkButton to="/admissions/practice-drafts?exam=Nursing" variant="accent">
            {t({ bn: 'অনুশীলন প্রশ্ন (খসড়া) →', en: 'Practice questions (drafts) →' })}
          </LinkButton>
        </p>
      </Card>

      <p style={{ marginTop: 20, fontSize: 13, lineHeight: 1.8, color: 'var(--ink-soft)' }}>
        {t({
          bn: 'সূত্র: বাংলাদেশ নার্সিং ও মিডওয়াইফারি কাউন্সিল (BNMC) ও নার্সিং ও মিডওয়াইফারি অধিদপ্তর (DGNM) — ',
          en: 'Sources: Bangladesh Nursing & Midwifery Council (BNMC) and Directorate General of Nursing & Midwifery (DGNM) — ',
        })}
        <a href={NURSING_SOURCES.bnmc} target="_blank" rel="noreferrer">bnmc.gov.bd</a>
        {' · '}
        <a href={NURSING_SOURCES.dgnm} target="_blank" rel="noreferrer">dgnm.gov.bd</a>
        {' · '}
        <a href={NURSING_SOURCES.apply} target="_blank" rel="noreferrer">bnmc.teletalk.com.bd</a>
      </p>
    </div>
  );
}

const DU_KA_MCQ_MARKS: { bn: string; en: string; marksBn: string; marksEn: string }[] = [
  { bn: 'পদার্থবিজ্ঞান (আবশ্যিক)', en: 'Physics (compulsory)', marksBn: '১৫', marksEn: '15' },
  { bn: 'রসায়ন (আবশ্যিক)', en: 'Chemistry (compulsory)', marksBn: '১৫', marksEn: '15' },
  { bn: 'উচ্চতর গণিত', en: 'Higher Mathematics', marksBn: '১৫', marksEn: '15' },
  { bn: 'জীববিজ্ঞান', en: 'Biology', marksBn: '১৫', marksEn: '15' },
];

const DU_KA_WRITTEN_MARKS: { bn: string; en: string; marksBn: string; marksEn: string }[] = [
  { bn: 'পদার্থবিজ্ঞান', en: 'Physics', marksBn: '১০', marksEn: '10' },
  { bn: 'রসায়ন', en: 'Chemistry', marksBn: '১০', marksEn: '10' },
  { bn: 'গণিত', en: 'Mathematics', marksBn: '১০', marksEn: '10' },
  { bn: 'জীববিজ্ঞান / বাংলা / ইংরেজি', en: 'Biology / Bangla / English', marksBn: '১০', marksEn: '10' },
];

function DuKaPatternSection() {
  const { t } = useLanguage();
  return (
    <div>
      <AlertBox tone="ok">
        {t({
          bn: 'ধরন যাচাইকৃত ✓ — ঢাকা বিশ্ববিদ্যালয় বিজ্ঞান ইউনিট (ক ইউনিট) ভর্তি পরীক্ষা ২০২৫–২৬ অনুযায়ী। নিচের সব তথ্য ওই সার্কুলার থেকে নেওয়া।',
          en: 'Pattern verified ✓ — per the University of Dhaka Science Unit (Ka Unit) admission test 2025–26. All information below comes from that circular.',
        })}
      </AlertBox>

      <p style={{ marginTop: 12, lineHeight: 1.8, color: 'var(--ink-soft)', fontSize: 14 }}>
        {t({
          bn: '২০২৬–২৭ শিক্ষাবর্ষেও ধরন একই আছে (বিজ্ঞান ইউনিট পরীক্ষা ১২ ডিসেম্বর ২০২৬)।',
          en: 'The pattern is unchanged for the 2026–27 session (Science Unit test 12 December 2026).',
        })}
      </p>

      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
        {t({ bn: 'পরীক্ষার ধরন', en: 'Exam pattern' })}
      </h2>
      <Card>
        <p style={{ margin: '0 0 8px', lineHeight: 1.8 }}>
          {t({
            bn: 'মোট ১০০ নম্বর, সময় ৯০ মিনিট — MCQ ৬০ নম্বর (৪৫ মিনিট) + লিখিত ৪০ নম্বর (৪৫ মিনিট)। MCQ: ৬০টি প্রশ্ন × ১ নম্বর, ভুল উত্তরে ০.২৫ নম্বর কাটা যায়।',
            en: '100 marks in total, 90 minutes — MCQ 60 marks (45 minutes) + written 40 marks (45 minutes). MCQ: 60 questions × 1 mark, 0.25 deducted per wrong answer.',
          })}
        </p>
        <p style={{ margin: 0, lineHeight: 1.8 }}>
          {t({
            bn: 'পাস ৪০/১০০ (MCQ + লিখিত মিলিয়ে)। চূড়ান্ত মূল্যায়ন ১২০ নম্বরে — ভর্তি পরীক্ষা ১০০ + GPA ২০।',
            en: 'Pass 40/100 (MCQ + written combined). Final evaluation is out of 120 — admission test 100 + GPA 20.',
          })}
        </p>
      </Card>

      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
        {t({ bn: 'নম্বর-বণ্টন (MCQ)', en: 'Marks distribution (MCQ)' })}
      </h2>
      <Card>
        <p style={{ margin: '0 0 8px', lineHeight: 1.8 }}>
          {t({
            bn: 'যেকোনো ৪টি বিষয়: পদার্থবিজ্ঞান ও রসায়ন আবশ্যিক; বাকি দুটি উচ্চতর গণিত / জীববিজ্ঞান / বাংলা / ইংরেজি থেকে বাছাই।',
            en: 'Any 4 subjects: Physics and Chemistry are compulsory; the other two are chosen from Higher Mathematics / Biology / Bangla / English.',
          })}
        </p>
        <table style={{ width: '100%', borderCollapse: 'collapse', lineHeight: 1.8 }}>
          <tbody>
            {DU_KA_MCQ_MARKS.map((m) => (
              <tr key={m.en} style={{ borderTop: '1px solid var(--hatch-widget-border)' }}>
                <td style={{ padding: '6px 0' }}>{t({ bn: m.bn, en: m.en })}</td>
                <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 700 }}>
                  {t({ bn: m.marksBn, en: m.marksEn })}
                </td>
              </tr>
            ))}
            <tr style={{ borderTop: '2px solid var(--hatch-widget-border)' }}>
              <td style={{ padding: '6px 0', fontWeight: 700 }}>{t({ bn: 'মোট', en: 'Total' })}</td>
              <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 700 }}>
                {t({ bn: '৬০', en: '60' })}
              </td>
            </tr>
          </tbody>
        </table>
      </Card>

      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
        {t({ bn: 'নম্বর-বণ্টন (লিখিত)', en: 'Marks distribution (written)' })}
      </h2>
      <Card>
        <table style={{ width: '100%', borderCollapse: 'collapse', lineHeight: 1.8 }}>
          <tbody>
            {DU_KA_WRITTEN_MARKS.map((m) => (
              <tr key={m.en} style={{ borderTop: '1px solid var(--hatch-widget-border)' }}>
                <td style={{ padding: '6px 0' }}>{t({ bn: m.bn, en: m.en })}</td>
                <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 700 }}>
                  {t({ bn: m.marksBn, en: m.marksEn })}
                </td>
              </tr>
            ))}
            <tr style={{ borderTop: '2px solid var(--hatch-widget-border)' }}>
              <td style={{ padding: '6px 0', fontWeight: 700 }}>{t({ bn: 'মোট', en: 'Total' })}</td>
              <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 700 }}>
                {t({ bn: '৪০', en: '40' })}
              </td>
            </tr>
          </tbody>
        </table>
      </Card>

      <p style={{ marginTop: 20, fontSize: 13, lineHeight: 1.8, color: 'var(--ink-soft)' }}>
        {t({
          bn: 'সূত্র: ঢাকা বিশ্ববিদ্যালয়, কেন্দ্রীয় ভর্তি অফিস — ',
          en: 'Source: University of Dhaka, Central Admission Office — ',
        })}
        <a href="https://admission.eis.du.ac.bd" target="_blank" rel="noreferrer">admission.eis.du.ac.bd</a>
      </p>
    </div>
  );
}

export default function AdmissionUnitPage() {
  const { t } = useLanguage();
  const { institution, unit } = useParams<{ institution: string; unit: string }>();
  const found = institution && unit ? admissionUnitByRoute(institution, unit) : null;

  if (!found) {
    return (
      <PageShell titleBn="ভর্তি প্রস্তুতি" titleEn="Admission Preparation" wide>
        <AlertBox tone="info">
          {t({
            bn: 'এই ইউনিটের পাতা এখনো তৈরি হয়নি। ভর্তি প্রস্তুতির তালিকা থেকে একটি প্রতিষ্ঠান বেছে নিন।',
            en: 'This unit’s page is not built yet. Choose an institution from the admission preparation list.',
          })}
        </AlertBox>
        <p style={{ marginTop: 16 }}>
          <Link to="/admissions" style={{ fontWeight: 600 }}>
            {t({ bn: '← ভর্তি প্রস্তুতিতে ফিরুন', en: '← Back to admission preparation' })}
          </Link>
        </p>
      </PageShell>
    );
  }

  const { institution: inst, unit: u } = found;
  const isNursing = inst.slug === 'nursing';
  const isDuKa = inst.slug === 'du' && u.slug === 'ka';
  return (
    <PageShell titleBn={`${inst.bn} — ${u.bn}`} titleEn={`${inst.en} — ${u.en}`} wide>
      {isNursing ? (
        <NursingPatternSection courseSlug={u.slug} />
      ) : isDuKa ? (
        <DuKaPatternSection />
      ) : (
        <AlertBox tone="info">
          {t({
            bn: 'এই ইউনিটের সিলেবাস, নম্বর-বণ্টন, সময় ও নেগেটিভ মার্কিং এখনো যাচাই হয়নি — অফিসিয়াল সার্কুলার দেখুন। নিচের বিষয়গুলো শুধু ইউনিটের বিষয়-তালিকা, প্রশ্ন বা নম্বর নয়।',
            en: 'This unit’s syllabus, mark distribution, timing and negative marking are not verified yet — see the official circular. The subjects below are only the unit’s subject list, not questions or marks.',
          })}
        </AlertBox>
      )}

      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
        {t({ bn: 'বিষয়', en: 'Subjects' })}
      </h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {u.subjectsBn.map((s, i) => (
          <Chip key={s}>{t({ bn: s, en: u.subjectsEn[i] })}</Chip>
        ))}
      </div>

      {!isNursing ? (
        <Card style={{ marginTop: 20 }}>
          <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
            {t({ bn: 'এখন যা করা যায়', en: 'What you can do now' })}
          </h2>
          <p style={{ margin: '0 0 10px', lineHeight: 1.8 }}>
            {t({
              bn: 'ফ্রি কুইজ খেলুন, আর সিলেবাস-ভিত্তিক মক ও সাম্প্রতিক প্রশ্ন দেখুন — সবই চাকরির প্রস্তুতির পাতায়।',
              en: 'Play the free quiz, and see the syllabus-based mock and recent questions — all on the job preparation pages.',
            })}
          </p>
          <p style={{ margin: 0, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <LinkButton to="/free-quiz" variant="primary">
              {t({ bn: 'ফ্রি কুইজ প্রতিযোগিতা →', en: 'Free quiz competition →' })}
            </LinkButton>
            <LinkButton to="/jobs/syllabus-mock/bcs" variant="accent">
              {t({ bn: 'সিলেবাস-ভিত্তিক মক →', en: 'Syllabus-based mock →' })}
            </LinkButton>
            <LinkButton to="/jobs/recent-repeated" variant="accent">
              {t({ bn: 'সাম্প্রতিক ও বারবার আসা প্রশ্ন →', en: 'Recent & most repeated questions →' })}
            </LinkButton>
            <LinkButton to="/guides" variant="outline">
              {t({ bn: 'স্টাডি গাইড →', en: 'Study guides →' })}
            </LinkButton>
          </p>
        </Card>
      ) : null}

      <p style={{ marginTop: 20 }}>
        <Link to="/admissions" style={{ fontWeight: 600 }}>
          {t({ bn: '← ভর্তি প্রস্তুতিতে ফিরুন', en: '← Back to admission preparation' })}
        </Link>
      </p>
    </PageShell>
  );
}
