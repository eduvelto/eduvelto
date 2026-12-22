// Eduvelto — Contact page (Phase 2, Step 2).
//
// Official contact channels (provided + approved by the owner, 20 Nov
// 2026) as mailto:/tel: links, plus a contact form. The form writes to
// the `feedback` collection (type 'contact') — readable only by
// moderators (see firestore.rules), never updated or deleted from the client. Sending
// needs a signed-in account; signed-out visitors use the email/phone
// links instead. No private-tuition line anywhere (owner rule 22:54).
//
// Email readability (21 Dec 2026): the official email is wrapped in
// Cloudflare's <!--email_off-->…<!--/email_off--> markers so Scrape
// Shield email obfuscation does NOT rewrite it into a
// /cdn-cgi/l/email-protection link in the served static HTML — the
// plain address + mailto stay readable for crawlers, no-JS visitors
// and view-source. The markers are HTML comments (invisible), emitted
// verbatim by the prerender (renderToString) via dangerouslySetInnerHTML
// with a fixed literal — no user input is involved.

import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { loginState } from '../lib/loginReturn';
import { submitContactMessage } from '../lib/feedback';
import { useAuth } from '../lib/auth';
import { PageShell } from '../components/PageShell';
import { AlertBox, Button } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import ThinGuideSection from '../components/ThinGuideSection';
import { TRUST_GUIDES } from '../lib/thinLane5Guides';

export default function ContactPage() {
  const { user, profile } = useAuth();
  const location = useLocation();
  // Sections audit (24 Nov 2026): return here after sign-in.
  const back = loginState(location.pathname + location.search);
  const { t } = useLanguage();
  const [name, setName] = useState(profile?.displayName ?? '');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  async function submit() {
    if (!user) return;
    if (name.trim().length === 0 || message.trim().length === 0) {
      setError(t({ bn: 'নাম ও বার্তা দুটোই লিখুন।', en: 'Please write your name and your message.' }));
      return;
    }
    setStatus('sending');
    setError('');
    try {
      await submitContactMessage({
        name: name.trim(),
        email: email.trim() || null,
        message: message.trim(),
        reporterUid: user.uid,
      });
      setStatus('sent');
      setMessage('');
    } catch {
      setStatus('error');
      setError(t({ bn: 'বার্তা পাঠানো যায়নি — আবার চেষ্টা করুন, অথবা ইমেইল করুন।', en: 'Could not send the message — please try again, or email us.' }));
    }
  }

  return (
    <PageShell titleBn="যোগাযোগ" titleEn="Contact">
      <p style={{ lineHeight: 1.7 }}>
        {t({
          bn: 'Eduvelto-র সঙ্গে যোগাযোগ করুন — প্রশ্ন, পরামর্শ বা সমস্যার কথা জানান।',
          en: 'Get in touch with Eduvelto — questions, suggestions or problems.',
        })}
      </p>
      <p style={{ lineHeight: 1.7 }}>
        {t({
          bn: 'Eduvelto পরিচালনা করেন প্রতিষ্ঠাতা ও CEO Ali Hasan Mohammed Mizan। যোগাযোগের সবচেয়ে নির্ভরযোগ্য মাধ্যম নিচের অফিসিয়াল ইমেইল।',
          en: 'Eduvelto is run by its Founder & CEO, Ali Hasan Mohammed Mizan. The most reliable way to reach us is the official email below.',
        })}
      </p>
      <p style={{ lineHeight: 1.8 }}>
        {t({ bn: 'অফিসিয়াল ইমেইল', en: 'Official email' })}:{' '}
        <span
          dangerouslySetInnerHTML={{
            __html:
              '<!--email_off--><a href="mailto:ahmmizan23@gmail.com">ahmmizan23@gmail.com</a><!--/email_off-->',
          }}
        />
      </p>
      <p style={{ lineHeight: 1.8 }}>
        {t({ bn: 'সোশ্যাল মিডিয়া', en: 'Social media' })}:{' '}
        <a href="https://www.youtube.com/@EduveltoBD" target="_blank" rel="noopener noreferrer">YouTube — @EduveltoBD</a>
        {' · '}
        <a href="https://www.facebook.com/EduveltoBD" target="_blank" rel="noopener noreferrer">Facebook — facebook.com/EduveltoBD</a>
        {' · '}
        <a href="https://www.linkedin.com/company/eduvelto" target="_blank" rel="noopener noreferrer">LinkedIn — linkedin.com/company/eduvelto</a>
      </p>
      <p style={{ lineHeight: 1.7 }}>
        {t({
          bn: 'কী বিষয়ে যোগাযোগ করবেন: বিষয়বস্তুতে ভুল বা সংশোধনের অনুরোধ, শিক্ষক যাচাইকরণ-সংক্রান্ত বিষয়, প্ল্যাটফর্ম নিয়ে মতামত বা পরামর্শ, কারিগরি সমস্যা (লগইন, পরীক্ষা, লাইব্রেরি)।',
          en: 'What to write about: content errors or corrections, teacher verification, feedback or suggestions about the platform, technical problems (login, exams, library).',
        })}
      </p>
      <p style={{ lineHeight: 1.7, color: 'var(--ink-soft)', fontSize: 14 }}>
        {t({
          bn: 'কোনো নির্দিষ্ট সময়ের মধ্যে উত্তরের প্রতিশ্রুতি দেওয়া হয় না। প্রতিটি বার্তা পড়া হয় এবং যত তাড়াতাড়ি সম্ভব উত্তর দেওয়া হয়। জরুরি বিষয় হলে ইমেইলের বিষয় (subject)-এ তা উল্লেখ করুন।',
          en: 'No reply within a fixed time is promised. Every message is read and answered as soon as possible. For urgent matters, say so in the email subject.',
        })}
      </p>

      <h2 style={{ fontSize: 19, margin: '24px 0 8px' }}>
        {t({ bn: 'ভুল বা সংশোধনের কথা জানানোর আগে', en: 'Before reporting an error or correction' })}
      </h2>
      <p style={{ lineHeight: 1.7 }}>
        {t({
          bn: 'কোনো পাঠ, প্রশ্ন বা খবরে ভুল মনে হলে বার্তায় সেই পেজের লিংকটি দিন এবং কোন অংশটি ভুল তা নির্দিষ্ট করে লিখুন — তাহলে যাচাই করে দ্রুত সংশোধন করা যায়। Eduvelto কীভাবে বিষয়বস্তু যাচাই করে তা জানতে ',
          en: 'If a lesson, question or news item looks wrong, include the link to that page in your message and say exactly which part is wrong — that makes it possible to check and correct it quickly. To see how Eduvelto checks its content, read the ',
        })}
        <Link to="/content-accuracy">{t({ bn: 'বিষয়বস্তুর নির্ভুলতা নীতি', en: 'Content Accuracy Policy' })}</Link>
        {t({ bn: ' ও ', en: ' and the ' })}
        <Link to="/editorial-policy">{t({ bn: 'সম্পাদকীয় নীতি', en: 'Editorial Policy' })}</Link>
        {t({ bn: ' পড়ুন। সাধারণ প্রশ্নের উত্তর ', en: '. Answers to common questions are on the ' })}
        <Link to="/faq">{t({ bn: 'সাধারণ প্রশ্নোত্তর পেজে', en: 'FAQ page' })}</Link>
        {t({ bn: ' পাওয়া যাবে; সেখানে উত্তর না পেলে এই পেজ থেকে বার্তা পাঠান।', en: '; if you do not find your answer there, send a message from this page.' })}
      </p>
      <p style={{ lineHeight: 1.7 }}>
        {t({
          bn: 'স্টোর থেকে কেনা PDF ডাউনলোডে সমস্যা হলে, ভুল/নষ্ট ফাইল গেলে বা একই কেনাকাটায় দুবার পেমেন্ট হলে পণ্যের নাম ও TrxIDসহ উপরের ইমেইলে লিখুন — প্রথমে সঠিক ফাইল আবার দেওয়া হবে, সম্ভব না হলে ফেরতের নিয়ম ',
          en: 'If a PDF bought from the store will not download, the wrong or a damaged file arrives, or you paid twice for the same purchase, write to the email above with the product name and TrxID — the correct file will be provided again first; if that is not possible, the refund rules are in the ',
        })}
        <Link to="/terms#paid-refunds">{t({ bn: 'শর্তাবলীর পেইড পণ্য ও ফেরত অংশে', en: 'Paid products & refunds section of the Terms' })}</Link>
        {t({
          bn: ' আছে। আপনার ব্যক্তিগত তথ্য কীভাবে ব্যবহার হয় তা ',
          en: '. How your personal information is used is explained in the ',
        })}
        <Link to="/privacy-policy">{t({ bn: 'গোপনীয়তা নীতিতে', en: 'Privacy Policy' })}</Link>
        {t({ bn: ' ব্যাখ্যা করা আছে।', en: '.' })}
      </p>

      <h2 style={{ fontSize: 19, margin: '24px 0 8px' }}>{t({ bn: 'ভালো বার্তা লিখতে যা যা দেবেন', en: 'What to include in a good message' })}</h2>
      <p style={{ lineHeight: 1.7 }}>{t({ bn: 'দ্রুত ও সঠিক উত্তর পেতে বার্তায় তিনটি জিনিস রাখুন: কোন পেজ বা টুল নিয়ে সমস্যা তার লিংক, আপনি কী করতে চেয়েছিলেন, আর পর্দায় ঠিক কী দেখা গেছে। স্ক্রিনশট থাকলে ইমেইলে যুক্ত করুন। অ্যাকাউন্ট-সংক্রান্ত সমস্যায় আপনার Eduvelto অ্যাকাউন্টের ইমেইল ঠিকানাটি লিখুন, কিন্তু পাসওয়ার্ড, OTP বা কোনো গোপন কোড কখনোই পাঠাবেন না — Eduvelto কখনো এগুলো চায় না।', en: 'For a fast, accurate reply, include three things: a link to the page or tool with the problem, what you were trying to do, and exactly what appeared on screen. Attach a screenshot by email if you have one. For account problems, write the email address of your Eduvelto account, but never send your password, an OTP or any secret code — Eduvelto never asks for those.' })}</p>
      <p style={{ lineHeight: 1.7 }}>{t({ bn: 'শিক্ষক, বিদ্যালয় বা প্রতিষ্ঠান থেকে লিখলে প্রতিষ্ঠানের নাম ও আপনার ভূমিকা উল্লেখ করুন। নতুন ফিচার বা বিষয়বস্তুর পরামর্শ হলে কোন শ্রেণি, বিষয় বা পরীক্ষার জন্য তা দরকার সেটি লিখলে অগ্রাধিকার ঠিক করা সহজ হয়। একই বিষয়ে বারবার বার্তা না পাঠিয়ে আগের বার্তার উত্তরের অপেক্ষা করুন; জরুরি হলে ইমেইলের বিষয়ে \u201cজরুরি\u201d লিখুন।', en: 'If you write as a teacher, school or institution, mention the institution name and your role. For a new feature or content suggestion, saying which class, subject or exam it is for makes prioritising easier. Please wait for a reply instead of sending repeated messages on the same topic; if it is urgent, write \u201cUrgent\u201d in the email subject.' })}</p>
      <h2 style={{ fontSize: 19, margin: '24px 0 8px' }}>{t({ bn: 'বার্তা পাঠান', en: 'Send a message' })}</h2>
      {!user ? (
        <p>
          {t({ bn: 'বার্তা পাঠাতে', en: 'To send a message,' })} <Link to="/login" state={back}>{t({ bn: 'লগইন করুন', en: 'log in' })}</Link>
          {t({ bn: ' — অথবা উপরের ইমেইলে সরাসরি যোগাযোগ করুন।', en: ' — or contact us directly at the email above.' })}
        </p>
      ) : status === 'sent' ? (
        <AlertBox tone="ok">
          {t({
            bn: 'ধন্যবাদ! আপনার বার্তা পৌঁছেছে — আমরা উত্তর দেব।',
            en: 'Thank you! Your message was received — we will reply.',
          })}
        </AlertBox>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
          style={{ maxWidth: 560 }}
        >
          <label className="ev-label" style={{ display: 'block', marginBottom: 12 }}>
            {t({ bn: 'নাম *', en: 'Name *' })}
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              className="ev-input"
              style={{ marginTop: 4 }}
              required
            />
          </label>
          <label className="ev-label" style={{ display: 'block', marginBottom: 12 }}>
            {t({ bn: 'ইমেইল (ঐচ্ছিক)', en: 'Email (optional)' })}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={200}
              className="ev-input"
              style={{ marginTop: 4 }}
            />
          </label>
          <label className="ev-label" style={{ display: 'block', marginBottom: 12 }}>
            {t({ bn: 'বার্তা *', en: 'Message *' })}
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={5000}
              rows={5}
              className="ev-textarea"
              style={{ marginTop: 4 }}
              required
            />
          </label>
          {error ? <AlertBox tone="error">{error}</AlertBox> : null}
          <Button type="submit" loading={status === 'sending'} size="lg">
            {t({ bn: 'বার্তা পাঠান', en: 'Send message' })}
          </Button>
        </form>
      )}
      <p style={{ marginTop: 20, color: 'var(--ink-soft)', fontSize: 14, lineHeight: 1.6 }}>
        {t({
          bn: 'আপনার বার্তা শুধুমাত্র Eduvelto-র মালিক, অ্যাডমিন ও মডারেটররা দেখতে পান।',
          en: 'Your message is visible only to Eduvelto’s owner, admins and moderators.',
        })}
      </p>
      <ThinGuideSection guide={TRUST_GUIDES['contact']} />
    </PageShell>
  );
}
