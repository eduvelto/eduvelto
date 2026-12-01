// Eduvelto Speak — Mithu the parrot (1 Dec 2026).
//
// Eduvelto's OWN mascot for the game course: a friendly green
// parrot — parrots talk, so the bird fits a speaking course. Drawn
// as inline SVG in the brand colours (deep green + gold on warm
// cream). It is NOT any other app's owl or character: original
// name, original drawing, original design. Three moods: happy
// (default), thinking, cheering.

export type MithuMood = 'happy' | 'thinking' | 'cheering';

export default function MithuMascot({
  mood = 'happy',
  size = 120,
  label,
}: {
  mood?: MithuMood;
  size?: number;
  label?: string;
}) {
  const beakOpen = mood === 'cheering';
  const eyeLook = mood === 'thinking' ? '2' : '0';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={label ?? 'মিঠু — Eduvelto-র তোতা বন্ধু'}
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
    </svg>
  );
}
