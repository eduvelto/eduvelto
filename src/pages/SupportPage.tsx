// Eduvelto — "Support Eduvelto" page (Phase 3, 25 Nov 2026,
// feature/ssg-bilingual-support).
//
// Core learning is free — this page explains that and invites
// VOLUNTARY support. Donors send money via bKash / Nagad to the
// owner's number; the TrxID form + Supporters Wall arrive with
// Commit 2 (donations collection + rules). No donor phone number
// is ever asked for or shown. Rocket and Bank Transfer are coming
// soon — no numbers are invented for them (see lib/donations.ts).
//
// SSR-safe: the wall + form fetch Firestore in effects only, so
// the prerendered page is the static shell + methods.

import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import DonationMethods from '../components/DonationMethods';
import DonationForm from '../components/DonationForm';
import SupportersWall from '../components/SupportersWall';
import ThinGuideSection from '../components/ThinGuideSection';
import { TRUST_GUIDES } from '../lib/thinLane5Guides';

export default function SupportPage() {
  const { t } = useLanguage();
  return (
    <PageShell titleBn="Eduvelto-কে সহায়তা করুন" titleEn="Support Eduvelto">
      <p style={{ lineHeight: 1.8 }}>
        {t({
          bn: 'Eduvelto-র মূল সেবা — পড়া, পরীক্ষা, লাইব্রেরি, অভিধান ও টুল — বিনামূল্যে। শুধু ডিজিটাল স্টোরের PDF ও প্রশ্নপত্রের Pro সুবিধা পেইড। সহায়তা সম্পূর্ণ স্বেচ্ছামূলক: সহায়তা না করলেও মূল সেবা ফ্রি থাকবে।',
          en: 'Eduvelto core services — lessons, exams, the library, the dictionary and the tools — are free. Only the digital store PDFs and question-paper Pro features are paid. Support is entirely voluntary: core services stay free whether you give or not.',
        })}
      </p>
      <p style={{ lineHeight: 1.8 }}>
        {t({
          bn: 'আপনার সহায়তা যায় সাইট চালু রাখতে — হোস্টিং ও সার্ভার খরচ, নতুন বই ও প্রশ্ন তৈরি, এবং শিক্ষক-যাচাইয়ের কাজে। ছোট সহায়তাও বড় কাজে লাগে।',
          en: 'Your support goes to keeping the site running — hosting and server costs, creating new books and questions, and teacher verification work. Even a small contribution helps a lot.',
        })}
      </p>

      <h2 style={{ fontSize: 20, margin: '28px 0 10px' }}>{t({ bn: 'সহায়তা ছাড়াও যেভাবে পাশে থাকতে পারেন', en: 'Ways to help besides giving' })}</h2>
      <p style={{ lineHeight: 1.8 }}>{t({ bn: 'টাকা না দিয়েও Eduvelto-কে অনেকভাবে সাহায্য করা যায়। কোনো পাঠ বা প্রশ্নে ভুল দেখলে যোগাযোগ পেজে জানান — সঠিক তথ্য সবার জন্য সবচেয়ে বড় সহায়তা। সহপাঠী, শিক্ষক বা অভিভাবকদের কাছে দরকারি পেজের লিংক শেয়ার করুন, বিশেষ করে পরীক্ষা ও ভর্তির সময়। আপনি শিক্ষক হলে প্রশ্ন যাচাইয়ে অংশ নেওয়ার আগ্রহ জানাতে পারেন।', en: 'You can help Eduvelto in many ways without giving money. If you spot an error in a lesson or question, report it on the contact page — correct information is the biggest help for everyone. Share useful page links with classmates, teachers or guardians, especially around exams and admissions. If you are a teacher, you can express interest in helping verify questions.' })}</p>
      <p style={{ lineHeight: 1.8 }}>{t({ bn: 'সহায়তা করলে আপনার নাম Supporters Wall-এ দেখা যেতে পারে, তবে ফোন নম্বর কখনো প্রকাশ করা হয় না। ভুল নম্বরে টাকা পাঠিয়ে ফেললে বা TrxID মিলতে সমস্যা হলে যোগাযোগ পেজে লেনদেনের তথ্যসহ লিখুন। সহায়তা সম্পূর্ণ স্বেচ্ছামূলক এবং এর বিনিময়ে কোনো বিশেষ সুবিধা বা ফলাফলের প্রতিশ্রুতি দেওয়া হয় না।', en: 'If you give, your name may appear on the Supporters Wall, but your phone number is never published. If you sent money to a wrong number or your TrxID does not match, write on the contact page with the transaction details. Support is entirely voluntary, and no special benefit or result is promised in return.' })}</p>
      <h2 style={{ fontSize: 20, margin: '28px 0 10px' }}>
        {t({ bn: 'কীভাবে সহায়তা করবেন', en: 'How to support' })}
      </h2>
      <ol style={{ lineHeight: 1.9, paddingLeft: 20 }}>
        <li>
          {t({
            bn: 'নিচে দেওয়া বিকাশ/নগদ নম্বরে Send Money করুন — নম্বরটি কপি বাটনে কপি করা যায়। ',
            en: 'Send Money to the bKash/Nagad number shown below — the Copy button copies it. ',
          })}
          <Link to="/whatsapp" style={{ fontWeight: 700 }}>
            {t({ bn: 'পেমেন্ট করে WhatsApp-এ জানান', en: 'Let us know on WhatsApp after paying' })}
          </Link>
        </li>
        <li>
          {t({
            bn: 'পেমেন্টের TrxID (লেনদেন আইডি) সংরক্ষণ করুন — বিকাশ/নগদ অ্যাপে পাবেন।',
            en: 'Keep the payment TrxID (transaction ID) — you will find it in the bKash/Nagad app.',
          })}
        </li>
        <li>
          {t({
            bn: 'নিচের ফর্মে আপনার নাম, টাকার পরিমাণ ও TrxID লিখুন — আপনার নাম Supporters Wall-এ দেখা যাবে। ফোন নম্বর চাওয়া হয় না।',
            en: 'Fill in the form below with your name, the amount and the TrxID — your name will appear on the Supporters Wall. No phone number is asked for.',
          })}
        </li>
      </ol>

      <h2 style={{ fontSize: 20, margin: '28px 0 10px' }}>
        {t({ bn: 'পেমেন্ট মাধ্যম', en: 'Payment methods' })}
      </h2>
      <DonationMethods />

      <h2 style={{ fontSize: 20, margin: '28px 0 10px' }}>
        {t({ bn: 'আপনার সহায়তা জানান', en: 'Record your support' })}
      </h2>
      <DonationForm />

      <h2 style={{ fontSize: 20, margin: '28px 0 10px' }}>
        {t({ bn: 'Supporters Wall', en: 'Supporters Wall' })}
      </h2>
      <SupportersWall />

      <Card style={{ marginTop: 28 }}>
        <p style={{ margin: 0, lineHeight: 1.7 }}>
          {t({
            bn: 'সহায়তা করতে না পারলেও সমস্যা নেই — বন্ধুদের সঙ্গে Eduvelto শেয়ার করলেও অনেক সাহায্য হয়। কোনো প্রশ্ন থাকলে যোগাযোগ পৃষ্ঠায় লিখুন।',
            en: 'If you cannot support financially, no problem — sharing Eduvelto with friends helps a lot too. For any question, write on the contact page.',
          })}
        </p>
        <p style={{ margin: '10px 0 0' }}>
          <Link to="/contact" style={{ fontWeight: 600 }}>
            {t({ bn: 'যোগাযোগ →', en: 'Contact →' })}
          </Link>
        </p>
      </Card>
      <ThinGuideSection guide={TRUST_GUIDES['support']} />
    </PageShell>
  );
}
