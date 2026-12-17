// Eduvelto — UUID & Hash Generator tool UI.
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure logic lives in src/lib/tools — this file is presentation only.

import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, CopyButton, ButtonRow, ClearButton, inputStyle, labelStyle, cardStyle, buttonStyle, noteStyle } from './toolUi';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { generateUuid, uuidVersion, hashText, type ShaAlgorithm } from '../../lib/tools/hashTools';


const selectStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const errorStyle: CSSProperties = {
  marginTop: 12,
  padding: '10px 12px',
  borderRadius: 8,
  background: '#fef2f2',
  color: '#991b1b',
  fontSize: 14,
};

export function UuidHashGeneratorTool() {
  const { t, lang } = useLanguage();
  const num = (n: number) => (lang === 'bn' ? toBanglaDigits(n) : String(n));
  const [uuids, setUuids] = useState<string[]>([]);
  const [hashInput, setHashInput] = useState('');
  const [algo, setAlgo] = useState<'MD5' | ShaAlgorithm>('SHA-256');
  const [hash, setHash] = useState('');
  const [hashError, setHashError] = useState('');
  const [uuidError, setUuidError] = useState('');
  const [checkInput, setCheckInput] = useState('');
  const makeUuid = () => {
    try {
      const id = generateUuid();
      setUuids((prev) => [id, ...prev].slice(0, 10));
      setUuidError('');
    } catch (err) {
      setUuidError(err instanceof Error ? err.message : '');
    }
  };
  // Editing the text or switching algorithm makes the shown hash stale.
  const editHashInput = (v: string) => { setHashInput(v); setHash(''); setHashError(''); };
  const editAlgo = (v: 'MD5' | ShaAlgorithm) => { setAlgo(v); setHash(''); setHashError(''); };
  const computeHash = async () => {
    try {
      setHash(await hashText(hashInput, algo));
      setHashError('');
    } catch (err) {
      setHashError(err instanceof Error ? err.message : '');
      setHash('');
    }
  };
  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="ইউইউআইডি ও হ্যাশ জেনারেটর" titleEn="UUID & Hash Generator" descBn="UUID তৈরি করুন ও MD5 বা SHA-256 হ্যাশ হিসাব করুন।" descEn="Generate UUIDs and calculate MD5 or SHA-256 hashes." />
      <div style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: 17, margin: '0 0 10px' }}>{t({ bn: 'UUID তৈরি করুন', en: 'Generate UUIDs' })}</h3>
        <ButtonRow>
          <button type="button" style={buttonStyle} onClick={makeUuid}>{t({ bn: 'নতুন UUID', en: 'New UUID' })}</button>
        </ButtonRow>
        {uuidError ? <div style={errorStyle} role="alert">{t({ bn: 'এই ডিভাইসে নিরাপদ র‍্যান্ডম সংখ্যা পাওয়া যাচ্ছে না, তাই UUID বানানো যাচ্ছে না।', en: uuidError })}</div> : null}
        {uuids.length > 0 ? (
          <ButtonRow>
            <CopyButton text={uuids.join('\n')} labelBn="সবগুলো কপি করুন" labelEn="Copy all" />
            <button type="button" style={buttonStyle} onClick={() => downloadBlob('uuids.txt', new Blob([uuids.join('\n')], { type: 'text/plain;charset=utf-8' }))}>{t({ bn: 'টেক্সট ফাইল নামান', en: 'Download .txt' })}</button>
            <ClearButton onClear={() => setUuids([])} />
          </ButtonRow>
        ) : null}
        {uuids.length > 0 ? (
          <ul style={{ margin: '12px 0 0', padding: 0, listStyle: 'none' }}>
            {uuids.map((id) => (
              <li key={id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8, padding: '10px 12px', background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10, minWidth: 0 }}>
                <code style={{ wordBreak: 'break-all', minWidth: 0 }}>{id}</code>
                <CopyButton text={id} />
              </li>
            ))}
          </ul>
        ) : (
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>{t({ bn: 'উপরে চাপ দিলে UUID তৈরি হবে।', en: 'Tap above to generate a UUID.' })}</p>
        )}
      </div>
      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}>
        <h3 style={{ fontSize: 17, margin: '0 0 10px' }}>{t({ bn: 'হ্যাশ হিসাব করুন', en: 'Calculate a hash' })}</h3>
        <label style={labelStyle} htmlFor="uh-input">{t({ bn: 'লেখা', en: 'Text' })}</label>
        <textarea id="uh-input" style={inputStyle} value={hashInput} onChange={(e) => editHashInput(e.target.value)} placeholder="hello" />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
          <select style={{ ...selectStyle, width: 'auto', minHeight: 44 }} value={algo} onChange={(e) => editAlgo(e.target.value as 'MD5' | ShaAlgorithm)} aria-label={t({ bn: 'অ্যালগরিদম', en: 'Algorithm' })}>
            <option value="MD5">MD5</option>
            <option value="SHA-1">SHA-1</option>
            <option value="SHA-256">SHA-256</option>
            <option value="SHA-384">SHA-384</option>
            <option value="SHA-512">SHA-512</option>
          </select>
          <button type="button" style={buttonStyle} onClick={() => void computeHash()} >{t({ bn: 'হ্যাশ বের করুন', en: 'Calculate hash' })}</button>
          {hash ? <CopyButton text={hash} /> : null}
          <ClearButton onClear={() => editHashInput('')} disabled={hashInput === '' && hash === ''} />
        </div>
        {hashError ? <div style={errorStyle} role="alert">{t({ bn: 'এই ডিভাইসে SHA হ্যাশের সুবিধা পাওয়া যাচ্ছে না — MD5 বেছে আবার চেষ্টা করুন।', en: hashError })}</div> : null}
        {hash ? <div style={{ ...resultStyle, fontFamily: 'monospace', wordBreak: 'break-all' }}>{hash}</div> : null}
        <p style={noteStyle}>{t({ bn: 'MD5 ও SHA হ্যাশ একমুখী — হ্যাশ থেকে মূল লেখা ফেরানো যায় না। MD5 নিরাপত্তার জন্য দুর্বল, শুধু চেকসাম হিসেবে ব্যবহার করুন। খালি লেখার হ্যাশও বের করা যায়।', en: 'MD5 and SHA hashes are one-way — the original text cannot be recovered from a hash. MD5 is weak for security; use it only as a checksum. The hash of empty text can be calculated too.' })}</p>
      </div>
      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 16, marginTop: 4 }}>
        <h3 style={{ fontSize: 17, margin: '0 0 10px' }}>{t({ bn: 'UUID যাচাই করুন', en: 'Check a UUID' })}</h3>
        <label style={labelStyle} htmlFor="uh-check">{t({ bn: 'UUID বসান', en: 'Paste a UUID' })}</label>
        <input id="uh-check" style={inputStyle} value={checkInput} onChange={(e) => setCheckInput(e.target.value)} placeholder="550e8400-e29b-41d4-a716-446655440000" />
        {checkInput.trim() !== '' ? (
          <p style={noteStyle} role="status">
            {uuidVersion(checkInput) === null
              ? t({ bn: 'এটি ঠিক UUID নয়।', en: 'This is not a valid UUID.' })
              : uuidVersion(checkInput) === 0
                ? t({ bn: 'এটি nil UUID (সব শূন্য)।', en: 'This is the nil UUID (all zeros).' })
                : t({ bn: `ঠিক UUID — সংস্করণ ${num(uuidVersion(checkInput) as number)}।`, en: `Valid UUID — version ${uuidVersion(checkInput)}.` })}
          </p>
        ) : null}
      </div>
    </section>
  );
}
