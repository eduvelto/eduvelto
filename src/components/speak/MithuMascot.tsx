// Eduvelto Speak — Mithu the parrot (1 Dec 2026).
//
// Eduvelto's OWN mascot for the game course: a friendly green
// parrot — parrots talk, so the bird fits a speaking course. Drawn
// as inline SVG in the brand colours (deep green + gold on warm
// cream). It is NOT any other app's owl or character: original
// name, original drawing, original design. Three moods: happy
// (default), thinking, cheering.

import { useLanguage } from '../../i18n/LanguageContext';

export type MithuMood = 'happy' | 'thinking' | 'cheering';

/** Mithu accessories — bought with earned gems only (see SPEAK_ACCESSORIES). */
export type MithuAccessory = 'star-badge' | 'gold-scarf' | 'headphones' | 'grad-cap';

export default function MithuMascot({
  mood = 'happy',
  size = 120,
  label,
  accessory = null,
}: {
  mood?: MithuMood;
  size?: number;
  label?: string;
  accessory?: MithuAccessory | string | null;
}) {
  const { lang } = useLanguage();
  const beakOpen = mood === 'cheering';
  const eyeLook = mood === 'thinking' ? '2' : '0';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={label ?? (lang === 'bn' ? 'মিঠু — Eduvelto-র তোতা বন্ধু' : 'Mithu — Eduvelto’s parrot friend')}
      style={{ display: 'block' }}
    >
      {/* tail feathers */}
      <path d="M28 78 L14 104 L30 100 L36 112 L44 88 Z" fill="#0a3d2c" />
      <path d="M34 84 L26 106 L38 100 Z" fill="#14603f" />
      {/* body */}
      <ellipse cx="60" cy="78" rx="34" ry="30" fill="#0f5132" />
      <ellipse cx="60" cy="86" rx="22" ry="18" fill="#f4f1e9" opacity="0.92" />
      {/* wing */}
      <path d="M34 70 Q22 84 34 98 Q46 90 44 74 Z" fill="#0a3d2c" />
      {/* crest */}
      <path d="M52 26 L48 12 L58 22 L62 8 L68 22 L76 12 L72 28 Z" fill="#d9a441" />
      {/* head */}
      <circle cx="60" cy="46" r="26" fill="#14603f" />
      {/* cheek */}
      <circle cx="44" cy="54" r="6" fill="#d9a441" opacity="0.55" />
      {/* eye */}
      <circle cx="52" cy="42" r="7" fill="#ffffff" />
      <circle cx={52 + Number(eyeLook)} cy="43" r="3.5" fill="#142b3b" />
      <circle cx="70" cy="42" r="7" fill="#ffffff" />
      <circle cx={70 + Number(eyeLook)} cy="43" r="3.5" fill="#142b3b" />
      {/* beak */}
      {beakOpen ? (
        <>
          <path d="M58 52 L74 52 L66 60 Z" fill="#d9a441" />
          <path d="M60 61 L72 61 L66 70 Z" fill="#8a6100" />
        </>
      ) : (
        <path d="M58 52 L76 52 L66 63 Z" fill="#d9a441" />
      )}
      {/* feet */}
      <path d="M50 106 L50 112 M56 106 L56 112" stroke="#d9a441" strokeWidth="3" strokeLinecap="round" />
      <path d="M66 106 L66 112 M72 106 L72 112" stroke="#d9a441" strokeWidth="3" strokeLinecap="round" />
      {mood === 'cheering' ? (
        <>
          <path d="M14 22 L18 28 L24 20" stroke="#d9a441" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M96 18 L100 24 L106 16" stroke="#d9a441" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : null}
      {/* accessories (earned with gems — see the shop) */}
      {accessory === 'grad-cap' ? (
        <g>
          <polygon points="36,26 60,12 84,26 60,36" fill="#142b3b" />
          <path d="M84 26 L88 42" stroke="#d9a441" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="88" cy="44" r="2.5" fill="#d9a441" />
        </g>
      ) : null}
      {accessory === 'headphones' ? (
        <g>
          <path d="M34 48 Q60 6 86 48" stroke="#142b3b" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="33" cy="50" r="8" fill="#142b3b" />
          <circle cx="87" cy="50" r="8" fill="#142b3b" />
          <circle cx="33" cy="50" r="3.5" fill="#d9a441" />
          <circle cx="87" cy="50" r="3.5" fill="#d9a441" />
        </g>
      ) : null}
      {accessory === 'gold-scarf' ? (
        <g>
          <rect x="32" y="66" width="56" height="10" rx="5" fill="#d9a441" />
          <path d="M44 74 L40 92 L48 92 L50 76 Z" fill="#b98a2e" />
          <path d="M58 74 L62 90 L70 88 L64 74 Z" fill="#b98a2e" />
        </g>
      ) : null}
      {accessory === 'star-badge' ? (
        <polygon
          points="60,76 62.5,83 70,83.5 64,88 66,95 60,91 54,95 56,88 50,83.5 57.5,83"
          fill="#d9a441"
          stroke="#8a6100"
          strokeWidth="1"
        />
      ) : null}
    </svg>
  );
}
