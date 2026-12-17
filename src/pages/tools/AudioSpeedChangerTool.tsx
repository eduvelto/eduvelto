// Eduvelto — Audio Speed Changer tool UI (Media batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's
// PageShell (no own h1 / Breadcrumb). Engine: changeSpeedToWav()
// in src/lib/tools/audioSpeedChanger.ts. Speed audio up or slow it
// down between half and double speed. The pitch changes with the
// speed, like a tape.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { decodeAudioFile } from '../../lib/tools/audioCommon';
import {
  changeSpeedToWav,
  buildSpeedWavFilename,
  speedToSemitones,
} from '../../lib/tools/audioSpeedChanger';
import { assertAudioFile, formatBytes, formatSeconds, sanitizeOutputBase } from '../../lib/tools/videoCommon';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 15, boxSizing: 'border-box' };
const rangeStyle: CSSProperties = { ...inputStyle, padding: '10px 12px' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const audioStyle: CSSProperties = { display: 'block', width: '100%', marginTop: 12 };

interface SpeedResult {
  blob: Blob;
  name: string;
  speed: number;
  semitones: number;
  oldSeconds: number;
  newSeconds: number;
}

export function AudioSpeedChangerTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [speed, setSpeed] = useState('1.25');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pickRef = useRef(0);
  const fileUrlRef = useRef<string | null>(null);
  const [outName, setOutName] = useState('');
  const [result, setResult] = useState<SpeedResult | null>(null);

  const speedNum = parseLocalizedNumber(speed) ?? Number.NaN;
  const semitones = Number.isFinite(speedNum) && speedNum > 0 ? speedToSemitones(speedNum) : 0;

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
      const changed = await changeSpeedToWav(file, speedNum);
      setOutName(buildSpeedWavFilename(file.name, changed.speed));
      setResult({
        blob: changed.blob,
        name: buildSpeedWavFilename(file.name, changed.speed),
        speed: changed.speed,
        semitones: changed.semitones,
        oldSeconds: changed.oldSeconds,
        newSeconds: changed.newSeconds,
      });
    } catch (err) {
      setError(t({ bn: 'গতি বদলানো যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not change the speed — the file may be corrupt or unsupported.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }} onPaste={(e) => { if (e.clipboardData.files.length > 0) handleFiles(e.clipboardData.files); }}>
      <ToolHero
        titleBn="অডিও স্পিড চেঞ্জার"
        titleEn="Audio Speed Changer"
        descBn="অডিও দ্রুত বা ধীর করুন — অর্ধেক থেকে দ্বিগুণ গতি পর্যন্ত। গতির সঙ্গে পিচও বদলায়, টেপের মতো। ফলাফল WAV ফাইল হিসেবে নামবে।"
        descEn="Speed audio up or slow it down between half and double speed. The pitch changes with the speed, like a tape."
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
        runDisabled={file === null || !Number.isFinite(speedNum) || speedNum < 0.5 || speedNum > 2}
        busy={busy}
        runLabelBn="গতি বদলে WAV ডাউনলোড করুন"
        runLabelEn="Change the speed and download the WAV"
        busyLabelBn="গতি বদলানো হচ্ছে…"
        busyLabelEn="Changing the speed…"
        noteBn=""
        noteEn="The WAV result is uncompressed — about 10 MB per minute of stereo at 44,100 Hz."
        dropZone={
          <PdfBatchDropZone
            inputId="audio-speed-file"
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
            <label style={optionLabelStyle} htmlFor="audio-speed">
              {t({ bn: 'গতি', en: 'Speed' })}
              {Number.isFinite(speedNum) ? `: ${speedNum}x` : ''}
            </label>
            <input
              id="audio-speed"
              style={rangeStyle}
              type="range"
              min="0.5"
              max="2"
              step="0.05"
              value={Number.isFinite(speedNum) ? speedNum : 1}
              disabled={duration === null}
              onChange={(e) => { setSpeed(e.target.value); setResult(null); }}
              aria-label={t({ bn: 'গতির স্লাইডার', en: 'Speed slider' })}
            />
            <input
              id="audio-speed-number"
              style={{ ...inputStyle, marginTop: 8 }}
              type="text"
              min="0.5"
              max="2"
              step="0.05"
              inputMode="decimal"
              value={speed}
              disabled={duration === null}
              onChange={(e) => { setSpeed(e.target.value); setResult(null); }}
              aria-label={t({ bn: 'গতি (গুণ)', en: 'Speed (times)' })}
            />
            <p style={noteStyle}>
              {Number.isFinite(speedNum) && speedNum > 0
                ? t({
                    bn: `${speedNum}x গতিতে পিচ ${semitones >= 0 ? '+' : ''}${semitones.toFixed(1)} সেমিটোন ${semitones >= 0 ? 'ওপরে' : 'নিচে'} যায় — গতি দ্বিগুণ হলে এক অক্টেভ ওপরে, অর্ধেক হলে এক অক্টেভ নিচে।`,
                    en: `At ${speedNum}x the pitch moves ${semitones >= 0 ? '+' : ''}${semitones.toFixed(1)} semitones ${semitones >= 0 ? 'up' : 'down'} — double speed is one octave higher, half speed is one octave lower.`,
                  })
                : t({ bn: '০.৫x থেকে ২x-এর মধ্যে গতি দিন।', en: 'Choose a speed between 0.5x and 2x.' })}
            </p>
            <p style={noteStyle}>
              {t({
                bn: 'এই টুলটি টার্নটেবলের মতো করে গতি বদলায়: একই স্যাম্পল দ্রুত বা ধীরে বাজানো হয়, তাই সময়ের সঙ্গে সঙ্গে শব্দতরঙ্গও চাপা বা টানা হয়। পিচ না বদলে শুধু গতি বদলাতে চাইলে তা অন্য পদ্ধতি — এই টুলে সেটি নেই।',
                en: 'This tool changes speed the way a turntable does: the same samples are played back faster or slower. Sound waves are squeezed or stretched along with time. Keeping the pitch while changing speed needs a different method that this tool does not use.',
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
                bn: `গতি ${result.speed}x — পুরোনো দৈর্ঘ্য ${formatSeconds(result.oldSeconds)}, নতুন দৈর্ঘ্য ${formatSeconds(result.newSeconds)}।`,
                en: `Speed ${result.speed}x — old length ${formatSeconds(result.oldSeconds)}, new length ${formatSeconds(result.newSeconds)}.`,
              })}
            </p>
            <Tiles
              items={[
                { labelBn: 'আগের দৈর্ঘ্য', labelEn: 'Old length', value: formatSeconds(result.oldSeconds) },
                { labelBn: 'নতুন দৈর্ঘ্য', labelEn: 'New length', value: formatSeconds(result.newSeconds) },
                { labelBn: 'গতি', labelEn: 'Speed', value: `${result.speed}x` },
                {
                  labelBn: 'পিচ',
                  labelEn: 'Pitch',
                  value: `${result.semitones >= 0 ? '+' : ''}${result.semitones.toFixed(1)}`,
                },
              ]}
            />
            <p style={noteStyle}>{t({ bn: 'আকার: ', en: 'Size: ' })}{file ? `${formatBytes(file.size)} → ` : ''}{formatBytes(result.blob.size)}</p>
            <label style={optionLabelStyle} htmlFor="audio-speed-out-name">{t({ bn: 'আউটপুট ফাইলের নাম', en: 'Output file name' })}</label>
            <input id="audio-speed-out-name" style={inputStyle} type="text" value={outName} onChange={(e) => setOutName(e.target.value)} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(`${sanitizeOutputBase(outName, 'audio')}.wav`, result.blob)} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      {/* Below-the-fold sections (how-to, about, FAQ) live in toolsMeta
        + the shared shell now, not in this component (6 Dec 2026
        content alignment). */}
    </section>
  );
}
