// Eduvelto Speak — Listen button voice picker tests (2 Dec 2026).
//
// Guards the Duolingo-parity rule: the Listen button must pick an
// explicit English voice (en-US first, any en-* next) and report
// "none" when the device has no English voice, so the button never
// taps into silent speech.

import { describe, expect, it } from 'vitest';
import { pickEnglishVoice } from '../../components/english/ListenButton';

function fakeVoice(lang: string): SpeechSynthesisVoice {
  return { lang } as SpeechSynthesisVoice;
}

describe('pickEnglishVoice', () => {
  it('prefers en-US over other English voices', () => {
    const voices = [fakeVoice('en-GB'), fakeVoice('en-US'), fakeVoice('bn-BD')];
    expect(pickEnglishVoice(voices)?.lang).toBe('en-US');
  });

  it('falls back to any en-* voice when there is no en-US voice', () => {
    const voices = [fakeVoice('bn-BD'), fakeVoice('en-GB')];
    expect(pickEnglishVoice(voices)?.lang).toBe('en-GB');
  });

  it('returns null when the device has no English voice', () => {
    expect(pickEnglishVoice([fakeVoice('bn-BD'), fakeVoice('hi-IN')])).toBeNull();
    expect(pickEnglishVoice([])).toBeNull();
  });

  it('matches language tags case-insensitively', () => {
    expect(pickEnglishVoice([fakeVoice('EN-us')])?.lang).toBe('EN-us');
  });
});
