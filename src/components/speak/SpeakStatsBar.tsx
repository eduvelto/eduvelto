// Eduvelto Speak — stats bar (XP / streak / gems) (1 Dec 2026).
//
// The learner's OWN game numbers (personal progress, like marks —
// not site statistics, so the no-numbers rule does not apply).
// Gems buy a streak freeze (50 gems); the button is disabled
// until the learner has enough.

import { useLanguage } from '../../i18n/LanguageContext';
import { SPEAK_STREAK_FREEZE_COST } from '../../lib/speakCourse';
import { buyStreakFreeze, type SpeakState } from '../../lib/speakProgress';

export default function SpeakStatsBar({
  state,
  onChanged,
}: {
  state: SpeakState;
  onChanged: (next: SpeakState) => void;
}) {
  const { lang } = useLanguage();
  const canBuy = state.gems >= SPEAK_STREAK_FREEZE_COST;
  return (
    <div className="ev-speak-stats" role="group" aria-label={lang === 'bn' ? 'আমার অগ্রগতি' : 'My progress'}>
      <span className="ev-speak-stat" title={lang === 'bn' ? 'অভিজ্ঞতা পয়েন্ট' : 'Experience points'}>
        <span aria-hidden="true">★</span> {state.xp} {lang === 'bn' ? 'XP' : 'XP'}
      </span>
      <span className="ev-speak-stat" title={lang === 'bn' ? 'টানা দিনের ধারা' : 'Daily streak'}>
        <span aria-hidden="true">🔥</span> {state.streak} {lang === 'bn' ? 'দিন' : 'day streak'}
      </span>
      <span className="ev-speak-stat" title={lang === 'bn' ? 'রত্ন' : 'Gems'}>
        <span aria-hidden="true">◆</span> {state.gems}
      </span>
      <button
        type="button"
        className="ev-speak-freeze"
        disabled={!canBuy}
        onClick={() => {
          const next = buyStreakFreeze(state);
          if (next) onChanged(next);
        }}
      >
        {lang === 'bn'
          ? `স্ট্রিক ফ্রিজ কিনুন (${SPEAK_STREAK_FREEZE_COST} রত্ন) — আছে ${state.freezes}টি`
          : `Buy a streak freeze (${SPEAK_STREAK_FREEZE_COST} gems) — owned: ${state.freezes}`}
      </button>
    </div>
  );
}
