// Eduvelto — Join Files tool UI (6 Dec 2026, Files batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: joinPlan() + naturalCompare() in src/lib/tools/joinFiles.ts
// (Blob parts concatenated in the page). Joins numbered parts
// (.001, .002 and so on) back into the original file, in the right
// order, with a check for missing parts. Parts are sorted in
// natural order, so part 2 comes before part 10, and a missing part
// is reported before anything is joined. Drag the list to reorder,
// or use the name order. 100% in-browser; the parts are never
// uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import { MultiFileDropZone } from './MultiFileDropZone';
import RewardedAdButton from '../../components/RewardedAdButton';
import { joinPlan, type JoinOrder, type JoinPartInput } from '../../lib/tools/joinFiles';
import { downloadBlob, formatFileSize } from '../../lib/tools/pdfSample';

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
  color: '#0a3d2c',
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

export function JoinFilesTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [order, setOrder] = useState<JoinOrder>('name');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [missing, setMissing] = useState<number[]>([]);
  const [outputName, setOutputName] = useState('');

  function clearResults(): void {
    setError(null);
    setDone(null);
    setMissing([]);
    setOutputName('');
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

  function moveFile(index: number, delta: number): void {
    clearResults();
    setFiles((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function makeSamples(): void {
    clearResults();
    setFiles([
      new File(['Hello, '], 'eduvelto-sample.txt.001', { type: 'text/plain' }),
      new File(['Eduvelto!'], 'eduvelto-sample.txt.002', { type: 'text/plain' }),
      new File(['\nJoined again.\n'], 'eduvelto-sample.txt.003', { type: 'text/plain' }),
    ]);
    setOrder('name');
  }

  function handleJoin(): void {
    clearResults();
    if (files.length === 0) return;
    try {
      const inputs: JoinPartInput[] = files.map((file, i) => ({ name: file.name, size: file.size, addedIndex: i }));
      const plan = joinPlan(inputs, order);
      setMissing(plan.missing);
      setOutputName(plan.outputName);
      if (plan.missing.length > 0) {
        setError(
          t({
            bn: `অংশের নম্বর মাঝখানে ফাঁকা — ${plan.missing.map((n) => String(n).padStart(3, '0')).join(', ')} নম্বর অংশটি নেই। আগে হারানো অংশটি যোগ করুন।`,
            en: `A numbered part is missing — part ${plan.missing.map((n) => String(n).padStart(3, '0')).join(', ')} is not here. Add the missing part first.`,
          }),
        );
        return;
      }
      setDone(
        t({
          bn: `${plan.parts.length}টি অংশ সঠিক ক্রমে সাজানো হয়েছে — জোড়া দেওয়া ফাইলটি হবে ${plan.outputName} (${formatFileSize(plan.totalBytes)})।`,
          en: `${plan.parts.length} part(s) ordered correctly — the joined file will be ${plan.outputName} (${formatFileSize(plan.totalBytes)}).`,
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'জোড়া দেওয়া যায়নি — ফাইলগুলো দেখে আবার চেষ্টা করুন।', en: 'Could not join — check the parts and try again.' }));
    }
  }

  async function downloadJoined(): Promise<void> {
    if (files.length === 0 || !outputName) return;
    setBusy(true);
    try {
      const inputs: JoinPartInput[] = files.map((file, i) => ({ name: file.name, size: file.size, addedIndex: i }));
      const plan = joinPlan(inputs, order);
      const orderedFiles = plan.parts.map((part) => files[part.addedIndex]);
      const blob = new Blob(orderedFiles as BlobPart[], { type: 'application/octet-stream' });
      downloadBlob(outputName, blob);
    } catch {
      setError(t({ bn: 'জোড়া দেওয়া ফাইলটি ডাউনলোড করা যায়নি — আবার চেষ্টা করুন।', en: 'The joined file could not be downloaded — try again.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ফাইল জোড়া দিন" titleEn="Join Files" descBn="ভাগ করা অংশগুলো (.001, .002…) আবার সঠিক ক্রমে জোড়া দিয়ে আসল ফাইলটি ফিরিয়ে নিন — মাঝের কোনো অংশ হারিয়ে গেলে আগেই জানিয়ে দেওয়া হয়।" descEn="Join numbered parts (.001, .002 and so on) back into the original file, in the right order, with a check for missing parts." />
      <PdfBatchLayout
        hasFile={files.length > 0}
        onRemoveFiles={() => { setFiles([]); clearResults(); }}
        onRun={handleJoin}
        runDisabled={files.length === 0}
        busy={busy}
        runLabelBn="অংশগুলো জোড়া দিন"
        runLabelEn="Join the parts"
        busyLabelBn="জোড়া দেওয়া হচ্ছে…"
        busyLabelEn="Joining…"
        noteBn="অংশগুলো বাইটে বাইটে একের পর এক বসানো হয় — সাধারণ ভাগ থেকে এলে ফলাফল হুবহু আসল ফাইলটিই হয়।"
        noteEn="The parts are placed end to end, byte for byte, in order. If they came from a plain split, the result is identical to the file that was split."
        dropZone={
          <MultiFileDropZone
            inputId="join-files"
            labelBn="অংশগুলো এখানে ছাড়ুন"
            labelEn="Drop the parts here"
            hintBn="যেকোনো ক্রমে যোগ করুন — নামের ক্রমে সাজানো হয়। ↑ ↓ দিয়ে ক্রম বদলানোও যায়।"
            hintEn="Add them in any order — they are sorted by name. Use ↑ ↓ to reorder them yourself."
            onFiles={(list) => addFiles(list)}
            below={
              <>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={makeSamples}>
                    {t({ bn: 'নমুনা অংশ দিয়ে চেষ্টা করুন', en: 'Try with sample parts' })}
                  </button>
                </div>
                {files.length > 0 ? (
                  <ol style={{ margin: '12px 0 0', paddingLeft: 22, fontSize: 15, lineHeight: 1.9 }}>
                    {files.map((file, i) => (
                      <li key={`${file.name}-${i}`} style={{ marginBottom: 6 }}>
                        <span style={{ wordBreak: 'break-all' }}>{file.name} — {formatFileSize(file.size)}</span>
                        <span style={{ display: 'inline-flex', gap: 6, marginLeft: 8 }}>
                          <button type="button" style={smallButtonStyle} disabled={i === 0} onClick={() => moveFile(i, -1)} aria-label={t({ bn: 'উপরে নিন', en: 'Move up' })}>↑</button>
                          <button type="button" style={smallButtonStyle} disabled={i === files.length - 1} onClick={() => moveFile(i, 1)} aria-label={t({ bn: 'নিচে নিন', en: 'Move down' })}>↓</button>
                          <button type="button" style={smallButtonStyle} onClick={() => removeFile(i)} aria-label={t({ bn: 'সরান', en: 'Remove' })}>×</button>
                        </span>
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
            <span style={optionLabelStyle}>{t({ bn: 'অংশের ক্রম', en: 'Part order' })}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8, fontSize: 15 }}>
              <label>
                <input type="radio" name="join-order" checked={order === 'name'} onChange={() => { setOrder('name'); clearResults(); }} style={{ marginRight: 8 }} />
                {t({ bn: 'নামের ক্রমে (স্বাভাবিক ক্রম — ২ নম্বর ১০ নম্বরের আগে)', en: 'Name order (natural order — part 2 before part 10)' })}
              </label>
              <label>
                <input type="radio" name="join-order" checked={order === 'added'} onChange={() => { setOrder('added'); clearResults(); }} style={{ marginRight: 8 }} />
                {t({ bn: 'যোগ করার ক্রমে (উপরের তালিকার ক্রম)', en: 'Added order (the order in the list above)' })}
              </label>
            </div>
            <p style={noteStyle}>
              {t({
                bn: 'জোড়া দেওয়া ফাইলের নাম প্রথম অংশের নাম থেকে নেওয়া হয় — যেমন video.mp4.001 থেকে video.mp4।',
                en: 'The name is worked out from the first part — video.mp4.001 becomes video.mp4.',
              })}
            </p>
            {missing.length > 0 ? (
              <p style={{ margin: '10px 0 0', fontSize: 14, color: '#b3261e' }}>
                {t({ bn: `হারানো অংশ: ${missing.map((n) => String(n).padStart(3, '0')).join(', ')}`, en: `Missing part(s): ${missing.map((n) => String(n).padStart(3, '0')).join(', ')}` })}
              </p>
            ) : null}
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && outputName ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <RewardedAdButton lang={lang} onFreeDownload={() => void downloadJoined()} />
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'সব অংশ ড্রপ জোনে ছাড়ুন — যেকোনো ক্রমে যোগ করুন।', en: 'Drop all the parts into Join Files. Add them in any order.' })}</li>
          <li>{t({ bn: 'ক্রম আর নাম দেখে নিন — নামের ক্রমই ব্যবহৃত হয়, যদি না আপনি যোগ করার ক্রম বেছে নেন। নাম প্রথম অংশ থেকে ঠিক করা হয়।', en: 'Check the order and name. Name order is used unless you choose the order added. The name is worked out from the first part.' })}</li>
          <li>{t({ bn: '“অংশগুলো জোড়া দিন” চাপুন — হারানো অংশ থাকলে আগেই জানানো হবে — তারপর ফাইলটি সংরক্ষণ করুন।', en: 'Join and download. Press Join the parts and save the file.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'অংশগুলো একের পর এক, বাইটে বাইটে, সঠিক ক্রমে বসানো হয়। সাধারণ ভাগ থেকে এলে ফলাফল হুবহু সেই ফাইলটিই হয় যেটি ভাগ করা হয়েছিল। নামের সংখ্যা সংখ্যা হিসেবে তুলনা করা হয় — তাই file.2, file.10-এর আগে আসে, যা শুধু বর্ণমালার ক্রমে ভুল হতো। নম্বর 003 থেকে 005-এ লাফ দিলে কোন অংশটি হারিয়েছে, তা জোড়া দেওয়ার আগেই বলে দেওয়া হয়।', en: 'Join Files puts split parts such as video.mp4.001 and video.mp4.002 back together into the original file. Parts are sorted in natural order, so part 2 comes before part 10, and a missing part is reported before anything is joined. The parts are placed end to end, byte for byte, in order. If they came from a plain split, the result is identical to the file that was split.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ভাগ করা ZIP বা RAR-এর অংশ জোড়া দেওয়া যায়?', en: 'Can it join parts of a split ZIP or RAR archive?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'শুধু সাধারণ বাইট-ভাগ হলে। WinRAR বা 7-Zip-এর বহু-খণ্ড আর্কাইভের নিজস্ব কাঠামো থাকে — সেগুলো সেই প্রোগ্রাম দিয়েই খুলতে হয়।', en: 'Only if they are plain byte splits. Multi-volume archives made by WinRAR or 7-Zip have their own structure and must be opened with those programs.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'জোড়া দেওয়া ফাইলটি ঠিক আছে কি না যাচাই হয়?', en: 'Does it check the joined file is correct?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'কোনো নম্বরযুক্ত অংশ হারিয়েছে কি না, তা যাচাই হয়। আসল ফাইলের চেকসাম থাকলে সেটির সঙ্গে মিলিয়ে নিশ্চিত হোন।', en: 'It checks that no numbered part is missing. If you have a checksum for the original, compare it to be sure.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আলাদা আলাদা ফাইল জোড়া দেওয়া যায়?', en: 'Can I join different files together?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — যেকোনো ফাইল শুধু একের পর এক বসানো হয়। তবে ফলাফল তখনই অর্থবহ হয়, যখন ফরম্যাটটি তা মেনে নেয়।', en: 'Yes, any files are simply placed end to end, but the result is only meaningful for formats that allow it.' })}</p>
        </details>
      </div>
    </section>
  );
}
