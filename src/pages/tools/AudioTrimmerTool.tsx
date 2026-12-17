// Eduvelto — Audio Trimmer tool UI (Media batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's
// PageShell (no own h1 / Breadcrumb). Engine: trimAudioToWav() in
// src/lib/tools/audioTrimmer.ts. Cut a section out of an audio file
// by start and end time, with optional fade in and fade out, and
// save the clip as WAV.
// The cut is accurate to a single sample. There is no draggable
// waveform — the times are typed.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { parseTimeInput, decodeAudioFile } from '../../lib/tools/audioCommon';
import { trimAudioToWav, buildTrimmedWavFilename } from '../../lib/tools/audioTrimmer';
import { assertAudioFile, formatBytes, formatSeconds, sanitizeOutputBase } from '../../lib/tools/videoCommon';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 15, boxSizing: 'border-box' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const audioStyle: CSSProperties = { display: 'block', width: '100%', marginTop: 12 };

interface TrimResult {
  blob: Blob;
  name: string;
  clipSeconds: number;
  originalSeconds: number;
  sampleRate: number;
  numberOfChannels: number;
}

export function AudioTrimmerTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [start, setStart] = useState('0');
  const [end, setEnd] = useState('');
  const [fadeIn, setFadeIn] = useState('0');
  const [fadeOut, setFadeOut] = useState('0');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pickRef = useRef(0);
  const fileUrlRef = useRef<string | null>(null);
  const [outName, setOutName] = useState('');
  const [result, setResult] = useState<TrimResult | null>(null);

  function clearResults(): void {
    setError(null);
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
    setEnd('');
    if (!next) {
      setFile(null);
      return;
    }
    try {
      assertAudioFile(next);
    } catch {
      setFile(null);
      setError(t({ bn: 'একটি অডিও ফাইল বাছুন (MP3, M4A, WAV বা এ জাতীয়)।', en: 'Choose an audio file (MP3, M4A, WAV or similar).' }));
      return;
    }
    setFile(next);
    const previewUrl = URL.createObjectURL(next);
    fileUrlRef.current = previewUrl;
    setFileUrl(previewUrl);
    // Read the real length so the note under the result can show it.
    decodeAudioFile(next)
      .then((decoded) => {
        if (token !== pickRef.current) return;
        setDuration(decoded.duration);
        setEnd(String(Math.min(10, Math.round(decoded.duration * 10) / 10)));
      })
      .catch(() => {
        if (token !== pickRef.current) return;
        setError(t({ bn: 'অডিওটি ডিকোড করা যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not decode this audio — it may be corrupt or in an unsupported format.' }));
      });
  }

  async function handleRun(): Promise<void> {
    if (!file || busy) return;
    setBusy(true);
    clearResults();
    try {
      const startSeconds = parseTimeInput(start);
      const endSeconds = end.trim().length === 0 ? duration ?? 0 : parseTimeInput(end);
      const trimmed = await trimAudioToWav(file, {
        start: startSeconds,
        end: endSeconds,
        fadeIn: Math.min(30, Math.max(0, parseLocalizedNumber(fadeIn) ?? 0)),
        fadeOut: Math.min(30, Math.max(0, parseLocalizedNumber(fadeOut) ?? 0)),
      });
      setOutName(buildTrimmedWavFilename(file.name));
      setResult({
        blob: trimmed.blob,
        name: buildTrimmedWavFilename(file.name),
        clipSeconds: trimmed.clipSeconds,
        originalSeconds: trimmed.originalSeconds,
        sampleRate: trimmed.sampleRate,
        numberOfChannels: trimmed.numberOfChannels,
      });
    } catch (err) {
      setError(
        err instanceof Error && /must be before end/.test(err.message)
          ? t({ bn: 'শুরুর সময় শেষের সময়ের আগে হতে হবে।', en: 'The start must be before the end.' })
          : err instanceof Error && /Cannot read the time|Type a time/.test(err.message)
            ? t({ bn: 'সময় পড়া যায়নি — সেকেন্ডে (75.5) বা মিনিট:সেকেন্ডে (1:15.5) লিখুন।', en: 'Could not read that time — write seconds (75.5) or minutes:seconds (1:15.5).' })
            : t({ bn: 'অডিওটি কাটা যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not trim this audio — it may be corrupt or unsupported.' }),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }} onPaste={(e) => { if (e.clipboardData.files.length > 0) handleFiles(e.clipboardData.files); }}>
      <ToolHero
        titleBn="অডিও ট্রিমার"
        titleEn="Audio Trimmer"
        descBn="অডিও ফাইলের একটি অংশ শুরু ও শেষের সময় দিয়ে কেটে নিন — চাইলে শুরুতে ও শেষে ফেইড দিন, ফলাফল WAV ফাইল হিসেবে নামবে।"
        descEn="Cut a section out of an audio file by start and end time, with optional fade in and fade out, and save it as WAV."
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
        runLabelBn="অডিও কেটে WAV ডাউনলোড করুন"
        runLabelEn="Trim the audio and download the WAV"
        busyLabelBn="কাটা হচ্ছে…"
        busyLabelEn="Trimming…"
        noteBn=""
        noteEn="The WAV result is uncompressed — about 10 MB per minute of stereo at 44,100 Hz."
        dropZone={
          <PdfBatchDropZone
            inputId="audio-trim-file"
            labelBn="অডিও ফাইল এখানে ছাড়ুন"
            labelEn="Drop your audio file here"
            hintBn="যেকোনো ফরম্যাট, যা আপনার ব্রাউজার চালাতে পারে — MP3, M4A, WAV, Ogg, FLAC।"
            hintEn="Any format your browser can play — MP3, M4A, WAV, Ogg, FLAC."
            accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac"
            typeChip="AUDIO"
            onFiles={handleFiles}
            below={
              file ? (
                <div>
                  <p style={noteStyle}>
                    {file.name} · {formatBytes(file.size)}
                    {duration !== null ? ` · ${t({ bn: 'দৈর্ঘ্য: ', en: 'Length: ' })}${formatSeconds(duration)}` : ''}
                  </p>
                  {fileUrl ? <audio src={fileUrl} controls style={audioStyle} /> : null}
                </div>
              ) : null
            }
          />
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <label style={optionLabelStyle} htmlFor="audio-trim-start">
              {t({ bn: 'শুরু (সেকেন্ড, অথবা মিনিট:সেকেন্ড)', en: 'Start (seconds, or minutes:seconds)' })}
            </label>
            <input
              id="audio-trim-start"
              style={inputStyle}
              type="text"
              inputMode="decimal"
              placeholder="0:12"
              value={start}
              disabled={duration === null}
              onChange={(e) => { setStart(e.target.value); setResult(null); }}
            />
            <label style={optionLabelStyle} htmlFor="audio-trim-end">
              {t({ bn: 'শেষ (খালি রাখলে শেষ পর্যন্ত)', en: 'End (leave empty to keep everything after the start)' })}
            </label>
            <input
              id="audio-trim-end"
              style={inputStyle}
              type="text"
              inputMode="decimal"
              placeholder="0:42"
              value={end}
              disabled={duration === null}
              onChange={(e) => { setEnd(e.target.value); setResult(null); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'সময় সেকেন্ডে লিখুন (75.5) অথবা মিনিট:সেকেন্ডে (1:15.5)। ফলাফলের নিচের নোটে মূল ফাইলের দৈর্ঘ্য দেখানো হয়, যাতে সংখ্যাগুলো মিলিয়ে নিতে পারেন।',
                en: 'Write times in seconds (75.5) or as minutes:seconds (1:15.5). The note under the result shows the length of the original so you can check your numbers.',
              })}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={optionLabelStyle} htmlFor="audio-trim-fade-in">
                  {t({ bn: 'ফেইড ইন (সেকেন্ড)', en: 'Fade in (seconds)' })}
                </label>
                <input
                  id="audio-trim-fade-in"
                  style={inputStyle}
                  type="number"
                  min="0"
                  max="30"
                  step="0.05"
                  inputMode="decimal"
                  value={fadeIn}
                  disabled={duration === null}
                  onChange={(e) => { setFadeIn(e.target.value); setResult(null); }}
                />
              </div>
              <div>
                <label style={optionLabelStyle} htmlFor="audio-trim-fade-out">
                  {t({ bn: 'ফেইড আউট (সেকেন্ড)', en: 'Fade out (seconds)' })}
                </label>
                <input
                  id="audio-trim-fade-out"
                  style={inputStyle}
                  type="number"
                  min="0"
                  max="30"
                  step="0.05"
                  inputMode="decimal"
                  value={fadeOut}
                  disabled={duration === null}
                  onChange={(e) => { setFadeOut(e.target.value); setResult(null); }}
                />
              </div>
            </div>
            <p style={noteStyle}>
              {t({
                bn: 'ফেইড ক্লিপের ধারে ভলিউম ধীরে ধীরে বাড়ায় বা কমায় — মাত্র ০.০৫ সেকেন্ডের ফেইডও মাঝখানে কাটা শব্দের ক্লিক সরিয়ে দেয়।',
                en: 'A fade raises or lowers the volume smoothly at the edges of the clip. Even a short fade of 0.05 seconds removes the click you can hear when sound is cut mid-wave.',
              })}
            </p>
          </fieldset>
        }
      >
        {error ? (
          <p style={errorStyle} role="alert">
            {error}
          </p>
        ) : null}
        {result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>
              {t({
                bn: `কাটা অংশের দৈর্ঘ্য ${formatSeconds(result.clipSeconds)} — মূল ফাইল ছিল ${formatSeconds(result.originalSeconds)}।`,
                en: `Trimmed clip length ${formatSeconds(result.clipSeconds)} — the original file was ${formatSeconds(result.originalSeconds)}.`,
              })}
            </p>
            <Tiles
              items={[
                { labelBn: 'কাটা অংশ', labelEn: 'Trimmed clip', value: formatSeconds(result.clipSeconds) },
                { labelBn: 'মূল ফাইল', labelEn: 'Original', value: formatSeconds(result.originalSeconds) },
                { labelBn: 'ধরন', labelEn: 'Format', value: 'WAV' },
                { labelBn: 'চ্যানেল', labelEn: 'Channels', value: String(result.numberOfChannels) },
                { labelBn: 'আকার', labelEn: 'Size', value: `${file ? formatBytes(file.size) : ''} → ${formatBytes(result.blob.size)}` },
              ]}
            />
            <label style={optionLabelStyle} htmlFor="audio-trim-out-name">{t({ bn: 'আউটপুট ফাইলের নাম', en: 'Output file name' })}</label>
            <input id="audio-trim-out-name" style={inputStyle} type="text" value={outName} onChange={(e) => setOutName(e.target.value)} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(`${sanitizeOutputBase(outName, 'audio')}.wav`, result.blob)} />
            </div>
            <p style={noteStyle}>
              {t({
                bn: 'ঠিক হয়নি? সময় বদলে আবার চাপুন।',
                en: 'Not quite right? Change the times and press it again.',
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
