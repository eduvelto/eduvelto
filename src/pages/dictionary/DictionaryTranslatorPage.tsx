// Eduvelto — Multilingual Translator tab (Master Spec).
//
// LIVE pair: English ↔ Bangla, translated ONLY from the 1,000-word
// seed pool. The other pairs (AR / HI / UR / ES / FR / DE / JA / ZH /
// KO) are architecture: the language pickers list them as "coming"
// and selecting one shows an honest coming state — never a fake
// translation.
//
// HONESTY: every translation shows ALL recorded variants (a Bangla
// field's ';'-separated meanings are all shown), and words the pool
// cannot translate are listed as untranslated, never guessed. One
// meaning is never presented as the only meaning.

import { useEffect, useMemo, useState } from 'react';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import type { DictionaryWord } from '../../lib/dictionary';
import {
  DICTIONARY_LANGUAGES,
  type DictionaryLanguage,
} from '../../lib/dictionaryWorld';
import {
  isPairLive,
  translatePhrase,
  type TranslationDirection,
} from '../../lib/dictionaryTranslator';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import {
  dictButtonPrimaryStyle,
  dictCardStyle,
  dictInputStyle,
} from '../../components/dictionary/dictionaryStyles';

export default function DictionaryTranslatorPage() {
  const { lang, t } = useLanguage();
  const [from, setFrom] = useState('en');
  const [to, setTo] = useState('bn');
  const [text, setText] = useState('');
  const [entries, setEntries] = useState<readonly DictionaryWord[] | null>(null);
  const [loadError, setLoadError] = useState('');

  // Full word data loads ONLY when this tab opens (dynamic import —
  // the translator chunk, not the hub chunk).
  useEffect(() => {
    let alive = true;
    import('../../lib/dictionary')
      .then((mod) => {
        if (alive) setEntries(mod.DICTIONARY_WORDS);
      })
      .catch(() => {
        if (alive) setLoadError('load-failed');
      });
    return () => {
      alive = false;
    };
  }, []);

  const direction: TranslationDirection = from === 'bn' ? 'bn-en' : 'en-bn';
  const live = isPairLive(from, to);
  const result = useMemo(
    () =>
      live && entries && text.trim() !== ''
        ? translatePhrase(text, direction, entries)
        : null,
    [live, entries, text, direction],
  );

  function langOption(l: DictionaryLanguage) {
    return (
      <option key={l.code} value={l.code}>
        {lang === 'bn' ? l.nameBn : l.nameEn}
        {l.status === 'coming' ? ` (${t({ bn: 'আসছে', en: 'coming' })})` : ''}
      </option>
    );
  }

  return (
    <PageShell
      titleBn="বহুভাষিক অনুবাদক — ইংরেজি ↔ বাংলা"
      titleEn="Multilingual Translator — English ↔ Bangla"
      wide
    >
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: lang === 'bn' ? 'অনুবাদক' : 'Translator' },
        ]}
      />
      <DictionaryTabs active="translator" />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 16 }}>
        <label style={{ fontSize: 14, fontWeight: 700 }}>
          {t({ bn: 'থেকে: ', en: 'From: ' })}
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            style={{ minHeight: 44, borderRadius: 8, fontSize: 15, padding: '0 8px' }}
          >
            {DICTIONARY_LANGUAGES.map(langOption)}
          </select>
        </label>
        <button
          type="button"
          style={{ ...dictButtonPrimaryStyle, minHeight: 40, padding: '6px 14px' }}
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
          aria-label={t({ bn: 'ভাষা বদলান', en: 'Swap languages' })}
        >
          ⇄
        </button>
        <label style={{ fontSize: 14, fontWeight: 700 }}>
          {t({ bn: 'এতে: ', en: 'To: ' })}
          <select
            value={to}
            onChange={(e) => setTo(e.target.value)}
            style={{ minHeight: 44, borderRadius: 8, fontSize: 15, padding: '0 8px' }}
          >
            {DICTIONARY_LANGUAGES.map(langOption)}
          </select>
        </label>
      </div>

      {!live ? (
        <section style={dictCardStyle}>
          <h2 style={{ fontSize: 18, margin: '0 0 8px' }}>
            {t({ bn: 'এই ভাষা জোড়াটি এখনো আসেনি', en: 'This language pair is not live yet' })}
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>
            {t({
              bn: 'এখন শুধু ইংরেজি ↔ বাংলা অনুবাদ চালু আছে। অন্য ভাষাগুলোর তথ্য এলে সেগুলো এখানেই চালু হবে — আপাতত কোনো অনুবাদ দেখানো হচ্ছে না।',
              en: 'Only English ↔ Bangla translation is live right now. Other languages will go live here when their data arrives — no translation is shown for them yet.',
            })}
          </p>
        </section>
      ) : (
        <>
          <label htmlFor="translator-input" style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 6 }}>
            {from === 'en'
              ? t({ bn: 'ইংরেজি লিখুন', en: 'Type in English' })
              : t({ bn: 'বাংলায় লিখুন', en: 'Type in Bangla' })}
          </label>
          <textarea
            id="translator-input"
            style={{ ...dictInputStyle, minHeight: 96, resize: 'vertical' }}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={from === 'en' ? 'e.g. good morning' : 'যেমন: ভালো সকাল'}
          />
          {loadError ? (
            <p style={{ fontSize: 15, color: '#8B1A1A' }}>
              {t({ bn: 'শব্দের তথ্য লোড করা যায়নি — আবার চেষ্টা করুন।', en: 'Word data could not be loaded — please try again.' })}
            </p>
          ) : null}
          {result ? (
            <section style={{ ...dictCardStyle, marginTop: 16 }}>
              <h2 style={{ fontSize: 18, margin: '0 0 10px' }}>
                {t({ bn: 'অনুবাদ', en: 'Translation' })}
              </h2>
              {result.words.map((w, i) => (
                <p key={`${w.word}-${i}`} style={{ fontSize: 16, lineHeight: 1.7, margin: '8px 0' }}>
                  <strong>{w.word}</strong>
                  {' → '}
                  {w.found ? w.translations.join('; ') : t({ bn: '(অনুবাদ পাওয়া যায়নি)', en: '(no translation found)' })}
                </p>
              ))}
              {result.untranslated.length > 0 ? (
                <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6 }}>
                  {t({
                    bn: `অনুবাদ হয়নি (${result.untranslated.length}টি): ${result.untranslated.join(', ')} — এই শব্দগুলো এখনো তালিকায় নেই, তাই অনুমান করে অর্থ দেওয়া হয়নি।`,
                    en: `Not translated (${result.untranslated.length}): ${result.untranslated.join(', ')} — these words are not in the list yet, so no meaning was guessed.`,
                  })}
                </p>
              ) : null}
              <p style={{ fontSize: 13, color: 'var(--muted)', margin: '12px 0 0' }}>
                {t({
                  bn: 'একটি শব্দের একাধিক অর্থ থাকতে পারে — উপরে সব রেকর্ড করা অর্থ দেখানো হয়েছে। প্রসঙ্গ অনুযায়ী সঠিক অর্থটি বেছে নিন।',
                  en: 'A word can have several meanings — all recorded meanings are shown above. Pick the one that fits the context.',
                })}
              </p>
            </section>
          ) : (
            <p style={{ fontSize: 14, color: 'var(--muted)' }}>
              {t({
                bn: 'উপরে একটি শব্দ বা ছোট বাক্য লিখুন — প্রতিটি শব্দের সব রেকর্ড করা অর্থ দেখানো হবে।',
                en: 'Type a word or a short phrase above — every recorded meaning of each word will be shown.',
              })}
            </p>
          )}
        </>
      )}
    </PageShell>
  );
}
