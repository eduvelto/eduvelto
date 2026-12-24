// Eduvelto Caption Maker — pure logic (no DOM).
// Own implementation: cue splitting, word timing, SRT/VTT/ASS export,
// silence (auto-cut) detection from PCM samples. No accuracy claim is made
// anywhere: speech recognition quality depends on the browser/device.

export interface CaptionCue {
  id: number;
  start: number; // seconds
  end: number; // seconds
  text: string;
}

export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

export const ASPECT_RATIOS = [
  { id: '9:16', w: 9, h: 16, labelBn: '9:16 (Reels/Shorts)', labelEn: '9:16 (Reels/Shorts)' },
  { id: '1:1', w: 1, h: 1, labelBn: '1:1 (বর্গ)', labelEn: '1:1 (Square)' },
  { id: '4:5', w: 4, h: 5, labelBn: '4:5 (পোর্ট্রেট)', labelEn: '4:5 (Portrait)' },
  { id: '16:9', w: 16, h: 9, labelBn: '16:9 (YouTube)', labelEn: '16:9 (YouTube)' },
] as const;

export interface CaptionStyle {
  id: string;
  nameBn: string;
  nameEn: string;
  color: string;
  highlight: string;
  bg: string;
  fontScale: number; // relative to frame width
  bold: boolean;
}

// Original Eduvelto presets (not copied from any product).
// Background alphas are floored so caption text stays >= 4.5:1 and
// the highlighted word >= 3:1 even over a pure-white video frame
// (measured 24 Dec 2026 QA2; gold-pop was 3.14:1 / 1.50:1 at 0.45).
// Only minimal/outline sit below that — they rely on the dark text
// outline (captionTextNeedsOutline) instead of a background box.
export const CAPTION_STYLES: CaptionStyle[] = [
  { id: 'edu-green', nameBn: 'এডুভেল্টো সবুজ', nameEn: 'Eduvelto Green', color: '#ffffff', highlight: '#d9a441', bg: 'rgba(10,61,44,0.82)', fontScale: 0.052, bold: true },
  { id: 'classic', nameBn: 'ক্লাসিক সাদা', nameEn: 'Classic White', color: '#ffffff', highlight: '#ffe066', bg: 'rgba(0,0,0,0.65)', fontScale: 0.05, bold: true },
  { id: 'gold-pop', nameBn: 'সোনালি পপ', nameEn: 'Gold Pop', color: '#fff7e0', highlight: '#d9a441', bg: 'rgba(0,0,0,0.68)', fontScale: 0.058, bold: true },
  { id: 'cream-card', nameBn: 'ক্রিম কার্ড', nameEn: 'Cream Card', color: '#0a3d2c', highlight: '#8a6100', bg: 'rgba(244,241,233,0.94)', fontScale: 0.048, bold: false },
  { id: 'minimal', nameBn: 'মিনিমাল', nameEn: 'Minimal', color: '#ffffff', highlight: '#ffffff', bg: 'rgba(0,0,0,0.0)', fontScale: 0.046, bold: false },
];

// Cue-shape sanity (readable caption lines), not a file/input cap — kept.
const MAX_WORDS_PER_CUE = 7;
const MAX_CHARS_PER_CUE = 42;

/**
 * Split a transcript into readable cues (line-aware, sentence-aware, then
 * length-aware). Pasted line breaks are kept as cue boundaries, decimals
 * ("3.5") and common abbreviations are not treated as sentence ends, and
 * long clauses prefer to break after a comma/semicolon instead of
 * mid-phrase.
 */
export function splitTranscript(text: string): string[] {
  const cues: string[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const clean = rawLine.replace(/\s+/g, ' ').trim();
    if (!clean) continue;
    // Protect decimals (ASCII + Bangla digits), domains/file names
    // ("eduvelto.com", "www.eduvelto.com") and abbreviations from the
    // sentence splitter. A dot followed by a space still ends a sentence.
    const guarded = clean
      .replace(/([0-9০-৯])\.([0-9০-৯])/g, '$1\u0001$2')
      .replace(/([A-Za-z0-9-])\.(?=[A-Za-z]{2,}(?:[\s.,;:!?।…]|$))/g, '$1\u0001')
      .replace(/\b(Dr|Mr|Mrs|Ms|Prof|Sr|Jr|St|vs|etc|e\.g|i\.e)\./gi, '$1\u0001');
    const sentences = guarded.match(/[^.!?।…]+[.!?।…]*/g) ?? [guarded];
    for (const sentence of sentences) {
      const words = sentence.trim().split(' ').filter(Boolean)
        .map((w) => w.replace(/\u0001/g, '.'));
      let current: string[] = [];
      for (const word of words) {
        const trial = [...current, word].join(' ');
        const prevEndsClause = /[,;:،]$/.test(current[current.length - 1] ?? '');
        const clauseBreak = prevEndsClause && current.length >= 4;
        if (current.length > 0 && (clauseBreak || current.length >= MAX_WORDS_PER_CUE || trial.length > MAX_CHARS_PER_CUE)) {
          cues.push(current.join(' '));
          current = [word];
        } else {
          current.push(word);
        }
      }
      if (current.length) cues.push(current.join(' '));
    }
  }
  return cues.filter((c) => c.trim().length > 0);
}

/**
 * Distribute cue texts across a duration, weighted by character count,
 * with a small gap between cues. Used for pasted transcripts and for
 * live-recognition segments whose exact timing is approximate.
 */
export function assignTimings(texts: string[], durationSec: number, startAt = 0): CaptionCue[] {
  if (!texts.length || !Number.isFinite(durationSec) || durationSec <= 0) return [];
  if (!Number.isFinite(startAt) || startAt < 0) startAt = 0;
  const weights = texts.map((t) => Math.max(4, t.length));
  const total = weights.reduce((a, b) => a + b, 0);
  const gap = texts.length > 1 ? Math.min(0.08, durationSec / texts.length / 10) : 0;
  const usable = Math.max(0, durationSec - gap * (texts.length - 1));
  let cursor = startAt;
  return texts.map((text, i) => {
    const span = (weights[i] / total) * usable;
    const st = round3(Math.min(cursor, startAt + durationSec));
    const en = round3(Math.min(Math.max(cursor + span, st + 0.001), startAt + durationSec));
    const cue: CaptionCue = { id: i + 1, start: st, end: Math.max(en, st), text };
    cursor += span + gap;
    return cue;
  });
}

/** Word-level timing inside one cue, weighted by word length (karaoke). */
export function wordTimings(cue: CaptionCue): WordTiming[] {
  const words = cue.text.split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const span = Math.max(0.01, cue.end - cue.start);
  const weights = words.map((w) => Math.max(2, w.length));
  const total = weights.reduce((a, b) => a + b, 0);
  let cursor = cue.start;
  return words.map((word, i) => {
    const wSpan = (weights[i] / total) * span;
    const t = { word, start: round3(cursor), end: round3(cursor + wSpan) };
    cursor += wSpan;
    return t;
  });
}

export function activeCue(cues: CaptionCue[], timeSec: number): CaptionCue | null {
  // With overlapping cues the latest-starting one wins, deterministically,
  // regardless of array order.
  let best: CaptionCue | null = null;
  for (const c of cues) {
    if (timeSec >= c.start && timeSec < c.end && (!best || c.start >= best.start)) best = c;
  }
  return best;
}

export function activeWordIndex(cue: CaptionCue, timeSec: number): number {
  const words = wordTimings(cue);
  if (!words.length) return -1;
  const idx = words.findIndex((w) => timeSec >= w.start && timeSec < w.end);
  if (idx >= 0) return idx;
  return timeSec >= cue.end ? words.length - 1 : 0;
}

/**
 * Append freshly recognised cue texts ending at `endTime`. New cues never
 * overlap or pile up at the same instant: if the previous cue already ends
 * after `endTime` (paused video, mic-only speech), the new cues are placed
 * sequentially after it instead of backwards over it.
 */
export function appendRecognizedCues(prev: CaptionCue[], texts: string[], endTime: number): CaptionCue[] {
  if (!texts.length) return prev;
  const estimated = Math.max(1.2, texts.length * 1.6);
  const prevEnd = prev.length ? Math.max(...prev.map((c) => c.end)) : 0;
  const safeEnd = Number.isFinite(endTime) ? Math.max(0, endTime) : prevEnd + estimated;
  const startAt = Math.max(prevEnd, safeEnd - estimated);
  const span = Math.max(estimated, safeEnd - startAt);
  const nextId = prev.reduce((m, c) => Math.max(m, c.id), 0) + 1;
  const added = assignTimings(texts, span, startAt).map((c, j) => ({ ...c, id: nextId + j }));
  return [...prev, ...added];
}

export interface CueIssue {
  cueId: number;
  kind: 'invalid-range' | 'empty' | 'overlap' | 'too-short' | 'too-fast' | 'beyond-duration';
}

/**
 * Quality check shown to the user before export. Invalid/empty cues are
 * dropped by the exporters, so they must be surfaced, never silent.
 * Reading speed above ~20 chars/sec is hard to follow for most viewers.
 */
export function validateCues(cues: CaptionCue[], durationSec = 0): CueIssue[] {
  const issues: CueIssue[] = [];
  const sorted = [...cues].sort((a, b) => a.start - b.start);
  sorted.forEach((c, i) => {
    if (!c.text.trim()) issues.push({ cueId: c.id, kind: 'empty' });
    if (!Number.isFinite(c.start) || !Number.isFinite(c.end) || c.end <= c.start || c.start < 0) {
      issues.push({ cueId: c.id, kind: 'invalid-range' });
      return;
    }
    const span = c.end - c.start;
    if (span < 0.8) issues.push({ cueId: c.id, kind: 'too-short' });
    else if (c.text.trim().length / span > 20) issues.push({ cueId: c.id, kind: 'too-fast' });
    if (durationSec > 0 && c.end > durationSec + 0.05) issues.push({ cueId: c.id, kind: 'beyond-duration' });
    const next = sorted[i + 1];
    if (next && next.start < c.end - 0.001) issues.push({ cueId: c.id, kind: 'overlap' });
  });
  return issues;
}

/**
 * Greedy word wrap for the burn-in canvas using a caller-supplied measure
 * function (canvas measureText in the UI, a stub in tests). Guarantees no
 * line exceeds maxWidth unless a single word alone does.
 */
export function wrapCaptionWords(
  words: string[],
  measure: (text: string) => number,
  maxWidth: number,
  maxLines = 2,
): string[][] {
  const lines: string[][] = [];
  let current: string[] = [];
  for (const word of words) {
    const trial = [...current, word];
    if (current.length && measure(trial.join(' ')) > maxWidth && lines.length < maxLines - 1) {
      lines.push(current);
      current = [word];
    } else {
      current = trial;
    }
  }
  if (current.length) lines.push(current);
  return lines;
}

/** Mix decoded audio channels to mono so right-channel-only speech is heard. */
export function mixToMono(channels: Float32Array[]): Float32Array {
  if (!channels.length) return new Float32Array(0);
  if (channels.length === 1) return channels[0];
  const len = Math.min(...channels.map((c) => c.length));
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    let sum = 0;
    for (const ch of channels) sum += Number.isFinite(ch[i]) ? ch[i] : 0;
    out[i] = sum / channels.length;
  }
  return out;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export function formatSrtTime(sec: number): string {
  const ms = Math.max(0, Math.round((Number.isFinite(sec) ? sec : 0) * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const milli = ms % 1000;
  const p = (n: number, l = 2) => String(n).padStart(l, '0');
  return `${p(h)}:${p(m)}:${p(s)},${p(milli, 3)}`;
}

export function formatVttTime(sec: number): string {
  return formatSrtTime(sec).replace(',', '.');
}

export function formatAssTime(sec: number): string {
  const cs = Math.max(0, Math.round((Number.isFinite(sec) ? sec : 0) * 100));
  const h = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const s = Math.floor((cs % 6000) / 100);
  const centi = cs % 100;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${h}:${p(m)}:${p(s)}.${p(centi)}`;
}

function sortedValid(cues: CaptionCue[]): CaptionCue[] {
  return [...cues]
    .filter((c) => c.text.trim() && Number.isFinite(c.start) && Number.isFinite(c.end) && c.end > c.start)
    .sort((a, b) => a.start - b.start);
}

/** Cue text must not break the file structure (blank lines, "-->"). */
function safeCueText(text: string): string {
  return text.replace(/\s*\n\s*/g, ' ').replace(/-->/g, '->').trim();
}

export function toSrt(cues: CaptionCue[]): string {
  return sortedValid(cues)
    .map((c, i) => `${i + 1}\n${formatSrtTime(c.start)} --> ${formatSrtTime(c.end)}\n${safeCueText(c.text)}\n`)
    .join('\n');
}

export function toVtt(cues: CaptionCue[]): string {
  const body = sortedValid(cues)
    .map((c) => `${formatVttTime(c.start)} --> ${formatVttTime(c.end)}\n${safeCueText(c.text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}\n`)
    .join('\n');
  return `WEBVTT\n\n${body}`;
}

function assColor(hex: string): string {
  const m = hex.replace('#', '');
  if (m.length !== 6) return '&H00FFFFFF';
  const r = m.slice(0, 2), g = m.slice(2, 4), b = m.slice(4, 6);
  return `&H00${b}${g}${r}`.toUpperCase();
}

/** CSS rgba() background -> ASS colour (alpha is inverted in ASS). */
function assBgColor(css: string): { color: string; alpha: number } {
  const m = css.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/);
  if (!m) return { color: '&H64000000', alpha: 0.6 };
  const alpha = m[4] === undefined ? 1 : Math.min(1, Math.max(0, parseFloat(m[4])));
  const p = (n: string) => Number(n).toString(16).padStart(2, '0');
  const assAlpha = Math.round((1 - alpha) * 255).toString(16).padStart(2, '0');
  return { color: `&H${assAlpha}${p(m[3])}${p(m[2])}${p(m[1])}`.toUpperCase(), alpha };
}

export function toAss(cues: CaptionCue[], style: CaptionStyle, playW = 1080, playH = 1920): string {
  const fontSize = Math.max(18, Math.round(playW * style.fontScale));
  // BorderStyle 3 draws a box in OutlineColour: it must be the style's own
  // background (a cream card on a black box made dark text unreadable).
  // A fully transparent background falls back to a plain outline (style 1).
  const bg = assBgColor(style.bg);
  const borderStyle = bg.alpha > 0.05 ? 3 : 1;
  const outlineColour = borderStyle === 3 ? bg.color : '&H00000000';
  const header = [
    '[Script Info]',
    'Title: Eduvelto Caption Maker',
    'ScriptType: v4.00+',
    `PlayResX: ${playW}`,
    `PlayResY: ${playH}`,
    '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    `Style: Eduvelto,Hind Siliguri,${fontSize},${assColor(style.color)},${assColor(style.highlight)},${outlineColour},${bg.color},${style.bold ? -1 : 0},0,0,0,100,100,0,0,${borderStyle},2,0,2,40,40,${Math.round(playH * 0.12)},1`,
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ].join('\n');
  const events = sortedValid(cues)
    // Strip ASS override tags ({...}) and backslashes from user text.
    .map((c) => `Dialogue: 0,${formatAssTime(c.start)},${formatAssTime(c.end)},Eduvelto,,0,0,0,,${safeCueText(c.text).replace(/[\\{}]/g, '')}`)
    .join('\n');
  return `${header}\n${events}\n`;
}

export interface SilenceSegment {
  start: number;
  end: number;
}

/**
 * Auto-cut analysis: find silent runs in mono PCM samples.
 * thresholdDb relative to peak; minSilenceSec filters short pauses.
 */
export function detectSilences(
  samples: Float32Array,
  sampleRate: number,
  options: { thresholdDb?: number; minSilenceSec?: number; windowSec?: number } = {},
): SilenceSegment[] {
  const thresholdDb = Math.min(0, options.thresholdDb ?? -38);
  const minSilenceSec = Math.max(0.05, options.minSilenceSec ?? 0.6);
  const windowSec = Math.min(1, Math.max(0.01, options.windowSec ?? 0.05));
  if (!samples.length || !(sampleRate > 0)) return [];
  // Robust peak (99.5th percentile of a stride sample): one loud click must
  // not raise the threshold so far that quiet speech reads as silence.
  const stride = Math.max(1, Math.floor(samples.length / 200000));
  const magnitudes: number[] = [];
  for (let i = 0; i < samples.length; i += stride) {
    const v = Math.abs(samples[i]);
    magnitudes.push(Number.isFinite(v) ? v : 0);
  }
  magnitudes.sort((a, b) => a - b);
  const peak = magnitudes[Math.min(magnitudes.length - 1, Math.floor(magnitudes.length * 0.995))] ?? 0;
  if (peak === 0) return [{ start: 0, end: round3(samples.length / sampleRate) }];
  const threshold = peak * Math.pow(10, thresholdDb / 20);
  const win = Math.max(1, Math.floor(sampleRate * windowSec));
  const segments: SilenceSegment[] = [];
  let runStart: number | null = null;
  for (let i = 0; i < samples.length; i += win) {
    let rms = 0;
    const end = Math.min(samples.length, i + win);
    for (let j = i; j < end; j++) { const v = Number.isFinite(samples[j]) ? samples[j] : 0; rms += v * v; }
    rms = Math.sqrt(rms / Math.max(1, end - i));
    const silent = rms < threshold;
    const t = i / sampleRate;
    if (silent && runStart === null) runStart = t;
    if (!silent && runStart !== null) {
      if (t - runStart >= minSilenceSec) segments.push({ start: round3(runStart), end: round3(t) });
      runStart = null;
    }
  }
  if (runStart !== null) {
    const t = samples.length / sampleRate;
    if (t - runStart >= minSilenceSec) segments.push({ start: round3(runStart), end: round3(t) });
  }
  return segments;
}

/** Total seconds saved if the given silences are cut (keeping a pad). */
export function silenceSavings(segments: SilenceSegment[], keepPadSec = 0.15): number {
  return round3(segments.reduce((sum, s) => sum + Math.max(0, s.end - s.start - keepPadSec), 0));
}

// ---- All-features additions (own implementation) ----

/** Extra original presets; total style choices in the UI. */
const EXTRA_STYLES: Array<[string, string, string, string, string, string, number, boolean]> = [
  ['neon-green', 'নিয়ন সবুজ', 'Neon Green', '#eaffea', '#39ff88', 'rgba(0,30,15,0.64)', 0.055, true],
  ['sunset', 'সূর্যাস্ত', 'Sunset', '#ffffff', '#ffd166', 'rgba(90,20,40,0.66)', 0.055, true],
  ['ocean', 'সমুদ্র নীল', 'Ocean Blue', '#ffffff', '#7dd3fc', 'rgba(8,47,73,0.7)', 0.052, true],
  ['rose', 'গোলাপি', 'Rose', '#fff1f2', '#fda4af', 'rgba(80,7,36,0.7)', 0.052, true],
  ['violet', 'বেগুনি', 'Violet', '#f5f3ff', '#c4b5fd', 'rgba(46,16,101,0.7)', 0.052, true],
  ['mono-box', 'সাদা-কালো বক্স', 'Mono Box', '#111111', '#0a3d2c', 'rgba(255,255,255,0.95)', 0.05, true],
  ['yellow-black', 'হলুদ-কালো', 'Yellow Black', '#111111', '#92400e', 'rgba(253,224,71,0.95)', 0.055, true],
  ['red-alert', 'লাল সতর্ক', 'Red Alert', '#ffffff', '#fde68a', 'rgba(153,27,27,0.75)', 0.055, true],
  ['teal-card', 'টিল কার্ড', 'Teal Card', '#042f2e', '#115e59', 'rgba(204,251,241,0.95)', 0.05, false],
  ['night', 'রাতের', 'Night', '#e5e7eb', '#d9a441', 'rgba(17,24,39,0.8)', 0.05, false],
  ['paper', 'কাগজ', 'Paper', '#1f2937', '#92400e', 'rgba(254,249,195,0.95)', 0.048, false],
  ['sky-card', 'আকাশ কার্ড', 'Sky Card', '#0c4a6e', '#0369a1', 'rgba(224,242,254,0.95)', 0.05, false],
  ['lime-pop', 'লাইম পপ', 'Lime Pop', '#1a2e05', '#3f6212', 'rgba(217,249,157,0.95)', 0.055, true],
  ['berry', 'বেরি', 'Berry', '#ffffff', '#f0abfc', 'rgba(112,26,117,0.78)', 0.052, true],
  ['slate', 'স্লেট', 'Slate', '#f8fafc', '#fbbf24', 'rgba(51,65,85,0.8)', 0.05, true],
  ['mint', 'মিন্ট', 'Mint', '#052e16', '#166534', 'rgba(220,252,231,0.95)', 0.05, false],
  ['big-bold', 'বড় বোল্ড', 'Big Bold', '#ffffff', '#d9a441', 'rgba(0,0,0,0.68)', 0.07, true],
  ['small-clean', 'ছোট পরিষ্কার', 'Small Clean', '#ffffff', '#fde68a', 'rgba(0,0,0,0.55)', 0.04, false],
  ['outline', 'আউটলাইন', 'Outline', '#ffffff', '#d9a441', 'rgba(0,0,0,0.25)', 0.058, true],
];
for (const [id, nameBn, nameEn, color, highlight, bg, fontScale, bold] of EXTRA_STYLES) {
  if (!CAPTION_STYLES.some((s) => s.id === id)) {
    CAPTION_STYLES.push({ id, nameBn, nameEn, color, highlight, bg, fontScale, bold });
  }
}

/**
 * Light caption text over a translucent background (gold-pop,
 * big-bold, outline, minimal) can vanish on a bright video frame —
 * white on rgba(0,0,0,0.25) over white is 1.84:1. Such text gets a
 * dark outline/shadow in preview and burn-in; dark text on a light
 * card needs none. Non-hex colours are treated as needing it.
 */
export function captionTextNeedsOutline(color: string): boolean {
  const m = /^#([0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return true;
  const n = parseInt(m[1], 16);
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  return lum > 0.55;
}

export const CAPTION_LANGUAGES = [
  { id: 'bn', labelBn: 'বাংলা', labelEn: 'Bangla', whisper: 'bengali', speech: 'bn-BD' },
  { id: 'en', labelBn: 'English', labelEn: 'English', whisper: 'english', speech: 'en-US' },
  { id: 'ar', labelBn: 'আরবি', labelEn: 'Arabic', whisper: 'arabic', speech: 'ar-SA' },
  { id: 'hi', labelBn: 'হিন্দি', labelEn: 'Hindi', whisper: 'hindi', speech: 'hi-IN' },
  { id: 'auto', labelBn: 'স্বয়ংক্রিয় শনাক্ত', labelEn: 'Auto detect', whisper: '', speech: 'bn-BD' },
] as const;

export interface TranscriptChunk { text: string; timestamp: [number, number | null] }

export function cuesFromChunks(chunks: TranscriptChunk[], durationSec: number): CaptionCue[] {
  const cues: CaptionCue[] = [];
  const clean = chunks.filter((c) => c.text.trim());
  let prevEnd = 0;
  clean.forEach((chunk, i) => {
    // Non-finite timestamps (a recogniser glitch) must not drop the chunk
    // or emit NaN cues: fall back to sequential placement after prevEnd.
    const rawStart = chunk.timestamp[0];
    // Overlapping chunks are placed after the previous cue, never over it.
    const start = Math.max(prevEnd, Number.isFinite(rawStart) ? Math.max(0, rawStart) : prevEnd);
    const rawNext = i + 1 < clean.length ? clean[i + 1].timestamp[0] : null;
    const nextStart = rawNext !== null && Number.isFinite(rawNext) ? rawNext : null;
    const rawEnd = chunk.timestamp[1];
    let end = Number.isFinite(rawEnd) ? (rawEnd as number)
      : nextStart ?? (durationSec > start ? durationSec : start + 2);
    if (!Number.isFinite(end) || end <= start) end = start + 1;
    if (durationSec > 0) end = Math.min(end, Math.max(durationSec, start + 0.4));
    const texts = splitTranscript(chunk.text);
    const added = assignTimings(texts.length ? texts : [chunk.text.trim()], end - start, start);
    for (const c of added) cues.push({ ...c, id: cues.length + 1 });
    if (added.length) prevEnd = Math.max(prevEnd, added[added.length - 1].end);
  });
  return cues;
}

/** Replace one word inside a cue (preview click-to-fix). */
export function replaceWordInCue(cue: CaptionCue, wordIndex: number, replacement: string): CaptionCue {
  const words = cue.text.split(/\s+/).filter(Boolean);
  if (wordIndex < 0 || wordIndex >= words.length) return cue;
  const clean = replacement.trim();
  if (!clean) words.splice(wordIndex, 1);
  else words[wordIndex] = clean;
  return { ...cue, text: words.join(' ') };
}

/** Segments to KEEP when cutting silences (with pad), merged + clamped. */
export function keepSegments(
  silences: SilenceSegment[], durationSec: number, keepPadSec = 0.15,
): SilenceSegment[] {
  if (!(durationSec > 0)) return [];
  const cuts = silences
    .map((s) => ({ start: Math.max(0, s.start + keepPadSec), end: Math.min(durationSec, s.end - keepPadSec) }))
    .filter((s) => s.end > s.start)
    .sort((a, b) => a.start - b.start);
  const keep: SilenceSegment[] = [];
  let cursor = 0;
  for (const cut of cuts) {
    if (cut.start > cursor) keep.push({ start: round3(cursor), end: round3(Math.min(cut.start, durationSec)) });
    cursor = Math.max(cursor, cut.end);
  }
  if (cursor < durationSec) keep.push({ start: round3(cursor), end: round3(durationSec) });
  return keep.filter((s) => s.end - s.start > 0.05);
}

/** Map a time in the original media to time in the auto-cut output. */
export function remapTimeAfterCut(timeSec: number, keep: SilenceSegment[]): number {
  let out = 0;
  for (const seg of keep) {
    if (timeSec >= seg.end) out += seg.end - seg.start;
    else if (timeSec > seg.start) { out += timeSec - seg.start; break; }
    else break;
  }
  return round3(out);
}

export function remapCuesAfterCut(cues: CaptionCue[], keep: SilenceSegment[]): CaptionCue[] {
  return cues
    .map((c) => ({ ...c, start: remapTimeAfterCut(c.start, keep), end: remapTimeAfterCut(c.end, keep) }))
    .filter((c) => c.end - c.start > 0.1);
}

export interface MotionPreset {
  id: string; nameBn: string; nameEn: string;
  kind: 'rise' | 'goldline' | 'curtain' | 'punch' | 'card' | 'typewriter' | 'highlight' | 'merge' | 'sticker' | 'badge' | 'fade' | 'slide';
  sfx: 'pop' | 'whoosh' | 'chime' | 'tick' | 'thud' | 'sweep' | 'sparkle' | 'bell' | 'none';
}

/** Original Eduvelto motion title presets (own design, canvas-rendered). */
export const MOTION_PRESETS: MotionPreset[] = [
  { id: 'word-rise', nameBn: 'শব্দ ওঠা', nameEn: 'Word Rise', kind: 'rise', sfx: 'pop' },
  { id: 'gold-line', nameBn: 'সোনালি রেখা', nameEn: 'Gold Line', kind: 'goldline', sfx: 'chime' },
  { id: 'curtain', nameBn: 'পর্দা খোলা', nameEn: 'Curtain Reveal', kind: 'curtain', sfx: 'whoosh' },
  { id: 'punch', nameBn: 'স্থির ধাক্কা', nameEn: 'Punch Settle', kind: 'punch', sfx: 'thud' },
  { id: 'card-slide', nameBn: 'কার্ড স্লাইড', nameEn: 'Card Slide', kind: 'card', sfx: 'whoosh' },
  { id: 'typewriter', nameBn: 'লেখা চলছে', nameEn: 'Typewriter', kind: 'typewriter', sfx: 'tick' },
  { id: 'highlight', nameBn: 'গুরুত্বপূর্ণ শব্দ', nameEn: 'Keyword Highlight', kind: 'highlight', sfx: 'sweep' },
  { id: 'merge', nameBn: 'দুই দিক মিলন', nameEn: 'Two-Side Merge', kind: 'merge', sfx: 'pop' },
  { id: 'sticker', nameBn: 'স্টিকার পপ', nameEn: 'Sticker Pop', kind: 'sticker', sfx: 'pop' },
  { id: 'badge', nameBn: 'ব্যাজ ইনট্রো', nameEn: 'Badge Intro', kind: 'badge', sfx: 'bell' },
  { id: 'fade', nameBn: 'নরম ফেড', nameEn: 'Soft Fade', kind: 'fade', sfx: 'none' },
  { id: 'slide-up', nameBn: 'উপরে স্লাইড', nameEn: 'Slide Up', kind: 'slide', sfx: 'whoosh' },
];

/** Animation progress 0..1 for a title shown from startSec for durSec. */
export function motionProgress(timeSec: number, startSec: number, durSec = 3.2): number {
  if (durSec <= 0) return 1;
  return Math.min(1, Math.max(0, (timeSec - startSec) / durSec));
}

/** Parse one SRT/VTT timestamp ("00:01:02,500" / "01:02.500") to seconds. */
export function parseCaptionTime(raw: string): number | null {
  const m = /^(?:(\d+):)?([0-5]?\d):([0-5]?\d)[.,](\d{1,3})$/.exec(raw.trim());
  if (!m) return null;
  const ms = Number(m[4].padEnd(3, '0'));
  return round3(Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + ms / 1000);
}

/**
 * Import existing subtitles: auto-detects SRT and WebVTT, strips VTT
 * cue settings / NOTE blocks and inline tags (<b>, <c.class>, timestamps),
 * and returns cues in file order. Invalid blocks are skipped, never guessed.
 */
export function parseCaptionText(content: string): CaptionCue[] {
  const text = content.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const blocks = text.split(/\n{2,}/);
  const cues: CaptionCue[] = [];
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length || lines[0] === 'WEBVTT' || lines[0].startsWith('NOTE')) continue;
    const timingIdx = lines.findIndex((l) => l.includes('-->'));
    if (timingIdx < 0) continue;
    const [startRaw, endPart] = lines[timingIdx].split('-->');
    const start = parseCaptionTime(startRaw);
    const end = parseCaptionTime((endPart ?? '').trim().split(/\s+/)[0] ?? '');
    if (start === null || end === null || end <= start) continue;
    // Strip only known WebVTT markup (b/i/u/c/v/ruby/rt/lang + inline
    // timestamps); plain "< b >" text in an SRT must survive. Entities
    // are decoded after tag stripping so our own VTT export round-trips
    // ("a &lt; b &amp; c" imports back as "a < b & c").
    const cueText = lines.slice(timingIdx + 1).join(' ')
      .replace(/<\d{1,2}:\d{2}:\d{2}\.\d{3}>/g, '')
      .replace(/<\/?(?:b|i|u|c|v|ruby|rt|lang)(?:\.[^>\s]*)?(?:\s[^>]*)?>/gi, '')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ').trim();
    if (!cueText) continue;
    cues.push({ id: cues.length + 1, start, end, text: cueText });
  }
  return cues;
}

export interface CueRepairReport {
  cues: CaptionCue[];
  /** Cues whose timing changed (overlap trimmed, shifted, or extended). */
  changed: number;
  /** Empty/invalid cues dropped. */
  dropped: number;
}

/**
 * Make cue timings safe for export: sort by start, clamp to >= 0,
 * give every cue at least minDurationSec, and remove overlaps by
 * trimming the earlier cue's end (shifting it only if trimming would
 * make it shorter than the minimum). Text is never altered.
 */
export function repairCues(cues: CaptionCue[], minDurationSec = 0.8): CueRepairReport {
  const valid = cues.filter((c) => c.text.trim() && Number.isFinite(c.start) && Number.isFinite(c.end));
  const sorted = [...valid].sort((a, b) => a.start - b.start || a.end - b.end);
  const out: CaptionCue[] = [];
  let changed = 0;
  for (const cue of sorted) {
    let start = Math.max(0, cue.start);
    let end = Math.max(cue.end, start + minDurationSec);
    const prev = out[out.length - 1];
    if (prev && start < prev.end) {
      const trimmedEnd = round3(start);
      if (trimmedEnd - prev.start >= minDurationSec) {
        if (prev.end !== trimmedEnd) { prev.end = trimmedEnd; changed += 1; }
      } else {
        start = round3(prev.end);
        end = Math.max(end, start + minDurationSec);
      }
    }
    const fixed: CaptionCue = { id: out.length + 1, start: round3(start), end: round3(end), text: cue.text.trim() };
    if (fixed.start !== cue.start || fixed.end !== cue.end) changed += 1;
    out.push(fixed);
  }
  return { cues: out, changed, dropped: cues.length - valid.length };
}

/** Shift every cue by offsetSec (negative = earlier), clamped at 0. */
export function shiftCues(cues: CaptionCue[], offsetSec: number): CaptionCue[] {
  if (!Number.isFinite(offsetSec)) return cues.map((c) => ({ ...c }));
  return cues.map((c) => {
    const start = Math.max(0, round3(c.start + offsetSec));
    const end = Math.max(start + 0.1, round3(c.end + offsetSec));
    return { ...c, start, end };
  });
}
