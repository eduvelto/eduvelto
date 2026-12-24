// Eduvelto Speak — speaking roleplay (Phase B, 1 Dec 2026).
//
// Choose the right reply in a real situation, then say it aloud
// with the mic (Speech Recognition only, heard text shown, NO fake
// AI pronunciation scoring — same rule as the lessons). Scenarios
// and lines come from the verified Level 1 dialogues. A wrong reply
// shows the correct one + explanation, and the learner still says
// the correct reply aloud before moving on (practice, no hearts).

import { useRef, useState } from 'react';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Button, LinkButton } from '../../components/ui';
import { useLanguage } from '../../i18n/LanguageContext';
import ListenButton from '../../components/english/ListenButton';
import SpeakAndSee from '../../components/english/SpeakAndSee';
import { SPEAK_ROLEPLAYS, speakRoleplayById, type RoleplayScenario } from '../../lib/speakRoleplay';
import { completeRoleplay, loadSpeakState, type SpeakState } from '../../lib/speakProgress';
import MithuMascot from '../../components/speak/MithuMascot';
import SpeakStatsBar from '../../components/speak/SpeakStatsBar';

export default function SpeakRoleplayPage() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());
  const [scenarioId, setScenarioId] = useState<string | null>(null);
  const [turn, setTurn] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [said, setSaid] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);
  const [reward, setReward] = useState<{ state: SpeakState } | null>(null);
  const savedRef = useRef(false);

  const scenario: RoleplayScenario | undefined = scenarioId ? speakRoleplayById(scenarioId) : undefined;
  const current = scenario?.turns[turn];
  const pickedCorrect = picked !== null && current ? picked === current.answerIndex : false;

  function start(id: string): void {
    setScenarioId(id);
    setTurn(0);
    setPicked(null);
    setSaid(false);
    setCorrectCount(0);
    setDone(false);
    setReward(null);
    savedRef.current = false;
  }

  function finish(): void {
    if (savedRef.current) return;
    savedRef.current = true;
    const awarded = completeRoleplay(loadSpeakState());
    setState(awarded.state);
    setReward({ state: awarded.state });
    setDone(true);
  }

  function nextTurn(): void {
    if (!scenario) return;
    if (turn + 1 >= scenario.turns.length) finish();
    else {
      setTurn((t) => t + 1);
      setPicked(null);
      setSaid(false);
    }
  }

  return (
    <PageShell titleBn="রোলপ্লে — বাস্তব কথোপকথন" titleEn="Roleplay — Real Conversations" wide maxWidth={760}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? 'রোলপ্লে' : 'Roleplay' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      {!scenario ? (
        <div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', margin: '16px 0', flexWrap: 'wrap' }}>
            <MithuMascot mood="happy" size={96} />
            <p style={{ flex: 1, minWidth: 220, fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: 0 }}>
              {lang === 'bn'
                ? 'বাস্তব পরিস্থিতি বেছে নাও। মিঠু কিছু বলবে — সঠিক উত্তরটি বেছে নিয়ে মাইকে বলে শোনাও।'
                : 'Pick a real situation. Mithu will say something — choose the right reply and say it aloud into the mic.'}
            </p>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            {SPEAK_ROLEPLAYS.map((s) => (
              <button
                key={s.id}
                type="button"
                className="ev-speak-option"
                onClick={() => start(s.id)}
                style={{ textAlign: 'left' }}
              >
                <span style={{ fontWeight: 700, display: 'block' }}>{lang === 'bn' ? s.titleBn : s.titleEn}</span>
                <span style={{ fontSize: 14, color: 'var(--muted)' }}>{lang === 'bn' ? s.placeBn : s.placeEn}</span>
              </button>
            ))}
          </div>
        </div>
      ) : done && reward ? (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <MithuMascot mood="cheering" size={120} />
          </div>
          <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '16px 0 8px' }}>
            {lang === 'bn' ? 'রোলপ্লে শেষ — চমৎকার!' : 'Roleplay complete — great!'}
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--heading)', margin: '0 0 8px' }}>
            {lang === 'bn'
              ? `${correctCount}/${scenario.turns.length} ঠিক · +10 XP · ধারা ${reward.state.streak} দিনের`
              : `${correctCount}/${scenario.turns.length} right · +10 XP · streak ${reward.state.streak} days`}
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 16 }}>
            <Button onClick={() => setScenarioId(null)}>
              {lang === 'bn' ? 'আরেকটি রোলপ্লে' : 'Another roleplay'}
            </Button>
            <LinkButton to="/english-course" variant="outline">
              {lang === 'bn' ? 'পথে ফিরুন' : 'Back to the path'}
            </LinkButton>
          </div>
        </div>
      ) : current ? (
        <div>
          <h2 style={{ fontSize: 19, margin: '16px 0 4px', color: 'var(--heading)' }}>
            {lang === 'bn' ? scenario.titleBn : scenario.titleEn}
          </h2>
          <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 16px' }}>
            {lang === 'bn' ? scenario.placeBn : scenario.placeEn}
            {' · '}
            {lang === 'bn' ? `পালা ${turn + 1} / ${scenario.turns.length}` : `Turn ${turn + 1} / ${scenario.turns.length}`}
          </p>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 16 }}>
            <MithuMascot mood={picked !== null ? (pickedCorrect ? 'cheering' : 'thinking') : 'happy'} size={64} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--heading)', margin: '0 0 4px', lineHeight: 1.6 }}>
                “{current.mithuEn}”
              </p>
              <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 8px' }}>{current.mithuBn}</p>
              <ListenButton text={current.mithuEn} labelBn="শুনুন" labelEn="Listen" />
            </div>
          </div>
          {picked === null ? (
            <>
              <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--heading)', margin: '0 0 8px' }}>
                {lang === 'bn' ? 'তোমার উত্তরটি বেছে নাও' : 'Choose your reply'}
              </p>
              <div style={{ display: 'grid', gap: 8 }}>
                {current.choices.map((c, i) => (
                  <button
                    key={i}
                    type="button"
                    className="ev-speak-option"
                    onClick={() => {
                      setPicked(i);
                      if (i === current.answerIndex) setCorrectCount((n) => n + 1);
                    }}
                  >
                    {c}
                    <span style={{ display: 'block', fontSize: 14, color: 'var(--muted)' }}>{current.choicesBn[i]}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div>
              <div className={pickedCorrect ? 'ev-speak-feedback ev-speak-feedback--ok' : 'ev-speak-feedback ev-speak-feedback--wrong'} role="status">
                <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>
                  {pickedCorrect
                    ? lang === 'bn'
                      ? 'ঠিক হয়েছে!'
                      : 'Correct!'
                    : lang === 'bn'
                      ? 'সঠিক উত্তর দেখুন'
                      : 'See the correct answer'}
                </div>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>
                  {lang === 'bn' ? current.explainBn : current.explainEn}
                </p>
              </div>
              <p style={{ fontSize: 15, color: 'var(--muted)', margin: '12px 0' }}>
                {lang === 'bn'
                  ? `এবার সঠিক উত্তরটি মাইকে বলো: “${current.choices[current.answerIndex]}”`
                  : `Now say the correct reply aloud: “${current.choices[current.answerIndex]}”`}
              </p>
              <SpeakAndSee modelEn={current.choices[current.answerIndex]} />
              <div style={{ marginTop: 12 }}>
                <button
                  type="button"
                  className="ev-speak-check"
                  disabled={said}
                  onClick={() => {
                    setSaid(true);
                    nextTurn();
                  }}
                >
                  {lang === 'bn' ? 'বলেছি — পরের পালা' : 'I said it — next turn'}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </PageShell>
  );
}
