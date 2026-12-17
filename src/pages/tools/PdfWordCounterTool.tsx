// Eduvelto — PDF Word Counter tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: countPdfWords() in src/lib/tools/pdfWordCounter.ts (pdf.js
// text layer via extractPdfText). Scanned PDFs have no text layer —
// the UI says so instead of showing a zero count. Reading time =
// words / 238 per minute.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, Tiles, cardStyle, noteStyle } from './toolUi';
import { countPdfWords, type PdfWordCountResult } from '../../lib/tools/pdfWordCounter';
import { PdfFilePicker } from './pdfSingleFileShared';
import { localizePdfError } from '../../lib/tools/pdfErrorText';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';
import { downloadBlob } from '../../lib/tools/pdfSample';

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

export function PdfWordCounterTool() {
  const { t, lang } = useLanguage();
  const num = (n: number) => (lang === 'bn' ? toBanglaDigits(n.toLocaleString('en-US')) : n.toLocaleString('en-US'));
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfWordCountResult | null>(null);

  function clearAll(): void {
    setFile(null);
    setResult(null);
    setError(null);
  }

  async function handleFile(selected: File | null): Promise<void> {
    if (!selected) return;
    setError(null);
    setResult(null);
    if (selected.size > 20 * 1024 * 1024) {
      setFile(null);
      setError(t({ bn: 'ফাইলটি ২০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 20 MB — choose a smaller file.' }));
      return;
    }
    setFile(selected);
    setBusy(true);
    try {
      const r = await countPdfWords(selected);
      setResult(r);
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  async function makeSample(): Promise<void> {
    setError(null);
    setResult(null);
    try {
      // A sample with real text lines, so the count is meaningful.
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const page = doc.addPage([595, 842]);
      page.drawText('The quick brown fox jumps over the lazy dog.', { x: 50, y: 750, size: 14, font, color: rgb(0, 0, 0) });
      page.drawText('Pack my box with five dozen liquor jugs.', { x: 50, y: 720, size: 14, font, color: rgb(0, 0, 0) });
      const bytes = await doc.save();
      const sample = new File([bytes as BlobPart], 'eduvelto-sample.pdf', { type: 'application/pdf' });
      setFile(sample);
      setBusy(true);
      try {
        setResult(await countPdfWords(sample));
      } catch (e) {
        setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
      } finally {
        setBusy(false);
      }
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="PDF শব্দ গুনুন" titleEn="PDF Word Counter" descBn="PDF-এর শব্দ, অক্ষর ও বাক্য গুনুন এবং পড়তে কতক্ষণ লাগবে দেখুন।" descEn="Count the words, characters and sentences in a PDF and see how long it takes to read." />
      <PdfFilePicker
        id="pdf-wc-file"
        labelBn="PDF ফাইল (সর্বোচ্চ ২০ MB, ৫০ পাতা পর্যন্ত)"
        labelEn="PDF file (at most 20 MB, up to 50 pages)"
        file={file}
        maxMb={20}
        onFile={(f) => void handleFile(f)}
        onClear={clearAll}
      />
      <ButtonRow>
        <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
          {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
        </button>
      </ButtonRow>
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {busy ? <p style={noteStyle}>{t({ bn: 'শব্দ গোনা হচ্ছে…', en: 'Counting words…' })}</p> : null}
      {result ? (
        result.hasNoText ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 16 }}><strong>{t({ bn: 'এই PDF-এ কোনো লেখার স্তর পাওয়া যায়নি — সম্ভবত এটি স্ক্যান করা ফাইল। স্ক্যান করা পাতায় শব্দ গোনা যায় না; আগে OCR করতে হয়।', en: 'No text layer was found in this PDF — it is probably a scanned file. Words cannot be counted on scanned pages; OCR is needed first.' })}</strong></p>
            <p style={noteStyle}>{t({ bn: `মোট ${num(result.pageCount)} পাতা পড়া হয়েছে — কোনো পাতাতেই লেখা মেলেনি।`, en: `${result.pageCount} page(s) read — no text found on any page.` })}</p>
          </div>
        ) : (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 6px', fontSize: 16 }}>{t({ bn: 'মোট শব্দ', en: 'Total words' })}</p>
            <p style={{ margin: '0 0 6px', fontSize: 30, fontWeight: 700, color: 'var(--heading)', fontFamily: 'var(--font-head)' }}>
              {num(result.words)}
            </p>
            <Tiles
              items={[
                { labelBn: 'অক্ষর', labelEn: 'Characters', value: num(result.characters) },
                { labelBn: 'অক্ষর (ফাঁকা ছাড়া)', labelEn: 'Characters without spaces', value: num(result.charactersWithoutSpaces) },
                { labelBn: 'বাক্য', labelEn: 'Sentences', value: num(result.sentences) },
                { labelBn: 'পড়ার সময়', labelEn: 'Reading time', value: t({ bn: `প্রায় ${num(result.readingMinutes)} মিনিট`, en: `about ${result.readingMinutes} min` }) },
              ]}
            />
            <ButtonRow>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => {
                const text = lang === 'bn'
                  ? `শব্দ: ${num(result.words)}\nঅক্ষর: ${num(result.characters)}\nঅক্ষর (ফাঁকা ছাড়া): ${num(result.charactersWithoutSpaces)}\nবাক্য: ${num(result.sentences)}\nপড়ার সময়: প্রায় ${num(result.readingMinutes)} মিনিট`
                  : `Words: ${result.words}\nCharacters: ${result.characters}\nCharacters without spaces: ${result.charactersWithoutSpaces}\nSentences: ${result.sentences}\nReading time: about ${result.readingMinutes} min`;
                void navigator.clipboard?.writeText(text);
              }}>
                {t({ bn: 'সারাংশ কপি করুন', en: 'Copy the summary' })}
              </button>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => {
                const text = `Words: ${result.words}\nCharacters: ${result.characters}\nCharacters without spaces: ${result.charactersWithoutSpaces}\nSentences: ${result.sentences}\nReading time: about ${result.readingMinutes} min\n`;
                downloadBlob('pdf-word-count.txt', new Blob([text], { type: 'text/plain;charset=utf-8' }));
              }}>
                {t({ bn: 'সারাংশ .txt ডাউনলোড করুন', en: 'Download summary (.txt)' })}
              </button>
            </ButtonRow>
            {result.emptyPages > 0 ? (
              <p style={noteStyle}>{t({ bn: `${num(result.emptyPages)}টি পাতায় কোনো লেখা মেলেনি (ফাঁকা বা স্ক্যান করা পাতা)।`, en: `${result.emptyPages} page(s) had no text (blank or scanned pages).` })}</p>
            ) : null}
          </div>
        )
      ) : null}
      <p style={noteStyle}>{t({ bn: 'উপরের শিরোনাম, ফুটার ও পাতার নম্বরও গোনায় ধরা হয় — তাই মোট সংখ্যা আসল লেখার চেয়ে বেশি হতে পারে। বাংলা দাঁড়ি (।) বাক্যের শেষ ধরা হয়; শুধু চিহ্ন থাকা টুকরো শব্দ নয়। হাইফেন দিয়ে ভাঙা শব্দ দুটি শব্দ হিসেবে গোনা হতে পারে। পড়ার সময় ধরা হয়েছে মিনিটে ২৩৮ শব্দ।', en: 'Headers, footers and page numbers are counted too, so the total can run higher than the source document’s count. The Bangla danda (।) ends a sentence; a punctuation-only token is not a word. A word split by a hyphenated line-break may count as two. Reading time assumes 238 words per minute.' })}</p>
      {file ? <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name}`, en: `File: ${file.name}` })}</p> : null}
    </section>
  );
}
