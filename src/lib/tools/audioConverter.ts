// Eduvelto — audio converter helpers (3 Dec 2026, missing world-top
// tools batch 2).
//
// Pure helpers for the browser audio converter. Decoding happens in
// the component (Web Audio API); this module holds only what can be
// unit-tested without a browser: float -> 16-bit PCM, the PCM -> WAV
// encoder, and the PCM -> MP3 encoder (lamejs, constructor injected
// so tests can pass the real one or a stub).

/** Clamp float samples (-1..1) to signed 16-bit PCM. */
export function floatTo16BitPcm(samples: Float32Array): Int16Array {
  const out = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i += 1) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    out[i] = v < 0 ? Math.round(v * 0x8000) : Math.round(v * 0x7fff);
  }
  return out;
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
}

/**
 * Encode 1- or 2-channel float PCM as a 16-bit WAV file (Blob).
 * Standard 44-byte RIFF header; interleaves stereo. Throws on an
 * empty channel list or mismatched channel lengths.
 */
export function encodeWavPcm(channels: Float32Array[], sampleRate: number): Blob {
  if (!Number.isInteger(sampleRate) || sampleRate <= 0) {
    throw new Error(`Sample rate must be a positive whole number, got ${sampleRate}`);
  }
  if (channels.length < 1 || channels.length > 2) {
    throw new Error('WAV export needs 1 or 2 channels');
  }
  const frames = channels[0].length;
  for (const ch of channels) {
    if (ch.length !== frames) throw new Error('Channels have different lengths');
  }
  const numChannels = channels.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataBytes = frames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);
  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM sub-chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // bits per sample
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataBytes, true);
  const pcm = channels.map((ch) => floatTo16BitPcm(ch));
  let offset = 44;
  for (let i = 0; i < frames; i += 1) {
    for (let c = 0; c < numChannels; c += 1) {
      view.setInt16(offset, pcm[c][i], true);
      offset += 2;
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

export interface Mp3EncoderLike {
  encodeBuffer(left: Int16Array, right?: Int16Array): Uint8Array;
  flush(): Uint8Array;
}

export type Mp3EncoderCtor = new (
  channels: number,
  sampleRate: number,
  bitrate: number,
) => Mp3EncoderLike;

/**
 * Encode float PCM as MP3 with the injected lamejs constructor.
 * Frames are fed in 1152-sample chunks (the MP3 frame size); the
 * tail is flushed at the end. Returns the raw MP3 bytes. Throws on
 * an empty channel list or mismatched channel lengths.
 */
export function encodeMp3Pcm(
  channels: Float32Array[],
  sampleRate: number,
  bitrateKbps: number,
  Mp3Encoder: Mp3EncoderCtor,
): Uint8Array {
  if (!Number.isInteger(sampleRate) || sampleRate <= 0) {
    throw new Error(`Sample rate must be a positive whole number, got ${sampleRate}`);
  }
  if (channels.length < 1 || channels.length > 2) {
    throw new Error('MP3 export needs 1 or 2 channels');
  }
  const frames = channels[0].length;
  for (const ch of channels) {
    if (ch.length !== frames) throw new Error('Channels have different lengths');
  }
  const encoder = new Mp3Encoder(channels.length, sampleRate, bitrateKbps);
  const pcm = channels.map((ch) => floatTo16BitPcm(ch));
  const parts: Uint8Array[] = [];
  let total = 0;
  const push = (chunk: Uint8Array) => {
    if (chunk.length > 0) {
      const u = new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength);
      parts.push(u);
      total += u.length;
    }
  };
  const FRAME = 1152;
  for (let start = 0; start < frames; start += FRAME) {
    const end = Math.min(frames, start + FRAME);
    const left = pcm[0].subarray(start, end);
    if (channels.length === 2) {
      push(encoder.encodeBuffer(left, pcm[1].subarray(start, end)));
    } else {
      push(encoder.encodeBuffer(left));
    }
  }
  push(encoder.flush());
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

/** MP3 frame-sync check: first byte 0xFF and top 3 bits of second set. */
export function looksLikeMp3(bytes: Uint8Array): boolean {
  return bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
}

/** Seconds -> "m:ss" (65 -> "1:05"), for the duration display. */
export function formatAudioDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const whole = Math.floor(totalSeconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
