// Eduvelto — static guide section for thin indexable shells
// (22 Dec 2026, lane 4). Renders one ThinGuide (bn/en) as a plain
// card: heading, paragraphs, bullets. No interactive state, so the
// text is in the prerendered HTML for crawlers and first paint.

import { useLanguage } from '../i18n/LanguageContext';
import type { ThinGuide } from '../lib/thinLane4Guides';

export default function ThinGuideSection({ guide }: { guide: ThinGuide }) {
  const { t, lang } = useLanguage();
  const paragraphs = lang === 'bn' ? guide.paragraphsBn : guide.paragraphsEn;
  const bullets = lang === 'bn' ? guide.bulletsBn : guide.bulletsEn;
  return (
    <section className="ev-card" style={{ marginTop: 16, marginBottom: 16 }}>
      <h2 style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 10px' }}>
        {t({ bn: guide.headingBn, en: guide.headingEn })}
      </h2>
      {paragraphs.map((p) => (
        <p key={p.slice(0, 32)} style={{ fontSize: 15, lineHeight: 1.85, margin: '0 0 10px' }}>
          {p}
        </p>
      ))}
      <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.85, fontSize: 15 }}>
        {bullets.map((b) => (
          <li key={b.slice(0, 32)}>{b}</li>
        ))}
      </ul>
    </section>
  );
}
