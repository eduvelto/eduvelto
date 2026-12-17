/**
 * Shared pure helpers for the video/audio tools (100-Tools Project,
 * second batch). No DOM in this file: everything here is pure and unit
 * tested. Output formats are labelled honestly: MediaRecorder output is
 * WebM (MP4 only where the browser reports it), audio extraction is WAV.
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
  // Require a real "base.ext" shape: a file literally named "mp4" or
  // ".mp4" has no base name and is not accepted on extension alone
  // (depth9: extension-only names slipped through).
  const match = /^(.+)\.([^.]+)$/.exec(name.trim());
  if (!match || !(match[1] as string).trim()) return false;
  return extensions.has((match[2] as string).toLowerCase());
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

/** Human byte count: 500 -> "500 B", 1536 -> "1.5 KB", 2.5 GB -> "2.5 GB". */
export function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '0 B';
  if (n < 1024) return `${Math.round(n)} B`;
  if (n < 1024 * 1024) return `${parseFloat((n / 1024).toFixed(1))} KB`;
  if (n < 1024 * 1024 * 1024) return `${parseFloat((n / 1024 / 1024).toFixed(2))} MB`;
  return `${parseFloat((n / 1024 / 1024 / 1024).toFixed(2))} GB`;
}

/**
 * Safe output base name from a user file name or a user-typed name:
 * drops any path, strips the extension, replaces characters that are
 * illegal in file names (and control characters) with "-", trims
 * leading/trailing dots and dashes, and caps the length. Falls back
 * when nothing usable remains. Pure: "../../etc/passwd.mp4" ->
 * "passwd"; "  .mp4" -> fallback; "my song.mp3" -> "my song".
 */
export function sanitizeOutputBase(originalName: string, fallback: string): string {
  const leaf = originalName.split(/[\\/]/).pop() ?? '';
  const noExt = leaf.replace(/\.[^.]*$/, '');
  const cleaned = noExt
    .replace(/[\u0000-\u001f\u007f<>:"/\\|?*]/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/^[\s.-]+|[\s.-]+$/g, '')
    .slice(0, 100)
    .replace(/[\s.-]+$/g, '');
  return cleaned || fallback;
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
  return `${sanitizeOutputBase(originalName, 'video')}${suffix}.webm`;
}

/** Output filename for an MP4 result: "my video.webm" + "-sd" -> "my video-sd.mp4". */
export function buildMp4Filename(originalName: string, suffix: string): string {
  return `${sanitizeOutputBase(originalName, 'video')}${suffix}.mp4`;
}

/** Output filename for a WAV result: "my video.mp4" -> "my video.wav". */
export function buildWavFilename(originalName: string): string {
  return `${sanitizeOutputBase(originalName, 'audio')}.wav`;
}
