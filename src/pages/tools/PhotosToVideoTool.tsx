// Eduvelto — Photos to Video tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// 2–10 photos become a short video: each photo is drawn cover-fit on a
// canvas for 1–5 seconds while canvas.captureStream(30) + MediaRecorder
// records it. Recording takes real time (photos x seconds) and the
// progress line says so honestly. The output format is whatever the
// browser actually records — MP4 only where MediaRecorder reports
// 'video/mp4', otherwise WebM — and the label + extension match it.

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  computeTotalDuration, coverFitRect, photosVideoDimensions, pickVideoMimeType,
  videoExtension, videoFormatLabel, type PhotosToVideoResolution, type PhotosVideoMime,
} from '../../lib/tools/photosToVideo';
import { loadImageFromFile } from '../../lib/tools/imageCanvas';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { isMediaRecorderSupported } from '../../lib/tools/videoCommon';
import { ToolSection } from './eduToolUi';
import {
  errorStyle, gridStyle, inputStyle, isOverLimit, labelStyle, noteStyle,
  PrivacyNote, resultStyle,
} from './toolShared';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function PhotosToVideoTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [secondsPerPhoto, setSecondsPerPhoto] = useState('2');
  const [resolution, setResolution] = useState<PhotosToVideoResolution>('720p');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [result, setResult] = useState<{ bytes: number; mime: PhotosVideoMime; duration: number } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function clearResult(): void {
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setResult(null);
  }

  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const pasted = e.clipboardData?.files;
      if (!pasted || pasted.length === 0) return;
      e.preventDefault();
      handleFiles(pasted);
    }
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFiles(next: FileList | null): void {
    clearResult();
    setError(null);
    setProgress(null);
    if (!next || next.length === 0) {
      setFiles([]);
      return;
    }
    const list = Array.from(next);
    const bad = list.find((f) => f.size === 0 || !f.type.startsWith('image/'));
    if (bad) {
      setFiles([]);
      setError('not-image');
      return;
    }
    const big = list.find((f) => isOverLimit(f));
    if (big) {
      setFiles([]);
      setError('too-big');
      return;
    }
    if (list.length < 2 || list.length > 10) {
      setFiles([]);
      setError('count');
      return;
    }
    setFiles(list);
  }

  async function handleRecord(): Promise<void> {
    if (files.length === 0) return;
    if (!isMediaRecorderSupported() || typeof HTMLCanvasElement === 'undefined') {
      setError('no-recorder');
      return;
    }
    const seconds = parseLocalizedNumber(secondsPerPhoto);
    if (seconds === null || seconds < 1 || seconds > 5) {
      setError('bad-seconds');
      return;
    }
    setBusy(true);
    setError(null);
    clearResult();
    try {
      const total = computeTotalDuration(files.length, seconds);
      const dims = photosVideoDimensions(resolution);
      const mime = pickVideoMimeType((m) => MediaRecorder.isTypeSupported(m));
      if (mime === null) {
        setError('no-recorder');
        return;
      }
      const images = await Promise.all(files.map((f) => loadImageFromFile(f)));

      const canvas = document.createElement('canvas');
      canvas.width = dims.width;
      canvas.height = dims.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not get a 2d canvas context to draw these photos');
      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      const stopped = new Promise<void>((resolve, reject) => {
        recorder.onstop = () => resolve();
        recorder.onerror = () => reject(new Error('Recording failed in this browser'));
      });
      // Draw the first photo BEFORE recording starts, so the opening
      // frames are the photo and not a blank canvas (depth13).
      const first = coverFitRect(images[0].naturalWidth, images[0].naturalHeight, dims.width, dims.height);
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, dims.width, dims.height);
      ctx.drawImage(images[0], first.x, first.y, first.w, first.h);
      recorder.start();
      for (let i = 0; i < images.length; i += 1) {
        const img = images[i];
        const rect = coverFitRect(img.naturalWidth, img.naturalHeight, dims.width, dims.height);
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, dims.width, dims.height);
        ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h);
        setProgress(`${i + 1}/${images.length}`);
        await sleep(seconds * 1000);
      }
      if (recorder.state !== 'inactive') recorder.stop();
      await stopped;
      stream.getTracks().forEach((tr) => tr.stop());
      const blob = new Blob(chunks, { type: mime });
      if (blob.size === 0) throw new Error('Recording produced no video data');
      setResult({ bytes: blob.size, mime, duration: total });
      setResultUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'failed');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  const ext = result ? videoExtension(result.mime) : '.webm';

  return (
    <ToolSection
      id="photos-to-video-title"
      titleBn="ছবি থেকে ভিডিও"
      titleEn="Photos to Video"
      descBn="২–১০টি ছবি দিয়ে ছোট ভিডিও বানান — প্রতিটি ছবি ১–৫ সেকেন্ড করে দেখাবে। রেকর্ড হতে আসল সময় লাগে (ছবি × সেকেন্ড), তাই ধৈর্য ধরুন।"
      descEn="Make a short video from 2–10 photos — each photo shows for 1–5 seconds. Recording takes real time (photos × seconds), so please wait."
    >
      <div style={gridStyle}>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
          style={dragOver ? { outline: '2px dashed var(--teal)', outlineOffset: 4, borderRadius: 8 } : undefined}
        >
          <label style={labelStyle} htmlFor="photos-video-files">
            {t({ bn: 'ছবির ফাইল (২–১০টি)', en: 'Photo files (2–10)' })}
          </label>
          <input
            id="photos-video-files"
            ref={fileInputRef}
            style={inputStyle}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleFiles(e.target.files)}
          />
          <p style={noteStyle}>{t({ bn: 'ছবি টেনে এনে ছাড়তে বা পেস্টও (Ctrl+V) করতে পারেন।', en: 'You can also drag & drop photos here, or paste them (Ctrl+V).' })}</p>
        </div>
        <div>
          <label style={labelStyle} htmlFor="photos-video-seconds">
            {t({ bn: 'প্রতি ছবিতে সেকেন্ড (১–৫)', en: 'Seconds per photo (1–5)' })}
          </label>
          <input
            id="photos-video-seconds"
            style={inputStyle}
            type="text"
            inputMode="decimal"
            value={secondsPerPhoto}
            onChange={(e) => { setSecondsPerPhoto(e.target.value); clearResult(); }}
          />
        </div>
        <div>
          <label style={labelStyle} htmlFor="photos-video-resolution">
            {t({ bn: 'রেজোলিউশন', en: 'Resolution' })}
          </label>
          <select
            id="photos-video-resolution"
            style={inputStyle}
            value={resolution}
            onChange={(e) => { setResolution(e.target.value as PhotosToVideoResolution); clearResult(); }}
          >
            <option value="720p">720p (1280×720)</option>
            <option value="1080p">1080p (1920×1080)</option>
          </select>
        </div>
      </div>
      {files.length > 0 ? (
        <p style={noteStyle}>
          {t({ bn: 'বাছা হয়েছে: ', en: 'Selected: ' })}
          {files.length} {t({ bn: 'টি ছবি — ভিডিওর দৈর্ঘ্য হবে ', en: 'photo(s) — video length will be ' })}
          {(() => {
            try {
              return `${computeTotalDuration(files.length, parseLocalizedNumber(secondsPerPhoto) ?? Number.NaN)} ${t({ bn: 'সেকেন্ড', en: 'seconds' })}`;
            } catch {
              return '—';
            }
          })()}
        </p>
      ) : null}
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleRecord()} loading={busy} disabled={files.length === 0}>
          {t({ bn: 'ভিডিও বানান', en: 'Make video' })}
        </Button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          disabled={busy || (files.length === 0 && !resultUrl && !error)}
          onClick={() => {
            handleFiles(null);
            setSecondsPerPhoto('2'); setResolution('720p');
            if (fileInputRef.current) fileInputRef.current.value = '';
          }}>
          {t({ bn: 'মুছে আবার শুরু করুন', en: 'Clear / reset' })}
        </button>
      </div>
      {busy && progress ? (
        <p style={noteStyle} role="status">
          {t({ bn: 'রেকর্ড হচ্ছে… ছবি ', en: 'Recording… photo ' })}
          {progress}
        </p>
      ) : null}
      <PrivacyNote />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image'
            ? t({ bn: 'শুধু ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose image files only (JPG, PNG, WebP or similar).' })
            : error === 'too-big'
              ? t({ bn: 'একটি ফাইল ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'One file is over 10 MB — choose a smaller file.' })
              : error === 'count'
                ? t({ bn: '২ থেকে ১০টি ছবি বাছুন।', en: 'Choose 2 to 10 photos.' })
                : error === 'bad-seconds'
                  ? t({ bn: 'প্রতি ছবিতে ১ থেকে ৫ সেকেন্ড দিন।', en: 'Enter 1 to 5 seconds per photo.' })
                  : error === 'no-recorder'
                  ? t({ bn: 'এই ব্রাউজারে ভিডিও রেকর্ড করা যায় না — আধুনিক ব্রাউজার (Chrome/Firefox) ব্যবহার করুন।', en: 'This browser cannot record video — use a modern browser (Chrome/Firefox).' })
                  : t({ bn: 'ভিডিও বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the video — please try again.' })}
        </p>
      ) : null}
      {resultUrl && result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'ভিডিও তৈরি — ', en: 'Video ready — ' })}
              {t({ bn: 'ভিডিও (', en: 'Video (' })}
              {videoFormatLabel(result.mime)}
              {')'} · {result.duration} {t({ bn: 'সেকেন্ড', en: 'seconds' })} · {(result.bytes / 1024 / 1024).toFixed(2)} MB
            </strong>
          </p>
          <p style={{ margin: '0 0 6px', fontSize: 14, color: 'var(--muted)' }}>
            {result.mime === 'video/mp4'
              ? t({ bn: 'আপনার ব্রাউজার MP4 রেকর্ড সমর্থন করে, তাই ফাইলটি MP4।', en: 'Your browser supports MP4 recording, so the file is MP4.' })
              : t({ bn: 'আপনার ব্রাউজার MP4 রেকর্ড সমর্থন করে না, তাই ফাইলটি WebM — বেশিরভাগ প্লেয়ার ও সোশ্যাল মিডিয়ায় চলে।', en: 'Your browser does not support MP4 recording, so the file is WebM — it plays in most players and on social media.' })}
          </p>
          <video src={resultUrl} controls style={{ display: 'block', maxWidth: '100%', maxHeight: 320, marginTop: 8, borderRadius: 8 }} />
          <a ref={downloadRef} href={resultUrl} download={`photos-video${ext}`} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <div style={{ marginTop: 12 }}>
            <RewardedAdButton lang={lang} durationSeconds={30} onFreeDownload={() => downloadRef.current?.click()} />
          </div>
        </div>
      ) : null}
    </ToolSection>
  );
}
