// Eduvelto — Application Deadline Tracker UI
// (slug: application-deadline-tracker).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 /
// Breadcrumb). Pure date logic lives in
// src/lib/tools/deadlineTracker.ts. The visitor's list is kept
// only in their own browser (localStorage) — nothing is sent
// anywhere — so the deadlines are still there on the next visit.

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  evaluateDeadlines,
  todayString,
  type DeadlineEntry,
  type DeadlineStatus,
} from '../../lib/tools/deadlineTracker';
import {
  inputStyle,
  labelStyle,
  cardStyle,
  resultStyle,
  headlineLabelStyle,
  tileGridStyle,
  tileStyle,
  tileLabelStyle,
  tileValueStyle,
  formulaStyle,
  errorStyle,
  buttonRowStyle,
  useCopy,
  HealthHero,
  CopyButton,
} from './healthShared';

const STORAGE_KEY = 'eduvelto-deadline-tracker-v1';

const rowStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
  gap: 10,
  alignItems: 'end',
};

const STATUS_META: Record<DeadlineStatus, { labelBn: string; labelEn: string }> = {
  overdue: { labelBn: 'সময় শেষ', labelEn: 'Closed' },
  today: { labelBn: 'আজই শেষ দিন', labelEn: 'Last day today' },
  soon: { labelBn: 'শীঘ্রই শেষ', labelEn: 'Closing soon' },
  open: { labelBn: 'সময় আছে', labelEn: 'Still open' },
};

function loadEntries(): DeadlineEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is DeadlineEntry =>
        typeof e === 'object' && e !== null &&
        typeof (e as DeadlineEntry).title === 'string' &&
        typeof (e as DeadlineEntry).date === 'string',
    );
  } catch {
    return [];
  }
}

export function DeadlineTrackerTool() {
  const { t, lang } = useLanguage();
  const bn = lang === 'bn';
  const [entries, setEntries] = useState<DeadlineEntry[]>([]);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const { copied, copyText } = useCopy();

  useEffect(() => {
    setEntries(loadEntries());
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      /* storage unavailable — the list still works for this visit */
    }
  }, [entries]);

  const num = (n: number): string => n.toLocaleString(bn ? 'bn-BD' : 'en-GB');
  const today = todayString(new Date());

  const results = useMemo(() => {
    try {
      return evaluateDeadlines(entries, today);
    } catch {
      return [];
    }
  }, [entries, today]);

  function add(): void {
    if (!title.trim() || !date) {
      setError(
        t({
          bn: 'আবেদনের নাম আর শেষ তারিখ দুটোই বসান।',
          en: 'Enter both the application name and its last date.',
        }),
      );
      return;
    }
    try {
      evaluateDeadlines([{ title: title.trim(), date }], today);
    } catch {
      setError(t({ bn: 'তারিখটি ঠিক নয়।', en: 'That date is not valid.' }));
      return;
    }
    setError('');
    setEntries((list) => [...list, { title: title.trim(), date }]);
    setTitle('');
    setDate('');
  }

  const daysText = (daysLeft: number): string => {
    if (daysLeft < 0) {
      return t({
        bn: `${num(-daysLeft)} দিন আগে শেষ হয়েছে`,
        en: `Closed ${num(-daysLeft)} day${daysLeft === -1 ? '' : 's'} ago`,
      });
    }
    if (daysLeft === 0) return t({ bn: 'আজই শেষ দিন', en: 'Last day is today' });
    if (daysLeft === 1) return t({ bn: 'আগামীকাল শেষ দিন', en: 'Last day is tomorrow' });
    return t({ bn: `আর ${num(daysLeft)} দিন বাকি`, en: `${num(daysLeft)} days left` });
  };

  const summary = results
    .map((r) => `${r.title} — ${r.date} (${daysText(r.daysLeft)})`)
    .join('\n');

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="deadline-tracker-title">
      <HealthHero
        id="deadline-tracker-title"
        titleBn="আবেদনের শেষ তারিখ ট্র্যাকার"
        titleEn="Application Deadline Tracker"
        descBn="চাকরির সার্কুলার, ভর্তির ফরম আর বৃত্তির আবেদন — সবগুলোর শেষ তারিখ এক জায়গায় রাখুন। কোনটির কত দিন বাকি, কোনটি আজই শেষ, তা সাজানোভাবে দেখুন। তালিকাটি আপনার ব্রাউজারেই থাকে।"
        descEn="Keep every closing date in one place — job circulars, admission forms and scholarship applications. See how many days each has left and which closes today. The list stays in your own browser."
        trustBn="চাকরি, ভর্তি ও বৃত্তির আবেদন • ব্রাউজারেই সংরক্ষিত"
        trustEn="Jobs, admission & scholarships • Saved in your browser"
      />
      <div style={rowStyle}>
        <div>
          <label style={labelStyle} htmlFor="deadline-title">
            {t({ bn: 'আবেদনের নাম', en: 'Application name' })}
          </label>
          <input id="deadline-title" style={inputStyle} type="text" value={title}
            placeholder={t({ bn: 'যেমন: প্রাইমারি শিক্ষক নিয়োগ', en: 'e.g. Primary teacher recruitment' })}
            onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="deadline-date">
            {t({ bn: 'শেষ তারিখ', en: 'Last date' })}
          </label>
          <input id="deadline-date" style={inputStyle} type="date" value={date}
            onChange={(e) => setDate(e.target.value)} />
        </div>
        <button type="button" className="ev-btn-outline" onClick={add}>
          {t({ bn: '+ যোগ করুন', en: '+ Add' })}
        </button>
      </div>
      {error && (
        <p style={errorStyle} role="alert">{error}</p>
      )}

      {results.length > 0 ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>
            {t({
              bn: `আপনার ${num(results.length)}টি আবেদন — যেটি আগে শেষ, সেটি আগে`,
              en: `Your ${num(results.length)} application${results.length === 1 ? '' : 's'} — soonest closing first`,
            })}
          </p>
          <div style={tileGridStyle}>
            {results.map((r, i) => (
              <div key={`${r.title}-${r.date}-${i}`} style={tileStyle}>
                <p style={tileLabelStyle}>
                  {t({ bn: STATUS_META[r.status].labelBn, en: STATUS_META[r.status].labelEn })} • {r.date}
                </p>
                <p style={tileValueStyle}>{r.title}</p>
                <p style={tileLabelStyle}>{daysText(r.daysLeft)}</p>
                <button type="button" className="ev-btn-outline" style={{ marginTop: 8 }}
                  onClick={() =>
                    setEntries((list) =>
                      list.filter((e) => !(e.title === r.title && e.date === r.date)),
                    )
                  }>
                  {t({ bn: 'বাদ দিন', en: 'Remove' })}
                </button>
              </div>
            ))}
          </div>
          <div style={buttonRowStyle}>
            <CopyButton copied={copied === 'deadline-tracker'}
              onCopy={() => void copyText(summary, 'deadline-tracker')}
              labelBn="তালিকা কপি করুন" labelEn="Copy the list" />
          </div>
          <p style={formulaStyle}>
            {t({
              bn: 'নিয়ম: বাকি দিন = শেষ তারিখ − আজকের তারিখ। ৭ দিন বা তার কম বাকি থাকলে “শীঘ্রই শেষ” দেখায়। তালিকাটি শুধু এই ব্রাউজারেই থাকে, কোথাও পাঠানো হয় না।',
              en: 'How it works: days left = last date − today. Seven days or fewer shows as closing soon. The list lives only in this browser and is never sent anywhere.',
            })}
          </p>
        </div>
      ) : (
        <p style={formulaStyle}>
          {t({
            bn: 'এখনো কোনো আবেদন যোগ করেননি। প্রথমটির নাম আর শেষ তারিখ বসিয়ে যোগ করুন।',
            en: 'No applications yet. Add the first one with its name and last date.',
          })}
        </p>
      )}
    </section>
  );
}
