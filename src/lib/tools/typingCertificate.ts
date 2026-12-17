// Eduvelto — typing result certificate helpers (pure, tested).
//
// HONESTY: the result code is a deterministic checksum of the data
// printed on the card (name + WPM + accuracy + date). It lets a
// reader confirm the code matches the card's own data; it is NOT
// server verification, identity verification, or an official
// certificate authority record, and the UI/canvas copy says so.

export const TYPING_TOOL_URL = 'https://eduvelto.com/en/tools/typing-speed-test';
export const TYPING_DEFAULT_NAME = 'Eduvelto Learner';

export interface TypingResultData {
  /** Name as typed; blank falls back to TYPING_DEFAULT_NAME. */
  name: string;
  wpm: number;
  /** Characters per minute (correct chars), when available. */
  cpm?: number | null;
  accuracy: number;
  /** ISO date, YYYY-MM-DD. */
  dateIso: string;
}

export function normalizeTypingName(name: string): string {
  const cleaned = name.replace(/\s+/g, ' ').trim().slice(0, 60);
  return cleaned === '' ? TYPING_DEFAULT_NAME : cleaned;
}

/** Correct characters per minute from the real score inputs. */
export function typingCpm(correctChars: number, elapsedSeconds: number): number {
  if (!Number.isFinite(correctChars) || !Number.isFinite(elapsedSeconds)) return 0;
  const safeSeconds = Math.max(1, elapsedSeconds);
  return Math.max(0, Math.round((Math.max(0, correctChars) / safeSeconds) * 60));
}

function fnv1a(text: string, seed: number): number {
  let hash = seed >>> 0;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no I/L/O/0/1 lookalikes

function encodeChunk(hash: number, length: number): string {
  let value = hash >>> 0;
  let out = '';
  for (let i = 0; i < length; i++) {
    out += CODE_ALPHABET[value % CODE_ALPHABET.length];
    value = Math.floor(value / CODE_ALPHABET.length);
    if (value === 0) value = fnv1a(out, hash ^ (i + 1));
  }
  return out;
}

/**
 * Deterministic result code for a typing result card.
 * Same name+WPM+accuracy+date always yields the same code; changing
 * any of those fields changes the code (checksum, not a signature).
 */
export function typingResultCode(data: TypingResultData): string {
  const name = normalizeTypingName(data.name).toLocaleLowerCase('en');
  const wpm = Number.isFinite(data.wpm) ? data.wpm.toFixed(1) : '0.0';
  const accuracy = Number.isFinite(data.accuracy) ? data.accuracy.toFixed(1) : '0.0';
  const canonical = `eduvelto-typing|${name}|${wpm}|${accuracy}|${data.dateIso}`;
  const a = encodeChunk(fnv1a(canonical, 0x811c9dc5), 4);
  const b = encodeChunk(fnv1a(canonical, 0x9e3779b1), 4);
  return `EDU-TYPE-${a}-${b}`;
}

/** Plain-text result summary for copy/share (bn + en). */
export function typingShareText(data: TypingResultData, lang: 'bn' | 'en'): string {
  const name = normalizeTypingName(data.name);
  const code = typingResultCode(data);
  const cpmPart =
    data.cpm !== null && data.cpm !== undefined && Number.isFinite(data.cpm)
      ? lang === 'bn'
        ? `, ${data.cpm} অক্ষর/মিনিট`
        : `, ${data.cpm} CPM`
      : '';
  if (lang === 'bn') {
    return [
      `Eduvelto টাইপিং গতি পরীক্ষা — ${name}`,
      `গতি: ${data.wpm} শব্দ/মিনিট${cpmPart} · নির্ভুলতা: ${data.accuracy}% · তারিখ: ${data.dateIso}`,
      `ফলাফল কোড: ${code}`,
      `নিজে পরীক্ষা করুন: ${TYPING_TOOL_URL}`,
    ].join('\n');
  }
  return [
    `Eduvelto Typing Speed Test — ${name}`,
    `Speed: ${data.wpm} WPM${cpmPart} · Accuracy: ${data.accuracy}% · Date: ${data.dateIso}`,
    `Result code: ${code}`,
    `Try it yourself: ${TYPING_TOOL_URL}`,
  ].join('\n');
}
