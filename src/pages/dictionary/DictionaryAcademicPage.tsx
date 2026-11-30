// Eduvelto — Academic Dictionary tab (Master Spec, starter).
//
// Starter set: 91 academic words in 6 groups, EVERY one confirmed
// present in the 1,000-word seed pool (see dictionaryAcademic.ts) and
// linking to its real entry page. No CEFR level is shown — none is
// reliably known for these words yet. The full Academic dictionary
// (academic definitions, collocations, CEFR levels) is a later batch;
// the page says so plainly.

import { Link } from 'react-router-dom';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { dictionaryWordPath } from '../../lib/dictionaryPaths';
import {
  ACADEMIC_STARTER_WORDS,
  ACADEMIC_WORD_GROUPS,
} from '../../lib/dictionaryAcademic';
import { DictionaryTabs } from '../../components/dictionary/DictionaryTabs';
import { dictCardStyle } from '../../components/dictionary/dictionaryStyles';

export default function DictionaryAcademicPage() {
  const { lang, t } = useLanguage();
  return (
    <PageShell titleBn="একাডেমিক অভিধান — শুরুর সংস্করণ" titleEn="Academic Dictionary — Starter Set" wide>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'অভিধান' : 'Dictionary', to: '/dictionary' },
          { label: lang === 'bn' ? 'একাডেমিক অভিধান' : 'Academic Dictionary' },
        ]}
      />
      <DictionaryTabs active="academic" />
      <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 16px' }}>
        {t({
          bn: `শুরুর সংস্করণ — পড়াশোনা ও পরীক্ষার কাজে লাগে এমন ${ACADEMIC_STARTER_WORDS.length}টি শব্দ, ৬টি দলে। প্রতিটি শব্দ তার নিজের ভুক্তি পাতায় যায়। একাডেমিক সংজ্ঞা, শব্দ-জোট (collocation) ও CEFR স্তর এখনো যোগ হয়নি — তথ্য যাচাই হলে যোগ হবে।`,
          en: `Starter version — ${ACADEMIC_STARTER_WORDS.length} words useful for study and exams, in 6 groups. Every word links to its own entry page. Academic definitions, collocations and CEFR levels are not added yet — they will be added once verified.`,
        })}
      </p>
      {ACADEMIC_WORD_GROUPS.map((group) => (
        <section key={group.id} style={dictCardStyle}>
          <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>
            {lang === 'bn' ? group.labelBn : group.labelEn}
            <span style={{ fontSize: 14, color: 'var(--muted)', fontWeight: 400 }}>
              {' '}
              ({group.words.length})
            </span>
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {group.words.map((word) => (
              <Link
                key={word}
                to={langUrl(dictionaryWordPath(word), lang)}
                style={{
                  display: 'inline-block',
                  padding: '6px 12px',
                  borderRadius: 999,
                  border: '1px solid var(--line)',
                  background: 'var(--card)',
                  fontSize: 14,
                  textDecoration: 'none',
                }}
              >
                {word}
              </Link>
            ))}
          </div>
        </section>
      ))}
    </PageShell>
  );
}
