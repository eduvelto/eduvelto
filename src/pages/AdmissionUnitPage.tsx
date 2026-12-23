// Eduvelto — Admission unit page (owner order 28 Nov 2026, 10:23;
// NEW template 5 Dec 2026, owner order).
//
// /admissions/<institution>/<unit> — the NEW admission template:
// light blue academic theme (ev-admission-theme), hero stat cards +
// 2nd-time / division-change badges, instant GPA checker, subject
// icon cards with weightage, marks tables + approximate cut-mark
// cards, three admission action buttons + accordion FAQ. The old
// "এখন যা করা যায়" card with JOB buttons is REMOVED (its links
// pointed at /jobs/... pages).
//
// VERIFIED patterns: Nursing (BNMC circular 2025-26, 7 Jan 2026) and
// DU Ka (DU Science Unit circular 2025-26) show their real marks
// tables, timing, pass mark, eligibility, merit formula and key
// dates. Every other unit's unverified fields keep a field-level
// "not verified" notice — nothing is invented. (National University
// keeps its own verified hub and has no page here.)

import { useParams } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import {
  AdmissionActions,
  AdmissionFaq,
  AdmissionHero,
  AdmissionUnverifiedNotice,
  GpaChecker,
  MarksTables,
  SubjectCards,
} from '../components/AdmissionTemplate';
import { AlertBox, Card, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { admissionUnitByRoute } from '../lib/jobAdmissionPrep';
import { admissionUnitProfile } from '../lib/admissionUnitData';
import { admissionUnitGuide, ckruetGuide } from '../lib/thinGuideEnrichment';
import ThinGuideSection from '../components/ThinGuideSection';
import { CKRUET_EXTRA_GUIDE } from '../lib/thinRemainingLane3Guides';
import { ADMISSION_BUFFER_GUIDES } from '../lib/thin300Lane4Guides';
import { ADMISSION_BORDERLINE_GUIDES } from '../lib/thinBorderline20261222';
import {
  NURSING_EXAM,
  NURSING_SOURCES,
  nursingCourseBySlug,
  nursingMockPlan,
} from '../lib/nursingAdmission';

function NursingPatternSection({ courseSlug }: { courseSlug: string }) {
  const { t } = useLanguage();
  const course = nursingCourseBySlug(courseSlug);
  const mock = nursingMockPlan(courseSlug);
  if (!course || !mock) return null;
  return (
    <div>
      {/* Source line (7 Dec 2026, coordinator #8): no verification
          label — the circular is named as the source, nothing more. */}
      <AlertBox tone="info">
        {t({
          bn: 'BNMC নার্সিং ও মিডওয়াইফারি ভর্তি বিজ্ঞপ্তি ২০২৫–২৬ (৭ জানুয়ারি ২০২৬) অনুযায়ী — নিচের সব তথ্য ওই সার্কুলার থেকে নেওয়া।',
          en: 'Per the BNMC Nursing & Midwifery Admission Circular 2025-26 (7 Jan 2026) — all information below comes from that circular.',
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
      <p style={{ marginTop: 12, lineHeight: 1.8, color: 'var(--ink-soft)', fontSize: 14 }}>
        {t({
          bn: 'উপরের তারিখগুলো ২০২৫-২৬ শিক্ষাবর্ষের এবং পার হয়ে গেছে — পরের শিক্ষাবর্ষের বিজ্ঞপ্তি প্রকাশিত হলে তারিখ বদলাবে; আবেদনের আগে BNMC-র অফিসিয়াল বিজ্ঞপ্তি দেখুন।',
          en: 'The dates above are for the 2025-26 session and have passed — they will change when the next session’s circular is published; check the official BNMC circular before applying.',
        })}
      </p>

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
            {t({ bn: 'অনুশীলন মক দিন', en: 'Take the practice mock' })}
          </LinkButton>
          <LinkButton to="/admissions/practice-drafts?exam=Nursing" variant="accent">
            {t({ bn: 'অনুশীলন প্রশ্ন (খসড়া)', en: 'Practice questions (drafts)' })}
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

function DuKaPatternSection() {
  const { t } = useLanguage();
  return (
    <div>
      {/* Source line (7 Dec 2026, coordinator #8): no verification
          label — the circular is named as the source, nothing more. */}
      <AlertBox tone="info">
        {t({
          bn: 'ঢাকা বিশ্ববিদ্যালয় বিজ্ঞান ইউনিট (ক ইউনিট) ভর্তি পরীক্ষা ২০২৫–২৬ অনুযায়ী — নিচের সব তথ্য ওই সার্কুলার থেকে নেওয়া।',
          en: 'Per the University of Dhaka Science Unit (Ka Unit) admission test 2025-26 — all information below comes from that circular.',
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

function EngineeringPatternSection({ unitSlug }: { unitSlug: 'ruet' | 'cuet' | 'kuet' }) {
  const { t } = useLanguage();
  const content = {
    ruet: {
      sourceBn: 'RUET ভর্তি বিজ্ঞপ্তি ২০২৫–২৬ (admission.ruet.ac.bd) অনুযায়ী — নিচের সব তথ্য ওই সার্কুলার ও সংবাদ প্রতিবেদন থেকে নেওয়া।',
      sourceEn: 'Per the RUET Admission Circular 2025-26 (admission.ruet.ac.bd) — all information below comes from that circular and news reports.',
      patternBn: 'ক গ্রুপ (প্রকৌশল ও নগর-অঞ্চল পরিকল্পনা): ৪০০ নম্বরের MCQ — গণিত ১২০, পদার্থবিজ্ঞান ১২০, রসায়ন ১২০, ইংরেজি ৪০; সময় ২ ঘণ্টা ৩০ মিনিট (সকাল ৯:৩০ – ১২:০০)। খ গ্রুপ (স্থাপত্যসহ): একই ৪০০ নম্বর + অতিরিক্ত ২০০ নম্বরের মুক্তহস্ত অঙ্কন ও দৃষ্টি-স্থানিক বুদ্ধিমত্তা পরীক্ষা (১২:১৫ – ১:১৫), মোট ৬০০ নম্বর। ভুল উত্তরে প্রশ্নের নম্বরের ২৫% কাটা যায়।',
      patternEn: 'Group Ka (Engineering & Urban and Regional Planning): 400-mark MCQ — Mathematics 120, Physics 120, Chemistry 120, English 40; 2 hours 30 minutes (9:30 AM – 12:00 PM). Group Kha (with Architecture): the same 400 marks + an extra 200-mark freehand drawing and visual–spatial intelligence test (12:15 – 1:15 PM), 600 marks in total. 25% of a question’s marks are deducted per wrong answer.',
      datesBn: 'অনলাইন আবেদন: ২ – ১৩ ডিসেম্বর ২০২৫। ভর্তি পরীক্ষা: ২২ জানুয়ারি ২০২৬। আসন: ১,২৩৫টি (সাধারণ ১,২৩০ + সংরক্ষিত ৫)।',
      datesEn: 'Online application: 2 – 13 December 2025. Admission test: 22 January 2026. Seats: 1,235 (1,230 general + 5 reserved).',
    },
    cuet: {
      sourceBn: 'CUET ভর্তি বিজ্ঞপ্তি ২০২৫–২৬ (admissioncuet.ac.bd) অনুযায়ী — নিচের সব তথ্য ওই সার্কুলার থেকে নেওয়া।',
      sourceEn: 'Per the CUET Admission Circular 2025-26 (admissioncuet.ac.bd) — all information below comes from that circular.',
      patternBn: 'A গ্রুপ (প্রকৌশল ও নগর-অঞ্চল পরিকল্পনা): ৫০০ নম্বরের MCQ — গণিত ১৫০, পদার্থবিজ্ঞান ১৫০, রসায়ন ১৫০, ইংরেজি ৫০; সময় সকাল ১০:০০ – ১২:৩০। B গ্রুপ (স্থাপত্যসহ): একই ৫০০ নম্বর + অতিরিক্ত ২০০ নম্বরের মুক্তহস্ত অঙ্কন পরীক্ষা, মোট ৭০০ নম্বর।',
      patternEn: 'Group A (Engineering & Urban and Regional Planning): 500-mark MCQ — Mathematics 150, Physics 150, Chemistry 150, English 50; 10:00 AM – 12:30 PM. Group B (with Architecture): the same 500 marks + an extra 200-mark freehand drawing test, 700 marks in total.',
      datesBn: 'অনলাইন আবেদন: ১৫ – ৩১ ডিসেম্বর ২০২৫। ভর্তি পরীক্ষা: ১৭ জানুয়ারি ২০২৬। আসন: ৯৩১টি (সাধারণ ৯২০ + সংরক্ষিত ১১)।',
      datesEn: 'Online application: 15 – 31 December 2025. Admission test: 17 January 2026. Seats: 931 (920 general + 11 reserved).',
    },
    kuet: {
      sourceBn: 'KUET ভর্তি বিজ্ঞপ্তি ২০২৫–২৬ (admission.kuet.ac.bd) অনুযায়ী — নিচের সব তথ্য ওই সার্কুলার থেকে নেওয়া।',
      sourceEn: 'Per the KUET Admission Circular 2025-26 (admission.kuet.ac.bd) — all information below comes from that circular.',
      patternBn: 'ক গ্রুপ (প্রকৌশল ও নগর-অঞ্চল পরিকল্পনা): ৫০০ নম্বরের MCQ — গণিত ১৫০, পদার্থবিজ্ঞান ১৫০, রসায়ন ১৫০, ইংরেজি ৫০; সময় ৩ ঘণ্টা (সকাল ৯:৩০ – ১২:৩০)। খ গ্রুপ (স্থাপত্যসহ): একই ৫০০ নম্বর + অতিরিক্ত ১০০ নম্বরের মুক্তহস্ত অঙ্কন পরীক্ষা (১২:৪৫ – ১:৪৫), মোট ৬০০ নম্বর। ভুল উত্তরে ০.২৫ নম্বর কাটা যায়।',
      patternEn: 'Group Ka (Engineering & Urban and Regional Planning): 500-mark MCQ — Mathematics 150, Physics 150, Chemistry 150, English 50; 3 hours (9:30 AM – 12:30 PM). Group Kha (with Architecture): the same 500 marks + an extra 100-mark freehand drawing test (12:45 – 1:45 PM), 600 marks in total. 0.25 mark is deducted per wrong answer.',
      datesBn: 'অনলাইন আবেদন: ৩ – ১৩ ডিসেম্বর ২০২৫। ভর্তি পরীক্ষা: ১৫ জানুয়ারি ২০২৬। আসন: ১,০৬৫টি (৫টি সংরক্ষিতসহ)।',
      datesEn: 'Online application: 3 – 13 December 2025. Admission test: 15 January 2026. Seats: 1,065 (including 5 reserved).',
    },
  }[unitSlug];
  return (
    <div>
      {/* Source line (7 Dec 2026, coordinator #8): no verification
          label — the circular is named as the source, nothing more. */}
      <AlertBox tone="info">
        {t({ bn: content.sourceBn, en: content.sourceEn })}
      </AlertBox>

      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
        {t({ bn: 'পরীক্ষার ধরন', en: 'Exam pattern' })}
      </h2>
      <Card>
        <p style={{ margin: '0 0 8px', lineHeight: 1.8 }}>
          {t({ bn: content.patternBn, en: content.patternEn })}
        </p>
        <p style={{ margin: 0, lineHeight: 1.8 }}>
          {t({ bn: content.datesBn, en: content.datesEn })}
        </p>
      </Card>

      <AlertBox tone="info" >
        <span style={{ lineHeight: 1.8 }}>
          {t({
            bn: 'উপরের তথ্য ২০২৫–২৬ শিক্ষাবর্ষের — ওই তারিখগুলো পার হয়ে গেছে। ২০২৬–২৭ শিক্ষাবর্ষের আবেদন ও পরীক্ষার তারিখ এই পাতায় এখনো হালনাগাদ হয়নি; অফিসিয়াল ভর্তি সাইটে সর্বশেষ বিজ্ঞপ্তি দেখে নিন।',
            en: 'The information above is for the 2025–26 session — those dates have passed. The 2026–27 application and test dates are not updated on this page yet; check the latest circular on the official admission site.',
          })}
        </span>
      </AlertBox>
    </div>
  );
}

// CKRUET — the old combined-test route is kept as a short
// explainer page (5 Dec 2026, owner decision, option ক): the
// combined test no longer runs; students must apply to RUET,
// CUET and KUET separately. It is NOT a unit profile.
function CkruetExplainer() {
  const { t } = useLanguage();
  return (
    <PageShell titleBn="CKRUET ভর্তি পরীক্ষা" titleEn="CKRUET Admission Test" wide className="ev-admission-theme">
      <AlertBox tone="info">
        {t({
          bn: 'CKRUET সম্মিলিত ভর্তি পরীক্ষা ২০২৫–২৬ শিক্ষাবর্ষ থেকে আর হয় না — RUET, CUET ও KUET এখন আলাদা আলাদা পরীক্ষা নেয়। প্রতিটি বিশ্ববিদ্যালয়ে আলাদাভাবে আবেদন করতে হয়।',
          en: 'The combined CKRUET admission test no longer runs from the 2025–26 session — RUET, CUET and KUET now hold separate tests. You must apply to each university separately.',
        })}
      </AlertBox>
      <p style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <LinkButton to="/admissions/engineering/ruet" variant="primary">
          {t({ bn: 'RUET ভর্তি পরীক্ষা', en: 'RUET Admission Test' })}
        </LinkButton>
        <LinkButton to="/admissions/engineering/cuet" variant="primary">
          {t({ bn: 'CUET ভর্তি পরীক্ষা', en: 'CUET Admission Test' })}
        </LinkButton>
        <LinkButton to="/admissions/engineering/kuet" variant="primary">
          {t({ bn: 'KUET ভর্তি পরীক্ষা', en: 'KUET Admission Test' })}
        </LinkButton>
      </p>
      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 24 }}>
        {t({ bn: ckruetGuide().headingBn, en: ckruetGuide().headingEn })}
      </h2>
      {ckruetGuide().paragraphsBn.map((p, i) => (
        <p key={i} style={{ lineHeight: 1.8, color: 'var(--ink-soft)' }}>
          {t({ bn: p, en: ckruetGuide().paragraphsEn[i] })}
        </p>
      ))}
      <ThinGuideSection guide={CKRUET_EXTRA_GUIDE} />
      <ThinGuideSection guide={ADMISSION_BORDERLINE_GUIDES['engineering/ckruet']} />
      <p style={{ marginTop: 20 }}>
        <Link to="/admissions" style={{ fontWeight: 600 }}>
          {t({ bn: '← ভর্তি প্রস্তুতিতে ফিরুন', en: '← Back to admission preparation' })}
        </Link>
      </p>
    </PageShell>
  );
}

export default function AdmissionUnitPage() {
  const { t } = useLanguage();
  const { institution, unit } = useParams<{ institution: string; unit: string }>();
  const found = institution && unit ? admissionUnitByRoute(institution, unit) : null;

  if (!found) {
    // CKRUET explainer (see above) — the combined test is gone,
    // but the old URL stays as an honest signpost to the three
    // separate university pages.
    if (institution === 'engineering' && unit === 'ckruet') {
      return <CkruetExplainer />;
    }
    return (
      <PageShell titleBn="ভর্তি প্রস্তুতি" titleEn="Admission Preparation" wide>
        <AlertBox tone="info">
          {t({
            bn: 'এই ইউনিটের পাতা এখনো তৈরি হয়নি। ভর্তি প্রস্তুতির তালিকা থেকে একটি প্রতিষ্ঠান বেছে নিন।',
            en: 'This unit’s page is not built yet. Choose an institution from the admission preparation list.',
          })}
        </AlertBox>
        <p style={{ marginTop: 16, lineHeight: 1.8, color: 'var(--ink-soft)' }}>
          {t({
            bn: 'ঢাকা, রাজশাহী, চট্টগ্রাম ও জাহাঙ্গীরনগর বিশ্ববিদ্যালয়, মেডিকেল, নার্সিং, প্রকৌশল, GST ও কৃষি গুচ্ছের ইউনিট পাতা ভর্তি প্রস্তুতির তালিকায় আছে। আবেদনের শেষ তারিখ ও পরীক্ষার খবর শিক্ষার খবরে পাবেন — কোনো তারিখ নিয়ে সন্দেহ থাকলে সংশ্লিষ্ট বিশ্ববিদ্যালয়ের অফিসিয়াল ভর্তি সাইটই চূড়ান্ত।',
            en: 'Unit pages for Dhaka, Rajshahi, Chittagong and Jahangirnagar universities, Medical, Nursing, Engineering, the GST and Agriculture clusters are in the admission preparation list. Application deadlines and test news are in the education news — if a date is in doubt, the university’s official admission site is final.',
          })}
        </p>
        <p style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <LinkButton to="/admissions" variant="primary">
            {t({ bn: 'ভর্তি প্রস্তুতির তালিকা', en: 'Admission preparation list' })}
          </LinkButton>
          <LinkButton to="/news" variant="accent">
            {t({ bn: 'ভর্তি ও শিক্ষার খবর', en: 'Admission and education news' })}
          </LinkButton>
        </p>
      </PageShell>
    );
  }

  const { institution: inst, unit: u } = found;
  const isNursing = inst.slug === 'nursing';
  const isDuKa = inst.slug === 'du' && u.slug === 'ka';
  const isEngineering = inst.slug === 'engineering' && (u.slug === 'ruet' || u.slug === 'cuet' || u.slug === 'kuet');
  const profile = admissionUnitProfile(`${inst.slug}/${u.slug}`);
  return (
    <PageShell
      titleBn={`${inst.bn} — ${u.bn}`}
      titleEn={`${inst.en} — ${u.en}`}
      wide
      className="ev-admission-theme"
    >
      <AdmissionUnverifiedNotice profile={profile} />
      <p style={{ marginTop: 12, lineHeight: 1.8, fontSize: 14, color: 'var(--ink-soft)' }}>
        {t({ bn: 'অফিসিয়াল ভর্তি সাইট: ', en: 'Official admission site: ' })}
        <a href={u.officialUrl} target="_blank" rel="noreferrer" style={{ fontWeight: 600 }}>
          {t({ bn: u.officialNameBn, en: u.officialNameEn })}
        </a>
        {t({
          bn: ' — আবেদন, ফি ও তারিখের চূড়ান্ত তথ্য সেখানকার বিজ্ঞপ্তিতেই থাকে।',
          en: ' — the final word on applications, fees and dates is the circular there.',
        })}
      </p>

      <AdmissionHero profile={profile} />

      {isNursing ? (
        <NursingPatternSection courseSlug={u.slug} />
      ) : isDuKa ? (
        <DuKaPatternSection />
      ) : isEngineering ? (
        <EngineeringPatternSection unitSlug={u.slug as 'ruet' | 'cuet' | 'kuet'} />
      ) : null}

      {profile?.gpaRule ? (
        <div style={{ marginTop: 20 }}>
          <GpaChecker rule={profile.gpaRule} />
        </div>
      ) : null}

      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
        {t({ bn: 'বিষয়', en: 'Subjects' })}
      </h2>
      <SubjectCards
        subjectsBn={u.subjectsBn}
        subjectsEn={u.subjectsEn}
        extras={profile?.subjectExtras}
      />

      {profile ? <MarksTables profile={profile} /> : null}

      <AdmissionActions profile={profile} />

      {(() => {
        const guide = admissionUnitGuide(inst.slug, `${inst.bn} — ${u.bn}`, `${inst.en} — ${u.en}`);
        return (
          <>
            <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 24 }}>
              {t({ bn: guide.headingBn, en: guide.headingEn })}
            </h2>
            {guide.paragraphsBn.map((p, i) => (
              <p key={i} style={{ lineHeight: 1.8, color: 'var(--ink-soft)' }}>
                {t({ bn: p, en: guide.paragraphsEn[i] })}
              </p>
            ))}
          </>
        );
      })()}

      {ADMISSION_BUFFER_GUIDES[`${inst.slug}/${u.slug}`] ? (
        <ThinGuideSection guide={ADMISSION_BUFFER_GUIDES[`${inst.slug}/${u.slug}`]} />
      ) : null}

      {ADMISSION_BORDERLINE_GUIDES[`${inst.slug}/${u.slug}`] ? (
        <ThinGuideSection guide={ADMISSION_BORDERLINE_GUIDES[`${inst.slug}/${u.slug}`]} />
      ) : null}

      <AdmissionFaq profile={profile} unitBn={u.bn} />

      {profile ? (
        <p style={{ marginTop: 20, fontSize: 13, lineHeight: 1.8, color: 'var(--ink-soft)' }}>
          {t({ bn: 'সূত্র: ', en: 'Source: ' })}
          {t({ bn: profile.sourceBn, en: profile.sourceEn })}
        </p>
      ) : null}

      <p style={{ marginTop: 20 }}>
        <Link to="/admissions" style={{ fontWeight: 600 }}>
          {t({ bn: '← ভর্তি প্রস্তুতিতে ফিরুন', en: '← Back to admission preparation' })}
        </Link>
      </p>
    </PageShell>
  );
}
