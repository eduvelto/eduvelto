// Eduvelto — English Course: word-order sentence builder game
// (Day 3, 1 Dec 2026). The learner puts shuffled words back in
// order. No score is stored — it is practice inside the lesson.
// The check is a plain string comparison, shown honestly.

import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';

const normalize = (s: string): string =>
  s.replace(/[.,!?'"’]+/g, '').replace(/\s+/g, ' ').trim().toLowerCase();

interface SentenceBuilderProps {
  /** Model sentences (from the lesson's examples). */
  sentences: string[];
}

export default function SentenceBuilder({ sentences }: SentenceBuilderProps) {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const model = sentences[index] ?? '';
  const words = useMemo(() => model.split(/\s+/).filter(Boolean), [model]);
  const shuffled = useMemo(() => {
    const arr = words.map((w, i) => ({ w, i }));
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [words]);

  const built = picked.map((i) => words[i]).join(' ');
  const complete = picked.length === words.length && words.length > 0;

  function toggleWord(i: number): void {
    setChecked('idle');
    setPicked((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i],
    );
  }

  function check(): void {
    if (!complete) return;
    setChecked(normalize(built) === normalize(model) ? 'correct' : 'wrong');
  }

  function next(): void {
    setIndex((i) => (i + 1) % sentences.length);
    setPicked([]);
    setChecked('idle');
  }

  if (sentences.length === 0) return null;

  return (
    <div className="ev-sentence-builder">
      <p className="ev-sentence-builder__hint">
        {t({
          bn: 'শব্দগুলো সঠিক ক্রমে সাজান — সাজানো শব্দে আবার ক্লিক করলে ফিরে যাবে।',
          en: 'Put the words in the right order — click a placed word to take it back.',
        })}
      </p>
      <div className="ev-sentence-builder__pool" role="group" aria-label={t({ bn: 'শব্দের তালিকা', en: 'Words' })}>
        {shuffled.map(({ w, i }) => {
          const used = picked.includes(i);
          return (
            <button
              key={i}
              type="button"
              className="ev-sentence-builder__word"
              disabled={used}
              onClick={() => toggleWord(i)}
            >
              {w}
            </button>
          );
        })}
      </div>
      <div className="ev-sentence-builder__built" aria-live="polite">
        {picked.length === 0 ? (
          <span className="ev-sentence-builder__empty">
            {t({ bn: 'আপনার বাক্য এখানে আসবে…', en: 'Your sentence will appear here…' })}
          </span>
        ) : (
          picked.map((i, pos) => (
            <button
              key={`${i}-${pos}`}
              type="button"
              className="ev-sentence-builder__word ev-sentence-builder__word--placed"
              aria-label={t({ bn: `${words[i]} ফেরত নিন`, en: `Take back ${words[i]}` })}
              onClick={() => toggleWord(i)}
            >
              {words[i]}
            </button>
          ))
        )}
      </div>
      <div className="ev-sentence-builder__actions">
        <button
          type="button"
          className="ev-sentence-builder__check"
          onClick={check}
          disabled={!complete}
        >
          {t({ bn: 'যাচাই করুন', en: 'Check' })}
        </button>
        <button type="button" className="ev-sentence-builder__next" onClick={next}>
          {t({ bn: 'পরের বাক্য', en: 'Next sentence' })}
        </button>
      </div>
      {checked === 'correct' && (
        <p className="ev-sentence-builder__result ev-sentence-builder__result--ok" role="status">
          {t({ bn: 'সঠিক হয়েছে! বাক্যটি:', en: 'Correct! The sentence is:' })} “{model}”
        </p>
      )}
      {checked === 'wrong' && (
        <p className="ev-sentence-builder__result ev-sentence-builder__result--no" role="status">
          {t({
            bn: 'ক্রমটি মেলেনি — শব্দগুলো আবার সাজান। সঠিক বাক্যটি:',
            en: 'The order does not match — try again. The correct sentence is:',
          })}{' '}
          “{model}”
        </p>
      )}
    </div>
  );
}
