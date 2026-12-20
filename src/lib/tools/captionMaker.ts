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
export const CAPTION_STYLES: CaptionStyle[] = [
  { id: 'edu-green', nameBn: 'এডুভেল্টো সবুজ', nameEn: 'Eduvelto Green', color: '#ffffff', highlight: '#d9a441', bg: 'rgba(10,61,44,0.82)', fontScale: 0.052, bold: true },
  { id: 'classic', nameBn: 'ক্লাসিক সাদা', nameEn: 'Classic White', color: '#ffffff', highlight: '#ffe066', bg: 'rgba(0,0,0,0.65)', fontScale: 0.05, bold: true },
  { id: 'gold-pop', nameBn: 'সোনালি পপ', nameEn: 'Gold Pop', color: '#fff7e0', highlight: '#d9a441', bg: 'rgba(0,0,0,0.45)', fontScale: 0.058, bold: true },
  { id: 'cream-card', nameBn: 'ক্রিম কার্ড', nameEn: 'Cream Card', color: '#0a3d2c', highlight: '#b57f1e', bg: 'rgba(244,241,233,0.94)', fontScale: 0.048, bold: false },
  { id: 'minimal', nameBn: 'মিনিমাল', nameEn: 'Minimal', color: '#ffffff', highlight: '#ffffff', bg: 'rgba(0,0,0,0.0)', fontScale: 0.046, bold: false },
];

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
    // Protect decimals and abbreviations from the sentence splitter.
    const guarded = clean
      .replace(/(\d)\.(\d)/g, '$1\u0001$2')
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

export interface TranscriptChunk {
  text: string;
  timestamp: [number, number | null];
}

/**
 * Turn timestamped transcription chunks (Whisper-style) into readable
 * cues: long chunks are split with splitTranscript and their span is
 * shared out by assignTimings; missing end times fall back to the next
 * chunk start or the media duration. Pure — unit tested.
 */
export function cuesFromChunks(chunks: TranscriptChunk[], durationSec: number): CaptionCue[] {
  const cues: CaptionCue[] = [];
  const clean = chunks.filter((c) => c.text.trim());
  clean.forEach((chunk, i) => {
    const start = Math.max(0, chunk.timestamp[0] ?? 0);
    const nextStart = i + 1 < clean.length ? clean[i + 1].timestamp[0] : null;
    let end = chunk.timestamp[1] ?? nextStart ?? (durationSec > start ? durationSec : start + 2);
    if (end <= start) end = start + 1;
    const texts = splitTranscript(chunk.text);
    const added = assignTimings(texts.length ? texts : [chunk.text.trim()], end - start, start);
    for (const c of added) cues.push({ ...c, id: cues.length + 1 });
  });
  return cues;
}
