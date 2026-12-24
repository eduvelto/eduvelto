// Eduvelto Speak — Adventure Path game (Phase B, 1 Dec 2026).
//
// The lesson path itself as a playable animated journey: a 12-stop
// board built from verified BCS English questions. Answer the
// question at each stop to move Mithu forward; star stops (4, 8, 12)
// earn +2 XP each, and the treasure at the end is +15 XP + 5 gems.
// 3 hearts — a wrong answer costs a heart and the stop stays.

import { useMemo, useRef, useState } from 'react';
import { PageShell } from '../../../components/PageShell';
import { Breadcrumb } from '../../../components/Breadcrumb';
import { useLanguage } from '../../../i18n/LanguageContext';
import { pickQuizQuestions } from '../../../lib/speakGames';
import { awardXp, completeGame, loadSpeakState } from '../../../lib/speakProgress';
import GameSummary from '../../../components/speak/GameSummary';
import MithuMascot from '../../../components/speak/MithuMascot';
import SpeakStatsBar from '../../../components/speak/SpeakStatsBar';

const STOPS = 12;
const STAR_STOPS = [3, 7, 11];
const LETTERS = ['A', 'B', 'C', 'D'] as const;

export default function AdventurePathGame() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const questions = useMemo(() => pickQuizQuestions(STOPS, seed), [seed]);
  const [stop, setStop] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [picked, setPicked] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState(false);
  const [reward, setReward] = useState<{ xp: number; gems: number; newAchievements: string[] } | null>(null);
  const savedRef = useRef(false);

  const q = questions[stop];
  const correctIndex = q ? LETTERS.indexOf(q.correctLetter) : -1;

  function finish(): void {
    if (savedRef.current) return;
    savedRef.current = true;
    const res = completeGame(loadSpeakState(), 0, { adventure: true });
    setState(res.state);
    setReward({ xp: res.reward.xp, gems: res.reward.gems, newAchievements: res.newAchievements });
    setDone(true);
  }

  function pick(i: number): void {
    if (picked !== null || !q) return;
    setPicked(i);
    if (i === correctIndex) {
      window.setTimeout(() => {
        const nextStop = stop + 1;
        if (STAR_STOPS.includes(stop)) {
          const bonus = awardXp(loadSpeakState(), 2);
          setState(bonus.state);
        }
        if (nextStop >= STOPS) finish();
        else {
          setStop(nextStop);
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
    setStop(0);
    setHearts(3);
    setPicked(null);
    setFailed(false);
    savedRef.current = false;
  }

  function replay(): void {
    setSeed(Math.floor(Math.random() * 1e9));
    retry();
    setDone(false);
    setReward(null);
  }

  // Snake board: 4 columns × 3 rows, alternating direction.
  function stopPosition(i: number): { row: number; col: number } {
    const row = Math.floor(i / 4);
    const col = row % 2 === 0 ? i % 4 : 3 - (i % 4);
    return { row, col };
  }

  return (
    <PageShell titleBn="অভিযান পথ" titleEn="Adventure Path" wide maxWidth={760}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? 'খেলার ঘর' : 'Games', to: '/english-course/speak/games' },
          { label: lang === 'bn' ? 'অভিযান পথ' : 'Adventure Path' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      {done && reward ? (
        <GameSummary
          titleBn="অভিযান পথ"
          titleEn="Adventure Path"
          correct={STOPS}
          total={STOPS}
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
            {lang === 'bn' ? 'আবার চেষ্টা করুন — গুপ্তধন অপেক্ষা করছে!' : 'Try again — the treasure is waiting!'}
          </p>
          <button type="button" className="ev-speak-check" onClick={retry}>
            {lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Try again'}
          </button>
        </div>
      ) : q ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0 8px' }}>
            <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0 }}>
              {lang === 'bn' ? `থাম ${stop + 1} / ${STOPS}` : `Stop ${stop + 1} / ${STOPS}`}
            </p>
            <span role="img" aria-label={lang === 'bn' ? `${hearts}টি হার্ট বাকি` : `${hearts} hearts left`} style={{ fontSize: 16, whiteSpace: 'nowrap' }}>
              {'♥'.repeat(hearts)}
              {'♡'.repeat(Math.max(0, 3 - hearts))}
            </span>
          </div>
          <div
            className="ev-speak-board"
            role="img"
            aria-label={lang === 'bn' ? `অগ্রগতি: থাম ${stop + 1} / ${STOPS}` : `Progress: stop ${stop + 1} of ${STOPS}`}
          >
            {Array.from({ length: STOPS }, (_, i) => {
              const { row, col } = stopPosition(i);
              const isStar = STAR_STOPS.includes(i);
              return (
                <div
                  key={i}
                  className={`ev-speak-board__stop${i < stop ? ' ev-speak-board__stop--done' : ''}${i === stop ? ' ev-speak-board__stop--current' : ''}`}
                  style={{ gridRow: row + 1, gridColumn: col + 1 }}
                  aria-hidden="true"
                >
                  {i === stop ? (
                    <span className="ev-speak-board__mithu">
                      <MithuMascot mood="happy" size={40} />
                    </span>
                  ) : isStar ? (
                    '⭐'
                  ) : i < stop ? (
                    '✓'
                  ) : (
                    i + 1
                  )}
                </div>
              );
            })}
          </div>
          <p style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.6, color: 'var(--heading)', margin: '12px 0' }}>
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
