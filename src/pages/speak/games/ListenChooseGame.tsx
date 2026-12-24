// Eduvelto Speak — Listen & Choose game (Phase B, 1 Dec 2026).
//
// Hear a sentence (browser TTS), then pick the right written one:
// 5 rounds, sentences from the verified L1+L2 dialogues. The two
// distractors are other real sentences from the same pool.

import { useMemo, useRef, useState } from 'react';
import { PageShell } from '../../../components/PageShell';
import { Breadcrumb } from '../../../components/Breadcrumb';
import { useLanguage } from '../../../i18n/LanguageContext';
import ListenButton from '../../../components/english/ListenButton';
import { pickGameSentences, seededShuffle } from '../../../lib/speakGames';
import { completeGame, loadSpeakState } from '../../../lib/speakProgress';
import GameSummary from '../../../components/speak/GameSummary';
import MithuMascot from '../../../components/speak/MithuMascot';
import SpeakStatsBar from '../../../components/speak/SpeakStatsBar';

const ROUNDS = 5;

export default function ListenChooseGame() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const sentences = useMemo(() => pickGameSentences(ROUNDS, seed), [seed]);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const [reward, setReward] = useState<{ xp: number; gems: number; newAchievements: string[] } | null>(null);
  const savedRef = useRef(false);

  const sentence = sentences[round];
  const options = useMemo(() => {
    if (!sentence) return [];
    const others = sentences.filter((s) => s.en !== sentence.en).slice(0, 2);
    return seededShuffle([sentence.en, ...others.map((s) => s.en)], seed + round * 19 + 7);
  }, [sentence, sentences, seed, round]);

  function finish(totalCorrect: number): void {
    if (savedRef.current) return;
    savedRef.current = true;
    const res = completeGame(loadSpeakState(), totalCorrect);
    setState(res.state);
    setReward({ xp: res.reward.xp, gems: res.reward.gems, newAchievements: res.newAchievements });
    setDone(true);
  }

  function pick(i: number): void {
    if (picked !== null || !sentence) return;
    const ok = options[i] === sentence.en;
    setPicked(i);
    let totalCorrect = correct;
    if (ok) {
      totalCorrect = correct + 1;
      setCorrect(totalCorrect);
    }
    window.setTimeout(() => {
      if (round + 1 >= ROUNDS) finish(totalCorrect);
      else {
        setRound((r) => r + 1);
        setPicked(null);
      }
    }, 1200);
  }

  function replay(): void {
    setSeed(Math.floor(Math.random() * 1e9));
    setRound(0);
    setPicked(null);
    setCorrect(0);
    setDone(false);
    setReward(null);
    savedRef.current = false;
  }

  return (
    <PageShell titleBn="শুনে বেছে নাও" titleEn="Listen & Choose" wide maxWidth={760}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? 'খেলার ঘর' : 'Games', to: '/english-course/speak/games' },
          { label: lang === 'bn' ? 'শুনে বেছে নাও' : 'Listen & Choose' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      {done && reward ? (
        <GameSummary
          titleBn="শুনে বেছে নাও"
          titleEn="Listen & Choose"
          correct={correct}
          total={ROUNDS}
          xp={reward.xp}
          gems={reward.gems}
          newAchievements={reward.newAchievements}
          onReplay={replay}
        />
      ) : sentence ? (
        <div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '16px 0' }}>
            <MithuMascot mood="happy" size={64} />
            <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: 0 }}>
              {lang === 'bn'
                ? `রাউন্ড ${round + 1} / ${ROUNDS} — বাক্যটি শুনুন, তারপর সঠিক লেখাটি বেছে নিন।`
                : `Round ${round + 1} / ${ROUNDS} — listen to the sentence, then pick the matching text.`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <ListenButton text={sentence.en} labelBn="শুনুন" labelEn="Listen" />
            <ListenButton text={sentence.en} labelBn="আস্তে শুনুন" labelEn="Slow" rate={0.7} />
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {options.map((opt, i) => (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                onClick={() => pick(i)}
                className={`ev-speak-option${picked === i ? (opt === sentence.en ? ' ev-speak-option--ok' : ' ev-speak-option--wrong') : ''}${picked !== null && opt === sentence.en ? ' ev-speak-option--ok' : ''}`}
                aria-label={`${opt}${picked !== null && opt === sentence.en ? ` — ${lang === 'bn' ? 'সঠিক উত্তর' : 'correct answer'}` : picked === i ? ` — ${lang === 'bn' ? 'আপনার উত্তর, ভুল' : 'your answer, wrong'}` : ''}`}
              >
                {opt}
                {picked !== null && opt === sentence.en ? ' ✓' : picked === i ? ' ✗' : ''}
              </button>
            ))}
          </div>
          {picked !== null && (
            <div className={options[picked] === sentence.en ? 'ev-speak-feedback ev-speak-feedback--ok' : 'ev-speak-feedback ev-speak-feedback--wrong'} role="status" style={{ marginTop: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>
                {options[picked] === sentence.en
                  ? lang === 'bn'
                    ? 'ঠিক হয়েছে!'
                    : 'Correct!'
                  : lang === 'bn'
                    ? 'সঠিক বাক্যটি দেখুন'
                    : 'See the correct sentence'}
              </div>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{sentence.bn}</p>
            </div>
          )}
        </div>
      ) : null}
    </PageShell>
  );
}
