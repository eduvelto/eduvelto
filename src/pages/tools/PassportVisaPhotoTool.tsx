// Eduvelto — Passport & Visa Photo Maker tool UI (2 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/passportPhoto.ts. The photo is cropped and
// resized in the browser only — it never leaves the device.
// The tool crops and resizes ONLY: it does not remove backgrounds, so
// start from a photo taken against a plain white background.

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import {
  BD_VISA_MAX_KB,
  PRINT_SHEET_HEIGHT_PX,
  PRINT_SHEET_WIDTH_PX,
  computeCropBox,
  customPreset,
  formatKb,
  getPreset,
  sheetLayout,
  type PhotoPreset,
} from '../../lib/tools/passportPhoto';

type ErrorKey = 'not-image' | 'unreadable' | 'custom-invalid' | 'render-failed' | null;

interface PhotoResult {
  kind: 'photo' | 'sheet';
  bytes: number;
  width: number;
  height: number;
  quality: number | null;
  copies: number;
}

const PRESET_IDS = ['mrp', 'bd-visa', 'us-visa', 'schengen'] as const;

function presetName(id: string, t: (entry: { bn: string; en: string }) => string): string {
  switch (id) {
    case 'mrp':
      return t({ bn: 'এমআরপি পাসপোর্ট (৪৫ × ৫৫ মিমি)', en: 'MRP passport (45 × 55 mm)' });
    case 'bd-visa':
      return t({ bn: 'বাংলাদেশ ভিসা (৩৫ × ৪৫ মিমি)', en: 'Bangladesh visa (35 × 45 mm)' });
    case 'us-visa':
      return t({ bn: 'মার্কিন ভিসা / ডিভি লটারি (২ × ২ ইঞ্চি)', en: 'US visa / DV Lottery (2 × 2 inch)' });
    case 'schengen':
      return t({ bn: 'শেনজেন ভিসা (৩৫ × ৪৫ মিমি)', en: 'Schengen visa (35 × 45 mm)' });
    default:
      return t({ bn: 'নিজের মাপ', en: 'Custom size' });
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

export function PassportVisaPhotoTool() {
  const { t } = useLanguage();
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [presetId, setPresetId] = useState<string>('mrp');
  const [customW, setCustomW] = useState('40');
  const [customH, setCustomH] = useState('50');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [error, setError] = useState<ErrorKey>(null);
  const [result, setResult] = useState<PhotoResult | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState('');
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const preset: PhotoPreset | null = useMemo(() => {
    try {
      if (presetId === 'custom') {
        return customPreset(Number(customW), Number(customH));
      }
      return getPreset(presetId);
    } catch {
      return null;
    }
  }, [presetId, customW, customH]);

  const cropBox = useMemo(() => {
    if (!imgEl || !preset) return null;
    try {
      return computeCropBox(imgEl.naturalWidth, imgEl.naturalHeight, preset.widthPx, preset.heightPx, zoom, pan.x, pan.y);
    } catch {
      return null;
    }
  }, [imgEl, preset, zoom, pan]);

  function handleFile(next: File | null): void {
    setResult(null);
    setDownloadUrl(null);
    setError(null);
    setImgEl(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    if (!next) {
      return;
    }
    if (!next.type.startsWith('image/')) {
      setError('not-image');
      return;
    }
    const url = URL.createObjectURL(next);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      setImgEl(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError('unreadable');
    };
    img.src = url;
  }

  // Live preview: draw the cropped region on the canvas, scaled to fit.
  useEffect(() => {
    if (!imgEl || !cropBox || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const scale = Math.min(1, 360 / cropBox.width);
    canvas.width = Math.max(1, Math.round(cropBox.width * scale));
    canvas.height = Math.max(1, Math.round(cropBox.height * scale));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(imgEl, cropBox.x, cropBox.y, cropBox.width, cropBox.height, 0, 0, canvas.width, canvas.height);
    }
  }, [imgEl, cropBox]);

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>): void {
    if (!imgEl) return;
    dragRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>): void {
    const drag = dragRef.current;
    const canvas = canvasRef.current;
    if (!drag || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0) return;
    // The canvas shows exactly the crop region, so a drag across the
    // canvas width is a pan of one full crop width.
    setPan({
      x: drag.panX + (e.clientX - drag.x) / rect.width,
      y: drag.panY + (e.clientY - drag.y) / rect.width,
    });
  }

  function onPointerUp(): void {
    dragRef.current = null;
  }

  /** Render the cropped photo at the exact preset pixels. */
  function renderPhotoCanvas(): HTMLCanvasElement | null {
    if (!imgEl || !cropBox || !preset) return null;
    const canvas = document.createElement('canvas');
    canvas.width = preset.widthPx;
    canvas.height = preset.heightPx;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(imgEl, cropBox.x, cropBox.y, cropBox.width, cropBox.height, 0, 0, preset.widthPx, preset.heightPx);
    return canvas;
  }

  function triggerDownload(url: string, name: string): void {
    setDownloadUrl(url);
    setDownloadName(name);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function handleDownload(): Promise<void> {
    if (!imgEl || !preset) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const canvas = renderPhotoCanvas();
      if (!canvas) throw new Error('render failed');
      // A preset with a portal size limit (BD visa) requires JPEG:
      // PNG would skip the max-KB rule and be rejected by the portal.
      const effectiveFormat = preset.maxKb ? 'image/jpeg' : format;
      const ext = effectiveFormat === 'image/png' ? 'png' : 'jpg';
      const name = `passport-photo-${preset.id}-${preset.widthPx}x${preset.heightPx}.${ext}`;
      let blob: Blob | null = null;
      let qualityUsed: number | null = null;
      if (effectiveFormat === 'image/png' || !preset.maxKb) {
        blob = await canvasToBlob(canvas, effectiveFormat, 0.92);
        qualityUsed = effectiveFormat === 'image/png' ? null : 0.92;
      } else {
        // Visa preset: lower the JPEG quality step by step until the file
        // fits the portal's size limit, and report the final size.
        const limitBytes = preset.maxKb * 1024;
        let quality = 0.92;
        for (;;) {
          const candidate = await canvasToBlob(canvas, 'image/jpeg', quality);
          if (!candidate) throw new Error('render failed');
          blob = candidate;
          qualityUsed = quality;
          if (candidate.size <= limitBytes || quality <= 0.5) break;
          quality = Math.round((quality - 0.05) * 100) / 100;
        }
      }
      if (!blob) throw new Error('render failed');
      const url = URL.createObjectURL(blob);
      triggerDownload(url, name);
      setResult({ kind: 'photo', bytes: blob.size, width: preset.widthPx, height: preset.heightPx, quality: qualityUsed, copies: 1 });
    } catch {
      setError('render-failed');
    } finally {
      setBusy(false);
    }
  }

  async function handlePrintSheet(): Promise<void> {
    if (!imgEl || !preset) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const photoCanvas = renderPhotoCanvas();
      if (!photoCanvas) throw new Error('render failed');
      const layout = sheetLayout(preset.widthPx, preset.heightPx);
      if (layout.total === 0) throw new Error('render failed');
      const sheet = document.createElement('canvas');
      sheet.width = PRINT_SHEET_WIDTH_PX;
      sheet.height = PRINT_SHEET_HEIGHT_PX;
      const ctx = sheet.getContext('2d');
      if (!ctx) throw new Error('render failed');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sheet.width, sheet.height);
      for (let row = 0; row < layout.rows; row += 1) {
        for (let col = 0; col < layout.cols; col += 1) {
          ctx.drawImage(
            photoCanvas,
            60 + col * (preset.widthPx + layout.gapPx),
            60 + row * (preset.heightPx + layout.gapPx),
          );
        }
      }
      const blob = await canvasToBlob(sheet, 'image/jpeg', 0.92);
      if (!blob) throw new Error('render failed');
      const url = URL.createObjectURL(blob);
      triggerDownload(url, `passport-photo-sheet-${preset.id}-4x6.jpg`);
      setResult({ kind: 'sheet', bytes: blob.size, width: PRINT_SHEET_WIDTH_PX, height: PRINT_SHEET_HEIGHT_PX, quality: 0.92, copies: layout.total });
    } catch {
      setError('render-failed');
    } finally {
      setBusy(false);
    }
  }

  const overLimit = result !== null && preset?.maxKb !== undefined && result.kind === 'photo' && result.bytes > preset.maxKb * 1024;

  return (
    <ToolSection id="passport-visa-photo-title" titleBn="পাসপোর্ট ও ভিসার ছবি বানান" titleEn="Passport & Visa Photo Maker"
      descBn="আপনার ছবি থেকে পাসপোর্ট বা ভিসার নির্ধারিত মাপের ছবি বানান — ক্রপ করে, সঠিক পিক্সেলে।"
      descEn="Turn your photo into a passport or visa photo at the exact required size — cropped, at the exact pixels">
      <p style={noteStyle}>
        {t({
          bn: 'এই টুল শুধু ছবি ক্রপ ও রিসাইজ করে; ব্যাকগ্রাউন্ড বদলায় না — তাই সাদা পটভূমির সামনে তোলা ছবি দিয়ে শুরু করুন।',
          en: 'This tool only crops and resizes; it does not remove or change the background — so start from a photo taken against a plain white background.',
        })}
      </p>
      <p style={noteStyle}>
        {t({
          bn: 'মনে রাখবেন: ই-পাসপোর্টে ৬ বছর বা তার বেশি বয়সীদের ছবি ভর্তির সময়ই তোলা হয় — আলাদা ছবি লাগে না। ৬ বছরের কম বয়সীদের জন্য ল্যাব থেকে 3R প্রিন্ট লাগে।',
          en: 'Note: for an e-passport, applicants aged 6 years and above are photographed at enrolment — no separate photo is needed. Children under 6 need a 3R print from a lab.',
        })}
      </p>

      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="pv-file">{t({ bn: 'ছবির ফাইল', en: 'Photo file' })}</label>
        <input id="pv-file" style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
      </div>

      <div style={{ marginTop: 14 }}>
        <span style={labelStyle}>{t({ bn: 'কোন ছবি বানাবেন?', en: 'Which photo size?' })}</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {PRESET_IDS.map((id) => (
            <button key={id} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
              aria-pressed={presetId === id}
              onClick={() => { setPresetId(id); if (id === 'bd-visa') setFormat('image/jpeg'); setZoom(1); setPan({ x: 0, y: 0 }); setResult(null); }}>
              {presetName(id, t)}
            </button>
          ))}
          <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
            aria-pressed={presetId === 'custom'}
            onClick={() => { setPresetId('custom'); setZoom(1); setPan({ x: 0, y: 0 }); setResult(null); }}>
            {presetName('custom', t)}
          </button>
        </div>
      </div>

      {presetId === 'custom' && (
        <div style={gridStyle}>
          <div>
            <label style={labelStyle} htmlFor="pv-custom-w">{t({ bn: 'প্রস্থ (মিমি)', en: 'Width (mm)' })}</label>
            <input id="pv-custom-w" style={inputStyle} type="number" min="1" max="200" step="any" value={customW} onChange={(e) => setCustomW(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="pv-custom-h">{t({ bn: 'উচ্চতা (মিমি)', en: 'Height (mm)' })}</label>
            <input id="pv-custom-h" style={inputStyle} type="number" min="1" max="200" step="any" value={customH} onChange={(e) => setCustomH(e.target.value)} />
          </div>
        </div>
      )}

      {preset && (
        <p style={noteStyle}>
          {t({
            bn: `নির্ধারিত মাপ: ${preset.widthMm} × ${preset.heightMm} মিমি = ${preset.widthPx} × ${preset.heightPx} পিক্সেল (৩০০ dpi)।`,
            en: `Required size: ${preset.widthMm} × ${preset.heightMm} mm = ${preset.widthPx} × ${preset.heightPx} px (300 dpi).`,
          })}
          {preset.maxKb !== undefined ? ` ${t({ bn: `ভিসা পোর্টালে JPEG সর্বোচ্চ ${preset.maxKb} KB।`, en: `The visa portal accepts JPEG up to ${preset.maxKb} KB.` })}` : ''}
        </p>
      )}
      {presetId === 'custom' && !preset && (
        <p style={errorStyle} role="alert">
          {t({ bn: 'মাপ ঠিক নেই — প্রস্থ ও উচ্চতা ১ থেকে ২০০ মিমির মধ্যে বসান।', en: 'The size is not valid — enter a width and height between 1 and 200 mm.' })}
        </p>
      )}

      {imgEl && cropBox ? (
        <>
          <div style={{ marginTop: 14 }}>
            <span style={labelStyle}>{t({ bn: 'প্রিভিউ — টেনে ছবি সরান', en: 'Preview — drag to move the photo' })}</span>
            <canvas
              ref={canvasRef}
              style={{ display: 'block', maxWidth: '100%', height: 'auto', borderRadius: 8, border: '1px solid var(--line)', touchAction: 'none', cursor: 'grab' }}
              aria-label={t({ bn: 'ক্রপের প্রিভিউ', en: 'Crop preview' })}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            />
          </div>
          <div style={{ marginTop: 12 }}>
            <label style={labelStyle} htmlFor="pv-zoom">
              {t({ bn: 'জুম', en: 'Zoom' })}: {zoom.toFixed(2)}×
            </label>
            <input id="pv-zoom" style={inputStyle} type="range" min="1" max="3" step="0.05" value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))} />
          </div>
          <div style={{ marginTop: 12 }}>
            <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
              onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}>
              {t({ bn: 'জুম ও অবস্থান রিসেট করুন', en: 'Reset zoom and position' })}
            </button>
          </div>
          <div style={{ marginTop: 12 }}>
            <label style={labelStyle} htmlFor="pv-format">{t({ bn: 'ডাউনলোড ফরম্যাট', en: 'Download format' })}</label>
            <select id="pv-format" style={inputStyle} value={preset?.maxKb ? 'image/jpeg' : format} onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/png')}>
              <option value="image/jpeg">JPEG</option>
              <option value="image/png" disabled={preset?.maxKb !== undefined}>PNG</option>
            </select>
            {preset?.maxKb !== undefined ? (
              <p style={noteStyle}>
                {t({
                  bn: `এই ভিসা পোর্টালে শুধু JPEG ছবি চলবে, সর্বোচ্চ ${preset.maxKb} KB — তাই PNG বন্ধ রাখা হয়েছে এবং আকার সীমার নিচে রাখা হবে।`,
                  en: `This visa portal accepts JPEG only, up to ${preset.maxKb} KB — so PNG is disabled and the file size will be kept under the limit.`,
                })}
              </p>
            ) : null}
          </div>
          <p style={noteStyle}>
            {t({
              bn: `মূল ছবি: ${imgEl.naturalWidth}×${imgEl.naturalHeight} পিক্সেল। ডাউনলোডের ছবি হবে ঠিক ${preset?.widthPx ?? '—'}×${preset?.heightPx ?? '—'} পিক্সেল।`,
              en: `Original: ${imgEl.naturalWidth}×${imgEl.naturalHeight} px. The downloaded photo will be exactly ${preset?.widthPx ?? '—'}×${preset?.heightPx ?? '—'} px.`,
            })}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
            <button type="button" className="ev-btn ev-btn-primary" style={{ minHeight: 44 }} disabled={busy || !preset} onClick={() => void handleDownload()}>
              {busy ? t({ bn: 'তৈরি হচ্ছে…', en: 'Preparing…' }) : t({ bn: 'ছবি ডাউনলোড করুন', en: 'Download photo' })}
            </button>
            <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} disabled={busy || !preset} onClick={() => void handlePrintSheet()}>
              {t({ bn: 'প্রিন্ট শিট ডাউনলোড করুন (৪ × ৬)', en: 'Download print sheet (4 × 6)' })}
            </button>
          </div>
          <p style={noteStyle}>
            {t({
              bn: 'প্রিন্ট শিটে ৪ × ৬ ইঞ্চির কাগজে একই ছবির একাধিক কপি থাকে — ল্যাবে প্রিন্টের জন্য।',
              en: 'The print sheet repeats the same photo on a 4 × 6 inch sheet — for printing at a lab.',
            })}
          </p>
        </>
      ) : null}

      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image'
            ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG, WebP or similar).' })
            : error === 'unreadable'
              ? t({ bn: 'ছবিটি পড়া যায়নি — ফাইলটি নষ্ট বা অসমর্থিত হতে পারে।', en: 'The image could not be read — it may be corrupt or unsupported.' })
              : t({ bn: 'ছবি তৈরি করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the photo — please try again.' })}
        </p>
      ) : null}

      {result && downloadUrl ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            {result.kind === 'photo'
              ? t({ bn: 'আপনার ছবি তৈরি', en: 'Your photo is ready' })
              : t({ bn: 'প্রিন্ট শিট তৈরি', en: 'Print sheet ready' })}
          </p>
          <Tiles items={[
            { label: t({ bn: 'আকার', en: 'Size' }), value: `${result.width}×${result.height} px` },
            { label: t({ bn: 'ফাইলের আকার', en: 'File size' }), value: formatKb(result.bytes) },
            ...(result.kind === 'sheet'
              ? [{ label: t({ bn: 'কপি', en: 'Copies' }), value: String(result.copies) }]
              : []),
            ...(result.quality !== null
              ? [{ label: t({ bn: 'JPEG মান', en: 'JPEG quality' }), value: `${Math.round(result.quality * 100)}%` }]
              : []),
          ]} />
          {overLimit && (
            <p style={{ ...errorStyle, margin: '10px 0 0' }}>
              {t({
                bn: `সতর্কতা: ফাইলটি এখনো ${preset?.maxKb ?? BD_VISA_MAX_KB} KB-এর বেশি (${formatKb(result.bytes)}) — সর্বনিম্ন মানে নামিয়েও সীমার নিচে আনা যায়নি। ছোট বা কম বিস্তারিত ছবি দিয়ে আবার চেষ্টা করুন।`,
                en: `Warning: the file is still over ${preset?.maxKb ?? BD_VISA_MAX_KB} KB (${formatKb(result.bytes)}) — even at the lowest quality it could not be brought under the limit. Try again with a smaller or less detailed photo.`,
              })}
            </p>
          )}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, alignItems: 'center' }}>
            <a href={downloadUrl} download={downloadName} className="ev-btn ev-btn-outline" style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
              {t({ bn: 'আবার ডাউনলোড করুন', en: 'Download again' })}
            </a>
            <CopyBtn text={`${result.width}x${result.height} px`} labelBn="মাপ কপি করুন" labelEn="Copy size" />
          </div>
        </div>
      ) : null}

      <p style={noteStyle}>
        {t({
          bn: 'মাপের তথ্য: এমআরপি ৪৫ × ৫৫ মিমি (DIP Form-1), বাংলাদেশ ভিসা ৩৫ × ৪৫ মিমি (visa.gov.bd, JPEG সর্বোচ্চ ৩০০ KB), মার্কিন ভিসা / ডিভি লটারি ২ × ২ ইঞ্চি — সবই সাদা পটভূমিতে। জমা দেওয়ার আগে সংশ্লিষ্ট কর্তৃপক্ষের সর্বশেষ নির্দেশনা মিলিয়ে নিন।',
          en: 'Size sources: MRP 45 × 55 mm (DIP Form-1), Bangladesh visa 35 × 45 mm (visa.gov.bd, JPEG up to 300 KB), US visa / DV Lottery 2 × 2 inch — all on a white background. Check the authority’s latest instructions before submitting.',
        })}
      </p>
    </ToolSection>
  );
}
