// Eduvelto — Encrypt Text tool UI (Privacy batch, 6 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: encryptText() in src/lib/tools/textEncrypt.ts — AES-256-GCM
// with a PBKDF2-SHA256 key (250,000 rounds), fresh salt and IV.
import { useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { encryptText } from '../../lib/tools/textEncrypt';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 150, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15, boxSizing: 'border-box' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };
const noteTextStyle: CSSProperties = { margin: '8px 0', fontSize: 15, lineHeight: 1.7, color: 'var(--heading)' };

export function EncryptTextTool() {
  const { t, lang } = useLanguage();
  const [message, setMessage] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [block, setBlock] = useState<string | null>(null);
  const requestId = useRef(0);

  function clearResults(): void {
    requestId.current += 1; // invalidate any in-flight encryption
    setError(null);
    setBlock(null);
  }

  function localizeError(err: unknown): string {
    const msg = err instanceof Error ? err.message : '';
    if (lang !== 'bn') return msg || 'Could not encrypt.';
    if (/at least 8/.test(msg)) return 'কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড ব্যবহার করুন — পাঁচ বা বেশি এলোমেলো শব্দের পাসফ্রেজ সবচেয়ে ভালো।';
    if (/only spaces/.test(msg)) return 'শুধু স্পেস দিয়ে পাসওয়ার্ড হয় না — আসল পাসওয়ার্ড বাছুন।';
    if (/secure random/.test(msg)) return 'এই ব্রাউজারে নিরাপদ এলোমেলো সংখ্যা পাওয়া যাচ্ছে না — এনক্রিপশন করা যাবে না।';
    if (/Web Crypto/.test(msg)) return 'এই ব্রাউজারে Web Crypto নেই — এনক্রিপশন করা যাবে না।';
    return 'এনক্রিপ্ট করা যায়নি।';
  }

  async function handleRun(): Promise<void> {
    clearResults();
    if (message.length === 0) {
      setError(t({ bn: 'আগে বার্তাটি লিখুন।', en: 'Type your message first.' }));
      return;
    }
    if (password !== confirm) {
      setError(t({ bn: 'দুইবার লেখা পাসওয়ার্ড মেলেনি — আবার দেখুন। ভুল পাসওয়ার্ডে আটকালে বার্তা আর খোলা যাবে না।', en: 'The two passwords do not match — check them. A message locked with a mistyped password cannot be opened.' }));
      return;
    }
    const id = requestId.current;
    setBusy(true);
    try {
      const out = await encryptText(message, password);
      if (requestId.current !== id) return; // inputs changed or cleared meanwhile
      setBlock(out);
    } catch (err) {
      if (requestId.current !== id) return;
      setError(localizeError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="টেক্সট এনক্রিপ্ট" titleEn="Encrypt Text" descBn="পাসওয়ার্ড দিয়ে বার্তা আটকে দিন — AES-256-GCM এনক্রিপশনে একটি ব্লক পাবেন, যা শুধু পাসওয়ার্ডেই খুলবে।" descEn="Encrypt a message with a password using AES-256-GCM. You get one block of text that only the password can unlock." />
      <PdfBatchLayout
        hasFile={message.length > 0 || password.length > 0}
        onRemoveFiles={() => { setMessage(''); setPassword(''); setConfirm(''); setShowPassword(false); clearResults(); }}
        onRun={() => void handleRun()}
        runDisabled={message.length === 0 || password.length === 0 || confirm.length === 0 || busy}
        busy={busy}
        runLabelBn="এনক্রিপ্ট করুন"
        runLabelEn="Encrypt"
        busyLabelBn="এনক্রিপ্ট হচ্ছে…"
        busyLabelEn="Encrypting…"
        noteBn="পাসওয়ার্ডটি বার্তা থেকে আলাদা পথে পাঠান।"
        noteEn="Share the password by a different route from the message."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="encrypt-text">
              {t({ bn: 'বার্তা', en: 'Message' })}
            </label>
            <textarea
              id="encrypt-text"
              style={textareaStyle}
              value={message}
              placeholder={t({ bn: 'এখানে আপনার গোপন বার্তাটি লিখুন…', en: 'Type your secret message here…' })}
              onChange={(e) => { setMessage(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="encrypt-password">
              {t({ bn: 'পাসওয়ার্ড', en: 'Password' })}
            </label>
            <input
              id="encrypt-password"
              style={inputStyle}
              type={showPassword ? 'text' : 'password'}
              value={password}
              autoComplete="off"
              placeholder={t({ bn: 'কমপক্ষে ৮ অক্ষরের শক্ত পাসওয়ার্ড', en: 'A strong password, at least 8 characters' })}
              onChange={(e) => { setPassword(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="encrypt-confirm">
              {t({ bn: 'পাসওয়ার্ড আবার লিখুন', en: 'Type the password again' })}
            </label>
            <input
              id="encrypt-confirm"
              style={inputStyle}
              type={showPassword ? 'text' : 'password'}
              value={confirm}
              autoComplete="off"
              placeholder={t({ bn: 'একই পাসওয়ার্ড আবার', en: 'The same password again' })}
              onChange={(e) => { setConfirm(e.target.value); clearResults(); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={buttonStyle} onClick={() => setShowPassword((v) => !v)}>
                {showPassword ? t({ bn: 'পাসওয়ার্ড লুকান', en: 'Hide password' }) : t({ bn: 'পাসওয়ার্ড দেখুন', en: 'Show password' })}
              </button>
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'এনক্রিপশন কীভাবে হয়', en: 'How the encryption works' })}</legend>
            <p style={noteTextStyle}>{t({ bn: 'AES-256-GCM: ২৫৬-বিটের চাবি দিয়ে বার্তা আটকানো হয়। GCM একটি প্রমাণ-ট্যাগও যোগ করে, তাই এনক্রিপ্ট করা লেখায় কোনো বদল হলে বা পাসওয়ার্ড ভুল হলে তা ধরা পড়ে — আবর্জনা লেখা আসে না।', en: 'AES-256-GCM: the message is locked with a 256-bit key. GCM also adds an authentication tag, so any change to the encrypted text, or a wrong password, is detected and refused rather than producing garbage.' })}</p>
            <p style={noteTextStyle}>{t({ bn: 'PBKDF2: পাসওয়ার্ড থেকে চাবি বানাতে SHA-256 দিয়ে ২৫০,০০০ বার ঘোরানো হয়, এলোমেলো সল্টসহ। এতে প্রতিটি আন্দাজ ধীর হয়, আর একই পাসওয়ার্ডেও প্রতিবার আলাদা চাবি হয়।', en: 'PBKDF2 key stretching: your password is turned into the key by running SHA-256 250,000 times with a random salt. That makes each guess slow for an attacker, and the salt means the same password never gives the same key twice.' })}</p>
            <p style={noteTextStyle}>{t({ bn: 'সৎ সীমা: এই এনক্রিপশন শেখা ও হালকা কাজের জন্য — সঠিক চাবি ব্যবস্থাপনার বিকল্প নয়। পাসওয়ার্ড ভুলে গেলে বার্তা আর ফেরত পাওয়া যাবে না; কোনো ব্যাক ডোর বা রিসেট নেই। পাসওয়ার্ডটি বার্তা থেকে আলাদা পথে শেয়ার করুন।', en: 'Honest limit: this encryption is for learning and light use — not a substitute for proper key management. If the password is forgotten the text cannot be recovered; there is no back door and no reset. Share the password by a different route from the message.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {block ? (
          <div style={resultStyle} role="status">
            <label style={optionLabelStyle} htmlFor="encrypt-result">
              {t({ bn: 'এনক্রিপ্ট করা ব্লক — কপি করে পাঠান', en: 'Encrypted block — copy and send it' })}
            </label>
            <textarea id="encrypt-result" style={textareaStyle} value={block} readOnly />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={block} labelBn="ব্লক কপি করুন" labelEn="Copy block" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('encrypted-message.txt', new Blob([block], { type: 'text/plain;charset=utf-8' }))} />
            </div>
            <p style={noteTextStyle}>{t({ bn: 'প্রাপক Decrypt Text টুলে এই ব্লক আর পাসওয়ার্ড দিয়ে বার্তাটি খুলবেন।', en: 'The recipient opens it with the Decrypt Text tool, using this block and the password.' })}</p>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'বার্তাটি লিখুন — যেকোনো দৈর্ঘ্যের।', en: 'Type your message into Encrypt Text. Any length.' })}</li>
          <li>{t({ bn: 'শক্ত পাসওয়ার্ড বাছুন — পাঁচ বা তার বেশি এলোমেলো শব্দের পাসফ্রেজ সবচেয়ে ভালো। বার্তা থেকে আলাদা পথে শেয়ার করবেন।', en: 'Choose a strong password. A passphrase of five or more random words is ideal. Share it by a different route from the message.' })}</li>
          <li>{t({ bn: '“এনক্রিপ্ট করুন” চাপুন আর ব্লকটি কপি করুন। প্রাপক Decrypt Text দিয়ে খুলবেন।', en: 'Press Encrypt and copy the block. Send it to the recipient, who opens it with Decrypt Text.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'এনক্রিপশন হয় Web Crypto ইঞ্জিন দিয়ে, নিজের লেখা কোড দিয়ে নয় — এটাই মানসম্মত, যাচাই করা পদ্ধতি। সংস্করণ, সল্ট, IV আর সাইফারটেক্সট একটিমাত্র Base64 ব্লকে প্যাক করা হয়, যা ইমেইল বা চ্যাটে বসানো যায়।', en: 'Encryption is done by the Web Crypto engine, not by custom code — the standard, audited way. Version, salt, IV and ciphertext are packed into a single Base64 string you can paste into an email or chat.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পাসওয়ার্ড ভুলে গেলে কী হবে?', en: 'What if I forget the password?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'বার্তা আর ফেরত পাওয়া যাবে না। কোনো ব্যাক ডোর নেই, কোনো রিসেট নেই।', en: 'The text cannot be recovered. There is no back door and no reset.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'একই বার্তা প্রতিবার আলাদা হয় কেন?', en: 'Why does the same message encrypt differently each time?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'প্রতিবার নতুন এলোমেলো সল্ট আর IV ব্যবহার হয়। এটা ইচ্ছাকৃত — এতে বোঝা যায় না দুটি বার্তা একই কি না।', en: 'A new random salt and IV are used every time. This is deliberate: it hides whether two messages are the same.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কতটা শক্তিশালী?', en: 'How strong is it?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এনক্রিপশন নিজে দুর্বল দিক নয় — পাসওয়ার্ডই দুর্বল দিক। ছোট বা সাধারণ পাসওয়ার্ড আন্দাজ করা যায়, তাই লম্বা পাসওয়ার্ড ব্যবহার করুন।', en: 'The encryption itself is not the weak point; the password is. A short or common password can be guessed, so use a long one.' })}</p>
        </details>
      </div>
    </section>
  );
}
