// Eduvelto — Admission Preparation index (NU-5, 22 Nov 2026; design
// doc §5.1).
//
// /admissions is now the hub INDEX, not Coming Soon: National
// University first (the owner's priority — with the "অগ্রাধিকার"
// badge), the other institutions as honest cards that say plainly
// their preparation is not built yet (28 Nov 2026 completeness
// audit: no "coming soon" chip on any card). No card carries a
// question count — content is still being built, so the NU card
// says "কনটেন্ট তৈরি হচ্ছে" instead of a number. The dashboard
// button goes to /admissions/dashboard (NU-Q6, final).

import { useState } from 'react';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { Card, Chip, LinkButton } from '../components/ui';
import { JobNavButtons } from '../components/JobNavButtons';
import { useLanguage } from '../i18n/LanguageContext';
import AdmissionModeSwitch from '../components/AdmissionModeSwitch';
import SuggestionPdfCard from '../components/SuggestionPdfCard';
import StorePromoBanner from '../components/StorePromoBanner';
import { NU_DASHBOARD_ROUTE, NU_HUB_ROUTE } from '../lib/nuStructure';
import { ADMISSION_STRUCTURE } from '../lib/jobAdmissionPrep';
import AdmissionsMap from '../components/AdmissionsMap';
import { admissionsHubGuide } from '../lib/thinGuideEnrichment';
import HubDeadlines from '../components/HubDeadlines';

const LATER_INSTITUTIONS: { bn: string; en: string }[] = [
  { bn: 'প্রাইভেট বিশ্ববিদ্যালয়', en: 'Private universities' },
];

export default function AdmissionsIndexPage() {
  const { t } = useLanguage();
  // Hub search (13 Dec 2026, Gemini gap audit): filters institution
  // cards by institution/unit/subject name — client-side only.
  const [instQuery, setInstQuery] = useState('');
  const q = instQuery.trim().toLowerCase();
  const matches = (text: string) => !q || text.toLowerCase().includes(q);
  const showNu = matches('জাতীয় বিশ্ববিদ্যালয় National University NU honours অনার্স');
  const institutions = ADMISSION_STRUCTURE.filter((inst) =>
    matches(
      [inst.bn, inst.en, inst.slug, ...inst.units.flatMap((u) => [u.bn, u.en, u.slug, ...u.subjectsBn, ...u.subjectsEn])].join(' '),
    ),
  );
  const laterInstitutions = LATER_INSTITUTIONS.filter((inst) => matches(`${inst.bn} ${inst.en}`));
  const noneFound = q !== '' && !showNu && institutions.length === 0 && laterInstitutions.length === 0;
  return (
    <PageShell titleBn="ভর্তি প্রস্তুতি" titleEn="Admission Preparation" wide hideHomeLink>
      <div
        style={{
          background: '#1E3A5F',
          color: '#fff',
          borderRadius: 12,
          padding: '24px 20px',
          marginBottom: 20,
        }}
      >
        {/* h2, not h1: PageShell already renders the page H1 title;
            two H1s on /admissions flagged in mobile check 17 Dec 2026. */}
        <h2 style={{ margin: '0 0 8px', fontSize: 22, color: '#fff' }}>
          {t({ bn: 'ভর্তি প্রস্তুতি — এক জায়গায়', en: 'Admission preparation — in one place' })}
        </h2>
        <p style={{ margin: 0, lineHeight: 1.8, opacity: 0.92 }}>
          {t({
            bn: 'প্রতিষ্ঠান ও ইউনিট অনুযায়ী ভর্তির তথ্য ও প্রস্তুতি — জাতীয় বিশ্ববিদ্যালয় দিয়ে শুরু।',
            en: 'Admission information and preparation by institution and unit — starting with National University.',
          })}
        </p>
      </div>

      {/* Intro (AdSense fix, 1 Dec 2026; honesty fix 23 Dec 2026):
          real prose about what the hub offers. NOT every pattern is
          circular-verified (DU Ka, Nursing and RUET/CUET/KUET are;
          the other units carry "ধরন এখনো যাচাই হয়নি" on their
          cards below), and NOT every institution has a syllabus,
          bank and model tests yet — this intro must match the
          cards, not overclaim above them. */}
      <p style={{ margin: '0 0 12px', lineHeight: 1.8, fontSize: 15 }}>
        {t({
          bn: 'ভর্তি পরীক্ষার প্রস্তুতি — জাতীয় বিশ্ববিদ্যালয় দিয়ে শুরু, তারপর গুচ্ছ (জিএসটি), ঢাকা, রাজশাহী, চট্টগ্রাম ও জাহাঙ্গীরনগর বিশ্ববিদ্যালয়, মেডিকেল ও ডেন্টাল, নার্সিং, প্রকৌশল ও কৃষি গুচ্ছ। ঢাকা বিশ্ববিদ্যালয় ক ইউনিট, নার্সিং এবং রুয়েট, চুয়েট ও কুয়েটের পরীক্ষার ধরন অফিসিয়াল সার্কুলারের সঙ্গে মিলিয়ে যাচাই করা — ঢাকা বিশ্ববিদ্যালয় ক ইউনিটে ৬০টি MCQ ও ৪০ নম্বরের লিখিত, নার্সিংয়ে বিএনএমসির ধরন অনুযায়ী। বাকি ইউনিটগুলোর ধরন এখনো যাচাই হয়নি — নিচের কার্ডে তা লেখা আছে, তাই আবেদনের আগে অফিসিয়াল বিজ্ঞপ্তি মিলিয়ে নিন।',
          en: 'Admission test preparation — starting with National University, then the GST cluster, Dhaka, Rajshahi, Chittagong and Jahangirnagar universities, Medical & Dental, Nursing, Engineering and the Agriculture cluster. The Dhaka University Ka unit, Nursing and RUET, CUET and KUET patterns are checked against the official circular — Dhaka University Ka unit has 60 MCQs and 40 marks of written test, and Nursing follows the BNMC pattern. The other units’ patterns are not verified yet — their cards below say so, so check the official circular before applying.',
        })}
      </p>
      <p style={{ margin: '0 0 20px', lineHeight: 1.8, fontSize: 15 }}>
        {t({
          bn: 'যেসব প্রতিষ্ঠানের প্রস্তুতি তৈরি হয়েছে, সেখানে সিলেবাস, প্রশ্নব্যাংক ও মডেল টেস্ট পাবেন; যেখানে এখনো তৈরি হয়নি, কার্ডে তা স্পষ্ট লেখা আছে। গুরুত্বপূর্ণ প্রশ্নের সরাসরি উত্তর ও অফিসিয়াল উৎসের লিংকও দেওয়া আছে — যেমন সরকারি চাকরির বয়সসীমা ও SSC/HSC GPA হিসাব।',
          en: 'Where an institution’s preparation is built, you will find its syllabus, question bank and model tests; where it is not built yet, the card says so plainly. Direct answers to important questions are also given, with official source links — such as the government job age limit and the SSC/HSC GPA calculation.',
        })}
      </p>

      {/* Closing-soon deadlines (23 Dec 2026): static, prerendered,
          quoted from verified news items with source + checked
          date — the hub previously showed no dated deadline at all. */}
      <HubDeadlines hub="admissions" />

      {/* Admissions map (2 Dec 2026, owner order "map chai"): interactive
          Bangladesh map with a marker per institution. The old Short
          embed was removed 2 Dec 2026 (owner order "vedio ta bad de
          sekan thake"). */}
      <StorePromoBanner kind="admission" />
      <AdmissionsMap />

      <AdmissionModeSwitch />

      <p style={{ marginTop: 20 }}>
        <LinkButton to={NU_DASHBOARD_ROUTE} variant="primary">
          {t({ bn: 'আমার ভর্তি ড্যাশবোর্ড', en: 'My admission dashboard' })}
        </LinkButton>{' '}
        {/* Job & Admission Prep (owner order 28 Nov 2026, 10:23): the
            free quiz is the competition engine — linked from the
            admission hub too, not just from /jobs. */}
        <LinkButton to="/free-quiz" variant="accent">
          {t({ bn: 'ফ্রি কুইজ প্রতিযোগিতা', en: 'Free quiz competition' })}
        </LinkButton>{' '}
        {/* Practice drafts (owner order 29 Nov 2026, "sob live koro"):
            the full Admission draft bank (977) as PRACTICE — login-free,
            never Verified. */}
        <LinkButton to="/admissions/practice-drafts" variant="primary">
          {t({ bn: 'অনুশীলনী প্রশ্ন', en: 'Practice questions' })}
        </LinkButton>
      </p>

      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 28 }}>
        {t({ bn: 'প্রতিষ্ঠান', en: 'Institutions' })}
      </h2>
      <div style={{ marginBottom: 16 }}>
        <label htmlFor="admissions-inst-search" style={{ display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>
          {t({ bn: 'প্রতিষ্ঠান খুঁজুন (নাম / ইউনিট / বিষয়)', en: 'Search institutions (name / unit / subject)' })}
        </label>
        <input
          id="admissions-inst-search"
          type="search"
          value={instQuery}
          onChange={(e) => setInstQuery(e.target.value)}
          placeholder={t({ bn: 'যেমন: মেডিকেল, ঢাকা বিশ্ববিদ্যালয়, বুয়েট', en: 'e.g. Medical, Dhaka University, BUET' })}
          style={{
            width: '100%',
            maxWidth: 480,
            padding: '10px 12px',
            borderRadius: 8,
            border: '1px solid var(--border)',
            background: 'var(--surface)',
            color: 'var(--text)',
            fontSize: 15,
          }}
        />
        {instQuery ? (
          <button type="button" onClick={() => setInstQuery('')} style={{ marginLeft: 8, padding: '10px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer', fontWeight: 600 }}>
            {t({ bn: 'মুছুন', en: 'Clear' })}
          </button>
        ) : null}
      </div>
      {noneFound ? (
        <p style={{ color: 'var(--muted)', fontSize: 15, margin: '0 0 20px' }}>
          {t({
            bn: 'এই নামে কোনো প্রতিষ্ঠান পাওয়া যায়নি — অন্য নামে খুঁজুন।',
            en: 'No institution found with that name — try another search.',
          })}
        </p>
      ) : null}
      <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        {showNu ? (
        <Card>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <strong style={{ fontSize: 17, color: 'var(--heading)' }}>
              {t({ bn: 'জাতীয় বিশ্ববিদ্যালয়', en: 'National University' })}
            </strong>
            <Chip tone="gold">{t({ bn: 'অগ্রাধিকার', en: 'Priority' })}</Chip>
          </div>
          <p style={{ color: 'var(--ink-soft)', lineHeight: 1.8, margin: '8px 0' }}>
            {t({
              bn: 'অনার্স ১ম বর্ষ ভর্তি — ১০০ MCQ, ১ ঘণ্টা, নেগেটিভ মার্কিং নেই। ভর্তি-তথ্য, আবেদনের ধাপ ও মেধা-হিসাব দেখুন।',
              en: 'Honours 1st year admission — 100 MCQ, 1 hour, no negative marking. See the admission information, application steps and merit calculation.',
            })}
          </p>
          <LinkButton to={NU_HUB_ROUTE} variant="accent">
            {t({ bn: 'প্রস্তুতি শুরু করুন', en: 'Start preparing' })}
          </LinkButton>
        </Card>
        ) : null}
        {institutions.map((inst) => (
          <Card key={inst.slug}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <strong style={{ fontSize: 16, color: 'var(--heading)' }}>{t({ bn: inst.bn, en: inst.en })}</strong>
            </div>
            <div style={{ marginTop: 10 }}>
              {/* Highlighted buttons (5 Dec 2026, owner order): the unit
                  list is a button list, not plain text links with
                  arrows — the whole button is clickable. */}
              <JobNavButtons
                items={inst.units.map((unit) => ({
                  to: `/admissions/${inst.slug}/${unit.slug}`,
                  bn: unit.bn,
                  en: unit.en,
                  descBn: `বিষয়: ${unit.subjectsBn.join(' • ')}`,
                  descEn: `Subjects: ${unit.subjectsEn.join(' • ')}`,
                  // Hub status lines (7 Dec 2026, coordinator #8): a
                  // VERIFIED unit carries NO status line at all — the
                  // pattern speaks for itself, no verification label.
                  // An UNVERIFIED unit keeps the honest notice so nobody
                  // mistakes its pattern for circular-checked.
                  metaBn:
                    unit.patternStatus === 'verified'
                      ? undefined
                      : 'ধরন এখনো যাচাই হয়নি',
                  metaEn:
                    unit.patternStatus === 'verified'
                      ? undefined
                      : 'Pattern not verified yet',
                }))}
              />
            </div>
            {/* Official admission site(s) (23 Dec 2026): every unit
                now carries its authority's site in ADMISSION_STRUCTURE;
                dedupe by URL so shared portals show once. */}
            <p style={{ margin: '10px 0 0', lineHeight: 1.8, fontSize: 14, color: 'var(--ink-soft)' }}>
              {t({ bn: 'অফিসিয়াল ভর্তি সাইট: ', en: 'Official admission site: ' })}
              {[...new Map(inst.units.map((u) => [u.officialUrl, u])).values()].map((u, i) => (
                <span key={u.officialUrl}>
                  {i > 0 ? ' · ' : null}
                  <a href={u.officialUrl} target="_blank" rel="noreferrer" style={{ fontWeight: 600 }}>
                    {t({ bn: u.officialNameBn, en: u.officialNameEn })}
                  </a>
                </span>
              ))}
            </p>
            {inst.slug === 'engineering' ? (
              <p style={{ margin: '10px 0 0', lineHeight: 1.8, fontSize: 14, color: 'var(--ink-soft)' }}>
                {t({
                  bn: 'CKRUET সম্মিলিত ভর্তি পরীক্ষা ২০২৫–২৬ থেকে আর হয় না — ',
                  en: 'The combined CKRUET admission test no longer runs from 2025–26 — ',
                })}
                <Link to="/admissions/engineering/ruet" style={{ fontWeight: 600 }}>RUET</Link>
                {', '}
                <Link to="/admissions/engineering/cuet" style={{ fontWeight: 600 }}>CUET</Link>
                {t({ bn: ' ও ', en: ' and ' })}
                <Link to="/admissions/engineering/kuet" style={{ fontWeight: 600 }}>KUET</Link>
                {t({
                  bn: ' আলাদা পরীক্ষা নেয়।',
                  en: ' hold separate tests.',
                })}
              </p>
            ) : null}
          </Card>
        ))}
        {laterInstitutions.map((inst) => (
          <Card key={inst.bn}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <strong style={{ fontSize: 16, color: 'var(--heading)' }}>{t({ bn: inst.bn, en: inst.en })}</strong>
            </div>
            <p style={{ color: 'var(--ink-soft)', lineHeight: 1.8, margin: '8px 0 0', fontSize: 14 }}>
              {t({
                bn: 'বেসরকারি বিশ্ববিদ্যালয়ের আলাদা প্রস্তুতি এখনো তৈরি হয়নি — জাতীয় বিশ্ববিদ্যালয় আগে। প্রতিটি বেসরকারি বিশ্ববিদ্যালয় নিজের ভর্তি বিজ্ঞপ্তি নিজের ওয়েবসাইটে দেয়; আবেদনের আগে সেই বিশ্ববিদ্যালয়ের অফিসিয়াল বিজ্ঞপ্তি ও বিশ্ববিদ্যালয় মঞ্জুরি কমিশনের (UGC) অনুমোদন মিলিয়ে নিন। ভর্তির খবর ও শেষ তারিখ এখানে পাবেন: ',
                en: 'Separate preparation for private universities is not built yet — National University comes first. Each private university publishes its own admission circular on its own website; before applying, check that university’s official circular and its University Grants Commission (UGC) approval. Admission news and deadlines are here: ',
              })}
              <Link to="/news" style={{ fontWeight: 600 }}>
                {t({ bn: 'ভর্তি ও শিক্ষার খবর', en: 'Admission and education news' })}
              </Link>
            </p>
          </Card>
        ))}
      </div>

      {/* 7-day sprint, Day 6 (26 Nov 2026): ৳149 suggestion-PDF card
          — UI-only until verified content exists (sales gate in
          lib/orders.ts); same placement as the Job hub card. */}
      <div style={{ marginTop: 24 }}>
        <SuggestionPdfCard />
      </div>

      {/* Preparation guides + news (SEO Phase 3, 13 Dec 2026): the
          admission guides and education news had no internal link
          from this hub. Store products are linked by the banner
          above; free practice by the buttons at the top. */}
      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 28 }}>
        {t({ bn: 'ভর্তি প্রস্তুতির গাইড ও খবর', en: 'Admission preparation guides and news' })}
      </h2>
      <JobNavButtons
        items={[
          { to: '/guides/gst-admission-preparation', bn: 'GST ভর্তি প্রস্তুতি গাইড', en: 'GST admission preparation guide' },
          { to: '/guides/du-admission-preparation', bn: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি', en: 'Dhaka University admission preparation' },
          { to: '/guides/ssc-hsc-gpa-calculation-guide', bn: 'SSC ও HSC GPA হিসাবের নিয়ম', en: 'How to calculate SSC and HSC GPA' },
          { to: '/news', bn: 'ভর্তি ও শিক্ষার খবর', en: 'Admission and education news' },
        ]}
      />

      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 28 }}>
        {t({ bn: 'কীভাবে শুরু করবেন', en: 'How to start' })}
      </h2>
      <ol style={{ lineHeight: 2, color: 'var(--ink-soft)', margin: 0, paddingLeft: 20 }}>
        <li>{t({ bn: 'জাতীয় বিশ্ববিদ্যালয় হাবে যান ও আপনার শাখা বেছে নিন।', en: 'Go to the National University hub and choose your group.' })}</li>
        <li>{t({ bn: 'ভর্তির তথ্য, আবেদনের ধাপ ও মেধা-হিসাব পড়ুন।', en: 'Read the admission information, application steps and merit calculation.' })}</li>
        <li>{t({ bn: 'প্রস্তুতির মোড বেছে নিন — যেকোনো সময় বদলাতে পারবেন, অগ্রগতি মুছবে না।', en: 'Choose a preparation mode — you can switch any time, progress is kept.' })}</li>
      </ol>

      <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 28 }}>
        {t({ bn: admissionsHubGuide().headingBn, en: admissionsHubGuide().headingEn })}
      </h2>
      {admissionsHubGuide().paragraphsBn.map((p, i) => (
        <p key={i} style={{ lineHeight: 1.8, color: 'var(--ink-soft)' }}>
          {t({ bn: p, en: admissionsHubGuide().paragraphsEn[i] })}
        </p>
      ))}

      <div style={{ marginTop: 24, border: '1px solid #D9A441', borderRadius: 10, padding: '14px 16px', background: 'var(--amber-soft)' }}>
        <p style={{ margin: 0, color: 'var(--amber-dark-text)', lineHeight: 1.8, fontSize: 14 }}>
          {t({
            bn: 'কোনো গ্যারান্টি নয়: এখানকার তথ্য ও অনুশীলন ভর্তির প্রস্তুতির জন্য — ভর্তি নিশ্চিত করা, মেধাতালিকায় আসা বা ১০০% কমন প্রশ্নের কোনো নিশ্চয়তা দেওয়া হয় না। ভর্তি হয় জাতীয় বিশ্ববিদ্যালয়ের অফিসিয়াল পরীক্ষা ও মেধাতালিকার ভিত্তিতে।',
            en: 'No guarantee: the information and practice here are for admission preparation — there is no guarantee of admission, of a merit-list place, or of 100% common questions. Admission is based on National University’s official exam and merit list.',
          })}
        </p>
      </div>

      <p style={{ marginTop: 20 }}>
        <Link to="/" style={{ fontWeight: 600 }}>
          {t({ bn: '← হোমে ফিরুন', en: '← Back to home' })}
        </Link>
      </p>
    </PageShell>
  );
}
