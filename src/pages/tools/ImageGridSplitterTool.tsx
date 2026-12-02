// Eduvelto — Image Grid Splitter tool UI (2 Dec 2026).
//
// Upload an image, pick rows × cols (2×2 to 5×5), and the browser
// splits it on a canvas into equal pieces — each with its own PNG
// download. The file never leaves the device. Grid geometry lives in
// src/lib/tools/imageTools.ts.
import { useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { MAX_IMAGE_FILE_BYTES, gridCells, type GridCell } from '../../lib/tools/imageTools';

const ROW_COL_OPTIONS = [2, 3, 4, 5];

interface Piece {
  cell: GridCell;
  url: string;
}

const previewGridStyle = (cols: number): CSSProperties => ({
  display: 'grid',
  gridTemplateColumns: `repeat(${cols}, 1fr)`,
  gap: 8,
  marginTop: 12,
});

export function ImageGridSplitterTool() {
  const { t } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [rows, setRows] = useState('2');
  const [cols, setCols] = useState('2');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sourceSize, setSourceSize] = useState<{ width: number; height: number } | null>(null);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const imageRef = useRef<HTMLImageElement | null>(null);

  function handleFile(next: File | null): void {
    setError(null);
    setPieces([]);
    setSourceSize(null);
    imageRef.current = null;
    if (!next) {
      setFile(null);
      setFileName('');
      return;
    }
    if (next.size > MAX_IMAGE_FILE_BYTES) {
      setFile(null);
      setFileName('');
      setError('too-big');
      return;
    }
    if (!next.type.startsWith('image/')) {
      setFile(null);
      setFileName('');
      setError('not-image');
      return;
    }
    setFile(next);
    setFileName(next.name);
    const url = URL.createObjectURL(next);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      imageRef.current = img;
      setSourceSize({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setFile(null);
      setFileName('');
      setError('unreadable');
    };
    img.src = url;
  }

  async function handleSplit(): Promise<void> {
    const img = imageRef.current;
    if (!img || !sourceSize) return;
    const cells = gridCells(sourceSize.width, sourceSize.height, Number(rows), Number(cols));
    if (!cells) {
      setError('bad-grid');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const next: Piece[] = [];
      for (const cell of cells) {
        const canvas = document.createElement('canvas');
        canvas.width = cell.width;
        canvas.height = cell.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no-canvas');
        ctx.drawImage(img, cell.x, cell.y, cell.width, cell.height, 0, 0, cell.width, cell.height);
        const url = await new Promise<string>((resolve, reject) => {
          canvas.toBlob((blob) => {
            if (!blob) {
              reject(new Error('encode-failed'));
              return;
            }
            resolve(URL.createObjectURL(blob));
          }, 'image/png');
        });
        next.push({ cell, url });
      }
      setPieces(next);
    } catch {
      setError('split-failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolSection id="image-grid-splitter-title" titleBn="ছবি গ্রিড স্প্লিটার" titleEn="Image Grid Splitter"
      descBn="একটি ছবিকে সমান গ্রিডে ভাগ করে আলাদা আলাদা ছবি ডাউনলোড করুন — পোস্ট ও পাজলের জন্য।"
      descEn="Split one image into an equal grid and download each piece — for posts and puzzles.">
      <p style={noteStyle}>
        {t({
          bn: 'ছবি আপনার ডিভাইসেই থাকে — কোথাও আপলোড হয় না। ভাগ করা হয় আপনার ব্রাউজারেই।',
          en: 'Your image stays on your device — nothing is uploaded. The split happens in your browser.',
        })}
      </p>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="grid-file">
            {t({ bn: 'ছবির ফাইল', en: 'Image file' })}
          </label>
          <input id="grid-file" style={inputStyle} type="file" accept="image/*"
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
          {fileName ? (
            <p style={noteStyle}>
              {t({ bn: 'ফাইল: ', en: 'File: ' })}{fileName}
              {sourceSize ? ` (${sourceSize.width}×${sourceSize.height})` : ''}
            </p>
          ) : null}
        </div>
        <div>
          <label style={labelStyle} htmlFor="grid-rows">
            {t({ bn: 'সারি', en: 'Rows' })}
          </label>
          <select id="grid-rows" style={inputStyle} value={rows} onChange={(e) => setRows(e.target.value)}>
            {ROW_COL_OPTIONS.map((n) => (
              <option key={n} value={String(n)}>{n}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="grid-cols">
            {t({ bn: 'কলাম', en: 'Columns' })}
          </label>
          <select id="grid-cols" style={inputStyle} value={cols} onChange={(e) => setCols(e.target.value)}>
            {ROW_COL_OPTIONS.map((n) => (
              <option key={n} value={String(n)}>{n}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          disabled={busy || !file || !sourceSize}
          onClick={() => void handleSplit()}>
          {busy
            ? t({ bn: 'ভাগ করা হচ্ছে…', en: 'Splitting…' })
            : t({ bn: `ভাগ করুন (${rows}×${cols})`, en: `Split (${rows}×${cols})` })}
        </button>
      </div>

      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'too-big'
            ? t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 10 MB — choose a smaller file.' })
            : error === 'not-image'
              ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG, WebP or similar).' })
              : error === 'unreadable'
                ? t({ bn: 'ছবিটি পড়া যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not read the image — it may be corrupt or in an unsupported format.' })
                : error === 'bad-grid'
                  ? t({ bn: 'সারি ও কলাম ২ থেকে ৫-এর মধ্যে হতে হবে।', en: 'Rows and columns must be between 2 and 5.' })
                  : t({ bn: 'ছবি ভাগ করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not split the image — try again.' })}
        </p>
      ) : null}

      {pieces.length > 0 ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'ভাগ করা হয়েছে — প্রতিটি টুকরো আলাদাভাবে ডাউনলোড করুন', en: 'Split done — download each piece separately' })}
            </strong>
          </p>
          <div style={previewGridStyle(Number(cols))}>
            {pieces.map((piece) => (
              <div key={piece.cell.index}
                style={{ border: '1px solid var(--line)', borderRadius: 8, overflow: 'hidden', background: 'var(--surface)' }}>
                <img src={piece.url}
                  alt={t({ bn: `টুকরো ${piece.cell.row + 1} সারি, ${piece.cell.col + 1} কলাম`, en: `Piece row ${piece.cell.row + 1}, column ${piece.cell.col + 1}` })}
                  style={{ display: 'block', width: '100%', height: 'auto' }} />
                <div style={{ padding: 8, textAlign: 'center' }}>
                  <a className="ev-btn ev-btn-outline"
                    style={{ minHeight: 36, padding: '6px 12px', fontSize: 14, display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
                    href={piece.url}
                    download={`piece-row-${piece.cell.row + 1}-col-${piece.cell.col + 1}.png`}>
                    {t({ bn: 'ডাউনলোড', en: 'Download' })}
                  </a>
                </div>
              </div>
            ))}
          </div>
          <p style={noteStyle}>
            {t({
              bn: 'প্রতিটি টুকরো PNG ছবি হিসেবে ডাউনলোড হয়।',
              en: 'Each piece downloads as a PNG image.',
            })}
          </p>
        </div>
      ) : null}
    </ToolSection>
  );
}
