// Eduvelto — Copyright Policy.
//
// Route /copyright-policy, linked from the footer. Bangla + English.
// What this page states: Eduvelto's own content belongs to Eduvelto;
// practice questions and question banks are Eduvelto's own work;
// Eduvelto does not claim ownership of anyone else's books or material;
// paid store PDFs must not be copied or redistributed; how to report
// a copyright problem. Last updated 8 December 2026.
// Contact: ahmmizan23@gmail.com.

import { PageShell } from '../components/PageShell';
import { Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';

function Section({ bn, en, children }: { bn: string; en: string; children: React.ReactNode }) {
  const { lang } = useLanguage();
  return (
    <Card style={{ marginBottom: 14 }}>
      <h2 style={{ fontSize: 18, color: 'var(--heading)', margin: '0 0 10px' }}>{lang === 'bn' ? bn : en}</h2>
      <div style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)' }}>{children}</div>
    </Card>
  );
}

export default function CopyrightPolicyPage() {
  const { lang, t } = useLanguage();
  return (
    <PageShell titleBn="কপিরাইট নীতি" titleEn="Copyright Policy — Eduvelto" wide>
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', lineHeight: 1.7 }}>
        {t({
          bn: 'সর্বশেষ হালনাগাদ: ৮ ডিসেম্বর ২০২৬। এই নীতিতে বলা আছে Eduvelto-র কনটেন্টের মালিকানা কার, আপনি কী করতে পারবেন আর কী পারবেন না, আর কপিরাইট সমস্যা দেখলে কী করবেন।',
          en: 'Last updated: 8 December 2026. This policy explains who owns Eduvelto content, what you may and may not do with it, and what to do if you see a copyright problem.',
        })}
      </p>

      <Section bn="১. Eduvelto-র নিজের কনটেন্ট" en="1. Eduvelto's own content">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            এই সাইটের পাঠ, অনুশীলনী প্রশ্ন, প্রশ্নব্যাংক, টুল, অভিধান ও অন্যান্য কনটেন্ট Eduvelto-র
            নিজের তৈরি — এগুলোর কপিরাইট Eduvelto-র। নিজের পড়াশোনার জন্য এগুলো ব্যবহার করতে পারেন;
            অনুমতি ছাড়া এগুলো কপি করে অন্য কোথাও প্রকাশ করা, বিক্রি করা বা বিতরণ করা যাবে না।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            The lessons, practice questions, question banks, tools, dictionary and other content on
            this site are Eduvelto's own work — their copyright belongs to Eduvelto. You may use
            them for your own studies; you may not copy, publish, sell or distribute them elsewhere
            without permission.
          </p>
        )}
      </Section>

      <Section bn="২. স্টোরের PDF" en="2. Store PDFs">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            স্টোর থেকে কেনা প্রশ্নব্যাংক PDF শুধু আপনার নিজের ব্যবহারের জন্য। কেনা PDF অন্য কারো সঙ্গে
            ভাগ করা, গ্রুপে আপলোড করা, প্রিন্ট করে বিক্রি করা বা অন্য কোনোভাবে বিতরণ করা যাবে না।
            কেনার আগে পণ্যের বিবরণ ভালো করে দেখে নিন — ফাইলে ত্রুটি থাকলে আমাদের জানান।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            A question-bank PDF bought from the store is for your own use only. Do not share a
            bought PDF with others, upload it to groups, print it for sale, or distribute it in
            any other way. Please check the product description carefully before buying — if there
            is a fault in the file, let us know.
          </p>
        )}
      </Section>

      <Section bn="৩. অন্যের বই ও কনটেন্ট" en="3. Other people's books and content">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            Eduvelto অন্য কারো বই, পাঠ্যবই বা কনটেন্টের মালিকানা দাবি করে না। জাতীয় শিক্ষাক্রমের
            বই বা অন্য কোনো প্রকাশকের বই এখানে থাকলে তা শুধু তথ্য ও লিংক হিসেবে থাকে — মূল বইয়ের
            মালিকানা সংশ্লিষ্ট প্রকাশক বা কর্তৃপক্ষের। Eduvelto-র প্রশ্নব্যাংকগুলো Eduvelto-র
            নিজের তৈরি অনুশীলনী প্রশ্ন, কোনো বোর্ডের প্রশ্নপত্র নয়।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Eduvelto does not claim ownership of anyone else's books, textbooks or content. If a
            national curriculum book or another publisher's book appears here, it is listed only as
            information with a link — the original book belongs to its publisher or authority.
            Eduvelto's question banks are Eduvelto's own practice questions, not any board's
            question papers.
          </p>
        )}
      </Section>

      <Section bn="৪. আপনি যা জমা দেন" en="4. What you submit">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            আপনি সাইটে যা লেখেন বা জমা দেন (যেমন মতামত, প্রশ্ন, সংশোধনের পরামর্শ) — তার কপিরাইট
            আপনারই থাকে। তবে সাইটটি চালানো ও উন্নত করার জন্য আপনি Eduvelto-কে তা ব্যবহারের অনুমতি
            দিচ্ছেন। অন্যের কপিরাইট করা লেখা বা ছবি অনুমতি ছাড়া জমা দেবেন না।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            What you write or submit on the site (such as feedback, questions or correction
            suggestions) remains your copyright. But by submitting it you allow Eduvelto to use it
            to run and improve the site. Do not submit someone else's copyrighted writing or
            images without permission.
          </p>
        )}
      </Section>

      <Section bn="৫. কপিরাইট সমস্যা জানান" en="5. Report a copyright problem">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            এই সাইটে আপনার কপিরাইট করা কোনো কনটেন্ট অনুমতি ছাড়া আছে বলে মনে হলে আমাদের লিখুন:
            <strong> ahmmizan23@gmail.com</strong> — কোন পাতায়, কোন অংশটুকু, আর আপনি যে এর
            মালিক তার প্রমাণসহ। আমরা যাচাই করে উপযুক্ত ব্যবস্থা নেবো — প্রয়োজনে কনটেন্টটি সরিয়ে
            দেওয়া হবে।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            If you believe your copyrighted content appears on this site without permission, write
            to us: <strong>ahmmizan23@gmail.com</strong> — with the page, the exact part, and
            proof that you own it. We will check and take appropriate action — removing the
            content if needed.
          </p>
        )}
      </Section>

      <Section bn="৬. অনুমতি চাইলে বা অভিযোগ জানালে কী লিখবেন" en="6. What to write when asking permission or reporting">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            অনুমতি চাইলে লিখুন কোন পাতার কোন অংশ, কোথায় ও কী কাজে ব্যবহার করতে চান, এবং তা
            বাণিজ্যিক কি না। কপিরাইট অভিযোগে লিখুন পাতার লিংক, ঠিক কোন অংশটুকু আপনার, আর
            মালিকানার প্রমাণ। দুটোই পাঠান <strong>ahmmizan23@gmail.com</strong> ঠিকানায় — তথ্য
            অসম্পূর্ণ থাকলে যাচাই শেষ হতে দেরি হতে পারে, আর উত্তর না পাওয়া পর্যন্ত অনুমতি
            পেয়েছেন বলে ধরে নেবেন না।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            To ask permission, write which part of which page you want to use, where and for
            what, and whether the use is commercial. For a copyright complaint, write the page
            link, the exact part that is yours, and proof of ownership. Send either to{' '}
            <strong>ahmmizan23@gmail.com</strong> — incomplete details can delay the check, and
            do not assume permission until you receive a reply.
          </p>
        )}
      </Section>

      <Section bn="৭. নীতির পরিবর্তন" en="7. Changes to this policy">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            এই নীতি বদলালে নতুন সংস্করণ এখানেই প্রকাশ করা হবে, তারিখসহ।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            If this policy changes, the new version will be published here, with the date.
          </p>
        )}
      </Section>

      <Section bn="৮. যোগাযোগ" en="8. Contact">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            কপিরাইট নিয়ে কোনো প্রশ্ন থাকলে লিখুন: <strong>ahmmizan23@gmail.com</strong>
            <br />
            Eduvelto — Founder &amp; CEO: Ali Hasan Mohammed Mizan
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Questions about copyright? Write to: <strong>ahmmizan23@gmail.com</strong>
            <br />
            Eduvelto — Founder &amp; CEO: Ali Hasan Mohammed Mizan
          </p>
        )}
      </Section>
    </PageShell>
  );
}
