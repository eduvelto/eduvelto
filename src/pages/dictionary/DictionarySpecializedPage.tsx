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
import ThinGuideSection from '../../components/ThinGuideSection';
import { DICTIONARY_UTILITY_GUIDES } from '../../lib/thinLane5Guides';
import { DICTIONARY_BORDERLINE_GUIDES } from '../../lib/thinBorderline20261222';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { SPECIALIZED_DICTIONARIES } from '../../lib/dictionaryWorld';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import { dictCardStyle } from '../../components/dictionary/dictionaryStyles';

const STATUS_LABEL: Record<string, { bn: string; en: string; bg: string; fg: string }> = {
  live: { bn: 'চালু', en: 'Live', bg: '#E6F4EA', fg: '#0a3d2c' },
  starter: { bn: 'বিষয়ভিত্তিক', en: 'Themed', bg: '#FBF3DF', fg: '#7A5C00' },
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
      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>{t({ bn: 'কোন অভিধান কখন ব্যবহার করবেন', en: 'Which dictionary to use when' })}</h2>
        <p style={{ fontSize: 15, lineHeight: 1.8, margin: 0 }}>
          {t({
            bn: 'সাধারণ অর্থ ও বাংলা অনুবাদের জন্য মূল অভিধানই যথেষ্ট। পড়াশোনা ও পরীক্ষার আনুষ্ঠানিক লেখার শব্দের জন্য একাডেমিক অভিধান দেখুন, আর কথ্য ইংরেজির বাগধারা বুঝতে বাগধারা পাতা ব্যবহার করুন। শব্দ না পেলে মূল অভিধানে খুঁজুন, সেখানেও না থাকলে নতুন শব্দ জমা দিন। একটি শব্দের অর্থ শেখার সময় শুধু বাংলা অর্থ নয়, উদাহরণ বাক্যে শব্দটি কীভাবে বসেছে তাও খেয়াল করুন; তবেই লেখা ও বলায় শব্দটি ঠিকভাবে ব্যবহার করা যায়।',
            en: 'For everyday meaning and Bangla translation, the main dictionary is enough. For formal words used in study and exams, use the Academic Dictionary, and for spoken-English idioms, use the Idioms page. If a word is missing from a section, search the main dictionary, and if it is missing there too, submit the word. When you learn a word, notice not only its Bangla meaning but also how it sits in the example sentence; that is what lets you use it correctly in writing and speech.',
          })}
        </p>
      </section>
      <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 16px' }}>
        {t({
          bn: 'সাধারণ ও ইংরেজি–বাংলা অভিধানের পাশাপাশি একাডেমিক, বাগধারা ও অন্যান্য বিষয়ভিত্তিক অভিধান ব্যবহার করুন।',
          en: 'Alongside the general and English–Bangla dictionaries, use the Academic, Idioms and other themed dictionaries.',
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
    <ThinGuideSection guide={DICTIONARY_UTILITY_GUIDES['specialized']} />
    <ThinGuideSection guide={DICTIONARY_BORDERLINE_GUIDES['specialized']} />
    </PageShell>
  );
}
