// Eduvelto — Word of the Day tab (Master Spec).
//
// One word a day, picked deterministically from the live pool by the
// calendar date — every visitor sees the same word on the same day.
// The page shows today in full plus the previous 6 days (each linking
// to its word page). The archive is reproducible without any server
// state.

import { useEffect, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import ThinGuideSection from '../../components/ThinGuideSection';
import { DICTIONARY_UTILITY_GUIDES } from '../../lib/thinLane5Guides';
import { DICTIONARY_BORDERLINE_GUIDES } from '../../lib/thinBorderline20261222';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { dictionaryWordPath } from '../../lib/dictionaryPaths';
import { loadWorldEntries } from '../../lib/dictionaryEntryLoader';
import {
  isoDateForOffset,
  verifiedWordOfDayForDate,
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
    const offsets = [0, -1, -2, -3, -4, -5, -6];
    // Verified words only (owner brief §8): the day's word must be a
    // word a human has actually verified, never an unreviewed draft.
    const words = offsets.map((off) => {
      const d = new Date();
      d.setDate(d.getDate() + off);
      return verifiedWordOfDayForDate(d);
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
      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>{t({ bn: 'আজকের শব্দ দিয়ে প্রতিদিনের অনুশীলন', en: 'A daily routine with the word of the day' })}</h2>
        <p style={{ fontSize: 15, lineHeight: 1.8, margin: 0 }}>
          {t({
            bn: 'প্রতিদিন একটি শব্দ ঠিকমতো শেখা অনেক শব্দ একবারে মুখস্থ করার চেয়ে কাজের। প্রথমে বাংলা অর্থ ও পদের ধরন দেখুন, তারপর উদাহরণ বাক্যটি জোরে পড়ুন, শেষে শব্দটি দিয়ে নিজের জীবনের একটি বাক্য বানান — নিজের বাক্য বানালে শব্দ মনে থাকে বেশি দিন। গত দিনগুলোর শব্দের তালিকা থেকে মাঝে মাঝে পুরনো শব্দগুলো আবার দেখুন; ভুলে যাওয়া শব্দ দ্বিতীয়বার শিখলে তা স্থায়ী হয়। শব্দের পাতায় গেলে সমার্থক শব্দ ও শব্দ-পরিবারও পাবেন, সেগুলো মিলিয়ে শিখলে একটি শব্দ থেকে আরও কয়েকটি শব্দ শেখা হয়ে যায়।',
            en: 'Learning one word properly each day works better than memorising many words at once. First check the Bangla meaning and part of speech, then read the example sentence aloud, and finally make a sentence about your own life with the word — your own sentence is what makes it stick. Revisit the previous days’ words from time to time; a word relearned after forgetting stays with you. Opening the word page also shows synonyms and the word family, so one word can teach you several related words at the same time.',
          })}
        </p>
      </section>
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
    <ThinGuideSection guide={DICTIONARY_UTILITY_GUIDES['word-of-the-day']} />
    <ThinGuideSection guide={DICTIONARY_BORDERLINE_GUIDES['word-of-the-day']} />
    </PageShell>
  );
}
