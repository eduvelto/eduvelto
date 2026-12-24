// Eduvelto Speak — stats bar (XP / streak / gems) (1 Dec 2026).
//
// The learner's OWN game numbers (personal progress, like marks —
// not site statistics, so the no-numbers rule does not apply).
// Gems buy a streak freeze (50 gems); the button is disabled
// until the learner has enough.

import { useLanguage } from '../../i18n/LanguageContext';
import { SPEAK_DAILY_GOAL_XP, SPEAK_STREAK_FREEZE_COST } from '../../lib/speakCourse';
import { buyStreakFreeze, localDateString, type SpeakState } from '../../lib/speakProgress';
import SpeakSoundToggle from './SpeakSoundToggle';

/** Daily-goal ring: today's XP against the 20 XP goal (SVG circle). */
function DailyGoalRing({ todayXp, goalXp }: { todayXp: number; goalXp: number }) {
  const { lang } = useLanguage();
  const label = lang === 'bn'
    ? `আজকের লক্ষ্য ${goalXp} XP — আজ ${todayXp} XP`
    : `Daily goal ${goalXp} XP — ${todayXp} XP today`;
  const r = 15;
  const c = 2 * Math.PI * r;
  const done = Math.min(todayXp, goalXp);
  const frac = done / goalXp;
  return (
    <span
      className="ev-speak-goal"
      role="img"
      title={label}
      aria-label={label}
    >
      <svg width="44" height="44" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r={r} fill="none" stroke="var(--hatch-widget-border, #d8dee2)" strokeWidth="5" />
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          stroke="var(--forest, #166534)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={`${frac * c} ${c}`}
          transform="rotate(-90 20 20)"
        />
      </svg>
      <span className="ev-speak-goal-text">
        {todayXp}/{goalXp}
      </span>
    </span>
  );
}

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
        <span aria-hidden="true">◆</span> {state.gems} {lang === 'bn' ? 'রত্ন' : 'gems'}
      </span>
      <DailyGoalRing todayXp={state.todayDate === localDateString(new Date()) ? state.todayXp : 0} goalXp={state.dailyGoalXp ?? SPEAK_DAILY_GOAL_XP} />
      <SpeakSoundToggle />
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
