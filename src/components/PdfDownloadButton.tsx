// Eduvelto — "Download PDF" button for content pages (22 Dec 2026,
// Lane D). Uses the EXISTING PDF engine (buildTextPdf — Bangla-safe)
// and the EXISTING download path (downloadBlob — native-app aware),
// both lazy-imported on click so pages that merely show the button
// do not carry jsPDF in their bundle. The PDF is built in the
// visitor's browser from the text the page already displays.

import { useState } from 'react';
import { Button } from './ui';
import { useLanguage } from '../i18n/LanguageContext';

export interface PdfDownloadButtonProps {
  /** PDF document title (first line of the file). */
  title: string;
  /** Download file name, e.g. "eduvelto-circular-....pdf". */
  fileName: string;
  /** Builds the plain-text body at click time (fresh page data). */
  getText: () => string;
  variant?: 'primary' | 'outline';
}

export default function PdfDownloadButton({
  title,
  fileName,
  getText,
  variant = 'outline',
}: PdfDownloadButtonProps) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function onClick() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const [{ buildTextPdf }, { downloadBlob }] = await Promise.all([
        import('../lib/tools/textPdf'),
        import('../lib/tools/pdfSample'),
      ]);
      const blob = await buildTextPdf(getText(), {
        title,
        fontSize: 12,
        pageNumbers: true,
      });
      downloadBlob(fileName, blob);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', gap: 4 }}>
      <Button variant={variant} onClick={onClick} disabled={busy}>
        {busy
          ? t({ bn: 'PDF তৈরি হচ্ছে…', en: 'Preparing PDF…' })
          : t({ bn: 'PDF ডাউনলোড করুন', en: 'Download PDF' })}
      </Button>
      {failed ? (
        <span role="alert" style={{ fontSize: 13, color: 'var(--error, #c00)' }}>
          {t({
            bn: 'PDF তৈরি করা যায়নি — আবার চেষ্টা করুন।',
            en: 'The PDF could not be prepared — please try again.',
          })}
        </span>
      ) : null}
    </span>
  );
}
