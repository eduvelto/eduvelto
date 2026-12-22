// Eduvelto — Academic Dictionary tab (Master Spec, starter).
//
// Starter set: academic words in groups, EVERY one confirmed
// present in the seed pool (see dictionaryAcademic.ts) and
// linking to its real entry page, where the Step 2 CEFR badge shows
// for levelled words. Academic definitions and collocations are a
// later batch; the page says so plainly.

import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import ThinGuideSection from '../../components/ThinGuideSection';
import { DICTIONARY_UTILITY_GUIDES } from '../../lib/thinLane5Guides';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { langUrl } from '../../lib/langRouting';
import { dictionaryWordPath } from '../../lib/dictionaryPaths';
import {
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
      <section style={dictCardStyle}>
        <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>{t({ bn: 'একাডেমিক শব্দ শেখার পদ্ধতি', en: 'How to study academic words' })}</h2>
        <p style={{ fontSize: 15, lineHeight: 1.8, margin: 0 }}>
          {t({
            bn: 'একাডেমিক শব্দ দৈনন্দিন কথায় কম, কিন্তু পাঠ্যবই, পরীক্ষার প্রশ্ন ও আনুষ্ঠানিক লেখায় বেশি আসে। দল ধরে শিখুন: একটি দলের শব্দগুলো একই বিষয়ের, তাই একসঙ্গে পড়লে মনে রাখা সহজ হয়। প্রতিটি শব্দের পাতায় গিয়ে অর্থ ও উদাহরণ পড়ুন, তারপর শব্দটি দিয়ে নিজে একটি আনুষ্ঠানিক বাক্য লিখুন — যেমন পরীক্ষার উত্তরে যেভাবে ব্যবহার করবেন। শুধু অর্থ জানলেই হবে না, শব্দটির সঙ্গে কোন শব্দ বসে (collocation) তাও শিখতে হয়; ভুল জুটি বসালে বাক্য অস্বাভাবিক শোনায়। সপ্তাহে একবার পুরনো দলগুলো ঝালিয়ে নিলে শব্দগুলো লেখায় স্বাভাবিকভাবে আসতে শুরু করবে।',
            en: 'Academic words appear less in daily speech but often in textbooks, exam questions and formal writing. Learn them group by group: words in one group share a theme, so studying them together makes them easier to remember. Open each word page, read the meaning and example, then write a formal sentence of your own with the word — the way you would use it in an exam answer. Meaning alone is not enough; you also need the words it naturally pairs with (collocation), because a wrong pairing makes a sentence sound unnatural. Revising older groups once a week helps these words start appearing naturally in your writing.',
          })}
        </p>
      </section>
      <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 16px' }}>
        {t({
          bn: `শুরুর সংস্করণ — পড়াশোনা ও পরীক্ষার কাজে লাগে এমন শব্দ, দলে সাজানো। প্রতিটি শব্দ তার নিজের ভুক্তি পাতায় যায় — সেখানে যাচাইকৃত CEFR স্তর দেখা যায়। একাডেমিক সংজ্ঞা ও শব্দ-জোট (collocation) এখনো যোগ হয়নি — তথ্য যাচাই হলে যোগ হবে।`,
          en: `Starter version — words useful for study and exams, grouped by theme. Every word links to its own entry page — where its verified CEFR level is shown. Academic definitions and collocations are not added yet — they will be added once verified.`,
        })}
      </p>
      {ACADEMIC_WORD_GROUPS.map((group) => (
        <section key={group.id} style={dictCardStyle}>
          <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>
            {lang === 'bn' ? group.labelBn : group.labelEn}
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
    <ThinGuideSection guide={DICTIONARY_UTILITY_GUIDES['academic']} />
    </PageShell>
  );
}
