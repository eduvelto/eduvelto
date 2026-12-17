// Eduvelto — Video to JPG tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Upload a video, pick N evenly spaced frames (1–10) or custom times in
// seconds, then extract each frame via <video> seek -> canvas -> JPG.

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { computeEvenTimestamps, frameFilename, parseTimestamps } from '../../lib/tools/videoToJpg';
import { assertVideoFile, formatSeconds } from '../../lib/tools/videoCommon';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { ToolSection } from './eduToolUi';
import {
  errorStyle, gridStyle, inputStyle, labelStyle, noteStyle,
  PrivacyNote, resultStyle,
} from './toolShared';

interface FrameResult {
  url: string;
  filename: string;
  time: number;
}

const VIDEO_LIMIT_MB = 200;

function seekVideo(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve, reject) => {
    let done = false;
    const finish = (fn: () => void) => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
      fn();
    };
    const onSeeked = () => finish(resolve);
    const onError = () => finish(() => reject(new Error('Could not seek to that time in the video')));
    // A seek that never fires 'seeked' must fail honestly instead of
    // hanging the tool on a spinner forever (e.g. if the video element
    // is replaced mid-extraction).
    const timer = window.setTimeout(
      () => finish(() => reject(new Error('Seeking timed out — try a shorter video or reload the file'))),
      15000,
    );
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onError);
    video.currentTime = time;
  });
}

export function VideoToJpgTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [mode, setMode] = useState<'even' | 'custom'>('even');
  const [frameCount, setFrameCount] = useState('3');
  const [customTimes, setCustomTimes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [frames, setFrames] = useState<FrameResult[]>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameAnchors = useRef<Array<HTMLAnchorElement | null>>([]);
  // Memoise the preview URL: calling URL.createObjectURL(file) inline in
  // the render made EVERY re-render mint a new blob URL, which reset the
  // <video> src mid-extraction and aborted the in-flight seek — the tool
  // then hung on its spinner forever (verified live 5 Dec 2026: currentTime
  // stuck at 0.00, seeking false, busy true for 60s+).
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const framesRef = useRef<FrameResult[]>([]);

  /** Any setting change invalidates extracted frames (depth13), and
   *  their object URLs are revoked instead of leaked. */
  function clearFrames(): void {
    for (const f of framesRef.current) URL.revokeObjectURL(f.url);
    framesRef.current = [];
    setFrames([]);
  }

  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const pasted = e.clipboardData?.files?.[0];
      if (!pasted) return;
      e.preventDefault();
      handleFile(pasted);
    }
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => {
    for (const f of framesRef.current) URL.revokeObjectURL(f.url);
  }, []);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  function handleFile(next: File | null): void {
    clearFrames();
    setDuration(null);
    setError(null);
    if (!next) {
      setFile(null);
      return;
    }
    // assertVideoFile also accepts an empty MIME type when the name
    // ends in a known video extension (Android downloads).
    try {
      assertVideoFile(next);
    } catch (e) {
      setFile(null);
      setError(e instanceof Error && /too large/.test(e.message) ? 'too-big' : 'not-video');
      return;
    }
    setFile(next);
  }

  function handleClear(): void {
    handleFile(null);
    setMode('even'); setFrameCount('3'); setCustomTimes('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleExtract(): Promise<void> {
    if (!file || duration === null || !videoRef.current) return;
    setBusy(true);
    setError(null);
    clearFrames();
    try {
      const count = parseLocalizedNumber(frameCount);
      const times =
        mode === 'even'
          ? computeEvenTimestamps(duration, count ?? Number.NaN)
          : parseTimestamps(customTimes, duration);
      const video = videoRef.current;
      const out: FrameResult[] = [];
      for (let i = 0; i < times.length; i += 1) {
        await seekVideo(video, times[i]);
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not get a 2d canvas context to draw this frame');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Could not encode this frame as JPG'))),
            'image/jpeg',
            0.92,
          );
        });
        out.push({ url: URL.createObjectURL(blob), filename: frameFilename(file.name, i, times[i]), time: times[i] });
      }
      framesRef.current = out;
      setFrames(out);
    } catch (e) {
      // Specific, localised reasons instead of one generic failure:
      // the engine messages are English, so map the known cases.
      const msg = e instanceof Error ? e.message : '';
      setError(
        /past the end/.test(msg) ? 'past-end'
        : /Frame count/.test(msg) ? 'bad-count'
        : /at least one time|Empty time|not a number|before the start|At most/.test(msg) ? 'bad-times'
        : 'failed',
      );
    } finally {
      setBusy(false);
    }
  }

  function downloadAllFrames(): void {
    // Click all frame anchors synchronously inside this user-gesture handler:
    // a setTimeout stagger loses the gesture, and browsers then block the
    // downloads as non-gesture "automatic downloads" (verified live 5 Dec 2026
    // — the staggered version downloaded zero frames in headless Chrome).
    frames.forEach((_, i) => {
      frameAnchors.current[i]?.click();
    });
  }

  return (
    <ToolSection
      id="video-to-jpg-title"
      titleBn="ভিডিও থেকে JPG"
      titleEn="Video to JPG"
      descBn="ভিডিও থেকে ছবি (ফ্রেম) বের করুন — সমান বিরতিতে কয়েকটি ফ্রেম, অথবা নিজের দেওয়া সময়ের ফ্রেম।"
      descEn="Extract still frames (JPG) from a video — evenly spaced frames, or frames at times you choose."
    >
      <div style={gridStyle}>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files?.[0] ?? null); }}
          style={dragOver ? { outline: '2px dashed var(--teal)', outlineOffset: 4, borderRadius: 8 } : undefined}
        >
          <label style={labelStyle} htmlFor="vid-jpg-file">
            {t({ bn: 'ভিডিও ফাইল (MP4, WebM)', en: 'Video file (MP4, WebM)' })}
          </label>
          <input
            id="vid-jpg-file"
            ref={fileInputRef}
            style={inputStyle}
            type="file"
            accept="video/*"
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
          />
          <p style={noteStyle}>{t({ bn: 'ভিডিও টেনে এনে ছাড়তে বা পেস্টও (Ctrl+V) করতে পারেন।', en: 'You can also drag & drop a video here, or paste one (Ctrl+V).' })}</p>
        </div>
        <div>
          <label style={labelStyle} htmlFor="vid-jpg-mode">
            {t({ bn: 'ফ্রেম বাছাই', en: 'Frame selection' })}
          </label>
          <select
            id="vid-jpg-mode"
            style={inputStyle}
            value={mode}
            onChange={(e) => { setMode(e.target.value as 'even' | 'custom'); clearFrames(); }}
          >
            <option value="even">{t({ bn: 'সমান বিরতিতে', en: 'Evenly spaced' })}</option>
            <option value="custom">{t({ bn: 'নিজের সময় (সেকেন্ড)', en: 'Custom times (seconds)' })}</option>
          </select>
        </div>
        {mode === 'even' ? (
          <div>
            <label style={labelStyle} htmlFor="vid-jpg-count">
              {t({ bn: 'ফ্রেমের সংখ্যা (১–১০)', en: 'Number of frames (1–10)' })}
            </label>
            <input
              id="vid-jpg-count"
              style={inputStyle}
              type="text"
              inputMode="numeric"
              value={frameCount}
              onChange={(e) => { setFrameCount(e.target.value); clearFrames(); }}
            />
          </div>
        ) : (
          <div>
            <label style={labelStyle} htmlFor="vid-jpg-times">
              {t({ bn: 'সময় (সেকেন্ড, কমা দিয়ে)', en: 'Times (seconds, comma-separated)' })}
            </label>
            <input
              id="vid-jpg-times"
              style={inputStyle}
              type="text"
              inputMode="decimal"
              value={customTimes}
              onChange={(e) => { setCustomTimes(e.target.value); clearFrames(); }}
              placeholder="1, 2.5, 10"
            />
          </div>
        )}
      </div>
      {file ? (
        <video
          ref={videoRef}
          src={previewUrl ?? undefined}
          style={{ display: 'block', maxWidth: '100%', maxHeight: 240, marginTop: 12, borderRadius: 8 }}
          preload="metadata"
          muted
          playsInline
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            // Recorded WebM often reports Infinity duration; frames
            // cannot be timed from it, so say so instead of showing
            // "Infinity seconds" and failing generically.
            if (!Number.isFinite(d) || d <= 0) { setDuration(null); setError('no-duration'); }
            else setDuration(d);
          }}
          onError={() => setError('unreadable')}
        />
      ) : null}
      {duration !== null ? (
        <p style={noteStyle}>
          {t({ bn: 'ভিডিওর দৈর্ঘ্য: ', en: 'Video length: ' })}
          {formatSeconds(duration)} ({duration.toFixed(1)} {t({ bn: 'সেকেন্ড', en: 'seconds' })})
        </p>
      ) : null}
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleExtract()} loading={busy} disabled={!file || duration === null}>
          {t({ bn: 'ফ্রেম বের করুন', en: 'Extract frames' })}
        </Button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} onClick={handleClear} disabled={busy || (!file && frames.length === 0 && !error)}>
          {t({ bn: 'মুছে আবার শুরু করুন', en: 'Clear / reset' })}
        </button>
      </div>
      <PrivacyNote limitMb={VIDEO_LIMIT_MB} />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-video'
            ? t({ bn: 'একটি ভিডিও ফাইল বাছুন (MP4, WebM বা এ জাতীয়)।', en: 'Choose a video file (MP4, WebM or similar).' })
            : error === 'too-big'
              ? t({ bn: `ভিডিওটি ${VIDEO_LIMIT_MB} MB-এর বেশি — ছোট ফাইল বাছুন।`, en: `The video is over ${VIDEO_LIMIT_MB} MB — choose a smaller file.` })
              : error === 'unreadable'
                ? t({ bn: 'ভিডিওটি পড়া যায়নি — ফাইলটি নষ্ট বা অসমর্থিত হতে পারে।', en: 'The video could not be read — it may be corrupt or unsupported.' })
                : error === 'no-duration'
                  ? t({ bn: 'এই ভিডিওর দৈর্ঘ্য পড়া যায়নি (কিছু রেকর্ড করা WebM ফাইলে এমন হয়) — অন্য ফাইল দিয়ে চেষ্টা করুন।', en: 'This video does not report its length (some recorded WebM files do this) — try another file.' })
                  : error === 'past-end'
                    ? t({ bn: 'একটি সময় ভিডিওর শেষের পরে — ভিডিওর দৈর্ঘ্যের চেয়ে ছোট সময় দিন।', en: 'One time is past the end of the video — use a smaller time.' })
                    : error === 'bad-count'
                      ? t({ bn: 'ফ্রেমের সংখ্যা ১ থেকে ১০-এর মধ্যে পূর্ণসংখ্যা দিন।', en: 'Enter a whole number of frames from 1 to 10.' })
                      : error === 'bad-times'
                        ? t({ bn: 'সময়গুলো সেকেন্ডে কমা দিয়ে লিখুন, যেমন 1, 2.5, 10 — সর্বোচ্চ ১০টি।', en: 'Write the times in seconds, comma-separated, like 1, 2.5, 10 — at most 10.' })
                        : t({ bn: 'ফ্রেম বের করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not extract frames — please try again.' })}
        </p>
      ) : null}
      {frames.length > 0 ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'ফ্রেম তৈরি: ', en: 'Frames ready: ' })}
              {frames.length} {t({ bn: 'টি JPG ছবি', en: 'JPG image(s)' })}
            </strong>
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {frames.map((frame) => (
              <figure key={frame.filename} style={{ margin: 0, width: 140 }}>
                <img src={frame.url} alt={frame.filename} style={{ width: '100%', borderRadius: 8, border: '1px solid var(--line)' }} />
                <figcaption style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                  {frame.time.toFixed(2)} {t({ bn: 'সেকেন্ড', en: 's' })}
                </figcaption>
              </figure>
            ))}
          </div>
          {frames.map((frame, i) => (
            <a
              key={frame.filename}
              ref={(el) => {
                frameAnchors.current[i] = el;
              }}
              href={frame.url}
              download={frame.filename}
              style={{ display: 'none' }}
              aria-hidden="true"
              tabIndex={-1}
            />
          ))}
          <div style={{ marginTop: 12 }}>
            <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={downloadAllFrames} />
          </div>
        </div>
      ) : null}
    </ToolSection>
  );
}
