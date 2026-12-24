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
  ASPECT_RATIOS, CAPTION_LANGUAGES, CAPTION_STYLES, MOTION_PRESETS, activeCue, captionTextNeedsOutline,
  activeWordIndex, appendRecognizedCues, assignTimings, cuesFromChunks,
  detectSilences, keepSegments, mixToMono, motionProgress, parseCaptionText,
  remapCuesAfterCut, repairCues, shiftCues,
  replaceWordInCue, silenceSavings, splitTranscript, toAss, toSrt, toVtt,
  validateCues, wrapCaptionWords,
  type CaptionCue, type CaptionStyle, type CueIssue, type SilenceSegment, type TranscriptChunk,
} from '../../lib/tools/captionMaker';

const selectStyle: CSSProperties = {
  minHeight: 44, padding: '10px 12px', borderRadius: 8,
  // --muted, not --line: the line token is 1.23:1 on the white
  // card and these controls are white-on-white (QA2, 24 Dec 2026).
  border: '1px solid var(--muted)', fontSize: 16, background: 'var(--surface)', color: 'var(--heading)',
  maxWidth: '100%', boxSizing: 'border-box',
};
const fileInputStyle: CSSProperties = { maxWidth: '100%', minHeight: 44, boxSizing: 'border-box' };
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
  const [lang, setLang] = useState('bn');
  const [model, setModel] = useState<'small' | 'base' | 'tiny'>('base');
  const [transcribing, setTranscribing] = useState(false);
  const [autoStatus, setAutoStatus] = useState('');
  const [fontScalePct, setFontScalePct] = useState(100);
  const [customColor, setCustomColor] = useState('');
  const [customHighlight, setCustomHighlight] = useState('');
  const [fontFamily, setFontFamily] = useState('Hind Siliguri');
  const [boldOverride, setBoldOverride] = useState<'style' | 'bold' | 'normal'>('style');
  const [captionPos, setCaptionPos] = useState(9);
  const [wordEdit, setWordEdit] = useState<{ cueId: number; index: number; value: string } | null>(null);
  const [keptSilences, setKeptSilences] = useState<number[]>([]);
  const [autoCutExport, setAutoCutExport] = useState(false);
  const [exportQuality, setExportQuality] = useState(1080);
  const [motionId, setMotionId] = useState('word-rise');
  const [titleText, setTitleText] = useState('');
  const [brandName, setBrandName] = useState('Eduvelto');
  const [brandColor, setBrandColor] = useState('#0a3d2c');
  const [showTitle, setShowTitle] = useState(true);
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
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileRef = useRef<File | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const wantListeningRef = useRef(false);
  const listenClockRef = useRef({ wallStart: 0, cueBase: 0 });
  const exportCancelRef = useRef(false);
  const audioGraphRef = useRef<{ ctx: AudioContext; clean: BiquadFilterNode; comp: DynamicsCompressorNode } | null>(null);

  const baseStyle = CAPTION_STYLES.find((s) => s.id === styleId) ?? CAPTION_STYLES[0];
  const style: CaptionStyle = {
    ...baseStyle,
    color: customColor || baseStyle.color,
    highlight: customHighlight || baseStyle.highlight,
    fontScale: baseStyle.fontScale * fontScalePct / 100,
    bold: boldOverride === 'style' ? baseStyle.bold : boldOverride === 'bold',
  };
  const motion = MOTION_PRESETS.find((m) => m.id === motionId) ?? MOTION_PRESETS[0];
  const langInfo = CAPTION_LANGUAGES.find((l) => l.id === lang) ?? CAPTION_LANGUAGES[0];
  const cue = activeCue(cues, time);

  useEffect(() => () => {
    wantListeningRef.current = false;
    recognitionRef.current?.stop();
    // A new file (or unmount) ends dictation for the old one; the UI must
    // not keep showing a live "Stop listening" state that is not live.
    setListening(false);
    setInterim('');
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

  const importCaptionFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const parsed = parseCaptionText(await file.text());
      if (!parsed.length) {
        setError(t({ bn: 'এই ফাইলে SRT/VTT ক্যাপশন পাওয়া যায়নি।', en: 'No SRT/VTT captions found in this file.' }));
        return;
      }
      if (cues.length && !window.confirm(t({ bn: 'আগের ক্যাপশন লাইনগুলো বদলে import করা লাইন বসবে। চলবে?', en: 'This replaces the current caption lines with the imported ones. Continue?' }))) return;
      setCues(parsed);
      setError('');
      setNotice(t({ bn: `${parsed.length}টি ক্যাপশন লাইন import হয়েছে। সময় মিলিয়ে ঠিক করুন।`, en: `Imported ${parsed.length} caption lines. Check the timings.` }));
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি।', en: 'Could not read that file.' }));
    }
  };

  const fixTimings = () => {
    const report = repairCues(cues);
    setCues(report.cues);
    setNotice(t({
      bn: `সময় ঠিক হয়েছে: ${report.changed}টি লাইন বদলেছে${report.dropped ? `, ${report.dropped}টি বাদ গেছে` : ''}।`,
      en: `Timing fixed: ${report.changed} line(s) changed${report.dropped ? `, ${report.dropped} dropped` : ''}.`,
    }));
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

  const autoCaptionFromFile = async () => {
    const file = fileRef.current;
    if (!file) { setError(t({ bn: 'আগে ভিডিও/অডিও ফাইল বেছে নিন, তারপর অটো ক্যাপশন চাপুন।', en: 'Choose a video/audio file first, then press Auto caption.' })); return; }
    setError(''); setTranscribing(true);
    try {
      setAutoStatus(t({ bn: 'ফাইলের অডিও পড়ছি…', en: 'Reading audio from the file…' }));
      const decodeCtx = new AudioContext();
      let buffer: AudioBuffer;
      try { buffer = await decodeCtx.decodeAudioData(await file.arrayBuffer()); }
      finally { await decodeCtx.close().catch(() => undefined); }
      if (buffer.duration > 900) {
        setError(t({ bn: 'ফাইল ১৫ মিনিটের বেশি লম্বা। ছোট অংশ কেটে আবার চেষ্টা করুন।', en: 'The file is longer than 15 minutes. Trim a shorter part and try again.' }));
        return;
      }
      const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(buffer.duration * 16000)), 16000);
      const source = offline.createBufferSource();
      source.buffer = buffer; source.connect(offline.destination); source.start();
      const rendered = await offline.startRendering();
      const audio = rendered.getChannelData(0);
      const sizeMb = model === 'small' ? 240 : model === 'base' ? 76 : 41;
      setAutoStatus(t({ bn: `ক্যাপশন মডেল নামছে (প্রথমবার প্রায় ${sizeMb} MB, পরে cache থেকে চলবে)…`, en: `Downloading the caption model (about ${sizeMb} MB first time, cached afterwards)…` }));
      const cdnUrl = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.2/+esm';
      const mod = await import(/* @vite-ignore */ cdnUrl) as {
        pipeline: (task: string, modelId: string, opts: Record<string, unknown>) => Promise<
          (audio: Float32Array, opts: Record<string, unknown>) => Promise<{ text?: string; chunks?: TranscriptChunk[] }>>;
      };
      const transcriber = await mod.pipeline('automatic-speech-recognition', `Xenova/whisper-${model}`, {
        dtype: 'q8',
        progress_callback: (info: { status?: string; progress?: number }) => {
          if (info.status === 'progress' && typeof info.progress === 'number') {
            setAutoStatus(t({ bn: `ক্যাপশন মডেল নামছে… ${Math.round(info.progress)}%`, en: `Downloading the caption model… ${Math.round(info.progress)}%` }));
          }
        },
      });
      setAutoStatus(t({ bn: 'কথা শুনে ক্যাপশন বানাচ্ছি… লম্বা ফাইলে সময় লাগতে পারে।', en: 'Listening and building captions… long files can take a while.' }));
      const result = await transcriber(audio, {
        ...(langInfo.whisper ? { language: langInfo.whisper } : {}),
        task: 'transcribe', return_timestamps: true, chunk_length_s: 30, stride_length_s: 5,
      });
      const chunks = result.chunks?.length ? result.chunks
        : (result.text?.trim() ? [{ text: result.text, timestamp: [0, buffer.duration] as [number, number] }] : []);
      const built = cuesFromChunks(chunks, buffer.duration);
      // The user may have picked a different file while this ran; never
      // paste the old file's captions onto the new one.
      if (fileRef.current !== file) {
        setAutoStatus('');
        setNotice(t({ bn: 'ফাইল বদলে গেছে, তাই আগের ফাইলের অটো ক্যাপশন বসানো হয়নি। নতুন ফাইলের জন্য আবার চাপুন।', en: 'The file changed, so the previous file’s auto captions were not applied. Press again for the new file.' }));
        return;
      }
      if (!built.length) {
        setError(t({ bn: 'ফাইলে পরিষ্কার কথা পাওয়া যায়নি। আওয়াজ বেশি এমন ফাইল দিয়ে আবার চেষ্টা করুন, অথবা লেখা বসিয়ে ক্যাপশন বানান।', en: 'No clear speech was found in the file. Try louder speech, or paste the transcript.' }));
        return;
      }
      if (cues.length && !window.confirm(t({ bn: 'আগের ক্যাপশন লাইনগুলো বদলে অটো ক্যাপশন বসবে। চলবে?', en: 'This replaces the current caption lines with the auto captions. Continue?' }))) {
        setAutoStatus(t({ bn: 'অটো ক্যাপশন বসানো হয়নি — আগের লাইনগুলোই আছে।', en: 'Auto captions were not applied — your existing lines are unchanged.' }));
        return;
      }
      setCues(built);
      setTranscript(built.map((c) => c.text).join(' '));
      setAutoStatus(t({ bn: `অটো ক্যাপশন তৈরি: ${built.length} লাইন। ভুল থাকতে পারে — শব্দে ক্লিক করে বা নিচে মিলিয়ে ঠিক করুন।`, en: `Auto captions ready: ${built.length} lines. Mistakes are possible — click a word or fix lines below.` }));
    } catch {
      setError(t({ bn: 'অটো ক্যাপশন হয়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন (প্রথমবার মডেল নামতে হয়), অথবা ছোট মডেল বেছে নিন, অথবা লেখা বসিয়ে ক্যাপশন বানান।', en: 'Auto caption failed. Check internet and retry (model downloads first time), choose the smaller model, or paste the transcript.' }));
      setAutoStatus('');
    } finally { setTranscribing(false); }
  };

  const playSfx = (kind: string) => {
    try {
      const ctx = new AudioContext();
      const gain = ctx.createGain(); gain.gain.value = 0.18; gain.connect(ctx.destination);
      const osc = ctx.createOscillator(); osc.connect(gain);
      const now = ctx.currentTime;
      const tone = (f1: number, f2: number, dur: number, type: OscillatorType = 'sine') => {
        osc.type = type; osc.frequency.setValueAtTime(f1, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, f2), now + dur);
        gain.gain.setValueAtTime(0.18, now); gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.start(now); osc.stop(now + dur);
      };
      if (kind === 'pop') tone(520, 180, 0.14);
      else if (kind === 'chime' || kind === 'bell') tone(880, 1320, 0.7);
      else if (kind === 'thud') tone(150, 65, 0.22);
      else if (kind === 'tick') tone(1800, 1200, 0.05, 'square');
      else if (kind === 'sparkle') tone(1047, 2093, 0.4);
      else if (kind === 'whoosh' || kind === 'sweep') tone(500, 1800, 0.42, 'triangle');
      else tone(660, 660, 0.15);
      setTimeout(() => void ctx.close().catch(() => undefined), 1000);
    } catch { /* sound is optional */ }
  };

  const stopListening = () => {
    wantListeningRef.current = false;
    recognitionRef.current?.stop();
    setListening(false);
    setInterim('');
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
    recognition.lang = langInfo.speech;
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
          : e.error === 'audio-capture'
            ? t({ bn: 'মাইক পাওয়া যায়নি। মাইক আছে এমন ডিভাইসে চেষ্টা করুন, অথবা ফাইল থেকে অটো ক্যাপশন ব্যবহার করুন।', en: 'No microphone was found. Try a device with a mic, or use auto caption from the file.' })
            : e.error === 'language-not-supported'
              ? t({ bn: 'এই ব্রাউজারে বেছে নেওয়া ভাষায় কণ্ঠ শনাক্তকরণ নেই। অন্য ভাষা বা ফাইল থেকে অটো ক্যাপশন ব্যবহার করুন।', en: 'This browser cannot recognise the selected language. Choose another language or use auto caption from the file.' })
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
    // No size reject (22 Dec 2026): analysis is attempted at any size;
    // the catch below reports honestly if the device cannot decode it.
    setAnalyzing(true);
    let ctx: AudioContext | null = null;
    try {
      ctx = new AudioContext();
      const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
      if (fileRef.current !== file) return; // stale: a newer file owns the UI now
      const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
      setSilences(detectSilences(mixToMono(channels), buffer.sampleRate));
      setSilenceChecked(true);
      setError('');
    } catch {
      setError(t({ bn: 'এই ফাইলের অডিও পড়া যায়নি — ফাইলটি এই ডিভাইসের জন্য খুব বড় হতে পারে, বা ফরম্যাট অসমর্থিত। অন্য ফরম্যাট (MP4/WebM/MP3/WAV) বা শুধু অডিও চেষ্টা করুন।', en: 'Could not read audio from this file — it may be too large for this device, or in an unsupported format. Try another format (MP4/WebM/MP3/WAV) or audio only.' }));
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
    const snapStyle = style; const snapAspect = aspect;
    const cutSilences = autoCutExport ? silences.filter((_, i) => !keptSilences.includes(i)) : [];
    const keep = autoCutExport && duration > 0 ? keepSegments(cutSilences, duration) : [];
    const snapCues = keep.length ? remapCuesAfterCut(cues, keep) : cues;
    const snapTitle = showTitle ? titleText.trim() : '';
    const snapMotion = motion; const snapBrand = brandName; const snapBrandColor = brandColor;
    const snapFont = fontFamily; const snapPos = captionPos;
    const wasSkip = skipSilence;
    setSkipSilence(false);
    exportCancelRef.current = false;
    setExporting(true); setExportPct(0); setError('');
    setNotice(t({
      bn: 'ভিডিও তৈরি হচ্ছে — এটি ভিডিওর দৈর্ঘ্যের সমান সময় নেয়। এই ট্যাব খোলা রাখুন, ভিডিও pause করবেন না।',
      en: 'Rendering the video — it takes as long as the video itself. Keep this tab visible and do not pause the video.',
    }));
    try {
      const longSide = exportQuality;
      const W = snapAspect.w >= snapAspect.h ? longSide : Math.round(longSide * snapAspect.w / snapAspect.h);
      const H = snapAspect.w >= snapAspect.h ? Math.round(longSide * snapAspect.h / snapAspect.w) : longSide;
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
      const mime = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']
        .find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
      const recorder = new MediaRecorder(stream, {
        ...(mime ? { mimeType: mime } : {}),
        videoBitsPerSecond: 5_000_000,
        audioBitsPerSecond: 128_000,
      });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      const done = new Promise<void>((resolve) => { recorder.onstop = () => resolve(); recorder.onerror = () => resolve(); });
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
        if (keep.length) {
          const seg = cutSilences.find((s) => video.currentTime > s.start + 0.15 && video.currentTime < s.end - 0.15);
          if (seg) video.currentTime = seg.end - 0.1;
        }
        const outTime = keep.length ? snapCues.length >= 0 ? video.currentTime : video.currentTime : video.currentTime;
        void outTime;
        if (snapTitle && video.currentTime < 3.2) {
          const prog = motionProgress(video.currentTime, 0, 3.2);
          const intro = Math.min(1, prog / 0.28);
          const outro = prog > 0.85 ? Math.max(0, 1 - (prog - 0.85) / 0.15) : 1;
          const alpha = Math.min(intro, outro);
          const ease = 1 - Math.pow(1 - intro, 3);
          g.save(); g.globalAlpha = alpha; g.textAlign = 'center'; g.textBaseline = 'middle';
          const tPx = Math.round(W * 0.075);
          g.font = `700 ${tPx}px "${snapFont}", sans-serif`;
          let shown = snapTitle;
          if (snapMotion.kind === 'typewriter') shown = snapTitle.slice(0, Math.max(1, Math.ceil(snapTitle.length * intro)));
          const tw2 = Math.min(W * 0.9, g.measureText(shown).width + tPx);
          const ty = H * 0.16 + (snapMotion.kind === 'rise' || snapMotion.kind === 'slide' ? (1 - ease) * tPx : 0);
          const tx = W / 2 + (snapMotion.kind === 'card' ? -(1 - ease) * W * 0.1 : 0);
          g.fillStyle = snapBrandColor;
          g.beginPath();
          const titleBoxH = snapBrand ? tPx * 2.3 : tPx * 1.7;
          if (typeof g.roundRect === 'function') g.roundRect(tx - tw2 / 2, ty - titleBoxH / 2, tw2, titleBoxH, tPx * 0.3); else g.rect(tx - tw2 / 2, ty - titleBoxH / 2, tw2, titleBoxH);
          g.fill();
          if (snapMotion.kind === 'goldline') { g.fillStyle = '#d9a441'; g.fillRect(tx - tw2 * ease / 2, ty + tPx * 0.95, tw2 * ease, Math.max(3, tPx * 0.08)); }
          const titleInk = captionTextNeedsOutline(snapBrandColor) ? '#142b3b' : '#ffffff';
          g.fillStyle = titleInk; g.fillText(shown, tx, snapBrand ? ty - tPx * 0.28 : ty);
          if (snapBrand) { g.font = `500 ${Math.round(tPx * 0.42)}px "${snapFont}", sans-serif`; g.fillText(snapBrand, tx, ty + tPx * 0.52); }
          g.restore();
        }
        const c = activeCue(keep.length ? cues : snapCues, video.currentTime);
        if (c) {
          const words = c.text.split(/\s+/).filter(Boolean);
          const active = activeWordIndex(c, video.currentTime);
          let fontPx = Math.round(W * snapStyle.fontScale);
          const setFont = () => { g.font = `${snapStyle.bold ? '700' : '500'} ${fontPx}px "${snapFont}", sans-serif`; };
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
          const yBottom = H * (1 - snapPos / 100);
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
              if (captionTextNeedsOutline(snapStyle.color)) {
                g.strokeStyle = 'rgba(0,0,0,0.55)';
                g.lineWidth = Math.max(2, fontPx / 7);
                g.lineJoin = 'round';
                g.strokeText(wd, x, y);
              }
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
    if (cues.length - droppedCount <= 0) {
      // Never download an empty file as if the export succeeded.
      setError(t({ bn: 'export করার মতো ঠিক লাইন নেই — লেখা ও সময় ঠিক করে আবার চেষ্টা করুন।', en: 'No valid lines to export — fix the text and timings, then try again.' }));
      return;
    }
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
        descBn="ভিডিও ফাইল থেকে বাংলা/English/আরবি/হিন্দি অটো ক্যাপশন, শব্দে ক্লিক করে ঠিক, স্টাইল/মোশন টাইটেল, Auto Cut, SRT/VTT/ASS ও ক্যাপশনসহ ভিডিও export"
        descEn="Auto captions from your video file in Bangla/English/Arabic/Hindi, click-to-fix words, styles and motion titles, Auto Cut, SRT/VTT/ASS and captioned video export"
        chipBn="কণ্ঠ শনাক্তকরণের নির্ভুলতা ব্রাউজার ও আওয়াজের ওপর নির্ভর করে — প্রকাশের আগে মিলিয়ে নিন"
        chipEn="Recognition accuracy depends on browser and audio quality — review before publishing"
      />

      <label style={labelStyle} htmlFor="cap-file">{t({ bn: 'ভিডিও ফাইল', en: 'Video file' })}</label>
      <input id="cap-file" type="file" accept="video/*,audio/*" style={fileInputStyle} onChange={(e) => onFile(e.target.files?.[0])} />
      {fileName ? <p style={{ ...noteStyle, overflowWrap: 'anywhere' }}>{fileName}{duration ? ` · ${duration.toFixed(1)}s` : ''}</p> : null}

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

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 10, alignItems: 'flex-end' }}>
        <div>
          <label style={labelStyle} htmlFor="cap-font">{t({ bn: 'ফন্ট', en: 'Font' })}</label>
          <select id="cap-font" style={selectStyle} value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
            {['Hind Siliguri', 'Noto Sans Bengali', 'sans-serif', 'serif'].map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="cap-size">{t({ bn: `লেখার আকার ${fontScalePct}%`, en: `Text size ${fontScalePct}%` })}</label>
          <input id="cap-size" type="range" min="60" max="160" step="5" value={fontScalePct} onChange={(e) => setFontScalePct(Number(e.target.value))} style={{ width: 'min(220px, 72vw)', minHeight: 44 }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="cap-pos">{t({ bn: 'ক্যাপশনের উচ্চতা', en: 'Caption position' })}</label>
          <input id="cap-pos" type="range" min="4" max="40" step="1" value={captionPos} onChange={(e) => setCaptionPos(Number(e.target.value))} style={{ width: 'min(220px, 72vw)', minHeight: 44 }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="cap-color">{t({ bn: 'লেখার রং', en: 'Text colour' })}</label>
          <input id="cap-color" type="color" value={customColor || '#ffffff'} onChange={(e) => setCustomColor(e.target.value)} style={{ width: 52, height: 44 }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="cap-hl">{t({ bn: 'শব্দের রং', en: 'Word highlight' })}</label>
          <input id="cap-hl" type="color" value={customHighlight || '#d9a441'} onChange={(e) => setCustomHighlight(e.target.value)} style={{ width: 52, height: 44 }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="cap-bold">{t({ bn: 'বোল্ড', en: 'Bold' })}</label>
          <select id="cap-bold" style={selectStyle} value={boldOverride} onChange={(e) => setBoldOverride(e.target.value as typeof boldOverride)}>
            <option value="style">{t({ bn: 'স্টাইল অনুযায়ী', en: 'From style' })}</option>
            <option value="bold">{t({ bn: 'বোল্ড', en: 'Bold' })}</option>
            <option value="normal">{t({ bn: 'সাধারণ', en: 'Normal' })}</option>
          </select>
        </div>
        {(customColor || customHighlight) ? (
          <button type="button" style={buttonStyle} onClick={() => { setCustomColor(''); setCustomHighlight(''); }}>
            {t({ bn: 'রং আগের মতো', en: 'Reset colours' })}
          </button>
        ) : null}
      </div>

      <div style={{
        position: 'relative', margin: '14px auto', width: 'min(100%, 420px)',
        aspectRatio: `${aspect.w} / ${aspect.h}`, background: '#000', borderRadius: 12, overflow: 'hidden',
      }}>
        {videoUrl ? (
          <video ref={videoRef} src={videoUrl} controls playsInline aria-label={t({ bn: 'ভিডিও preview', en: 'Video preview' })}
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
        {showTitle && titleText.trim() && time < 3.2 ? (
          <div style={{
            position: 'absolute', left: '6%', right: '6%', top: '10%', textAlign: 'center',
            background: brandColor, color: captionTextNeedsOutline(brandColor) ? '#142b3b' : '#fff', borderRadius: 10, padding: '10px 12px', overflowWrap: 'anywhere',
            fontWeight: 700, fontSize: 'clamp(18px, 5vw, 28px)', lineHeight: 1.3, pointerEvents: 'none',
            opacity: Math.min(1, time / 0.9 + 0.15), fontFamily: `"${fontFamily}", sans-serif`,
          }}>
            {motion.kind === 'typewriter' ? titleText.slice(0, Math.max(1, Math.ceil(titleText.length * Math.min(1, time / 1.2)))) : titleText}
            {brandName ? <div style={{ fontSize: 13, fontWeight: 500, marginTop: 4 }}>{brandName}</div> : null}
          </div>
        ) : null}
        {cue ? (
          <div style={{
            position: 'absolute', left: '6%', right: '6%', bottom: `${captionPos}%`, textAlign: 'center',
            background: style.bg, color: style.color, borderRadius: 10, padding: '8px 10px',
            fontWeight: style.bold ? 700 : 500, fontSize: `clamp(14px, ${4.6 * fontScalePct / 100}vw, ${Math.round(24 * fontScalePct / 100)}px)`,
            lineHeight: 1.35, fontFamily: `"${fontFamily}", sans-serif`, pointerEvents: 'none', overflowWrap: 'anywhere',
            textShadow: captionTextNeedsOutline(style.color) ? '0 1px 4px rgba(0,0,0,0.65), 0 0 2px rgba(0,0,0,0.65)' : undefined,
          }}>
            {cue.text.split(/\s+/).filter(Boolean).map((word, i) => (
              <button key={i} type="button"
                title={t({ bn: 'শব্দ ঠিক করতে ক্লিক করুন', en: 'Click to fix this word' })}
                aria-label={t({ bn: `${word} — শব্দ ঠিক করুন`, en: `${word} — fix this word` })}
                onClick={() => setWordEdit({ cueId: cue.id, index: i, value: word })}
                style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'inline-block', maxWidth: '100%',
                  padding: '10px 4px', margin: '-6px 0', font: 'inherit', pointerEvents: 'auto', overflowWrap: 'anywhere',
                  color: i === activeWordIndex(cue, time) ? style.highlight : style.color }}>
                {word}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {wordEdit ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 10 }}>
          <label style={labelStyle} htmlFor="cap-word-edit">{t({ bn: 'শব্দ ঠিক করুন', en: 'Fix word' })}</label>
          <input id="cap-word-edit" type="text" style={{ ...selectStyle, flex: '1 1 180px', minWidth: 0 }} value={wordEdit.value}
            onChange={(e) => setWordEdit({ ...wordEdit, value: e.target.value })} />
          <button type="button" style={primaryButtonStyle} onClick={() => {
            setCues((prev) => prev.map((c) => (c.id === wordEdit.cueId ? replaceWordInCue(c, wordEdit.index, wordEdit.value) : c)));
            setWordEdit(null);
          }}>{t({ bn: 'ঠিক করুন', en: 'Apply' })}</button>
          <button type="button" style={buttonStyle} onClick={() => setWordEdit(null)}>{t({ bn: 'বাতিল', en: 'Cancel' })}</button>
        </div>
      ) : null}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
        <div>
          <label style={labelStyle} htmlFor="cap-lang">{t({ bn: 'কণ্ঠের ভাষা', en: 'Speech language' })}</label>
          <select id="cap-lang" style={selectStyle} value={lang} onChange={(e) => setLang(e.target.value)} disabled={listening || transcribing}>
            {CAPTION_LANGUAGES.map((l) => <option key={l.id} value={l.id}>{t({ bn: l.labelBn, en: l.labelEn })}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="cap-model">{t({ bn: 'অটো ক্যাপশনের মান', en: 'Auto caption quality' })}</label>
          <select id="cap-model" style={selectStyle} value={model} disabled={transcribing}
            onChange={(e) => setModel(e.target.value as typeof model)}>
            <option value="base">{t({ bn: 'ভালো (প্রথমবার ~76 MB)', en: 'Good (~76 MB first download)' })}</option>
            <option value="small">{t({ bn: 'সেরা বাংলা (প্রথমবার ~240 MB, ধীর)', en: 'Best Bangla (~240 MB, slower)' })}</option>
            <option value="tiny">{t({ bn: 'দ্রুত (প্রথমবার ~41 MB)', en: 'Faster (~41 MB first download)' })}</option>
          </select>
        </div>
        <button type="button" style={primaryButtonStyle} disabled={transcribing} onClick={autoCaptionFromFile}>
          {transcribing ? t({ bn: 'অটো ক্যাপশন হচ্ছে…', en: 'Auto captioning…' }) : t({ bn: 'ভিডিও ফাইল থেকে অটো ক্যাপশন', en: 'Auto caption from video file' })}
        </button>
        {listening ? (
          <button type="button" style={buttonStyle} onClick={stopListening}>
            {t({ bn: 'থামান', en: 'Stop listening' })}
          </button>
        ) : (
          <button type="button" style={primaryButtonStyle} onClick={startListening}>
            {t({ bn: 'মাইকে কথা বলে ক্যাপশন', en: 'Caption by speaking into the mic' })}
          </button>
        )}
        <button type="button" style={buttonStyle} onClick={analyzeSilence} disabled={analyzing}>
          {analyzing
            ? t({ bn: 'অডিও মাপা হচ্ছে…', en: 'Analyzing audio…' })
            : t({ bn: 'নীরব অংশ খুঁজুন (Auto Cut)', en: 'Find silences (Auto Cut)' })}
        </button>
      </div>
      {autoStatus ? <p role="status" style={{ ...noteStyle, fontWeight: 700 }}>{autoStatus}</p> : null}
      {listening ? (
        <p role="status" aria-live="polite" style={{ ...noteStyle, fontWeight: 600 }}>
          {interim || t({ bn: 'শুনছি… কথা বলুন বা ভিডিও চালান।', en: 'Listening… speak or play the video.' })}
        </p>
      ) : null}
      <p style={noteStyle}>
        {t({
          bn: 'ফাইল বেছে অটো ক্যাপশন চাপলেই ভিডিওর কথা শুনে সময়সহ ক্যাপশন তৈরি হবে — মাইক লাগবে না। প্রথমবার মডেল নামতে ইন্টারনেট লাগবে, পরে cache থেকে চলবে। মাইকের অপশন আপনার কণ্ঠ শোনে, ফাইল শোনে না। ভুল থাকতে পারে — শব্দে ক্লিক করে ঠিক করুন।',
          en: 'Choose a file and press Auto caption: captions are built from the video speech with timing — no microphone needed. First run downloads the model, later runs use the cache. The mic option hears your voice, not the file. Click any word to fix it.',
        })}
      </p>

      <div style={{ marginTop: 16, padding: 12, border: '1px solid var(--muted)', borderRadius: 10 }}>
        <p style={{ fontWeight: 700, margin: '0 0 8px' }}>{t({ bn: 'মোশন টাইটেল ও Brand Kit', en: 'Motion title and Brand Kit' })}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 220px' }}>
            <label style={labelStyle} htmlFor="cap-title">{t({ bn: 'টাইটেল লেখা (প্রথম ৩ সেকেন্ড)', en: 'Title text (first 3 seconds)' })}</label>
            <input id="cap-title" type="text" style={{ ...selectStyle, width: '100%', boxSizing: 'border-box' }}
              value={titleText} onChange={(e) => setTitleText(e.target.value)}
              placeholder={t({ bn: 'যেমন: আজকের পাঠ', en: 'e.g. Today’s lesson' })} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="cap-motion">{t({ bn: 'মোশন স্টাইল', en: 'Motion style' })}</label>
            <select id="cap-motion" style={selectStyle} value={motionId} onChange={(e) => setMotionId(e.target.value)}>
              {MOTION_PRESETS.map((m) => <option key={m.id} value={m.id}>{t({ bn: m.nameBn, en: m.nameEn })}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle} htmlFor="cap-brand">{t({ bn: 'Brand নাম', en: 'Brand name' })}</label>
            <input id="cap-brand" type="text" style={{ ...selectStyle, width: 'min(220px, 100%)' }} value={brandName} onChange={(e) => setBrandName(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="cap-brand-color">{t({ bn: 'Brand রং', en: 'Brand colour' })}</label>
            <input id="cap-brand-color" type="color" value={brandColor} onChange={(e) => setBrandColor(e.target.value)} style={{ width: 52, height: 44 }} />
          </div>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center', minHeight: 44 }}>
            <input type="checkbox" checked={showTitle} onChange={(e) => setShowTitle(e.target.checked)} />
            {t({ bn: 'টাইটেল দেখান', en: 'Show title' })}
          </label>
          <button type="button" style={buttonStyle} onClick={() => { seekTo(0); playSfx(motion.sfx); }}>
            {t({ bn: 'টাইটেল preview + শব্দ', en: 'Preview title + sound' })}
          </button>
        </div>
        <p style={noteStyle}>{t({ bn: 'শব্দগুলো নিজে তৈরি (synthesized) — কোনো কপি করা সাউন্ড নয়। Export ভিডিওতে টাইটেল বসবে।', en: 'Sounds are synthesized in the tool — no copied sound effects. The title is burned into the exported video.' })}</p>
      </div>

      <label style={labelStyle} htmlFor="cap-transcript">{t({ bn: 'অথবা পুরো লেখা বসান', en: 'Or paste the full transcript' })}</label>
      <textarea id="cap-transcript" value={transcript} onChange={(e) => setTranscript(e.target.value)}
        rows={4} style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 8, border: '1px solid var(--muted)', background: 'var(--surface)', color: 'var(--heading)', fontFamily: 'inherit', fontSize: 16 }}
        placeholder={t({ bn: 'ভিডিওতে যা বলা হয়েছে তা এখানে লিখুন…', en: 'Type what is said in the video…' })} />
      <ButtonRow>
        <button type="button" style={primaryButtonStyle} onClick={buildFromTranscript}>
          {t({ bn: 'লেখা থেকে ক্যাপশন বানান', en: 'Build captions from text' })}
        </button>
      </ButtonRow>

      <label style={labelStyle} htmlFor="cap-import">{t({ bn: 'অথবা তৈরি SRT/VTT ফাইল import করুন', en: 'Or import an existing SRT/VTT file' })}</label>
      <input id="cap-import" type="file" accept=".srt,.vtt,text/plain" style={fileInputStyle}
        onChange={(e) => { void importCaptionFile(e.target.files?.[0]); e.target.value = ''; }} />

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
                <button
                  type="button"
                  style={{ ...buttonStyle, minHeight: 44, padding: '8px 12px' }}
                  aria-label={t({ bn: `নীরব অংশ ${i + 1} (${s.start.toFixed(1)}–${s.end.toFixed(1)} সেকেন্ড) থেকে চালান`, en: `Play from silence ${i + 1} (${s.start.toFixed(1)}–${s.end.toFixed(1)} seconds)` })}
                  onClick={() => seekTo(s.start)}
                >
                  {s.start.toFixed(1)}s – {s.end.toFixed(1)}s
                </button>{' '}
                <label style={{ display: 'inline-flex', gap: 4, alignItems: 'center', minHeight: 44 }}>
                  <input
                    type="checkbox"
                    aria-label={t({ bn: `নীরব অংশ ${i + 1} রেখে দিন (কাটবেন না)`, en: `Keep silence ${i + 1} (do not cut)` })}
                    checked={keptSilences.includes(i)}
                    onChange={(e) => setKeptSilences((prev) => e.target.checked ? [...prev, i] : prev.filter((x) => x !== i))} />
                  {t({ bn: 'রেখে দিন (কাটবেন না)', en: 'Keep (do not cut)' })}
                </label>
              </li>
            ))}
          </ul>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center', minHeight: 44 }}>
            <input type="checkbox" checked={skipSilence} onChange={(e) => setSkipSilence(e.target.checked)} />
            {t({ bn: 'Preview-তে নীরব অংশ এড়িয়ে যান', en: 'Skip silences in preview' })}
          </label>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 6, minHeight: 44 }}>
            <input type="checkbox" checked={autoCutExport} onChange={(e) => setAutoCutExport(e.target.checked)} />
            {t({ bn: 'Export ভিডিওতে Auto Cut করুন (নীরব অংশ কেটে)', en: 'Auto Cut in exported video (remove silences)' })}
          </label>
        </div>
      ) : null}

      {cues.length ? (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontWeight: 700 }}>{t({ bn: `ক্যাপশন লাইন: ${cues.length}টি — লেখা ও সময় ঠিক করুন`, en: `Caption lines: ${cues.length} — edit text and timing` })}</p>
          {issues.length ? (
            <div role="status" style={{ marginTop: 8, padding: '10px 12px', borderRadius: 8, background: 'var(--soon-bg)', color: 'var(--amber-dark-text)' }}>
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
          {cues.map((c, ci) => (
            <div key={c.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8, alignItems: 'center' }}>
              <button type="button" style={{ ...buttonStyle, minHeight: 44 }} onClick={() => seekTo(c.start)}
                aria-label={t({ bn: `লাইন ${ci + 1} থেকে চালান`, en: `Play from line ${ci + 1}` })}>▶</button>
              <input aria-label={t({ bn: `লাইন ${ci + 1} শুরু (সেকেন্ড)`, en: `Line ${ci + 1} start (seconds)` })} type="number" step="0.1" min="0"
                style={smallInput} key={`s-${c.id}-${c.start}`} defaultValue={c.start}
                onBlur={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) updateCue(c.id, { start: Math.max(0, v) }); }} />
              <input aria-label={t({ bn: `লাইন ${ci + 1} শেষ (সেকেন্ড)`, en: `Line ${ci + 1} end (seconds)` })} type="number" step="0.1" min="0"
                style={smallInput} key={`e-${c.id}-${c.end}`} defaultValue={c.end}
                onBlur={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) updateCue(c.id, { end: Math.max(0, v) }); }} />
              <input aria-label={t({ bn: `লাইন ${ci + 1} ক্যাপশন লেখা`, en: `Line ${ci + 1} caption text` })} type="text"
                style={{ ...selectStyle, flex: '1 1 220px' }} value={c.text}
                onChange={(e) => updateCue(c.id, { text: e.target.value })} />
              <button type="button" style={buttonStyle}
                aria-label={t({ bn: `লাইন ${ci + 1} মুছুন`, en: `Delete line ${ci + 1}` })}
                onClick={() => setCues((prev) => prev.filter((x) => x.id !== c.id))}>
                {t({ bn: 'মুছুন', en: 'Delete' })}
              </button>
            </div>
          ))}
          <ButtonRow>
            <button type="button" style={buttonStyle} onClick={fixTimings}>
              {t({ bn: 'Overlap/সময় ঠিক করুন', en: 'Fix overlaps & timing' })}
            </button>
            <button type="button" style={buttonStyle} onClick={() => setCues((prev) => shiftCues(prev, -0.5))}>
              {t({ bn: 'সব ০.৫s আগে', en: 'Shift all -0.5s' })}
            </button>
            <button type="button" style={buttonStyle} onClick={() => setCues((prev) => shiftCues(prev, 0.5))}>
              {t({ bn: 'সব ০.৫s পরে', en: 'Shift all +0.5s' })}
            </button>
            <button type="button" style={buttonStyle} onClick={addCue}>{t({ bn: 'লাইন যোগ করুন', en: 'Add line' })}</button>
            <button type="button" style={primaryButtonStyle} aria-label={t({ bn: 'SRT ক্যাপশন ফাইল ডাউনলোড করুন', en: 'Download SRT caption file' })} onClick={() => downloadCaptions('eduvelto-captions.srt', toSrt(cues))}>SRT</button>
            <button type="button" style={buttonStyle} aria-label={t({ bn: 'VTT ক্যাপশন ফাইল ডাউনলোড করুন', en: 'Download VTT caption file' })} onClick={() => downloadCaptions('eduvelto-captions.vtt', toVtt(cues))}>VTT</button>
            <button type="button" style={buttonStyle} aria-label={t({ bn: 'ASS ক্যাপশন ফাইল ডাউনলোড করুন', en: 'Download ASS caption file' })} onClick={() => downloadCaptions('eduvelto-captions.ass', toAss(cues, style, aspect.w >= aspect.h ? 1920 : 1080, aspect.w >= aspect.h ? 1080 : 1920))}>ASS</button>
            <select aria-label={t({ bn: 'ভিডিওর মান', en: 'Video quality' })} style={selectStyle} value={exportQuality}
              onChange={(e) => setExportQuality(Number(e.target.value))} disabled={exporting}>
              <option value={720}>720p</option>
              <option value={1080}>1080p</option>
              <option value={1920}>1920p</option>
              <option value={3840}>4K (3840)</option>
            </select>
            {exporting ? (
              <button type="button" style={buttonStyle} onClick={() => { exportCancelRef.current = true; videoRef.current?.pause(); }}>
                {t({ bn: `ভিডিও তৈরি হচ্ছে ${exportPct}% — বাতিল করুন`, en: `Rendering video ${exportPct}% — cancel` })}
              </button>
            ) : (
              <button type="button" style={buttonStyle} onClick={exportBurnIn}>
                {t({ bn: 'ক্যাপশনসহ ভিডিও (MP4/WebM)', en: 'Captioned video (MP4/WebM)' })}
              </button>
            )}
          </ButtonRow>
          <p style={noteStyle}>
            {t({
              bn: 'সৎ সীমা: ফাইল থেকে অটো ক্যাপশন মডেল প্রথমবার নামতে হয়; নির্ভুলতা আওয়াজের ওপর নির্ভর করে (১০০% নয়)। Clean sound সাধারণ ফিল্টার, AI noise removal নয়। MP4 সব ব্রাউজারে হয় না — না হলে WebM হবে।',
              en: 'Honest limits: the auto-caption model downloads on first use; accuracy depends on audio (never 100%). Clean sound is a basic filter, not AI noise removal. MP4 is not supported in every browser — otherwise WebM is produced.',
            })}
          </p>
        </div>
      ) : null}

      {notice ? <div role="status" style={{ marginTop: 12, padding: '10px 12px', borderRadius: 8, background: 'var(--home-tint-green)', color: 'var(--success)' }}>{notice}</div> : null}
      {error ? <div role="alert" style={{ marginTop: 12, padding: '10px 12px', borderRadius: 8, background: 'var(--error-bg)', color: 'var(--error-text)' }}>{error}</div> : null}
    </section>
  );
}
