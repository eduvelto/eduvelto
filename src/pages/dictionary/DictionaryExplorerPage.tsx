// Eduvelto — Word Explorer tab (Master Spec).
//
// Browse the pool by part of speech and by word family (words sharing
// a starting stem). Word-family, derivatives and affixes appear ONLY
// when recorded for a word — the seed records none, so the explorer
// groups by what the data actually has (part of speech, spelling
// stem) and never invents a family tree.

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { dictionaryPosLabel, dictionaryWordPath } from '../../lib/dictionaryPaths';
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
          {posList.map(([p, list]) => (
            <button
              key={p}
              type="button"
              onClick={() => setPos(p)}
              aria-pressed={pos === p}
              style={{
                ...dictButtonGhostStyle,
                background: pos === p ? '#0B5D3B' : 'var(--card)',
                color: pos === p ? '#ffffff' : 'var(--heading)',
                borderColor: pos === p ? '#0B5D3B' : 'var(--line)',
              }}
            >
              {dictionaryPosLabel(p, lang)} ({list.length})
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

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>
          {t({ bn: 'একই শুরু — বানানের দল', en: 'Same start — spelling groups' })}
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 12px' }}>
          {t({
            bn: 'এগুলো বানানে মিল থাকা শব্দের দল — শব্দ-পরিবার (word family) নয়। প্রকৃত শব্দ-পরিবার, ব্যুৎপত্তি ও উপসর্গ-প্রত্যয়ের তথ্য এলে এখানে দেখানো হবে।',
            en: 'These are groups of words that share spelling — not word families. Real word-family, derivative and affix data will appear here when it is recorded.',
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
