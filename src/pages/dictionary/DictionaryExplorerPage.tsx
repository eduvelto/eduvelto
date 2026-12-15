// Eduvelto — Word Explorer tab (Master Spec).
//
// Browse the pool by part of speech, by verified word family, and by
// spelling stem. Word-family forms appear ONLY when recorded and
// two-source verified (Step 4 overlay) — the explorer groups by what
// the data actually has and never invents a family tree.

import { useMemo, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { dictionaryPosLabel, dictionaryWordPath } from '../../lib/dictionaryPaths';
import { dictionaryWordBySlug } from '../../lib/dictionary';
import { ALL_WORD_FAMILY_RECORDS } from '../../lib/dictionaryWordFamily';
import SEARCH_INDEX from '../../lib/dictionary/search-index.json';
import type { SearchIndexEntry } from '../../lib/dictionarySearch';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import { dictButtonGhostStyle, dictCardStyle } from '../../components/dictionary/dictionaryStyles';

const INDEX = SEARCH_INDEX as unknown as readonly SearchIndexEntry[];

export default function DictionaryExplorerPage() {
  const { lang, t } = useLanguage();
  const [pos, setPos] = useState<string>('n');

  const byPos = useMemo(() => {
    const map = new Map<string, SearchIndexEntry[]>();
    for (const entry of INDEX) {
      const list = map.get(entry.pos) ?? [];
      list.push(entry);
      map.set(entry.pos, list);
    }
    return map;
  }, []);

  const posList = [...byPos.entries()].sort((a, b) => b[1].length - a[1].length);
  const shown = byPos.get(pos) ?? [];

  // Stem groups: words sharing a 4+ letter prefix (e.g. 'work' family
  // is NOT claimed — these are spelling groups, labelled as such).
  const stemGroups = useMemo(() => {
    const map = new Map<string, SearchIndexEntry[]>();
    for (const entry of INDEX) {
      if (entry.w.length < 6) continue;
      const stem = entry.w.slice(0, 4);
      const list = map.get(stem) ?? [];
      list.push(entry);
      map.set(stem, list);
    }
    return [...map.entries()]
      .filter(([, list]) => list.length >= 3)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 12);
  }, []);

  return (
    <PageShell titleBn="শব্দ অন্বেষণ — ধরন ও গঠন অনুযায়ী" titleEn="Word Explorer — Browse by Type & Shape" wide>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: lang === 'bn' ? 'শব্দ অন্বেষণ' : 'Word Explorer' },
        ]}
      />
      <DictionaryTabs active="explorer" />

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>
          {t({ bn: 'পদের ধরন অনুযায়ী', en: 'By part of speech' })}
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {posList.map(([p]) => (
            <button
              key={p}
              type="button"
              onClick={() => setPos(p)}
              aria-pressed={pos === p}
              style={{
                ...dictButtonGhostStyle,
                background: pos === p ? '#0a3d2c' : 'var(--card)',
                color: pos === p ? '#ffffff' : 'var(--heading)',
                borderColor: pos === p ? '#0a3d2c' : 'var(--line)',
              }}
            >
              {dictionaryPosLabel(p, lang)}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {shown.map((entry) => (
            <Link
              key={entry.w}
              to={langUrl(dictionaryWordPath(entry.w), lang)}
              style={{
                display: 'inline-block',
                padding: '6px 12px',
                borderRadius: 999,
                border: '1px solid var(--line)',
                background: 'var(--card)',
                fontSize: 14,
                textDecoration: 'none',
              }}
            >
              <strong>{entry.w}</strong>
              {` — ${entry.bn}`}
            </Link>
          ))}
        </div>
      </section>

      {/* Word families (AdSense fix, 1 Dec 2026): wired to the real
          Step 4 verified overlay — only two-source-verified forms
          appear, linked to their word pages when the form is itself
          a dictionary word. */}
      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>
          {t({ bn: 'শব্দ-পরিবার (যাচাইকৃত)', en: 'Word families (verified)' })}
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 12px' }}>
          {t({
            bn: 'এই রূপগুলো দুটি স্বতন্ত্র উৎস (Open English WordNet + Wiktionary) দিয়ে যাচাই করা। যেসব শব্দের পরিবার এখনো যাচাই হয়নি, সেগুলো এখানে নেই — যাচাই হলে যোগ হবে।',
            en: 'These forms are verified against two independent sources (Open English WordNet + Wiktionary). Words whose families have not been verified yet are not listed here — they will be added once verified.',
          })}
        </p>
        {ALL_WORD_FAMILY_RECORDS.map((record) => (
          <div key={record.w} style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 15, fontWeight: 700, margin: '0 0 6px' }}>
              <Link to={langUrl(dictionaryWordPath(record.w), lang)}>{record.w}</Link>
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {record.forms.map((form) =>
                dictionaryWordBySlug(form) ? (
                  <Link
                    key={form}
                    to={langUrl(dictionaryWordPath(form), lang)}
                    style={{
                      display: 'inline-block',
                      padding: '6px 12px',
                      borderRadius: 999,
                      border: '1px solid var(--line)',
                      background: 'var(--card)',
                      fontSize: 14,
                      textDecoration: 'none',
                    }}
                  >
                    {form}
                  </Link>
                ) : (
                  <span
                    key={form}
                    style={{
                      display: 'inline-block',
                      padding: '6px 12px',
                      borderRadius: 999,
                      border: '1px solid var(--line)',
                      background: 'var(--card)',
                      fontSize: 14,
                    }}
                  >
                    {form}
                  </span>
                ),
              )}
            </div>
          </div>
        ))}
      </section>

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>
          {t({ bn: 'একই শুরু — বানানের দল', en: 'Same start — spelling groups' })}
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 12px' }}>
          {t({
            bn: 'এগুলো বানানে মিল থাকা শব্দের দল — শব্দ-পরিবার (word family) নয়। যাচাইকৃত শব্দ-পরিবার উপরের অংশে আছে।',
            en: 'These are groups of words that share spelling — not word families. The verified word families are in the section above.',
          })}
        </p>
        {stemGroups.map(([stem, list]) => (
          <div key={stem} style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 15, fontWeight: 700, margin: '0 0 6px' }}>{stem}…</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {list.map((entry) => (
                <Link
                  key={entry.w}
                  to={langUrl(dictionaryWordPath(entry.w), lang)}
                  style={{
                    display: 'inline-block',
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: '1px solid var(--line)',
                    background: 'var(--card)',
                    fontSize: 14,
                    textDecoration: 'none',
                  }}
                >
                  {entry.w}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>
    </PageShell>
  );
}
