// Eduvelto footer — global navigation + brand (design system v2, stage 2).
// Deep forest navy, ivory text. Links only to routes that exist in this
// branch — /install is the app download + update tab (forced app update,
// 22 Nov 2026).
//
// Homepage redesign (24 Nov 2026): newsletter signup + social links.
// Newsletter: a REAL store — the address is written to the
// `newsletterSubscribers` Firestore collection (rules: public create
// with a validated email, owner/admin read only). The form says the
// address is kept for Eduvelto updates; no email-sending exists yet,
// so it never promises an immediate email.
// Social links: ONLY the three verified Organization profiles from
// seo.ts sameAs (Facebook EduveltoBD, YouTube @EduveltoBD, LinkedIn
// company/eduvelto). Telegram/WhatsApp official accounts are
// UNVERIFIED — no icons for them.

import { useState } from 'react';
import { Link } from './LangLink';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../lib/auth';
import SupportButton from './SupportModal';
import './home-redesign.css';

function FacebookIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8V11H8v3h2.5v7h3z" />
    </svg>
  );
}
function YoutubeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z" />
    </svg>
  );
}
function LinkedinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.9 8.6H3.6V21h3.3V8.6zM5.2 3.5a1.9 1.9 0 1 0 0 3.9 1.9 1.9 0 0 0 0-3.9zM20.4 13.6c0-3.2-1.7-4.7-4-4.7-1.8 0-2.6 1-3.1 1.7V8.6h-3.3V21h3.3v-6.5c0-1.5.7-2.4 2-2.4 1.2 0 1.8.8 1.8 2.4V21h3.3v-7.4z" />
    </svg>
  );
}

function NewsletterForm() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // Newsletter Firestore code loads only on submit, not in the
    // entry bundle every visitor parses (PageSpeed, 16 Dec 2026).
    const { isValidNewsletterEmail, subscribeNewsletter } = await import(
      '../lib/newsletter'
    );
    if (!isValidNewsletterEmail(email)) {
      setError(t({ bn: 'সঠিক ইমেইল ঠিকানা লিখুন।', en: 'Please enter a valid email address.' }));
      setStatus('error');
      return;
    }
    setStatus('sending');
    setError('');
    const res = await subscribeNewsletter(email);
    if (res.ok) {
      setStatus('sent');
      setEmail('');
    } else {
      setError(t({ bn: 'সাবস্ক্রাইব করা যায়নি — পরে আবার চেষ্টা করুন।', en: 'Could not subscribe — please try again later.' }));
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <p className="ev-news-ok" role="status">
        {t({ bn: 'ধন্যবাদ! আপনার ইমেইল সংরক্ষণ করা হয়েছে।', en: 'Thank you! Your email has been saved.' })}
      </p>
    );
  }
  return (
    <div>
      {/* noValidate: native type=email validation would block submit
          before our own validation message can show. */}
      <form className="ev-news-form" onSubmit={submit} noValidate>
        <label htmlFor="ev-news-email" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
          {t({ bn: 'ইমেইল ঠিকানা', en: 'Email address' })}
        </label>
        <input
          id="ev-news-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t({ bn: 'আপনার ইমেইল লিখুন…', en: 'Your email address…' })}
          autoComplete="email"
          inputMode="email"
          enterKeyHint="send"
          disabled={status === 'sending'}
        />
        <button type="submit" disabled={status === 'sending'}>
          {t({ bn: 'সাবস্ক্রাইব', en: 'Subscribe' })}
        </button>
      </form>
      {status === 'error' && error ? (
        <p className="ev-news-err" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default function Footer() {
  const { t } = useLanguage();
  // Owner dashboard link (1 Dec 2026, owner order): the /ceo panel is
  // reachable from the website, but ONLY the owner and admins ever see
  // the link — AdminGuard admits both, so showing it to anyone else
  // would send them to an access-denied page (a non-working button).
  const { profile } = useAuth();
  const isOwner = profile?.role === 'owner' || profile?.role === 'admin';
  return (
    <footer className="ev-footer">
      <div className="ev-footer-inner">
        <div className="ev-footer-brand">
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }} aria-label={t({ bn: 'Eduvelto — হোম', en: 'Eduvelto — Home' })}>
            <img src="/logo-white.png" alt="Eduvelto" width={108} height={36} loading="lazy" decoding="async" style={{ height: 36, width: 'auto', display: 'block' }} />
          </Link>
          <p style={{ margin: '12px 0 0', fontSize: 14, lineHeight: 1.7 }}>
            {t({ bn: 'Learn Without Limits, Grow Beyond Horizons.', en: 'Learn Without Limits, Grow Beyond Horizons.' })}
            <br />
            {t({ bn: 'বাংলাদেশের শিক্ষার্থীদের জন্য বিনামূল্যে ডিজিটাল শিক্ষা।', en: 'Free digital education for the students of Bangladesh.' })}
          </p>
          {/* Phase 3 (25 Nov 2026): prominent Support Eduvelto button —
              opens the quick donate modal (full page at /:lang/support). */}
          <p style={{ margin: '14px 0 0' }}>
            <SupportButton />
          </p>
          {/* Social — verified Organization profiles only (seo.ts sameAs). */}
          <div className="ev-footer-socials">
            <a href="https://www.facebook.com/EduveltoBD" target="_blank" rel="noreferrer" aria-label="Eduvelto on Facebook">
              <FacebookIcon />
            </a>
            <a href="https://www.youtube.com/@EduveltoBD" target="_blank" rel="noreferrer" aria-label="Eduvelto on YouTube">
              <YoutubeIcon />
            </a>
            <a href="https://www.linkedin.com/company/eduvelto" target="_blank" rel="noreferrer" aria-label="Eduvelto on LinkedIn">
              <LinkedinIcon />
            </a>
          </div>
          {/* Product Hunt launch badge — 28 Nov 2026 launch (post 1333943),
              embed code from the Pre-Launch Dashboard. */}
          <a href="https://www.producthunt.com/products/eduvelto?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-eduvelto" target="_blank" rel="noopener noreferrer" aria-label="Eduvelto on Product Hunt" style={{ display: 'inline-block', marginTop: 14 }}>
            <img loading="lazy" decoding="async" fetchPriority="low" alt="Eduvelto — free tools for Bangladesh, in Bangla & English | Product Hunt" width="250" height="54" src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1333943&theme=neutral&t=1795825706433" style={{ display: 'block', maxWidth: '100%', height: 'auto' }} />
          </a>
        </div>
        <div className="ev-footer-links">
          <p className="ev-footer-heading">{t({ bn: 'শিখুন', en: 'Learn' })}</p>
          <Link to="/directory">{t({ bn: 'শিক্ষা নির্দেশিকা', en: 'Directory' })}</Link>
          <Link to="/library">{t({ bn: 'ডিজিটাল লাইব্রেরি', en: 'Library' })}</Link>
          <Link to="/dictionary">{t({ bn: 'ওয়ার্ল্ড ডিকশনারি', en: 'World Dictionary' })}</Link>
          <Link to="/admissions">{t({ bn: 'ভর্তি প্রস্তুতি', en: 'Admission Preparation' })}</Link>
          <Link to="/jobs">{t({ bn: 'চাকরি', en: 'Jobs' })}</Link>
          <Link to="/jobs/circulars">{t({ bn: 'চাকরির বিজ্ঞপ্তি', en: 'Job Circulars' })}</Link>
          <Link to="/opportunities">{t({ bn: 'সুযোগ হাব', en: 'Opportunity Hub' })}</Link>
          <Link to="/tools">{t({ bn: 'টুলস', en: 'Tools' })}</Link>
          <Link to="/tools/pdf-tools">{t({ bn: 'PDF টুলস', en: 'PDF Tools' })}</Link>
          <Link to="/tools/image-tools">{t({ bn: 'ইমেজ টুলস', en: 'Image Tools' })}</Link>
          <Link to="/tools/text-tools">{t({ bn: 'টেক্সট টুলস', en: 'Text Tools' })}</Link>
          <Link to="/tools/developer-tools">{t({ bn: 'ডেভেলপার টুলস', en: 'Developer Tools' })}</Link>
          <Link to="/tools/business-tools">{t({ bn: 'বিজনেস টুলস', en: 'Business Tools' })}</Link>
          <Link to="/life/calculators">{t({ bn: 'ক্যালকুলেটর', en: 'Calculators' })}</Link>
          <Link to="/life/converters">{t({ bn: 'কনভার্টার', en: 'Converters' })}</Link>
          {/* Phase 3.2 (18 Dec 2026): /holidays had no inbound internal
              link (sitemap only) — footer Learn column, both languages
              via LangLink (/bn/holidays, /en/holidays). */}
          <Link to="/holidays">{t({ bn: 'সরকারি ছুটি ২০২৬', en: 'Bangladesh Holidays 2026' })}</Link>
          <Link to="/study">{t({ bn: 'পড়াশোনা', en: 'Study' })}</Link>
          <Link to="/learn">{t({ bn: 'পাঠ ও গাইড', en: 'Lessons & Guides' })}</Link>
          <Link to="/guides">{t({ bn: 'স্টাডি গাইড', en: 'Study Guides' })}</Link>
          <Link to="/answers">{t({ bn: 'প্রশ্নোত্তর', en: 'Question Answers' })}</Link>
          <Link to="/news">{t({ bn: 'শিক্ষা সংবাদ', en: 'Education News' })}</Link>
          <Link to="/store">{t({ bn: 'ডিজিটাল স্টোর', en: 'Digital Store' })}</Link>
          <Link to="/games">{t({ bn: 'গেমস', en: 'Games' })}</Link>
          {/* SEO internal-links audit (22 Dec 2026): /creator and
              /sports are sitemap pages with no hub/footer inbound
              link (sports was only linked back from its own match
              pages) — footer Learn column, both languages. */}
          <Link to="/creator">{t({ bn: 'ক্রিয়েটর হাব', en: 'Creator Hub' })}</Link>
          <Link to="/sports">{t({ bn: 'লাইভ স্কোর', en: 'Live Scores' })}</Link>
          <Link to="/english-course">{t({ bn: 'ল্যাঙ্গুয়েজ একাডেমি (স্পোকেন)', en: 'Language Academy (Spoken)' })}</Link>
          <Link to="/exam">{t({ bn: 'পরীক্ষা', en: 'Exams' })}</Link>
          <Link to="/question-maker">{t({ bn: 'প্রশ্নপত্র তৈরি', en: 'Question Maker' })}</Link>
          <Link to="/suggestions">{t({ bn: 'সাজেশন PDF', en: 'Suggestion PDFs' })}</Link>
          <Link to="/progress">{t({ bn: 'আমার অগ্রগতি', en: 'My Progress' })}</Link>
        </div>
        <div className="ev-footer-links">
          <p className="ev-footer-heading">{t({ bn: 'প্ল্যাটফর্ম', en: 'Platform' })}</p>
          <Link to="/about">{t({ bn: 'আমাদের সম্পর্কে', en: 'About' })}</Link>
          <Link to="/why-eduvelto">{t({ bn: 'কেন Eduvelto', en: 'Why Eduvelto' })}</Link>
          <Link to="/privacy-policy">{t({ bn: 'গোপনীয়তা নীতি', en: 'Privacy Policy' })}</Link>
          <Link to="/terms">{t({ bn: 'শর্তাবলী', en: 'Terms' })}</Link>
          <Link to="/editorial-policy">{t({ bn: 'সম্পাদকীয় নীতি', en: 'Editorial Policy' })}</Link>
          <Link to="/content-accuracy">{t({ bn: 'বিষয়বস্তুর নির্ভুলতা', en: 'Content Accuracy' })}</Link>
          <Link to="/certificate-policy">{t({ bn: 'সার্টিফিকেট নীতি', en: 'Certificate Policy' })}</Link>
          <Link to="/disclaimer">{t({ bn: 'দায়বর্জন', en: 'Disclaimer' })}</Link>
          <Link to="/copyright-policy">{t({ bn: 'কপিরাইট নীতি', en: 'Copyright Policy' })}</Link>
          <Link to="/faq">{t({ bn: 'সচরাচর প্রশ্ন', en: 'FAQ' })}</Link>
          <Link to="/accessibility">{t({ bn: 'অ্যাক্সেসিবিলিটি', en: 'Accessibility' })}</Link>
          <Link to="/contact">{t({ bn: 'যোগাযোগ', en: 'Contact' })}</Link>
          <Link to="/support">{t({ bn: 'Eduvelto-কে সহায়তা করুন', en: 'Support Eduvelto' })}</Link>
          <Link to="/install">{t({ bn: 'অ্যাপ ইনস্টল / আপডেট', en: 'Install / update app' })}</Link>
          <Link to="/health">{t({ bn: 'স্বাস্থ্য', en: 'Health' })}</Link>
          <Link to="/life">{t({ bn: 'জীবন সেবা', en: 'Life Services' })}</Link>
          {/* 28 Nov 2026 (AdSense-readiness): the /ai-teacher footer link
              ("AI Teacher (পরিকল্পনায় আছে)") is removed — the page is a
              working scripted demo, not a planned feature, so the
              "planned" label was wrong. The route stays live and is
              still linked from the homepage services tab and the AI
              Assistant page, both honestly labelled as a demo. */}
          <Link to="/ai-assistant">{t({ bn: 'AI সহায়ক', en: 'AI Assistant' })}</Link>
        </div>
        <div className="ev-footer-updates">
          <p className="ev-footer-heading">{t({ bn: 'আপডেট পান', en: 'Get Updates' })}</p>
          <p style={{ margin: '0 0 4px', fontSize: 14, lineHeight: 1.7 }}>
            {t({ bn: 'আপডেটের তালিকায় ইমেইল রাখুন — ইমেইল পাঠানো শুরু হলে নতুন সুযোগ ও আপডেটের খবর পাবেন।', en: 'Leave your email for updates — once email sending starts, you will get news of new opportunities and updates.' })}
          </p>
          <NewsletterForm />
          <p className="ev-news-note">
            {t({ bn: 'আপনার ইমেইল শুধু Eduvelto-র আপডেটের জন্য সংরক্ষণ করা হয়; কারো সাথে শেয়ার করা হয় না।', en: 'Your email is stored only for Eduvelto updates; it is never shared with anyone.' })}
          </p>
        </div>
      </div>
      <div className="ev-footer-bottom">
        © 2026 Eduvelto — {t({ bn: 'বিনামূল্যে শিক্ষা, সবার জন্য।', en: 'Free education for everyone.' })}
        <br />
        {t({ bn: 'যোগাযোগ', en: 'Contact' })}:{' '}
        <span dangerouslySetInnerHTML={{ __html: '<!--email_off--><a href="mailto:ahmmizan23@gmail.com">ahmmizan23@gmail.com</a><!--/email_off-->' }} />
        {' '}· {t({ bn: 'কক্সবাজার, বাংলাদেশ', en: "Cox's Bazar, Bangladesh" })}
        {/* CEO Panel (4 Dec 2026, owner order — he could not find /ceo
            from inside the website): clearly labelled gold link on its
            own line, not a faded footnote. Owner + admin — AdminGuard
            admits both, so nobody else ever sees it. */}
        {isOwner ? (
          <>
            <br />
            <Link to="/ceo" style={{ color: '#d9a441', fontWeight: 700, fontSize: 14, textDecoration: 'underline', textUnderlineOffset: 3 }}>
              {t({ bn: 'সিইও প্যানেল', en: 'CEO Panel' })}
            </Link>
          </>
        ) : null}
      </div>
    </footer>
  );
}
