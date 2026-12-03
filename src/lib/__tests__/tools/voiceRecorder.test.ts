// Voice recorder helpers — unit tests.
import { describe, it, expect } from 'vitest';
import { formatVoiceTime, pickAudioMimeType } from '../../tools/voiceRecorder';

describe('formatVoiceTime', () => {
  it('formats mm:ss', () => {
    expect(formatVoiceTime(0)).toBe('00:00');
    expect(formatVoiceTime(5)).toBe('00:05');
    expect(formatVoiceTime(65)).toBe('01:05');
    expect(formatVoiceTime(3599)).toBe('59:59');
  });

  it('formats h:mm:ss past an hour', () => {
    expect(formatVoiceTime(3600)).toBe('1:00:00');
    expect(formatVoiceTime(3661)).toBe('1:01:01');
  });
});

describe('pickAudioMimeType', () => {
  it('picks the first supported type', () => {
    expect(pickAudioMimeType((mt) => mt === 'audio/webm')).toBe('audio/webm');
    expect(pickAudioMimeType(() => false)).toBe('');
    expect(pickAudioMimeType(() => true)).toBe('audio/webm;codecs=opus');
  });

  it('treats a throwing support check as unsupported', () => {
    expect(
      pickAudioMimeType((mt) => {
        if (mt === 'audio/webm;codecs=opus') throw new Error('nope');
        return mt === 'audio/mp4';
      }),
    ).toBe('audio/mp4');
  });
});
