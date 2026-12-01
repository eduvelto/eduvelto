// Eduvelto — English Course Learning Completion Certificate page
// (Day 3, 1 Dec 2026).
//
// NEVER an "Official Certificate": the page and the certificate
// itself both state plainly that this is an UNOFFICIAL learning
// completion certificate issued by Eduvelto — not an official or
// academic certificate.
//
// Issued only when: all 12 lessons of the level are marked read
// AND the best exam attempt is >= 70% (retakes allowed; best and
// latest attempts are kept separately). One certificate per
// learner per level (Firestore doc `<uid>_<levelId>`, display ID
// EV-ENG1-XXXXXX / EV-ENG2-XXXXXX). The certificate is drawn on
// the same canvas renderer as the quiz certificates, with a QR
// linking back to this page, and downloads as a print-friendly
// PDF. Signed-in learners only; guests see the requirements and
// are asked to sign in. Route: /english-course/certificate.

import { useEffect, useRef, useState } from 'react';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { AlertBox, Button, Card, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../lib/auth';
import {
  downloadCertificatePdf,
  drawQuizCertificateCanvas,
  type QuizCertificateData,
} from '../lib/certificate';
import {
  ENGLISH_CERTIFICATE_UNOFFICIAL_LINE_BN,
  ENGLISH_CERTIFICATE_UNOFFICIAL_LINE_EN,
  checkEnglishCertificateEligibility,
  getEnglishCertificate,
  issueEnglishCertificate,
  type EnglishCertificateEligibility,
  type EnglishCertificateRecord,
} from '../lib/englishCertificate';
import type { EnglishCourseLevelId } from '../lib/englishExamAttempts';

type LevelState = {
  eligibility: EnglishCertificateEligibility | null;
  record: EnglishCertificateRecord | null;
  loading: boolean;
  error: string;
};

const EMPTY_LEVEL: LevelState = {
  eligibility: null,
  record: null,
  loading: true,
  error: '',
};

function levelTitle(levelId: EnglishCourseLevelId, lang: string): string {
  return levelId === 'level-1'
    ? lang === 'bn'
      ? 'লেভেল ১ — বেসিক'
      : 'Level 1 — Basic'
    : lang === 'bn'
      ? 'লেভেল ২ — এলিমেন্টারি'
      : 'Level 2 — Elementary';
}

export default function EnglishCourseCertificatePage() {
  const { lang } = useLanguage();
  const { user, profile, loading: authLoading } = useAuth();
  const [level1, setLevel1] = useState<LevelState>(EMPTY_LEVEL);
  const [level2, setLevel2] = useState<LevelState>(EMPTY_LEVEL);
  const [name, setName] = useState('');
  const [issuing, setIssuing] = useState<EnglishCourseLevelId | null>(null);
  const [issueError, setIssueError] = useState('');
  const [canvasBusy, setCanvasBusy] = useState(false);
  const [canvasError, setCanvasError] = useState('');
  const preview1Ref = useRef<HTMLDivElement | null>(null);
  const preview2Ref = useRef<HTMLDivElement | null>(null);
  const canvas1Ref = useRef<HTMLCanvasElement | null>(null);
  const canvas2Ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (authLoading || !user) return;
    setName(profile?.displayName ?? user.displayName ?? '');
    let alive = true;
    (async () => {
      for (const [levelId, setState] of [
        ['level-1', setLevel1],
        ['level-2', setLevel2],
      ] as Array<[EnglishCourseLevelId, typeof setLevel1]>) {
        try {
          const [eligibility, record] = await Promise.all([
            checkEnglishCertificateEligibility(user.uid, levelId),
            getEnglishCertificate(user.uid, levelId),
          ]);
          if (alive) setState({ eligibility, record, loading: false, error: '' });
        } catch {
          if (alive) {
            setState((s) => ({
              ...s,
              loading: false,
              error:
                lang === 'bn'
                  ? 'তথ্য আনা যায়নি — ইন্টারনেট দেখে আবার চেষ্টা করুন।'
                  : 'Could not load — check your connection and try again.',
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
    record: EnglishCertificateRecord,
    levelId: EnglishCourseLevelId,
  ): Promise<void> {
    const preview = levelId === 'level-1' ? preview1Ref.current : preview2Ref.current;
    if (!preview) return;
    setCanvasBusy(true);
    setCanvasError('');
    try {
      const dateIso = record.issuedAt
        ? new Date(record.issuedAt.seconds * 1000).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10);
      const data: QuizCertificateData = {
        recipientName: record.recipientName,
        quizName: `English Course — ${levelId === 'level-1' ? 'Level 1' : 'Level 2'}`,
        score: record.score,
        total: record.totalQuestions,
        dateIso,
        verificationId: record.certificateId,
        verifyUrl: 'https://eduvelto.com/english-course/certificate',
        footerNote:
          'Unofficial Learning Completion Certificate issued by Eduvelto — not an official academic certificate.',
        achievementLine: 'for successfully completing',
        template: 'classic-gold',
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
      if (levelId === 'level-1') canvas1Ref.current = canvas;
      else canvas2Ref.current = canvas;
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
    if (level1.record) void drawCertificate(level1.record, 'level-1');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level1.record]);
  useEffect(() => {
    if (level2.record) void drawCertificate(level2.record, 'level-2');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level2.record]);

  async function handleIssue(levelId: EnglishCourseLevelId): Promise<void> {
    if (!user || !name.trim()) return;
    const state = levelId === 'level-1' ? level1 : level2;
    const best = state.eligibility?.bestAttempt;
    if (!best) return;
    setIssuing(levelId);
    setIssueError('');
    try {
      const record = await issueEnglishCertificate({
        uid: user.uid,
        levelId,
        recipientName: name.trim(),
        bestAttempt: best,
      });
      if (levelId === 'level-1') setLevel1((s) => ({ ...s, record }));
      else setLevel2((s) => ({ ...s, record }));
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

  function renderLevel(levelId: EnglishCourseLevelId, state: LevelState) {
    const title = levelTitle(levelId, lang);
    if (state.loading) {
      return (
        <Card>
          <h2 style={{ fontSize: 19, margin: '0 0 8px', color: 'var(--heading)' }}>{title}</h2>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
            {lang === 'bn' ? 'যাচাই হচ্ছে…' : 'Checking…'}
          </p>
        </Card>
      );
    }
    if (state.error !== '') {
      return (
        <Card>
          <h2 style={{ fontSize: 19, margin: '0 0 8px', color: 'var(--heading)' }}>{title}</h2>
          <p style={{ margin: 0, color: '#b3261e', fontSize: 14 }}>{state.error}</p>
        </Card>
      );
    }
    const el = state.eligibility;
    return (
      <Card>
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
              ref={levelId === 'level-1' ? preview1Ref : preview2Ref}
              style={{ margin: '12px 0' }}
            />
            {canvasError !== '' && (
              <p style={{ color: '#b3261e', fontSize: 14 }}>{canvasError}</p>
            )}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Button
                disabled={canvasBusy}
                onClick={async () => {
                  const canvas =
                    levelId === 'level-1' ? canvas1Ref.current : canvas2Ref.current;
                  if (!canvas || !state.record) return;
                  await downloadCertificatePdf(
                    canvas,
                    `Eduvelto-English-Course-${levelId}-Certificate-${state.record.certificateId}.pdf`,
                  );
                }}
              >
                {lang === 'bn' ? 'PDF ডাউনলোড করুন' : 'Download PDF'}
              </Button>
              <Button onClick={() => window.print()}>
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
              {lang === 'bn' ? 'সার্টিফিকেটে যে নাম থাকবে' : 'Name on the certificate'}
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  display: 'block',
                  width: '100%',
                  marginTop: 6,
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--hatch-widget-border, #ccc)',
                  fontSize: 15,
                }}
              />
            </label>
            <div style={{ marginTop: 12 }}>
              <Button
                onClick={() => handleIssue(levelId)}
                disabled={issuing !== null || name.trim() === ''}
              >
                {issuing === levelId
                  ? lang === 'bn'
                    ? 'দেওয়া হচ্ছে…'
                    : 'Issuing…'
                  : lang === 'bn'
                    ? 'সার্টিফিকেট নিন'
                    : 'Get my certificate'}
              </Button>
            </div>
            {issueError !== '' && (
              <p style={{ color: '#b3261e', fontSize: 14, marginTop: 8 }}>{issueError}</p>
            )}
          </>
        ) : (
          <>
            <AlertBox tone="info">
              {lang === 'bn'
                ? 'সার্টিফিকেট পেতে এই লেভেলের সব পাঠ শেষ করুন ও চূড়ান্ত পরীক্ষায় ৭০% বা তার বেশি নম্বর পান।'
                : 'To get the certificate, finish all lessons of this level and score 70% or more in the final exam.'}
            </AlertBox>
            <ul style={{ margin: '12px 0 0', paddingLeft: 20, fontSize: 14, lineHeight: 1.8 }}>
              <li>
                {lang === 'bn'
                  ? `পাঠ শেষ: ${el?.lessonsDone ?? 0}/${el?.lessonsRequired ?? 12}`
                  : `Lessons done: ${el?.lessonsDone ?? 0}/${el?.lessonsRequired ?? 12}`}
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
              <LinkButton to={`/english-course/${levelId}`} variant="outline">
                {lang === 'bn' ? 'পাঠ দেখুন' : 'See the lessons'}
              </LinkButton>{' '}
              <LinkButton to={`/english-course/${levelId}/exam`} variant="primary">
                {lang === 'bn' ? 'পরীক্ষা দিন' : 'Take the exam'}
              </LinkButton>
            </div>
          </>
        )}
      </Card>
    );
  }

  return (
    <PageShell titleBn="সার্টিফিকেট" titleEn="Certificate" wide maxWidth={960}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: lang === 'bn' ? 'সার্টিফিকেট' : 'Certificate' },
        ]}
      />
      <AlertBox tone="info">
        {lang === 'bn'
          ? ENGLISH_CERTIFICATE_UNOFFICIAL_LINE_BN
          : ENGLISH_CERTIFICATE_UNOFFICIAL_LINE_EN}
      </AlertBox>
      <p style={{ color: 'var(--muted-ivory)', margin: '16px 0 20px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'এই সার্টিফিকেটের নাম "Learning Completion Certificate" — এটি আপনার শেখা শেষ করার প্রমাণ, কোনো অফিসিয়াল সার্টিফিকেট নয়। সার্টিফিকেট পেতে প্রতিটি লেভেলের সব পাঠ শেষ করতে হবে ও চূড়ান্ত পরীক্ষায় ৭০% বা তার বেশি নম্বর পেতে হবে। আবার পরীক্ষা দিয়ে ফলাফল বাড়ানো যায়।'
          : 'This certificate is called a "Learning Completion Certificate" — proof that you finished the learning, not an official certificate. To get it, finish all lessons of a level and score 70% or more in the final exam. You can retake the exam to improve your result.'}
      </p>
      {!user && !authLoading ? (
        <AlertBox tone="info">
          {lang === 'bn'
            ? 'সার্টিফিকেট দেখতে সাইন ইন করুন — আপনার পাঠের অগ্রগতি ও পরীক্ষার ফলাফল সাইন ইন করা অ্যাকাউন্টেই সংরক্ষণ করা হয়।'
            : 'Sign in to see your certificate — your lesson progress and exam results are saved on your signed-in account.'}
        </AlertBox>
      ) : null}
      <div style={{ display: 'grid', gap: 20 }}>
        {renderLevel('level-1', level1)}
        {renderLevel('level-2', level2)}
      </div>
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 16 }}>
        <LinkButton to="/english-course" variant="outline">
          {lang === 'bn' ? 'ইংরেজি কোর্সে ফিরে যান' : 'Back to the English Course'}
        </LinkButton>
      </p>
    </PageShell>
  );
}
