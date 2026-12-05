// Eduvelto — Sign PDF tool UI (6 Dec 2026, PDF batch slice 3: canvas editors).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: PdfCanvasEditor in sign mode (shared canvas editor) + signPdf
// in src/lib/tools/pdfSigner.ts.
//
// Create a signature three ways — draw on the pad, type a name in a
// handwriting-style font, or upload a photo of a handwritten signature
// — then click the page to place it, drag to move, resize with the
// corner handle, and add today's date. Saved signatures live in this
// browser's localStorage only (no account tie), and can be cleared on
// demand.
//
// This is a VISIBLE electronic signature drawn into the page —
// explicitly NOT a certificate-based digital signature (no tamper
// seal). A drawn signature can be removed by a determined editor.
// JPG signatures carry a solid background — use a transparent PNG
// for a clean look. 100% in-browser; nothing is uploaded.
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import { PdfCanvasEditor, type StampImage } from './PdfCanvasEditor';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import {
  countItems,
  emptyItems,
  type ItemsByPage,
} from '../../lib/tools/pdfCanvasEditor';
import {
  clearSavedSignatures,
  loadSavedSignatures,
  removeSavedSignature,
  saveSignature,
  signPdf,
  type SavedSignature,
} from '../../lib/tools/pdfSigner';
import { downloadBlob, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';
import type { CSSProperties } from 'react';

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

const cardStyle: CSSProperties = {
  background: '#ffffff',
  border: '1px solid var(--line)',
  borderRadius: 12,
  padding: '16px 14px',
  marginTop: 16,
};

const tabButtonStyle = (active: boolean): CSSProperties => ({
  minHeight: 40,
  padding: '0 14px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: active ? '#d9a441' : '#ffffff',
  color: '#0a3d2c',
  fontSize: 14,
  fontWeight: active ? 700 : 600,
  cursor: 'pointer',
});

const smallButtonStyle: CSSProperties = {
  minHeight: 40,
  padding: '0 14px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: '#0a3d2c',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
};

function fileToStampImage(file: File): Promise<StampImage> {
  return new Promise<StampImage>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const img = new Image();
      img.onload = () =>
        resolve({
          dataUrl,
          mime: file.type === 'image/png' ? 'image/png' : 'image/jpeg',
          width: img.naturalWidth || 1,
          height: img.naturalHeight || 1,
        });
      img.onerror = () => reject(new Error('Could not read that image'));
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error('Could not read that image'));
    reader.readAsDataURL(file);
  });
}

type SignTab = 'draw' | 'type' | 'upload' | 'saved';

export function PdfSignerTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [items, setItems] = useState<ItemsByPage>(emptyItems());
  const [tab, setTab] = useState<SignTab>('draw');
  const [stamp, setStamp] = useState<StampImage | null>(null);
  const [saved, setSaved] = useState<SavedSignature[]>(() => loadSavedSignatures());
  const [typedName, setTypedName] = useState('');
  const [drawing, setDrawing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const typeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const itemCount = countItems(items);

  // Typed-name preview in a handwriting-style system font.
  useEffect(() => {
    const canvas = typeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!typedName.trim()) return;
    ctx.fillStyle = '#0a3d2c';
    ctx.font = '48px "Segoe Script", "Brush Script MT", "Snell Roundhand", cursive';
    ctx.textBaseline = 'middle';
    ctx.fillText(typedName.trim().slice(0, 40), 12, canvas.height / 2);
  }, [typedName, tab]);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResultBlob(null);
  }

  async function handleFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    clearResults();
    setItems(emptyItems());
    if (selected.size > 50 * 1024 * 1024) {
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      setFile(selected);
      setPageCount(pages);
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  async function makeSample(): Promise<void> {
    clearResults();
    setItems(emptyItems());
    try {
      const sample = await makeSamplePdf(3);
      setFile(sample);
      setPageCount(3);
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — ৩ পাতা। স্বাক্ষর বানিয়ে যেকোনো পাতায় বসিয়ে দেখুন।', en: 'Sample PDF created — 3 pages. Make a signature and place it on any page.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFiles(): void {
    setFile(null);
    setPageCount(0);
    setItems(emptyItems());
    clearResults();
  }

  function drawPoint(e: React.PointerEvent<HTMLCanvasElement>): { x: number; y: number } {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function onDrawStart(e: React.PointerEvent<HTMLCanvasElement>): void {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const p = drawPoint(e);
    lastPointRef.current = p;
    setDrawing(true);
    ctx.fillStyle = '#0a3d2c';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
    ctx.fill();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Best-effort.
    }
  }

  function onDrawMove(e: React.PointerEvent<HTMLCanvasElement>): void {
    if (!drawing) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const p = drawPoint(e);
    const last = lastPointRef.current;
    if (last) {
      ctx.strokeStyle = '#0a3d2c';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    lastPointRef.current = p;
  }

  function clearDrawPad(): void {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function useDrawnSignature(): void {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    setStamp({ dataUrl: canvas.toDataURL('image/png'), mime: 'image/png', width: canvas.width, height: canvas.height });
    setDone(t({ bn: 'স্বাক্ষর তৈরি — এবার পাতায় ক্লিক করে বসান।', en: 'Signature ready — now click the page to place it.' }));
  }

  function useTypedSignature(): void {
    const canvas = typeCanvasRef.current;
    if (!canvas || !typedName.trim()) return;
    setStamp({ dataUrl: canvas.toDataURL('image/png'), mime: 'image/png', width: canvas.width, height: canvas.height });
    setDone(t({ bn: 'স্বাক্ষর তৈরি — এবার পাতায় ক্লিক করে বসান।', en: 'Signature ready — now click the page to place it.' }));
  }

  function handleUpload(files: FileList | null): void {
    const f = files?.[0];
    if (!f) return;
    void fileToStampImage(f)
      .then((img) => {
        setStamp(img);
        setDone(t({ bn: 'স্বাক্ষর তৈরি — এবার পাতায় ক্লিক করে বসান।', en: 'Signature ready — now click the page to place it.' }));
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : t({ bn: 'ছবিটি পড়া যায়নি।', en: 'Could not read that image.' }));
      });
  }

  function saveCurrentSignature(): void {
    if (!stamp) return;
    const name = typedName.trim() || 'My signature';
    const next = saveSignature({
      id: `sig-${Date.now().toString(36)}`,
      name,
      dataUrl: stamp.dataUrl,
      mime: stamp.mime,
      createdAt: Date.now(),
    });
    setSaved(next);
    setDone(t({ bn: 'স্বাক্ষর সংরক্ষণ করা হয়েছে — এই ব্রাউজারেই থাকবে।', en: 'Signature saved — it stays in this browser.' }));
  }

  async function handleSave(): Promise<void> {
    if (!file) return;
    clearResults();
    setBusy(true);
    try {
      const result = await signPdf(file, items);
      setResultBlob(result.blob);
      setDone(
        t({
          bn: `${result.itemCount}টি স্বাক্ষর/তারিখ বসানো হয়েছে — ${result.pageCount} পাতার ফাইলটি নিচে বিনামূল্যে ডাউনলোড করুন।${result.replacedChars > 0 ? ` তারিখের ${result.replacedChars}টি অক্ষর ? হয়ে গেছে।` : ''}`,
          en: `${result.itemCount} signature(s)/date(s) placed — download the ${result.pageCount}-page file free below.${result.replacedChars > 0 ? ` ${result.replacedChars} date character(s) became ?.` : ''}`,
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'সংরক্ষণ করা যায়নি — ফাইলটি সঠিক PDF কি না দেখুন।', en: 'Could not save — check the file is a valid PDF.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="PDF-এ স্বাক্ষর করুন" titleEn="Sign PDF" descBn="আঁকা, টাইপ করা বা আপলোড করা স্বাক্ষর যেকোনো পাতায় বসান, তারিখ যোগ করুন, স্বাক্ষর করা ফাইল ডাউনলোড করুন।" descEn="Draw, type or upload a signature, place it on any page, add a date stamp, and download the signed file." />
      {!file ? (
        <PdfBatchDropZone
          inputId="pdf-sign-file"
          labelBn="PDF ফাইল এখানে ছাড়ুন"
          labelEn="Drop your PDF here"
          hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB। ফাইল আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।"
          hintEn="Or click to choose a file — at most 50 MB. The file stays on your device; nothing is uploaded."
          onFiles={(files) => void handleFiles(files)}
          below={
            <ButtonRow>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
              </button>
            </ButtonRow>
          }
        />
      ) : (
        <div>
          <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name} — ${pageCount} পাতা।`, en: `File: ${file.name} — ${pageCount} page(s).` })}</p>
          <ButtonRow>
            <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={removeFiles}>
              {t({ bn: 'ফাইল সরান', en: 'Remove file' })}
            </button>
          </ButtonRow>

          {/* Signature creator */}
          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 700, color: '#0a3d2c' }}>
              {t({ bn: 'স্বাক্ষর তৈরি করুন', en: 'Create your signature' })}
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <button type="button" style={tabButtonStyle(tab === 'draw')} onClick={() => setTab('draw')}>{t({ bn: 'আঁকুন', en: 'Draw' })}</button>
              <button type="button" style={tabButtonStyle(tab === 'type')} onClick={() => setTab('type')}>{t({ bn: 'টাইপ করুন', en: 'Type' })}</button>
              <button type="button" style={tabButtonStyle(tab === 'upload')} onClick={() => setTab('upload')}>{t({ bn: 'আপলোড করুন', en: 'Upload' })}</button>
              <button type="button" style={tabButtonStyle(tab === 'saved')} onClick={() => setTab('saved')}>{t({ bn: 'সংরক্ষিত', en: 'Saved' })}</button>
            </div>
            {tab === 'draw' ? (
              <div>
                <canvas
                  ref={drawCanvasRef}
                  width={320}
                  height={160}
                  style={{ display: 'block', width: '100%', maxWidth: 420, border: '1px solid var(--line)', borderRadius: 8, background: '#ffffff', touchAction: 'none', cursor: 'crosshair' }}
                  onPointerDown={onDrawStart}
                  onPointerMove={onDrawMove}
                  onPointerUp={() => setDrawing(false)}
                  onPointerLeave={() => setDrawing(false)}
                />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  <button type="button" style={smallButtonStyle} onClick={clearDrawPad}>{t({ bn: 'মুছে আবার আঁকুন', en: 'Clear and redraw' })}</button>
                  <button type="button" style={{ ...smallButtonStyle, background: '#d9a441', borderColor: '#d9a441', fontWeight: 700 }} onClick={useDrawnSignature}>{t({ bn: 'এই স্বাক্ষর ব্যবহার করুন', en: 'Use this signature' })}</button>
                </div>
                <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--muted)' }}>{t({ bn: 'মাউস, আঙুল বা স্টাইলাস দিয়ে আঁকুন।', en: 'Draw with a mouse, finger or stylus.' })}</p>
              </div>
            ) : null}
            {tab === 'type' ? (
              <div>
                <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: '#0a3d2c', marginBottom: 6 }} htmlFor="pdf-sign-name">
                  {t({ bn: 'আপনার নাম লিখুন', en: 'Type your name' })}
                </label>
                <input
                  id="pdf-sign-name"
                  type="text"
                  value={typedName}
                  onChange={(e) => setTypedName(e.target.value)}
                  placeholder={t({ bn: 'যেমন: Ali Hasan', en: 'e.g. Ali Hasan' })}
                  style={{ width: '100%', maxWidth: 420, minHeight: 44, padding: '6px 10px', borderRadius: 8, border: '1px solid var(--line)', fontSize: 15, boxSizing: 'border-box', background: 'var(--surface)', color: 'var(--heading)', fontFamily: 'inherit' }}
                />
                <canvas ref={typeCanvasRef} width={320} height={120} style={{ display: 'block', width: '100%', maxWidth: 420, marginTop: 10, border: '1px solid var(--line)', borderRadius: 8, background: '#ffffff' }} />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  <button type="button" style={{ ...smallButtonStyle, background: '#d9a441', borderColor: '#d9a441', fontWeight: 700 }} disabled={!typedName.trim()} onClick={useTypedSignature}>{t({ bn: 'এই স্বাক্ষর ব্যবহার করুন', en: 'Use this signature' })}</button>
                </div>
              </div>
            ) : null}
            {tab === 'upload' ? (
              <div>
                <input
                  type="file"
                  accept="image/png,image/jpeg,.png,.jpg,.jpeg,.webp"
                  onChange={(e) => handleUpload(e.target.files)}
                  style={{ fontSize: 14 }}
                />
                <p style={{ margin: '8px 0 0', fontSize: 13, lineHeight: 1.6, color: 'var(--muted)' }}>
                  {t({ bn: 'হাতে লেখা স্বাক্ষরের ছবি (PNG, JPEG বা WebP) বাছুন। স্বচ্ছ ব্যাকগ্রাউন্ডের PNG সবচেয়ে ভালো দেখায় — JPG-এ সাদা ব্যাকগ্রাউন্ড থেকে যায়।', en: 'Choose a photo of a handwritten signature (PNG, JPEG or WebP). A transparent PNG looks cleanest — a JPG keeps its solid white background.' })}
                </p>
              </div>
            ) : null}
            {tab === 'saved' ? (
              <div>
                {saved.length === 0 ? (
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7 }}>{t({ bn: 'এখনো কোনো স্বাক্ষর সংরক্ষণ করা হয়নি। স্বাক্ষর তৈরি করে "সংরক্ষণ করুন" চাপলে তা এখানে থাকবে।', en: 'No signature saved yet. Create one and press "Save signature" and it will appear here.' })}</p>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    {saved.map((s) => (
                      <div key={s.id} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 10, background: '#ffffff' }}>
                        <img src={s.dataUrl} alt={s.name} style={{ display: 'block', maxWidth: 160, maxHeight: 60, objectFit: 'contain' }} />
                        <p style={{ margin: '8px 0', fontSize: 13 }}>{s.name}</p>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" style={smallButtonStyle} onClick={() => { setStamp({ dataUrl: s.dataUrl, mime: s.mime, width: 320, height: 120 }); setDone(t({ bn: 'স্বাক্ষর তৈরি — এবার পাতায় ক্লিক করে বসান।', en: 'Signature ready — now click the page to place it.' })); }}>
                            {t({ bn: 'ব্যবহার করুন', en: 'Use' })}
                          </button>
                          <button type="button" style={{ ...smallButtonStyle, color: '#b3261e', borderColor: '#b3261e' }} onClick={() => setSaved(removeSavedSignature(s.id))}>
                            {t({ bn: 'মুছুন', en: 'Delete' })}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {saved.length > 0 ? (
                  <button type="button" style={{ ...smallButtonStyle, marginTop: 10, color: '#b3261e', borderColor: '#b3261e' }} onClick={() => { clearSavedSignatures(); setSaved([]); }}>
                    {t({ bn: 'সব সংরক্ষিত স্বাক্ষর মুছুন', en: 'Clear all saved signatures' })}
                  </button>
                ) : null}
                <p style={{ margin: '8px 0 0', fontSize: 13, lineHeight: 1.6, color: 'var(--muted)' }}>
                  {t({ bn: 'সংরক্ষিত স্বাক্ষর শুধু এই ব্রাউজারেই থাকে, কোথাও আপলোড হয় না।', en: 'Saved signatures stay only in this browser; nothing is uploaded.' })}
                </p>
              </div>
            ) : null}
            {stamp ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 12 }}>
                <img src={stamp.dataUrl} alt="" style={{ maxWidth: 160, maxHeight: 60, objectFit: 'contain', border: '1px solid var(--line)', borderRadius: 8, background: '#ffffff' }} />
                <button type="button" style={smallButtonStyle} onClick={saveCurrentSignature}>{t({ bn: 'সংরক্ষণ করুন', en: 'Save signature' })}</button>
              </div>
            ) : null}
          </div>

          <div style={{ marginTop: 16 }}>
            <PdfCanvasEditor
              file={file}
              pageCount={pageCount}
              mode="sign"
              items={items}
              onItemsChange={setItems}
              stampImage={stamp}
            />
          </div>
          <div style={{ marginTop: 16 }}>
            <button
              type="button"
              style={{ minHeight: 48, padding: '0 18px', borderRadius: 10, border: 'none', background: '#d9a441', color: '#0a3d2c', fontSize: 16, fontWeight: 700, cursor: itemCount === 0 || busy ? 'not-allowed' : 'pointer', opacity: itemCount === 0 || busy ? 0.55 : 1, width: '100%' }}
              disabled={itemCount === 0 || busy}
              onClick={() => void handleSave()}
            >
              {busy
                ? t({ bn: 'সংরক্ষণ হচ্ছে…', en: 'Saving…' })
                : t({ bn: `স্বাক্ষর করে ডাউনলোড — ${itemCount}টি জিনিস বসানো হয়েছে`, en: `Sign & download — ${itemCount} item(s) placed` })}
            </button>
            <p style={noteStyle}>{t({ bn: 'স্বাক্ষর পাতার ভেতরে বসে যাবে — সব রিডারে দেখা যাবে।', en: 'The signature is drawn into the page — it shows in every reader.' })}</p>
          </div>
        </div>
      )}
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {done ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
        </div>
      ) : null}
      {done && resultBlob && file ? (
        <div style={{ marginTop: 12 }}>
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(pdfOutputName(file.name, 'signed'), resultBlob)} />
        </div>
      ) : null}
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'PDF ফাইলটি ছাড়ুন — প্রথম পাতা দেখা যাবে, তীর চিহ্নে স্বাক্ষরের পাতায় যান।', en: 'Drop your PDF — the first page appears; use the arrows to reach the page to sign.' })}</li>
          <li>{t({ bn: 'স্বাক্ষর তৈরি করুন — প্যাডে আঁকুন, নাম টাইপ করুন, বা হাতে লেখা স্বাক্ষরের ছবি আপলোড করুন। চাইলে সংরক্ষণ করে পরে আবার ব্যবহার করুন।', en: 'Create your signature — draw on the pad, type your name, or upload a photo of a handwritten signature. Save it to reuse later.' })}</li>
          <li>{t({ bn: 'পাতায় ক্লিক করে স্বাক্ষর বসান — টেনে সরান, কোণের হাতলে ছোট-বড় করুন, পাশের প্যানেল থেকে মুছুন। একাধিক পাতায় বসানো যায়।', en: 'Click the page to place the signature — drag to move, pull the corner handle to resize, delete it from the side panel. You can place it on several pages.' })}</li>
          <li>{t({ bn: '"আজকের তারিখ বসান" চাপলে তারিখ নিচে ডানদিকে বসে — টেনে স্বাক্ষরের পাশে নিয়ে যান।', en: 'Press "Insert today’s date" and the date drops near the bottom-right — drag it next to the signature.' })}</li>
          <li>{t({ bn: 'স্বাক্ষর করে ডাউনলোড চাপুন — বোতামে দেখা যাবে কয়টি জিনিস বসানো হয়েছে।', en: 'Press Sign & download — the button shows how many items were placed.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'এটি চোখে দেখা ইলেকট্রনিক স্বাক্ষর — পাতায় ছবি হিসেবে বসে। সার্টিফিকেটভিত্তিক ডিজিটাল স্বাক্ষর নয়, তাই ফাইল বদলালে ধরা পড়ার সিল দেয় না, আর আঁকা স্বাক্ষর দৃঢ়প্রতিজ্ঞ কেউ মুছেও ফেলতে পারে। স্বচ্ছ ব্যাকগ্রাউন্ডের PNG সবচেয়ে পরিষ্কার দেখায়; JPG-এ সাদা ব্যাকগ্রাউন্ড থেকে যায়। ঘোরানো পাতায়ও স্বাক্ষর ঠিক জায়গায় বসে।', en: 'This is a visible electronic signature — it sits on the page as an image. It is not a certificate-based digital signature, so it carries no seal that catches later changes, and a determined editor can remove a drawn signature. A transparent PNG looks cleanest; a JPG keeps its solid white background. Signatures land in the right place even on rotated pages.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এটা কি ডিজিটাল স্বাক্ষর?', en: 'Is this a digital signature?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — এটি চোখে দেখা ইলেকট্রনিক স্বাক্ষর। সার্টিফিকেটভিত্তিক ডিজিটাল স্বাক্ষরের মতো জালিয়াতি-প্রমাণ সিল এতে নেই।', en: 'No — this is a visible electronic signature. It has no tamper-proof seal like a certificate-based digital signature.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'JPG স্বাক্ষরে সাদা ব্যাকগ্রাউন্ড কেন থাকে?', en: 'Why does a JPG signature keep a white background?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'JPG-এ স্বচ্ছতা থাকে না, তাই ছবির সাদা অংশ সাদা বাক্স হিসেবে বসে। স্বচ্ছ PNG ব্যবহার করলে এই সমস্যা হয় না।', en: 'JPG has no transparency, so the white part of the photo sits as a white box. A transparent PNG avoids this.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'সংরক্ষিত স্বাক্ষর কোথায় থাকে?', en: 'Where do saved signatures live?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'শুধু এই ব্রাউজারেই থাকে — কোনো অ্যাকাউন্টের সঙ্গে জোড়া নয়, কোথাও আপলোড হয় না। চাইলে যেকোনো সময় মুছে ফেলতে পারেন।', en: 'Only in this browser — not tied to any account, never uploaded. You can delete them any time.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'তারিখ কোন রূপে বসে?', en: 'What format is the date in?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'আজকের তারিখ পুরো লেখা রূপে বসে (যেমন 6 December 2026)। তারিখটি একটি লেখা-জিনিস হিসেবে বসে — টেনে সরানো ও মোছা যায়।', en: 'Today’s date is stamped in full written form (e.g. 6 December 2026). It is placed as a text item — you can drag it or delete it.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পাসওয়ার্ড দেওয়া ফাইলে কি স্বাক্ষর করা যাবে?', en: 'Can I sign a password-protected file?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — আগে আনলক করতে হবে। পাসওয়ার্ড জানা থাকলে আনলক টুল ব্যবহার করুন।', en: 'No — unlock it first. If you know the password, use the unlock tool.' })}</p>
        </details>
      </div>
    </section>
  );
}
