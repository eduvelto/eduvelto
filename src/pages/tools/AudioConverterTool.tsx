// Eduvelto — Audio Converter tool UI (3 Dec 2026, missing
// world-top tools batch 2).
//
// Convert an audio file: decode with the Web Audio API, export WAV
// (16-bit PCM, always works) or MP3 (128 kbps, @breezystack/lamejs
// — the maintained lamejs fork; plain lamejs 1.2.1 is broken in
// bundlers, verified 3 Dec 2026). If the MP3 encoder ever fails to
// load, the page says so honestly and WAV stays available.
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolSection, noteStyle, resultStyle, errorStyle, inputStyle, labelStyle } from './eduToolUi';
import { assertAudioFile, formatBytes, sanitizeOutputBase } from '../../lib/tools/videoCommon';
import { encodeWavPcm, encodeMp3Pcm, formatAudioDuration, type Mp3EncoderCtor } from '../../lib/tools/audioConverter';

type OutFormat = 'wav' | 'mp3';

export function AudioConverterTool() {
  const { t } = useLanguage();
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState('');
  const [inputSize, setInputSize] = useState(0);
  const [duration, setDuration] = useState(0);
  const [channels, setChannels] = useState(0);
  const [sampleRate, setSampleRate] = useState(0);
  const [format, setFormat] = useState<OutFormat>('mp3');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [outUrl, setOutUrl] = useState('');
  const [outName, setOutName] = useState('');
  const [outSize, setOutSize] = useState(0);
  const decodedRef = useRef<AudioBuffer | null>(null);
  const urlsRef = useRef<string[]>([]);
  const pickRef = useRef(0);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    return () => {
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  function getAudioContext(): AudioContext {
    const Ctor = window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) throw new Error('no-audio-context');
    return new Ctor();
  }

  function clearAll() {
    pickRef.current += 1;
    decodedRef.current = null;
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    setFileName('');
    setFileType('');
    setInputSize(0);
    setDuration(0);
    setChannels(0);
    setSampleRate(0);
    setOutUrl('');
    setOutName('');
    setOutSize(0);
    setError('');
  }

  async function pickFile(list: FileList | null) {
    const file = list?.[0];
    if (!file) return;
    const token = ++pickRef.current;
    setError('');
    setOutUrl('');
    setOutName('');
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    try {
      assertAudioFile(file);
    } catch {
      decodedRef.current = null;
      setFileName(file.name);
      setFileType(file.type || '—');
      setInputSize(file.size);
      setDuration(0);
      setChannels(0);
      setSampleRate(0);
      setError(t({
        bn: 'একটি অডিও ফাইল বাছুন (MP3, WAV, OGG, M4A বা FLAC)। যেকোনো সাইজ চলবে — খুব বড় ফাইলে সময় বেশি লাগতে পারে।',
        en: 'Choose an audio file (MP3, WAV, OGG, M4A or FLAC). Any size works — very large files may take longer.',
      }));
      return;
    }
    decodedRef.current = null;
    setFileName(file.name);
    setFileType(file.type || '—');
    setInputSize(file.size);
    setDuration(0);
    setChannels(0);
    setSampleRate(0);
    try {
      const buf = await file.arrayBuffer();
      const ctx = getAudioContext();
      try {
        const decoded = await ctx.decodeAudioData(buf);
        if (token !== pickRef.current) return;
        decodedRef.current = decoded;
        setDuration(decoded.duration);
        setChannels(decoded.numberOfChannels);
        setSampleRate(decoded.sampleRate);
      } finally {
        void ctx.close();
      }
    } catch {
      if (token !== pickRef.current) return;
      decodedRef.current = null;
      setError(t({
        bn: 'এই অডিও ফাইলটি পড়া যায়নি। WAV, MP3 বা OGG ফাইল বেছে দেখুন।',
        en: 'This audio file could not be read. Try a WAV, MP3 or OGG file.',
      }));
    }
  }

  async function convert() {
    const decoded = decodedRef.current;
    if (!decoded) return;
    setBusy(true);
    setError('');
    setOutUrl('');
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    try {
      const data: Float32Array[] = [];
      for (let c = 0; c < decoded.numberOfChannels; c += 1) {
        data.push(decoded.getChannelData(c));
      }
      const base = sanitizeOutputBase(fileName, 'audio');
      const sameFormat = new RegExp(`\\.${format}$`, 'i').test(fileName);
      const outBase = sameFormat ? `${base}-converted` : base;
      if (format === 'wav') {
        const blob = encodeWavPcm(data, decoded.sampleRate);
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);
        setOutUrl(url);
        setOutName(`${outBase}.wav`);
        setOutSize(blob.size);
      } else {
        let Mp3Encoder: Mp3EncoderCtor;
        try {
          ({ Mp3Encoder } = await import('@breezystack/lamejs'));
        } catch {
          throw new Error('mp3-encoder-unavailable');
        }
        const bytes = encodeMp3Pcm(data, decoded.sampleRate, 128, Mp3Encoder);
        const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/mpeg' });
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);
        setOutUrl(url);
        setOutName(`${outBase}.mp3`);
        setOutSize(blob.size);
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'mp3-encoder-unavailable') {
        setError(t({
          bn: 'MP3 এনকোডারটি এখন লোড করা যায়নি। WAV বেছে আবার চেষ্টা করুন — WAV সবসময় কাজ করে।',
          en: 'The MP3 encoder could not be loaded right now. Choose WAV and try again — WAV always works.',
        }));
      } else {
        setError(t({ bn: 'রূপান্তর করা যায়নি। অন্য একটি অডিও ফাইল দিয়ে চেষ্টা করুন।', en: 'Conversion failed. Try a different audio file.' }));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolSection id="audio-converter-title" titleBn="অডিও কনভার্টার" titleEn="Audio Converter"
      descBn="অডিও ফাইল WAV বা MP3-এ রূপান্তর করুন"
      descEn="Convert an audio file to WAV or MP3">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); void pickFile(e.dataTransfer.files); }}
        onPaste={(e) => { if (e.clipboardData.files.length > 0) void pickFile(e.clipboardData.files); }}
        style={dragOver ? { outline: '2px dashed var(--tool-primary, #0a3d2c)', outlineOffset: 4, borderRadius: 8 } : undefined}
      >
        <label htmlFor="audio-file" style={labelStyle}>{t({ bn: 'অডিও ফাইল বাছুন', en: 'Choose an audio file' })}</label>
        <input
          id="audio-file"
          type="file"
          accept="audio/*,.wav,.mp3,.ogg,.m4a,.flac"
          style={inputStyle}
          onChange={(e) => {
            void pickFile(e.target.files);
            e.target.value = '';
          }}
        />
        <p style={noteStyle}>{t({ bn: 'WAV, MP3, OGG, M4A বা FLAC ফাইল চলবে। ফাইল এখানে ছেড়ে দেওয়া বা পেস্ট করাও যাবে।', en: 'WAV, MP3, OGG, M4A or FLAC files work. You can also drop or paste a file here.' })}</p>
        {fileName ? (
          <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} onClick={clearAll}>
            {t({ bn: 'ফাইল সরিয়ে ফেলুন', en: 'Clear file' })}
          </button>
        ) : null}
      </div>

      {fileName ? (
        <div style={resultStyle}>
          <p style={{ margin: '0 0 4px' }}><strong>{fileName}</strong></p>
          <p style={{ margin: 0, fontSize: 14 }}>
            {t({ bn: 'ধরন', en: 'Type' })}: {fileType} • {t({ bn: 'আকার', en: 'Size' })}: {formatBytes(inputSize)}
            {duration > 0 ? ` • ${t({ bn: 'দৈর্ঘ্য', en: 'Duration' })}: ${formatAudioDuration(duration)}` : ''}
            {channels > 0 ? ` • ${channels === 2 ? t({ bn: 'স্টেরিও', en: 'Stereo' }) : channels === 1 ? t({ bn: 'মনো', en: 'Mono' }) : `${channels} ${t({ bn: 'চ্যানেল (স্টেরিওতে মেশানো হবে)', en: 'channels (mixed down to stereo)' })}`}` : ''}
            {sampleRate > 0 ? ` • ${sampleRate} Hz` : ''}
          </p>
        </div>
      ) : null}

      {error ? <p style={errorStyle} role="alert">{error}</p> : null}

      {decodedRef.current || duration > 0 ? (
        <div style={{ marginTop: 14 }}>
          <label htmlFor="audio-format" style={labelStyle}>{t({ bn: 'কোন ফরম্যাটে নেবেন', en: 'Output format' })}</label>
          <select id="audio-format" style={inputStyle} value={format}
            onChange={(e) => { setFormat(e.target.value as OutFormat); setOutUrl(''); setOutName(''); }}>
            <option value="mp3">{t({ bn: 'MP3 — ছোট ফাইল (128 kbps)', en: 'MP3 — small file (128 kbps)' })}</option>
            <option value="wav">{t({ bn: 'WAV — আসল মান, বড় ফাইল', en: 'WAV — original quality, larger file' })}</option>
          </select>
          <div style={{ marginTop: 12 }}>
            <button type="button" className="ev-btn ev-btn-primary" style={{ minHeight: 44 }}
              onClick={() => void convert()} disabled={busy}>
              {busy
                ? t({ bn: 'রূপান্তর হচ্ছে…', en: 'Converting…' })
                : t({ bn: '⬇ রূপান্তর করুন', en: '⬇ Convert' })}
            </button>
          </div>
        </div>
      ) : null}

      {outUrl ? (
        <div style={resultStyle}>
          <p style={{ margin: '0 0 8px' }}>
            <strong>{t({ bn: 'রূপান্তর হয়েছে!', en: 'Converted!' })}</strong> — {formatBytes(inputSize)} → {formatBytes(outSize)}
            {duration > 0 ? ` • ${formatAudioDuration(duration)}` : ''}
          </p>
          <label htmlFor="audio-out-name" style={labelStyle}>{t({ bn: 'আউটপুট ফাইলের নাম', en: 'Output file name' })}</label>
          <input id="audio-out-name" style={inputStyle} type="text" value={outName}
            onChange={(e) => setOutName(e.target.value)} />
          <a className="ev-btn ev-btn-primary" style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
            href={outUrl} download={`${sanitizeOutputBase(outName, 'audio')}.${outName.toLowerCase().endsWith('.mp3') ? 'mp3' : 'wav'}`}>
            {t({ bn: '⬇ ডাউনলোড করুন', en: '⬇ Download' })}
          </a>
        </div>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'MP3 ছোট ফাইল দেয় (128 kbps), WAV আসল মান ধরে রাখে কিন্তু ফাইল বড় হয়।', en: 'MP3 gives a small file (128 kbps); WAV keeps the original quality but the file is larger.' })}</p>
    </ToolSection>
  );
}
