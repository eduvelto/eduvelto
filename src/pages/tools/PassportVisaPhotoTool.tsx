// Eduvelto — Passport & Visa Photo Maker tool UI (2 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/passportPhoto.ts. The photo is cropped and
// resized in the browser only — it never leaves the device.
// The tool crops and resizes ONLY: it does not remove backgrounds, so
// start from a photo taken against a plain white background.

import { useEffect, useMemo, useRef, useState } from 'react';
import { normalizeBanglaDigits } from '../../lib/tools/banglaDigits';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import {
  computeCropBox,
  customPreset,
  effectiveMaxKb,
  formatKb,
  getPreset,
  getPrintSheet,
  sheetCopyPositions,
  sheetLayoutFor,
  type PhotoPreset,
  type PrintSheetId,
} from '../../lib/tools/passportPhoto';
import { encodeUnderTarget, parseMaxKbInput } from '../../lib/tools/targetSize';

type ErrorKey = 'not-image' | 'unreadable' | 'custom-invalid' | 'render-failed' | 'bad-target' | null;

interface PhotoResult {
  kind: 'photo' | 'sheet';
  bytes: number;
  width: number;
  height: number;
  quality: number | null;
  copies: number;
  /** Max-KB limit the photo was made under (null = no limit). */
  targetKb: number | null;
  /** Sheet the print sheet was made for (null for a single photo). */
  sheetId: PrintSheetId | null;
  sheetFormat: 'jpg' | 'pdf' | null;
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
  // Depth slice (17 Dec 2026): A4 sheet + PDF sheet, optional exact-KB
  // target for the single photo, stale-result invalidation.
  const [sheetId, setSheetId] = useState<PrintSheetId>('4x6');
  const [sheetFormat, setSheetFormat] = useState<'jpg' | 'pdf'>('jpg');
  const [targetKbInput, setTargetKbInput] = useState('');
  const downloadUrlRef = useRef<string | null>(null);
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

  function invalidateResult(): void {
    if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
    downloadUrlRef.current = null;
    setResult(null);
    setDownloadUrl(null);
  }

  function handleFile(next: File | null): void {
    invalidateResult();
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
    invalidateResult();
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
    if (downloadUrlRef.current && downloadUrlRef.current !== url) {
      URL.revokeObjectURL(downloadUrlRef.current);
    }
    downloadUrlRef.current = url;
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
    const parsed = parseMaxKbInput(targetKbInput);
    if (parsed.invalid) {
      setError('bad-target');
      return;
    }
    setBusy(true);
    setError(null);
    invalidateResult();
    try {
      const canvas = renderPhotoCanvas();
      if (!canvas) throw new Error('render failed');
      // A size limit (portal preset or the user's own exact-KB target)
      // requires JPEG: PNG has no quality to step down.
      const limitKb = effectiveMaxKb(preset.maxKb, parsed.kb);
      const effectiveFormat = limitKb !== undefined ? 'image/jpeg' : format;
      const ext = effectiveFormat === 'image/png' ? 'png' : 'jpg';
      const name = `passport-photo-${preset.id}-${preset.widthPx}x${preset.heightPx}.${ext}`;
      let blob: Blob | null = null;
      let qualityUsed: number | null = null;
      if (limitKb === undefined) {
        blob = await canvasToBlob(canvas, effectiveFormat, 0.92);
        qualityUsed = effectiveFormat === 'image/png' ? null : 0.92;
      } else {
        // Step JPEG quality down at the exact pixel size until the
        // file fits the limit; report honestly when it cannot.
        const encoded = await encodeUnderTarget(async (quality) => {
          const candidate = await canvasToBlob(canvas, 'image/jpeg', quality);
          if (!candidate) throw new Error('render failed');
          return candidate;
        }, limitKb * 1024);
        blob = encoded.blob;
        qualityUsed = encoded.quality;
      }
      if (!blob) throw new Error('render failed');
      const url = URL.createObjectURL(blob);
      triggerDownload(url, name);
      setResult({ kind: 'photo', bytes: blob.size, width: preset.widthPx, height: preset.heightPx, quality: qualityUsed, copies: 1, targetKb: limitKb ?? null, sheetId: null, sheetFormat: null });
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
    invalidateResult();
    try {
      const photoCanvas = renderPhotoCanvas();
      if (!photoCanvas) throw new Error('render failed');
      const spec = getPrintSheet(sheetId);
      const layout = sheetLayoutFor(sheetId, preset.widthPx, preset.heightPx);
      if (layout.total === 0) throw new Error('render failed');
      const sheet = document.createElement('canvas');
      sheet.width = spec.widthPx;
      sheet.height = spec.heightPx;
      const ctx = sheet.getContext('2d');
      if (!ctx) throw new Error('render failed');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sheet.width, sheet.height);
      for (const pos of sheetCopyPositions(layout, preset.widthPx, preset.heightPx, spec.marginPx)) {
        ctx.drawImage(photoCanvas, pos.x, pos.y);
      }
      const jpgBlob = await canvasToBlob(sheet, 'image/jpeg', 0.92);
      if (!jpgBlob) throw new Error('render failed');
      let blob: Blob = jpgBlob;
      if (sheetFormat === 'pdf') {
        // Lazy-load pdf-lib only for a PDF sheet — never in the entry bundle.
        const { PDFDocument } = await import('pdf-lib');
        const doc = await PDFDocument.create();
        const image = await doc.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
        const page = doc.addPage([spec.widthPt, spec.heightPt]);
        page.drawImage(image, { x: 0, y: 0, width: spec.widthPt, height: spec.heightPt });
        blob = new Blob([await doc.save() as BlobPart], { type: 'application/pdf' });
      }
      const url = URL.createObjectURL(blob);
      triggerDownload(url, `passport-photo-sheet-${preset.id}-${sheetId}.${sheetFormat}`);
      setResult({ kind: 'sheet', bytes: blob.size, width: spec.widthPx, height: spec.heightPx, quality: 0.92, copies: layout.total, targetKb: null, sheetId, sheetFormat });
    } catch {
      setError('render-failed');
    } finally {
      setBusy(false);
    }
  }

  const overLimit = result !== null && result.targetKb !== null && result.kind === 'photo' && result.bytes > result.targetKb * 1024;
  const sheetLayoutPreview = preset ? sheetLayoutFor(sheetId, preset.widthPx, preset.heightPx) : null;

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
              onClick={() => { invalidateResult(); setPresetId(id); if (id === 'bd-visa') setFormat('image/jpeg'); setZoom(1); setPan({ x: 0, y: 0 }); }}>
              {presetName(id, t)}
            </button>
          ))}
          <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
            aria-pressed={presetId === 'custom'}
            onClick={() => { invalidateResult(); setPresetId('custom'); setZoom(1); setPan({ x: 0, y: 0 }); }}>
            {presetName('custom', t)}
          </button>
        </div>
      </div>

      {presetId === 'custom' && (
        <div style={gridStyle}>
          <div>
            <label style={labelStyle} htmlFor="pv-custom-w">{t({ bn: 'প্রস্থ (মিমি)', en: 'Width (mm)' })}</label>
            <input id="pv-custom-w" style={inputStyle} type="text" inputMode="decimal" value={customW} onChange={(e) => { invalidateResult(); setCustomW(normalizeBanglaDigits(e.target.value)); }} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="pv-custom-h">{t({ bn: 'উচ্চতা (মিমি)', en: 'Height (mm)' })}</label>
            <input id="pv-custom-h" style={inputStyle} type="text" inputMode="decimal" value={customH} onChange={(e) => { invalidateResult(); setCustomH(normalizeBanglaDigits(e.target.value)); }} />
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
              onChange={(e) => { invalidateResult(); setZoom(Number(e.target.value)); }} />
          </div>
          <div style={{ marginTop: 12 }}>
            <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
              onClick={() => { invalidateResult(); setZoom(1); setPan({ x: 0, y: 0 }); }}>
              {t({ bn: 'জুম ও অবস্থান রিসেট করুন', en: 'Reset zoom and position' })}
            </button>
          </div>
          <div style={{ marginTop: 12 }}>
            <label style={labelStyle} htmlFor="pv-format">{t({ bn: 'ডাউনলোড ফরম্যাট', en: 'Download format' })}</label>
            <select id="pv-format" style={inputStyle} value={preset?.maxKb || targetKbInput.trim() ? 'image/jpeg' : format} onChange={(e) => { invalidateResult(); setFormat(e.target.value as 'image/jpeg' | 'image/png'); }}>
              <option value="image/jpeg">JPEG</option>
              <option value="image/png" disabled={preset?.maxKb !== undefined || targetKbInput.trim() !== ''}>PNG</option>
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
          <div style={{ marginTop: 12 }}>
            <label style={labelStyle} htmlFor="pv-target-kb">
              {t({ bn: 'সর্বোচ্চ ফাইল আকার (KB) — ঐচ্ছিক', en: 'Maximum file size (KB) — optional' })}
            </label>
            <input id="pv-target-kb" style={inputStyle} type="text" inputMode="decimal" placeholder="100"
              value={targetKbInput}
              onChange={(e) => { invalidateResult(); setTargetKbInput(e.target.value); }} />
            <p style={noteStyle}>
              {t({
                bn: 'চাকরি বা পরীক্ষার ফর্মে যেমন ১০০ KB-এর নিচে ছবি চায় — মাপ (পিক্সেল) ঠিক রেখে JPEG মান কমিয়ে আকার সীমার নিচে আনা হবে। ফাঁকা রাখলে কোনো সীমা থাকবে না।',
                en: 'Job and exam forms often ask for a photo under e.g. 100 KB — the pixel size stays exact and the JPEG quality is lowered to fit. Leave blank for no limit.',
              })}
            </p>
          </div>
          <div style={gridStyle}>
            <div>
              <label style={labelStyle} htmlFor="pv-sheet-size">{t({ bn: 'প্রিন্ট শিটের কাগজ', en: 'Print sheet paper' })}</label>
              <select id="pv-sheet-size" style={inputStyle} value={sheetId}
                onChange={(e) => { invalidateResult(); setSheetId(e.target.value as PrintSheetId); }}>
                <option value="4x6">{t({ bn: '৪ × ৬ ইঞ্চি (ল্যাব)', en: '4 × 6 inch (lab)' })}</option>
                <option value="a4">{t({ bn: 'A4 (বাসা/অফিস প্রিন্টার)', en: 'A4 (home/office printer)' })}</option>
              </select>
            </div>
            <div>
              <label style={labelStyle} htmlFor="pv-sheet-format">{t({ bn: 'প্রিন্ট শিটের ফরম্যাট', en: 'Print sheet format' })}</label>
              <select id="pv-sheet-format" style={inputStyle} value={sheetFormat}
                onChange={(e) => { invalidateResult(); setSheetFormat(e.target.value as 'jpg' | 'pdf'); }}>
                <option value="jpg">JPG</option>
                <option value="pdf">PDF</option>
              </select>
            </div>
          </div>
          {sheetLayoutPreview ? (
            <p style={noteStyle}>
              {sheetLayoutPreview.total > 0
                ? t({
                    bn: `এই কাগজে এই মাপের ছবি ${sheetLayoutPreview.total} কপি বসবে (${sheetLayoutPreview.cols} × ${sheetLayoutPreview.rows})। প্রিন্টের সময় আসল মাপে (100% / Actual size) প্রিন্ট করুন, কাগজে মিলিয়ে বড়-ছোট করবেন না।`,
                    en: `${sheetLayoutPreview.total} copies of this size fit on this sheet (${sheetLayoutPreview.cols} × ${sheetLayoutPreview.rows}). Print at actual size (100%), not fit-to-page.`,
                  })
                : t({
                    bn: 'এই মাপের ছবি এই কাগজে বসবে না — বড় কাগজ বাছুন।',
                    en: 'A photo of this size does not fit on this sheet — choose a larger sheet.',
                  })}
            </p>
          ) : null}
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
            <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} disabled={busy || !preset || (sheetLayoutPreview?.total ?? 0) === 0} onClick={() => void handlePrintSheet()}>
              {t({ bn: 'প্রিন্ট শিট ডাউনলোড করুন', en: 'Download print sheet' })}
            </button>
          </div>
          <p style={noteStyle}>
            {t({
              bn: 'প্রিন্ট শিটে একই ছবির একাধিক কপি থাকে — কেটে আলাদা করে ব্যবহারের জন্য।',
              en: 'The print sheet repeats the same photo — cut the copies apart to use them.',
            })}
          </p>
        </>
      ) : null}

      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image'
            ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG, WebP or similar).' })
            : error === 'bad-target'
              ? t({ bn: 'সর্বোচ্চ আকার ঠিক নেই — ০-এর বেশি একটি সংখ্যা দিন (যেমন 100), অথবা ফাঁকা রাখুন।', en: 'The maximum size is not valid — enter a number above 0 (e.g. 100), or leave it blank.' })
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
          {result.kind === 'photo' && result.targetKb !== null && !overLimit ? (
            <p style={{ margin: '10px 0 0', fontSize: 14 }}>
              {t({
                bn: `আকার ${result.targetKb} KB সীমার নিচে আছে (${formatKb(result.bytes)})।`,
                en: `The file is under the ${result.targetKb} KB limit (${formatKb(result.bytes)}).`,
              })}
            </p>
          ) : null}
          {overLimit && (
            <p style={{ ...errorStyle, margin: '10px 0 0' }}>
              {t({
                bn: `সতর্কতা: ফাইলটি এখনো ${result.targetKb} KB-এর বেশি (${formatKb(result.bytes)}) — সর্বনিম্ন মানে নামিয়েও সীমার নিচে আনা যায়নি। ছোট বা কম বিস্তারিত ছবি দিয়ে আবার চেষ্টা করুন।`,
                en: `Warning: the file is still over ${result.targetKb} KB (${formatKb(result.bytes)}) — even at the lowest quality it could not be brought under the limit. Try again with a smaller or less detailed photo.`,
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
