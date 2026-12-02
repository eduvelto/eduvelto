// Eduvelto Speak — sound switch (2 Dec 2026, Duolingo-style sound batch).
//
// One 🔊/🔇 toggle for the whole course: correct/wrong chimes,
// lesson fanfare and the tap-to-hear audio all obey it. The choice
// is stored in localStorage (`eduvelto-speak-sound`, default ON)
// so it survives reloads. The toggle itself never makes a sound.

import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { isSpeakSoundOn, setSpeakSoundOn } from '../../lib/speakSound';

export default function SpeakSoundToggle() {
  const { lang } = useLanguage();
  const [on, setOn] = useState(() => isSpeakSoundOn());

  return (
    <button
      type="button"
      className="ev-speak-sound-toggle"
      aria-pressed={on}
      aria-label={
        on
          ? lang === 'bn'
            ? 'সাউন্ড বন্ধ করুন'
            : 'Turn sound off'
          : lang === 'bn'
            ? 'সাউন্ড চালু করুন'
            : 'Turn sound on'
      }
      title={
        on
          ? lang === 'bn'
            ? 'সাউন্ড চালু আছে — বন্ধ করতে চাপুন'
            : 'Sound is on — tap to turn it off'
          : lang === 'bn'
            ? 'সাউন্ড বন্ধ আছে — চালু করতে চাপুন'
            : 'Sound is off — tap to turn it on'
      }
      onClick={() => {
        const next = !on;
        setSpeakSoundOn(next);
        setOn(next);
      }}
    >
      <span aria-hidden="true">{on ? '🔊' : '🔇'}</span>
    </button>
  );
}
