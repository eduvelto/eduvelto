// Eduvelto — Terms & Conditions (Master Plan quick-wins, 23 Nov 2026).
//
// A real page (route /terms, linked from the footer). Honest terms for
// Eduvelto — the core platform (lessons, exams, library) is free;
// digital store products are paid (৳49–৳399, bKash/Nagad Send Money).
// Mirrors PrivacyPage's tone + structure (PageShell + Card + Section,
// bilingual Bangla + English throughout — 24 Nov 2026 language system).
// Contact: ahmmizan23@gmail.com. Dated 23 November 2026; payment
// passages updated 5 December 2026; AI/translation + advertising
// passages added 20 December 2026; paid Pro + refund/download-failure
// remedy section added 21 December 2026 (mirrors the store page's
// support-and-refunds wording, plus duplicate-payment refund).
//
// APPROVED by the owner 23 Nov 2026 06:57 ("onomoti dilam"), after a
// full parent check of the text for mistakes (none found). The visible
// draft notice was removed at merge prep; the page goes live with the
// post-cron deploy batch.
// Owner decisions recorded here (23 Nov 2026): an account is needed
// to read/study ("porar jnno o login kortr hobe") and to take exams
// ("exam dite obossoi login korte hobe"); hub/listing pages are public.
// Updated 22 Dec 2026 (owner cleanup order): free model test/quiz is
// guest-accessible with instant results; lessons, saved exams and
// saved progress still need an account — §3 wording aligned bn+en.
// No promises the platform cannot keep: no guaranteed exam results,
// admission, or any outcome; official circulars govern.
//
// Perplexity baseline refinements (23 Nov 2026, folded in):
//  - User content is SHORT and accurate: students cannot post or
//    upload anything. What users actually submit today is teacher
//    applications and correction reports/feedback (verified in
//    TeacherRegisterPage.tsx; no student posting/upload UI exists).
//  - Liability is PROPORTIONATE ("to the extent permitted by
//    applicable law"), never a blanket waiver or a zero cap based on
//    fees paid (there are no fees). Bangladesh law + competent
//    courts in Bangladesh, subject to mandatory rights.
//  - Privacy is summarised here and linked, not duplicated; Firebase
//    is named as the provider (see PrivacyPage).
// OWNER NOTES (in the delivery report, not solved in this draft):
//  - Minors can register: age/guardian arrangements should have
//    Bangladesh counsel review, not a checkbox alone (guardian
//    accounts exist in the design).
//  - Local counsel review is advisable for the enforceability of the
//    liability/disputes wording.

import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';

function Section({ bn, en, id, children }: { bn: string; en: string; id?: string; children: React.ReactNode }) {
  const { lang } = useLanguage();
  return (
    <Card style={{ marginBottom: 14 }}>
      <h2 id={id} style={{ fontSize: 18, color: 'var(--heading)', margin: '0 0 10px' }}>{lang === 'bn' ? bn : en}</h2>
      <div style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)' }}>{children}</div>
    </Card>
  );
}

export default function TermsPage() {
  const { lang, t } = useLanguage();
  return (
    <PageShell titleBn="শর্তাবলী" titleEn="Terms & Conditions — Eduvelto" wide>
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', lineHeight: 1.7 }}>
        {t({
          bn: 'সর্বশেষ হালনাগাদ: ২৩ ডিসেম্বর ২০২৬। Eduvelto বাংলাদেশের শিক্ষার্থীদের জন্য একটি শিক্ষা প্ল্যাটফর্ম — পাঠ, পরীক্ষা ও লাইব্রেরি সম্পূর্ণ বিনামূল্যে; ডিজিটাল স্টোরের প্রশ্নব্যাংক PDF (৳৪৯–৳৩৯৯) ও প্রশ্নপত্র জেনারেটরের Pro সুবিধা আলাদা করে কেনা যায়। এই শর্তাবলীতে বলা আছে Eduvelto ব্যবহারের নিয়ম, পেইড পণ্য ও ফেরতের নিয়ম, আপনার দায়িত্ব, আর আমরা কী দিতে পারি আর কী পারি না।',
          en: 'Last updated: 23 December 2026. Eduvelto is an education platform for students of Bangladesh — lessons, exams and the library are completely free; digital question-bank PDFs in the store (৳49–৳399) and the Question Paper Generator Pro features can be bought separately. These terms explain the rules of using Eduvelto, the rules for paid products and refunds, your responsibilities, and what we can and cannot provide.',
        })}
      </p>

      <Section bn="১. সেবা — পাঠ ও পরীক্ষা বিনামূল্যে" en="1. Service — lessons and exams are free">
        {lang === 'bn' ? (
          <>
            <p style={{ margin: 0 }}>
              Eduvelto পরিচালনা করেন Founder &amp; CEO Ali Hasan Mohammed Mizan — যোগাযোগ:
              ahmmizan23@gmail.com। এই শর্তাবলী ২৩ নভেম্বর ২০২৬ থেকে কার্যকর।
            </p>
            <p style={{ margin: '10px 0 0' }}>
              পাঠ পড়া, পরীক্ষা দেওয়া ও লাইব্রেরি ব্যবহার সম্পূর্ণ বিনামূল্যে — এর জন্য কোনো
              ফি নেই। পেইড জিনিস শুধু এগুলো: ডিজিটাল স্টোরের প্রশ্নব্যাংক PDF (৳৪৯–৳৩৯৯),
              প্রশ্নপত্র জেনারেটরের Pro সুবিধা ও কাস্টম প্রশ্নপত্র সেবা — বিস্তারিত পরের
              অংশে। বাংলাদেশে পেমেন্ট বিকাশ/নগদ Send Money-তে হয়, আর প্রমাণ হিসেবে
              TrxID জমা দিতে হয়। নির্বাচিত কিছু পণ্যে Gumroad-এর বাইরের USD চেকআউটও
              আছে; সেই কেনাকাটা Gumroad-এ সম্পন্ন হয়, দাম আগেই দেখানো হয়, ডেলিভারি
              Gumroad দেয় এবং সেই চেকআউটে Gumroad-এর শর্ত ও ফেরত প্রক্রিয়া প্রযোজ্য।
              Eduvelto নিজে কার্ডের তথ্য সংগ্রহ করে না, আর কোনো পেমেন্ট স্বয়ংক্রিয়ভাবে
              নবায়নও হয় না।
            </p>
          </>
        ) : (
          <>
            <p style={{ margin: 0 }}>
              Eduvelto is run by Founder &amp; CEO Ali Hasan Mohammed Mizan — contact:
              ahmmizan23@gmail.com. These terms are effective from 23 November 2026.
            </p>
            <p style={{ margin: '10px 0 0' }}>
              Reading lessons, taking exams and using the library are completely free —
              there is no fee for them. The only paid things are: digital question-bank
              PDFs in the store (৳49–৳399), the Question Paper Generator Pro features,
              and the custom question-paper service — details in the next section.
              Bangladesh payment is by bKash/Nagad Send Money, with the TrxID submitted as
              proof. Selected products also offer an external USD checkout handled by
              Gumroad; that purchase is completed on Gumroad, its price is shown before you
              pay, delivery is by Gumroad, and Gumroad&apos;s terms and refund process apply
              to that checkout. Eduvelto itself does not collect card information, and no
              payment renews automatically.
            </p>
          </>
        )}
      </Section>

      <Section bn="২. পেইড পণ্য, Pro ও ফেরত (রিফান্ড)" en="2. Paid products, Pro & refunds" id="paid-refunds">
        {lang === 'bn' ? (
          <>
            <p style={{ margin: 0 }}>
              <strong>কী কী পেইড:</strong> (ক) স্টোরের ডিজিটাল প্রশ্নব্যাংক PDF (৳৪৯–৳৩৯৯);
              (খ) প্রশ্নপত্র জেনারেটরের Pro সুবিধা — জলছাপ ছাড়া পরিষ্কার PDF, প্রতিষ্ঠানের
              লোগো ও Answer Key শিট (প্রতি পেপার ৳৪৯, Teacher Monthly ৳১৯৯/মাস, আর
              শ্রেণি/বিষয়/বান্ডেলভিত্তিক বার্ষিক প্যাকেজ — মূল্য ও মেয়াদ{' '}
              <Link to="/pricing">মূল্যের পাতায়</Link> দেওয়া আছে); (গ) কাস্টম প্রশ্নপত্র সেবা
              (৳৪৯/পেপার — আমরা হাতে বানিয়ে PDF পাঠিয়ে দিই)। ফ্রি স্তরে প্রতি মাসে
              জলছাপসহ সীমিত সংখ্যক পেপার বানানো যায়; Pro কিনলে সেই সীমা ও জলছাপ থাকে না
              (প্যাকেজ অনুযায়ী)। পেমেন্ট যাচাই (TrxID) শেষে Pro চালু হয় বা ডাউনলোড
              খুলে যায়; মাসিক/বার্ষিক মেয়াদ চালু হওয়ার দিন থেকে গণনা হয়, আর মেয়াদ শেষে
              নিজে থেকে টাকা কাটা হয় না — আবার কিনলেই কেবল নবায়ন হয়।
            </p>
            <ul style={{ margin: '10px 0 0', paddingLeft: 20 }}>
              <li>
                <strong>ডাউনলোড ব্যর্থ হলে:</strong> পেমেন্টের পর PDF ডাউনলোড না হলে,
                লিংক কাজ না করলে বা ফাইল নষ্ট/অসম্পূর্ণ হলে প্রথমে সঠিক ফাইলটি আবার দেওয়া
                হবে (প্রতিস্থাপন) — পণ্যের নাম ও TrxIDসহ যোগাযোগ করুন (যোগাযোগ পাতা বা
                ahmmizan23@gmail.com)। সঠিক, কাজের ফাইল দেওয়া সম্ভব না হলে সেই পণ্যের
                টাকা ফেরত দেওয়া হবে।
              </li>
              <li>
                <strong>ভুল পণ্য গেলে:</strong> কেনা পণ্যের বদলে ভুল ফাইল/ভুল পণ্য গেলে
                সঠিকটি দেওয়া হবে; সঠিকটি দেওয়া সম্ভব না হলে টাকা ফেরত দেওয়া হবে।
              </li>
              <li>
                <strong>দ্বৈত (ডুপ্লিকেট) পেমেন্ট:</strong> একই কেনাকাটায় ভুল করে দুবার
                টাকা পাঠালে, যাচাইয়ের পর অতিরিক্ত পেমেন্টটি ফেরত দেওয়া হবে — দুটি
                TrxIDই জানান।
              </li>
              <li>
                <strong>Pro চালু না হলে:</strong> পেমেন্ট যাচাইয়ের পরও Pro চালু না হলে
                জানান — চালু করে দেওয়া হবে; চালু করা সম্ভব না হলে টাকা ফেরত দেওয়া হবে।
                কাস্টম প্রশ্নপত্র পৌঁছে দেওয়া সম্ভব না হলেও একই নিয়ম।
              </li>
              <li>
                <strong>সফল ডাউনলোডের পর:</strong> ডিজিটাল ফাইল সফলভাবে ডাউনলোড হয়ে
                গেলে (বা Pro দিয়ে পরিষ্কার পেপার ডাউনলোড করা হলে) মন বদল, প্রয়োজন শেষ
                বা ভুল করে কেনার কারণে ফেরত দেওয়া হয় না — ব্যতিক্রম শুধু উপরের
                ত্রুটিপূর্ণ/ভুল পণ্যের ক্ষেত্রে, যেখানে প্রতিস্থাপন সম্ভব হয়নি। যে
                পণ্যে ফ্রি স্যাম্পল আছে, কেনার আগে সেটি দেখে নিন।
              </li>
              <li>
                <strong>সময়সীমা:</strong> অভিযোগ পাওয়ার পর ৩ কর্মদিবসের মধ্যে
                যাচাই করে সিদ্ধান্ত জানানো হবে। ফেরত অনুমোদিত হলে ৭ কর্মদিবসের
                মধ্যে টাকা পাঠানো হবে।
              </li>
              <li>
                ফেরত অনুমোদিত হলে টাকা পাঠানো হবে যাচাই করা পেমেন্টের মাধ্যমেই
                (বিকাশ/নগদ), পেমেন্টের প্রমাণ (TrxID) মিলিয়ে। ভুয়া TrxID বা অন্যের
                পেমেন্টের দাবিতে ফেরত দেওয়া হবে না।
              </li>
            </ul>
          </>
        ) : (
          <>
            <p style={{ margin: 0 }}>
              <strong>What is paid:</strong> (a) digital question-bank PDFs in the store
              (৳49–৳399); (b) the Question Paper Generator Pro features — a clean PDF
              without watermark, your institution&apos;s logo and an Answer Key sheet
              (৳49 per paper, Teacher Monthly ৳199/month, and annual class / subject /
              bundle packages — prices and durations are on the{' '}
              <Link to="/pricing">Pricing page</Link>); (c) the custom question-paper
              service (৳49/paper — we build it by hand and send the PDF). The free tier
              allows a limited number of watermarked papers per month; Pro removes that
              limit and the watermark (as per the package). Pro is activated, or the
              download opens, after the payment (TrxID) is verified; a monthly/annual
              term runs from the day of activation, and nothing is charged automatically
              when it ends — it renews only if you buy again.
            </p>
            <ul style={{ margin: '10px 0 0', paddingLeft: 20 }}>
              <li>
                <strong>If a download fails:</strong> if after payment the PDF will not
                download, the link does not work, or the file is damaged/incomplete, we
                will first provide the correct file again (a replacement) — contact us
                with the product name and TrxID (Contact page or ahmmizan23@gmail.com).
                If a correct, working file cannot be provided, the price of that product
                will be refunded.
              </li>
              <li>
                <strong>If you receive the wrong product:</strong> if a wrong file or
                wrong product is delivered instead of what you bought, the correct one
                will be provided; if that is not possible, the price will be refunded.
              </li>
              <li>
                <strong>Duplicate payment:</strong> if you accidentally pay twice for the
                same purchase, the extra payment will be refunded after verification —
                send us both TrxIDs.
              </li>
              <li>
                <strong>If Pro is not activated:</strong> if Pro is still not active
                after your payment is verified, tell us — it will be activated; if
                activation is not possible, the price will be refunded. The same applies
                if a custom question paper cannot be delivered.
              </li>
              <li>
                <strong>After a successful download:</strong> once a digital file has
                been downloaded successfully (or a clean paper has been downloaded with
                Pro), no refund is given for a change of mind, no longer needing it, or
                buying by mistake — the only exception is a defective or wrong product
                above, where a replacement was not possible. Where a product has a free
                sample, please view it before buying.
              </li>
              <li>
                <strong>Timeline:</strong> we check and reply with a decision
                within 3 working days of a complaint. If a refund is approved,
                it is sent within 7 working days.
              </li>
              <li>
                An approved refund is sent through the verified payment channel
                (bKash/Nagad), matched against the payment proof (TrxID). No refund is
                given for a fake TrxID or a claim on someone else&apos;s payment.
              </li>
            </ul>
          </>
        )}
      </Section>

      <Section bn="৩. অ্যাকাউন্ট ও লগইন" en="3. Accounts & login">
        {lang === 'bn' ? (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>
              ফ্রি মডেল টেস্ট ও কুইজ লগইন ছাড়াই দেওয়া যায়, সাথে সাথে ফলাফল ও ব্যাখ্যাসহ।
              পাঠ পড়তে, সংরক্ষিত পরীক্ষা দিতে ও নিজের অগ্রগতি সংরক্ষণ করতে অ্যাকাউন্ট লাগে।
            </li>
            <li>
              হাব ও তালিকার পাতা (যেমন বিষয়, বইয়ের তালিকা) সবার জন্য উন্মুক্ত — সেগুলো দেখতে
              লগইন লাগে না।
            </li>
            <li>
              অ্যাকাউন্ট খুলতে সঠিক তথ্য দিন। ১৮ বছরের কম শিক্ষার্থীর ক্ষেত্রে অভিভাবকের সম্মতি
              ও লিংকের নিয়ম প্রযোজ্য — বিস্তারিত গোপনীয়তা নীতিতে আছে।
            </li>
            <li>
              আপনার অ্যাকাউন্টের নিরাপত্তা আপনার দায়িত্ব — পাসওয়ার্ড কারো সঙ্গে ভাগ করবেন না,
              আর আপনার অ্যাকাউন্ট দিয়ে যা করা হয় তার দায় আপনার।
            </li>
            <li>
              এই শর্ত ভাঙলে, ভুয়া তথ্য দিলে বা প্ল্যাটফর্মের ক্ষতি করলে অ্যাকাউন্ট সাময়িকভাবে
              সীমিত বা স্থায়ীভাবে বন্ধ করা হতে পারে — গুরুতর ক্ষেত্রে মালিকের সিদ্ধান্তই
              চূড়ান্ত।
            </li>
          </ul>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>
              Free model tests and quizzes can be taken without login, with instant results
              and explanations. An account is needed to read lessons, take saved exams and
              keep your progress saved.
            </li>
            <li>
              Hub and listing pages (such as subjects and book lists) are open to everyone —
              no login is needed to view them.
            </li>
            <li>
              Give correct information when opening an account. For students under 18, the
              guardian consent and linking rules apply — details are in the privacy policy.
            </li>
            <li>
              Your account's security is your responsibility — do not share your password with
              anyone, and you are responsible for what is done with your account.
            </li>
            <li>
              If you break these terms, give false information, or harm the platform, your
              account may be temporarily limited or permanently closed — in serious cases,
              the owner's decision is final.
            </li>
          </ul>
        )}
      </Section>

      <Section bn="৪. গ্রহণযোগ্য ব্যবহার" en="4. Acceptable use">
        {lang === 'bn' ? (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>প্ল্যাটফর্মের ক্ষতি করা, অপব্যবহার করা বা অন্যের ক্ষতি করা যাবে না।</li>
            <li>সাইট থেকে তথ্য গণহারে কপি করা (scraping) বা স্বয়ংক্রিয়ভাবে তোলা যাবে না।</li>
            <li>অন্য কারো পরিচয়ে অ্যাকাউন্ট খোলা বা অন্য কারো সেজে ব্যবহার করা যাবে না।</li>
          </ul>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>The platform must not be harmed, misused, or used to harm others.</li>
            <li>Information must not be copied from the site in bulk (scraping) or taken automatically.</li>
            <li>An account must not be opened in someone else's identity, or used pretending to be someone else.</li>
          </ul>
        )}
      </Section>

      <Section bn="৫. আপনি যা জমা দেন" en="5. What you submit">
        {lang === 'bn' ? (
          <>
            <p style={{ margin: 0 }}>
              শিক্ষার্থীরা Eduvelto-তে প্রকাশ্যে কিছু পোস্ট করতে পারে না। আপনি যা জমা দিতে পারেন
              তা হলো: শিক্ষক হওয়ার আবেদন, ভুল সংশোধনের প্রতিবেদন, মতামত ও যোগাযোগ ফর্মের
              বার্তা, স্টোর/Pro অর্ডারের পেমেন্টের বিবরণ (নাম, মোবাইল নম্বর, TrxID) এবং
              স্টোর অভিযোগে পেমেন্ট-প্রমাণের ছবি — এ ছাড়া আর কিছু নয়।
            </p>
            <p style={{ margin: '10px 0 0' }}>
              আপনি যা জমা দেন তার মালিকানা আপনারই থাকে। জমা দিয়ে আপনি আমাদের শুধু সেইটুকু
              অনুমতি দেন যা দরকার — আবেদন যাচাই, ভুল ঠিক করা ও দেখানো, আর নিয়ম রক্ষার জন্য
              পর্যালোচনা (moderation)। বেআইনি, অন্যের অধিকার লঙ্ঘন করে, বা আপত্তিকর কিছু জমা
              দেওয়া যাবে না; এমন কিছু পেলে তা সরিয়ে দেওয়া হবে। আপত্তিকর কিছু দেখলে জানান:
              ahmmizan23@gmail.com।
            </p>
          </>
        ) : (
          <>
            <p style={{ margin: 0 }}>
              Students cannot post anything publicly on Eduvelto. What you can submit is: a
              teacher application, a correction report, feedback and contact-form messages,
              store/Pro order payment details (name, mobile number, TrxID), and a
              payment-proof image with a store complaint — nothing else.
            </p>
            <p style={{ margin: '10px 0 0' }}>
              What you submit remains yours. By submitting, you give us only the permission
              needed — to check the application, fix and show corrections, and review for
              rule-keeping (moderation). Nothing unlawful, violating someone else's rights, or
              objectionable may be submitted; if such a thing is found, it will be removed.
              If you see something objectionable, report it: ahmmizan23@gmail.com.
            </p>
          </>
        )}
      </Section>

      <Section bn="৬. তথ্যের নির্ভুলতা — কোনো গ্যারান্টি নেই" en="6. Accuracy — no guarantee of results">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            আমাদের পাঠ ও প্রশ্ন শেখা ও অনুশীলনের জন্য, যত্ন করে যাচাই করা হয় — তবু তাতে ভুল
            থাকতে পারে, আর সময়ের সঙ্গে তা পুরোনোও হতে পারে। ব্যবহারের আগে অফিসিয়াল সিলেবাস
            ও সর্বশেষ পরীক্ষার বিজ্ঞপ্তির সঙ্গে মিলিয়ে নিন। Eduvelto নম্বর, পাস, ভর্তি, চাকরি
            বা অন্য কোনো পরীক্ষার ফলাফলের গ্যারান্টি দেয় না। চাকরি ও ভর্তির ক্ষেত্রে সরকারি
            বিজ্ঞপ্তি ও অফিসিয়াল সার্কুলারই চূড়ান্ত — সিদ্ধান্ত নেওয়ার আগে সেগুলো দেখে নিন।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Our lessons and questions are for learning and practice, carefully checked — yet
            they may contain mistakes, and may become outdated over time. Before use, check
            them against the official syllabus and the latest exam notice. Eduvelto does not
            guarantee marks, passing, admission, jobs, or any other exam result. For jobs and
            admissions, government notices and official circulars are final — read them
            before deciding.
          </p>
        )}
      </Section>

      <Section bn="৭. AI ও অনুবাদ টুল এবং বিজ্ঞাপন" en="7. AI and translation tools, and advertising">
        {lang === 'bn' ? (
          <>
            <p style={{ margin: 0 }}>
              AI PDF Summarizer, AI Math Solver, AI Grammar Checker ও AI Resume Tailor টুলে
              আপনি যে লেখা দেন তা তৃতীয় পক্ষের AI সেবা <strong>Google Gemini</strong>-তে
              পাঠানো হয় (Eduvelto-র নিজস্ব Cloudflare Worker হয়ে)। অনুবাদ টুলের লেখা{' '}
              <strong>MyMemory</strong>-তে, প্রয়োজনে <strong>Google Translate</strong>-এ
              পাঠানো হয়। বিস্তারিত গোপনীয়তা নীতিতে আছে। ব্যক্তিগত বা সংবেদনশীল তথ্য —
              ফোন নম্বর, ঠিকানা, পাসওয়ার্ড — এসব টুলে লিখবেন না।
            </p>
            <p style={{ margin: '10px 0 0' }}>
              AI ও অনুবাদের ফলাফল ভুল বা অসম্পূর্ণ হতে পারে — পরীক্ষা, আবেদন বা গুরুত্বপূর্ণ
              কাজে ব্যবহারের আগে নিজে যাচাই করুন। এসব টুল সবসময় পাওয়া যাবে এমন গ্যারান্টি
              নেই, আর অপব্যবহার ঠেকাতে দৈনিক ব্যবহারের সীমা প্রযোজ্য হতে পারে।
            </p>
            <p style={{ margin: '10px 0 0' }}>
              বিজ্ঞাপন: সাইটে এখনো কোনো বিজ্ঞাপন-ইউনিট দেখানো হয় না। তবে পাবলিক পাতায়
              Google AdSense-এর adsbygoogle.js স্ক্রিপ্ট লোড হয় (পেজ লোডের পর প্রথম
              স্ক্রল/স্পর্শ/ক্লিকে, অথবা প্রায় ১০ সেকেন্ড পর) এবং ads.txt ফাইল আছে —
              বিস্তারিত গোপনীয়তা নীতির ৫ ও ৮ নম্বর অংশে। বিজ্ঞাপন-ইউনিট চালু হলে
              আমাদের কোড শুধু নন-পার্সোনালাইজড বিজ্ঞাপন অনুরোধ করবে; পরীক্ষা চলাকালীন
              কোনো বিজ্ঞাপন দেখানো হবে না।
            </p>
          </>
        ) : (
          <>
            <p style={{ margin: 0 }}>
              In the AI PDF Summarizer, AI Math Solver, AI Grammar Checker and AI Resume Tailor
              tools, the text you enter is sent to the third-party AI service{' '}
              <strong>Google Gemini</strong> (through Eduvelto&apos;s own Cloudflare Worker).
              Text in the translation tool is sent to <strong>MyMemory</strong>, and if needed
              to <strong>Google Translate</strong>. Details are in the Privacy Policy. Do not
              enter personal or sensitive information — phone numbers, addresses, passwords —
              in these tools.
            </p>
            <p style={{ margin: '10px 0 0' }}>
              AI and translation results can be wrong or incomplete — check them yourself before
              using them in exams, applications or important work. These tools are not guaranteed
              to be available at all times, and a daily usage limit may apply to prevent misuse.
            </p>
            <p style={{ margin: '10px 0 0' }}>
              Advertising: no ad unit is shown on the site yet. However, on public pages
              Google AdSense&apos;s adsbygoogle.js script loads (on your first scroll,
              touch or click after the page loads, or about 10 seconds after load) and the
              ads.txt file is present — see sections 5 and 8 of the Privacy Policy. When ad
              units are switched on, our code will request only non-personalised ads; no
              ads will be shown during exams.
            </p>
          </>
        )}
      </Section>

      <Section bn="৮. মেধাস্বত্ব" en="8. Intellectual property">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            Eduvelto-র পাঠ ও প্রশ্ন শেখার জন্য বিনামূল্যে ব্যবহার করা যায়। এগুলো বিক্রি করা,
            নিজের নামে চালানো বা নিজের ব্র্যান্ড হিসেবে ব্যবহার করা যাবে না। অন্যের কনটেন্ট
            ব্যবহার করলে তার উৎস উল্লেখ করতে হবে।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Eduvelto's lessons and questions may be used for free for learning. They may not
            be sold, passed off as your own, or used as your own brand. If you use someone
            else's content, its source must be mentioned.
          </p>
        )}
      </Section>

      <Section bn="৯. গোপনীয়তা" en="9. Privacy">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            আপনার অ্যাকাউন্টের তথ্য (নাম, ইমেইল, শ্রেণি/বর্ষ) ও শেখার তথ্য (পাঠ, পরীক্ষা,
            ফলাফল, অগ্রগতি) শুধু আপনার পড়াশোনা দেখানো, অগ্রগতি সংরক্ষণ ও অ্যাকাউন্টের
            নিরাপত্তার জন্য ব্যবহার হয় — তথ্য Firebase-এর মাধ্যমে সংরক্ষিত ও সুরক্ষিত থাকে।
            শিক্ষার্থীর ব্যক্তিগত তথ্য কখনো বিক্রি করা হয় না। বিস্তারিত জানতে দেখুন{' '}
            <Link to="/privacy-policy">গোপনীয়তা নীতি</Link> — তথ্য কী সংগ্রহ করা হয়, কীভাবে ব্যবহার
            হয় আর কীভাবে সুরক্ষিত থাকে, তা সেখানেই লেখা আছে।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Your account information (name, email, class/year) and learning information
            (lessons, exams, results, progress) are used only to show your studies, save your
            progress, and keep your account secure — the data is stored and protected
            through Firebase. A student's personal data is never sold. For details, see the{' '}
            <Link to="/privacy-policy">Privacy Policy</Link> — what data is collected, how it is used,
            and how it is protected is written there.
          </p>
        )}
      </Section>

      <Section bn="১০. শর্তাবলীর পরিবর্তন" en="10. Changes to these terms">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            এই শর্তাবলী বদলালে নতুন সংস্করণ তারিখসহ এখানেই প্রকাশ করা হবে। বড় কোনো পরিবর্তন
            হলে অ্যাকাউন্টধারীদের জানানো হবে।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            If these terms change, the new version will be published here with the date.
            Account holders will be told about any big change.
          </p>
        )}
      </Section>

      <Section bn="১১. দায় ও বিরোধ" en="11. Liability & disputes">
        {lang === 'bn' ? (
          <>
            <p style={{ margin: 0 }}>
              Eduvelto-র মূল সেবা (পাঠ ও পরীক্ষা) বিনামূল্যে দেওয়া হয়, আর আমরা যথাসাধ্য চেষ্টা করি সাইটটি সচল ও নির্ভুল
              রাখতে — তবু কোনো বাধা, ভুল বা পুরোনো তথ্যের কারণে ক্ষতি হলে আমাদের দায় প্রযোজ্য
              আইনে যতটুকু অনুমোদিত, ততটুকুর মধ্যেই সীমিত থাকবে; এই শর্তাবলী আপনার আইনগত
              বাধ্যতামূলক অধিকার কেড়ে নেয় না।
            </p>
            <p style={{ margin: '10px 0 0' }}>
              এই শর্তাবলী বাংলাদেশের আইন অনুযায়ী পরিচালিত হবে, আর কোনো বিরোধ বাংলাদেশের
              উপযুক্ত আদালতে নিষ্পত্তি হবে। বিরোধ দেখা দিলে প্রথমে লিখিতভাবে জানান — আমরা
              সমাধানের চেষ্টা করব।
            </p>
          </>
        ) : (
          <>
            <p style={{ margin: 0 }}>
              Eduvelto's core service (lessons and exams) is given free, and we try our best to keep the site running and
              accurate — yet if any interruption, mistake, or outdated information causes
              harm, our liability will stay limited to what applicable law allows; these
              terms do not take away your mandatory legal rights.
            </p>
            <p style={{ margin: '10px 0 0' }}>
              These terms are governed by the laws of Bangladesh, and any dispute will be
              settled in the competent courts of Bangladesh. If a dispute arises, first
              inform us in writing — we will try to resolve it.
            </p>
          </>
        )}
      </Section>

      <Section bn="১২. যোগাযোগ" en="12. Contact">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            শর্তাবলী নিয়ে কোনো প্রশ্ন থাকলে লিখুন: <strong>ahmmizan23@gmail.com</strong>
            <br />
            Eduvelto — Founder &amp; CEO: Ali Hasan Mohammed Mizan
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Questions about the terms? Write to: <strong>ahmmizan23@gmail.com</strong>
            <br />
            Eduvelto — Founder &amp; CEO: Ali Hasan Mohammed Mizan
          </p>
        )}
      </Section>
    </PageShell>
  );
}
