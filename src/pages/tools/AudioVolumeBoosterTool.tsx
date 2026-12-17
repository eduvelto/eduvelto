// Eduvelto — Audio Volume Booster tool UI (Media batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's
// PageShell (no own h1 / Breadcrumb). Engine: boostAudioToWav() in
// src/lib/tools/audioVolumeBooster.ts. Raise or lower the volume
// of an audio file by up to 12 dB, or normalise it, with a limiter
// so peaks stay under the ceiling.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { decodeAudioFile } from '../../lib/tools/audioCommon';
import {
  boostAudioToWav,
  buildBoostedWavFilename,
  type VolumeResult,
} from '../../lib/tools/audioVolumeBooster';
import { assertAudioFile, formatBytes, formatSeconds, sanitizeOutputBase } from '../../lib/tools/videoCommon';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 15, boxSizing: 'border-box' };
const rangeStyle: CSSProperties = { ...inputStyle, padding: '10px 12px' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const audioStyle: CSSProperties = { display: 'block', width: '100%', marginTop: 12 };

/** A dBFS peak as text; silence shows as -∞. */
export function formatDbfs(db: number): string {
  if (db === Number.NEGATIVE_INFINITY) return '-∞ dBFS';
  return `${db.toFixed(1)} dBFS`;
}

interface BoostResult extends VolumeResult {
  name: string;
  wasNormalize: boolean;
}

export function AudioVolumeBoosterTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [db, setDb] = useState('6');
  const [normalize, setNormalize] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pickRef = useRef(0);
  const fileUrlRef = useRef<string | null>(null);
  const [outName, setOutName] = useState('');
  const [result, setResult] = useState<BoostResult | null>(null);

  const dbNum = parseLocalizedNumber(db) ?? Number.NaN;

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
    decodeAudioFile(next)
      .then((decoded) => { if (token === pickRef.current) setDuration(decoded.duration); })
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
      const boosted = await boostAudioToWav(file, { db: dbNum, normalize });
      setOutName(buildBoostedWavFilename(file.name));
      setResult({ ...boosted, name: buildBoostedWavFilename(file.name), wasNormalize: normalize });
    } catch (err) {
      setError(t({ bn: 'ভলিউম বদলানো যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not change the volume — the file may be corrupt or unsupported.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }} onPaste={(e) => { if (e.clipboardData.files.length > 0) handleFiles(e.clipboardData.files); }}>
      <ToolHero
        titleBn="অডিও ভলিউম বুস্টার"
        titleEn="Audio Volume Booster"
        descBn="অডিওর ভলিউম ১২ dB পর্যন্ত বাড়ান বা কমান, অথবা নরমালাইজ করুন — লিমিটার পিকগুলো সীমার নিচে রাখে, WAV ফাইল হিসেবে নামবে।"
        descEn="Raise or lower the volume of an audio file by up to 12 dB, or normalise it, with a limiter that keeps peaks under the ceiling."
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
        runDisabled={file === null || (!normalize && (!Number.isFinite(dbNum) || dbNum < -12 || dbNum > 12))}
        busy={busy}
        runLabelBn="ভলিউম বদলে WAV ডাউনলোড করুন"
        runLabelEn="Change the volume and download the WAV"
        busyLabelBn="ভলিউম বদলানো হচ্ছে…"
        busyLabelEn="Changing the volume…"
        noteBn=""
        noteEn="The WAV result is uncompressed — about 10 MB per minute of stereo at 44,100 Hz."
        dropZone={
          <PdfBatchDropZone
            inputId="audio-volume-file"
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
            <label style={optionLabelStyle} htmlFor="audio-volume-db">
              {t({ bn: 'ভলিউমের পরিবর্তন (dB)', en: 'Volume change (dB)' })}
              {Number.isFinite(dbNum) ? `: ${dbNum > 0 ? '+' : ''}${dbNum} dB` : ''}
            </label>
            <input
              id="audio-volume-db"
              style={rangeStyle}
              type="range"
              min="-12"
              max="12"
              step="0.5"
              value={Number.isFinite(dbNum) ? dbNum : 0}
              disabled={normalize || duration === null}
              onChange={(e) => { setDb(e.target.value); setResult(null); }}
              aria-label={t({ bn: 'ভলিউমের পরিবর্তন স্লাইডার', en: 'Volume change slider' })}
            />
            <input
              id="audio-volume-db-number"
              style={{ ...inputStyle, marginTop: 8 }}
              type="text"
              min="-12"
              max="12"
              step="0.5"
              inputMode="decimal"
              value={db}
              disabled={normalize || duration === null}
              onChange={(e) => { setDb(e.target.value); setResult(null); }}
              aria-label={t({ bn: 'ভলিউমের পরিবর্তন (dB)', en: 'Volume change (dB)' })}
            />
            <p style={noteStyle}>
              {t({
                bn: '+৬ dB সিগন্যাল প্রায় দ্বিগুণ করে, −৬ dB অর্ধেক করে। বেশিরভাগ মানুষ +১০ dB-কে দ্বিগুণ জোরে শোনে। নীরব রেকর্ডিংয়ের জন্য +৬ dB দিয়ে শুরু করুন।',
                en: '+6 dB roughly doubles the signal level and -6 dB halves it. Most people hear about +10 dB as twice as loud. Start with +6 dB for a quiet recording.',
              })}
            </p>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '12px 0 4px', cursor: 'pointer' }}>
              <input
                id="audio-volume-normalize"
                type="checkbox"
                checked={normalize}
                onChange={() => { setNormalize(!normalize); setResult(null); }}
                style={{ marginTop: 4 }}
              />
              <span>
                {t({ bn: 'নরমালাইজ করুন (সবচেয়ে জোরালো মুহূর্ত −১ dBFS-এ)', en: 'Normalise (loudest peak to -1 dBFS)' })}
              </span>
            </label>
            <p style={noteStyle}>
              {t({
                bn: 'নরমালাইজ পুরো ফাইলটিকে এমনভাবে বাড়ায়, যাতে সবচেয়ে জোরালো মুহূর্ত সর্বোচ্চের ঠিক নিচে, −১ dBFS-এ থাকে। dB বাড়িয়ে বুস্ট করলে লিমিটার শুধু সেই পিকগুলোই নামিয়ে দেয়, যেগুলো উপরে চলে যেত — তাই শব্দ কখনো ক্লিপ করে না, ফেটে যায় না।',
                en: 'Normalising scales the whole file so its loudest moment sits just below the maximum, at -1 dBFS. When you boost by a set amount instead, a limiter turns down only the peaks that would go over, so the sound never clips and crackles.',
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
              {result.wasNormalize
                ? t({
                    bn: `নরমালাইজ করা হয়েছে — সবচেয়ে জোরালো পিক আগে ছিল ${formatDbfs(result.peakBeforeDb)}, এখন ${formatDbfs(result.peakAfterDb)}।`,
                    en: `Normalised — the loudest peak was ${formatDbfs(result.peakBeforeDb)} before and is ${formatDbfs(result.peakAfterDb)} now.`,
                  })
                : t({
                    bn: `ভলিউম ${result.gainDb > 0 ? '+' : ''}${result.gainDb.toFixed(1)} dB বদলানো হয়েছে — সবচেয়ে জোরালো পিক আগে ছিল ${formatDbfs(result.peakBeforeDb)}, এখন ${formatDbfs(result.peakAfterDb)}।`,
                    en: `Volume changed by ${result.gainDb > 0 ? '+' : ''}${result.gainDb.toFixed(1)} dB — the loudest peak was ${formatDbfs(result.peakBeforeDb)} before and is ${formatDbfs(result.peakAfterDb)} now.`,
                  })}
            </p>
            <Tiles
              items={[
                { labelBn: 'আগের পিক', labelEn: 'Peak before', value: formatDbfs(result.peakBeforeDb) },
                { labelBn: 'পরের পিক', labelEn: 'Peak after', value: formatDbfs(result.peakAfterDb) },
                {
                  labelBn: 'গেইন',
                  labelEn: 'Gain',
                  value: `${result.gainDb > 0 ? '+' : ''}${result.gainDb.toFixed(1)} dB`,
                },
                { labelBn: 'আকার', labelEn: 'Size', value: `${file ? formatBytes(file.size) : ''} → ${formatBytes(result.blob.size)}` },
                {
                  labelBn: 'লিমিটার',
                  labelEn: 'Limiter',
                  value: result.limiterEngaged
                    ? t({ bn: `${result.clampedSamples}টি স্যাম্পল`, en: `${result.clampedSamples} samples` })
                    : t({ bn: 'কাজ করেনি', en: 'Not needed' }),
                },
              ]}
            />
            {result.peakBefore === 0 ? (
              <p style={noteStyle}>{t({ bn: 'এই ফাইলে কোনো শব্দ নেই (নীরব), তাই ভলিউম বদলায়নি।', en: 'This file is silent, so the volume did not change.' })}</p>
            ) : null}
            <label style={optionLabelStyle} htmlFor="audio-volume-out-name">{t({ bn: 'আউটপুট ফাইলের নাম', en: 'Output file name' })}</label>
            <input id="audio-volume-out-name" style={inputStyle} type="text" value={outName} onChange={(e) => setOutName(e.target.value)} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(`${sanitizeOutputBase(outName, 'audio')}.wav`, result.blob)} />
            </div>
            <p style={noteStyle}>
              {t({
                bn: 'বড় বুস্টে লিমিটার বেশি কাজ করলে ড্রামের জোর কমে যেতে পারে — তেমন শোনালে ছোট বুস্ট ব্যবহার করুন।',
                en: 'With big boosts on already loud audio the limiter works hard, which can flatten the punch of drums; use a smaller boost if you hear that.',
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
