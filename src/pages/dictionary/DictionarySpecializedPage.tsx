// Eduvelto — Specialized Dictionaries tab (Master Spec).
//
// All 20 specialized dictionaries from the spec in one grid. For
// Dec 2, General + English–Bangla are live (the main dictionary),
// Academic + Idioms are starters, and the other 16 are architecture
// + clearly-marked coming sections — never dead tabs that pretend to
// work. The Children's Picture dictionary is architecture only for
// Dec 2 (no pictures are published yet).

import { Link } from 'react-router-dom';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { SPECIALIZED_DICTIONARIES } from '../../lib/dictionaryWorld';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import { dictCardStyle } from '../../components/dictionary/dictionaryStyles';

const STATUS_LABEL: Record<string, { bn: string; en: string; bg: string; fg: string }> = {
  live: { bn: 'চালু', en: 'Live', bg: '#E6F4EA', fg: '#0B5D3B' },
  starter: { bn: 'শুরুর সংস্করণ', en: 'Starter', bg: '#FBF3DF', fg: '#7A5C00' },
  coming: { bn: 'আসছে', en: 'Coming', bg: '#F5F5F5', fg: '#616161' },
};

export default function DictionarySpecializedPage() {
  const { lang, t } = useLanguage();
  return (
    <PageShell titleBn="বিশেষায়িত অভিধান — ২০টি শাখা" titleEn="Specialized Dictionaries — 20 Branches" wide>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: lang === 'bn' ? 'বিশেষায়িত অভিধান' : 'Specialized Dictionaries' },
        ]}
      />
      <DictionaryTabs active="specialized" />
      <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 16px' }}>
        {t({
          bn: 'সাধারণ ও ইংরেজি–বাংলা এখন চালু; একাডেমিক ও বাগধারা শুরুর সংস্করণে আছে। বাকি ১৬টি শাখা আসছে — তথ্য যাচাই হলে একে একে চালু হবে। শিশুদের ছবি অভিধান এখন শুধু পরিকল্পনায় আছে, কোনো ছবি এখনো প্রকাশ হয়নি।',
          en: 'General and English–Bangla are live now; Academic and Idioms are starters. The other 16 branches are coming — they will go live one by one as their data is verified. The Children’s Picture dictionary is architecture only for now; no pictures are published yet.',
        })}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
        {SPECIALIZED_DICTIONARIES.map((dict) => {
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
              {dict.status === 'coming' ? (
                <p style={{ fontSize: 13, color: 'var(--muted)', margin: '8px 0 0' }}>
                  {t({
                    bn: 'তথ্য যাচাই হলে চালু হবে।',
                    en: 'Goes live once its data is verified.',
                  })}
                </p>
              ) : null}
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
