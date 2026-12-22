// Eduvelto — Idioms & Phrases tab (Master Spec, starter).
//
// Starter set of 12 widely-used idioms with original Eduvelto
// explanations in plain learner English + Bangla gloss + example.
// Search filters the starter set; the page says plainly that this is
// a starter set and the full Idioms dictionary is a later batch.

import { useMemo, useState } from 'react';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import IDIOMS from '../../lib/dictionary/idioms-starter.json';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import { dictCardStyle, dictInputStyle } from '../../components/dictionary/dictionaryStyles';

interface StarterIdiom {
  idiom: string;
  meaning: string;
  bn: string;
  example: string;
}

const STARTER = IDIOMS as unknown as StarterIdiom[];

export default function DictionaryIdiomsPage() {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown = useMemo(
    () =>
      q === ''
        ? STARTER
        : STARTER.filter(
            (i) =>
              i.idiom.toLowerCase().includes(q) ||
              i.meaning.toLowerCase().includes(q) ||
              i.bn.includes(query.trim()),
          ),
    [q, query],
  );

  return (
    <PageShell titleBn="বাগধারা ও বাক্যাংশ" titleEn="Idioms & Phrases" wide>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: lang === 'bn' ? 'বাগধারা ও বাক্যাংশ' : 'Idioms & Phrases' },
        ]}
      />
      <DictionaryTabs active="idioms" />
      <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 16px' }}>
        {t({
          bn: `বহুল ব্যবহৃত বাগধারা — সহজ ইংরেজি ব্যাখ্যা, বাংলা অর্থ ও উদাহরণ বাক্যসহ। খুঁজে দেখুন, তারপর নিজের বাক্যে ব্যবহার করে অনুশীলন করুন।`,
          en: `Widely-used idioms with plain-English explanations, Bangla meanings and example sentences. Search one, then practise it in a sentence of your own.`,
        })}
      </p>
      <label htmlFor="idioms-query" style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 6 }}>
        {t({ bn: 'বাগধারা খুঁজুন', en: 'Search idioms' })}
      </label>
      <input
        id="idioms-query"
        style={dictInputStyle}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t({ bn: 'যেমন: cake / সহজ', en: 'e.g. cake / easy' })}
        autoComplete="off"
      />
      {shown.length === 0 ? (
        <p style={{ fontSize: 15, marginTop: 16 }}>
          {t({
            bn: 'এই বাগধারাটি এই তালিকায় নেই। অন্য শব্দ দিয়ে খুঁজুন, অথবা মূল অভিধানে শব্দটির অর্থ দেখুন।',
            en: 'This idiom is not in this list. Try another search word, or look the word up in the main dictionary.',
          })}
        </p>
      ) : (
        <div style={{ marginTop: 16 }}>
          {shown.map((idiom) => (
            <article key={idiom.idiom} style={dictCardStyle}>
              <h2 style={{ fontSize: 20, margin: '0 0 6px' }}>{idiom.idiom}</h2>
              <p style={{ fontSize: 16, lineHeight: 1.7, margin: '6px 0' }}>{idiom.meaning}</p>
              <p style={{ fontSize: 16, lineHeight: 1.7, margin: '6px 0' }}>
                <strong>{lang === 'bn' ? 'বাংলা অর্থ: ' : 'Bangla meaning: '}</strong>
                {idiom.bn}
              </p>
              <p style={{ fontSize: 16, lineHeight: 1.7, margin: '6px 0' }}>
                <em>{idiom.example}</em>
              </p>
            </article>
          ))}
        </div>
      )}
    </PageShell>
  );
}
