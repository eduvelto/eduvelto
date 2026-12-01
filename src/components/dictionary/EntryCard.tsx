// Eduvelto — World Dictionary entry card (Master Spec).
//
// Renders ONE WorldDictionaryEntry. Rules:
// - Only fields the entry actually carries are shown — an absent
//   field is omitted, never invented.
// - Simple / advanced switch: simple shows the first meaning + Bangla
//   only; advanced shows every meaning, examples, notes and sources.
// - Large-text option for children / senior-friendly reading.
// - Listen uses the browser's text-to-speech (Web Speech API) and is
//   LABELLED as generated audio — never presented as expert-verified
//   human pronunciation. No licensed audio exists yet.
// - "Save" stores the word in My Vocabulary (local store; sync when
//   signed in — see DictionaryVocabularyPage).

import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { dictionaryPosLabel } from '../../lib/dictionaryPaths';
import type { WorldDictionaryEntry } from '../../lib/dictionaryWorld';
import { DICTIONARY_BRAND } from '../../lib/dictionaryWorld';
import { bnExampleRecordFor } from '../../lib/dictionaryBnExamples';
import { wordFamilyRecordFor } from '../../lib/dictionaryWordFamily';
import { UnreviewedCaveat, VerificationBadge } from './VerificationBadge';
import { dictButtonGhostStyle, dictButtonPrimaryStyle, dictCardStyle } from './dictionaryStyles';
import { loadLocalVocabStore, saveLocalVocabStore, saveVocabWord } from '../../lib/dictionaryVocab';

export function speakGeneratedAudio(
  text: string,
  opts: { rate?: number; lang?: string } = {},
): boolean {
  if (typeof window === 'undefined' || !window.speechSynthesis) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = opts.lang ?? 'en-US';
  utterance.rate = opts.rate ?? 1;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function EntryCard({ entry }: { entry: WorldDictionaryEntry }) {
  const { lang, t } = useLanguage();
  const [simple, setSimple] = useState(true);
  const [largeText, setLargeText] = useState(false);
  const [saved, setSaved] = useState(() => {
    try {
      return Boolean(loadLocalVocabStore().cards[entry.headword]);
    } catch {
      return false;
    }
  });
  const [listenNote, setListenNote] = useState('');

  const baseFont = largeText ? 18 : 16;
  const meanings = simple ? entry.meanings.slice(0, 1) : entry.meanings;
  // Step 3 (1 Dec 2026): Bangla example translation, ONLY for the 100
  // verified words — AI-authored, labelled as not verified.
  const bnExample = bnExampleRecordFor(entry.headword);
  // Step 4 (1 Dec 2026): verified word-family forms, ONLY for the
  // 26 verified words that have them — two sources agreeing.
  const familyRecord = wordFamilyRecordFor(entry.headword);

  function listen(rate: number): void {
    const ok = speakGeneratedAudio(entry.headword, { rate });
    setListenNote(
      ok
        ? t({
            bn: 'তৈরি করা অডিও চলছে — ব্রাউজারের টেক্সট-টু-স্পিচ; বিশেষজ্ঞের মানুষের উচ্চারণ নয়।',
            en: 'Generated audio playing — browser text-to-speech; not expert-verified human pronunciation.',
          })
        : t({
            bn: 'এই ডিভাইসে শোনার সুবিধা নেই।',
            en: 'Listening is not available on this device.',
          }),
    );
  }

  function save(): void {
    const next = saveVocabWord(loadLocalVocabStore(), entry.headword);
    saveLocalVocabStore(next);
    setSaved(true);
  }

  return (
    <article style={dictCardStyle}>
      <p style={{ margin: '0 0 6px', display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <strong style={{ fontSize: largeText ? 28 : 24 }}>{entry.headword}</strong>
        <VerificationBadge status={entry.verification} />
      </p>
      <p style={{ fontSize: 15, color: 'var(--muted)', margin: '0 0 10px' }}>
        {entry.partOfSpeech ? `${dictionaryPosLabel(entry.partOfSpeech, lang)} · ` : ''}
        {entry.ipa ? <span>{entry.ipa}</span> : null}
        {entry.syllables && entry.syllables.length > 0 ? (
          <span>{` · ${entry.syllables.join(' · ')}`}</span>
        ) : null}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <button type="button" style={dictButtonPrimaryStyle} onClick={() => listen(1)}>
          {t({ bn: '🔊 শুনুন', en: '🔊 Listen' })}
        </button>
        <button type="button" style={dictButtonGhostStyle} onClick={() => listen(0.6)}>
          {t({ bn: 'ধীরে শুনুন', en: 'Listen slowly' })}
        </button>
        <button
          type="button"
          style={dictButtonGhostStyle}
          onClick={() => setSimple((v) => !v)}
          aria-pressed={!simple}
        >
          {simple
            ? t({ bn: 'বিস্তারিত দেখুন', en: 'Show detailed' })
            : t({ bn: 'সহজ দেখুন', en: 'Show simple' })}
        </button>
        <button
          type="button"
          style={dictButtonGhostStyle}
          onClick={() => setLargeText((v) => !v)}
          aria-pressed={largeText}
        >
          {t({ bn: 'বড় অক্ষর', en: 'Large text' })}
        </button>
        <button type="button" style={dictButtonGhostStyle} onClick={save} disabled={saved}>
          {saved
            ? t({ bn: '✓ সংরক্ষিত', en: '✓ Saved' })
            : t({ bn: '+ শব্দভাণ্ডারে রাখুন', en: '+ Save to vocabulary' })}
        </button>
      </div>
      {listenNote ? (
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 10px' }}>{listenNote}</p>
      ) : null}
      <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 12px' }}>
        {t({
          bn: 'অডিওটি ব্রাউজারের তৈরি করা কণ্ঠ — মানুষের যাচাই করা উচ্চারণ নয়।',
          en: 'Audio is a generated browser voice — not human-verified pronunciation.',
        })}
      </p>

      {meanings.map((meaning) => (
        <section key={meaning.n} style={{ marginBottom: 12 }}>
          <p style={{ fontSize: baseFont, lineHeight: 1.7, margin: '6px 0' }}>
            <strong>{meaning.n}. </strong>
            {meaning.def}
          </p>
          {meaning.bn ? (
            <p style={{ fontSize: baseFont, lineHeight: 1.7, margin: '6px 0' }}>
              <strong>{lang === 'bn' ? 'বাংলা অর্থ: ' : 'Bangla meaning: '}</strong>
              {meaning.bn}
            </p>
          ) : null}
          {meaning.examples?.map((ex, i) => (
            <Fragment key={i}>
              <p style={{ fontSize: baseFont, lineHeight: 1.7, margin: '6px 0' }}>
                <em>{ex}</em>
              </p>
              {bnExample && bnExample.ex === ex ? (
                <p style={{ fontSize: baseFont, lineHeight: 1.7, margin: '6px 0' }}>
                  {bnExample.bn}{' '}
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {t({
                      bn: 'অনুবাদ — মানুষের যাচাই চলছে',
                      en: 'Translation — human verification in progress',
                    })}
                  </span>
                </p>
              ) : null}
            </Fragment>
          ))}
          {meaning.register ? (
            <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0' }}>
              {t({ bn: 'ধরন: ', en: 'Register: ' })}
              {meaning.register}
            </p>
          ) : null}
        </section>
      ))}

      {!simple && entry.realLifeUsage ? (
        <p style={{ fontSize: baseFont, lineHeight: 1.7 }}>
          <strong>{t({ bn: 'বাস্তব ব্যবহার: ', en: 'Real-life usage: ' })}</strong>
          {entry.realLifeUsage}
        </p>
      ) : null}
      {!simple && entry.synonyms && entry.synonyms.length > 0 ? (
        <p style={{ fontSize: baseFont, lineHeight: 1.7 }}>
          <strong>{t({ bn: 'সমার্থক শব্দ: ', en: 'Synonyms: ' })}</strong>
          {entry.synonyms.join(', ')}
        </p>
      ) : null}
      {!simple && entry.antonyms && entry.antonyms.length > 0 ? (
        <p style={{ fontSize: baseFont, lineHeight: 1.7 }}>
          <strong>{t({ bn: 'বিপরীত শব্দ: ', en: 'Antonyms: ' })}</strong>
          {entry.antonyms.join(', ')}
        </p>
      ) : null}
      {!simple && familyRecord && familyRecord.forms.length > 0 ? (
        <p style={{ fontSize: baseFont, lineHeight: 1.7 }}>
          <strong>{t({ bn: 'শব্দ-পরিবার: ', en: 'Word family: ' })}</strong>
          {familyRecord.forms.join(', ')}
        </p>
      ) : null}
      {!simple && entry.etymology ? (
        <p style={{ fontSize: baseFont, lineHeight: 1.7 }}>
          <strong>{t({ bn: 'শব্দের উৎস: ', en: 'Word origin: ' })}</strong>
          {entry.etymology}
        </p>
      ) : null}
      {!simple && entry.usageNotes ? (
        <p style={{ fontSize: baseFont, lineHeight: 1.7 }}>
          <strong>{t({ bn: 'ব্যবহারের নোট: ', en: 'Usage notes: ' })}</strong>
          {entry.usageNotes}
        </p>
      ) : null}

      {!simple && entry.sources.length > 0 ? (
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '14px 0 0', lineHeight: 1.6 }}>
          <strong>{t({ bn: 'উৎস: ', en: 'Source: ' })}</strong>
          {entry.sources
            .map((s) => `${s.name}${s.attribution ? ` — ${s.attribution}` : ''}`)
            .join(' · ')}
          {entry.verifiedAt
            ? ` (${t({ bn: 'যাচাই: ', en: 'verified: ' })}${entry.verifiedAt})`
            : ''}
        </p>
      ) : null}
      {entry.verification === 'unreviewed' ? <UnreviewedCaveat /> : null}
      <p style={{ fontSize: 14, marginTop: 14 }}>
        <Link to={langUrl(`/dictionary/${entry.slug}`, lang)}>
          {t({ bn: 'শব্দের নিজের পাতা →', en: 'Open the word page →' })}
        </Link>
      </p>
      <p style={{ fontSize: 12, color: DICTIONARY_BRAND.green, margin: '6px 0 0' }}>
        {t({
          bn: 'Eduvelto World Dictionary — গভীর সবুজ ও সোনালি',
          en: 'Eduvelto World Dictionary',
        })}
      </p>
    </article>
  );
}
