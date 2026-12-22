// Eduvelto — typing practice / Typing Speed Test.
//
// Canonical tool URL: /tools/typing-speed-test. The older
// /jobs/grade-11-20/typing URL 301-redirects here (16 Dec 2026
// alias consolidation), so this page carries both the general
// speed-test intent and the government-job practice context.

import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import ShareButton from '../components/ShareButton';
import JobTypingSimulator from '../components/JobTypingSimulator';
import { useLanguage } from '../i18n/LanguageContext';

export default function JobTypingPage({ variant = 'tool' }: { variant?: 'tool' | 'job' }) {
  const { t, lang } = useLanguage();
  const isTool = variant === 'tool';
  return (
    <PageShell
      titleBn={isTool ? 'টাইপিং গতি পরীক্ষা' : 'টাইপিং অনুশীলন'}
      titleEn={isTool ? 'Typing Speed Test' : 'Typing practice'}
      wide
      maxWidth={1240}
    >
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'টুলস' : 'Tools', to: '/tools' },
          { label: lang === 'bn' ? 'টাইপিং গতি পরীক্ষা' : 'Typing Speed Test' },
        ]}
      />
      <p style={{ margin: '0 0 12px', color: 'var(--muted)', lineHeight: 1.7 }}>
        {t({
          bn: 'বাংলা ও ইংরেজি অনুচ্ছেদ টাইপ করে গতি (শব্দ/মিনিট), নির্ভুলতা ও ভুলের সংখ্যা দেখুন। সরকারি চাকরির টাইপিং অনুশীলনের জন্যও এটি ব্যবহার করা যায়; তবে এটি অনুশীলন, কর্তৃপক্ষের ব্যবহারিক পরীক্ষার হুবহু অনুলিপি নয়।',
          en: 'Type Bangla and English passages to see your speed in words per minute, accuracy and error count. It also works for government-job typing practice, but it is practice — not an exact replica of an authority practical test.',
        })}
      </p>
      <p style={{ margin: '0 0 12px' }}>
        <Link to="/jobs/grade-11-20" style={{ fontWeight: 600 }}>
          {t({ bn: 'সরকারি চাকরি (১১–২০ গ্রেড) প্রস্তুতি →', en: 'Government Jobs (Grades 11–20) preparation →' })}
        </Link>
      </p>
      <div style={{ margin: '0 0 16px' }}>
        <ShareButton />
      </div>
      <JobTypingSimulator />
      <section aria-label={t({ bn: 'টাইপিং গতি পরীক্ষার গাইড', en: 'Typing Speed Test guide' })} style={{ marginTop: 24, lineHeight: 1.8 }}>
        <h2 style={{ fontSize: 19, margin: '0 0 8px' }}>
          {t({ bn: 'কীভাবে পরীক্ষা করবেন', en: 'How to take the test' })}
        </h2>
        <ol style={{ paddingLeft: 20, margin: '0 0 12px' }}>
          <li>{t({ bn: 'ভাষা বেছে নিন — বাংলা বা ইংরেজি। বাংলায় Avro বা Bijoy বিন্যাস বেছে নেওয়া যায়।', en: 'Choose Bangla or English. For Bangla, choose the Avro or Bijoy layout.' })}</li>
          <li>{t({ bn: 'সহজ, মাঝারি বা কঠিন স্তর এবং একটি অনুচ্ছেদ বেছে নিন।', en: 'Choose an easy, medium or hard level and a passage.' })}</li>
          <li>{t({ bn: 'নিচের ঘরে অনুচ্ছেদটি টাইপ করুন। প্রথম অক্ষর লিখলেই সময় গণনা শুরু হয়; পেস্ট করা যায় না।', en: 'Type the passage in the box below. Timing starts with the first character; pasting is disabled.' })}</li>
          <li>{t({ bn: 'শব্দ/মিনিট, নির্ভুলতা, ভুল ও সময় দেখুন, তারপর আবার শুরু করে আগের ফলাফলের সঙ্গে মিলিয়ে দেখুন।', en: 'Read your WPM, accuracy, errors and time, then restart and compare with your previous result.' })}</li>
          <li>{t({ bn: 'অনুচ্ছেদ শেষ হলে চাইলে নাম লিখে ফলাফল সার্টিফিকেট (PNG) ডাউনলোড করুন বা ফলাফল কপি করে শেয়ার করুন। কার্ডে গতি, নির্ভুলতা, তারিখ ও একটি ফলাফল কোড থাকে।', en: 'When the passage is finished, optionally add your name and download a result certificate (PNG), or copy the result to share it. The card shows speed, accuracy, date and a result code.' })}</li>
        </ol>
        <p style={{ margin: '0 0 12px' }}>
          {t({
            bn: 'উদাহরণ: ২ মিনিটে ২৫০টি সঠিক অক্ষর টাইপ করলে গতি হয় (২৫০ ÷ ৫) ÷ ২ = ২৫ শব্দ/মিনিট। শুধু গতির দিকে না তাকিয়ে নির্ভুলতাও দেখুন — ভুল বেশি হলে ব্যবহারিক পরীক্ষায় ফলাফল খারাপ হতে পারে।',
            en: 'Example: typing 250 correct characters in 2 minutes gives (250 ÷ 5) ÷ 2 = 25 WPM. Watch accuracy as well as speed — many errors can hurt a practical-test result.',
          })}
        </p>
        <h3 style={{ fontSize: 16, margin: '16px 0 6px' }}>{t({ bn: 'সাধারণ প্রশ্ন', en: 'Common questions' })}</h3>
        <p style={{ margin: '0 0 8px' }}>
          <strong>{t({ bn: 'বাংলা টাইপিং কি Avro ও Bijoy দুটোতেই করা যায়?', en: 'Can I practise Bangla in both Avro and Bijoy?' })}</strong>{' '}
          {t({ bn: 'হ্যাঁ, বিন্যাস বেছে নেওয়া যায়। কোন বিন্যাস অফিসিয়াল, তা সংশ্লিষ্ট বিজ্ঞপ্তি থেকে যাচাই করুন।', en: 'Yes, you can choose the layout. Check the relevant circular to confirm which layout is official.' })}
        </p>
        <p style={{ margin: '0 0 8px' }}>
          <strong>{t({ bn: 'এই ফলাফল কি চাকরির পরীক্ষার ফলাফলের সমান?', en: 'Is this result the same as a job-test result?' })}</strong>{' '}
          {t({ bn: 'না, এটি অনুশীলনের ফলাফল। আসল পরীক্ষার নিয়ম, সময় ও মূল্যায়ন কর্তৃপক্ষ অনুযায়ী আলাদা হতে পারে।', en: 'No, this is a practice result. Rules, timing and scoring in a real test can differ by authority.' })}
        </p>
        <p style={{ margin: 0 }}>
          <strong>{t({ bn: 'ফলাফল সার্টিফিকেটের কোডটি কী?', en: 'What is the code on the result certificate?' })}</strong>{' '}
          {t({ bn: 'কোডটি কার্ডে ছাপা নাম, গতি, নির্ভুলতা ও তারিখ থেকে তৈরি, তাই কোডটি কার্ডের তথ্যের সঙ্গে মেলে। এটি সরকারি বা সার্ভার-যাচাইকৃত সনদ নয় এবং পরিচয় যাচাই করে না।', en: 'The code is made from the name, speed, accuracy and date printed on the card, so it matches the card’s data. It is not an official or server-verified certificate and does not verify identity.' })}
        </p>
        <h3 style={{ fontSize: 16, margin: '16px 0 6px' }}>{t({ bn: 'ফলাফল পড়বেন কীভাবে, গতি বাড়াবেন কীভাবে', en: 'How to read your result and build speed' })}</h3>
        <p style={{ margin: '0 0 8px' }}>
          {t({
            bn: 'শুধু শব্দ/মিনিটের সংখ্যাটি দেখবেন না, নির্ভুলতার সঙ্গে মিলিয়ে পড়ুন। গতি বেশি কিন্তু ভুলও বেশি হলে ব্যবহারিক পরীক্ষায় সেই গতি কাজে আসে না, কারণ ভুল সংশোধনেই সময় চলে যায়। অনুশীলনের সময় প্রথমে নির্ভুলতাকে লক্ষ্য করুন: ধীরে, কিবোর্ডের দিকে না তাকিয়ে, সঠিক আঙুলে সঠিক চাবি চাপার অভ্যাস করুন। ভুল হলে থেমে ফিরে গিয়ে ঠিক করার বদলে এগিয়ে যাওয়ার অভ্যাস করুন, কারণ পরীক্ষায় পেছনে ফেরা সময় নষ্ট করে। প্রতিদিন অল্প সময়ের নিয়মিত অনুশীলন সপ্তাহে একদিনের লম্বা অনুশীলনের চেয়ে বেশি কাজে দেয়, আর একই অনুচ্ছেদ বারবার টাইপ করলে মুখস্থ হয়ে গতি বাড়তি দেখায় বলে অনুচ্ছেদ বদলে বদলে অনুশীলন করুন।',
            en: 'Do not read the words-per-minute figure alone; read it together with accuracy. High speed with many errors does not help in a practical test, because the time goes into correcting mistakes. In practice, aim at accuracy first: type slowly, without looking at the keyboard, building the habit of the right finger on the right key. When you make a mistake, practise moving on instead of stopping to go back and fix it, because going back wastes time in a test. A short daily practice helps more than one long session a week, and typing the same passage repeatedly inflates speed through memorisation, so rotate passages as you practise.',
          })}
        </p>
        <p style={{ margin: 0 }}>
          {t({
            bn: 'বাংলা ও ইংরেজি দুটোতেই পরীক্ষা থাকলে দুটোই আলাদা করে অনুশীলন করুন, কারণ এক ভাষার গতি অন্য ভাষায় সরাসরি কাজে আসে না — যুক্তাক্ষর ও মাত্রার কারণে বাংলা টাইপিংয়ের ছন্দ আলাদা। ফলাফল লিখে রাখুন তারিখসহ, তাহলে কয়েক সপ্তাহে অগ্রগতি নিজেই দেখতে পাবেন এবং কোন ধরনের অনুচ্ছেদে ভুল বেশি হচ্ছে তাও ধরা পড়বে। পরীক্ষার আগে সংশ্লিষ্ট বিজ্ঞপ্তিতে সময়, ভাষা ও বিন্যাসের শর্ত আবার মিলিয়ে নিন, কারণ কর্তৃপক্ষভেদে নিয়ম বদলাতে পারে।',
            en: 'If your test covers both Bangla and English, practise each separately, because speed in one language does not transfer directly to the other — conjunct letters and the headline give Bangla typing a different rhythm. Keep a dated record of your results, so over a few weeks you can see the progress yourself and notice which kinds of passage produce the most errors. Before the test, check the time, language and layout conditions in the relevant circular again, because rules can differ by authority.',
          })}
        </p>
      </section>
    </PageShell>
  );
}
