// Eduvelto — Video to GIF tool UI (Media batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's
// PageShell (no own h1 / Breadcrumb). Engine: makeGif() in
// src/lib/tools/videoToGif.ts. Turn up to 15 seconds of a video
// into a looping animated GIF, with a choice of start, frame rate
// and width.
//
// HONEST LIMITS: a GIF holds at most 256 colours per frame and no
// sound, so colours shift a little (dithering helps) and the sound
// is dropped. Long or wide clips make a large file — width, frame
// rate and length are the three things that decide the size.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { makeGif, buildGifFilename, GIF_MAX_SECONDS } from '../../lib/tools/videoToGif';
import { assertVideoFile, formatBytes, formatSeconds, sanitizeOutputBase } from '../../lib/tools/videoCommon';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 15, boxSizing: 'border-box' };
const selectStyle: CSSProperties = { ...inputStyle, padding: '0 10px' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const previewStyle: CSSProperties = { display: 'block', maxWidth: '100%', marginTop: 12, borderRadius: 8, border: '1px solid var(--line)' };

interface GifResult {
  blob: Blob;
  url: string;
  name: string;
  frames: number;
  width: number;
  height: number;
  seconds: number;
  fps: number;
}

/** Read a video file's metadata with a throwaway <video> element. */
function probeVideo(file: Blob): Promise<{ duration: number; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.onloadedmetadata = () => {
      const out = { duration: video.duration, width: video.videoWidth, height: video.videoHeight };
      URL.revokeObjectURL(url);
      resolve(out);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode this video'));
    };
    video.src = url;
  });
}

export function VideoToGifTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [start, setStart] = useState('0');
  const [length, setLength] = useState('5');
  const [fps, setFps] = useState('10');
  const [width, setWidth] = useState('400');
  const [dither, setDither] = useState(true);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pickRef = useRef(0);
  const fileUrlRef = useRef<string | null>(null);
  const [outName, setOutName] = useState('');
  const [result, setResult] = useState<GifResult | null>(null);

  function invalidateResult(): void {
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
  }

  function clearResults(): void {
    setError(null);
    setProgress(null);
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
  }

  useEffect(() => () => {
    if (fileUrlRef.current) URL.revokeObjectURL(fileUrlRef.current);
  }, []);

  function handleFiles(files: FileList): void {
    const next = files[0] ?? null;
    const token = ++pickRef.current;
    clearResults();
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setFileUrl(null);
    setDuration(null);
    setStart('0');
    setLength('5');
    if (!next) {
      setFile(null);
      return;
    }
    try {
      assertVideoFile(next);
    } catch {
      setFile(null);
      setError(t({ bn: 'একটি ভিডিও ফাইল বাছুন (MP4, WebM বা এ জাতীয়)।', en: 'Choose a video file (MP4, WebM or similar).' }));
      return;
    }
    setFile(next);
    const previewUrl = URL.createObjectURL(next);
    fileUrlRef.current = previewUrl;
    setFileUrl(previewUrl);
    probeVideo(next)
      .then((meta) => {
        if (token !== pickRef.current) return;
        if (!Number.isFinite(meta.duration) || meta.duration <= 0) {
          setError(t({ bn: 'ভিডিওটির দৈর্ঘ্য পড়া যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not read this video’s length — it may be corrupt or unsupported.' }));
          return;
        }
        setDuration(meta.duration);
        setLength(String(Math.min(5, Math.round(meta.duration * 10) / 10)));
      })
      .catch(() => {
        if (token !== pickRef.current) return;
        setError(t({ bn: 'ভিডিওটি ডিকোড করা যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not decode this video — it may be corrupt or in an unsupported format.' }));
      });
  }

  async function handleRun(): Promise<void> {
    if (!file || busy) return;
    setBusy(true);
    clearResults();
    try {
      const made = await makeGif(
        file,
        {
          start: parseLocalizedNumber(start) ?? -1,
          length: parseLocalizedNumber(length) ?? 0,
          fps: Number(fps),
          width: Number(width),
          dither,
        },
        {},
        (done, total) => setProgress({ done, total }),
      );
      setProgress(null);
      setOutName(buildGifFilename(file.name));
      setResult({
        blob: made.blob,
        url: URL.createObjectURL(made.blob),
        name: buildGifFilename(file.name),
        frames: made.frames,
        width: made.width,
        height: made.height,
        seconds: made.seconds,
        fps: made.fps,
      });
    } catch (err) {
      setProgress(null);
      setError(
        err instanceof Error && /past the end/.test(err.message)
          ? t({ bn: 'শুরুর সময় ভিডিওর শেষের পরে — আগের সময় বাছুন।', en: 'The start is past the end of the video — pick an earlier start.' })
          : err instanceof Error && /Length must/.test(err.message)
            ? t({ bn: 'দৈর্ঘ্য ০-এর বেশি ও সর্বোচ্চ ১৫ সেকেন্ড হতে হবে।', en: 'Length must be over 0 and at most 15 seconds.' })
            : t({ bn: 'GIF বানানো যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not make the GIF — the file may be corrupt or unsupported.' }),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }} onPaste={(e) => { if (e.clipboardData.files.length > 0) handleFiles(e.clipboardData.files); }}>
      <ToolHero
        titleBn="ভিডিও থেকে GIF"
        titleEn="Video to GIF"
        descBn="ভিডিওর ১৫ সেকেন্ড পর্যন্ত অংশ লুপ করা অ্যানিমেটেড GIF বানান — শুরু, দৈর্ঘ্য, ফ্রেম রেট আর প্রস্থ আপনার পছন্দমতো।"
        descEn="Turn up to 15 seconds of a video into a looping animated GIF, with your choice of start, frame rate and width."
      />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={() => {
          pickRef.current += 1;
          if (fileUrl) URL.revokeObjectURL(fileUrl);
          fileUrlRef.current = null;
          setFile(null);
          setFileUrl(null);
          setDuration(null);
          clearResults();
        }}
        onRun={() => void handleRun()}
        runDisabled={file === null}
        busy={busy}
        runLabelBn="GIF বানিয়ে ডাউনলোড করুন"
        runLabelEn="Make the GIF and download it"
        busyLabelBn="GIF বানানো হচ্ছে…"
        busyLabelEn="Making the GIF…"
        noteBn="GIF-এ শব্দ থাকে না, আর প্রতি ফ্রেমে সর্বোচ্চ ২৫৬টি রং থাকে।"
        noteEn="A GIF holds no sound and at most 256 colours per frame."
        dropZone={
          <PdfBatchDropZone
            inputId="video-gif-file"
            labelBn="ভিডিও ফাইল এখানে ছাড়ুন"
            labelEn="Drop your video here"
            hintBn="MP4 আর WebM প্রায় সব জায়গায় চলে।"
            hintEn="MP4 and WebM work almost everywhere."
            accept="video/*,.mp4,.webm,.mov"
            typeChip="VIDEO"
            onFiles={handleFiles}
            below={
              file ? (
                <div>
                  <p style={noteStyle}>
                    {file.name} · {formatBytes(file.size)}
                    {duration !== null ? ` · ${t({ bn: 'দৈর্ঘ্য: ', en: 'Length: ' })}${formatSeconds(duration)}` : ''}
                  </p>
                  {fileUrl ? <video src={fileUrl} controls style={previewStyle} /> : null}
                </div>
              ) : null
            }
          />
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <label style={optionLabelStyle} htmlFor="video-gif-start">
              {t({ bn: 'শুরু (সেকেন্ড)', en: 'Start (seconds)' })}
            </label>
            <input
              id="video-gif-start"
              style={inputStyle}
              type="text"
              min="0"
              step="0.1"
              inputMode="decimal"
              value={start}
              disabled={duration === null}
              onChange={(e) => { setStart(e.target.value); invalidateResult(); }}
            />
            <label style={optionLabelStyle} htmlFor="video-gif-length">
              {t({ bn: `দৈর্ঘ্য (সেকেন্ড, সর্বোচ্চ ${GIF_MAX_SECONDS})`, en: `Length (seconds, up to ${GIF_MAX_SECONDS})` })}
            </label>
            <input
              id="video-gif-length"
              style={inputStyle}
              type="text"
              min="0.5"
              max={GIF_MAX_SECONDS}
              step="0.5"
              inputMode="decimal"
              value={length}
              disabled={duration === null}
              onChange={(e) => { setLength(e.target.value); invalidateResult(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'শুরু সেকেন্ডে লিখুন। দৈর্ঘ্য সর্বোচ্চ ১৫ সেকেন্ড — লম্বা ক্লিপে ফাইল অনেক বড় হয়, আর ব্রাউজারের ট্যাবের মেমোরি ফুরিয়ে যেতে পারে।',
                en: 'Write the start in seconds. The length can be up to 15 seconds — longer clips make a much larger file and can run the tab out of memory.',
              })}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={optionLabelStyle} htmlFor="video-gif-fps">
                  {t({ bn: 'ফ্রেম প্রতি সেকেন্ডে', en: 'Frames per second' })}
                </label>
                <select
                  id="video-gif-fps"
                  style={selectStyle}
                  value={fps}
                  disabled={duration === null}
                  onChange={(e) => { setFps(e.target.value); invalidateResult(); }}
                >
                  <option value="5">5 fps</option>
                  <option value="10">10 fps</option>
                  <option value="15">15 fps</option>
                </select>
              </div>
              <div>
                <label style={optionLabelStyle} htmlFor="video-gif-width">
                  {t({ bn: 'প্রস্থ (পিক্সেল)', en: 'Width (pixels)' })}
                </label>
                <select
                  id="video-gif-width"
                  style={selectStyle}
                  value={width}
                  disabled={duration === null}
                  onChange={(e) => { setWidth(e.target.value); invalidateResult(); }}
                >
                  <option value="240">240 px</option>
                  <option value="320">320 px</option>
                  <option value="400">400 px</option>
                  <option value="480">480 px</option>
                  <option value="640">640 px</option>
                </select>
              </div>
            </div>
            <p style={noteStyle}>
              {t({
                bn: '১০ fps আর ৪০০ px প্রস্থ — মসৃণতা আর সাইজের ভালো ভারসাম্য। প্রস্থ অর্ধেক করলে ফাইল প্রায় চার গুণ ছোট হয়।',
                en: '10 fps at 400 px wide is a good balance of smoothness and size. Halving the width makes the file roughly four times smaller.',
              })}
            </p>
            <p style={noteStyle}>
              {t({
                bn: `আনুমানিক ফ্রেম: ${Math.min(225, Math.max(0, Math.ceil((parseLocalizedNumber(length) ?? 0) * Number(fps))))}টি — ফ্রেম বেশি হলে ফাইল বড় হয়।`,
                en: `About ${Math.min(225, Math.max(0, Math.ceil((parseLocalizedNumber(length) ?? 0) * Number(fps))))} frames — more frames make a larger file.`,
              })}
            </p>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '12px 0 4px', cursor: 'pointer' }}>
              <input
                id="video-gif-dither"
                type="checkbox"
                checked={dither}
                onChange={() => { setDither(!dither); invalidateResult(); }}
                style={{ marginTop: 4 }}
              />
              <span>
                {t({
                  bn: 'ডিদারিং (গ্রেডিয়েন্ট মসৃণ দেখায়, ফাইল একটু বড় হয়)',
                  en: 'Dithering (gradients look smooth, file slightly larger)',
                })}
              </span>
            </label>
            <p style={noteStyle}>
              {t({
                bn: 'প্রতিটি ফ্রেম একটি নির্দিষ্ট ২৫২ রঙের প্যালেটে মাপা হয়। ডিদারিং পাশের রংগুলো সূক্ষ্ম প্যাটার্নে মিশিয়ে দেয়, যাতে গ্রেডিয়েন্ট ডোরাকাটা না দেখিয়ে মসৃণ দেখায়।',
                en: 'Each frame is mapped onto a fixed palette of 252 colours. Dithering mixes neighbouring colours in a fine pattern so gradients look smooth instead of banded.',
              })}
            </p>
          </fieldset>
        }
      >
        {progress ? (
          <p style={noteStyle} role="status">
            {t({ bn: `ফ্রেম ধরা হচ্ছে: ${progress.done}/${progress.total}`, en: `Capturing frames: ${progress.done}/${progress.total}` })}
          </p>
        ) : null}
        {error ? (
          <p style={errorStyle} role="alert">
            {error}
          </p>
        ) : null}
        {result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>
              {t({
                bn: `GIF তৈরি হয়েছে — ${result.frames}টি ফ্রেম, ${result.width}×${result.height} px, সাইজ ${formatBytes(result.blob.size)}। প্রিভিউতে লুপ করে চলছে।`,
                en: `GIF created — ${result.frames} frames, ${result.width}×${result.height} px, size ${formatBytes(result.blob.size)}. The preview plays on loop.`,
              })}
            </p>
            <img src={result.url} alt={t({ bn: 'তৈরি GIF-এর প্রিভিউ', en: 'Preview of the created GIF' })} style={previewStyle} />
            <Tiles
              items={[
                { labelBn: 'ফ্রেম', labelEn: 'Frames', value: String(result.frames) },
                { labelBn: 'সাইজ', labelEn: 'Size', value: `${result.width}×${result.height}` },
                { labelBn: 'দৈর্ঘ্য', labelEn: 'Length', value: formatSeconds(result.seconds) },
                { labelBn: 'ফ্রেম রেট', labelEn: 'Frame rate', value: `${result.fps} fps` },
              ]}
            />
            <label style={optionLabelStyle} htmlFor="video-gif-out-name">{t({ bn: 'আউটপুট ফাইলের নাম', en: 'Output file name' })}</label>
            <input id="video-gif-out-name" style={inputStyle} type="text" value={outName} onChange={(e) => setOutName(e.target.value)} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(`${sanitizeOutputBase(outName, 'video')}.gif`, result.blob)} />
            </div>
            <p style={noteStyle}>
              {t({
                bn: 'GIF অনেক বড় হলে প্রস্থ, ফ্রেম রেট বা দৈর্ঘ্য কমিয়ে আবার চেষ্টা করুন। GIF-এ শব্দ থাকে না।',
                en: 'If the GIF is too large, lower the width, the frame rate or the length and try again. The GIF format cannot hold sound.',
              })}
            </p>
          </div>
        ) : null}
      </PdfBatchLayout>
      {/* Below-the-fold sections (how-to, about, FAQ) live in toolsMeta
        + the shared shell now, not in this component (6 Dec 2026
        content alignment). */}
    </section>
  );
}
