// Eduvelto — Disclaimer (24 Nov 2026, brand-SEO wave 1, F-08).
//
// A real page (route /disclaimer, linked from the footer). Educational
// information only — not professional advice; verify official exam
// dates, fees and deadlines against official sources. Fully bilingual
// (24 Nov 2026 language system): headings + bodies in Bangla and
// English. Last updated 21 December 2026.
// Contact: ahmmizan23@gmail.com.

import { PageShell } from '../components/PageShell';
import { Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import ThinGuideSection from '../components/ThinGuideSection';
import { TRUST_GUIDES } from '../lib/thinLane5Guides';

function Section({
  bn,
  en,
  children,
  childrenEn,
}: {
  bn: string;
  en: string;
  children: React.ReactNode;
  childrenEn?: React.ReactNode;
}) {
  const { lang } = useLanguage();
  return (
    <Card style={{ marginBottom: 14 }}>
      <h2 style={{ fontSize: 18, color: 'var(--heading)', margin: '0 0 10px' }}>{lang === 'bn' ? bn : en}</h2>
      <div style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)' }}>
        {lang === 'bn' ? children : (childrenEn ?? children)}
      </div>
    </Card>
  );
}

export default function DisclaimerPage() {
  const { t } = useLanguage();
  return (
    <PageShell titleBn="দায়বর্জন" titleEn="Disclaimer — Eduvelto" wide>
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', lineHeight: 1.7 }}>
        {t({ bn: 'সর্বশেষ হালনাগাদ: ২২ ডিসেম্বর ২০২৬।', en: 'Last updated: 22 December 2026.' })}
      </p>

      <Section
        bn="১. শুধু শিক্ষামূলক তথ্য"
        en="1. Educational information only"
        childrenEn={
          <p style={{ margin: 0 }}>
            All information on Eduvelto is for education and general knowledge only. It is not
            professional advice — not medical, legal, financial or career advice.
          </p>
        }
      >
        <p style={{ margin: 0 }}>
          Eduvelto-র সব তথ্য শুধু শিক্ষা ও সাধারণ জ্ঞানের জন্য। এটি কোনো পেশাদার পরামর্শ নয় — চিকিৎসা, আইন, আর্থিক বা ক্যারিয়ার-সংক্রান্ত পরামর্শ নয়।
        </p>
      </Section>

      <Section
        bn="২. স্বাস্থ্য ও আর্থিক তথ্য সাধারণ তথ্য মাত্র"
        en="2. Health and finance content is general information only"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Information on health-related pages (medicines, diseases, doctors, hospitals) is general information only — it is not a substitute for a doctor’s advice. Consult a doctor before taking any medicine or treatment.</li>
            <li>Do not take any financial or career-related information as professional advice.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>স্বাস্থ্য-সংক্রান্ত পাতায় (ওষুধ, রোগ, চিকিৎসক, হাসপাতাল) দেওয়া তথ্য শুধু সাধারণ তথ্য — এটি চিকিৎসকের পরামর্শের বিকল্প নয়। কোনো ওষুধ খাওয়া বা চিকিৎসা নেওয়ার আগে চিকিৎসকের পরামর্শ নিন।</li>
          <li>আর্থিক বা ক্যারিয়ার-সংক্রান্ত কোনো তথ্য পেশাদার পরামর্শ হিসেবে নেবেন না।</li>
        </ul>
      </Section>

      <Section
        bn="৩. অফিসিয়াল তথ্য যাচাই করুন"
        en="3. Verify official information"
        childrenEn={
          <p style={{ margin: 0 }}>
            For exam dates, fees, application deadlines, eligibility and rules, always check the
            relevant authority’s official circular. Eduvelto’s information may be wrong or outdated —
            any decision you make relying on it is your own responsibility.
          </p>
        }
      >
        <p style={{ margin: 0 }}>
          পরীক্ষার তারিখ, ফি, আবেদনের শেষ তারিখ, যোগ্যতা ও নিয়মের ক্ষেত্রে সবসময় সংশ্লিষ্ট কর্তৃপক্ষের অফিসিয়াল বিজ্ঞপ্তি (সার্কুলার) যাচাই করুন। Eduvelto-র তথ্য ভুল বা পুরনো হতে পারে — এর ওপর নির্ভর করে কোনো সিদ্ধান্ত নেওয়ার দায় আপনার নিজের।
        </p>
      </Section>

      <Section
        bn="৪. বাইরের লিংক"
        en="4. External links"
        childrenEn={
          <p style={{ margin: 0 }}>
            Eduvelto’s pages may contain links to external websites. Eduvelto is not responsible for
            the content or services of those sites — linking to an external site does not mean
            endorsing it.
          </p>
        }
      >
        <p style={{ margin: 0 }}>
          Eduvelto-র পাতায় বাইরের ওয়েবসাইটের লিংক থাকতে পারে। সেই সাইটের বিষয়বস্তু বা সেবার জন্য Eduvelto দায়ী নয় — বাইরের লিংক দেওয়া মানেই সেই সাইটকে সমর্থন (endorsement) করা নয়।
        </p>
      </Section>

      <Section
        bn="৫. AI-সহায়ক বিষয়বস্তু"
        en="5. AI-assisted content"
        childrenEn={
          <p style={{ margin: 0 }}>
            Some explanations, examples and practice material are prepared with AI assistance and
            may contain errors. AI-assisted material is not presented as teacher-verified; check
            important facts against the relevant textbook or official source, and report errors
            through the contact page so they can be corrected.
          </p>
        }
      >
        <p style={{ margin: 0 }}>
          কিছু ব্যাখ্যা, উদাহরণ ও অনুশীলনী AI-এর সহায়তায় তৈরি এবং তাতে ভুল থাকতে পারে।
          AI-সহায়ক বিষয়বস্তুকে শিক্ষক-যাচাইকৃত হিসেবে উপস্থাপন করা হয় না; গুরুত্বপূর্ণ তথ্য
          সংশ্লিষ্ট পাঠ্যবই বা অফিসিয়াল উৎসে যাচাই করুন এবং ভুল পেলে যোগাযোগের পাতা দিয়ে
          জানান, যাতে তা সংশোধন করা যায়।
        </p>
      </Section>

      <Section
        bn="৬. সেবা “যেমন আছে” তেমনই"
        en='6. Service provided "as is"'
        childrenEn={
          <p style={{ margin: 0 }}>
            The Eduvelto service is provided on an “as is” basis — there is no guarantee that the
            service will always be uninterrupted or error-free. Eduvelto is not liable for any error
            in information or any temporary unavailability of the service.
          </p>
        }
      >
        <p style={{ margin: 0 }}>
          Eduvelto সেবা &ldquo;যেমন আছে&rdquo; (as-is) ভিত্তিতে দেওয়া হয় — সেবা সবসময় নিরবচ্ছিন্ন বা ত্রুটিমুক্ত থাকবে, এমন নিশ্চয়তা দেওয়া হয় না। কোনো তথ্যের ভুল বা সেবার সাময়িক বন্ধের জন্য Eduvelto দায়ী থাকবে না।
        </p>
      </Section>
      <Section
        bn="৭. অফিসিয়াল তথ্য যাচাইয়ের ধাপ"
        en="7. Steps for checking official information"
        childrenEn={
          <ol style={{ margin: 0, paddingLeft: 20 }}>
            <li>Find the original circular on the authority’s own website or notice board — a screenshot or a shared post is not the original.</li>
            <li>Check the date on the circular and whether a newer correction notice has replaced it.</li>
            <li>Match the details that decide your case: eligibility, fee, deadline, and where and how to apply or pay.</li>
            <li>If Eduvelto’s page and the official circular disagree, follow the official circular — and tell us through the contact page so the page can be corrected.</li>
          </ol>
        }
      >
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          <li>মূল বিজ্ঞপ্তিটি কর্তৃপক্ষের নিজের ওয়েবসাইট বা নোটিশ বোর্ডে খুঁজুন — স্ক্রিনশট বা শেয়ার করা পোস্ট মূল বিজ্ঞপ্তি নয়।</li>
          <li>বিজ্ঞপ্তির তারিখ দেখুন এবং এর পরে কোনো সংশোধনী বিজ্ঞপ্তি এসেছে কি না যাচাই করুন।</li>
          <li>আপনার ক্ষেত্রে যা যা সিদ্ধান্ত নেবে তা মিলিয়ে দেখুন: যোগ্যতা, ফি, শেষ তারিখ, আর কোথায় ও কীভাবে আবেদন বা পেমেন্ট করতে হবে।</li>
          <li>Eduvelto-র পাতা ও অফিসিয়াল বিজ্ঞপ্তির মধ্যে অমিল থাকলে অফিসিয়াল বিজ্ঞপ্তিই অনুসরণ করুন — আর যোগাযোগের পাতা দিয়ে আমাদের জানান, যাতে পাতাটি ঠিক করা যায়।</li>
        </ol>
      </Section>
      <ThinGuideSection guide={TRUST_GUIDES['disclaimer']} />
    </PageShell>
  );
}
