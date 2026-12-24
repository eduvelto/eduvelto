// Eduvelto Speak — Word Matching game (Phase B, 1 Dec 2026).
//
// Match English words with their Bangla meanings: 3 rounds × 6
// pairs from the verified L1+L2 lesson vocabulary. A pair matched
// on the first try scores; a missed pair can still be finished
// (learning first, points second).

import { useMemo, useRef, useState } from 'react';
import { PageShell } from '../../../components/PageShell';
import { Breadcrumb } from '../../../components/Breadcrumb';
import { useLanguage } from '../../../i18n/LanguageContext';
import { pickGameWords, seededShuffle } from '../../../lib/speakGames';
import { completeGame, loadSpeakState } from '../../../lib/speakProgress';
import GameSummary from '../../../components/speak/GameSummary';
import MithuMascot from '../../../components/speak/MithuMascot';
import SpeakStatsBar from '../../../components/speak/SpeakStatsBar';

const PAIRS_PER_ROUND = 6;
const ROUNDS = 3;

export default function WordMatchingGame() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const words = useMemo(() => pickGameWords(PAIRS_PER_ROUND * ROUNDS, seed), [seed]);
  const rounds = useMemo(() => {
    const out = [];
    for (let r = 0; r < ROUNDS; r += 1) out.push(words.slice(r * PAIRS_PER_ROUND, (r + 1) * PAIRS_PER_ROUND));
    return out;
  }, [words]);
  const [round, setRound] = useState(0);
  const [pickedLeft, setPickedLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [missed, setMissed] = useState<Set<string>>(new Set());
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const [reward, setReward] = useState<{ xp: number; gems: number; newAchievements: string[] } | null>(null);
  const savedRef = useRef(false);

  const pairs = rounds[round] ?? [];
  const left = useMemo(() => seededShuffle(pairs.map((p) => p.en), seed + round * 7 + 1), [pairs, seed, round]);
  const right = useMemo(() => seededShuffle(pairs.map((p) => p.bn), seed + round * 7 + 2), [pairs, seed, round]);
  const byEn = useMemo(() => new Map(pairs.map((p) => [p.en, p.bn])), [pairs]);

  function finish(totalCorrect: number): void {
    if (savedRef.current) return;
    savedRef.current = true;
    const res = completeGame(loadSpeakState(), totalCorrect);
    setState(res.state);
    setReward({ xp: res.reward.xp, gems: res.reward.gems, newAchievements: res.newAchievements });
    setDone(true);
  }

  function tapRight(bn: string): void {
    if (pickedLeft === null || done) return;
    if (byEn.get(pickedLeft) === bn) {
      const next = new Set(matched);
      next.add(pickedLeft);
      setMatched(next);
      setPickedLeft(null);
      let totalCorrect = correct;
      if (!missed.has(pickedLeft)) {
        totalCorrect = correct + 1;
        setCorrect(totalCorrect);
      }
      if (next.size === pairs.length) {
        if (round + 1 >= ROUNDS) finish(totalCorrect);
        else {
          setRound((r) => r + 1);
          setMatched(new Set());
          setMissed(new Set());
          setPickedLeft(null);
        }
      }
    } else {
      setMissed((m) => new Set(m).add(pickedLeft));
      setPickedLeft(null);
    }
  }

  function replay(): void {
    setSeed(Math.floor(Math.random() * 1e9));
    setRound(0);
    setPickedLeft(null);
    setMatched(new Set());
    setMissed(new Set());
    setCorrect(0);
    setDone(false);
    setReward(null);
    savedRef.current = false;
  }

  return (
    <PageShell titleBn="শব্দ মেলানো" titleEn="Word Matching" wide maxWidth={760}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? 'খেলার ঘর' : 'Games', to: '/english-course/speak/games' },
          { label: lang === 'bn' ? 'শব্দ মেলানো' : 'Word Matching' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      {done && reward ? (
        <GameSummary
          titleBn="শব্দ মেলানো"
          titleEn="Word Matching"
          correct={correct}
          total={PAIRS_PER_ROUND * ROUNDS}
          xp={reward.xp}
          gems={reward.gems}
          newAchievements={reward.newAchievements}
          onReplay={replay}
        />
      ) : (
        <div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '16px 0' }}>
            <MithuMascot mood="happy" size={64} />
            <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: 0 }}>
              {lang === 'bn'
                ? `রাউন্ড ${round + 1} / ${ROUNDS} — বামের শব্দ চাপুন, তারপর ডানের সঠিক অর্থটি চাপুন। প্রথম চেষ্টায় মেলালে পয়েন্ট!`
                : `Round ${round + 1} / ${ROUNDS} — tap a word on the left, then its meaning on the right. First-try matches score!`}
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div style={{ display: 'grid', gap: 8, alignContent: 'start', minWidth: 0 }}>
              {left.map((en) => (
                <button
                  key={en}
                  type="button"
                  disabled={matched.has(en)}
                  aria-pressed={pickedLeft === en}
                  aria-label={matched.has(en) ? `${en} — ${lang === 'bn' ? 'মিলেছে' : 'matched'}` : undefined}
                  onClick={() => setPickedLeft(en)}
                  className={`ev-speak-match${pickedLeft === en ? ' ev-speak-match--picked' : ''}${matched.has(en) ? ' ev-speak-match--done' : ''}`}
                >
                  {en}
                  {matched.has(en) ? ' ✓' : ''}
                </button>
              ))}
            </div>
            <div style={{ display: 'grid', gap: 8, alignContent: 'start', minWidth: 0 }}>
              {right.map((bn) => {
                const doneFor = pairs.some((p) => p.bn === bn && matched.has(p.en));
                return (
                  <button
                    key={bn}
                    type="button"
                    disabled={pickedLeft === null || doneFor}
                    onClick={() => tapRight(bn)}
                    className={`ev-speak-match${doneFor ? ' ev-speak-match--done' : ''}`}
                  >
                    {bn}
                    {doneFor ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
