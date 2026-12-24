// Eduvelto — English Course: generated-audio listen button (Day 3, 1 Dec 2026).
//
// Browser text-to-speech (speechSynthesis). The audio is GENERATED
// by the device's speech engine — every section that uses this
// button labels it as generated audio. No recording, no server,
// no paid API.
//
// Voice rule (2 Dec 2026): the button must NEVER be a dead tap.
// speechSynthesis with only utterance.lang set can run silently on
// Android Chrome when the phone has no English voice installed —
// the button flips to "Stop" but the learner hears nothing. So the
// button picks an EXPLICIT English voice (en-US preferred, any en-*
// as fallback), watches voiceschanged because voices load async on
// mobile, and when the device has no English voice at all it shows
// a plain message (how to install one) plus the written sentence,
// instead of a button that does nothing.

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
  /** 'icon' renders a small speaker button (tap-to-hear on words,
      tiles and options); 'default' is the full labelled button. */
  variant?: 'default' | 'icon';
}

/** Prefer a US English voice, fall back to any English voice. */
export function pickEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const us = voices.find((v) => v.lang.toLowerCase() === 'en-us');
  if (us) return us;
  return voices.find((v) => v.lang.toLowerCase().startsWith('en')) ?? null;
}

/**
 * Speak one English sentence with the explicit-voice rule (shared
 * by ListenButton and by tap-to-hear spots that have no button of
 * their own — word tiles, matching words). Returns false when
 * nothing can play (no speechSynthesis, or no English voice on
 * this device) — callers must not pretend it played. `onDone`
 * fires on end or error so callers can reset their UI.
 */
export function speakEnglish(
  text: string,
  rate = 1,
  onDone?: () => void,
): boolean {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    const synth = window.speechSynthesis;
    const voice = pickEnglishVoice(synth.getVoices());
    if (!voice) return false;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.voice = voice;
    utterance.rate = rate;
    utterance.onend = () => onDone?.();
    utterance.onerror = () => onDone?.();
    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export default function ListenButton({
  text,
  rate = 1,
  labelBn = 'শুনুন',
  labelEn = 'Listen',
  variant = 'default',
}: ListenButtonProps) {
  const { t } = useLanguage();
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  // English voice on this device: undefined = not determined yet
  // (voices load async on mobile), null = determined, none available.
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null | undefined>(undefined);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    setSupported(true);
    const synth = window.speechSynthesis;
    const refresh = (): void => {
      const voices = synth.getVoices();
      if (voices.length === 0) return; // not loaded yet — wait for voiceschanged
      setVoice(pickEnglishVoice(voices));
    };
    refresh();
    synth.addEventListener('voiceschanged', refresh);
    // Safety net: if voiceschanged never fires, resolve once with
    // whatever is available so the button never stays in limbo.
    const timer = window.setTimeout(() => {
      setVoice((v) => (v === undefined ? pickEnglishVoice(synth.getVoices()) : v));
    }, 2000);
    return () => {
      synth.removeEventListener('voiceschanged', refresh);
      window.clearTimeout(timer);
      synth.cancel();
    };
  }, []);

  function play(): void {
    if (!supported) return;
    // Resolve the voice fresh at tap time — voices may have loaded since mount.
    const fresh = pickEnglishVoice(window.speechSynthesis.getVoices());
    if (!fresh) {
      // No English voice on this device: do NOT speak silently. Show the
      // no-voice message instead of a dead button.
      setVoice(null);
      return;
    }
    setVoice(fresh);
    // speakEnglish can still refuse (voice vanished between the check
    // and the call): never flip to "Stop" for audio that never played.
    if (speakEnglish(text, rate, () => setSpeaking(false))) {
      setSpeaking(true);
    } else {
      setVoice(null);
    }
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

  if (voice === null) {
    if (variant === 'icon') {
      // Compact variant: a disabled speaker (never a dead tap) —
      // the full no-voice message lives on the lesson's Listen
      // exercises, which always use the default variant.
      return (
        <span
          className="ev-listen-btn ev-listen-btn--icon"
          role="img"
          aria-disabled="true"
          aria-label={t({ bn: 'এই ফোনে ইংরেজি ভয়েস নেই', en: 'No English voice on this phone' })}
          title={t({ bn: 'এই ফোনে ইংরেজি ভয়েস নেই', en: 'No English voice on this phone' })}
        >
          🔇
        </span>
      );
    }
    return (
      <div className="ev-listen-no-voice">
        <p>
          {t({
            bn: 'এই ফোনে ইংরেজি ভয়েস ইনস্টল নেই, তাই অডিও শোনা যাচ্ছে না। Android-এ ইংরেজি ভয়েস যোগ করতে: Settings → Language / Text-to-speech → ইংরেজি ভয়েস ইনস্টল করুন।',
            en: 'This phone has no English voice installed, so no audio can play. To add one on Android: Settings → Language / Text-to-speech → install an English voice.',
          })}
        </p>
        <p>
          <strong>{t({ bn: 'বাক্য:', en: 'Sentence:' })}</strong> {text}
        </p>
      </div>
    );
  }

  if (variant === 'icon') {
    return (
      <button
        type="button"
        className="ev-listen-btn ev-listen-btn--icon"
        onClick={speaking ? stop : play}
        aria-label={speaking ? t({ bn: 'থামান', en: 'Stop' }) : t({ bn: labelBn, en: labelEn })}
        title={t({ bn: labelBn, en: labelEn })}
      >
        {speaking ? '⏸' : '🔊'}
      </button>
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
