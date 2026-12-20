// Eduvelto — Pomodoro Study Timer tool UI.
// Pure logic in src/lib/tools/pomodoro.ts + timerEngine.ts.
// Default 25 min focus / 5 min short break / 15 min long break,
// long break after every 4th focus session.
// Depth-5 (17 Dec 2026): deadline-based countdown (the old
// decrement-per-interval timer drifted and ran slow in background
// tabs), no setState inside updaters, Bangla-digit minute inputs
// validated 1-180, reset clears the session count, focus total +
// copy summary.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { nextPomodoroPhase, pomodoroPhaseLabel, pomodoroPhaseSeconds, validPomodoroMinutes, type PomodoroPhase } from '../../lib/tools/pomodoro';
import { formatHMS } from '../../lib/tools/timerEngine';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';
import { CopyBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';

export function PomodoroTool() {
  const { t, lang } = useLanguage();
  const [phase, setPhase] = useState<PomodoroPhase>('focus');
  const [remaining, setRemaining] = useState(() => pomodoroPhaseSeconds('focus'));
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [focusMin, setFocusMin] = useState('25');
  const [shortMin, setShortMin] = useState('5');
  const [longMin, setLongMin] = useState('15');
  const deadlineRef = useRef<number | null>(null);

  const mins = {
    focus: parseLocalizedNumber(focusMin),
    shortBreak: parseLocalizedNumber(shortMin),
    longBreak: parseLocalizedNumber(longMin),
  };
  const settingsValid = (['focus', 'shortBreak', 'longBreak'] as PomodoroPhase[])
    .every((p) => mins[p] !== null && validPomodoroMinutes(mins[p] as number));
  const settings = {
    focusMin: settingsValid ? (mins.focus as number) : 25,
    shortBreakMin: settingsValid ? (mins.shortBreak as number) : 5,
    longBreakMin: settingsValid ? (mins.longBreak as number) : 15,
    sessionsBeforeLong: 4,
  };
  const total = pomodoroPhaseSeconds(phase, settings);
  const label = useMemo(() => pomodoroPhaseLabel(phase), [phase]);
  const num = (n: number | string) => (lang === 'bn' ? toBanglaDigits(n) : String(n));

  function goToPhase(next: PomodoroPhase, done: number) {
    setPhase(next);
    setCompleted(done);
    setRemaining(pomodoroPhaseSeconds(next, settings));
    setRunning(false);
    deadlineRef.current = null;
  }

  useEffect(() => {
    if (!running) return;
    if (deadlineRef.current === null) deadlineRef.current = Date.now() + remaining * 1000;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil(((deadlineRef.current as number) - Date.now()) / 1000));
      if (left > 0) {
        setRemaining(left);
        return;
      }
      window.clearInterval(id);
      const done = phase === 'focus' ? completed + 1 : completed;
      goToPhase(nextPomodoroPhase(phase, done), done);
    }, 250);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phase, completed]);

  function toggleRun() {
    if (!settingsValid) return;
    if (running) {
      // Pause: freeze what is left, drop the deadline.
      if (deadlineRef.current !== null) {
        setRemaining(Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000)));
      }
      deadlineRef.current = null;
      setRunning(false);
    } else {
      if (remaining === 0) setRemaining(total);
      deadlineRef.current = Date.now() + (remaining === 0 ? total : remaining) * 1000;
      setRunning(true);
    }
  }

  // Changing a duration while paused resets that phase's countdown —
  // otherwise Start counts down from the old default (live-verified
  // bug 12 Dec 2026: focus set to 1 min still counted from 25:00).
  function changeDuration(which: PomodoroPhase, value: string, set: (v: string) => void) {
    set(value);
    const parsed = parseLocalizedNumber(value);
    if (!running && phase === which && parsed !== null && validPomodoroMinutes(parsed)) {
      setRemaining(parsed * 60);
      deadlineRef.current = null;
    }
  }

  const nextPhase = nextPomodoroPhase(phase, completed + (phase === 'focus' ? 1 : 0));
  const focusTotalMin = completed * settings.focusMin;
  const copyText = t({
    bn: `পোমোডোরো: সম্পন্ন মনোযোগের সেশন ${num(completed)}টি, মোট মনোযোগ প্রায় ${num(focusTotalMin)} মিনিট।`,
    en: `Pomodoro: ${completed} focus sessions done, about ${focusTotalMin} minutes of focus in total.`,
  });

  return (
    <ToolSection id="pomodoro-title" titleBn="পোমোডোরো স্টাডি টাইমার" titleEn="Pomodoro Study Timer"
      descBn="পড়ার সময়কে ছোট ছোট বিরতিসহ ভাগ করে মনোযোগ ধরে রাখুন।"
      descEn="Split study time into focused sessions with short breaks.">
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="pom-focus">{t({ bn: 'মনোযোগ (মিনিট)', en: 'Focus (minutes)' })}</label>
          <input id="pom-focus" style={inputStyle} type="text" inputMode="numeric" value={focusMin} onChange={(e) => changeDuration('focus', e.target.value, setFocusMin)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="pom-short">{t({ bn: 'ছোট বিরতি (মিনিট)', en: 'Short break (minutes)' })}</label>
          <input id="pom-short" style={inputStyle} type="text" inputMode="numeric" value={shortMin} onChange={(e) => changeDuration('shortBreak', e.target.value, setShortMin)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="pom-long">{t({ bn: 'লম্বা বিরতি (মিনিট)', en: 'Long break (minutes)' })}</label>
          <input id="pom-long" style={inputStyle} type="text" inputMode="numeric" value={longMin} onChange={(e) => changeDuration('longBreak', e.target.value, setLongMin)} />
        </div>
      </div>
      {!settingsValid ? (
        <p style={errorStyle} role="alert">{t({ bn: 'প্রতিটি ধাপের মিনিট ১ থেকে ১৮০-এর মধ্যে পূর্ণ সংখ্যা হতে হবে।', en: 'Each phase must be a whole number of minutes from 1 to 180.' })}</p>
      ) : null}
      <div style={resultStyle} role="status">
        <p style={{ margin: '0 0 6px', fontSize: 16 }}><strong>{t(label)}</strong></p>
        <p style={{ margin: '0 0 6px', fontSize: 34, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>{num(formatHMS(remaining))}</p>
        <Tiles items={[
          { label: t({ bn: 'সম্পন্ন সেশন', en: 'Sessions done' }), value: num(completed) },
          { label: t({ bn: 'এই ধাপের মোট', en: 'Phase total' }), value: num(formatHMS(total)) },
          { label: t({ bn: 'পরের ধাপ', en: 'Next phase' }), value: t(pomodoroPhaseLabel(nextPhase)) },
          { label: t({ bn: 'মোট মনোযোগ', en: 'Focus total' }), value: `${num(focusTotalMin)} ${t({ bn: 'মিনিট', en: 'min' })}` },
        ]} />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          <button type="button" className="ev-btn ev-btn-primary" style={{ minHeight: 44 }} disabled={!settingsValid} onClick={toggleRun}>
            {running ? t({ bn: 'থামান', en: 'Pause' }) : t({ bn: 'শুরু করুন', en: 'Start' })}
          </button>
          <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
            onClick={() => goToPhase('focus', 0)}>
            {t({ bn: 'রিসেট', en: 'Reset' })}
          </button>
          <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
              // Skipping a focus session does not complete it (see note
              // below), so it always leads to a short break — passing
              // `completed` gave a second long break when skipping the
              // focus session right after a long break (completed=4).
              onClick={() => goToPhase(phase === 'focus' ? 'shortBreak' : 'focus', completed)}>
            {t({ bn: 'পরের ধাপে যান', en: 'Skip to next phase' })}
          </button>
          <CopyBtn text={copyText} labelBn="সারাংশ কপি করুন" labelEn="Copy summary" />
        </div>
        <p style={noteStyle}>{t({ bn: 'প্রতি ৪টি সম্পন্ন মনোযোগের সেশনের পর লম্বা বিরতি। ধাপ এড়িয়ে গেলে তা সম্পন্ন সেশন হিসেবে ধরা হয় না।', en: 'A long break follows every 4 completed focus sessions. Skipping a phase does not count it as completed.' })}</p>
      </div>
    </ToolSection>
  );
}
