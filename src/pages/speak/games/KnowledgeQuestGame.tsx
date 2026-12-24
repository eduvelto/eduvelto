// Eduvelto Speak — Knowledge Quest game (Phase B, 1 Dec 2026).
//
// Answer verified questions to unlock each step: 10 steps from the
// verified BCS English question bank. 3 hearts — a wrong answer
// costs a heart and the same step stays. The path shows every step.

import { useMemo, useRef, useState } from 'react';
import { PageShell } from '../../../components/PageShell';
import { Breadcrumb } from '../../../components/Breadcrumb';
import { useLanguage } from '../../../i18n/LanguageContext';
import { pickQuizQuestions } from '../../../lib/speakGames';
import { completeGame, loadSpeakState } from '../../../lib/speakProgress';
import GameSummary from '../../../components/speak/GameSummary';
import MithuMascot from '../../../components/speak/MithuMascot';
import SpeakStatsBar from '../../../components/speak/SpeakStatsBar';

const STEPS = 10;
const LETTERS = ['A', 'B', 'C', 'D'] as const;

export default function KnowledgeQuestGame() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const questions = useMemo(() => pickQuizQuestions(STEPS, seed), [seed]);
  const [step, setStep] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState(false);
  const [reward, setReward] = useState<{ xp: number; gems: number; newAchievements: string[] } | null>(null);
  const savedRef = useRef(false);

  const q = questions[step];
  const correctIndex = q ? LETTERS.indexOf(q.correctLetter) : -1;

  function finish(totalCorrect: number): void {
    if (savedRef.current) return;
    savedRef.current = true;
    const res = completeGame(loadSpeakState(), totalCorrect);
    setState(res.state);
    setReward({ xp: res.reward.xp, gems: res.reward.gems, newAchievements: res.newAchievements });
    setDone(true);
  }

  function pick(i: number): void {
    if (picked !== null || !q) return;
    setPicked(i);
    if (i === correctIndex) {
      const totalCorrect = correct + 1;
      setCorrect(totalCorrect);
      window.setTimeout(() => {
        if (step + 1 >= STEPS) finish(totalCorrect);
        else {
          setStep((s) => s + 1);
          setPicked(null);
        }
      }, 900);
    } else {
      const nextHearts = hearts - 1;
      window.setTimeout(() => {
        if (nextHearts <= 0) {
          setHearts(0);
          setFailed(true);
        } else {
          setHearts(nextHearts);
          setPicked(null);
        }
      }, 1200);
    }
  }

  function retry(): void {
    setStep(0);
    setHearts(3);
    setPicked(null);
    setCorrect(0);
    setFailed(false);
    savedRef.current = false;
  }

  function replay(): void {
    setSeed(Math.floor(Math.random() * 1e9));
    retry();
    setDone(false);
    setReward(null);
  }

  return (
    <PageShell titleBn="জ্ঞান অভিযান" titleEn="Knowledge Quest" wide maxWidth={760}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? 'খেলার ঘর' : 'Games', to: '/english-course/speak/games' },
          { label: lang === 'bn' ? 'জ্ঞান অভিযান' : 'Knowledge Quest' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      {done && reward ? (
        <GameSummary
          titleBn="জ্ঞান অভিযান"
          titleEn="Knowledge Quest"
          correct={correct}
          total={STEPS}
          xp={reward.xp}
          gems={reward.gems}
          newAchievements={reward.newAchievements}
          onReplay={replay}
        />
      ) : failed ? (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <MithuMascot mood="thinking" size={120} />
          </div>
          <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '16px 0 8px' }}>
            {lang === 'bn' ? 'হার্ট শেষ হয়ে গেছে!' : 'Out of hearts!'}
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: '0 0 20px' }}>
            {lang === 'bn' ? 'আবার চেষ্টা করুন — এবার পথটি শেষ হবে!' : 'Try again — you will finish the path!'}
          </p>
          <button type="button" className="ev-speak-check" onClick={retry}>
            {lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Try again'}
          </button>
        </div>
      ) : q ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0' }}>
            <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0 }}>
              {lang === 'bn' ? `ধাপ ${step + 1} / ${STEPS}` : `Step ${step + 1} / ${STEPS}`}
            </p>
            <span role="img" aria-label={lang === 'bn' ? `${hearts}টি হার্ট বাকি` : `${hearts} hearts left`} style={{ fontSize: 16, whiteSpace: 'nowrap' }}>
              {'♥'.repeat(hearts)}
              {'♡'.repeat(Math.max(0, 3 - hearts))}
            </span>
          </div>
          <div
            className="ev-speak-quest"
            style={{ marginBottom: 16 }}
            role="img"
            aria-label={lang === 'bn' ? `অগ্রগতি: ধাপ ${step + 1} / ${questions.length}` : `Progress: step ${step + 1} of ${questions.length}`}
          >
            {questions.map((_, i) => (
              <span
                key={i}
                className={`ev-speak-quest__step${i < step ? ' ev-speak-quest__step--done' : ''}${i === step ? ' ev-speak-quest__step--current' : ''}`}
                aria-hidden="true"
              >
                {i < step ? '✓' : i + 1}
              </span>
            ))}
          </div>
          <p style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.6, color: 'var(--heading)', margin: '0 0 12px' }}>
            {q.questionText}
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            {q.options.map((opt, i) => (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                onClick={() => pick(i)}
                className={`ev-speak-option${picked === i ? (i === correctIndex ? ' ev-speak-option--ok' : ' ev-speak-option--wrong') : ''}${picked !== null && i === correctIndex ? ' ev-speak-option--ok' : ''}`}
                aria-label={`${LETTERS[i]}. ${opt.text}${picked !== null && i === correctIndex ? ` — ${lang === 'bn' ? 'সঠিক উত্তর' : 'correct answer'}` : picked === i ? ` — ${lang === 'bn' ? 'আপনার উত্তর, ভুল' : 'your answer, wrong'}` : ''}`}
              >
                <span style={{ fontWeight: 700, marginRight: 8 }}>{LETTERS[i]}.</span>
                {opt.text}
                {picked !== null && i === correctIndex ? ' ✓' : picked === i ? ' ✗' : ''}
              </button>
            ))}
          </div>
          {picked !== null && picked !== correctIndex && (
            <div className="ev-speak-feedback ev-speak-feedback--wrong" role="status" style={{ marginTop: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>
                {lang === 'bn' ? 'ভুল হয়েছে — সঠিক উত্তরটি দেখুন' : 'Wrong — see the correct answer'}
              </div>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>
                {LETTERS[correctIndex]}. {q.options[correctIndex]?.text}
              </p>
            </div>
          )}
        </div>
      ) : null}
    </PageShell>
  );
}
