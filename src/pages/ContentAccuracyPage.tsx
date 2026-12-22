// Eduvelto — Content Accuracy Policy (24 Nov 2026, brand-SEO wave 1, F-08).
//
// A real page (route /content-accuracy, linked from the footer and
// /about). How accurate Eduvelto's information is, what "verified"
// means, and where to check important dates and fees. Fully bilingual
// (24 Nov 2026 language system): headings + bodies in Bangla and
// Truthful-review rewrite 19 Dec 2026 (AdSense P0), matching the
// editorial policy. Last updated 19 December 2026.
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

export default function ContentAccuracyPage() {
  const { t } = useLanguage();
  return (
    <PageShell titleBn="বিষয়বস্তুর নির্ভুলতা নীতি" titleEn="Content Accuracy Policy — Eduvelto" wide>
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', lineHeight: 1.7 }}>
        {t({
          bn: 'সর্বশেষ হালনাগাদ: ১৯ ডিসেম্বর ২০২৬। Eduvelto সঠিক তথ্য দেওয়ার চেষ্টা করে। এই নীতিতে লেখা আছে আমরা নির্ভুলতা কীভাবে ধরে রাখি এবং আমাদের সীমা কোথায়।',
          en: 'Last updated: 19 December 2026. Eduvelto tries to give accurate information. This policy explains how we maintain accuracy and where our limits are.',
        })}
      </p>

      <Section
        bn="১. নির্ভুলতার মান"
        en="1. Accuracy standard"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Factual information such as circulars, exam patterns, dates and fees is checked against an official source — an official circular, a textbook, or a publication of the relevant authority — and the source is stated where the page gives one.</li>
            <li>Checking of lessons and practice questions is an ongoing, batch-by-batch process. Some practice material is published before its full check is complete; treat it as practice/draft content and verify anything important against your textbook or the official source.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>বিজ্ঞপ্তি, পরীক্ষার ধরন, তারিখ ও ফির মতো তথ্যভিত্তিক বিষয় অফিসিয়াল উৎসের সঙ্গে মিলিয়ে দেখা হয় — অফিসিয়াল বিজ্ঞপ্তি, পাঠ্যবই বা সংশ্লিষ্ট কর্তৃপক্ষের প্রকাশনা — এবং পাতায় উৎস দেওয়া থাকলে সেটিই সেই ভিত্তি।</li>
          <li>পাঠ ও অনুশীলন প্রশ্নের যাচাই ধাপে ধাপে চলমান একটি প্রক্রিয়া। কিছু অনুশীলনী বিষয়বস্তু পুরো যাচাই শেষ হওয়ার আগেই প্রকাশ করা হয়; সেগুলোকে অনুশীলন/খসড়া হিসেবে ধরুন এবং গুরুত্বপূর্ণ কিছু হলে পাঠ্যবই বা অফিসিয়াল উৎস থেকে যাচাই করুন।</li>
        </ul>
      </Section>

      <Section
        bn="২. যাচাইয়ের লেবেল সম্পর্কে"
        en='2. What "verified" means'
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Eduvelto does not put a “verified” label on individual questions, and does not claim that all published material has completed teacher review.</li>
            <li>Where a page does state that information was checked against a named official source, that check has actually been done. The absence of such a statement means the item’s review may still be in progress.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>Eduvelto প্রতিটি প্রশ্নে আলাদা &ldquo;যাচাইকৃত&rdquo; লেবেল দেয় না, এবং প্রকাশিত সব বিষয়বস্তুর শিক্ষক যাচাই শেষ হয়েছে এমন দাবিও করে না।</li>
          <li>কোনো পাতায় নির্দিষ্ট অফিসিয়াল উৎসের সঙ্গে মিলিয়ে দেখার কথা বলা থাকলে, সেই যাচাই আসলেই করা হয়েছে। এমন কথা না থাকলে বুঝতে হবে ওই বিষয়ের যাচাই এখনো চলমান থাকতে পারে।</li>
        </ul>
      </Section>

      <Section
        bn="৩. পরীক্ষা-সংক্রান্ত তথ্য"
        en="3. Exam-related information"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Information about exam patterns, syllabuses or question types carries its source and date — so readers can tell when the information is from.</li>
            <li>Exam dates, fees and application deadlines can change over time — always verify them against the relevant authority’s official circular.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>পরীক্ষার ধরন, সিলেবাস বা প্রশ্নের ধরন-সংক্রান্ত তথ্যে উৎস ও তারিখ উল্লেখ করা হয় — যাতে পাঠক বুঝতে পারেন তথ্যটি কবের।</li>
          <li>পরীক্ষার তারিখ, ফি ও আবেদনের শেষ তারিখ সময়ের সঙ্গে বদলাতে পারে — এগুলো সবসময় সংশ্লিষ্ট কর্তৃপক্ষের অফিসিয়াল বিজ্ঞপ্তি থেকে যাচাই করুন।</li>
        </ul>
      </Section>

      <Section
        bn="৪. পুরনো তথ্য"
        en="4. Outdated information"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>When outdated or expired information is found, it is updated or corrected; where a page carries a date, that date shows when the information was last checked or updated.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>পুরনো বা মেয়াদোত্তীর্ণ তথ্য পেলে তা হালনাগাদ বা সংশোধন করা হয়; পাতায় তারিখ দেওয়া থাকলে তা থেকে বোঝা যায় তথ্যটি সর্বশেষ কবে যাচাই বা হালনাগাদ করা হয়েছে।</li>
        </ul>
      </Section>

      <Section
        bn="৫. ভুল জানালে কী কী লিখবেন"
        en="5. What to include when reporting a mistake"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>The page link and the exact line or question that looks wrong — a screenshot alone is hard to trace back to the page.</li>
            <li>What you believe is correct, and where you saw it (textbook chapter, official circular, or notice date), so the check can be repeated against the same source.</li>
            <li>Reports with a source are checked first; a report without one is still read, but the correction waits until it can be confirmed.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>পাতার লিংক এবং ঠিক কোন লাইন বা প্রশ্নটি ভুল মনে হচ্ছে — শুধু ছবি (স্ক্রিনশট) পাঠালে কোন পাতার তা খুঁজে পাওয়া কঠিন হয়।</li>
          <li>আপনার মতে সঠিক তথ্য কী, এবং কোথায় দেখেছেন (পাঠ্যবইয়ের অধ্যায়, অফিসিয়াল বিজ্ঞপ্তি বা নোটিশের তারিখ) — যাতে একই উৎস থেকে আবার যাচাই করা যায়।</li>
          <li>উৎসসহ জানানো ভুল আগে যাচাই করা হয়; উৎস ছাড়া জানালেও পড়া হয়, তবে নিশ্চিত না হওয়া পর্যন্ত সংশোধন অপেক্ষায় থাকে।</li>
        </ul>
      </Section>

      <Section
        bn="৬. ১০০% নির্ভুলতার নিশ্চয়তা নেই"
        en="6. No guarantee of 100% accuracy"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Despite our best efforts, mistakes can remain. Eduvelto does not guarantee 100% accuracy of its information.</li>
            <li>Before making an important decision — especially about exam dates, fees and eligibility — verify it against an official source.</li>
            <li>If you find a mistake, report it to the email on the contact page (ahmmizan23@gmail.com) — the correction process is described in the editorial policy.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>সর্বোচ্চ চেষ্টা সত্ত্বেও ভুল থাকতে পারে। Eduvelto তার তথ্যের ১০০% নির্ভুলতার নিশ্চয়তা দেয় না।</li>
          <li>গুরুত্বপূর্ণ সিদ্ধান্তের আগে — বিশেষ করে পরীক্ষার তারিখ, ফি ও যোগ্যতা — অফিসিয়াল উৎস থেকে যাচাই করুন।</li>
          <li>ভুল পেলে যোগাযোগ পাতার ইমেইলে (ahmmizan23@gmail.com) জানান — সংশোধনের প্রক্রিয়া সম্পাদকীয় নীতিতে লেখা আছে।</li>
        </ul>
      </Section>
      <ThinGuideSection guide={TRUST_GUIDES['content-accuracy']} />
    </PageShell>
  );
}
