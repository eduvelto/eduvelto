// Eduvelto — guest free model test / quiz card (owner order
// 22 Dec 2026: login chara free model test/quiz).
//
// Shown wherever a signed-out visitor used to meet only a login
// wall for an exam (ExamPage, QuizPage, MockExamPage, job
// practice/mock tabs and runners). The Firestore-backed exam on
// that page stays signed-in-only in firestore.rules (owner-only
// to change — see src/lib/guestExam.ts), so this card gives the
// guest a real free test they can take RIGHT NOW instead of a
// dead end: timed BCS model test with −0.50 negative marking,
// chapter quiz, free quiz and job/admission practice — every one
// with an instant result and per-question explanations.
// Login is offered only for what it actually adds: saving
// progress/results to the account.

import { useLocation } from 'react-router-dom';
import { Link } from './LangLink';
import { Card, LinkButton } from './ui';
import { useLanguage } from '../i18n/LanguageContext';
import { loginState } from '../lib/loginReturn';
import { GUEST_EXAM_OPTIONS } from '../lib/guestExam';

export default function GuestFreeExamCard({
  /** Optional line about the specific saved exam on this page. */
  noteBn,
  noteEn,
}: {
  noteBn?: string;
  noteEn?: string;
}) {
  const { t, lang } = useLanguage();
  const location = useLocation();
  const back = loginState(location.pathname + location.search);
  return (
    <Card style={{ borderTop: '4px solid #D9A441', marginBottom: 16 }}>
      <h2
        style={{
          fontFamily: "'EduDigits','Poppins','Hind Siliguri',system-ui,sans-serif",
          fontSize: 20,
          color: 'var(--heading)',
          margin: '0 0 8px',
        }}
      >
        {t({ bn: 'লগইন ছাড়াই ফ্রি মডেল টেস্ট ও কুইজ দিন', en: 'Take a free model test or quiz — no login' })}
      </h2>
      <p style={{ margin: '0 0 16px', color: 'var(--muted)', lineHeight: 1.7 }}>
        {t({
          bn: 'অতিথি হিসেবেই পরীক্ষা দিতে পারবেন — জমা দিলেই সাথে সাথে ফলাফল ও প্রতিটি প্রশ্নের ব্যাখ্যা দেখতে পাবেন। অতিথি হিসেবে ফলাফল অ্যাকাউন্টে সংরক্ষিত হবে না; অগ্রগতি সংরক্ষণ করতে চাইলে লগইন করুন।',
          en: 'You can take these tests as a guest — submit and see your result with an explanation for every question right away. Guest results are not saved to an account; sign in if you want your progress saved.',
        })}
      </p>
      {noteBn || noteEn ? (
        <p style={{ margin: '0 0 16px', color: 'var(--muted)', lineHeight: 1.7 }}>
          {t({ bn: noteBn ?? '', en: noteEn ?? noteBn ?? '' })}
        </p>
      ) : null}
      <div style={{ display: 'grid', gap: 12 }}>
        {GUEST_EXAM_OPTIONS.map((opt) => (
          <div
            key={opt.id}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid var(--line)',
              paddingTop: 12,
            }}
          >
            <div style={{ flex: '1 1 260px' }}>
              <div style={{ fontWeight: 700, color: 'var(--heading)' }}>
                {lang === 'bn' ? opt.titleBn : opt.titleEn}
              </div>
              <div style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                {lang === 'bn' ? opt.bodyBn : opt.bodyEn}
              </div>
            </div>
            <LinkButton to={opt.to} size="sm">
              {t({ bn: 'পরীক্ষা দিন', en: 'Take the test' })}
            </LinkButton>
          </div>
        ))}
      </div>
      <p style={{ margin: '16px 0 0', color: 'var(--muted)', fontSize: 14 }}>
        {lang === 'bn' ? (
          <>
            অগ্রগতি ও ফলাফল সংরক্ষণ করতে{' '}
            <Link to="/login" state={back} style={{ fontWeight: 600 }}>
              লগইন করুন
            </Link>{' '}
            — রেজিস্ট্রেশন ফ্রি।
          </>
        ) : (
          <>
            To save your progress and results,{' '}
            <Link to="/login" state={back} style={{ fontWeight: 600 }}>
              sign in
            </Link>{' '}
            — registration is free.
          </>
        )}
      </p>
    </Card>
  );
}
