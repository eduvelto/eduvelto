// Eduvelto — Duplicate File Finder tool UI (6 Dec 2026, Files batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: findDuplicates() + sha256Hex() in
// src/lib/tools/duplicateFileFinder.ts (SubtleCrypto SHA-256).
// Finds files with exactly the same content, whatever their names,
// by comparing SHA-256 fingerprints. Only files of equal size are
// fingerprinted, so it stays quick. Results are grouped; the tool
// only reports — it never deletes anything. A photo saved at a
// different size or quality is a different file: only byte-for-byte
// copies are grouped. 100% in-browser; files never leave your
// computer.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout } from './PdfBatchLayout';
import { MultiFileDropZone } from './MultiFileDropZone';
import RewardedAdButton from '../../components/RewardedAdButton';
import { duplicatesCsv, findDuplicates, type DuplicateGroup } from '../../lib/tools/duplicateFileFinder';
import { downloadBlob, formatFileSize } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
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
};

export function DuplicateFileFinderTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [groups, setGroups] = useState<DuplicateGroup[]>([]);
  const [searched, setSearched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setGroups([]);
    setSearched(false);
    setProgress('');
  }

  function addFiles(list: FileList | null): void {
    const picked = list ? Array.from(list) : [];
    if (picked.length === 0) return;
    clearResults();
    setFiles((prev) => [...prev, ...picked]);
  }

  function removeFile(index: number): void {
    clearResults();
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function makeSamples(): void {
    clearResults();
    const a = new File(['The quick brown fox jumps over the lazy dog.\n'], 'photo-a.txt', { type: 'text/plain' });
    const b = new File(['The quick brown fox jumps over the lazy dog.\n'], 'photo-copy.txt', { type: 'text/plain' });
    const c = new File(['Something else entirely.\n'], 'notes.txt', { type: 'text/plain' });
    setFiles((prev) => [...prev, a, b, c]);
  }

  async function handleFind(): Promise<void> {
    clearResults();
    if (files.length < 2) return;
    setBusy(true);
    try {
      const inputs = [];
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        setProgress(t({ bn: `${i + 1}/${files.length} ফাইল পড়া হচ্ছে…`, en: `Reading file ${i + 1} of ${files.length}…` }));
        inputs.push({ name: file.name, size: file.size, bytes: new Uint8Array(await file.arrayBuffer()) });
      }
      setProgress(t({ bn: 'ফিঙ্গারপ্রিন্ট মেলানো হচ্ছে…', en: 'Comparing fingerprints…' }));
      const found = await findDuplicates(inputs);
      setGroups(found);
      setSearched(true);
      const copies = found.reduce((sum, g) => sum + g.files.length - 1, 0);
      setDone(
        found.length === 0
          ? t({ bn: `কোনো ডুপ্লিকেট পাওয়া যায়নি — ${files.length}টি ফাইলের প্রতিটিই আলাদা।`, en: `No duplicates found — all ${files.length} files are different.` })
          : t({ bn: `${found.length}টি ডুপ্লিকেট গ্রুপ পাওয়া গেছে — মোট ${copies}টি বাড়তি কপি।`, en: `${found.length} duplicate group(s) found — ${copies} extra copie(s) in total.` }),
      );
    } catch {
      setError(t({ bn: 'ফাইলগুলো পড়া যায়নি — আবার চেষ্টা করুন।', en: 'The files could not be read — try again.' }));
    } finally {
      setBusy(false);
      setProgress('');
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ডুপ্লিকেট ফাইল খুঁজুন" titleEn="Duplicate File Finder" descBn="নাম যাই হোক, একই বিষয়বস্তুর ফাইলগুলো খুঁজুন — SHA-256 ফিঙ্গারপ্রিন্ট দিয়ে। ফাইল আপনার কম্পিউটার ছাড়ে না।" descEn="Find files with exactly the same content, whatever their names, by comparing SHA-256 fingerprints. Files never leave your computer." />
      <PdfBatchLayout
        hasFile={files.length > 0}
        onRemoveFiles={() => { setFiles([]); clearResults(); }}
        onRun={() => void handleFind()}
        runDisabled={files.length < 2}
        busy={busy}
        runLabelBn="ডুপ্লিকেট খুঁজুন"
        runLabelEn="Find duplicates"
        busyLabelBn="খোঁজা হচ্ছে…"
        busyLabelEn="Searching…"
        noteBn="শুধু একই আকারের ফাইলগুলোর ফিঙ্গারপ্রিন্ট নেওয়া হয় — তাই দ্রুত কাজ হয়।"
        noteEn="Only files of equal size are fingerprinted, so it stays quick."
        dropZone={
          <MultiFileDropZone
            inputId="duplicate-files"
            labelBn="ফাইলগুলো এখানে ছাড়ুন"
            labelEn="Drop the files here"
            hintBn="একটি ফোল্ডারের সব ফাইল একসাথে যোগ করুন — কমপক্ষে ২টি ফাইল লাগবে।"
            hintEn="Add a whole folder's worth at once — at least 2 files are needed."
            onFiles={(list) => addFiles(list)}
            below={
              <>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={makeSamples}>
                    {t({ bn: 'নমুনা ফাইল দিয়ে চেষ্টা করুন', en: 'Try with sample files' })}
                  </button>
                </div>
                {files.length > 0 ? (
                  <ol style={{ margin: '12px 0 0', paddingLeft: 22, fontSize: 15, lineHeight: 1.9 }}>
                    {files.map((file, i) => (
                      <li key={`${file.name}-${i}`} style={{ marginBottom: 6 }}>
                        <span style={{ wordBreak: 'break-all' }}>{file.name} — {formatFileSize(file.size)}</span>
                        <button type="button" style={{ ...smallButtonStyle, marginLeft: 8 }} onClick={() => removeFile(i)} aria-label={t({ bn: 'সরান', en: 'Remove' })}>×</button>
                      </li>
                    ))}
                  </ol>
                ) : null}
              </>
            }
          />
        }
        options={
          <>
            <p style={noteStyle}>
              {t({
                bn: 'SHA-256 ফিঙ্গারপ্রিন্ট হলো ফাইলের প্রতিটি বাইট থেকে হিসাব করা ৬৪ অক্ষরের একটি কোড। দুটি ফাইলের ফিঙ্গারপ্রিন্ট এক হলে তাদের বিষয়বস্তু এক — এক বাইট বদলালেই কোডটি পুরোপুরি বদলে যায়।',
                en: 'A SHA-256 fingerprint is a 64-character code computed from every byte of a file. Two files with the same fingerprint have identical content; change one byte and the code changes completely.',
              })}
            </p>
            <p style={noteStyle}>
              {t({
                bn: 'এই টুল কিছু মুছে না — শুধু জানায়। কোন কপিটি রাখবেন, সেটি আপনার ফাইল ম্যানেজারে ঠিক করুন।',
                en: 'This tool deletes nothing — it only reports. You decide which copies to delete in your file manager.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {busy && progress ? <p style={{ marginTop: 14, fontSize: 14 }}>{progress}</p> : null}
        {searched ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {groups.map((group, gi) => (
              <div key={group.hash} style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
                <p style={{ margin: '0 0 4px', fontSize: 15 }}>
                  <strong>{t({ bn: `গ্রুপ ${gi + 1}`, en: `Group ${gi + 1}` })}</strong> — {group.files.length} {t({ bn: 'টি ফাইল', en: 'files' })}, {formatFileSize(group.size)}
                </p>
                <p style={{ margin: '0 0 6px', fontFamily: 'monospace', fontSize: 12, wordBreak: 'break-all' }}>SHA-256: {group.hash}</p>
                <ul style={{ margin: '0 0 4px', paddingLeft: 22, fontSize: 15, lineHeight: 1.8 }}>
                  {group.files.map((f) => (
                    <li key={f.name} style={{ wordBreak: 'break-all' }}>{f.name}</li>
                  ))}
                </ul>
              </div>
            ))}
            {groups.length > 0 ? (
              <div style={{ marginTop: 14 }}>
                <RewardedAdButton
                  lang={lang}
                  onFreeDownload={() => downloadBlob('duplicate-files.csv', new Blob([duplicatesCsv(groups)], { type: 'text/csv' }))}
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
    </section>
  );
}
