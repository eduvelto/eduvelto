// Eduvelto — English Course: generated-audio listen button (Day 3, 1 Dec 2026).
//
// Browser text-to-speech (speechSynthesis). The audio is GENERATED
// by the device's speech engine — every section that uses this
// button labels it as generated audio. No recording, no server,
// no paid API.

import { useEffect, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';

interface ListenButtonProps {
  /** The English text to read aloud. */
  text: string;
  /** Playback rate (0.7 = slow). */
  rate?: number;
  /** Button label (Bangla shown first in the UI). */
  labelBn?: string;
  labelEn?: string;
}

export default function ListenButton({
  text,
  rate = 1,
  labelBn = 'শুনুন',
  labelEn = 'Listen',
}: ListenButtonProps) {
  const { t } = useLanguage();
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(
      typeof window !== 'undefined' && 'speechSynthesis' in window,
    );
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function play(): void {
    if (!supported) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(utterance);
  }

  function stop(): void {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }

  if (!supported) {
    return (
      <span className="ev-listen-btn ev-listen-btn--disabled">
        {t({ bn: 'এই ব্রাউজারে অডিও নেই', en: 'Audio not available in this browser' })}
      </span>
    );
  }

  return (
    <button
      type="button"
      className="ev-listen-btn"
      onClick={speaking ? stop : play}
      aria-label={speaking ? t({ bn: 'থামান', en: 'Stop' }) : t({ bn: labelBn, en: labelEn })}
    >
      {speaking
        ? t({ bn: 'থামান', en: 'Stop' })
        : t({ bn: labelBn, en: labelEn })}
    </button>
  );
}
