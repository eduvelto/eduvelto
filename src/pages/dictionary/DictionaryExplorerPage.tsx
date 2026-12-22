// Eduvelto — Word Explorer tab (Master Spec).
//
// Browse the pool by part of speech, by verified word family, and by
// spelling stem. Word-family forms appear ONLY when recorded and
// two-source verified (Step 4 overlay) — the explorer groups by what
// the data actually has and never invents a family tree.
//
// LINK EXPOSURE (AdSense fix, 22 Dec 2026): every list here is
// paginated or behind a choice — the page used to render every noun,
// every word-family record and every stem group at once (~5,500
// unique thin word-page links, ~2 MB of HTML). Now: part-of-speech
// list pages in 24 at a time (with a text filter to find a word),
// word families page in 24 records at a time, and a spelling group
// opens only when its stem is chosen. Nothing is removed — every
// word stays reachable by paging, filtering or choosing a stem.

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
import {
  dictButtonGhostStyle,
  dictCardStyle,
  dictInputStyle,
} from '../../components/dictionary/dictionaryStyles';

const INDEX = SEARCH_INDEX as unknown as readonly SearchIndexEntry[];

/** Words / family records shown per page in each explorer list. */
const PAGE_SIZE = 24;

/**
 * Word families in display order: a curated set of common base
 * words first (so the first page teaches the idea with familiar
 * examples), then every remaining record in its sorted order.
 * Paging walks this list — no record is dropped or repeated.
 */
const CORE_FAMILY_WORDS = [
  'time', 'day', 'know', 'work', 'year', 'think',
  'use', 'well', 'man', 'look', 'give', 'find',
];
const ORDERED_FAMILY_RECORDS: readonly (typeof ALL_WORD_FAMILY_RECORDS)[number][] = (() => {
  const core = new Set(CORE_FAMILY_WORDS);
  const byWord = new Map(ALL_WORD_FAMILY_RECORDS.map((r) => [r.w.toLowerCase(), r]));
  return [
    ...CORE_FAMILY_WORDS.flatMap((w) => {
      const record = byWord.get(w);
      return record ? [record] : [];
    }),
    ...ALL_WORD_FAMILY_RECORDS.filter((r) => !core.has(r.w.toLowerCase())),
  ];
})();

const chipStyle = {
  display: 'inline-block',
  padding: '6px 12px',
  borderRadius: 999,
  border: '1px solid var(--line)',
  background: 'var(--card)',
  fontSize: 14,
  textDecoration: 'none',
} as const;

export default function DictionaryExplorerPage() {
  const { lang, t } = useLanguage();
  const [pos, setPos] = useState<string>('n');
  const [posVisible, setPosVisible] = useState<number>(PAGE_SIZE);
  const [filter, setFilter] = useState<string>('');
  const [familyVisible, setFamilyVisible] = useState<number>(PAGE_SIZE);
  const [selectedStem, setSelectedStem] = useState<string | null>(null);
  const [stemVisible, setStemVisible] = useState<number>(PAGE_SIZE);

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

  // A typed filter (2+ letters) searches the whole pool by word
  // beginning or Bangla meaning, so a specific word stays findable
  // without rendering the full part-of-speech list.
  const filterQuery = filter.trim().toLowerCase();
  const filtered =
    filterQuery.length >= 2
      ? INDEX.filter(
          (entry) =>
            entry.w.toLowerCase().startsWith(filterQuery) || entry.bn.includes(filter.trim()),
        )
      : null;
  const posEntries = filtered ?? byPos.get(pos) ?? [];
  const shown = posEntries.slice(0, posVisible);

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
          {t({ bn: 'শব্দ এক্সপ্লোরার কীভাবে কাজ করে', en: 'How the Word Explorer works' })}
        </h2>
        <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 8px' }}>
          {t({
            bn: 'অভিধানের মূল পৃষ্ঠায় একটি নির্দিষ্ট শব্দ খোঁজা যায়; এক্সপ্লোরার তার উল্টো কাজটি করে — এখানে শব্দগুলো দল ধরে ঘুরে দেখা যায়। প্রথমে পদের ধরন বেছে নিন: বিশেষ্য, ক্রিয়া, বিশেষণ বা ক্রিয়া-বিশেষণ। একটি ধরনের সব শব্দ একসঙ্গে না দেখিয়ে অল্প অল্প করে দেখানো হয়, “আরও দেখুন” চাপলে পরের অংশ আসে। নির্দিষ্ট শব্দ খুঁজতে ছাঁকনির বাক্সে শব্দের শুরুটা বা বাংলা অর্থ লিখুন — যেমন “work” লিখলে সেই শুরু দিয়ে তৈরি শব্দগুলো আসবে। যেকোনো শব্দে চাপ দিলে তার অর্থ, সংজ্ঞা, উদাহরণ ও উচ্চারণের পৃষ্ঠা খুলবে।',
            en: 'The main dictionary page finds one specific word; the Explorer does the opposite — it lets you browse words in groups. First choose a part of speech: noun, verb, adjective or adverb. Instead of showing every word of that type at once, the list appears a page at a time, and “Show more” brings in the next page. To find a particular word, type its beginning or its Bangla meaning in the filter box — typing “work”, for example, lists the words that start that way. Tapping any word opens its page with meaning, definition, example and pronunciation.',
          })}
        </p>
        <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          {t({
            bn: 'নিচে আরও দুটি দল আছে। শব্দ-পরিবারে একটি মূল শব্দ থেকে তৈরি সম্পর্কিত রূপ দেখানো হয় — যেমন “time” থেকে “timely” — যা বানান ও অর্থের সম্পর্ক বুঝতে সাহায্য করে। আর “একই শুরু” অংশে বানানে মিল থাকা শব্দের দল থাকে; একটি শুরু বেছে নিলেই সেই দলের শব্দগুলো দেখা যাবে। পরীক্ষার প্রস্তুতিতে এক ধরনের শব্দ একসঙ্গে অনুশীলন করা, আর লেখার সময় সঠিক রূপটি বেছে নেওয়ার ক্ষেত্রে এই দলগুলো কাজে লাগে।',
            en: 'Two more groupings follow below. Word families show related forms built from a base word — “timely” from “time”, for example — which helps you see how spelling and meaning connect. The “same start” section groups words that share a spelling beginning; choose a beginning to see its group. These groupings are useful for practising one type of word at a time before an exam, and for choosing the right form of a word when writing.',
          })}
        </p>
      </section>

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>
          {t({ bn: 'পদের ধরন অনুযায়ী', en: 'By part of speech' })}
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {posList.map(([p]) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setPos(p);
                setFilter('');
                setPosVisible(PAGE_SIZE);
              }}
              aria-pressed={pos === p && filtered === null}
              style={{
                ...dictButtonGhostStyle,
                background: pos === p && filtered === null ? '#0a3d2c' : 'var(--card)',
                color: pos === p && filtered === null ? '#ffffff' : 'var(--heading)',
                borderColor: pos === p && filtered === null ? '#0a3d2c' : 'var(--line)',
              }}
            >
              {dictionaryPosLabel(p, lang)}
            </button>
          ))}
        </div>
        <label style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 6 }}>
          {t({ bn: 'শব্দ ছাঁকুন', en: 'Filter words' })}
          <input
            type="search"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPosVisible(PAGE_SIZE);
            }}
            placeholder={t({
              bn: 'শব্দের শুরু বা বাংলা অর্থ লিখুন…',
              en: 'Type a word beginning or Bangla meaning…',
            })}
            style={{ ...dictInputStyle, display: 'block', marginTop: 6, maxWidth: 420 }}
          />
        </label>
        {filtered !== null && filtered.length === 0 ? (
          <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6 }}>
            {t({
              bn: 'এই লেখা দিয়ে কোনো শব্দ মেলেনি। বানান বদলে আবার চেষ্টা করুন, অথবা অভিধানের মূল খোঁজ ব্যবহার করুন।',
              en: 'No word matches that text. Try a different spelling, or use the main dictionary search.',
            })}
          </p>
        ) : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {shown.map((entry) => (
            <Link
              key={entry.w}
              to={langUrl(dictionaryWordPath(entry.w), lang)}
              style={chipStyle}
            >
              <strong>{entry.w}</strong>
              {` — ${entry.bn}`}
            </Link>
          ))}
        </div>
        {posEntries.length > posVisible || posVisible > PAGE_SIZE ? (
          <p style={{ margin: '12px 0 0', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {posEntries.length > posVisible ? (
              <button
                type="button"
                style={dictButtonGhostStyle}
                onClick={() => setPosVisible((v) => v + PAGE_SIZE)}
              >
                {t({ bn: 'আরও দেখুন', en: 'Show more' })}
              </button>
            ) : null}
            {posVisible > PAGE_SIZE ? (
              <button
                type="button"
                style={dictButtonGhostStyle}
                onClick={() => setPosVisible(PAGE_SIZE)}
              >
                {t({ bn: 'কম দেখান', en: 'Show fewer' })}
              </button>
            ) : null}
          </p>
        ) : null}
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
        {ORDERED_FAMILY_RECORDS.slice(0, familyVisible).map((record) => (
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
        {ORDERED_FAMILY_RECORDS.length > familyVisible || familyVisible > PAGE_SIZE ? (
          <p style={{ margin: '4px 0 0', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {ORDERED_FAMILY_RECORDS.length > familyVisible ? (
              <button
                type="button"
                style={dictButtonGhostStyle}
                onClick={() => setFamilyVisible((v) => v + PAGE_SIZE)}
              >
                {t({ bn: 'আরও পরিবার দেখুন', en: 'Show more families' })}
              </button>
            ) : null}
            {familyVisible > PAGE_SIZE ? (
              <button
                type="button"
                style={dictButtonGhostStyle}
                onClick={() => setFamilyVisible(PAGE_SIZE)}
              >
                {t({ bn: 'কম দেখান', en: 'Show fewer' })}
              </button>
            ) : null}
          </p>
        ) : null}
      </section>

      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>
          {t({ bn: 'একই শুরু — বানানের দল', en: 'Same start — spelling groups' })}
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 12px' }}>
          {t({
            bn: 'এগুলো বানানে মিল থাকা শব্দের দল — শব্দ-পরিবার (word family) নয়। যাচাইকৃত শব্দ-পরিবার উপরের অংশে আছে। একটি শুরু বেছে নিলে সেই দলের শব্দগুলো অল্প অল্প করে দেখানো হবে।',
            en: 'These are groups of words that share spelling — not word families. The verified word families are in the section above. Choose a beginning to see its group, a page at a time.',
          })}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {stemGroups.map(([stem]) => (
            <button
              key={stem}
              type="button"
              onClick={() => {
                setSelectedStem(selectedStem === stem ? null : stem);
                setStemVisible(PAGE_SIZE);
              }}
              aria-pressed={selectedStem === stem}
              style={{
                ...dictButtonGhostStyle,
                background: selectedStem === stem ? '#0a3d2c' : 'var(--card)',
                color: selectedStem === stem ? '#ffffff' : 'var(--heading)',
                borderColor: selectedStem === stem ? '#0a3d2c' : 'var(--line)',
              }}
            >
              {`${stem}…`}
            </button>
          ))}
        </div>
        {stemGroups
          .filter(([stem]) => stem === selectedStem)
          .map(([stem, list]) => (
            <div key={stem} style={{ marginBottom: 12 }}>
              <p style={{ fontSize: 15, fontWeight: 700, margin: '0 0 6px' }}>{stem}…</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {list.slice(0, stemVisible).map((entry) => (
                  <Link
                    key={entry.w}
                    to={langUrl(dictionaryWordPath(entry.w), lang)}
                    style={chipStyle}
                  >
                    {entry.w}
                  </Link>
                ))}
              </div>
              {list.length > stemVisible ? (
                <p style={{ margin: '12px 0 0' }}>
                  <button
                    type="button"
                    style={dictButtonGhostStyle}
                    onClick={() => setStemVisible((v) => v + PAGE_SIZE)}
                  >
                    {t({ bn: 'আরও দেখুন', en: 'Show more' })}
                  </button>
                </p>
              ) : null}
            </div>
          ))}
      </section>
    </PageShell>
  );
}
