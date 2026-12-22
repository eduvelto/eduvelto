// Eduvelto — About page (Phase 2, Step 2).
//
// About Eduvelto + the Founder section. The biography is the text the
// owner approved on 20 Nov 2026 (21:08, both languages), with the
// private-tuition clause omitted per his public-details rule (20 Nov
// 22:54: never write in public details that he does private tuition;
// Madrasa teaching stays). The CEO badge is shown here because this is
// the owner's official Founder section — it is visual only and grants
// nothing (founder profile, 20 Nov 21:53).
// Owner decisions 21 Nov 07:24 (ui/premium-polish): DOB (21 Feb 2005)
// shown, factual date only, no age; birthplace NOT shown (not approved);
// phone number NOT shown on the founder profile (email only); no
// LinkedIn (not created); no team section (no real members to list);
// Planned-feature lines removed 20 Dec 2026 (AdSense trust draft):
// About describes only what exists today.

import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { useLanguage } from '../i18n/LanguageContext';

function CeoBadge() {
  return (
    <span
      style={{
        display: 'inline-block',
        background: '#D9A441',
        color: '#142b3b',
        fontWeight: 800,
        fontSize: 13,
        letterSpacing: 1,
        padding: '3px 10px',
        borderRadius: 999,
        marginLeft: 8,
        verticalAlign: 'middle',
        whiteSpace: 'nowrap',
      }}
    >
      ★ CEO
    </span>
  );
}

export default function AboutPage() {
  const { lang, t } = useLanguage();
  return (
    <PageShell titleBn="Eduvelto সম্পর্কে" titleEn="About Eduvelto">
      <p style={{ fontSize: 17, lineHeight: 1.7 }}>
        <strong>Eduvelto</strong> — {t({ bn: 'সীমা ছাড়িয়ে শিখুন, দিগন্ত পেরিয়ে এগিয়ে যান', en: 'Learn Without Limits, Grow Beyond Horizons' })}.
      </p>
      <p style={{ lineHeight: 1.7 }}>
        {t({
          bn: 'Eduvelto বাংলাদেশের শিক্ষার্থীদের জন্য একটি ডিজিটাল শিক্ষা প্ল্যাটফর্ম। এখানে পাঠ, পরীক্ষা ও ডিজিটাল লাইব্রেরি এক জায়গায় — সম্পূর্ণ বিনামূল্যে — বাংলায় ও ইংরেজিতে — যাতে দেশের যেকোনো প্রান্তের শিক্ষার্থী সীমা ছাড়িয়ে শিখতে পারে.',
          en: 'Eduvelto is a digital education platform for students of Bangladesh. It brings together lessons, exams and a digital library in one place — completely free — in Bangla and in English — so that a student anywhere in the country can learn without limits, without cost standing in the way.',
        })}
      </p>
      <h2 style={{ fontFamily: "'EduDigits','Poppins','Hind Siliguri',system-ui,sans-serif", fontSize: 20, color: 'var(--heading)', margin: '28px 0 12px' }}>{t({ bn: 'যা যা আছে', en: 'What Eduvelto offers' })}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
        <div className="ev-card ev-card-hover">
          <Link to="/jobs" style={{ fontWeight: 700, color: 'var(--heading)' }}>{t({ bn: 'চাকরি প্রস্তুতি', en: 'Job Preparation' })}</Link>
          <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14 }}>{t({ bn: 'বিসিএস, ব্যাংক, প্রাথমিক শিক্ষক, NTRCA ও অন্যান্য চাকরির পরীক্ষার প্রস্তুতি।', en: 'Preparation for BCS, bank, primary teacher, NTRCA and other job exams.' })}</p>
        </div>
        <div className="ev-card ev-card-hover">
          <Link to="/admissions" style={{ fontWeight: 700, color: 'var(--heading)' }}>{t({ bn: 'ভর্তি প্রস্তুতি', en: 'Admission Preparation' })}</Link>
          <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14 }}>{t({ bn: 'জাতীয় বিশ্ববিদ্যালয়সহ বিশ্ববিদ্যালয় ভর্তি পরীক্ষার প্রস্তুতি।', en: 'University admission preparation, including National University.' })}</p>
        </div>
        <div className="ev-card ev-card-hover">
          <Link to="/library" style={{ fontWeight: 700, color: 'var(--heading)' }}>{t({ bn: 'ডিজিটাল লাইব্রেরি', en: 'Digital Library' })}</Link>
          <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14 }}>{t({ bn: 'বই, প্রশ্নোত্তর ও সহজ ব্যাখ্যাসহ পরীক্ষার প্রস্তুতি (শ্রেণি ৮, ৯–১০, এইচএসসি, মাদ্রাসা ও কারিগরি)।', en: 'Exam preparation with books, Q&A and simple explanations (Class 8, 9–10, HSC, Madrasa and Technical).' })}</p>        </div>
        <div className="ev-card ev-card-hover">
          <Link to="/directory" style={{ fontWeight: 700, color: 'var(--heading)' }}>{t({ bn: 'শিক্ষা নির্দেশিকা', en: 'Education Directory' })}</Link>
          <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14 }}>{t({ bn: 'ধাপে ধাপে বিষয় ও বই খুঁজুন: শিক্ষার ধারা → বোর্ড → প্রোগ্রাম → শ্রেণি → বিষয়।', en: 'Find subjects and books step by step: education stream → board → programme → class → subject.' })}</p>
        </div>
        <div className="ev-card ev-card-hover">
          <Link to="/exam" style={{ fontWeight: 700, color: 'var(--heading)' }}>{t({ bn: 'পরীক্ষা', en: 'Exams' })}</Link>
          <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14 }}>{t({ bn: 'বিনামূল্যে পরীক্ষা ও ফলাফল।', en: 'Free exams and results.' })}</p>
        </div>
        {/* 28 Nov 2026 (completeness audit): the Routine / smart study
            planning and Personal AI Teacher cards are hidden until
            those features exist — they showed a "coming soon" state. */}
      </div>

      {/* What Eduvelto is + what Eduvelto is NOT (24 Nov 2026,
          brand-SEO wave 1, trust draft §1): no displayed counts
          (owner no-numbers rule, 1 Dec 2026). Only classes with
          books are named (28 Nov 2026: Class 1–5 and 6–8 have no
          books, so they are not listed). */}
      <p style={{ marginTop: 20, lineHeight: 1.7 }}>
        {t({
          bn: 'আজ Eduvelto-তে আছে ডিজিটাল লাইব্রেরি, বিসিএস ইংরেজি প্রশ্ন ও Opportunity Hub-এ অফিসিয়াল উৎসের লিংকসহ সুযোগের তালিকা। শ্রেণি ৮, ৯–১০, এইচএসসি, মাদ্রাসা ও কারিগরি ধারার বই লাইব্রেরিতে আছে; এগুলো Eduvelto-র নিজের তৈরি প্রশ্নব্যাংক। NCTB পাঠ্যবই Eduvelto-র নয় — লাইব্রেরিতে কোনো NCTB বই থাকলে তা শুধু বইয়ের তথ্য ও NCTB-র অফিসিয়াল লিংক হিসেবে থাকে, বইটি এখানে হোস্ট করা হয় না। পরীক্ষা মূলত MCQ-ভিত্তিক। ফ্রি মডেল টেস্ট ও কুইজ লগইন ছাড়াই দেওয়া যায়; পাঠ পড়া, সংরক্ষিত পরীক্ষা ও অগ্রগতি সংরক্ষণের জন্য অ্যাকাউন্ট লাগে। লাইব্রেরি ও তথ্যভিত্তিক পাতা সবার জন্য উন্মুক্ত।',
          en: 'Eduvelto today: a digital library, BCS English questions and Opportunity Hub listings with official-source links. Books for Class 8, 9–10, HSC, Madrasa and Technical streams are in the library; these are Eduvelto’s own question banks. NCTB textbooks are not Eduvelto’s — if an NCTB book is listed in the library, it appears only as book information with a link to NCTB’s official source, and the book itself is not hosted here. Exams are mainly MCQ-based. Free model tests and quizzes can be taken without login; reading lessons, saved exams and saved progress need an account. The library and information pages are open to everyone.',
        })}
      </p>

      <h2 style={{ fontFamily: "'EduDigits','Poppins','Hind Siliguri',system-ui,sans-serif", fontSize: 20, color: 'var(--heading)', margin: '28px 0 12px' }}>{t({ bn: 'Eduvelto কী নয়', en: 'What Eduvelto is not' })}</h2>
      <ul style={{ lineHeight: 1.9, paddingLeft: 20, margin: 0 }}>
        <li>{t({ bn: 'Eduvelto কোনো বিশ্ববিদ্যালয়, কলেজ বা শিক্ষা প্রতিষ্ঠান নয়।', en: 'Eduvelto is not a university, college or educational institution.' })}</li>
        <li>{t({ bn: 'Eduvelto কোনো পরীক্ষা কর্তৃপক্ষের (BCS/BPSC, NTRCA, ব্যাংক বা জাতীয় বিশ্ববিদ্যালয়) সঙ্গে সম্পৃক্ত নয় — এটি শুধু পরীক্ষার প্রস্তুতিতে সাহায্য করে।', en: 'Eduvelto is not affiliated with any exam authority (BCS/BPSC, NTRCA, banks or National University) — it only helps with exam preparation.' })}</li>
        <li>{t({ bn: 'Eduvelto কোনো সরকারি সার্টিফিকেট, ডিপ্লোমা বা স্বীকৃত যোগ্যতা দেয় না। কোর্স শেষে Eduvelto-র নিজের কোর্স-সমাপনী সার্টিফিকেট দেওয়া হয় — সেটি সরকারি বা একাডেমিক যোগ্যতা নয়। অনুশীলন পরীক্ষার নম্বর শুধু নিজের মূল্যায়নের জন্য।', en: 'Eduvelto issues no government certificate, diploma or recognised qualification. Finishing a course earns Eduvelto’s own course-completion certificate — it is not a government or academic credential. Practice test scores are only for self-assessment.' })} <Link to="/certificate-policy" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{t({ bn: 'সার্টিফিকেট নীতি', en: 'Certificate policy' })}</Link></li>
        <li>{t({ bn: 'পাঠ, পরীক্ষা ও লাইব্রেরি সম্পূর্ণ বিনামূল্যে — কোনো ফি বা সাবস্ক্রিপশন নেই। ডিজিটাল স্টোরের প্রশ্নব্যাংক PDF আলাদা করে কেনা যায় (৳৪৯–৳৩৯৯)।', en: 'Lessons, exams and the library are completely free — no fees, no subscription. Digital question-bank PDFs in the store can be bought separately (৳49–৳399).' })}</li>
      </ul>

      <h2 style={{ fontFamily: "'EduDigits','Poppins','Hind Siliguri',system-ui,sans-serif", fontSize: 20, color: 'var(--heading)', margin: '28px 0 12px' }}>{t({ bn: 'Eduvelto কীভাবে তৈরি ও পরিচালিত হয়', en: 'How Eduvelto is made and maintained' })}</h2>
      <p style={{ lineHeight: 1.7, margin: 0 }}>
        {t({
          bn: 'Eduvelto প্রতিষ্ঠা ও পরিচালনা করেন Ali Hasan Mohammed Mizan। পাঠ, প্রশ্ন ও নির্দেশিকা অফিসিয়াল সিলেবাস ও সরকারি বিজ্ঞপ্তির সঙ্গে মিলিয়ে তৈরি করা হয়; সিলেবাস বা বিজ্ঞপ্তি বদলালে সংশ্লিষ্ট পাতা হালনাগাদ করা হয়। কোনো ভুল চোখে পড়লে যোগাযোগ পাতা থেকে পেজের লিংকসহ জানালে তা যাচাই করে সংশোধন করা হয়। চাকরি ও ভর্তির ক্ষেত্রে সরকারি বিজ্ঞপ্তিই চূড়ান্ত — Eduvelto শুধু প্রস্তুতিতে সাহায্য করে, কোনো ফলাফলের গ্যারান্টি দেয় না।',
          en: 'Eduvelto is founded and run by Ali Hasan Mohammed Mizan. Lessons, questions and guides are prepared against the official syllabus and government circulars; when a syllabus or circular changes, the affected pages are updated. If you spot an error, report it from the Contact page with the page link and it will be checked and corrected. For jobs and admissions, the official circular is final — Eduvelto only helps with preparation and guarantees no result.',
        })}
      </p>

      {/* AI provider disclosure (20 Dec 2026, AdSense trust): the
          About page named no AI provider in either language, while
          Privacy §6 / Terms §6 name Google Gemini for the four AI
          tools. Same facts here, both languages, no new claim. */}
      <p style={{ marginTop: 16, lineHeight: 1.7 }}>
        {t({
          bn: 'Eduvelto-র চারটি AI টুল — AI PDF Summarizer, AI Math Solver, AI Grammar Checker ও AI Resume Tailor — তৃতীয় পক্ষের AI সেবা Google Gemini ব্যবহার করে; টুলে দেওয়া লেখা Eduvelto-র নিজস্ব প্রক্সি হয়ে Google Gemini-তে পাঠানো হয়। খসড়া লেখা, অনুবাদ ও অনুশীলনী বিষয়বস্তু তৈরিতেও AI সহায়ক হিসেবে ব্যবহার হতে পারে, তবে AI-সহায়তায় তৈরি বিষয়বস্তুকে শিক্ষক-যাচাইকৃত বলে দেখানো হয় না এবং প্রকাশিত বিষয়বস্তুর চূড়ান্ত দায়িত্ব প্রতিষ্ঠাতার। বিস্তারিত গোপনীয়তা নীতি ও সম্পাদকীয় নীতিতে আছে।',
          en: 'Eduvelto’s four AI tools — AI PDF Summarizer, AI Math Solver, AI Grammar Checker and AI Resume Tailor — use the third-party AI service Google Gemini; text entered in a tool is sent to Google Gemini through Eduvelto’s own proxy. AI may also assist with drafting, translation and practice material, but AI-assisted material is never presented as teacher-verified, and final responsibility for what Eduvelto publishes rests with its founder. Details are in the Privacy Policy and Editorial Policy.',
        })}
      </p>

      <p style={{ marginTop: 20, lineHeight: 1.7 }}>
        {t({ bn: 'আমাদের নীতি: ', en: 'Our policies: ' })}
        <Link to="/editorial-policy">{t({ bn: 'সম্পাদকীয় নীতি', en: 'Editorial policy' })}</Link>
        {' · '}
        <Link to="/content-accuracy">{t({ bn: 'বিষয়বস্তুর নির্ভুলতা', en: 'Content accuracy' })}</Link>
        {' · '}
        <Link to="/disclaimer">{t({ bn: 'দায়বর্জন', en: 'Disclaimer' })}</Link>
        {' · '}
        <Link to="/privacy-policy">{t({ bn: 'গোপনীয়তা নীতি', en: 'Privacy policy' })}</Link>
        {' · '}
        <Link to="/terms">{t({ bn: 'শর্তাবলি', en: 'Terms' })}</Link>
      </p>

      <h2 style={{ fontFamily: "'EduDigits','Poppins','Hind Siliguri',system-ui,sans-serif", fontSize: 20, color: 'var(--heading)', margin: '28px 0 12px' }}>{t({ bn: 'প্রতিষ্ঠাতা', en: 'Founder' })}</h2>
      <section
        className="ev-card"
        style={{
          display: 'flex',
          gap: 20,
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          padding: 20,
          background: 'var(--card)',
        }}
      >
        {/* WebP variant (19 Dec 2026, checklist P5): 17KB vs 77KB JPEG. */}
        <picture style={{ display: 'contents' }}>
          <source type="image/webp" srcSet="/founder-photo-240.webp 240w, /founder-photo-360.webp 360w" sizes="160px" />
          <img
            src="/founder-photo.jpg"
            width={160}
            height={160}
            alt="Ali Hasan Mohammed Mizan, Founder & CEO, Eduvelto"
            loading="lazy"
            decoding="async"
            style={{ width: 160, height: 160, objectFit: 'cover', borderRadius: '50%', border: '3px solid #D9A441' }}
          />
        </picture>
        <div style={{ flex: '1 1 320px', minWidth: 260 }}>
          <h3 style={{ margin: '0 0 4px', fontSize: 20 }}>
            Ali Hasan Mohammed Mizan
            <CeoBadge />
          </h3>
          <p style={{ margin: '0 0 12px', color: 'var(--heading)', fontWeight: 600 }}>
            {t({ bn: 'প্রতিষ্ঠাতা ও CEO, Eduvelto', en: 'Founder & CEO, Eduvelto' })}
          </p>
          {lang === 'bn' ? (
            <p style={{ lineHeight: 1.7, margin: 0 }}>
              আলী হাসান মোহাম্মদ মিজান Eduvelto-র প্রতিষ্ঠাতা ও মালিক। তিনি ২০২৩ সাল থেকে
              তাহসিনুল উম্মাহ ইন্টারন্যাশনাল মাদ্রাসায় ইংরেজি পড়াচ্ছেন। তিনি জাতীয়
              বিশ্ববিদ্যালয়ে ইংরেজি বিষয়ে অনার্স তৃতীয় বর্ষের শিক্ষার্থী। ২০২০ সালে বিজ্ঞান বিভাগে
              এসএসসি এবং ২০২২ সালে বিজ্ঞান বিভাগ থেকে কক্সবাজার সিটি কলেজ থেকে এইচএসসি সম্পন্ন
              করেন। পড়ালেখার পাশাপাশি তিনি বাবার ব্যবসা দেখাশোনা করেন। তাঁর বিশ্বাস — মানসম্মত
              শিক্ষা বাংলাদেশের প্রত্যেক শিক্ষার্থীর জন্য বিনামূল্যে পৌঁছে দেওয়া উচিত, বাংলায় ও
              ইংরেজিতে। সেই লক্ষ্যেই তিনি Eduvelto গড়েছেন — পাঠ, পরীক্ষা ও ডিজিটাল লাইব্রেরি
              এক জায়গায় এনেছেন, যাতে দেশের
              যেকোনো প্রান্তের শিক্ষার্থী শিখতে, এগিয়ে যেতে ও স্বপ্ন গড়তে পারে।
            </p>
          ) : (
            <p style={{ lineHeight: 1.7, margin: 0 }}>
              Ali Hasan Mohammed Mizan is the Founder and Owner of Eduvelto. He has taught English
              at Tahsinul Ummah International Madrasa since 2023, and is currently in his third year
              of Honours in English at the National University. He completed his SSC in Science in
              2020 and his HSC in Science in 2022 at Cox&apos;s Bazar City College. Alongside his
              studies, he helps look after his father&apos;s business. He founded Eduvelto with a
              simple belief: quality education should be free and within reach of every student in
              Bangladesh — in Bangla and in English. Eduvelto brings together lessons, exams and a
              digital library in one place — so that a student anywhere in the country can learn, grow and achieve,
              without cost standing in the way.
            </p>
          )}
        </div>
      </section>

      <p style={{ marginTop: 20, lineHeight: 1.7 }}>
        <Link to="/founder" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{t({ bn: 'সম্পূর্ণ প্রতিষ্ঠাতা প্রোফাইল', en: 'Full founder profile' })} →</Link>
      </p>

      <p style={{ marginTop: 20, lineHeight: 1.7 }}>
        {t({ bn: 'যোগাযোগ করতে চান?', en: 'Want to get in touch?' })}{' '}
        <Link to="/contact" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{t({ bn: 'যোগাযোগ পাতা', en: 'Contact page' })}</Link>
        {t({ bn: ' — অফিসিয়াল ইমেইল ', en: ' — official email ' })}
        <a href="mailto:ahmmizan23@gmail.com" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>ahmmizan23@gmail.com</a>
        {lang === 'bn' ? '।' : '.'}
        {/* No phone number on the founder profile — owner's 21 Nov 07:24 decision.
            The Contact page itself is unchanged. */}
      </p>
    </PageShell>
  );
}
