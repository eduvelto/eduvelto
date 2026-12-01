// Eduvelto Speak — Spelling Challenge game (Phase B, 1 Dec 2026).
//
// Arrange the jumbled letters into the right spelling: 10 rounds,
// words from the verified L1+L2 lesson vocabulary (single words
// only). The Bangla meaning is shown as the clue.

import { useMemo, useRef, useState } from 'react';
import { PageShell } from '../../../components/PageShell';
import { Breadcrumb } from '../../../components/Breadcrumb';
import { useLanguage } from '../../../i18n/LanguageContext';
import { pickGameWords, seededShuffle } from '../../../lib/speakGames';
import { completeGame, loadSpeakState } from '../../../lib/speakProgress';
import GameSummary from '../../../components/speak/GameSummary';
import TilePicker from '../../../components/speak/TilePicker';
import MithuMascot from '../../../components/speak/MithuMascot';
import SpeakStatsBar from '../../../components/speak/SpeakStatsBar';

const ROUNDS = 10;

export default function SpellingGame() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const words = useMemo(() => pickGameWords(ROUNDS, seed, true), [seed]);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string[] | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const [reward, setReward] = useState<{ xp: number; gems: number; newAchievements: string[] } | null>(null);
  const savedRef = useRef(false);

  const word = words[round];
  const letters = useMemo(() => {
    if (!word) return [];
    const arr = seededShuffle(word.en.toLowerCase().split(''), seed + round * 13 + 5);
    // A shuffle that accidentally spells the word is no challenge.
    if (arr.join('') === word.en.toLowerCase() && arr.length > 1) {
      [arr[0], arr[1]] = [arr[1], arr[0]];
    }
    return arr;
  }, [word, seed, round]);

  function finish(totalCorrect: number): void {
    if (savedRef.current) return;
    savedRef.current = true;
    const res = completeGame(loadSpeakState(), totalCorrect);
    setState(res.state);
    setReward({ xp: res.reward.xp, gems: res.reward.gems, newAchievements: res.newAchievements });
    setDone(true);
  }

  function submit(pickedLetters: string[]): void {
    if (!word) return;
    const ok = pickedLetters.join('') === word.en.toLowerCase();
    setPicked(pickedLetters);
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
    <PageShell titleBn="বানান চ্যালেঞ্জ" titleEn="Spelling Challenge" wide maxWidth={760}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course/speak' },
          { label: lang === 'bn' ? 'খেলার ঘর' : 'Games', to: '/english-course/speak/games' },
          { label: lang === 'bn' ? 'বানান চ্যালেঞ্জ' : 'Spelling Challenge' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      {done && reward ? (
        <GameSummary
          titleBn="বানান চ্যালেঞ্জ"
          titleEn="Spelling Challenge"
          correct={correct}
          total={ROUNDS}
          xp={reward.xp}
          gems={reward.gems}
          newAchievements={reward.newAchievements}
          onReplay={replay}
        />
      ) : word ? (
        <div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '16px 0' }}>
            <MithuMascot mood="happy" size={64} />
            <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: 0 }}>
              {lang === 'bn'
                ? `রাউন্ড ${round + 1} / ${ROUNDS} — “${word.bn}”-এর ইংরেজি বানানটি সাজাও।`
                : `Round ${round + 1} / ${ROUNDS} — spell the English word for “${word.bn}”.`}
            </p>
          </div>
          {picked === null ? (
            <TilePicker key={`spell-${round}-${seed}`} tiles={letters} disabled={false} onSubmit={submit} />
          ) : (
            <div className={picked.join('') === word.en.toLowerCase() ? 'ev-speak-feedback ev-speak-feedback--ok' : 'ev-speak-feedback ev-speak-feedback--wrong'} role="status">
              <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>
                {picked.join('') === word.en.toLowerCase()
                  ? lang === 'bn'
                    ? 'ঠিক হয়েছে!'
                    : 'Correct!'
                  : lang === 'bn'
                    ? `সঠিক বানান: ${word.en}`
                    : `Correct spelling: ${word.en}`}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </PageShell>
  );
}
