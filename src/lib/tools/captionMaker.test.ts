import { describe, expect, it } from 'vitest';
import {
  CAPTION_STYLES, activeCue, activeWordIndex, appendRecognizedCues, assignTimings,
  detectSilences, formatSrtTime, mixToMono, parseCaptionText, parseCaptionTime,
  repairCues, shiftCues, silenceSavings, splitTranscript,
  toAss, toSrt, toVtt, validateCues, wordTimings, wrapCaptionWords,
} from './captionMaker';

describe('captionMaker', () => {
  it('splits Bangla/English transcript into short cues', () => {
    const cues = splitTranscript('আসসালামু আলাইকুম। আজ আমরা Eduvelto Caption Maker দেখব, এটি বাংলা ও English দুটোতেই কাজ করে।');
    expect(cues.length).toBeGreaterThan(1);
    for (const c of cues) expect(c.split(' ').length).toBeLessThanOrEqual(7);
    expect(splitTranscript('   ')).toEqual([]);
  });

  it('assigns weighted timings within duration', () => {
    const cues = assignTimings(['ছোট', 'এটি অনেক লম্বা একটি বাক্য এখানে'], 10);
    expect(cues[0].start).toBe(0);
    expect(cues[1].end).toBeCloseTo(10, 1);
    expect(cues[1].end - cues[1].start).toBeGreaterThan(cues[0].end - cues[0].start);
  });

  it('word timings cover the cue and karaoke index advances', () => {
    const cue = { id: 1, start: 2, end: 6, text: 'আমি ঢাকা যাব আজ' };
    const words = wordTimings(cue);
    expect(words).toHaveLength(4);
    expect(words[0].start).toBe(2);
    expect(words[3].end).toBeCloseTo(6, 2);
    expect(activeWordIndex(cue, 2.1)).toBe(0);
    expect(activeWordIndex(cue, 5.9)).toBe(3);
    expect(activeCue([cue], 3)?.id).toBe(1);
    expect(activeCue([cue], 7)).toBeNull();
  });

  it('exports SRT/VTT/ASS with correct time formats', () => {
    const cues = [{ id: 1, start: 1.5, end: 3.25, text: 'হ্যালো বিশ্ব' }];
    expect(formatSrtTime(3661.5)).toBe('01:01:01,500');
    expect(toSrt(cues)).toContain('00:00:01,500 --> 00:00:03,250');
    expect(toVtt(cues)).toContain('WEBVTT');
    expect(toVtt(cues)).toContain('00:00:01.500 --> 00:00:03.250');
    const ass = toAss(cues, CAPTION_STYLES[0]);
    expect(ass).toContain('[V4+ Styles]');
    expect(ass).toContain('Dialogue: 0,0:00:01.50,0:00:03.25');
    expect(ass).toContain('হ্যালো বিশ্ব');
  });

  it('detects silence for auto-cut and computes savings', () => {
    const sr = 8000;
    const samples = new Float32Array(sr * 4);
    for (let i = 0; i < sr; i++) samples[i] = 0.5; // 1s speech
    // 1s silence
    for (let i = sr * 2; i < sr * 3; i++) samples[i] = 0.5; // 1s speech
    // 1s silence
    const segs = detectSilences(samples, sr, { minSilenceSec: 0.6 });
    expect(segs.length).toBe(2);
    expect(segs[0].start).toBeCloseTo(1, 1);
    expect(silenceSavings(segs)).toBeGreaterThan(1.5);
    expect(detectSilences(new Float32Array(0), sr)).toEqual([]);
  });

  it('keeps decimals, abbreviations and pasted line breaks intact', () => {
    expect(splitTranscript('দাম 3.5 টাকা। Dr. Rahman এলেন।')).toEqual(['দাম 3.5 টাকা।', 'Dr. Rahman এলেন।']);
    expect(splitTranscript('প্রথম লাইন\nদ্বিতীয় লাইন')).toEqual(['প্রথম লাইন', 'দ্বিতীয় লাইন']);
    const clause = splitTranscript('এক দুই তিন চার, পাঁচ ছয় সাত আট নয় দশ');
    expect(clause[0]).toBe('এক দুই তিন চার,');
  });

  it('rejects non-finite timing inputs instead of emitting NaN cues', () => {
    expect(assignTimings(['a'], Number.NaN)).toEqual([]);
    expect(assignTimings(['a'], Number.POSITIVE_INFINITY)).toEqual([]);
    expect(formatSrtTime(Number.NaN)).toBe('00:00:00,000');
    expect(activeWordIndex({ id: 1, start: 0, end: 1, text: '  ' }, 0.5)).toBe(-1);
  });

  it('recognised cues never overlap or pile up at one instant', () => {
    const prev = [{ id: 5, start: 8, end: 10, text: 'আগের লাইন' }];
    // Paused video / mic-only: recogniser reports endTime 0 repeatedly.
    const once = appendRecognizedCues(prev, ['নতুন লাইন'], 0);
    const twice = appendRecognizedCues(once, ['আরেক লাইন'], 0);
    expect(once[1].start).toBeGreaterThanOrEqual(10);
    expect(twice[2].start).toBeGreaterThanOrEqual(once[1].end);
    expect(twice[2].id).toBe(7);
    // Normal case: cues end near the reported time, after previous end.
    const normal = appendRecognizedCues(prev, ['ঠিক আছে'], 13);
    expect(normal[1].end).toBeCloseTo(13, 1);
    expect(normal[1].start).toBeGreaterThanOrEqual(10);
  });

  it('validates cues for export quality', () => {
    const issues = validateCues([
      { id: 1, start: 0, end: 0.4, text: 'খুব দ্রুত লাইন এখানে' },
      { id: 2, start: 0.3, end: 3, text: 'ওভারল্যাপ' },
      { id: 3, start: 5, end: 4, text: 'ভুল সময়' },
      { id: 4, start: 6, end: 20, text: 'ভিডিওর বাইরে' },
      { id: 5, start: 7, end: 9, text: '   ' },
    ], 12);
    const kinds = issues.map((i) => `${i.cueId}:${i.kind}`);
    expect(kinds).toContain('1:too-short');
    expect(kinds).toContain('1:overlap');
    expect(kinds).toContain('3:invalid-range');
    expect(kinds).toContain('4:beyond-duration');
    expect(kinds).toContain('5:empty');
    expect(validateCues([{ id: 1, start: 0, end: 3, text: 'ঠিক লাইন' }], 12)).toEqual([]);
  });

  it('export text cannot break SRT/VTT/ASS structure', () => {
    const cues = [{ id: 1, start: 0, end: 2, text: 'a --> b\n\n{\\an8}c <tag> & more' }];
    const srt = toSrt(cues);
    expect(srt.match(/-->/g)).toHaveLength(1);
    expect(srt).not.toContain('\n\n\n');
    const vtt = toVtt(cues);
    expect(vtt).toContain('&lt;tag&gt; &amp; more');
    const ass = toAss(cues, CAPTION_STYLES[0]);
    expect(ass).not.toContain('{');
    expect(ass).not.toContain('\\an8');
  });

  it('ASS export uses the style background, transparent style uses outline', () => {
    const cue = [{ id: 1, start: 0, end: 2, text: 'হ্যালো' }];
    const cream = CAPTION_STYLES.find((s) => s.id === 'cream-card')!;
    const creamAss = toAss(cue, cream);
    // Cream rgba(244,241,233,0.94) -> BGR E9F1F4, not a black box.
    expect(creamAss).toContain('E9F1F4');
    expect(creamAss).toContain(',3,2,0,2,');
    const minimal = CAPTION_STYLES.find((s) => s.id === 'minimal')!;
    expect(toAss(cue, minimal)).toContain(',1,2,0,2,');
  });

  it('one loud click does not make quiet speech read as silence', () => {
    const sr = 8000;
    const samples = new Float32Array(sr * 3);
    for (let i = 0; i < sr; i++) samples[i] = 0.01; // quiet speech
    samples[10] = 1; // single click
    // 1s silence, then quiet speech again
    for (let i = sr * 2; i < sr * 3; i++) samples[i] = 0.01;
    const segs = detectSilences(samples, sr, { minSilenceSec: 0.6 });
    expect(segs).toHaveLength(1);
    expect(segs[0].start).toBeCloseTo(1, 1);
  });

  it('mixes stereo to mono and wraps burn-in lines to width', () => {
    const mono = mixToMono([new Float32Array([0, 0]), new Float32Array([1, -1])]);
    expect([...mono]).toEqual([0.5, -0.5]);
    const measure = (s: string) => s.length * 10;
    const lines = wrapCaptionWords(['aaaa', 'bbbb', 'cccc', 'dddd'], measure, 95);
    expect(lines.length).toBe(2);
    for (const line of lines) expect(measure(line.join(' '))).toBeLessThanOrEqual(95);
  });

  it('overlapping active cue resolves to the latest start', () => {
    const cues = [
      { id: 1, start: 0, end: 10, text: 'লম্বা' },
      { id: 2, start: 4, end: 6, text: 'ভেতরে' },
    ];
    expect(activeCue(cues, 5)?.id).toBe(2);
    expect(activeCue([...cues].reverse(), 5)?.id).toBe(2);
  });
});

import {
  CAPTION_LANGUAGES, CAPTION_STYLES as ALL_STYLES, MOTION_PRESETS, cuesFromChunks,
  keepSegments, remapCuesAfterCut, remapTimeAfterCut, replaceWordInCue,
} from './captionMaker';

describe('caption all-features', () => {
  it('has 4 languages + auto, many styles, motion presets', () => {
    expect(CAPTION_LANGUAGES.map((l) => l.id)).toEqual(['bn', 'en', 'ar', 'hi', 'auto']);
    expect(ALL_STYLES.length).toBeGreaterThanOrEqual(24);
    expect(new Set(ALL_STYLES.map((s) => s.id)).size).toBe(ALL_STYLES.length);
    expect(MOTION_PRESETS.length).toBe(12);
  });
  it('cuesFromChunks splits and times', () => {
    const cues = cuesFromChunks([
      { text: 'আসসালামু আলাইকুম সবাইকে স্বাগতম আজকের পাঠে আমরা শিখব', timestamp: [0, 4] },
      { text: 'Hello everyone welcome', timestamp: [4, null] },
    ], 7);
    expect(cues.length).toBeGreaterThanOrEqual(2);
    expect(cues[0].start).toBe(0);
    expect(cues[cues.length - 1].end).toBeLessThanOrEqual(7.001);
    expect(cues.every((c) => c.end > c.start)).toBe(true);
  });
  it('replaceWordInCue fixes and deletes', () => {
    const cue = { id: 1, start: 0, end: 2, text: 'আমি স্কুলে যাই' };
    expect(replaceWordInCue(cue, 1, 'মাদ্রাসায়').text).toBe('আমি মাদ্রাসায় যাই');
    expect(replaceWordInCue(cue, 1, '').text).toBe('আমি যাই');
    expect(replaceWordInCue(cue, 9, 'x')).toBe(cue);
  });
  it('keepSegments + remap after auto cut', () => {
    const keep = keepSegments([{ start: 2, end: 4 }], 10, 0);
    expect(keep).toEqual([{ start: 0, end: 2 }, { start: 4, end: 10 }]);
    expect(remapTimeAfterCut(5, keep)).toBe(3);
    expect(remapTimeAfterCut(1, keep)).toBe(1);
    const cues = remapCuesAfterCut([{ id: 1, start: 4.5, end: 6, text: 'hi' }], keep);
    expect(cues[0]).toMatchObject({ start: 2.5, end: 4 });
  });

  it('imports SRT and VTT, stripping tags/settings/NOTE blocks', () => {
    const srt = '1\n00:00:01,000 --> 00:00:03,500\nআসসালামু আলাইকুম\n\n2\n00:00:04,000 --> 00:00:06,000\n<b>Hello</b> world\n';
    expect(parseCaptionText(srt)).toEqual([
      { id: 1, start: 1, end: 3.5, text: 'আসসালামু আলাইকুম' },
      { id: 2, start: 4, end: 6, text: 'Hello world' },
    ]);
    const vtt = 'WEBVTT\n\nNOTE skip me\n\n00:01.000 --> 00:03.000 align:start\n<c.gold>Hi</c> there\n';
    expect(parseCaptionText(vtt)).toEqual([{ id: 1, start: 1, end: 3, text: 'Hi there' }]);
    expect(parseCaptionText('not captions')).toEqual([]);
    expect(parseCaptionTime('01:02,5')).toBe(62.5);
    expect(parseCaptionTime('99:99.000')).toBeNull();
  });

  it('round-trips export -> import', () => {
    const cues = assignTimings(['প্রথম লাইন', 'Second line here'], 8);
    expect(parseCaptionText(toSrt(cues)).map((c) => c.text)).toEqual(cues.map((c) => c.text));
    expect(parseCaptionText(toVtt(cues))).toHaveLength(2);
  });

  it('repairs overlaps/short cues and shifts safely', () => {
    const report = repairCues([
      { id: 9, start: 2, end: 2.2, text: 'short' },
      { id: 8, start: 0, end: 5, text: 'long overlap' },
      { id: 7, start: -1, end: 0, text: '' },
    ]);
    expect(report.dropped).toBe(1);
    expect(report.cues).toHaveLength(2);
    expect(report.cues[0].end).toBeLessThanOrEqual(report.cues[1].start);
    for (const c of report.cues) expect(c.end - c.start).toBeGreaterThanOrEqual(0.799);
    expect(shiftCues([{ id: 1, start: 0.2, end: 1, text: 'x' }], -0.5)[0].start).toBe(0);
    expect(shiftCues([{ id: 1, start: 0.2, end: 1, text: 'x' }], 0.5)[0]).toMatchObject({ start: 0.7, end: 1.5 });
  });
});

describe('assignTimings tiny duration', () => {
  it('never exceeds a tiny duration', () => {
    const cues = assignTimings(['এক', 'দুই', 'তিন', 'চার', 'পাঁচ'], 0.05);
    for (const c of cues) { expect(c.end).toBeLessThanOrEqual(0.051); expect(c.end).toBeGreaterThan(c.start); }
  });
});

describe('spoken-caption lane 22 Dec 2026 regressions', () => {
  it('does not split domains or Bangla-digit decimals as sentences', () => {
    expect(splitTranscript('Visit eduvelto.com today please')).toEqual(['Visit eduvelto.com today please']);
    expect(splitTranscript('go to www.eduvelto.com now. Done')).toEqual(['go to www.eduvelto.com now.', 'Done']);
    expect(splitTranscript('দাম ১.৫ টাকা মাত্র')).toEqual(['দাম ১.৫ টাকা মাত্র']);
  });

  it('VTT export -> import round-trips angle brackets and ampersands', () => {
    const cues = [{ id: 1, start: 0, end: 2, text: 'a < b & c > d' }];
    expect(parseCaptionText(toVtt(cues))[0].text).toBe('a < b & c > d');
    // Plain SRT angle text is not markup and must survive import.
    const srt = '1\n00:00:01,000 --> 00:00:03,000\na < b > c\n';
    expect(parseCaptionText(srt)[0].text).toBe('a < b > c');
    // Real VTT markup is still stripped.
    const vtt = 'WEBVTT\n\n00:01.000 --> 00:03.000\n<v Speaker><b>Hi</b></v> <00:00:02.000>there\n';
    expect(parseCaptionText(vtt)[0].text).toBe('Hi there');
  });

  it('cuesFromChunks survives NaN timestamps and never overlaps', () => {
    const nan = cuesFromChunks([{ text: 'hello world', timestamp: [0, Number.NaN] }], 10);
    expect(nan).toHaveLength(1);
    expect(Number.isFinite(nan[0].end)).toBe(true);
    const overlap = cuesFromChunks([
      { text: 'one two', timestamp: [0, 5] },
      { text: 'three four', timestamp: [3, 6] },
    ], 10);
    expect(overlap[1].start).toBeGreaterThanOrEqual(overlap[0].end);
    expect(overlap.every((c) => c.end > c.start)).toBe(true);
  });

  it('shiftCues with a non-finite offset is a no-op, not NaN corruption', () => {
    const cues = [{ id: 1, start: 1, end: 2, text: 'x' }];
    expect(shiftCues(cues, Number.NaN)).toEqual(cues);
    expect(shiftCues(cues, Number.POSITIVE_INFINITY)).toEqual(cues);
  });
});

import { captionTextNeedsOutline } from './captionMaker';

describe('caption contrast (Lane 7 QA, 24 Dec 2026)', () => {
  it('light text needs an outline over translucent backgrounds, dark card text does not', () => {
    expect(captionTextNeedsOutline('#ffffff')).toBe(true);
    expect(captionTextNeedsOutline('#fff7e0')).toBe(true);
    expect(captionTextNeedsOutline('#0a3d2c')).toBe(false);
    expect(captionTextNeedsOutline('#111111')).toBe(false);
    expect(captionTextNeedsOutline('not-a-colour')).toBe(true);
  });

  it('light-card karaoke highlights meet AA on their own card', () => {
    const lum = (hex: string) => {
      const n = parseInt(hex.slice(1), 16);
      const f = (c: number) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
    };
    const ratio = (a: string, b: string) => {
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    for (const id of ['cream-card', 'yellow-black', 'teal-card', 'mint']) {
      const style = CAPTION_STYLES.find((s) => s.id === id)!;
      const bg = style.bg.match(/rgba\((\d+),(\d+),(\d+),/)!;
      const bgHex = '#' + [bg[1], bg[2], bg[3]].map((v) => Number(v).toString(16).padStart(2, '0')).join('');
      expect(ratio(style.highlight, bgHex), id).toBeGreaterThanOrEqual(4.5);
      expect(ratio(style.color, bgHex), id).toBeGreaterThanOrEqual(4.5);
    }
  });
});
