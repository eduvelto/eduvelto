import { describe, it, expect } from 'vitest';
import {
  normalizeTypingName,
  typingCpm,
  typingResultCode,
  typingShareText,
  TYPING_TOOL_URL,
} from './typingCertificate';

const base = { name: 'Ayesha Rahman', wpm: 42.5, cpm: 213, accuracy: 96.4, dateIso: '2026-12-17' };

describe('typingResultCode', () => {
  it('is deterministic for the same data', () => {
    expect(typingResultCode(base)).toBe(typingResultCode({ ...base }));
    expect(typingResultCode(base)).toMatch(/^EDU-TYPE-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  });

  it('changes when name, WPM, accuracy or date changes', () => {
    const code = typingResultCode(base);
    expect(typingResultCode({ ...base, name: 'Karim Uddin' })).not.toBe(code);
    expect(typingResultCode({ ...base, wpm: 43.5 })).not.toBe(code);
    expect(typingResultCode({ ...base, accuracy: 95.4 })).not.toBe(code);
    expect(typingResultCode({ ...base, dateIso: '2026-12-18' })).not.toBe(code);
  });

  it('ignores name case/extra spaces and uses the default name when blank', () => {
    expect(typingResultCode({ ...base, name: '  ayesha   rahman ' })).toBe(typingResultCode(base));
    expect(normalizeTypingName('   ')).toBe('Eduvelto Learner');
    expect(typingResultCode({ ...base, name: '' })).toBe(
      typingResultCode({ ...base, name: 'Eduvelto Learner' }),
    );
  });

  it('stays stable for Bangla names and non-finite numbers', () => {
    const bn = { ...base, name: 'আয়েশা রহমান' };
    expect(typingResultCode(bn)).toBe(typingResultCode({ ...bn }));
    expect(typingResultCode({ ...base, wpm: Number.NaN })).toMatch(/^EDU-TYPE-/);
  });
});

describe('typingCpm', () => {
  it('computes correct chars per minute', () => {
    expect(typingCpm(250, 120)).toBe(125);
    expect(typingCpm(100, 60)).toBe(100);
    expect(typingCpm(0, 60)).toBe(0);
    expect(typingCpm(Number.NaN, 60)).toBe(0);
  });
});

describe('typingShareText', () => {
  it('includes name, WPM, CPM, accuracy, date, code and tool URL (en + bn)', () => {
    for (const lang of ['en', 'bn'] as const) {
      const text = typingShareText(base, lang);
      expect(text).toContain('Ayesha Rahman');
      expect(text).toContain('42.5');
      expect(text).toContain('213');
      expect(text).toContain('96.4%');
      expect(text).toContain('2026-12-17');
      expect(text).toContain(typingResultCode(base));
      expect(text).toContain(TYPING_TOOL_URL);
    }
  });

  it('omits CPM cleanly when unavailable and never claims verification', () => {
    const text = typingShareText({ ...base, cpm: null }, 'en');
    expect(text).not.toContain('CPM');
    expect(text.toLowerCase()).not.toContain('verif');
  });
});
