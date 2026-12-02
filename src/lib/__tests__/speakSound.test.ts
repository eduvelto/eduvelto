// Eduvelto Speak — sound switch tests (2 Dec 2026, Duolingo-style
// sound batch).
//
// The switch is the only logic here: sound is ON by default, the
// learner's choice is stored in localStorage, and every helper
// must stay silent when the switch is off. Web Audio + speech
// synthesis themselves are not unit-tested (they need a browser);
// the toggle behaviour is.

import { describe, expect, it } from 'vitest';
import {
  SPEAK_SOUND_KEY,
  isSpeakSoundOn,
  setSpeakSoundOn,
} from '../speakSound';

function memoryStorage(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    _store: store,
  };
}

describe('speak sound switch', () => {
  it('is ON by default (no stored choice)', () => {
    expect(isSpeakSoundOn(memoryStorage())).toBe(true);
  });

  it('stays ON for any stored value except "off"', () => {
    expect(isSpeakSoundOn(memoryStorage({ [SPEAK_SOUND_KEY]: 'on' }))).toBe(true);
    expect(isSpeakSoundOn(memoryStorage({ [SPEAK_SOUND_KEY]: 'yes' }))).toBe(true);
  });

  it('is OFF when the learner switched it off', () => {
    expect(isSpeakSoundOn(memoryStorage({ [SPEAK_SOUND_KEY]: 'off' }))).toBe(false);
  });

  it('setSpeakSoundOn writes "on"/"off" and isSpeakSoundOn reads it back', () => {
    const storage = memoryStorage();
    setSpeakSoundOn(false, storage);
    expect(storage._store.get(SPEAK_SOUND_KEY)).toBe('off');
    expect(isSpeakSoundOn(storage)).toBe(false);
    setSpeakSoundOn(true, storage);
    expect(storage._store.get(SPEAK_SOUND_KEY)).toBe('on');
    expect(isSpeakSoundOn(storage)).toBe(true);
  });

  it('never throws when storage is missing', () => {
    expect(isSpeakSoundOn(null)).toBe(true);
    expect(() => setSpeakSoundOn(false, null)).not.toThrow();
  });
});
