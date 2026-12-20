// Eduvelto — voice recorder helpers (3 Dec 2026, missing world-top
// tools batch 1).
//
// Pure helpers for the browser MediaRecorder voice recorder. The
// recording itself lives in the component (see VoiceRecorderTool);
// this module holds only what can be unit-tested without a
// microphone: the timer format and the audio MIME-type pick.

/** Format seconds as mm:ss (01:05) or h:mm:ss once past an hour. */
export function formatVoiceTime(totalSeconds: number): string {
  // Non-finite input (NaN/Infinity) reads as 00:00, never "NaN:NaN"
  // (same guard as formatSeconds in videoCommon.ts).
  const s = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(r).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

const AUDIO_MIME_CANDIDATES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/ogg;codecs=opus',
];

/** Pick the first audio MIME type the browser says it supports, or ''
 *  (let MediaRecorder choose its default) when none is supported.
 *  `isSupported` is injected so this stays testable without a browser. */
export function pickAudioMimeType(
  isSupported: (mimeType: string) => boolean,
): string {
  for (const mt of AUDIO_MIME_CANDIDATES) {
    try {
      if (isSupported(mt)) return mt;
    } catch {
      // A throwing support check means "not supported" here.
    }
  }
  return '';
}
