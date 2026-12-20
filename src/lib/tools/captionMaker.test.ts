import { describe, expect, it } from 'vitest';
import {
  CAPTION_STYLES, activeCue, activeWordIndex, assignTimings, detectSilences,
  formatSrtTime, silenceSavings, splitTranscript, toAss, toSrt, toVtt, wordTimings,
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
});

import { cuesFromChunks } from './captionMaker';

describe('cuesFromChunks', () => {
  it('maps timestamped chunks to cues and splits long chunks', () => {
    const cues = cuesFromChunks([
      { text: 'আসসালামু আলাইকুম সবাইকে স্বাগতম আজকের ভিডিওতে আমরা শিখব', timestamp: [0, 4] },
      { text: 'Hello everyone', timestamp: [4, null] },
    ], 6);
    expect(cues.length).toBeGreaterThan(2);
    expect(cues[0].start).toBe(0);
    expect(cues[cues.length - 1].end).toBeCloseTo(6, 1);
    expect(cues.every((c, i) => c.id === i + 1 && c.end > c.start)).toBe(true);
  });
  it('drops empty chunks', () => {
    expect(cuesFromChunks([{ text: '  ', timestamp: [0, 1] }], 2)).toEqual([]);
  });
});
