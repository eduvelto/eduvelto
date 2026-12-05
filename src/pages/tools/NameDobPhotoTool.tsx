// Eduvelto — Name + DOB on photo tool UI (pi7 image-tools build, 5 Dec 2026).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Writes the name and date of birth onto a photo via canvas — 100% in
// the browser, the photo never leaves the device. No AI involved.

import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { renderNameDobPhoto, type NameDobPosition, type NameDobTextColour } from '../../lib/tools/nameDobPhoto';
import { formatBytes } from '../../lib/tools/imageCanvas';
import { ToolSection } from './eduToolUi';
import {
  inputStyle, labelStyle, gridStyle, noteStyle, errorStyle, resultStyle,
  Tile, tileGridStyle, PrivacyNote, isOverLimit, previewStyle,
} from './toolShared';

const POSITIONS: { value: NameDobPosition; bn: string; en: string }[] = [
  { value: 'bottom-left', bn: 'নিচে বামে', en: 'Bottom left' },
  { value: 'bottom-centre', bn: 'নিচে মাঝখানে', en: 'Bottom centre' },
  { value: 'top-centre', bn: 'উপরে মাঝখানে', en: 'Top centre' },
];

const COLOURS: { value: NameDobTextColour; bn: string; en: string }[] = [
  { value: 'white', bn: 'সাদা', en: 'White' },
  { value: 'black', bn: 'কালো', en: 'Black' },
  { value: 'yellow', bn: 'হলুদ', en: 'Yellow' },
];

function baseName(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name || 'photo';
}

export function NameDobPhotoTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [position, setPosition] = useState<NameDobPosition>('bottom-left');
  const [fontSize, setFontSize] = useState('36');
  const [colour, setColour] = useState<NameDobTextColour>('white');
  const [darkStrip, setDarkStrip] = useState(true);
  const [outputType, setOutputType] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBytes, setResultBytes] = useState(0);
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  function handleFile(next: File | null): void {
    setResultUrl(null);
    setDims(null);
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

  async function handleApply(): Promise<void> {
    if (!file) return;
    if (!name.trim()) {
      setError('no-name');
      return;
    }
    const size = Number(fontSize);
    if (!Number.isFinite(size) || size < 12 || size > 200) {
      setError('bad-size');
      return;
    }
    setBusy(true);
    setError(null);
    setResultUrl(null);
    setDims(null);
    try {
      const result = await renderNameDobPhoto(file, {
        name,
        dobIso: dob || undefined,
        position,
        fontSize: size,
        colour,
        darkStrip,
        outputType,
      });
      setResultBytes(result.blob.size);
      setDims({ width: result.width, height: result.height });
      setResultUrl(URL.createObjectURL(result.blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  const ext = outputType === 'image/png' ? 'png' : 'jpg';
  const downloadName = file ? `${baseName(file.name)}-name-dob.${ext}` : `photo-name-dob.${ext}`;

  return (
    <ToolSection
      id="name-dob-photo-title"
      titleBn="ছবিতে নাম ও জন্মতারিখ বসান"
      titleEn="Add name & date of birth on photo"
      descBn="আবেদনের ছবিতে নাম ও জন্মতারিখ লিখুন — জন্মতারিখ dd-mm-yyyy আকারে দেখাবে। ছবি আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।"
      descEn="Write a name and date of birth on a photo — the date shows as dd-mm-yyyy. The photo stays on your device and is never uploaded."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="name-dob-file">{t({ bn: 'ছবির ফাইল', en: 'Photo file' })}</label>
          <input id="name-dob-file" style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="name-dob-name">{t({ bn: 'নাম', en: 'Name' })}</label>
          <input id="name-dob-name" style={inputStyle} type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={t({ bn: 'যেমন: আলী হাসান', en: 'e.g. Ali Hasan' })} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="name-dob-dob">{t({ bn: 'জন্মতারিখ', en: 'Date of birth' })}</label>
          <input id="name-dob-dob" style={inputStyle} type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="name-dob-position">{t({ bn: 'লেখার জায়গা', en: 'Text position' })}</label>
          <select id="name-dob-position" style={inputStyle} value={position} onChange={(e) => setPosition(e.target.value as NameDobPosition)}>
            {POSITIONS.map((p) => (
              <option key={p.value} value={p.value}>{t({ bn: p.bn, en: p.en })}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="name-dob-size">{t({ bn: 'অক্ষরের আকার (পিক্সেল)', en: 'Font size (pixels)' })}</label>
          <input id="name-dob-size" style={inputStyle} type="number" min="12" max="200" step="1" inputMode="numeric" value={fontSize} onChange={(e) => setFontSize(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="name-dob-colour">{t({ bn: 'লেখার রং', en: 'Text colour' })}</label>
          <select id="name-dob-colour" style={inputStyle} value={colour} onChange={(e) => setColour(e.target.value as NameDobTextColour)}>
            {COLOURS.map((c) => (
              <option key={c.value} value={c.value}>{t({ bn: c.bn, en: c.en })}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="name-dob-output">{t({ bn: 'ডাউনলোডের ধরন', en: 'Download format' })}</label>
          <select id="name-dob-output" style={inputStyle} value={outputType} onChange={(e) => setOutputType(e.target.value as 'image/jpeg' | 'image/png')}>
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 4 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, minHeight: 44 }}>
            <input type="checkbox" checked={darkStrip} onChange={(e) => setDarkStrip(e.target.checked)} />
            {t({ bn: 'লেখার পেছনে গাঢ় পট্টি দিন', en: 'Dark strip behind the text' })}
          </label>
        </div>
      </div>
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleApply()} loading={busy} disabled={!file}>
          {t({ bn: 'ছবিতে বসান', en: 'Add to photo' })}
        </Button>
      </div>
      <PrivacyNote />
      <p style={noteStyle}>{t({ bn: 'জন্মতারিখ না দিলে শুধু নাম বসবে।', en: 'If you skip the date of birth, only the name is added.' })}</p>
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image'
            ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG, WebP or similar).' })
            : error === 'too-big'
              ? t({ bn: 'ছবিটি ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'The photo is over 10 MB — choose a smaller photo.' })
              : error === 'no-name'
                ? t({ bn: 'নাম লিখুন — নাম ছাড়া ছবিতে কিছু বসানো যাবে না।', en: 'Enter a name — nothing can be added without one.' })
                : error === 'bad-size'
                  ? t({ bn: 'অক্ষরের আকার ১২ থেকে ২০০ পিক্সেলের মধ্যে দিন।', en: 'Font size must be between 12 and 200 pixels.' })
                  : t({ bn: 'ছবিতে লেখা বসানো যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not add the text — the file may be corrupt or in an unsupported format.' })}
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
            <Tile label={t({ bn: 'আগের আকার', en: 'Original size' })} value={file ? formatBytes(file.size) : '—'} />
            <Tile label={t({ bn: 'নতুন আকার', en: 'New size' })} value={formatBytes(resultBytes)} />
            <Tile label={t({ bn: 'আকার (পিক্সেল)', en: 'Dimensions (px)' })} value={`${dims.width}×${dims.height}`} />
          </div>
          <img src={resultUrl} alt={t({ bn: 'নাম ও জন্মতারিখসহ ছবির প্রিভিউ', en: 'Preview of the photo with name and date of birth' })} style={previewStyle} />
          <a ref={downloadRef} href={resultUrl} download={downloadName} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </ToolSection>
  );
}
