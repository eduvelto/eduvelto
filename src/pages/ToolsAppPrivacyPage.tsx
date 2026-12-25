// Eduvelto — Privacy Policy for the Eduvelto Tools Android app
// (route /:lang/tools-app-privacy, published 25 Dec 2026 for the
// Google Play listing). Bangla + English. This page covers the
// Android app only; the website policy lives at /privacy-policy.
// Contact: ahmmizan23@gmail.com. Last updated 25 December 2026.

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

export default function ToolsAppPrivacyPage() {
  const { lang, t } = useLanguage();
  return (
    <PageShell
      titleBn="প্রাইভেসি পলিসি — Eduvelto Tools (Android অ্যাপ)"
      titleEn="Privacy Policy — Eduvelto Tools (Android app)"
      wide
    >
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', lineHeight: 1.7 }}>
        {t({
          bn: 'সর্বশেষ আপডেট: ২৫ ডিসেম্বর ২০২৬। Eduvelto Tools দিয়েছে Eduvelto (Google Play-তে developer নাম: Eduvelto)। যোগাযোগ: ahmmizan23@gmail.com',
          en: 'Last updated: 25 December 2026. Eduvelto Tools is provided by Eduvelto (developer name on Google Play: Eduvelto). Contact: ahmmizan23@gmail.com',
        })}
      </p>

      <Section bn="অ্যাকাউন্ট লাগবে না" en="No account">
        <p style={{ margin: 0 }}>
          {lang === 'bn'
            ? 'অ্যাপে অ্যাকাউন্ট লাগবে না। টুলগুলো সাইন ইন ছাড়াই কাজ করে। অ্যাপ থেকে খোলা eduvelto.com পেজে সাইন ইন করলে ওয়েবসাইটের প্রাইভেসি পলিসি প্রযোজ্য হবে।'
            : 'The app needs no account. Tools work without sign-in. If you sign in on eduvelto.com pages opened from the app, the website privacy policy applies to that account.'}
        </p>
      </Section>

      <Section bn="ফাইল, ছবি, ক্যামেরা, মাইক্রোফোন" en="Files, photos, camera, microphone">
        <p style={{ margin: 0 }}>
          {lang === 'bn'
            ? 'ফাইল ও ছবি শুধু আপনি বেছে দিলেই খোলা হয়। ক্যামেরা শুধু স্ক্যানার/QR টুলে, মাইক্রোফোন শুধু রেকর্ডার টুলে ব্যবহৃত হয় — যেগুলো আপনি নিজে খোলেন। স্ক্যান ও টুলের ফলাফল আপনি যেখানে সেভ করেন বা যেখানে শেয়ার করেন সেখানেই যায়।'
            : 'Files and photos are opened only when you pick them. Camera is used only in scanner/QR tools you open; microphone only in recorder tools you open. Scanned pages and tool results are saved where you choose or shared where you send them.'}
        </p>
      </Section>

      <Section bn="AI ও অনলাইন টুল" en="AI and online tools">
        <p style={{ margin: 0 }}>
          {lang === 'bn'
            ? 'AI টুলে আপনার লেখা HTTPS-এ Eduvelto-র সার্ভার (Cloudflare Worker) হয়ে Google Gemini-তে যায় উত্তরের জন্য। Eduvelto আপনার AI লেখা সংরক্ষণ করে না, বিজ্ঞাপনেও ব্যবহার করে না। Google তার শর্ত অনুযায়ী প্রসেস করতে পারে; ফ্রি সেবায় Google পণ্য উন্নতিতে কনটেন্ট ব্যবহার করতে পারে। পাসওয়ার্ড, ওয়ান-টাইম কোড বা গোপন তথ্য দেবেন না। অপব্যবহার রোধে IP ঠিকানা সাময়িকভাবে rate limit-এ ব্যবহৃত হয়।'
            : "AI tools send the text you enter over HTTPS to Eduvelto's server (Cloudflare Worker), which forwards it to Google Gemini to produce the answer. Eduvelto does not store your AI text or use it for advertising. Google may process it under Google's terms; on the free service Google may use content to improve its products. Do not enter passwords, one-time codes, or secrets. Rate limits use your IP address temporarily to prevent abuse."}
        </p>
      </Section>

      <Section bn="অন্যান্য নেটওয়ার্ক ব্যবহার" en="Other network use">
        <p style={{ margin: 0 }}>
          {lang === 'bn'
            ? 'আপডেট যাচাই ও Eduvelto কনটেন্ট HTTPS-এ লোড হয়। এই সংস্করণে কোনো বিজ্ঞাপন বা analytics SDK নেই।'
            : 'The app checks for updates and loads Eduvelto content over HTTPS. We use no advertising or analytics SDK in this version.'}
        </p>
      </Section>

      <Section bn="শিশু" en="Children">
        <p style={{ margin: 0 }}>
          {lang === 'bn'
            ? 'অ্যাপটি ১৩ বছর বা তার বেশি বয়সীদের জন্য; শিশুদের উদ্দেশ্যে নয়।'
            : 'The app is for users aged 13 and over and is not directed at children.'}
        </p>
      </Section>

      <Section bn="আপনার পছন্দ" en="Your choices">
        <p style={{ margin: 0 }}>
          {lang === 'bn'
            ? 'Android Settings → Apps → Eduvelto Tools → Storage থেকে ডেটা মুছুন, অথবা uninstall করুন। প্রাইভেসি প্রশ্ন বা মুছে ফেলার অনুরোধ: ahmmizan23@gmail.com'
            : 'Delete app data in Android Settings → Apps → Eduvelto Tools → Storage, or uninstall. For privacy questions or deletion requests, email ahmmizan23@gmail.com.'}
        </p>
      </Section>

      <Section bn="পরিবর্তন" en="Changes">
        <p style={{ margin: 0 }}>
          {lang === 'bn'
            ? 'ডেটা ব্যবহার বদলালে এই পেজ ও তারিখ আপডেট করা হবে।'
            : "We will update this page and its date when the app's data use changes."}
        </p>
      </Section>
    </PageShell>
  );
}
