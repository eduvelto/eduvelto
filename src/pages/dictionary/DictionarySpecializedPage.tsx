// Eduvelto — Specialized Dictionaries tab (Master Spec).
//
// Only the dictionaries that exist are shown: General +
// English–Bangla are live (the main dictionary), Academic + Idioms
// are starters. Unbuilt dictionaries are NOT displayed (AdSense fix,
// 1 Dec 2026 — the page no longer advertises sections that do not
// exist yet); their entries stay in SPECIALIZED_DICTIONARIES data
// until they are built. The Children's Picture dictionary is
// architecture only for Dec 2 (no pictures are published yet).

import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { SPECIALIZED_DICTIONARIES } from '../../lib/dictionaryWorld';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import { dictCardStyle } from '../../components/dictionary/dictionaryStyles';

const STATUS_LABEL: Record<string, { bn: string; en: string; bg: string; fg: string }> = {
  live: { bn: 'চালু', en: 'Live', bg: '#E6F4EA', fg: '#0a3d2c' },
  starter: { bn: 'শুরুর সংস্করণ', en: 'Starter', bg: '#FBF3DF', fg: '#7A5C00' },
};

export default function DictionarySpecializedPage() {
  const { lang, t } = useLanguage();
  return (
    <PageShell titleBn="বিশেষায়িত অভিধান" titleEn="Specialized Dictionaries" wide>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: lang === 'bn' ? 'বিশেষায়িত অভিধান' : 'Specialized Dictionaries' },
        ]}
      />
      <DictionaryTabs active="specialized" />
      <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 16px' }}>
        {t({
          bn: 'সাধারণ ও ইংরেজি–বাংলা এখন চালু; একাডেমিক ও বাগধারা শুরুর সংস্করণে আছে।',
          en: 'General and English–Bangla are live now; Academic and Idioms are starters.',
        })}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
        {SPECIALIZED_DICTIONARIES.filter((dict) => dict.status !== 'coming').map((dict) => {
          const status = STATUS_LABEL[dict.status];
          const body = (
            <>
              <h2 style={{ fontSize: 17, margin: '0 0 6px' }}>
                {lang === 'bn' ? dict.labelBn : dict.labelEn}
              </h2>
              <span
                style={{
                  display: 'inline-block',
                  padding: '2px 10px',
                  borderRadius: 999,
                  background: status.bg,
                  color: status.fg,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {lang === 'bn' ? status.bn : status.en}
              </span>
            </>
          );
          return dict.path ? (
            <Link
              key={dict.id}
              to={langUrl(dict.path, lang)}
              style={{ ...dictCardStyle, marginBottom: 0, textDecoration: 'none', display: 'block' }}
            >
              {body}
            </Link>
          ) : (
            <article key={dict.id} style={{ ...dictCardStyle, marginBottom: 0 }}>
              {body}
            </article>
          );
        })}
      </div>
    </PageShell>
  );
}
