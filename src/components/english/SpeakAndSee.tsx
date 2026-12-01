// Eduvelto — English Course: "speak and see" (Day 3, 1 Dec 2026).
//
// Browser Speech Recognition ONLY (window.SpeechRecognition /
// webkitSpeechRecognition). What the learner says is shown back as
// TEXT so they can compare it with the model sentence themselves.
// There is NO score, NO pronunciation grading, NO AI judgement —
// the component says so plainly. No audio is recorded or uploaded;
// recognition runs in the browser. When the browser does not
// support it, the component says so and offers typing instead.

import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';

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

interface SpeakAndSeeProps {
  /** The model sentence the learner is trying to say. */
  modelEn: string;
}

export default function SpeakAndSee({ modelEn }: SpeakAndSeeProps) {
  const { t } = useLanguage();
  const [heard, setHeard] = useState('');
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const supported = getRecognitionConstructor() !== null;

  function startListening(): void {
    const Ctor = getRecognitionConstructor();
    if (!Ctor) {
      setError(
        t({
          bn: 'এই ডিভাইস/ব্রাউজারে কথা শোনার সুবিধা নেই — নিচে লিখে অনুশীলন করুন।',
          en: 'Speech input is not available in this device/browser — practise by typing below.',
        }),
      );
      return;
    }
    setError('');
    setHeard('');
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      setHeard(transcript.trim());
    };
    rec.onerror = (event) => {
      setListening(false);
      setError(
        t({
          bn: `শোনা যায়নি (${event.error}) — আবার চেষ্টা করুন।`,
          en: `Could not hear (${event.error}) — try again.`,
        }),
      );
    };
    rec.onend = () => setListening(false);
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setError(
        t({
          bn: 'শোনা শুরু করা যায়নি — আবার চেষ্টা করুন।',
          en: 'Could not start listening — try again.',
        }),
      );
    }
  }

  return (
    <div className="ev-speak-see">
      <p className="ev-speak-see__model">
        <strong>{t({ bn: 'বলুন:', en: 'Say:' })}</strong> {modelEn}
      </p>
      {supported ? (
        <button
          type="button"
          className="ev-speak-see__btn"
          onClick={startListening}
          disabled={listening}
        >
          {listening
            ? t({ bn: 'শুনছি…', en: 'Listening…' })
            : t({ bn: 'মাইকে বলুন', en: 'Speak into the mic' })}
        </button>
      ) : (
        <p className="ev-speak-see__note">
          {t({
            bn: 'এই ব্রাউজারে মাইকে বলার সুবিধা নেই — বাক্যটি জোরে পড়ে অনুশীলন করুন।',
            en: 'This browser cannot listen — practise by reading the sentence aloud.',
          })}
        </p>
      )}
      {heard !== '' && (
        <p className="ev-speak-see__heard">
          <strong>{t({ bn: 'শোনা গেল:', en: 'Heard:' })}</strong> “{heard}”
        </p>
      )}
      {error !== '' && <p className="ev-speak-see__error">{error}</p>}
      <p className="ev-speak-see__honest">
        {t({
          bn: 'এটি ব্রাউজারের Speech Recognition — আপনার বলা কথা শুধু লেখা হিসেবে দেখানো হয়। কোনো নম্বর বা উচ্চারণের স্কোর দেওয়া হয় না; নিজে মিলিয়ে দেখুন।',
          en: 'This is the browser’s Speech Recognition — what you say is shown back as text only. No score or pronunciation grade is given; compare it yourself.',
        })}
      </p>
    </div>
  );
}
