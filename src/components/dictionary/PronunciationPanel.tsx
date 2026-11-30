// Eduvelto — pronunciation panel (Master Spec).
//
// IPA (only when the entry carries one), listen-and-repeat practice,
// and slow playback. Audio is the browser's GENERATED text-to-speech
// (Web Speech API) and is labelled as such on every play — no
// licensed audio exists yet, and nothing here is presented as
// expert-verified human pronunciation. UK/US labels appear only when
// the entry actually carries regional pronunciation data; the seed
// has none, so the panel says so instead of inventing variants.
//
// Listen-and-repeat is honest practice: the learner hears the word,
// repeats it aloud, and self-checks. The app does NOT grade the
// learner's voice (no microphone scoring exists).

import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { WorldDictionaryEntry } from '../../lib/dictionaryWorld';
import { speakGeneratedAudio } from './EntryCard';
import { dictButtonGhostStyle, dictButtonPrimaryStyle, dictCardStyle } from './dictionaryStyles';

export function PronunciationPanel({ entry }: { entry: WorldDictionaryEntry }) {
  const { t } = useLanguage();
  const [note, setNote] = useState('');
  const [repeated, setRepeated] = useState(0);

  function listen(rate: number): void {
    const ok = speakGeneratedAudio(entry.headword, { rate });
    setNote(
      ok
        ? t({
            bn: 'তৈরি করা অডিও — ব্রাউজারের টেক্সট-টু-স্পিচ; বিশেষজ্ঞের মানুষের উচ্চারণ নয়।',
            en: 'Generated audio — browser text-to-speech; not expert-verified human pronunciation.',
          })
        : t({
            bn: 'এই ডিভাইসে শোনার সুবিধা নেই।',
            en: 'Listening is not available on this device.',
          }),
    );
  }

  return (
    <section style={dictCardStyle}>
      <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>
        {entry.headword}
        {entry.ipa ? <span style={{ fontWeight: 400 }}> · {entry.ipa}</span> : null}
      </h2>
      {entry.ipa ? (
        <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 8px' }}>
          {t({
            bn: 'আইপিএ (IPA) উচ্চারণ চিহ্ন উপরে দেওয়া আছে। সিলেবল ও স্ট্রেসের তথ্য এই ভুক্তিতে নেই — থাকলে এখানে দেখানো হতো।',
            en: 'The IPA pronunciation is shown above. Syllable and stress data are not recorded for this entry — they would appear here if they were.',
          })}
        </p>
      ) : (
        <p style={{ fontSize: 15, lineHeight: 1.7, margin: '0 0 8px' }}>
          {t({
            bn: 'এই শব্দের IPA উচ্চারণ এখনো রেকর্ড করা হয়নি — আমরা অনুমান করে লিখি না।',
            en: 'No IPA pronunciation is recorded for this word yet — we do not guess one.',
          })}
        </p>
      )}
      <p style={{ fontSize: 14, lineHeight: 1.7, margin: '0 0 12px' }}>
        {t({
          bn: 'UK / US উচ্চারণের আলাদা অডিও এখনো নেই — শুধু ব্রাউজারের তৈরি করা কণ্ঠ উপলব্ধ।',
          en: 'No separate UK / US audio exists yet — only the browser’s generated voice is available.',
        })}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" style={dictButtonPrimaryStyle} onClick={() => listen(1)}>
          {t({ bn: '🔊 শুনুন', en: '🔊 Listen' })}
        </button>
        <button type="button" style={dictButtonGhostStyle} onClick={() => listen(0.55)}>
          {t({ bn: 'ধীরে শুনুন', en: 'Listen slowly' })}
        </button>
        <button
          type="button"
          style={dictButtonGhostStyle}
          onClick={() => {
            listen(0.8);
            setRepeated((n) => n + 1);
          }}
        >
          {t({ bn: 'শুনুন ও নিজে বলুন', en: 'Listen & repeat' })}
        </button>
      </div>
      {note ? <p style={{ fontSize: 13, color: 'var(--muted)', margin: '10px 0 0' }}>{note}</p> : null}
      {repeated > 0 ? (
        <p style={{ fontSize: 14, margin: '10px 0 0' }}>
          {t({
            bn: `আপনি ${repeated} বার অনুশীলন করেছেন — নিজে জোরে বলে শুনুন, মিলিয়ে নিন। অ্যাপ আপনার কণ্ঠের নম্বর দেয় না।`,
            en: `You practised ${repeated} time(s) — say it aloud yourself and compare. The app does not score your voice.`,
          })}
        </p>
      ) : null}
    </section>
  );
}
