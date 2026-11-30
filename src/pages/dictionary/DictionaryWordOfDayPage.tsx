// Eduvelto — Word of the Day tab (Master Spec).
//
// One word a day, picked deterministically from the live pool by the
// calendar date — every visitor sees the same word on the same day.
// The page shows today in full plus the previous 6 days (each linking
// to its word page). The archive is reproducible without any server
// state.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { dictionaryWordPath } from '../../lib/dictionaryPaths';
import SEARCH_INDEX from '../../lib/dictionary/search-index.json';
import { loadWorldEntries } from '../../lib/dictionaryEntryLoader';
import {
  isoDateForOffset,
  wordOfDayIndexForDate,
} from '../../lib/dictionaryWordOfDay';
import type { WorldDictionaryEntry } from '../../lib/dictionaryWorld';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import { EntryCard } from '../../components/dictionary/EntryCard';
import { dictCardStyle } from '../../components/dictionary/dictionaryStyles';

export default function DictionaryWordOfDayPage() {
  const { lang, t } = useLanguage();
  const [today, setToday] = useState<WorldDictionaryEntry | null>(null);
  const [past, setPast] = useState<{ date: string; word: string }[]>([]);

  useEffect(() => {
    let alive = true;
    const poolSize = (SEARCH_INDEX as unknown[]).length;
    const offsets = [0, -1, -2, -3, -4, -5, -6];
    const words = offsets.map((off) => {
      const d = new Date();
      d.setDate(d.getDate() + off);
      const idx = wordOfDayIndexForDate(d, poolSize);
      return (SEARCH_INDEX as unknown as { w: string }[])[idx].w;
    });
    loadWorldEntries(words).then((entries) => {
      if (!alive) return;
      setToday(entries[0] ?? null);
      setPast(
        offsets.slice(1).map((off, i) => ({
          date: isoDateForOffset(off),
          word: entries[i + 1]?.headword ?? words[i + 1],
        })),
      );
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <PageShell titleBn="আজকের শব্দ" titleEn="Word of the Day">
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: lang === 'bn' ? 'আজকের শব্দ' : 'Word of the Day' },
        ]}
      />
      <DictionaryTabs active="word-of-the-day" />
      {today ? (
        <EntryCard entry={today} />
      ) : (
        <p style={{ fontSize: 15 }}>{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</p>
      )}
      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>
          {t({ bn: 'গত দিনগুলোর শব্দ', en: 'Previous days’ words' })}
        </h2>
        {past.length === 0 ? (
          <p style={{ fontSize: 15, margin: 0 }}>{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {past.map((p) => (
              <p key={p.date} style={{ fontSize: 15, margin: 0 }}>
                <span style={{ color: 'var(--muted)' }}>{p.date} — </span>
                <Link to={langUrl(dictionaryWordPath(p.word), lang)}>
                  <strong>{p.word}</strong>
                </Link>
              </p>
            ))}
          </div>
        )}
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '12px 0 0' }}>
          {t({
            bn: 'প্রতিদিন একটি করে শব্দ — তারিখ অনুযায়ী ঠিক করা, তাই সবাই একই দিনে একই শব্দ দেখেন।',
            en: 'One word a day — fixed by the calendar date, so everyone sees the same word on the same day.',
          })}
        </p>
      </section>
    </PageShell>
  );
}
