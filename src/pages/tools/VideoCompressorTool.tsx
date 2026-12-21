// Eduvelto — Video Compressor tool UI (100-Tools Project, second batch).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Frames are drawn to a canvas and re-recorded with MediaRecorder.
// The output is
// WebM by default, or MP4 where the browser supports MP4 recording
// (Chromium; Firefox falls back to WebM) — always labelled honestly.
// SD (480p) is free; HD (720p) goes through the existing
// RewardedAdButton placeholder (Unlock disabled until AdSense approves).
// Audio is kept (7 Dec 2026): the source audio is recorded alongside
// the canvas video. An optional target size (MB) picks the bitrate from
// the target and the duration; when the re-encode would be bigger than
// the input, the ORIGINAL file is delivered untouched.
// Real-browser encode check still owed before ship (Node has no
// MediaRecorder).

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  compressVideo,
  buildCompressedFilename,
  selectPreset,
  type VideoOutputFormat,
  type VideoQuality,
} from '../../lib/tools/videoCompressor';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import {
  assertVideoFile,
  formatBytes,
  isMediaRecorderSupported,
  isMp4RecordingSupported,
  MAX_VIDEO_FILE_BYTES,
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

const downloadStyle: CSSProperties = {
  display: 'inline-block',
  marginTop: 10,
  minHeight: 44,
  lineHeight: '44px',
  padding: '0 18px',
  borderRadius: 8,
  background: 'var(--teal, #0b7285)',
  color: '#fff',
  fontWeight: 600,
  textDecoration: 'none',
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


/** Big bold headline result (font-head, ~2.5rem). Colour is
 * var(--teal-text) — identical to teal-deep in light mode, but still
 * readable on the dark theme's teal-soft card. */
const headlineStyle: CSSProperties = {
  fontFamily: 'var(--font-head)',
  fontSize: '2.5rem',
  fontWeight: 700,
  color: 'var(--teal-text)',
  margin: 0,
  lineHeight: 1.15,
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
};

const copyButtonStyle: CSSProperties = {
  minHeight: 36,
  padding: '6px 12px',
  fontSize: 14,
};

/** Real browser video loading: resolve the actual <video> element.
 * The blob URL is NOT revoked on metadata — the element still has to
 * fetch the rest of the file progressively (revoking stalls playback
 * at readyState 2); compressVideo revokes it after the recording. */
function loadRealVideo(file: Blob): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.onloadedmetadata = () => {
      resolve(video);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode this video'));
    };
    video.src = url;
  });
}

export function VideoCompressorTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [quality, setQuality] = useState<VideoQuality>('sd');
  const [targetMb, setTargetMb] = useState('');
  const [format, setFormat] = useState<VideoOutputFormat>('webm');
  const [mp4Supported] = useState(() => isMp4RecordingSupported());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultName, setResultName] = useState('');
  const [originalBytes, setOriginalBytes] = useState(0);
  const [newBytes, setNewBytes] = useState(0);
  const [savedPercent, setSavedPercent] = useState(0);
  const [resultDims, setResultDims] = useState<{ width: number; height: number } | null>(null);
  const [resultFormat, setResultFormat] = useState('WebM');
  const [deliveredOriginal, setDeliveredOriginal] = useState(false);
  const [audioKept, setAudioKept] = useState(true);
  const [copied, setCopied] = useState(false);
  const [targetMet, setTargetMet] = useState<boolean | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  /** Any setting change invalidates the previous export (depth13). */
  function clearResult(): void {
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setResultDims(null);
    setTargetMet(null);
  }

  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const pasted = e.clipboardData?.files?.[0];
      if (!pasted) return;
      e.preventDefault();
      handleFileChange(pasted);
    }
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function copySummary(): Promise<void> {
    if (!resultDims) return;
    const summary =
      savedPercent > 0
        ? `${t({ bn: 'আগে: ', en: 'Before: ' })}${formatBytes(originalBytes)} → ${t({ bn: 'পরে: ', en: 'After: ' })}${formatBytes(newBytes)} (${t({ bn: 'সাশ্রয়: ', en: 'Saved: ' })}${savedPercent}%, ${resultFormat} ${resultDims.width}×${resultDims.height})`
        : `${t({ bn: 'আগে: ', en: 'Before: ' })}${formatBytes(originalBytes)} → ${t({ bn: 'পরে: ', en: 'After: ' })}${formatBytes(newBytes)} (${resultFormat} ${resultDims.width}×${resultDims.height})`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const supported = isMediaRecorderSupported();
  const preset = selectPreset(quality);

  function handleFileChange(next: File | null): void {
    clearResult();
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
    setPreviewUrl(URL.createObjectURL(next));
  }

  async function handleCompress(): Promise<void> {
    if (!file || busy) return;
    // A typed-but-invalid target must fail honestly, never silently
    // compress at the preset bitrate (depth13; Bangla digits work).
    const targetMbNum = targetMb.trim() === '' ? null : parseLocalizedNumber(targetMb);
    if (targetMb.trim() !== '' && (targetMbNum === null || targetMbNum <= 0)) {
      setError('bad-target');
      return;
    }
    setBusy(true);
    setError(null);
    clearResult();
    try {
      const targetBytes = targetMbNum === null ? null : Math.round(targetMbNum * 1024 * 1024);
      const result = await compressVideo(
        file,
        { quality, targetBytes, format },
        { loadVideo: loadRealVideo },
      );
      setOriginalBytes(result.originalBytes);
      setNewBytes(result.newBytes);
      setSavedPercent(result.savedPercent);
      setResultDims({ width: result.width, height: result.height });
      setDeliveredOriginal(result.deliveredOriginal);
      setAudioKept(result.audioKept);
      setTargetMet(result.targetMet);
      setResultFormat(
        result.deliveredOriginal
          ? (file.name.split('.').pop() ?? 'video').toUpperCase()
          : result.format.toUpperCase(),
      );
      setResultName(
        result.deliveredOriginal ? file.name : buildCompressedFilename(file.name, quality, result.format),
      );
      setResultUrl(URL.createObjectURL(result.blob));
      // Bring the result + download into view: on mobile the result
      // card renders below the fold and users miss the download.
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        downloadRef.current?.focus({ preventScroll: true });
      }, 50);
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="video-compressor-title">
      <div style={heroStyle}>
        <h2 id="video-compressor-title" style={{ fontSize: 22, color: '#fff', margin: '0 0 4px', fontFamily: 'var(--font-head)' }}>
          {t({ bn: 'ভিডিও ছোট করুন', en: 'Compress video' })}
        </h2>
        <p style={{ color: 'rgba(255, 255, 255, 0.92)', fontSize: 14, margin: 0 }}>
          {t({
            bn: 'ভিডিও ছোট করে WebM বা MP4-এ রূপান্তর করুন।',
            en: 'Shrink a video and convert it to WebM or MP4.',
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
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFileChange(e.dataTransfer.files?.[0] ?? null); }}
        style={dragOver ? { outline: '2px dashed var(--teal)', outlineOffset: 4, borderRadius: 8 } : undefined}
      >
        <label style={labelStyle} htmlFor="video-compress-file">
          {t({ bn: 'ভিডিও ফাইল', en: 'Video file' })}
        </label>
        <input
          id="video-compress-file"
          ref={fileInputRef}
          style={inputStyle}
          type="file"
          accept="video/*"
          onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
        />
        <p style={noteStyle}>
          {t({ bn: 'সর্বোচ্চ ফাইল সাইজ: ', en: 'Maximum file size: ' })}
          {formatBytes(MAX_VIDEO_FILE_BYTES)}
          {t({ bn: '। ভিডিও টেনে এনে ছাড়তে বা পেস্টও (Ctrl+V) করতে পারেন।', en: '. You can also drag & drop a video here, or paste one (Ctrl+V).' })}
        </p>
      </div>
      {previewUrl ? (
        <video src={previewUrl} controls style={previewStyle} aria-label={t({ bn: 'ভিডিও প্রিভিউ', en: 'Video preview' })} />
      ) : null}
      <fieldset style={{ border: '1px solid var(--line)', borderRadius: 8, marginTop: 14, padding: '12px' }}>
        <legend style={{ fontSize: 14, fontWeight: 600, color: 'var(--heading)' }}>
          {t({ bn: 'মান (quality)', en: 'Quality' })}
        </legend>
        <label style={{ display: 'block', fontSize: 15, color: 'var(--heading)', marginBottom: 8 }}>
          <input
            type="radio"
            name="video-quality"
            value="sd"
            checked={quality === 'sd'}
            onChange={() => { setQuality('sd'); clearResult(); }}
          />{' '}
          {t({ bn: 'SD — 480p, ফ্রি', en: 'SD — 480p, free' })}
        </label>
        <label style={{ display: 'block', fontSize: 15, color: 'var(--heading)' }}>
          <input
            type="radio"
            name="video-quality"
            value="hd"
            checked={quality === 'hd'}
            onChange={() => { setQuality('hd'); clearResult(); }}
          />{' '}
          {t({ bn: 'HD — 720p', en: 'HD — 720p' })}
        </label>
        <p style={noteStyle}>
          {t({
            bn: 'HD-তে বিটরেট বেশি: ',
            en: 'HD uses a higher bitrate: ',
          })}
          {(preset.videoBitsPerSecond / 1_000_000).toFixed(1)}
          {' Mbps · '}
          {t({ bn: 'SD-তে: ', en: 'SD: ' })}
          {(selectPreset('sd').videoBitsPerSecond / 1_000_000).toFixed(1)}
          {' Mbps'}
        </p>
      </fieldset>
      <fieldset style={{ border: '1px solid var(--line)', borderRadius: 8, marginTop: 14, padding: '12px' }}>
        <legend style={{ fontSize: 14, fontWeight: 600, color: 'var(--heading)' }}>
          {t({ bn: 'আউটপুট ধরন', en: 'Output format' })}
        </legend>
        <label style={{ display: 'block', fontSize: 15, color: 'var(--heading)', marginBottom: 8 }}>
          <input
            type="radio"
            name="video-format"
            value="webm"
            checked={format === 'webm'}
            onChange={() => { setFormat('webm'); clearResult(); }}
          />{' '}
          WebM
        </label>
        {mp4Supported ? (
          <label style={{ display: 'block', fontSize: 15, color: 'var(--heading)' }}>
            <input
              type="radio"
              name="video-format"
              value="mp4"
              checked={format === 'mp4'}
              onChange={() => { setFormat('mp4'); clearResult(); }}
            />{' '}
            MP4
          </label>
        ) : (
          <p style={noteStyle}>
            {t({
              bn: 'MP4 এই ব্রাউজারে রেকর্ড করা যায় না — Chrome-এ MP4 পাবেন।',
              en: 'MP4 cannot be recorded in this browser — use Chrome for MP4.',
            })}
          </p>
        )}
      </fieldset>
      <div style={{ marginTop: 14 }}>
        <label style={labelStyle} htmlFor="video-compress-target">
          {t({ bn: 'লক্ষ্য আকার — MB (ঐচ্ছিক)', en: 'Target size — MB (optional)' })}
        </label>
        <input
          id="video-compress-target"
          style={inputStyle}
          type="text"
          inputMode="decimal"
          placeholder={t({ bn: 'যেমন: 16 (WhatsApp-এর জন্য)', en: 'e.g. 16 (for WhatsApp)' })}
          value={targetMb}
          onChange={(e) => { setTargetMb(e.target.value); clearResult(); }}
        />
        <p style={noteStyle}>
          {t({
            bn: 'লক্ষ্য দিলে বিটরেট ভিডিওর দৈর্ঘ্য থেকে হিসাব করা হয়, যাতে ফাইলটি ওই আকারের মধ্যে থাকে। খালি রাখলে SD/HD-র নির্দিষ্ট বিটরেট ব্যবহার হয়।',
            en: 'With a target, the bitrate is computed from the video length so the file lands within that size. Leave it empty to use the SD/HD fixed bitrate.',
          })}
        </p>
      </div>
      <p style={noteStyle}>
        {t({
          bn: 'কোথায় পাঠাবেন? WhatsApp-এ সাধারণত 16 MB-এর নিচে, Discord-এ 20 MB-এর নিচে আর ইমেইলে 25 MB-এর নিচে রাখতে হয় — ছোট করার পর ফলাফলে আকার দেখে নিন। ছবি নরম মনে হলে আসল ভিডিওটি আবার ছোট করুন, ছোট করা ফাইলটি আর ছোট করবেন না।',
          en: 'Where will you send it? WhatsApp usually needs under 16 MB, Discord under 20 MB and email under 25 MB — check the size in the result below. If the picture looks soft, re-compress the original video instead of compressing the compressed file again.',
        })}
      </p>
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        {quality === 'hd' ? (
          <RewardedAdButton lang={lang} onFreeDownload={() => void handleCompress()} />
        ) : (
          <Button onClick={() => void handleCompress()} loading={busy} disabled={!file || !supported}>
            {t({ bn: 'ছোট করুন', en: 'Compress video' })}
          </Button>
        )}
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          disabled={busy || (!file && !resultUrl && !error)}
          onClick={() => {
            handleFileChange(null);
            setQuality('sd'); setFormat('webm'); setTargetMb('');
            if (fileInputRef.current) fileInputRef.current.value = '';
          }}>
          {t({ bn: 'মুছে আবার শুরু করুন', en: 'Clear / reset' })}
        </button>
      </div>
      {busy ? (
        <p style={noteStyle} role="status">
          {t({ bn: 'ছোট করা হচ্ছে — ভিডিওটি চালিয়ে আবার রেকর্ড করা হয়, তাই প্রায় ভিডিওর দৈর্ঘ্যের সমান সময় লাগবে। শেষ হলে ডাউনলোড বোতামটি নিজে থেকে সামনে আসবে।', en: 'Compressing — the video is played and re-recorded, so it takes about as long as the video itself. The download button will be brought into view when done.' })}
        </p>
      ) : null}
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'bad-target'
            ? t({ bn: 'লক্ষ্য আকার ঠিকমতো লিখুন (MB) — যেমন ১৬, অথবা ঘরটি খালি রাখুন।', en: 'Enter a valid target size in MB — for example 16 — or leave the box empty.' })
            : error === 'not-video'
            ? t({ bn: 'একটি ভিডিও ফাইল বাছুন (MP4, WebM বা এ জাতীয়)।', en: 'Choose a video file (MP4, WebM or similar).' })
            : error === 'too-large'
              ? t({
                  bn: 'ফাইলটি অনেক বড় — সর্বোচ্চ 200 MB পর্যন্ত ভিডিও নেওয়া হয়।',
                  en: 'The file is too large — videos up to 200 MB are accepted.',
                })
              : t({ bn: 'ভিডিওটি ছোট করা যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not compress this video — it may be corrupt or in an unsupported format.' })}
        </p>
      ) : null}
      {resultUrl && resultDims ? (
        <div ref={resultRef} style={resultStyle} role="status">
          <p style={headlineStyle}>
            {savedPercent > 0
              ? `${t({ bn: 'সাশ্রয়: ', en: 'Saved: ' })}${savedPercent}%`
              : t({ bn: 'আর ছোট হয়নি', en: 'No bytes saved' })}
          </p>
          <div style={statGridStyle}>
            <div style={statTileStyle}>
              <p style={statLabelStyle}>{t({ bn: 'আগে', en: 'Before' })}</p>
              <p style={statValueStyle}>{formatBytes(originalBytes)}</p>
            </div>
            <div style={statTileStyle}>
              <p style={statLabelStyle}>{t({ bn: 'পরে', en: 'After' })}</p>
              <p style={statValueStyle}>{formatBytes(newBytes)}</p>
            </div>
            <div style={statTileStyle}>
              <p style={statLabelStyle}>{t({ bn: 'আকার', en: 'Size' })}</p>
              <p style={statValueStyle}>
                {resultDims.width}×{resultDims.height}
              </p>
            </div>
            <div style={statTileStyle}>
              <p style={statLabelStyle}>{t({ bn: 'ধরন', en: 'Format' })}</p>
              <p style={statValueStyle}>{resultFormat}</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, alignItems: 'center' }}>
            <a ref={downloadRef} href={resultUrl} download={resultName} data-testid="video-compressor-download" style={{ ...downloadStyle, marginTop: 0 }}>
              {deliveredOriginal
                ? t({ bn: 'আসল ভিডিও ডাউনলোড করুন', en: 'Download the original video' })
                : t({
                    bn: `ছোট ভিডিও ডাউনলোড করুন (${resultFormat})`,
                    en: `Download the compressed video (${resultFormat})`,
                  })}
            </a>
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
          <p style={noteStyle}>
            {deliveredOriginal
              ? t({
                  bn: 'ছোট করলে ফাইলটি বড় হয়ে যেত, তাই আসল ফাইলটাই দেওয়া হলো — এটাই সবচেয়ে ছোট সংস্করণ।',
                  en: 'Compressing would have made the file bigger, so the original file is delivered — it is already the smallest version.',
                })
              : t({
                  bn: 'কতটা ছোট হবে তা ভিডিওর ওপর নির্ভর করে — কোনো নির্দিষ্ট হার দেওয়ার প্রতিশ্রুতি দেওয়া হয় না।',
                  en: 'How much smaller it gets depends on the video — no fixed saving is promised.',
                })}
          </p>
          {targetMet === false ? (
            <p style={noteStyle}>
              {t({
                bn: 'লক্ষ্য আকারে পৌঁছানো যায়নি — ওপরে আসল আকার দেখুন। আরও ছোট লক্ষ্য বা SD দিয়ে আবার চেষ্টা করুন।',
                en: 'The target size could not be reached — see the actual size above. Try a smaller target or SD.',
              })}
            </p>
          ) : null}
          {!audioKept && !deliveredOriginal ? (
            <p style={noteStyle}>
              {t({
                bn: 'এই ব্রাউজারে শব্দসহ চালানো যায়নি, তাই এই ফাইলে শব্দ নেই — শব্দসহ করতে Chrome-এ আবার চেষ্টা করুন।',
                en: 'This browser could not play the video with sound, so this file has no audio — try again in Chrome to keep the sound.',
              })}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
