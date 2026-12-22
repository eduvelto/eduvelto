// Extra guide section for thin-page lane 3 (22 Dec 2026): games,
// services, life and their hubs. Content lives in
// src/lib/thinLane3Guides.ts — original, page-specific preparation /
// scoring / use-case help in Bangla and English. Pure presentation;
// no state, no data fetching. Games render the same sections inside
// GameGuide's card via ExtraGuideSections; services pass their page
// language toggle through `langOverride`.

import { useLanguage } from '../i18n/LanguageContext';
import {
  EXTRA_GUIDE_FAQ,
  EXTRA_GUIDE_MORE,
  hubExtraGuideBySlug,
  lifeExtraGuideBySlug,
  type ExtraGuide,
} from '../lib/thinLane3Guides';

export function ExtraGuideSections({
  guide,
  lang,
  headingBn,
  headingEn,
}: {
  guide: ExtraGuide;
  lang: 'bn' | 'en';
  headingBn: string;
  headingEn: string;
}) {
  const bn = lang === 'bn';
  const intro = bn ? guide.introBn : guide.introEn;
  const points = bn ? guide.pointsBn : guide.pointsEn;
  const closing = bn ? guide.closingBn : guide.closingEn;
  const more = EXTRA_GUIDE_MORE[guide.slug];
  const faq = EXTRA_GUIDE_FAQ[guide.slug];
  return (
    <>
      <h3 style={{ margin: '18px 0 8px', fontSize: 17, color: '#0a3d2c' }}>
        {bn ? headingBn : headingEn}
      </h3>
      <p style={{ margin: '0 0 12px', fontSize: 15.5 }}>{intro}</p>
      <ul style={{ margin: '0 0 12px', paddingLeft: 22, fontSize: 15.5 }}>
        {points.map((point) => (
          <li key={point} style={{ marginBottom: 6 }}>
            {point}
          </li>
        ))}
      </ul>
      <p style={{ margin: 0, fontSize: 15.5 }}>{closing}</p>
      {more ? (
        <p style={{ margin: '12px 0 0', fontSize: 15.5 }}>{bn ? more.bn : more.en}</p>
      ) : null}
      {faq ? (
        <>
          <h4 style={{ margin: '16px 0 6px', fontSize: 15.5, color: '#0a3d2c' }}>
            {bn ? faq.qBn : faq.qEn}
          </h4>
          <p style={{ margin: 0, fontSize: 15.5 }}>{bn ? faq.aBn : faq.aEn}</p>
        </>
      ) : null}
    </>
  );
}

const HEADINGS = {
  life: { bn: 'কীভাবে ভালোভাবে ব্যবহার করবেন', en: 'How to use this well' },
  hub: { bn: 'কীভাবে বেছে নেবেন ও ব্যবহার করবেন', en: 'How to choose and use' },
} as const;

export default function ThinLane3Guide({
  cluster,
  slug,
}: {
  cluster: 'life' | 'hub';
  slug: string;
}) {
  const { lang } = useLanguage();
  const guide =
    cluster === 'life' ? lifeExtraGuideBySlug(slug) : hubExtraGuideBySlug(slug);
  if (!guide) return null;
  const heading = HEADINGS[cluster];
  return (
    <section
      aria-label={lang === 'bn' ? heading.bn : heading.en}
      style={{
        maxWidth: 880,
        margin: '8px auto 40px',
        padding: '0 16px',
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
        <ExtraGuideSections
          guide={guide}
          lang={lang === 'bn' ? 'bn' : 'en'}
          headingBn={heading.bn}
          headingEn={heading.en}
        />
      </div>
    </section>
  );
}
