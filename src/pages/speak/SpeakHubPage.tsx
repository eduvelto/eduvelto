// Eduvelto Speak — learning path hub (1 Dec 2026; retention layer, Phase B).
//
// The game path: sections → units → lessons, in order. A lesson
// unlocks when the previous one is complete; completed lessons
// show a check. Only units that exist are shown — no future or
// "coming soon" placeholders (AdSense fix, 1 Dec 2026).
//
// Retention layer (owner 1 Dec 19:00 — sticky from the first screen):
// - Instant first win: a fresh learner answers ONE question and earns
//   +5 XP with a celebration in the first 60 seconds.
// - Animated path: the next stop pulses, Mithu sits at the current
//   node, the next lesson is always visible and inviting.
// - Come-back hooks: a "your streak is waiting" banner, mistake-review
//   and daily-challenge nudges.
// - Achievements: personal badges (no fake users, no leaderboard).
//
// Progress is the learner's own (localStorage); signed-in
// learners also get lesson completion in their Progress page.

import { useEffect, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Card, LinkButton } from '../../components/ui';
import { useLanguage } from '../../i18n/LanguageContext';
import { isMistakeDue, loadMistakeBank } from '../../lib/mistakeBank';
import { SPEAK_LEVELS, SPEAK_UNITS, speakCurrentLessonId, speakLessonLocked, type McqExercise } from '../../lib/speakCourse';
import { SPEAK_ACHIEVEMENTS } from '../../lib/speakAchievements';
import { playSpeakCorrect, playSpeakWrong } from '../../lib/speakSound';
import {
  SPEAK_DAILY_GOAL_CHOICES,
  completeFirstWin,
  daysBetween,
  loadSpeakState,
  localDateString,
  setDailyGoal,
  setReminder,
  type SpeakState,
} from '../../lib/speakProgress';
import { reminderMessage, shouldRemind } from '../../lib/speakReminder';
import MithuMascot from '../../components/speak/MithuMascot';
import SpeakStatsBar from '../../components/speak/SpeakStatsBar';

/** First-win micro-challenge: one question, instant XP + celebration. */
function FirstWinCard({
  question,
  state,
  onChanged,
}: {
  question: McqExercise;
  state: SpeakState;
  onChanged: (next: SpeakState) => void;
}) {
  const { lang } = useLanguage();
  const [picked, setPicked] = useState<number | null>(null);
  // A returning winner sees the celebration at once (the card stays
  // mounted until the first lesson is complete — see showFirstWin).
  const [done, setDone] = useState(state.firstWinDone);
  const correct = picked === question.answerIndex;
  return (
    <Card>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <MithuMascot mood={done ? 'cheering' : 'happy'} size={72} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17, marginBottom: 4 }}>
            {done
              ? lang === 'bn'
                ? 'প্রথম জয়! +৫ XP'
                : 'First win! +5 XP'
              : lang === 'bn'
                ? 'প্রথম জয় — একটাই প্রশ্ন!'
                : 'First win — just one question!'}
          </div>
          <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {done
              ? lang === 'bn'
                ? 'অভিনন্দন! প্রথম ধাপটি পেরিয়ে গেছো — এখন প্রথম পাঠটি শুরু করো।'
                : 'Well done! You cleared the first step — now start your first lesson.'
              : lang === 'bn'
                ? 'শুরুটা ছোট করে করি — ঠিক উত্তর দিলেই XP পাবে।'
                : 'Let us start small — a right answer earns XP.'}
          </p>
          {!done ? (
            <>
              <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--heading)', margin: '0 0 8px' }}>
                {question.question}
              </p>
              <div style={{ display: 'grid', gap: 8 }}>
                {question.options.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    className="ev-speak-option"
                    disabled={picked !== null && correct}
                    onClick={() => {
                      setPicked(i);
                      if (i === question.answerIndex) {
                        playSpeakCorrect();
                        const awarded = completeFirstWin(state);
                        onChanged(awarded.state);
                        setDone(true);
                      } else {
                        playSpeakWrong();
                      }
                    }}
                    aria-label={`${opt}${picked !== null && i === question.answerIndex ? ` — ${lang === 'bn' ? 'সঠিক উত্তর' : 'correct answer'}` : picked === i ? ` — ${lang === 'bn' ? 'আপনার উত্তর, ভুল' : 'your answer, wrong'}` : ''}`}
                    style={
                      picked === i
                        ? i === question.answerIndex
                          ? { borderColor: 'var(--brand-green)', background: 'var(--home-tint-green)' }
                          : { borderColor: 'var(--error)', background: 'var(--error-bg)' }
                        : undefined
                    }
                  >
                    {opt}
                    {picked !== null && i === question.answerIndex ? ' ✓' : picked === i ? ' ✗' : ''}
                  </button>
                ))}
              </div>
              {picked !== null && !correct ? (
                <p style={{ fontSize: 14, color: 'var(--muted)', margin: '8px 0 0' }}>
                  {lang === 'bn' ? 'এটি নয় — আরেকটি বেছে নাও, হবে!' : 'Not that one — pick another, you will get it!'}
                </p>
              ) : null}
            </>
          ) : (
            <LinkButton to="/english-course/speak/lesson/alphabet-sounds-1" variant="primary">
              {lang === 'bn' ? 'প্রথম পাঠ শুরু করো' : 'Start the first lesson'}
            </LinkButton>
          )}
        </div>
      </div>
    </Card>
  );
}

/** Opt-in daily reminder card (on-device; fires while Eduvelto is open). */
function ReminderCard({ state, onChanged }: { state: SpeakState; onChanged: (next: SpeakState) => void }) {
  const { lang } = useLanguage();
  const [notice, setNotice] = useState('');
  const todayStr = localDateString(new Date());
  const todayXp = state.todayDate === todayStr ? state.todayXp : 0;

  useEffect(() => {
    if (!state.reminderEnabled) return;
    const check = () => {
      const now = new Date();
      const today = localDateString(now);
      const xp = state.todayDate === today ? state.todayXp : 0;
      if (!shouldRemind({
        enabled: state.reminderEnabled, reminderTime: state.reminderTime,
        lastRemindedDate: state.lastRemindedDate, lastActiveDate: state.lastActiveDate,
        todayXp: xp, dailyGoalXp: state.dailyGoalXp, streak: state.streak,
        now, todayStr: today,
      })) return;
      const msg = reminderMessage({ streak: state.streak, todayXp: xp, dailyGoalXp: state.dailyGoalXp });
      setNotice(lang === 'bn' ? msg.bn : msg.en);
      try {
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          new Notification('Eduvelto Speak', { body: lang === 'bn' ? msg.bn : msg.en });
        }
      } catch { /* in-page notice already shown */ }
      onChanged(setReminder(state, { lastRemindedDate: today }));
    };
    check();
    const id = window.setInterval(check, 60000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.reminderEnabled, state.reminderTime, state.lastRemindedDate, todayXp, lang]);

  return (
    <Card>
      <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17, marginBottom: 6 }}>
        {lang === 'bn' ? 'দৈনিক অনুশীলনের মনে-করানো' : 'Daily practice reminder'}
      </div>
      <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'চালু করলে প্রতিদিন আপনার বেছে নেওয়া সময়ে, Eduvelto খোলা থাকলে, মিঠু মনে করিয়ে দেবে। লক্ষ্য পূরণ হয়ে গেলে বিরক্ত করবে না।'
          : 'When on, Mithu reminds you at your chosen time while Eduvelto is open. No nagging once today\'s goal is met.'}
      </p>
      {notice ? <div className="ev-speak-banner" role="status" style={{ marginBottom: 10 }}>{notice}</div> : null}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', minHeight: 44 }}>
          <input type="checkbox" checked={state.reminderEnabled}
            onChange={(e) => onChanged(setReminder(state, { enabled: e.target.checked }))} />
          {lang === 'bn' ? 'মনে করিয়ে দিন' : 'Remind me'}
        </label>
        <input type="time" value={state.reminderTime} aria-label={lang === 'bn' ? 'মনে-করানোর সময়' : 'Reminder time'}
          onChange={(e) => { if (e.target.value) onChanged(setReminder(state, { time: e.target.value })); }}
          style={{ minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--muted)', fontSize: 16, background: 'var(--surface)', color: 'var(--heading)' }} />
        {state.reminderEnabled && typeof Notification !== 'undefined' && Notification.permission === 'default' ? (
          <button type="button" className="ev-speak-option" style={{ padding: '8px 14px', width: 'auto', textAlign: 'center' }}
            onClick={() => { void Notification.requestPermission(); }}>
            {lang === 'bn' ? 'Notification অনুমতি দিন' : 'Allow notifications'}
          </button>
        ) : null}
      </div>
    </Card>
  );
}

export default function SpeakHubPage() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());
  const [speakMistakes] = useState(
    () => loadMistakeBank().filter((e) => e.exam === 'speak' && isMistakeDue(e)).length,
  );

  const todayStr = localDateString(new Date());
  const streakWaiting =
    state.streak > 0 && daysBetween(state.lastActiveDate, todayStr) === 1;
  const dailyDoneToday = state.lastDailyDate === todayStr;
  // The card stays until the first lesson is complete: hiding it on
  // xp > 0 would unmount the celebration the instant the win saves
  // (the learner would never see "প্রথম জয়! +৫ XP").
  const showFirstWin = state.completedLessons.length === 0;
  const firstWinQ = SPEAK_UNITS[0]?.lessons[0]?.exercises.find(
    (e): e is McqExercise => e.kind === 'mcq',
  );

  const doneCount = SPEAK_UNITS.flatMap((u) => u.lessons).filter((l) =>
    state.completedLessons.includes(l.id),
  ).length;

  return (
    <PageShell titleBn="Eduvelto Speak — খেলে খেলে ইংরেজি বলা" titleEn="Eduvelto Speak — Learn English by Playing" wide maxWidth={960}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: lang === 'bn' ? 'Eduvelto Speak' : 'Eduvelto Speak' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', margin: '16px 0 8px', flexWrap: 'wrap' }}>
        <MithuMascot mood="happy" size={96} accessory={state.activeAccessory} />
        <div style={{ flex: 1, minWidth: 220 }}>
          <p style={{ fontSize: 17, lineHeight: 1.7, margin: 0, color: 'var(--heading)', fontWeight: 700 }}>
            {lang === 'bn'
              ? 'আমি মিঠু! আমার সঙ্গে খেলে খেলে ইংরেজি বলা শিখুন।'
              : 'I am Mithu! Learn to speak English by playing with me.'}
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.7, margin: '6px 0 0', color: 'var(--muted)' }}>
            {lang === 'bn'
              ? 'ছোট ছোট পাঠ, প্রতিটি মাত্র কয়েক মিনিটের। শুনুন, বলুন, মেলান, সাজান — ঠিক উত্তর দিলে XP পাবেন, রোজ করলে ধারা (streak) বাড়বে।'
              : 'Tiny lessons, just a few minutes each. Listen, speak, match, arrange — correct answers earn XP, and a daily streak grows when you practise every day.'}
          </p>
        </div>
      </div>

      {streakWaiting ? (
        <div className="ev-speak-banner" role="status" style={{ marginTop: 12 }}>
          {lang === 'bn'
            ? `তোমার ${state.streak} দিনের ধারা অপেক্ষা করছে! আজ একটি পাঠ শেষ করলেই ধারাটি বাঁচবে।`
            : `Your ${state.streak}-day streak is waiting! Finish one lesson today to keep it alive.`}
        </div>
      ) : null}

      {(() => {
        const nextId = speakCurrentLessonId(state.completedLessons);
        const nextLesson = SPEAK_UNITS.flatMap((u) => u.lessons).find((l) => l.id === nextId);
        const goal = state.dailyGoalXp ?? 20;
        const todayXp = state.todayDate === todayStr ? state.todayXp : 0;
        const pct = Math.min(100, Math.round((todayXp / goal) * 100));
        return (
          <Card>
            <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17, marginBottom: 6 }}>
              {lang === 'bn' ? 'আজকের ধাপ' : "Today's step"}
            </div>
            <p style={{ margin: '0 0 8px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
              {lang === 'bn'
                ? `আজ ${todayXp}/${goal} XP · ধারা ${state.streak} দিন${speakMistakes > 0 ? ` · ${speakMistakes}টি রিভিউ বাকি` : ''}`
                : `Today ${todayXp}/${goal} XP · ${state.streak}-day streak${speakMistakes > 0 ? ` · ${speakMistakes} review(s) due` : ''}`}
            </p>
            <div
              className="ev-speak-progress"
              role="progressbar"
              aria-label={lang === 'bn' ? 'আজকের লক্ষ্য' : 'Daily goal'}
              aria-valuemin={0}
              aria-valuemax={goal}
              aria-valuenow={Math.min(todayXp, goal)}
              style={{ marginBottom: 12 }}
            >
              <div className="ev-speak-progress__bar" style={{ width: `${pct}%` }} />
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              {nextLesson ? (
                <LinkButton to={nextLesson.path} variant="primary">
                  {lang === 'bn' ? `চালিয়ে যান: ${nextLesson.titleBn}` : `Continue: ${nextLesson.titleEn}`}
                </LinkButton>
              ) : null}
              {speakMistakes > 0 ? (
                <LinkButton to="/english-course/speak/review" variant="outline">
                  {lang === 'bn' ? 'রিভিউ করুন' : 'Review now'}
                </LinkButton>
              ) : null}
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                {lang === 'bn' ? 'দৈনিক লক্ষ্য:' : 'Daily goal:'}
              </span>
              {SPEAK_DAILY_GOAL_CHOICES.map((g) => (
                <button
                  key={g}
                  type="button"
                  className="ev-speak-option"
                  aria-pressed={goal === g}
                  onClick={() => setState(setDailyGoal(state, g))}
                  style={goal === g ? { borderColor: 'var(--brand-green)', background: 'var(--home-tint-green)', padding: '8px 14px', width: 'auto', textAlign: 'center' } : { padding: '8px 14px', width: 'auto', textAlign: 'center' }}
                >
                  {g} XP
                </button>
              ))}
            </div>
          </Card>
        );
      })()}

      <div style={{ marginTop: 16 }}>
        <ReminderCard state={state} onChanged={setState} />
      </div>

      {showFirstWin && firstWinQ ? (
        <div style={{ marginTop: 16 }}>
          <FirstWinCard question={firstWinQ} state={state} onChanged={setState} />
        </div>
      ) : null}

      {/* Sequential unit order (12 Dec 2026): display order matches
          the unlock chain 1→25. Since 23 Dec 2026 the units are
          level-contiguous (beginner -> advanced), so the level
          heading + summary shows once where each level block starts
          instead of repeating as a tag on every unit. */}
      {[...SPEAK_UNITS].sort((a, b) => a.order - b.order).map((unit, unitIdx, orderedUnits) => {
        const level = SPEAK_LEVELS.find((l) => l.id === unit.level);
        const startsLevel = unitIdx === 0 || orderedUnits[unitIdx - 1].level !== unit.level;
        const currentId = speakCurrentLessonId(state.completedLessons);
        return (
          <div key={unit.id} style={{ marginTop: startsLevel ? 40 : 28 }}>
            {level && startsLevel ? (
              <div style={{ margin: '0 0 4px' }}>
                <h2 style={{ fontSize: 20, margin: '0 0 4px', color: 'var(--heading)' }}>
                  {lang === 'bn' ? level.titleBn : level.titleEn}
                </h2>
                <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0, lineHeight: 1.7 }}>
                  {lang === 'bn' ? level.summaryBn : level.summaryEn}
                </p>
              </div>
            ) : null}
            {[unit].map((unit) => {
              return (
                <div key={unit.id} style={{ marginTop: 20 }}>
                  <h3 style={{ fontSize: 18, margin: '0 0 4px', color: 'var(--heading)' }}>
                    {lang === 'bn' ? `ইউনিট ${unit.order} · ${unit.titleBn}` : `Unit ${unit.order} · ${unit.titleEn}`}
                  </h3>
                  <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 16px', lineHeight: 1.7 }}>
                    {lang === 'bn' ? unit.summaryBn : unit.summaryEn}
                  </p>
                  <div className="ev-speak-path">
                    {unit.lessons.map((lesson, i) => {
                      const done = state.completedLessons.includes(lesson.id);
                      const isLocked = !done && speakLessonLocked(state.completedLessons, lesson.id);
                      const isCurrent = lesson.id === currentId;
                      const nodeClass = done
                        ? 'ev-speak-node ev-speak-node--done'
                        : isLocked
                          ? 'ev-speak-node ev-speak-node--locked'
                          : isCurrent
                            ? 'ev-speak-node ev-speak-node--open ev-speak-node--current'
                            : 'ev-speak-node ev-speak-node--open';
                      const inner = (
                        <>
                          <span className="ev-speak-node__circle" aria-hidden="true">
                            {done ? '✓' : isLocked ? '🔒' : String(i + 1)}
                          </span>
                          <span className="ev-speak-node__label">
                            {lang === 'bn' ? lesson.titleBn : lesson.titleEn}
                          </span>
                          {isCurrent ? (
                            <span className="ev-speak-node__next">
                              {lang === 'bn' ? 'পরের পাঠ' : 'Next lesson'}
                            </span>
                          ) : null}
                        </>
                      );
                      return (
                        <div
                          key={lesson.id}
                          className={`ev-speak-path__step ev-speak-path__step--${i % 2 === 0 ? 'left' : 'right'}`}
                        >
                          {isCurrent ? (
                            <div className="ev-speak-path__mithu" aria-hidden="true">
                              <MithuMascot mood="happy" size={44} accessory={state.activeAccessory} />
                            </div>
                          ) : null}
                          {isLocked ? (
                            <span
                              className={nodeClass}
                              role="img"
                              aria-label={`${lang === 'bn' ? lesson.titleBn : lesson.titleEn} — ${lang === 'bn' ? 'আগের পাঠ শেষ করলে খুলবে' : 'locked, finish the earlier lessons to open'}`}
                            >
                              {inner}
                            </span>
                          ) : (
                            <Link to={lesson.path} className={nodeClass}>
                              {inner}
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
                    <LinkButton to={unit.path} variant="outline">
                      {lang === 'bn' ? 'ইউনিটটি দেখুন' : 'View the unit'}
                    </LinkButton>
                    <LinkButton to={`/english-course/speak/guidebook/${unit.slug}`} variant="outline">
                      {lang === 'bn' ? 'গাইডবুক' : 'Guidebook'}
                    </LinkButton>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}

      <div style={{ display: 'grid', gap: 12, marginTop: 28 }}>
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16, marginBottom: 6 }}>
            {lang === 'bn' ? 'আজকের চ্যালেঞ্জ' : 'Daily Challenge'}
          </div>
          <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {dailyDoneToday
              ? lang === 'bn'
                ? 'আজকের চ্যালেঞ্জ শেষ! আগামীকাল আবার নতুন চ্যালেঞ্জ আসবে।'
                : 'Today’s challenge is done! A new one arrives tomorrow.'
              : lang === 'bn'
                ? 'প্রতিদিন একটি ছোট মিশ্র অনুশীলন — ৫টি প্রশ্ন, ঠিক করলে ১০ XP আর ধারার দিন।'
                : 'One short mixed drill every day — 5 questions, 10 XP and a streak day for finishing.'}
          </p>
          <LinkButton to="/english-course/speak/daily" variant={dailyDoneToday ? 'outline' : 'primary'}>
            {dailyDoneToday
              ? lang === 'bn'
                ? 'আবার দেখুন'
                : 'View again'
              : lang === 'bn'
                ? 'চ্যালেঞ্জ শুরু করো'
                : 'Start the challenge'}
          </LinkButton>
        </Card>
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16, marginBottom: 6 }}>
            {lang === 'bn' ? 'রোলপ্লে — বাস্তব কথোপকথন' : 'Roleplay — real conversations'}
          </div>
          <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {lang === 'bn'
              ? 'বাস্তব পরিস্থিতিতে সঠিক উত্তরটি বেছে নাও, তারপর মাইকে বলে শোনাও।'
              : 'Pick the right reply in a real situation, then say it aloud into the mic.'}
          </p>
          <LinkButton to="/english-course/speak/roleplay" variant="outline">
            {lang === 'bn' ? 'রোলপ্লে খেলো' : 'Play a roleplay'}
          </LinkButton>
        </Card>
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16, marginBottom: 6 }}>
            {lang === 'bn' ? 'খেলার ঘর' : 'Games'}
          </div>
          <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {lang === 'bn'
              ? 'শব্দ ধরা, দৌড় প্রতিযোগিতা, অভিযান — খেলতে খেলতে শেখা।'
              : 'Word Catch, quiz races, adventures — learning by playing.'}
          </p>
          <LinkButton to="/english-course/speak/games" variant="outline">
            {lang === 'bn' ? 'খেলা দেখো' : 'See the games'}
          </LinkButton>
        </Card>
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16, marginBottom: 6 }}>
            {lang === 'bn' ? 'মিঠুর সাজ' : 'Mithu’s Shop'}
          </div>
          <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {lang === 'bn'
              ? 'অর্জিত রত্ন দিয়ে মিঠুর জন্য টুপি, স্কার্ফ, হেডফোন কিনুন — টাকা নয়, শুধু রত্ন।'
              : 'Spend earned gems on a cap, scarf or headphones for Mithu — gems only, never money.'}
          </p>
          <LinkButton to="/english-course/speak/shop" variant="outline">
            {lang === 'bn' ? 'দোকানে যান' : 'Visit the shop'}
          </LinkButton>
        </Card>
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16, marginBottom: 6 }}>
            {lang === 'bn' ? 'প্লেসমেন্ট পরীক্ষা' : 'Placement test'}
          </div>
          <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {state.placementPassed
              ? lang === 'bn'
                ? 'প্লেসমেন্ট পরীক্ষায় পাস করেছেন — ইউনিট ১ সম্পূর্ণ হয়েছে।'
                : 'You passed the placement test — Unit 1 is complete.'
              : lang === 'bn'
                ? 'ইতিমধ্যে শুভেচ্ছা জানাতে পারেন? ছোট পরীক্ষা দিয়ে ইউনিট ১ এড়িয়ে যান।'
                : 'Already know how to greet? Take the short test and skip Unit 1.'}
          </p>
          <LinkButton to="/english-course/speak/placement" variant="primary">
            {lang === 'bn' ? 'পরীক্ষা দিন' : 'Take the test'}
          </LinkButton>
        </Card>
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16, marginBottom: 6 }}>
            {lang === 'bn' ? 'ভুলগুলো আবার' : 'Mistakes Again'}
          </div>
          <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {speakMistakes > 0
              ? lang === 'bn'
                ? `${speakMistakes}টি ভুল অপেক্ষা করছে — ঠিক করলে সেগুলো তালিকা থেকে যায়।`
                : `${speakMistakes} mistake(s) waiting — answer them right and they leave the list.`
              : lang === 'bn'
                ? 'এখনো কোনো ভুল জমা নেই — পাঠ শেষ করলে ভুলগুলো এখানে জমা হবে।'
                : 'No mistakes banked yet — mistakes from lessons will collect here.'}
          </p>
          <LinkButton to="/english-course/speak/review" variant="outline">
            {lang === 'bn' ? 'অনুশীলন করুন' : 'Practise'}
          </LinkButton>
        </Card>
        {/* Spoken certificate (2 Dec 2026): finish a unit + 70% in
            its final test to earn Eduvelto's official
            course-completion certificate. */}
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16, marginBottom: 6 }}>
            {lang === 'bn' ? 'সার্টিফিকেট' : 'Certificate'}
          </div>
          <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {lang === 'bn'
              ? 'ইউনিটের সব পাঠ শেষ করে চূড়ান্ত পরীক্ষায় ৭০% পেলেই Eduvelto-র কোর্স-সমাপনী সার্টিফিকেট পাবেন। এটি সরকারি বা একাডেমিক যোগ্যতা নয়।'
              : 'Finish all lessons of a unit and score 70% in its final test to earn Eduvelto’s course-completion certificate. It is not a government or academic credential.'}
          </p>
          <LinkButton to="/english-course/speak/certificate" variant="outline">
            {lang === 'bn' ? 'সার্টিফিকেট দেখুন' : 'See the certificate'}
          </LinkButton>
        </Card>
      </div>

      <div style={{ marginTop: 28 }}>
        <h2 style={{ fontSize: 19, margin: '0 0 12px', color: 'var(--heading)' }}>
          {lang === 'bn' ? 'অর্জন' : 'Achievements'}
        </h2>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {SPEAK_ACHIEVEMENTS.map((a) => {
            const unlocked = state.achievements.includes(a.id);
            return (
              <div
                key={a.id}
                className={`ev-speak-badge${unlocked ? ' ev-speak-badge--on' : ''}`}
                title={lang === 'bn' ? a.descBn : a.descEn}
                aria-label={`${lang === 'bn' ? a.titleBn : a.titleEn} — ${unlocked ? (lang === 'bn' ? 'অর্জিত' : 'unlocked') : (lang === 'bn' ? 'এখনো অর্জিত নয়' : 'not yet unlocked')}: ${lang === 'bn' ? a.descBn : a.descEn}`}
              >
                <span aria-hidden="true">{unlocked ? '★' : '☆'}</span>
                <span>{lang === 'bn' ? a.titleBn : a.titleEn}</span>
              </div>
            );
          })}
        </div>
      </div>

      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 24 }}>
        <Link to="/english-course">
          {lang === 'bn' ? '← ইংরেজি কোর্সে ফিরুন' : '← Back to the English Course'}
        </Link>
        {doneCount > 0 ? (
          <span style={{ color: 'var(--muted)' }}>
            {' · '}
            {lang === 'bn' ? 'এ পর্যন্ত শেষ করেছেন' : 'Finished so far'}
            {': '}
            {doneCount}
          </span>
        ) : null}
      </p>
    </PageShell>
  );
}
