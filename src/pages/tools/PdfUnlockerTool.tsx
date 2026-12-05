// Eduvelto — Unlock PDF tool UI (6 Dec 2026, PDF batch step 5).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: unlockPdf() in src/lib/tools/pdfUnlocker.ts (qpdf-wasm
// --decrypt, verified 6 Dec 2026 for AES-256 / AES-128 / RC4-40 /
// permissions-only). 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import { unlockPdf } from '../../lib/tools/pdfUnlocker';
import { protectPdf } from '../../lib/tools/pdfPasswordProtector';
import { downloadBlob, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '0 12px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
  boxSizing: 'border-box',
};

const optionLabelStyle: CSSProperties = {
  display: 'block',
  fontSize: 15,
  fontWeight: 600,
  color: '#0a3d2c',
  margin: '4px 0 6px',
};

export const UNLOCK_SAMPLE_PASSWORD = 'eduvelto123';

export function PdfUnlockerTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResultBlob(null);
    setProgress('');
  }

  async function handleFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    clearResults();
    if (selected.size > 50 * 1024 * 1024) {
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      setFile(selected);
      setPageCount(pages);
    } catch {
      // Encrypted files have no readable page count via pdf-lib —
      // that is normal here, not an error: the unlocker itself
      // will open them. Accept the file and let Run decide.
      setFile(selected);
      setPageCount(0);
    }
  }

  /** Locked sample: a 2-page PDF protected with the password shown in the note. */
  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const sample = await makeSamplePdf(2);
      const locked = await protectPdf(sample, UNLOCK_SAMPLE_PASSWORD, UNLOCK_SAMPLE_PASSWORD);
      setFile(new File([locked], 'eduvelto-locked-sample.pdf', { type: 'application/pdf' }));
      setPageCount(2);
      setPassword(UNLOCK_SAMPLE_PASSWORD);
      setDone(t({ bn: `নমুনা ফাইল তৈরি হয়েছে — এটি পাসওয়ার্ড দিয়ে লক করা। পাসওয়ার্ড ঘরে ${UNLOCK_SAMPLE_PASSWORD} দেওয়া আছে — এবার আনলক করুন।`, en: `Sample file created — it is locked with a password. The password box already has ${UNLOCK_SAMPLE_PASSWORD} — now unlock it.` }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFiles(): void {
    setFile(null);
    setPageCount(0);
    setPassword('');
    clearResults();
  }

  async function handleUnlock(): Promise<void> {
    if (!file) return;
    clearResults();
    setBusy(true);
    setProgress(t({ bn: 'লক খোলা হচ্ছে…', en: 'Unlocking…' }));
    try {
      const result = await unlockPdf(file, password);
      setProgress('');
      setResultBlob(result.blob);
      if (!result.wasEncrypted) {
        setDone(t({ bn: `এই ফাইলে কোনো লক ছিল না — ${result.pageCount} পাতার ফাইলটি যেমন ছিল তেমনই আছে।`, en: `This file had no lock — the ${result.pageCount}-page file is unchanged.` }));
        return;
      }
      setDone(
        result.hadOpenPassword
          ? t({ bn: `লক খোলা হয়েছে — ${result.pageCount} পাতার ফাইলটি আর পাসওয়ার্ড চাইবে না। পাতা, বুকমার্ক, লিংক ও ফর্ম — সব আগের মতোই আছে।`, en: `Unlocked — the ${result.pageCount}-page file will no longer ask for a password. Pages, bookmarks, links and forms are all as they were.` })
          : t({ bn: `ছাপা ও কপির বাধা তুলে দেওয়া হয়েছে — ${result.pageCount} পাতার ফাইলটি এখন ছাপা ও কপি করা যাবে।`, en: `The printing and copying limits are lifted — the ${result.pageCount}-page file can now be printed and copied.` }),
      );
    } catch (e) {
      setProgress('');
      setError(e instanceof Error ? e.message : t({ bn: 'ফাইলটি আনলক করা যায়নি — পাসওয়ার্ড দেখে আবার চেষ্টা করুন।', en: 'Could not unlock the file — check the password and try again.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="PDF আনলক করুন" titleEn="Unlock PDF" descBn="লক করা PDF-এর পাসওয়ার্ড খুলে দিন — আর প্রতিবার পাসওয়ার্ড চাইবে না। ছাপা বা কপির বাধা থাকলেও তা তুলে দেওয়া যায়।" descEn="Remove the password from a locked PDF — so it stops asking every time. Printing or copying limits can be lifted too." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleUnlock()}
        runDisabled={!file}
        busy={busy}
        runLabelBn="আনলক করুন"
        runLabelEn="Unlock the PDF"
        busyLabelBn="লক খোলা হচ্ছে…"
        busyLabelEn="Unlocking…"
        noteBn="শুধু নিজের ফাইল বা খোলার অনুমতি আছে এমন ফাইল আনলক করুন।"
        noteEn="Only unlock files you own or are allowed to open."
        dropZone={
          <PdfBatchDropZone
            inputId="pdf-unlock-file"
            labelBn="লক করা PDF ফাইল এখানে ছাড়ুন"
            labelEn="Drop your locked PDF here"
            hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB। ফাইল আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।"
            hintEn="Or click to choose a file — at most 50 MB. The file stays on your device; nothing is uploaded."
            onFiles={(files) => void handleFiles(files)}
            below={
              <>
                <ButtonRow>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                    {t({ bn: 'লক করা নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a locked sample PDF' })}
                  </button>
                </ButtonRow>
                {file ? (
                  <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name}${pageCount > 0 ? ` — ${pageCount} পাতা` : ''}।`, en: `File: ${file.name}${pageCount > 0 ? ` — ${pageCount} page(s)` : ''}.` })}</p>
                ) : null}
              </>
            }
          />
        }
        options={
          <div>
            <label style={optionLabelStyle} htmlFor="pdf-unlock-password">
              {t({ bn: 'পাসওয়ার্ড', en: 'Password' })}
            </label>
            <input
              id="pdf-unlock-password"
              style={inputStyle}
              type="password"
              autoComplete="off"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t({ bn: 'ফাইল খুলতে যে পাসওয়ার্ড লাগে', en: 'The password needed to open the file' })}
            />
            <p style={noteStyle}>
              {t({ bn: 'ফাইলটি শুধু ছাপা বা কপি করতে বাধা দিলে (খুলতে পাসওয়ার্ড লাগে না) ঘরটি খালি রাখুন — বাধা পাসওয়ার্ড ছাড়াই তুলে দেওয়া হবে।', en: 'If the file only blocks printing or copying (no password to open it), leave the box empty — the limits are lifted without a password.' })}
            </p>
          </div>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
          </div>
        ) : null}
        {done && resultBlob && file ? (
          <div style={{ marginTop: 12 }}>
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(pdfOutputName(file.name, 'unlocked'), resultBlob)} />
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'লক করা PDF ফাইলটি ছাড়ুন বা বেছে নিন।', en: 'Drop your locked PDF file or choose it.' })}</li>
          <li>{t({ bn: 'ফাইল খুলতে পাসওয়ার্ড লাগলে তা লিখুন; শুধু ছাপা/কপির বাধা থাকলে ঘর খালি রাখুন।', en: 'Type the password if the file needs one to open; leave it empty if it only blocks printing or copying.' })}</li>
          <li>{t({ bn: 'আনলক করুন — লক খোলা ফাইলটি ডাউনলোড করুন।', en: 'Unlock it — then download the unlocked file.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'নিজের বা খোলার অনুমতি আছে এমন PDF-এর লক খুলে দেয় — খোলার পাসওয়ার্ড থাকলে তা দিতে হয়, আর শুধু ছাপা বা কপির বাধা থাকলে পাসওয়ার্ড ছাড়াই তুলে দেওয়া হয়। পাতা, বুকমার্ক, লিংক ও ফর্মের ঘর — সব আগের মতোই থাকে; শুধু লকটাই যায়। সব কাজ আপনার ব্রাউজারেই হয়, ফাইল কোথাও আপলোড হয় না।', en: 'Removes the lock from a PDF you own or are allowed to open — an open password must be typed in, while printing or copying limits lift without one. Pages, bookmarks, links and form fields all stay as they were; only the lock goes. Everything happens in your browser; the file is never uploaded.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ভুল পাসওয়ার্ড দিলে কী হবে?', en: 'What if I type the wrong password?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'সঙ্গে সঙ্গে ভুল পাসওয়ার্ডের বার্তা আসবে, কিছুই বদলাবে না। সঠিক পাসওয়ার্ড লিখে আবার চেষ্টা করুন।', en: 'You will get a wrong-password message at once and nothing will change. Type the correct password and try again.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পাসওয়ার্ড না জানলে কি খোলা যাবে?', en: 'Can I unlock a file if I do not know the password?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — অজানা খোলার পাসওয়ার্ড কোনোভাবেই বাইপাস করা যায় না, আর এই টুল আন্দাজে পাসওয়ার্ড চেষ্টা করে না। মজবুত এনক্রিপশন ভাঙা যায় না — এটাই নিরাপত্তার নিয়ম।', en: 'No — an unknown open password can never be bypassed, and this tool never guesses passwords. Strong encryption cannot be broken — that is the point of the protection.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ফাইলটি শুধু ছাপতে বাধা দিলে কী করব?', en: 'What if the file only blocks printing?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'পাসওয়ার্ডের ঘর খালি রেখে আনলক করুন — খুলতে পাসওয়ার্ড না লাগলে বাধা পাসওয়ার্ড ছাড়াই তুলে দেওয়া হয়।', en: 'Unlock it with the password box empty — when no password is needed to open the file, the limits lift without one.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আনলক করলে ফাইলের ভেতর কি বদলায়?', en: 'Does unlocking change anything inside the file?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'শুধু লকটাই যায় — পাতা, লেখা, ছবি, বুকমার্ক, লিংক ও ফর্মের ঘর আগের মতোই থাকে।', en: 'Only the lock goes — pages, text, images, bookmarks, links and form fields stay exactly as they were.' })}</p>
        </details>
      </div>
    </section>
  );
}
