// Eduvelto Speak — tile picker (shared by Spelling + Sentence Builder).
//
// Tap tiles in order to build the answer (letters for spelling,
// words for sentences), then Check. Tiles are index-based so
// repeated letters/words (e.g. the double "t" in "letter") work.

import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { joinTiles } from '../../lib/speakCourse';

export default function TilePicker({
  tiles,
  disabled,
  onSubmit,
}: {
  tiles: string[];
  disabled: boolean;
  onSubmit: (picked: string[]) => void;
}) {
  const { lang } = useLanguage();
  const [picked, setPicked] = useState<number[]>([]);
  const remaining = tiles
    .map((t, i) => ({ t, i }))
    .filter(({ i }) => !picked.includes(i));
  return (
    <div>
      <div className="ev-speak-order-answer" aria-live="polite">
        {picked.length === 0 ? (
          <span style={{ color: 'var(--muted)' }}>
            {lang === 'bn' ? 'এখানে সাজবে' : 'Your answer will appear here'}
          </span>
        ) : (
          joinTiles(picked.map((i) => tiles[i]))
        )}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {remaining.map(({ t, i }) => (
          <button
            key={i}
            type="button"
            className="ev-speak-tile"
            aria-label={lang === 'bn' ? `${t} যোগ করুন` : `Add ${t}`}
            disabled={disabled}
            onClick={() => setPicked((p) => [...p, i])}
          >
            {t}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="ev-speak-check"
          disabled={disabled || picked.length !== tiles.length}
          onClick={() => onSubmit(picked.map((i) => tiles[i]))}
        >
          {lang === 'bn' ? 'যাচাই করুন' : 'Check'}
        </button>
        <button
          type="button"
          className="ev-speak-ghost"
          disabled={disabled || picked.length === 0}
          onClick={() => setPicked([])}
        >
          {lang === 'bn' ? 'আবার সাজান' : 'Start over'}
        </button>
      </div>
    </div>
  );
}
