// Eduvelto — Decrypt Text tool UI (Privacy batch, 6 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: decryptText() in src/lib/tools/textDecrypt.ts — opens a
// block made by Encrypt Text (AES-256-GCM, PBKDF2-SHA256). A wrong
// password or a damaged block is reported clearly, never as
// scrambled text.
import { useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import { decryptText } from '../../lib/tools/textDecrypt';
import RewardedAdButton from '../../components/RewardedAdButton';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 150, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15, boxSizing: 'border-box' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };
const noteTextStyle: CSSProperties = { margin: '8px 0', fontSize: 15, lineHeight: 1.7, color: 'var(--heading)' };

export function DecryptTextTool() {
  const { t, lang } = useLanguage();
  const [block, setBlock] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [plain, setPlain] = useState<string | null>(null);
  const requestId = useRef(0);

  function clearResults(): void {
    requestId.current += 1; // invalidate any in-flight decryption
    setError(null);
    setPlain(null);
  }

  function localizeError(err: unknown): string {
    const msg = err instanceof Error ? err.message : '';
    if (lang !== 'bn') return msg || 'Could not decrypt.';
    if (/Wrong password/.test(msg)) return 'পাসওয়ার্ড ভুল, অথবা ব্লকটি নষ্ট। ব্লক আর পাসওয়ার্ড দেখে আবার চেষ্টা করুন।';
    if (/not valid Base64/.test(msg)) return 'ব্লকটি সঠিক Base64 নয় — পুরো ব্লকটি বসিয়েছেন কি না দেখুন।';
    if (/too short/.test(msg)) return 'ব্লকটি খুব ছোট — এটি Encrypt Text-এর বার্তা হতে পারে না।';
    if (/version/.test(msg)) return 'এই ব্লকের সংস্করণ এই টুল খুলতে পারে না।';
    if (/Web Crypto/.test(msg)) return 'এই ব্রাউজারে Web Crypto নেই — ডিক্রিপশন করা যাবে না।';
    return 'ডিক্রিপ্ট করা যায়নি।';
  }

  async function handleRun(): Promise<void> {
    clearResults();
    if (block.trim().length === 0) {
      setError(t({ bn: 'আগে এনক্রিপ্ট করা ব্লকটি বসান।', en: 'Paste the encrypted block first.' }));
      return;
    }
    const id = requestId.current;
    setBusy(true);
    try {
      const out = await decryptText(block, password);
      if (requestId.current !== id) return; // inputs changed or cleared meanwhile
      setPlain(out);
    } catch (err) {
      if (requestId.current !== id) return;
      setError(localizeError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="টেক্সট ডিক্রিপ্ট" titleEn="Decrypt Text" descBn="Encrypt Text দিয়ে আটকানো বার্তা খুলুন — ব্লক আর পাসওয়ার্ড দিন, মূল লেখাটি ফিরে পান।" descEn="Decrypt a message made with Encrypt Text by entering its password. A wrong password is reported clearly, never as garbled text." />
      <PdfBatchLayout
        hasFile={block.trim().length > 0 || password.length > 0}
        onRemoveFiles={() => { setBlock(''); setPassword(''); setShowPassword(false); clearResults(); }}
        onRun={() => void handleRun()}
        runDisabled={block.trim().length === 0 || password.length === 0 || busy}
        busy={busy}
        runLabelBn="ডিক্রিপ্ট করুন"
        runLabelEn="Decrypt"
        busyLabelBn="ডিক্রিপ্ট হচ্ছে…"
        busyLabelEn="Decrypting…"
        noteBn="পাসওয়ার্ড ঠিক যেমন সেট করা হয়েছিল তেমনই লিখুন।"
        noteEn="Type the password exactly as it was set."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="decrypt-block">
              {t({ bn: 'এনক্রিপ্ট করা ব্লক', en: 'Encrypted block' })}
            </label>
            <textarea
              id="decrypt-block"
              style={textareaStyle}
              value={block}
              placeholder={t({ bn: 'Encrypt Text থেকে পাওয়া পুরো ব্লকটি এখানে বসান…', en: 'Paste the whole block from Encrypt Text here…' })}
              onChange={(e) => { setBlock(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="decrypt-password">
              {t({ bn: 'পাসওয়ার্ড', en: 'Password' })}
            </label>
            <input
              id="decrypt-password"
              style={inputStyle}
              type={showPassword ? 'text' : 'password'}
              value={password}
              autoComplete="off"
              placeholder={t({ bn: 'যে পাসওয়ার্ড দিয়ে আটকানো হয়েছিল', en: 'The password it was locked with' })}
              onChange={(e) => { setPassword(e.target.value); clearResults(); }}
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
            <legend style={optionLabelStyle}>{t({ bn: 'ডিক্রিপশন কীভাবে হয়', en: 'How decryption works' })}</legend>
            <p style={noteTextStyle}>{t({ bn: 'ব্লকে আছে একটি সংস্করণ সংখ্যা, সল্ট, IV আর AES-256-GCM সাইফারটেক্সট ও তার ট্যাগ। পাসওয়ার্ড আর সল্ট মিলে চাবি বানায়, আর GCM কোনো লেখা ছাড়ার আগেই ট্যাগ মেলায় — তাই পাসওয়ার্ডে বা ব্লকে একটি অক্ষর ভুল হলেও ধরা পড়ে।', en: 'The block holds a version byte, the salt, the IV and the AES-256-GCM ciphertext with its tag. The password and salt rebuild the key, and GCM checks the tag before releasing any text, so a single wrong character in the password or the block is caught.' })}</p>
            <p style={noteTextStyle}>{t({ bn: 'ইমেইল বা চ্যাট অ্যাপ লাইন ভেঙে দিলে বা স্পেস ঢুকিয়ে দিলেও সমস্যা নেই — বসানোর সময় সেগুলো উপেক্ষা করা হয়।', en: 'Line breaks and spaces added by email or chat apps are ignored when you paste.' })}</p>
            <p style={noteTextStyle}>{t({ bn: 'এই টুল শুধু এই সাইটের Encrypt Text দিয়ে বানানো ব্লকই খোলে — অন্য টুলের এনক্রিপশন এখানে খুলবে না।', en: 'This tool only reads the format made by Encrypt Text on this site — text encrypted by other tools will not open here.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {plain !== null ? (
          <div style={resultStyle} role="status">
            <label style={optionLabelStyle} htmlFor="decrypt-result">
              {t({ bn: 'মূল বার্তা', en: 'Original message' })}
            </label>
            <textarea id="decrypt-result" style={textareaStyle} value={plain} readOnly />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={plain} labelBn="বার্তা কপি করুন" labelEn="Copy message" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('decrypted-message.txt', new Blob([plain], { type: 'text/plain;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'পুরো ব্লকটি বসান — প্রথম অক্ষর থেকে শেষ অক্ষর পর্যন্ত।', en: 'Paste the block into Decrypt Text. The whole block, from the first character to the last.' })}</li>
          <li>{t({ bn: 'পাসওয়ার্ডটি লিখুন — ঠিক যেমন সেট করা হয়েছিল, বড় হাতের অক্ষর আর স্পেসসহ।', en: 'Type the password. Exactly as it was set, including capitals and spaces.' })}</li>
          <li>{t({ bn: '“ডিক্রিপ্ট করুন” চাপুন — মূল বার্তাটি আসবে, কপি করার জন্য তৈরি।', en: 'Press Decrypt. The original message appears, ready to copy.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'ভুল পাসওয়ার্ড হলে স্পষ্ট করে জানানো হয় — অর্ধেক ডিক্রিপ্ট করা আবর্জনা কখনো আসে না। ডিক্রিপশনে এক সেকেন্ডের ভগ্নাংশ লাগে, যার বেশিরভাগই চাবি বানানোর ২৫০,০০০ রাউন্ড — যা আক্রমণকারীদেরও ধীর করে।', en: 'A wrong password says so. You never get half-decrypted nonsense. It takes a fraction of a second, mostly the 250,000 rounds of key stretching that also slow attackers down.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পাসওয়ার্ড ঠিক মনে হচ্ছে, তবু ভুল বলছে।', en: 'It says wrong password but I am sure it is right.' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ব্লকের শুরু বা শেষে কোনো অক্ষর বাদ গেছে কি না, পাসওয়ার্ডে বাড়তি স্পেস আছে কি না, বা কোনো অক্ষরের বড়-ছোট হাতের পার্থক্য আছে কি না দেখুন। যেকোনো পার্থক্যেই ব্যর্থ হয়।', en: 'Check for a missing character at the start or end of the block, an extra space in the password, or a different capital letter. Any difference fails.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'অন্য টুলের এনক্রিপ্ট করা লেখা কি খুলবে?', en: 'Can it open text encrypted by other tools?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। এটি শুধু এই সাইটের Encrypt Text দিয়ে বানানো ফরম্যাট পড়ে।', en: 'No. It reads the format made by Encrypt Text on this site.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এটা কি ধীর?', en: 'Is it slow?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — এক সেকেন্ডের ভগ্নাংশ লাগে। বেশিরভাগ সময় যায় চাবি বানানোর ২৫০,০০০ রাউন্ডে, যা আক্রমণকারীদেরও ধীর করে।', en: 'It takes a fraction of a second, mostly the 250,000 rounds of key stretching that also slow attackers down.' })}</p>
        </details>
      </div>
    </section>
  );
}
