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


/**
 * Downmix any channel count to stereo (depth9): surround files
 * (5.1 etc.) used to throw "needs 1 or 2 channels". Layout assumed
 * FL, FR, then centre / LFE / surrounds: centre goes to both sides
 * at 0.707, remaining channels alternate left/right at 0.707, and
 * the result is peak-scaled to 1 so the mix never hard-clips.
 * Mono/stereo pass through unchanged. Pure.
 */
export function downmixToStereo(channels: Float32Array[]): Float32Array[] {
  if (channels.length <= 2) return channels;
  const frames = channels[0]?.length ?? 0;
  const left = new Float32Array(frames);
  const right = new Float32Array(frames);
  const add = (target: Float32Array, ch: Float32Array, gain: number) => {
    for (let i = 0; i < frames; i += 1) target[i] = (target[i] as number) + (ch[i] ?? 0) * gain;
  };
  add(left, channels[0] as Float32Array, 1);
  add(right, channels[1] as Float32Array, 1);
  for (let c = 2; c < channels.length; c += 1) {
    if (c === 2) {
      add(left, channels[c] as Float32Array, Math.SQRT1_2);
      add(right, channels[c] as Float32Array, Math.SQRT1_2);
    } else if (c % 2 === 1) {
      add(left, channels[c] as Float32Array, Math.SQRT1_2);
    } else {
      add(right, channels[c] as Float32Array, Math.SQRT1_2);
    }
  }
  let peak = 0;
  for (const ch of [left, right]) {
    for (let i = 0; i < frames; i += 1) peak = Math.max(peak, Math.abs(ch[i] as number));
  }
  if (peak > 1) {
    for (const ch of [left, right]) {
      for (let i = 0; i < frames; i += 1) ch[i] = (ch[i] as number) / peak;
    }
  }
  return [left, right];
}

function checkedStereo(channels: Float32Array[], label: string): Float32Array[] {
  if (channels.length < 1) throw new Error(`${label} export needs at least 1 channel`);
  const frames = channels[0]?.length ?? 0;
  if (frames === 0) throw new Error('This file has no audio samples to convert (empty audio)');
  for (const ch of channels) {
    if (ch.length !== frames) throw new Error('Channels have different lengths');
  }
  return downmixToStereo(channels);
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
  channels = checkedStereo(channels, 'WAV');
  const frames = channels[0].length;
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
  if (!Number.isInteger(bitrateKbps) || bitrateKbps < 32 || bitrateKbps > 320) {
    throw new Error(`MP3 bitrate must be a whole number from 32 to 320 kbps, got ${bitrateKbps}`);
  }
  if (sampleRate < 8000 || sampleRate > 48000) {
    throw new Error(`MP3 export needs a sample rate from 8000 to 48000 Hz, got ${sampleRate}`);
  }
  channels = checkedStereo(channels, 'MP3');
  const frames = channels[0].length;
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

/** Seconds -> "m:ss" (65 -> "1:05") or "h:mm:ss" past an hour. */
export function formatAudioDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const whole = Math.floor(totalSeconds);
  const seconds = String(whole % 60).padStart(2, '0');
  if (whole >= 3600) {
    return `${Math.floor(whole / 3600)}:${String(Math.floor(whole / 60) % 60).padStart(2, '0')}:${seconds}`;
  }
  return `${Math.floor(whole / 60)}:${seconds}`;
}
