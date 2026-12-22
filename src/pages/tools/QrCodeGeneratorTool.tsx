// Eduvelto — QR Code Generator tool UI (landed 27 Nov 2026, A-tools).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: buildQrPayload() + generateQrDataUrl()/generateQrSvg() in src/lib/tools/qrBarcode.ts; qrcode loads via dynamic import() only.
import { useRef, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import RewardedAdButton from '../../components/RewardedAdButton';
import {ToolHero, CopyButton, ButtonRow, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { buildQrPayload, checkQrLength, qrCapacityInfo, qrContrastOk, qrRenderKey, currentQrDataUrl, composeQrPngDataUrl, composeQrSvg, parseBatchQrInput, generateBatchQrZip, BATCH_QR_MAX, type QrContentKind, type QrErrorCorrection } from '../../lib/tools/qrBarcode';
import { generateQrDataUrl, generateQrSvg } from '../../lib/tools/qrBarcode';


const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};



function downloadText(filename: string, text: string, type = 'text/plain'): void {
  const blob = new Blob([text], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}


const KINDS: readonly { id: QrContentKind; bn: string; en: string }[] = [
  { id: 'text', bn: 'লেখা', en: 'Text' },
  { id: 'url', bn: 'ওয়েব লিংক', en: 'Web link' },
  { id: 'wifi', bn: 'ওয়াই-ফাই', en: 'Wi-Fi' },
  { id: 'tel', bn: 'ফোন', en: 'Phone' },
  { id: 'sms', bn: 'এসএমএস', en: 'SMS' },
  { id: 'email', bn: 'ইমেইল', en: 'Email' },
  { id: 'vcard', bn: 'যোগাযোগ (vCard)', en: 'Contact (vCard)' },
];

export function QrCodeGeneratorTool() {
  const { t, lang } = useLanguage();
  const [kind, setKind] = useState<QrContentKind>('url');
  const [text, setText] = useState('https://eduvelto.com');
  const [ssid, setSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [encryption, setEncryption] = useState('WPA');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [name, setName] = useState('');
  const [size, setSize] = useState(512);
  const [level, setLevel] = useState<QrErrorCorrection>('M');
  const [dark, setDark] = useState('#000000');
  const [light, setLight] = useState('#ffffff');
  const [storedQr, setStoredQr] = useState<{ key: string; url: string } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [frame, setFrame] = useState(false);
  const [logoDataUrl, setLogoDataUrl] = useState('');
  const [logoName, setLogoName] = useState('');
  const [batchInput, setBatchInput] = useState('');
  const [batchBusy, setBatchBusy] = useState(false);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [batchResult, setBatchResult] = useState<{
    key: string; url: string; made: number;
    failures: { line: number; name: string; message: string }[];
  } | null>(null);

  const payload = useMemo(() => {
    try {
      return buildQrPayload(kind, { text, ssid, password: wifiPass, encryption, phone, message, email, subject, body: message, name });
    } catch (e) {
      return null;
    }
  }, [kind, text, ssid, wifiPass, encryption, phone, message, email, subject, name]);

  // The displayed/downloadable QR must match the CURRENT payload and
  // options. Keying the stored image makes any edit invalidate the
  // old QR at once (including during the debounce and after errors).
  const frameOpts = { label, frame, logoDataUrl: logoDataUrl || undefined, darkColor: dark, lightColor: light };
  const renderKey = payload === null
    ? ''
    : qrRenderKey(payload, size, level, dark, light, JSON.stringify([label, frame, logoDataUrl]));
  const dataUrl = currentQrDataUrl(storedQr, renderKey);
  const capacity = payload === null || payload === '' ? null : qrCapacityInfo(payload, level);

  useEffect(() => {
    if (payload === null) { setStoredQr(null); setError(null); return; }
    let cancelled = false;
    const id = window.setTimeout(() => {
      try {
        checkQrLength(payload, level);
        void generateQrDataUrl(payload, { sizePx: size, errorCorrection: level, darkColor: dark, lightColor: light })
          .then((url) => composeQrPngDataUrl(url, size, { label, frame, logoDataUrl: logoDataUrl || undefined, darkColor: dark, lightColor: light }))
          .then((url) => {
            if (!cancelled) { setStoredQr({ key: renderKey, url }); setError(null); }
          }).catch((e: unknown) => {
            if (!cancelled) { setStoredQr(null); setError(e instanceof Error ? e.message : 'Could not draw the QR code'); }
          });
      } catch (e) {
        if (!cancelled) { setStoredQr(null); setError(e instanceof Error ? e.message : 'Could not draw the QR code'); }
      }
    }, 300);
    return () => { cancelled = true; window.clearTimeout(id); };
  }, [payload, size, level, dark, light, label, frame, logoDataUrl, renderKey]);

  const contrastOk = qrContrastOk(dark, light);

  async function downloadSvg(): Promise<void> {
    if (payload === null) return;
    try {
      const svg = await generateQrSvg(payload, { sizePx: size, errorCorrection: level, darkColor: dark, lightColor: light });
      downloadText('eduvelto-qr.svg', composeQrSvg(svg, size, frameOpts), 'image/svg+xml');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create the SVG');
    }
  }

  function onLogoFile(file: File | undefined): void {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError(t({ bn: 'লোগো হিসেবে একটি ছবির ফাইল বাছুন (PNG/JPG/SVG)।', en: 'Choose an image file for the logo (PNG/JPG/SVG).' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setLogoDataUrl(typeof reader.result === 'string' ? reader.result : '');
      setLogoName(file.name);
      setError(null);
    };
    reader.onerror = () => setError(t({ bn: 'লোগোর ছবিটি পড়া যায়নি।', en: 'Could not read the logo image.' }));
    reader.readAsDataURL(file);
  }

  // Batch result is keyed to its exact input + options: editing the
  // list or any option invalidates the old ZIP at once.
  const batchKey = JSON.stringify([batchInput, size, level, dark, light, label, frame, logoDataUrl]);
  const currentBatch = batchResult !== null && batchResult.key === batchKey ? batchResult : null;
  const batchParsed = useMemo(() => parseBatchQrInput(batchInput), [batchInput]);

  async function makeBatchZip(): Promise<void> {
    setBatchBusy(true);
    setBatchError(null);
    try {
      const result = await generateBatchQrZip(batchParsed.rows, {
        sizePx: size, errorCorrection: level, ...frameOpts,
      });
      setBatchResult((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return { key: batchKey, url: URL.createObjectURL(result.blob), made: result.made, failures: result.failures };
      });
    } catch (e) {
      setBatchResult(null);
      setBatchError(e instanceof Error ? e.message : 'Could not make the ZIP');
    } finally {
      setBatchBusy(false);
    }
  }

  function onBatchFile(file: File | undefined): void {
    if (!file) return;
    void file.text().then((text) => { setBatchInput(text); setBatchError(null); }).catch(() => {
      setBatchError(t({ bn: 'ফাইলটি পড়া যায়নি।', en: 'Could not read that file.' }));
    });
  }

  const tabStyle = (active: boolean): CSSProperties => ({
    minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)',
    background: active ? 'var(--teal)' : 'var(--surface)', color: active ? '#fff' : 'var(--heading)', cursor: 'pointer', fontWeight: 600,
  });

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="কিউআর কোড জেনারেটর" titleEn="QR Code Generator" descBn="লিংক, ওয়াই-ফাই, ফোন বা লেখা থেকে কিউআর কোড বানান — লোগো, লেবেল, PNG ও SVG ডাউনলোড এবং ব্যাচ ZIPসহ।" descEn="Make a QR code from a link, Wi-Fi, phone number or text — with logo, label, PNG and SVG download, and batch ZIP." />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {KINDS.map((k) => (
          <button key={k.id} type="button" style={tabStyle(kind === k.id)} onClick={() => setKind(k.id)}>{t({ bn: k.bn, en: k.en })}</button>
        ))}
      </div>
      {kind === 'text' || kind === 'url' ? (
        <div>
          <label style={labelStyle} htmlFor="qr-text">{kind === 'url' ? t({ bn: 'ওয়েব ঠিকানা (https:// দিয়ে)', en: 'Web address (starting with https://)' }) : t({ bn: 'লেখা', en: 'Text' })}</label>
          <input id="qr-text" style={inputStyle} type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder={kind === 'url' ? 'https://eduvelto.com' : 'Type something…'} />
        </div>
      ) : null}
      {kind === 'wifi' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle} htmlFor="qr-ssid">{t({ bn: 'ওয়াই-ফাইয়ের নাম (SSID)', en: 'Wi-Fi name (SSID)' })}</label>
            <input id="qr-ssid" style={inputStyle} type="text" value={ssid} onChange={(e) => setSsid(e.target.value)} placeholder="HomeNet" />
          </div>
          <div>
            <label style={labelStyle} htmlFor="qr-wifipass">{t({ bn: 'পাসওয়ার্ড', en: 'Password' })}</label>
            <input id="qr-wifipass" style={inputStyle} type="text" value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="qr-enc">{t({ bn: 'নিরাপত্তা', en: 'Security' })}</label>
            <select id="qr-enc" style={inputStyle} value={encryption} onChange={(e) => setEncryption(e.target.value)}>
              <option value="WPA">WPA/WPA2</option>
              <option value="WEP">WEP</option>
              <option value="nopass">{t({ bn: 'পাসওয়ার্ড নেই', en: 'No password' })}</option>
            </select>
          </div>
        </div>
      ) : null}
      {kind === 'tel' || kind === 'sms' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle} htmlFor="qr-phone">{t({ bn: 'ফোন নম্বর', en: 'Phone number' })}</label>
            <input id="qr-phone" style={inputStyle} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01712345678" />
          </div>
          {kind === 'sms' ? (
            <div>
              <label style={labelStyle} htmlFor="qr-msg">{t({ bn: 'বার্তা (ঐচ্ছিক)', en: 'Message (optional)' })}</label>
              <input id="qr-msg" style={inputStyle} type="text" value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
          ) : null}
        </div>
      ) : null}
      {kind === 'email' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle} htmlFor="qr-email">{t({ bn: 'ইমেইল ঠিকানা', en: 'Email address' })}</label>
            <input id="qr-email" style={inputStyle} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
          </div>
          <div>
            <label style={labelStyle} htmlFor="qr-subject">{t({ bn: 'বিষয় (ঐচ্ছিক)', en: 'Subject (optional)' })}</label>
            <input id="qr-subject" style={inputStyle} type="text" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="qr-body">{t({ bn: 'বার্তা (ঐচ্ছিক)', en: 'Message (optional)' })}</label>
            <input id="qr-body" style={inputStyle} type="text" value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>
        </div>
      ) : null}
      {kind === 'vcard' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle} htmlFor="qr-name">{t({ bn: 'নাম', en: 'Name' })}</label>
            <input id="qr-name" style={inputStyle} type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Rahim Uddin" />
          </div>
          <div>
            <label style={labelStyle} htmlFor="qr-vphone">{t({ bn: 'ফোন (ঐচ্ছিক)', en: 'Phone (optional)' })}</label>
            <input id="qr-vphone" style={inputStyle} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="qr-vemail">{t({ bn: 'ইমেইল (ঐচ্ছিক)', en: 'Email (optional)' })}</label>
            <input id="qr-vemail" style={inputStyle} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        </div>
      ) : null}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginTop: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="qr-size">{t({ bn: 'আকার (পিক্সেল)', en: 'Size (pixels)' })}</label>
          <select id="qr-size" style={inputStyle} value={size} onChange={(e) => setSize(Number(e.target.value))}>
            <option value={256}>256</option>
            <option value={512}>512</option>
            <option value={1024}>1024</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="qr-level">{t({ bn: 'ভুল-সংশোধন স্তর', en: 'Error-correction level' })}</label>
          <select id="qr-level" style={inputStyle} value={level} onChange={(e) => setLevel(e.target.value as QrErrorCorrection)}>
            <option value="L">L — {t({ bn: 'সবচেয়ে বেশি তথ্য', en: 'most data' })}</option>
            <option value="M">M — {t({ bn: 'সাধারণ', en: 'standard' })}</option>
            <option value="Q">Q — {t({ bn: 'বেশি সহনশীল', en: 'more tolerant' })}</option>
            <option value="H">H — {t({ bn: 'সবচেয়ে সহনশীল', en: 'most tolerant' })}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="qr-dark">{t({ bn: 'গাঢ় রং', en: 'Dark colour' })}</label>
          <input id="qr-dark" style={inputStyle} type="color" value={dark} onChange={(e) => setDark(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="qr-light">{t({ bn: 'হালকা রং', en: 'Light colour' })}</label>
          <input id="qr-light" style={inputStyle} type="color" value={light} onChange={(e) => setLight(e.target.value)} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="qr-label">{t({ bn: 'নিচের লেবেল (ঐচ্ছিক)', en: 'Label under the code (optional)' })}</label>
          <input id="qr-label" style={inputStyle} type="text" value={label} maxLength={60} onChange={(e) => setLabel(e.target.value)} placeholder={t({ bn: 'যেমন: স্ক্যান করুন', en: 'e.g. Scan me' })} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="qr-logo">{t({ bn: 'মাঝখানে লোগো (ঐচ্ছিক)', en: 'Centre logo (optional)' })}</label>
          <input id="qr-logo" style={inputStyle} type="file" accept="image/*" onChange={(e) => onLogoFile(e.target.files?.[0])} />
          {logoDataUrl ? (
            <p style={{ margin: '6px 0 0', fontSize: 13 }}>
              {logoName}{' '}
              <button type="button" onClick={() => { setLogoDataUrl(''); setLogoName(''); }} style={{ cursor: 'pointer' }}>
                {t({ bn: 'লোগো সরান', en: 'Remove logo' })}
              </button>
            </p>
          ) : null}
        </div>
        <div>
          <label style={{ ...labelStyle, display: 'flex', gap: 8, alignItems: 'center', marginTop: 26 }}>
            <input type="checkbox" checked={frame} onChange={(e) => setFrame(e.target.checked)} />
            {t({ bn: 'চারপাশে ফ্রেমের বর্ডার', en: 'Frame border around it' })}
          </label>
        </div>
      </div>
      {logoDataUrl && level !== 'H' ? (
        <p style={errorStyle} role="alert">{t({ bn: 'লোগো মাঝখানের কিছু অংশ ঢেকে দেয় — নির্ভরযোগ্য স্ক্যানের জন্য ভুল-সংশোধন স্তর H বাছুন এবং ছাপার আগে নিজে স্ক্যান করে পরীক্ষা করুন।', en: 'A logo covers part of the code — pick error-correction level H for reliable scanning, and test-scan it yourself before printing.' })}</p>
      ) : null}
      {capacity ? (
        <div style={{ marginTop: 12 }} role="status">
          <div style={{ height: 8, borderRadius: 999, background: 'var(--line)', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min(100, capacity.percent)}%`, height: '100%', background: capacity.fits ? 'var(--teal)' : '#b3261e' }} />
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--muted)' }}>
            {capacity.mode === 'byte'
              ? t({ bn: `ধারণক্ষমতা: স্তর ${level}-এ ${capacity.limit} বাইটের মধ্যে ${capacity.used} বাইট ব্যবহৃত (${capacity.percent}%)। বাংলা অক্ষর প্রতি ৩ বাইট।`, en: `Capacity: ${capacity.used} of ${capacity.limit} bytes at level ${level} (${capacity.percent}%). Bangla letters take 3 bytes each.` })
              : t({ bn: `ধারণক্ষমতা: স্তর ${level}-এ ${capacity.limit} অক্ষরের মধ্যে ${capacity.used} অক্ষর ব্যবহৃত (${capacity.percent}%)।`, en: `Capacity: ${capacity.used} of ${capacity.limit} characters at level ${level} (${capacity.percent}%).` })}
          </p>
        </div>
      ) : null}
      {!contrastOk ? <p style={errorStyle} role="alert">{t({ bn: 'দুটি রং কাছাকাছি — স্ক্যানার পড়তে না-ও পারে। রংয়ের পার্থক্য বাড়ান।', en: 'The two colours are too close — scanners may fail. Increase the contrast.' })}</p> : null}
      {payload === null ? (
        <p style={errorStyle} role="alert">{t({ bn: 'প্রয়োজনীয় তথ্য দিন — যেমন ওয়াই-ফাইয়ের নাম বা ফোন নম্বর।', en: 'Fill in the required field — e.g. the Wi-Fi name or phone number.' })}</p>
      ) : null}
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {dataUrl ? (
        <div style={{ marginTop: 16, textAlign: 'center' }}>
          <img src={dataUrl} alt={t({ bn: 'তৈরি করা কিউআর কোড', en: 'Generated QR code' })} style={{ width: 256, maxWidth: '100%', height: 'auto', imageRendering: 'pixelated', border: '1px solid var(--line)', borderRadius: 12, background: light }} />
          <ButtonRow>
            <a ref={downloadRef} href={dataUrl} download="eduvelto-qr.png" style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
            {/* Ads rollout B3 (27 Nov 2026): this download goes through RewardedAdButton (15s) — Free Download is live, the 15s Unlock stays disabled until AdSense approval (never a fake timer). PNG download. */}
            <RewardedAdButton lang={lang} durationSeconds={15} label={t({ bn: 'PNG ফ্রি ডাউনলোড', en: 'Free Download PNG' })} onFreeDownload={() => downloadRef.current?.click()} />
            {/* Ads rollout B3 (27 Nov 2026): this download goes through RewardedAdButton (15s) — Free Download is live, the 15s Unlock stays disabled until AdSense approval (never a fake timer). SVG download. */}
            <RewardedAdButton lang={lang} durationSeconds={15} label={t({ bn: 'SVG ফ্রি ডাউনলোড', en: 'Free Download SVG' })} onFreeDownload={() => void downloadSvg()} />
            <CopyButton text={payload ?? ''} labelBn="লেখাটি কপি করুন" labelEn="Copy the text" />
          </ButtonRow>
        </div>
      ) : null}
      <div style={{ marginTop: 24, borderTop: '1px solid var(--line)', paddingTop: 16 }}>
        <strong>{t({ bn: 'ব্যাচ: একসঙ্গে অনেক কিউআর কোড (ZIP)', en: 'Batch: many QR codes at once (ZIP)' })}</strong>
        <p style={{ ...noteStyle, marginTop: 6 }}>
          {t({
            bn: `প্রতি লাইনে একটি করে লিংক/লেখা দিন, অথবা CSV আকারে নাম,লিংক দিন (সর্বোচ্চ ${BATCH_QR_MAX}টি)। উপরের আকার, রং, স্তর, লেবেল ও লোগো প্রতিটিতে প্রযোজ্য হবে।`,
            en: `One link/text per line, or CSV as name,link (up to ${BATCH_QR_MAX}). The size, colours, level, label and logo above apply to each one.`,
          })}
        </p>
        <label style={labelStyle} htmlFor="qr-batch">{t({ bn: 'লাইন বা CSV', en: 'Lines or CSV' })}</label>
        <textarea
          id="qr-batch"
          style={{ ...inputStyle, minHeight: 120 }}
          value={batchInput}
          onChange={(e) => setBatchInput(e.target.value)}
          placeholder={'name,link\nshop,https://example.com/shop\nmenu,https://example.com/menu'}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginTop: 8 }}>
          <label style={{ fontSize: 14 }}>
            {t({ bn: 'CSV/TXT ফাইল থেকে নিন: ', en: 'Load from a CSV/TXT file: ' })}
            <input type="file" accept=".csv,.txt,text/csv,text/plain" onChange={(e) => onBatchFile(e.target.files?.[0])} />
          </label>
          <span style={{ fontSize: 13, color: 'var(--muted)' }} role="status">
            {batchInput.trim() === ''
              ? ''
              : t({ bn: `${batchParsed.rows.length}টি লাইন তৈরি`, en: `${batchParsed.rows.length} line(s) ready` })}
          </span>
        </div>
        {batchParsed.errors.length > 0 ? (
          <ul style={{ ...errorStyle, marginTop: 8, paddingLeft: 18 }}>
            {batchParsed.errors.slice(0, 10).map((e) => (
              <li key={e.line}>{t({ bn: `লাইন ${e.line}: ${e.message}`, en: `Line ${e.line}: ${e.message}` })}</li>
            ))}
          </ul>
        ) : null}
        {batchError ? <p style={errorStyle} role="alert">{batchError}</p> : null}
        <ButtonRow>
          <button
            type="button"
            disabled={batchBusy || batchParsed.rows.length === 0}
            onClick={() => void makeBatchZip()}
            style={{ minHeight: 40, padding: '0 16px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--teal)', color: '#fff', fontWeight: 600, cursor: batchBusy ? 'wait' : 'pointer', opacity: batchParsed.rows.length === 0 ? 0.5 : 1 }}
          >
            {batchBusy ? t({ bn: 'তৈরি হচ্ছে…', en: 'Making…' }) : t({ bn: 'ZIP তৈরি করুন', en: 'Make the ZIP' })}
          </button>
          {currentBatch ? (
            <>
              {/* Ads rollout B3: ZIP download goes through RewardedAdButton (15s) — Free Download is live, the 15s Unlock stays disabled until AdSense approval (never a fake timer). */}
              <RewardedAdButton
                lang={lang}
                durationSeconds={15}
                label={t({ bn: 'ZIP ফ্রি ডাউনলোড', en: 'Free Download ZIP' })}
                onFreeDownload={() => {
                  const a = document.createElement('a');
                  a.href = currentBatch.url;
                  a.download = 'eduvelto-qr-codes.zip';
                  a.click();
                }}
              />
              <span style={{ fontSize: 14 }} role="status">
                {t({ bn: `${currentBatch.made}টি কিউআর কোড ZIP-এ আছে`, en: `${currentBatch.made} QR code(s) in the ZIP` })}
              </span>
            </>
          ) : null}
        </ButtonRow>
        {currentBatch && currentBatch.failures.length > 0 ? (
          <ul style={{ ...errorStyle, marginTop: 8, paddingLeft: 18 }}>
            {currentBatch.failures.slice(0, 10).map((f) => (
              <li key={f.line}>{t({ bn: `লাইন ${f.line} (${f.name}) বাদ গেছে: ${f.message}`, en: `Line ${f.line} (${f.name}) was left out: ${f.message}` })}</li>
            ))}
          </ul>
        ) : null}
      </div>
      <p style={noteStyle}>{t({ bn: 'ভুল-সংশোধন স্তর বেশি হলে কিউআর কোডের কিছু অংশ নষ্ট হলেও পড়া যায়, তবে কম তথ্য ধরে। লেখা খুব লম্বা হলে স্তর L বাছুন বা লেখা ছোট করুন।', en: 'A higher error-correction level survives damage but holds less data. If the text is very long, pick level L or shorten it.' })}</p>
    </section>
  );
}
