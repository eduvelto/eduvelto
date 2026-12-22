// Eduvelto — Accessibility Statement.
//
// Route /accessibility, linked from the footer. Bangla + English.
// States what the site does for accessibility, what is still limited,
// and how to report a problem. No invented claims — only what the
// site actually does today. Last updated 8 December 2026.
// Contact: ahmmizan23@gmail.com.

import { PageShell } from '../components/PageShell';
import { Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import ThinGuideSection from '../components/ThinGuideSection';
import { TRUST_GUIDES } from '../lib/thinLane5Guides';

function Section({ bn, en, children }: { bn: string; en: string; children: React.ReactNode }) {
  const { lang } = useLanguage();
  return (
    <Card style={{ marginBottom: 14 }}>
      <h2 style={{ fontSize: 18, color: 'var(--heading)', margin: '0 0 10px' }}>{lang === 'bn' ? bn : en}</h2>
      <div style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--ink)' }}>{children}</div>
    </Card>
  );
}

export default function AccessibilityPage() {
  const { lang, t } = useLanguage();
  return (
    <PageShell titleBn="অ্যাক্সেসিবিলিটি বিবৃতি" titleEn="Accessibility Statement — Eduvelto" wide>
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', lineHeight: 1.7 }}>
        {t({
          bn: 'সর্বশেষ হালনাগাদ: ২২ ডিসেম্বর ২০২৬। Eduvelto চায় সব শিক্ষার্থী — দৃষ্টি, শ্রবণ বা চলাফেরার সীমাবদ্ধতা যাই থাকুক — যেন এই সাইটটি ব্যবহার করতে পারে।',
          en: 'Last updated: 22 December 2026. Eduvelto wants every student — whatever their sight, hearing or mobility limits — to be able to use this site.',
        })}
      </p>

      <Section bn="১. আমাদের অঙ্গীকার" en="1. Our commitment">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            শিক্ষা সবার অধিকার। আমরা সাইটটি এমনভাবে বানানোর চেষ্টা করি যাতে স্ক্রিন রিডার,
            কীবোর্ড, বড় অক্ষর ও কম দৃষ্টিশক্তি নিয়েও পড়া ও পরীক্ষা দেওয়া যায়। এই কাজ কখনো
            শেষ হয় না — কোনো জায়গায় সমস্যা পেলে জানালে আমরা ঠিক করার চেষ্টা করবো।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Education is everyone's right. We try to build the site so it can be read and used
            for exams with a screen reader, a keyboard, large text or low vision. This work is
            never finished — if you find a problem somewhere, tell us and we will try to fix it.
          </p>
        )}
      </Section>

      <Section bn="২. সাইটটি যা করে" en="2. What the site does">
        {lang === 'bn' ? (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>বাংলা ও ইংরেজি — দুই ভাষাতেই পড়া যায়, ভাষা বদলানো যায়।</li>
            <li>মোবাইল, ট্যাবলেট ও কম্পিউটার — সব স্ক্রিনেই সাইটটি চলে।</li>
            <li>লেখার রং ও পেছনের রংয়ের মধ্যে যথেষ্ট পার্থক্য রাখা হয়, যাতে পড়তে সুবিধা হয়।</li>
            <li>বোতাম ও লিংক কীবোর্ড দিয়ে ব্যবহার করা যায়।</li>
            <li>ব্রাউজারের অক্ষর বড় করার সুবিধা (জুম) সাইটের সঙ্গে কাজ করে।</li>
          </ul>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Bangla and English — the site reads in both languages, and the language can be changed.</li>
            <li>Mobile, tablet and computer — the site works on every screen.</li>
            <li>Text and background colours are kept far enough apart to read comfortably.</li>
            <li>Buttons and links can be used with a keyboard.</li>
            <li>The browser's text-enlarge (zoom) feature works with the site.</li>
          </ul>
        )}
      </Section>

      <Section bn="৩. যা এখনো সীমিত" en="3. What is still limited">
        {lang === 'bn' ? (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>বইয়ের PDF-গুলো ছবি আকারে থাকতে পারে — স্ক্রিন রিডারে সেগুলো সবসময় পড়া যায় না।</li>
            <li>কিছু টুলে রং বা ছবি দিয়ে তথ্য দেখানো হয় — শুধু রং দিয়ে বোঝানো তথ্য সবসময় সবার জন্য যথেষ্ট নয়।</li>
            <li>পুরনো কিছু পাতায় শিরোনাম বা লেবেলের ঘাটতি থাকতে পারে।</li>
          </ul>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Book PDFs may be image-based — a screen reader cannot always read them.</li>
            <li>Some tools show information with colours or images — information shown only by colour is not always enough for everyone.</li>
            <li>Some older pages may lack headings or labels.</li>
          </ul>
        )}
      </Section>

      <Section bn="৪. সমস্যা জানান" en="4. Report a problem">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            কোনো পাতা পড়তে বা ব্যবহার করতে সমস্যা হলে আমাদের লিখুন: <strong>ahmmizan23@gmail.com</strong> —
            কোন পাতায়, কী সমস্যা, আর আপনি কী ডিভাইস বা স্ক্রিন রিডার ব্যবহার করেন তা জানালে ঠিক
            করতে সুবিধা হবে। আমরা প্রতিটি রিপোর্ট পড়ি ও যতটা সম্ভব দ্রুত ঠিক করার চেষ্টা করি।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            If you have trouble reading or using any page, write to us: <strong>ahmmizan23@gmail.com</strong> —
            telling us which page, what the problem is, and what device or screen reader you use
            will help us fix it. We read every report and try to fix it as soon as we can.
          </p>
        )}
      </Section>

      <Section bn="৫. নিজে যা চেষ্টা করতে পারেন" en="5. Things you can try yourself">
        {lang === 'bn' ? (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>লেখা ছোট মনে হলে ব্রাউজারের জুম বাড়ান — পাতা ভাঙা ছাড়াই অক্ষর বড় হবে।</li>
            <li>কীবোর্ডে Tab চেপে লিংক ও বোতামে যাওয়া যায়; Enter চাপলে সেটি খুলবে।</li>
            <li>স্ক্রিন রিডারে শিরোনাম ধরে ধরে এগোলে পাতার গঠন বোঝা সহজ হয় — প্রতিটি পাতায় একটি প্রধান শিরোনাম থাকে।</li>
            <li>কোনো বোতাম বা লেবেল পড়া না গেলে সেই পাতার নামসহ আমাদের জানান; ঠিক করা আমাদের দায়িত্ব, আপনার নয়।</li>
          </ul>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>If text looks small, increase your browser zoom — letters grow without breaking the page.</li>
            <li>Press Tab on the keyboard to move between links and buttons; Enter opens the one you are on.</li>
            <li>Moving heading by heading in a screen reader makes a page’s structure easier to follow — every page has one main heading.</li>
            <li>If a button or label cannot be read, tell us the page name; fixing it is our job, not yours.</li>
          </ul>
        )}
      </Section>

      <Section bn="৬. নীতির পরিবর্তন" en="6. Changes to this statement">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            এই বিবৃতি বদলালে নতুন সংস্করণ এখানেই প্রকাশ করা হবে, তারিখসহ।
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            If this statement changes, the new version will be published here, with the date.
          </p>
        )}
      </Section>

      <Section bn="৭. যোগাযোগ" en="7. Contact">
        {lang === 'bn' ? (
          <p style={{ margin: 0 }}>
            অ্যাক্সেসিবিলিটি নিয়ে কোনো প্রশ্ন থাকলে লিখুন: <strong>ahmmizan23@gmail.com</strong>
            <br />
            Eduvelto — Founder &amp; CEO: Ali Hasan Mohammed Mizan
          </p>
        ) : (
          <p style={{ margin: 0 }}>
            Questions about accessibility? Write to: <strong>ahmmizan23@gmail.com</strong>
            <br />
            Eduvelto — Founder &amp; CEO: Ali Hasan Mohammed Mizan
          </p>
        )}
      </Section>
      <ThinGuideSection guide={TRUST_GUIDES['accessibility']} />
    </PageShell>
  );
}
