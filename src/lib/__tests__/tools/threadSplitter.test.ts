// Eduvelto — Thread Splitter engine tests (Social batch, 6 Dec 2026).

import { describe, expect, it } from 'vitest';
import {
  platformLength,
  splitThread,
  xWeightedLength,
  type NumberingStyle,
  type ThreadPlatform,
} from '../../tools/threadSplitter';

const short = 'একটি ছোট লেখা।';

describe('xWeightedLength', () => {
  it('counts plain text by code point', () => {
    expect(xWeightedLength('hello')).toBe(5);
    expect(xWeightedLength('বাংলা')).toBe(5);
  });

  it('counts a link as 23 no matter its length', () => {
    expect(xWeightedLength('see https://example.com/a/very/long/path/here')).toBe(4 + 23);
    expect(xWeightedLength('https://x.co')).toBe(23);
  });

  it('counts emoji as 2', () => {
    expect(xWeightedLength('👍')).toBe(2);
    expect(xWeightedLength('a👍b')).toBe(4);
  });

  it('counts a link and an emoji together', () => {
    expect(xWeightedLength('👍 https://example.com')).toBe(2 + 1 + 23);
  });
});

describe('platformLength', () => {
  it('counts code points for non-X platforms', () => {
    expect(platformLength('👍👍', 'threads')).toBe(2);
    expect(platformLength('https://example.com/a/very/long/path', 'bluesky')).toBe(36);
  });
});

describe('splitThread', () => {
  it('returns one post for short text', () => {
    const posts = splitThread(short, { platform: 'x', numbering: 'start' });
    expect(posts).toHaveLength(1);
    expect(posts[0].text).toBe(`1/1 ${short}`);
    expect(posts[0].length).toBeLessThanOrEqual(280);
  });

  it('returns no posts for empty text', () => {
    expect(splitThread('   ', { platform: 'x', numbering: 'start' })).toEqual([]);
    expect(splitThread('', { platform: 'x', numbering: 'start' })).toEqual([]);
  });

  it('never lets a post run over the limit, label included', () => {
    const text = Array.from({ length: 12 }, (_, i) => `এটি ${i + 1} নম্বর বাক্য, যাতে অনেক কথা আছে।`).join(' ');
    for (const platform of ['x', 'threads', 'bluesky', 'mastodon'] as ThreadPlatform[]) {
      const posts = splitThread(text, { platform, numbering: 'start' });
      for (const post of posts) {
        expect(post.length).toBeLessThanOrEqual(post.limit);
      }
    }
    // The text is ~460 characters: it splits on X (280) and Bluesky
    // (300), but fits in one post on Threads and Mastodon (500).
    for (const platform of ['x', 'bluesky'] as ThreadPlatform[]) {
      expect(splitThread(text, { platform, numbering: 'start' }).length).toBeGreaterThan(1);
    }
    expect(splitThread(text, { platform: 'threads', numbering: 'start' })).toHaveLength(1);
  });

  it('keeps sentences together where they fit', () => {
    const text = 'প্রথম বাক্য। দ্বিতীয় বাক্য। তৃতীয় বাক্য।';
    const posts = splitThread(text, { platform: 'x', numbering: 'none' });
    expect(posts).toHaveLength(1);
    expect(posts[0].text).toBe(text);
  });

  it('starts a new post at a paragraph break once half full', () => {
    const first = 'প্রথম অনুচ্ছেদের লম্বা বাক্য এক। প্রথম অনুচ্ছেদের লম্বা বাক্য দুই। প্রথম অনুচ্ছেদের লম্বা বাক্য তিন।';
    const second = 'দ্বিতীয় অনুচ্ছেদের বাক্য।';
    const posts = splitThread(`${first}\n\n${second}`, {
      platform: 'custom',
      customLimit: 60,
      numbering: 'none',
    });
    expect(posts.length).toBeGreaterThan(1);
    expect(posts[posts.length - 1].text).toContain('দ্বিতীয় অনুচ্ছেদের বাক্য।');
    expect(posts[0].text).not.toContain('দ্বিতীয় অনুচ্ছেদের বাক্য।');
  });

  it('splits a single over-long sentence between words', () => {
    const sentence = Array.from({ length: 20 }, () => 'শব্দ').join(' ') + '।';
    const posts = splitThread(sentence, { platform: 'custom', customLimit: 30, numbering: 'none' });
    expect(posts.length).toBeGreaterThan(1);
    for (const post of posts) expect(post.length).toBeLessThanOrEqual(30);
    expect(posts.map((p) => p.text).join(' ').replace(/\s+/g, ' ')).toContain('শব্দ শব্দ');
  });

  it('cuts a single word longer than a post', () => {
    const word = 'অ'.repeat(100);
    const posts = splitThread(word, { platform: 'custom', customLimit: 20, numbering: 'none' });
    expect(posts.length).toBe(5);
    for (const post of posts) expect(post.length).toBe(20);
  });

  it('applies every numbering style', () => {
    const text = 'এক। দুই। তিন। চার। পাঁচ। ছয়। সাত। আট। নয়। দশ। এগারো। বারো। তেরো। চৌদ্দ। পনেরো। ষোলো। সতেরো। আঠারো। উনিশ। বিশ।';
    const styles: NumberingStyle[] = ['start', 'start-brackets', 'end', 'end-brackets', 'none'];
    const seen = new Set<string>();
    for (const numbering of styles) {
      const posts = splitThread(text, { platform: 'custom', customLimit: 40, numbering });
      expect(posts.length).toBeGreaterThan(1);
      if (numbering === 'start') expect(posts[0].text.startsWith('1/')).toBe(true);
      if (numbering === 'start-brackets') expect(posts[0].text.startsWith('[1/')).toBe(true);
      if (numbering === 'end') expect(posts[0].text.endsWith('/' + posts.length)).toBe(true);
      if (numbering === 'end-brackets') expect(posts[0].text.endsWith(']')).toBe(true);
      if (numbering === 'none') expect(posts[0].text).not.toMatch(/\d+\/\d+/);
      for (const post of posts) {
        expect(post.length).toBeLessThanOrEqual(40);
        seen.add(post.text);
      }
    }
  });

  it('keeps line breaks inside a post', () => {
    const text = 'প্রথম লাইন\nদ্বিতীয় লাইন\nতৃতীয় লাইন।';
    const posts = splitThread(text, { platform: 'x', numbering: 'none' });
    expect(posts).toHaveLength(1);
    expect(posts[0].text).toContain('প্রথম লাইন\nদ্বিতীয় লাইন');
  });

  it('counts the label so a link-heavy post still fits on X', () => {
    const text = `দেখুন https://example.com/a/very/long/path/that/keeps/going/on/and/on ${'আরও কথা। '.repeat(8)}`;
    const posts = splitThread(text, { platform: 'x', numbering: 'start' });
    for (const post of posts) expect(post.length).toBeLessThanOrEqual(280);
  });

  it('honours a custom limit', () => {
    const text = 'এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ।';
    const posts = splitThread(text, { platform: 'custom', customLimit: 10, numbering: 'none' });
    for (const post of posts) expect(post.length).toBeLessThanOrEqual(10);
    expect(posts.length).toBeGreaterThan(1);
  });
});
