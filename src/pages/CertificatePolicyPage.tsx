// Eduvelto — Certificate Policy (24 Nov 2026, brand-SEO wave 1, F-08;
// updated 2 Dec 2026: the Spoken certificate).
//
// The plain statement: Eduvelto issues exactly three kinds of
// certificate — the free practice-quiz certificate (a
// self-contained practice record), the English Course Learning
// Completion Certificate (unofficial) and the Eduvelto Speak
// course-completion certificate (Eduvelto's official
// course-completion certificate). NONE of them is a government or
// academic credential, a diploma, or a recognised qualification.
// Practice test scores are for self-assessment only and carry no
// recognised weight. Fully bilingual (24 Nov 2026 language
// system): headings + bodies in Bangla and English.
// Last updated 2 December 2026. Contact: ahmmizan23@gmail.com.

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

export default function CertificatePolicyPage() {
  const { t } = useLanguage();
  return (
    <PageShell titleBn="সার্টিফিকেট নীতি" titleEn="Certificate Policy — Eduvelto" wide>
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', lineHeight: 1.7 }}>
        {t({ bn: 'সর্বশেষ হালনাগাদ: ২ ডিসেম্বর ২০২৬।', en: 'Last updated: 2 December 2026.' })}
      </p>

      <Section
        bn="Eduvelto কোন সার্টিফিকেট দেয়"
        en="Which certificates Eduvelto issues"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>
              <strong>Free practice-quiz certificate:</strong> a self-contained record of a
              practice score, whose details live only in its own verify link — it carries no
              recognised value with any employer, institution or authority.
            </li>
            <li>
              <strong>English Course Learning Completion Certificate:</strong> an unofficial
              learning completion certificate, issued when a learner finishes all 12 lessons of
              a level and scores 70% or more in the final exam. It is not an official or
              academic certificate.
            </li>
            <li>
              <strong>Eduvelto Speak course-completion certificate:</strong> Eduvelto&rsquo;s
              official course-completion certificate, issued when a learner finishes all lessons
              of a Speak unit and scores 70% or more in the unit&rsquo;s final test. It is
              Eduvelto&rsquo;s own certificate — it is <strong>not</strong> a government
              certificate and <strong>not</strong> an academic credential.
            </li>
            <li>
              None of these is a diploma, a testimonial or any other kind of recognised
              qualification (credential). Eduvelto issues no other certificate of any kind.
            </li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>ফ্রি অনুশীলন-কুইজের সার্টিফিকেট:</strong> অনুশীলন নম্বরের একটি স্বয়ংসম্পূর্ণ
            রেকর্ড, যার তথ্য শুধু এর যাচাই লিংকেই থাকে — চাকরিদাতা, শিক্ষা প্রতিষ্ঠান বা কোনো
            কর্তৃপক্ষের কাছে এর কোনো স্বীকৃত মূল্য নেই।
          </li>
          <li>
            <strong>ইংরেজি কোর্সের Learning Completion Certificate:</strong> একটি অনানুষ্ঠানিক
            শিক্ষা-সমাপনী সার্টিফিকেট — কোনো লেভেলের ১২টি পাঠ শেষ করে চূড়ান্ত পরীক্ষায় ৭০%
            বা তার বেশি নম্বর পেলে দেওয়া হয়। এটি কোনো অফিসিয়াল বা একাডেমিক সার্টিফিকেট নয়।
          </li>
          <li>
            <strong>Eduvelto Speak কোর্স-সমাপনী সার্টিফিকেট:</strong> Eduvelto-র অফিসিয়াল
            কোর্স-সমাপনী সার্টিফিকেট — কোনো Speak ইউনিটের সব পাঠ শেষ করে চূড়ান্ত পরীক্ষায়
            ৭০% বা তার বেশি নম্বর পেলে দেওয়া হয়। এটি Eduvelto-র নিজের সার্টিফিকেট — এটি{' '}
            <strong>কোনো সরকারি সার্টিফিকেট নয়</strong> এবং <strong>কোনো একাডেমিক যোগ্যতাও
            নয়</strong>।
          </li>
          <li>
            এর কোনোটিই ডিপ্লোমা, সনদ বা অন্য কোনো ধরনের স্বীকৃত যোগ্যতা (credential) নয়।
            Eduvelto এর বাইরে আর কোনো সার্টিফিকেট দেয় না।
          </li>
        </ul>
      </Section>

      <Section
        bn="অনুশীলন পরীক্ষার নম্বর কী"
        en="What practice test scores mean"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Practice test scores, results and progress information are only for your own assessment — to understand how much you have learned, which topics you are weak in, and what the next step is.</li>
            <li>These scores and progress records carry no recognised value with employers, educational institutions or any authority.</li>
            <li>A practice test result is not an official exam result.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>অনুশীলন পরীক্ষার নম্বর, ফলাফল ও অগ্রগতির তথ্য শুধু আপনার নিজের মূল্যায়নের জন্য — আপনি কতটা শিখলেন, কোন বিষয়ে দুর্বল, পরের ধাপ কী — তা বোঝার জন্য।</li>
          <li>এই নম্বর বা অগ্রগতির তথ্যের চাকরিদাতা, শিক্ষা প্রতিষ্ঠান বা কোনো কর্তৃপক্ষের কাছে কোনো স্বীকৃত মূল্য নেই।</li>
          <li>অনুশীলন পরীক্ষার ফলাফল কোনো অফিসিয়াল পরীক্ষার ফলাফল নয়।</li>
        </ul>
      </Section>

      <Section
        bn="সার্টিফিকেট যাচাই করবেন কীভাবে"
        en="How to verify a certificate"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Scan the QR code on the certificate, or open its full verify link — the recipient, quiz or course and score are shown there. The details live only in that link, so an ID typed on its own cannot be verified.</li>
            <li>Check the spelling of your name before the final test: the certificate carries the name as entered, and a screenshot without the verify link proves nothing on its own.</li>
            <li>If a verify link shows no matching certificate, the link may be incomplete, or the QR code may not be from a genuine Eduvelto certificate — ask the holder for the full link.</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>সার্টিফিকেটের QR কোড স্ক্যান করুন, অথবা এর সম্পূর্ণ যাচাই লিংক খুলুন — সেখানে প্রাপকের নাম, কুইজ বা কোর্স ও নম্বর দেখা যাবে। তথ্য শুধু ওই লিংকেই থাকে, তাই শুধু আইডি লিখে যাচাই করা যায় না।</li>
          <li>চূড়ান্ত পরীক্ষার আগে নামের বানান মিলিয়ে নিন: সার্টিফিকেটে নাম যেভাবে লেখা হয়েছে সেভাবেই থাকবে, আর যাচাই লিংক ছাড়া শুধু ছবি (স্ক্রিনশট) কোনো প্রমাণ নয়।</li>
          <li>যাচাই লিংকে মিলে এমন সার্টিফিকেট না পেলে লিংকটি অসম্পূর্ণ হতে পারে, অথবা QR কোডটি আসল Eduvelto সার্টিফিকেটের নাও হতে পারে — ধারকের কাছে সম্পূর্ণ লিংকটি চান।</li>
        </ul>
      </Section>

      <Section
        bn="ভবিষ্যতে কি নতুন সার্টিফিকেট দেওয়া হবে?"
        en="Will new certificates be issued in future?"
        childrenEn={
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>No new certificate will be issued in future unless this policy is updated. If this policy changes, it will be announced on this page with a new date. The three certificates above are the only ones Eduvelto issues.</li>
            <li>If anyone claims to issue certificates in Eduvelto’s name, that is not from Eduvelto — if you receive such a claim, report it to the email on the contact page (ahmmizan23@gmail.com).</li>
          </ul>
        }
      >
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>ভবিষ্যতে নতুন কোনো সার্টিফিকেট দেওয়া হবে না, যতক্ষণ না এই নীতি হালনাগাদ করা হয়। এই নীতি বদলালে এই পাতায় নতুন তারিখসহ জানানো হবে। উপরের তিনটি সার্টিফিকেটই Eduvelto-র দেওয়া একমাত্র সার্টিফিকেট।</li>
          <li>কেউ যদি Eduvelto-র নামে সার্টিফিকেট দেওয়ার কথা বলে, তা Eduvelto-র পক্ষ থেকে নয় — এমন দাবি পেলে যোগাযোগ পাতার ইমেইলে (ahmmizan23@gmail.com) জানান।</li>
        </ul>
      </Section>
      <ThinGuideSection guide={TRUST_GUIDES['certificate-policy']} />
    </PageShell>
  );
}
