// Eduvelto — English Course: "speak and see" (Day 3, 1 Dec 2026).
//
// Browser Speech Recognition ONLY (window.SpeechRecognition /
// webkitSpeechRecognition). What the learner says is shown back as
// TEXT so they can compare it with the model sentence themselves.
// There is NO score, NO pronunciation grading, NO AI judgement —
// the component says so plainly. Recognition is the browser's own
// service (it may use the network) — public copy must never claim
// otherwise. When the browser does not
// support it, the component says so and offers typing instead.
//
// Dead-end rule (2 Dec 2026): a tap must never end in silence.
// When recognition ends with NO transcript and NO error, the screen
// now says plainly that nothing was heard, instead of showing
// nothing new. Mic-permission errors say plainly to allow the mic
// in the browser — no raw error codes shown to the learner.

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import ListenButton from './ListenButton';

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

export default function SpeakAndSee({ modelEn }: { modelEn: string }) {
  const { t } = useLanguage();
  const [heard, setHeard] = useState('');
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const supported = getRecognitionConstructor() !== null;
  // Refs so onend (which fires after onerror too) can tell whether this
  // attempt produced a transcript or an error.
  const gotResultRef = useRef(false);
  const gotErrorRef = useRef(false);
  const recRef = useRef<{ stop: () => void } | null>(null);
  // True when the learner tapped Stop: onend must not then scold them
  // with "nothing heard" for a stop they chose.
  const stoppedByUserRef = useRef(false);

  // Leaving the lesson must release the mic — recognition must not keep
  // listening (or set state) after this component is gone.
  useEffect(() => () => {
    stoppedByUserRef.current = true;
    try { recRef.current?.stop(); } catch { /* already stopped */ }
  }, []);

  function stopListening(): void {
    stoppedByUserRef.current = true;
    try { recRef.current?.stop(); } catch { /* already stopped */ }
    setListening(false);
  }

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
    gotResultRef.current = false;
    gotErrorRef.current = false;
    stoppedByUserRef.current = false;
    const rec = new Ctor();
    recRef.current = rec;
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      if (transcript.trim() !== '') {
        gotResultRef.current = true;
        setHeard(transcript.trim());
      }
    };
    rec.onerror = (event) => {
      setListening(false);
      // 'aborted' is a routine stop (user Stop / browser teardown), not a
      // failure to report; onend decides the nothing-heard message.
      if (event.error === 'aborted') return;
      gotErrorRef.current = true;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setError(
          t({
            bn: 'মাইক ব্যবহারের অনুমতি দেওয়া হয়নি — ব্রাউজারে মাইকের অনুমতি দিন, তারপর আবার চেষ্টা করুন।',
            en: 'Microphone access was not allowed — allow the mic in your browser, then try again.',
          }),
        );
      } else if (event.error === 'no-speech') {
        setError(
          t({
            bn: 'কিছু শোনা যায়নি — আবার চেষ্টা করুন।',
            en: 'Nothing heard — try again.',
          }),
        );
      } else if (event.error === 'audio-capture') {
        setError(
          t({
            bn: 'মাইক পাওয়া যায়নি — মাইক আছে এমন ডিভাইসে চেষ্টা করুন, অথবা বাক্যটি জোরে পড়ে অনুশীলন করুন।',
            en: 'No microphone was found — try a device with a mic, or practise by reading the sentence aloud.',
          }),
        );
      } else if (event.error === 'network') {
        setError(
          t({
            bn: 'কণ্ঠ শনাক্তকরণের সার্ভিসে যোগাযোগ হয়নি — ইন্টারনেট দেখে আবার চেষ্টা করুন।',
            en: 'The speech recognition service could not be reached — check the connection and try again.',
          }),
        );
      } else {
        setError(
          t({
            bn: 'শোনা যায়নি — আবার চেষ্টা করুন।',
            en: 'Could not hear — try again.',
          }),
        );
      }
    };
    rec.onend = () => {
      setListening(false);
      // Silent dead end: recognition stopped with no transcript and no
      // error — say so plainly instead of showing nothing new.
      if (!gotResultRef.current && !gotErrorRef.current && !stoppedByUserRef.current) {
        setError(
          t({
            bn: 'কিছু শোনা যায়নি — আবার চেষ্টা করুন।',
            en: 'Nothing heard — try again.',
          }),
        );
      }
    };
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
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <ListenButton text={modelEn} labelBn="মডেল বাক্য শুনুন" labelEn="Hear the model sentence" />
        <ListenButton text={modelEn} rate={0.7} labelBn="ধীরে শুনুন" labelEn="Hear it slowly" />
      </div>
      {supported ? (
        <button
          type="button"
          className="ev-speak-see__btn"
          onClick={listening ? stopListening : startListening}
          aria-live="polite"
        >
          {listening
            ? t({ bn: 'শুনছি… থামাতে চাপুন', en: 'Listening… tap to stop' })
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
        <p className="ev-speak-see__heard" aria-live="polite">
          <strong>{t({ bn: 'শোনা গেল:', en: 'Heard:' })}</strong> “{heard}”
        </p>
      )}
      {error !== '' && <p className="ev-speak-see__error" role="alert">{error}</p>}
      <p className="ev-speak-see__honest">
        {t({
          bn: 'এটি ব্রাউজারের Speech Recognition — আপনার বলা কথা শুধু লেখা হিসেবে দেখানো হয়। কোনো নম্বর বা উচ্চারণের স্কোর দেওয়া হয় না; নিজে মিলিয়ে দেখুন।',
          en: 'This is the browser’s Speech Recognition — what you say is shown back as text only. No score or pronunciation grade is given; compare it yourself.',
        })}
      </p>
    </div>
  );
}
