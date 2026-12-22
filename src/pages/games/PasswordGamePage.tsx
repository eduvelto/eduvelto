// The Password Game — design blueprint (first AI Mode thread,
// turn 8): one big textbox; 15–20 conditions step by step (the
// next unlocks only when the previous is met); red box → green
// when met; victory screen. Regex checks. 18 rules here. The
// month rule uses the player's current month (English name).
// Sounds are Web Audio beeps (no mp3).

import { useMemo, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { toBnDigits } from '../../lib/games';
import {
  checkPassword,
  currentMonthEn,
  loadPasswordBest,
  PASSWORD_RULES,
  passwordPercentile,
  passwordShareText,
  recordPasswordResult,
  type PasswordBest,
} from '../../lib/passwordGame';
import { playError, playSuccess, playWin } from '../../lib/gameSounds';
import GameFooter from './GameFooter';

function pwCss(): string {
  return `
.pw-game { box-sizing: border-box; background: #0f172a; color: #f8fafc; max-width: 600px; margin: 0 auto; border-radius: 14px; overflow: hidden; font-family: 'Segoe UI', system-ui, sans-serif; }
.pw-header { padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; background: #1e293b; border-bottom: 1px solid #334155; }
.pw-header h1 { font-size: 16px; font-weight: 700; color: #38bdf8; margin: 0; }
.pw-best { background: #0f766e; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; white-space: nowrap; }
.pw-body { padding: 16px 18px; }
.pw-input { width: 100%; box-sizing: border-box; padding: 14px 16px; font-size: 18px; border-radius: 10px; border: 2px solid #334155; background: #1e293b; color: #f8fafc; outline: none; }
.pw-input:focus { border-color: #38bdf8; box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.45); }
.pw-input:focus-visible { outline: 3px solid #38bdf8; outline-offset: 2px; }
.pw-progress { margin: 12px 0 4px; font-size: 14px; font-weight: 700; color: #cbd5e1; }
.pw-bar { height: 8px; background: #1e293b; border-radius: 4px; overflow: hidden; }
.pw-bar-fill { height: 100%; background: #22c55e; transition: width 0.25s; }
.pw-rules { list-style: none; margin: 14px 0 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.pw-rule { display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border-radius: 10px; font-size: 14px; line-height: 1.5; }
.pw-rule-met { background: rgba(34,197,94,0.15); border: 1px solid #22c55e; }
.pw-rule-current { background: rgba(239,68,68,0.12); border: 1px solid #ef4444; }
.pw-rule-locked { background: #1e293b; border: 1px solid #334155; opacity: 0.6; }
.pw-win { text-align: center; padding: 18px; background: rgba(34,197,94,0.12); border: 1px solid #22c55e; border-radius: 12px; margin-top: 14px; }
.pw-win h2 { margin: 0 0 6px; font-size: 24px; color: #4ade80; }
.pw-win p { margin: 4px 0; font-size: 14px; line-height: 1.6; color: #cbd5e1; }
`;
}

export default function PasswordGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const gameRef = useRef<HTMLDivElement | null>(null);
  const [password, setPassword] = useState('');
  const [best, setBest] = useState<PasswordBest>(() => loadPasswordBest());
  const [won, setWon] = useState(false);
  const [winTimeMs, setWinTimeMs] = useState(0);
  const startedAtRef = useRef<number | null>(null);
  const unlockedRef = useRef(0);

  const monthEn = useMemo(() => currentMonthEn(), []);
  const result = useMemo(() => checkPassword(password, { monthEn }), [password, monthEn]);
  const percentile = passwordPercentile(result.unlocked);

  const onChange = (value: string) => {
    if (startedAtRef.current === null && value.length > 0) {
      startedAtRef.current = Date.now();
    }
    const next = checkPassword(value, { monthEn });
    if (next.unlocked > unlockedRef.current) playSuccess(next.unlocked);
    if (next.unlocked < unlockedRef.current) playError();
    unlockedRef.current = next.unlocked;
    setPassword(value);
    if (next.won && !won) {
      const timeMs = startedAtRef.current === null ? 0 : Date.now() - startedAtRef.current;
      setWinTimeMs(timeMs);
      setWon(true);
      playWin();
      setBest(recordPasswordResult(loadPasswordBest(), next.unlocked, true, timeMs));
    }
  };

  const reset = () => {
    setPassword('');
    setWon(false);
    setWinTimeMs(0);
    startedAtRef.current = null;
    unlockedRef.current = 0;
  };

  const bestLabel =
    best.maxRules > 0
      ? bn
        ? `সেরা: ${toBnDigits(best.maxRules)}/১৮`
        : `Best: ${best.maxRules}/18`
      : bn
        ? 'এখনো খেলা হয়নি'
        : 'Unplayed';

  return (
    <PageShell titleBn="পাসওয়ার্ড গেম" titleEn="The Password Game — Free Viral Brain Game | Eduvelto" wide maxWidth={640}>
      <style>{pwCss()}</style>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'পাসওয়ার্ড গেম' : 'Password Game' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'এমন এক পাসওয়ার্ড বানান যা ১৮টি শর্ত মানে — প্রতিটি শর্ত মেটালে পরেরটি খুলবে। সংখ্যার যোগফল ২৫, জেলার নাম, রোমান সংখ্যা… পারবেন?'
          : 'Build a password that satisfies 18 conditions — each one unlocks the next. Digits adding to 25, a district name, a Roman numeral… can you do it?'}
      </p>

      <div className="pw-game" ref={gameRef}>
        <div className="pw-header">
          <h1>🔐 {bn ? 'পাসওয়ার্ড গেম' : 'The Password Game'}</h1>
          <div className="pw-best">{bestLabel}</div>
        </div>
        <div className="pw-body">
          <input
            className="pw-input"
            type="text"
            value={password}
            onChange={(e) => onChange(e.target.value)}
            placeholder={bn ? 'এখানে পাসওয়ার্ড লিখুন…' : 'Type your password here…'}
            aria-label={bn ? 'পাসওয়ার্ড' : 'Password'}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          <div className="pw-progress">
            {bn
              ? `শর্ত পূরণ: ${toBnDigits(result.unlocked)}/১৮`
              : `Rules met: ${result.unlocked}/18`}
          </div>
          <div className="pw-bar">
            <div className="pw-bar-fill" style={{ width: `${(result.unlocked / 18) * 100}%` }} />
          </div>
          <ul className="pw-rules">
            {PASSWORD_RULES.map((rule, i) => {
              const met = result.met[i];
              const current = i === result.unlocked;
              const locked = i > result.unlocked;
              const cls = met ? 'pw-rule-met' : current ? 'pw-rule-current' : 'pw-rule-locked';
              const icon = met ? '✅' : current ? '❌' : '🔒';
              return (
                <li key={rule.id} className={`pw-rule ${cls}`}>
                  <span aria-hidden="true">{icon}</span>
                  <span>{locked ? (bn ? 'পরের শর্তটি লুকানো আছে' : 'Next rule is hidden') : bn ? rule.labelBn : rule.labelEn}</span>
                </li>
              );
            })}
          </ul>
          {won ? (
            <div className="pw-win">
              <h2>🎉 {bn ? 'অভিনন্দন — আপনি জিতেছেন!' : 'You win!'}</h2>
              <p>
                {bn
                  ? `১৮টি শর্তই পূরণ হয়েছে ${winTimeMs > 0 ? `${toBnDigits(Math.round(winTimeMs / 1000))} সেকেন্ডে` : ''} — Eduvelto-র নিজের অনুশীলন স্কেলে আপনি শীর্ষ ${toBnDigits(percentile)}%-এর মধ্যে আছেন।`
                  : `All 18 rules met${winTimeMs > 0 ? ` in ${Math.round(winTimeMs / 1000)} seconds` : ''} — on Eduvelto's own practice scale you are in the top ${percentile}%.`}
              </p>
              <button type="button" className="pw-input" style={{ cursor: 'pointer', marginTop: 10 }} onClick={reset}>
                🔄 {bn ? 'আবার খেলুন' : 'Play Again'}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <GameFooter
        lang={bn ? 'bn' : 'en'}
        shareText={passwordShareText(result.unlocked, won, winTimeMs, bn ? 'bn' : 'en')}
        shareTitle={bn ? 'পাসওয়ার্ড গেম' : 'The Password Game'}
        shareDisabled={result.unlocked <= 0}
        nextGamePath="/games/higher-or-lower"
        nextGameName={bn ? 'বেশি না কম' : 'Higher or Lower'}
        gameRef={gameRef}
      />

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'ইঙ্গিত: সংখ্যাগুলোর যোগফল ২৫ হতে হবে — ২, ৬, ৮ আর ৯ মিলে ঠিক ২৫ হয়, আর একসাথে ২৬৮৯ একটি মৌলিক সংখ্যা। মাসের নাম ইংরেজিতে লিখুন।'
          : 'Hint: the digits must add to 25 — 2, 6, 8 and 9 add to exactly 25, and together 2689 is a prime number. Write the month name in English.'}
      </p>
      <p style={{ marginTop: 12 }}>
        <Link to="/games" style={{ color: 'var(--heading)', fontWeight: 700 }}>
          {bn ? '← সব গেম' : '← All games'}
        </Link>
      </p>
      <GameGuide slug="password-game" />
    </PageShell>
  );
}
