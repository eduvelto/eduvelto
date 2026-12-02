// YouTube / TikTok Hook & Title Generator — unit tests.
// Every expected value below is hand-computed; see the comments.
import { describe, it, expect } from 'vitest';
import {
  estimateTitleScore,
  generateHooks,
} from '../../tools/hookTitle';

describe('generateHooks — counts', () => {
  it('returns 144 variants with no style filter (6 styles x 24)', () => {
    // 6 styles x 6 titles x 2 hooks x 2 languages = 144.
    const variants = generateHooks({ topic: 'English', tone: 'friendly', platform: 'youtube' });
    expect(variants).toHaveLength(144);
    expect(variants.filter((v) => v.language === 'en')).toHaveLength(72);
    expect(variants.filter((v) => v.language === 'bn')).toHaveLength(72);
  });

  it('returns exactly 24 variants for one style (6 titles x 2 hooks x 2 languages)', () => {
    // 6 titles x 2 hooks x 2 languages = 24.
    const variants = generateHooks({ topic: 'English', tone: 'friendly', platform: 'youtube', style: 'curiosity' });
    expect(variants).toHaveLength(24);
    expect(variants.every((v) => v.style === 'curiosity')).toBe(true);
    expect(variants.filter((v) => v.language === 'en')).toHaveLength(12);
    expect(variants.filter((v) => v.language === 'bn')).toHaveLength(12);
  });

  it('every variant has a title, a hook line and a score in 0-100', () => {
    const variants = generateHooks({ topic: 'English', tone: 'bold', platform: 'tiktok', style: 'list' });
    for (const v of variants) {
      expect(v.title.length).toBeGreaterThan(0);
      expect(v.hook.length).toBeGreaterThan(0);
      expect(v.score).toBeGreaterThanOrEqual(0);
      expect(v.score).toBeLessThanOrEqual(100);
      // Every hook template carries the topic.
      expect(v.hook).toContain('English');
    }
  });
});

describe('generateHooks — scoring (hand-computed)', () => {
  it('curiosity title scores 83: 55 + 15 length + 5 you + 8 curiosity word', () => {
    // "The English secret nobody tells you" is 35 chars (30-60 sweet spot: +15).
    // Contains "you" (+5) and curiosity words "secret"/"nobody" (+8, once).
    // Tone friendly has no affinity with curiosity style (+0). 55+15+5+8 = 83.
    expect(estimateTitleScore('The English secret nobody tells you', 'en', 'curiosity', 'friendly', 'youtube', false)).toBe(83);
    const variants = generateHooks({ topic: 'English', tone: 'friendly', platform: 'youtube', style: 'curiosity' });
    const match = variants.filter((v) => v.title === 'The English secret nobody tells you');
    expect(match).toHaveLength(2); // one per hook line
    expect(match[0].score).toBe(83);
  });

  it('matching tone adds 5: curious tone + curiosity style scores 88', () => {
    // Same title as above (83) + 5 tone-style affinity = 88.
    expect(estimateTitleScore('The English secret nobody tells you', 'en', 'curiosity', 'curious', 'youtube', false)).toBe(88);
  });

  it('question title scores 88: 55 + 15 length + 8 question + 5 number + 5 you', () => {
    // "Can you learn English in 30 days?" is 33 chars (+15), has "?" (+8),
    // a digit (+5) and "you" (+5); no curiosity word, no tone affinity.
    // 55+15+8+5+5 = 88.
    expect(estimateTitleScore('Can you learn English in 30 days?', 'en', 'question', 'friendly', 'youtube', false)).toBe(88);
  });

  it('short title scores 45: 55 - 10 for under 20 chars', () => {
    // "Hi there" is 8 chars: -10, nothing else applies. 55-10 = 45.
    expect(estimateTitleScore('Hi there', 'en', 'list', 'friendly', 'youtube', false)).toBe(45);
  });

  it('truncation costs 5 points', () => {
    // Same short title, but flagged truncated: 45 - 5 = 40.
    expect(estimateTitleScore('Hi there', 'en', 'list', 'friendly', 'youtube', true)).toBe(40);
  });
});

describe('generateHooks — platform limits', () => {
  it('YouTube titles never exceed 60 chars; long ones truncate with an ellipsis', () => {
    const topic = 'spoken English for beginners who want to speak fluently';
    const variants = generateHooks({ topic, tone: 'friendly', platform: 'youtube' });
    expect(variants.every((v) => v.title.length <= 60)).toBe(true);
    const truncated = variants.filter((v) => v.truncated);
    expect(truncated.length).toBeGreaterThan(0);
    expect(truncated.every((v) => v.title.endsWith('…'))).toBe(true);
  });

  it('Shorts / TikTok / Reels titles never exceed 45 chars', () => {
    for (const platform of ['shorts', 'tiktok', 'reels'] as const) {
      const variants = generateHooks({ topic: 'spoken English', tone: 'urgent', platform });
      expect(variants.every((v) => v.title.length <= 45)).toBe(true);
    }
  });
});

describe('generateHooks — niche', () => {
  it('niche appears in the for-niche templates', () => {
    const variants = generateHooks({ topic: 'English', niche: 'students', tone: 'friendly', platform: 'youtube', style: 'list' });
    // "8 English lessons for students" is one of the list templates.
    expect(variants.some((v) => v.title === '8 English lessons for students')).toBe(true);
    expect(variants.some((v) => v.title.includes('students'))).toBe(true);
  });

  it('no niche means the for-niche templates render cleanly, with no double spaces', () => {
    // The six {forNiche} English templates must end at the topic, not dangle.
    const variants = generateHooks({ topic: 'English', tone: 'friendly', platform: 'youtube' });
    const titles = new Set(variants.map((v) => v.title));
    expect(titles.has('The hidden side of English')).toBe(true);
    expect(titles.has('My English transformation')).toBe(true);
    expect(titles.has('A simple English guide')).toBe(true);
    expect(titles.has('8 English lessons')).toBe(true);
    expect(titles.has('What is the best way to learn English?')).toBe(true);
    expect(titles.has('The biggest English mistake')).toBe(true);
    expect(variants.some((v) => v.title.includes('  '))).toBe(false);
  });
});

describe('generateHooks — validation', () => {
  it('rejects an empty topic', () => {
    expect(() => generateHooks({ topic: '   ', tone: 'friendly', platform: 'youtube' })).toThrow(/topic/);
  });

  it('rejects a topic longer than 80 characters', () => {
    expect(() => generateHooks({ topic: 'x'.repeat(81), tone: 'friendly', platform: 'youtube' })).toThrow(/topic/);
  });

  it('rejects an invalid tone, platform or style', () => {
    expect(() =>
      generateHooks({ topic: 'English', tone: 'sarcastic' as never, platform: 'youtube' }),
    ).toThrow(/tone/);
    expect(() =>
      generateHooks({ topic: 'English', tone: 'friendly', platform: 'cinema' as never }),
    ).toThrow(/platform/);
    expect(() =>
      generateHooks({ topic: 'English', tone: 'friendly', platform: 'youtube', style: 'funny' as never }),
    ).toThrow(/style/);
  });
});
