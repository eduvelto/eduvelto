// Eduvelto — typing result certificate card (shown after a
// completed typing test). Renders a high-resolution PNG on a
// canvas in Eduvelto colours (dark green / gold / cream).
//
// HONESTY: the result code is a checksum of the data printed on
// the card — it matches the card's own data. It is not server
// verification, identity verification, or an official record, and
// the card + UI copy say so plainly. The QR code simply links to
// the typing test page.

import { useMemo, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { downloadBlobInApp } from '../lib/nativeFileDownload';
import {
  normalizeTypingName,
  typingResultCode,
  typingShareText,
  TYPING_TOOL_URL,
} from '../lib/tools/typingCertificate';

const GREEN = '#0a3d2c';
const GOLD = '#d9a441';
const CREAM = '#f4f1e9';
const INK = '#1a2b24';

function todayIso(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

async function loadQrImage(): Promise<HTMLImageElement | null> {
  try {
    const { default: QRCode } = await import('qrcode');
    const dataUrl: string = await QRCode.toDataURL(TYPING_TOOL_URL, {
      width: 360,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: GREEN, light: '#ffffff' },
    });
    return await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    });
  } catch {
    return null; // QR is decorative here; the card works without it.
  }
}

export default function TypingResultCertificate({
  wpm,
  cpm,
  accuracy,
}: {
  wpm: number;
  cpm: number;
  accuracy: number;
}) {
  const { t, lang } = useLanguage();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [dateIso] = useState(todayIso);

  const data = useMemo(
    () => ({ name, wpm, cpm, accuracy, dateIso }),
    [name, wpm, cpm, accuracy, dateIso],
  );
  const code = typingResultCode(data);

  const drawCertificate = async (): Promise<HTMLCanvasElement> => {
    try {
      await Promise.all([
        document.fonts.load('700 90px "Hind Siliguri"'),
        document.fonts.load('400 40px "Hind Siliguri"'),
        document.fonts.load('700 80px "Poppins"'),
      ]);
      await document.fonts.ready;
    } catch {
      // Fall back to system fonts; Bangla still shapes on most devices.
    }
    const qr = await loadQrImage();
    const W = 2000;
    const H = 1414;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is unavailable in this browser');
    const font = (weight: number, size: number) =>
      `${weight} ${size}px Poppins, "Hind Siliguri", sans-serif`;

    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = GREEN;
    ctx.lineWidth = 28;
    ctx.strokeRect(14, 14, W - 28, H - 28);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4;
    ctx.strokeRect(52, 52, W - 104, H - 104);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = GREEN;
    ctx.font = font(800, 64);
    ctx.fillText('EDUVELTO', W / 2, 150);
    ctx.fillStyle = GOLD;
    ctx.fillRect(W / 2 - 160, 196, 320, 6);

    ctx.fillStyle = GREEN;
    ctx.font = font(700, 78);
    ctx.fillText(
      lang === 'bn' ? 'টাইপিং গতি পরীক্ষার ফলাফল' : 'Typing Speed Test Result',
      W / 2,
      292,
    );
    ctx.fillStyle = INK;
    ctx.font = font(400, 38);
    ctx.fillText(
      lang === 'bn' ? 'এই ফলাফল কার্ডটি দেওয়া হলো' : 'This result card is presented to',
      W / 2,
      382,
    );

    // Recipient name, shrunk to fit.
    const displayName = normalizeTypingName(name);
    let nameSize = 104;
    ctx.font = font(700, nameSize);
    while (ctx.measureText(displayName).width > W - 320 && nameSize > 44) {
      nameSize -= 6;
      ctx.font = font(700, nameSize);
    }
    ctx.fillStyle = GREEN;
    ctx.fillText(displayName, W / 2, 500);
    ctx.fillStyle = GOLD;
    ctx.fillRect(W / 2 - 320, 566, 640, 4);

    // Stat boxes: WPM / CPM / accuracy.
    const stats: Array<[string, string]> = [
      [String(wpm), lang === 'bn' ? 'শব্দ/মিনিট (WPM)' : 'Words per minute (WPM)'],
      [String(cpm), lang === 'bn' ? 'অক্ষর/মিনিট (CPM)' : 'Characters per minute (CPM)'],
      [`${accuracy}%`, lang === 'bn' ? 'নির্ভুলতা' : 'Accuracy'],
    ];
    const boxW = 520;
    const boxH = 230;
    const gap = 48;
    const startX = (W - (boxW * 3 + gap * 2)) / 2;
    const boxY = 650;
    stats.forEach(([value, label], i) => {
      const x = startX + i * (boxW + gap);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, boxY, boxW, boxH);
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, boxY, boxW, boxH);
      ctx.fillStyle = GREEN;
      ctx.font = font(800, 92);
      ctx.fillText(value, x + boxW / 2, boxY + 84);
      ctx.fillStyle = INK;
      ctx.font = font(400, 34);
      ctx.fillText(label, x + boxW / 2, boxY + 172);
    });

    ctx.fillStyle = INK;
    ctx.font = font(400, 40);
    ctx.fillText(
      `${lang === 'bn' ? 'তারিখ' : 'Date'}: ${dateIso}    ·    ${lang === 'bn' ? 'ফলাফল কোড' : 'Result code'}: ${code}`,
      W / 2,
      990,
    );
    ctx.font = font(400, 32);
    ctx.fillText(
      lang === 'bn'
        ? 'অনুশীলনের ফলাফল — ফলাফল কোডটি এই কার্ডের তথ্যের সঙ্গে মেলে; এটি কোনো সরকারি বা সার্ভার-যাচাইকৃত সনদ নয়।'
        : 'Practice result — the result code matches the data on this card; this is not an official or server-verified certificate.',
      W / 2,
      1062,
    );
    ctx.fillStyle = GREEN;
    ctx.font = font(600, 36);
    ctx.fillText('eduvelto.com/en/tools/typing-speed-test', W / 2, 1140);

    if (qr) {
      const qrSize = 190;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(W - 92 - qrSize, H - 92 - qrSize, qrSize, qrSize);
      ctx.drawImage(qr, W - 92 - qrSize, H - 92 - qrSize, qrSize, qrSize);
    }
    return canvas;
  };

  const onDownload = async () => {
    setBusy(true);
    setStatus('');
    try {
      const canvas = await drawCertificate();
      await new Promise<void>((resolve) => {
        canvas.toBlob((blob) => {
          if (blob) void downloadBlobInApp(blob, `eduvelto-typing-result-${code}.png`);
          resolve();
        }, 'image/png');
      });
      setStatus(t({ bn: 'কার্ডটি ডাউনলোড হচ্ছে।', en: 'Your result card is downloading.' }));
    } catch {
      setStatus(
        t({
          bn: 'কার্ড তৈরি করা যায়নি। আবার চেষ্টা করুন।',
          en: 'The card could not be created. Please try again.',
        }),
      );
    } finally {
      setBusy(false);
    }
  };

  const onCopy = async () => {
    const text = typingShareText(data, lang === 'bn' ? 'bn' : 'en');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setStatus(t({ bn: 'ফলাফল কপি হয়েছে।', en: 'Result copied.' }));
    } catch {
      setStatus(t({ bn: 'কপি করা যায়নি।', en: 'Copy failed.' }));
    }
  };

  const btnStyle: React.CSSProperties = {
    minHeight: 44,
    padding: '10px 18px',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 15,
    fontWeight: 600,
  };

  return (
    <section
      aria-label={t({ bn: 'ফলাফল কার্ড', en: 'Result card' })}
      style={{
        marginTop: 16,
        padding: 16,
        border: '1px solid var(--line)',
        borderRadius: 10,
        background: CREAM,
        color: INK,
      }}
    >
      <div style={{ fontWeight: 700, color: GREEN, fontSize: 16, marginBottom: 6 }}>
        {t({ bn: 'আপনার ফলাফল কার্ড', en: 'Your result card' })}
      </div>
      <p style={{ margin: '0 0 12px', fontSize: 14, lineHeight: 1.7 }}>
        {t({
          bn: `ফলাফল কোড: ${code} — কোডটি কার্ডের তথ্যের সঙ্গে মেলে। এটি অনুশীলনের ফলাফল, সরকারি বা সার্ভার-যাচাইকৃত সনদ নয়।`,
          en: `Result code: ${code} — the code matches the data on the card. This is a practice result, not an official or server-verified certificate.`,
        })}
      </p>
      <label style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
        {t({ bn: 'কার্ডে নাম (ঐচ্ছিক)', en: 'Name on the card (optional)' })}
        <input
          type="text"
          value={name}
          maxLength={60}
          onChange={(e) => setName(e.target.value)}
          placeholder={t({ bn: 'যেমন: আয়েশা রহমান', en: 'e.g. Ayesha Rahman' })}
          style={{
            display: 'block',
            width: '100%',
            maxWidth: 420,
            minHeight: 44,
            marginTop: 6,
            padding: '10px 12px',
            borderRadius: 8,
            border: '1px solid #9db3a8',
            fontSize: 16,
            color: INK,
            background: '#ffffff',
            boxSizing: 'border-box',
          }}
        />
      </label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button
          type="button"
          onClick={() => void onDownload()}
          disabled={busy}
          style={{ ...btnStyle, background: GREEN, color: '#ffffff', border: `2px solid ${GREEN}` }}
        >
          {busy
            ? t({ bn: 'তৈরি হচ্ছে…', en: 'Creating…' })
            : t({ bn: 'ফলাফল সার্টিফিকেট ডাউনলোড করুন (PNG)', en: 'Download result certificate (PNG)' })}
        </button>
        <button
          type="button"
          onClick={() => void onCopy()}
          style={{ ...btnStyle, background: '#ffffff', color: GREEN, border: `2px solid ${GREEN}` }}
        >
          {t({ bn: 'ফলাফল কপি করুন', en: 'Copy result' })}
        </button>
      </div>
      {status ? (
        <p role="status" style={{ margin: '10px 0 0', fontSize: 14 }}>
          {status}
        </p>
      ) : null}
    </section>
  );
}
