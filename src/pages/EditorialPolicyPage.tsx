// Eduvelto — Editorial Policy (24 Nov 2026, brand-SEO wave 1, F-08).
//
// A real page (route /editorial-policy, linked from the footer and
// /about). How Eduvelto content is written, sourced and reviewed —
// Truthful-review rewrite 19 Dec 2026 (AdSense P0): the old text
// claimed every lesson/question was teacher-reviewed before
// publishing, which does not match the live draft/practice banks.
// Fully bilingual. Last updated 19 December 2026.
// Contact: ahmmizan23@gmail.com.

import { PageShell } from '../components/PageShell';
import { Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';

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

export default function EditorialPolicyPage() {
  const { t } = useLanguage();
  return (
    <PageShell titleBn="সম্পাদকীয় নীতি" titleEn="Editorial Policy — Eduvelto" wide>
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', lineHeight: 1.7 }}>
        {t({
          bn: 'সর্বশেষ হালনাগাদ: ১৯ ডিসেম্বর ২০২৬। এই নীতিতে লেখা আছে Eduvelto-র বিষয়বস্তু কীভাবে তৈরি হয়, কে তা যাচাই করে এবং ভুল পেলে কী করা হয়।',
          en: 'Last updated: 19 December 2026. This policy explains how Eduvelto’s content is created, who reviews it, and what happens when a mistake is found.',
        })}
      </p>

      <Section
        bn="১. বিষয়বস্তু কীভাবে তৈরি হয়"
        en="1. How content is created"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Eduvelto’s lessons, summaries and explanations are the team’s own writing — based on textbooks and reliable sources.</li>
            <li>Factual writing cites its sources — such as official circulars, textbooks or publications of the relevant authority.</li>
            <li>Nobody else’s writing, images or questions are copied word for word — plagiarised content is prohibited on Eduvelto.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>Eduvelto-র পাঠ, সারাংশ ও ব্যাখ্যা দলের নিজস্ব লেখা — পাঠ্যবই ও নির্ভরযোগ্য উৎসের ভিত্তিতে তৈরি।</li>
          <li>তথ্যভিত্তিক লেখায় তথ্যের উৎস উল্লেখ করা হয় — যেমন অফিসিয়াল বিজ্ঞপ্তি (সার্কুলার), পাঠ্যবই বা সংশ্লিষ্ট কর্তৃপক্ষের প্রকাশনা।</li>
          <li>অন্যের লেখা, ছবি বা প্রশ্ন হুবহু কপি করা হয় না — চুরি করা বিষয়বস্তু (plagiarism) Eduvelto-তে নিষিদ্ধ।</li>
        </ul>
      </Section>

      <Section
        bn="২. যাচাই প্রক্রিয়া"
        en="2. How review works"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Teacher review is an ongoing process on Eduvelto, not a completed gate: lessons, questions and explanations are checked against textbooks and official sources in batches, and corrections are applied as review proceeds.</li>
            <li>Some practice material is published before its full teacher review is complete, so that students can practise with it. Such material must be treated as practice/draft content — check anything important against your textbook or the relevant official source.</li>
            <li>Eduvelto does not claim that every published item has been teacher-verified, and it does not put a verification label on individual questions. Where a page states a source and date, that is the basis the information was checked against.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>Eduvelto-তে শিক্ষক যাচাই (teacher review) একটি চলমান প্রক্রিয়া, সম্পন্ন হয়ে যাওয়া কোনো ধাপ নয়: পাঠ, প্রশ্ন ও ব্যাখ্যা ধাপে ধাপে পাঠ্যবই ও অফিসিয়াল উৎসের সঙ্গে মিলিয়ে দেখা হয় এবং যাচাই এগোনোর সঙ্গে সঙ্গে সংশোধন করা হয়।</li>
          <li>কিছু অনুশীলনী বিষয়বস্তু পুরো শিক্ষক যাচাই শেষ হওয়ার আগেই প্রকাশ করা হয়, যাতে শিক্ষার্থীরা তা দিয়ে অনুশীলন করতে পারে। এমন বিষয়বস্তুকে অনুশীলন/খসড়া হিসেবে ধরুন — গুরুত্বপূর্ণ কিছু হলে নিজের পাঠ্যবই বা সংশ্লিষ্ট অফিসিয়াল উৎস থেকে মিলিয়ে নিন।</li>
          <li>Eduvelto দাবি করে না যে প্রকাশিত প্রতিটি বিষয় শিক্ষক-যাচাইকৃত, এবং প্রতিটি প্রশ্নে আলাদা যাচাইয়ের লেবেলও দেওয়া হয় না। কোনো পাতায় উৎস ও তারিখ দেওয়া থাকলে, সেই ভিত্তিতেই তথ্যটি মিলিয়ে দেখা হয়েছে।</li>
        </ul>
      </Section>

      <Section
        bn="৩. AI-এর ভূমিকা"
        en="3. The role of AI"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>AI may assist with drafting, translation and practice material. AI-assisted material is never presented as teacher-verified writing. Eduvelto’s AI tools use the third-party AI service Google Gemini (see the Privacy Policy for what is sent to it).</li>
            <li>Human review of AI-assisted material is ongoing in batches (see section 2); until an item’s review is complete, treat it as practice/draft content and check important points against a textbook or official source. Final responsibility for what Eduvelto publishes rests with its founder.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>খসড়া লেখা, অনুবাদ ও অনুশীলনী বিষয়বস্তু তৈরিতে AI সহায়ক হিসেবে ব্যবহার হতে পারে। AI-সহায়তায় তৈরি বিষয়বস্তুকে কখনো শিক্ষক-যাচাইকৃত লেখা বলে দেখানো হয় না। Eduvelto-র AI টুলগুলো তৃতীয় পক্ষের AI সেবা Google Gemini ব্যবহার করে (কী পাঠানো হয় তা গোপনীয়তা নীতিতে আছে)।</li>
          <li>AI-সহায়তায় তৈরি বিষয়বস্তুর মানুষের যাচাই ধাপে ধাপে চলছে (দেখুন ২ নম্বর অংশ); কোনো বিষয়ের যাচাই শেষ না হওয়া পর্যন্ত সেটিকে অনুশীলন/খসড়া হিসেবে ধরুন এবং গুরুত্বপূর্ণ বিষয় পাঠ্যবই বা অফিসিয়াল উৎস থেকে মিলিয়ে নিন। Eduvelto যা প্রকাশ করে তার চূড়ান্ত দায়িত্ব প্রতিষ্ঠাতার।</li>
        </ul>
      </Section>

      <Section
        bn="৪. ভুল সংশোধন"
        en="4. Correcting mistakes"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Anyone who finds a mistake in the content can report it to the email on the contact page (ahmmizan23@gmail.com) — write which page, what is wrong, and what the correct information is.</li>
            <li>Once a mistake is confirmed, it is corrected and the correction is noted on the page.</li>
            <li>For a major mistake, a note with the correction date is added, so readers can see what changed.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>বিষয়বস্তুতে ভুল পেলে যে কেউ যোগাযোগ পাতার ইমেইলে (ahmmizan23@gmail.com) জানাতে পারেন — কোন পাতায়, কী ভুল, সঠিক তথ্য কী — তা লিখুন।</li>
          <li>ভুল নিশ্চিত হলে তা সংশোধন করা হয় এবং সংশোধনের কথা পাতায় উল্লেখ করা হয়।</li>
          <li>বড় ভুল হলে সংশোধনের তারিখসহ নোট দেওয়া হয়, যাতে পাঠক বুঝতে পারেন কী বদলেছে।</li>
        </ul>
      </Section>

      <Section
        bn="৫. স্বাধীনতা ও স্বার্থের সংঘাত"
        en="5. Independence and conflicts of interest"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Eduvelto’s content is not written under the influence of any advertiser, institution or exam authority.</li>
            <li>If any content is ever written in exchange for payment, it will be stated clearly — there is currently no such content.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>Eduvelto-র বিষয়বস্তু কোনো বিজ্ঞাপনদাতা, প্রতিষ্ঠান বা পরীক্ষা কর্তৃপক্ষের প্রভাবে লেখা হয় না।</li>
          <li>কোনো বিষয়বস্তু অর্থের বিনিময়ে লেখা হলে তা স্পষ্টভাবে জানানো হবে — বর্তমানে এমন কোনো বিষয়বস্তু নেই।</li>
        </ul>
      </Section>
    </PageShell>
  );
}
