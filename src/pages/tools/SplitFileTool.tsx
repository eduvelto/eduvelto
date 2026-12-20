// Eduvelto — Split File tool UI (6 Dec 2026, Files batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: splitPlan() + partFileName() in src/lib/tools/splitFile.ts
// (Blob.slice in the page). Splits a large file into numbered parts
// of the size you choose, to fit email or upload limits. Parts are
// named file.001, file.002 and so on, and can be joined again with
// the Join Files tool. The file is cut into consecutive pieces with
// nothing added or removed — the parts add up exactly to the
// original. 100% in-browser; the file is not uploaded.
import { useState, type CSSProperties } from 'react';
import JSZip from 'jszip';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { parsePartSizeMB, splitPlan, SPLIT_MAX_PARTS, type SplitPlan } from '../../lib/tools/splitFile';
import { downloadBlob, formatFileSize } from '../../lib/tools/pdfSample';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const optionLabelStyle: CSSProperties = {
  display: 'block',
  margin: '12px 0 4px',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--tool-primary, #0a3d2c)',
};

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const smallButtonStyle: CSSProperties = {
  minHeight: 36,
  padding: '0 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 14,
  whiteSpace: 'nowrap',
};

export function SplitFileTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<'size' | 'count'>('size');
  const [partSizeText, setPartSizeText] = useState('10');
  const [countText, setCountText] = useState('4');
  const [plan, setPlan] = useState<SplitPlan | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setPlan(null);
  }

  function addFile(list: FileList | null): void {
    const picked = list?.[0];
    if (!picked) return;
    clearResults();
    setFile(picked);
  }

  function makeSample(): void {
    clearResults();
    const line = 'Eduvelto sample line — split me into parts.\n';
    setFile(new File([line.repeat(4000)], 'eduvelto-sample.txt', { type: 'text/plain' }));
    setMode('size');
    setPartSizeText('0.05');
  }

  function handleSplit(): void {
    clearResults();
    if (!file) return;
    try {
      let next: SplitPlan;
      if (mode === 'size') {
        const partSizeBytes = parsePartSizeMB(partSizeText);
        if (partSizeBytes === null) {
          setError(t({ bn: 'অংশের আকার মেগাবাইটে সংখ্যায় লিখুন (যেমন 10)।', en: 'Write the part size in megabytes as a number (for example 10).' }));
          return;
        }
        next = splitPlan(file.name, file.size, { kind: 'size', partSizeBytes });
      } else {
        const count = parseLocalizedNumber(countText) ?? Number.NaN; // Bangla digits (৩) accepted like the size field
        if (!Number.isInteger(count) || count < 1) {
          setError(t({ bn: 'অংশের সংখ্যাটি ১ বা তার বেশি পূর্ণসংখ্যায় লিখুন।', en: 'Write the number of parts as a whole number of 1 or more.' }));
          return;
        }
        next = splitPlan(file.name, file.size, { kind: 'count', count });
      }
      setPlan(next);
      setDone(
        t({
          bn: `${formatFileSize(file.size)} ফাইল ${next.partCount}টি অংশে ভাগ হয়েছে।`,
          en: `Split a ${formatFileSize(file.size)} file into ${next.partCount} part(s).`,
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'ভাগ করা যায়নি — সেটিংস দেখে আবার চেষ্টা করুন।', en: 'Could not split — check the settings and try again.' }));
    }
  }

  async function downloadAllAsZip(): Promise<void> {
    if (!file || !plan) return;
    setBusy(true);
    try {
      const zip = new JSZip();
      for (const part of plan.parts) {
        zip.file(part.name, file.slice(part.start, part.end));
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(`${file.name}-parts.zip`, blob);
    } catch {
      setError(t({ bn: 'ZIP তৈরি করা যায়নি — অংশগুলো একটি একটি করে নিন।', en: 'The ZIP could not be made — download the parts one by one.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ফাইল ভাগ করুন" titleEn="Split File" descBn="বড় ফাইলকে আপনার পছন্দের মাপের অংশে ভাগ করুন — ইমেইল বা আপলোডের সীমা পেরোতে। পরে Join Files দিয়ে আবার জোড়া দিন।" descEn="Split a large file into numbered parts of the size you choose, to fit email or upload limits. Join them again later." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={() => { setFile(null); clearResults(); }}
        onRun={handleSplit}
        runDisabled={file === null}
        busy={busy}
        runLabelBn="ফাইল ভাগ করুন"
        runLabelEn="Split the file"
        busyLabelBn="ভাগ করা হচ্ছে…"
        busyLabelEn="Splitting…"
        noteBn="অংশগুলোতে কিছু যোগ বা বাদ যায় না — একসাথে করলে হুবহু আসল ফাইলটি ফিরে আসে।"
        noteEn="Nothing is added or removed — put back together in order, the parts are identical to the original."
        dropZone={
          <PdfBatchDropZone
            inputId="split-file-file"
            labelBn="ফাইল এখানে ছাড়ুন"
            labelEn="Drop your file here"
            hintBn="একবারে একটি ফাইল — ভিডিও, আর্কাইভ, ডিস্ক ইমেজ বা ব্যাকআপ, যা-ই হোক।"
            hintEn="One file at a time — videos, archives, disk images or backups, whatever it is."
            accept="*/*"
            onFiles={(list) => addFile(list)}
            below={
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={makeSample}>
                  {t({ bn: 'নমুনা ফাইল দিয়ে চেষ্টা করুন', en: 'Try with a sample file' })}
                </button>
              </div>
            }
          />
        }
        options={
          <>
            <span style={optionLabelStyle}>{t({ bn: 'ভাগ করার নিয়ম', en: 'How to split' })}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8, fontSize: 15 }}>
              <label>
                <input type="radio" name="split-mode" checked={mode === 'size'} onChange={() => { setMode('size'); clearResults(); }} style={{ marginRight: 8 }} />
                {t({ bn: 'প্রতিটি অংশের আকার দিয়ে', en: 'By part size' })}
              </label>
              <label>
                <input type="radio" name="split-mode" checked={mode === 'count'} onChange={() => { setMode('count'); clearResults(); }} style={{ marginRight: 8 }} />
                {t({ bn: 'অংশের সংখ্যা দিয়ে', en: 'By number of parts' })}
              </label>
            </div>
            {mode === 'size' ? (
              <>
                <label style={optionLabelStyle} htmlFor="split-part-size">
                  {t({ bn: 'প্রতিটি অংশের আকার (MB)', en: 'Part size (MB)' })}
                </label>
                <input
                  id="split-part-size"
                  style={inputStyle}
                  type="text"
                  inputMode="decimal"
                  value={partSizeText}
                  onChange={(e) => { setPartSizeText(e.target.value); clearResults(); }}
                />
              </>
            ) : (
              <>
                <label style={optionLabelStyle} htmlFor="split-count">
                  {t({ bn: 'অংশের সংখ্যা', en: 'Number of parts' })}
                </label>
                <input
                  id="split-count"
                  style={inputStyle}
                  type="text"
                  inputMode="numeric"
                  value={countText}
                  onChange={(e) => { setCountText(e.target.value); clearResults(); }}
                />
              </>
            )}
            <p style={noteStyle}>
              {t({
                bn: `সর্বোচ্চ ${SPLIT_MAX_PARTS}টি অংশ করা যায়। প্রতিটি অংশের নাম হয় আসল নামের সঙ্গে .001, .002 — যেমন file.001 — যা বেশিরভাগ জোড়া দেওয়ার টুলই চেনে।`,
                en: `Up to ${SPLIT_MAX_PARTS} parts can be made. Each part keeps the full original name plus .001, .002 and so on, which is the convention most joining tools understand.`,
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {plan && file ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <ol style={{ margin: '0 0 8px', paddingLeft: 22, fontSize: 15, lineHeight: 1.9 }}>
              {plan.parts.map((part) => (
                <li key={part.name} style={{ marginBottom: 6 }}>
                  <span style={{ wordBreak: 'break-all' }}>{part.name} — {formatFileSize(part.size)}</span>
                  <button
                    type="button"
                    style={{ ...smallButtonStyle, marginLeft: 8 }}
                    onClick={() => downloadBlob(part.name, file.slice(part.start, part.end))}
                  >
                    {t({ bn: 'ডাউনলোড', en: 'Download' })}
                  </button>
                </li>
              ))}
            </ol>
            {plan.parts.length > 1 ? (
              <div style={{ marginTop: 14 }}>
                <RewardedAdButton lang={lang} onFreeDownload={() => void downloadAllAsZip()} />
              </div>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
    </section>
  );
}
