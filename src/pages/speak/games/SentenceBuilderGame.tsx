// Eduvelto Speak — Sentence Builder game (Phase B, 1 Dec 2026).
//
// Arrange words into a correct sentence: 5 rounds, sentences from
// the verified L1+L2 dialogues (3–8 words). The Bangla meaning is
// shown as the clue; tiles are the sentence's own words, shuffled.

import { useMemo, useRef, useState } from 'react';
import { PageShell } from '../../../components/PageShell';
import { Breadcrumb } from '../../../components/Breadcrumb';
import { useLanguage } from '../../../i18n/LanguageContext';
import { pickGameSentences, seededShuffle } from '../../../lib/speakGames';
import { completeGame, loadSpeakState } from '../../../lib/speakProgress';
import GameSummary from '../../../components/speak/GameSummary';
import TilePicker from '../../../components/speak/TilePicker';
import MithuMascot from '../../../components/speak/MithuMascot';
import SpeakStatsBar from '../../../components/speak/SpeakStatsBar';

const ROUNDS = 5;

export default function SentenceBuilderGame() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const sentences = useMemo(() => pickGameSentences(ROUNDS, seed, true), [seed]);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string[] | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const [reward, setReward] = useState<{ xp: number; gems: number; newAchievements: string[] } | null>(null);
  const savedRef = useRef(false);

  const sentence = sentences[round];
  const tiles = useMemo(() => {
    if (!sentence) return [];
    const words = sentence.en.split(' ').filter(Boolean);
    const arr = seededShuffle(words, seed + round * 17 + 3);
    if (arr.join(' ') === sentence.en && arr.length > 1) {
      [arr[0], arr[1]] = [arr[1], arr[0]];
    }
    return arr;
  }, [sentence, seed, round]);

  function finish(totalCorrect: number): void {
    if (savedRef.current) return;
    savedRef.current = true;
    const res = completeGame(loadSpeakState(), totalCorrect);
    setState(res.state);
    setReward({ xp: res.reward.xp, gems: res.reward.gems, newAchievements: res.newAchievements });
    setDone(true);
  }

  function submit(pickedWords: string[]): void {
    if (!sentence) return;
    const ok = pickedWords.join(' ') === sentence.en;
    setPicked(pickedWords);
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
    }, 900);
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
    <PageShell titleBn="বাক্য গঠন" titleEn="Sentence Builder" wide maxWidth={760}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course/speak' },
          { label: lang === 'bn' ? 'খেলার ঘর' : 'Games', to: '/english-course/speak/games' },
          { label: lang === 'bn' ? 'বাক্য গঠন' : 'Sentence Builder' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      {done && reward ? (
        <GameSummary
          titleBn="বাক্য গঠন"
          titleEn="Sentence Builder"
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
                ? `রাউন্ড ${round + 1} / ${ROUNDS} — “${sentence.bn}” বাক্যটি সঠিক ক্রমে সাজাও।`
                : `Round ${round + 1} / ${ROUNDS} — build the sentence for “${sentence.bn}”.`}
            </p>
          </div>
          {picked === null ? (
            <TilePicker key={`builder-${round}-${seed}`} tiles={tiles} disabled={false} onSubmit={submit} />
          ) : (
            <div className={picked.join(' ') === sentence.en ? 'ev-speak-feedback ev-speak-feedback--ok' : 'ev-speak-feedback ev-speak-feedback--wrong'} role="status">
              <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>
                {picked.join(' ') === sentence.en
                  ? lang === 'bn'
                    ? 'ঠিক হয়েছে!'
                    : 'Correct!'
                  : lang === 'bn'
                    ? `সঠিক বাক্য: ${sentence.en}`
                    : `Correct sentence: ${sentence.en}`}
              </div>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{sentence.bn}</p>
            </div>
          )}
        </div>
      ) : null}
    </PageShell>
  );
}
