// Eduvelto — Voice Recorder tool UI (3 Dec 2026, missing world-top
// tools batch 1).
//
// Browser MediaRecorder + getUserMedia (microphone), following the
// established pattern in ScreenRecorderTool.tsx: record / pause /
// stop, playback via <audio> with a blob URL, download (.webm), live
// timer, and simple waveform bars on a canvas via AnalyserNode. No
// upload — everything stays in the browser. Permission denied shows
// an honest message telling the user how to allow the microphone.
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolSection, noteStyle, resultStyle, errorStyle } from './eduToolUi';
import { formatVoiceTime, pickAudioMimeType } from '../../lib/tools/voiceRecorder';

type Phase = 'idle' | 'recording' | 'paused' | 'done';

export function VoiceRecorderTool() {
  const { t } = useLanguage();
  const [phase, setPhase] = useState<Phase>('idle');
  const [supported, setSupported] = useState<{ mic: boolean; recorder: boolean } | null>(null);
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const md = navigator.mediaDevices;
    setSupported({
      mic: Boolean(md && typeof md.getUserMedia === 'function'),
      recorder: typeof MediaRecorder !== 'undefined',
    });
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stopStream();
      void audioCtxRef.current?.close();
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopStream() {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
  }

  function stopTimer() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function startTimer() {
    stopTimer();
    timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
  }

  function drawWaveform() {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);
    const bars = 48;
    const gap = 2;
    const barW = (w - gap * (bars - 1)) / bars;
    ctx.fillStyle = '#0d7a5f';
    for (let i = 0; i < bars; i += 1) {
      const v = data[Math.floor((i / bars) * data.length)] / 255;
      const barH = Math.max(3, v * h);
      ctx.fillRect(i * (barW + gap), (h - barH) / 2, barW, barH);
    }
    rafRef.current = requestAnimationFrame(drawWaveform);
  }

  function startWaveform(stream: MediaStream) {
    try {
      const AudioCtx = window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;
      rafRef.current = requestAnimationFrame(drawWaveform);
    } catch {
      // Waveform is a nicety — recording works without it.
      analyserRef.current = null;
    }
  }

  function stopWaveform() {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    analyserRef.current = null;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  async function start() {
    setError('');
    setAudioUrl('');
    if (!supported?.recorder) {
      setError(t({ bn: 'এই ব্রাউজারে রেকর্ডিং সমর্থিত নয়। Chrome, Edge বা Firefox-এর নতুন সংস্করণ ব্যবহার করুন।', en: 'Recording is not supported in this browser. Use a recent Chrome, Edge or Firefox.' }));
      return;
    }
    if (!supported?.mic) {
      setError(t({ bn: 'এই ব্রাউজারে মাইক্রোফোন ব্যবহার করা যায় না। Chrome, Edge বা Firefox-এর নতুন সংস্করণে চেষ্টা করুন।', en: 'This browser cannot use the microphone. Try a recent Chrome, Edge or Firefox.' }));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickAudioMimeType((mt) => MediaRecorder.isTypeSupported(mt));
      const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        stopTimer();
        stopWaveform();
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);
        setFileSize(blob.size);
        setAudioUrl(url);
        setPhase('done');
        stopStream();
        void audioCtxRef.current?.close();
        audioCtxRef.current = null;
      };
      rec.start(250);
      recorderRef.current = rec;
      setSeconds(0);
      setPhase('recording');
      startTimer();
      startWaveform(stream);
    } catch (err) {
      stopStream();
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError') {
        setError(t({
          bn: 'মাইক্রোফোনের অনুমতি দেওয়া হয়নি। অনুমতি দিতে: ব্রাউজারের ঠিকানা বারের বামে তালা/সেটিংস আইকনে ক্লিক করুন → মাইক্রোফোনের পাশে “Allow” বেছে নিন → পাতাটি রিফ্রেশ করে আবার চেষ্টা করুন।',
          en: 'Microphone permission was denied. To allow it: click the lock/settings icon at the left of the address bar → set Microphone to “Allow” → refresh the page and try again.',
        }));
      } else if (name === 'NotFoundError') {
        setError(t({ bn: 'কোনো মাইক্রোফোন পাওয়া যায়নি। মাইক্রোফোন সংযুক্ত আছে কি না দেখুন।', en: 'No microphone was found. Check that a microphone is connected.' }));
      } else {
        setError(t({ bn: 'রেকর্ডিং শুরু করা যায়নি। ব্রাউজারের অনুমতি আর মাইক্রোফোন দেখে আবার চেষ্টা করুন।', en: 'Recording could not start. Check the browser permission and your microphone, then try again.' }));
      }
    }
  }

  function pause() {
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.pause();
      stopTimer();
      setPhase('paused');
    }
  }

  function resume() {
    if (recorderRef.current?.state === 'paused') {
      recorderRef.current.resume();
      startTimer();
      setPhase('recording');
    }
  }

  function stop() {
    if (recorderRef.current?.state === 'recording' || recorderRef.current?.state === 'paused') {
      recorderRef.current.stop();
    }
  }

  function recordAgain() {
    setAudioUrl('');
    setFileSize(0);
    setSeconds(0);
    setError('');
    setPhase('idle');
  }

  const sizeKb = (fileSize / 1024).toFixed(1);

  return (
    <ToolSection id="voice-recorder-title" titleBn="ভয়েস রেকর্ডার" titleEn="Voice Recorder"
      descBn="ব্রাউজারেই কণ্ঠ রেকর্ড করুন, শুনুন ও .webm ফাইল ডাউনলোড করুন। রেকর্ডিং কোথাও আপলোড হয় না।"
      descEn="Record your voice right in the browser, listen back and download a .webm file. Nothing is uploaded anywhere.">
      {supported && !supported.recorder ? (
        <p style={errorStyle}>{t({ bn: 'এই ব্রাউজারে MediaRecorder নেই, তাই রেকর্ডিং করা যাবে না।', en: 'This browser has no MediaRecorder, so recording is not possible here.' })}</p>
      ) : null}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {phase === 'idle' || phase === 'done' ? (
          <button
            type="button"
            className="ev-btn ev-btn-primary"
            style={{ minHeight: 44 }}
            onClick={() => {
              if (phase === 'done') recordAgain();
              void start();
            }}
            disabled={!supported?.recorder || !supported?.mic}
          >
            {t({ bn: '● রেকর্ড শুরু করুন', en: '● Start recording' })}
          </button>
        ) : null}
        {phase === 'recording' ? (
          <>
            <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} onClick={pause}>
              {t({ bn: '❚❚ বিরতি', en: '❚❚ Pause' })}
            </button>
            <button type="button" className="ev-btn ev-btn-primary" style={{ minHeight: 44 }} onClick={stop}>
              {t({ bn: '■ থামান ও শুনুন', en: '■ Stop & listen' })}
            </button>
          </>
        ) : null}
        {phase === 'paused' ? (
          <>
            <button type="button" className="ev-btn ev-btn-primary" style={{ minHeight: 44 }} onClick={resume}>
              {t({ bn: '▶ আবার শুরু করুন', en: '▶ Resume' })}
            </button>
            <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }} onClick={stop}>
              {t({ bn: '■ থামান ও শুনুন', en: '■ Stop & listen' })}
            </button>
          </>
        ) : null}
      </div>
      {phase === 'recording' || phase === 'paused' ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700 }}>
            {phase === 'recording'
              ? `● ${t({ bn: 'রেকর্ড হচ্ছে', en: 'Recording' })} — ${formatVoiceTime(seconds)}`
              : `❚❚ ${t({ bn: 'বিরতিতে আছে', en: 'Paused' })} — ${formatVoiceTime(seconds)}`}
          </p>
          <canvas
            ref={canvasRef}
            style={{ width: '100%', height: 64, display: 'block', borderRadius: 8, background: 'var(--surface)', border: '1px solid var(--line)' }}
            aria-label={t({ bn: 'কণ্ঠের তরঙ্গ', en: 'Voice waveform' })}
          />
        </div>
      ) : null}
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {phase === 'done' && audioUrl ? (
        <div style={resultStyle}>
          <p style={{ margin: '0 0 8px' }}>
            <strong>{t({ bn: 'আপনার রেকর্ডিং', en: 'Your recording' })}</strong> — {formatVoiceTime(seconds)} • {sizeKb} KB (.webm)
          </p>
          <audio src={audioUrl} controls style={{ width: '100%' }} />
          <div style={{ marginTop: 12 }}>
            <a className="ev-btn ev-btn-primary" style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
              href={audioUrl} download="voice-recording.webm">
              {t({ bn: '⬇ .webm ডাউনলোড করুন', en: '⬇ Download .webm' })}
            </a>
          </div>
          <p style={noteStyle}>{t({ bn: 'রেকর্ডিং শুধু আপনার ব্রাউজারেই আছে — এটি কোনো সার্ভারে পাঠানো হয়নি।', en: 'The recording exists only in your browser — it was never sent to any server.' })}</p>
        </div>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'সীমা: ফাইল .webm আকারে নামে (ব্রাউজারের ফরম্যাট)। মাইক্রোফোনের অনুমতি না দিলে রেকর্ডিং শুরু হবে না।', en: 'Limits: the file downloads as .webm (the browser format). Recording cannot start until microphone permission is allowed.' })}</p>
    </ToolSection>
  );
}
