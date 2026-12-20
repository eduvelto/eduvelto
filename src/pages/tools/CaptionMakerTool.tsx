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
  ASPECT_RATIOS, CAPTION_STYLES, activeCue, activeWordIndex, assignTimings,
  detectSilences, silenceSavings, splitTranscript, toAss, toSrt, toVtt,
  type CaptionCue, type SilenceSegment,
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
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileRef = useRef<File | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const listenStartRef = useRef(0);
  const audioGraphRef = useRef<{ ctx: AudioContext; clean: BiquadFilterNode; comp: DynamicsCompressorNode } | null>(null);

  const style = CAPTION_STYLES.find((s) => s.id === styleId) ?? CAPTION_STYLES[0];
  const cue = activeCue(cues, time);

  useEffect(() => () => {
    recognitionRef.current?.stop();
    if (videoUrl) URL.revokeObjectURL(videoUrl);
  }, [videoUrl]);

  const onFile = (file: File | undefined) => {
    if (!file) return;
    fileRef.current = file;
    setFileName(file.name);
    setVideoUrl(URL.createObjectURL(file));
    setSilences([]);
    setError('');
  };

  const buildFromTranscript = () => {
    const texts = splitTranscript(transcript);
    if (!texts.length) { setError(t({ bn: 'আগে লেখা বসান।', en: 'Paste a transcript first.' })); return; }
    const dur = duration > 0 ? duration : Math.max(6, texts.length * 2.2);
    setCues(assignTimings(texts, dur));
    setError('');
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
    setError('');
    listenStartRef.current = videoRef.current?.currentTime ?? 0;
    if (videoRef.current && videoUrl) void videoRef.current.play().catch(() => undefined);
    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.continuous = true;
    recognition.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i] as unknown as { isFinal?: boolean; 0?: { transcript: string } };
        if (result.isFinal && result[0]?.transcript?.trim()) {
          const end = videoRef.current?.currentTime ?? (performance.now() / 1000 - listenStartRef.current);
          const texts = splitTranscript(result[0].transcript);
          setCues((prev) => {
            const startAt = prev.length ? Math.max(prev[prev.length - 1].end, end - Math.max(1.2, texts.length * 1.6)) : Math.max(0, end - Math.max(1.2, texts.length * 1.6));
            const added = assignTimings(texts, Math.max(0.8, end - startAt), startAt)
              .map((c, j) => ({ ...c, id: prev.length + j + 1 }));
            return [...prev, ...added];
          });
        }
      }
    };
    recognition.onerror = () => { setListening(false); setError(t({ bn: 'কণ্ঠ শোনা যায়নি। মাইকের অনুমতি দেখে আবার চেষ্টা করুন।', en: 'Speech could not be heard. Check microphone permission and try again.' })); };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try { recognition.start(); setListening(true); } catch { setError(t({ bn: 'শুরু করা যায়নি।', en: 'Could not start.' })); }
  };

  const analyzeSilence = async () => {
    const file = fileRef.current;
    if (!file) { setError(t({ bn: 'আগে ভিডিও/অডিও ফাইল বেছে নিন।', en: 'Choose a video/audio file first.' })); return; }
    try {
      const ctx = new AudioContext();
      const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
      const mono = buffer.getChannelData(0);
      setSilences(detectSilences(mono, buffer.sampleRate));
      await ctx.close();
      setError('');
    } catch {
      setError(t({ bn: 'এই ফাইলের অডিও পড়া যায়নি।', en: 'Could not read audio from this file.' }));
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
      const { ctx, clean } = audioGraphRef.current;
      clean.frequency.value = on ? 120 : 10; // basic rumble cut; not AI noise removal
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
    if (typeof MediaRecorder === 'undefined') { setError(t({ bn: 'এই ব্রাউজারে ভিডিও export সমর্থিত নয়। SRT/VTT/ASS নিন।', en: 'Video export is not supported in this browser. Use SRT/VTT/ASS.' })); return; }
    setExporting(true);
    try {
      const W = aspect.w >= aspect.h ? 1280 : Math.round(1280 * aspect.w / aspect.h);
      const H = aspect.w >= aspect.h ? Math.round(1280 * aspect.h / aspect.w) : 1280;
      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      const g = canvas.getContext('2d');
      if (!g) throw new Error('no ctx');
      const stream = canvas.captureStream(30);
      try {
        const vs = (video as unknown as { captureStream?: () => MediaStream }).captureStream?.();
        vs?.getAudioTracks().forEach((tr) => stream.addTrack(tr));
      } catch { /* audio track optional */ }
      const mime = ['video/webm;codecs=vp9,opus', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
      const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      const done = new Promise<void>((resolve) => { recorder.onstop = () => resolve(); });
      video.currentTime = 0;
      await video.play();
      recorder.start(250);
      const draw = () => {
        if (video.ended || video.paused) { recorder.stop(); return; }
        // cover-fit
        const scale = Math.max(W / video.videoWidth, H / video.videoHeight);
        const dw = video.videoWidth * scale, dh = video.videoHeight * scale;
        g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
        g.drawImage(video, (W - dw) / 2, (H - dh) / 2, dw, dh);
        const c = activeCue(cues, video.currentTime);
        if (c) {
          const words = c.text.split(/\s+/);
          const active = activeWordIndex(c, video.currentTime);
          const fontPx = Math.round(W * style.fontScale);
          g.font = `${style.bold ? '700' : '500'} ${fontPx}px "Hind Siliguri", sans-serif`;
          g.textAlign = 'center'; g.textBaseline = 'middle';
          const line = words.join(' ');
          const tw = Math.min(W * 0.92, g.measureText(line).width + fontPx);
          const y = H * 0.84;
          g.fillStyle = style.bg;
          g.beginPath(); g.roundRect((W - tw) / 2, y - fontPx * 0.85, tw, fontPx * 1.7, fontPx * 0.35); g.fill();
          // draw word by word for karaoke highlight
          const widths = words.map((wd) => g.measureText(wd).width);
          const space = g.measureText(' ').width;
          const totalW = widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
          let x = (W - totalW) / 2;
          g.textAlign = 'left';
          words.forEach((wd, i) => {
            g.fillStyle = i === active ? style.highlight : style.color;
            g.fillText(wd, x, y);
            x += widths[i] + space;
          });
        }
        requestAnimationFrame(draw);
      };
      draw();
      await done;
      download('eduvelto-caption-video.webm', new Blob(chunks, { type: 'video/webm' }));
    } catch {
      setError(t({ bn: 'ভিডিও export হয়নি। SRT/VTT/ASS export ব্যবহার করুন।', en: 'Video export failed. Use SRT/VTT/ASS export.' }));
    } finally { setExporting(false); }
  };

  const updateCue = (id: number, patch: Partial<CaptionCue>) =>
    setCues((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));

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
            fontWeight: style.bold ? 700 : 500, fontSize: 'clamp(16px, 4.6vw, 24px)', lineHeight: 1.35,
          }}>
            {cue.text.split(/\s+/).map((word, i) => (
              <span key={i} style={{ color: i === activeWordIndex(cue, time) ? style.highlight : style.color }}>{word} </span>
            ))}
          </div>
        ) : null}
      </div>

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
          <button type="button" style={primaryButtonStyle} onClick={() => { recognitionRef.current?.stop(); setListening(false); }}>
            {t({ bn: 'থামান', en: 'Stop listening' })}
          </button>
        ) : (
          <button type="button" style={primaryButtonStyle} onClick={startListening}>
            {t({ bn: 'কথা শুনে ক্যাপশন বানান', en: 'Listen and caption' })}
          </button>
        )}
        <button type="button" style={buttonStyle} onClick={analyzeSilence}>
          {t({ bn: 'নীরব অংশ খুঁজুন (Auto Cut)', en: 'Find silences (Auto Cut)' })}
        </button>
      </div>
      <p style={noteStyle}>
        {t({
          bn: 'ভিডিও চালিয়ে তার কথা মাইকের কাছে শোনালে, অথবা নিজে কথা বললে, ক্যাপশন সময়সহ যোগ হবে। ভুল থাকতে পারে — নিচে ঠিক করে নিন।',
          en: 'Play the video near the microphone, or speak yourself, and captions are added with timing. Mistakes are possible — fix them below.',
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

      {silences.length ? (
        <div style={{ marginTop: 14 }}>
          <p style={{ fontWeight: 700 }}>
            {t({ bn: `নীরব অংশ: ${silences.length}টি, কাটলে প্রায় ${silenceSavings(silences)} সেকেন্ড বাঁচবে`, en: `Silences: ${silences.length}, cutting saves about ${silenceSavings(silences)}s` })}
          </p>
          <ul style={{ margin: '6px 0', paddingLeft: 18 }}>
            {silences.slice(0, 20).map((s, i) => <li key={i}>{s.start.toFixed(1)}s – {s.end.toFixed(1)}s</li>)}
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
          {cues.map((c) => (
            <div key={c.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8, alignItems: 'center' }}>
              <input aria-label={t({ bn: 'শুরু (সেকেন্ড)', en: 'Start (seconds)' })} type="number" step="0.1" min="0"
                style={smallInput} value={c.start}
                onChange={(e) => updateCue(c.id, { start: Number(e.target.value) || 0 })} />
              <input aria-label={t({ bn: 'শেষ (সেকেন্ড)', en: 'End (seconds)' })} type="number" step="0.1" min="0"
                style={smallInput} value={c.end}
                onChange={(e) => updateCue(c.id, { end: Number(e.target.value) || 0 })} />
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
            <button type="button" style={primaryButtonStyle} onClick={() => download('eduvelto-captions.srt', toSrt(cues))}>SRT</button>
            <button type="button" style={buttonStyle} onClick={() => download('eduvelto-captions.vtt', toVtt(cues))}>VTT</button>
            <button type="button" style={buttonStyle} onClick={() => download('eduvelto-captions.ass', toAss(cues, style, aspect.w >= aspect.h ? 1920 : 1080, aspect.w >= aspect.h ? 1080 : 1920))}>ASS</button>
            <button type="button" style={buttonStyle} disabled={exporting} onClick={exportBurnIn}>
              {exporting ? t({ bn: 'ভিডিও তৈরি হচ্ছে…', en: 'Rendering video…' }) : t({ bn: 'ক্যাপশনসহ ভিডিও (WebM)', en: 'Captioned video (WebM)' })}
            </button>
          </ButtonRow>
          <p style={noteStyle}>
            {t({
              bn: 'পরের ধাপের পরিকল্পনা: ফাইল থেকে সরাসরি অফলাইন transcription, আসল auto-cut export ও উন্নত noise removal — এগুলো এখনো এই MVP-তে নেই।',
              en: 'Planned next: direct offline transcription from the file, true auto-cut export, and stronger noise removal — not in this MVP yet.',
            })}
          </p>
        </div>
      ) : null}

      {error ? <div role="alert" style={{ marginTop: 12, padding: '10px 12px', borderRadius: 8, background: '#fef2f2', color: '#991b1b' }}>{error}</div> : null}
    </section>
  );
}
