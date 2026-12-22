// Eduvelto — Voice Search tab (Master Spec, starter).
//
// Speaks into the browser's Speech Recognition (Web Speech API) when
// the device supports it, and searches the compact index with the
// heard words. When the device does NOT support speech recognition,
// the tab says so plainly and falls back to text search — it NEVER
// pretends to listen.
//
// NOTE: recognition accuracy depends on the device/browser; a heard
// word is searched, never silently corrected — fuzzy suggestions are
// offered as suggestions only.

import { useMemo, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import ThinGuideSection from '../../components/ThinGuideSection';
import { DICTIONARY_UTILITY_GUIDES } from '../../lib/thinLane5Guides';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { dictionaryWordPath } from '../../lib/dictionaryPaths';
import SEARCH_INDEX from '../../lib/dictionary/search-index.json';
import { searchDictionaryIndex, type SearchIndexEntry } from '../../lib/dictionarySearch';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import {
  dictButtonPrimaryStyle,
  dictCardStyle,
  dictInputStyle,
} from '../../components/dictionary/dictionaryStyles';

const INDEX = SEARCH_INDEX as unknown as readonly SearchIndexEntry[];

type RecognitionConstructor = new () => {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function getRecognitionConstructor(): RecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export default function DictionaryVoiceSearchPage() {
  const { lang, t } = useLanguage();
  const [heard, setHeard] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [textQuery, setTextQuery] = useState('');

  const supported = getRecognitionConstructor() !== null;
  const q = (heard || textQuery).trim();
  const results = useMemo(
    () => (q === '' ? [] : searchDictionaryIndex(q, INDEX, { limit: 8 })),
    [q],
  );

  function startListening(): void {
    const Ctor = getRecognitionConstructor();
    if (!Ctor) {
      setVoiceError(
        t({
          bn: 'এই ডিভাইস/ব্রাউজারে ভয়েস শোনার সুবিধা নেই — নিচে লিখে খুঁজুন।',
          en: 'Voice input is not available in this device/browser — search by typing below.',
        }),
      );
      return;
    }
    setVoiceError('');
    setHeard('');
    const rec = new Ctor();
    rec.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      setHeard(transcript.trim());
    };
    rec.onerror = (event) => {
      setListening(false);
      setVoiceError(
        t({
          bn: `ভয়েস শোনা যায়নি (${event.error}) — আবার চেষ্টা করুন বা লিখে খুঁজুন।`,
          en: `Voice input failed (${event.error}) — try again or search by typing.`,
        }),
      );
    };
    rec.onend = () => setListening(false);
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setVoiceError(
        t({ bn: 'ভয়েস শোনা শুরু করা যায়নি — লিখে খুঁজুন।', en: 'Voice input could not start — search by typing.' }),
      );
    }
  }

  return (
    <PageShell titleBn="ভয়েসে খুঁজুন" titleEn="Voice Search">
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: lang === 'bn' ? 'ভয়েসে খুঁজুন' : 'Voice Search' },
        ]}
      />
      <DictionaryTabs active="voice-search" />
      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>{t({ bn: 'ভয়েসে খুঁজলে ভালো ফল পাওয়ার উপায়', en: 'Getting a good result from voice search' })}</h2>
        <p style={{ fontSize: 15, lineHeight: 1.8, margin: 0 }}>
          {t({
            bn: 'শব্দটির বানান না জানলে বা টাইপ করতে অসুবিধা হলে ভয়েসে খোঁজা কাজে লাগে। মাইক বোতাম চেপে শব্দটি ধীরে ও স্পষ্ট করে বলুন, আশেপাশে শব্দ কম থাকলে ফল ভালো হয়। একই রকম শোনায় এমন শব্দে ভুল ফল আসতে পারে — তখন প্রস্তাবিত শব্দগুলোর মধ্যে সঠিকটি বেছে নিন, অথবা শব্দটির প্রথম কয়েকটি অক্ষর টাইপ করে খুঁজুন। উচ্চারণ অনুশীলনের জন্যও এটি ব্যবহার করা যায়: নিজে বলে দেখুন অভিধান আপনার বলা শব্দটিই ধরতে পারছে কি না। ডিভাইসে ভয়েস সুবিধা না থাকলে লিখে খোঁজার পথ সবসময় খোলা আছে।',
            en: 'Voice search helps when you do not know a spelling or find typing difficult. Press the microphone button and say the word slowly and clearly; a quieter room gives a better result. Words that sound alike can return the wrong entry — then pick the right one from the suggestions, or type the first few letters instead. You can also use it to practise pronunciation: say a word and see whether the dictionary hears the word you meant. If your device has no voice support, searching by typing is always available.',
          })}
        </p>
      </section>
      <section style={dictCardStyle}>
        {!supported ? (
          <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 12px' }}>
            {t({
              bn: 'এই ডিভাইস/ব্রাউজারে ভয়েস শোনার সুবিধা নেই — তাই ভয়েস খোঁজ এখানে চালু নয়। নিচে লিখে খুঁজুন; ভয়েস সুবিধা আছে এমন ডিভাইসে এই ট্যাবেই বললে খোঁজা যাবে।',
              en: 'Voice input is not available in this device/browser, so voice search is not active here. Search by typing below; on a device with voice support, this same tab listens and searches.',
            })}
          </p>
        ) : (
          <>
            <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 12px' }}>
              {t({
                bn: 'মাইক বোতাম চেপে শব্দটি বলুন — শোনা শব্দ দিয়ে অভিধানে খোঁজা হবে।',
                en: 'Tap the mic button and say the word — the dictionary will be searched with what was heard.',
              })}
            </p>
            <button type="button" style={dictButtonPrimaryStyle} onClick={startListening} disabled={listening}>
              {listening
                ? t({ bn: '🎙️ শুনছি… বলুন', en: '🎙️ Listening… speak now' })
                : t({ bn: '🎙️ মাইকে বলুন', en: '🎙️ Speak into the mic' })}
            </button>
            {heard ? (
              <p style={{ fontSize: 15, margin: '12px 0 0' }}>
                {t({ bn: 'শোনা গেছে: ', en: 'Heard: ' })}
                <strong>{heard}</strong>
              </p>
            ) : null}
            {voiceError ? <p style={{ fontSize: 14, color: '#8B1A1A', margin: '10px 0 0' }}>{voiceError}</p> : null}
          </>
        )}
        <label htmlFor="voice-text-fallback" style={{ display: 'block', fontSize: 14, fontWeight: 700, margin: '16px 0 6px' }}>
          {t({ bn: 'অথবা লিখে খুঁজুন', en: 'Or search by typing' })}
        </label>
        <input
          id="voice-text-fallback"
          style={dictInputStyle}
          type="search"
          value={textQuery}
          onChange={(e) => setTextQuery(e.target.value)}
          placeholder={t({ bn: 'যেমন: book', en: 'e.g. book' })}
          autoComplete="off"
        />
        {q !== '' && results.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {results.map(({ entry }) => (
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
        ) : null}
        {q !== '' && results.length === 0 ? (
          <p style={{ fontSize: 15, marginTop: 12 }}>
            {t({
              bn: `“${q}” তালিকায় পাওয়া যায়নি। ভয়েস শোনায় ভুল হতে পারে — বানান দেখে আবার বলুন বা লিখুন।`,
              en: `“${q}” was not found in the list. Voice hearing can mis-hear — check the spelling and try again by voice or typing.`,
            })}
          </p>
        ) : null}
      </section>
    <ThinGuideSection guide={DICTIONARY_UTILITY_GUIDES['voice-search']} />
    </PageShell>
  );
}
