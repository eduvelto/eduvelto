// Eduvelto — Video Format Converter tool UI (100-Tools Project, second
// batch).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// The video is re-encoded with MediaRecorder. Each format is
// offered ONLY where this browser reports it can record it
// (MediaRecorder.isTypeSupported). The supported formats are stated
// BEFORE the user starts, and no fake conversion is ever offered.
// Real-browser re-encode check still owed before ship (Node has no
// MediaRecorder).

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  convertVideo,
  detectSupportedFormatsInBrowser,
  buildConvertedFilename,
  type VideoOutputFormat,
} from '../../lib/tools/videoFormatConverter';
import {
  assertVideoFile,
  formatBytes,
  isMediaRecorderSupported,
  MAX_VIDEO_FILE_BYTES,
  sanitizeOutputBase,
} from '../../lib/tools/videoCommon';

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

const previewStyle: CSSProperties = {
  display: 'block',
  maxWidth: '100%',
  maxHeight: 320,
  marginTop: 12,
  borderRadius: 8,
  border: '1px solid var(--line)',
};

/** Hero band: forest → teal-deep gradient, white title + trust chip. */
const heroStyle: CSSProperties = {
  margin: '-18px -16px 16px',
  padding: '20px 16px 18px',
  borderRadius: '12px 12px 0 0',
  background: 'linear-gradient(135deg, var(--forest), var(--teal-deep))',
  color: '#fff',
};


/** Device preset chips: inactive = white bg + teal border + teal text; active = teal bg + white text. */
const presetChipStyle: CSSProperties = {
  minHeight: 40,
  padding: '8px 14px',
  borderRadius: 999,
  border: '1px solid var(--teal)',
  background: 'var(--card)',
  color: 'var(--teal-text)',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
};

const presetChipActiveStyle: CSSProperties = {
  ...presetChipStyle,
  background: 'var(--teal)',
  borderColor: 'var(--teal)',
  color: '#fff',
};

const headlineStyle: CSSProperties = {
  fontFamily: 'var(--font-head)',
  fontSize: '2rem',
  fontWeight: 700,
  color: 'var(--teal-text)',
  margin: '0 0 4px',
  lineHeight: 1.25,
};

const statGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
  gap: 8,
  marginTop: 12,
};

const statTileStyle: CSSProperties = {
  background: 'var(--card)',
  border: '1px solid var(--line)',
  borderRadius: 10,
  padding: '10px 12px',
};

const statLabelStyle: CSSProperties = {
  margin: 0,
  fontSize: 12,
  color: 'var(--muted)',
};

const statValueStyle: CSSProperties = {
  margin: '2px 0 0',
  fontSize: 16,
  fontWeight: 700,
  color: 'var(--heading)',
  overflowWrap: 'anywhere',
};

const copyButtonStyle: CSSProperties = {
  minHeight: 36,
  padding: '6px 12px',
  fontSize: 14,
};

/** Real browser video loading: resolve the actual <video> element. */
function loadRealVideo(file: Blob): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    (video as HTMLVideoElement & { __eduveltoObjectUrl?: string }).__eduveltoObjectUrl = url;
    video.onloadedmetadata = () => resolve(video);
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode this video'));
    };
    video.src = url;
  });
}

export function VideoFormatConverterTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [format, setFormat] = useState<VideoOutputFormat>(
    () => detectSupportedFormatsInBrowser().supported[0]?.format ?? 'webm',
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const [resultName, setResultName] = useState('');
  const [resultSize, setResultSize] = useState(0);
  const resultUrlRef = useRef<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  useEffect(() => () => {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  }, []);
  const [resultFormat, setResultFormat] = useState<VideoOutputFormat>('webm');
  const [copied, setCopied] = useState(false);

  // Detected once, at first render: what THIS browser can actually do.
  const [support] = useState(() => detectSupportedFormatsInBrowser());
  const supported = isMediaRecorderSupported();
  const canMp4 = support.supported.some((f) => f.format === 'mp4');
  const canWebm = support.supported.some((f) => f.format === 'webm');

  async function copySummary(): Promise<void> {
    const summary = `${t({ bn: 'রূপান্তর হয়েছে — ধরন: ', en: 'Converted — format: ' })}${resultFormat === 'mp4' ? 'MP4' : 'WebM'} (${resultName})`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleFileChange(next: File | null): void {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    resultUrlRef.current = null;
    setResultUrl(null);
    setResultSize(0);
    setError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (!next) {
      setFile(null);
      return;
    }
    try {
      assertVideoFile(next);
    } catch (e) {
      setFile(null);
      setError(e instanceof Error && /too large/.test(e.message) ? 'too-large' : 'not-video');
      return;
    }
    setFile(next);
    const preview = URL.createObjectURL(next);
    previewUrlRef.current = preview;
    setPreviewUrl(preview);
  }

  async function handleConvert(): Promise<void> {
    if (!file || busy) return;
    setBusy(true);
    setError(null);
    setResultUrl(null);
    try {
      const result = await convertVideo(file, format, { loadVideo: loadRealVideo });
      setResultFormat(result.format);
      setResultName(buildConvertedFilename(file.name, result.format));
      setResultSize(result.blob.size);
      const url = URL.createObjectURL(result.blob);
      resultUrlRef.current = url;
      setResultUrl(url);
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="video-format-converter-title"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); handleFileChange(e.dataTransfer.files?.[0] ?? null); }}
      onPaste={(e) => { if (e.clipboardData.files.length > 0) handleFileChange(e.clipboardData.files[0] ?? null); }}>
      <div style={heroStyle}>
        <h2 id="video-format-converter-title" style={{ fontSize: 22, color: '#fff', margin: '0 0 4px', fontFamily: 'var(--font-head)' }}>
          {t({ bn: 'ভিডিওর ধরন বদলান', en: 'Convert video format' })}
        </h2>
        <p style={{ color: 'rgba(255, 255, 255, 0.92)', fontSize: 14, margin: 0 }}>
          {t({
            bn: 'ভিডিও আবার এনকোড করে WebM বা MP4 করুন।',
            en: 'Re-encode a video to WebM or MP4.',
          })}
        </p>
      </div>
      <div style={resultStyle} role="status">
        <p style={{ margin: '0 0 6px', fontSize: 15 }}>
          <strong>
            {t({ bn: 'এই ব্রাউজারে যা করা যায়: ', en: 'What this browser supports: ' })}
          </strong>
          {support.supported.length > 0
            ? support.supported.map((f) => f.label).join(', ')
            : t({ bn: 'কিছুই না — ভিডিও রূপান্তর করা যাবে না', en: 'Nothing — video cannot be converted here' })}
        </p>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
          {t({
            bn: 'কোন ফরম্যাট পাওয়া যাবে তা আপনার ব্রাউজারের ওপর নির্ভর করে — ওপরে যা দেখাচ্ছে, শুধু সেটাই এখানে বানানো যাবে। রূপান্তরে ভিডিওটি পুরোটা আবার রেকর্ড হয়, তাই লম্বা ভিডিওতে সময় লাগে।',
            en: 'Which formats are available depends on your browser — only what is listed above can be made here. Converting re-records the whole video, so long videos take a while.',
          })}
        </p>
      </div>
      {!supported ? (
        <p style={errorStyle} role="alert">
          {t({
            bn: 'এই ব্রাউজারে ভিডিও রেকর্ড করা যায় না (MediaRecorder নেই) — অন্য ব্রাউজার ব্যবহার করুন।',
            en: 'This browser cannot record video (no MediaRecorder) — try a different browser.',
          })}
        </p>
      ) : null}
      <div style={{ marginTop: 14 }}>
        <label style={labelStyle} htmlFor="video-convert-file">
          {t({ bn: 'ভিডিও ফাইল', en: 'Video file' })}
        </label>
        <input
          id="video-convert-file"
          style={inputStyle}
          type="file"
          accept="video/*,.mp4,.webm,.mov,.mkv,.m4v"
          onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
        />
        <p style={noteStyle}>
          {t({ bn: 'সর্বোচ্চ ফাইল সাইজ: ', en: 'Maximum file size: ' })}
          {formatBytes(MAX_VIDEO_FILE_BYTES)}
        </p>
      </div>
      {file ? (
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44, marginTop: 8 }} onClick={() => handleFileChange(null)}>
          {t({ bn: 'ফাইল সরিয়ে ফেলুন', en: 'Clear file' })}
        </button>
      ) : null}
      {previewUrl ? (
        <video src={previewUrl} controls style={previewStyle} aria-label={t({ bn: 'ভিডিও প্রিভিউ', en: 'Video preview' })} />
      ) : null}
      <div style={{ marginTop: 14 }}>
        <label style={labelStyle} htmlFor="video-convert-format">
          {t({ bn: 'আউটপুট ধরন', en: 'Output format' })}
        </label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }} role="group" aria-label={t({ bn: 'ডিভাইস অনুযায়ী বাছুন', en: 'Pick by device' })}>
          <button
            type="button"
            style={format === 'mp4' ? presetChipActiveStyle : presetChipStyle}
            aria-pressed={format === 'mp4'}
            disabled={!canMp4}
            onClick={() => { setFormat('mp4'); if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current); resultUrlRef.current = null; setResultUrl(null); }}
          >
            {t({ bn: 'আইফোন — MP4', en: 'iPhone — MP4' })}
          </button>
          <button
            type="button"
            style={format === 'webm' ? presetChipActiveStyle : presetChipStyle}
            aria-pressed={format === 'webm'}
            disabled={!canWebm}
            onClick={() => { setFormat('webm'); if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current); resultUrlRef.current = null; setResultUrl(null); }}
          >
            {t({ bn: 'অ্যান্ড্রয়েড — WebM', en: 'Android — WebM' })}
          </button>
        </div>
        <select
          id="video-convert-format"
          style={inputStyle}
          value={format}
          disabled={support.supported.length === 0}
          onChange={(e) => { setFormat(e.target.value as VideoOutputFormat); if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current); resultUrlRef.current = null; setResultUrl(null); }}
        >
          {support.supported.map((f) => (
            <option key={f.format} value={f.format}>
              {f.label}
            </option>
          ))}
          {support.supported.length === 0 ? (
            <option value="webm">{t({ bn: 'কোনো ধরন নেই', en: 'No format available' })}</option>
          ) : null}
        </select>
        <p style={noteStyle}>
          {t({
            bn: 'কেন এই দুটি ধরন? WebM ফাইল ছোট হয় আর ব্রাউজারে সরাসরি চলে; MP4 প্রায় সব ফোন, টিভি ও প্লেয়ারে চলে। আপনার ডিভাইসে যেটা চলবে, সেটাই বাছুন।',
            en: 'Why these two formats? WebM files are smaller and play right in the browser; MP4 plays on almost every phone, TV and player. Pick the one that plays on your device.',
          })}
        </p>
      </div>
      <div style={{ marginTop: 14 }}>
        <Button
          onClick={() => void handleConvert()}
          loading={busy}
          disabled={!file || !supported || support.supported.length === 0}
        >
          {t({ bn: 'রূপান্তর করুন', en: 'Convert video' })}
        </Button>
      </div>
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-video'
            ? t({ bn: 'একটি ভিডিও ফাইল বাছুন (MP4, WebM বা এ জাতীয়)।', en: 'Choose a video file (MP4, WebM or similar).' })
            : error === 'too-large'
              ? t({
                  bn: 'ফাইলটি অনেক বড় — সর্বোচ্চ 200 MB পর্যন্ত ভিডিও নেওয়া হয়।',
                  en: 'The file is too large — videos up to 200 MB are accepted.',
                })
              : t({ bn: 'ভিডিওটি রূপান্তর করা যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not convert this video — it may be corrupt or in an unsupported format.' })}
        </p>
      ) : null}
      {resultUrl ? (
        <div style={resultStyle} role="status">
          <p style={headlineStyle}>
            {t({ bn: 'রূপান্তর হয়েছে — ', en: 'Converted — ' })}
            {resultFormat === 'mp4' ? 'MP4' : 'WebM'}
          </p>
          <div style={statGridStyle}>
            <div style={statTileStyle}>
              <p style={statLabelStyle}>{t({ bn: 'ধরন', en: 'Format' })}</p>
              <p style={statValueStyle}>{resultFormat === 'mp4' ? 'MP4' : 'WebM'}</p>
            </div>
            <div style={statTileStyle}>
              <p style={statLabelStyle}>{t({ bn: 'আকার', en: 'Size' })}</p>
              <p style={statValueStyle}>{file ? `${formatBytes(file.size)} → ` : ''}{formatBytes(resultSize)}</p>
            </div>
          </div>
          <label style={{ ...labelStyle, marginTop: 12 }} htmlFor="video-convert-out-name">{t({ bn: 'আউটপুট ফাইলের নাম', en: 'Output file name' })}</label>
          <input id="video-convert-out-name" style={inputStyle} type="text" value={resultName} onChange={(e) => setResultName(e.target.value)} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, alignItems: 'center' }}>
            <a ref={downloadRef} href={resultUrl} download={`${sanitizeOutputBase(resultName, 'video')}.${resultFormat}`} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
            {/* Ads rollout B2 (27 Nov 2026): this download goes through RewardedAdButton — Free Download is live, the 30s Unlock stays disabled until AdSense approval (never a fake timer). */}
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadRef.current?.click()} />
            <button
              type="button"
              className="ev-btn ev-btn-outline"
              style={copyButtonStyle}
              onClick={() => void copySummary()}
            >
              {copied
                ? t({ bn: 'কপি হয়েছে', en: 'Copied' })
                : t({ bn: 'ফলাফল কপি করুন', en: 'Copy result' })}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
