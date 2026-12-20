// Eduvelto Caption Maker — own MVP inspired by the general concept of
// auto-caption editors (no copied name, templates, or code).
// Features: video preview in 9:16 / 1:1 / 4:5 / 16:9 with safe-area guide,
// Bangla/English captions from live speech recognition (browser dependent,
// accuracy varies — always review) or a pasted transcript, word-level
// karaoke timing, cue editing, original style presets, silence detection
// (auto-cut list + skip in preview), basic clean-sound filter chain,
// SRT / VTT / ASS export, and caption burn-in export to WebM via canvas.

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, labelStyle, cardStyle, primaryButtonStyle, buttonStyle, noteStyle } from './toolUi';
import {
  ASPECT_RATIOS, CAPTION_STYLES, activeCue, activeWordIndex, appendRecognizedCues,
  assignTimings, cuesFromChunks, detectSilences, mixToMono, silenceSavings,
  splitTranscript, toAss, toSrt, toVtt, validateCues, wrapCaptionWords,
  type CaptionCue, type CueIssue, type SilenceSegment, type TranscriptChunk,
} from '../../lib/tools/captionMaker';

const selectStyle: CSSProperties = {
  minHeight: 44, padding: '10px 12px', borderRadius: 8,
  border: '1px solid var(--line)', fontSize: 15, background: 'var(--surface)', color: 'var(--heading)',
};
const smallInput: CSSProperties = { ...selectStyle, width: 84, padding: '8px' };

function download(name: string, content: Blob | string, type = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function CaptionMakerTool() {
  const { t } = useLanguage();
  const [videoUrl, setVideoUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [aspect, setAspect] = useState<(typeof ASPECT_RATIOS)[number]>(ASPECT_RATIOS[0]);
  const [styleId, setStyleId] = useState(CAPTION_STYLES[0].id);
  const [showSafe, setShowSafe] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [cues, setCues] = useState<CaptionCue[]>([]);
  const [lang, setLang] = useState('bn-BD');
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const [silences, setSilences] = useState<SilenceSegment[]>([]);
  const [skipSilence, setSkipSilence] = useState(false);
  const [cleanSound, setCleanSound] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportPct, setExportPct] = useState(0);
  const [notice, setNotice] = useState('');
  const [interim, setInterim] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [silenceChecked, setSilenceChecked] = useState(false);
  const [model, setModel] = useState<'base' | 'tiny'>('base');
  const [transcribing, setTranscribing] = useState(false);
  const [autoStatus, setAutoStatus] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileRef = useRef<File | null>(null);
  const recognitionRef = useRef<{ stop: () => void; start: () => void } | null>(null);
  const wantListeningRef = useRef(false);
  const listenClockRef = useRef({ wallStart: 0, cueBase: 0 });
  const exportCancelRef = useRef(false);
  const audioGraphRef = useRef<{ ctx: AudioContext; clean: BiquadFilterNode; comp: DynamicsCompressorNode } | null>(null);

  const style = CAPTION_STYLES.find((s) => s.id === styleId) ?? CAPTION_STYLES[0];
  const cue = activeCue(cues, time);

  useEffect(() => () => {
    wantListeningRef.current = false;
    recognitionRef.current?.stop();
    if (videoUrl) URL.revokeObjectURL(videoUrl);
  }, [videoUrl]);

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (file.type && !file.type.startsWith('video/') && !file.type.startsWith('audio/')) {
      setError(t({ bn: 'ভিডিও বা অডিও ফাইল বেছে নিন।', en: 'Choose a video or audio file.' }));
      return;
    }
    fileRef.current = file;
    setFileName(file.name);
    setVideoUrl(URL.createObjectURL(file));
    // A new file invalidates the old file's duration, cues and silences.
    setDuration(0); setTime(0); setCues([]); setSilences([]);
    setSkipSilence(false); setSilenceChecked(false); setError('');
    setNotice(file.size > 200 * 1024 * 1024
      ? t({ bn: 'বড় ফাইল: নীরব অংশ খোঁজা ও ভিডিও export ধীর হতে পারে বা ব্যর্থ হতে পারে। SRT/VTT/ASS export ঠিক থাকবে।', en: 'Large file: silence analysis and video export may be slow or fail. SRT/VTT/ASS export still works.' })
      : '');
  };

  const buildFromTranscript = () => {
    const texts = splitTranscript(transcript);
    if (!texts.length) { setError(t({ bn: 'আগে লেখা বসান।', en: 'Paste a transcript first.' })); return; }
    if (cues.length && !window.confirm(t({ bn: 'আগের ক্যাপশন লাইনগুলো বদলে নতুন লাইন বসবে। চলবে?', en: 'This replaces the current caption lines. Continue?' }))) return;
    const estimated = !(duration > 0);
    const dur = estimated ? Math.max(6, texts.length * 2.2) : duration;
    setCues(assignTimings(texts, dur));
    setError('');
    setNotice(estimated
      ? t({ bn: 'ভিডিওর দৈর্ঘ্য পাওয়া যায়নি, তাই সময় অনুমান করে বসানো হয়েছে — মিলিয়ে ঠিক করুন।', en: 'Video duration was unavailable, so timings are estimated — check and adjust them.' })
      : t({ bn: 'সময় লেখার দৈর্ঘ্য অনুযায়ী ভাগ করা হয়েছে — কথা শুরুর জায়গা মিলিয়ে ঠিক করুন।', en: 'Timings are spread by text length — adjust them to where speech actually starts.' }));
  };

  const stopListening = () => {
    wantListeningRef.current = false;
    recognitionRef.current?.stop();
    setListening(false);
    setInterim('');
  };


  // Auto caption FROM THE FILE: decode its audio to 16 kHz mono and run a
  // Whisper model on the device (Transformers.js, loaded on demand; the
  // model downloads once and is then cached by the browser). This is the
  // path owners expect — the microphone path below cannot hear a file.
  const autoCaptionFromFile = async () => {
    const file = fileRef.current;
    if (!file) { setError(t({ bn: 'আগে ভিডিও/অডিও ফাইল বেছে নিন, তারপর অটো ক্যাপশন চাপুন।', en: 'Choose a video/audio file first, then press Auto caption.' })); return; }
    setError('');
    setTranscribing(true);
    try {
      setAutoStatus(t({ bn: 'ফাইলের অডিও পড়ছি…', en: 'Reading audio from the file…' }));
      const decodeCtx = new AudioContext();
      let buffer: AudioBuffer;
      try {
        buffer = await decodeCtx.decodeAudioData(await file.arrayBuffer());
      } finally { await decodeCtx.close().catch(() => undefined); }
      if (buffer.duration > 900) {
        setError(t({ bn: 'ফাইল ১৫ মিনিটের বেশি লম্বা। ছোট অংশ কেটে আবার চেষ্টা করুন।', en: 'The file is longer than 15 minutes. Trim a shorter part and try again.' }));
        return;
      }
      const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(buffer.duration * 16000)), 16000);
      const source = offline.createBufferSource();
      source.buffer = buffer;
      source.connect(offline.destination);
      source.start();
      const rendered = await offline.startRendering();
      const audio = rendered.getChannelData(0);

      const sizeMb = model === 'base' ? 76 : 41;
      setAutoStatus(t({
        bn: `ক্যাপশন মডেল নামছে (প্রথমবার প্রায় ${sizeMb} MB, পরে cache থেকে চলবে)…`,
        en: `Downloading the caption model (about ${sizeMb} MB the first time, cached afterwards)…`,
      }));
      const transformersUrl = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.2/+esm';
      const mod = await import(/* @vite-ignore */ transformersUrl) as {
        pipeline: (task: string, modelId: string, opts: Record<string, unknown>) => Promise<
          (audio: Float32Array, opts: Record<string, unknown>) => Promise<{ text?: string; chunks?: TranscriptChunk[] }>>;
      };
      const transcriber = await mod.pipeline('automatic-speech-recognition', `Xenova/whisper-${model}`, {
        dtype: 'q8',
        progress_callback: (info: { status?: string; progress?: number }) => {
          if (info.status === 'progress' && typeof info.progress === 'number') {
            setAutoStatus(t({
              bn: `ক্যাপশন মডেল নামছে… ${Math.round(info.progress)}%`,
              en: `Downloading the caption model… ${Math.round(info.progress)}%`,
            }));
          }
        },
      });
      setAutoStatus(t({ bn: 'কথা শুনে ক্যাপশন বানাচ্ছি… লম্বা ফাইলে সময় লাগতে পারে।', en: 'Listening and building captions… long files can take a while.' }));
      const result = await transcriber(audio, {
        language: lang.startsWith('bn') ? 'bengali' : 'english',
        task: 'transcribe',
        return_timestamps: true,
        chunk_length_s: 30,
        stride_length_s: 5,
      });
      const chunks = result.chunks?.length
        ? result.chunks
        : (result.text?.trim() ? [{ text: result.text, timestamp: [0, buffer.duration] as [number, number] }] : []);
      const built = cuesFromChunks(chunks, buffer.duration);
      if (!built.length) {
        setError(t({ bn: 'ফাইলে পরিষ্কার কথা পাওয়া যায়নি। আওয়াজ বেশি এমন ফাইল দিয়ে আবার চেষ্টা করুন, অথবা লেখা বসিয়ে ক্যাপশন বানান।', en: 'No clear speech was found in the file. Try a file with louder speech, or paste the transcript.' }));
        return;
      }
      setCues(built);
      setTranscript(built.map((c) => c.text).join(' '));
      const romanized = lang.startsWith('bn') && !/[\u0980-\u09FF]/.test(built.map((c) => c.text).join(' '));
      setAutoStatus(t({
        bn: romanized
          ? `অটো ক্যাপশন তৈরি: ${built.length} লাইন, তবে বাংলা হরফে আসেনি (ছোট মডেলের সীমা)। লাইনগুলো ঠিক করে নিন, অথবা মাইকে কথা বলে বাংলা হরফে ক্যাপশন বানান।`
          : `অটো ক্যাপশন তৈরি: ${built.length} লাইন। ভুল থাকতে পারে — নিচে মিলিয়ে ঠিক করুন।`,
        en: `Auto captions ready: ${built.length} lines. Mistakes are possible — check and fix them below.`,
      }));
    } catch {
      setError(t({
        bn: 'অটো ক্যাপশন হয়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন (প্রথমবার মডেল নামতে হয়), অথবা লেখা বসিয়ে ক্যাপশন বানান।',
        en: 'Auto caption failed. Check your internet connection and try again (the model downloads the first time), or paste the transcript.',
      }));
      setAutoStatus('');
    } finally { setTranscribing(false); }
  };

  const startListening = () => {
    const w = window as unknown as Record<string, unknown>;
    const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as
      | (new () => {
          lang: string; interimResults: boolean; continuous: boolean;
          onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>>; resultIndex: number }) => void) | null;
          onerror: ((e: { error: string }) => void) | null;
          onend: (() => void) | null; start: () => void; stop: () => void;
        }) | undefined;
    if (!Ctor) {
      setError(t({ bn: 'এই ব্রাউজারে কণ্ঠ শনাক্তকরণ নেই। Chrome বা Edge ব্যবহার করুন, অথবা লেখা বসিয়ে ক্যাপশন বানান।', en: 'Speech recognition is not available in this browser. Use Chrome or Edge, or paste a transcript.' }));
      return;
    }
    setError(''); setInterim('');
    // Cue clock: while the video plays, its timeline is the truth. Paused or
    // mic-only speech uses elapsed wall time from the last cue end, so lines
    // do not all pile up at the paused timestamp.
    listenClockRef.current = {
      wallStart: performance.now(),
      cueBase: Math.max(videoRef.current?.currentTime ?? 0, cues.reduce((m, c) => Math.max(m, c.end), 0)),
    };
    if (videoRef.current && videoUrl) void videoRef.current.play().catch(() => undefined);
    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.onresult = (e) => {
      let live = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i] as unknown as { isFinal?: boolean; 0?: { transcript: string } };
        const text = result[0]?.transcript?.trim() ?? '';
        if (!text) continue;
        if (!result.isFinal) { live = text; continue; }
        const video = videoRef.current;
        const end = video && videoUrl && !video.paused
          ? video.currentTime
          : listenClockRef.current.cueBase + (performance.now() - listenClockRef.current.wallStart) / 1000;
        const texts = splitTranscript(text);
        setCues((prev) => appendRecognizedCues(prev, texts, end));
      }
      setInterim(live);
    };
    recognition.onerror = (e) => {
      // 'no-speech'/'aborted' are routine (silence, manual stop, auto-restart);
      // onend decides whether to keep listening. Only real failures surface.
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      wantListeningRef.current = false;
      setListening(false); setInterim('');
      setError(e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? t({ bn: 'মাইকের অনুমতি দেওয়া হয়নি। ব্রাউজারের ঠিকানা বারের পাশে মাইক অনুমতি চালু করে আবার চেষ্টা করুন।', en: 'Microphone permission was denied. Allow the microphone in the browser address bar and try again.' })
        : e.error === 'network'
          ? t({ bn: 'কণ্ঠ শনাক্তকরণের সার্ভিসে যোগাযোগ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন, অথবা লেখা বসিয়ে ক্যাপশন বানান।', en: 'The speech recognition service could not be reached. Check the connection and retry, or paste a transcript.' })
          : t({ bn: 'কণ্ঠ শোনা যায়নি। মাইকের অনুমতি দেখে আবার চেষ্টা করুন।', en: 'Speech could not be heard. Check microphone permission and try again.' }));
    };
    recognition.onend = () => {
      // Browsers stop continuous recognition on their own; restart until the
      // user presses Stop, instead of silently ending a long dictation.
      if (wantListeningRef.current) {
        try { recognition.start(); return; } catch { /* fall through */ }
      }
      setListening(false); setInterim('');
    };
    recognitionRef.current = recognition;
    wantListeningRef.current = true;
    try { recognition.start(); setListening(true); } catch {
      wantListeningRef.current = false;
      setError(t({ bn: 'শুরু করা যায়নি।', en: 'Could not start.' }));
    }
  };

  const analyzeSilence = async () => {
    const file = fileRef.current;
    if (!file) { setError(t({ bn: 'আগে ভিডিও/অডিও ফাইল বেছে নিন।', en: 'Choose a video/audio file first.' })); return; }
    if (file.size > 250 * 1024 * 1024) {
      setError(t({ bn: 'ফাইলটি ২৫০ MB-এর বড় — নীরব অংশ খোঁজা এই ফাইলে করা যাবে না। ছোট ফাইল বা শুধু অডিও ব্যবহার করুন।', en: 'This file is over 250 MB — silence analysis cannot run on it. Use a smaller file or audio only.' }));
      return;
    }
    setAnalyzing(true);
    let ctx: AudioContext | null = null;
    try {
      ctx = new AudioContext();
      const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
      const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
      setSilences(detectSilences(mixToMono(channels), buffer.sampleRate));
      setSilenceChecked(true);
      setError('');
    } catch {
      setError(t({ bn: 'এই ফাইলের অডিও পড়া যায়নি। অন্য ফরম্যাট (MP4/WebM/MP3/WAV) চেষ্টা করুন।', en: 'Could not read audio from this file. Try another format (MP4/WebM/MP3/WAV).' }));
    } finally {
      setAnalyzing(false);
      if (ctx) await ctx.close().catch(() => undefined);
    }
  };

  const toggleCleanSound = (on: boolean) => {
    setCleanSound(on);
    const video = videoRef.current;
    if (!video) return;
    try {
      if (!audioGraphRef.current) {
        const ctx = new AudioContext();
        const source = ctx.createMediaElementSource(video);
        const clean = ctx.createBiquadFilter();
        clean.type = 'highpass'; clean.frequency.value = 90;
        const comp = ctx.createDynamicsCompressor();
        source.connect(clean); clean.connect(comp); comp.connect(ctx.destination);
        audioGraphRef.current = { ctx, clean, comp };
      }
      const { ctx, clean, comp } = audioGraphRef.current;
      // Basic rumble cut + levelling; not AI noise removal. Off = near-bypass
      // (the media-element graph itself cannot be un-routed once created).
      clean.frequency.value = on ? 120 : 10;
      comp.threshold.value = on ? -24 : 0;
      comp.ratio.value = on ? 4 : 1;
      void ctx.resume();
    } catch { /* preview audio graph is best-effort */ }
  };

  const onTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    setTime(video.currentTime);
    if (skipSilence) {
      const seg = silences.find((s) => video.currentTime > s.start + 0.15 && video.currentTime < s.end - 0.15);
      if (seg) video.currentTime = seg.end - 0.1;
    }
  };

  const exportBurnIn = async () => {
    const video = videoRef.current;
    if (!video || !videoUrl) { setError(t({ bn: 'আগে ভিডিও বেছে নিন।', en: 'Choose a video first.' })); return; }
    if (!video.videoWidth || !video.videoHeight) {
      setError(t({ bn: 'এটি অডিও ফাইল — ক্যাপশনসহ ভিডিও বানাতে ভিডিও ফাইল লাগবে। SRT/VTT/ASS নেওয়া যাবে।', en: 'This is an audio file — captioned video export needs a video file. SRT/VTT/ASS still work.' }));
      return;
    }
    if (typeof MediaRecorder === 'undefined') { setError(t({ bn: 'এই ব্রাউজারে ভিডিও export সমর্থিত নয়। SRT/VTT/ASS নিন।', en: 'Video export is not supported in this browser. Use SRT/VTT/ASS.' })); return; }
    // Snapshot everything so edits during the realtime render cannot corrupt it.
    const snapCues = cues; const snapStyle = style; const snapAspect = aspect;
    const wasSkip = skipSilence;
    setSkipSilence(false);
    exportCancelRef.current = false;
    setExporting(true); setExportPct(0); setError('');
    setNotice(t({
      bn: 'ভিডিও তৈরি হচ্ছে — এটি ভিডিওর দৈর্ঘ্যের সমান সময় নেয়। এই ট্যাব খোলা রাখুন, ভিডিও pause করবেন না।',
      en: 'Rendering the video — it takes as long as the video itself. Keep this tab visible and do not pause the video.',
    }));
    try {
      const W = snapAspect.w >= snapAspect.h ? 1280 : Math.round(1280 * snapAspect.w / snapAspect.h);
      const H = snapAspect.w >= snapAspect.h ? Math.round(1280 * snapAspect.h / snapAspect.w) : 1280;
      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      const g = canvas.getContext('2d');
      if (!g) throw new Error('no ctx');
      const stream = canvas.captureStream(30);
      let hasAudio = false;
      try {
        const vs = (video as unknown as { captureStream?: () => MediaStream }).captureStream?.();
        vs?.getAudioTracks().forEach((tr) => { stream.addTrack(tr); hasAudio = true; });
      } catch { /* audio track optional */ }
      const mime = ['video/webm;codecs=vp9,opus', 'video/webm', 'video/mp4']
        .find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
      const recorder = new MediaRecorder(stream, {
        ...(mime ? { mimeType: mime } : {}),
        videoBitsPerSecond: 5_000_000,
        audioBitsPerSecond: 128_000,
      });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      const done = new Promise<void>((resolve) => { recorder.onstop = () => resolve(); });
      // Wait for the seek to 0 to land before recording, or the export can
      // start mid-video while captions assume t=0.
      await new Promise<void>((resolve) => {
        if (video.currentTime < 0.05) { resolve(); return; }
        const onSeeked = () => { video.removeEventListener('seeked', onSeeked); resolve(); };
        video.addEventListener('seeked', onSeeked);
        video.currentTime = 0;
        setTimeout(resolve, 2000);
      });
      await video.play();
      recorder.start(250);
      let finished = false;
      const draw = () => {
        if (finished) return;
        if (exportCancelRef.current || video.ended || video.paused) {
          finished = true;
          if (recorder.state !== 'inactive') recorder.stop();
          return;
        }
        if (duration > 0) setExportPct(Math.min(99, Math.round((video.currentTime / duration) * 100)));
        const scale = Math.max(W / video.videoWidth, H / video.videoHeight);
        const dw = video.videoWidth * scale, dh = video.videoHeight * scale;
        g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
        g.drawImage(video, (W - dw) / 2, (H - dh) / 2, dw, dh);
        const c = activeCue(snapCues, video.currentTime);
        if (c) {
          const words = c.text.split(/\s+/).filter(Boolean);
          const active = activeWordIndex(c, video.currentTime);
          let fontPx = Math.round(W * snapStyle.fontScale);
          const setFont = () => { g.font = `${snapStyle.bold ? '700' : '500'} ${fontPx}px "Hind Siliguri", sans-serif`; };
          setFont();
          // Wrap to at most 2 lines; shrink until the widest line fits, so
          // long Bangla lines are never clipped at the canvas edges.
          let lines = wrapCaptionWords(words, (txt) => g.measureText(txt).width, W * 0.88);
          const widest = () => Math.max(...lines.map((l) => g.measureText(l.join(' ')).width), 1);
          while (widest() > W * 0.88 && fontPx > 14) {
            fontPx = Math.max(14, Math.floor(fontPx * 0.92));
            setFont();
            lines = wrapCaptionWords(words, (txt) => g.measureText(txt).width, W * 0.88);
          }
          const lineH = fontPx * 1.35;
          const boxW = Math.min(W * 0.94, widest() + fontPx);
          const boxH = lineH * lines.length + fontPx * 0.5;
          const yBottom = H * 0.93;
          g.fillStyle = snapStyle.bg;
          g.beginPath();
          if (typeof g.roundRect === 'function') g.roundRect((W - boxW) / 2, yBottom - boxH, boxW, boxH, fontPx * 0.35);
          else g.rect((W - boxW) / 2, yBottom - boxH, boxW, boxH);
          g.fill();
          g.textBaseline = 'middle'; g.textAlign = 'left';
          const space = g.measureText(' ').width;
          let wordIdx = 0;
          lines.forEach((lineWords, li) => {
            const widths = lineWords.map((wd) => g.measureText(wd).width);
            const totalW = widths.reduce((a, b) => a + b, 0) + space * (lineWords.length - 1);
            let x = (W - totalW) / 2;
            const y = yBottom - boxH + fontPx * 0.25 + lineH * (li + 0.5);
            lineWords.forEach((wd, i) => {
              g.fillStyle = wordIdx === active ? snapStyle.highlight : snapStyle.color;
              g.fillText(wd, x, y);
              x += widths[i] + space;
              wordIdx++;
            });
          });
        }
        requestAnimationFrame(draw);
      };
      draw();
      await done;
      if (exportCancelRef.current || !video.ended) {
        // Cancelled or paused mid-render: never download a truncated file
        // as if it were the finished export.
        setNotice(t({ bn: 'ভিডিও export বাতিল হয়েছে — কোনো ফাইল ডাউনলোড হয়নি।', en: 'Video export was cancelled — no file was downloaded.' }));
      } else {
        const ext = recorder.mimeType.includes('mp4') ? 'mp4' : 'webm';
        download(`eduvelto-caption-video.${ext}`, new Blob(chunks, { type: recorder.mimeType || 'video/webm' }));
        setExportPct(100);
        setNotice(hasAudio
          ? t({ bn: 'ক্যাপশনসহ ভিডিও ডাউনলোড হয়েছে।', en: 'Captioned video downloaded.' })
          : t({ bn: 'ভিডিও ডাউনলোড হয়েছে, তবে এই ব্রাউজারে অডিও ট্র্যাক যোগ করা যায়নি — ফাইলটি নিঃশব্দ হতে পারে।', en: 'Video downloaded, but this browser could not attach the audio track — the file may be silent.' }));
      }
    } catch {
      setError(t({ bn: 'ভিডিও export হয়নি। SRT/VTT/ASS export ব্যবহার করুন।', en: 'Video export failed. Use SRT/VTT/ASS export.' }));
    } finally {
      setExporting(false);
      setSkipSilence(wasSkip);
    }
  };

  const updateCue = (id: number, patch: Partial<CaptionCue>) =>
    setCues((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const issues = validateCues(cues, duration);
  const droppedCount = issues.filter((i) => i.kind === 'invalid-range' || i.kind === 'empty').length;
  const issueLabel = (kind: CueIssue['kind']) => t({
    bn: { 'invalid-range': 'সময় ভুল (শেষ শুরুর আগে)', empty: 'লেখা খালি', overlap: 'পরের লাইনের সঙ্গে সময় মিলে গেছে', 'too-short': 'খুব অল্প সময় দেখাবে', 'too-fast': 'পড়ার জন্য খুব দ্রুত', 'beyond-duration': 'ভিডিওর দৈর্ঘ্যের বাইরে' }[kind],
    en: { 'invalid-range': 'end is not after start', empty: 'text is empty', overlap: 'overlaps the next line', 'too-short': 'shown too briefly', 'too-fast': 'too fast to read', 'beyond-duration': 'beyond the video duration' }[kind],
  });
  const downloadCaptions = (name: string, content: string) => {
    if (droppedCount) {
      setNotice(t({
        bn: `${droppedCount}টি ভুল/খালি লাইন export-এ যাবে না — বাকিগুলো ডাউনলোড হচ্ছে।`,
        en: `${droppedCount} invalid/empty line(s) will not be exported — downloading the rest.`,
      }));
    }
    download(name, content);
  };
  const addCue = () => setCues((prev) => {
    const start = prev.length ? Math.max(...prev.map((c) => c.end)) : 0;
    const id = prev.reduce((m, c) => Math.max(m, c.id), 0) + 1;
    return [...prev, { id, start: Math.round(start * 10) / 10, end: Math.round((start + 2) * 10) / 10, text: '' }];
  });
  const seekTo = (sec: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(0, sec);
    void video.play().catch(() => undefined);
  };

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero
        titleBn="ক্যাপশন মেকার" titleEn="Caption Maker"
        descBn="ভিডিওতে বাংলা/English ক্যাপশন বানান, শব্দ ধরে সময় ঠিক করুন, SRT/VTT/ASS বা ক্যাপশনসহ ভিডিও export করুন"
        descEn="Create Bangla/English captions for your video, adjust word timing, and export SRT/VTT/ASS or a captioned video"
        chipBn="কণ্ঠ শনাক্তকরণের নির্ভুলতা ব্রাউজার ও আওয়াজের ওপর নির্ভর করে — প্রকাশের আগে মিলিয়ে নিন"
        chipEn="Recognition accuracy depends on browser and audio quality — review before publishing"
      />

      <label style={labelStyle} htmlFor="cap-file">{t({ bn: 'ভিডিও ফাইল', en: 'Video file' })}</label>
      <input id="cap-file" type="file" accept="video/*,audio/*" onChange={(e) => onFile(e.target.files?.[0])} />
      {fileName ? <p style={noteStyle}>{fileName}{duration ? ` · ${duration.toFixed(1)}s` : ''}</p> : null}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12, alignItems: 'flex-end' }}>
        <div>
          <label style={labelStyle} htmlFor="cap-aspect">{t({ bn: 'সাইজ', en: 'Aspect ratio' })}</label>
          <select id="cap-aspect" style={selectStyle} value={aspect.id}
            onChange={(e) => setAspect(ASPECT_RATIOS.find((a) => a.id === e.target.value) ?? ASPECT_RATIOS[0])}>
            {ASPECT_RATIOS.map((a) => <option key={a.id} value={a.id}>{t({ bn: a.labelBn, en: a.labelEn })}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="cap-style">{t({ bn: 'ক্যাপশন স্টাইল', en: 'Caption style' })}</label>
          <select id="cap-style" style={selectStyle} value={styleId} onChange={(e) => setStyleId(e.target.value)}>
            {CAPTION_STYLES.map((s) => <option key={s.id} value={s.id}>{t({ bn: s.nameBn, en: s.nameEn })}</option>)}
          </select>
        </div>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', minHeight: 44 }}>
          <input type="checkbox" checked={showSafe} onChange={(e) => setShowSafe(e.target.checked)} />
          {t({ bn: 'Safe area দেখান', en: 'Show safe area' })}
        </label>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', minHeight: 44 }}>
          <input type="checkbox" checked={cleanSound} onChange={(e) => toggleCleanSound(e.target.checked)} />
          {t({ bn: 'Clean sound (সাধারণ ফিল্টার)', en: 'Clean sound (basic filter)' })}
        </label>
      </div>

      <div style={{
        position: 'relative', margin: '14px auto', width: 'min(100%, 420px)',
        aspectRatio: `${aspect.w} / ${aspect.h}`, background: '#000', borderRadius: 12, overflow: 'hidden',
      }}>
        {videoUrl ? (
          <video ref={videoRef} src={videoUrl} controls playsInline
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
            onTimeUpdate={onTimeUpdate} />
        ) : (
          <div style={{ color: '#fff', display: 'grid', placeItems: 'center', height: '100%', padding: 16, textAlign: 'center' }}>
            {t({ bn: 'ভিডিও বেছে নিলে এখানে preview দেখাবে', en: 'Choose a video to see the preview here' })}
          </div>
        )}
        {showSafe ? (
          <div aria-hidden style={{ position: 'absolute', inset: '10% 8% 18% 8%', border: '2px dashed rgba(255,255,255,0.65)', borderRadius: 8, pointerEvents: 'none' }} />
        ) : null}
        {cue ? (
          <div style={{
            position: 'absolute', left: '6%', right: '6%', bottom: '9%', textAlign: 'center',
            background: style.bg, color: style.color, borderRadius: 10, padding: '8px 10px',
            fontWeight: style.bold ? 700 : 500, fontSize: 'clamp(16px, 4.6vw, 24px)', lineHeight: 1.35, pointerEvents: 'none',
          }}>
            {cue.text.split(/\s+/).map((word, i) => (
              <span key={i} style={{ color: i === activeWordIndex(cue, time) ? style.highlight : style.color }}>{word} </span>
            ))}
          </div>
        ) : null}
      </div>


      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end', marginTop: 6 }}>
        <div>
          <label style={labelStyle} htmlFor="cap-model">{t({ bn: 'অটো ক্যাপশনের মান', en: 'Auto caption quality' })}</label>
          <select id="cap-model" style={selectStyle} value={model} disabled={transcribing}
            onChange={(e) => setModel(e.target.value === 'tiny' ? 'tiny' : 'base')}>
            <option value="base">{t({ bn: 'ভালো বাংলা (প্রথমবার ~76 MB নামবে)', en: 'Better Bangla (~76 MB first download)' })}</option>
            <option value="tiny">{t({ bn: 'দ্রুত (প্রথমবার ~41 MB নামবে)', en: 'Faster (~41 MB first download)' })}</option>
          </select>
        </div>
        <button type="button" style={primaryButtonStyle} disabled={transcribing} onClick={autoCaptionFromFile}>
          {transcribing
            ? t({ bn: 'অটো ক্যাপশন হচ্ছে…', en: 'Auto captioning…' })
            : t({ bn: 'ভিডিও ফাইল থেকে অটো ক্যাপশন', en: 'Auto caption from video file' })}
        </button>
      </div>
      {autoStatus ? <p role="status" style={{ ...noteStyle, fontWeight: 700 }}>{autoStatus}</p> : null}
      <p style={noteStyle}>
        {t({
          bn: 'ফাইল বেছে উপরের বোতাম চাপলেই ভিডিওর কথা শুনে সময়সহ ক্যাপশন তৈরি হবে — মাইক লাগবে না। প্রথমবার মডেল নামতে ইন্টারনেট লাগবে, পরে cache থেকে চলবে। নির্ভুলতা আওয়াজের ওপর নির্ভর করে, লাইন মিলিয়ে নিন।',
          en: 'Choose a file and press the button above: captions are built from the video speech with timing — no microphone needed. The first run downloads the model; later runs use the cache. Accuracy depends on the audio, so check the lines.',
        })}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
        <div>
          <label style={labelStyle} htmlFor="cap-lang">{t({ bn: 'কণ্ঠের ভাষা', en: 'Speech language' })}</label>
          <select id="cap-lang" style={selectStyle} value={lang} onChange={(e) => setLang(e.target.value)} disabled={listening}>
            <option value="bn-BD">বাংলা (বাংলাদেশ)</option>
            <option value="en-US">English (US)</option>
            <option value="en-GB">English (UK)</option>
          </select>
        </div>
        {listening ? (
          <button type="button" style={primaryButtonStyle} onClick={stopListening}>
            {t({ bn: 'থামান', en: 'Stop listening' })}
          </button>
        ) : (
          <button type="button" style={buttonStyle} onClick={startListening}>
            {t({ bn: 'মাইকে কথা বলে ক্যাপশন', en: 'Caption by speaking into the mic' })}
          </button>
        )}
        <button type="button" style={buttonStyle} onClick={analyzeSilence} disabled={analyzing}>
          {analyzing
            ? t({ bn: 'অডিও মাপা হচ্ছে…', en: 'Analyzing audio…' })
            : t({ bn: 'নীরব অংশ খুঁজুন (Auto Cut)', en: 'Find silences (Auto Cut)' })}
        </button>
      </div>
      {listening ? (
        <p role="status" aria-live="polite" style={{ ...noteStyle, fontWeight: 600 }}>
          {interim || t({ bn: 'শুনছি… কথা বলুন বা ভিডিও চালান।', en: 'Listening… speak or play the video.' })}
        </p>
      ) : null}
      <p style={noteStyle}>
        {t({
          bn: 'মাইকের এই অপশন আপনার কণ্ঠ শোনে, ফাইল শোনে না। ফাইলের জন্য উপরের অটো ক্যাপশন ব্যবহার করুন। ভুল থাকতে পারে — নিচে ঠিক করে নিন।',
          en: 'This microphone option listens to your voice, not to the file. For the file itself use Auto caption above. Mistakes are possible — fix them below.',
        })}
      </p>

      <label style={labelStyle} htmlFor="cap-transcript">{t({ bn: 'অথবা পুরো লেখা বসান', en: 'Or paste the full transcript' })}</label>
      <textarea id="cap-transcript" value={transcript} onChange={(e) => setTranscript(e.target.value)}
        rows={4} style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 8, border: '1px solid var(--line)', fontFamily: 'inherit', fontSize: 15 }}
        placeholder={t({ bn: 'ভিডিওতে যা বলা হয়েছে তা এখানে লিখুন…', en: 'Type what is said in the video…' })} />
      <ButtonRow>
        <button type="button" style={primaryButtonStyle} onClick={buildFromTranscript}>
          {t({ bn: 'লেখা থেকে ক্যাপশন বানান', en: 'Build captions from text' })}
        </button>
      </ButtonRow>

      {silenceChecked && !silences.length ? (
        <p style={noteStyle}>{t({ bn: 'কোনো লম্বা নীরব অংশ পাওয়া যায়নি।', en: 'No long silent parts were found.' })}</p>
      ) : null}
      {silences.length ? (
        <div style={{ marginTop: 14 }}>
          <p style={{ fontWeight: 700 }}>
            {t({ bn: `নীরব অংশ: ${silences.length}টি, কাটলে প্রায় ${silenceSavings(silences)} সেকেন্ড বাঁচবে`, en: `Silences: ${silences.length}, cutting saves about ${silenceSavings(silences)}s` })}
          </p>
          <ul style={{ margin: '6px 0', paddingLeft: 18 }}>
            {silences.slice(0, 20).map((s, i) => (
              <li key={i}>
                <button type="button" style={{ ...buttonStyle, minHeight: 36, padding: '4px 10px' }} onClick={() => seekTo(s.start)}>
                  {s.start.toFixed(1)}s – {s.end.toFixed(1)}s
                </button>
              </li>
            ))}
          </ul>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={skipSilence} onChange={(e) => setSkipSilence(e.target.checked)} />
            {t({ bn: 'Preview-তে নীরব অংশ এড়িয়ে যান', en: 'Skip silences in preview' })}
          </label>
        </div>
      ) : null}

      {cues.length ? (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontWeight: 700 }}>{t({ bn: `ক্যাপশন লাইন: ${cues.length}টি — লেখা ও সময় ঠিক করুন`, en: `Caption lines: ${cues.length} — edit text and timing` })}</p>
          {issues.length ? (
            <div role="status" style={{ marginTop: 8, padding: '10px 12px', borderRadius: 8, background: '#fffbeb', color: '#92400e' }}>
              <strong>{t({ bn: `যাচাইয়ে ${issues.length}টি সমস্যা:`, en: `${issues.length} quality issue(s):` })}</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                {issues.slice(0, 8).map((issue, i) => (
                  <li key={i}>{t({ bn: 'লাইন', en: 'Line' })} {cues.findIndex((c) => c.id === issue.cueId) + 1}: {issueLabel(issue.kind)}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p style={noteStyle}>{t({ bn: 'সময় ও পড়ার গতি যাচাইয়ে ঠিক আছে। লেখা নিজে মিলিয়ে নিন।', en: 'Timing and reading-speed checks pass. Still proofread the text yourself.' })}</p>
          )}
          {cues.map((c) => (
            <div key={c.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8, alignItems: 'center' }}>
              <button type="button" style={{ ...buttonStyle, minHeight: 44 }} onClick={() => seekTo(c.start)}
                aria-label={t({ bn: 'এই লাইন থেকে চালান', en: 'Play from this line' })}>▶</button>
              <input aria-label={t({ bn: 'শুরু (সেকেন্ড)', en: 'Start (seconds)' })} type="number" step="0.1" min="0"
                style={smallInput} key={`s-${c.id}-${c.start}`} defaultValue={c.start}
                onBlur={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) updateCue(c.id, { start: Math.max(0, v) }); }} />
              <input aria-label={t({ bn: 'শেষ (সেকেন্ড)', en: 'End (seconds)' })} type="number" step="0.1" min="0"
                style={smallInput} key={`e-${c.id}-${c.end}`} defaultValue={c.end}
                onBlur={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) updateCue(c.id, { end: Math.max(0, v) }); }} />
              <input aria-label={t({ bn: 'ক্যাপশন লেখা', en: 'Caption text' })} type="text"
                style={{ ...selectStyle, flex: '1 1 220px' }} value={c.text}
                onChange={(e) => updateCue(c.id, { text: e.target.value })} />
              <button type="button" style={buttonStyle}
                onClick={() => setCues((prev) => prev.filter((x) => x.id !== c.id))}>
                {t({ bn: 'মুছুন', en: 'Delete' })}
              </button>
            </div>
          ))}
          <ButtonRow>
            <button type="button" style={buttonStyle} onClick={addCue}>{t({ bn: 'লাইন যোগ করুন', en: 'Add line' })}</button>
            <button type="button" style={primaryButtonStyle} onClick={() => downloadCaptions('eduvelto-captions.srt', toSrt(cues))}>SRT</button>
            <button type="button" style={buttonStyle} onClick={() => downloadCaptions('eduvelto-captions.vtt', toVtt(cues))}>VTT</button>
            <button type="button" style={buttonStyle} onClick={() => downloadCaptions('eduvelto-captions.ass', toAss(cues, style, aspect.w >= aspect.h ? 1920 : 1080, aspect.w >= aspect.h ? 1080 : 1920))}>ASS</button>
            {exporting ? (
              <button type="button" style={buttonStyle} onClick={() => { exportCancelRef.current = true; videoRef.current?.pause(); }}>
                {t({ bn: `ভিডিও তৈরি হচ্ছে ${exportPct}% — বাতিল করুন`, en: `Rendering video ${exportPct}% — cancel` })}
              </button>
            ) : (
              <button type="button" style={buttonStyle} onClick={exportBurnIn}>
                {t({ bn: 'ক্যাপশনসহ ভিডিও (WebM)', en: 'Captioned video (WebM)' })}
              </button>
            )}
          </ButtonRow>
          <p style={noteStyle}>
            {t({
              bn: 'পরের ধাপের পরিকল্পনা: আসল auto-cut export ও উন্নত noise removal — এগুলো এখনো নেই।',
              en: 'Planned next: true auto-cut export and stronger noise removal — not available yet.',
            })}
          </p>
        </div>
      ) : null}

      {notice ? <div role="status" style={{ marginTop: 12, padding: '10px 12px', borderRadius: 8, background: '#ecfdf5', color: '#065f46' }}>{notice}</div> : null}
      {error ? <div role="alert" style={{ marginTop: 12, padding: '10px 12px', borderRadius: 8, background: '#fef2f2', color: '#991b1b' }}>{error}</div> : null}
    </section>
  );
}
