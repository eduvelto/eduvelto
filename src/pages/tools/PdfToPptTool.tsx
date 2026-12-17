// Eduvelto — PDF to PPT tool UI (S12, 12 Dec 2026).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/pdfToPpt.ts (pdf.js extraction + OOXML .pptx
// written with JSZip, both lazy).
// Honest limits in the UI: one editable text slide per page (first
// line = title, rest = bullets); images, charts, colours and the
// original layout are not carried over; scanned PDFs are refused
// instead of empty slides. Download via <RewardedAdButton> like PDF
// to Word; free-download path live while AdSense is in review.
import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import AdSlot from '../../components/AdSlot';
import RewardedAdButton from '../../components/RewardedAdButton';
import { extractPdfRows, type ExtractedPdfRows } from '../../lib/tools/pdfToExcel';
import {
  PDF_TO_PPT_MAX_MB, PDF_TO_PPT_MAX_PAGES, PDF_TO_PPT_MIN_TEXT_CHARS,
  buildPptx, pagesToSlides, pptxFileName, type SlideContent,
} from '../../lib/tools/pdfToPpt';
import { baseNameOf, isPdfFile } from '../../lib/tools/pdfToJpg';
import { downloadBlob } from '../../lib/tools/pdfSample';
import {
  cardStyle, errorStyle, fmtBytes, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, isOverLimit,
  noteStyle, PrivacyNote, resultStyle, Tile, tileGridStyle, trustChipStyle,
} from './toolShared';
import { PdfFilePicker, PdfOutputNameField } from './pdfSingleFileShared';

type ErrorKind = 'not-pdf' | 'too-big' | 'too-many-pages' | 'password' | 'unreadable' | 'no-text' | 'failed';

export function PdfToPptTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [extracted, setExtracted] = useState<ExtractedPdfRows | null>(null);
  const [slides, setSlides] = useState<SlideContent[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<ErrorKind | null>(null);
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);
  const [outputName, setOutputName] = useState('');

  async function handleFile(next: File | null): Promise<void> {
    setError(null);
    setExtracted(null);
    setSlides([]);
    setResult(null);
    setProgress('');
    if (!next) { setFile(null); setOutputName(''); return; }
    if (!isPdfFile(next, next.name)) { setFile(null); setError('not-pdf'); return; }
    if (isOverLimit(next, PDF_TO_PPT_MAX_MB)) { setFile(null); setError('too-big'); return; }
    setFile(next);
    setOutputName(pptxFileName(baseNameOf(next.name)));
    setBusy(true);
    try {
      const rows = await extractPdfRows(next, {
        maxPages: PDF_TO_PPT_MAX_PAGES,
        onProgress: (done, total) => setProgress(`${done}/${total}`),
      });
      setExtracted(rows);
      setSlides(pagesToSlides(rows));
      if (rows.totalChars < PDF_TO_PPT_MIN_TEXT_CHARS) setError('no-text');
    } catch (e) {
      const message = e instanceof Error ? e.message : '';
      setError(
        message.includes('password-protected') ? 'password'
          : message.includes('pages — this tool converts') ? 'too-many-pages'
            : message.includes('Could not read') ? 'unreadable'
              : 'failed',
      );
    } finally {
      setBusy(false);
      setProgress('');
    }
  }

  async function handleConvert(): Promise<void> {
    if (!file || slides.length === 0) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const base = baseNameOf(file.name);
      const blob = await buildPptx(slides, base);
      setResult({ blob, name: pptxFileName(base) });
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  const hasText = extracted !== null && extracted.totalChars >= PDF_TO_PPT_MIN_TEXT_CHARS;

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="pdf-to-ppt-title">
      <div style={heroStyle}>
        <h2 id="pdf-to-ppt-title" style={heroTitleStyle}>{t({ bn: 'পিডিএফ থেকে পাওয়ারপয়েন্ট', en: 'PDF to PPT' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'পিডিএফের প্রতিটি পাতা থেকে একটি করে সম্পাদনাযোগ্য PowerPoint (.pptx) স্লাইড বানান — প্রথম লাইন শিরোনাম, বাকি লাইন বুলেট।', en: 'Turn each PDF page into an editable PowerPoint (.pptx) slide — the first line becomes the title, the rest become bullets.' })}</p>
        <span style={trustChipStyle}>PDF.js (Mozilla) • OOXML</span>
        <span style={trustChipStyle}>{t({ bn: '১০ MB পর্যন্ত, সর্বোচ্চ ৫০ পাতা', en: 'Up to 10 MB, max 50 pages' })}</span>
      </div>
      <AdSlot placement="in-content" />
      <PdfFilePicker
        id="pdf-ppt-file"
        labelBn="পিডিএফ ফাইল"
        labelEn="PDF file"
        file={file}
        pageCount={extracted?.pageCount ?? null}
        maxMb={PDF_TO_PPT_MAX_MB}
        onFile={(f) => void handleFile(f)}
        onClear={() => void handleFile(null)}
      />
      {file ? (
        <PdfOutputNameField id="pdf-ppt-output-name" value={outputName} onChange={setOutputName} />
      ) : null}
      <p style={noteStyle}>
        {t({
          bn: 'সতর্কতা: শুধু লেখাই স্লাইডে যাবে — প্রতিটি শব্দ সম্পাদনা করা যাবে, কিন্তু ছবি, চার্ট, রং ও আসল সাজানো আসবে না। ঘন পাতা ঘন স্লাইড হবে (লেখা ছোট হয়ে যাবে)। স্ক্যান করা পিডিএফে লেখা থাকে না, তাই সেটি থেকে স্লাইড বানানো যায় না।',
          en: 'Note: only the text goes onto the slides — every word stays editable, but images, charts, colours and the original layout are not carried over. A dense page becomes a dense slide (the text shrinks). A scanned PDF has no text, so no slides can be made from it.',
        })}
      </p>
      {busy && progress ? (
        <p style={noteStyle} role="status">{t({ bn: 'পড়া হচ্ছে: ', en: 'Reading: ' })}{progress}</p>
      ) : null}
      {extracted && hasText ? (
        <div style={{ marginTop: 14 }}>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'স্লাইড', en: 'Slides' })} value={slides.length} />
            <Tile label={t({ bn: 'মোট অক্ষর', en: 'Characters' })} value={extracted.totalChars.toLocaleString()} />
          </div>
          <p style={{ ...noteStyle, fontWeight: 600 }}>
            {t({ bn: 'প্রিভিউ — প্রতিটি স্লাইডের শিরোনাম:', en: 'Preview — each slide’s title:' })}
          </p>
          <ol style={{ margin: '8px 0 0', paddingLeft: 22, fontSize: 14, color: 'var(--heading)', lineHeight: 1.7 }}>
            {slides.slice(0, 20).map((slide, i) => (
              <li key={i}>
                {slide.title}
                {slide.bullets.length > 0
                  ? t({ bn: ` (${slide.bullets.length}টি বুলেট)`, en: ` (${slide.bullets.length} bullets)` })
                  : t({ bn: ' (এই পাতায় লেখা নেই)', en: ' (no text on this page)' })}
              </li>
            ))}
          </ol>
          {slides.length > 20 ? (
            <p style={noteStyle}>{t({ bn: `…আরও ${slides.length - 20}টি স্লাইড।`, en: `…and ${slides.length - 20} more slides.` })}</p>
          ) : null}
          <div style={{ marginTop: 14 }}>
            <Button onClick={() => void handleConvert()} loading={busy} disabled={!file}>
              {t({ bn: 'PowerPoint ফাইলে রূপান্তর করুন', en: 'Convert to PowerPoint' })}
            </Button>
          </div>
        </div>
      ) : null}
      <PrivacyNote limitMb={PDF_TO_PPT_MAX_MB} />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-pdf' ? t({ bn: 'শুধু পিডিএফ ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' })
            : error === 'too-big' ? t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট পিডিএফ বাছুন।', en: 'The file is over 10 MB — choose a smaller PDF.' })
            : error === 'too-many-pages' ? t({ bn: `এই পিডিএফে ${PDF_TO_PPT_MAX_PAGES}টির বেশি পাতা আছে — একবারে সর্বোচ্চ ${PDF_TO_PPT_MAX_PAGES} পাতা রূপান্তর করা যায়।`, en: `This PDF has more than ${PDF_TO_PPT_MAX_PAGES} pages — at most ${PDF_TO_PPT_MAX_PAGES} pages can be converted at once.` })
            : error === 'password' ? t({ bn: 'এই পিডিএফে পাসওয়ার্ড দেওয়া আছে — আগে পাসওয়ার্ড সরিয়ে নিন।', en: 'This PDF is password-protected — remove the password first.' })
            : error === 'unreadable' ? t({ bn: 'এই ফাইলটি পিডিএফ হিসেবে পড়া যায়নি — ফাইলটি নষ্ট বা পিডিএফ নয়।', en: 'This file could not be read as a PDF — it may be corrupt or not a PDF.' })
            : error === 'no-text' ? t({ bn: 'এই পিডিএফে পড়ার মতো লেখা পাওয়া যায়নি — এটি সম্ভবত স্ক্যান করা বা ছবির পিডিএফ। ছবির পাতা থেকে স্লাইড বানানো যায় না, তাই খালি PowerPoint ফাইল দেওয়া হচ্ছে না।', en: 'No readable text was found in this PDF — it is probably a scanned or image PDF. Slides cannot be made from pictures of pages, so no empty PowerPoint file is given.' })
            : t({ bn: 'রূপান্তর করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not convert — please try again.' })}
        </p>
      ) : null}
      {result ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'PowerPoint ফাইল তৈরি হয়েছে', en: 'PowerPoint file created' })}</p>
          <p style={headlineStyle}>.pptx</p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'ফাইলের নাম', en: 'File name' })} value={pptxFileName(outputName.replace(/\.pptx$/i, ''))} />
            <Tile label={t({ bn: 'আগের আকার', en: 'Original size' })} value={file ? fmtBytes(file.size) : '—'} />
            <Tile label={t({ bn: 'নতুন আকার', en: 'New size' })} value={fmtBytes(result.blob.size)} />
          </div>
          <div style={{ marginTop: 14 }}>
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(pptxFileName(outputName.replace(/\.pptx$/i, '')), result.blob)} />
          </div>
        </div>
      ) : null}
      <AdSlot placement="in-content-2" />
    </section>
  );
}
