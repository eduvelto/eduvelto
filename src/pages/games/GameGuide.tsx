// Guide section rendered under every game detail page (22 Dec
// 2026 thin-page enrichment). Content lives in src/lib/gameGuides.ts
// — original, game-specific how-to-play + strategy text in Bangla
// and English, so each interactive page also carries real,
// readable help. Pure presentation; no state, no data fetching.

import { useLanguage } from '../../i18n/LanguageContext';
import { gameGuideBySlug } from '../../lib/gameGuides';
import { gameBySlug } from '../../lib/games';
import { gameExtraGuideBySlug } from '../../lib/thinLane3Guides';
import { ExtraGuideSections } from '../ThinLane3Guide';
import ThinGuideSection from '../../components/ThinGuideSection';
import { WORD_SCRAMBLE_BORDERLINE_GUIDE } from '../../lib/thinBorderline20261222';
import { seoThinLane5GameGuideBySlug } from '../../lib/seoThinLane5Games';
import { seoThinNextGameGuideBySlug } from '../../lib/seoThinNextGames';

export default function GameGuide({ slug }: { slug: string }) {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const guide = gameGuideBySlug(slug);
  const game = gameBySlug(slug);
  if (!guide || !game) return null;

  const name = bn ? game.nameBn : game.nameEn;
  const about = bn ? guide.aboutBn : guide.aboutEn;
  const how = bn ? guide.howBn : guide.howEn;
  const tips = bn ? guide.tipsBn : guide.tipsEn;
  const extra = gameExtraGuideBySlug(slug);
  const lane5Guide = seoThinLane5GameGuideBySlug(slug);
  const nextGuide = seoThinNextGameGuideBySlug(slug);

  return (
    <section
      aria-label={bn ? `${name} — খেলার নিয়ম ও কৌশল` : `${name} — how to play and tips`}
      style={{
        maxWidth: 880,
        margin: '28px auto 0',
        padding: 0,
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e7e0cd',
          borderTop: '4px solid #d9a441',
          borderRadius: 16,
          padding: '24px 22px',
          color: '#1f2937',
          lineHeight: 1.75,
        }}
      >
        <h2 style={{ margin: '0 0 10px', fontSize: 22, color: '#0a3d2c' }}>
          {bn ? `${name} — খেলার নিয়ম ও কৌশল` : `${name} — How to Play & Tips`}
        </h2>
        <p style={{ margin: '0 0 18px', fontSize: 16 }}>{about}</p>
        <h3 style={{ margin: '0 0 8px', fontSize: 17, color: '#0a3d2c' }}>
          {bn ? 'কীভাবে খেলবেন' : 'How to play'}
        </h3>
        <ol style={{ margin: '0 0 18px', paddingLeft: 22, fontSize: 15.5 }}>
          {how.map((step) => (
            <li key={step} style={{ marginBottom: 6 }}>
              {step}
            </li>
          ))}
        </ol>
        <h3 style={{ margin: '0 0 8px', fontSize: 17, color: '#0a3d2c' }}>
          {bn ? 'ভালো খেলার কৌশল' : 'Tips to play better'}
        </h3>
        <ul style={{ margin: 0, paddingLeft: 22, fontSize: 15.5 }}>
          {tips.map((tip) => (
            <li key={tip} style={{ marginBottom: 6 }}>
              {tip}
            </li>
          ))}
        </ul>
        {slug === 'word-scramble' ? (
          <ThinGuideSection guide={WORD_SCRAMBLE_BORDERLINE_GUIDE} />
        ) : null}
        {lane5Guide ? <ThinGuideSection guide={lane5Guide} /> : null}
        {nextGuide ? <ThinGuideSection guide={nextGuide} /> : null}
        {extra ? (
          <ExtraGuideSections
            guide={extra}
            lang={bn ? 'bn' : 'en'}
            headingBn="স্কোর ও সাধারণ ভুল"
            headingEn="Scoring and common mistakes"
          />
        ) : null}
      </div>
    </section>
  );
}
