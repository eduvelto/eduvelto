// Eduvelto Speak — exercise renderer (1 Dec 2026).
//
// One component renders every exercise kind: multiple choice,
// listening dictation (browser TTS), speaking (browser Speech
// Recognition via SpeakAndSee — heard text shown, NO score),
// matching, fill-in-the-blank and sentence ordering. Every answer
// gets immediate feedback (correct / correct answer +
// explanation). Speaking is SELF-ASSESSED: the learner taps
// "I said it" after speaking — there is no pronunciation score,
// and speaking never creates a mistake-bank entry.

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { MockQuestion } from '../../lib/jobAdmissionPrep';
import {
  exerciseToMockQuestion,
  joinTiles,
  normaliseSpoken,
  type FillExercise,
  type ListenExercise,
  type MatchExercise,
  type McqExercise,
  type OrderExercise,
  type SpeakExercise as SpeakExerciseData,
} from '../../lib/speakCourse';
import { playSpeakCorrect, playSpeakWrong } from '../../lib/speakSound';
import { useLanguage } from '../../i18n/LanguageContext';
import ListenButton, { speakEnglish } from '../english/ListenButton';
import SpeakAndSee from '../english/SpeakAndSee';

/** The English sentence worth hearing again after feedback — the
    correct answer read aloud. Matching has none (its words are
    heard by tapping them during the exercise). */
function feedbackHearText(exercise: SpeakExerciseData): string | null {
  switch (exercise.kind) {
    case 'mcq':
      return exercise.options[exercise.answerIndex] ?? null;
    case 'fill':
      return exercise.sentence.replace('___', exercise.options[exercise.answerIndex] ?? '');
    case 'listen':
      return exercise.text;
    case 'order':
      return joinTiles(exercise.answerTiles);
    case 'speak':
      return exercise.modelEn;
    case 'match':
      return null;
    default:
      return null;
  }
}

export interface ExerciseResult {
  correct: boolean;
  mockQuestion: MockQuestion | null;
}

interface SpeakExerciseProps {
  exercise: SpeakExerciseData;
  /** Called once, when the answer is submitted. */
  onDone: (result: ExerciseResult) => void;
  /** Called when the learner taps Continue after feedback. */
  onNext: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export default function SpeakExercise({ exercise, onDone, onNext }: SpeakExerciseProps) {
  const { lang } = useLanguage();
  const [feedback, setFeedback] = useState<null | { correct: boolean; note?: string }>(null);
  const doneRef = useRef(false);

  function finish(correct: boolean, mockQuestion: MockQuestion | null, note?: string): void {
    if (doneRef.current) return;
    doneRef.current = true;
    // A chime for a right answer, a low buzz
    // for a wrong one. Both obey the course sound switch.
    if (correct) playSpeakCorrect();
    else playSpeakWrong();
    setFeedback({ correct, note });
    onDone({ correct, mockQuestion });
  }

  const continueRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // Move keyboard / screen-reader focus to Continue when feedback
    // appears, so the result is announced in context.
    if (feedback !== null) continueRef.current?.focus({ preventScroll: false });
  }, [feedback]);

  const prompt = lang === 'bn' ? exercise.promptBn : exercise.promptEn;
  const explanation = lang === 'bn' ? exercise.explanationBn : exercise.explanationEn;
  const hearText = feedbackHearText(exercise);

  return (
    <div>
      <p style={{ fontSize: 15, color: 'var(--muted)', margin: '0 0 16px' }}>{prompt}</p>
      {exercise.kind === 'mcq' ? (
        <McqView exercise={exercise} disabled={feedback !== null} revealed={feedback !== null} onSubmit={(idx) => {
          const correct = idx === exercise.answerIndex;
          finish(correct, correct ? null : exerciseToMockQuestion(exercise));
        }} />
      ) : exercise.kind === 'fill' ? (
        <FillView exercise={exercise} disabled={feedback !== null} revealed={feedback !== null} onSubmit={(idx) => {
          const correct = idx === exercise.answerIndex;
          finish(correct, correct ? null : exerciseToMockQuestion(exercise));
        }} />
      ) : exercise.kind === 'listen' ? (
        <ListenView exercise={exercise} disabled={feedback !== null} onSubmit={(typed) => {
          const correct = normaliseSpoken(typed) === normaliseSpoken(exercise.text);
          finish(correct, correct ? null : exerciseToMockQuestion(exercise), typed);
        }} />
      ) : exercise.kind === 'speak' ? (
        <SpeakView exercise={exercise} onSubmit={() => finish(true, null)} />
      ) : exercise.kind === 'match' ? (
        <MatchView exercise={exercise} disabled={feedback !== null} onSubmit={(correct, missedPair) => {
          finish(correct, correct ? null : exerciseToMockQuestion(exercise, missedPair ?? undefined));
        }} />
      ) : (
        <OrderView exercise={exercise} disabled={feedback !== null} onSubmit={(picked) => {
          const correct = picked.join('|') === exercise.answerTiles.join('|');
          finish(correct, correct ? null : exerciseToMockQuestion(exercise));
        }} />
      )}
      {feedback !== null && (
        <div
          className={feedback.correct ? 'ev-speak-feedback ev-speak-feedback--ok' : 'ev-speak-feedback ev-speak-feedback--wrong'}
          role="status"
        >
          <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>
            {feedback.correct
              ? lang === 'bn'
                ? 'ঠিক হয়েছে!'
                : 'Correct!'
              : lang === 'bn'
                ? 'সঠিক উত্তর দেখুন'
                : 'See the correct answer'}
          </div>
          {feedback.note !== undefined && !feedback.correct ? (
            <p style={{ margin: '0 0 6px', fontSize: 15 }}>
              {lang === 'bn' ? `আপনি লিখেছেন: “${feedback.note}”` : `You typed: “${feedback.note}”`}
            </p>
          ) : null}
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{explanation}</p>
          {hearText !== null ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
              <ListenButton text={hearText} labelBn="সঠিক উত্তর শুনুন" labelEn="Hear the correct answer" />
              <span style={{ fontSize: 14, color: 'var(--muted)' }}>
                {lang === 'bn' ? 'অডিওটি আপনার ডিভাইসের তৈরি।' : 'Audio is generated by your device.'}
              </span>
            </div>
          ) : null}
          <button ref={continueRef} type="button" className="ev-speak-continue" onClick={onNext}>
            {lang === 'bn' ? 'চালিয়ে যান' : 'Continue'}
          </button>
        </div>
      )}
    </div>
  );
}

function McqView({
  exercise,
  disabled,
  revealed,
  onSubmit,
}: {
  exercise: McqExercise;
  disabled: boolean;
  revealed: boolean;
  onSubmit: (idx: number) => void;
}) {
  const { lang } = useLanguage();
  const [picked, setPicked] = useState<number | null>(null);
  // Shuffle display order: the authored answer sits at index 0 in
  // over half the course, which teaches "tap the first option".
  const order = useMemo(() => shuffle(exercise.options.map((_, i) => i)), [exercise]);
  return (
    <div>
      <p style={{ fontSize: 19, fontWeight: 700, color: 'var(--heading)', margin: '0 0 16px', lineHeight: 1.6 }}>
        {exercise.question}
      </p>
      <div style={{ display: 'grid', gap: 8 }}>
        {order.map((i) => {
          const opt = exercise.options[i];
          const isRight = revealed && i === exercise.answerIndex;
          const isWrongPick = revealed && picked === i && i !== exercise.answerIndex;
          return (
            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <ListenButton text={opt} variant="icon" labelBn="এই অপশনটি শুনুন" labelEn="Hear this option" />
              <button
                type="button"
                className={`ev-speak-option${picked === i ? ' ev-speak-option--picked' : ''}${isRight ? ' ev-speak-option--right' : ''}${isWrongPick ? ' ev-speak-option--wrong' : ''}`}
                disabled={disabled}
                aria-label={isRight ? `${opt} — ${lang === 'bn' ? 'সঠিক উত্তর' : 'correct answer'}` : isWrongPick ? `${opt} — ${lang === 'bn' ? 'আপনার উত্তর, ভুল' : 'your answer, wrong'}` : undefined}
                onClick={() => {
                  setPicked(i);
                  onSubmit(i);
                }}
                style={{ flex: 1, minWidth: 0 }}
              >
                {opt}
                {isRight ? ' ✓' : isWrongPick ? ' ✗' : ''}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FillView({
  exercise,
  disabled,
  revealed,
  onSubmit,
}: {
  exercise: FillExercise;
  disabled: boolean;
  revealed: boolean;
  onSubmit: (idx: number) => void;
}) {
  const { lang } = useLanguage();
  const [picked, setPicked] = useState<number | null>(null);
  const order = useMemo(() => shuffle(exercise.options.map((_, i) => i)), [exercise]);
  const parts = exercise.sentence.split('___');
  return (
    <div>
      <p style={{ fontSize: 19, fontWeight: 700, color: 'var(--heading)', margin: '0 0 8px', lineHeight: 1.8 }}>
        {parts[0]}
        <span className="ev-speak-blank">{picked !== null ? exercise.options[picked] : '___'}</span>
        {parts[1] ?? ''}
      </p>
      <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 16px' }}>
        {lang === 'bn' ? exercise.sentenceBn : (exercise.sentenceMeaningEn ?? exercise.sentence)}
      </p>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
        <ListenButton
          text={parts.join(' ').trim()}
          variant="icon"
          labelBn="বাক্যটি শুনুন"
          labelEn="Hear the sentence"
        />
        <span style={{ fontSize: 14, color: 'var(--muted)' }}>
          {lang === 'bn' ? 'খালি জায়গার শব্দটি বাদ দিয়ে বাক্যটি শুনুন' : 'Hear the sentence without the missing word'}
        </span>
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        {order.map((i) => {
          const opt = exercise.options[i];
          const isRight = revealed && i === exercise.answerIndex;
          const isWrongPick = revealed && picked === i && i !== exercise.answerIndex;
          return (
            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <ListenButton text={opt} variant="icon" labelBn="এই শব্দটি শুনুন" labelEn="Hear this word" />
              <button
                type="button"
                className={`ev-speak-option${picked === i ? ' ev-speak-option--picked' : ''}${isRight ? ' ev-speak-option--right' : ''}${isWrongPick ? ' ev-speak-option--wrong' : ''}`}
                disabled={disabled}
                aria-label={isRight ? `${opt} — ${lang === 'bn' ? 'সঠিক উত্তর' : 'correct answer'}` : isWrongPick ? `${opt} — ${lang === 'bn' ? 'আপনার উত্তর, ভুল' : 'your answer, wrong'}` : undefined}
                onClick={() => {
                  setPicked(i);
                  onSubmit(i);
                }}
                style={{ flex: 1, minWidth: 0 }}
              >
                {opt}
                {isRight ? ' ✓' : isWrongPick ? ' ✗' : ''}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ListenView({
  exercise,
  disabled,
  onSubmit,
}: {
  exercise: ListenExercise;
  disabled: boolean;
  onSubmit: (typed: string) => void;
}) {
  const { lang, t } = useLanguage();
  const [typed, setTyped] = useState('');
  const inputId = useId();
  return (
    <div>
      <p style={{ fontSize: 16, color: 'var(--heading)', margin: '0 0 12px', lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'অডিওটি শুনুন — তারপর যা শুনলেন তা লিখুন। অডিওটি আপনার ডিভাইসের তৈরি (generated audio)।'
          : 'Listen to the audio — then type what you hear. The audio is generated by your device (generated audio).'}
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <ListenButton text={exercise.text} labelBn="শুনুন" labelEn="Listen" />
        <ListenButton text={exercise.text} rate={0.7} labelBn="ধীরে শুনুন" labelEn="Listen slowly" />
      </div>
      <label htmlFor={inputId} style={{ display: 'block', fontSize: 14, color: 'var(--muted)', marginBottom: 6 }}>
        {lang === 'bn' ? 'যা শুনলেন লিখুন' : 'Type what you hear'}
      </label>
      <input
        id={inputId}
        type="text"
        value={typed}
        disabled={disabled}
        onChange={(e) => setTyped(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && typed.trim() !== '' && !disabled) onSubmit(typed);
        }}
        placeholder={t({ bn: 'এখানে লিখুন…', en: 'Type here…' })}
        className="ev-speak-input"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="done"
      />
      <div style={{ marginTop: 12 }}>
        <button
          type="button"
          className="ev-speak-check"
          disabled={disabled || typed.trim() === ''}
          onClick={() => onSubmit(typed)}
        >
          {lang === 'bn' ? 'যাচাই করুন' : 'Check'}
        </button>
      </div>
    </div>
  );
}

function SpeakView({
  exercise,
  onSubmit,
}: {
  exercise: { modelEn: string; modelBn: string };
  onSubmit: () => void;
}) {
  const { lang } = useLanguage();
  const [said, setSaid] = useState(false);
  return (
    <div>
      <SpeakAndSee modelEn={exercise.modelEn} />
      <p style={{ fontSize: 14, color: 'var(--muted)', margin: '12px 0' }}>
        {lang === 'bn'
          ? `অর্থ: ${exercise.modelBn} — বলার পর নিজে মিলিয়ে দেখুন, তারপর নিচের বোতাম চাপুন।`
          : `Meaning: ${exercise.modelBn} — compare it yourself after speaking, then tap the button below.`}
      </p>
      <button
        type="button"
        className="ev-speak-check"
        disabled={said}
        onClick={() => {
          setSaid(true);
          onSubmit();
        }}
      >
        {lang === 'bn' ? 'বলেছি — পরের ধাপ' : 'I said it — next step'}
      </button>
    </div>
  );
}

function MatchView({
  exercise,
  disabled,
  onSubmit,
}: {
  exercise: MatchExercise;
  disabled: boolean;
  onSubmit: (correct: boolean, missedPair?: { en: string; bn: string }) => void;
}) {
  const { lang } = useLanguage();
  // Index-based state: duplicate words/meanings in a pair list can
  // never collapse into one button or become unmatchable.
  const left = useMemo(() => shuffle(exercise.pairs.map((_, i) => i)), [exercise]);
  const right = useMemo(() => shuffle(exercise.pairs.map((_, i) => i)), [exercise]);
  const [pickedLeft, setPickedLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [wrongCount, setWrongCount] = useState(0);
  const [missedPair, setMissedPair] = useState<{ en: string; bn: string } | undefined>(undefined);
  const [shake, setShake] = useState<number | null>(null);
  const submittedRef = useRef(false);

  function tapRight(pairIdx: number): void {
    if (disabled || pickedLeft === null || submittedRef.current) return;
    if (pairIdx === pickedLeft) {
      const next = new Set(matched);
      next.add(pickedLeft);
      setMatched(next);
      setPickedLeft(null);
      setShake(null);
      if (next.size === exercise.pairs.length) {
        submittedRef.current = true;
        onSubmit(wrongCount === 0, missedPair);
      }
    } else {
      setWrongCount((c) => c + 1);
      const pair = exercise.pairs[pickedLeft];
      if (pair) setMissedPair({ en: pair.en, bn: pair.bn });
      setShake(pairIdx);
      window.setTimeout(() => setShake(null), 500);
    }
  }

  return (
    <div>
      <p aria-live="polite" style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 8px' }}>
        {lang === 'bn'
          ? `${matched.size}/${exercise.pairs.length}টি মিলেছে`
          : `${matched.size} of ${exercise.pairs.length} matched`}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div style={{ display: 'grid', gap: 8, alignContent: 'start', minWidth: 0 }}>
          {left.map((pairIdx) => {
            const en = exercise.pairs[pairIdx].en;
            return (
              <button
                key={pairIdx}
                type="button"
                disabled={disabled || matched.has(pairIdx)}
                aria-pressed={pickedLeft === pairIdx}
                onClick={() => {
                  // Tapping a word says it aloud.
                  speakEnglish(en);
                  setPickedLeft(pairIdx);
                }}
                className={`ev-speak-match${pickedLeft === pairIdx ? ' ev-speak-match--picked' : ''}${matched.has(pairIdx) ? ' ev-speak-match--done' : ''}`}
              >
                {en}
                {matched.has(pairIdx) ? ' ✓' : ''}
              </button>
            );
          })}
        </div>
        <div style={{ display: 'grid', gap: 8, alignContent: 'start', minWidth: 0 }}>
          {right.map((pairIdx) => {
            const bn = exercise.pairs[pairIdx].bn;
            const doneFor = matched.has(pairIdx);
            return (
              <button
                key={pairIdx}
                type="button"
                disabled={disabled || pickedLeft === null || doneFor}
                onClick={() => tapRight(pairIdx)}
                className={`ev-speak-match${shake === pairIdx ? ' ev-speak-match--shake' : ''}${doneFor ? ' ev-speak-match--done' : ''}`}
              >
                {bn}
                {doneFor ? ' ✓' : ''}
              </button>
            );
          })}
        </div>
      </div>
      <p style={{ fontSize: 14, color: 'var(--muted)', margin: '12px 0 0' }}>
        {lang === 'bn'
          ? 'প্রথমে বামের একটি শব্দ চাপুন, তারপর ডানের সঠিক অর্থটি চাপুন। বামের শব্দ চাপলে সেটি শোনাও যায়।'
          : 'Tap a word on the left first, then its correct meaning on the right. Tapping a left word also says it aloud.'}
      </p>
    </div>
  );
}

function OrderView({
  exercise,
  disabled,
  onSubmit,
}: {
  exercise: OrderExercise;
  disabled: boolean;
  onSubmit: (picked: string[]) => void;
}) {
  const { lang } = useLanguage();
  // Picked tile INDEXES, not tile texts: a sentence with a repeated
  // word ("I ... I") must keep both tiles usable.
  const [pickedIdx, setPickedIdx] = useState<number[]>([]);
  const picked = pickedIdx.map((i) => exercise.tiles[i]);
  const remaining = exercise.tiles
    .map((tile, i) => ({ tile, i }))
    .filter(({ i }) => !pickedIdx.includes(i));
  const assembled = picked.length > 0 ? joinTiles(picked) : '';
  return (
    <div>
      <div className="ev-speak-order-answer" aria-live="polite">
        {picked.length === 0 ? (
          <span style={{ color: 'var(--muted)' }}>{lang === 'bn' ? 'শব্দগুলো এখানে সাজবে' : 'Your sentence will appear here'}</span>
        ) : (
          joinTiles(picked)
        )}
      </div>
      {assembled !== '' ? (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
          <ListenButton text={assembled} variant="icon" labelBn="সাজানো বাক্যটি শুনুন" labelEn="Hear your sentence" />
          <span style={{ fontSize: 14, color: 'var(--muted)' }}>
            {lang === 'bn' ? 'সাজানো বাক্যটি শুনে মিলিয়ে নিন' : 'Listen to your sentence and check it'}
          </span>
        </div>
      ) : null}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {remaining.map(({ tile, i }) => (
          <button
            key={i}
            type="button"
            className="ev-speak-tile"
            disabled={disabled}
            onClick={() => {
              // Tapping a tile says it aloud.
              speakEnglish(tile);
              setPickedIdx((p) => [...p, i]);
            }}
          >
            {tile}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="ev-speak-check"
          disabled={disabled || picked.length !== exercise.tiles.length}
          onClick={() => onSubmit(picked)}
        >
          {lang === 'bn' ? 'যাচাই করুন' : 'Check'}
        </button>
        <button
          type="button"
          className="ev-speak-ghost"
          disabled={disabled || picked.length === 0}
          onClick={() => setPickedIdx((p) => p.slice(0, -1))}
        >
          {lang === 'bn' ? 'শেষ শব্দটি ফেরত নিন' : 'Undo last word'}
        </button>
        <button
          type="button"
          className="ev-speak-ghost"
          disabled={disabled || picked.length === 0}
          onClick={() => setPickedIdx([])}
        >
          {lang === 'bn' ? 'আবার সাজান' : 'Start over'}
        </button>
      </div>
    </div>
  );
}
