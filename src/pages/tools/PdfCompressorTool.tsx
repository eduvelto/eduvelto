// Eduvelto — PDF Compressor tool UI (100-Tools Project, Phase 2, Wave 3).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// The PDF never leaves the device: it is re-saved 100% in the browser.
// Best-effort only — the UI reports the real before/after byte counts
// and never promises a ratio. pdf-lib is loaded with a dynamic import()
// only (never a static import), so it stays out of the main bundle.
//
// 5 Dec 2026 (pi7 model, owner order): the target-size section is
// ALWAYS visible at the top with 100/200/300/500 KB + 1 MB preset
// chips and a custom KB/MB input — the old "Custom size" chip hid
// it and users could not find it. Target mode starts at the best
// quality (90%) and only steps down as far as the target forces.
// Advanced options: strip metadata, convert images to grayscale.

import { useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  PDF_COMPRESSION_LEVELS,
  PDF_COMPRESS_PRESETS,
  compressPdf,
  type PdfCompressionLevel,
  type PdfCompressPreset,
  type PdfCompressProgress,
} from '../../lib/tools/pdfCompressor';
import { normalizeBanglaDigits } from '../../lib/tools/pdfSplitter';

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
};

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--heading)',
  marginBottom: 6,
};

const cardStyle: CSSProperties = {
  marginTop: 16,
  padding: '18px 16px',
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '14px 16px',
  borderRadius: 10,
  background: 'var(--teal-soft)',
};

const noteStyle: CSSProperties = {
  margin: '10px 0 0',
  fontSize: 13,
  color: 'var(--muted)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const chipStyle = (active: boolean): CSSProperties => ({
  minHeight: 40,
  padding: '8px 14px',
  borderRadius: 999,
  border: '1px solid var(--teal)',
  background: active ? 'var(--teal-deep)' : 'var(--card)',
  color: active ? '#fff' : 'var(--teal-text)',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
});

function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

function isPdfFile(file: File): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}

export function PdfCompressorTool({
  // Optional entry points (used by tests to render the target-visible
  // / fine-tune-open states): the UI itself toggles these.
  initialTargetEnabled = false,
  initialFineTune = false,
}: { initialTargetEnabled?: boolean; initialFineTune?: boolean } = {}) {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const [originalBytes, setOriginalBytes] = useState(0);
  const [newBytes, setNewBytes] = useState(0);
  const [savedPercent, setSavedPercent] = useState(0);
  // Customizable options (owner order, 27 Nov 2026). Defaults = Light
  // level / Print preset (7 Dec 2026, owner order: Pi7-like, quality
  // first — the old Balanced/Web default visibly degraded images).
  const [level, setLevel] = useState<PdfCompressionLevel>('light');
  const [quality, setQuality] = useState(85);
  const [maxDpi, setMaxDpi] = useState(300);
  const [preset, setPreset] = useState<PdfCompressPreset | 'custom'>('print');
  const [targetEnabled, setTargetEnabled] = useState(initialTargetEnabled);
  const [targetValue, setTargetValue] = useState('');
  const [targetUnit, setTargetUnit] = useState<'KB' | 'MB'>('MB');
  const [targetMet, setTargetMet] = useState<boolean | null>(null);
  const [targetBytes, setTargetBytes] = useState<number | null>(null);
  const [imagesProcessed, setImagesProcessed] = useState(0);
  const [imagesSkipped, setImagesSkipped] = useState(0);
  // Fine-tune (7 Dec 2026, P2-1 option cut): presets, the Lossless
  // level, the quality/DPI sliders and the advanced options live
  // behind this toggle — the everyday view is 3 levels + target size.
  const [fineTune, setFineTune] = useState(initialFineTune);
  // Advanced options (5 Dec 2026, pi7 model, owner order).
  const [stripMetadata, setStripMetadata] = useState(false);
  const [grayscale, setGrayscale] = useState(false);
  // Depth slice (17 Dec 2026): drag & drop, real progress stages,
  // clear/reset, and stale-result invalidation on any option change.
  const [dragOver, setDragOver] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const [progress, setProgress] = useState<PdfCompressProgress | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  function invalidateResult(): void {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    resultUrlRef.current = null;
    setResultUrl(null);
    setTargetMet(null);
    setTargetBytes(null);
  }

  function clearAll(): void {
    invalidateResult();
    setFile(null);
    setError(null);
    setProgress(null);
    setLevel('light');
    setQuality(85);
    setMaxDpi(300);
    setPreset('print');
    setTargetEnabled(false);
    setTargetValue('');
    setTargetUnit('MB');
    setStripMetadata(false);
    setGrayscale(false);
    setFineTune(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function applyPreset(next: PdfCompressPreset): void {
    invalidateResult();
    const p = PDF_COMPRESS_PRESETS[next];
    setPreset(next);
    setTargetEnabled(false);
    setLevel(p.level);
    setQuality(Math.round(p.imageQuality * 100));
    setMaxDpi(p.maxDpi);
  }

  // Target-size presets (5 Dec 2026, pi7 model): picking one turns
  // target mode on with that size. Target mode starts at the best
  // quality (90%) and only steps down as far as the target forces.
  function applyTargetPreset(value: number, unit: 'KB' | 'MB'): void {
    invalidateResult();
    setTargetValue(String(value));
    setTargetUnit(unit);
    setTargetEnabled(true);
    setPreset('custom');
    setQuality(90);
    setLevel('light');
    setMaxDpi(300);
  }

  function clearTarget(): void {
    invalidateResult();
    setTargetEnabled(false);
    setTargetValue('');
  }

  function applyLevel(next: PdfCompressionLevel): void {
    invalidateResult();
    const l = PDF_COMPRESSION_LEVELS[next];
    setPreset('custom');
    setLevel(next);
    // Lossless ignores quality/DPI (plain re-save only) — leave the
    // sliders where they are so switching back restores them.
    if (next === 'lossless') return;
    setQuality(Math.round(l.imageQuality * 100));
    setMaxDpi(l.maxDpi);
  }

  function handleFileChange(next: File | null): void {
    invalidateResult();
    setError(null);
    setProgress(null);
    if (!next) {
      setFile(null);
      return;
    }
    if (!isPdfFile(next)) {
      setFile(null);
      setError('not-pdf');
      return;
    }
    // No size cap (owner order 22 Dec 2026): any size PDF is
    // accepted. Very large files simply take longer; if the device
    // runs out of memory the error below says so honestly.
    setFile(next);
  }

  async function handleCompress(): Promise<void> {
    if (!file) return;
    // An enabled-but-invalid target (empty, 0, negative) must not
    // silently become "no target" while the user thinks it applied.
    const targetCheck = Number(normalizeBanglaDigits(targetValue));
    if (targetEnabled && (!Number.isFinite(targetCheck) || targetCheck <= 0)) {
      setError('bad-target');
      return;
    }
    setBusy(true);
    setError(null);
    const controller = new AbortController();
    abortRef.current = controller;
    invalidateResult();
    setProgress({ stage: 'reading', attempt: 0, attemptsTotal: 1, pagesDone: 0, pagesTotal: 0 });
    try {
      const value = Number(normalizeBanglaDigits(targetValue));
      const target =
        targetEnabled && Number.isFinite(value) && value > 0
          ? Math.floor(value * (targetUnit === 'MB' ? 1024 * 1024 : 1024))
          : null;
      const result = await compressPdf(file, {
        level,
        imageQuality: quality / 100,
        maxDpi,
        targetBytes: target,
        stripMetadata,
        grayscale,
        onProgress: setProgress,
        signal: controller.signal,
      });
      setOriginalBytes(result.originalBytes);
      setNewBytes(result.newBytes);
      setSavedPercent(result.savedPercent);
      setTargetMet(result.targetMet);
      setTargetBytes(result.targetBytes);
      setImagesProcessed(result.imagesProcessed);
      setImagesSkipped(result.imagesSkipped);
      const url = URL.createObjectURL(result.blob);
      resultUrlRef.current = url;
      setResultUrl(url);
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (err instanceof Error && err.name === 'AbortError') setError('cancelled');
      else if (/memory ran out/i.test(message)) setError('memory');
      else setError('failed');
    } finally {
      abortRef.current = null;
      setBusy(false);
      setProgress(null);
    }
  }

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="pdf-compressor-title">
      <h2 id="pdf-compressor-title" style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 4px' }}>
        {t({ bn: 'পিডিএফ ছোট করুন', en: 'Compress PDF' })}
      </h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 14px' }}>
        {t({
          bn: 'পিডিএফটি আবার সংরক্ষণ করে অপ্রয়োজনীয় অংশ ফেলে দেওয়া হয়।',
          en: 'The PDF is re-saved, dropping unused parts.',
        })}
      </p>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFileChange(e.dataTransfer.files?.[0] ?? null);
        }}
        style={{
          border: `2px dashed ${dragOver ? 'var(--teal)' : 'var(--line)'}`,
          borderRadius: 10,
          padding: '14px 12px',
          background: dragOver ? 'var(--teal-soft)' : undefined,
        }}
      >
        <label style={{ ...labelStyle, fontSize: 16 }} htmlFor="pdf-compress-file">
          {t({ bn: '১. PDF ফাইল বাছুন', en: '1. Choose your PDF' })}
        </label>
        <input
          id="pdf-compress-file"
          ref={fileInputRef}
          style={inputStyle}
          type="file"
          accept="application/pdf,.pdf"
          onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
        />
        <p style={noteStyle}>
          {t({
            bn: 'ফাইলটি এখানে টেনে এনে ছেড়েও দিতে পারেন — যেকোনো আকারের PDF চলবে। খুব বড় ফাইলে সময় বেশি লাগতে পারে।',
            en: 'You can also drag and drop the file here — a PDF of any size works. Very large files may take longer.',
          })}
        </p>
        {file ? (
          <p style={{ margin: '10px 0 0', fontSize: 14, color: 'var(--heading)' }} role="status">
            <strong>{file.name}</strong>
            {' · '}
            {fmtBytes(file.size)}
          </p>
        ) : null}
        {file || resultUrl ? (
          <div style={{ marginTop: 10 }}>
            <button type="button" style={chipStyle(false)} onClick={clearAll} disabled={busy}>
              {t({ bn: 'সব মুছে আবার শুরু করুন', en: 'Clear and start again' })}
            </button>
          </div>
        ) : null}
      </div>
      {/* Target size (5 Dec 2026, pi7 model, owner order): always
          visible at the top — the old "Custom size" chip hid it and
          users could not find it. Pick a preset or type a size. */}
      <div style={{ marginTop: 16 }}>
        <p style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 700, color: 'var(--heading)' }}>
          {t({ bn: '২. কত আকার চান?', en: '2. What size do you need?' })}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label={t({ bn: 'লক্ষ্য আকার', en: 'Target size' })}>
          <button
            type="button"
            style={chipStyle(!targetEnabled)}
            aria-pressed={!targetEnabled}
            onClick={clearTarget}
          >
            {t({ bn: 'লক্ষ্য ছাড়া', en: 'No target' })}
          </button>
          {(
            [
              { value: 100, unit: 'KB', labelBn: '১০০ KB', labelEn: '100 KB' },
              { value: 200, unit: 'KB', labelBn: '২০০ KB', labelEn: '200 KB' },
              { value: 300, unit: 'KB', labelBn: '৩০০ KB', labelEn: '300 KB' },
              { value: 500, unit: 'KB', labelBn: '৫০০ KB', labelEn: '500 KB' },
              { value: 1, unit: 'MB', labelBn: '১ MB', labelEn: '1 MB' },
            ] as const
          ).map((p) => (
            <button
              key={`${p.value}-${p.unit}`}
              type="button"
              style={chipStyle(targetEnabled && targetValue === String(p.value) && targetUnit === p.unit)}
              aria-pressed={targetEnabled && targetValue === String(p.value) && targetUnit === p.unit}
              onClick={() => applyTargetPreset(p.value, p.unit)}
            >
              {t({ bn: p.labelBn, en: p.labelEn })}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <input
            id="pdf-compress-target"
            style={inputStyle}
            type="text"
            inputMode="decimal"
            value={targetValue}
            onChange={(e) => {
              invalidateResult();
              setTargetValue(e.target.value);
              if (e.target.value) setTargetEnabled(true);
            }}
            placeholder="500"
            aria-label={t({ bn: 'লক্ষ্য আকার', en: 'Target size' })}
          />
          <select
            style={{ ...inputStyle, maxWidth: 110 }}
            value={targetUnit}
            onChange={(e) => { invalidateResult(); setTargetUnit(e.target.value as 'KB' | 'MB'); }}
            aria-label={t({ bn: 'একক', en: 'Unit' })}
          >
            <option value="KB">KB</option>
            <option value="MB">MB</option>
          </select>
        </div>
        <p style={noteStyle}>
          {t({
            bn: 'লক্ষ্য দিলে টুলটি মান ধাপে ধাপে কমিয়ে লক্ষ্যে পৌঁছানোর চেষ্টা করে — সবচেয়ে ভালো মান থেকে শুরু করে, যতটুকু কমানো দরকার ততটুকুই কমায়। না পারলে সবচেয়ে ছোট সংস্করণটি দেয় ও জানিয়ে দেয়।',
            en: 'With a target, the tool steps the quality down to try to hit it — starting from the best quality and lowering only as far as needed. If it cannot, it gives the smallest version and says so.',
          })}
        </p>
      </div>
      <div style={{ marginTop: 14 }}>
        <button
          type="button"
          style={chipStyle(fineTune)}
          aria-pressed={fineTune}
          aria-expanded={fineTune}
          onClick={() => setFineTune((v) => !v)}
        >
          {t({ bn: 'উন্নত অপশন (ঐচ্ছিক)', en: 'Advanced options (optional)' })}
        </button>
      </div>
      {fineTune ? (
        <>
      {/* Compression level (P2-1, 7 Dec 2026): the everyday view is
          3 levels + target size. Presets, the Lossless level, the
          quality/DPI sliders and the advanced options live behind the
          Fine-tune toggle below. Defaults = Light / Print (quality
          first, Pi7-like — owner order 7 Dec 2026). */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 16 }}>
        <div>
          <p style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700, color: 'var(--heading)' }}>
            {t({ bn: 'কমপ্রেশন লেভেল', en: 'Compression level' })}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label={t({ bn: 'কমপ্রেশন লেভেল', en: 'Compression level' })}>
            {(['light', 'balanced', 'strong'] as const).map((l) => (
              <button
                key={l}
                type="button"
                style={chipStyle(level === l)}
                aria-pressed={level === l}
                onClick={() => applyLevel(l)}
              >
                {t({ bn: PDF_COMPRESSION_LEVELS[l].labelBn, en: PDF_COMPRESSION_LEVELS[l].labelEn })}
              </button>
            ))}
          </div>
          <p style={noteStyle}>
            {level === 'lossless'
              ? t({ bn: 'কোনো ক্ষতি ছাড়া: ফাইলটি শুধু আবার সংরক্ষণ করা হয় — কোনো ছবি নতুন করে কোড করা হয় না, তাই মান একদম একই থাকে ও লেখা বাছাই করা যায়। আকার খুব সামান্যই কমতে পারে।', en: 'Lossless: the file is only re-saved — no image is re-encoded, so quality stays exactly the same and text stays selectable. Size may drop only a little.' })
              : level === 'light'
              ? t({ bn: 'হালকা: ছবির মান প্রায় একই থাকে, আকার কম কমে — ডিফল্ট।', en: 'Light: image quality stays near-original, size drops a little — the default.' })
              : level === 'strong'
                ? t({ bn: 'শক্তিশালী: ছবি ছোট ও নিম্নমানের হয়, আকার সবচেয়ে বেশি কমে।', en: 'Strong: images get smaller and lower quality, size drops the most.' })
                : t({ bn: 'মাঝারি: মান ও আকারের ভারসাম্য।', en: 'Balanced: a balance of quality and size.' })}
          </p>
        </div>
      </div>
      {/* Presets (email/web/print map to Strong/Balanced/Light). */}
      <div style={{ marginTop: 16 }}>
        <p style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700, color: 'var(--heading)' }}>
          {t({ bn: 'প্রিসেট', en: 'Presets' })}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label={t({ bn: 'প্রিসেট', en: 'Presets' })}>
          {(['email', 'web', 'print'] as const).map((p) => (
            <button
              key={p}
              type="button"
              style={chipStyle(preset === p)}
              aria-pressed={preset === p}
              onClick={() => applyPreset(p)}
            >
              {t({ bn: PDF_COMPRESS_PRESETS[p].labelBn, en: PDF_COMPRESS_PRESETS[p].labelEn })}
            </button>
          ))}
          {preset === 'custom' ? (
            <span style={{ alignSelf: 'center', fontSize: 14, color: 'var(--muted)' }}>
              {t({ bn: 'কাস্টম সেটিংস', en: 'Custom settings' })}
            </span>
          ) : null}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 16 }}>
        <div>
          <p style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700, color: 'var(--heading)' }}>
            {t({ bn: 'কোনো ক্ষতি ছাড়া', en: 'Lossless' })}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label={t({ bn: 'কোনো ক্ষতি ছাড়া', en: 'Lossless' })}>
            <button
              type="button"
              style={chipStyle(level === 'lossless')}
              aria-pressed={level === 'lossless'}
              onClick={() => applyLevel('lossless')}
            >
              {t({ bn: PDF_COMPRESSION_LEVELS.lossless.labelBn, en: PDF_COMPRESSION_LEVELS.lossless.labelEn })}
            </button>
          </div>
          <p style={noteStyle}>
            {t({ bn: 'ফাইলটি শুধু আবার সংরক্ষণ করা হয় — কোনো ছবি নতুন করে কোড করা হয় না।', en: 'The file is only re-saved — no image is re-encoded.' })}
          </p>
        </div>
        <div>
          <label style={labelStyle} htmlFor="pdf-compress-quality">
            {t({ bn: 'ছবির মান: ', en: 'Image quality: ' })}
            {quality}%
          </label>
          <input
            id="pdf-compress-quality"
            style={{ ...inputStyle, padding: '10px 0' }}
            type="range"
            min="10"
            max="95"
            value={quality}
            disabled={level === 'lossless'}
            onChange={(e) => { invalidateResult(); setQuality(Number(e.target.value)); setPreset('custom'); }}
          />
          <p style={noteStyle}>
            {level === 'lossless'
              ? t({ bn: 'কোনো ক্ষতি ছাড়া মোডে ছবির মান বদলানো হয় না।', en: 'Lossless mode does not change image quality.' })
              : t({ bn: 'কম মান হলে ছবি ঝাপসা হতে পারে, তবে ফাইল অনেক ছোট হয়।', en: 'Lower quality can blur images, but the file gets much smaller.' })}
          </p>
        </div>
        <div>
          <label style={labelStyle} htmlFor="pdf-compress-dpi">
            {t({ bn: 'ছবির সর্বোচ্চ রেজোলিউশন (DPI)', en: 'Max image resolution (DPI)' })}
          </label>
          <select
            id="pdf-compress-dpi"
            style={inputStyle}
            value={maxDpi}
            disabled={level === 'lossless'}
            onChange={(e) => { invalidateResult(); setMaxDpi(Number(e.target.value)); setPreset('custom'); }}
          >
            <option value={72}>72 DPI — {t({ bn: 'স্ক্রিনের জন্য', en: 'for screens' })}</option>
            <option value={150}>150 DPI — {t({ bn: 'ওয়েবের জন্য', en: 'for web' })}</option>
            <option value={300}>300 DPI — {t({ bn: 'প্রিন্টের জন্য', en: 'for print' })}</option>
          </select>
          <p style={noteStyle}>
            {t({ bn: 'এর চেয়ে বড় ছবি ছোট করা হয়; ছোট ছবি বড় করা হয় না।', en: 'Larger images are shrunk to this; smaller images are never enlarged.' })}
          </p>
        </div>
      </div>
      {/* Advanced options (5 Dec 2026, pi7 model, owner order). */}
      <div style={{ marginTop: 16 }}>
        <p style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700, color: 'var(--heading)' }}>
          {t({ bn: 'উন্নত অপশন', en: 'Advanced options' })}
        </p>
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14, lineHeight: 1.6, color: 'var(--heading)', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={stripMetadata}
            onChange={(e) => { invalidateResult(); setStripMetadata(e.target.checked); }}
            style={{ marginTop: 4 }}
          />
          <span>
            {t({ bn: 'মেটাডেটা মুছুন', en: 'Strip metadata' })}
            <span style={{ display: 'block', fontSize: 13, color: 'var(--muted)' }}>
              {t({ bn: 'লেখক, শিরোনাম ও অন্যান্য তথ্য এবং পাতার ছোট ছবি (থাম্বনেইল) মুছে ফেলা হয়।', en: 'Removes author, title and other info, plus page thumbnails.' })}
            </span>
          </span>
        </label>
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14, lineHeight: 1.6, color: 'var(--heading)', cursor: 'pointer', marginTop: 8 }}>
          <input
            type="checkbox"
            checked={grayscale}
            onChange={(e) => { invalidateResult(); setGrayscale(e.target.checked); }}
            style={{ marginTop: 4 }}
          />
          <span>
            {t({ bn: 'ছবি সাদা-কালো করুন', en: 'Convert images to grayscale' })}
            <span style={{ display: 'block', fontSize: 13, color: 'var(--muted)' }}>
              {t({ bn: 'রঙিন ছবি সাদা-কালো করে আকার আরও কমানো হয়।', en: 'Colour images become black-and-white, shrinking the file further.' })}
            </span>
          </span>
        </label>
      </div>
        </>
      ) : null}
      <div style={{ marginTop: 18 }}>
        <p style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 700, color: 'var(--heading)' }}>
          {t({ bn: '৩. ছোট করুন', en: '3. Compress' })}
        </p>
        <Button onClick={() => void handleCompress()} loading={busy} disabled={!file} size="lg" block>
          {t({ bn: 'ছোট করুন', en: 'Compress PDF' })}
        </Button>
        {busy ? (
          <button
            type="button"
            style={{ ...chipStyle(false), marginTop: 10, width: '100%' }}
            onClick={() => abortRef.current?.abort()}
          >
            {t({ bn: 'বাতিল করুন', en: 'Cancel' })}
          </button>
        ) : null}
      </div>
      {busy && progress ? (
        <div style={{ marginTop: 14 }} role="status" aria-live="polite">
          <div
            role="progressbar"
            aria-label={t({ bn: 'কমপ্রেশনের অগ্রগতি', en: 'Compression progress' })}
            aria-valuemin={0}
            aria-valuemax={progress.pagesTotal > 0 ? progress.pagesTotal : undefined}
            aria-valuenow={progress.pagesTotal > 0 ? progress.pagesDone : undefined}
            style={{ height: 8, borderRadius: 999, background: 'var(--line)', overflow: 'hidden' }}
          >
            <div
              style={{
                height: '100%',
                width: progress.pagesTotal > 0
                  ? `${Math.min(100, Math.round((progress.pagesDone / progress.pagesTotal) * 100))}%`
                  : '40%',
                background: 'var(--teal)',
                transition: 'width 200ms ease',
              }}
            />
          </div>
          <p style={noteStyle}>
            {progress.stage === 'reading'
              ? t({ bn: 'ফাইল পড়া হচ্ছে…', en: 'Reading the file…' })
              : progress.stage === 'saving'
                ? t({ bn: 'নতুন পিডিএফ তৈরি হচ্ছে…', en: 'Building the new PDF…' })
                : progress.stage === 'done'
                  ? t({ bn: 'শেষ হচ্ছে…', en: 'Finishing…' })
                  : t({ bn: 'ছোট করা হচ্ছে…', en: 'Compressing…' })}
            {progress.attemptsTotal > 1 && progress.attempt > 0
              ? ` ${t({ bn: `চেষ্টা ${progress.attempt}/${progress.attemptsTotal}`, en: `Attempt ${progress.attempt} of up to ${progress.attemptsTotal}` })}`
              : ''}
            {progress.pagesTotal > 0
              ? ` · ${t({ bn: `পাতা ${progress.pagesDone}/${progress.pagesTotal}`, en: `Page ${progress.pagesDone} of ${progress.pagesTotal}` })}`
              : ''}
          </p>
        </div>
      ) : null}
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'bad-target'
            ? t({ bn: 'লক্ষ্য আকার ঠিক নেই — ০-এর বেশি একটি সংখ্যা দিন (যেমন 500 KB), অথবা "লক্ষ্য ছাড়া" বাছুন।', en: 'The target size is not valid — enter a number above 0 (e.g. 500 KB), or choose "No target".' })
            : error === 'not-pdf'
            ? t({ bn: 'শুধু পিডিএফ ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' })
            : error === 'cancelled'
            ? t({ bn: 'কাজটি বাতিল করা হয়েছে — ফাইলটি আগের মতোই আছে।', en: 'Compression was cancelled — your file is unchanged.' })
            : error === 'memory'
            ? t({ bn: 'এই ফাইলটি এই ডিভাইসে করা যায়নি — কাজের সময় মেমরি শেষ হয়ে গেছে। অন্য ট্যাব/অ্যাপ বন্ধ করে আবার চেষ্টা করুন, অথবা PDF-টি ভাগ করে ছোট অংশে করুন।', en: 'This PDF could not be processed on this device — its memory ran out while compressing. Close other tabs/apps and try again, or split the PDF into smaller parts first.' })
            : t({ bn: 'এই ফাইলটি পিডিএফ হিসেবে পড়া যায়নি — ফাইলটি নষ্ট বা পিডিএফ নয়।', en: 'This file could not be read as a PDF — it may be corrupt or not a PDF.' })}
        </p>
      ) : null}
      {resultUrl ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'আগে: ', en: 'Before: ' })}
              {fmtBytes(originalBytes)}
              {' · '}
              {t({ bn: 'পরে: ', en: 'After: ' })}
              {fmtBytes(newBytes)}
            </strong>
          </p>
          <p style={{ margin: '0 0 6px', fontSize: 15 }}>
            {savedPercent > 0
              ? t({ bn: 'সাশ্রয়: ', en: 'Saved: ' }) + `${savedPercent}%`
              : t({
                  bn: 'এই ফাইলটি আর ছোট করা যায়নি — এটি আগেই যতটা ছোট হওয়া যায় ততটাই ছোট। শক্তিশালী (Strong) লেভেল বা কম ছবির মান দিয়ে আবার চেষ্টা করতে পারেন।',
                  en: 'Nothing more could be saved — this file is already as small as it can be. You can try again with the Strong level or a lower image quality.',
                })}
          </p>
          {targetMet === false && targetBytes !== null ? (
            <p style={{ margin: '0 0 6px', fontSize: 15, color: 'var(--danger, #b42318)' }}>
              {t({
                bn: `লক্ষ্য আকার ${fmtBytes(targetBytes)}-এর নিচে নামানো যায়নি — ${fmtBytes(newBytes)} পাওয়া গেছে, এটাই সবচেয়ে ছোট সংস্করণ।`,
                en: `The target size of ${fmtBytes(targetBytes)} could not be reached — ${fmtBytes(newBytes)} is the smallest version we could make.`,
              })}
            </p>
          ) : null}
          {targetMet === true && targetBytes !== null ? (
            <p style={{ margin: '0 0 6px', fontSize: 15 }}>
              {t({
                bn: `লক্ষ্য আকার ${fmtBytes(targetBytes)} অর্জিত হয়েছে।`,
                en: `Target size of ${fmtBytes(targetBytes)} reached.`,
              })}
            </p>
          ) : null}
          {imagesProcessed > 0 || imagesSkipped > 0 ? (
            <p style={{ margin: '0 0 6px', fontSize: 14, color: 'var(--muted)' }}>
              {t({
                bn: `${imagesProcessed}টি ছবি ছোট করা হয়েছে${imagesSkipped > 0 ? `, ${imagesSkipped}টি ছবি এড়িয়ে যাওয়া হয়েছে` : ''}।`,
                en: `${imagesProcessed} image(s) resized${imagesSkipped > 0 ? `, ${imagesSkipped} image(s) skipped` : ''}.`,
              })}
            </p>
          ) : null}
          <a ref={downloadRef} href={resultUrl} download="compressed.pdf" style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          {/* Ads rollout B2 (27 Nov 2026): this download goes through RewardedAdButton — Free Download is live, the 30s Unlock stays disabled until AdSense approval (never a fake timer). */}
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadRef.current?.click()} />
          <p style={noteStyle}>
            {t({
              bn: 'কতটা ছোট হবে তা ফাইলের ওপর নির্ভর করে — কোনো নির্দিষ্ট হার দেওয়ার প্রতিশ্রুতি দেওয়া হয় না।',
              en: 'How much smaller it gets depends on the file — no fixed saving is promised.',
            })}
          </p>
        </div>
      ) : null}
    </section>
  );
}
