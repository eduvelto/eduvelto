// Eduvelto — Noise Generator tool UI (Media batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's
// PageShell (no own h1 / Breadcrumb). Engine: noiseToWav() in
// src/lib/tools/noiseGenerator.ts. Generate white, pink or brown
// noise of any length up to 30 minutes as a WAV file, for sleep,
// focus or testing. No file input — the noise is made in this tab.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, Tiles, noteStyle } from './toolUi';
import { PdfBatchLayout } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  noiseToWav,
  noiseFileBytes,
  buildNoiseFilename,
  NOISE_MAX_SECONDS,
  type NoiseType,
} from '../../lib/tools/noiseGenerator';
import { formatBytes, formatSeconds } from '../../lib/tools/videoCommon';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 15, boxSizing: 'border-box' };
const rangeStyle: CSSProperties = { ...inputStyle, padding: '10px 12px' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };

const NOISE_DESCRIPTIONS: Record<NoiseType, { bn: string; en: string }> = {
  white: {
    bn: 'সাদা নয়েজ — সব ফ্রিকোয়েন্সিতে সমান শক্তি। উজ্জ্বল হিস শব্দ, আনটিউনড রেডিওর মতো।',
    en: 'White noise — equal energy at every frequency. A bright hiss, like an untuned radio.',
  },
  pink: {
    bn: 'গোলাপি নয়েজ — প্রতি অক্টেভে শক্তি অর্ধেক হয়, তাই নরম ও স্বাভাবিক শোনায়, একটানা বৃষ্টির মতো।',
    en: 'Pink noise — energy falls by half with each octave, so it sounds softer and more natural, like steady rain.',
  },
  brown: {
    bn: 'বাদামি নয়েজ — শক্তি আরও দ্রুত কমে, গভীর গর্জন থাকে, জলপ্রপাত বা প্লেনের ভেতরের মতো।',
    en: 'Brown noise — energy falls even faster, leaving a deep rumble like a waterfall or the inside of a plane.',
  },
};

interface NoiseResult {
  blob: Blob;
  name: string;
  type: NoiseType;
  seconds: number;
  size: number;
}

export function NoiseGeneratorTool() {
  const { t, lang } = useLanguage();
  const [type, setType] = useState<NoiseType>('pink');
  const [minutes, setMinutes] = useState('1');
  const [seconds, setSeconds] = useState('0');
  const [volume, setVolume] = useState('80');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<NoiseResult | null>(null);

  const minutesNum = Number(minutes);
  const secondsNum = Number(seconds);
  const volumeNum = Number(volume);
  const totalSeconds =
    Number.isInteger(minutesNum) && Number.isInteger(secondsNum)
      ? minutesNum * 60 + secondsNum
      : Number.NaN;
  const estimatedSize = Number.isInteger(totalSeconds) && totalSeconds >= 1 ? noiseFileBytes(totalSeconds) : 0;

  function clearResults(): void {
    setError(null);
    setResult(null);
  }

  async function handleRun(): Promise<void> {
    if (busy) return;
    setBusy(true);
    clearResults();
    try {
      if (!Number.isInteger(totalSeconds) || totalSeconds < 1 || totalSeconds > NOISE_MAX_SECONDS) {
        throw new Error(
          t({
            bn: `দৈর্ঘ্য ১ সেকেন্ড থেকে ৩০ মিনিটের (১৮০০ সেকেন্ড) মধ্যে দিন।`,
            en: `Choose a length from 1 second to 30 minutes (1800 seconds).`,
          }),
        );
      }
      if (!Number.isFinite(volumeNum) || volumeNum < 10 || volumeNum > 100) {
        throw new Error(t({ bn: 'ভলিউম ১০% থেকে ১০০%-এর মধ্যে দিন।', en: 'Choose a volume from 10% to 100%.' }));
      }
      // Let the button show its busy state before the heavy loop runs.
      await new Promise((resolve) => window.setTimeout(resolve, 0));
      const blob = noiseToWav({ type, seconds: totalSeconds, volume: volumeNum / 100 });
      setResult({
        blob,
        name: buildNoiseFilename(type, totalSeconds),
        type,
        seconds: totalSeconds,
        size: blob.size,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t({ bn: 'নয়েজ বানানো যায়নি।', en: 'Could not generate the noise.' }),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero
        titleBn="নয়েজ জেনারেটর"
        titleEn="Noise Generator"
        descBn="সাদা, গোলাপি বা বাদামি নয়েজ বানান — ১ সেকেন্ড থেকে ৩০ মিনিট পর্যন্ত, WAV ফাইল হিসেবে। ঘুম, মনোযোগ বা অডিও পরীক্ষার কাজে ব্যবহার করুন।"
        descEn="Generate white, pink or brown noise of any length up to 30 minutes as a WAV file, for sleep, focus or testing."
      />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={clearResults}
        onRun={() => void handleRun()}
        runDisabled={false}
        busy={busy}
        runLabelBn="নয়েজ বানিয়ে WAV ডাউনলোড করুন"
        runLabelEn="Make the noise and download the WAV"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Generating…"
        noteBn="নয়েজ এই ট্যাবেই বানানো হয়, কোথাও পাঠানো হয় না। ফাইলটি আসল WAV — যেকোনো ডিভাইসে অফলাইনে লুপ করে চালানো যায়, কোনো অ্যাপ বা অ্যাকাউন্ট লাগে না।"
        noteEn="The noise is generated in this tab and never uploaded. The file is a real WAV you can loop on any device, offline, with no app or account."
        dropZone={
          <div>
            <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
              <legend style={optionLabelStyle}>{t({ bn: 'নয়েজের রং', en: 'Noise colour' })}</legend>
              {(['white', 'pink', 'brown'] as NoiseType[]).map((noiseType) => (
                <label
                  key={noiseType}
                  style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}
                >
                  <input
                    type="radio"
                    name="noise-type"
                    value={noiseType}
                    checked={type === noiseType}
                    onChange={() => {
                      setType(noiseType);
                      clearResults();
                    }}
                    style={{ marginTop: 4 }}
                  />
                  <span>
                    <strong>
                      {noiseType === 'white'
                        ? t({ bn: 'সাদা', en: 'White' })
                        : noiseType === 'pink'
                          ? t({ bn: 'গোলাপি', en: 'Pink' })
                          : t({ bn: 'বাদামি', en: 'Brown' })}
                    </strong>
                    {' — '}
                    {t(NOISE_DESCRIPTIONS[noiseType])}
                  </span>
                </label>
              ))}
            </fieldset>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={optionLabelStyle} htmlFor="noise-minutes">
                  {t({ bn: 'মিনিট', en: 'Minutes' })}
                </label>
                <input
                  id="noise-minutes"
                  style={inputStyle}
                  type="number"
                  min="0"
                  max="30"
                  step="1"
                  inputMode="numeric"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                />
              </div>
              <div>
                <label style={optionLabelStyle} htmlFor="noise-seconds">
                  {t({ bn: 'সেকেন্ড', en: 'Seconds' })}
                </label>
                <input
                  id="noise-seconds"
                  style={inputStyle}
                  type="number"
                  min="0"
                  max="59"
                  step="1"
                  inputMode="numeric"
                  value={seconds}
                  onChange={(e) => setSeconds(e.target.value)}
                />
              </div>
            </div>
            <p style={noteStyle}>
              {t({
                bn: 'দৈর্ঘ্য ১ সেকেন্ড থেকে ৩০ মিনিট পর্যন্ত। বেশিরভাগ প্লেয়ার ছোট ফাইলও ফাঁক ছাড়াই লুপ করতে পারে।',
                en: 'Length from 1 second to 30 minutes. Most players can loop a shorter file without a gap.',
              })}
            </p>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <label style={optionLabelStyle} htmlFor="noise-volume">
              {t({ bn: 'ভলিউম', en: 'Volume' })}
              {Number.isFinite(volumeNum) ? `: ${volumeNum}%` : ''}
            </label>
            <input
              id="noise-volume"
              style={rangeStyle}
              type="range"
              min="10"
              max="100"
              step="5"
              value={Number.isFinite(volumeNum) ? volumeNum : 80}
              onChange={(e) => setVolume(e.target.value)}
              aria-label={t({ bn: 'ভলিউম স্লাইডার', en: 'Volume slider' })}
            />
            <p style={noteStyle}>
              {t({
                bn: '৪৪.১ kHz WAV ফাইল। দৈর্ঘ্য বাড়লে ফাইল বড় হয় — ১০ মিনিটের নয়েজ প্রায় ৫৩ MB।',
                en: 'A 44.1 kHz WAV file. Longer files are larger — ten minutes of noise is about 53 MB.',
              })}
            </p>
            {estimatedSize > 0 ? (
              <p style={noteStyle}>
                {t({ bn: 'আনুমানিক ফাইল সাইজ: ', en: 'Estimated file size: ' })}
                {formatBytes(estimatedSize)}
              </p>
            ) : null}
            <p style={noteStyle}>
              {t({
                bn: 'নয়েজ ব্রাউজারের এলোমেলো সংখ্যা থেকে আসে — শোনা ও পরীক্ষার জন্য এর চেয়ে বেশি এলোমেলো দরকার হয় না। দুই প্রান্ত ১০ মিলিসেকেন্ডে ফেইড করা হয়, তাই লুপে ক্লিক শোনা যায় না।',
                en: 'The noise comes from the browser’s random number generator, which is more than random enough for listening and testing. The ends fade in and out over 10 ms, so there is no click at the loop point.',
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
                bn: `${result.type === 'white' ? 'সাদা' : result.type === 'pink' ? 'গোলাপি' : 'বাদামি'} নয়েজ তৈরি হয়েছে — দৈর্ঘ্য ${formatSeconds(result.seconds)}, সাইজ ${formatBytes(result.size)}।`,
                en: `${result.type} noise generated — length ${formatSeconds(result.seconds)}, size ${formatBytes(result.size)}.`,
              })}
            </p>
            <Tiles
              items={[
                {
                  labelBn: 'রং',
                  labelEn: 'Colour',
                  value:
                    result.type === 'white'
                      ? t({ bn: 'সাদা', en: 'White' })
                      : result.type === 'pink'
                        ? t({ bn: 'গোলাপি', en: 'Pink' })
                        : t({ bn: 'বাদামি', en: 'Brown' }),
                },
                { labelBn: 'দৈর্ঘ্য', labelEn: 'Length', value: formatSeconds(result.seconds) },
                { labelBn: 'সাইজ', labelEn: 'Size', value: formatBytes(result.size) },
                { labelBn: 'ধরন', labelEn: 'Format', value: 'WAV' },
              ]}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(result.name, result.blob)} />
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
