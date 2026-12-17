// Depth batch 24 slice A — regression tests for the 8 oldest
// handwritten tools: code minifier, daily hadith, GK flashcard,
// screen resolution, sehri/iftar, vocabulary trainer, YouTube
// thumbnail, AI grammar checker.
import { describe, it, expect } from 'vitest';
import { minifyCode, beautifyCode } from '../../tools/codeFormatter';
import { HADITHS, hadithForDate, hadithIndexForDate } from '../../tools/hadiths';
import { dayOfYear } from '../../tools/quranVerses';
import { GK_DECK, shuffleDeck } from '../../tools/gkFlashcards';
import { VOCAB_DECK } from '../../tools/vocabularyTrainer';
import { isCommonResolution, physicalSize, type ScreenInfo } from '../../tools/screenResolution';
import { fastingMinutes, type SehriIftarResult } from '../../tools/sehriIftar';
import { extractYouTubeId, thumbnailUrls } from '../../tools/youtubeThumbnail';
import { AI_GRAMMAR_MAX_CHARS, chunkTextForAi, grammarPrompt } from '../../tools/aiTools';

describe('codeFormatter string/comment safety', () => {
  it('minify does not join tokens around a block comment', () => {
    expect(minifyCode('let/*c*/x = 1;', 'javascript')).toBe('let x = 1;');
    expect(minifyCode('.a/**/.b { color: red; }', 'css')).toBe('.a .b{color:red}');
  });

  it('minify keeps string contents byte-for-byte', () => {
    expect(minifyCode('const s = "a : b  c";', 'javascript')).toContain('"a : b  c"');
    expect(minifyCode('a { content: "x ; y"; font-family: "My  Font"; }', 'css')).toContain(
      'content:"x ; y"',
    );
    expect(minifyCode('const s = `line1\n  line2`;', 'javascript')).toContain('`line1\n  line2`');
  });

  it('beautify does not split strings or comments at ; { }', () => {
    const out = beautifyCode('const s = "a;b{c}"; f(); // } note', 'javascript');
    expect(out).toContain('"a;b{c}"');
    expect(out).toContain('// } note');
  });

  it('beautify puts the closing brace on its own line', () => {
    expect(beautifyCode('a { color: red; }', 'css')).toBe('a{\n  color: red;\n}');
  });

  it('beautify CSS keeps data-URI url(...) intact', () => {
    const out = beautifyCode('a { background: url(data:image/png;base64,iVBOR==); }', 'css');
    expect(out).toContain('url(data:image/png;base64,iVBOR==)');
  });

  it('minify HTML keeps inline spacing, <pre> and attribute values', () => {
    const out = minifyCode(
      '<b>a</b> <b>b</b><pre>  x\n  y</pre><p title="a  b">Hello , world ;}</p>',
      'html',
    );
    expect(out).toContain('<b>a</b> <b>b</b>');
    expect(out).toContain('<pre>  x\n  y</pre>');
    expect(out).toContain('title="a  b"');
    expect(out).toContain('Hello , world ;}');
  });

  it('beautify HTML: doctype/comments/void elements open no depth', () => {
    const out = beautifyCode(
      '<!DOCTYPE html><html><body><p>hi</p><col><wbr><!-- x --></body></html>',
      'html',
    );
    expect(out).toBe(
      '<!DOCTYPE html>\n<html>\n  <body>\n    <p>hi</p>\n    <col>\n    <wbr>\n    <!-- x -->\n  </body>\n</html>',
    );
  });
});

describe('daily hadith date handling', () => {
  it('dayOfYear is correct after a DST spring-forward', () => {
    const prev = process.env.TZ;
    process.env.TZ = 'America/New_York';
    try {
      // 1 Jul 2026 is day 182; local-elapsed/86400000 gave 181.
      expect(dayOfYear(new Date(2026, 6, 1))).toBe(182);
      expect(dayOfYear(new Date(2026, 0, 1))).toBe(1);
      expect(dayOfYear(new Date(2024, 11, 31))).toBe(366);
    } finally {
      process.env.TZ = prev;
    }
  });

  it('invalid date does not produce an undefined hadith', () => {
    expect(HADITHS).toContain(hadithForDate(new Date('not a date')));
    expect(hadithIndexForDate(new Date(2026, 10, 27))).toBeGreaterThanOrEqual(0);
    expect(hadithIndexForDate(new Date(2026, 10, 27))).toBeLessThan(HADITHS.length);
  });
});

describe('flashcard shuffle + deck facts', () => {
  it('negative/NaN/Infinity seeds never corrupt the deck', () => {
    for (const seed of [-1, -99999, NaN, Infinity, 0]) {
      const out = shuffleDeck(GK_DECK, seed);
      expect(out).toHaveLength(GK_DECK.length);
      expect(out.every((c) => c && typeof c.front === 'string')).toBe(true);
      expect(out.map((c) => c.front).sort()).toEqual(GK_DECK.map((c) => c.front).sort());
    }
  });

  it('Sri Lanka card names the legislative capital, Sahara is the hot desert', () => {
    const lk = GK_DECK.find((c) => c.front.includes('Sri Lanka'));
    expect(lk?.back).toContain('Sri Jayawardenepura Kotte');
    const desert = GK_DECK.find((c) => c.back.includes('Sahara'));
    expect(desert?.front).toContain('উষ্ণ');
    expect(desert?.front).toContain('hot desert');
  });

  it('vocabulary example sentences are grammatical', () => {
    const rapid = VOCAB_DECK.find((c) => c.word === 'Rapid');
    expect(rapid?.exampleEn).toContain('rapidly');
  });
});

describe('screen resolution', () => {
  const info: ScreenInfo = {
    width: 390, height: 844, availWidth: 390, availHeight: 844,
    colorDepth: 24, pixelDepth: 24, devicePixelRatio: 3, orientation: 'portrait-primary',
  };

  it('physical size is CSS pixels × ratio', () => {
    expect(physicalSize(info)).toEqual({ width: 1170, height: 2532 });
    expect(physicalSize({ ...info, width: 1920, height: 1080, devicePixelRatio: 2 })).toEqual({
      width: 3840, height: 2160,
    });
  });

  it('a rotated common screen is still common', () => {
    expect(isCommonResolution({ ...info, width: 844, height: 390 })).toBe(true);
    expect(isCommonResolution({ ...info, width: 1234, height: 567 })).toBe(false);
  });
});

describe('sehri/iftar fasting duration', () => {
  const base: SehriIftarResult = {
    sehri: '05:01', iftar: '17:11', fajr: '05:01', sunrise: null, maghrib: '17:11', isha: null,
  };

  it('normal day', () => {
    expect(fastingMinutes(base)).toBe(730);
  });

  it('Iftar after midnight wraps instead of going negative', () => {
    expect(fastingMinutes({ ...base, sehri: '02:30', iftar: '00:10' })).toBe(21 * 60 + 40);
  });

  it('malformed or equal times are null, never NaN/negative', () => {
    expect(fastingMinutes({ ...base, sehri: '25:70' })).toBeNull();
    expect(fastingMinutes({ ...base, iftar: '99:99' })).toBeNull();
    expect(fastingMinutes({ ...base, sehri: 'abc' })).toBeNull();
    expect(fastingMinutes({ ...base, iftar: base.sehri })).toBeNull();
    expect(fastingMinutes({ ...base, sehri: null })).toBeNull();
  });
});

describe('youtube thumbnail ID extraction', () => {
  it('rejects look-alike hosts', () => {
    expect(extractYouTubeId('https://notyoutube.com/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(extractYouTubeId('https://evil.com/youtube.com/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(extractYouTubeId('https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ')).toBeNull();
  });

  it('rejects over-long IDs instead of truncating to another video', () => {
    expect(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQZ')).toBeNull();
    expect(extractYouTubeId('https://youtu.be/dQw4w9WgXcQextra')).toBeNull();
    expect(extractYouTubeId('https://www.youtube.com/watch?av=dQw4w9WgXcQ')).toBeNull();
  });

  it('accepts the real link shapes', () => {
    expect(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://m.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('music.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://www.youtube.com/live/dQw4w9WgXcQ?si=x')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('//youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('thumbnailUrls refuses a non-ID instead of building a bogus URL', () => {
    expect(() => thumbnailUrls('../../etc')).toThrow(RangeError);
    expect(thumbnailUrls('dQw4w9WgXcQ').maxres).toContain('/dQw4w9WgXcQ/maxresdefault.jpg');
  });
});

describe('AI grammar checker limits', () => {
  it('prompt + max text stays inside the 2000-char message cap', () => {
    const prompt = grammarPrompt('x'.repeat(AI_GRAMMAR_MAX_CHARS), 'paraphrase', 'Indonesian');
    expect(prompt.length).toBeLessThanOrEqual(2000);
  });

  it('chunkTextForAi survives a non-positive cap', () => {
    expect(chunkTextForAi('hello world', 0)).toEqual(['hello world']);
    expect(chunkTextForAi('hello world', NaN)).toEqual(['hello world']);
    expect(chunkTextForAi('a'.repeat(3000), -5).join('')).toBe('a'.repeat(3000));
  });
});
