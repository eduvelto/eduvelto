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
import ThinGuideSection from '../../components/ThinGuideSection';
import { DICTIONARY_UTILITY_GUIDES } from '../../lib/thinLane5Guides';
import { Link } from '../../components/LangLink';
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
                <div key={`${w.word}-${i}`} style={{ margin: '10px 0' }}>
                  <p style={{ fontSize: 16, lineHeight: 1.7, margin: 0 }}>
                    <strong>{w.word}</strong>
                    {w.ipa ? <span style={{ color: 'var(--muted)' }}>{` /${w.ipa.replace(/^\/|\/$/g, '')}/`}</span> : null}
                    {' → '}
                    {w.found ? w.translations.join('; ') : t({ bn: '(অনুবাদ পাওয়া যায়নি)', en: '(no translation found)' })}
                    {w.slug ? (
                      <>
                        {' · '}
                        <Link to={`/dictionary/${w.slug}`} style={{ color: 'var(--teal-text)', fontWeight: 700 }}>
                          {t({ bn: 'শব্দের পাতা', en: 'Word page' })}
                        </Link>
                      </>
                    ) : null}
                  </p>
                  {w.example ? (
                    <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--muted)', margin: '2px 0 0' }}>
                      {t({ bn: 'উদাহরণ: ', en: 'Example: ' })}
                      {w.example}
                    </p>
                  ) : null}
                </div>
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

      <section style={{ ...dictCardStyle, marginTop: 20 }}>
        <h2 style={{ fontSize: 18, margin: '0 0 10px' }}>
          {t({ bn: 'উদাহরণ বাক্য ও উচ্চারণ', en: 'Example sentences and pronunciation' })}
        </h2>
        <ul style={{ margin: 0, paddingLeft: 20, fontSize: 15, lineHeight: 1.8 }}>
          <li>Good morning (গুড মর্নিং) — শুভ সকাল।</li>
          <li>How are you? (হাউ আর ইউ?) — আপনি কেমন আছেন?</li>
          <li>Thank you very much (থ্যাংক ইউ ভেরি মাচ) — আপনাকে অনেক ধন্যবাদ।</li>
          <li>Where is the station? (হোয়্যার ইজ দা স্টেশন?) — স্টেশনটি কোথায়?</li>
          <li>I want to learn English (আই ওয়ান্ট টু লার্ন ইংলিশ) — আমি ইংরেজি শিখতে চাই।</li>
        </ul>
        <p style={{ fontSize: 15, lineHeight: 1.75, margin: '12px 0 0' }}>
          {t({
            bn: 'পুরো বাক্য অনুবাদের জন্য ',
            en: 'For full-sentence translation, use the ',
          })}
          <Link to="/tools/translate" style={{ color: 'var(--teal-text)', fontWeight: 700 }}>
            {t({ bn: 'ইংরেজি থেকে বাংলা অনুবাদক টুল', en: 'English to Bangla Translator tool' })}
          </Link>
          {t({
            bn: ' ব্যবহার করুন। শব্দের উচ্চারণ অনুশীলনের জন্য দেখুন ',
            en: '. To practise pronunciation, see the ',
          })}
          <Link to="/dictionary/pronunciation" style={{ color: 'var(--teal-text)', fontWeight: 700 }}>
            {t({ bn: 'উচ্চারণ পাতা', en: 'Pronunciation page' })}
          </Link>
          {t({ bn: '।', en: '.' })}
        </p>
        <h2 style={{ fontSize: 18, margin: '20px 0 10px' }}>
          {t({ bn: 'সাধারণ প্রশ্ন', en: 'Common questions' })}
        </h2>
        <h3 style={{ fontSize: 16, margin: '0 0 4px' }}>
          {t({ bn: 'এই অনুবাদক কীভাবে কাজ করে?', en: 'How does this translator work?' })}
        </h3>
        <p style={{ fontSize: 15, lineHeight: 1.75, margin: '0 0 14px' }}>
          {t({
            bn: 'এটি Eduvelto অভিধানের রেকর্ড করা অর্থ থেকে শব্দ ধরে ধরে অনুবাদ করে — প্রতিটি শব্দের সব রেকর্ড করা বাংলা অর্থ, IPA উচ্চারণ (থাকলে) ও উদাহরণ বাক্য দেখানো হয়। তালিকায় না থাকা শব্দ অনুমান করে অনুবাদ করা হয় না; সেগুলো আলাদা করে জানানো হয়।',
            en: 'It translates word by word from the recorded meanings in the Eduvelto dictionary — every recorded Bangla meaning of each word is shown, with IPA pronunciation (where recorded) and an example sentence. Words that are not in the list are never guessed; they are listed separately.',
          })}
        </p>
        <h3 style={{ fontSize: 16, margin: '0 0 4px' }}>
          {t({ bn: 'বাক্য অনুবাদ আর শব্দ অনুবাদের পার্থক্য কী?', en: 'What is the difference between sentence and word translation?' })}
        </h3>
        <p style={{ fontSize: 15, lineHeight: 1.75, margin: 0 }}>
          {t({
            bn: 'শব্দ অনুবাদে প্রতিটি শব্দের অর্থ আলাদা করে পাওয়া যায় — শেখার জন্য ভালো। পুরো বাক্যের স্বাভাবিক অনুবাদের জন্য উপরের অনুবাদক টুলটি ব্যবহার করুন, কারণ বাক্যে শব্দের অর্থ প্রসঙ্গ অনুযায়ী বদলায়।',
            en: 'Word translation shows the meaning of each word separately — good for learning. For a natural translation of a whole sentence, use the translator tool linked above, because a word’s meaning changes with context.',
          })}
        </p>
      </section>
    <ThinGuideSection guide={DICTIONARY_UTILITY_GUIDES['translator']} />
    </PageShell>
  );
}
