// Eduvelto — Merge photo + signature tool UI (pi7 image-tools build, 5 Dec 2026).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Combines a photo and a signature image via canvas — 100% in the
// browser, the images never leave the device. No AI involved.

import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { renderMergedPhotoSignature, type MergeArrangement } from '../../lib/tools/mergePhotoSignature';
import { formatBytes } from '../../lib/tools/imageCanvas';
import { encodeUnderTarget, parseMaxKbInput } from '../../lib/tools/targetSize';
import { ToolSection } from './eduToolUi';
import {
  inputStyle, labelStyle, gridStyle, errorStyle, noteStyle, resultStyle,
  Tile, tileGridStyle, PrivacyNote, isOverLimit, previewStyle,
} from './toolShared';

const ARRANGEMENTS: { value: MergeArrangement; bn: string; en: string }[] = [
  { value: 'below', bn: 'ছবির নিচে স্বাক্ষর', en: 'Signature below the photo' },
  { value: 'overlay-bottom-right', bn: 'ছবির নিচে-ডানে স্বাক্ষর', en: 'Signature overlaid at bottom-right' },
];

function baseName(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name || 'photo';
}

export function MergePhotoSignatureTool() {
  const { t, lang } = useLanguage();
  const [photo, setPhoto] = useState<File | null>(null);
  const [signature, setSignature] = useState<File | null>(null);
  const [arrangement, setArrangement] = useState<MergeArrangement>('below');
  const [sigWidthPct, setSigWidthPct] = useState(50);
  const [outputType, setOutputType] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBytes, setResultBytes] = useState(0);
  // Snapshot of the output type the result was made in (stale-label guard).
  const [resultExt, setResultExt] = useState<'jpg' | 'png' | null>(null);
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  // Depth slice (17 Dec 2026): optional exact-KB target + stale-result
  // invalidation on any option change.
  const [targetKbInput, setTargetKbInput] = useState('');
  const [resultTarget, setResultTarget] = useState<{ kb: number; met: boolean } | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  function invalidateResult(): void {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    resultUrlRef.current = null;
    setResultUrl(null);
    setResultExt(null);
    setDims(null);
    setResultTarget(null);
  }

  function handleFile(next: File | null, which: 'photo' | 'signature'): void {
    invalidateResult();
    setError(null);
    if (!next) {
      if (which === 'photo') setPhoto(null);
      else setSignature(null);
      return;
    }
    if (!next.type.startsWith('image/')) {
      setError('not-image');
      return;
    }
    if (isOverLimit(next)) {
      setError('too-big');
      return;
    }
    if (which === 'photo') setPhoto(next);
    else setSignature(next);
  }

  async function handleMerge(): Promise<void> {
    if (!photo || !signature) return;
    const parsed = parseMaxKbInput(targetKbInput);
    if (parsed.invalid) {
      setError('bad-target');
      return;
    }
    if (parsed.kb !== null && outputType === 'image/png') {
      setError('target-needs-jpg');
      return;
    }
    setBusy(true);
    setError(null);
    invalidateResult();
    try {
      const render = (quality: number) => renderMergedPhotoSignature(photo, signature, {
        arrangement,
        signatureWidthPct: sigWidthPct,
        outputType,
        quality,
      });
      let result = await render(0.92);
      if (parsed.kb !== null && result.blob.size > parsed.kb * 1024) {
        const encoded = await encodeUnderTarget(async (quality) => (await render(quality)).blob, parsed.kb * 1024);
        result = { ...result, blob: encoded.blob };
        setResultTarget({ kb: parsed.kb, met: encoded.met });
      } else if (parsed.kb !== null) {
        setResultTarget({ kb: parsed.kb, met: true });
      }
      setResultBytes(result.blob.size);
      setResultExt(outputType === 'image/png' ? 'png' : 'jpg');
      setDims({ width: result.width, height: result.height });
      const url = URL.createObjectURL(result.blob);
      resultUrlRef.current = url;
      setResultUrl(url);
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  const ext = resultExt ?? (outputType === 'image/png' ? 'png' : 'jpg');
  const downloadName = photo ? `${baseName(photo.name)}-with-signature.${ext}` : `photo-with-signature.${ext}`;

  return (
    <ToolSection
      id="merge-photo-signature-title"
      titleBn="ছবি ও স্বাক্ষর এক করুন"
      titleEn="Merge photo and signature"
      descBn="ছবি ও স্বাক্ষর এক ফাইলে জোড়া দিন — স্বাক্ষর ছবির নিচে বা নিচে-ডানে বসবে।"
      descEn="Combine a photo and a signature into one file — the signature goes below the photo or at the bottom-right."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="merge-photo-file">{t({ bn: 'ছবির ফাইল', en: 'Photo file' })}</label>
          <input id="merge-photo-file" style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null, 'photo')} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="merge-sig-file">{t({ bn: 'স্বাক্ষরের ফাইল', en: 'Signature file' })}</label>
          <input id="merge-sig-file" style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null, 'signature')} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="merge-arrangement">{t({ bn: 'স্বাক্ষরের জায়গা', en: 'Signature placement' })}</label>
          <select id="merge-arrangement" style={inputStyle} value={arrangement} onChange={(e) => { invalidateResult(); setArrangement(e.target.value as MergeArrangement); }}>
            {ARRANGEMENTS.map((a) => (
              <option key={a.value} value={a.value}>{t({ bn: a.bn, en: a.en })}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="merge-output">{t({ bn: 'ডাউনলোডের ধরন', en: 'Download format' })}</label>
          <select id="merge-output" style={inputStyle} value={outputType} onChange={(e) => { invalidateResult(); setOutputType(e.target.value as 'image/jpeg' | 'image/png'); }}>
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="merge-sig-width">
          {t({ bn: 'স্বাক্ষরের প্রস্থ (ছবির প্রস্থের শতাংশ)', en: 'Signature width (% of photo width)' })} — {sigWidthPct}%
        </label>
        <input id="merge-sig-width" style={{ width: '100%' }} type="range" min={10} max={100} value={sigWidthPct} onChange={(e) => { invalidateResult(); setSigWidthPct(Number(e.target.value)); }} />
      </div>
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="merge-target-kb">
          {t({ bn: 'সর্বোচ্চ ফাইল আকার (KB) — ঐচ্ছিক', en: 'Maximum file size (KB) — optional' })}
        </label>
        <input id="merge-target-kb" style={inputStyle} type="text" inputMode="decimal" placeholder="100"
          value={targetKbInput}
          onChange={(e) => { invalidateResult(); setTargetKbInput(e.target.value); }} />
        <p style={noteStyle}>
          {t({
            bn: 'আবেদনের ফর্মে যেমন ১০০ KB-এর নিচে ছবি চায় — মাপ ঠিক রেখে JPG মান কমিয়ে আকার সীমার নিচে আনা হবে (PNG-তে এই সীমা দেওয়া যায় না)। ফাঁকা রাখলে কোনো সীমা থাকবে না।',
            en: 'Application forms often ask for a photo under e.g. 100 KB — the dimensions stay the same and the JPG quality is lowered to fit (this limit cannot be applied to PNG). Leave blank for no limit.',
          })}
        </p>
      </div>
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleMerge()} loading={busy} disabled={!photo || !signature}>
          {t({ bn: 'এক করুন', en: 'Merge' })}
        </Button>
      </div>
      <PrivacyNote />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image'
            ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG, WebP or similar).' })
            : error === 'bad-target'
              ? t({ bn: 'সর্বোচ্চ আকার ঠিক নেই — ০-এর বেশি একটি সংখ্যা দিন (যেমন 100), অথবা ফাঁকা রাখুন।', en: 'The maximum size is not valid — enter a number above 0 (e.g. 100), or leave it blank.' })
              : error === 'target-needs-jpg'
                ? t({ bn: 'KB সীমা দিলে ফরম্যাট JPG বাছুন — PNG-র মান কমিয়ে আকার ছোট করা যায় না।', en: 'Choose JPG format when setting a KB limit — a PNG cannot be shrunk by lowering quality.' })
                : error === 'too-big'
              ? t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 10 MB — choose a smaller file.' })
              : t({ bn: 'এক করা যায়নি — ফাইল দুটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not merge — the files may be corrupt or in an unsupported format.' })}
        </p>
      ) : null}
      {resultUrl && dims ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'তৈরি হয়েছে: ', en: 'Ready: ' })}
              {dims.width}×{dims.height}
              {t({ bn: ' পিক্সেল', en: ' px' })}
            </strong>
          </p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'ছবির আকার', en: 'Photo size' })} value={photo ? formatBytes(photo.size) : '—'} />
            <Tile label={t({ bn: 'নতুন আকার', en: 'New size' })} value={formatBytes(resultBytes)} />
            <Tile label={t({ bn: 'আকার (পিক্সেল)', en: 'Dimensions (px)' })} value={`${dims.width}×${dims.height}`} />
          </div>
          {resultTarget ? (
            <p style={{ margin: '0 0 6px', fontSize: 14, color: resultTarget.met ? undefined : '#b3261e' }}>
              {resultTarget.met
                ? t({ bn: `আকার ${resultTarget.kb} KB সীমার নিচে আছে।`, en: `The file is under the ${resultTarget.kb} KB limit.` })
                : t({ bn: `সতর্কতা: সর্বনিম্ন মানেও ফাইলটি ${resultTarget.kb} KB-এর নিচে আনা যায়নি — এটাই সবচেয়ে ছোট সংস্করণ।`, en: `Warning: even at the lowest quality the file could not be brought under ${resultTarget.kb} KB — this is the smallest version.` })}
            </p>
          ) : null}
          <img src={resultUrl} alt={t({ bn: 'ছবি ও স্বাক্ষর এক করা প্রিভিউ', en: 'Preview of the merged photo and signature' })} style={previewStyle} />
          <a ref={downloadRef} href={resultUrl} download={downloadName} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </ToolSection>
  );
}
