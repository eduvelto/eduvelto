// Eduvelto — TOTP Code Generator tool UI (Privacy batch, 6 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: totpCode() in src/lib/tools/totpGenerator.ts (RFC 6238).
// Works out the current two-factor code from a Base32 secret key or
// an otpauth:// link, exactly as an authenticator app does. The code
// ticks live every second.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import {
  buildOtpauthUri,
  decodeBase32,
  generateTotpSecret,
  parseOtpauthUri,
  totpCode,
  type TotpAlgorithm,
  type TotpResult,
} from '../../lib/tools/totpGenerator';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15, boxSizing: 'border-box', fontFamily: 'monospace' };
const selectStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };
const codeStyle: CSSProperties = { fontFamily: 'monospace', fontSize: 40, fontWeight: 800, letterSpacing: 4, color: 'var(--heading)', margin: '4px 0' };
const noteTextStyle: CSSProperties = { margin: '8px 0', fontSize: 15, lineHeight: 1.7, color: 'var(--heading)' };
const uriStyle: CSSProperties = { width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.6, wordBreak: 'break-all' };

function spacedCode(code: string): string {
  const half = code.length / 2;
  return `${code.slice(0, half)} ${code.slice(half)}`;
}

export function TotpGeneratorTool() {
  const { t, lang } = useLanguage();
  const [secret, setSecret] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [uriInput, setUriInput] = useState('');
  const [label, setLabel] = useState('');
  const [issuer, setIssuer] = useState('');
  const [digits, setDigits] = useState<6 | 8>(6);
  const [period, setPeriod] = useState(30);
  const [algorithm, setAlgorithm] = useState<TotpAlgorithm>('SHA-1');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TotpResult | null>(null);
  const [active, setActive] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [showProvisioning, setShowProvisioning] = useState(false);
  const requestId = useRef(0);

  function localizeError(err: unknown): string {
    const msg = err instanceof Error ? err.message : '';
    if (lang !== 'bn') return msg || 'Could not make the code.';
    if (/too short/.test(msg)) return 'সিক্রেটটি খুব ছোট — আসল TOTP সিক্রেট কমপক্ষে ১৬ অক্ষরের হয়। কোনো অক্ষর বাদ গেছে কি না দেখুন।';
    if (/not Base32|not valid Base32|impossible Base32/.test(msg)) return 'সিক্রেটটি সঠিক Base32 নয় — অক্ষরগুলো দেখে নিন।';
    if (/no secret/.test(msg)) return 'লিংকটিতে কোনো সিক্রেট নেই।';
    if (/hotp|Only otpauth/.test(msg)) return 'শুধু otpauth://totp/ লিংক চলে — কাউন্টারভিত্তিক (hotp) লিংক চলে না।';
    if (/not an otpauth|could not be read|broken %/.test(msg)) return 'লিংকটি পড়া যায়নি — পুরো otpauth:// লিংকটি বসান।';
    if (/Digits/.test(msg)) return 'কোডের অঙ্ক ৬ বা ৮ হতে হবে।';
    if (/Period/.test(msg)) return 'মেয়াদ ১–৩০০ সেকেন্ডের মধ্যে হতে হবে।';
    if (/algorithm/i.test(msg)) return 'অ্যালগরিদম SHA1, SHA256 বা SHA512 হতে হবে।';
    if (/secure random/.test(msg)) return 'এই ব্রাউজারে নিরাপদ এলোমেলো সংখ্যা পাওয়া যাচ্ছে না।';
    if (/Web Crypto/.test(msg)) return 'এই ব্রাউজারে Web Crypto নেই — কোড বানানো যাবে না।';
    if (/Type the secret/.test(msg)) return 'আগে সিক্রেট কি-টি বসান।';
    return 'কোড বানানো যায়নি।';
  }

  /** The provisioning URI for the current secret (null when the secret is not valid Base32 yet). */
  let provisioningUri: string | null = null;
  try {
    const clean = secret.replace(/[\s=]/g, '');
    if (clean.length > 0) {
      decodeBase32(clean);
      provisioningUri = buildOtpauthUri({ secret: clean, label, issuer, digits, period, algorithm });
    }
  } catch {
    provisioningUri = null;
  }

  async function refresh(secretText: string, opts: { digits: 6 | 8; period: number; algorithm: TotpAlgorithm }): Promise<void> {
    const id = requestId.current + 1;
    requestId.current = id;
    try {
      const out = await totpCode(secretText, opts);
      if (requestId.current !== id) return;
      setResult(out);
      setError(null);
    } catch (err) {
      if (requestId.current !== id) return;
      setResult(null);
      setError(localizeError(err));
    }
  }

  // Live ticking: once a code is shown, recompute every second so the
  // code and countdown follow the clock. (The reference page only
  // recomputes when a field is edited; live ticking is a deliberate
  // improvement — the code is useless if it is stale.)
  useEffect(() => {
    if (!active) return undefined;
    const timer = window.setInterval(() => {
      void refresh(secret, { digits, period, algorithm });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, secret, digits, period, algorithm]);

  // QR code for the provisioning URI (dynamic import, same pattern as the QR tools).
  useEffect(() => {
    let cancelled = false;
    if (!provisioningUri) {
      setQrDataUrl(null);
      return undefined;
    }
    void (async () => {
      try {
        const { default: QRCode } = await import('qrcode');
        const url = await QRCode.toDataURL(provisioningUri, { width: 220, margin: 1, errorCorrectionLevel: 'M' });
        if (!cancelled) setQrDataUrl(url);
      } catch {
        if (!cancelled) setQrDataUrl(null);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provisioningUri]);

  function handleRun(): void {
    setError(null);
    if (secret.trim().length === 0) {
      setError(t({ bn: 'আগে সিক্রেট কি-টি বসান।', en: 'Paste the secret key first.' }));
      return;
    }
    setActive(true);
    void refresh(secret, { digits, period, algorithm });
  }

  function handleNewSecret(): void {
    const fresh = generateTotpSecret();
    setSecret(fresh);
    setError(null);
    setResult(null);
    setActive(false);
    setShowProvisioning(false);
  }

  function handleUseUri(): void {
    try {
      const parsed = parseOtpauthUri(uriInput);
      setSecret(parsed.secret);
      setLabel(parsed.label);
      setIssuer(parsed.issuer);
      setDigits(parsed.digits);
      setPeriod(parsed.period);
      setAlgorithm(parsed.algorithm);
      setError(null);
      setResult(null);
      setActive(false);
    } catch (err) {
      setError(localizeError(err));
    }
  }

  const countdownPct = result ? Math.round((result.secondsRemaining / result.period) * 100) : 0;

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="TOTP কোড জেনারেটর" titleEn="TOTP Code Generator" descBn="Base32 সিক্রেট কি বা otpauth:// লিংক থেকে বর্তমান টু-ফ্যাক্টর কোড বের করুন — ঠিক অথেনটিকেটর অ্যাপের মতো।" descEn="Work out the current two-factor code (TOTP) from a secret key or otpauth link, as an authenticator app would." />
      <PdfBatchLayout
        hasFile={secret.trim().length > 0}
        onRemoveFiles={() => { setSecret(''); setUriInput(''); setLabel(''); setIssuer(''); setResult(null); setActive(false); setError(null); setShowSecret(false); setShowProvisioning(false); }}
        onRun={handleRun}
        runDisabled={secret.trim().length === 0}
        runLabelBn="কোড দেখুন"
        runLabelEn="Show code"
        busyLabelBn="কোড বানানো হচ্ছে…"
        busyLabelEn="Making code…"
        noteBn="আসল অ্যাকাউন্টের জন্য ভালো অথেনটিকেটর অ্যাপ ব্যবহার করাই ভালো।"
        noteEn="For real accounts, prefer a proper authenticator app."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="totp-secret">
              {t({ bn: 'সিক্রেট কি (Base32)', en: 'Secret key (Base32)' })}
            </label>
            <input
              id="totp-secret"
              style={inputStyle}
              type={showSecret ? 'text' : 'password'}
              value={secret}
              autoComplete="off"
              placeholder={t({ bn: 'যেমন: JBSWY3DPEHPK3PXP', en: 'e.g. JBSWY3DPEHPK3PXP' })}
              onChange={(e) => { setSecret(e.target.value); setResult(null); setActive(false); setError(null); setShowProvisioning(false); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={buttonStyle} onClick={() => setShowSecret((v) => !v)}>
                {showSecret ? t({ bn: 'সিক্রেট লুকান', en: 'Hide secret' }) : t({ bn: 'সিক্রেট দেখুন', en: 'Show secret' })}
              </button>
              <button type="button" style={buttonStyle} onClick={handleNewSecret}>
                {t({ bn: 'নতুন সিক্রেট বানান', en: 'Generate a new secret' })}
              </button>
            </div>
            <label style={{ ...optionLabelStyle, marginTop: 16 }} htmlFor="totp-uri">
              {t({ bn: 'অথবা otpauth:// লিংক বসান', en: 'Or paste an otpauth:// link' })}
            </label>
            <input
              id="totp-uri"
              style={inputStyle}
              type="text"
              value={uriInput}
              autoComplete="off"
              placeholder="otpauth://totp/…?secret=…"
              onChange={(e) => setUriInput(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={buttonStyle} onClick={handleUseUri} disabled={uriInput.trim().length === 0}>
                {t({ bn: 'লিংক থেকে নিন', en: 'Use this link' })}
              </button>
            </div>
            <label style={{ ...optionLabelStyle, marginTop: 16 }} htmlFor="totp-label">
              {t({ bn: 'অ্যাকাউন্টের নাম (QR লিংকের জন্য)', en: 'Account name (for the QR link)' })}
            </label>
            <input
              id="totp-label"
              style={{ ...inputStyle, fontFamily: 'inherit' }}
              type="text"
              value={label}
              autoComplete="off"
              placeholder={t({ bn: 'যেমন: ana@example.com', en: 'e.g. ana@example.com' })}
              onChange={(e) => setLabel(e.target.value)}
            />
            <label style={optionLabelStyle} htmlFor="totp-issuer">
              {t({ bn: 'সেবার নাম (ঐচ্ছিক)', en: 'Service name (optional)' })}
            </label>
            <input
              id="totp-issuer"
              style={{ ...inputStyle, fontFamily: 'inherit' }}
              type="text"
              value={issuer}
              autoComplete="off"
              placeholder={t({ bn: 'যেমন: Example', en: 'e.g. Example' })}
              onChange={(e) => setIssuer(e.target.value)}
            />
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <label style={optionLabelStyle} htmlFor="totp-digits">
              {t({ bn: 'কোডের অঙ্ক', en: 'Code digits' })}
            </label>
            <select id="totp-digits" style={selectStyle} value={digits} onChange={(e) => { setDigits(Number(e.target.value) as 6 | 8); setResult(null); setActive(false); }}>
              <option value={6}>6 {t({ bn: 'অঙ্ক (সাধারণ)', en: 'digits (usual)' })}</option>
              <option value={8}>8 {t({ bn: 'অঙ্ক', en: 'digits' })}</option>
            </select>
            <label style={optionLabelStyle} htmlFor="totp-period">
              {t({ bn: 'মেয়াদ (সেকেন্ড)', en: 'Period (seconds)' })}
            </label>
            <select id="totp-period" style={selectStyle} value={period} onChange={(e) => { setPeriod(Number(e.target.value)); setResult(null); setActive(false); }}>
              <option value={30}>30 {t({ bn: 'সেকেন্ড (সাধারণ)', en: 'seconds (usual)' })}</option>
              <option value={60}>60 {t({ bn: 'সেকেন্ড', en: 'seconds' })}</option>
              {period !== 30 && period !== 60 ? (
                <option value={period}>{period} {t({ bn: 'সেকেন্ড (লিংক থেকে)', en: 'seconds (from link)' })}</option>
              ) : null}
            </select>
            <label style={optionLabelStyle} htmlFor="totp-algorithm">
              {t({ bn: 'অ্যালগরিদম', en: 'Algorithm' })}
            </label>
            <select id="totp-algorithm" style={selectStyle} value={algorithm} onChange={(e) => { setAlgorithm(e.target.value as TotpAlgorithm); setResult(null); setActive(false); }}>
              <option value="SHA-1">SHA-1 {t({ bn: '(সাধারণ)', en: '(usual)' })}</option>
              <option value="SHA-256">SHA-256</option>
              <option value="SHA-512">SHA-512</option>
            </select>
            <p style={noteTextStyle}>{t({ bn: 'বেশিরভাগ সেবা ৬ অঙ্ক, ৩০ সেকেন্ড আর SHA-1 ব্যবহার করে।', en: 'Most services use 6 digits, 30 seconds and SHA-1.' })}</p>
            <p style={noteTextStyle}>{t({ bn: 'সতর্কতা: 2FA সিক্রেট পাসওয়ার্ডের মতোই সংবেদনশীল — যে এটি দেখে, সে আপনার কোড বানাতে পারবে। এই পাতায় আসল অ্যাকাউন্টের সিক্রেট পরীক্ষা না করাই ভালো; আসল অ্যাকাউন্টে অথেনটিকেটর অ্যাপ ব্যবহার করুন।', en: 'Warning: a 2FA secret is as sensitive as a password. Anyone who sees it can make your codes. Prefer a proper authenticator app for real accounts.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 700, color: 'var(--heading)' }}>
              {t({ bn: 'বর্তমান কোড', en: 'Current code' })}
            </p>
            <p style={codeStyle}>{spacedCode(result.code)}</p>
            <div style={{ height: 8, borderRadius: 4, background: 'var(--surface)', border: '1px solid var(--line)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${countdownPct}%`, background: 'var(--tool-accent, #d9a441)', transition: 'width 1s linear' }} />
            </div>
            <p style={noteTextStyle}>
              {t({ bn: `${result.secondsRemaining} সেকেন্ড বাকি — তারপর কোড বদলাবে।`, en: `${result.secondsRemaining} seconds left — then the code changes.` })}
            </p>
            <p style={noteTextStyle}>
              {t({ bn: 'পরের কোড: ', en: 'Next code: ' })}
              <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{spacedCode(result.nextCode)}</span>
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result.code} labelBn="কোড কপি করুন" labelEn="Copy code" />
            </div>
            {provisioningUri && !showProvisioning ? (
              <div style={{ marginTop: 16 }}>
                <button type="button" style={buttonStyle} onClick={() => setShowProvisioning(true)}>
                  {t({ bn: 'QR লিংক দেখুন (এতে সিক্রেটটি খোলা লেখা থাকে)', en: 'Show provisioning link (it contains the secret in plain text)' })}
                </button>
              </div>
            ) : null}
            {provisioningUri && showProvisioning ? (
              <div style={{ marginTop: 16 }}>
                <p style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700, color: 'var(--heading)' }}>
                  {t({ bn: 'QR লিংক — অথেনটিকেটর অ্যাপে স্ক্যান করুন', en: 'Provisioning link — scan it in an authenticator app' })}
                </p>
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt={t({ bn: 'TOTP সেটআপের QR কোড', en: 'QR code for TOTP setup' })} width={220} height={220} style={{ display: 'block', borderRadius: 8, background: '#ffffff' }} />
                ) : null}
                <p style={{ ...uriStyle, marginTop: 12 }}>{provisioningUri}</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                  <CopyButton text={provisioningUri} labelBn="লিংক কপি করুন" labelEn="Copy link" />
                </div>
                <p style={noteTextStyle}>{t({ bn: 'সিক্রেটটি নিরাপদে রাখুন — যে এটি পাবে, সে আপনার কোড বানাতে পারবে।', en: 'Keep the secret safe — anyone who gets it can make your codes.' })}</p>
              </div>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'সিক্রেটটি বসান — স্পেস আর ছোট হাতের অক্ষর চলবে। অথবা QR কোডের পেছনের otpauth:// লিংকটি বসিয়ে “লিংক থেকে নিন” চাপুন।', en: 'Paste the secret into TOTP Code Generator. Spaces and lower case are fine. Or paste the otpauth:// link from a QR code and press “Use this link”.' })}</li>
          <li>{t({ bn: 'অঙ্ক, মেয়াদ আর অ্যালগরিদম দেখে নিন — বেশিরভাগ সেবায় ৬ অঙ্ক, ৩০ সেকেন্ড আর SHA-1।', en: 'Check digits, period and algorithm. Most services use 6 digits, 30 seconds and SHA-1.' })}</li>
          <li>{t({ bn: 'কোডটি পড়ুন — প্রতি মেয়াদে বদলায়, আর এই পাতায় প্রতি সেকেন্ডে নিজে নিজে আপডেট হয়।', en: 'Read the code. It changes every period, and this page updates it live every second.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'TOTP মানে সময়ভিত্তিক একবারের পাসওয়ার্ড (RFC 6238)। সিক্রেট কি আর বর্তমান সময় — ৩০ সেকেন্ডের ধাপে গোনা — HMAC দিয়ে মিলিয়ে একটি ছোট কোড বানানো হয়। আপনার ফোন আর সার্ভার একই হিসাব করে, তাই কোডগুলো মেলে — দুটোর মধ্যে কোনো সংযোগ ছাড়াই।', en: 'TOTP is a time-based one-time password (RFC 6238). The secret key and the current time, counted in 30-second steps, are combined with HMAC to produce a short code. Your phone and the server do the same sum, so the codes match without any connection between them.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আসল 2FA সিক্রেট বসানো কি নিরাপদ?', en: 'Is it safe to paste a real 2FA secret?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: '2FA সিক্রেট পাসওয়ার্ডের মতোই সংবেদনশীল। যে এটি দেখে, সে আপনার কোড বানাতে পারবে। আসল অ্যাকাউন্টে ভালো অথেনটিকেটর অ্যাপ ব্যবহার করাই ভালো।', en: 'A 2FA secret is as sensitive as a password. Anyone who sees it can make your codes. Prefer a proper authenticator app for real accounts.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আমার কোড মিলছে না কেন?', en: 'Why does my code not match?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'TOTP ঘড়ির ওপর নির্ভর করে। ডিভাইসের ঘড়ি কয়েক সেকেন্ডও ভুল থাকলে কোড আলাদা হয়। অঙ্ক, মেয়াদ আর অ্যালগরিদমও দেখে নিন।', en: 'TOTP depends on the clock. If your device clock is off by more than a few seconds, codes differ. Also check the digits, period and algorithm.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'HOTP কাউন্টার কোড কি চলে?', en: 'Does it support HOTP counter codes?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। এটি শুধু সময়ভিত্তিক কোড বানায়।', en: 'No. It makes time-based codes only.' })}</p>
        </details>
      </div>
    </section>
  );
}
