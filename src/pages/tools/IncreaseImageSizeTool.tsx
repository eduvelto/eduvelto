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
import { assessIncreaseResult, MAX_INCREASE_TARGET_KB, planUpscaleSteps, refineUpscaleScale, validateIncreaseTargetKb } from '../../lib/tools/increaseImageSize';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

const TARGET_CHIPS = [100, 200, 500];

export function IncreaseImageSizeTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [targetKb, setTargetKb] = useState('200');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultInfo, setResultInfo] = useState<{ width: number; height: number; size: number; original: boolean; reached: boolean; targetKb: number; percentOfTarget: number } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  function invalidateResult(): void {
    setResultUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return null; });
    setResultInfo(null);
  }

  function handleFile(next: File | null): void {
    invalidateResult();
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
    const parsedTarget = parseLocalizedNumber(targetKb);
    const target = parsedTarget === null ? null : validateIncreaseTargetKb(parsedTarget);
    if (target === null) {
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
        setResultInfo({ width: img.naturalWidth, height: img.naturalHeight, size: file.size, original: true, reached: true, targetKb: target, percentOfTarget: assessIncreaseResult(file.size, target).percentOfTarget });
        setResultUrl(URL.createObjectURL(file));
        return;
      }
      const isPng = file.type === 'image/png';
      const outputType = isPng ? 'image/png' : 'image/jpeg';
      // Measure-and-adjust (7 Dec 2026): the scale² estimate is only a
      // starting ladder — every decision uses MEASURED bytes. Track the
      // best attempt below the target and the closest one above it, then
      // refine between them so the delivered size lands close to the
      // target instead of overshooting by 21–185% (measured).
      const encodeAt = async (scale: number, quality = 0.95) => {
        const w = Math.round(img.naturalWidth * scale);
        const h = Math.round(img.naturalHeight * scale);
        const blob = await resizeImage(
          file,
          { width: w, height: h, lockAspectRatio: false, outputType, quality },
          realImageDeps(),
        );
        return { blob, width: w, height: h, kb: blob.size / 1024 };
      };
      let below: { scale: number; kb: number } = { scale: 1, kb: currentKb };
      let above: { scale: number; kb: number; blob: Blob; width: number; height: number } | null = null;
      let lastBlob: Blob | null = null;
      let lastW = img.naturalWidth;
      let lastH = img.naturalHeight;
      for (const scale of plan.steps) {
        const attempt = await encodeAt(scale);
        lastBlob = attempt.blob;
        lastW = attempt.width;
        lastH = attempt.height;
        if (attempt.kb >= target) {
          above = { scale, ...attempt };
          break;
        }
        below = { scale, kb: attempt.kb };
      }
      // Refine: up to 3 encodes between the best below-target and the
      // closest above-target scale; stop once within 5% above target.
      for (let round = 0; round < 3 && above !== null; round += 1) {
        if (above.kb <= target * 1.05) break;
        const scale = refineUpscaleScale(below.scale, below.kb, above.scale, above.kb, target);
        const attempt = await encodeAt(scale);
        lastBlob = attempt.blob;
        lastW = attempt.width;
        lastH = attempt.height;
        if (attempt.kb >= target) above = { scale, ...attempt };
        else below = { scale, kb: attempt.kb };
      }
      // Quality refine (JPEG only): when even the best scale still
      // lands far above the target — a noisy photo re-encoded at q=0.95
      // can be ~2× the source size at 1.0x, so scale alone cannot reach
      // the target — step the quality down at the best scale to
      // approach the target from above instead. PNG has no quality
      // lever, so this phase is skipped for PNG.
      if (above !== null && above.kb > target * 1.05 && outputType === 'image/jpeg') {
        let loQ = 0.5;
        let hiQ = 0.95;
        for (let round = 0; round < 4; round += 1) {
          if (above.kb <= target * 1.05) break;
          const q = Math.round(((loQ + hiQ) / 2) * 100) / 100;
          const attempt = await encodeAt(above.scale, q);
          lastBlob = attempt.blob;
          lastW = attempt.width;
          lastH = attempt.height;
          if (attempt.kb >= target) {
            if (attempt.kb < above.kb) above = { scale: above.scale, ...attempt };
            hiQ = q;
          } else {
            loQ = q;
          }
        }
      }
      // Deliver the closest attempt at/above the target; if none reached
      // it, deliver the largest attempt and say so honestly.
      const delivered =
        above ?? (lastBlob ? { blob: lastBlob, width: lastW, height: lastH } : null);
      if (!delivered) throw new Error('no encode');
      setResultInfo({ width: delivered.width, height: delivered.height, size: delivered.blob.size, original: false, reached: above !== null, targetKb: target, percentOfTarget: assessIncreaseResult(delivered.blob.size, target).percentOfTarget });
      setResultUrl(URL.createObjectURL(delivered.blob));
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
      descBn="ছবি নির্দিষ্ট KB-তে পৌঁছাতে বড় করুন — আবেদনের ফাইলের ন্যূনতম সাইজ মেটাতে।"
      descEn="Grow an image up to a target KB — for application forms with a minimum file size."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="inc-file">{t({ bn: 'ছবির ফাইল', en: 'Image file' })}</label>
          <input id="inc-file" style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
          {file ? <p style={noteStyle}>{t({ bn: `এখনকার সাইজ: ${formatBytes(file.size)}`, en: `Current size: ${formatBytes(file.size)}` })}</p> : null}
        </div>
        <div>
          <label style={labelStyle} htmlFor="inc-target">{t({ bn: 'লক্ষ্য সাইজ (KB)', en: 'Target size (KB)' })}</label>
          <input id="inc-target" style={inputStyle} type="text" inputMode="decimal" value={targetKb} onChange={(e) => { invalidateResult(); setError(null); setTargetKb(e.target.value); }} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {TARGET_CHIPS.map((kb) => (
              <button key={kb} type="button" style={{ minHeight: 36, padding: '6px 12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 14, fontWeight: 600, cursor: 'pointer' }} onClick={() => { invalidateResult(); setError(null); setTargetKb(String(kb)); }}>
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
                ? t({ bn: `সঠিক লক্ষ্য সাইজ দিন (KB-তে, ০-এর বেশি, সর্বোচ্চ ${MAX_INCREASE_TARGET_KB} KB)।`, en: `Enter a valid target size in KB, above 0 and at most ${MAX_INCREASE_TARGET_KB} KB.` })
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
          <p style={{ margin: '0 0 6px', fontSize: 14 }}>
            {t({
              bn: `লক্ষ্য ছিল ${resultInfo.targetKb} KB — ফলাফল লক্ষ্যের ${resultInfo.percentOfTarget}%।`,
              en: `Target was ${resultInfo.targetKb} KB — the result is ${resultInfo.percentOfTarget}% of the target.`,
            })}
          </p>
          <img src={resultUrl} alt={t({ bn: 'বড় করা ছবির প্রিভিউ', en: 'Preview of the enlarged image' })} style={{ display: 'block', maxWidth: '100%', maxHeight: 320, marginTop: 12, borderRadius: 8, border: '1px solid var(--line)' }} />
          <a ref={downloadRef} href={resultUrl} download={`${(file?.name ?? 'image').replace(/\.[^.]+$/, '') || 'image'}-enlarged.${file?.type === 'image/png' ? 'png' : 'jpg'}`} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
      <PrivacyNote />
    </ToolSection>
  );
}
