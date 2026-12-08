// Eduvelto — FAQ (site-wide).
//
// Route /faq, linked from the footer. Bangla + English.
// Answers only what the site itself does — no counts, no invented
// claims. Tool-specific and admission-unit questions live on those
// pages; this page links to them instead of copying them.
// Last updated 8 December 2026. Contact: ahmmizan23@gmail.com.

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

export default function FaqPage() {
  const { lang, t } = useLanguage();
  return (
    <PageShell titleBn="সচরাচর প্রশ্ন" titleEn="Frequently Asked Questions — Eduvelto" wide>
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', lineHeight: 1.7 }}>
        {t({
          bn: 'Eduvelto সম্পর্কে সবচেয়ে বেশি জিজ্ঞাসিত প্রশ্নের উত্তর। কোনো টুল বা ভর্তি ইউনিটের নির্দিষ্ট প্রশ্নের উত্তর সেই টুল বা ইউনিটের পাতায় আছে।',
          en: 'Answers to the most-asked questions about Eduvelto. Questions about a specific tool or admission unit are answered on that tool or unit page.',
        })}
      </p>

      <Section bn="Eduvelto কি সম্পূর্ণ বিনামূল্যে?" en="Is Eduvelto completely free?">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            মূল প্ল্যাটফর্ম — পাঠ, পরীক্ষা, লাইব্রেরি, অভিধান, টুল — সম্পূর্ণ বিনামূল্যে, চিরদিনের
            জন্য। শুধু ডিজিটাল স্টোরের প্রশ্নব্যাংক PDF আলাদা করে কিনতে হয়, আর প্রশ্নপত্র বানানোর
            Pro সুবিধা (পরিষ্কার PDF, DOCX) পেইড।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            The core platform — lessons, exams, library, dictionary, tools — is completely free,
            forever. Only the digital store's question-bank PDFs are bought separately, and the
            question-paper Pro features (clean PDF, DOCX) are paid.
          </p>
        )}
      </Section>

      <Section bn="অ্যাকাউন্ট ছাড়া কি ব্যবহার করা যায়?" en="Can I use it without an account?">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            হ্যাঁ, অনেক কিছু অ্যাকাউন্ট ছাড়াই দেখা যায় — হোমপেজ, টুল, অভিধান, খবর। তবে পাঠ পড়া ও
            পরীক্ষা দেওয়ার জন্য লগইন করতে হয়, যাতে আপনার অগ্রগতি ও ফলাফল সংরক্ষিত থাকে।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Yes, much of it works without an account — the homepage, tools, dictionary and news.
            But reading lessons and taking exams needs a login, so your progress and results are saved.
          </p>
        )}
      </Section>

      <Section bn="প্রশ্নপত্র বানানো কীভাবে কাজ করে?" en="How does the question paper maker work?">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            প্রশ্নপত্র জেনারেটরে বোর্ড, শ্রেণি, বিষয় ও অধ্যায় বেছে প্রশ্নপত্র বানানো যায়। ফ্রি
            ব্যবহারে মাসে ৩টি ওয়াটারমার্কযুক্ত পেপার পাওয়া যায়। একটি পরিষ্কার পেপার ৳৪৯, শিক্ষক
            মাসিক Pro ৳১৯৯। হাতে বানানো কাস্টম পেপারও ৳৪৯/পেপার — সেটি আমাদের টিম বানিয়ে দেয়।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            In the question paper generator you pick a board, class, subject and chapter to build
            a paper. Free use gives 3 watermarked papers a month. One clean paper is ৳49, Teacher
            Monthly Pro is ৳199. A hand-built custom paper is also ৳49/paper — our team builds it.
          </p>
        )}
      </Section>

      <Section bn="স্টোর থেকে কিনবো কীভাবে?" en="How do I buy from the store?">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            পছন্দের PDF বেছে বিকাশ বা নগদ Send Money-তে পেমেন্ট করুন, তারপর TrxID জমা দিন। যাচাই
            শেষে ডাউনলোড লিংক দেওয়া হয়। কোনো সমস্যা হলে WhatsApp-এ লিখুন।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Pick a PDF, pay by bKash or Nagad Send Money, then submit the TrxID. After verification
            you get the download link. If anything goes wrong, write to us on WhatsApp.
          </p>
        )}
      </Section>

      <Section bn="লাইব্রেরিতে কী আছে?" en="What is in the library?">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            লাইব্রেরিতে শ্রেণিভিত্তিক প্রশ্নব্যাংক বই আছে — প্রতিটি বইয়ের প্রশ্ন পড়া যায়, বইয়ের
            PDF সাইটেই পড়তে হয়, ডাউনলোড করা যায় না। লাইব্রেরির বইগুলো Eduvelto-র নিজের তৈরি
            অনুশীলনী প্রশ্ন, কোনো বোর্ডের প্রশ্নপত্র নয়।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            The library holds class-wise question-bank books — you can read each book's questions,
            and the book PDF is read on the site itself, not downloaded. Library books are
            Eduvelto's own practice questions, not any board's question papers.
          </p>
        )}
      </Section>

      <Section bn="সার্টিফিকেট কি সরকারি?" en="Are the certificates government certificates?">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            না। Eduvelto-র সার্টিফিকেট (যেমন Speak সার্টিফিকেট ও প্রত্যয়নপত্র মেকারের সার্টিফিকেট)
            Eduvelto-র নিজের দেওয়া — এগুলো কোনো সরকারি বা একাডেমিক সার্টিফিকেট নয়।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            No. Eduvelto certificates (such as the Speak certificate and the testimonial
            certificate maker's certificate) are Eduvelto's own — they are not government or
            academic certificates.
          </p>
        )}
      </Section>

      <Section bn="প্রশ্নে ভুল থাকলে কী করবো?" en="What if a question has a mistake?">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            প্রশ্নে ভুল দেখলে সংশোধনের পরামর্শ পাঠান — যাচাইয়ের পর সঠিক সংশোধন গৃহীত হলে ৭ দিনের
            ফ্রি Pro সুবিধা দেওয়া হয়। ভুল প্রশ্নের উত্তর মুখস্থ করবেন না — সংশোধন না হওয়া
            পর্যন্ত প্রশ্নটি যাচাইয়ের অপেক্ষায় থাকে।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            If you spot a mistake in a question, send a correction suggestion — if the correction
            is verified and accepted, you get 7 days of free Pro. Do not memorise a wrong
            question's answer — until it is fixed, the question waits for verification.
          </p>
        )}
      </Section>

      <Section bn="মোবাইলে অ্যাপ হিসেবে ব্যবহার করা যায়?" en="Can I use it as an app on my phone?">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            হ্যাঁ — সাইটটি মোবাইলে অ্যাপের মতো ইনস্টল করা যায়। অ্যাপ ইনস্টল / আপডেট পাতা থেকে
            ইনস্টল করুন।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Yes — the site can be installed on your phone like an app. Install it from the
            Install / update app page.
          </p>
        )}
      </Section>

      <Section bn="আরও প্রশ্ন থাকলে?" en="More questions?">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            লিখুন: <strong>ahmmizan23@gmail.com</strong> — অথবা যোগাযোগ পাতার ফরমটি ব্যবহার করুন।
            <br />
            Eduvelto — Founder &amp; CEO: Ali Hasan Mohammed Mizan
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Write to: <strong>ahmmizan23@gmail.com</strong> — or use the form on the Contact page.
            <br />
            Eduvelto — Founder &amp; CEO: Ali Hasan Mohammed Mizan
          </p>
        )}
      </Section>
    </PageShell>
  );
}
