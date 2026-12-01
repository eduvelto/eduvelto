// Eduvelto Speak — shared game summary screen.

import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { SPEAK_ACHIEVEMENTS } from '../../lib/speakAchievements';
import MithuMascot from './MithuMascot';

export default function GameSummary({
  titleBn,
  titleEn,
  correct,
  total,
  xp,
  gems,
  newAchievements,
  onReplay,
}: {
  titleBn: string;
  titleEn: string;
  correct: number;
  /** Null for open-ended games (Word Catch) — shows the count only. */
  total: number | null;
  xp: number;
  gems: number;
  newAchievements: string[];
  onReplay?: () => void;
}) {
  const { lang } = useLanguage();
  return (
    <div style={{ textAlign: 'center', padding: '24px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <MithuMascot mood="cheering" size={120} />
      </div>
      <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '16px 0 8px' }}>
        {lang === 'bn' ? `${titleBn} — শেষ!` : `${titleEn} — done!`}
      </h2>
      <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--heading)', margin: '0 0 8px' }}>
        {lang === 'bn'
          ? `${total === null ? `${correct}টি ধরা হয়েছে` : `${correct}/${total} ঠিক`} · +${xp} XP${gems > 0 ? ` · +${gems} রত্ন` : ''}`
          : `${total === null ? `${correct} caught` : `${correct}/${total} right`} · +${xp} XP${gems > 0 ? ` · +${gems} gems` : ''}`}
      </p>
      {newAchievements.length > 0 ? (
        <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--heading)', margin: '0 0 8px' }}>
          {lang === 'bn' ? 'নতুন অর্জন: ' : 'New achievement: '}
          {newAchievements
            .map((id) => {
              const a = SPEAK_ACHIEVEMENTS.find((x) => x.id === id);
              return a ? (lang === 'bn' ? a.titleBn : a.titleEn) : id;
            })
            .join(' · ')}
        </p>
      ) : null}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 16 }}>
        {onReplay ? (
          <button type="button" className="ev-speak-check" onClick={onReplay}>
            {lang === 'bn' ? 'আবার খেলো' : 'Play again'}
          </button>
        ) : null}
        <Link className="ev-speak-ghost" to="/english-course/speak/games" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
          {lang === 'bn' ? 'খেলার ঘরে ফিরুন' : 'Back to games'}
        </Link>
        <Link className="ev-speak-ghost" to="/english-course/speak" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
          {lang === 'bn' ? 'পথে ফিরুন' : 'Back to the path'}
        </Link>
      </div>
    </div>
  );
}
