// Eduvelto — Increase Image Size (KB) tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1). Upscales stepwise
// (1.25x, 1.5x, 2x, 3x) re-encoding JPEG at q=0.95 until the target KB is
// reached. Honest note: upscaling adds pixels, not detail.
import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { ToolSection } from './eduToolUi';
import { errorStyle, gridStyle, inputStyle, isOverLimit, labelStyle, noteStyle, PrivacyNote, resultStyle } from './toolShared';
import { formatBytes, loadImageFromFile } from '../../lib/tools/imageCanvas';
import { realImageDeps } from '../../lib/tools/imageConvert';
import { resizeImage } from '../../lib/tools/imageResizer';
import { planUpscaleSteps } from '../../lib/tools/increaseImageSize';

const TARGET_CHIPS = [100, 200, 500];

export function IncreaseImageSizeTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [targetKb, setTargetKb] = useState('200');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultInfo, setResultInfo] = useState<{ width: number; height: number; size: number; original: boolean; reached: boolean } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  function handleFile(next: File | null): void {
    setResultUrl(null);
    setResultInfo(null);
    setError(null);
    if (!next) {
      setFile(null);
      return;
    }
    if (!next.type.startsWith('image/')) {
      setFile(null);
      setError('not-image');
      return;
    }
    if (isOverLimit(next)) {
      setFile(null);
      setError('too-big');
      return;
    }
    setFile(next);
  }

  async function handleIncrease(): Promise<void> {
    if (!file) return;
    const target = Number(targetKb);
    if (!Number.isFinite(target) || target <= 0) {
      setError('bad-target');
      return;
    }
    setBusy(true);
    setError(null);
    setResultUrl(null);
    setResultInfo(null);
    try {
      const currentKb = file.size / 1024;
      const plan = planUpscaleSteps(currentKb, target);
      const img = await loadImageFromFile(file);
      if (plan.alreadyMet) {
        setResultInfo({ width: img.naturalWidth, height: img.naturalHeight, size: file.size, original: true, reached: true });
        setResultUrl(URL.createObjectURL(file));
        return;
      }
      const isPng = file.type === 'image/png';
      const outputType = isPng ? 'image/png' : 'image/jpeg';
      let lastBlob: Blob | null = null;
      let lastW = img.naturalWidth;
      let lastH = img.naturalHeight;
      let reached = false;
      for (const scale of plan.steps) {
        const w = Math.round(img.naturalWidth * scale);
        const h = Math.round(img.naturalHeight * scale);
        const blob = await resizeImage(
          file,
          { width: w, height: h, lockAspectRatio: false, outputType, quality: 0.95 },
          realImageDeps(),
        );
        lastBlob = blob;
        lastW = w;
        lastH = h;
        if (blob.size / 1024 >= target) {
          reached = true;
          break;
        }
      }
      if (!lastBlob) throw new Error('no encode');
      setResultInfo({ width: lastW, height: lastH, size: lastBlob.size, original: false, reached });
      setResultUrl(URL.createObjectURL(lastBlob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolSection
      id="increase-size-title"
      titleBn="ছবির সাইজ (KB) বাড়ান"
      titleEn="Increase Image Size (KB)"
      descBn="ছবি নির্দিষ্ট KB-তে পৌঁছাতে বড় করুন — আবেদনের ফাইলের ন্যূনতম সাইজ মেটাতে। ছবি আপনার ডিভাইসেই থাকে।"
      descEn="Grow an image up to a target KB — for application forms with a minimum file size. The image stays on your device."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="inc-file">{t({ bn: 'ছবির ফাইল', en: 'Image file' })}</label>
          <input id="inc-file" style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
          {file ? <p style={noteStyle}>{t({ bn: `এখনকার সাইজ: ${formatBytes(file.size)}`, en: `Current size: ${formatBytes(file.size)}` })}</p> : null}
        </div>
        <div>
          <label style={labelStyle} htmlFor="inc-target">{t({ bn: 'লক্ষ্য সাইজ (KB)', en: 'Target size (KB)' })}</label>
          <input id="inc-target" style={inputStyle} type="number" min="1" value={targetKb} onChange={(e) => setTargetKb(e.target.value)} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {TARGET_CHIPS.map((kb) => (
              <button key={kb} type="button" style={{ minHeight: 36, padding: '6px 12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 14, fontWeight: 600, cursor: 'pointer' }} onClick={() => setTargetKb(String(kb))}>
                {kb} KB
              </button>
            ))}
          </div>
        </div>
      </div>
      <p style={noteStyle}>
        {t({
          bn: 'সৎ কথা: বড় করলে পিক্সেল বাড়ে, বিস্তারিত (detail) বাড়ে না — ঝাপসা ছবি পরিষ্কার হবে না। PNG-তে কোয়ালিটি কমানো যায় না, শুধু বড় করা হয়।',
          en: 'Honest note: upscaling adds pixels, not detail — a blurry photo will not become sharp. PNG has no quality lever, so it is only upscaled.',
        })}
      </p>
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleIncrease()} loading={busy} disabled={!file}>
          {t({ bn: 'সাইজ বাড়ান', en: 'Increase size' })}
        </Button>
      </div>
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image'
            ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG, WebP or similar).' })
            : error === 'too-big'
              ? t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 10 MB — choose a smaller file.' })
              : error === 'bad-target'
                ? t({ bn: 'সঠিক লক্ষ্য সাইজ দিন (KB-তে, ০-এর বেশি)।', en: 'Enter a valid target size in KB, above 0.' })
                : t({ bn: 'সাইজ বাড়ানো যায়নি — ফাইলটি নষ্ট বা অসমর্থিত হতে পারে।', en: 'Could not increase the size — the file may be corrupt or unsupported.' })}
        </p>
      ) : null}
      {resultUrl && resultInfo ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {resultInfo.original
                ? t({ bn: 'ছবিটি ইতিমধ্যে লক্ষ্য সাইজের সমান বা বড় — আসল ফাইলটাই দেওয়া হলো। ', en: 'The image already meets the target size — here is the original file. ' })
                : t({ bn: 'ফলাফল: ', en: 'Result: ' })}
              {resultInfo.width}×{resultInfo.height}
              {t({ bn: ' পিক্সেল • ', en: ' px • ' })}
              {formatBytes(resultInfo.size)}
            </strong>
          </p>
          {!resultInfo.reached && !resultInfo.original ? (
            <p style={{ margin: '0 0 6px', fontSize: 14, color: 'var(--muted)' }}>
              {t({ bn: '৩ গুণ পর্যন্ত বড় করেও লক্ষ্য সাইজে পৌঁছানো যায়নি — এটাই সবচেয়ে বড় সংস্করণ।', en: 'Even at 3× upscale the target size was not reached — this is the largest version.' })}
            </p>
          ) : null}
          <img src={resultUrl} alt={t({ bn: 'বড় করা ছবির প্রিভিউ', en: 'Preview of the enlarged image' })} style={{ display: 'block', maxWidth: '100%', maxHeight: 320, marginTop: 12, borderRadius: 8, border: '1px solid var(--line)' }} />
          <a ref={downloadRef} href={resultUrl} download={file?.type === 'image/png' ? 'enlarged.png' : 'enlarged.jpg'} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
      <PrivacyNote />
    </ToolSection>
  );
}
