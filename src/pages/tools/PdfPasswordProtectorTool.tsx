// Eduvelto — PDF Password Protector tool UI (27 Nov 2026).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/pdfPasswordProtector.ts (QPDF WASM, lazy).
// Real AES-256 encryption: after protecting, the UI itself verifies
// with QPDF that the entered password opens the file, and shows the
// result — a file that opens without a password is never offered.

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  checkProtectedPdf, isPdfFile, protectPdf, validateProtectOptions,
  PDF_PROTECT_MAX_MB, PDF_PROTECT_MIN_PASSWORD,
} from '../../lib/tools/pdfPasswordProtector';
import {
  cardStyle, errorStyle, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, inputStyle, isOverLimit, labelStyle,
  noteStyle, PrivacyNote, resultStyle, Tile, tileGridStyle, trustChipStyle,
} from './toolShared';
import { PdfFilePicker, PdfOutputNameField } from './pdfSingleFileShared';
import { sanitizePdfFileName } from '../../lib/tools/pdfPageOps';

export function PdfPasswordProtectorTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [userPassword, setUserPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const [resultBytes, setResultBytes] = useState(0);
  const [outputName, setOutputName] = useState('');
  const [verified, setVerified] = useState<'idle' | 'checking' | 'ok' | 'wrong'>('idle');
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    const url = urlRef.current;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  function clearResult(): void {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setResultUrl(null);
    setVerified('idle');
  }

  function handleFile(next: File | null): void {
    setError(null);
    clearResult();
    if (!next) {
      setFile(null);
      setOutputName('');
      return;
    }
    if (!isPdfFile(next, next.name)) {
      setFile(null);
      setError('not-pdf');
      return;
    }
    if (isOverLimit(next, PDF_PROTECT_MAX_MB)) {
      setFile(null);
      setError('too-big');
      return;
    }
    setFile(next);
    setOutputName(next.name.replace(/\.pdf$/i, '') + '-protected.pdf');
  }

  async function handleProtect(): Promise<void> {
    if (!file) return;
    setError(null);
    setVerified('idle');
    if (userPassword !== confirmPassword) {
      setError('mismatch');
      return;
    }
    try {
      validateProtectOptions(userPassword, ownerPassword);
    } catch (e) {
      const message = e instanceof Error ? e.message : '';
      setError(message.includes('too long') ? 'too-long' : message.includes('start with') ? 'starts-dash' : 'short');
      return;
    }
    setBusy(true);
    try {
      const blob = await protectPdf(file, userPassword, ownerPassword);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      setResultUrl(url);
      setResultBytes(blob.size);
      // Verify with QPDF itself: the entered password must open the file.
      setVerified('checking');
      const check = await checkProtectedPdf(blob, userPassword);
      setVerified(check === 'ok' ? 'ok' : 'wrong');
      if (check !== 'ok') {
        setError('verify-failed');
      }
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  const protectedName = sanitizePdfFileName(outputName || 'protected.pdf');

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="pdf-password-title">
      <div style={heroStyle}>
        <h2 id="pdf-password-title" style={heroTitleStyle}>{t({ bn: 'পিডিএফ পাসওয়ার্ড প্রোটেক্টর', en: 'PDF Password Protector' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'PDF ফাইলে পাসওয়ার্ড বসিয়ে তা পাসওয়ার্ড ছাড়া যাতে না খোলা যায় সেই ব্যবস্থা করুন।', en: 'Add a password to a PDF file so it cannot be opened without it.' })}</p>
        <span style={trustChipStyle}>QPDF • AES-256</span>
      </div>
      <PdfFilePicker
        id="pdf-protect-file"
        labelBn="পিডিএফ ফাইল"
        labelEn="PDF file"
        file={file}
        maxMb={PDF_PROTECT_MAX_MB}
        onFile={(f) => handleFile(f)}
        onClear={() => handleFile(null)}
      />
      {file ? (
        <PdfOutputNameField id="pdf-protect-output-name" value={outputName} onChange={setOutputName} />
      ) : null}
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="pdf-protect-password">{t({ bn: 'পাসওয়ার্ড (খুলতে লাগবে)', en: 'Password (needed to open)' })}</label>
        <input
          id="pdf-protect-password"
          style={inputStyle}
          type="password"
          autoComplete="new-password"
          value={userPassword}
          onChange={(e) => { setUserPassword(e.target.value); clearResult(); }}
          placeholder={t({ bn: `কমপক্ষে ${PDF_PROTECT_MIN_PASSWORD} অক্ষর`, en: `At least ${PDF_PROTECT_MIN_PASSWORD} characters` })}
        />
      </div>
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="pdf-protect-confirm">{t({ bn: 'পাসওয়ার্ড আবার লিখুন', en: 'Type the password again' })}</label>
        <input
          id="pdf-protect-confirm"
          style={inputStyle}
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => { setConfirmPassword(e.target.value); clearResult(); }}
        />
      </div>
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="pdf-protect-owner">{t({ bn: 'মালিকের পাসওয়ার্ড (ঐচ্ছিক — খালি থাকলে উপরেরটিই হবে)', en: 'Owner password (optional — blank means the same as above)' })}</label>
        <input
          id="pdf-protect-owner"
          style={inputStyle}
          type="password"
          autoComplete="new-password"
          value={ownerPassword}
          onChange={(e) => { setOwnerPassword(e.target.value); clearResult(); }}
        />
      </div>
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleProtect()} loading={busy} disabled={!file || userPassword === ''}>
          {t({ bn: 'পাসওয়ার্ড বসান', en: 'Protect PDF' })}
        </Button>
      </div>
      <PrivacyNote limitMb={PDF_PROTECT_MAX_MB} />
      <p style={noteStyle}>
        {t({
          bn: 'পাসওয়ার্ড ভুলে গেলে ফাইলটি আর খোলা যাবে না, তাই কোথাও লিখে রাখুন।',
          en: 'If you forget the password, the file cannot be opened again, so write it down somewhere.',
        })}
      </p>
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-pdf' ? t({ bn: 'শুধু পিডিএফ ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' })
            : error === 'too-big' ? t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট পিডিএফ বাছুন।', en: 'The file is over 10 MB — choose a smaller PDF.' })
            : error === 'mismatch' ? t({ bn: 'দুইবার লেখা পাসওয়ার্ড মিলছে না — আবার লিখুন।', en: 'The two passwords do not match — please type them again.' })
            : error === 'short' ? t({ bn: `পাসওয়ার্ড কমপক্ষে ${PDF_PROTECT_MIN_PASSWORD} অক্ষরের হতে হবে।`, en: `The password must be at least ${PDF_PROTECT_MIN_PASSWORD} characters.` })
            : error === 'too-long' ? t({ bn: 'পাসওয়ার্ডটি বেশি লম্বা — সর্বোচ্চ প্রায় ১২৭টি ইংরেজি অক্ষর বা ৪২টি বাংলা অক্ষর চলবে। এর চেয়ে লম্বা পাসওয়ার্ড দিলে ফাইলটি আর খোলা যাবে না, তাই ছোট পাসওয়ার্ড দিন।', en: 'The password is too long — at most about 127 English characters or 42 Bangla characters work. A longer password would make a file that cannot be opened, so please use a shorter one.' })
            : error === 'starts-dash' ? t({ bn: 'পাসওয়ার্ড "-" দিয়ে শুরু করা যাবে না — অন্য পাসওয়ার্ড দিন।', en: 'The password must not start with "-" — please choose a different password.' })
            : error === 'verify-failed' ? t({ bn: 'সুরক্ষা যাচাই করা যায়নি — ফাইলটি ডাউনলোড করবেন না, আবার চেষ্টা করুন।', en: 'Protection could not be verified — do not download the file, please try again.' })
            : t({ bn: 'সুরক্ষা দেওয়া যায়নি — ফাইলটি নষ্ট হতে পারে বা এতে আগেই পাসওয়ার্ড দেওয়া আছে। আবার চেষ্টা করুন।', en: 'Could not protect — the file may be corrupt or already password-protected. Please try again.' })}
        </p>
      ) : null}
      {resultUrl ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'সুরক্ষিত পিডিএফ', en: 'Protected PDF' })}</p>
          <p style={headlineStyle}>AES-256</p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'আগের আকার', en: 'Original size' })} value={file ? `${(file.size / 1024).toFixed(1)} KB` : '—'} />
            <Tile label={t({ bn: 'সুরক্ষিত আকার', en: 'Protected size' })} value={`${(resultBytes / 1024).toFixed(1)} KB`} />
            <Tile
              label={t({ bn: 'যাচাই', en: 'Verified' })}
              value={
                verified === 'ok'
                  ? t({ bn: '✓ পাসওয়ার্ডে খোলে', en: '✓ Opens with password' })
                  : verified === 'checking'
                    ? t({ bn: 'যাচাই চলছে…', en: 'Checking…' })
                    : t({ bn: 'যাচাই হয়নি', en: 'Not verified' })
              }
            />
          </div>
          {verified === 'ok' ? (
            <>
              <a ref={downloadRef} href={resultUrl} download={protectedName} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
              {/* Ads rollout B2 (27 Nov 2026): this download goes through RewardedAdButton — Free Download is live, the 30s Unlock stays disabled until AdSense approval (never a fake timer). */}
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadRef.current?.click()} />
            </>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
