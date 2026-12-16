/**
 * Shared pure helpers for the browser video/audio tools (100-Tools Project,
 * second batch). No DOM in this file: everything here is pure and unit
 * tested. No network, no fetch, no Firestore — files never leave the
 * browser. Output formats are labelled honestly: MediaRecorder output is
 * WebM (MP4 only where the browser reports it), audio extraction is WAV
 * (MP3 is not possible without an encoder library, and none is added).
 */

/** Maximum video/audio file accepted by the video tools (200 MB). */
export const MAX_VIDEO_FILE_BYTES = 200 * 1024 * 1024;

/** Maximum audio file accepted by the music player (200 MB). */
export const MAX_AUDIO_FILE_BYTES = 200 * 1024 * 1024;

/** The MIME type MediaRecorder produces in every modern browser. */
export const WEBM_MIME_TYPE = 'video/webm' as const;

/**
 * The MP4 MIME type for MediaRecorder — supported in Chromium (verified
 * 7 Dec 2026: a real canvas recording produced a genuine MP4,
 * `ftypisom`), NOT in Firefox. Specific profiles (`avc1.42E01E,
 * mp4a.40.2`) report false — use the bare type and let the browser
 * pick the codec. Always gate on `MediaRecorder.isTypeSupported`.
 */
export const MP4_MIME_TYPE = 'video/mp4' as const;

/** True when this browser can record MP4 with MediaRecorder (Chromium; not Firefox). */
export function isMp4RecordingSupported(): boolean {
  try {
    return (
      typeof MediaRecorder !== 'undefined' &&
      typeof MediaRecorder.isTypeSupported === 'function' &&
      MediaRecorder.isTypeSupported(MP4_MIME_TYPE)
    );
  } catch {
    return false;
  }
}

const VIDEO_EXTENSIONS = new Set(['mp4','m4v','mov','webm','mkv','avi','wmv','flv','3gp','3gpp','mpg','mpeg','ts','mts','ogv']);
const AUDIO_EXTENSIONS = new Set(['mp3','wav','wave','ogg','oga','opus','m4a','aac','flac','wma','aiff','aif','amr','mid','midi']);

/**
 * True when the MIME type says video/audio, or the type is missing /
 * generic (empty on many Windows/Android picks, octet-stream from some
 * file managers — the HEIC bug class) and the file name's extension
 * says so. A concrete wrong MIME type is still rejected.
 */
function hasMediaKind(file: Blob, kind: 'video' | 'audio', extensions: Set<string>): boolean {
  const type = typeof file.type === 'string' ? file.type.toLowerCase() : '';
  if (type.startsWith(`${kind}/`)) return true;
  if (type !== '' && type !== 'application/octet-stream') return false;
  const name = (file as { name?: unknown }).name;
  if (typeof name !== 'string') return false;
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  return extensions.has(ext);
}

/** Throw unless the file is a non-empty video file within the size limit. */
export function assertVideoFile(file: unknown): asserts file is Blob {
  if (!(file instanceof Blob) || file.size === 0) {
    throw new Error('A video file is required (got an empty or missing file)');
  }
  if (!hasMediaKind(file, 'video', VIDEO_EXTENSIONS)) {
    throw new Error(
      `Expected a video file, got "${(file as Blob).type || 'unknown type'}" — choose an MP4, WebM or similar video`,
    );
  }
  if (file.size > MAX_VIDEO_FILE_BYTES) {
    throw new Error(
      `Video file is too large (${formatBytes(file.size)}); the limit is ${formatBytes(MAX_VIDEO_FILE_BYTES)}`,
    );
  }
}

/** Throw unless the file is a non-empty audio file within the size limit. */
export function assertAudioFile(file: unknown): asserts file is Blob {
  if (!(file instanceof Blob) || file.size === 0) {
    throw new Error('An audio file is required (got an empty or missing file)');
  }
  if (!hasMediaKind(file, 'audio', AUDIO_EXTENSIONS)) {
    throw new Error(
      `Expected an audio file, got "${(file as Blob).type || 'unknown type'}" — choose an MP3, WAV, OGG or similar audio file`,
    );
  }
  if (file.size > MAX_AUDIO_FILE_BYTES) {
    throw new Error(
      `Audio file is too large (${formatBytes(file.size)}); the limit is ${formatBytes(MAX_AUDIO_FILE_BYTES)}`,
    );
  }
}

/** True when this browser has MediaRecorder (needed by every video tool). */
export function isMediaRecorderSupported(): boolean {
  return typeof MediaRecorder !== 'undefined';
}

/** Human byte count: 500 -> "500 B", 1536 -> "1.5 KB", 2.5 MB -> "2.5 MB". */
export function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '0 B';
  if (n < 1024) return `${Math.round(n)} B`;
  if (n < 1024 * 1024) return `${parseFloat((n / 1024).toFixed(1))} KB`;
  return `${parseFloat((n / 1024 / 1024).toFixed(2))} MB`;
}

/**
 * Seconds -> "m:ss": 65 -> "1:05", 5 -> "0:05", 3600 -> "60:00".
 * Pure; hand-checked in the trimmer / music-player tests.
 */
export function formatSeconds(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const whole = Math.floor(totalSeconds);
  const minutes = Math.floor(whole / 60);
  const seconds = whole % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Output filename for a WebM result: strip the old extension, append the
 * suffix, add ".webm". "my video.mp4" + "-sd" -> "my video-sd.webm";
 * "clip" + "-trimmed" -> "clip-trimmed.webm".
 */
export function buildWebmFilename(originalName: string, suffix: string): string {
  const base = originalName.replace(/\.[^.]*$/, '') || 'video';
  return `${base}${suffix}.webm`;
}

/** Output filename for an MP4 result: "my video.webm" + "-sd" -> "my video-sd.mp4". */
export function buildMp4Filename(originalName: string, suffix: string): string {
  const base = originalName.replace(/\.[^.]*$/, '') || 'video';
  return `${base}${suffix}.mp4`;
}

/** Output filename for a WAV result: "my video.mp4" -> "my video.wav". */
export function buildWavFilename(originalName: string): string {
  const base = originalName.replace(/\.[^.]*$/, '') || 'audio';
  return `${base}.wav`;
}
