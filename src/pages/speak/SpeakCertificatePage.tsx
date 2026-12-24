// Eduvelto Speak — Spoken certificate page (2 Dec 2026, owner
// order "spoken a eduvalto official cartificate dibo").
//
// This is Eduvelto's OFFICIAL course-completion certificate for
// Speak — the platform's own certificate. The page and the
// certificate itself both state plainly that it is NOT a
// government or academic credential.
//
// Issued only when: all lessons of the unit are marked complete
// AND the best final-test attempt is >= 70% (retakes allowed;
// best and latest attempts are kept separately). One certificate
// per learner per unit (Firestore doc `<uid>_<unitId>`, display
// ID EV-SPK-XXXXXX). The certificate is drawn on the same canvas
// renderer as the quiz and Academy certificates, with a QR
// linking back to this page, and downloads as a print-friendly
// PDF. Signed-in learners only; guests see the requirements and
// are asked to sign in. Route: /english-course/speak/certificate.
// Later Speak units plug in the same way — the page loops over
// SPEAK_UNITS.

import { useEffect, useRef, useState } from 'react';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { AlertBox, Button, Card, LinkButton } from '../../components/ui';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../lib/auth';
import {
  downloadCertificatePdf,
  drawQuizCertificateCanvas,
  type QuizCertificateData,
} from '../../lib/certificate';
import { SPEAK_UNITS, type SpeakUnit } from '../../lib/speakCourse';
import {
  SPEAK_CERTIFICATE_OFFICIAL_LINE_BN,
  SPEAK_CERTIFICATE_OFFICIAL_LINE_EN,
  checkSpeakCertificateEligibility,
  getSpeakCertificate,
  issueSpeakCertificate,
  type SpeakCertificateEligibility,
  type SpeakCertificateRecord,
} from '../../lib/speakCertificate';
import type { SpeakUnitId } from '../../lib/speakExam';
import ThinGuideSection from '../../components/ThinGuideSection';
import { SPEAK_GUIDES } from '../../lib/thinLane5Guides';

type UnitState = {
  eligibility: SpeakCertificateEligibility | null;
  record: SpeakCertificateRecord | null;
  loading: boolean;
  error: string;
};

const EMPTY_UNIT: UnitState = {
  eligibility: null,
  record: null,
  loading: true,
  error: '',
};

function unitTitle(unit: SpeakUnit, lang: string): string {
  return lang === 'bn' ? unit.titleBn : unit.titleEn;
}

export default function SpeakCertificatePage() {
  const { lang } = useLanguage();
  const { user, profile, loading: authLoading } = useAuth();
  const [states, setStates] = useState<Record<string, UnitState>>({});
  const [name, setName] = useState('');
  const [issuing, setIssuing] = useState<SpeakUnitId | null>(null);
  const [issueError, setIssueError] = useState('');
  const [canvasBusy, setCanvasBusy] = useState(false);
  const [canvasError, setCanvasError] = useState('');
  const previewRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const canvasRefs = useRef<Record<string, HTMLCanvasElement | null>>({});

  useEffect(() => {
    if (authLoading || !user) return;
    setName(profile?.displayName ?? user.displayName ?? '');
    let alive = true;
    (async () => {
      for (const unit of SPEAK_UNITS) {
        const unitId = unit.id as SpeakUnitId;
        try {
          const [eligibility, record] = await Promise.all([
            checkSpeakCertificateEligibility(user.uid, unitId),
            getSpeakCertificate(user.uid, unitId),
          ]);
          if (alive) {
            setStates((s) => ({
              ...s,
              [unitId]: { eligibility, record, loading: false, error: '' },
            }));
          }
        } catch {
          if (alive) {
            setStates((s) => ({
              ...s,
              [unitId]: {
                ...EMPTY_UNIT,
                loading: false,
                error:
                  lang === 'bn'
                    ? 'তথ্য আনা যায়নি — ইন্টারনেট দেখে আবার চেষ্টা করুন।'
                    : 'Could not load — check your connection and try again.',
              },
            }));
          }
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [authLoading, user, profile, lang]);

  async function drawCertificate(
    record: SpeakCertificateRecord,
    unit: SpeakUnit,
  ): Promise<void> {
    const preview = previewRefs.current[unit.id];
    if (!preview) return;
    setCanvasBusy(true);
    setCanvasError('');
    try {
      const dateIso = record.issuedAt
        ? new Date(record.issuedAt.seconds * 1000).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10);
      const data: QuizCertificateData = {
        recipientName: record.recipientName,
        quizName: `Eduvelto Speak — ${unit.titleEn}`,
        score: record.score,
        total: record.totalQuestions,
        dateIso,
        verificationId: record.certificateId,
        verifyUrl: 'https://eduvelto.com/english-course/speak/certificate',
        footerNote:
          'Official Course-Completion Certificate issued by Eduvelto — not a government or academic credential.',
        achievementLine: 'for successfully completing',
        template: 'emerald-royal',
      };
      const { default: QRCode } = await import('qrcode');
      const qrDataUrl: string = await QRCode.toDataURL(data.verifyUrl, {
        width: 360,
        margin: 1,
        errorCorrectionLevel: 'M',
      });
      const canvas = await drawQuizCertificateCanvas(data, qrDataUrl);
      preview.innerHTML = '';
      canvas.style.maxWidth = '100%';
      canvas.style.height = 'auto';
      preview.appendChild(canvas);
      canvasRefs.current[unit.id] = canvas;
    } catch {
      setCanvasError(
        lang === 'bn'
          ? 'সার্টিফিকেটের ছবি আঁকা যায়নি — PDF ডাউনলোড আবার চেষ্টা করুন।'
          : 'Could not draw the certificate preview — try the PDF download again.',
      );
    } finally {
      setCanvasBusy(false);
    }
  }

  useEffect(() => {
    for (const unit of SPEAK_UNITS) {
      const record = states[unit.id]?.record;
      if (record) void drawCertificate(record, unit);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [states]);

  async function handleIssue(unit: SpeakUnit): Promise<void> {
    if (!user || !name.trim()) return;
    const unitId = unit.id as SpeakUnitId;
    const state = states[unitId];
    const best = state?.eligibility?.bestAttempt;
    if (!best) return;
    setIssuing(unitId);
    setIssueError('');
    try {
      const record = await issueSpeakCertificate({
        uid: user.uid,
        unitId,
        recipientName: name.trim(),
        bestAttempt: best,
      });
      setStates((s) => ({
        ...s,
        [unitId]: { ...(s[unitId] ?? EMPTY_UNIT), record },
      }));
    } catch {
      setIssueError(
        lang === 'bn'
          ? 'সার্টিফিকেট দেওয়া যায়নি — ইন্টারনেট দেখে আবার চেষ্টা করুন।'
          : 'Could not issue the certificate — check your connection and try again.',
      );
    } finally {
      setIssuing(null);
    }
  }

  function renderUnit(unit: SpeakUnit) {
    const unitId = unit.id as SpeakUnitId;
    const state = states[unitId] ?? EMPTY_UNIT;
    const title = unitTitle(unit, lang);
    if (state.loading) {
      return (
        <Card key={unitId}>
          <h2 style={{ fontSize: 19, margin: '0 0 8px', color: 'var(--heading)' }}>{title}</h2>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
            {lang === 'bn' ? 'যাচাই হচ্ছে…' : 'Checking…'}
          </p>
        </Card>
      );
    }
    if (state.error !== '') {
      return (
        <Card key={unitId}>
          <h2 style={{ fontSize: 19, margin: '0 0 8px', color: 'var(--heading)' }}>{title}</h2>
          <p role="alert" style={{ margin: 0, color: 'var(--error)', fontSize: 14 }}>{state.error}</p>
        </Card>
      );
    }
    const el = state.eligibility;
    return (
      <Card key={unitId}>
        <h2 style={{ fontSize: 19, margin: '0 0 8px', color: 'var(--heading)' }}>{title}</h2>
        {state.record ? (
          <>
            <AlertBox tone="ok">
              {lang === 'bn'
                ? `আপনার সার্টিফিকেট দেওয়া হয়েছে — আইডি ${state.record.certificateId}।`
                : `Your certificate is issued — ID ${state.record.certificateId}.`}
            </AlertBox>
            <p style={{ margin: '12px 0', fontSize: 14, lineHeight: 1.7, color: 'var(--muted)' }}>
              {lang === 'bn'
                ? `নাম: ${state.record.recipientName} · পরীক্ষার ফলাফল: ${state.record.score}/${state.record.totalQuestions} (${state.record.percentage}%)`
                : `Name: ${state.record.recipientName} · Exam result: ${state.record.score}/${state.record.totalQuestions} (${state.record.percentage}%)`}
            </p>
            <div
              ref={(el2) => {
                previewRefs.current[unitId] = el2;
              }}
              role="img"
              aria-label={lang === 'bn' ? `${title} সার্টিফিকেটের preview` : `${title} certificate preview`}
              style={{ margin: '12px 0' }}
            />
            {canvasError !== '' && (
              <p role="alert" style={{ color: 'var(--error)', fontSize: 14 }}>{canvasError}</p>
            )}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Button
                aria-label={lang === 'bn' ? `${title} সার্টিফিকেট PDF ডাউনলোড করুন` : `Download ${title} certificate PDF`}
                disabled={canvasBusy}
                onClick={async () => {
                  const canvas = canvasRefs.current[unitId];
                  if (!canvas || !state.record) return;
                  await downloadCertificatePdf(
                    canvas,
                    `Eduvelto-Speak-${unitId}-Certificate-${state.record.certificateId}.pdf`,
                  );
                }}
              >
                {lang === 'bn' ? 'PDF ডাউনলোড করুন' : 'Download PDF'}
              </Button>
              <Button
                aria-label={lang === 'bn' ? `${title} সার্টিফিকেট প্রিন্ট করুন` : `Print ${title} certificate`}
                onClick={() => window.print()}
              >
                {lang === 'bn' ? 'প্রিন্ট করুন' : 'Print'}
              </Button>
            </div>
          </>
        ) : el?.eligible ? (
          <>
            <AlertBox tone="ok">
              {lang === 'bn'
                ? 'আপনি যোগ্য! সব পাঠ শেষ হয়েছে ও পরীক্ষায় ৭০% বা তার বেশি পেয়েছেন।'
                : 'You are eligible! All lessons are done and your exam score is 70% or more.'}
            </AlertBox>
            <label style={{ display: 'block', marginTop: 12, fontSize: 14, lineHeight: 1.7 }}>
              {lang === 'bn' ? `${title} সার্টিফিকেটে যে নাম থাকবে` : `Name on the ${title} certificate`}
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  display: 'block',
                  width: '100%',
                  boxSizing: 'border-box',
                  marginTop: 6,
                  minHeight: 44,
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--muted)',
                  background: 'var(--surface)',
                  color: 'var(--heading)',
                  fontSize: 16,
                }}
              />
            </label>
            <div style={{ marginTop: 12 }}>
              <Button
                aria-label={lang === 'bn' ? `${title} সার্টিফিকেট নিন` : `Get my ${title} certificate`}
                onClick={() => handleIssue(unit)}
                disabled={issuing !== null || name.trim() === ''}
              >
                {issuing === unitId
                  ? lang === 'bn'
                    ? 'দেওয়া হচ্ছে…'
                    : 'Issuing…'
                  : lang === 'bn'
                    ? 'সার্টিফিকেট নিন'
                    : 'Get my certificate'}
              </Button>
            </div>
            {issueError !== '' && (
              <p role="alert" style={{ color: 'var(--error)', fontSize: 14, marginTop: 8 }}>{issueError}</p>
            )}
          </>
        ) : (
          <>
            <AlertBox tone="info">
              {lang === 'bn'
                ? 'সার্টিফিকেট পেতে এই ইউনিটের সব পাঠ শেষ করুন ও চূড়ান্ত পরীক্ষায় ৭০% বা তার বেশি নম্বর পান।'
                : 'To get the certificate, finish all lessons of this unit and score 70% or more in the final test.'}
            </AlertBox>
            <ul style={{ margin: '12px 0 0', paddingLeft: 20, fontSize: 14, lineHeight: 1.8 }}>
              <li>
                {lang === 'bn'
                  ? `পাঠ শেষ: ${el?.lessonsDone ?? 0}/${el?.lessonsRequired ?? 0}`
                  : `Lessons done: ${el?.lessonsDone ?? 0}/${el?.lessonsRequired ?? 0}`}
              </li>
              <li>
                {lang === 'bn'
                  ? el?.bestPercentage === null
                    ? 'পরীক্ষা: এখনো দেওয়া হয়নি'
                    : `পরীক্ষার সেরা ফলাফল: ${el?.bestPercentage ?? 0}%`
                  : el?.bestPercentage === null
                    ? 'Exam: not taken yet'
                    : `Best exam result: ${el?.bestPercentage ?? 0}%`}
              </li>
              {el?.missing.map((m) => <li key={m}>{m}</li>)}
            </ul>
            <div style={{ marginTop: 12 }}>
              <LinkButton to={unit.path} variant="outline">
                {lang === 'bn' ? 'পাঠ দেখুন' : 'See the lessons'}
              </LinkButton>{' '}
              <LinkButton to={`/english-course/speak/exam/${unit.slug}`} variant="primary">
                {lang === 'bn' ? 'পরীক্ষা দিন' : 'Take the test'}
              </LinkButton>
            </div>
          </>
        )}
      </Card>
    );
  }

  return (
    <PageShell titleBn="Spoken সার্টিফিকেট" titleEn="Spoken Certificate" wide maxWidth={960}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? 'সার্টিফিকেট' : 'Certificate' },
        ]}
      />
      <AlertBox tone="info">
        {lang === 'bn'
          ? SPEAK_CERTIFICATE_OFFICIAL_LINE_BN
          : SPEAK_CERTIFICATE_OFFICIAL_LINE_EN}
      </AlertBox>
      <p style={{ color: 'var(--muted-ivory)', margin: '16px 0 20px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'এই সার্টিফিকেটের নাম "Course-Completion Certificate" — এটি আপনার শেখা শেষ করার প্রমাণ। সার্টিফিকেট পেতে প্রতিটি ইউনিটের সব পাঠ শেষ করতে হবে ও চূড়ান্ত পরীক্ষায় ৭০% বা তার বেশি নম্বর পেতে হবে। আবার পরীক্ষা দিয়ে ফলাফল বাড়ানো যায়।'
          : 'This certificate is called a "Course-Completion Certificate" — proof that you finished the learning. To get it, finish all lessons of a unit and score 70% or more in the final test. You can retake the test to improve your result.'}
      </p>
      <h2 style={{ fontSize: 19, margin: '4px 0 8px', color: 'var(--heading)' }}>
        {lang === 'bn' ? 'সার্টিফিকেট নেওয়ার আগে যা জানবেন' : 'Before you claim your certificate'}
      </h2>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>{lang === 'bn' ? 'সার্টিফিকেটে যে নাম ছাপা হবে, তা নেওয়ার মুহূর্তে আপনিই লিখে দেন — তাই বানানটি ভালো করে দেখে নিন, কারণ পরে নাম বদলানো যায় না। চূড়ান্ত পরীক্ষায় আবার অংশ নিলে সেরা ফলাফলটাই ধরা হয়, তাই কম নম্বর পেলে হতাশ না হয়ে পাঠগুলো আবার দেখে পরীক্ষা দিন। প্রতিটি ইউনিটের জন্য আলাদা সার্টিফিকেট পাওয়া যায়; একটি ইউনিট শেষ হলেই পরের ইউনিটের পাঠ শুরু করা যায়।' : 'The name printed on the certificate is the one you type when you claim it — check the spelling carefully, because it cannot be changed afterwards. If you retake the final test, your best result is the one that counts, so a low score is a reason to revisit the lessons and try again, not to give up. Each unit has its own certificate; finishing one unit lets you start the lessons of the next.'}</p>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>{lang === 'bn' ? 'সার্টিফিকেটের QR কোড এই পাতাতেই ফিরিয়ে আনে, যাতে যে কেউ যাচাই করতে পারে সার্টিফিকেটটি Eduvelto থেকে দেওয়া। PDF ডাউনলোড করে নিজের কাছে সংরক্ষণ করুন এবং প্রয়োজনে প্রিন্ট করুন। মনে রাখুন, এটি Eduvelto-র নিজস্ব কোর্স-সমাপনী সার্টিফিকেট — সরকারি বা একাডেমিক সনদ নয়, এবং চাকরি বা ভর্তির ক্ষেত্রে এর গ্রহণযোগ্যতা সংশ্লিষ্ট প্রতিষ্ঠানের সিদ্ধান্তের ওপর নির্ভর করে।' : 'The QR code on the certificate leads back to this page, so anyone can check that it was issued by Eduvelto. Download the PDF, keep it safely, and print it if you need a paper copy. Remember that this is Eduvelto’s own course-completion certificate — not a government or academic credential — and whether an employer or institution accepts it is their decision.'}</p>
      {!user && !authLoading ? (
        <AlertBox tone="info">
          {lang === 'bn'
            ? 'সার্টিফিকেট দেখতে সাইন ইন করুন — আপনার পাঠের অগ্রগতি ও পরীক্ষার ফলাফল সাইন ইন করা অ্যাকাউন্টেই সংরক্ষণ করা হয়।'
            : 'Sign in to see your certificate — your lesson progress and exam results are saved on your signed-in account.'}
        </AlertBox>
      ) : null}
      <div style={{ display: 'grid', gap: 20 }}>
        {[...SPEAK_UNITS].sort((a, b) => a.order - b.order).map((unit) => renderUnit(unit))}
      </div>
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 16 }}>
        <LinkButton to="/english-course" variant="outline">
          {lang === 'bn' ? 'Eduvelto Speak-এ ফিরে যান' : 'Back to Eduvelto Speak'}
        </LinkButton>
      </p>
      <ThinGuideSection guide={SPEAK_GUIDES['certificate']} />
    </PageShell>
  );
}
